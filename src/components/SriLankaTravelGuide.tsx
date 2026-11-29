import { useLocale } from "../locale"
import { useState } from "react"
import colomboSkyline from "../assets/reach-us-colombo-skyline.jpg"

type GuideTopic = {
  title: string
  photo: string
  tips: string[]
  resource?: { label: string; href: string }
  checklist?: boolean
}

const assets = `${import.meta.env.BASE_URL}assets/`
const topics: GuideTopic[] = [
  {
    title: "Visa information",
    photo: colomboSkyline,
    tips: [
      "Check the latest entry requirements and fees for your passport.",
      "Keep your passport and onward-travel details handy.",
      "Confirm where to meet your airport pickup.",
    ],
    resource: { label: "Official visa and ETA information", href: "https://www.eta.gov.lk/slvisa/" },
  },
  {
    title: "Weather and seasons",
    photo: `${assets}tour-carousels/hill-country-immersion-3.jpg`,
    tips: [
      "December to April is a common travel window for the west and south coasts.",
      "May to September is a common travel window for the east coast.",
      "Check local forecasts before heading out.",
    ],
    resource: { label: "Sri Lanka weather forecasts", href: "https://meteo.gov.lk/" },
  },
  {
    title: "What to pack",
    photo: `${assets}little-adams-peak-main.png`,
    checklist: true,
    tips: [
      "Walking shoes, sun protection and insect repellent",
      "Light rain jacket and a warm layer for the hills",
      "Clothing that covers shoulders and knees for temples",
    ],
  },
  {
    title: "Budget planning",
    photo: `${assets}area-guides/colombo/pettah-market-01.jpg`,
    tips: [
      "Compare accommodation, transport and activity costs.",
      "Ask for an itemized quote that shows which entry fees and activities are included.",
      "Keep some local currency for small purchases.",
    ],
  },
  {
    title: "Travel safety",
    photo: `${assets}tour-carousels/southern-coast-escape-2.jpg`,
    tips: [
      "Carry sealed or properly filtered drinking water.",
      "Follow your guide in wildlife areas and check local advice before swimming.",
      "Check that your travel insurance covers the activities you plan to do.",
    ],
  },
  {
    title: "Culture and etiquette",
    photo: `${assets}kandy-temple-of-the-tooth.png`,
    tips: [
      "Remove shoes and hats where required at temples.",
      "Follow signs about photography at sacred sites.",
      "Ask people before photographing them.",
    ],
  },
]

function PackingChecklist({ items }: { items: string[] }) {
  const { t } = useLocale()
  const [packed, setPacked] = useState<string[]>([])

  function togglePacked(item: string) {
    setPacked((current) => current.includes(item)
      ? current.filter((entry) => entry !== item)
      : [...current, item])
  }

  return (
    <fieldset className="mt-3 min-w-0 border-y border-[#e6ddcd]">
      <legend className="sr-only">{t("Packing checklist")}</legend>
      <div className="divide-y divide-[#e6ddcd]">
        {items.map((item) => (
          <label key={item} className="flex min-h-11 cursor-pointer items-center gap-3 px-1 py-2.5 text-sm leading-5 text-[#3e5149] hover:bg-[#f7f1e5]">
            <input
              type="checkbox"
              checked={packed.includes(item)}
              onChange={() => togglePacked(item)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#17483a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27765e]"
            />
            <span>{t(item)}</span>
          </label>
        ))}
      </div>
      <p className="border-t border-[#e6ddcd] px-1 py-2 text-xs font-semibold tabular-nums text-[#58675e]" role="status">{packed.length}{" "}{t("of")}{" "}{items.length}{" "}{t("checked")}</p>
    </fieldset>
  )
}

export default function SriLankaTravelGuide() {
  const { t } = useLocale()
  return (
    <section id="travel-guide" aria-labelledby="travel-guide-title" className="mx-auto mb-20 max-w-6xl scroll-mt-28 lg:mr-16 min-[1320px]:mr-auto">
      <div className="border border-[#dfd5c4] bg-[#fffcf5] px-5 pb-3 pt-7 text-[#253d33] shadow-[0_16px_48px_#392b1914] sm:px-8 sm:pt-9 lg:px-12">
        <header className="border-b-2 border-[#385348] pb-6 text-center sm:pb-8">
          <h2 id="travel-guide-title" className="font-['Instrument_Serif'] text-[clamp(2.8rem,6.2vw,5.25rem)] font-normal leading-[.9]">
            <span className="block sm:inline">{t("Sri Lanka")}</span>{" "}<span className="block sm:inline">{t("Travel Guide")}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#4d5c51] sm:text-base">
            {t("Practical notes for planning your trip, from entry requirements to local customs.")}
          </p>
        </header>

        <div className="mt-1 grid md:grid-cols-2 md:gap-x-10 lg:gap-x-14">
          {topics.map(({ title, photo, tips, resource, checklist }) => (
            <div key={title} className="min-w-0 border-t border-[#e0d6c4] pb-6 pt-5 sm:pb-7 sm:pt-6">
              <div className="grid grid-cols-[minmax(0,1fr)_5.25rem] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_7.5rem] sm:gap-4">
                <h3 className="font-['Instrument_Serif'] text-[2rem] font-normal leading-[.95] text-[#253d33] sm:text-[2.6rem]">{t(title)}</h3>
                <div className="relative aspect-[4/3] overflow-hidden bg-[#e6e4d7]">
                  <img src={photo} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full! w-full object-cover" />
                </div>
              </div>
              {checklist ? (
                <PackingChecklist items={tips} />
              ) : (
                <ul className="ml-4 mt-3 list-disc space-y-1.5 text-sm leading-6 text-[#3e5149] marker:text-[#8b6138]">
                  {tips.map((tip) => <li key={tip}>{t(tip)}</li>)}
                </ul>
              )}
              {resource && (
                <a
                  href={resource.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#674927] underline decoration-[#bf9d71] underline-offset-4 hover:text-[#263f34] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27765e]"
                >
                  {t(resource.label)} <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
