---
title: "pm2 列表上的 17 個 online，背後是 220 個程序"
date: "2026-12-23"
category: "技術"
tags: ["pm2", "Python", "multiprocessing", "ecosystem", "程序管理", "可靠性"]
excerpt: "一份 ecosystem 設定登記了 17 個常駐程式，其中一個是管理器，會替約 200 台設備各開一個子程序。整理這份設定的結構，以及 pm2 看不到的那一層：自動重啟寫了卻不會觸發、查狀態永遠回報沒啟動、日誌被自己清空。"
---

上一篇寫的是一支程式、一個 pm2 程序。這篇換成另一個極端：同一台主機上，一份 ecosystem 設定登記了 17 個常駐程式，其中一個是管理器，它在自己裡面替每一台設備各開一個子程序。`pm2 list` 看到的是 17 個 online，實際在跑的程序大約是 220 個。

這篇是依這份設定與管理器的程式碼寫的。我沒有它在現場的運作日誌，所以下面的缺陷寫成「依這份程式碼」，並用替身設定在 Docker 裡重現；它們是否在現場造成過問題，我不知道。

## 結論

- **pm2 只管得到它自己啟動的那一層。** 管理器底下的子程序，pm2 看不見，也不會替它們重啟。
- **自己寫的自動重啟，要用一個死掉的子程序實際測過。** 這份管理器寫了重啟邏輯，但它的前一個步驟先把死掉的紀錄刪掉，重啟條件就永遠不成立。
- **查狀態的指令不能自己再建一個管理器。** 另開的程序看不到正在跑的那個程序的子程序，只會回報「沒啟動」。
- **日誌用覆寫模式開啟，查詢指令也會把它清空。**
- **重複的設定可以用程式產生，但先決定哪些欄位真的該有。**

## 一份 ecosystem 設定長什麼樣

17 個 app 的欄位幾乎一模一樣：

```js
{
  name: "worker_a",
  script: "main.py",
  cwd: "/home/.../a/server",
  interpreter: ".../venv/bin/python",
  instances: 1,
  autorestart: true,
}
```

我數了幾件事：

- **欄位只有六個。** 整份檔案沒有 `kill_timeout`、`max_memory_restart`、`watch` 和 `env`。
- **只有管理器設定了日誌路徑。** 其餘 16 個走 pm2 預設，日誌檔都落在 pm2 自己的目錄。
- **直譯器分成三種。** 4 個辨識服務共用一個 venv；8 個資料管線程序共用另一個 venv；其餘用系統的 `python3`。同一台主機上三套套件版本，升級其中一套時，影響範圍要靠記憶判斷。
- **區塊大量重複。** 設定檔本來就是 JavaScript，重複的部分可以用迴圈產生。示意如下，尚未套用：

```js
const jobs = ["a", "b", "c"];

apps: jobs.map((n) => ({
  name: `job_${n}`,
  script: `${n}.py`,
  cwd: base,
  interpreter: py,
  autorestart: true,
}))
```

這樣新增一個程序只多一行名字，不會漏掉某個欄位。

## pm2 看不到的那一層

17 個 app 裡有 16 個是一個程式一個程序。第 17 個是管理器，用 `args: 'monitor'` 啟動，它做的事是：

1. 讀設定裡登記的設備清單，這份清單有 205 台。
2. 用 `multiprocessing.Process` 為每一台開一個子程序。
3. 每 30 秒檢查一次，想把死掉的子程序重啟。

所以 pm2 的視角是 17 個程序；作業系統的視角是 17 加 205，約 220 個。pm2 的 `autorestart` 只管管理器本身，子程序死了，pm2 不知道，也不會做任何事。重啟要靠管理器自己的監控迴圈，那是下一節的問題。

## 坑一：自動重啟寫了，但不會觸發

監控迴圈大致是這樣：

```python
cleaned = self.cleanup_dead_processes()
for device_id in sorted(DEVICE):
    status = self.get_device_status(
        device_id,
    )
    if status["status"] == "dead":
        self.start_device(device_id)
```

順序是先清理、再檢查。`cleanup_dead_processes()` 會把已死亡的子程序從程序表刪掉。接著 `get_device_status()` 發現表裡沒有這台，回傳的是 `not_started`，不是 `dead`。而重啟的條件只認 `dead`。

