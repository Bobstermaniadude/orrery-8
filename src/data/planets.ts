export interface BodyColors {
  light: string;
  base: string;
  dark: string;
}

export interface CelestialBody {
  id: string;
  name: string;
  kind: "star" | "planet";
  type: string;
  blurb: string;
  colors: BodyColors;
  /** orbital radius as a fraction of the orrery's max radius (0 = centre) */
  orbitFrac: number;
  /** drawn radius in px at reference scale */
  size: number;
  /** real orbital period in Earth days (drives the animation ratio) */
  periodDays: number;
  /** starting angle in radians so planets are scattered on load */
  angle0: number;
  diameter: string;
  diameterKm: number;
  distance: string;
  distanceAU: string;
  orbitPeriod: string;
  dayLength: string;
  velocity: string;
  moons: string;
  fact: string;
  hasRings?: boolean;
  hasMoon?: boolean;
}

export const SUN: CelestialBody = {
  id: "sun",
  name: "Sun",
  kind: "star",
  type: "G-type main-sequence star",
  blurb: "The anchor of the system — 99.86% of all its mass, fusing 600 million tonnes of hydrogen every second.",
  colors: { light: "#fff3c4", base: "#ffc94d", dark: "#f07f23" },
  orbitFrac: 0,
  size: 25,
  periodDays: 0,
  angle0: 0,
  diameter: "1,392,700 km",
  diameterKm: 1392700,
  distance: "Centre of the system",
  distanceAU: "0 AU",
  orbitPeriod: "—",
  dayLength: "≈27 Earth days (equator)",
  velocity: "—",
  moons: "8 planets in tow",
  fact: "Light leaving the Sun's surface takes about 8 minutes 20 seconds to reach Earth — everything you see is the Sun as it was in the past.",
};

