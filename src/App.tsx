import { useEffect, useState, type MouseEvent } from 'react'
import Icon from './Icon'
import SelectionPill from './SelectionPill'
import Downloads from './Downloads'
import Showcase from './Showcase'
import LanguageMenu, { type LanguageProps } from './LanguageMenu'
import { repo, copy, readPreference, resolveLanguage, type Language, type Preference } from './site'

const links = [
  { id: 'home', icon: 'house-simple' },
  { id: 'features', icon: 'squares-four' },
  { id: 'download', icon: 'download-simple' },
] as const

// ShellLayout.Nav animates the glyph on activation, independently of the ink.
function activateIcon(link: HTMLAnchorElement, id: string) {
  if (link.hasAttribute('aria-current') || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const glyph = link.querySelector('span')!
  const frames = Array.from({ length: 17 }, (_, i) => {
    const amount = Math.sin(Math.PI * i / 16)
    return { transform: id === 'features' ? `scale(${1 + .18 * amount})`
      : `translateY(${(id === 'home' ? -3.2 : 3.2) * amount}px)` }
  })
  glyph.animate(frames, { duration: 300, easing: 'cubic-bezier(.3, 0, .2, 1)' })
}

function Header(props: LanguageProps) {
  const [active, setActive] = useState<string>(() => links.find(link => '#' + link.id === location.hash)?.id ?? 'home')
  const [destination, setDestination] = useState<string | null>(null)
  const current = destination ?? active

  // Keep the clicked destination selected while native scrolling crosses other sections.
  function navigate(e: MouseEvent<HTMLAnchorElement>, id: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    if (e.currentTarget.id !== 'brand') activateIcon(e.currentTarget, id)
    setDestination(id)
  }

  useEffect(() => {
    if (!destination) return
    let timer: number
    function waitForScrollEnd() {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setDestination(null), 150)
    }
    waitForScrollEnd()
    window.addEventListener('scroll', waitForScrollEnd, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', waitForScrollEnd)
    }
  }, [destination])

  const text = copy[props.lang]

  useEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id)!)
    function markSection() {
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const section = sections.findLast(s => s.getBoundingClientRect().top <= innerHeight * 0.45)
      setActive(bottom && scrollY > 0 ? 'download' : section?.id ?? 'home')
    }
    const observer = new ResizeObserver(markSection)
    observer.observe(document.body)
    window.addEventListener('scroll', markSection, { passive: true })
    window.addEventListener('resize', markSection)
    if (!location.hash) markSection()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', markSection)
      window.removeEventListener('resize', markSection)
    }
  }, [])

  return (
    <header className="shell-header sticky top-0 z-50">
      <div className="mx-auto grid max-w-[1536px] grid-cols-[1fr_auto_1fr] items-center px-[4vw] py-4 max-[800px]:py-3 max-[670px]:px-3 max-[420px]:px-1">
        <a id="brand" onClick={e => navigate(e, 'home')} className="glass flex h-12 items-center justify-self-start rounded-full px-3 max-[670px]:size-10 max-[670px]:justify-center max-[670px]:px-0" href="#home">
          <img className="w-9 max-[670px]:w-7" src="logo.svg" width="48" height="45"
            alt={`Pookie · ${text.home}`} />
        </a>
        <nav className="glass pill segmented gap-2 p-1 max-[670px]:gap-1 max-[360px]:gap-0" aria-label={text.navigation}>
          <SelectionPill value={current} />
          {links.map(({ id, icon }) => (
            <a key={id} id={`nav-${id}`} href={`#${id}`} aria-current={current === id ? 'location' : undefined}
              onClick={e => navigate(e, id)}
              className="segment h-10 gap-1.5 px-3 max-[670px]:px-2 max-[420px]:px-1.5 max-[420px]:text-[13px] max-[365px]:px-1 max-[365px]:text-xs">
              <Icon name={icon} className="size-[18px] max-[500px]:hidden" /><span className="nav-label">{text[id]}</span>
            </a>
          ))}
        </nav>
        <LanguageMenu {...props} />
      </div>
    </header>
  )
}

function Hero({ lang }: { lang: Language }) {
  const t = copy[lang]
  return (
    <section className="isolate overflow-clip pt-[clamp(44px,7vh,80px)] text-center" aria-labelledby="name">
      <h1 id="name" className="text-[clamp(72px,7.6vw,112px)] leading-[1.05] font-bold tracking-[-.035em]">Pookie</h1>
      <p className="mx-auto mt-4 px-3 text-[clamp(18px,1.65vw,24px)] tracking-[-.015em] text-muted max-[700px]:text-[clamp(16px,5vw,18px)]">
        {t.hero.split('SoundCloud')[0]}<strong className="font-semibold text-foreground">SoundCloud</strong>{t.hero.split('SoundCloud')[1]}{' '}
        <span className="max-[700px]:block">{t.platforms}</span>
      </p>
      <div className="mt-9 mb-6 flex justify-center gap-3 max-[700px]:mt-6 max-[405px]:gap-2">
        <a className="action bg-foreground text-background hover:bg-white/85" id="get" href="#download">
          <Icon name="download-simple" className="size-6 max-[700px]:size-5" />
          {t.get}
        </a>
        <a className="action pill hover:bg-secondary" id="github" href={repo}>
          <Icon name="github" className="size-6 max-[700px]:size-5" />GitHub
        </a>
      </div>
      <picture className="preview relative mx-auto block max-w-[1600px]">
        <source media="(max-width: 700px)" srcSet="home.png" width="1050" height="767" />
        <img src="home-fan.png" className="w-full" width="1920" height="844" fetchPriority="high"
          alt={t.preview} />
      </picture>
    </section>
  )
}

function Footer({ lang }: { lang: Language }) {
  const t = copy[lang]
  return (
    <footer className="mx-auto mt-16 max-w-[1120px] border-t border-white/10 px-4 py-8 text-center text-sm text-muted">
      <p>{t.disclaimer}</p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-10 max-[570px]:flex-col">
        <a href={repo + '/issues'}>{t.issue}</a>
        <a href="https://icons8.com/icons/3d-stickle">{t.art}</a>
        <a href="licenses/credits.txt">{t.licenses}</a>
      </div>
    </footer>
  )
}

export default function App() {
  const [choice, setChoice] = useState(readPreference)
  const [system, setSystem] = useState(() => resolveLanguage('auto'))
  const lang = choice === 'auto' ? system : choice

  useEffect(() => {
    const t = copy[lang]
    document.documentElement.lang = lang
    document.title = `Pookie — SoundCloud ${t.platforms}`
    document.querySelector('meta[name=description]')?.setAttribute('content', `${t.hero} ${t.platforms}. ${t.scenes.mixes.description}`)
  }, [lang])

  useEffect(() => {
    const sync = () => setChoice(readPreference())
    const detect = () => setSystem(resolveLanguage('auto'))
    window.addEventListener('popstate', sync)
    window.addEventListener('languagechange', detect)
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('languagechange', detect)
    }
  }, [])

  function changeLanguage(locale: Preference) {
    const url = new URL(location.href)
    if (locale === 'auto') url.searchParams.delete('lang')
    else url.searchParams.set('lang', locale)
    history.replaceState(null, '', url)
    setChoice(locale)
  }

  return (
    <>
      <Header lang={lang} choice={choice} onChange={changeLanguage} />
      <main>
        <Hero lang={lang} />
        <Showcase lang={lang} />
        <Downloads lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  )
}
