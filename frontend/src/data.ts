export type Experience = { title: string; eyebrow: string; text: string };
export type Destination = {
  slug: string;
  name: string;
  country: string;
  tagline: string;
  intro: string[];
  image: string;
  signature: string;
  experiences: Experience[];
};

export const DESTINATIONS: Destination[] = [
  {
    slug: "marbella",
    name: "Marbella",
    country: "Spain · Costa del Sol",
    tagline: "Golden coast living, redefined in private.",
    image: "/media/marbella.jpg",
    signature: "Cliffside villas & beach club access",
    intro: [
      "Marbella is the Mediterranean at its most confident — a coastline of gated estates, Michelin tables and beach clubs where the right name opens every door.",
      "Through NUBA, your days unfold between private villas on the Golden Mile and afternoons on the water, with nothing left to chance.",
    ],
    experiences: [
      { eyebrow: "Stays", title: "Golden Mile Estates", text: "Staffed cliffside villas with infinity pools, chefs and discreet security." },
      { eyebrow: "Days", title: "Puerto Banús by Sea", text: "Private tenders, beach club daybeds and tables reserved before you arrive." },
      { eyebrow: "Nights", title: "After Dark", text: "Priority access to the coast's most guarded rooms and private dinners." },
      { eyebrow: "Bespoke", title: "On Request", text: "Helicopter transfers to Sotogrande, polo, and members-only golf." },
    ],
  },
  {
    slug: "ibiza",
    name: "Ibiza",
    country: "Spain · Balearic Islands",
    tagline: "The island after the velvet rope.",
    image: "/media/ibiza.jpg",
    signature: "Cliff villas, yachts & curated nights",
    intro: [
      "Ibiza rewards those who know where to look. Beyond the crowds lies an island of cliff-edge fincas, secret coves and nights arranged entirely around you.",
      "We hold the relationships — the captains, the residents, the tables — so the island opens quietly in your favour.",
    ],
    experiences: [
      { eyebrow: "Stays", title: "Cliffside Fincas", text: "Architectural villas above the sea with full staff and sunset terraces." },
      { eyebrow: "Water", title: "Formentera Days", text: "Day yachts to turquoise anchorages and lunch reserved at the right beach." },
      { eyebrow: "Nights", title: "The Inner Circle", text: "Tables, booths and after-hours access without the queue." },
      { eyebrow: "Bespoke", title: "On Request", text: "Private DJs, wellness mornings and island-hopping by helicopter." },
    ],
  },
  {
    slug: "monaco",
    name: "Monaco",
    country: "Principality of Monaco",
    tagline: "Old-world power, arranged seamlessly.",
    image: "/media/monaco.jpg",
    signature: "Harbour berths & Grand Prix access",
    intro: [
      "Monaco is small, storied and impossibly exclusive — a principality where the harbour is the address and access is everything.",
      "From a berth in Port Hercule to a terrace above the circuit, NUBA arranges the version of Monaco most never glimpse.",
    ],
    experiences: [
      { eyebrow: "Stays", title: "Carré d'Or Residences", text: "Private apartments and suites with harbour and casino views." },
      { eyebrow: "Water", title: "Port Hercule Berths", text: "Yacht charters and berths secured in the world's most coveted harbour." },
      { eyebrow: "Events", title: "Grand Prix & Galas", text: "Terraces over the circuit, paddock access and the season's private tables." },
      { eyebrow: "Bespoke", title: "On Request", text: "Helicopter from Nice in seven minutes, arranged door to deck." },
    ],
  },
  {
    slug: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    tagline: "A city built for the extraordinary.",
    image: "/media/dubai.jpg",
    signature: "Penthouses, desert & private aviation",
    intro: [
      "Dubai moves at the speed of ambition. Sky-high penthouses, desert estates and a service culture engineered for those who expect everything.",
      "We translate that scale into something personal — quiet, precise and entirely yours.",
    ],
    experiences: [
      { eyebrow: "Stays", title: "Sky Penthouses", text: "Full-floor residences with butlers, drivers and skyline horizons." },
      { eyebrow: "Desert", title: "Private Reserves", text: "Exclusive desert estates, falconry and dinners beneath the dunes." },
      { eyebrow: "Aviation", title: "Wheels Up", text: "Private jet and helicopter access across the Gulf on your schedule." },
      { eyebrow: "Bespoke", title: "On Request", text: "Supercar collections, marina berths and impossible reservations." },
    ],
  },
  {
    slug: "malta",
    name: "Malta",
    country: "Maltese Islands",
    tagline: "Ancient stone, contemporary privacy.",
    image: "/media/malta.jpg",
    signature: "Private islets & historic estates",
    intro: [
      "Malta is the Mediterranean's best-kept secret — honey-coloured stone, hidden harbours and a sea so clear it feels invented.",
      "NUBA opens private estates, sailing routes and tables along a coastline still untouched by the crowds.",
    ],
    experiences: [
      { eyebrow: "Stays", title: "Historic Estates", text: "Restored palazzos and clifftop villas with sea-facing pools." },
      { eyebrow: "Water", title: "Comino & Gozo", text: "Private sailing to the Blue Lagoon before the day-boats arrive." },
      { eyebrow: "Culture", title: "After Hours", text: "Private access to Valletta's fortresses, cellars and chef's tables." },
      { eyebrow: "Bespoke", title: "On Request", text: "Diving the wrecks, sunset charters and island picnics, fully staffed." },
    ],
  },
  {
    slug: "saint-tropez",
    name: "Saint-Tropez",
    country: "France · Côte d'Azur",
    tagline: "The Riviera, as it was meant to be.",
    image: "/media/saint-tropez.jpg",
    signature: "Pampelonne tables & villa estates",
    intro: [
      "Saint-Tropez is the Riviera distilled — a fishing village that became legend, where summers are spent between vineyards, beach clubs and the sea.",
      "We hold the tables at Pampelonne and the keys to the hills above, so the village opens at your pace.",
    ],
    experiences: [
      { eyebrow: "Stays", title: "Vineyard Villas", text: "Estates in the hills above the bay with staff, pools and privacy." },
      { eyebrow: "Days", title: "Pampelonne", text: "Front-row daybeds and lunch held at the beach clubs that matter." },
      { eyebrow: "Water", title: "Bay Charters", text: "Day yachts along the coast to Cannes, Antibes and beyond." },
      { eyebrow: "Bespoke", title: "On Request", text: "Vineyard privatisations, classic cars and discreet dinners." },
    ],
  },
  {
    slug: "mykonos",
    name: "Mykonos",
    country: "Greece · Cyclades",
    tagline: "Whitewashed days, electric nights.",
    image: "/media/mykonos.jpg",
    signature: "Cycladic villas & beach access",
    intro: [
      "Mykonos balances two worlds — serene whitewashed mornings and nights that run until the Aegean turns gold.",
      "NUBA arranges both with equal ease: the quiet villa above the sea and the table at the centre of it all.",
    ],
    experiences: [
      { eyebrow: "Stays", title: "Cycladic Villas", text: "Minimalist estates cut into the hillside with infinity pools over the sea." },
      { eyebrow: "Days", title: "Beach Access", text: "Daybeds and tables held at Psarou, Scorpios and the islands beyond." },
      { eyebrow: "Nights", title: "Until Sunrise", text: "Priority access to the island's most coveted rooms and private boats." },
      { eyebrow: "Bespoke", title: "On Request", text: "Delos at dawn, private chefs and island-hopping by yacht." },
    ],
  },
];

