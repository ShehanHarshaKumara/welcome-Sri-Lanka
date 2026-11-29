import { useLocale, type Translate } from "../locale"
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react"
import destinationAdventureMap from "../assets/sri-lanka-destination-adventure-map.png"
import areaGuidePhotos from "./areaGuidePhotos.json"
import ApplyNowButton from "../components/ApplyNowButton"

export type Destination = {
  name: string
  type: string
  img: string
  tag: string
}

type DestinationsPageProps = {
  destinations: Destination[]
  onBack: () => void
}

const FILTERS = ["All", "Heritage", "Coast", "Highlands", "Wildlife", "Cities"] as const
type Filter = (typeof FILTERS)[number]
const HIDDEN_GALLERY_DESTINATIONS = new Set(["Dambulla", "Rumassala", "Unawatuna"])

const DESTINATION_TOURIST_MAP_POINTS = [
  { label: "Jaffna", destination: "Jaffna", x: 28, y: 7, color: "#ef4444" },
  { label: "Trincomalee", destination: "Trincomalee", x: 64, y: 17, color: "#2563eb" },
  { label: "Anuradhapura", destination: "Anuradhapura", x: 35, y: 21, color: "#ef4444" },
  { label: "Sigiriya", destination: "Sigiriya", x: 46, y: 27, color: "#ef4444" },
  { label: "Polonnaruwa", destination: "Polonnaruwa", x: 56, y: 25, color: "#ef4444" },
  { label: "Dambulla", destination: "Dambulla", x: 53, y: 38, color: "#ef4444" },
  { label: "Kandy", destination: "Kandy", x: 37, y: 37, color: "#f59e0b" },
  { label: "Nuwara Eliya", destination: "Nuwara Eliya", x: 48, y: 45, color: "#22c55e" },
  { label: "Ella", destination: "Ella", x: 67, y: 47, color: "#8b5cf6" },
  { label: "Arugam Bay", destination: "Arugam Bay", x: 80, y: 48, color: "#ef4444" },
  { label: "Yala National Park", destination: "Yala", x: 72, y: 60, color: "#d97706" },
  { label: "Udawalawe National Park", destination: "Udawalawe", x: 53, y: 64, color: "#d97706" },
  { label: "Haputale", destination: "Haputale", x: 56, y: 55, color: "#ef4444" },
  { label: "Mirissa", destination: "Mirissa", x: 47, y: 81, color: "#ec4899" },
  { label: "Weligama", destination: "Weligama", x: 53, y: 84, color: "#ef4444" },
  { label: "Tangalle", destination: "Tangalle", x: 61, y: 82, color: "#ef4444" },
  { label: "Galle Fort", destination: "Galle", x: 32, y: 78, color: "#3b82f6" },
  { label: "Unawatuna", destination: "Unawatuna", x: 35, y: 85, color: "#ef4444" },
  { label: "Hikkaduwa", destination: "Hikkaduwa", x: 20, y: 72, color: "#ef4444" },
  { label: "Bentota", destination: "Bentota", x: 18, y: 65, color: "#ef4444" },
  { label: "Negombo", destination: "Negombo", x: 17, y: 40, color: "#ef4444" },
  { label: "Colombo", destination: "Colombo", x: 18, y: 49, color: "#ef4444" },
  { label: "Kalpitiya", destination: "Kalpitiya", x: 17, y: 31, color: "#ef4444" },
  { label: "Kithulgala", destination: "Kithulgala", x: 29, y: 49, color: "#ef4444" },
] as const

type DestinationGuide = { intro: string; bestTime: string; stay: string; highlights: string[] }

const DESTINATION_GUIDES: Record<Exclude<Filter, "All">, DestinationGuide> = {
  Heritage: {
    intro: "Walk through centuries of living history, sacred architecture and stories carved into stone across Sri Lanka's cultural heartland.",
    bestTime: "Jan — Apr",
    stay: "2 — 3 days",
    highlights: ["Sunrise heritage walk", "Local temple rituals", "Ancient art and architecture"],
  },
  Coast: {
    intro: "Follow warm Indian Ocean water to palm-framed beaches, characterful fishing towns and unforgettable golden-hour horizons.",
    bestTime: "Nov — Apr",
    stay: "3 — 5 days",
    highlights: ["Sunrise on the shore", "Fresh coastal flavours", "Swimming and ocean adventures"],
  },
  Highlands: {
    intro: "Slow down among cloud forests, emerald tea gardens and cool mountain air, where every railway bend reveals another view.",
    bestTime: "Dec — May",
    stay: "2 — 4 days",
    highlights: ["Scenic train journeys", "Tea estate walks", "Waterfalls and mountain trails"],
  },
  Wildlife: {
    intro: "Enter Sri Lanka's wild landscapes for quiet encounters with elephants, leopards, birds and untamed tropical nature.",
    bestTime: "Feb — Sep",
    stay: "2 — 3 days",
    highlights: ["Dawn wildlife safari", "Expert naturalist stories", "Golden-hour nature photography"],
  },
  Cities: {
    intro: "Discover the island's contemporary rhythm through colourful markets, regional cuisine, local craft and layered neighbourhoods.",
    bestTime: "Year round",
    stay: "1 — 3 days",
    highlights: ["Local market discoveries", "Regional food experiences", "Architecture and everyday culture"],
  },
}

type PlaceIntelligence = {
  district: string
  nearby: string[]
  bestFor: string
  routeNote: string
}

const GUIDE_PHOTO_BASE = `${import.meta.env.BASE_URL}assets/`
const AREA_GUIDE_PHOTOS: Record<string, Record<string, string[]>> = areaGuidePhotos
const RUMASSALA_ARTWORK = `${GUIDE_PHOTO_BASE}rumassala-discover.jpg`
const GALLERY_ARTWORK_ALT: Partial<Record<string, string>> = {
  [RUMASSALA_ARTWORK]: "Discover Rumassala, Sri Lanka, above the forested coast and Peace Pagoda",
  [`${GUIDE_PHOTO_BASE}sri-maha-bodhi-sacred-tree-artwork.jpg`]: "Sri Maha Bodhi, Anuradhapura, with pilgrims approaching the sacred Bodhi tree",
  [`${GUIDE_PHOTO_BASE}ruwanwelisaya-stupa-artwork.jpg`]: "Ruwanwelisaya, Anuradhapura, Sri Lanka, with lotus offerings in front of the stupa",
}

const DESTINATION_PHOTOS: Record<string, string> = {
  Sigiriya: "sigiriya-01.jpg",
  Kandy: "kandy-temple-of-the-tooth.png",
  Ella: "nine-arch-bridge-main.png",
  Mirissa: "mirissa-01.jpg",
  Galle: "galle-fort-02.jpg",
  "Nuwara Eliya": "nuwara-eliya-01.jpg",
  Dambulla: "dambulla-01.jpg",
  Hikkaduwa: "hikkaduwa-03.png",
  Trincomalee: "trincomalee-01.jpg",
  "Arugam Bay": "arugam-bay-01.jpg",
  Jaffna: "jaffna-01.jpg",
  Kalpitiya: "kalpitiya-01.jpg",
  Minneriya: "minneriya-national-park-main.png",
  Haputale: "haputale-01.jpg",
  Kithulgala: "kitulgala-01.jpg",
  Weligama: "destinations/weligama-island.png",
  Negombo: "negombo-01.jpg",
}

const GUIDE_ADDITIONS: Record<string, Omit<Destination, "name"> & PlaceIntelligence & { guide: DestinationGuide }> = {
  "Horton Plains": {
    type: "National Park",
    img: `${GUIDE_PHOTO_BASE}horton-plains-national-park-07.jpg`,
    tag: "Cloud Forest",
    district: "Nuwara Eliya",
    nearby: ["Ohiya", "Pattipola", "Nuwara Eliya"],
    bestFor: "Plateau hikes & wildlife",
    routeNote: "Start early for the best chance of seeing the escarpment before the mist rolls in.",
    guide: {
      intro: "Follow a high plateau trail through cloud forest and tussock grass to the drop at World’s End.",
      bestTime: "Early morning", stay: "Half day",
      highlights: ["World’s End viewpoint", "Baker’s Falls", "Sambar deer in the grasslands"],
    },
  },
  Batticaloa: {
    type: "Lagoon City",
    img: `${GUIDE_PHOTO_BASE}batticaloa-02.jpg`,
    tag: "Eastern Lagoons",
    district: "Batticaloa",
    nearby: ["Kallady Beach", "Kallady Bridge", "Batticaloa Lighthouse"],
    bestFor: "Lagoon walks & fort history",
    routeNote: "Start at the Dutch Fort, then cross the lagoon to Kallady Beach.",
    guide: {
      intro: "Explore an east-coast city shaped by its lagoon, with waterfront walks, a stone fort and beaches just across the water.",
      bestTime: "Late afternoon", stay: "1–2 days",
      highlights: ["Batticaloa Dutch Fort", "Gandhi Park promenade", "Sunset on the lagoon"],
    },
  },
  Yapahuwa: {
    type: "Rock Fortress",
    img: `${GUIDE_PHOTO_BASE}yapahuwa-04.jpg`,
    tag: "Medieval Capital",
    district: "Kurunegala",
    nearby: ["Yapahuwa Raja Maha Viharaya", "Maho", "Kurunegala"],
    bestFor: "Stone carvings & rock views",
    routeNote: "Allow time to look closely at the carvings before heading up to the ruins above.",
    guide: {
      intro: "A sculpted stone stairway climbs the flank of Yapahuwa, a former royal capital that once housed the Sacred Tooth Relic.",
      bestTime: "Early morning", stay: "Half day",
      highlights: ["Ceremonial stairway", "Carved stone lions", "Views from the upper ruins"],
    },
  },
  "Sinharaja Rainforest": {
    type: "Rainforest Reserve",
    img: `${GUIDE_PHOTO_BASE}sinharaja-rainforest-04.jpg`,
    tag: "Endemic Wildlife",
    district: "Ratnapura",
    nearby: ["Kudawa", "Weddagala", "Kalawana"],
    bestFor: "Guided forest walks & birdwatching",
    routeNote: "Pick a forest entrance before booking your stay. Kudawa and Deniyaya approach the reserve from different sides.",
    guide: {
      intro: "Step into a lowland rainforest where dense canopy shelters birds, amphibians and plants found only in Sri Lanka.",
      bestTime: "Early morning", stay: "1–2 days",
      highlights: ["Kudawa forest trails", "Mixed-species bird flocks", "Rainforest canopy and streams"],
    },
  },
  Riverston: {
    type: "Mountain Pass",
    img: `${GUIDE_PHOTO_BASE}riverston-03.jpg`,
    tag: "Knuckles Ridges",
    district: "Matale",
    nearby: ["Pitawala Pathana", "Sera Ella", "Bambarakiri Ella"],
    bestFor: "Open ridges & waterfall stops",
    routeNote: "Pair the pass with Pitawala Pathana and leave enough daylight for the winding return drive.",
    guide: {
      intro: "A winding road above Matale opens onto windy grasslands, waterfalls and views across the Knuckles range.",
      bestTime: "Clear mornings", stay: "1 day",
      highlights: ["Riverston ridge", "Pitawala Pathana grasslands", "Thelgamu Oya valley views"],
    },
  },
  "Dondra Head": {
    type: "Coastal Lighthouse",
    img: `${GUIDE_PHOTO_BASE}dondra-head-main.png`,
    tag: "Southern Headland",
    district: "Matara",
    nearby: ["Devinuwara Vishnu Devalaya", "Matara Fort", "Polhena Beach"],
    bestFor: "Lighthouse views & coastal walks",
    routeNote: "Combine the headland with a temple visit in Devinuwara or a stop in Matara.",
    guide: {
      intro: "A white lighthouse stands among palms above the Indian Ocean at Sri Lanka’s southern tip.",
      bestTime: "Late afternoon", stay: "Half day",
      highlights: ["Dondra Head Lighthouse", "Palm-framed ocean views", "Devinuwara temple precinct"],
    },
  },
  "Bomburu Ella": {
    type: "Waterfall Trail",
    img: `${GUIDE_PHOTO_BASE}bomburu-ella-06.jpg`,
    tag: "Highland Cascades",
    district: "Badulla",
    nearby: ["Perawella", "Hakgala Botanical Garden", "Nuwara Eliya"],
    bestFor: "Forest walks & waterfalls",
    routeNote: "Approach from Perawella and choose a dry day for the walk along the forest trail.",
    guide: {
      intro: "Several streams spill over a wide rock face at this forest waterfall on the Badulla–Nuwara Eliya border.",
      bestTime: "Dry mornings", stay: "Half day",
      highlights: ["Perawella forest trail", "Broad waterfall curtain", "Mossy rock terraces"],
    },
  },
  "Koneswaram Temple": {
    type: "Clifftop Hindu Temple",
    img: `${GUIDE_PHOTO_BASE}koneswaram-01.png`,
    tag: "Sacred Headland",
    district: "Trincomalee",
    nearby: ["Fort Frederick", "Dutch Bay", "Trincomalee"],
    bestFor: "Temple artistry & harbour views",
    routeNote: "Walk through Fort Frederick to the temple and bring clothing that covers shoulders and knees.",
    guide: {
      intro: "On Swami Rock above Trincomalee, this Hindu temple dedicated to Shiva overlooks the harbour and Indian Ocean.",
      bestTime: "Early morning", stay: "1–2 hours",
      highlights: ["Colourful temple sculptures", "Swami Rock views", "Walk through Fort Frederick"],
    },
  },
  Meemure: {
    type: "Mountain Village",
    img: `${GUIDE_PHOTO_BASE}meemure-08.jpg`,
    tag: "Lakegala Views",
    district: "Kandy",
    nearby: ["Corbett’s Gap", "Lakegala", "Loolwatte"],
    bestFor: "Village walks & mountain scenery",
    routeNote: "Allow extra time for the slow approach road and ask a local guide about village trails.",
    guide: {
      intro: "Rice terraces, clear streams and the sharp profile of Lakegala frame this village deep in the Knuckles.",
      bestTime: "Clear mornings", stay: "1–2 days",
      highlights: ["Terraced paddy fields", "Lakegala views from the village", "Meemure Oya stream"],
    },
  },
  Rumassala: {
    type: "Forested Headland",
    img: `${GUIDE_PHOTO_BASE}rumassala-01.jpg`,
    tag: "Hidden Coast",
    district: "Galle",
    nearby: ["Japanese Peace Pagoda", "Jungle Beach", "Unawatuna"],
    bestFor: "Shaded trails & views over Galle Bay",
    routeNote: "Take the path to the Peace Pagoda for views across the bay before continuing to Jungle Beach.",
    guide: {
      intro: "A wooded headland near Unawatuna shelters a small cove and a white pagoda overlooking Galle Bay.",
      bestTime: "Late afternoon", stay: "Half day",
      highlights: ["Japanese Peace Pagoda", "Jungle Beach cove", "Galle Bay viewpoints"],
    },
  },
}

type NearbyPlaceSelection = {
  parent: Destination
  place: string
}

type NearbyPlaceStory = {
  kind: string
  intro: string
  bestMoment: string
  visitTime: string
  highlights: string[]
  travelTip: string
}

function getNearbyPlaceStory(place: string, parent: Destination, t: Translate): NearbyPlaceStory {
  const words = place.toLowerCase()
  if (/temple|devalaya|vihara|bodhi|fort|monastery|tomb|museum|palace|heritage|archae|isurumuniya|ruwanwelisaya|kushtarajagala/.test(words)) {
    return { kind: "Culture & heritage", intro: t("{0} adds another layer to {1}'s story through sacred traditions, architecture and local history. Move slowly, observe respectfully and leave space for the details that make the site meaningful.", t(place), t(parent.name)), bestMoment: "Early morning", visitTime: "1 — 2 hours", highlights: ["Historic architecture and details", "Living traditions and local stories", "Quiet photography opportunities"], travelTip: "Dress respectfully at religious sites and carry easy-to-remove footwear." }
  }
  if (/national park|sanctuary|forest|eco park|wetland|transit home|wildlife|bar reef/.test(words)) {
    return { kind: "Nature & wildlife", intro: t("{0} opens a wilder side of the region around {1}, with protected habitats and opportunities to understand Sri Lanka's biodiversity beyond the main attraction.", t(place), t(parent.name)), bestMoment: "Dawn or late afternoon", visitTime: "3 — 5 hours", highlights: ["Wild landscapes and habitats", "Birdlife and seasonal wildlife", "Guided nature interpretation"], travelTip: "Use an authorised local guide, keep a respectful distance and never feed wildlife." }
  }
  if (/beach|bay|island|coast|lagoon|lake|river|reservoir|canal|reef|harbour|polhena|nilaveli|midigama|hikkaduwa/.test(words)) {
    return { kind: "Coast & water", intro: t("{0} is a refreshing extension of {1}, shaped by water, local livelihoods and an unhurried tropical rhythm. It works especially well as a sunrise, sunset or half-day escape.", t(place), t(parent.name)), bestMoment: "Morning or golden hour", visitTime: "2 — 4 hours", highlights: ["Waterfront scenery", "Local coastal life", "Swimming, boating or relaxed walks"], travelTip: "Check local sea conditions and follow lifeguard or community advice before entering the water." }
  }
  if (/falls|peak|rock|plains|seat|garden|view|mount|loop|tea|gap|peak|hakgala|pidurangala/.test(words)) {
    return { kind: "Scenic highlands", intro: t("{0} reveals the landscape around {1} from a different angle—through trails, viewpoints, gardens or cool-climate scenery that rewards a slower visit.", t(place), t(parent.name)), bestMoment: "Morning light", visitTime: "2 — 3 hours", highlights: ["Panoramic viewpoints", "Short trails and fresh air", "Landscape photography"], travelTip: "Start early, carry water and bring a light rain layer in the highlands." }
  }
  return { kind: "Local discovery", intro: t("{0} is a worthwhile addition around {1}, offering a closer look at the region's everyday character, community, food and lesser-known stories.", t(place), t(parent.name)), bestMoment: "Morning to afternoon", visitTime: "1 — 3 hours", highlights: ["Local atmosphere", "Regional stories and culture", "A quieter alternative to headline sights"], travelTip: "Ask before photographing people and support locally owned guides, cafés and craft makers." }
}

