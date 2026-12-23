import { useLayoutEffect, useState } from 'react'
import Icon from './Icon'

const query = 'midnight on the highway'
const loading = query.length + 1
const found = loading + 1

// Delay after each character, with a short pause between words.
function delay(step: number) {
  if (step === 0) return 580
  if (step === query.length) return 360
  if (step === loading) return 1300
  if (step === found) return 2450
  return query[step - 1] === ' ' ? 175 : [82, 105, 68, 96, 78][step % 5]
}

export default function SearchDemo({ active, reduced }: { active: boolean; reduced: boolean }) {
  const [step, setStep] = useState(0)

  useLayoutEffect(() => {
    if (!active || reduced) return
    let timer: number
    function advance(position: number) {
      setStep(position)
      timer = window.setTimeout(() => advance(position === found ? 0 : position + 1), delay(position))
    }
    advance(0)
    return () => clearTimeout(timer)
  }, [active, reduced])

  const position = reduced ? found : step
  return (
    <div className="search-demo" data-loading={position === loading} data-found={position === found}>
      <div className="query pill">
        <span className="search-activity">
          <Icon name="magnifying-glass" />
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="white" strokeWidth="1.53">
            <circle cx="9" cy="9" r="7.235" opacity=".1" />
            <circle className="spin-arc" cx="9" cy="9" r="7.235" pathLength="360" strokeLinecap="round" />
          </svg>
        </span>
        <span className="typed-query">
          {query.slice(0, position)}
          {position <= query.length && <i key={position} className="caret" />}
        </span>
      </div>
      <div className="match">
        <div className="song">
          <img alt="" src="covers/night.webp" />
          <div>Last Exit<small>Sunset Drive</small></div>
        </div>
        <p>… <mark>{query}</mark> …</p>
      </div>
    </div>
  )
}
