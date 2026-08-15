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
  /** drawn radius in px at reference scale */
  size: number;
  /** real orbital period in Earth days (drives the animation ratio) */
  periodDays: number;
  /* --- J2000 orbital elements ------------------------------------------ */
  /** semi-major axis in AU (0 for the Sun) */
  aAU: number;
  /** eccentricity */
  ecc: number;
  /** inclination to the ecliptic, degrees */
  inclDeg: number;
  /** longitude of ascending node, degrees */
  nodeDeg: number;
  /** argument of periapsis, degrees */
  periDeg: number;
  /** mean anomaly at epoch, degrees */
  m0Deg: number;
  /* --- dossier data ----------------------------------------------------- */
  diameter: string;
  diameterKm: number;
  distance: string;
  distanceAU: string;
  orbitPeriod: string;
  dayLength: string;
  velocity: string;
  moons: string;
  gravity: string;
  temp: string;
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
  size: 25,
  periodDays: 0,
  aAU: 0,
  ecc: 0,
  inclDeg: 0,
  nodeDeg: 0,
  periDeg: 0,
  m0Deg: 0,
  diameter: "1,392,700 km",
  diameterKm: 1392700,
  distance: "Centre of the system",
  distanceAU: "0 AU",
  orbitPeriod: "—",
  dayLength: "≈27 Earth days (equator)",
  velocity: "—",
  moons: "8 planets in tow",
  gravity: "274 m/s²",
  temp: "5,505 °C (surface)",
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
    size: 3.8,
    periodDays: 87.97,
    aAU: 0.387,
    ecc: 0.2056,
    inclDeg: 7.0,
    nodeDeg: 48.33,
    periDeg: 29.12,
    m0Deg: 174.79,
    diameter: "4,879 km",
    diameterKm: 4879,
    distance: "57.9M km",
    distanceAU: "0.39 AU",
    orbitPeriod: "88 days",
    dayLength: "58.6 Earth days",
    velocity: "47.4 km/s",
    moons: "0",
    gravity: "3.7 m/s²",
    temp: "167 °C (mean)",
    fact: "Mercury's orbit is the most eccentric of the planets — watch it visibly speed up as it dives toward the Sun, then coast through aphelion.",
  },
  {
    id: "venus",
    name: "Venus",
    kind: "planet",
    type: "Terrestrial planet",
    blurb: "A runaway greenhouse wrapped in sulfuric acid clouds — the hottest surface in the system.",
    colors: { light: "#f7e0ae", base: "#dcae5f", dark: "#8a5f2c" },
    size: 6.6,
    periodDays: 224.7,
    aAU: 0.723,
    ecc: 0.0068,
    inclDeg: 3.39,
    nodeDeg: 76.68,
    periDeg: 54.85,
    m0Deg: 50.45,
    diameter: "12,104 km",
    diameterKm: 12104,
    distance: "108.2M km",
    distanceAU: "0.72 AU",
    orbitPeriod: "224.7 days",
    dayLength: "243 Earth days (retrograde)",
    velocity: "35.0 km/s",
    moons: "0",
    gravity: "8.9 m/s²",
    temp: "464 °C (mean)",
    fact: "Venus spins backwards, so its Sun rises in the west — and one Venusian day (243 Earth days) is longer than its year (225).",
  },
  {
    id: "earth",
    name: "Earth",
    kind: "planet",
    type: "Terrestrial planet",
    blurb: "The only world known to harbor life. Oceans cover 71% of a surface in constant, restless motion.",
    colors: { light: "#a8d8ff", base: "#3f7fd4", dark: "#123a6b" },
    size: 7,
    periodDays: 365.25,
    aAU: 1.0,
    ecc: 0.0167,
    inclDeg: 0.0,
    nodeDeg: 348.74,
    periDeg: 114.21,
    m0Deg: 357.52,
    diameter: "12,742 km",
    diameterKm: 12742,
    distance: "149.6M km",
    distanceAU: "1.00 AU",
    orbitPeriod: "365.25 days",
    dayLength: "23.9 hours",
    velocity: "29.8 km/s",
    moons: "1",
    gravity: "9.8 m/s²",
    temp: "15 °C (mean)",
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
    size: 5,
    periodDays: 686.98,
    aAU: 1.524,
    ecc: 0.0934,
    inclDeg: 1.85,
    nodeDeg: 49.56,
    periDeg: 286.5,
    m0Deg: 19.41,
    diameter: "6,779 km",
    diameterKm: 6779,
    distance: "227.9M km",
    distanceAU: "1.52 AU",
    orbitPeriod: "687 days",
    dayLength: "24.6 hours",
    velocity: "24.1 km/s",
    moons: "2",
    gravity: "3.7 m/s²",
    temp: "−63 °C (mean)",
    fact: "Olympus Mons rises roughly 22 km above the Martian plains — nearly three Mount Everests stacked — and its base would cover the country of France.",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    kind: "planet",
    type: "Gas giant",
    blurb: "The system's heavyweight. Its Great Red Spot is a storm wider than Earth that has raged for centuries.",
    colors: { light: "#f0d3a8", base: "#c9945f", dark: "#6d4526" },
    size: 15,
    periodDays: 4332.6,
    aAU: 5.203,
    ecc: 0.0489,
    inclDeg: 1.3,
    nodeDeg: 100.47,
    periDeg: 273.87,
    m0Deg: 19.69,
    diameter: "139,820 km",
    diameterKm: 139820,
    distance: "778.5M km",
    distanceAU: "5.20 AU",
    orbitPeriod: "11.9 years",
    dayLength: "9.9 hours",
    velocity: "13.1 km/s",
    moons: "95",
    gravity: "24.8 m/s²",
    temp: "−108 °C (cloud tops)",
    fact: "Jupiter spins so fast — a day lasts under 10 hours — that the planet visibly bulges at its equator, and its bands of cloud shear into storms.",
  },
  {
    id: "saturn",
    name: "Saturn",
    kind: "planet",
    type: "Gas giant",
    blurb: "The ringed jewel: billions of fragments of ice and rock, shepherded into a disc thinner than a kilometre.",
    colors: { light: "#f5e3b3", base: "#d9b878", dark: "#7d5f33" },
    size: 12.5,
    periodDays: 10759,
    aAU: 9.537,
    ecc: 0.0565,
    inclDeg: 2.49,
    nodeDeg: 113.66,
    periDeg: 339.39,
    m0Deg: 317.35,
    diameter: "116,460 km",
    diameterKm: 116460,
    distance: "1.43B km",
    distanceAU: "9.54 AU",
    orbitPeriod: "29.4 years",
    dayLength: "10.7 hours",
    velocity: "9.7 km/s",
    moons: "146",
    gravity: "10.4 m/s²",
    temp: "−139 °C (cloud tops)",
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
    size: 9.5,
    periodDays: 30687,
    aAU: 19.19,
    ecc: 0.0463,
    inclDeg: 0.77,
    nodeDeg: 74.0,
    periDeg: 96.99,
    m0Deg: 142.24,
    diameter: "50,724 km",
    diameterKm: 50724,
    distance: "2.87B km",
    distanceAU: "19.19 AU",
    orbitPeriod: "84 years",
    dayLength: "17.2 hours (retrograde)",
    velocity: "6.8 km/s",
    moons: "28",
    gravity: "8.7 m/s²",
    temp: "−195 °C (cloud tops)",
    fact: "Uranus orbits tilted 98°, so each pole gets 42 straight years of daylight followed by 42 years of night.",
  },
  {
    id: "neptune",
    name: "Neptune",
    kind: "planet",
    type: "Ice giant",
    blurb: "The windiest world — supersonic gales tear across a deep blue disc at the edge of the planetary system.",
    colors: { light: "#a9c0f5", base: "#4f6fce", dark: "#1d2f6e" },
    size: 9,
    periodDays: 60190,
    aAU: 30.07,
    ecc: 0.0086,
    inclDeg: 1.77,
    nodeDeg: 131.78,
    periDeg: 273.19,
    m0Deg: 259.88,
    diameter: "49,244 km",
    diameterKm: 49244,
    distance: "4.50B km",
    distanceAU: "30.07 AU",
    orbitPeriod: "164.8 years",
    dayLength: "16.1 hours",
    velocity: "5.4 km/s",
    moons: "16",
    gravity: "11.0 m/s²",
    temp: "−201 °C (cloud tops)",
    fact: "Neptune was found with mathematics before telescopes: its position was predicted from wobbles in Uranus's orbit, then spotted in 1846. It completed its first observed orbit in 2011.",
  },
];

