export function formatPeriod({ start, end }) {
  return `${start} - ${end ?? '至今'}`
}

export function yearsBetween(items, now) {
  const from = Math.min(...items.map((item) => Number(item.start.slice(0, 4))))
  return Array.from({ length: now.getFullYear() - from + 1 }, (_, i) => from + i)
}

/** 起訖月份都算在內，回傳在時間軸上的百分比位置 */
export function barPosition({ start, end }, years, now) {
  const index = (value) => {
    const [year, month] = value.split('.').map(Number)
    return (year - years[0]) * 12 + month - 1
  }
  const total = years.length * 12
  const first = index(start)
  const last = end ? index(end) : (now.getFullYear() - years[0]) * 12 + now.getMonth()
  return { left: (first / total) * 100, width: ((last - first + 1) / total) * 100 }
}

/** 單一技術名稱內不換行 */
export function formatStack(stack) {
  return stack.map((item) => item.replaceAll(' ', ' ')).join(' / ')
}
