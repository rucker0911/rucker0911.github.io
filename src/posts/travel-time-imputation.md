---
title: "旅行時間缺值插補：短期加長期兩段式，以及 pandas 與 SQL 的分工"
date: "2026-12-10"
category: "技術"
tags: ["資料處理", "缺值插補", "時間序列", "pandas", "PostgreSQL", "SQL", "Python"]
excerpt: "旅行時間資料常有偵測器漏回報的缺值。整理一套短期加長期的兩段式插補設計、用 imputation 旗標避免誤差累積，以及同一套規則用純 SQL、pandas、混合三種寫法的取捨與踩到的坑。"
---

旅行時間是路段的行車時間，資料來源定時回報，偶爾漏報，資料表裡就會出現缺值。缺值不補，下游拿到的就是一個無法使用的數字，所以需要一套插補機制。本篇整理這套機制的設計、三種實作的取捨，以及回頭檢查時發現的問題。

文中的程式是原型階段的實作，插補的準確度待驗證（驗證方法見最後一節），本篇先整理設計與實作取捨。

## 結論

- **缺值要分兩種情況處理。** 短時間的零星缺值用前面兩筆有效值的平均補；連續缺值或前面找不到資料時，改用歷史上同星期、同小時的平均。
- **插補值不能再當作插補的來源。** 用 `imputation` 旗標標記每一筆的來源，短期插補只看原始資料。否則連續缺值會從第二筆起一路沿用上一個估計值，誤差無法收斂。
- **聚合留在資料庫，順序相依的邏輯可以放在 pandas，也可以用視窗函數寫在 SQL。** 真正拖慢的是把整張歷史表拉進記憶體，以及每一筆缺值各送一次查詢。
- **原型裡有幾個會悄悄算錯的地方**，最典型的是 Python 和 PostgreSQL 的星期編號差一天。

## 資料與缺值長什麼樣子

資料表一筆代表一個路段在某個時間點的旅行時間：

| 欄位 | 說明 |
|------|------|
| `route_id` | 路段代碼 |
| `travel_time` | 旅行時間，缺值以 `-1` 表示 |
| `interval_time` | 統計區間，例如 5 分鐘、10 分鐘 |
| `created_at` | 資料時間 |
| `imputation` | 插補狀態，預設 `0` |

測試用的樣本是單一路段、360 筆。實際算過：

| 項目 | 數值 |
|------|------|
| 缺值筆數 | 58 筆（16.1%） |
| 連續缺值的段數 | 16 段 |
| 最長一段 | 連續 10 筆 |
| 有效值範圍 | 303 到 528，中位數 430 |

這個分布決定了設計方向：缺值不是零星散落，而是一段一段出現。每一段只有第一筆有「前面兩筆有效值」可用，其餘 42 筆前面緊鄰的就是缺值。

## 兩段式策略

**短期插補**：取缺值前最近兩筆「有效且不是插補來源」的 `travel_time` 平均。

**長期插補**：短期補不了的，取歷史上同星期、同小時、同 `interval_time`，且為原始資料的最近 30 筆平均。

兩段之間靠 `imputation` 旗標串起來：

| 旗標 | 意思 |
|------|------|
| `0` | 原始資料。缺值在尚未處理前也是 `0` |
| `1` | 短期插補補上的值 |
| `2` | 前一筆已是插補值，本筆交給長期插補 |

規則是：缺值的前一筆若已被插補（旗標 `1` 或 `2`），本筆就不再用短期方式補，直接標 `2`。

為什麼要這樣？假設連續缺 10 筆，第一筆補成 400。若第二筆也用「前兩筆」去補，就會拿 400 當來源，之後每一筆都只是上一個估計值的複製，變成一條水平線，而且每一步都帶著前一步的誤差。短期插補只相信原始資料，最多補每一段的第一筆，後面交給長期的歷史統計，連續缺值才不會越補越偏。