export type Service = { no: string; title: string; text: string };

export const SERVICES: Service[] = [
  { no: "01", title: "Luxury Villas", text: "Staffed private estates and residences in the world's most guarded enclaves." },
  { no: "02", title: "Private Aviation", text: "Jets and helicopters arranged door to door, on your schedule alone." },
  { no: "03", title: "Yachts", text: "Day charters to superyachts, with crew, captain and itinerary curated." },
  { no: "04", title: "Nightlife Access", text: "Tables, booths and after-hours rooms reserved before you arrive." },
  { no: "05", title: "Restaurants", text: "Impossible reservations and private chef's tables, held in your name." },
  { no: "06", title: "Luxury Transport", text: "Chauffeured fleets, supercars and discreet security on the ground." },
  { no: "07", title: "Events", text: "Grand Prix, galas, fashion weeks and the season's private moments." },
  { no: "08", title: "Lifestyle Experiences", text: "Bespoke journeys conceived entirely around you — nothing off the shelf." },
];

export const SERVICE_OPTIONS = SERVICES.map((s) => s.title);

export const BUDGET_RANGES = [
  "€10,000 – €25,000",
  "€25,000 – €50,000",
  "€50,000 – €100,000",
  "€100,000 – €250,000",
  "€250,000+",
];

export const DESTINATION_NAMES = DESTINATIONS.map((d) => d.name);
