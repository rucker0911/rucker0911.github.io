import { useEffect, useState } from 'react'
import CarShape from './CarShape'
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
      <div className="reading-progress__car">
        <CarShape />
      </div>
    </div>
  )
}
