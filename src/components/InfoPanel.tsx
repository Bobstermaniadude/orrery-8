import type { Entity } from "../data/entities";
import { isBelt, isBody, isMoon, isProbe } from "../data/entities";
import { EARTH_DIAMETER_KM } from "../data/planets";
import type { BodyColors } from "../data/planets";
import { probeRAU } from "../data/probes";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./Icons";

function rgba(hex: string, a: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;}

interface InfoPanelProps {
  entity: Entity | null;
  prev: Entity | null;
  next: Entity | null;
  simDays: number;
  onClose: () => void;
  onNav: (id: string) => void;
}

function Stat({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="border border-white/[0.07] bg-white/[0.03] px-3.5 py-3">
      <div className="font-plex-mono text-[9px] uppercase tracking-[0.22em] text-[#7f8ca3]">{label}</div>
      <div className="mt-1.5 text-[13.5px] font-medium leading-snug" style={{ color: accent }}>
        {value}
      </div>
    </div>
  );
}

function Sphere({ colors, size, ring }: { colors: BodyColors; size: number; ring?: boolean }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="h-full w-full rounded-full"
        style={{
          background: `radial-gradient(circle at 32% 30%, ${colors.light}, ${colors.base} 52%, ${colors.dark} 100%)`,
          boxShadow: `0 0 46px ${rgba(colors.base, 0.4)}, inset -6px -8px 18px rgba(0,0,0,0.5)`,
        }}
      />
      {ring && (
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-16deg] rounded-[50%] border-2"
          style={{ width: size * 1.7, height: size * 0.5, borderColor: rgba("#e3c98f", 0.65) }}
        />
      )}
    </div>
  );
}

