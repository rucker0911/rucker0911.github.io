export const PROFILE_NAME = '曹同和'

export const PROFILE_ROLE = 'Python 後端與 IoT Edge 開發'

// 分成兩段，讓標題優先在逗號處換行
export const PROFILE_HEADLINE = ['Python 後端工程師', '從邊緣設備到中心系統整合']

export const PROFILE_INTRO = [
  '三年以上後端開發經驗，主力為 Python、FastAPI 與 PostgreSQL。',
  '曾以 UDP、MQTT 整合 450 台以上路側設備，並參與路口與機房的現場建置。',
  '現職契星，開發 FastAPI 監控平台後端與 Playwright 部署驗收工具。',
]

export const PROFILE_BIO_SHORT = `${PROFILE_NAME}，Python 後端與 IoT Edge 應用開發，熟悉異質協定整合與現場建置。`

export const PROFILE_BIO = '具備三年以上 Python 後端與 IoT Edge 應用開發經驗，參與智慧交通專案，熟悉異質通訊協定整合（UDP、HTTP、MQTT、Socket IO、TCP、RS485）、資料流處理與 PostgreSQL，以及現場建置與維運。於契星完成設備監控平台後端（2026.11 結案），目前開發部署驗收自動化工具。'

export const PROFILE_CONTACTS = [
  { label: 'Email', text: 'rucker0911@gmail.com', href: 'mailto:rucker0911@gmail.com' },
  { label: 'GitHub', text: 'github.com/rucker0911', href: 'https://github.com/rucker0911' },
  { label: 'LinkedIn', text: 'linkedin.com/in/tonghe-tsao-744024385', href: 'https://www.linkedin.com/in/tonghe-tsao-744024385/' },
]

export const PROFILE_JOBS = [
  { id: 'cruxover', company: '契星', title: '後端工程師', start: '2026.05', end: null },
  { id: 'thi', company: '鼎漢', title: '後端工程師', start: '2023.09', end: '2026.03' },
]

export const PROFILE_NODES = {
  reader: ['路側讀卡機', 'RS485'],
  vision: ['AI 影像辨識', 'TCP / IPC'],
  signal: ['號誌控制器', 'UDP'],
  cms: ['CMS 看板', '顯示指令'],
  devices: ['空調／讀取器／電池', '資料團隊匯入'],
  edge: ['資料轉換層', 'ZMQ/MQTT/Socket IO'],
  db: ['資料庫', 'PG / MSSQL / Cosmos'],
  api: ['API', 'FastAPI / Azure AD'],
  web: ['網頁介面', 'React'],
  report: ['驗收報告', 'Word / JUnit'],
  ocr: ['OCR 辨識', '先做角度校正'],
  mask: ['影像遮罩', 'OpenCV'],
}

