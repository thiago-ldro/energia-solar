import { useEffect, useRef, useState } from 'react'

export function useVisible<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (!('IntersectionObserver' in window)) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, visible] as const
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export function useScrollScene<T extends HTMLElement>() {
  const [ref, visible] = useVisible<T>()
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const element = ref.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    if (!visible || !element) return
    let frame = 0
    const update = () => {
      const box = element.getBoundingClientRect()
      const scene = element.querySelector('.solar-stage')
      const sceneTop = scene?.getBoundingClientRect().top ?? box.top
      setProgress(reduced.matches ? 0 : clamp01((innerHeight * .91 - sceneTop) / (innerHeight * .8)))
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
    }
  }, [ref, visible])
  return { ref, visible, progress }
}
