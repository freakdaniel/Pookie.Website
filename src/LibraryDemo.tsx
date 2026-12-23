import clock from './assets/pixel-clock.png?inline'
import { copy, type Language } from './site'

const history = [
  { title: 'Daydream', cover: 'sky' },
  { title: 'Violet', cover: 'bloom' },
  { title: 'Undertow', cover: 'tide' },
]

export default function LibraryDemo({ lang }: { lang: Language }) {
  const t = copy[lang]
  return (
    <div className="collection">
      <div className="shortcut likes">
        <img alt="" src="stickle/library.png" />
        <div>
          {t.likes}
          <small>
            <span>405 {t.tracks}</span>
            <span>406 {t.tracks}</span>
          </small>
        </div>
        <div className="stack">
          <div><img alt="" src="covers/echo.webp" /><img alt="" src="covers/night.webp" /></div>
          <div><img alt="" src="covers/night.webp" /><img alt="" src="covers/bloom.webp" /></div>
        </div>
      </div>
      <div className="shortcut history">
        <img alt="" src={clock} />
        <div>
          {t.history}
          <small>{history.map(({ title }) => <span key={title}>{title}</span>)}</small>
        </div>
        <div className="stack">
          {history.map(({ cover }) => <img key={cover} alt="" src={`covers/${cover}.webp`} />)}
        </div>
      </div>
    </div>
  )
}
