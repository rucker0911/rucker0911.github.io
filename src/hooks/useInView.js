import { useEffect, useRef, useState } from 'react'

/** Reports whether the element is in view; with `once`, it stays true after the first time. */
export function useInView({ rootMargin = '0px 0px -20% 0px', once = true } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (once && !entry.isIntersecting) return
      setInView(entry.isIntersecting)
      if (once) observer.disconnect()
    }, { rootMargin })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [rootMargin, once])

  return [ref, inView]
}
