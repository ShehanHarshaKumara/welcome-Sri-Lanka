import { useLocale, type Translate } from "../locale"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { contactDetails } from "../contact"

type TourPhoto = { file: string; location: string }

export type Tour = {
  title: string
  days: string
  price: string
  type: string
  img: string
  style: "Discovery" | "Relaxed" | "Active"
  photos: [TourPhoto, ...TourPhoto[]]
  highlights: string[]
  description: string
  itinerary: { days: string; plan: string }[]
  bestFor: string
  rating: string
  reviews: number
}

const experiences: Record<string, string> = {
  Cultural: "Culture",
  Beach: "Coast",
  Coastal: "Coast",
  Active: "Adventure",
  Signature: "Island highlights",
}

const durationBands = [
  { label: "Up to 6 days", min: 1, max: 6 },
  { label: "7–10 days", min: 7, max: 10 },
  { label: "11+ days", min: 11, max: Infinity },
]
const filterPillClass = "inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-[#cbdcd2] bg-white px-3 py-2 text-sm font-medium text-[#31584b] transition-colors hover:border-[#2d725e] peer-checked:border-[#17483a] peer-checked:bg-[#17483a] peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#1d6c57]"
const detailClass = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-[#b4c8bd] px-3 py-2 text-center text-sm font-semibold text-[#17483a] transition-colors hover:bg-[#eaf3ed]"
const quoteClass = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-[#17483a] px-3 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-[#22614e]"
const quoteFieldClass = "min-h-12 w-full min-w-0 rounded-xl border border-[#d6e4dc] bg-[#f2f7f3] px-3.5 py-2.5 text-base font-normal text-[#153d33] placeholder:text-[#597068] focus:border-[#27765e] focus:bg-white focus:outline-2 focus:outline-offset-2 focus:outline-[#27765e]"
const quoteSecondaryClass = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-[#d6e4dc] bg-white px-3 py-2 text-center text-sm font-semibold text-[#17483a] transition-colors hover:border-[#9cb9a9] hover:bg-[#eff6f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27765e]"
const galleryButtonClass = "grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/40 bg-[#0b2e26]/85 text-lg text-white hover:bg-[#164f40] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
const rotationDelay = 6_000

function experienceOf(tour: Tour) {
  return experiences[tour.type] ?? tour.type
}

function durationOf(tour: Tour) {
  const days = Number.parseInt(tour.days)
  return durationBands.find(({ min, max }) => days >= min && days <= max)?.label
}

function dailyEstimate(tour: Tour, t: Translate) {
  const price = Number(tour.price.replace(/[$,]/g, ""))
  const days = Number.parseInt(tour.days)
  if (price > 0 && days > 0) return t("About ${0} per person per day", Math.round(price / days).toLocaleString("en-US"))
  return ""
}

function TourQuoteSummary({ tour }: { tour: Tour }) {
  const { t, lang } = useLocale()
  return (
    <div className="relative isolate flex min-h-36 min-w-0 flex-col justify-end overflow-hidden bg-[#12382e] p-5 pr-14 text-white md:p-7">
      <img
        src={`${import.meta.env.BASE_URL}assets/${tour.photos[0].file}`}
        alt=""
        className="absolute inset-0 -z-20 h-full! w-full object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#08241b] via-[#0b2d24]/85 to-[#153d33]/25 md:via-[#0b2d24]/35" />
      <p className="text-xs font-semibold text-[#d6f0e2]">{(lang === "en" ? tour.days.toLowerCase() : t(tour.days))} · {t(experienceOf(tour))}</p>
      <p className="mt-1.5 font-['Instrument_Serif'] text-3xl leading-none text-white md:text-4xl">{t(tour.title)}</p>
      <p className="mt-2 text-xs text-[#e1f2e8] md:mt-4 md:border-t md:border-white/25 md:pt-4 md:text-sm">
        {t("From")}{" "}<strong className="font-semibold text-white">{tour.price}</strong>{" "}{t("per person")}
      </p>
    </div>
  )
}

function TourQuoteRequest({ tour }: { tour: Tour }) {
  const { t } = useLocale()
  const [dates, setDates] = useState("")
  const [travellers, setTravellers] = useState("")
  const [notes, setNotes] = useState("")
  const [status, setStatus] = useState<"copied" | "manual" | null>(null)
  const draftRef = useRef<HTMLTextAreaElement>(null)
  const recipient = contactDetails.email
  const subject = t("Tour quote request - {0}", t(tour.title))
  const body = [
    t("Hello Lanka Ravana Tours,"),
    "",
    t("I'd like an itemized quote for {0} ({1}).", t(tour.title), t(tour.days)),
    t("Travel dates: {0}", dates.trim() || t("Flexible")),
    t("Travellers: {0}", travellers.trim() || t("To be confirmed")),
    t("Hotel or activity preferences: {0}", notes.trim() || t("Open to suggestions")),
    "",
    t("Please confirm the total and what it covers, including transport, stays, meals and entry fees."),
    t("Thank you!"),
  ].join("\r\n")
  const draft = [t("To: {0}", recipient), t("Subject: {0}", subject), "", body].join("\r\n")
  const gmailParameters = new URLSearchParams({ view: "cm", fs: "1", to: recipient, su: subject, body })
  const emailHref = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

  useEffect(() => {
    if (status === "manual") {
      draftRef.current?.focus()
      draftRef.current?.select()
    }
  }, [status])

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(draft)
      setStatus("copied")
    } catch {
      setStatus("manual")
      draftRef.current?.focus()
      draftRef.current?.select()
    }
  }

  return (
    <div className="mt-2.5">
      <p id="tour-quote-description" className="max-w-sm text-sm leading-6 text-[#425b52]">
        {t("Share any trip details you know. Your email opens as a draft for you to review and send.")}
      </p>
      <fieldset className="mt-5 min-w-0 border-t border-[#dce7de]">
        <legend className="pr-3 text-sm font-semibold text-[#153d33]">{t("Trip details")}{" "}<span className="ml-1 font-normal text-[#526b61]">{t("(optional)")}</span></legend>
        <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
          <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
            {t("Travel dates")}
            <input className={quoteFieldClass} value={dates} maxLength={60} placeholder={t("e.g. August 10–16")} onChange={(event) => { setDates(event.target.value); setStatus(null) }} />
          </label>
          <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
            {t("Travellers")}
            <input className={quoteFieldClass} value={travellers} maxLength={40} placeholder={t("e.g. 2 adults")} onChange={(event) => { setTravellers(event.target.value); setStatus(null) }} />
          </label>
          <label className="grid min-w-0 gap-1.5 text-sm font-semibold sm:col-span-2">
            {t("Hotel or activity preferences")}
            <textarea className={`${quoteFieldClass} resize-y`} value={notes} rows={2} maxLength={240} placeholder={t("e.g. Mid-range hotels and an extra beach day")} onChange={(event) => { setNotes(event.target.value); setStatus(null) }} />
          </label>
        </div>
      </fieldset>
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <a href={`https://mail.google.com/mail/?${gmailParameters}`} className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#17483a] px-4 py-3 text-center text-sm font-semibold text-white shadow-[0_4px_14px_#17483a29] transition-colors hover:bg-[#22614e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27765e]" target="_blank" rel="noopener noreferrer">
          {t("Open in Gmail")}{" "}<span aria-hidden="true">↗</span>
        </a>
        <a href={emailHref} className={quoteSecondaryClass}>{t("Use email app")}</a>
        <button type="button" className={quoteSecondaryClass} onClick={() => void copyRequest()}>{t("Copy request")}</button>
      </div>
      <p className="mt-4 text-xs leading-5 text-[#425b52] [overflow-wrap:anywhere]">{t("To")}{" "}<strong className="font-semibold">{recipient}</strong></p>
      <p role="status" className="text-sm text-[#31584b] not-empty:mt-2">
        {status === "copied" && t("Request copied. Paste it into an email when you’re ready.")}
        {status === "manual" && t("Select and copy the draft below.")}
      </p>
      {status === "manual" && (
        <textarea ref={draftRef} aria-label={t("Quote request draft")} className={`${quoteFieldClass} mt-2`} readOnly rows={6} value={draft} />
      )}
    </div>
  )
}

function TourFilterGroup({ name, label, options, value, onChange }: {
  name: string
  label: string
  options: string[]
  value: string
  onChange: (option: string) => void
}) {
  const { t } = useLocale()
  return (
    <fieldset className="min-w-0 border-t border-[#d6e4db] pt-4">
      <legend className="pr-3 text-sm font-bold text-[#153d33]">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {["", ...options].map((option) => (
          <label key={option}>
            <input
              className="peer sr-only"
              type="radio"
              name={name}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
            />
            <span className={filterPillClass}>{t(option) || t("All")}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function TourGallery({ tour, reducedMotion, isPageActive }: {
  tour: Tour
  reducedMotion: boolean
  isPageActive: boolean
}) {
  const { t } = useLocale()
  const [photoIndex, setPhotoIndex] = useState(0)
  const [playbackPreference, setPlaybackPreference] = useState<boolean | null>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const galleryRef = useRef<HTMLElement>(null)
  const { photos } = tour
  const photo = photos[photoIndex]
  const canRotate = photos.length > 1
  const playbackEnabled = playbackPreference ?? !reducedMotion
  const isRotating = canRotate && playbackEnabled && isVisible && !isHovered && isPageActive
  const assetBase = `${import.meta.env.BASE_URL}assets/`

  useEffect(() => {
    const gallery = galleryRef.current
    if (!gallery) return
    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting && entry.intersectionRatio >= 0.35)
    }, { threshold: 0.35 })
    observer.observe(gallery)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isRotating) return
    const timer = window.setTimeout(() => {
      setPhotoIndex((index) => (index + 1) % photos.length)
    }, rotationDelay)
    return () => window.clearTimeout(timer)
  }, [isRotating, photoIndex, photos.length])

  useEffect(() => {
    if (!isRotating) return
    const upcomingPhoto = new Image()
    upcomingPhoto.src = assetBase + photos[(photoIndex + 1) % photos.length].file
  }, [assetBase, isRotating, photoIndex, photos])

  function movePhoto(offset: number) {
    setPlaybackPreference(false)
    setPhotoIndex((index) => (index + offset + photos.length) % photos.length)
  }

  return (
    <figure
      ref={galleryRef}
      aria-label={t("Photos for {0}", t(tour.title))}
      className="relative aspect-[4/3] overflow-hidden bg-[#dce9e0] sm:aspect-[2/1]"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setIsHovered(true) }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setIsHovered(false) }}
    >
      <img
        src={assetBase + photo.file}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={(event) => {
          if (!reducedMotion) {
            event.currentTarget.animate([{ opacity: 0.65 }, { opacity: 1 }], { duration: 300, easing: "ease-out" })
          }
        }}
        className="absolute inset-0 h-full! w-full object-cover"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#081e18]/90 to-transparent" />
      <figcaption aria-live={isRotating ? "off" : "polite"} className="absolute bottom-14 left-4 right-4 text-sm font-semibold text-white sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[45%]">
        <span className="sr-only">{t("Photo")}{" "}{photoIndex + 1}{" "}{t("of")}{" "}{photos.length}. </span>
        {t(photo.location)}
      </figcaption>
      {canRotate && (
        <>
          <button
            type="button"
            aria-label={playbackEnabled ? t("Pause the photo slideshow for {0}", t(tour.title)) : t("Play the photo slideshow for {0}", t(tour.title))}
            onClick={() => setPlaybackPreference(!playbackEnabled)}
            className={`${galleryButtonClass} absolute left-3 top-3 sm:left-5 sm:top-5`}
          >
            <span aria-hidden="true">{playbackEnabled ? "Ⅱ" : "▶"}</span>
          </button>
          <div
            role="group"
            aria-label={t("Photo controls for {0}", t(tour.title))}
            className="absolute bottom-2 right-3 flex items-center gap-1.5 sm:bottom-3 sm:right-5"
            onFocusCapture={() => setPlaybackPreference(false)}
          >
            <button type="button" aria-label={t("Previous photo")} onClick={() => movePhoto(-1)} className={galleryButtonClass}>
              <span aria-hidden="true">‹</span>
            </button>
            <div className="flex items-center rounded-full border border-white/30 bg-[#0b2e26]/85 px-1">
              {photos.map(({ file, location }, index) => (
                <button
                  key={file}
                  type="button"
                  aria-label={t("Show photo of {0}", t(location))}
                  aria-pressed={index === photoIndex}
                  onClick={() => {
                    setPlaybackPreference(false)
                    setPhotoIndex(index)
                  }}
                  className="group grid h-9 w-7 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-white sm:w-9"
                >
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-white/65 group-hover:bg-white group-aria-pressed:w-4 group-aria-pressed:bg-[#b9f2d0]" />
                </button>
              ))}
            </div>
            <button type="button" aria-label={t("Next photo")} onClick={() => movePhoto(1)} className={galleryButtonClass}>
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </>
      )}
    </figure>
  )
}