const PLACE_INTELLIGENCE: Record<string, PlaceIntelligence> = {
  ...GUIDE_ADDITIONS,
  Sigiriya: { district: "Matale", nearby: ["Pidurangala Rock", "Dambulla Cave Temple", "Ritigala Monastery", "Minneriya National Park"], bestFor: "History & sunrise", routeNote: "Anchor a two-day Cultural Triangle loop here." },
  Ella: { district: "Badulla", nearby: ["Nine Arch Bridge", "Little Adam's Peak", "Ravana Falls", "Demodara Loop"], bestFor: "Hikes & rail journeys", routeNote: "Pair the train journey with two slow mountain mornings." },
  Mirissa: { district: "Matara", nearby: ["Coconut Tree Hill", "Weligama Bay", "Dondra Head", "Polhena Beach"], bestFor: "Ocean & whale watching", routeNote: "Follow the south coast west to east over three days." },
  Kandy: { district: "Kandy", nearby: ["Temple of the Tooth", "Peradeniya Gardens", "Udawattakele", "Embekke Devalaya"], bestFor: "Living culture", routeNote: "Allow an evening for the lake and sacred-city rituals." },
  Yala: { district: "Hambantota", nearby: ["Sithulpawwa", "Kataragama", "Bundala National Park", "Kirinda"], bestFor: "Safari & wilderness", routeNote: "Combine a dawn safari with the quieter Bundala wetlands." },
  Galle: { district: "Galle", nearby: ["Galle Fort", "Unawatuna", "Rumassala", "Koggala Lake"], bestFor: "Fort streets & coast", routeNote: "Walk the ramparts at sunset, then explore the nearby coves." },
  "Nuwara Eliya": { district: "Nuwara Eliya", nearby: ["Horton Plains", "Gregory Lake", "Hakgala Gardens", "St. Clair's Falls"], bestFor: "Tea & cool climate", routeNote: "Build a highland loop through tea country and cloud forest." },
  Unawatuna: { district: "Galle", nearby: ["Jungle Beach", "Japanese Peace Pagoda", "Galle Fort", "Dalawella Beach"], bestFor: "Easy beach days", routeNote: "Use Unawatuna as a relaxed base for the Galle coast." },
  Anuradhapura: { district: "Anuradhapura", nearby: ["Sri Maha Bodhi", "Ruwanwelisaya", "Mihintale", "Isurumuniya"], bestFor: "Sacred history", routeNote: "Explore by bicycle, then climb Mihintale near sunset." },
  Dambulla: { district: "Matale", nearby: ["Rangiri Cave Temple", "Ibbankatuwa Tombs", "Namal Uyana", "Sigiriya"], bestFor: "Caves & archaeology", routeNote: "A natural gateway between Kandy and the ancient cities." },
  Bentota: { district: "Galle", nearby: ["Lunuganga Estate", "Brief Garden", "Madu River", "Kosgoda Turtle Coast"], bestFor: "Wellness & water", routeNote: "Mix river landscapes, design heritage and beach time." },
  Hikkaduwa: { district: "Galle", nearby: ["Coral Sanctuary", "Seenigama Temple", "Tsunami Museum", "Dodanduwa Lagoon"], bestFor: "Reef & surf", routeNote: "Best explored as a compact coastal stop north of Galle." },
  "Arugam Bay": { district: "Ampara", nearby: ["Elephant Rock", "Kumana National Park", "Muhudu Maha Viharaya", "Okanda Devalaya"], bestFor: "Surf & east-coast nature", routeNote: "Add lagoon wildlife and sacred sites beyond the surf breaks." },
  Trincomalee: { district: "Trincomalee", nearby: ["Koneswaram Temple", "Nilaveli", "Pigeon Island", "Fort Frederick"], bestFor: "Temples & clear water", routeNote: "Split time between harbour history and the Nilaveli coast." },
  Jaffna: { district: "Jaffna", nearby: ["Nallur Kandaswamy", "Jaffna Fort", "Delft Island", "Nagadeepa"], bestFor: "Northern culture", routeNote: "Give the peninsula time for food, islands and layered history." },
  Kalpitiya: { district: "Puttalam", nearby: ["Bar Reef", "Dutch Fort", "Wilpattu National Park", "Alankuda Coast"], bestFor: "Kitesurfing & dolphins", routeNote: "Connect the peninsula with Wilpattu for coast-to-wild travel." },
  Udawalawe: { district: "Ratnapura", nearby: ["Elephant Transit Home", "Udawalawe Reservoir", "Sankhapala Temple", "Wavulpane Cave"], bestFor: "Elephant encounters", routeNote: "Plan a responsible safari and visit the transit home." },
  Minneriya: { district: "Polonnaruwa", nearby: ["Kaudulla National Park", "Habarana", "Polonnaruwa", "Hurulu Eco Park"], bestFor: "Seasonal elephant gathering", routeNote: "Choose the park with current wildlife movement in mind." },
  Polonnaruwa: { district: "Polonnaruwa", nearby: ["Gal Vihara", "Parakrama Samudra", "Medirigiriya", "Minneriya"], bestFor: "Ancient architecture", routeNote: "Cycle the royal city and continue into elephant country." },
  Haputale: { district: "Badulla", nearby: ["Lipton's Seat", "Dambatenne Tea Factory", "Adisham Bungalow", "Bambarakanda Falls"], bestFor: "Tea views & quiet trails", routeNote: "A slower alternative to Ella with extraordinary ridge views." },
  Kithulgala: { district: "Kegalle", nearby: ["Kelani River", "Belilena Cave", "Makandawa Forest", "Laxapana Falls"], bestFor: "Rafting & rainforest", routeNote: "Break the Colombo-to-highlands drive with active adventure." },
  Weligama: { district: "Matara", nearby: ["Kushtarajagala", "Midigama", "Mirissa", "Taprobane Island"], bestFor: "Beginner surf", routeNote: "Use the bay as a friendly base for the south-coast surf belt." },
  Tangalle: { district: "Hambantota", nearby: ["Hiriketiya", "Rekawa Lagoon", "Mulkirigala Temple", "Kalametiya Sanctuary"], bestFor: "Quiet coast & lagoons", routeNote: "Balance hidden beaches with wetlands and rock-temple heritage." },
  Negombo: { district: "Gampaha", nearby: ["Negombo Lagoon", "Dutch Canal", "Fish Market", "Muthurajawela Wetland"], bestFor: "First or final night", routeNote: "An easy airport-side introduction to coastal life." },
  Colombo: { district: "Colombo", nearby: ["National Museum", "Pettah Market", "Gangaramaya Temple", "Mount Lavinia"], bestFor: "Food, design & city life", routeNote: "Explore by neighbourhood rather than treating it as a transit stop." },
}

