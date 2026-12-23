import { useLayoutEffect, useRef } from 'react'

// Adapt Pookie's SegmentedSelector to three segments of potentially different widths.
function place(pill: HTMLSpanElement, animate: boolean) {
  const group = pill.parentElement!
  const selected = group.querySelector<HTMLElement>('[aria-current], [aria-pressed=true]')!
  const origin = group.getBoundingClientRect().left + group.clientLeft
  const target = selected.getBoundingClientRect()
  const x = target.left - origin
  const transform = `translateX(${x}px)`
  const width = `${target.width}px`
  if (pill.style.transform === transform && pill.style.width === width) return

  // Read the in-flight surface before cancelling so a second click retargets it.
  const current = pill.getBoundingClientRect()
  pill.getAnimations().forEach(animation => animation.cancel())
  pill.style.width = width
  pill.style.transform = transform
  if (!animate || !current.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const from = current.left - origin + current.width / 2
  const distance = x + target.width / 2 - from
  const stretch = Math.max(0, (target.height - current.height) / 12)
  const baseWidth = current.width / (1 + stretch)
  const travel = Math.min(1, Math.abs(distance) / target.width)
  const frames = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24
    const amount = stretch * (1 - t) + .16 * travel * Math.sin(Math.PI * t)
    const w = (baseWidth + (target.width - baseWidth) * t) * (1 + amount)
    const left = from + distance * t - w / 2
    return {
      width: `${w}px`,
      transform: `translateX(${left}px) scaleY(${1 - amount * 12 / target.height})`,
    }
  })
  pill.animate(frames, { duration: 220, easing: 'cubic-bezier(.2, 0, 0, 1)' })
}

export default function SelectionPill({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const pill = ref.current!
    const observer = new ResizeObserver(() => place(pill, false))
    // Fonts, language changes and responsive padding can move any sibling.
    const group = pill.parentElement!
    observer.observe(group)
    group.querySelectorAll('.segment').forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => place(ref.current!, true), [value])

  return <span aria-hidden="true" ref={ref} className="selection-pill" />
}
