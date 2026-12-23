import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { scenes } from './scenes'

const last = scenes.length - 1
const wheelIdleMs = 180
const wheelThreshold = 20
const swipeThreshold = 36

// Scroll selects a scene. Neither the transition nor the film uses scroll time.
export function useTourScroll() {
  const section = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const step = useRef(1)
  const [index, setIndex] = useState(0)
  const [inView, setInView] = useState(false)
  const [reduced, setReduced] = useState(false)

  const show = useCallback((next: number) => {
    // Skip intermediate chapters for direct navigation. CSS blends the two scenes.
    const start = scrollY + section.current!.getBoundingClientRect().top
    window.scrollTo({ top: start + next * step.current, behavior: 'instant' })
  }, [])

  useLayoutEffect(() => {
    const track = section.current!
    const panel = pin.current!
    const media = matchMedia('(prefers-reduced-motion: reduce)')

    function sync() {
      const { top } = track.getBoundingClientRect()
      const position = -top / step.current
      setIndex(Math.max(0, Math.min(last, Math.round(position))))
      // Let the first and last scenes play while entering or leaving the tour.
      const margin = window.innerHeight * .45
      setInView(top < margin && top > -step.current * last - margin)
    }
    function measure() {
      step.current = Math.max(1, (track.offsetHeight - panel.offsetHeight) / last)
      sync()
    }
    function onMotionChange() { setReduced(media.matches) }

    function target(delta: number) {
      const offset = -track.getBoundingClientRect().top
      const end = last * step.current
      const direction = Math.sign(delta)
      // Outside the tour, preserve normal page scrolling up to its entrance.
      if (offset < -1) return offset + delta >= 0 ? 0 : null
      if (offset > end + 1) return offset + delta <= end ? last : null
      const next = Math.round(offset / step.current) + direction
      return next >= 0 && next <= last ? next : null
    }

    // Trackpads keep sending wheel events after the fingers lift. Consume that
    // tail even on arrival at the last scene, then let a fresh gesture leave.
    let lastWheel = -Infinity
    let distance = 0
    let switched = false
    function onWheel(event: WheelEvent) {
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey ||
          Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return

      const unit = event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? innerHeight
        : event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1
      const delta = event.deltaY * unit
      if (event.timeStamp - lastWheel > wheelIdleMs) {
        distance = 0
        switched = false
      }
      lastWheel = event.timeStamp
      if (switched) {
        event.preventDefault()
        return
      }

      const next = target(delta)
      if (next === null) return
      event.preventDefault()
      distance = Math.sign(distance) === Math.sign(delta) ? distance + delta : delta
      if (Math.abs(distance) < wheelThreshold) return
      show(next)
      switched = true
    }

    // A continuous touch has a real start and end. Suppress momentum only for
    // vertical swipes inside the pinned section, leaving pinch zoom untouched.
    let start: Touch | null = null
    let swiped = false
    function onTouchStart(event: TouchEvent) {
      start = event.touches.length === 1 ? event.touches[0] : null
      swiped = false
    }
    function onTouchMove(event: TouchEvent) {
      if (!start || !event.cancelable || event.defaultPrevented) return
      if (swiped) {
        event.preventDefault()
        return
      }
      const finger = event.touches[0]
      const delta = start.clientY - finger.clientY
      if (Math.abs(delta) <= Math.abs(start.clientX - finger.clientX)) return
      const next = target(delta)
      if (next === null) return
      event.preventDefault()
      if (Math.abs(delta) < swipeThreshold) return
      show(next)
      swiped = true
    }

    measure()
    onMotionChange()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    observer.observe(panel)
    observer.observe(document.body)
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('resize', measure)
    media.addEventListener('change', onMotionChange)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', sync)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('resize', measure)
      media.removeEventListener('change', onMotionChange)
    }
  }, [show])

  return { section, pin, index, inView, reduced, show }
}
