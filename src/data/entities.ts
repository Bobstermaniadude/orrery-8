import type { CelestialBody } from "./planets";
import { BODIES, INDEX_BODIES } from "./planets";
import type { MoonEntity } from "./moons";
import { MOONS } from "./moons";
import type { BeltEntity } from "./belts";
import { BELTS } from "./belts";
import type { ProbeEntity } from "./probes";
import { PROBES } from "./probes";

export type Entity = CelestialBody | MoonEntity | BeltEntity | ProbeEntity;

const LOOKUP = new Map<string, Entity>();
for (const b of BODIES) LOOKUP.set(b.id, b);
for (const m of MOONS) LOOKUP.set(m.id, m);
for (const b of BELTS) LOOKUP.set(b.id, b);
for (const p of PROBES) LOOKUP.set(p.id, p);

export function findEntity(id: string | null): Entity | null {
  return id ? (LOOKUP.get(id) ?? null) : null;
}

export function isBody(e: Entity): e is CelestialBody {
  return e.kind === "star" || e.kind === "planet";
}
export function isMoon(e: Entity): e is MoonEntity {
  return e.kind === "moon";
}
export function isBelt(e: Entity): e is BeltEntity {
  return e.kind === "belt";
}
export function isProbe(e: Entity): e is ProbeEntity {
  return e.kind === "probe";
}

/**
 * The clickable chips along the top: Sun + planets, then every major moon
 * grouped after its planet, then the human spacecraft. Belts stay out of the
 * list — they're picked directly on the map.
 */
export const CHIP_INDEX: Entity[] = [...INDEX_BODIES, ...MOONS, ...PROBES];

/**
 * The one true prev/next chain used by BOTH the dossier arrows and the
 * keyboard ←/→ keys, so they can never disagree:
 * Sun → planets → Halley → probes, with moons cycling among their siblings.
 */
const NAV_BODIES: Entity[] = [...BODIES, ...PROBES];

export function entityNeighbors(entity: Entity): { prev: Entity | null; next: Entity | null } {
  /* Moons cycle among their siblings around the same planet (wrapping). */
  if (isMoon(entity)) {
    const sibs = MOONS.filter((m) => m.parentId === entity.parentId);
    const i = sibs.findIndex((m) => m.id === entity.id);
    if (sibs.length < 2 || i === -1) return { prev: null, next: null };
    return {
      prev: sibs[(i - 1 + sibs.length) % sibs.length],
      next: sibs[(i + 1) % sibs.length],
    };
  }
  /* Bodies + probes step along the outward chain, stopping at the ends. */
  const i = NAV_BODIES.findIndex((b) => b.id === entity.id);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? NAV_BODIES[i - 1] : null,
    next: i < NAV_BODIES.length - 1 ? NAV_BODIES[i + 1] : null,
  };
}

/** Same chain, for the keyboard arrows. */
export function stepEntity(id: string | null, dir: 1 | -1): string | null {
  if (!id) return NAV_BODIES[0].id;
  const entity = findEntity(id);
  if (!entity) return NAV_BODIES[0].id;
  const { prev, next } = entityNeighbors(entity);
  const target = dir === 1 ? next : prev;
  return target ? target.id : id;
}
