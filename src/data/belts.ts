import type { BodyColors } from "./planets";

export interface BeltEntity {
  id: string;
  name: string;
  kind: "belt";
  type: string;
  blurb: string;
  colors: BodyColors;
  /** radial extent in AU (drives both rendering and picking) */
  innerAU: number;
  outerAU: number;
  /* --- dossier data ----------------------------------------------------- */
  count: string;
  composition: string;
  notable: string;
  width: string;
  discovered: string;
  fact: string;
}

export const BELTS: BeltEntity[] = [
  {
    id: "asteroid-belt",
    name: "Asteroid Belt",
    kind: "belt",
    type: "Debris ring",
    blurb: "A torus of rocky remnants between Mars and Jupiter — planet-building material that never got the chance.",
    colors: { light: "#d8c8b0", base: "#a58f70", dark: "#5c4c38" },
    innerAU: 2.1,
    outerAU: 3.3,
    count: "1–2 million bodies > 1 km",
    composition: "Rock & metal (C, S, M types)",
    notable: "Ceres · Vesta · Pallas · Hygiea",
    width: "≈1.2 AU thick (~180M km)",
    discovered: "1801 · Ceres found by Piazzi",
    fact: "Despite the movies, the belt is almost empty space — asteroids are, on average, about a million kilometres apart. All of it together is less than 4% of the Moon's mass.",
  },
  {
    id: "kuiper-belt",
    name: "Kuiper Belt",
    kind: "belt",
    type: "Trans-Neptunian debris disc",
    blurb: "A vast frozen ring of icy worlds beyond Neptune — home of Pluto and the source of short-period comets.",
    colors: { light: "#bcc8dc", base: "#7e8aa0", dark: "#414a5c" },
    innerAU: 30,
    outerAU: 50,
    count: "≈100,000 bodies > 100 km",
    composition: "Frozen volatiles: water, methane, ammonia",
    notable: "Pluto · Eris · Haumea · Makemake",
    width: "≈20 AU thick (~3B km)",
    discovered: "1992 · first object after Pluto",
    fact: "The Kuiper Belt is the deep-freeze archive of the Solar System's birth. When New Horizons flew past Pluto in 2015, it was visiting the belt's largest resident.",
  },
];
