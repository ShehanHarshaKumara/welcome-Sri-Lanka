import { useLocale } from "../locale"
import { useRef, useState } from "react"
import colomboSkyline from "../assets/reach-us-colombo-skyline.jpg"
import TravellerFeedback from "../components/TravellerFeedback"
import { contactDetails } from "../contact"
import { useSriLankaClock } from "../hooks/useSriLankaClock"

type ReachUsPageProps = { onNavigate: (page: "home" | "tours") => void }

const journeyStyles = ["Culture", "Wildlife", "Coast", "Wellness", "Adventure", "Slow travel"]
const partySizes = ["1–2 travellers", "3–4 travellers", "5–8 travellers", "9+ travellers"]

function ColomboClockCard() {
  const { t } = useLocale()
  const { date, time } = useSriLankaClock()
  const [hour, minute] = time.split(":")

  return (
    <div className="relative isolate aspect-square w-full max-w-60 rounded-3xl bg-sky-500 p-2 shadow-[inset_0_2px_6px_#f0f9ff,0_18px_36px_-18px_#075985] before:absolute before:top-2/5 before:-right-2 before:-z-10 before:h-12 before:w-3 before:rounded-r-lg before:bg-sky-500 before:shadow-[inset_0_1px_3px_#f0f9ff]">
      <div className="relative h-full rounded-[1.125rem] bg-neutral-900 p-2 shadow-[inset_0_0_4px_#f3f4f6]">
        <div className="relative isolate flex h-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl bg-neutral-900 text-gray-50 shadow-[inset_0_0_3px_#9ca3af]">
          <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-16 w-20 -translate-1/2 rounded-full bg-orange-800/80 blur-xl" />
          <p className="text-sm font-medium text-gray-200">{date}</p>
          <time dateTime={time} className="flex items-center gap-1 text-5xl leading-none font-semibold tracking-tight text-amber-500 tabular-nums [text-shadow:0_1px_0_#fff7ed] sm:text-6xl">
            {hour}<span className="text-3xl text-gray-50 [text-shadow:none]">:</span>{minute}
          </time>
          <p className="text-[10px] font-bold tracking-[.2em] text-gray-300 uppercase">{t("Local time")}</p>
        </div>
      </div>
    </div>
  )
}

