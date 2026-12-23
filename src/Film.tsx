import { memo, useLayoutEffect, useRef } from 'react'
import { copy, type Language } from './site'
import type { SceneKey } from './scenes'
import Icon from './Icon'
import LibraryDemo from './LibraryDemo'
import SearchDemo from './SearchDemo'

const covers = ['night', 'echo', 'dusk', 'sky', 'tide']
const wave = Array.from({ length: 27 }, (_, i) =>
  15 + Math.abs(Math.sin(i * .15) * 47 + Math.cos(i * .79) * 24 + Math.sin(i * 2.45) * 14))

// Pookie's MixCarousel projection, looping five covers around the focused one.
function pose(position: number) {
  const offset = position - 5 * Math.round(position / 5)
  const d = Math.abs(offset)
  const scale = 1 / (1 + .34 * d + .025 * d * d)
  const x = offset * (.92 - .13 * d)
  const y = -d * (.16 + .006 * d) - .085 * Math.min(1, d * d / 4)
  return {
    transform: `translate(${x * 100}%, ${y * 100}%) rotate(${-.078 * offset}rad) scale(${scale})`,
    opacity: Math.min(1, (2.5 - d) * 2),
    zIndex: Math.round(100 - d * 32),
  }
}

// One full turn ends on the starting cover. Sample the projection along each
// arc, then let the browser interpolate between keyframes without React renders.
function animateCovers(fan: Element) {
  return Array.from(fan.children, (cover, i) => {
    const frames: Keyframe[] = []
    for (let step = 0; step < covers.length; step++) {
      for (let sample = 0; sample <= 24; sample++) {
        const t = sample / 24
        const eased = t * t * (3 - 2 * t)
        frames.push({
          ...pose(i - 1 - step - eased),
          offset: (step + .55 + .45 * t) / covers.length,
        })
      }
    }
    frames.unshift({ ...pose(i - 1), offset: 0 })
    return cover.animate(frames, { duration: 10_000, iterations: Infinity })
  })
}

function Mixes() {
  return (
    <div className="fan">
      {covers.map((cover, i) => (
        <div key={cover} style={pose(i - 1)}>
          <img alt="" src={`covers/${cover}.webp`} /><b>MIX {i + 1}</b>
        </div>
      ))}
    </div>
  )
}

function Song({ cover, title, artist }: { cover: string; title: string; artist: string }) {
  return (
    <div className="song">
      <img alt="" src={`covers/${cover}.webp`} />
      <div>{title}<small>{artist}</small></div>
    </div>
  )
}

// Repeat the edge lines so the last scroll lands on the opening frame.
const lines = ['City lights are fading', 'Midnight on the highway', 'Every turn leads home', 'Dawn is breaking slowly', 'In the rearview mirror']

function SyncedLyrics() {
  return (
    <div className="synced-lyrics">
      <Song cover="night" title="Last Exit" artist="Sunset Drive" />
      <div className="verse">
        <div>{[...lines.slice(-2), ...lines, ...lines.slice(0, 3)].map((line, i) => <p key={i}>{line}</p>)}</div>
      </div>
    </div>
  )
}

function Chat({ lang }: { lang: Language }) {
  return (
    <div className="conversation">
      <p>{copy[lang].question}</p>
      <div className="attachments">
        <img alt="" src="covers/bloom.webp" />
        <img alt="" src="covers/sky.webp" />
        <small><Icon name="play-solid" className="size-3" />0:12</small>
        <span className="reaction"><Icon name="heart-filled" className="size-4" /></span>
      </div>
      <div className="voice">
        <Icon name="microphone" className="mr-2 size-5" />
        {wave.map((height, i) => <i key={i} style={{ height: height + '%' }} />)}
        <small>0:08</small>
      </div>
    </div>
  )
}

type FilmProps = {
  scene: SceneKey
  lang: Language
  active: boolean
  reduced: boolean
}

const Film = memo(function Film({ scene, lang, active, reduced }: FilmProps) {
  const film = useRef<HTMLDivElement>(null)
  const animations = useRef<Animation[]>([])

  useLayoutEffect(() => {
    if (reduced || scene === 'lyrics') return
    const node = film.current!
    const turn = scene === 'mixes' ? animateCovers(node.querySelector('.fan')!) : null
    animations.current = turn ?? node.getAnimations({ subtree: true }).filter(a => a instanceof CSSAnimation)
    return () => {
      turn?.forEach(animation => animation.cancel())
      animations.current = []
    }
  }, [scene, reduced])

  // Freeze the outgoing art during the dissolve and restart on entry.
  useLayoutEffect(() => {
    for (const animation of animations.current) {
      if (active) {
        animation.currentTime = 0
        animation.play()
      } else {
        animation.pause()
      }
    }
  }, [active, reduced])

  return <div ref={film} aria-hidden="true" className="film">
    {scene === 'lyrics' ? <SearchDemo active={active} reduced={reduced} /> : <Artwork scene={scene} lang={lang} />}
  </div>
})

export default Film

function Artwork({ scene, lang }: Pick<FilmProps, 'scene' | 'lang'>) {
  switch (scene) {
    case 'mixes': return <Mixes />
    case 'synced': return <SyncedLyrics />
    case 'library': return <LibraryDemo lang={lang} />
    case 'chat': return <Chat lang={lang} />
    case 'keys': return (
      <div>
        <div className="notification">
          <Song cover="sky" title="Daydream" artist="Blue Hour" />
          <Song cover="dusk" title="Afterglow" artist="Red Shift" />
          <img className="app-logo" alt="" src="favicon.png" />
        </div>
        <div className="keys">
          {['skip-back-solid', 'pause-solid', 'skip-forward-solid'].map(key =>
            <kbd key={key}><Icon name={key} /></kbd>)}
        </div>
      </div>
    )
  }
}
