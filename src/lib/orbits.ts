import type { CelestialBody } from "../data/planets";

export const TAU = Math.PI * 2;
const D2R = Math.PI / 180;

export interface Elements {
  a: number; // semi-major axis, AU
  e: number; // eccentricity
  i: number; // inclination, rad
  node: number; // longitude of ascending node, rad
  peri: number; // argument of periapsis, rad
  m0: number; // mean anomaly at epoch, rad
  period: number; // days
}

export function toElements(b: CelestialBody): Elements {
  return {
    a: b.aAU,
    e: b.ecc,
    i: b.inclDeg * D2R,
    node: b.nodeDeg * D2R,
    peri: b.periDeg * D2R,
    m0: b.m0Deg * D2R,
    period: b.periodDays,
  };
}

/** Newton–Raphson solution of Kepler's equation  M = E − e·sin E */
export function solveKepler(M: number, e: number): number {
  M = M % TAU;
  if (M < 0) M += TAU;
  let E = e < 0.8 ? M : Math.PI;
  const iters = e > 0.5 ? 10 : 5;
  for (let k = 0; k < iters; k++) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    E -= f / (fp === 0 ? 1e-9 : fp);
  }
  return E;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** Heliocentric ecliptic position (AU) at simulated day t. */
export function orbitalPosition(el: Elements, t: number): Vec3 & { r: number } {
  const M = el.m0 + (TAU * t) / el.period;
  const E = solveKepler(M, el.e);
  const xv = el.a * (Math.cos(E) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
  const r = Math.hypot(xv, yv);
  const nu = Math.atan2(yv, xv);
  const u = nu + el.peri;
  const cosO = Math.cos(el.node);
  const sinO = Math.sin(el.node);
  const cosI = Math.cos(el.i);
  const sinI = Math.sin(el.i);
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);
  return {
    x: r * (cosO * cosU - sinO * sinU * cosI),
    y: r * (sinO * cosU + cosO * sinU * cosI),
    z: r * (sinU * sinI),
    r,
  };
}

/* ---------------------------------------------------------------------------
 * Radial scale: real AU → screen fraction, log-compressed between anchors so
 * Mercury stays readable while Neptune fits. Eccentricity still shapes each
 * orbit: screen radius = frac(a) · (r / a), keeping the Sun at the focus.
 * ------------------------------------------------------------------------- */
const ANCHORS: Array<[number, number]> = [
  [0.387, 0.15],
  [0.723, 0.225],
  [1.0, 0.3],
  [1.524, 0.375],
  [5.203, 0.51],
  [9.537, 0.645],
  [19.19, 0.78],
  [30.07, 0.905],
  [45.0, 0.975],
];

export function auToFrac(a: number): number {
  if (a <= ANCHORS[0][0]) return Math.max(0.06, ANCHORS[0][1]);
  for (let k = 0; k < ANCHORS.length - 1; k++) {
    const [a0, f0] = ANCHORS[k];
    const [a1, f1] = ANCHORS[k + 1];
    if (a <= a1) {
      const t = Math.log(a / a0) / Math.log(a1 / a0);
      return f0 + t * (f1 - f0);
    }
  }
  // beyond the last anchor: extrapolate with damped slope
  const [a0, f0] = ANCHORS[ANCHORS.length - 2];
  const [a1, f1] = ANCHORS[ANCHORS.length - 1];
  const slope = (f1 - f0) / Math.log(a1 / a0);
  return Math.min(1.0, f1 + 0.5 * slope * Math.log(a / a1));
}

/**
 * Radial fraction for interstellar probes — they live far beyond the 45 AU
 * edge of the planetary map, so past the Kuiper anchor we extend linearly.
 * Directions stay true; only the distance is compressed (labelled on screen).
 */
export function probeFrac(rAU: number): number {
  if (rAU <= 45) return auToFrac(rAU);
  return 0.975 + ((rAU - 45) / 150) * 0.22;
}

/** Sample one full orbit as world-space points (AU). */
export function sampleOrbit(el: Elements, n = 160): Vec3[] {
  const pts: Vec3[] = [];
  for (let k = 0; k <= n; k++) {
    const t = (el.period * k) / n;
    const p = orbitalPosition(el, t);
    pts.push({ x: p.x, y: p.y, z: p.z });
  }
  return pts;
}

/* ---------------------------------------------------------------------------
 * Asteroid + Kuiper belts — deterministic (seeded) so the sky is stable.
 * ------------------------------------------------------------------------- */
export interface BeltParticle {
  el: Elements;
  size: number;
  alpha: number;
  color: string;
}

function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BELT_COLORS = ["#9c8f80", "#7d746a", "#b3a592", "#6e675f", "#8a7f70"];
const KUIPER_COLORS = ["#7e8aa0", "#94a2b8", "#5f6b82", "#6d7a94"];

function periodOf(a: number): number {
  return 365.25 * Math.pow(a, 1.5); // Kepler's third law
}

export function makeBelt(count: number, seed: number): BeltParticle[] {
  const rnd = mulberry32(seed);
  const out: BeltParticle[] = [];
  for (let k = 0; k < count; k++) {
    const a = 2.12 + 1.28 * Math.pow(rnd(), 0.85);
    out.push({
      el: {
        a,
        e: rnd() * 0.18,
        i: rnd() * rnd() * 13 * D2R,
        node: rnd() * TAU,
        peri: rnd() * TAU,
        m0: rnd() * TAU,
        period: periodOf(a),
      },
      size: 0.55 + rnd() * 1.1,
      alpha: 0.22 + rnd() * 0.5,
      color: BELT_COLORS[Math.floor(rnd() * BELT_COLORS.length)],
    });
  }
  return out;
}

export function makeKuiper(count: number, seed: number): BeltParticle[] {
  const rnd = mulberry32(seed);
  const out: BeltParticle[] = [];
  for (let k = 0; k < count; k++) {
    const a = 37 + rnd() * 12;
    out.push({
      el: {
        a,
        e: rnd() * 0.14,
        i: rnd() * rnd() * 14 * D2R,
        node: rnd() * TAU,
        peri: rnd() * TAU,
        m0: rnd() * TAU,
        period: periodOf(a),
      },
      size: 0.5 + rnd() * 0.9,
      alpha: 0.14 + rnd() * 0.34,
      color: KUIPER_COLORS[Math.floor(rnd() * KUIPER_COLORS.length)],
    });
  }
  return out;
}