/** Stylized annulus for belt entities */
function BeltGlyph({ colors, size }: { colors: BodyColors; size: number }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="absolute inset-0 rounded-[50%]"
        style={{
          background: `radial-gradient(circle, transparent 34%, ${rgba(colors.base, 0.85)} 40%, ${rgba(colors.light, 0.5)} 52%, ${rgba(colors.base, 0.75)} 64%, transparent 70%)`,
          transform: "rotateX(58deg)",
          filter: `drop-shadow(0 0 18px ${rgba(colors.base, 0.4)})`,
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(circle at 35% 30%, #ffe9b0, #ffb547 60%, #d97706)", boxShadow: "0 0 20px rgba(255,181,71,0.6)" }}
      />
    </div>
  );
}

/** Diamond marker echoing the on-map spacecraft glyph */
function ProbeGlyph({ colors, size }: { colors: BodyColors; size: number }) {
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <div
        className="h-[46%] w-[46%] rotate-45 rounded-[3px]"
        style={{
          background: `linear-gradient(135deg, ${colors.light}, ${colors.base} 55%, ${colors.dark})`,
          boxShadow: `0 0 34px ${rgba(colors.base, 0.55)}`,
        }}
      />
      <div
        className="pointer-events-none absolute h-[72%] w-[72%] rotate-45 rounded-[4px] border border-dashed"
        style={{ borderColor: rgba(colors.light, 0.45) }}
      />
    </div>
  );
}

function badgeFor(e: Entity): string {
  if (isBody(e)) return e.kind === "star" ? "Star · System Primary" : "Planet · Solar System";
  if (isMoon(e)) return `Moon · of ${e.parentName}`;
  if (isProbe(e)) return `Spacecraft · ${e.type}`;
  return "Region · Debris Field";
}

export default function InfoPanel({ entity, prev, next, simDays, onClose, onNav }: InfoPanelProps) {
  const open = entity !== null;
  const c = entity?.colors;

  const stats: { label: string; value: string }[] = [];
  let meta = "";
  if (entity && c) {
    if (isBody(entity)) {
      meta =
        entity.kind === "star"
          ? "The system's gravitational anchor"
          : `e ${entity.ecc.toFixed(3)} · i ${entity.inclDeg.toFixed(1)}° · a ${entity.aAU.toFixed(2)} AU`;
      stats.push(
        { label: "Diameter", value: entity.diameter },
        { label: "Dist. from Sun", value: `${entity.distance} · ${entity.distanceAU}` },
        { label: "Orbital period", value: entity.orbitPeriod },
        { label: "Day length", value: entity.dayLength },
        { label: "Orbital velocity", value: entity.velocity },
        { label: "Moons", value: entity.moons },
        { label: "Gravity", value: entity.gravity },
        { label: "Temperature", value: entity.temp },
      );
    } else if (isMoon(entity)) {
      meta = `Orbits ${entity.parentName} · ${entity.orbitPeriod}`;
      stats.push(
        { label: "Diameter", value: entity.diameter },
        { label: "Distance", value: entity.distanceFromParent },
        { label: "Orbital period", value: entity.orbitPeriod },
        { label: "Discovered", value: entity.discovered },
        { label: "Gravity", value: entity.gravity },
        { label: "Temperature", value: entity.temp },
      );
    } else if (isBelt(entity)) {
      meta = `Spans ${entity.innerAU}–${entity.outerAU} AU from the Sun`;
      stats.push(
        { label: "Distance range", value: `${entity.innerAU}–${entity.outerAU} AU` },
        { label: "Width", value: entity.width },
        { label: "Population", value: entity.count },
        { label: "Composition", value: entity.composition },
        { label: "Notable members", value: entity.notable },
        { label: "Discovered", value: entity.discovered },
      );
    } else if (isProbe(entity)) {
      const liveR = probeRAU(entity, simDays);
      const yrs = (simDays / 365.25 + (new Date().getFullYear() - entity.launchYear)).toFixed(0);
      stats.push(
        { label: "Distance from Sun", value: `${liveR.toFixed(entity.bound ? 3 : 1)} AU · live` },
        { label: "Speed", value: entity.speed },
        { label: "Launched", value: entity.launch },
        { label: "Status", value: entity.status },
        { label: "Craft", value: entity.craft },
        { label: "Time in flight", value: `${yrs} years` },
      );
    }
  }

  const earthRatio =
    entity && isMoon(entity) && entity.diameterKm > 0
      ? entity.diameterKm / EARTH_DIAMETER_KM
      : entity && isBody(entity) && entity.kind === "planet"
        ? entity.diameterKm / EARTH_DIAMETER_KM
        : null;

  return (
    <aside
      aria-hidden={!open}
      className={[
        "fixed z-50 flex flex-col overflow-hidden bg-[#070d1a]/95 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "inset-x-0 bottom-0 max-h-[70vh] rounded-t-2xl border-t border-white/10",
        open ? "translate-y-0" : "translate-y-full",
        "md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-h-none md:w-[390px] md:rounded-none md:border-l md:border-t-0",
        open ? "md:translate-x-0 md:translate-y-0" : "md:translate-x-full md:translate-y-0",
      ].join(" ")}
      style={{ boxShadow: open ? `0 0 80px ${rgba(c?.base ?? "#888", 0.12)}` : undefined }}
    >
      {entity && c && (
        <>
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] md:inset-y-0 md:left-0 md:h-auto md:w-[3px]"
            style={{ background: `linear-gradient(90deg, ${rgba(c.base, 0)}, ${c.base}, ${rgba(c.base, 0)})` }}
          />

          <div className="dossier-scroll flex-1 overflow-y-auto px-6 pb-8 pt-6 md:px-8">
            {/* header */}
            <div className="flex items-start justify-between gap-3">
              <div
                className="font-plex-mono border px-2 py-1 text-[9px] uppercase tracking-[0.24em]"
                style={{ color: c.base, borderColor: rgba(c.base, 0.4), background: rgba(c.base, 0.08) }}
              >
                {badgeFor(entity)}
              </div>
              <button
                onClick={onClose}
                aria-label="Close dossier"
                className="-mr-1.5 -mt-1 p-1.5 text-[#7f8ca3] transition hover:text-white"
              >
                <CloseIcon className="h-[18px] w-[18px]" />
              </button>
            </div>

            {/* sphere + name */}
            <div key={entity.id} className="animate-rise mt-7 flex items-center gap-6">
              {isBelt(entity) ? (
                <BeltGlyph colors={c} size={92} />
              ) : isProbe(entity) ? (
                <ProbeGlyph colors={c} size={80} />
              ) : (
                <Sphere colors={c} size={isMoon(entity) ? 62 : 80} ring={isBody(entity) && entity.hasRings} />
              )}
              <div className="min-w-0">
                <h2 className="font-display text-[26px] font-bold leading-[1.05] text-white md:text-[30px]">
                  {entity.name}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#9aa7bd]">{entity.blurb}</p>
              </div>
            </div>

            {/* meta line (hidden for probes — no orbital elements to quote) */}
            {meta && (
              <div
                className="font-plex-mono mt-7 flex items-center gap-3 text-[9.5px] uppercase tracking-[0.18em]"
                style={{ color: c.base }}
              >
                <span className="truncate">{meta}</span>
                <span className="h-px min-w-6 flex-1" style={{ background: rgba(c.base, 0.3) }} />
              </div>
            )}

            {/* stats */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {stats.map((s) => (
                <Stat key={s.label} label={s.label} value={s.value} accent={c.light} />
              ))}
            </div>

            {/* scale check */}
            {earthRatio !== null && (
              <div className="mt-4 border border-dashed border-white/15 px-3.5 py-3">
                <div className="font-plex-mono text-[9px] uppercase tracking-[0.22em] text-[#7f8ca3]">Scale check</div>
                <div className="mt-1.5 text-[13px] text-[#c7d2e4]">
                  {earthRatio >= 1 ? `≈ ${earthRatio.toFixed(earthRatio >= 10 ? 1 : 2)} × Earth's diameter` : `≈ ${earthRatio.toFixed(2)} × Earth's diameter`}
                </div>
              </div>
            )}

            {/* field note */}
            <div className="mt-6">
              <div className="font-plex-mono text-[9px] uppercase tracking-[0.28em] text-[#7f8ca3]">Field note</div>
              <p className="mt-2.5 border-l-2 pl-4 text-[13.5px] leading-relaxed text-[#c7d2e4]" style={{ borderColor: c.base }}>
                {entity.fact}
              </p>
            </div>
          </div>

          {/* prev / next — a lone button spans the whole bar, never a grey stub */}
          <div className="grid grid-cols-2 gap-px border-t border-white/10 bg-white/10">
            {prev && (
              <button
                onClick={() => onNav(prev.id)}
                className={`group flex items-center gap-2 bg-[#070d1a] px-4 py-3.5 text-left transition hover:bg-white/[0.06] ${!next ? "col-span-2" : ""}`}
              >
                <ChevronLeftIcon className="h-4 w-4 shrink-0 text-[#7f8ca3] transition group-hover:-translate-x-0.5 group-hover:text-white" />
                <div className="min-w-0">
                  <div className="font-plex-mono text-[8.5px] uppercase tracking-[0.2em] text-[#67748c]">Previous</div>
                  <div className="truncate text-[13px] font-medium text-[#d5deee]">{prev.name}</div>
                </div>
              </button>
            )}
            {next && (
              <button
                onClick={() => onNav(next.id)}
                className={`group flex items-center justify-end gap-2 bg-[#070d1a] px-4 py-3.5 text-right transition hover:bg-white/[0.06] ${!prev ? "col-span-2" : ""}`}
              >
                <div className="min-w-0">
                  <div className="font-plex-mono text-[8.5px] uppercase tracking-[0.2em] text-[#67748c]">Next</div>
                  <div className="truncate text-[13px] font-medium text-[#d5deee]">{next.name}</div>
                </div>
                <ChevronRightIcon className="h-4 w-4 shrink-0 text-[#7f8ca3] transition group-hover:translate-x-0.5 group-hover:text-white" />
              </button>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
