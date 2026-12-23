import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import Icon from './Icon'
import { languages, copy, type Language, type Preference } from './site'

const choices: Preference[] = ['auto', ...Object.keys(languages) as Language[]]

function Flag({ value }: { value: Preference }) {
  return value === 'auto' ? <Icon name="globe" className="size-[18px] justify-self-center" />
    : <img alt="" className="h-4 w-[22px] rounded-[3px] object-cover" src={`flags/${languages[value][1]}.svg`} />
}

export type LanguageProps = {
  lang: Language
  choice: Preference
  onChange: (choice: Preference) => void
}

export default function LanguageMenu({ lang, choice, onChange }: LanguageProps) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const text = copy[lang]

  function focusOption(index: number) {
    const box = list.current!
    const option = box.children[index] as HTMLElement
    option.focus({ preventScroll: true })
    const top = option.offsetTop - 8
    if (top < box.scrollTop) box.scrollTop = top
    else if (top + 64 > box.scrollTop + box.clientHeight) box.scrollTop = top + 64 - box.clientHeight
  }

  useLayoutEffect(() => {
    if (open) focusOption(choices.indexOf(choice))
  }, [open, choice])

  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      if (!menu.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])

  function close() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  function onKey(e: KeyboardEvent, index: number) {
    const last = choices.length - 1
    if (e.key === 'Escape') close()
    else if (e.key === 'Home') focusOption(0)
    else if (e.key === 'End') focusOption(last)
    else if (e.key === 'ArrowUp') focusOption(Math.max(0, index - 1))
    else if (e.key === 'ArrowDown') focusOption(Math.min(last, index + 1))
    else return
    e.preventDefault()
  }

  return (
    <div ref={menu} className="relative justify-self-end text-sm font-medium">
      <button ref={trigger} id="language" aria-label={text.language} aria-expanded={open}
        title={choice === 'auto' ? `${text.auto} · ${languages[lang][0]}` : languages[lang][0]}
        aria-haspopup="listbox" aria-controls="language-options" className="glass pill h-12 justify-center gap-2.5 px-3.5 max-[670px]:size-10 max-[670px]:px-0"
        onClick={() => setOpen(!open)}
        onKeyDown={e => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true) }
          if (e.key === 'Escape') close()
        }}>
        <Flag value={choice} />
        <span className="uppercase max-[670px]:hidden">{lang}</span>
        <Icon name="caret-down" className={`size-4 text-muted max-[670px]:hidden ${open ? 'rotate-180' : ''}`} />
      </button>
      <div id="language-options" ref={list} role="listbox" aria-label={text.language} inert={!open}
        onWheel={e => e.stopPropagation()} onTouchStart={e => e.stopPropagation()} onTouchMove={e => e.stopPropagation()}>
        {choices.map((value, i) => (
          <button key={value} role="option" aria-selected={value === choice} tabIndex={-1}
            id={value} lang={value === 'auto' ? lang : value} onKeyDown={e => onKey(e, i)}
            onClick={() => { onChange(value); close() }}>
            <Flag value={value} />
            {value === 'auto' ? text.auto : languages[value][0]}
            {value === choice && <Icon name="check" />}
          </button>
        ))}
      </div>
    </div>
  )
}