// path 是 PROFILE_NODES 的 key，依資料流向排列
export const PROFILE_PROJECTS = [
  {
    id: 'acceptance', job: 'cruxover', name: '部署驗收自動化', start: '2026.09', end: null,
    problem: '每次部署後都要有人逐頁點選、截圖、整理成文件',
    approach: '全站巡覽與頁面健康檢查，比對畫面與 API 回應；瀏覽器層攔截未放行的寫入請求，不改動受測站台',
    result: '一個指令給出通過或失敗結論，單一系統有一百多個案例',
    summary: '一個指令巡覽後台、比對畫面與 API，產出截圖與 Word 驗證報告',
    stack: ['TypeScript', 'Playwright', 'Docker', 'GitHub Actions'], path: ['api', 'web', 'report'], post: 'deployment-acceptance-automation',
  },
  {
    id: 'monitor', job: 'cruxover', name: '路側設備監控平台', start: '2026.06', end: '2026.11',
    problem: '監控總覽要彙整多個資料來源，前端又定時更新，原本的同步查詢會阻塞 event loop',
    approach: '主要開發後端 API、登入權限與告警判定，加入 async engine、短 TTL 快取與 single-flight',
    result: '2026 年 11 月結案',
    summary: '監控總覽、三類設備報表、告警門檻與帳號權限的後端',
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'Asyncio', 'SQL Server', 'Cosmos DB', 'Azure AD', 'React', 'TypeScript', 'Docker', 'Kubernetes', 'nginx', 'JMeter'], path: ['devices', 'db', 'api', 'web'], post: 'device-monitoring-platform',
  },
  {
    id: 'greenway', job: 'thi', name: '自行車優先號誌', start: '2025.12', end: '2026.02',
    problem: '影像辨識的輸出要轉成號誌控制器能執行的指令',
    approach: '以 TCP 串接辨識輸出，設計即時資料轉譯，用 ZMQ 與 Asyncio 處理',
    summary: 'AI 影像偵測到自行車時，即時組裝並發送號誌切換指令',
    stack: ['Python', 'TCP', 'ZMQ', 'Asyncio'], path: ['vision', 'edge', 'signal'], post: 'dynamic-traffic-signal',
  },
  {
    id: 'culvert', job: 'thi', name: '涵洞 CMS 整合 AI CCTV', start: '2025.11', end: '2026.02',
    problem: 'AI 偵測到的事件要即時顯示在 CMS，而現場沒有網際網路',
    approach: '設計事件轉換與路由機制，處理離線環境的套件依賴、API Server 與設備網路配置',
    summary: '把辨識事件轉成看板顯示指令，在沒有網際網路的環境運作',
    stack: ['Python', '事件驅動', '離線部署'], path: ['vision', 'edge', 'cms'], post: 'ai-cms-road-safety',
  },
  {
    id: 'masking', job: 'thi', name: '個資影像遮罩', start: '2025.06', end: '2025.12',
    problem: '不同轉向角的圖片讓 OCR 座標與遮罩結果不穩',
    approach: '用統一資料結構串接 OCR 與 OpenCV，辨識前做角度校正，以實驗設計權重判別圖片方向',
    summary: '串接 OCR 與 OpenCV，加上角度校正與方向判別',
    stack: ['Python', 'OCR', 'OpenCV'], path: ['ocr', 'mask'], post: 'ocr-opencv-masking',
  },
  {
    id: 'senior', job: 'thi', name: '敬老號誌觸動', start: '2025.06', end: '2025.08',
    problem: '讀卡機、號誌控制器與 IPC 的通訊協定和資料格式都不同',
    approach: '設計統一的資料轉換層，把 RS485 輪巡封包轉成標準事件，以 Socket IO 橋接',
    summary: '長者刷卡後，經轉換層即時調整號誌時相',
    stack: ['Python', 'RS485', 'UDP', 'Socket IO'], path: ['reader', 'edge', 'signal'], post: 'dynamic-traffic-signal',
  },
  {
    id: 'signalctl', job: 'thi', name: '號誌控制系統', start: '2024.08', end: '2026.03',
    problem: '450 台以上路側設備，UDP、HTTP、MQTT、Socket IO 多種協定並存',
    approach: '設計統一的資料轉換層與事件路由，用 ZMQ 與 Asyncio 分組處理，寫入 PostgreSQL',
    result: '串接 450 台以上路側設備，即時資料約每秒 2～3 筆',
    summary: '整合 450 台以上路側設備，從邊緣端到中心資料庫',
    stack: ['Python', 'UDP', 'HTTP', 'MQTT', 'Socket IO', 'ZMQ', 'Asyncio', 'Flask', 'Airflow', 'PostgreSQL'], path: ['signal', 'edge', 'db', 'web'], post: 'traffic-control',
  },
  {
    id: 'pedestrian', job: 'thi', name: '行人安全保護', start: '2023.10', end: '2024.04',
    problem: 'AI 攝影機的辨識資料格式和 CMS 面板的控制指令不同',
    approach: '設計資料轉換與指令組裝機制，以 Python 異步處理即時切換告警',
    summary: 'AI 攝影機偵測到行人事件時，即時切換看板告警',
    stack: ['Python', 'Asyncio', 'CMS'], path: ['vision', 'edge', 'cms'], post: 'ai-cms-road-safety',
  },
]

export const PROFILE_EDUCATION = {
  school: '亞東科技大學',
  degree: '電子工程系學士',
  start: '2018.09',
  end: '2022.07',
}

export const PROFILE_SKILL_GROUPS = [
  { name: '後端', items: ['Python', 'FastAPI', 'Flask', 'Airflow', 'Asyncio', 'SQLAlchemy'] },
  { name: '通訊協定', items: ['UDP', 'TCP', 'HTTP', 'MQTT', 'Socket IO', 'ZMQ', 'RS485'] },
  { name: '資料庫', items: ['PostgreSQL', 'SQL Server', 'Cosmos DB'] },
  { name: '影像處理', items: ['OCR', 'OpenCV'] },
  { name: '前端', items: ['TypeScript', 'React'] },
  { name: '測試', items: ['Playwright', 'JMeter'] },
  { name: '部署與維運', items: ['Docker', 'Kubernetes', 'nginx', 'GitHub Actions'] },
]
