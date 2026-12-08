import './Backdrop.css'

// 本站自繪的插畫；固定比例靠右，左側鏡像延伸，太陽在每個分頁的位置才一致
export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <svg className="backdrop__art" viewBox="-1440 0 2880 400">
        <defs>
          <linearGradient id="backdrop-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="backdrop__stop1" />
            <stop offset="0.4" className="backdrop__stop2" />
            <stop offset="0.7" className="backdrop__stop3" />
            <stop offset="1" className="backdrop__stop4" />
          </linearGradient>
        </defs>
        <rect x="-1440" width="2880" height="400" fill="url(#backdrop-sky)" />
        <circle cx="1110" cy="205" r="52" className="backdrop__sun" />
        <g id="backdrop-hills">
          <path className="backdrop__m1" d="M0 262 L150 190 L300 244 L470 162 L640 256 L820 184 L1010 268 L1180 176 L1330 240 L1440 200 V400 H0Z" />
          <path className="backdrop__m2" d="M0 302 C140 262 240 316 380 288 S620 232 780 296 1060 334 1200 276 1380 284 1440 268 V400 H0Z" />
          <path className="backdrop__m3" d="M0 348 C180 316 330 372 520 342 S860 300 1040 346 1320 372 1440 328 V400 H0Z" />
          <path className="backdrop__m4" d="M0 380 C260 356 480 396 720 378 S1180 356 1440 386 V400 H0Z" />
        </g>
        <use href="#backdrop-hills" transform="scale(-1 1)" />
      </svg>
    </div>
  )
}