export default function TourPicker({ tours }: { tours: Tour[] }) {
  const { t, lang } = useLocale()
  const [experience, setExperience] = useState("")
  const [style, setStyle] = useState("")
  const [duration, setDuration] = useState("")
  const [filtersVisible, setFiltersVisible] = useState(false)
  const [activeDialog, setActiveDialog] = useState<{ tour: Tour; view: "details" | "quote" } | null>(null)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  const [isDocumentVisible, setIsDocumentVisible] = useState(() => !document.hidden)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const dialogTitleRef = useRef<HTMLHeadingElement>(null)
  const selectedTour = activeDialog?.tour
  const isQuote = activeDialog?.view === "quote"
  const experienceOptions = [...new Set(tours.map(experienceOf))]
  const styleOptions = [...new Set(tours.map((tour) => tour.style))]
  const availableDurations = new Set(tours.map(durationOf))
  const durationOptions = durationBands.map(({ label }) => label).filter((label) => availableDurations.has(label))
  const matches = tours.filter((tour) =>
    (!experience || experienceOf(tour) === experience)
      && (!style || tour.style === style)
      && (!duration || durationOf(tour) === duration),
  )

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updateMotion = () => setReducedMotion(motionPreference.matches)
    const updateVisibility = () => setIsDocumentVisible(!document.hidden)
    motionPreference.addEventListener("change", updateMotion)
    document.addEventListener("visibilitychange", updateVisibility)
    return () => {
      motionPreference.removeEventListener("change", updateMotion)
      document.removeEventListener("visibilitychange", updateVisibility)
    }
  }, [])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!activeDialog || !dialog) return
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    dialogTitleRef.current?.focus({ preventScroll: true })
  }, [activeDialog])

  const resetFilters = () => {
    setExperience("")
    setStyle("")
    setDuration("")
  }

  return (
    <section id="tour-options" aria-labelledby="tour-picker-title" className="mx-auto max-w-6xl scroll-mt-28 lg:mr-16 min-[1320px]:mr-auto">
      <header className="mb-7 border-b border-[#ceded4] pb-5 sm:mb-9">
        <h2 id="tour-picker-title" className="font-['Instrument_Serif'] text-5xl font-normal leading-none text-[#153d33] md:text-6xl">
          {t("Choose Your Tour")}
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#425b52] sm:text-base">
          {t("Find a Sri Lanka route that fits what you love and how much time you have.")}
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(15rem,17rem)_minmax(0,1fr)] lg:gap-7">
        <aside aria-label={t("Tour filters")} className="rounded-2xl border border-[#ccded3] bg-[#f2f7f2] lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:overflow-auto">
          <div className="p-4 sm:p-5">
            <h3 className="mb-5 hidden text-lg font-semibold text-[#153d33] lg:block">{t("Filter tours")}</h3>
            <button
              type="button"
              aria-expanded={filtersVisible}
              aria-controls="tour-filter-options"
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-2 text-left font-semibold text-[#153d33] lg:hidden"
              onClick={() => setFiltersVisible(!filtersVisible)}
            >
              {t("Filter tours")}
              <span aria-hidden="true" className="text-xl">{filtersVisible ? "−" : "+"}</span>
            </button>
            <div id="tour-filter-options" className={`space-y-5 ${filtersVisible ? "mt-4" : "hidden lg:block"}`}>
              <TourFilterGroup name="tour-experience" label={t("Experience")} options={experienceOptions} value={experience} onChange={setExperience} />
              <TourFilterGroup name="tour-style" label={t("Trip style")} options={styleOptions} value={style} onChange={setStyle} />
              <TourFilterGroup name="tour-duration" label={t("Duration")} options={durationOptions} value={duration} onChange={setDuration} />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-lg bg-[#dfede3] px-3 py-1">
              <p role="status" className="text-sm font-semibold text-[#31584b]">
                {t(matches.length === 1 ? "{0} tour found" : "{0} tours found", matches.length)}
              </p>
              <button type="button" onClick={resetFilters} aria-label={t("Reset filters")} className="min-h-10 cursor-pointer rounded-md px-2 text-sm font-semibold text-[#17483a] underline-offset-4 hover:bg-white hover:underline">
                {t("Reset")}
              </button>
            </div>
          </div>
        </aside>

        {matches.length === 0 ? (
          <div className="rounded-2xl border border-[#d1ded4] bg-white p-8 text-center text-[#153d33]">
            <h3 className="text-xl font-semibold">{t("No tours match these filters")}</h3>
            <p className="mt-2 text-sm">{t("Change a filter or reset to see every tour.")}</p>
          </div>
        ) : (
          <div className="grid min-w-0 gap-7">
            {matches.map((tour) => (
              <article key={tour.title} className="min-w-0 overflow-hidden rounded-2xl border bg-white">
                <TourGallery tour={tour} reducedMotion={reducedMotion} isPageActive={isDocumentVisible && !selectedTour} />
                <div className="p-5 text-[#153d33] sm:p-7">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-[#425b52]">
                    <span>{t(experienceOf(tour))}</span>
                    <span>{(lang === "en" ? tour.days.toLowerCase() : t(tour.days))}</span>
                    <span>
                      <span aria-hidden="true"><span className="text-[#8b590e]">★</span> {tour.rating} ({tour.reviews})</span>
                      <span className="sr-only">{tour.rating}{" "}{t("out of 5,")}{" "}{tour.reviews}{" "}{t("reviews")}</span>
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                    <h3 className="font-['Instrument_Serif'] text-4xl leading-none text-[#153d33] sm:text-[2.65rem]">{t(tour.title)}</h3>
                    <div className="text-sm text-[#425b52]">
                      <p className="whitespace-nowrap">{t("From")}{" "}<strong className="mx-1 text-xl font-semibold text-[#153d33]">{tour.price}</strong>{" "}{t("per person")}</p>
                      <p className="mt-0.5 text-xs">{dailyEstimate(tour, t)}</p>
                    </div>
                  </div>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-[#425b52] sm:text-base">{t(tour.description)}</p>

                  <h4 className="mb-2 mt-5 text-sm font-semibold text-[#153d33]">{t("Route highlights")}</h4>
                  <ul className="grid gap-2 sm:grid-cols-3">
                    {tour.highlights.map((place) => (
                      <li key={place} className="flex items-center gap-2 rounded-lg bg-[#edf4ee] px-3 py-2.5 text-sm font-medium text-[#31584b]">
                        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#2d725e]" />
                        {t(place)}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#dce7de] pt-4">
                    <button type="button" aria-haspopup="dialog" aria-label={t("View details for {0}", t(tour.title))} className={detailClass} onClick={() => setActiveDialog({ tour, view: "details" })}>
                      {t("View details")}
                    </button>
                    <button type="button" aria-haspopup="dialog" aria-label={t("Request a quote for {0}", t(tour.title))} className={quoteClass} onClick={() => setActiveDialog({ tour, view: "quote" })}>{t("Request a quote")}</button>
                    <span className="ml-auto rounded-lg bg-[#eff5ef] px-3 py-2 text-xs font-semibold text-[#31584b]">{t(tour.style)}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="tour-detail-title"
        aria-describedby={isQuote ? "tour-quote-description" : undefined}
        onClose={() => setActiveDialog(null)}
        className={`fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-auto border border-[#d1ded4] bg-white text-[#153d33] shadow-2xl ${isQuote ? "max-w-[54rem] rounded-3xl backdrop:bg-[#0b251f]/75 backdrop:backdrop-blur-sm" : "max-w-2xl rounded-2xl backdrop:bg-[#0b251f]/65"}`}
      >
        {selectedTour && isQuote ? (
          <div className="relative grid md:grid-cols-[minmax(0,.78fr)_minmax(0,1.22fr)]">
            <TourQuoteSummary tour={selectedTour} />
            <button
              type="button"
              aria-label={t("Close quote request")}
              className={`${quoteSecondaryClass} absolute right-4 top-4 z-10 w-11 rounded-full text-xl sm:right-5 sm:top-5`}
              onClick={() => dialogRef.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
            <div className="min-w-0 bg-[#fbfdfb] p-5 sm:p-7 md:p-8">
              <h3 ref={dialogTitleRef} id="tour-detail-title" tabIndex={-1} className="font-['Instrument_Serif'] text-4xl leading-none outline-none md:pr-12 md:text-5xl">
                {t("Request a quote")}
              </h3>
              <TourQuoteRequest key={selectedTour.title} tour={selectedTour} />
            </div>
          </div>
        ) : (
          <div className="p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <h3 ref={dialogTitleRef} id="tour-detail-title" tabIndex={-1} className="font-['Instrument_Serif'] text-4xl leading-none outline-none">
                {t(selectedTour?.title) ?? t("Tour details")}
              </h3>
              <button type="button" aria-label={t("Close tour details")} className={`${detailClass} w-11 shrink-0 text-xl`} onClick={() => dialogRef.current?.close()}>×</button>
            </div>
            {selectedTour && (
              <>
                <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-[#eff5ef] p-4 text-sm">
                  <div><dt className="text-[#425b52]">{t("Duration")}</dt><dd className="font-semibold">{t(selectedTour.days)}</dd></div>
                  <div><dt className="text-[#425b52]">{t("Starting price")}</dt><dd className="font-semibold">{selectedTour.price}{" "}{t("per person")}</dd></div>
                  <div><dt className="text-[#425b52]">{t("Experience")}</dt><dd className="font-semibold">{t(experienceOf(selectedTour))}</dd></div>
                  <div><dt className="text-[#425b52]">{t("Best for")}</dt><dd className="font-semibold">{t(selectedTour.bestFor)}</dd></div>
                </dl>
                <p className="mt-5 text-sm leading-6 text-[#425b52]">{t(selectedTour.description)}</p>
                <h4 className="mb-2 mt-5 font-semibold">{t("Suggested itinerary")}</h4>
                <ol className="divide-y divide-[#dce7de] rounded-xl border border-[#dce7de] px-4 text-sm">
                  {selectedTour.itinerary.map(({ days, plan }) => (
                    <li key={days} className="grid gap-1 py-3 sm:grid-cols-[6rem_1fr] sm:gap-3">
                      <strong className="text-[#153d33]">{t(days)}</strong>
                      <span className="leading-5 text-[#425b52]">{t(plan)}</span>
                    </li>
                  ))}
                </ol>
                <h4 className="mb-1 mt-5 font-semibold">{t("Planning your budget")}</h4>
                <p className="text-sm leading-6 text-[#425b52]">{dailyEstimate(selectedTour, t)}{" "}{t("at the starting rate.")}</p>
                <p className="mt-1 text-sm leading-6 text-[#425b52]">
                  {t("Request an itemized quote for your travel dates, group size and hotel choice. Ask which transport, stays, meals, entry fees and activities are included.")}
                </p>
                <button type="button" className={`${quoteClass} mt-6 w-full`} onClick={() => setActiveDialog({ tour: selectedTour, view: "quote" })}>{t("Request a quote")}</button>
              </>
            )}
          </div>
        )}
      </dialog>
    </section>
  )
}