export const HALLEY: CelestialBody = {
  id: "halley",
  name: "1P/Halley",
  kind: "planet",
  type: "Short-period comet",
  blurb: "The most famous comet in history — recorded since 240 BC, it returns to the inner system every ~75 years.",
  colors: { light: "#eaf6ff", base: "#9fd8ff", dark: "#3d7ba6" },
  size: 2.6,
  periodDays: 27510,
  aAU: 17.83,
  ecc: 0.967,
  inclDeg: 162.3,
  nodeDeg: 58.42,
  periDeg: 111.33,
  m0Deg: 355.0,
  diameter: "15 × 8 km",
  diameterKm: 15,
  distance: "0.59–35.1 AU (varies)",
  distanceAU: "17.8 AU (avg)",
  orbitPeriod: "≈75.3 years",
  dayLength: "2.2 days (rotation)",
  velocity: "54.6 km/s (perihelion)",
  moons: "0",
  gravity: "~0.0004 m/s²",
  temp: "−70 °C (nucleus, avg)",
  fact: "Halley's orbit is retrograde — it circles the Sun 'backwards', tilted 162° to the planets. At perihelion it outruns every planet; at aphelion it barely crawls. Newton's laws, performed live.",
};

/** Sun first, then the eight planets in orbital order, then the comet. */
export const BODIES: CelestialBody[] = [SUN, ...PLANETS, HALLEY];

/** Bodies selectable via the chip index. */
export const INDEX_BODIES: CelestialBody[] = [SUN, ...PLANETS];

export const EARTH_DIAMETER_KM = 12742;
