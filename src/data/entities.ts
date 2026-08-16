import type { CelestialBody } from "./planets";
import { BODIES, HALLEY, INDEX_BODIES } from "./planets";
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
 * ONE ordering, used everywhere — top chips, dossier ◂ ▸ boxes and the
 * keyboard ←/→ keys can never disagree:
 *
 *   Sun → planets (each followed by its major moons) → 1P/Halley → spacecraft
 *
 * Belts stay out of the list — they're picked directly on the map.
 */
export const NAV_INDEX: Entity[] = [...INDEX_BODIES, ...MOONS, HALLEY, ...PROBES];
export const CHIP_INDEX = NAV_INDEX;

export function entityNeighbors(entity: Entity): { prev: Entity | null; next: Entity | null } {
  const i = NAV_INDEX.findIndex((e) => e.id === entity.id);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? NAV_INDEX[i - 1] : null,
    next: i < NAV_INDEX.length - 1 ? NAV_INDEX[i + 1] : null,
  };
}

/** Same chain, for the keyboard arrows. */
export function stepEntity(id: string | null, dir: 1 | -1): string | null {
  if (!id) return NAV_INDEX[0].id;
  const entity = findEntity(id);
  if (!entity) return NAV_INDEX[0].id;
  const { prev, next } = entityNeighbors(entity);
  const target = dir === 1 ? next : prev;
  return target ? target.id : id;
}