export default function ReachUsPage({ onNavigate }: ReachUsPageProps) {
  const { t } = useLocale()
  const [sent, setSent] = useState(false)
  const [selectedStyle, setSelectedStyle] = useState("Culture")
  const [isVideoPlaying, setIsVideoPlaying] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)

  const toggleVideo = () => {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      void video.play()
      setIsVideoPlaying(true)
    } else {
      video.pause()
      setIsVideoPlaying(false)
    }
  }

  return (
    <main className="reach-us-page min-h-screen bg-[#f4f7f2] pt-20 text-[#0a2f29]">
      <section id="reach-enquiry" className="relative scroll-mt-20 overflow-hidden px-5 pb-16 pt-10 sm:px-8 lg:px-12 lg:pb-24 lg:pt-14">
        <div className="pointer-events-none absolute -left-28 top-28 h-80 w-80 rounded-full bg-[#a8ead0]/45 blur-3xl" />
        <div className="pointer-events-none absolute -right-36 top-0 h-[32rem] w-[32rem] rounded-full bg-[#f4bd91]/35 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-10 flex items-center justify-between gap-4">
            <button type="button" onClick={() => onNavigate("home")} className="rounded-full border border-[#0a2f29]/10 bg-white/75 px-4 py-2 text-xs font-bold backdrop-blur transition hover:border-[#0a2f29] hover:bg-[#0a2f29] hover:text-white">{t("← Back home")}</button>
            <div className="flex items-center gap-4">
              <div className="hidden items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#527069] sm:flex"><span className="h-2 w-2 animate-pulse rounded-full bg-[#20a47d]" />{" "}{t("Sri Lanka team online")}</div>
              <a href="#reach-feedback" className="rounded-full border border-white/85 bg-white/50 px-4 py-2 text-xs font-bold shadow-sm backdrop-blur-lg transition-colors hover:bg-[#0a2f29] hover:text-white">{t("Give feedback")}{" "}<span aria-hidden="true">↓</span></a>
            </div>
          </div>

          <div className="grid items-start gap-10 lg:grid-cols-[.88fr_1.12fr] lg:gap-14 xl:gap-20">
            <div className="lg:sticky lg:top-28">
              <div className="relative isolate min-h-[36rem] overflow-hidden rounded-[1.5rem] bg-[#062f28] shadow-[0_32px_90px_rgba(10,47,41,.2)] sm:min-h-[42rem] sm:rounded-[2rem] lg:min-h-[min(760px,78vh)]">
                <video ref={videoRef} className="absolute inset-0 -z-20 h-full w-full object-cover" src="/assets/videos/reach-us-journey.mp4" poster="/assets/weligama-01.jpg" autoPlay muted loop playsInline preload="metadata" aria-label={t("Scenic journey through Sri Lanka")} />
                <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(2,27,23,.94)_0%,rgba(2,27,23,.22)_62%,rgba(2,27,23,.3)_100%)]" />

                <div className="absolute left-5 top-5 rounded-full border border-white/25 bg-black/20 px-4 py-2 text-[9px] font-black uppercase tracking-[.2em] text-white backdrop-blur-md">{t("A glimpse of the island")}</div>
                <button type="button" onClick={toggleVideo} aria-label={isVideoPlaying ? t("Pause travel video") : t("Play travel video")} className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-black/20 text-xs text-white backdrop-blur-md transition hover:scale-105 hover:bg-white hover:text-[#0a2f29]">{isVideoPlaying ? "Ⅱ" : "▶"}</button>

                <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                  <p className="mb-4 text-[9px] font-black uppercase tracking-[.28em] text-[#9cebc8]">{t("Plan your Sri Lanka story")}</p>
                  <h1 className="font-['Instrument_Serif'] text-5xl font-normal leading-[.84] tracking-[-.04em] sm:text-6xl">{t("One message.")}<br /><em className="text-[#f2ca70]">{t("A whole island")}</em><br />{t("opens up.")}</h1>
                  <p className="mt-5 max-w-lg text-sm leading-6 text-white/70">{t("Share the shape of your dream trip. Our local team will reply with thoughtful ideas, honest guidance, and a route made around you.")}</p>
                  <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/20 pt-4 text-[10px] font-semibold text-white/65"><span>{t("✓ Local travel designers")}</span><span>{t("✓ Reply within one working day")}</span></div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <a href={`mailto:${contactDetails.email}`} className="rounded-2xl border border-[#0a2f29]/10 bg-white/80 p-4 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg"><small className="block text-[8px] font-black uppercase tracking-[.2em] text-[#789089]">{t("Write to us")}</small><strong className="mt-1 block text-xs [overflow-wrap:anywhere]">{contactDetails.email}</strong></a>
                <a href={contactDetails.phoneHref} className="rounded-2xl border border-[#0a2f29]/10 bg-white/80 p-4 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg"><small className="block text-[8px] font-black uppercase tracking-[.2em] text-[#789089]">{t("Call us")}</small><strong className="mt-1 block text-xs">{contactDetails.phone}</strong></a>
              </div>
            </div>

            <form className="rounded-[2rem] border border-white bg-white/85 p-6 shadow-[0_35px_100px_rgba(10,47,41,.12)] backdrop-blur-xl sm:p-9 lg:p-11" onSubmit={(event) => { event.preventDefault(); setSent(true) }}>
              <div className="mb-8 flex items-start justify-between gap-5">
                <div><p className="mb-2 text-[9px] font-black uppercase tracking-[.25em] text-[#14856d]">{t("Smart trip enquiry")}</p><h2 className="font-['Instrument_Serif'] text-4xl font-normal sm:text-5xl">{t("Let’s shape your journey.")}</h2></div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#0a2f29] text-lg text-white" aria-hidden="true">✦</span>
              </div>

              <fieldset className="mb-7">
                <legend className="mb-3 text-xs font-bold">{t("What are you drawn to?")}</legend>
                <div className="flex flex-wrap gap-2">
                  {journeyStyles.map((style) => <button key={style} type="button" onClick={() => setSelectedStyle(style)} className={`rounded-full border px-4 py-2 text-[11px] font-bold transition ${selectedStyle === style ? "border-[#14856d] bg-[#14856d] text-white" : "border-[#0a2f29]/10 bg-[#f6faf7] text-[#526e67] hover:border-[#14856d]"}`}>{t(style)}</button>)}
                </div>
                <input type="hidden" name="journeyStyle" value={selectedStyle} />
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-xs font-bold">{t("Your name")}<input required name="name" className="mt-2 w-full rounded-xl border border-[#0a2f29]/10 bg-[#f6faf7] px-4 py-3.5 font-normal outline-none transition focus:border-[#14856d] focus:ring-4 focus:ring-[#14856d]/10" placeholder={t("How should we greet you?")} /></label>
                <label className="text-xs font-bold">{t("Email address")}<input required type="email" name="email" className="mt-2 w-full rounded-xl border border-[#0a2f29]/10 bg-[#f6faf7] px-4 py-3.5 font-normal outline-none transition focus:border-[#14856d] focus:ring-4 focus:ring-[#14856d]/10" placeholder="you@example.com" /></label>
                <label className="text-xs font-bold">{t("Travel window")}<input name="dates" className="mt-2 w-full rounded-xl border border-[#0a2f29]/10 bg-[#f6faf7] px-4 py-3.5 font-normal outline-none transition focus:border-[#14856d] focus:ring-4 focus:ring-[#14856d]/10" placeholder={t("Month or dates")} /></label>
                <label className="text-xs font-bold">{t("Travellers")}
                  <select name="travellers" className="mt-2 w-full rounded-xl border border-[#0a2f29]/10 bg-[#f6faf7] px-4 py-3.5 font-normal outline-none transition focus:border-[#14856d] focus:ring-4 focus:ring-[#14856d]/10">
                    {partySizes.map((size) => <option key={size} value={size}>{t(size)}</option>)}
                  </select>
                </label>
              </div>

              <label className="mt-5 block text-xs font-bold">{t("Tell us what would make it unforgettable")}<textarea required name="message" rows={5} className="mt-2 w-full resize-none rounded-xl border border-[#0a2f29]/10 bg-[#f6faf7] px-4 py-3.5 font-normal leading-6 outline-none transition focus:border-[#14856d] focus:ring-4 focus:ring-[#14856d]/10" placeholder={t("Places, pace, celebrations, interests—or simply the feeling you want...")} /></label>

              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xs text-[10px] leading-5 text-[#789089]">{t("Your details are used only to help our local team respond to this trip enquiry.")}</p>
                <button type="submit" className="rounded-full bg-[#0a2f29] px-7 py-3.5 text-xs font-black text-white transition hover:-translate-y-0.5 hover:bg-[#14856d]">{t("Send my journey note →")}</button>
              </div>
              {sent && <p role="status" className="mt-5 rounded-xl bg-[#dcf7e7] px-4 py-3 text-sm font-bold text-[#07614f]">{t("Thank you—your journey note is ready for our local team.")}</p>}
            </form>
          </div>
        </div>
      </section>

      <TravellerFeedback />

      <section id="reach-island-desk" aria-labelledby="reach-desk-title" className="relative isolate scroll-mt-20 overflow-hidden px-5 py-12 sm:px-8 lg:px-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[#071826]">
          <img src={colomboSkyline} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[65%_center] sm:object-[center_35%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,19,33,.94),rgba(4,19,33,.79)_42%,rgba(4,19,33,.24)_72%,rgba(4,19,33,.56))] sm:bg-[linear-gradient(90deg,rgba(4,19,33,.98),rgba(4,19,33,.85)_32%,rgba(4,19,33,.24)_68%,rgba(4,19,33,.48))]" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center justify-items-center gap-8 text-center text-white sm:grid-cols-[minmax(0,1fr)_15rem] sm:justify-items-start sm:text-left">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[.24em] text-sky-200">{t("Our island desk")}</p>
            <h2 id="reach-desk-title" className="mt-2 font-['Instrument_Serif'] text-4xl font-normal">{t("Colombo · GMT +5:30")}</h2>
            <p className="mt-2 text-sm text-slate-100">{t("Monday–Saturday, 9:00–18:00 Sri Lanka time.")}</p>
            <button type="button" onClick={() => onNavigate("tours")} className="mt-5 rounded-full bg-[#08715c] px-6 py-3 text-xs font-black text-white transition hover:bg-[#0a2f29]">{t("Browse while you wait →")}</button>
          </div>
          <ColomboClockCard />
        </div>
      </section>
    </main>
  )
}
