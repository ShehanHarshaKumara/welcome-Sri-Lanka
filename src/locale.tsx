import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import japanese from "./locales/ja.json"
import korean from "./locales/ko.json"
import russian from "./locales/ru.json"

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
  { code: "ru", label: "Русский" },
] as const

export type Language = (typeof LANGUAGES)[number]["code"]
type MessageValue = string | number | null | undefined
export type Translate = <T extends string | null | undefined>(
  message: T,
  ...values: MessageValue[]
) => string | Extract<T, null | undefined>

const dictionaries: Record<Exclude<Language, "en">, Record<string, string>> = {
  ja: japanese,
  ko: korean,
  ru: russian,
}
const storageKey = "lanka-ravana-tours.language"

export function isLanguage(value: string | null): value is Language {
  return LANGUAGES.some(({ code }) => code === value)
}

function readLanguage(): Language {
  try {
    const saved = localStorage.getItem(storageKey)
    if (isLanguage(saved)) return saved
  } catch {
    // The selector still works when the browser blocks storage.
  }
  return "en"
}

export function translatorFor(lang: Language): Translate {
  const dictionary = lang === "en" ? undefined : dictionaries[lang]
  return (message, ...values) => {
    if (message == null) return message as Extract<typeof message, null | undefined>
    const key = message.replace(/\s+/g, " ").trim()
    const translation = dictionary && Object.prototype.hasOwnProperty.call(dictionary, key) ? dictionary[key] : message

    return values.length === 0
      ? translation
      : translation.replace(/\{(\d+)\}/g, (placeholder, index) =>
          Number(index) < values.length ? String(values[Number(index)] ?? "") : placeholder,
        )
  }
}

type Locale = { lang: Language; setLang: (lang: Language) => void; t: Translate }
const LocaleContext = createContext<Locale | null>(null)

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(readLanguage)
  const value = useMemo(() => ({ lang, setLang, t: translatorFor(lang) }), [lang])

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(storageKey, lang)
    } catch {
      // Language remains available for this visit.
    }
  }, [lang])

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const locale = useContext(LocaleContext)
  if (!locale) throw new Error("LocaleProvider is required")
  return locale
}