export const PLACE_IMAGE_GALLERIES: Record<string, string[]> = {
  "Lunuganga Estate": [
    `${GUIDE_PHOTO_BASE}lunuganga-estate-house-under-frangipani.jpg`,
    `${GUIDE_PHOTO_BASE}lunuganga-estate-lakeside-lawn.jpg`,
    `${GUIDE_PHOTO_BASE}lunuganga-estate-lake-and-garden-statue.jpg`,
    `${GUIDE_PHOTO_BASE}lunuganga-estate-lily-pond.jpg`,
    `${GUIDE_PHOTO_BASE}lunuganga-estate-aerial-garden-view.jpg`,
  ],
  "Brief Garden": [
    `${GUIDE_PHOTO_BASE}brief-garden-sculpted-garden-gateway.jpg`,
    `${GUIDE_PHOTO_BASE}brief-garden-garden-fountain.jpg`,
    `${GUIDE_PHOTO_BASE}brief-garden-courtyard-lily-pond.jpg`,
    `${GUIDE_PHOTO_BASE}brief-garden-shaded-entrance-path.jpg`,
    `${GUIDE_PHOTO_BASE}brief-garden-garden-collage.jpg`,
  ],
  "Madu River": [
    `${GUIDE_PHOTO_BASE}madu-river-aerial-estuary-view.jpg`,
    `${GUIDE_PHOTO_BASE}madu-river-boat-in-mangrove-tunnel.jpg`,
    `${GUIDE_PHOTO_BASE}madu-river-boat-at-mangrove-edge.jpg`,
    `${GUIDE_PHOTO_BASE}madu-river-river-safari.jpg`,
    `${GUIDE_PHOTO_BASE}madu-river-waterside-temple.jpg`,
  ],
  "Kosgoda Turtle Coast": [
    `${GUIDE_PHOTO_BASE}kosgoda-turtle-coast-hatchling-in-hand.jpg`,
    `${GUIDE_PHOTO_BASE}kosgoda-turtle-coast-hatchlings-crossing-the-beach.jpg`,
    `${GUIDE_PHOTO_BASE}kosgoda-turtle-coast-turtle-swimming.jpg`,
    `${GUIDE_PHOTO_BASE}kosgoda-turtle-coast-hatchlings-emerging-from-sand.jpg`,
    `${GUIDE_PHOTO_BASE}kosgoda-turtle-coast-hatchlings-at-the-waterline.jpg`,
  ],
  "Local flavours of Bentota": [
    `${GUIDE_PHOTO_BASE}local-flavours-bentota-rice-and-curry-spread.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-bentota-crab-and-sides.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-bentota-egg-hopper-and-curries.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-bentota-clay-pot-curry.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-bentota-fruit-and-sweets.jpg`,
  ],
  "Bentota market & café trail": [
    `${GUIDE_PHOTO_BASE}bentota-market-cafe-waterside-dining-deck.jpg`,
    `${GUIDE_PHOTO_BASE}bentota-market-cafe-palm-lined-cafe-terrace.jpg`,
    `${GUIDE_PHOTO_BASE}bentota-market-cafe-tea-and-breakfast.jpg`,
    `${GUIDE_PHOTO_BASE}bentota-market-cafe-fresh-fruit-stall.jpg`,
    `${GUIDE_PHOTO_BASE}bentota-market-cafe-market-storefront.jpg`,
  ],
  "Boutique stays near Bentota": [
    `${GUIDE_PHOTO_BASE}boutique-stays-bentota-illuminated-villa-and-pool.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-bentota-garden-view-suite.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-bentota-tree-lined-pool.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-bentota-villa-and-lawn.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-bentota-ocean-view-pool.jpg`,
  ],
  "Bentota guesthouses & nature lodges": [
    `${GUIDE_PHOTO_BASE}bentota-guesthouses-garden-guesthouse.jpg`,
    `${GUIDE_PHOTO_BASE}bentota-guesthouses-tropical-garden-lodge.jpg`,
    `${GUIDE_PHOTO_BASE}bentota-guesthouses-river-view-dining-balcony.jpg`,
    `${GUIDE_PHOTO_BASE}bentota-guesthouses-canopy-bedroom.jpg`,
    `${GUIDE_PHOTO_BASE}bentota-guesthouses-woodland-cottage.jpg`,
  ],
  "Coral Sanctuary": [
    `${GUIDE_PHOTO_BASE}hikkaduwa-coral-sanctuary-colourful-coral-reef.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-coral-sanctuary-school-of-reef-fish.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-coral-sanctuary-aerial-view-of-the-reef.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-coral-sanctuary-tropical-fish-over-coral.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-coral-sanctuary-sea-turtle-over-the-reef.jpg`,
  ],
  "Seenigama Temple": [
    `${GUIDE_PHOTO_BASE}seenigama-temple-offshore-temple-and-palms.jpg`,
    `${GUIDE_PHOTO_BASE}seenigama-temple-aerial-view-of-the-islet.jpg`,
    `${GUIDE_PHOTO_BASE}seenigama-temple-island-temple-under-blue-sky.jpg`,
    `${GUIDE_PHOTO_BASE}seenigama-temple-temple-beyond-the-surf.jpg`,
    `${GUIDE_PHOTO_BASE}seenigama-temple-temple-across-calm-water.jpg`,
  ],
  "Tsunami Museum": [
    `${GUIDE_PHOTO_BASE}hikkaduwa-tsunami-museum-palm-lined-museum-entrance.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-tsunami-museum-visitors-in-the-exhibition.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-tsunami-museum-museum-facade-and-sign.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-tsunami-museum-museum-and-garden-path.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-tsunami-museum-tsunami-memorial-statue.jpg`,
  ],
  "Dodanduwa Lagoon": [
    `${GUIDE_PHOTO_BASE}dodanduwa-lagoon-kayak-at-sunset.jpg`,
    `${GUIDE_PHOTO_BASE}dodanduwa-lagoon-lagoon-under-leafy-branches.jpg`,
    `${GUIDE_PHOTO_BASE}dodanduwa-lagoon-lagoon-framed-by-palms.jpg`,
    `${GUIDE_PHOTO_BASE}dodanduwa-lagoon-waterside-terrace.jpg`,
    `${GUIDE_PHOTO_BASE}dodanduwa-lagoon-wooden-jetty-at-sunset.jpg`,
  ],
  "Local flavours of Hikkaduwa": [
    `${GUIDE_PHOTO_BASE}local-flavours-hikkaduwa-seafood-lunch.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-hikkaduwa-rice-and-curry-bowl.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-hikkaduwa-kottu-and-curry.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-hikkaduwa-egg-hopper-and-curries.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-hikkaduwa-beachside-dining-at-sunset.jpg`,
  ],
  "Hikkaduwa market & café trail": [
    `${GUIDE_PHOTO_BASE}hikkaduwa-market-cafe-seafront-breakfast-and-juice.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-market-cafe-open-air-cafe.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-market-cafe-cafe-overlooking-the-ocean.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-market-cafe-tropical-fruit-stall.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-market-cafe-market-produce-displays.jpg`,
  ],
  "Boutique stays near Hikkaduwa": [
    `${GUIDE_PHOTO_BASE}boutique-stays-hikkaduwa-private-villa-and-pool.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-hikkaduwa-pool-with-ocean-view.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-hikkaduwa-palm-lined-seafront-pool.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-hikkaduwa-white-villa-and-pool.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-hikkaduwa-poolside-villa-at-sunset.jpg`,
  ],
  "Hikkaduwa guesthouses & nature lodges": [
    `${GUIDE_PHOTO_BASE}hikkaduwa-guesthouses-garden-guesthouse.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-guesthouses-woodland-cabins.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-guesthouses-beachfront-veranda.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-guesthouses-canopy-bedroom.jpg`,
    `${GUIDE_PHOTO_BASE}hikkaduwa-guesthouses-waterfront-terrace.jpg`,
  ],
  "Temple of the Tooth": [
    `${GUIDE_PHOTO_BASE}kandy-temple-lakeside-evening.png`,
    `${GUIDE_PHOTO_BASE}kandy-temple-entrance-walkway.png`,
    `${GUIDE_PHOTO_BASE}kandy-lake-promenade-in-rain.png`,
    `${GUIDE_PHOTO_BASE}kandy-street-in-rain.png`,
    `${GUIDE_PHOTO_BASE}${DESTINATION_PHOTOS.Kandy}`,
  ],
  "Peradeniya Gardens": [
    `${GUIDE_PHOTO_BASE}peradeniya-gardens-palm-avenue.jpg`,
    `${GUIDE_PHOTO_BASE}peradeniya-gardens-sunlit-path.jpg`,
    `${GUIDE_PHOTO_BASE}peradeniya-gardens-flower-borders.jpg`,
    `${GUIDE_PHOTO_BASE}peradeniya-gardens-palm-walk.jpg`,
    `${GUIDE_PHOTO_BASE}peradeniya-gardens-formal-lawns.jpg`,
  ],
  Udawattakele: [
    `${GUIDE_PHOTO_BASE}udawattakele-forest-canopy.jpg`,
    `${GUIDE_PHOTO_BASE}udawattakele-wooded-trail.jpg`,
    `${GUIDE_PHOTO_BASE}udawattakele-entrance.jpg`,
    `${GUIDE_PHOTO_BASE}udawattakele-forest-bird.jpg`,
    `${GUIDE_PHOTO_BASE}udawattakele-bamboo-path.jpg`,
  ],
  "Embekke Devalaya": [
    `${GUIDE_PHOTO_BASE}embekke-devalaya-exterior.jpg`,
    `${GUIDE_PHOTO_BASE}embekke-devalaya-pillared-hall.jpg`,
    `${GUIDE_PHOTO_BASE}embekke-devalaya-figure-carving.jpg`,
    `${GUIDE_PHOTO_BASE}embekke-devalaya-floral-panel.jpg`,
    `${GUIDE_PHOTO_BASE}embekke-devalaya-rosette-carving.jpg`,
  ],
  "Local flavours of Kandy": [
    `${GUIDE_PHOTO_BASE}local-flavours-kandy-food-spread.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-kandy-curry-pots.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-kandy-clay-bowls.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-kandy-rice-and-curry.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-kandy-banana-leaf-meal.jpg`,
  ],
  "Kandy market & café trail": [
    `${GUIDE_PHOTO_BASE}kandy-market-cafe-night-market.jpg`,
    `${GUIDE_PHOTO_BASE}kandy-market-cafe-kai-mews-seating.jpg`,
    `${GUIDE_PHOTO_BASE}kandy-market-cafe-kai-mews-interior.jpg`,
    `${GUIDE_PHOTO_BASE}kandy-market-cafe-dinner-with-a-view.jpg`,
    `${GUIDE_PHOTO_BASE}kandy-market-cafe-six8one-exterior.jpg`,
  ],
  "Boutique stays near Kandy": [
    `${GUIDE_PHOTO_BASE}boutique-stays-kandy-illuminated-exterior.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-kandy-villa-at-dusk.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-kandy-hilltop-terrace.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-kandy-garden-veranda.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-kandy-pool-and-valley.jpg`,
  ],
  "Kandy guesthouses & nature lodges": [
    `${GUIDE_PHOTO_BASE}kandy-guesthouses-sunset-room.jpg`,
    `${GUIDE_PHOTO_BASE}kandy-guesthouses-balcony-doors.jpg`,
    `${GUIDE_PHOTO_BASE}kandy-guesthouses-valley-balcony.jpg`,
    `${GUIDE_PHOTO_BASE}kandy-guesthouses-sunlit-bedroom.jpg`,
    `${GUIDE_PHOTO_BASE}kandy-guesthouses-garden-pond.jpg`,
  ],
  Sithulpawwa: [
    `${GUIDE_PHOTO_BASE}sithulpawwa-aerial.jpg`,
    `${GUIDE_PHOTO_BASE}sithulpawwa-stupa.jpg`,
    `${GUIDE_PHOTO_BASE}sithulpawwa-courtyard.jpg`,
    `${GUIDE_PHOTO_BASE}sithulpawwa-rock-and-pond.jpg`,
    `${GUIDE_PHOTO_BASE}sithulpawwa-forest-panorama.jpg`,
  ],
  Kataragama: [
    `${GUIDE_PHOTO_BASE}kataragama-elephant-procession.jpg`,
    `${GUIDE_PHOTO_BASE}kataragama-temple-ceremony.jpg`,
    `${GUIDE_PHOTO_BASE}kataragama-masked-dancers.jpg`,
    `${GUIDE_PHOTO_BASE}kataragama-devalaya-entrance.jpg`,
    `${GUIDE_PHOTO_BASE}kataragama-white-stupa.jpg`,
  ],
  "Bundala National Park": [
    `${GUIDE_PHOTO_BASE}bundala-lagoon-shore.jpg`,
    `${GUIDE_PHOTO_BASE}bundala-coastal-scrub.jpg`,
    `${GUIDE_PHOTO_BASE}bundala-safari-water-crossing.jpg`,
    `${GUIDE_PHOTO_BASE}bundala-wetland-birds.jpg`,
    `${GUIDE_PHOTO_BASE}bundala-marsh-and-reeds.jpg`,
  ],
  Kirinda: [
    `${GUIDE_PHOTO_BASE}kirinda-coastal-stupa.jpg`,
    `${GUIDE_PHOTO_BASE}kirinda-aerial-coast.jpg`,
    `${GUIDE_PHOTO_BASE}kirinda-temple-collage.jpg`,
    `${GUIDE_PHOTO_BASE}kirinda-golden-stupa.jpg`,
    `${GUIDE_PHOTO_BASE}kirinda-seaside-shrine.jpg`,
  ],
  "Local flavours of Yala": [
    `${GUIDE_PHOTO_BASE}local-flavours-yala-outdoor-dining.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-yala-milk-rice.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-yala-string-hoppers.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-yala-egg-hoppers.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-yala-egg-curry.jpg`,
  ],
  "Yala market & café trail": [
    `${GUIDE_PHOTO_BASE}yala-market-cafe-craft-stall.jpg`,
    `${GUIDE_PHOTO_BASE}yala-market-cafe-dining-room.jpg`,
    `${GUIDE_PHOTO_BASE}yala-market-cafe-window-seating.jpg`,
    `${GUIDE_PHOTO_BASE}yala-market-cafe-ayla-interior.jpg`,
    `${GUIDE_PHOTO_BASE}yala-market-cafe-cheesecake.jpg`,
  ],
  "Boutique stays near Yala": [
    `${GUIDE_PHOTO_BASE}boutique-stays-yala-terrace-at-dusk.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-yala-lit-bungalow.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-yala-coastal-aerial.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-yala-cabin-veranda.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-yala-canopy-bedroom.jpg`,
  ],
  "Yala guesthouses & nature lodges": [
    `${GUIDE_PHOTO_BASE}yala-guesthouses-poolside-lodge.jpg`,
    `${GUIDE_PHOTO_BASE}yala-guesthouses-coastal-cabins-at-night.jpg`,
    `${GUIDE_PHOTO_BASE}yala-guesthouses-open-air-dining.jpg`,
    `${GUIDE_PHOTO_BASE}yala-guesthouses-waterfront-veranda.jpg`,
    `${GUIDE_PHOTO_BASE}yala-guesthouses-garden-cabin.jpg`,
  ],
  "Galle Fort": [
    `${GUIDE_PHOTO_BASE}galle-fort-lighthouse-at-sunset.jpg`,
    `${GUIDE_PHOTO_BASE}galle-fort-aerial-at-sunset.jpg`,
    `${GUIDE_PHOTO_BASE}galle-fort-street-at-dusk.jpg`,
    `${GUIDE_PHOTO_BASE}galle-fort-street-cafes.jpg`,
    `${GUIDE_PHOTO_BASE}galle-fort-church-street.jpg`,
  ],
  Unawatuna: [
    `${GUIDE_PHOTO_BASE}unawatuna-sheltered-bay.jpg`,
    `${GUIDE_PHOTO_BASE}unawatuna-cove-at-sunset.jpg`,
    `${GUIDE_PHOTO_BASE}unawatuna-pagoda-and-cove.jpg`,
    `${GUIDE_PHOTO_BASE}unawatuna-wooded-shore.jpg`,
    `${GUIDE_PHOTO_BASE}unawatuna-beach-from-above.jpg`,
  ],
  Rumassala: [
    `${GUIDE_PHOTO_BASE}rumassala-01.jpg`,
    RUMASSALA_ARTWORK,
    `${GUIDE_PHOTO_BASE}rumassala-02.jpg`,
    `${GUIDE_PHOTO_BASE}rumassala-03.jpg`,
    `${GUIDE_PHOTO_BASE}rumassala-05.jpg`,
  ],
  "Koggala Lake": [
    `${GUIDE_PHOTO_BASE}koggala-lake-palm-lined-shore.jpg`,
    `${GUIDE_PHOTO_BASE}koggala-lake-mangrove-channel.jpg`,
    `${GUIDE_PHOTO_BASE}koggala-lake-shoreline-reflections.jpg`,
    `${GUIDE_PHOTO_BASE}koggala-lake-waterside-villa.jpg`,
    `${GUIDE_PHOTO_BASE}koggala-lake-moored-boats.jpg`,
  ],
  "Local flavours of Galle": [
    `${GUIDE_PHOTO_BASE}local-flavours-galle-seafood-and-rice.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-galle-fruit-and-short-eats.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-galle-tea-and-sweets.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-galle-kottu-and-hoppers.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-galle-spice-market.jpg`,
  ],
  "Galle market & café trail": [
    `${GUIDE_PHOTO_BASE}galle-market-cafe-street-at-dusk.jpg`,
    `${GUIDE_PHOTO_BASE}galle-market-cafe-fried-rice.jpg`,
    `${GUIDE_PHOTO_BASE}galle-market-cafe-chocolate-lounge.jpg`,
    `${GUIDE_PHOTO_BASE}galle-market-cafe-kottu-courtyard.jpg`,
    `${GUIDE_PHOTO_BASE}galle-market-cafe-art-filled-dining-room.jpg`,
  ],
  "Boutique stays near Galle": [
    `${GUIDE_PHOTO_BASE}boutique-stays-galle-poolside-villa-at-dusk.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-galle-illuminated-garden-villa.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-galle-villa-balconies.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-galle-poolside-terrace.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-galle-tropical-garden-pool.jpg`,
  ],
  "Galle guesthouses & nature lodges": [
    `${GUIDE_PHOTO_BASE}galle-guesthouses-woodland-lodge.jpg`,
    `${GUIDE_PHOTO_BASE}galle-guesthouses-pool-overlooking-fields.jpg`,
    `${GUIDE_PHOTO_BASE}galle-guesthouses-cabins-at-night.jpg`,
    `${GUIDE_PHOTO_BASE}galle-guesthouses-lodge-bathroom.jpg`,
    `${GUIDE_PHOTO_BASE}galle-guesthouses-forest-pool.jpg`,
  ],
  "Horton Plains": [
    `${GUIDE_PHOTO_BASE}horton-plains-misty-pond.jpg`,
    `${GUIDE_PHOTO_BASE}horton-plains-deer-in-mist.jpg`,
    `${GUIDE_PHOTO_BASE}horton-plains-grassland-cascade.jpg`,
    `${GUIDE_PHOTO_BASE}horton-plains-hillside-stream.jpg`,
    `${GUIDE_PHOTO_BASE}horton-plains-leopard-in-grass.jpg`,
  ],
  "Gregory Lake": [
    `${GUIDE_PHOTO_BASE}gregory-lake-aerial-shoreline.jpg`,
    `${GUIDE_PHOTO_BASE}gregory-lake-park-entrance.jpg`,
    `${GUIDE_PHOTO_BASE}gregory-lake-waterfront-walk.jpg`,
    `${GUIDE_PHOTO_BASE}gregory-lake-hillside-houses.jpg`,
    `${GUIDE_PHOTO_BASE}gregory-lake-promenade-at-sunset.jpg`,
  ],
  "Hakgala Gardens": [
    `${GUIDE_PHOTO_BASE}hakgala-gardens-misty-garden.jpg`,
    `${GUIDE_PHOTO_BASE}hakgala-gardens-purple-flowers.jpg`,
    `${GUIDE_PHOTO_BASE}hakgala-gardens-mountain-and-flowerbeds.jpg`,
    `${GUIDE_PHOTO_BASE}hakgala-gardens-woodland-walk.jpg`,
    `${GUIDE_PHOTO_BASE}hakgala-gardens-foggy-path.jpg`,
  ],
  "St. Clair's Falls": [
    `${GUIDE_PHOTO_BASE}st-clairs-falls-misty-waterfall.jpg`,
    `${GUIDE_PHOTO_BASE}st-clairs-falls-valley-aerial.jpg`,
    `${GUIDE_PHOTO_BASE}st-clairs-falls-waterfall-tiers.jpg`,
    `${GUIDE_PHOTO_BASE}st-clairs-falls-flowered-viewpoint.jpg`,
    `${GUIDE_PHOTO_BASE}st-clairs-falls-mountain-backdrop.jpg`,
  ],
  "Local flavours of Nuwara Eliya": [
    `${GUIDE_PHOTO_BASE}local-flavours-nuwara-eliya-yellow-rice-and-vegetables.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-nuwara-eliya-breakfast-and-juice.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-nuwara-eliya-chicken-and-sausages-on-the-grill.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-nuwara-eliya-peppers-and-onions.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-nuwara-eliya-toast-and-sambol.jpg`,
  ],
  "Nuwara Eliya market & café trail": [
    `${GUIDE_PHOTO_BASE}nuwara-eliya-market-cafe-market-lane.jpg`,
    `${GUIDE_PHOTO_BASE}nuwara-eliya-market-cafe-balcony-lunch.jpg`,
    `${GUIDE_PHOTO_BASE}nuwara-eliya-market-cafe-wooden-cafe-interior.jpg`,
    `${GUIDE_PHOTO_BASE}nuwara-eliya-market-cafe-breakfast-by-the-window.jpg`,
    `${GUIDE_PHOTO_BASE}nuwara-eliya-market-cafe-breakfast-with-a-view.jpg`,
  ],
  "Boutique stays near Nuwara Eliya": [
    `${GUIDE_PHOTO_BASE}boutique-stays-nuwara-eliya-illuminated-villa-at-sunset.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-nuwara-eliya-garden-veranda-at-dusk.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-nuwara-eliya-lake-view-balconies.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-nuwara-eliya-white-villa-exterior.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-nuwara-eliya-mountain-view-from-the-window.jpg`,
  ],
  "Nuwara Eliya guesthouses & nature lodges": [
    `${GUIDE_PHOTO_BASE}nuwara-eliya-guesthouses-forest-cabins.jpg`,
    `${GUIDE_PHOTO_BASE}nuwara-eliya-guesthouses-flowers-by-the-valley-window.jpg`,
    `${GUIDE_PHOTO_BASE}nuwara-eliya-guesthouses-guest-room.jpg`,
    `${GUIDE_PHOTO_BASE}nuwara-eliya-guesthouses-stone-cottages.jpg`,
    `${GUIDE_PHOTO_BASE}nuwara-eliya-guesthouses-a-frame-cabin-at-night.jpg`,
  ],
  "Sri Maha Bodhi": [
    `${GUIDE_PHOTO_BASE}sri-maha-bodhi-sunlit-bodhi-tree.jpg`,
    `${GUIDE_PHOTO_BASE}sri-maha-bodhi-courtyard-at-sunset.jpg`,
    `${GUIDE_PHOTO_BASE}sri-maha-bodhi-flower-offerings.jpg`,
    `${GUIDE_PHOTO_BASE}sri-maha-bodhi-moonlit-courtyard.jpg`,
    `${GUIDE_PHOTO_BASE}sri-maha-bodhi-sacred-tree-artwork.jpg`,
  ],
  "Ruwanwelisaya": [
    `${GUIDE_PHOTO_BASE}ruwanwelisaya-stupa-at-sunset.jpg`,
    `${GUIDE_PHOTO_BASE}ruwanwelisaya-night-reflection.jpg`,
    `${GUIDE_PHOTO_BASE}ruwanwelisaya-stupa-artwork.jpg`,
    `${GUIDE_PHOTO_BASE}ruwanwelisaya-golden-hour-courtyard.jpg`,
    `${GUIDE_PHOTO_BASE}ruwanwelisaya-pilgrims-and-offerings.jpg`,
  ],
  "Mihintale": [
    `${GUIDE_PHOTO_BASE}mihintale-hilltop-stupa.jpg`,
    `${GUIDE_PHOTO_BASE}mihintale-stone-stairway.jpg`,
    `${GUIDE_PHOTO_BASE}mihintale-rock-summit-steps.jpg`,
    `${GUIDE_PHOTO_BASE}mihintale-stupa-and-stone-pillars.jpg`,
    `${GUIDE_PHOTO_BASE}mihintale-hilltop-at-sunset.jpg`,
  ],
  "Isurumuniya": [
    `${GUIDE_PHOTO_BASE}isurumuniya-temple-at-dusk.jpg`,
    `${GUIDE_PHOTO_BASE}isurumuniya-temple-and-pond.jpg`,
    `${GUIDE_PHOTO_BASE}isurumuniya-stone-stairway-and-shrine.jpg`,
    `${GUIDE_PHOTO_BASE}isurumuniya-rock-carvings-beside-the-pond.jpg`,
    `${GUIDE_PHOTO_BASE}isurumuniya-lotus-pond-and-temple.jpg`,
  ],
  "Local flavours of Anuradhapura": [
    `${GUIDE_PHOTO_BASE}local-flavours-anuradhapura-rice-and-curry.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-anuradhapura-fruit-and-spice-stall.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-anuradhapura-wood-fired-kitchen.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-anuradhapura-string-hoppers-and-tea.jpg`,
    `${GUIDE_PHOTO_BASE}local-flavours-anuradhapura-street-food-stall.jpg`,
  ],
  "Anuradhapura market & café trail": [
    `${GUIDE_PHOTO_BASE}anuradhapura-market-cafe-flower-market.jpg`,
    `${GUIDE_PHOTO_BASE}anuradhapura-market-cafe-cafe-window-seating.jpg`,
    `${GUIDE_PHOTO_BASE}anuradhapura-market-cafe-fried-rice-and-kottu.jpg`,
    `${GUIDE_PHOTO_BASE}anuradhapura-market-cafe-espresso-bar.jpg`,
    `${GUIDE_PHOTO_BASE}anuradhapura-market-cafe-vegetable-stall.jpg`,
  ],
  "Boutique stays near Anuradhapura": [
    `${GUIDE_PHOTO_BASE}boutique-stays-anuradhapura-poolside-suites-at-dusk.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-anuradhapura-thatched-villa-and-pool.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-anuradhapura-courtyard-pool.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-anuradhapura-garden-view-bedroom.jpg`,
    `${GUIDE_PHOTO_BASE}boutique-stays-anuradhapura-woodland-pool-deck.jpg`,
  ],
  "Anuradhapura guesthouses & nature lodges": [
    `${GUIDE_PHOTO_BASE}anuradhapura-guesthouses-raised-garden-cabin.jpg`,
    `${GUIDE_PHOTO_BASE}anuradhapura-guesthouses-thatched-garden-cottage.jpg`,
    `${GUIDE_PHOTO_BASE}anuradhapura-guesthouses-guesthouse-with-balconies.jpg`,
    `${GUIDE_PHOTO_BASE}anuradhapura-guesthouses-earthen-lodge-courtyard.jpg`,
    `${GUIDE_PHOTO_BASE}anuradhapura-guesthouses-woodland-guest-rooms.jpg`,
  ],
  "Coconut Tree Hill": [
    "/assets/coconut-tree-hill-main.png",
    "/assets/coconut-tree-hill-view-2.png",
    "/assets/coconut-tree-hill-view-3.png",
    "/assets/coconut-tree-hill-view-4.png",
    "/assets/coconut-tree-hill-view-5.png",
  ],
  "Weligama Bay": [
    "/assets/weligama-bay-main.png",
    "/assets/weligama-bay-view-2.png",
    "/assets/weligama-bay-view-3.png",
    "/assets/weligama-bay-view-4.png",
    "/assets/weligama-bay-view-5.png",
  ],
  "Dondra Head": [
    "/assets/dondra-head-main.png",
    "/assets/dondra-head-view-2.png",
    "/assets/dondra-head-view-3.png",
    "/assets/dondra-head-view-4.png",
    "/assets/dondra-head-view-5.png",
  ],
  "Polhena Beach": [
    "/assets/polhena-beach-main.png",
    "/assets/polhena-beach-view-2.png",
    "/assets/polhena-beach-view-3.png",
    "/assets/polhena-beach-view-4.png",
    "/assets/polhena-beach-view-5.png",
  ],
  "Local flavours of Mirissa": [
    "/assets/local-flavours-mirissa-main.png",
    "/assets/local-flavours-mirissa-view-2.png",
    "/assets/local-flavours-mirissa-view-3.png",
    "/assets/local-flavours-mirissa-view-4.png",
    "/assets/local-flavours-mirissa-view-5.png",
  ],
  "Mirissa market & café trail": [
    "/assets/mirissa-market-cafe-trail-main.png",
    "/assets/mirissa-market-cafe-trail-view-2.png",
    "/assets/mirissa-market-cafe-trail-view-3.png",
    "/assets/mirissa-market-cafe-trail-view-4.png",
    "/assets/mirissa-market-cafe-trail-view-5.png",
  ],
  "Boutique stays near Mirissa": [
    "/assets/boutique-stays-mirissa-main.png",
    "/assets/boutique-stays-mirissa-view-2.png",
    "/assets/boutique-stays-mirissa-view-3.png",
    "/assets/boutique-stays-mirissa-view-4.png",
    "/assets/boutique-stays-mirissa-view-5.png",
  ],
  "Mirissa guesthouses & nature lodges": [
    "/assets/mirissa-guesthouses-nature-lodges-main.png",
    "/assets/mirissa-guesthouses-nature-lodges-view-2.png",
    "/assets/mirissa-guesthouses-nature-lodges-view-3.png",
    "/assets/mirissa-guesthouses-nature-lodges-view-4.png",
    "/assets/mirissa-guesthouses-nature-lodges-view-5.png",
  ],
  "Nine Arch Bridge": [
    "/assets/nine-arch-bridge-main.png",
    "/assets/nine-arch-bridge-view-2.png",
    "/assets/nine-arch-bridge-view-3.png",
    "/assets/nine-arch-bridge-view-4.png",
    "/assets/nine-arch-bridge-view-5.png",
  ],
  "Little Adam's Peak": [
    "/assets/little-adams-peak-main.png",
    "/assets/little-adams-peak-view-2.png",
    "/assets/little-adams-peak-view-3.png",
    "/assets/little-adams-peak-view-4.png",
    "/assets/little-adams-peak-view-5.png",
  ],
  "Ravana Falls": [
    "/assets/ravana-falls-main.png",
    "/assets/ravana-falls-view-2.png",
    "/assets/ravana-falls-view-3.png",
    "/assets/ravana-falls-view-4.png",
    "/assets/ravana-falls-view-5.png",
  ],
  "Demodara Loop": [
    "/assets/demodara-loop-main.png",
    "/assets/demodara-loop-view-2.png",
    "/assets/demodara-loop-view-3.png",
    "/assets/demodara-loop-view-4.png",
    "/assets/demodara-loop-view-5.png",
  ],
  "Local flavours of Ella": [
    "/assets/local-flavours-ella-main.png",
    "/assets/local-flavours-ella-view-2.png",
    "/assets/local-flavours-ella-view-3.png",
    "/assets/local-flavours-ella-view-4.png",
    "/assets/local-flavours-ella-view-5.png",
  ],
  "Ella market & café trail": [
    "/assets/ella-market-cafe-main.png",
    "/assets/ella-market-cafe-view-2.png",
    "/assets/ella-market-cafe-view-3.png",
    "/assets/ella-market-cafe-view-4.png",
    "/assets/ella-market-cafe-view-5.png",
  ],
  "Boutique stays near Ella": [
    "/assets/boutique-stays-ella-main.png",
    "/assets/boutique-stays-ella-view-2.png",
    "/assets/boutique-stays-ella-view-3.png",
    "/assets/boutique-stays-ella-view-4.png",
    "/assets/boutique-stays-ella-view-5.png",
  ],
  "Ella guesthouses & nature lodges": [
    "/assets/ella-guesthouses-lodges-main.png",
    "/assets/ella-guesthouses-lodges-view-2.png",
    "/assets/ella-guesthouses-lodges-view-3.png",
    "/assets/ella-guesthouses-lodges-view-4.png",
    "/assets/ella-guesthouses-lodges-view-5.png",
  ],
  "Pidurangala Rock": [
    "/assets/pidurangala-main.png",
    "/assets/pidurangala-view-2.png",
    "/assets/pidurangala-view-3.png",
    "/assets/pidurangala-view-4.png",
    "/assets/pidurangala-view-5.png",
  ],
  "Dambulla Cave Temple": [
    "/assets/dambulla-cave-temple-main.png",
    "/assets/dambulla-cave-temple-view-2.png",
    "/assets/dambulla-cave-temple-view-3.png",
    "/assets/dambulla-cave-temple-view-4.png",
    "/assets/dambulla-cave-temple-view-5.png",
  ],
  "Ritigala Monastery": [
    "/assets/ritigala-monastery-main.png",
    "/assets/ritigala-monastery-view-2.png",
    "/assets/ritigala-monastery-view-3.png",
    "/assets/ritigala-monastery-view-4.png",
    "/assets/ritigala-monastery-view-5.png",
  ],
  "Minneriya National Park": [
    "/assets/minneriya-national-park-main.png",
    "/assets/minneriya-national-park-view-2.png",
    "/assets/minneriya-national-park-view-3.png",
    "/assets/minneriya-national-park-view-4.png",
    "/assets/minneriya-national-park-view-5.png",
  ],
  "Local flavours of Sigiriya": [
    "/assets/local-flavours-sigiriya-main.png",
    "/assets/local-flavours-sigiriya-view-2.png",
    "/assets/local-flavours-sigiriya-view-3.png",
    "/assets/local-flavours-sigiriya-view-4.png",
    "/assets/local-flavours-sigiriya-view-5.png",
  ],
  "Sigiriya market & café trail": [
    "/assets/sigiriya-market-cafe-main.png",
    "/assets/sigiriya-market-cafe-view-2.png",
    "/assets/sigiriya-market-cafe-view-3.png",
    "/assets/sigiriya-market-cafe-view-4.png",
    "/assets/sigiriya-market-cafe-view-5.png",
  ],
  "Boutique stays near Sigiriya": [
    "/assets/boutique-stays-sigiriya-main.png",
    "/assets/boutique-stays-sigiriya-view-2.png",
    "/assets/boutique-stays-sigiriya-view-3.png",
    "/assets/boutique-stays-sigiriya-view-4.png",
    "/assets/boutique-stays-sigiriya-view-5.png",
  ],
}