export const PLANETS: CelestialBody[] = [
  {
    id: "mercury",
    name: "Mercury",
    kind: "planet",
    type: "Terrestrial planet",
    blurb: "A scorched, cratered world where a single sunrise-to-sunrise day outlasts its entire year.",
    colors: { light: "#d8c8b4", base: "#9d8b78", dark: "#4d4238" },
    orbitFrac: 0.15,
    size: 3.8,
    periodDays: 87.97,
    angle0: 0.6,
    diameter: "4,879 km",
    diameterKm: 4879,
    distance: "57.9M km",
    distanceAU: "0.39 AU",
    orbitPeriod: "88 days",
    dayLength: "58.6 Earth days",
    velocity: "47.4 km/s",
    moons: "0",
    fact: "Mercury has almost no atmosphere to hold heat, so temperatures swing from 430 °C by day to −180 °C at night — the widest swing of any planet.",
  },
  {
    id: "venus",
    name: "Venus",
    kind: "planet",
    type: "Terrestrial planet",
    blurb: "A runaway greenhouse wrapped in sulfuric acid clouds — the hottest surface in the system.",
    colors: { light: "#f7e0ae", base: "#dcae5f", dark: "#8a5f2c" },
    orbitFrac: 0.225,
    size: 6.6,
    periodDays: 224.7,
    angle0: 2.2,
    diameter: "12,104 km",
    diameterKm: 12104,
    distance: "108.2M km",
    distanceAU: "0.72 AU",
    orbitPeriod: "224.7 days",
    dayLength: "243 Earth days (retrograde)",
    velocity: "35.0 km/s",
    moons: "0",
    fact: "Venus spins backwards, so its Sun rises in the west — and one Venusian day (243 Earth days) is longer than its year (225).",
  },
  {
    id: "earth",
    name: "Earth",
    kind: "planet",
    type: "Terrestrial planet",
    blurb: "The only world known to harbor life. Oceans cover 71% of a surface in constant, restless motion.",
    colors: { light: "#a8d8ff", base: "#3f7fd4", dark: "#123a6b" },
    orbitFrac: 0.3,
    size: 7,
    periodDays: 365.25,
    angle0: 4.0,
    diameter: "12,742 km",
    diameterKm: 12742,
    distance: "149.6M km",
    distanceAU: "1.00 AU",
    orbitPeriod: "365.25 days",
    dayLength: "23.9 hours",
    velocity: "29.8 km/s",
    moons: "1",
    hasMoon: true,
    fact: "Earth is the densest planet in the Solar System and the only one not named after a deity — its name derives from old Germanic words for 'ground'.",
  },
  {
    id: "mars",
    name: "Mars",
    kind: "planet",
    type: "Terrestrial planet",
    blurb: "The rusted desert world — home to the tallest volcano and the deepest canyons we know of.",
    colors: { light: "#f2a98c", base: "#d1603d", dark: "#6e2a18" },
    orbitFrac: 0.375,
    size: 5,
    periodDays: 686.98,
    angle0: 5.4,
    diameter: "6,779 km",
    diameterKm: 6779,
    distance: "227.9M km",
    distanceAU: "1.52 AU",
    orbitPeriod: "687 days",
    dayLength: "24.6 hours",
    velocity: "24.1 km/s",
    moons: "2",
    fact: "Olympus Mons rises roughly 22 km above the Martian plains — nearly three Mount Everests stacked — and its base would cover the country of France.",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    kind: "planet",
    type: "Gas giant",
    blurb: "The system's heavyweight. Its Great Red Spot is a storm wider than Earth that has raged for centuries.",
    colors: { light: "#f0d3a8", base: "#c9945f", dark: "#6d4526" },
    orbitFrac: 0.51,
    size: 15,
    periodDays: 4332.6,
    angle0: 1.2,
    diameter: "139,820 km",
    diameterKm: 139820,
    distance: "778.5M km",
    distanceAU: "5.20 AU",
    orbitPeriod: "11.9 years",
    dayLength: "9.9 hours",
    velocity: "13.1 km/s",
    moons: "95",
    fact: "Jupiter spins so fast — a day lasts under 10 hours — that the planet visibly bulges at its equator, and its bands of cloud shear into storms.",
  },
  {
    id: "saturn",
    name: "Saturn",
    kind: "planet",
    type: "Gas giant",
    blurb: "The ringed jewel: billions of fragments of ice and rock, shepherded into a disc thinner than a kilometre.",
    colors: { light: "#f5e3b3", base: "#d9b878", dark: "#7d5f33" },
    orbitFrac: 0.645,
    size: 12.5,
    periodDays: 10759,
    angle0: 3.4,
    diameter: "116,460 km",
    diameterKm: 116460,
    distance: "1.43B km",
    distanceAU: "9.58 AU",
    orbitPeriod: "29.4 years",
    dayLength: "10.7 hours",
    velocity: "9.7 km/s",
    moons: "146",
    hasRings: true,
    fact: "Saturn's mean density is just 0.69 g/cm³ — less than water. Given a big enough bathtub, the planet would float.",
  },
  {
    id: "uranus",
    name: "Uranus",
    kind: "planet",
    type: "Ice giant",
    blurb: "The sideways planet, knocked onto its side by an ancient collision and rolling around the Sun.",
    colors: { light: "#d8f4f2", base: "#8fd0d4", dark: "#3c7a80" },
    orbitFrac: 0.78,
    size: 9.5,
    periodDays: 30687,
    angle0: 0.1,
    diameter: "50,724 km",
    diameterKm: 50724,
    distance: "2.87B km",
    distanceAU: "19.2 AU",
    orbitPeriod: "84 years",
    dayLength: "17.2 hours (retrograde)",
    velocity: "6.8 km/s",
    moons: "28",
    fact: "Uranus orbits tilted 98°, so each pole gets 42 straight years of daylight followed by 42 years of night.",
  },
  {
    id: "neptune",
    name: "Neptune",
    kind: "planet",
    type: "Ice giant",
    blurb: "The windiest world — supersonic gales tear across a deep blue disc at the edge of the planetary system.",
    colors: { light: "#a9c0f5", base: "#4f6fce", dark: "#1d2f6e" },
    orbitFrac: 0.905,
    size: 9,
    periodDays: 60190,
    angle0: 2.8,
    diameter: "49,244 km",
    diameterKm: 49244,
    distance: "4.50B km",
    distanceAU: "30.1 AU",
    orbitPeriod: "164.8 years",
    dayLength: "16.1 hours",
    velocity: "5.4 km/s",
    moons: "16",
    fact: "Neptune was found with mathematics before telescopes: its position was predicted from wobbles in Uranus's orbit, then spotted in 1846. It completed its first observed orbit in 2011.",
  },
];

/** Sun first, then the eight planets in orbital order. */
export const BODIES: CelestialBody[] = [SUN, ...PLANETS];

export const EARTH_DIAMETER_KM = 12742;
