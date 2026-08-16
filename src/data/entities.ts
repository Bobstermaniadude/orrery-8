import type { CelestialBody } from "./planets";
import { BODIES, INDEX_BODIES } from "./planets";
import type { MoonEntity } from "./moons";
import { MOONS } from "./moons";
import type { BeltEntity } from "./belts";
import { BELTS } from "./belts";

export type Entity = CelestialBody | MoonEntity | BeltEntity;

const LOOKUP = new Map<string, Entity>();
for (const b of BODIES) LOOKUP.set(b.id, b);
for (const m of MOONS) LOOKUP.set(m.id, m);
for (const b of BELTS) LOOKUP.set(b.id, b);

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

/**
 * The clickable chips along the top: the Sun + planets, then every major moon
 * grouped after its planet. Belts are left out — they're picked on the map.
 */
export const CHIP_INDEX: Entity[] = [...INDEX_BODIES, ...MOONS];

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
  /* Everything else steps through the body order (Sun → planets → comet). */
  const i = BODIES.findIndex((b) => b.id === entity.id);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? BODIES[i - 1] : null,
    next: i < BODIES.length - 1 ? BODIES[i + 1] : null,
  };
}