用上面的樣本推算：16 段缺值，短期插補最多補 16 筆，其餘 42 筆都要靠長期插補。所以長期插補不是備案，而是主力，歷史資料夠不夠決定了整套機制的品質。

## 三種實作

同一套規則，原型裡先後寫過三種：

| | 純 SQL | pandas | 混合（最終版） |
|---|---|---|---|
| 一次處理的範圍 | 只處理最早的一筆缺值 | 整張表 | 最近 5 分鐘的資料 |
| 連續缺值 | 沒處理，程式註解留 TODO | 看前一筆旗標 | 看前一筆旗標 |
| 長期的歷史平均 | 沒有 | 整張歷史表載入記憶體，只依區間平均 | 每筆缺值查一次資料庫，依星期、小時、區間聚合 |
| 寫回資料庫 | 單筆 `UPDATE` | `to_sql(if_exists='replace')` 整表覆蓋 | 逐筆 `UPDATE` |

演進的方向很清楚：純 SQL 版連「前兩筆是不是插補值」都沒有判斷；pandas 版把這條規則寫進來了，但歷史平均少了星期與小時這兩個條件；最終版補齊條件，並把歷史聚合交還給資料庫。

### 取捨：什麼放在哪裡

不是「SQL 做不到順序相依的邏輯」，後面會示範用視窗函數可以全寫在 SQL 裡。實際影響效能的是這兩件事：

- **資料搬動量。** pandas 版為了算平均，把整張歷史表的兩個欄位全部讀進記憶體。聚合是資料庫最擅長的事，只該把結果拉出來。
- **往返次數。** 最終版對每一筆缺值各送一次 SQL，缺值一多就是 N 次往返。能一批處理，就不要一筆一筆來。

pandas 的好處是迴圈裡可以直接看前一列的狀態、逐步除錯、印出中間結果，適合先把規則寫對；規則穩定之後，再把可以集合化的部分搬回資料庫。

## 回頭檢查發現的問題

| 問題 | 影響 | 修正 |
|------|------|------|
| Python `weekday()` 週一是 0；PostgreSQL `EXTRACT(DOW)` 週日是 0、週一是 1 | 週二的缺值查到週一的歷史，整個長期插補差一天 | 兩邊都用 ISO 編號：`isoweekday()` 搭配 `ISODOW` |
| 長期查詢只過濾 `imputation = 0`，沒排除 `-1` | 尚未處理的缺值本身也是 `imputation = 0`，會被當成真實值平均進去 | 加上 `travel_time <> -1` |
| `LIMIT 30` 限制的是筆數 | 不等於「最近 30 週」，資料密度高時 30 筆可能都來自同一天 | 要取最近 N 週就用日期範圍條件 |
| 旗標 `2` 同時代表「待長期插補」與「長期已補上」 | 下一輪處理時分不出哪些已經補過 | 拆成兩個狀態，例如已補上另用 `3` |
| `to_sql(if_exists='replace')` | 文件寫明 `replace` 會先 drop table 再寫入，主鍵、預設值要自己補回 | 改用 `UPDATE`，或先寫暫存表再 `UPDATE ... FROM` |
| 第一列就是缺值（pandas 版） | 沒有前一列可看，兩個分支都不成立，該筆被略過 | 最終版改成往資料庫回溯找最近兩筆有效值 |

另外有兩個實作層面的問題：最終版的 `main()` 呼叫 `readDataToDataFrame()` 時沒有帶它必要的資料表參數，原樣無法執行；逐筆更新用的 `engine.execute()` 在 SQLAlchemy 2.0 已經移除（2.0.36 實測 `hasattr(engine, 'execute')` 為 `False`）。

星期編號那一項最不容易被發現：程式不會報錯，只是每一筆長期插補都悄悄取了錯誤那一天的歷史。實測 2024 年 2 月 5 日到 11 日（日期為 2024 年 2 月）：

