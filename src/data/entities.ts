import type { CelestialBody } from "./planets";
import { BODIES } from "./planets";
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

/** Prev/next navigation across the whole entity index (bodies → moons → belts). */
export const ENTITY_INDEX: Entity[] = [...BODIES, ...MOONS, ...BELTS];

export function entityNeighbors(entity: Entity): { prev: Entity | null; next: Entity | null } {
  const i = ENTITY_INDEX.findIndex((e) => e.id === entity.id);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? ENTITY_INDEX[i - 1] : null,
    next: i < ENTITY_INDEX.length - 1 ? ENTITY_INDEX[i + 1] : null,
  };
}
