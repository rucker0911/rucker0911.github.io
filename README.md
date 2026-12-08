# rucker.github.io

使用 React + Vite 建置，部署於 GitHub Pages。

## 技術棧

- **React** 18
- **React Router DOM** 7
- **Vite** 6
- **js-yaml** — Markdown frontmatter 解析
- **react-markdown** — Markdown 渲染
- **ESLint** 9

## 專案結構

```
rucker.github.io/
├── index.html                  # 入口 HTML（含 SEO meta tags）
├── package.json
├── vite.config.js
├── scripts/licenses.mjs        # 建置時產生第三方授權清單
├── .github/
│   └── workflows/
│       └── deploy.yml          # 自動部署至 GitHub Pages
└── src/
    ├── main.jsx
    ├── App.jsx                 # 側欄版面與路由
    ├── index.css               # 莫蘭迪深色配色、共用版面
    ├── hooks/
    │   ├── useMediaQuery.js    # 拓樸圖寬窄版切換
    │   └── usePageMeta.js      # 動態更新 document.title 與 OG meta
    ├── lib/
    │   ├── posts.js            # 讀取並快取所有 Markdown 文章
    │   ├── frontmatter.js      # 解析文章開頭的 YAML 欄位
    │   ├── postListConstants.js # 文章列表 tab / view / 篩選相關常數
    │   ├── timeline.js         # 時間軸的年份與長條位置計算
    │   ├── toc.js              # 從 Markdown 取出文章目錄
    │   └── profile.js          # 個人資料、經歷、專案、技能
    ├── components/
    │   ├── icons/Icon.jsx      # 自繪線條圖示
    │   ├── Backdrop.jsx        # 頁首的暮色插畫
    │   ├── Sidebar.jsx         # 左側姓名、導覽與聯絡連結
    │   ├── PostAside.jsx       # 右側目錄、最近文章、常用標籤
    │   ├── TableOfContents.jsx # 文章目錄
    │   ├── Topology.jsx        # 首頁系統拓樸圖
    │   ├── Timeline.jsx        # 關於頁的經歷時間軸
    │   ├── ProjectDetail.jsx   # 拓樸圖與時間軸點選後的專案說明
    │   ├── SkillGroups.jsx     # 分組技能清單
    │   ├── PostListSection.jsx # 文章列表（搜尋 / 分類 / 標籤篩選）
    │   ├── PostListToolbar.jsx # 文章列表工具列（tab 切換、view 切換）
    │   ├── PostListCard.jsx    # 單篇文章列
    │   └── ScrollToTopButton.jsx # 回頂部按鈕
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── PostsPage.jsx
    │   ├── PostPage.jsx        # 單篇文章頁
    │   ├── ProjectsPage.jsx
    │   ├── AboutPage.jsx
    │   ├── ContactPage.jsx
    │   └── NotFoundPage.jsx    # 404 頁面
    └── posts/                  # Markdown 文章來源
        └── *.md
```

## 新增文章

在 `src/posts/` 建立 `.md` 檔案，並在 frontmatter 填入以下欄位：

```markdown
---
title: '文章標題'
date: '2026-01-01'
category: '分類名稱'
tags: ['標籤A', '標籤B']
excerpt: '文章摘要，會顯示在列表與 SEO description。'
image: '/images/cover.jpg'   # 選填，封面圖（相對於 public/ 或完整 URL）
---

文章內容（支援 Markdown 語法）...
```

專案頁、拓樸圖與時間軸的資料在 `src/lib/profile.js`。文章內的程式碼區塊標上語言（例如 ```` ```python ````）就會上色。

存檔後重新執行 `npm run dev` 或 `npm run build` 即會自動載入。

## 開發

```bash
npm install      # 安裝依賴
npm run dev      # 本地開發（http://localhost:5173）
npm run build    # 建置至 dist/
npm run preview  # 預覽建置結果
npm run lint     # ESLint 檢查
```

## 部署

push 至 `main` 分支後，`.github/workflows/deploy.yml` 會自動觸發 GitHub Actions，執行建置並部署至 GitHub Pages。

在 GitHub 倉庫的 **Settings → Pages** 中確認 **Source** 設為 **GitHub Actions** 即可。

## 授權

© 2026 曹同和

第三方套件的授權清單在建置時產生於 `public/third-party-licenses.txt`，隨網站一起發布。
