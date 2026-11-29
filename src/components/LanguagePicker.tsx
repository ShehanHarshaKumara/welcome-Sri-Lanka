import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import englishFlag from "../assets/language-flag-gb.png"
import japaneseFlag from "../assets/language-flag-jp.png"
import koreanFlag from "../assets/language-flag-kr.png"
import russianFlag from "../assets/language-flag-ru.png"
import { LANGUAGES, useLocale, type Language } from "../locale"

const flags: Record<Language, string> = {
  en: englishFlag,
  ja: japaneseFlag,
  ko: koreanFlag,
  ru: russianFlag,
}

function LanguageFlag({ code }: { code: Language }) {
  return <img src={flags[code]} alt="" className="h-auto w-5 shrink-0 rounded-[2px] shadow-sm" />
}

export default function LanguagePicker({ onOpen }: { onOpen: () => void }) {
  const { lang, setLang, t } = useLocale()
  const [open, setOpen] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const labelId = useId()
  const currentId = useId()
  const current = LANGUAGES.find(({ code }) => code === lang) ?? LANGUAGES[0]

  useEffect(() => {
    if (!open) return

    function dismissOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener("pointerdown", dismissOnOutsidePress)
    return () => document.removeEventListener("pointerdown", dismissOnOutsidePress)
  }, [open])

  function dismissWithEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (!open || event.key !== "Escape") return
    event.stopPropagation()
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div
      ref={pickerRef}
      className="relative z-10 shrink-0"
      onKeyDown={dismissWithEscape}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-labelledby={`${labelId} ${currentId}`}
        aria-controls={listId}
        aria-expanded={open}
        onClick={() => {
          if (!open) onOpen()
          setOpen(!open)
        }}
        className="flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-[#051d2b]/58 px-2.5 text-xs font-semibold text-white transition-colors hover:border-white/35 hover:bg-[#051d2b]/72 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8f5d8] aria-expanded:border-[#b8f5d8]/45 aria-expanded:bg-[#051d2b]/72 lg:px-3"
      >
        <span id={labelId} className="sr-only">{t("Choose language")}</span>
        <LanguageFlag code={current.code} />
        <span id={currentId} lang={current.code} className="sr-only whitespace-nowrap lg:not-sr-only">{current.label}</span>
        <span aria-hidden="true" className="lg:hidden">{current.code.toUpperCase()}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          className={`size-3 text-[#b8f5d8] motion-safe:transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        id={listId}
        role="group"
        aria-labelledby={labelId}
        hidden={!open}
        className="absolute top-full right-0 z-20 mt-2 w-48 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/15 bg-[#082a38] p-1.5 shadow-[0_16px_44px_rgba(1,15,24,.45)] motion-safe:transition-[opacity,transform] motion-safe:starting:-translate-y-1 motion-safe:starting:opacity-0"
      >
        {LANGUAGES.map(({ code, label }) => (
          <button
            type="button"
            key={code}
            lang={code}
            aria-pressed={code === lang}
            onClick={() => {
              setLang(code)
              setOpen(false)
              triggerRef.current?.focus()
            }}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2 text-left text-sm font-medium text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#b8f5d8] aria-pressed:bg-[#b8f5d8]/12 aria-pressed:text-[#c5f9e0]"
          >
            <span className="grid h-7 w-8 shrink-0 place-items-center rounded-md bg-white/8">
              <LanguageFlag code={code} />
            </span>
            <span>{label}</span>
            {code === lang && (
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="ml-auto size-4 shrink-0">
                <path d="m3.5 8 3 3.1 6-6.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
