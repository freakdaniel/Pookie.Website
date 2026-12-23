import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { copy, repo, type Language } from './site'
import Icon from './Icon'
import SelectionPill from './SelectionPill'
import packages from './packages.json'

const version = import.meta.env.VITE_POOKIE_VERSION || '0.0.2'
const platforms = Object.keys(packages) as (keyof typeof packages)[]
const maxRows = Math.max(...platforms.map(name => packages[name].length))

function detectPlatform() {
  const agent = navigator as Navigator & { userAgentData?: { platform: string } }
  const platform = agent.userAgentData?.platform || agent.platform
  return /Mac/i.test(platform) ? 'macOS' : /Linux/i.test(platform) ? 'Linux' : 'Windows'
}

export default function Downloads({ lang }: { lang: Language }) {
  const [os, setOs] = useState<keyof typeof packages>(detectPlatform)
  const selector = useRef<HTMLDivElement>(null)
  const t = copy[lang]

  // The six viewport-sized scenes above us all change height on resize.
  // Keep the platform selector in place if the reader is already here.
  useLayoutEffect(() => {
    const control = selector.current!
    let top = control.getBoundingClientRect().top
    let height = innerHeight
    function remember() {
      top = control.getBoundingClientRect().top
      height = innerHeight
    }
    function resize() {
      if (top < height * .65) {
        const delta = control.getBoundingClientRect().top - top
        window.scrollBy({ top: delta, behavior: 'instant' })
      }
      remember()
    }
    window.addEventListener('scroll', remember, { passive: true })
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('scroll', remember)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <section id="download" aria-labelledby="download-title" className="mx-auto mt-24 max-w-[568px] px-4 text-center">
      <h2 id="download-title">{t.get}</h2>
      <p className="mt-3 text-muted">{t.version} {version} · {t.included}</p>
      <div ref={selector} className="pill segmented mx-auto mt-8 mb-6 max-w-[364px] p-1" role="group" aria-label={t.os}>
        <SelectionPill value={os} />
        {platforms.map((name, i) => (
          <button key={name} id={`os-${i}`} className="segment flex-1 max-[390px]:gap-1 max-[390px]:text-xs"
            aria-pressed={name === os} onClick={() => setOs(name)}>
            <Icon name={name.toLowerCase()} className={name === 'Windows' ? 'size-4' : 'size-5'} />
            <span className="nav-label">{name}</span>
          </button>
        ))}
      </div>
      <div className="package-space" style={{ '--rows': packages[os].length, '--max-rows': maxRows } as CSSProperties}>
        <div className="package-list overflow-clip rounded-2xl bg-card text-left">
          <div key={os} className="divide-y divide-white/10">
            {packages[os].map(pkg => (
              <a key={pkg.file} id={'package-' + pkg.file}
                className="flex items-center justify-between gap-2 px-5 font-medium hover:bg-secondary focus-visible:-outline-offset-3 max-[480px]:px-3 max-[480px]:text-sm"
                href={`${repo}/releases/download/v${version}/Pookie-${version}-${pkg.file}`}>
                {'key' in pkg ? t[pkg.key as 'installer' | 'portable'] : pkg.label}
                <span className="flex items-center gap-3 text-sm text-muted">
                  {pkg.file.slice(pkg.file.lastIndexOf('.'))}<Icon name="download-simple" />
                </span>
              </a>
            ))}
          </div>
        </div>
        <a className="mt-4 inline-flex min-h-11 items-center gap-3 text-sm text-muted hover:text-foreground hover:underline"
          href={repo + '/releases'}>
          <Icon name="arrow-square-out" />{t.releases}
        </a>
      </div>
    </section>
  )
}
