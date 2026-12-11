---
title: "Python 改寫成 Node 之後，怎麼證明輸出一致：黃金向量、比對器與驗證比對器本身"
date: "2026-12-11"
category: "技術"
tags: ["系統遷移", "軟體測試", "Python", "Node.js", "TypeScript", "跨語言相容"]
excerpt: "把一支 Python 工具改寫成 Node.js，最怕的是輸出悄悄不同。整理怎麼定義「一致」、用黃金向量鎖住節點 ID、寫一個會正規化再比對的比對器，以及為什麼連比對器本身都要被測試。"
---

我把一支後台巡覽截圖與 Word 證據報告工具，從 Python 改寫成 Node.js／TypeScript。工具每次執行會產生截圖、Word 報告與一份 `manifest.json`，後者記錄每個畫面的路徑、狀態、原因與節點關係，下游流程都依賴它。改寫的前提只有一個：新版產生的輸出，必須和舊版在約定的範圍內完全一致。本篇整理怎麼把「一致」定義清楚、怎麼驗證，以及驗證過程中踩到的跨語言陷阱。

## 結論

- **先寫下「哪些必須一致、哪些可以不同」。** 沒有這張清單，比對只能憑感覺，要嘛漏掉差異，要嘛被時間戳這類雜訊淹沒。
- **會被雜湊或排序的東西，用舊版產生黃金向量來鎖。** 節點 ID 是 `json.dumps` 序列化後的 SHA-256 前 20 碼，改寫時只要有一個字元不同，ID 就整批改變。
- **比對器要正規化後再比，並且只排除明列的欄位。**
- **比對器本身也要測。** 兩份同樣壞掉的輸出互比會通過，所以每一份輸出還要各自檢查不變量。

## 一致的範圍

| 必須一致 | 允許不同 |
|------|------|
| 功能路徑、順序、節點父子關係 | 起訖時間、耗時、執行目錄 |
| 項目狀態、原因、取樣的 key | 瀏覽器特有的錯誤訊息文字 |
| 統計與覆蓋率、結束碼 | Word 檔的 zip 位元組（內嵌 PNG 的雜湊仍須與自己的原圖一致） |
| URL 的路徑、預期的 query、fragment | 事先列入白名單、不影響資料身分的動態 query 值 |

圖片不要求逐像素相同。兩次執行的畫面內容本來就會因時間與資料而變，逐像素比對只會產生假警報；圖片與 Word 版面另外用雜湊檢查與實際渲染驗證。

## 陷阱一：節點 ID 的序列化

每個畫面節點的 ID，是把識別資料序列化後取 SHA-256 的前 20 個十六進位字元。Python 端的序列化是：

```python
json.dumps(value, ensure_ascii=False, sort_keys=True)
```

直覺的 Node 寫法是 `JSON.stringify(value)`，兩者的輸出並不相同：

| 輸入 `{"b": 1, "a": "中"}` | 輸出 |
|------|------|
| Python 預設 `json.dumps` | `{"b": 1, "a": "中"}` |
| Python `ensure_ascii=False, sort_keys=True` | `{"a": "中", "b": 1}` |
| Node `JSON.stringify` | `{"b":1,"a":"中"}` |

差異有三處：項目之間與鍵值之間的空白（Python 在 `indent` 為 `None` 時預設用 `', '` 與 `': '`）、鍵的排序、非 ASCII 字元要不要跳脫。三處只要錯一處，雜湊就完全不同。

實測用 5 組由 Python 產生的黃金向量：

| 做法 | 與黃金 ID 相符 |
|------|------|
| Python 用上述參數重算 | 5 / 5 |
| Node 直接 `JSON.stringify` | 0 / 5 |

所以 Node 端自己寫了一個序列化器，重現 Python 的格式：

