---
title: "iframe 登入為什麼行不通：Clickjacking、第三方 Cookie 與跨系統傳資料"
date: "2026-12-09"
category: "技術"
tags: ["資訊安全", "認證授權", "SSO", "OAuth", "iframe", "Cookie", "JWT"]
excerpt: "把登入頁內嵌進 iframe 看似體驗很好，卻被主流身分供應商全面禁止。整理背後的 Clickjacking 與第三方 Cookie 兩個原因，以及一定要跨系統內嵌時，後端該傳「引用」而不是資料。"
---

iframe 登入，是把登入頁（自家或第三方身分供應商）用 `<iframe>` 內嵌在自己的頁面，讓使用者不離開頁面就能完成登入。體驗聽起來不錯，實務上卻幾乎走不通。本篇整理原因，以及真的必須跨系統內嵌時後端該注意什麼。

## 結論

- **主流身分供應商不允許自家登入頁被內嵌。** 以 Google 為例，2026-12-09 實測 `accounts.google.com` 登入頁回應 `X-Frame-Options: DENY`。
- **跨網域 iframe 內的 Cookie 是第三方 Cookie，結果因瀏覽器而異。** Safari 預設封鎖，Firefox 以分區隔離，Chrome 預設允許但使用者可自行封鎖。登入成功後 session 讀不到的情況很常見。
- **新系統不要設計 iframe 登入。** 用整頁重導向（Authorization Code + PKCE）或 popup。

## 三種型態

| 型態 | 描述 | 現況 |
|------|------|------|
| 內嵌自家登入頁 | 主站 iframe 嵌入同網域的登入表單 | 可行，但直接渲染表單就好 |
| 內嵌第三方登入頁 | 網站 iframe 嵌入 Google 等身分供應商的登入頁 | 被供應商封鎖 |
| 隱藏 iframe 靜默認證 | 看不見的 iframe 帶著既有 session 去換新 token | 曾是 SSO 的標準做法，現在多半失效 |

## 原因一：Clickjacking

攻擊者把受害網站的真實頁面做成透明 iframe，疊在誘餌頁面上：

```html
<style>
  iframe { opacity: 0; position: absolute; top: 0; left: 0; z-index: 10; }
</style>
<button>點我領取贈品</button>
<iframe src="https://bank.example.com/transfer?to=attacker"></iframe>
```

使用者以為在點「領取贈品」，實際點到的是透明 iframe 裡的「確認轉帳」。登入頁被內嵌時同理：可以誘騙使用者在不知情下按下 OAuth 的「同意」。

### 防禦：兩個 response header

```http
# 舊標準：直接禁止被 frame
X-Frame-Options: DENY
X-Frame-Options: SAMEORIGIN

# 新標準：CSP，可以開白名單
Content-Security-Policy: frame-ancestors 'none';
Content-Security-Policy: frame-ancestors 'self' https://trusted-partner.example;
```

- `frame-ancestors` 可以指定允許的來源，`X-Frame-Options` 做不到。兩者並存時，支援 CSP 的瀏覽器以 `frame-ancestors` 為準。
- 自己的登入頁、付款頁、授權頁也應該送這些 header。OAuth 2.0 Security BCP（RFC 9700）規定授權伺服器「必須」防止 Clickjacking，並「應該」在登入相關頁面使用 CSP。
- 驗證方式：`curl -sIL https://accounts.google.com/ | grep -i x-frame`。

## 原因二：第三方 Cookie

就算身分供應商允許被嵌，還有 Cookie 問題。iframe 的網域與上層頁面不同時，iframe 內的 Cookie 就是第三方 Cookie。

- `SameSite=Lax` 時，跨站 iframe 不會帶 Cookie；要在跨站 iframe 使用，必須明確寫 `SameSite=None; Secure`。
- 沒有指定 `SameSite` 時，Chromium 系瀏覽器視為 `Lax`，Firefox 沒有採用這個預設，所以請一律明確寫出。

瀏覽器對第三方 Cookie 的處理也不一致：

| 瀏覽器 | 預設行為 |
|--------|----------|
| Safari | 封鎖第三方 Cookie |
| Firefox | Total Cookie Protection：每個網站各用一份獨立的 Cookie 儲存，身分供應商的 session 無法跨站共用 |
| Chrome | 預設不封鎖，但無痕模式或使用者自行設定時會封鎖 |

所以 iframe 裡的登入頁即使成功，session Cookie 也可能種不進去，下一個請求就像沒登入過。這不是安全政策，而是瀏覽器行為，而且使用者的設定會左右結果，不能當成功能的前提。

## 靜默認證與它的現況

SSO 場景中，單頁應用的 access token 快過期時，不想打斷使用者重新登入，傳統做法是：

1. 建一個隱藏 iframe，網址指向身分供應商的授權端點，帶上 `prompt=none`。
2. 身分供應商用**自己網域的 session Cookie** 判斷：有 session 就直接發新 token，沒有就回 `login_required`，絕不顯示登入畫面。
3. iframe 內的 callback 頁用 `postMessage` 把結果傳回上層頁面。

問題在第 2 步：身分供應商讀的 Cookie 在 iframe 情境下是第三方 Cookie。在封鎖或分區第三方 Cookie 的瀏覽器上，它永遠讀不到 session，`prompt=none` 就只會得到 `login_required`。

現代做法是 **Refresh Token Rotation**：單頁應用持有短命的 refresh token，過期前以純 HTTP 呼叫換新 token，不涉及 iframe 與 Cookie；每次使用就換發新的 refresh token，被盜用時可以偵測。Auth0 等服務對單頁應用建議這種做法。把 refresh token 放在瀏覽器端本身也有風險，要搭配短效期與旋轉。

