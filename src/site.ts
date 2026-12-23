import de from './locales/de.json'
import en from './locales/en.json'
import es from './locales/es.json'
import fr from './locales/fr.json'
import it from './locales/it.json'
import nl from './locales/nl.json'
import pl from './locales/pl.json'
import pt from './locales/pt.json'
import ru from './locales/ru.json'
import sv from './locales/sv.json'

export const repo = 'https://github.com/freakdaniel/Pookie'

// Match UiText.Choices and the flag mapping in Pookie's LanguageOption.
export const languages = {
  de: ['Deutsch', 'de'], en: ['English (US)', 'us'], es: ['Español', 'es'],
  fr: ['Français', 'fr'], it: ['Italiano', 'it'], nl: ['Nederlands', 'nl'],
  pl: ['Polski', 'pl'], pt: ['Português', 'pt'], ru: ['Русский', 'ru'], sv: ['Svenska', 'se'],
}
export type Language = keyof typeof languages
export type Preference = Language | 'auto'
export const copy = { de, en, es, fr, it, nl, pl, pt, ru, sv } satisfies Record<Language, typeof en>

function supported(tag: string): Language {
  const code = tag.toLowerCase().split(/[-_]/)[0]
  return Object.hasOwn(languages, code) ? code as Language : 'en'
}

export function readPreference(): Preference {
  const tag = new URLSearchParams(location.search).get('lang')
  return !tag || tag === 'auto' ? 'auto' : supported(tag)
}

export function resolveLanguage(choice: Preference): Language {
  return choice === 'auto' ? supported(navigator.language || 'en') : choice
}