const GUIDE_DESTINATION_NAMES = [
  "Sigiriya",
  "Kandy",
  "Ella",
  ...Object.keys(GUIDE_ADDITIONS),
  "Yala",
  "Galle",
  "Mirissa",
  "Anuradhapura",
  "Trincomalee",
  "Arugam Bay",
  "Colombo",
]

const SMART_TRIP_FACTS: Record<string, { distance: string; drive: string; mood: string }> = {
  Sigiriya: { distance: "174 km", drive: "4h 05m", mood: "Ancient wonder" },
  Kandy: { distance: "116 km", drive: "3h 20m", mood: "Sacred city" },
  Ella: { distance: "205 km", drive: "5h 40m", mood: "Mountain air" },
  Yala: { distance: "260 km", drive: "5h 10m", mood: "Wild country" },
  Galle: { distance: "126 km", drive: "2h 10m", mood: "Fort & coast" },
  Mirissa: { distance: "151 km", drive: "2h 45m", mood: "Ocean calm" },
  Anuradhapura: { distance: "205 km", drive: "4h 15m", mood: "Living history" },
  Trincomalee: { distance: "267 km", drive: "5h 30m", mood: "East coast blue" },
  "Arugam Bay": { distance: "320 km", drive: "6h 45m", mood: "Surf sunrise" },
  Colombo: { distance: "0 km", drive: "Ready now", mood: "City energy" },
}