## postMessage：iframe 通訊的安全規範

只要用到 iframe，跨來源溝通就靠 `window.postMessage`，兩邊都要限制來源：

```javascript
// iframe 內：指定目標來源，不用 '*'
window.parent.postMessage(
  { type: 'auth_result', token: '...' },
  'https://app.example.com'
)

// 上層頁面：驗證訊息來源
window.addEventListener('message', (event) => {
  if (event.origin !== 'https://idp.example.com') return
  handleAuthResult(event.data)
})
```

兩個常見錯誤：

- 送訊息用 `postMessage(data, '*')`：任何嵌入你的頁面都收得到 token。
- 收訊息不檢查 `event.origin`：任何人都能偽造「登入成功」的訊息。

## 正確的做法

| 方案 | 流程 | 適用 |
|------|------|------|
| 整頁重導向（首選） | 整頁跳到身分供應商登入，帶 authorization code 回來（Authorization Code + PKCE） | 絕大多數 Web 應用 |
| Popup 視窗 | `window.open` 開登入頁，完成後以 `postMessage` 回主視窗 | 不想丟失主頁面狀態的單頁應用 |
| 內嵌自家表單 | 同網域直接渲染表單 | 自建帳號體系 |
| 官方 SDK 按鈕 | Google Identity Services 等 SDK 渲染的登入按鈕 | 快速接社群登入 |


- Popup 是頂層視窗，Cookie 是第一方，沒有 iframe 的 Cookie 問題；代價是要處理彈出視窗攔截。
- FedCM（Federated Credential Management）由瀏覽器原生介面處理聯合登入，設計目標是不依賴第三方 Cookie。
- 這個方向與 RFC 8252 一致：原生 App 做 OAuth 授權，建議用外部瀏覽器而不是內嵌 WebView，理由包含宿主 App 可以讀走使用者的帳密與 Cookie。

## 一定要內嵌時

偶爾會遇到真實需求：把報表系統嵌進客戶的入口網站，或把自家產品嵌進合作夥伴平台。比較穩的做法：

1. 被嵌方用 `frame-ancestors` **白名單**只允許特定客戶網域，不要全開。
2. 需要 Cookie 時設 `SameSite=None; Secure`，並接受 Safari、Firefox 使用者可能失敗。
3. 改用 **token 而非 Cookie** 維持 session：上層頁面透過後端取得短期 token，用 `postMessage`（驗證來源）交給 iframe。
4. 評估 Storage Access API：iframe 主動請求第一方儲存的存取，需要使用者互動。
5. 最務實的選擇通常是放棄內嵌，改開新分頁或 popup。

## 跨系統內嵌時，後端怎麼傳資料

核心前提：**經過 iframe 傳遞的資料都走前端通道，會經過使用者的瀏覽器，使用者看得到、改得了、攔得住。** 以下規則都是這個前提的推論。

### 選對通道

| 通道 | 特性 | 適合傳什麼 |
|------|------|------------|
| URL query string | 會進伺服器 log、proxy log、瀏覽器歷史與 `Referer` | 只放不敏感的識別參數 |
| URL fragment | 不會送到伺服器，但仍留在瀏覽器歷史 | 略好，仍不建議放敏感資料 |
| `postMessage` | 不進 log，可指定目標來源 | 前端通道中最安全 |
| 後端對後端 | 完全不經過瀏覽器 | 敏感資料的唯一正解 |

### 傳「引用」，不傳「資料」

1. 你的後端產生一個短命的 signed token，只含對方渲染畫面所需的最小資訊。
2. iframe 網址帶著這個 token。
3. 目標系統的後端驗證 token 後，再用後端對後端的 API 取得資料本體。

就算網址外洩，洩掉的是幾分鐘後失效的 token，不是資料。Metabase 的簽章內嵌與 Power BI 的 embed token 都是這種模式。

### token 的內容

用 signed JWT，並遵守：

- **最小揭露**：只放必要的識別與角色，不放整包使用者資料。
- **絕不放**：密碼與密鑰、高敏感個資、內部資料庫主鍵（改用對外的不透明 ID）。
- **JWT 是簽名不是加密**：base64 解開誰都讀得到，需要保密的欄位要不放，要不改用 JWE。

| Claim | 作用 |
|-------|------|
| `exp` | 短命（數分鐘內），縮小外洩後的傷害窗口 |
| `aud` | 綁定目標系統，防止 A 系統的 token 被拿去 B 系統用 |
| `iat` + `jti` | 一次性使用，防止重放 |

接收方要驗簽名、`exp`、`aud` 是自己，並用 `jti` 防重放，缺一項等於沒驗；權限以 token 聲明的範圍為上限，不因為「是合作系統來的」就放大。

### 判斷口訣

這筆資料如果出現在瀏覽器歷史、公司 proxy 的 log，或被使用者打開開發者工具看到，會不會出事？會，就走後端對後端，iframe 只傳引用；不會，可以走前端通道，但仍要簽名、短命、限定 `aud`。

## 參考資料

- [RFC 9700：OAuth 2.0 Security Best Current Practice，第 4.16 節 Clickjacking](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.16)
- [RFC 8252：OAuth 2.0 for Native Apps](https://www.rfc-editor.org/rfc/rfc8252.html)
- [MDN：Content-Security-Policy frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)
- [MDN：Third-party cookies](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies)
- [Auth0：Refresh Token Rotation](https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation)
- [MDN：FedCM API](https://developer.mozilla.org/en-US/docs/Web/API/FedCM_API)