```ts
function canonical(value: unknown): string {
  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(', ')}]`;
  const record = value as Record<string, unknown>;
  const entries = Object.keys(record)
    .sort(codePointCompare)
    .map((key) => `${JSON.stringify(key)}: ${canonical(record[key])}`);
  return `{${entries.join(', ')}}`;
}
```

它同時拒絕 Python 序列化不出來的值：`undefined`、`NaN`、非整數的數字、`BigInt`，並要求數字是安全整數。必填的 `null` 若被 JS 的 `undefined` 悄悄省略，ID 也會變，所以這些情況會直接丟錯，而不是產生一個「看起來正常」的 ID。

## 陷阱二：排序不是同一種排序

序列化器裡的 `codePointCompare` 不是多餘的。取樣 key 的排序、物件鍵的排序，Python 是依 Unicode code point，JavaScript 預設的 `sort()` 則是依 UTF-16 code unit。多數中文字兩者相同，一遇到補充平面的字元（例如 emoji）就會分歧。實測排序 `['😀', '�', 'a']`：

| 語言 | 結果 | 碼位 |
|------|------|------|
| Python `sorted` | `a`、`�`、`😀` | `0x61`、`0xfffd`、`0x1f600` |
| Node 預設 `sort()` | `a`、`😀`、`�` | `0x61`、`0x1f600`、`0xfffd` |

`😀` 的 UTF-16 是代理對 `D83D DE00`，第一個單位 `D83D` 小於 `FFFD`，所以 Node 把它排在前面。MDN 文件寫得很明確：預設排序是「將元素轉成字串，再比較其 UTF-16 code unit 序列」。檔名截斷也是類似的問題：要以 UTF-8 位元組數截斷標題，又不能把一個中文字切成半個。

## 比對器怎麼設計

比對器吃兩份輸出，各自正規化，再逐欄位做深度比較，輸出每一個差異的路徑。正規化的重點是把「不影響資料身分」的部分抹平：

```ts
function normalizeUrl(value, target, ignoredKeys) {
  const url = new URL(value, target);
  for (const key of ignoredKeys) url.searchParams.delete(key);
  url.searchParams.sort();
  const origin = url.origin === new URL(target).origin ? '$TARGET' : url.origin;
  return `${origin}${url.pathname}${url.search}${url.hash}`;
}
```

- 同一個站點的 origin 換成 `$TARGET`，兩次執行用不同主機位址也能比。
- query 排序後再比，順序不同不算差異。
- 路徑、預期的 query 與 fragment 全部保留。
- 要忽略的 query key 必須事先明列，預設為空，不是「看起來像雜訊就丟掉」。

節點的父子關係不直接比 ID 字串，而是換成節點在清單中的索引再比，避免 ID 本身的差異遮住結構是否一致。

## 驗證比對器本身

審查時發現一個很容易漏掉的洞：比對器只比較「參考版」和「候選版」是否相同。兩份輸出若**同樣壞掉**，比對照樣通過。實際重現的例子：一份 `status: ok` 卻沒有截圖、報告狀態是 `generated` 卻沒有檔案的 manifest，拿來跟自己比，結果是 `{ equal: true, differences: [] }`。

修正是讓比對器在比較之前，先對每一份輸出各自檢查不變量：

- 項目狀態與報告狀態必須是已知的最終狀態，不能留 `pending`。
- `ok` 與 `timeout` 一定要有截圖檔；`skipped` 一定不能有。
- 報告狀態為 `generated` 時，檔案必須存在而且是一般檔案。
- 統計數字要等於實際項目數，各類覆蓋率要等於實際節點數，不能有重複或孤立的節點。

接著，比對器自己也要有「負面測試」：故意製造差異，確認它會抓到。測試涵蓋少一個分頁、取樣 key 被換掉、父節點不存在、覆蓋率對不上、fragment 不同，以及上面那些「兩邊同樣壞」的情況。比對器只測過「相同會通過」是不夠的。

## 結果

本機用相同的測試網站、相同設定與帳密，兩個引擎分開執行，各自獨立的輸出目錄：

| 模式 | 項目數 | 結果 |
|------|------|------|
| 單層巡覽 | 9 項：6 ok、3 skipped | 比對相等 |
| 多層巡覽 | 12 項：11 ok、1 skipped | 比對相等 |

正式的 Node 容器映像分別在 ARM64 原生與 AMD64 模擬環境各跑單層與多層，共 4 次，輸出與 Python 基準的比對全部相等；單元測試 87 / 87 通過，瀏覽器測試 46 / 46 通過。容器以非 root 使用者執行，只掛載輸出目錄，沒有掛載應用原始碼。

## 待驗證

- **實站驗證：** 本機測試網站的單層與多層巡覽已比對相等。對真實後台重跑並比對，待測試帳號恢復登入後驗證。
- **效能：** 掃描時間主要取決於網站、網路與等待條件。兩個引擎在相同環境下的耗時，待量測後再判斷有無差異。
- **Word 渲染：** 版面已用 LibreOffice 渲染檢查。以 Microsoft Word 開啟並檢查渲染，待驗證。
- **圖片內容：** 目前以原圖雜湊檢查內嵌圖片。兩次執行的畫面是否需要視覺相似度比對，待評估。

## 整理成一份檢查清單

1. 先寫「必須一致、允許不同」的清單。
2. 凡是會被雜湊、排序、序列化的東西，由舊版產生黃金向量，新版逐筆比對。
3. 排序、字串、數字、`undefined`／`null` 這類兩個語言定義不同的地方，逐項實測，不要假設等價。
4. 比對前先正規化，排除清單明列、預設為空。
5. 每一份輸出先各自檢查不變量，再互相比對。
6. 比對器要有負面測試，證明它抓得到錯。
7. 回報時列出待驗證的部分。

## 參考資料

- [Python：json.dumps（ensure_ascii、sort_keys、separators）](https://docs.python.org/3/library/json.html)：`ensure_ascii` 預設為 `True`；`indent` 為 `None` 時 `separators` 預設是 `(', ', ': ')`
- [MDN：Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)：預設排序是比較字串的 UTF-16 code unit 序列
- [Python：Expressions（Value comparisons）](https://docs.python.org/3/reference/expressions.html)：字串以 Unicode code point 比較
