import { useEffect, useState } from 'react'
import './ReadingProgress.css'

export default function ReadingProgress() {
  const [ratio, setRatio] = useState(0)

  useEffect(() => {
    const update = () => {
      const distance = document.documentElement.scrollHeight - window.innerHeight
      setRatio(distance > 0 ? Math.min(window.scrollY / distance, 1) : 0)
    }
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [])

  return (
    <div className={`reading-progress${ratio > 0 ? ' is-driving' : ''}`} style={{ '--ratio': ratio }} aria-hidden="true">
      <div className="reading-progress__line" />
      <svg className="reading-progress__car" viewBox="0 0 32 16">
        <path className="reading-progress__body" d="M1 12V8.5Q1 7 2.5 7H7l4-5h9.5L26 7l3.5 .8Q31 8.2 31 10v2Z" />
        <path className="reading-progress__window" d="M10 7l2.6-3.4H15.5V7ZM17 3.6h3L23.8 7H17Z" />
        <rect className="reading-progress__light" x="29" y="8.6" width="2" height="2" rx="1" />
        <circle className="reading-progress__wheel" cx="8" cy="12.5" r="3.2" />
        <circle className="reading-progress__wheel" cx="24" cy="12.5" r="3.2" />
      </svg>
    </div>
  )
}