function getCategory(destination: Destination): Exclude<Filter, "All"> {
  const words = `${destination.type} ${destination.tag}`.toLowerCase()
  if (/wildlife|elephant|safari|national park|dolphin/.test(words)) return "Wildlife"
  if (/beach|coast|surf|sea|harbour|lagoon|kite|ocean/.test(words)) return "Coast"
  if (/hill|tea|cloud|highland|rainforest|mountain/.test(words)) return "Highlands"
  if (/ancient|fort|temple|kingdom|heritage|sacred|colonial|ruin/.test(words)) return "Heritage"
  return "Cities"
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function DestinationPhoto({ src, alt = "", className, loading = "lazy" }: {
  src: string
  alt?: string
  className: string
  loading?: "lazy" | "eager"
}) {
  const { t } = useLocale()
  const [failedSource, setFailedSource] = useState<string>()

  return (
    failedSource === src ? (
      <span role={alt ? "img" : undefined} aria-label={alt ? t("{0} — photo unavailable", t(alt)) : undefined} aria-hidden={!alt} className={`${className} grid place-items-center bg-gradient-to-br from-[#16483e] to-[#092d27] text-white/60`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="m3 16 5-5 5 5 3-3 5 5" />
          <circle cx="15.5" cy="8.5" r="1" />
        </svg>
      </span>
    ) : (
      <img key={src} src={src} alt={t(alt)} className={className} loading={loading} decoding="async" onError={() => setFailedSource(src)} />
    )
  )
}

function GuidePhoto({ destination }: { destination: Destination }) {
  const { t } = useLocale()
  return (
    <div className="relative h-[clamp(16rem,78vw,24rem)] overflow-hidden bg-[#16483e] lg:h-[clamp(24rem,36vw,32rem)]">
      <DestinationPhoto src={destination.img} alt={t(destination.name)} className="absolute inset-0 h-full! w-full object-cover" />
    </div>
  )
}

type AroundCategory = "All" | "Culture & history" | "Nature" | "Restaurants" | "Hotels"

function AroundPlacesPage({ destination, destinations, onBack }: { destination: Destination; destinations: Destination[]; onBack: () => void }) {
  const { lang, t } = useLocale()
  useEffect(() => {
    document.documentElement.dataset.aroundPlaces = "true"
    return () => { delete document.documentElement.dataset.aroundPlaces }
  }, [])

  const [category, setCategory] = useState<AroundCategory>("All")
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])
  const intelligence = PLACE_INTELLIGENCE[destination.name]
  const district = intelligence?.district ?? destination.name
  const parentIndex = Math.max(0, destinations.findIndex((item) => item.name === destination.name))
  const imagePool = [destination, ...destinations.slice(parentIndex + 1), ...destinations.slice(0, parentIndex)].map((item) => item.img)

  const attractionPlaces = (intelligence?.nearby ?? []).map((place, index) => {
    const story = getNearbyPlaceStory(place, destination, t)
    const placeCategory: AroundCategory = story.kind === "Culture & heritage" ? "Culture & history" : "Nature"
    return { name: place, displayName: t(place), category: placeCategory, description: story.intro, best: story.bestMoment, time: story.visitTime, tip: story.travelTip, image: destinations.find((item) => item.name === place)?.img ?? imagePool[index % imagePool.length], mapQuery: `${place}, ${district}, Sri Lanka` }
  })

  const servicePlaces = [
    { name: `Local flavours of ${destination.name}`, displayName: t("Local flavours of {0}", t(destination.name)), category: "Restaurants" as AroundCategory, description: t("Discover the food culture around {0} through locally owned rice-and-curry kitchens, family restaurants and regional specialities prepared with seasonal Sri Lankan ingredients.", t(destination.name)), best: "Lunch or early dinner", time: "1 — 2 hours", tip: "Ask for the day's vegetable curries and confirm spice levels when ordering.", image: imagePool[4 % imagePool.length], mapQuery: `local restaurants near ${destination.name}, Sri Lanka` },
    { name: `${destination.name} market & café trail`, displayName: t("{0} market & café trail", t(destination.name)), category: "Restaurants" as AroundCategory, description: `Combine a local market visit with small cafés, fresh fruit, tea and street-side snacks for an easy introduction to the everyday tastes and social rhythm of the area.`, best: "Morning", time: "2 — 3 hours", tip: "Carry small cash and choose busy food stalls with freshly prepared dishes.", image: imagePool[5 % imagePool.length], mapQuery: `cafes and markets near ${destination.name}, Sri Lanka` },
    { name: `Boutique stays near ${destination.name}`, displayName: t("Boutique stays near {0}", t(destination.name)), category: "Hotels" as AroundCategory, description: `Characterful boutique hotels and locally designed villas provide a comfortable base close to the main sights while keeping the experience connected to the landscape and community.`, best: "Two-night base", time: "Check-in from afternoon", tip: "Choose a licensed stay with recent reviews and confirm transport before arrival.", image: imagePool[6 % imagePool.length], mapQuery: `boutique hotels near ${destination.name}, Sri Lanka` },
    { name: `${destination.name} guesthouses & nature lodges`, displayName: t("{0} guesthouses & nature lodges", t(destination.name)), category: "Hotels" as AroundCategory, description: `Smaller guesthouses and nature lodges offer a more personal stay, often with home-cooked meals, local hosts and easy access to sunrise walks or quieter surrounding places.`, best: "Slow travel", time: "Two to three nights", tip: "Check room access, meal options and sustainability practices before booking.", image: imagePool[7 % imagePool.length], mapQuery: `guest houses and nature lodges near ${destination.name}, Sri Lanka` },
  ]

  const suppliedPhotos = AREA_GUIDE_PHOTOS[destination.name]
  const places = [...attractionPlaces, ...servicePlaces].map((place) => {
    const gallery = suppliedPhotos?.[place.name]?.map((file) => `${GUIDE_PHOTO_BASE}area-guides/${file}`)
      ?? PLACE_IMAGE_GALLERIES[place.name]

    return { ...place, image: gallery?.[0] ?? place.image, gallery }
  })
  const visiblePlaces = category === "All" ? places : places.filter((place) => place.category === category)

  return (
    <main className="min-h-screen bg-[#e9e5fb] pb-24 text-[#123f35]">
      <header className="relative isolate overflow-hidden text-white">
        {/* Mobile: editorial split hero with a dedicated island-ride card */}
        <div className="relative md:hidden">
          <div className="relative h-[31svh] min-h-[15rem] overflow-hidden bg-[#0b3a31]">
            <img
              src={destination.img}
              alt={t("Landscape around {0}", t(destination.name))}
              className="h-full w-full object-cover object-[50%_40%]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,23,19,.7)_0%,rgba(2,23,19,.06)_42%,rgba(2,23,19,.2)_72%,#042b25_100%)]" />
            <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 px-4 pt-[calc(4.85rem+env(safe-area-inset-top,0px))]">
              <button
                type="button"
                onClick={onBack}
                className="whitespace-nowrap rounded-full border border-white/25 bg-[#021713]/45 px-3.5 py-2 text-[9px] font-bold uppercase tracking-[.12em] text-white backdrop-blur-xl"
              >
                {t("← Back to {0}", t(destination.name))}
              </button>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-[#f4cf72]/35 bg-[#021713]/45 px-2.5 py-2 text-[8px] font-bold uppercase tracking-[.1em] text-[#f4cf72] backdrop-blur-xl">
                {t("{0} District", t(district))}
              </span>
            </div>
            <span className="absolute bottom-10 left-5 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.2em] text-white/65">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b9ffd5]" />
              {t(destination.tag)}
            </span>
          </div>

          <div className="relative z-10 -mt-6 rounded-t-[2rem] rounded-b-[2rem] bg-[#042b25] px-5 pb-7 pt-5 shadow-[0_-24px_60px_rgba(2,20,17,.38)]">
            <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.22em] text-[#9feccd]">
              <span className="h-px w-6 bg-[#9feccd]/60" />
              {t("Complete area guide")}
            </p>
            <h1 className="mt-2.5 font-['Instrument_Serif'] text-[clamp(3.55rem,16vw,4.6rem)] font-normal leading-[.82] tracking-[-.045em]">
              <span className="mb-2 block font-[Inter] text-[.21em] font-bold uppercase tracking-[.2em] text-white/65">
                {t("More around")}
              </span>
              {t(destination.name)}
              <span className="text-[#b9ffd5]">.</span>
            </h1>
            <p className="mt-3.5 max-w-[34ch] text-sm leading-6 text-white/72">
              {t("Explore cultural and historical places, nature, local dining areas and recommended stay styles—all organised with practical details and compact location maps.")}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-semibold text-white/75">
              <span className="rounded-full border border-white/12 bg-white/[.06] px-3 py-1.5">
                {visiblePlaces.length}{" "}{t("places")}
              </span>
              <span className="rounded-full border border-white/12 bg-white/[.06] px-3 py-1.5">{t(destination.type)}</span>
              <span className="rounded-full border border-white/12 bg-white/[.06] px-3 py-1.5">{t("Curated locally")}</span>
            </div>

            <figure className="around-ride" aria-label={t("Private Suzuki Every travel van")}>
              <figcaption className="around-ride__copy">
                <span className="around-ride__eyebrow">{t("✦ Private island rides")}</span>
                <strong className="around-ride__route">{t(destination.name)}</strong>
                <span className="around-ride__meta">{t("From Colombo")} · AC Suzuki Every</span>
              </figcaption>
              <div className="around-ride__stage">
                <span className="around-ride__shadow" aria-hidden="true" />
                <img src="/suzuki-every-3d-cutout.png" alt={t("White Suzuki Every travel van")} />
              </div>
            </figure>
          </div>
        </div>

        {/* Desktop / tablet: full-bleed landscape hero */}
        <div className="relative hidden min-h-[68vh] overflow-hidden pt-24 md:block">
          <img src={destination.img} alt={t("Landscape around {0}", t(destination.name))} className="absolute inset-0 z-0 h-full w-full object-cover" />
          <div className="absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(2,29,24,.94),rgba(2,29,24,.64)_52%,rgba(2,29,24,.2)),linear-gradient(0deg,rgba(2,29,24,.75),transparent_55%)]" />
          <figure className="around-hero-vehicle" aria-label={t("Private Suzuki Every travel van")}>
            <span aria-hidden="true" />
            <img src="/suzuki-every-3d-cutout.png" alt={t("White Suzuki Every travel van")} />
          </figure>
          <div className="relative z-10 mx-auto flex min-h-[calc(68vh-6rem)] max-w-[1600px] flex-col justify-between px-5 pb-10 sm:px-8 lg:px-12">
            <button type="button" onClick={onBack} className="w-fit rounded-full border border-white/25 bg-black/15 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[.16em] backdrop-blur-xl transition hover:bg-white hover:text-[#063e34]">{t("← Back to {0}", t(destination.name))}</button>
            <div className="max-w-5xl">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[.24em] text-[#b9ffd5]">{t("Complete area guide ·")}{" "}{t("{0} District", t(district))}</p>
              <h1 className="font-['Instrument_Serif'] text-[clamp(4.5rem,9vw,9rem)] font-normal leading-[.76] tracking-[-.05em]">{t("More around")}<br /><em className="text-[#b9ffd5]">{t(destination.name)}.</em></h1>
              <p className="mt-7 max-w-2xl text-base leading-7 text-white/70">{t("Explore cultural and historical places, nature, local dining areas and recommended stay styles—all organised with practical details and compact location maps.")}</p>
            </div>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-8 rounded-[1.5rem] border border-[#0a5b49]/10 bg-[#f8fbf6]/95 p-3 shadow-[0_18px_60px_rgba(8,61,50,.12)] backdrop-blur-xl lg:sticky lg:top-16 lg:z-30 lg:mb-10 lg:flex lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <button type="button" onClick={onBack} aria-label={t("Back to {0} destination guide", t(destination.name))} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#074d3f] text-lg text-white shadow-md transition hover:-translate-x-0.5 hover:bg-[#08715d]">←</button>
            <div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#07856f]">{t("Area directory")}</p><strong className="mt-1 block text-sm">{visiblePlaces.length}{" "}{t("detailed places and services")}</strong></div>
          </div>
          <div className="mt-3 lg:mt-0">
            <p className="mb-2 text-[8px] font-bold uppercase tracking-[.18em] text-[#55736b] lg:hidden">{t("Filter places by interest")}</p>
            <div role="group" aria-label={t("Filter places by interest")} className="flex flex-wrap gap-2 lg:flex-nowrap lg:gap-1">
              {(["All", "Culture & history", "Nature", "Restaurants", "Hotels"] as AroundCategory[]).map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                  className={`inline-flex min-h-9 shrink-0 items-center justify-center rounded-full border px-3 text-[10px] font-bold leading-none transition lg:min-h-0 lg:rounded-xl lg:border-0 lg:px-4 lg:py-2.5 lg:text-xs lg:font-semibold ${category === item ? "border-[#074d3f] bg-[#074d3f] text-white shadow-md lg:shadow-lg" : "border-[#0a5b49]/15 bg-white text-[#4f6e65] hover:bg-[#e5f1e8] lg:bg-transparent"}`}
                >
                  {t(item)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {visiblePlaces.map((place, index) => {
            const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(place.mapQuery)}&z=13&output=embed&hl=${lang}`
            const additionalImages = place.gallery?.slice(1, 5) ?? [...imagePool.slice(index + 1), ...imagePool.slice(0, index + 1)]
              .filter((image, imageIndex, list) => image !== place.image && list.indexOf(image) === imageIndex)
              .slice(0, 4)
            return (
              <article key={place.name} className="grid overflow-hidden rounded-[2rem] border border-[#0a5b49]/10 bg-white shadow-[0_18px_55px_rgba(8,61,50,.08)] md:grid-cols-[12rem_minmax(0,1fr)_13rem] xl:grid-cols-[18rem_minmax(0,1fr)_17rem]">
                <div className="relative min-h-64 overflow-hidden bg-[#123f35] md:min-h-[23rem]"><DestinationPhoto src={place.image} alt={t("Regional view for {0}", place.displayName)} className="absolute inset-0 h-full! w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#032a23]/80 via-transparent to-transparent" /><span className="absolute left-5 top-5 rounded-full border border-white/25 bg-black/20 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[.15em] text-white backdrop-blur-xl">{t(place.category)}</span><strong className="absolute bottom-5 right-5 font-['Instrument_Serif'] text-4xl font-normal text-white/80">{String(index + 1).padStart(2, "0")}</strong></div>
                <div className="flex flex-col justify-between p-6 sm:p-7 xl:p-10">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#07856f]">{t("Around {0}", t(destination.name))}</p><h2 className="mt-3 font-['Instrument_Serif'] text-[clamp(2.7rem,4vw,4.8rem)] font-normal leading-[.86] tracking-[-.04em]">{place.displayName}</h2><p className="mt-5 max-w-2xl text-sm leading-7 text-[#5b746c]">{t(place.description)}</p>
                    <div className="mt-5">
                      <div className="mb-2 flex items-center justify-between"><span className="text-[8px] font-bold uppercase tracking-[.16em] text-[#07856f]">{t("More original views")}</span><span className="text-[8px] font-semibold text-[#80948d]">+${additionalImages.length}{" "}{t("images")}</span></div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {additionalImages.map((image, galleryIndex) => {
                          const artworkAlt = GALLERY_ARTWORK_ALT[image]
                          return (
                            <figure key={`${place.name}-gallery-${galleryIndex}`} className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#dce8df]">
                              <DestinationPhoto
                                src={image}
                                alt={t(artworkAlt) ?? t("{0} travel view {1}", place.displayName, galleryIndex + 2)}
                                className={`absolute inset-0 h-full! w-full ${artworkAlt ? "object-contain" : "object-cover"}`}
                              />
                            </figure>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="mt-7 grid grid-cols-2 gap-2 border-t border-[#0a5b49]/10 pt-5 sm:grid-cols-3"><div><span className="block text-[8px] font-bold uppercase tracking-[.15em] text-[#80948d]">{t("Best moment")}</span><strong className="mt-1 block text-xs">{t(place.best)}</strong></div><div><span className="block text-[8px] font-bold uppercase tracking-[.15em] text-[#80948d]">{t("Allow")}</span><strong className="mt-1 block text-xs">{t(place.time)}</strong></div><div className="col-span-2 sm:col-span-1"><span className="block text-[8px] font-bold uppercase tracking-[.15em] text-[#80948d]">{t("Travel note")}</span><strong className="mt-1 line-clamp-2 block text-xs font-medium">{t(place.tip)}</strong></div></div>
                </div>
                <aside className="border-t border-[#0a5b49]/10 bg-[#e1ece2] p-3 md:border-l md:border-t-0"><div className="flex h-full min-h-64 flex-col overflow-hidden rounded-[1.25rem] bg-[#0a493e]"><div className="flex items-center justify-between gap-3 px-4 py-3 text-white"><div><span className="block text-[7px] font-bold uppercase tracking-[.15em] text-[#9cebc8]">{t("Location")}</span><strong className="mt-1 block line-clamp-1 text-xs">{place.displayName}</strong></div><span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-xs">⌖</span></div><div className="relative flex-1 min-h-52"><iframe src={mapUrl} title={t("Map of {0}", place.displayName)} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div></div></aside>
              </article>
            )
          })}
        </div>
      </section>
    </main>
  )
}

export default function DestinationsPage({ destinations: baseDestinations, onBack }: DestinationsPageProps) {
  const { lang, t } = useLocale()
  const destinations = useMemo(() => [
    ...baseDestinations.map((destination) => {
      const photo = DESTINATION_PHOTOS[destination.name]
      return photo ? { ...destination, img: `${GUIDE_PHOTO_BASE}${photo}` } : destination
    }),
    ...Object.entries(GUIDE_ADDITIONS)
      .filter(([name]) => !baseDestinations.some((destination) => destination.name === name))
      .map(([name, details]) => ({ name, ...details })),
  ], [baseDestinations])
  const [activeFilter, setActiveFilter] = useState<Filter>("All")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Destination | null>(null)
  const [aroundPageDestination, setAroundPageDestination] = useState<Destination | null>(null)
  const [nearbySelection, setNearbySelection] = useState<NearbyPlaceSelection | null>(null)
  const [mapSelectionName, setMapSelectionName] = useState(destinations[0]?.name ?? "Sri Lanka")
  const [touristMapOpen, setTouristMapOpen] = useState(false)
  const [touristMapZoom, setTouristMapZoom] = useState(1)
  const [mobileMapZoom, setMobileMapZoom] = useState(1)
  const [touristMapDrag, setTouristMapDrag] = useState({ x: 0, y: 0 })
  const [isTouristMapDragging, setIsTouristMapDragging] = useState(false)
  const touristMapDragRef = useRef({ active: false, startX: 0, startY: 0, startPanX: 0, startPanY: 0 })
  const touristMapCanvasRef = useRef<HTMLDivElement | null>(null)
  const touristMapDetailsRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const focusMobileMap = () => {
      const canvas = touristMapCanvasRef.current
      if (!canvas || !window.matchMedia("(max-width: 767px)").matches) return
      const point = touristMapOpen
        ? DESTINATION_TOURIST_MAP_POINTS.find((item) => item.destination === mapSelectionName)
        : null
      const x = point?.x ?? 50
      const y = point?.y ?? 50
      canvas.scrollTo({
        left: Math.max(0, (canvas.scrollWidth * x) / 100 - canvas.clientWidth / 2),
        top: Math.max(0, (canvas.scrollHeight * y) / 100 - canvas.clientHeight / 2),
        behavior: "smooth",
      })
    }

    const frame = window.requestAnimationFrame(focusMobileMap)
    window.addEventListener("resize", focusMobileMap)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("resize", focusMobileMap)
    }
  }, [mapSelectionName, mobileMapZoom, touristMapOpen])

  useEffect(() => {
    if (!touristMapOpen || !window.matchMedia("(max-width: 1023px)").matches) return

    const frame = window.requestAnimationFrame(() => {
      touristMapDetailsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [mapSelectionName, touristMapOpen])

  useEffect(() => {
    if (!selected) return

    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null)
    }

    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", closeOnEscape)
    }
  }, [selected])

  const filteredDestinations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return destinations.filter((destination) => {
      if (HIDDEN_GALLERY_DESTINATIONS.has(destination.name)) return false
      const matchesFilter = activeFilter === "All" || getCategory(destination) === activeFilter
      const intelligence = PLACE_INTELLIGENCE[destination.name]
      const searchTerms = [destination.name, destination.type, destination.tag, getCategory(destination),
        intelligence?.district, intelligence?.bestFor, ...(intelligence?.nearby ?? [])]
      const matchesQuery = !normalizedQuery || searchTerms.some((term) =>
        term && [term, t(term)].some((text) => text.toLowerCase().includes(normalizedQuery)),
      )
      return matchesFilter && matchesQuery
    })
  }, [activeFilter, destinations, query, t])

  const hero = destinations[0]
  const guideDestinations = GUIDE_DESTINATION_NAMES
    .map((name) => destinations.find((destination) => destination.name === name))
    .filter((destination): destination is Destination => Boolean(destination))
  const mapSelection = destinations.find((destination) => destination.name === mapSelectionName) ?? hero
  const googleMapUrl = `https://www.google.com/maps?q=${encodeURIComponent(`${mapSelection.name}, Sri Lanka`)}&z=${mapSelection.name === "Sri Lanka" ? 8 : 11}&t=k&output=embed&hl=${lang}`
  const selectedCategory = selected ? getCategory(selected) : null
  const selectedGuide = selected && selectedCategory
    ? GUIDE_ADDITIONS[selected.name]?.guide ?? DESTINATION_GUIDES[selectedCategory]
    : null
  const selectedIntel = selected ? PLACE_INTELLIGENCE[selected.name] : null
  const nearbyStory = nearbySelection ? getNearbyPlaceStory(nearbySelection.place, nearbySelection.parent, t) : null
  const nearbyParentIntel = nearbySelection ? PLACE_INTELLIGENCE[nearbySelection.parent.name] : null
  const nearbyHero = nearbySelection
    ? destinations.find((destination) => destination.name === nearbySelection.place)?.img ?? nearbySelection.parent.img
    : ""
  const nearbyMapUrl = nearbySelection
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${nearbySelection.place}, ${nearbyParentIntel?.district ?? ""}, Sri Lanka`)}&z=13&t=k&output=embed&hl=${lang}`
    : ""
  const nearbyGallery = useMemo(() => {
    if (!nearbySelection) return []
    const parentCategory = getCategory(nearbySelection.parent)
    const exact = destinations.find((destination) => destination.name === nearbySelection.place)
    return [exact, nearbySelection.parent, ...destinations.filter((destination) => getCategory(destination) === parentCategory && destination.name !== nearbySelection.parent.name)]
      .filter((destination, index, list): destination is Destination => Boolean(destination) && list.findIndex((item) => item?.img === destination?.img) === index)
      .slice(0, 4)
  }, [destinations, nearbySelection])
  const relatedDestinations = selected
    ? destinations
      .filter((destination) => destination.name !== selected.name)
      .sort((a, b) => Number(getCategory(b) === selectedCategory) - Number(getCategory(a) === selectedCategory))
      .slice(0, 4)
    : []
  const smartTrip = SMART_TRIP_FACTS[mapSelection.name] ?? { distance: "Flexible", drive: "Your pace", mood: mapSelection.tag }
  const mapGuide = GUIDE_ADDITIONS[mapSelection.name]?.guide ?? DESTINATION_GUIDES[getCategory(mapSelection)]
  const mapIntel = PLACE_INTELLIGENCE[mapSelection.name]
  const mapSelectionIndex = Math.max(0, guideDestinations.findIndex((destination) => destination.name === mapSelection.name))
  const selectedTouristMapPoint = DESTINATION_TOURIST_MAP_POINTS.find((point) => point.destination === mapSelection.name)
  const touristMapPanLimit = Math.max(0, (touristMapZoom - 1) * 50)
  const touristMapAutoTranslateX = touristMapOpen && selectedTouristMapPoint
    ? Math.max(-touristMapPanLimit, Math.min(touristMapPanLimit, touristMapZoom * (50 - selectedTouristMapPoint.x)))
    : 0
  const touristMapAutoTranslateY = touristMapOpen && selectedTouristMapPoint
    ? Math.max(-touristMapPanLimit, Math.min(touristMapPanLimit, touristMapZoom * (50 - selectedTouristMapPoint.y)))
    : 0
  const touristMapTranslateX = Math.max(-touristMapPanLimit, Math.min(touristMapPanLimit, touristMapAutoTranslateX + touristMapDrag.x))
  const touristMapTranslateY = Math.max(-touristMapPanLimit, Math.min(touristMapPanLimit, touristMapAutoTranslateY + touristMapDrag.y))

  const selectRelativeDestination = (direction: number) => {
    if (!guideDestinations.length) return
    const nextIndex = (mapSelectionIndex + direction + guideDestinations.length) % guideDestinations.length
    setMapSelectionName(guideDestinations[nextIndex].name)
  }

  const openSmartDestination = () => {
    if (HIDDEN_GALLERY_DESTINATIONS.has(mapSelection.name)) {
      setSelected(mapSelection)
      return
    }
    setActiveFilter("All")
    setQuery(mapSelection.name)
    document.getElementById("destination-gallery")?.scrollIntoView({ behavior: "smooth" })
  }

  const focusTouristMapPlace = (destinationName: string) => {
    setTouristMapDrag({ x: 0, y: 0 })
    setMapSelectionName(destinationName)
    setTouristMapOpen(true)
    setTouristMapZoom(1.4)
    setMobileMapZoom((zoom) => Math.max(1.5, zoom))
  }

  const resetTouristMap = () => {
    setTouristMapDrag({ x: 0, y: 0 })
    setTouristMapOpen(false)
    setTouristMapZoom(1)
    setMobileMapZoom(1)
  }

  const beginTouristMapDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(max-width: 767px)").matches) return
    if (touristMapZoom <= 1) return
    if (event.pointerType === "mouse" && event.button !== 0) return
    if ((event.target as HTMLElement).closest("button, aside, article, [data-map-ui]")) return
    event.currentTarget.setPointerCapture(event.pointerId)
    touristMapDragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: touristMapDrag.x,
      startPanY: touristMapDrag.y,
    }
    setIsTouristMapDragging(true)
  }

  const moveTouristMapDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = touristMapDragRef.current
    if (!drag.active || touristMapZoom <= 1) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const deltaX = ((event.clientX - drag.startX) / bounds.width) * 100
    const deltaY = ((event.clientY - drag.startY) / bounds.height) * 100
    const minX = -touristMapPanLimit - touristMapAutoTranslateX
    const maxX = touristMapPanLimit - touristMapAutoTranslateX
    const minY = -touristMapPanLimit - touristMapAutoTranslateY
    const maxY = touristMapPanLimit - touristMapAutoTranslateY
    setTouristMapDrag({
      x: Math.max(minX, Math.min(maxX, drag.startPanX + deltaX)),
      y: Math.max(minY, Math.min(maxY, drag.startPanY + deltaY)),
    })
  }

  const endTouristMapDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (touristMapDragRef.current.active && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    touristMapDragRef.current.active = false
    setIsTouristMapDragging(false)
  }

  if (aroundPageDestination) {
    return <AroundPlacesPage destination={aroundPageDestination} destinations={destinations} onBack={() => { setAroundPageDestination(null); setSelected(aroundPageDestination) }} />
  }

  return (
    <main className="destinations-page min-h-screen bg-[#e7e3fb] text-[#0d0b1a]">
      <section id="destination-overview" className="destination-hero-v2 relative isolate min-h-screen scroll-mt-20 overflow-hidden pt-20 text-white">
        <img src={hero.img} alt={t("Sigiriya rock fortress rising above Sri Lanka's forest")} className="absolute inset-0 -z-30 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-20 bg-[#031f1b]/65" />

        <div className="destination-hero-layout relative mx-auto grid min-h-[calc(100svh-5rem)] max-w-7xl grid-cols-1 px-5 pb-8 pt-6 sm:px-8 sm:pt-8 lg:grid-cols-[1.08fr_.92fr] lg:px-12">
          <div className="destination-hero-main flex min-w-0 flex-col justify-between">
            <button type="button" onClick={onBack} className="group flex w-fit items-center gap-3 rounded-full border border-white/20 bg-black/15 px-4 py-2 text-xs font-medium text-white backdrop-blur-xl transition hover:bg-white hover:text-[#064e3b]">
              <span className="transition-transform group-hover:-translate-x-1">←</span>{" "}{t("Back to home")}
            </button>

            <div className="destination-hero-copy max-w-[48rem] py-9 sm:py-12 lg:py-8">
              <div className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-[#b9ffd5]">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8ff1ba] opacity-60" /><span className="relative h-2 w-2 rounded-full bg-[#8ff1ba]" /></span>
                {t("Your Sri Lanka begins here")}
              </div>
              <h1 className="max-w-4xl font-['Instrument_Serif'] text-[clamp(3.35rem,16vw,5.25rem)] font-normal leading-[.8] tracking-[-.052em] sm:text-[clamp(4.2rem,8.1vw,8.4rem)]">
                {t("Come for a place.")}<br /><em className="text-[#c9f5d5]">{t("Leave with a story.")}</em>
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-6 text-white/72 sm:mt-8 sm:text-lg sm:leading-7">
                {t("Wake above ancient kingdoms, follow elephants through golden grass, and end the day barefoot beside the Indian Ocean. This is not a list of places—it is the trip you will still talk about years from now.")}
              </p>

              <figure className="destination-mobile-vehicle" aria-label={t("Private Suzuki Every island travel vehicle")}>
                <div className="destination-mobile-vehicle__topline"><span>{t("✦ Private island rides")}</span><small>{t("Ready in Colombo")}</small></div>
                <div className="destination-mobile-vehicle__stage">
                  <img className="destination-mobile-vehicle__scenery" src="/assets/destination-mobile-road-art.png" alt="" aria-hidden="true" />
                  <span className="destination-mobile-vehicle__route">{t("Colombo")}{" "}<i />{" "}{t("Anywhere")}</span>
                  <img className="destination-mobile-vehicle__model" src="/suzuki-every-3d-cutout.png" alt={t("Suzuki Every travel van")} />
                  <span className="destination-mobile-vehicle__shadow" aria-hidden="true" />
                </div>
                <figcaption><strong>{t("Your route. Your pace.")}</strong><span>{t("Air-conditioned · Local driver · Flexible stops")}</span></figcaption>
              </figure>

              <div className="mt-8">
                <p className="mb-3 text-[9px] font-bold uppercase tracking-[.22em] text-white/45">{t("Start with the feeling you want")}</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    ["Heritage", "Ancient wonder", "✦"],
                    ["Coast", "Ocean freedom", "≈"],
                    ["Highlands", "Mountain calm", "⌁"],
                    ["Wildlife", "Wild encounters", "◉"],
                  ].map(([filter, label, icon]) => (
                    <button
                      type="button"
                      key={filter}
                      onClick={() => {
                        setActiveFilter(filter as Filter)
                        document.getElementById("destination-gallery")?.scrollIntoView({ behavior: "smooth" })
                      }}
                      className="group flex items-center gap-2 rounded-full border border-white/18 bg-white/[.08] px-4 py-2.5 text-xs font-semibold text-white/78 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-[#b9ffd5]/70 hover:bg-[#b9ffd5] hover:text-[#063e34]"
                    >
                      <span className="text-[#b9ffd5] transition group-hover:text-[#063e34]">{icon}</span>{t(label)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex max-w-2xl flex-col items-start justify-between gap-3 border-t border-white/18 py-5 text-[9px] font-bold uppercase tracking-[.2em] text-white/45 sm:flex-row sm:items-center sm:gap-5">
              <span>{t("6.9271° N · 79.8612° E")}</span>
              <button type="button" onClick={() => document.getElementById("key-destinations-guide")?.scrollIntoView({ behavior: "smooth", block: "start" })} className="flex items-center gap-3 text-white/75 transition hover:text-[#b9ffd5]">{t("Explore destinations")}{" "}<span className="grid h-8 w-8 place-items-center rounded-full border border-white/20">↓</span></button>
            </div>
          </div>

          <div className="destination-hero-postcards pointer-events-none relative hidden lg:block" aria-hidden="true">
            {[destinations[1], destinations[2], destinations[4]].map((destination, index) => (
              <figure key={destination.name} className={`destination-hero-postcard destination-hero-postcard-${index + 1}`}>
                <img src={destination.img} alt="" />
                <div />
                <figcaption><small>0{index + 1} · {t(getCategory(destination))}</small><strong>{t(destination.name)}</strong><span>{t(destination.tag)}</span></figcaption>
              </figure>
            ))}
            <div className="destination-hero-note"><span>{destinations.length}</span><p>{t("places.")}<br />{t("One small island.")}</p></div>
          </div>
        </div>
      </section>

      <section id="destination-tourist-map" className="relative w-full scroll-mt-20 overflow-hidden bg-[#021d31] text-white shadow-[0_35px_100px_rgba(3,29,50,.35)]" aria-labelledby="destination-tourist-map-title">
        <div
          className={`mobile-map-shell destination-map-desktop relative min-h-[62rem] touch-auto overflow-hidden ${touristMapZoom > 1 ? (isTouristMapDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"}`}
          style={{ "--mobile-map-width": `${50 * mobileMapZoom}rem` } as CSSProperties}
          onPointerDown={beginTouristMapDrag}
          onPointerMove={moveTouristMapDrag}
          onPointerUp={endTouristMapDrag}
          onPointerCancel={endTouristMapDrag}
        >
          <div ref={touristMapCanvasRef} className={`mobile-map-canvas absolute inset-0 ${isTouristMapDragging ? "transition-none" : "transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"}`} style={{ transform: `translate3d(${touristMapTranslateX}%, ${touristMapTranslateY}%, 0) scale(${touristMapZoom})`, transformOrigin: "50% 50%" }}>
            <div className="mobile-map-image-stage">
              <img src={destinationAdventureMap} alt={t("Detailed illustrated Sri Lanka adventure map with destinations across the island")} className="h-full w-full object-contain object-center" draggable={false} />
              <div className="pointer-events-none absolute inset-0 bg-[#00182a]/5" />
              {DESTINATION_TOURIST_MAP_POINTS.map((point) => <button type="button" key={point.label} onClick={() => focusTouristMapPlace(point.destination)} aria-label={t("Zoom to {0} and show details", t(point.label))} className="map-hotspot absolute z-10 h-14 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-transparent outline-none focus-visible:ring-4 focus-visible:ring-white/70" style={{ left: `${point.x}%`, top: `${point.y}%` }}><span className="sr-only">{t(point.label)}</span></button>)}
            </div>
          </div>

          <div className="mobile-map-swipe-hint" aria-hidden="true"><span>↔</span>{" "}{t("Swipe to explore the full map")}</div>

          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#021725]/95 to-transparent lg:hidden" />
          <div className="mobile-map-ui relative z-30 grid min-h-[62rem] content-between gap-5 p-4 sm:p-6 lg:absolute lg:inset-0 lg:block lg:min-h-0 lg:p-0">
            <div className="mobile-map-controls" data-map-ui aria-label={t("Map zoom controls")}>
              <button type="button" onClick={() => setMobileMapZoom((zoom) => Math.max(1, Number((zoom - .25).toFixed(2))))} disabled={mobileMapZoom <= 1} aria-label={t("Zoom map out")}>−</button>
              <output aria-live="polite">{Math.round(mobileMapZoom * 100)}%</output>
              <button type="button" onClick={() => setMobileMapZoom((zoom) => Math.min(2, Number((zoom + .25).toFixed(2))))} disabled={mobileMapZoom >= 2} aria-label={t("Zoom map in")}>+</button>
              <button type="button" onClick={() => { setMobileMapZoom(1); setTouristMapOpen(false) }} aria-label={t("Fit the complete map on screen")}>{t("Fit")}</button>
            </div>
            <aside className="destination-map-menu rounded-2xl border border-white/20 bg-[#031c2f]/88 p-4 shadow-2xl backdrop-blur-xl lg:absolute lg:p-4">
              <p className="text-xs font-semibold text-white/80 sm:text-sm">{t("Explore Sri Lanka")}</p>
              <h2 id="destination-tourist-map-title" className="mt-1 text-3xl font-black leading-none sm:text-4xl lg:text-[clamp(1.3rem,2.1vw,2.2rem)]">{t("Tourist Map")}</h2>
              <p className="mt-2 text-xs leading-5 text-white/65 lg:text-[10px] lg:leading-4 xl:text-xs xl:leading-5">{t("Choose a destination to zoom into the island and reveal its travel details.")}</p>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:max-h-[36rem] lg:flex-col lg:overflow-y-auto lg:pr-1">
                {DESTINATION_TOURIST_MAP_POINTS.map((point) => {
                  const isActive = touristMapOpen && mapSelection.name === point.destination
                  return <button type="button" key={point.label} onClick={() => focusTouristMapPlace(point.destination)} aria-pressed={isActive} className={`flex min-w-[12rem] shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left transition lg:min-w-0 ${isActive ? "border-[#ffc25a] bg-[#173950] shadow-[0_0_18px_rgba(255,194,90,.6)]" : "border-white/20 bg-[#08253a]/90 hover:border-white/45"}`}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-black text-white" style={{ background: point.color }}>⌖</span>
                    <span className="min-w-0 flex-1 truncate text-xs font-bold xl:text-sm">{t(point.label)}</span><span aria-hidden="true">›</span>
                  </button>
                })}
              </div>
            </aside>

            {touristMapOpen ? <article ref={touristMapDetailsRef} className="destination-map-details relative self-end overflow-hidden rounded-2xl border border-white/25 bg-[#04243a]/94 p-3 text-white shadow-2xl backdrop-blur-xl lg:absolute lg:p-4" aria-live="polite">
              <button type="button" onClick={resetTouristMap} className="absolute right-5 top-5 z-10 grid h-8 w-8 place-items-center rounded-full border border-white/25 bg-[#021827]/75 text-sm text-white backdrop-blur hover:bg-white hover:text-[#06223a]" aria-label={t("Close destination details")}>×</button>
              <DestinationPhoto src={mapSelection.img} alt={t(mapSelection.name)} className="h-40! w-full rounded-xl object-cover lg:h-[clamp(6.5rem,11vw,10rem)]!" loading="eager" />
              <div className="mt-3 flex items-center gap-2"><span className="text-xl text-[#ffbf4a]">⌖</span><h3 className="min-w-0 truncate text-2xl font-black lg:text-[clamp(1.1rem,1.7vw,1.8rem)]">{t(mapSelection.name)}</h3></div>
              <p className="mt-1 text-xs text-white/55">⌖ {mapIntel?.district ? t("{0} District", t(mapIntel.district)) : t("Sri Lanka")}</p>
              <p className="mt-2 text-xs font-bold text-[#ffd05e]">★ 4.9 <span className="font-normal text-white/60">{t("traveller rating")}</span></p>
              <p className="mt-3 text-xs leading-5 text-white/75 lg:text-[10px] lg:leading-4 xl:text-xs xl:leading-5">{t(mapGuide.intro)}</p>
              <div className="mt-3 grid grid-cols-2 gap-1"><span className="rounded-lg border border-white/15 bg-white/[.04] px-2 py-2 text-center text-[9px] font-bold">{t(getCategory(mapSelection))}</span><span className="rounded-lg border border-white/15 bg-white/[.04] px-2 py-2 text-center text-[9px] font-bold">{t(mapIntel?.bestFor) ?? t(mapSelection.tag)}</span></div>
              <button type="button" onClick={openSmartDestination} className="mt-4 w-full rounded-full bg-gradient-to-r from-[#ffad19] to-[#f23f6d] px-4 py-3 text-xs font-black text-white shadow-lg">{t("Explore")}{" "}{t(mapSelection.name)} →</button>
            </article> : <div className="destination-map-welcome self-end rounded-2xl border border-white/20 bg-[#032139]/80 p-4 shadow-xl backdrop-blur-xl lg:absolute"><p className="text-[9px] font-black uppercase tracking-[.2em] text-[#60bdf3]">{t("Interactive map")}</p><p className="mt-2 text-sm leading-6 text-white/75">{t("Choose a destination from the list or select a marker on the island to see its travel details.")}</p></div>}

            <div data-map-ui className="destination-map-help pointer-events-none absolute hidden items-center gap-2 rounded-full border border-white/20 bg-[#031b2d]/80 px-4 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-white/75 shadow-xl backdrop-blur lg:flex">
              <span className="text-base text-[#60bdf3]">↔</span>{" "}{t("Drag map to move")}
            </div>

            <div className="destination-map-zoom absolute hidden overflow-hidden rounded-xl border border-white/25 bg-[#031b2d]/90 shadow-xl backdrop-blur lg:flex">
              <button type="button" onClick={resetTouristMap} className="map-fit-button" aria-label={t("Fit the complete island map on screen")}><span aria-hidden="true">⌖</span>{" "}{t("Fit map")}</button>
              <button type="button" onClick={() => setTouristMapZoom((zoom) => Math.max(.82, Number((zoom - .12).toFixed(2))))} aria-label={t("Zoom map out")}>−</button>
              <output aria-live="polite" aria-label={t("Current map zoom")}>{Math.round(touristMapZoom * 100)}%</output>
              <button type="button" onClick={() => setTouristMapZoom((zoom) => Math.min(2, Number((zoom + .12).toFixed(2))))} aria-label={t("Zoom map in")}>+</button>
            </div>
          </div>
        </div>
      </section>

      <section id="key-destinations-guide" className="scroll-mt-20 bg-gradient-to-b from-white to-gray-50 px-4 py-20 sm:px-8 lg:px-12" aria-labelledby="key-destinations-guide-title">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 space-y-4 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/75 px-6 py-2 shadow-[0_8px_32px_rgba(31,38,135,.12)] backdrop-blur-xl">
              <span className="text-xl text-[#FFD700]">⌖</span><span className="text-sm uppercase tracking-wider text-[#0A2342]">{t("Travel Destinations")}</span>
            </div>
            <h2 id="key-destinations-guide-title" className="bg-gradient-to-r from-[#0A2342] via-[#1a4a7a] to-[#0A2342] bg-clip-text text-4xl font-medium text-transparent md:text-6xl">
              {t("Find your next")}{" "}<em className="not-italic">{t("unforgettable place.")}</em>
            </h2>
            <p className="mx-auto max-w-2xl text-base text-gray-600 md:text-xl">{t("Key Destinations Guide · Explore the beautiful places of Sri Lanka")}</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
            <aside className="min-w-0 lg:col-span-1">
              <div className="rounded-2xl border-2 border-gray-200 bg-white p-4 shadow-xl md:p-6">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-medium text-[#0A2342] md:text-xl"><span className="text-[#FFD700]">✦</span>{t("Select Destination")}</h3>
                <div className="flex gap-3 overflow-x-auto pb-3 lg:block lg:max-h-[720px] lg:space-y-2 lg:overflow-y-auto lg:pr-2">
                  {guideDestinations.map((destination,index)=>{
                    const isActive=destination.name===mapSelection.name
                    return <button type="button" key={destination.name} onClick={()=>setMapSelectionName(destination.name)} aria-pressed={isActive} className={`w-[11rem] shrink-0 rounded-xl p-3 text-left transition duration-300 lg:w-full lg:p-4 ${isActive?"bg-gradient-to-br from-[#FFD700] to-[#FFA500] shadow-lg lg:scale-[1.02]":"bg-gray-50 hover:bg-gray-100"}`}>
                      <div className="flex items-center gap-3"><span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100"><DestinationPhoto src={destination.img} className="h-full! w-full object-cover" /></span><span className="min-w-0"><small className={`block text-[9px] font-bold uppercase tracking-wider ${isActive?"text-[#0A2342]/60":"text-gray-400"}`}>{String(index+1).padStart(2,"0")} · {t(getCategory(destination))}</small><strong className={`mt-1 block truncate text-sm ${isActive?"text-[#0A2342]":"text-gray-700"}`}>{t(destination.name)}</strong><span className={`block truncate text-xs ${isActive?"text-[#0A2342]/70":"text-gray-500"}`}>{t(destination.tag)}</span></span></div>
                    </button>
                  })}
                </div>
              </div>
            </aside>

            <article className="min-w-0 overflow-hidden rounded-2xl border-2 border-[#FFD700]/30 bg-white shadow-2xl lg:col-span-2">
              <GuidePhoto key={mapSelection.img} destination={mapSelection} />
              <div className="space-y-7 p-5 md:p-8">
                <header className="border-b border-slate-200 pb-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#FFD700] px-3 py-1 text-xs font-bold text-[#0A2342]">{t(mapSelection.tag)}</span><span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-[#0A2342]">{t(getCategory(mapSelection))}</span></div>
                  <h3 className="break-words text-4xl font-medium text-[#0A2342] md:text-5xl">{t(mapSelection.name)}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 md:text-base">{t(mapGuide.intro)}</p>
                </header>

                <div className="grid gap-3 sm:grid-cols-3 md:gap-4">
                  <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-4"><span className="text-blue-600">◷</span><div><small className="block text-xs text-gray-500">{t("Best Time")}</small><strong className="text-sm font-medium text-gray-900">{t(mapGuide.bestTime)}</strong></div></div>
                  <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-gradient-to-br from-green-50 to-white p-4"><span className="text-green-600">◴</span><div><small className="block text-xs text-gray-500">{t("Duration")}</small><strong className="text-sm font-medium text-gray-900">{t(mapGuide.stay)}</strong></div></div>
                  <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4"><span className="text-amber-600">⌖</span><div><small className="block text-xs text-gray-500">{t("From Colombo")}</small><strong className="text-sm font-medium text-gray-900">{t(smartTrip.distance)} · {t(smartTrip.drive)}</strong></div></div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div><h4 className="mb-3 flex items-center gap-2 text-lg font-medium text-[#0A2342]"><span className="text-[#FFD700]">★</span>{t("Highlights")}</h4><div className="space-y-2">{mapGuide.highlights.map((highlight)=><div key={highlight} className="flex items-start gap-2 rounded-lg p-2 text-sm text-gray-700 transition hover:bg-gray-50"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#FFD700]"/>{t(highlight)}</div>)}</div></div>
                  <div><h4 className="mb-3 flex items-center gap-2 text-lg font-medium text-[#0A2342]"><span className="text-[#FFD700]">◎</span>{t("Nearby Places")}</h4><div className="flex flex-wrap gap-2">{(mapIntel?.nearby??[mapSelection.type,mapSelection.tag]).map((place)=><button type="button" key={place} onClick={()=>setNearbySelection({parent:mapSelection,place})} className="rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5">{t(place)}</button>)}</div></div>
                </div>

                <div className="rounded-xl border-2 border-green-200 bg-gradient-to-br from-green-50 to-white p-5"><h4 className="mb-2 flex items-center gap-2 text-lg font-medium text-green-800"><span>ⓘ</span>{t("Travel Tip")}</h4><p className="text-sm leading-6 text-gray-700">{t(mapIntel?.routeNote)??t("Allow enough time to experience {0} at a relaxed pace.", t(mapSelection.name))}</p></div>

                <div className="overflow-hidden rounded-2xl border-2 border-[#FFD700]/30 bg-white shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gradient-to-r from-[#0A2342] to-[#1a4a7a] px-5 py-4 text-white">
                    <div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#FFD700]">{t("Satellite location map")}</p><h4 className="mt-1 text-xl font-medium">{t("{0}, Sri Lanka", t(mapSelection.name))}</h4></div>
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white/80">{t("⌖ Live location")}</span>
                  </div>
                  <div className="relative h-72 bg-[#dce9e4] sm:h-[22rem]">
                    <iframe key={`guide-map-${mapSelection.name}`} src={googleMapUrl} title={t("Satellite map of {0}, Sri Lanka", t(mapSelection.name))} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>
                    <div className="pointer-events-none absolute bottom-4 left-4 rounded-full border border-white/30 bg-[#041f1d]/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-white shadow-lg backdrop-blur-xl">{t("Satellite view ·")}{" "}{t(mapSelection.name)}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-5"><p className="text-sm text-gray-500">{t("Best for")}{" "}<strong className="text-gray-700">{t(mapIntel?.bestFor)??t(smartTrip.mood)}</strong></p><button type="button" onClick={openSmartDestination} className="rounded-lg bg-[#FFD700] px-6 py-3 font-semibold text-[#0A2342] shadow-lg transition hover:bg-[#FFA500]">{t("Explore")}{" "}{t(mapSelection.name)} →</button></div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="living-map-section relative isolate hidden min-h-[calc(100svh-4rem)] scroll-mt-16 overflow-hidden bg-[#041d1b] text-white lg:h-[calc(100svh-4rem)] lg:min-h-0">
        <img
          key={`background-${mapSelection.name}`}
          src={mapSelection.img}
          alt=""
          aria-hidden="true"
          className="living-map-backdrop pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,rgba(2,20,19,.96)_0%,rgba(2,25,23,.87)_38%,rgba(3,23,22,.48)_72%,rgba(3,20,19,.65)_100%),linear-gradient(0deg,rgba(2,17,16,.94)_0%,transparent_62%)]" />

        <div className="relative min-h-[calc(100svh-4rem)] w-full lg:h-full lg:min-h-0">
          <div className="grid min-h-[calc(100svh-4rem)] w-full lg:h-full lg:min-h-0 lg:grid-cols-[minmax(21rem,37%)_minmax(0,63%)] lg:items-stretch">
            <aside className="flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden border-b border-white/15 bg-[#052724]/84 shadow-[0_35px_90px_rgba(0,0,0,.34)] backdrop-blur-2xl lg:h-full lg:min-h-0 lg:border-b-0 lg:border-r">
              <div className="border-b border-white/10 p-6 sm:p-8">
                <div className="mb-5 flex items-center justify-between gap-4">
                  <p className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.28em] text-[#a5f3cf]">
                    <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#62e9ad] opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#62e9ad]" /></span>
                    {t("Island intelligence")}
                  </p>
                  <span className="rounded-full border border-[#7af0bd]/20 bg-[#7af0bd]/10 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.16em] text-[#b9ffd5]">{t("Live explorer")}</span>
                </div>
                <h2 className="font-['Instrument_Serif'] text-[clamp(3rem,4.4vw,5rem)] font-normal leading-[.86] tracking-[-0.045em]">
                  {t("Find your next")}<br /><em className="bg-gradient-to-r from-[#baffdc] via-[#8eeec9] to-[#8ecfff] bg-clip-text text-transparent">{t("unforgettable place.")}</em>
                </h2>
                <div className="mt-5 flex items-center gap-3">
                  <span className="text-[9px] font-bold uppercase tracking-[.2em] text-white/35">{t("Explore")}</span>
                  <span className="h-px flex-1 bg-white/10"><span className="block h-px bg-gradient-to-r from-[#7af0bd] to-transparent" style={{ width: `${((mapSelectionIndex + 1) / guideDestinations.length) * 100}%` }} /></span>
                  <span className="text-[10px] font-semibold tabular-nums text-white/60">{String(mapSelectionIndex + 1).padStart(2, "0")} / {String(guideDestinations.length).padStart(2, "0")}</span>
                </div>
              </div>

              <div className="relative mx-3 mt-3 min-h-[13.5rem] overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#072c28] shadow-[0_20px_55px_rgba(0,0,0,.24)]" aria-live="polite">
                <img key={`spotlight-${mapSelection.name}`} src={mapSelection.img} alt="" className="living-map-spotlight absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,26,24,.04),rgba(3,26,24,.94))]" />
                <div className="relative flex min-h-[13.5rem] flex-col justify-between p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-fit rounded-full border border-white/20 bg-black/20 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-xl">{t("Smart pick")}</span>
                    <span className="rounded-full border border-white/15 bg-black/20 px-3 py-1.5 text-[8px] font-bold uppercase tracking-[.16em] text-[#b9ffd5] backdrop-blur-xl">{t(smartTrip.mood)}</span>
                  </div>
                  <div>
                    <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#a9f1d0]">{t(getCategory(mapSelection))}{" "}{t("· Selected scene")}</p>
                    <h3 className="font-['Instrument_Serif'] text-4xl leading-none">{t(mapSelection.name)}</h3>
                    <p className="mt-2 line-clamp-1 text-xs text-white/62">{t(mapSelection.tag)} · {t(mapSelection.type)}</p>
                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/12 pt-3">
                      <div><span className="block text-[8px] font-bold uppercase tracking-[.15em] text-white/35">{t("From Colombo")}</span><strong className="mt-1 block text-xs text-white/90">{t(smartTrip.distance)}</strong></div>
                      <div><span className="block text-[8px] font-bold uppercase tracking-[.15em] text-white/35">{t("Drive")}</span><strong className="mt-1 block text-xs text-white/90">{t(smartTrip.drive)}</strong></div>
                      <div><span className="block text-[8px] font-bold uppercase tracking-[.15em] text-white/35">{t("Travel style")}</span><strong className="mt-1 block truncate text-xs text-white/90">{t("Private")}</strong></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between px-5 pb-1 pt-5">
                <p className="text-[9px] font-bold uppercase tracking-[.22em] text-white/45">{t("Recommended places")}</p>
                <span className="text-[9px] font-semibold text-white/30">{t("Tap to explore")}</span>
              </div>
              <div className="destination-map-list flex-1 overflow-y-auto p-3">
                {guideDestinations.map((destination, index) => {
                  const isActive = destination.name === mapSelection.name
                  return (
                    <button
                      type="button"
                      key={destination.name}
                      onClick={() => setMapSelectionName(destination.name)}
                      aria-pressed={isActive}
                      className={`group relative flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition duration-300 ${isActive ? "border-[#b9ffd5]/70 bg-white text-[#073d33] shadow-[0_14px_35px_rgba(0,0,0,.22)]" : "border-transparent text-white hover:translate-x-1 hover:border-white/10 hover:bg-white/8"}`}
                    >
                      {isActive && <span className="absolute -left-px top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-[#4ee5a3]" />}
                      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                        <DestinationPhoto src={destination.img} className="h-full! w-full object-cover" />
                        <span className="absolute inset-0 bg-black/10" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[8px] font-bold uppercase tracking-[0.16em] ${isActive ? "text-[#07856f]" : "text-white/40"}`}>{String(index + 1).padStart(2, "0")} · {t(getCategory(destination))}</span>
                        <strong className="mt-1 block truncate text-sm font-semibold">{t(destination.name)}</strong>
                        <small className={`block truncate text-[11px] ${isActive ? "text-[#55736b]" : "text-white/45"}`}>{t(destination.type)}</small>
                      </span>
                      <span className={`transition group-hover:translate-x-1 ${isActive ? "rounded-full bg-[#dff7e8] px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-[#07856f]" : "text-lg text-white/30"}`}>{isActive ? t("Viewing") : "→"}</span>
                    </button>
                  )
                })}
              </div>
            </aside>

            <div className="relative min-h-[calc(100svh-4rem)] overflow-hidden bg-[#153f38] shadow-[0_40px_110px_rgba(0,0,0,.38)] lg:h-full lg:min-h-0">
              <iframe
                key={mapSelection.name}
                src={googleMapUrl}
                title={t("Google satellite map of {0}", t(mapSelection.name))}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="pointer-events-none absolute inset-x-5 top-5 flex items-center justify-between gap-4 sm:inset-x-6">
                <div className="flex items-center gap-3 rounded-full border border-white/25 bg-[#041f1d]/72 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-[0_12px_30px_rgba(0,0,0,.22)] backdrop-blur-2xl">
                  <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8ff0aa] opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#8ff0aa]" /></span>
                  {t("Satellite intelligence")}
                </div>
                <div className="hidden items-center gap-2 rounded-full border border-white/15 bg-[#041f1d]/60 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/60 backdrop-blur-2xl sm:flex">
                  <span>{t(getCategory(mapSelection))}</span><span className="h-1 w-1 rounded-full bg-[#6ee7b7]" /><span>{t("Sri Lanka")}</span>
                </div>
              </div>
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(1,18,17,.12)_0%,transparent_28%,transparent_60%,rgba(1,18,17,.5)_100%)]" />
              <div className="pointer-events-auto absolute inset-x-4 bottom-4 overflow-hidden rounded-[1.5rem] border border-white/18 bg-[#031c1a]/72 p-5 shadow-[0_24px_65px_rgba(0,0,0,.4)] backdrop-blur-2xl sm:inset-x-6 sm:bottom-6 sm:p-6">
                <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                  <div>
                    <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.22em] text-[#a7e7c3]">{t("Smart destination ·")}{" "}{t(getCategory(mapSelection))}</p>
                    <h3 className="font-['Instrument_Serif'] text-5xl leading-none sm:text-6xl">{t(mapSelection.name)}</h3>
                    <p className="mt-2 text-xs text-white/55 sm:text-sm">{t(mapSelection.tag)} · {t(mapSelection.type)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="mr-2 hidden gap-5 border-r border-white/12 pr-5 md:flex">
                      <div><span className="block text-[8px] font-bold uppercase tracking-[.16em] text-white/35">{t("Distance")}</span><strong className="mt-1 block text-sm">{t(smartTrip.distance)}</strong></div>
                      <div><span className="block text-[8px] font-bold uppercase tracking-[.16em] text-white/35">{t("Drive")}</span><strong className="mt-1 block text-sm">{t(smartTrip.drive)}</strong></div>
                    </div>
                    <button type="button" onClick={() => selectRelativeDestination(-1)} aria-label={t("Previous destination")} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[.07] text-white transition hover:bg-white hover:text-[#063e34]">←</button>
                    <button type="button" onClick={() => selectRelativeDestination(1)} aria-label={t("Next destination")} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[.07] text-white transition hover:bg-white hover:text-[#063e34]">→</button>
                    <button type="button" onClick={openSmartDestination} className="ml-1 flex h-11 items-center gap-3 rounded-full bg-[#b9ffd5] px-5 text-[10px] font-bold uppercase tracking-[.16em] text-[#063e34] transition hover:-translate-y-0.5 hover:bg-white">{t("Open travel guide")}{" "}<span>↗</span></button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="destination-smart-ride" className="transport-showcase is-visible destination-smart-ride scroll-mt-20" aria-labelledby="destination-smart-ride-title">
        <div
          className="transport-showcase-canvas"
          onPointerMove={(event) => {
            const scene = event.currentTarget
            const bounds = scene.getBoundingClientRect()
            const x = (event.clientX - bounds.left) / bounds.width
            const y = (event.clientY - bounds.top) / bounds.height
            scene.style.setProperty("--scene-ry", `${(x - 0.5) * 7}deg`)
            scene.style.setProperty("--scene-rx", `${(0.5 - y) * 4}deg`)
            scene.style.setProperty("--pointer-x", `${x * 100}%`)
            scene.style.setProperty("--pointer-y", `${y * 100}%`)
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.setProperty("--scene-rx", "0deg")
            event.currentTarget.style.setProperty("--scene-ry", "0deg")
            event.currentTarget.style.setProperty("--pointer-x", "66%")
            event.currentTarget.style.setProperty("--pointer-y", "35%")
          }}
        >
          <div className="transport-showcase-sky" aria-hidden="true">
            <span className="transport-showcase-sun" />
            <span className="transport-showcase-cloud transport-showcase-cloud-one" />
            <span className="transport-showcase-cloud transport-showcase-cloud-two" />
          </div>
          <div className="transport-showcase-mountains" aria-hidden="true"><i /><i /><i /></div>
          <div className="transport-showcase-palms" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="transport-showcase-road" aria-hidden="true"><div className="transport-road-lines"><i /><i /><i /><i /><i /></div></div>

          <div className="transport-showcase-copy">
            <p className="transport-showcase-eyebrow"><i aria-hidden="true" />{" "}{t("Smart destination ride")}</p>
            <h2 id="destination-smart-ride-title">{t("Plan your tour.")}<br /><em>{t("With us.")}</em></h2>
            <p className="transport-showcase-description">
              {t("Meet your private Suzuki Every—air-conditioned, locally driven, and ready to turn the road to")}{" "}{t(mapSelection.name)}{" "}{t("into part of the story.")}
            </p>
            <div className="smart-route-chips" aria-label={t("Choose a smart route")}>
              {guideDestinations.filter((destination) => SMART_TRIP_FACTS[destination.name]).slice(0, 5).map((destination) => (
                <button type="button" key={destination.name} className={destination.name === mapSelection.name ? "is-active" : ""} onClick={() => setMapSelectionName(destination.name)}>
                  {t(destination.name)}
                </button>
              ))}
            </div>
            <div className="transport-showcase-route" aria-label={t("Example route from Colombo to {0}", t(mapSelection.name))}>
              <span><b>01</b>{" "}{t("Colombo")}</span><i><strong /></i><span><b>02</b> {t(mapSelection.name)}</span>
            </div>
            <button type="button" className="transport-showcase-cta" onClick={openSmartDestination}>
              {t("Explore")}{" "}{t(mapSelection.name)} <span aria-hidden="true">↗</span>
            </button>
          </div>

          <div className="transport-vehicle-stage" aria-label={t("Animated white Suzuki Every van")}>
            <div className="transport-vehicle-shadow" aria-hidden="true" />
            <div className="transport-vehicle-bob">
              <div className="transport-vehicle-asset">
                <img src="/suzuki-every-3d-cutout.png" alt={t("White Suzuki Every compact travel van")} loading="lazy" />
                <span className="transport-vehicle-wheel transport-vehicle-wheel-front" aria-hidden="true"><i /></span>
                <span className="transport-vehicle-wheel transport-vehicle-wheel-rear" aria-hidden="true"><i /></span>
              </div>
            </div>
            <span className="transport-vehicle-speed transport-vehicle-speed-one" aria-hidden="true" />
            <span className="transport-vehicle-speed transport-vehicle-speed-two" aria-hidden="true" />
            <span className="transport-vehicle-speed transport-vehicle-speed-three" aria-hidden="true" />
          </div>

          <div className="transport-showcase-specs" aria-label={t("Smart route information")}>
            <span><i>{t(smartTrip.distance)}</i><b>{t("Distance")}</b></span>
            <span><i>{t(smartTrip.drive)}</i><b>{t("Drive")}</b></span>
            <span><i>{t("AC")}</i><b>{t(smartTrip.mood)}</b></span>
          </div>
          <div className="transport-showcase-status"><i aria-hidden="true" />{" "}{t("Live route ·")}{" "}{t(mapSelection.name)}</div>
          <div className="transport-showcase-glare" aria-hidden="true" />
        </div>
      </section>

      <section id="destination-gallery" className="relative z-10 mx-auto max-w-[1600px] scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <header className="mb-12 grid gap-8 lg:grid-cols-[1fr_23rem] lg:items-end">
          <div>
            <p className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[#07856f]"><span className="h-px w-10 bg-[#07856f]/45" />{" "}{t("Curated island gallery")}</p>
            <h2 className="max-w-3xl font-['Instrument_Serif'] text-[clamp(3rem,6vw,6rem)] font-normal leading-[.88] tracking-[-0.035em]">
              {t("Go where the island")}{" "}<em className="text-[#07856f]">{t("moves you.")}</em>
            </h2>
          </div>
          <div className="border-l border-[#0a5b49]/20 pl-5">
            <p className="text-sm leading-6 text-[#47675f]">{t("Browse the gallery and open any destination for its best season, signature experiences and nearby places worth adding to your route.")}</p>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#07856f]">{t("Select a photograph to explore ↗")}</p>
          </div>
        </header>

        <div className="mb-8 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {[
            ["8", "UNESCO properties", "Culture + nature"],
            ["25", "Island districts", "North to south"],
            ["100+", "Places connected", "Main + nearby"],
            ["5", "Travel moods", "Find your rhythm"],
          ].map(([value, label, note]) => (
            <div key={label} className="group rounded-[1.35rem] border border-[#0a5b49]/10 bg-white/65 p-4 shadow-[0_10px_35px_rgba(8,61,50,.05)] backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white sm:p-5">
              <div className="flex items-start justify-between gap-3"><strong className="font-['Instrument_Serif'] text-4xl font-normal leading-none text-[#0a5b49] sm:text-5xl">{t(value)}</strong><span className="mt-1 h-2 w-2 rounded-full bg-[#ef956c] ring-4 ring-[#ef956c]/12" /></div>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[.16em] text-[#204f44]">{t(label)}</p>
              <p className="mt-1 text-[10px] text-[#71877f]">{t(note)}</p>
            </div>
          ))}
        </div>

        <div className="sticky top-[calc(4.75rem+env(safe-area-inset-top,0px))] z-30 mb-12 rounded-[1.4rem] border border-[#0a5b49]/10 bg-[#f8fbf6]/95 p-2 shadow-[0_18px_60px_rgba(8,61,50,.1)] backdrop-blur-xl md:top-[calc(5.5rem+env(safe-area-inset-top,0px))]">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[#55736b] shadow-sm focus-within:ring-2 focus-within:ring-[#0a5b49]/45">
              <SearchIcon />
              <span className="sr-only">{t("Search destinations")}</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search a place, mood or landscape...")} className="w-full bg-transparent text-sm text-[#083d32] outline-none placeholder:text-[#708a83]" />
              {query && <button type="button" onClick={() => setQuery("")} className="text-xs font-bold" aria-label={t("Clear search")}>✕</button>}
            </label>
            <div role="group" aria-labelledby="destination-gallery-filter-label" className="min-w-0">
              <p id="destination-gallery-filter-label" className="mb-1.5 px-1 text-xs font-semibold text-[#315c51] lg:sr-only">
                {t("Filter destinations")}
              </p>
              <div className="grid grid-cols-3 gap-1.5 md:grid-cols-6 lg:flex lg:flex-wrap">
                {FILTERS.map((filter) => (
                  <button
                    type="button"
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    aria-pressed={activeFilter === filter}
                    className="min-h-11 min-w-0 cursor-pointer rounded-xl border border-[#a8c5b8] bg-white px-2 py-1.5 text-center text-[13px] leading-tight font-semibold text-[#174b3e] [overflow-wrap:anywhere] transition-colors hover:bg-[#e5f1e8] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#07856f] aria-pressed:border-[#074d3f] aria-pressed:bg-[#074d3f] aria-pressed:text-white lg:px-3"
                  >
                    {t(filter)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p role="status" className="text-xs font-bold uppercase tracking-[0.18em] text-[#668078]">{String(filteredDestinations.length).padStart(2, "0")}{" "}{t("places in the gallery")}</p>
          <span className="ml-5 h-px flex-1 bg-[#0a5b49]/10" />
        </div>

        {filteredDestinations.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {filteredDestinations.map((destination, index) => {
              const category = getCategory(destination)
              const guide = GUIDE_ADDITIONS[destination.name]?.guide ?? DESTINATION_GUIDES[category]
              const intelligence = PLACE_INTELLIGENCE[destination.name]
              return (
                <button type="button" key={destination.name} onClick={() => setSelected(destination)} aria-label={t("Open full guide to {0}", t(destination.name))} className="group flex min-h-[37rem] w-full flex-col overflow-hidden rounded-[1.8rem] border border-[#0a5b49]/10 bg-white text-left shadow-[0_16px_45px_rgba(8,61,50,.07)] outline-none ring-[#ff9a6c] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_70px_rgba(8,61,50,.14)] focus-visible:ring-4">
                  <div className="relative h-72 w-full shrink-0 overflow-hidden bg-[#16483e]">
                    <DestinationPhoto src={destination.img} className="absolute inset-0 h-full! w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,35,29,.02),rgba(3,35,29,.58))]" />
                    <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
                      <span className="rounded-full border border-white/35 bg-[#062f28]/25 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-xl">{t(destination.tag)}</span>
                      <span className="font-['Instrument_Serif'] text-2xl text-white/80">{String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-3 text-[9px] font-bold uppercase tracking-[.16em] text-white/75">
                      <span>{t(intelligence?.district) ?? t("Sri Lanka")}{" "}{t("district")}</span><span className="rounded-full border border-white/20 bg-black/15 px-2.5 py-1 backdrop-blur-lg">{t(category)}</span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="mb-4 flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.18em] text-[#07856f]"><span className="h-px w-8 bg-[#07856f]/40" /> {t(intelligence?.bestFor) ?? t(destination.type)}</div>
                      <h3 className="font-['Instrument_Serif'] text-[clamp(2.7rem,3.2vw,3.8rem)] font-normal leading-[.84] tracking-[-.04em] text-[#103f35]">{t(destination.name)}</h3>
                      <p className="mt-4 line-clamp-2 text-sm leading-6 text-[#60766f]">{t(intelligence?.routeNote) ?? t(guide.intro)}</p>

                      <div className="mt-5">
                        <p className="mb-2 text-[8px] font-bold uppercase tracking-[.18em] text-[#80948d]">{t("Explore nearby")}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {intelligence?.nearby.slice(0, 3).map((place) => <span key={place} className="rounded-full bg-[#eaf2eb] px-2.5 py-1 text-[9px] font-semibold text-[#46675e]">{t(place)}</span>)}
                          {intelligence && <span className="rounded-full bg-[#0a5b49] px-2.5 py-1 text-[9px] font-bold text-white">+{intelligence.nearby.length}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 flex items-center justify-between gap-5 border-t border-[#0a5b49]/10 pt-4">
                      <div className="flex gap-4 text-[8px] font-bold uppercase tracking-[.13em] text-[#7a8d86]"><span>{t("Best ·")}{" "}{t(guide.bestTime)}</span><span>{t("Stay ·")}{" "}{t(guide.stay)}</span></div>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0a5b49] text-white shadow-lg transition duration-300 group-hover:rotate-45 group-hover:bg-[#ef956c] group-hover:text-[#123f35]">↗</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="rounded-[2rem] border border-dashed border-[#0a5b49]/25 px-6 py-24 text-center">
            <span className="mb-5 block text-4xl">⌁</span>
            <h3 className="font-['Instrument_Serif'] text-4xl">{t("No places found")}</h3>
            <p className="mt-3 text-sm text-[#638078]">{t("Try a different search or explore all destinations.")}</p>
            <button type="button" onClick={() => { setQuery(""); setActiveFilter("All") }} className="mt-6 rounded-full bg-[#074d3f] px-5 py-2.5 text-xs font-bold text-white">{t("Show all places")}</button>
          </div>
        )}
      </section>

      <section id="destination-discovery" className="mx-auto max-w-7xl scroll-mt-20 px-5 pb-24 sm:px-8 lg:px-12">
        <div className="relative hidden overflow-hidden rounded-[2rem] bg-[#063e34] px-6 py-14 text-white sm:px-10 md:block lg:px-16 lg:py-20">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#69d790]/20 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-[#9fe2b3]">{t("Need a human compass?")}</p>
              <h2 className="max-w-3xl font-['Instrument_Serif'] text-[clamp(3rem,6vw,5.5rem)] font-normal leading-[.9]">{t("Let the island surprise you.")}</h2>
            </div>
            <button type="button" onClick={onBack} className="w-fit rounded-full bg-white px-6 py-3 text-sm font-bold text-[#064e3b] transition hover:-translate-y-1">{t("Plan my journey ↗")}</button>
          </div>
        </div>

        <div className="mobile-compass-cta relative overflow-hidden rounded-[2rem] px-5 pb-5 pt-6 text-white md:hidden">
          <span className="compass-orbit" aria-hidden="true" />
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <span className="compass-dial" aria-hidden="true">
                <svg viewBox="0 0 80 80" fill="none">
                  <circle cx="40" cy="40" r="37" stroke="rgba(185,255,213,.22)" />
                  <g className="compass-ring">
                    <circle cx="40" cy="40" r="30" stroke="rgba(244,207,114,.42)" strokeWidth=".8" strokeDasharray="1.5 4.5" />
                  </g>
                  <g className="compass-needle">
                    <path d="M40 13 46.5 40 40 67 33.5 40Z" fill="rgba(255,255,255,.16)" />
                    <path d="M40 13 46.5 40H33.5Z" fill="#f4cf72" />
                    <path d="M40 67 46.5 40H33.5Z" fill="rgba(185,255,213,.44)" />
                  </g>
                  <circle cx="40" cy="40" r="3" fill="#b9ffd5" />
                  <circle cx="40" cy="40" r="1.1" fill="#062a23" />
                  <text x="40" y="10" textAnchor="middle" fill="#f4cf72" fontSize="5.4" fontFamily="Inter, sans-serif" fontWeight="800">N</text>
                  <text x="40" y="76" textAnchor="middle" fill="rgba(255,255,255,.38)" fontSize="5" fontFamily="Inter, sans-serif" fontWeight="800">S</text>
                  <text x="7" y="42" textAnchor="middle" fill="rgba(255,255,255,.38)" fontSize="5" fontFamily="Inter, sans-serif" fontWeight="800">W</text>
                  <text x="73" y="42" textAnchor="middle" fill="rgba(255,255,255,.38)" fontSize="5" fontFamily="Inter, sans-serif" fontWeight="800">E</text>
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#f4cf72]">{t("Need a human compass?")}</p>
                <p className="mt-1 text-[11px] font-medium text-white/55">{t("Your route. Your pace.")}</p>
              </div>
            </div>

            <h2 className="mt-6 max-w-[18ch] text-balance font-['Instrument_Serif'] text-[clamp(3.15rem,13.4vw,4rem)] font-normal leading-[.84] tracking-[-.045em]">
              {t("Let the island surprise you.")}
            </h2>

            <button type="button" onClick={onBack} className="group mt-6 flex min-h-14 w-full items-center justify-between gap-4 overflow-hidden rounded-full bg-[linear-gradient(100deg,#ddffe9,#b9ffd5_52%,#8ff0ba)] px-5 text-left text-[#052f28] shadow-[0_18px_45px_rgba(0,0,0,.3)] transition active:scale-[.99]">
              <span className="text-xs font-black uppercase tracking-[.12em]">{t("Plan your journey")}</span>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#052f28] text-sm text-[#b9ffd5] transition-transform duration-300 group-hover:rotate-45">↗</span>
            </button>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex -space-x-2.5">
                {destinations.slice(0, 3).map((destination) => (
                  <img
                    key={destination.name}
                    src={destination.img}
                    alt=""
                    className="h-8 w-8 rounded-full border-2 border-[#073d33] object-cover"
                    draggable={false}
                  />
                ))}
                <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#073d33] bg-[#b9ffd5] text-[9px] font-black text-[#052f28]">
                  +{Math.max(0, destinations.length - 3)}
                </span>
              </div>
              <span className="text-right text-[9px] font-bold uppercase tracking-[.14em] text-white/45">{t("One small island.")}</span>
            </div>
          </div>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-x-0 bottom-0 top-[4.1rem] z-[80] flex items-center justify-center overflow-hidden bg-[#031d19]/86 p-2 backdrop-blur-md sm:p-4 lg:p-5" role="dialog" aria-modal="true" aria-label={t("{0} destination guide", t(selected.name))} onMouseDown={(event) => { if (event.currentTarget === event.target) setSelected(null) }}>
          <article key={selected.name} className="relative max-h-full w-full max-w-6xl overflow-y-auto overscroll-contain rounded-[1.5rem] bg-[#f4f6ef] shadow-[0_40px_120px_rgba(0,0,0,.45)] sm:rounded-[2rem] lg:h-[min(82dvh,48rem)] lg:overflow-hidden lg:rounded-[2.25rem]">
            <button type="button" onClick={() => setSelected(null)} className="absolute right-4 top-4 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/50 bg-white/92 text-[#063e34] shadow-xl transition hover:rotate-90 sm:right-6 sm:top-6" aria-label={t("Close destination guide")}>✕</button>

            <div className="grid lg:h-full lg:grid-cols-[.94fr_1.06fr]">
              <div className="relative min-h-[20rem] overflow-hidden bg-[#123f35] sm:min-h-[25rem] lg:min-h-0">
                <DestinationPhoto src={selected.img} alt={t("Landscape around {0}", t(selected.name))} className="absolute inset-0 h-full! w-full object-cover" loading="eager" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,28,24,.12)_20%,rgba(3,28,24,.34)_55%,rgba(3,28,24,.92)_100%)]" />
                <div className="absolute left-6 top-6 flex items-center gap-2 sm:left-8 sm:top-8">
                  <span className="rounded-full border border-white/30 bg-black/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-xl">{t(selected.tag)}</span>
                  <span className="rounded-full border border-white/20 bg-black/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white/75 backdrop-blur-xl">{t("Sri Lanka")}</span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-10 lg:p-12">
                  <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#b4f3d0]">{t(selectedCategory)} · {t(selected.type)}</p>
                  <h2 className="break-words font-['Instrument_Serif'] text-[clamp(3.4rem,6vw,6.25rem)] leading-[.8] tracking-[-.045em]">{t(selected.name)}</h2>
                  <div className="mt-7 flex items-center gap-4 border-t border-white/20 pt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65">
                    <span>{t("Island destination guide")}</span><span className="h-1 w-1 rounded-full bg-[#9cebc8]" /><span>{t("Curated locally")}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-9 lg:h-full lg:overflow-y-auto lg:p-10 xl:p-12">
                <div className="mb-8 flex items-center justify-between gap-5 border-b border-[#0a5b49]/12 pb-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#07856f]">{t("Everything to know")}</p>
                  <span className="text-[10px] font-semibold text-[#758a83]">{t("01 / Destination")}</span>
                </div>

                <p className="font-['Instrument_Serif'] text-3xl leading-[1.08] tracking-[-.02em] text-[#123f35] sm:text-4xl">{t(selectedGuide?.intro)}</p>
                <p className="mt-5 text-sm leading-7 text-[#5a716a]">{t(selectedIntel?.routeNote) ?? t("Known for {0}, {1} brings together beautiful scenery, local character and memorable island experiences.", t(selected.tag).toLowerCase(), t(selected.name))}{" "}{t("Give yourself time to explore beyond the main viewpoint.")}</p>

                <div className="my-8 grid grid-cols-3 gap-2 sm:gap-3">
                  {[["Experience", selected.type], ["Best time", selectedGuide?.bestTime ?? "Year round"], ["Ideal stay", selectedGuide?.stay ?? "2 — 3 days"]].map(([label, value]) => (
                    <div key={label} className="rounded-[1.25rem] border border-[#0a5b49]/8 bg-white p-3.5 shadow-sm sm:p-4"><span className="block text-[8px] font-bold uppercase tracking-[.16em] text-[#789087]">{t(label)}</span><strong className="mt-2 block text-xs font-semibold leading-4 text-[#123f35] sm:text-sm">{t(value)}</strong></div>
                  ))}
                </div>

                {selectedIntel && (
                  <div className="mb-8 rounded-[1.6rem] border border-[#0a5b49]/10 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-start justify-between gap-5">
                      <div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#07856f]">{t("Smart place cluster")}</p><h3 className="mt-1 font-['Instrument_Serif'] text-3xl text-[#123f35]">{t("Around {0}", t(selected.name))}</h3></div>
                      <span className="rounded-full bg-[#e7f2e9] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#0a5b49]">{t(selectedIntel.district)}</span>
                    </div>
                    <div className="mt-5 grid gap-2 sm:grid-cols-2">
                      {selectedIntel.nearby.map((place, index) => (
                        <div key={place} className="flex items-center gap-3 rounded-xl bg-[#f2f5ef] px-3.5 py-3">
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0a5b49] text-[8px] font-bold text-white">{String(index + 1).padStart(2, "0")}</span>
                          <span className="min-w-0 flex-1"><strong className="block truncate text-xs font-semibold text-[#315a50]">{t(place)}</strong><small className="mt-0.5 block text-[8px] font-bold uppercase tracking-[.12em] text-[#789087]">{t("Nearby place")}</small></span>
                        </div>
                      ))}
                    </div>
                    <ApplyNowButton
                      withIcon={false}
                      className="shine-button--wide mt-5"
                      onClick={() => { setAroundPageDestination(selected); setSelected(null) }}
                    >
                      <span>{t("More around places details")}</span>
                      <span>{t("Open separate page →")}</span>
                    </ApplyNowButton>
                  </div>
                )}

                <div className="rounded-[1.6rem] bg-[#0a493e] p-5 text-white sm:p-6">
                  <p className="mb-4 text-[9px] font-bold uppercase tracking-[.2em] text-[#9cebc8]">{t("Signature experiences")}</p>
                  <div className="grid gap-1">
                    {selectedGuide?.highlights.map((highlight, index) => (
                      <div key={highlight} className="flex items-center gap-4 border-t border-white/12 py-3 first:border-t-0 first:pt-0 last:pb-0"><span className="text-[9px] font-bold text-[#8be5bb]">0{index + 1}</span><span className="text-sm text-white/82">{t(highlight)}</span></div>
                    ))}
                  </div>
                </div>

                <div className="mt-9">
                  <div className="mb-4 flex items-end justify-between gap-4">
                    <div><p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#07856f]">{t("Continue exploring")}</p><h3 className="mt-1 font-['Instrument_Serif'] text-3xl text-[#123f35]">{t("Beautiful places nearby")}</h3></div>
                    <span className="text-xs text-[#758a83]">{t("Select to open")}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {relatedDestinations.map((destination) => (
                      <button type="button" key={destination.name} onClick={() => setSelected(destination)} className="group relative min-h-32 overflow-hidden rounded-[1.2rem] bg-[#16483e] text-left text-white">
                        <DestinationPhoto src={destination.img} className="absolute inset-0 h-full! w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
                        <span className="absolute inset-0 bg-gradient-to-t from-[#042d26]/90 via-[#042d26]/15 to-transparent" />
                        <span className="absolute inset-x-0 bottom-0 p-3"><small className="block text-[8px] font-bold uppercase tracking-wider text-white/65">{t(getCategory(destination))}</small><strong className="mt-0.5 block font-['Instrument_Serif'] text-xl font-normal">{t(destination.name)}</strong></span>
                      </button>
                    ))}
                  </div>
                </div>

                <button type="button" onClick={onBack} className="mt-8 flex w-full items-center justify-between rounded-full bg-[#ef956c] px-6 py-4 text-sm font-bold text-[#123f35] transition hover:bg-[#f5a47e]"><span>{t("Build a trip around")}{" "}{t(selected.name)}</span><span>↗</span></button>
              </div>
            </div>
          </article>
        </div>
      )}

      {nearbySelection && nearbyStory && (
        <div className="fixed inset-0 z-[110] overflow-y-auto bg-[#021713]/88 p-2 backdrop-blur-xl sm:p-5" role="dialog" aria-modal="true" aria-label={t("{0} nearby place details", t(nearbySelection.place))} onMouseDown={(event) => { if (event.currentTarget === event.target) setNearbySelection(null) }}>
          <article className="relative mx-auto max-w-[1500px] overflow-hidden rounded-[2rem] bg-[#eef2eb] shadow-[0_50px_150px_rgba(0,0,0,.55)] sm:rounded-[2.5rem]">
            <button type="button" onClick={() => setNearbySelection(null)} className="fixed right-5 top-5 z-30 grid h-12 w-12 place-items-center rounded-full border border-white/50 bg-white/92 text-[#063e34] shadow-xl transition hover:rotate-90 sm:absolute sm:right-7 sm:top-7" aria-label={t("Close nearby place details")}>✕</button>

            <header className="relative min-h-[62vh] overflow-hidden bg-[#123f35] text-white">
              <DestinationPhoto src={nearbyHero} alt={t("Regional view near {0}", t(nearbySelection.place))} className="absolute inset-0 h-full! w-full object-cover" loading="eager" />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,27,23,.92)_0%,rgba(2,27,23,.6)_48%,rgba(2,27,23,.15)_80%),linear-gradient(0deg,rgba(2,27,23,.8),transparent_60%)]" />
              <div className="relative flex min-h-[62vh] flex-col justify-between p-6 sm:p-10 lg:p-14">
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setNearbySelection(null)} className="rounded-full border border-white/25 bg-black/15 px-4 py-2 text-[9px] font-bold uppercase tracking-[.17em] text-white backdrop-blur-xl transition hover:bg-white hover:text-[#063e34]">{t("← Back to {0}", t(nearbySelection.parent.name))}</button>
                  <span className="rounded-full border border-white/20 bg-black/15 px-4 py-2 text-[9px] font-bold uppercase tracking-[.17em] text-white/75 backdrop-blur-xl">{t(nearbyStory.kind)}</span>
                </div>
                <div className="max-w-5xl">
                  <p className="mb-4 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.24em] text-[#a9f1d0]"><span className="h-px w-10 bg-[#a9f1d0]/60" />{" "}{t("Nearby discovery ·")}{" "}{t("{0} District", t(nearbyParentIntel?.district ?? nearbySelection.parent.name))}</p>
                  <h2 className="max-w-5xl font-['Instrument_Serif'] text-[clamp(4.5rem,10vw,10rem)] font-normal leading-[.75] tracking-[-.05em]">{t(nearbySelection.place)}</h2>
                  <div className="mt-8 flex flex-wrap gap-2">
                    <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-semibold backdrop-blur-xl">{t("Near {0}", t(nearbySelection.parent.name))}</span>
                    <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-semibold backdrop-blur-xl">{t("Best ·")}{" "}{t(nearbyStory.bestMoment)}</span>
                    <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-semibold backdrop-blur-xl">{t("Allow ·")}{" "}{t(nearbyStory.visitTime)}</span>
                  </div>
                </div>
              </div>
            </header>

            <div className="grid lg:grid-cols-[1.05fr_.95fr]">
              <div className="p-6 sm:p-10 lg:p-14">
                <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#07856f]">{t("Why this place belongs in your route")}</p>
                <p className="mt-5 font-['Instrument_Serif'] text-3xl leading-[1.08] tracking-[-.02em] text-[#123f35] sm:text-5xl">{nearbyStory.intro}</p>

                <div className="my-9 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[["Main base", nearbySelection.parent.name], ["Location", t("{0} District", t(nearbyParentIntel?.district ?? nearbySelection.parent.name))], ["Visit time", nearbyStory.visitTime]].map(([label, value]) => (
                    <div key={label} className="rounded-[1.25rem] border border-[#0a5b49]/9 bg-white p-4 shadow-sm"><span className="text-[8px] font-bold uppercase tracking-[.16em] text-[#789087]">{t(label)}</span><strong className="mt-2 block text-sm text-[#123f35]">{t(value)}</strong></div>
                  ))}
                </div>

                <div className="rounded-[1.6rem] bg-[#073f35] p-5 text-white sm:p-7">
                  <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#9cebc8]">{t("What to notice")}</p>
                  <div className="mt-4 grid gap-1">
                    {nearbyStory.highlights.map((highlight, index) => (
                      <div key={highlight} className="flex items-center gap-4 border-t border-white/12 py-3 first:border-t-0"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#a9f1d0] text-[8px] font-bold text-[#073f35]">0{index + 1}</span><span className="text-sm text-white/82">{t(highlight)}</span></div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 rounded-[1.4rem] border border-[#ef956c]/25 bg-[#fff4ed] p-5">
                  <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#9c5738]">{t("Travel thoughtfully")}</p>
                  <p className="mt-2 text-sm leading-6 text-[#6e594e]">{t(nearbyStory.travelTip)}</p>
                </div>
              </div>

              <aside className="bg-[#dfe9df] p-4 sm:p-6 lg:p-8">
                <div className="overflow-hidden rounded-[1.6rem] border border-[#0a5b49]/10 bg-[#123f35] shadow-lg">
                  <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 text-white"><div><p className="text-[8px] font-bold uppercase tracking-[.18em] text-[#9cebc8]">{t("Live location")}</p><strong className="mt-1 block text-sm">{t("{0}, Sri Lanka", t(nearbySelection.place))}</strong></div><span className="grid h-9 w-9 place-items-center rounded-full bg-white/10">⌖</span></div>
                  <div className="relative min-h-[25rem] bg-[#214d44]">
                    <iframe src={nearbyMapUrl} title={t("Satellite map of {0}", t(nearbySelection.place))} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-3 flex items-end justify-between gap-4"><div><p className="text-[8px] font-bold uppercase tracking-[.18em] text-[#07856f]">{t("Regional gallery")}</p><h3 className="mt-1 font-['Instrument_Serif'] text-3xl text-[#123f35]">{t("See the atmosphere")}</h3></div><span className="text-[9px] text-[#6d847c]">{nearbyGallery.length}{" "}{t("views")}</span></div>
                  <div className="grid grid-cols-2 gap-2">
                    {nearbyGallery.map((destination, index) => (
                      <figure key={`${destination.name}-${index}`} className={`relative overflow-hidden rounded-[1.2rem] bg-[#123f35] ${index === 0 ? "col-span-2 min-h-56" : "min-h-36"}`}>
                        <DestinationPhoto src={destination.img} alt={t("Regional inspiration from {0}", t(destination.name))} className="absolute inset-0 h-full! w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:hover:scale-105" />
                        <span className="absolute inset-0 bg-gradient-to-t from-[#03251f]/70 via-transparent to-transparent" />
                        <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white"><small className="block text-[8px] font-bold uppercase tracking-[.15em] text-white/60">{t("Regional inspiration")}</small><strong className="mt-1 block font-['Instrument_Serif'] text-2xl font-normal">{t(destination.name)}</strong></figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </article>
        </div>
      )}
    </main>
  )
}