| 日期 | 星期 | Python `weekday()` | PostgreSQL `DOW` | PostgreSQL `ISODOW` |
|------|------|------|------|------|
| 2/5 | 一 | 0 | 1 | 1 |
| 2/6 | 二 | 1 | 2 | 2 |
| 2/10 | 六 | 5 | 6 | 6 |
| 2/11 | 日 | 6 | 0 | 7 |

## 改成集合式 SQL

規則不變，用視窗函數找出每一段缺值的第一筆做短期插補，剩下的做長期插補，兩個語句各處理一整批。

```sql
-- 短期：每一段連續缺值的第一筆，取前兩筆有效的原始資料平均
WITH firsts AS (
  SELECT id, route_id, created_at FROM (
    SELECT id, route_id, created_at, travel_time,
           LAG(travel_time) OVER (PARTITION BY route_id ORDER BY created_at, id) AS prev_tt
    FROM rawdata) s
  WHERE travel_time = -1 AND prev_tt IS NOT NULL AND prev_tt <> -1
), vals AS (
  SELECT f.id, (SELECT AVG(travel_time) FROM (
      SELECT s.travel_time FROM rawdata s
      WHERE s.route_id = f.route_id AND s.created_at < f.created_at
        AND s.travel_time <> -1 AND s.imputation = 0
      ORDER BY s.created_at DESC LIMIT 2) t) AS v
  FROM firsts f)
UPDATE rawdata r SET travel_time = vals.v, imputation = 1
FROM vals WHERE r.id = vals.id AND vals.v IS NOT NULL;
```

```sql
-- 長期：其餘缺值，取同星期、同小時、同區間的最近 30 筆原始資料平均
WITH todo AS (
  SELECT r.id, (SELECT AVG(h.travel_time) FROM (
      SELECT s.travel_time FROM rawdata s
      WHERE s.route_id = r.route_id AND s.imputation = 0 AND s.travel_time <> -1
        AND s.interval_time = r.interval_time
        AND EXTRACT(ISODOW FROM s.created_at) = EXTRACT(ISODOW FROM r.created_at)
        AND EXTRACT(HOUR FROM s.created_at) = EXTRACT(HOUR FROM r.created_at)
        AND s.created_at < r.created_at
      ORDER BY s.created_at DESC LIMIT 30) h) AS v
  FROM rawdata r WHERE r.travel_time = -1 AND r.imputation = 0)
UPDATE rawdata r SET travel_time = todo.v, imputation = 2
FROM todo WHERE r.id = todo.id AND todo.v IS NOT NULL;
```

這兩個語句已在 PostgreSQL 16 裡用前述 360 筆樣本實跑：短期補上 13 筆，長期補上 10 筆，其餘 35 筆因為找不到歷史資料而保持缺值。樣本只涵蓋 5 個日期、每天約一到兩小時，同星期同小時的歷史幾乎不存在，所以這個結果只證明語句可以執行；插補品質待用更完整的歷史資料驗證。

## 待驗證：插補準不準

準確度數字待驗證，預計的驗證方法如下：

1. 從有效資料中隨機挑一批值，遮成 `-1`，答案另外留存。
2. 跑插補流程，把補出來的值與留存的答案比對，算 MAE 與 MAPE。
3. 把結果分開看：短期與長期各自的誤差、連續缺值的長度、尖峰與離峰。

第 3 點最重要。整體誤差很小，可能只是因為大多數缺值都很短；連續缺值拉長之後，才是長期插補真正被考驗的地方。

## 參考資料

- [PostgreSQL 16：Date/Time Functions（EXTRACT 的 dow 與 isodow）](https://www.postgresql.org/docs/16/functions-datetime.html)：`dow` 是週日 0 到週六 6，`isodow` 是週一 1 到週日 7
- [Python：datetime（date.weekday 與 date.isoweekday）](https://docs.python.org/3/library/datetime.html)：`weekday()` 週一是 0，`isoweekday()` 週一是 1
- [pandas：DataFrame.to_sql](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html)：`replace` 的行為是 drop table before inserting new values
