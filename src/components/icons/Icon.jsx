/* eslint-disable react/prop-types */

// 本站自繪的線條圖示
const PATHS = {
  home: 'M2 7.5 8 2.5l6 5M4 7v6.5h8V7',
  projects: 'M2 4h4.5l1.5 2h6v7H2z',
  posts: 'M2.5 4h1M6 4h7.5M2.5 8h1M6 8h7.5M2.5 12h1M6 12h7.5',
  about: 'M8 7.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5zM2.5 14c.5-3 2.7-4.5 5.5-4.5s5 1.5 5.5 4.5',
  contact: 'M2 3.5h12v9H2zM2 4l6 5 6-5',
  search: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10zM10.8 10.8 14 14',
  up: 'M3.5 10 8 5.5l4.5 4.5',
  list: 'M2 4h12M2 8h12M2 12h12',
  grid: 'M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h4v4h-4z',
}

export default function Icon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
