import type { BodyColors } from "./planets";
import { orbitalPosition } from "../lib/orbits";

/**
 * Human spacecraft, plotted live.
 *
 * The three outbound probes are on hyperbolic escape trajectories, so they are
 * modelled as moving radially along their real ecliptic heading at their real
 * recession speed: distance(t) = r0 + v · t, with t in simulated days and
 * r0 their measured distance right now (sim day 0 = today). Speeds are the
 * real ones, so a Voyager covers ~3.6 AU per simulated year — exactly the
 * cadence the planets run on.
 *
 * Parker Solar Probe is Sun-bound, so it gets true orbital elements and runs
 * through the same Kepler solver as the planets.
 */
export interface ProbeEntity {
  id: string;
  name: string;
  kind: "probe";
  type: string;
  blurb: string;
  colors: BodyColors;
  /** drawn radius in px at reference scale */
  size: number;
  /* --- escape-trajectory model (unused when `bound` is set) -------------- */
  /** heliocentric distance in AU at sim day 0 (today) */
  r0AU: number;
  /** recession speed in AU per day (real) */
  vAUDay: number;
  /** ecliptic heading, degrees */
  lonDeg: number;
  latDeg: number;
  /* --- bound orbit (Parker) ---------------------------------------------- */
  bound?: {
    aAU: number;
    ecc: number;
    inclDeg: number;
    nodeDeg: number;
    periDeg: number;
    m0Deg: number;
    periodDays: number;
  };
  /* --- dossier ------------------------------------------------------------ */
  launch: string;
  launchYear: number;
  status: string;
  speed: string;
  path: string;
  craft: string;
  fact: string;
}

export const PROBES: ProbeEntity[] = [
  {
    id: "voyager1",
    name: "Voyager 1",
    kind: "probe",
    type: "Interstellar probe",
    blurb: "The farthest human-made object in existence — 48 years out, still phoning home from beyond the heliopause.",
    colors: { light: "#ffe3a3", base: "#e8a94a", dark: "#6e4b12" },
    size: 3.4,
    r0AU: 167.4,
    vAUDay: 0.00981, // 16.9 km/s ≈ 3.58 AU/yr
    lonDeg: 250,
    latDeg: 55,
    launch: "5 Sep 1977 · Titan IIIE",
    launchYear: 1977,
    status: "Interstellar space (since Aug 2012)",
    speed: "16.9 km/s · 3.6 AU/yr",
    path: "Earth → Jupiter → Saturn & Titan → heliopause (2012) → interstellar space",
    craft: "815 kg · 3.7 m dish · Golden Record",
    fact: "At Saturn, NASA swung Voyager 1 up and out of the ecliptic to catch Titan — which is why it climbs 55° above the planetary plane today. Tilt the view and look up: it's the dot heading for the stars.",
  },
  {
    id: "voyager2",
    name: "Voyager 2",
    kind: "probe",
    type: "Interstellar probe",
    blurb: "The only spacecraft ever to visit Uranus and Neptune — still returning data after nearly half a century.",
    colors: { light: "#dbe9ff", base: "#8fb4e8", dark: "#3a5680" },
    size: 3.4,
    r0AU: 140.6,
    vAUDay: 0.00887, // 15.3 km/s ≈ 3.24 AU/yr
    lonDeg: 300,
    latDeg: -55,
    launch: "20 Aug 1977 · Titan IIIE",
    launchYear: 1977,
    status: "Interstellar space (since Nov 2018)",
    speed: "15.3 km/s · 3.2 AU/yr",
    path: "Earth → Jupiter → Saturn → Uranus → Neptune & Triton → heliopause (2018)",
    craft: "815 kg · 3.7 m dish · Golden Record",
    fact: "Voyager 2's 1977–1989 route exploited a planetary alignment that occurs once every 176 years. Launched before its twin yet arriving later everywhere, it dove 55° below the ecliptic at Neptune — and in ~40,000 years will pass within 4.3 light-years of Sirius.",
  },
  {
    id: "new-horizons",
    name: "New Horizons",
    kind: "probe",
    type: "Kuiper Belt probe",
    blurb: "The Pluto flyby spacecraft — now picking its way through the deep Kuiper Belt, one distant world at a time.",
    colors: { light: "#ffd2c2", base: "#e06a4a", dark: "#6e2413" },
    size: 3.2,
    r0AU: 62.6,
    vAUDay: 0.008, // 13.8 km/s ≈ 2.92 AU/yr
    lonDeg: 268,
    latDeg: 6,
    launch: "19 Jan 2006 · Atlas V",
    launchYear: 2006,
    status: "Kuiper Belt extended mission",
    speed: "13.8 km/s · 2.9 AU/yr",
    path: "Earth → Jupiter gravity assist (2007) → Pluto (2015) → Arrokoth (2019) → deep Kuiper Belt",
    craft: "478 kg · 2.1 m dish · carries Clyde Tombaugh's ashes",
    fact: "New Horizons left Earth at 16.3 km/s — the fastest planetary launch ever. On 1 Jan 2019 it flew past Arrokoth, 6.6 billion km out: the most distant object ever explored up close. It carries a vial of ashes belonging to Pluto's discoverer.",
  },
  {
    id: "parker",
    name: "Parker Solar Probe",
    kind: "probe",
    type: "Solar probe",
    blurb: "The fastest human-made object ever — diving through the Sun's corona closer than any craft before it.",
    colors: { light: "#ffd9b0", base: "#ff9440", dark: "#7a3a10" },
    size: 3,
    r0AU: 0,
    vAUDay: 0,
    lonDeg: 0,
    latDeg: 0,
    bound: {
      aAU: 0.3886, // perihelion 6.1M km, aphelion ~0.73 AU
      ecc: 0.881,
      inclDeg: 3.39,
      nodeDeg: 76.5,
      periDeg: 296,
      m0Deg: 278,
      periodDays: 88,
    },
    launch: "12 Aug 2018 · Delta IV Heavy",
    launchYear: 2018,
    status: "Active — 88-day solar orbit",
    speed: "Up to 192 km/s · 692,000 km/h",
    path: "Earth → 7 Venus gravity assists → skimming the corona at 6.1M km from the surface",
    craft: "685 kg · 11.4 cm carbon heat shield",
    fact: "Behind its 11.4 cm carbon shield, Parker's instruments sit near room temperature while the shield face endures ~1,400 °C. It is the first NASA spacecraft named for a living scientist — Eugene Parker, who predicted the solar wind in 1958.",
  },
];

/** Heliocentric distance in AU at simulated day t (handles bound orbits too). */
export function probeRAU(p: ProbeEntity, simDays: number): number {
  if (!p.bound) return p.r0AU + p.vAUDay * simDays;
  const D2R = Math.PI / 180;
  return orbitalPosition(
    {
      a: p.bound.aAU,
      e: p.bound.ecc,
      i: p.bound.inclDeg * D2R,
      node: p.bound.nodeDeg * D2R,
      peri: p.bound.periDeg * D2R,
      m0: p.bound.m0Deg * D2R,
      period: p.bound.periodDays,
    },
    simDays,
  ).r;
}
