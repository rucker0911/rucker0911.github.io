import './Backdrop.css'

const CLOUD = 'M20 40Q4 40 4 31Q5 21 20 22Q23 8 42 10Q53 -1 70 10Q90 7 95 24Q116 23 116 32Q115 40 100 40Z'

// [左%, 上%, 直徑px, 週期秒, 起始偏移秒]；只放在山稜線以上
const STARS = [
  [4, 9, 2, 6, 1], [11, 27, 2, 8, 5], [17, 5, 3, 7, 3], [26, 34, 2, 5, 2],
  [33, 12, 2, 9, 7], [41, 4, 2, 6, 4], [48, 22, 3, 8, 1], [55, 8, 2, 7, 6],
  [61, 31, 2, 6, 3], [68, 16, 2, 9, 2], [74, 6, 3, 5, 4], [79, 26, 2, 7, 1],
  [86, 35, 2, 8, 6], [91, 11, 2, 6, 5], [96, 23, 2, 9, 3],
]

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
      {STARS.map(([x, y, size, duration, offset]) => (
        <span
          key={x}
          className="backdrop__star"
          style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDuration: `${duration}s`, animationDelay: `-${offset}s` }}
        />
      ))}
      {['near', 'far'].map((depth) => (
        <svg key={depth} className={`backdrop__cloud backdrop__cloud--${depth}`} viewBox="0 0 120 42">
          <path d={CLOUD} />
        </svg>
      ))}
    </div>
  )
}
