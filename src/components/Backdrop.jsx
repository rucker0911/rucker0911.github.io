import './Backdrop.css'

// 本站自繪的插畫；靠右對齊裁切，號誌與看板在窄螢幕仍看得到，也不會壓到左側標題
export default function Backdrop() {
  return (
    <svg className="backdrop" viewBox="0 0 1440 400" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="backdrop-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="backdrop__stop1" />
          <stop offset="0.4" className="backdrop__stop2" />
          <stop offset="0.7" className="backdrop__stop3" />
          <stop offset="1" className="backdrop__stop4" />
        </linearGradient>
      </defs>
      <rect width="1440" height="400" fill="url(#backdrop-sky)" />
      <circle cx="1110" cy="205" r="52" className="backdrop__sun" />
      <path className="backdrop__m1" d="M0 262 L150 190 L300 244 L470 162 L640 256 L820 184 L1010 268 L1180 176 L1330 240 L1440 200 V400 H0Z" />
      <path className="backdrop__m2" d="M0 302 C140 262 240 316 380 288 S620 232 780 296 1060 334 1200 276 1380 284 1440 268 V400 H0Z" />
      <path className="backdrop__m3" d="M0 348 C180 316 330 372 520 342 S860 300 1040 346 1320 372 1440 328 V400 H0Z" />
      <path className="backdrop__m4" d="M0 380 C260 356 480 396 720 378 S1180 356 1440 386 V400 H0Z" />
      <g className="backdrop__m4">
        <rect x="1180" y="290" width="6" height="100" />
        <rect x="1183" y="293" width="62" height="4" />
        <rect x="1231" y="293" width="18" height="46" rx="6" />
        <rect x="1290" y="320" width="6" height="70" />
        <rect x="1366" y="320" width="6" height="70" />
        <rect x="1276" y="296" width="110" height="36" rx="3" />
      </g>
      <circle cx="1240" cy="304" r="5" fill="#c4857d" />
      <circle cx="1240" cy="316" r="5" fill="#ccb07f" />
      <circle cx="1240" cy="328" r="5" fill="#94ab90" />
      <path className="backdrop__sign" d="M1288 307h18M1312 307h28M1346 307h28M1300 320h34M1340 320h20" />
    </svg>
  )
}
