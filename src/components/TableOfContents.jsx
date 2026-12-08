/* eslint-disable react/prop-types */
import { useLayoutEffect, useRef } from 'react'
import { useActiveHeading } from '../hooks/useActiveHeading'

export default function TableOfContents({ headings }) {
  const [activeId, hold] = useActiveHeading(headings)
  const ref = useRef(null)

  useLayoutEffect(() => {
    const list = ref.current
    const place = () => {
      const item = list.querySelector('[aria-current]')?.parentElement
      list.style.setProperty('--top', `${item?.offsetTop ?? 0}px`)
      list.style.setProperty('--height', `${item?.offsetHeight ?? 0}px`)
    }
    // 收合的目錄量不到尺寸，展開時要重量
    const observer = new ResizeObserver(place)
    observer.observe(list)
    place()
    return () => observer.disconnect()
  }, [activeId])

  // 不改網址，讓文章頁的「返回」仍回到上一頁
  const jump = (event, id) => {
    event.preventDefault()
    hold(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <ul className="toc" ref={ref}>
      {headings.map(({ id, depth, text }) => (
        <li key={id} className={depth === 3 ? 'toc__sub' : undefined}>
          <a href={`#${id}`} aria-current={id === activeId ? 'location' : undefined} onClick={(event) => jump(event, id)}>
            {text}
          </a>
        </li>
      ))}
    </ul>
  )
}