我在 Docker 用替身設定模擬：兩台設備、檢查間隔 1 秒，殺掉其中一個子程序。日誌出現「清理已死亡的設備」，4 秒後程序表裡只剩另一台，被殺的那台沒有重啟，也沒有「嘗試重啟」的日誌。

兩個檢查之間要是剛好有子程序死掉，才會走到 `dead` 這條路，但這個時間窗很小。

修正的方向有兩種：先檢查再清理，或讓「不在表裡但設定裡有」也算需要啟動。無論哪一種，改完都要用「殺掉一個子程序」測一次，因為這支程式的問題就是它看起來一切合理。

## 坑二：查狀態永遠回報沒啟動

管理器有 `status` 指令，另外還有一支控制腳本，會用子程序呼叫管理器的 `status`。它每次都建立一個新的管理器：

```python
def main():
    manager = Manager()
    ...
```

程序表存在管理器物件裡，新的程序表是空的，所以查到的每一台都是 `not_started`。我用上面的替身設定模擬：另開一個管理器查狀態，兩台都回報 `not_started`，而第一個管理器的子程序當時都活著。

也就是說，這個指令不管現場是什麼情況，答案都一樣。要在管理器之外看狀態，得讓正在跑的那個程序把狀態寫到某個地方，例如檔案或 socket，查詢的人去讀它，不是自己再算一遍。

## 坑三：日誌被自己清空

管理器的日誌用覆寫模式開啟：

```python
logging.FileHandler(
    "manager.log",
    mode="w",
)
```

只要有程序建立管理器，這個檔案就被截斷。不只是 pm2 重啟時；坑二那個 `status` 指令也會建立管理器，所以每查一次，日誌就歸零。我驗證：先寫入 51 bytes，再另開程序跑一次 `status`，檔案變成 0 bytes。

這和第五篇的緩衝問題剛好相反：那裡是日誌太晚寫，這裡是日誌被主動刪掉。兩者的結果一樣，出事之後想回頭看，什麼都沒有。

另外，管理器想替子程序設定名稱，條件是 `hasattr(sys, 'setproctitle')`。這個條件在 Python 3.12 是 `False`（`setproctitle` 是獨立套件，不是 `sys` 的屬性），所以名稱永遠不會設定，`ps` 裡的子程序都是同一個名字，要找哪一台只能靠程序編號對照日誌。

## 關閉時的順序

pm2 在停止程序時，先送 SIGINT，預設等 1600 毫秒，沒結束就送 SIGKILL。管理器收到信號後，會逐台停止子程序：先 `terminate()`，最多等 10 秒，還活著再 `kill()`。

205 台逐台停止要多久，我沒有量過；如果超過 1600 毫秒，管理器會在停到一半時被強制結束。管理器被強制結束時，子程序會不會留下來，我也沒有驗證，待驗證。

## 整理成一份檢查清單

1. 區分 pm2 管的那一層，和程式自己管的那一層，兩層各自失敗時由誰發現。
2. 自己寫的重啟邏輯，用「殺掉一個子程序」實測一次。
3. 檢查程序狀態的順序要小心：先刪紀錄再檢查，就等於沒有檢查。
4. 查狀態的指令讀正在跑的程序寫出來的狀態，不要自己重算。
5. 日誌用附加模式，不用覆寫。
6. 重複的 ecosystem 區塊用程式產生，欄位集中一處維護。
7. 同一台主機上的多套 venv，要有清單說明誰用哪一套。
8. 需要時設定 `kill_timeout`，讓關閉流程有足夠時間完成。
9. 程序名稱要設得成功；設不成功也要有別的辦法辨認是哪一台。

## 參考資料

- [PM2：Graceful Start/Shutdown](https://pm2.keymetrics.io/docs/usage/signals-clean-restart/)：停止程序時先送 SIGINT，等 `kill_timeout`（預設 1600 毫秒）再送 SIGKILL
- [PM2：Configuration File](https://pm2.keymetrics.io/docs/usage/application-declaration/)：ecosystem 檔案的欄位說明
- [Python：multiprocessing.Process](https://docs.python.org/3/library/multiprocessing.html#multiprocessing.Process)：子程序由建立它的程序管理，作業系統另外看得到
- [Python：logging.FileHandler](https://docs.python.org/3/library/logging.handlers.html#filehandler)：`mode` 預設為附加，指定 `w` 會在開啟時覆寫
