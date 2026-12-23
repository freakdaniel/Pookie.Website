import type { CSSProperties, KeyboardEvent } from 'react'
import { scenes } from './scenes'
import { copy, type Language } from './site'
import { useTourScroll } from './useTourScroll'
import Film from './Film'

const count = scenes.length

export default function Showcase({ lang }: { lang: Language }) {
  const { section, pin, index, inView, reduced, show } = useTourScroll()

  function onKey(e: KeyboardEvent, i: number) {
    const keys: Record<string, number> = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: count - 1 }
    if (!(e.key in keys)) return
    e.preventDefault()
    const next = (keys[e.key] + count) % count
    show(next)
    document.getElementById('scene-' + next)?.focus({ preventScroll: true })
  }

  return (
    <section ref={section} id="features" className="relative mt-12" aria-labelledby="features-title">
      <div ref={pin} className="tour-pin">
        <h2 className="sr-only" id="features-title">{copy[lang].features}</h2>
        <div className="stage">
          {scenes.map((item, i) => (
            <div key={item.key} className="scene" id={`panel-${i}`} role="tabpanel"
              style={{ '--accent': item.color, '--side': Math.sign(i - index) } as CSSProperties}
              aria-labelledby={`scene-${i}`} aria-hidden={i !== index}>
              <div className="caption">
                <h3 className="font-bold tracking-tight text-balance">{copy[lang].scenes[item.key].title}</h3>
                <p className="text-pretty text-muted">{copy[lang].scenes[item.key].description}</p>
              </div>
              <Film scene={item.key} lang={lang} active={i === index && inView} reduced={reduced} />
            </div>
          ))}
        </div>
        <div className="tour-controls flex justify-center">
          <div role="tablist" aria-labelledby="features-title" className="pill relative isolate w-full max-w-[898px] p-1 max-[1100px]:max-w-[442px]">
            <div className="pointer-events-none absolute inset-1 -z-10" aria-hidden="true">
              <div className="highlight h-full rounded-full bg-selected" style={{ width: 100 / count + '%', transform: `translateX(${index * 100}%)` }} />
            </div>
            {scenes.map((item, i) => (
              <button key={item.key} id={'scene-' + i} role="tab" aria-selected={index === i} aria-controls={`panel-${i}`}
                aria-label={copy[lang].scenes[item.key].title} title={copy[lang].scenes[item.key].title} tabIndex={i === index ? 0 : -1}
                onClick={() => show(i)} onKeyDown={e => onKey(e, i)} className="segment h-[50px] flex-1 gap-1.5 aria-selected:bg-transparent">
                <img className="size-[clamp(28px,8vw,38px)]" src={`stickle/${item.icon}.png`} alt="" />
                <span className="max-[1100px]:hidden">{copy[lang].scenes[item.key].label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="tour-stops" aria-hidden="true">
        {scenes.map(item => <div key={item.key} />)}
      </div>
    </section>
  )
}
