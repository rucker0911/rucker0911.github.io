import { useEffect, useRef, useState } from 'react'

const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown']

/** Returns the heading being read, plus a setter that holds a chosen one until the user scrolls again. */
export function useActiveHeading(headings) {
  const [activeId, setActiveId] = useState(null)
  const held = useRef(false)

  useEffect(() => {
    const update = () => {
      if (held.current) return
      const found = headings.map(({ id }) => document.getElementById(id)).filter(Boolean)
      const passed = found.filter((el) => el.getBoundingClientRect().top <= window.innerHeight / 3)
      const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const current = atBottom ? found.at(-1) : passed.at(-1) ?? found[0]
      setActiveId(current?.id ?? null)
    }
    const release = () => { held.current = false }
    held.current = false
    update()
    window.addEventListener('scroll', update, { passive: true })
    USER_SCROLL_EVENTS.forEach((type) => window.addEventListener(type, release, { passive: true }))
    return () => {
      window.removeEventListener('scroll', update)
      USER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, release))
    }
  }, [headings])

  // 文章結尾的標題捲不到頂端，只靠捲動位置會標錯
  const hold = (id) => {
    held.current = true
    setActiveId(id)
  }

  return [activeId, hold]
}
