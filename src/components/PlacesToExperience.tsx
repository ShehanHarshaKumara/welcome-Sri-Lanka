import { useLocale } from "../locale"
import { useState } from "react"
import colomboSkyline from "../assets/reach-us-colombo-skyline.jpg"

const categories = ["All places", "Heritage", "Hill country", "Coast", "Wildlife", "City"] as const
type Category = (typeof categories)[number]
type Place = {
  name: string
  area: string
  categories: Exclude<Category, "All places">[]
  image: string
  description: string
  highlights: string[]
}

const assetBase = `${import.meta.env.BASE_URL}assets/`
const places: Place[] = [
  {
    name: "Sigiriya",
    area: "Cultural Triangle",
    categories: ["Heritage"],
    image: `${assetBase}sigiriya-01.jpg`,
    description: "Explore the ancient rock fortress and the gardens below it.",
    highlights: ["Lion’s Gate", "Royal frescoes", "Water gardens"],
  },
  {
    name: "Ella",
    area: "Central Highlands",
    categories: ["Hill country"],
    image: `${assetBase}nine-arch-bridge-main.png`,
    description: "Follow mountain trails and watch trains cross Nine Arch Bridge.",
    highlights: ["Little Adam’s Peak", "Ella Rock", "Scenic railway"],
  },
  {
    name: "Colombo",
    area: "West Coast",
    categories: ["City"],
    image: colomboSkyline,
    description: "Spend a day among markets, city temples, and the seafront.",
    highlights: ["Galle Face Green", "Gangaramaya Temple", "Pettah Market"],
  },
  {
    name: "Kandy",
    area: "Central Highlands",
    categories: ["Heritage", "Hill country"],
    image: `${assetBase}kandy-temple-of-the-tooth.png`,
    description: "Visit the Temple of the Tooth and explore the streets around Kandy Lake.",
    highlights: ["Kandy Lake", "Royal Botanical Gardens", "Cultural dance"],
  },
  {
    name: "Nuwara Eliya",
    area: "Tea Country",
    categories: ["Hill country"],
    image: `${assetBase}nuwara-eliya-01.jpg`,
    description: "Walk through tea country and stop at a factory to see how Ceylon tea is made.",
    highlights: ["Gregory Lake", "Tea factory", "Victoria Park"],
  },
  {
    name: "Yala National Park",
    area: "Southeast Sri Lanka",
    categories: ["Wildlife"],
    image: `${assetBase}tour-carousels/wildlife-wilderness-1.jpg`,
    description: "Take a jeep safari and look for leopards, elephants, and birds.",
    highlights: ["Jeep safari", "Birdlife", "Coastal wilderness"],
  },
  {
    name: "Mirissa",
    area: "South Coast",
    categories: ["Coast"],
    image: `${assetBase}mirissa-01.jpg`,
    description: "Walk the beach, catch sunset at Coconut Tree Hill, or head out on the water.",
    highlights: ["Golden beach", "Coconut Tree Hill", "Ocean excursions"],
  },
  {
    name: "Galle",
    area: "South Coast",
    categories: ["Coast", "Heritage"],
    image: `${assetBase}galle-fort-aerial-at-sunset.jpg`,
    description: "Walk the old fort’s ramparts, lighthouse lanes, and colonial streets.",
    highlights: ["Fort ramparts", "Lighthouse", "Colonial streets"],
  },
]

export default function PlacesToExperience() {
  const { t } = useLocale()
  const [category, setCategory] = useState<Category>("All places")
  const showingAll = category === "All places"
  const visiblePlaces = showingAll ? places : places.filter((place) => place.categories.includes(category))

  return (
    <section id="places-to-experience" aria-labelledby="places-to-experience-title" className="mx-auto mb-20 max-w-6xl scroll-mt-28 lg:mr-16 min-[1320px]:mr-auto">
      <header className="mb-6">
        <h2 id="places-to-experience-title" className="font-['Instrument_Serif'] text-5xl font-normal leading-none text-[#143c32] md:text-6xl">
          {t("Places to Experience")}
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#425b52] sm:text-base">
          {t("Find ancient landmarks, hill-country trails, safari parks, and places to slow down by the sea.")}
        </p>
      </header>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-y border-[#d1e1d7] py-4">
        <div role="group" aria-label={t("Filter places by interest")} className="flex flex-wrap gap-2">
          {categories.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={category === option}
              onClick={() => setCategory(option)}
              className="min-h-11 cursor-pointer rounded-full border border-[#c7d9ce] bg-white px-3 py-2 text-sm font-semibold text-[#204c3f] transition-colors hover:border-[#286c57] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27765e] aria-pressed:border-[#17483a] aria-pressed:bg-[#17483a] aria-pressed:text-white sm:px-4"
            >
              {t(option)}
            </button>
          ))}
        </div>
        <p role="status" className="px-1 text-sm text-[#425b52]">
          {visiblePlaces.length} {visiblePlaces.length === 1 ? t("place") : t("places")}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
        {visiblePlaces.map((place, index) => {
          const featured = showingAll && index < 2
          return (
            <article key={place.name} className={`group flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white ${featured ? "lg:col-span-3" : "lg:col-span-2"}`}>
              <div className={`relative isolate flex items-end overflow-hidden bg-[#17483a] p-5 text-white ${featured ? "min-h-56 sm:min-h-64" : "min-h-48"}`}>
                <img
                  src={place.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 -z-20 h-full! w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
                />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071e17]/95 via-[#0c3025]/25 to-transparent" />
                <div>
                  <p className="mb-1 text-xs font-semibold text-[#deeee4]">{t(place.area)}</p>
                  <h3 className="font-['Instrument_Serif'] text-[2.15rem] leading-none text-white">{t(place.name)}</h3>
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-4 p-5">
                <p className="text-sm leading-6 text-[#354f45]">{t(place.description)}</p>
                <ul aria-label={t("Highlights in {0}", t(place.name))} className="mt-auto flex flex-wrap gap-1.5">
                  {place.highlights.map((highlight) => (
                    <li key={highlight} className="rounded-md bg-[#eaf3ec] px-2.5 py-1.5 text-xs font-semibold text-[#285344]">
                      {t(highlight)}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
