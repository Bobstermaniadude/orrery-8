import type { CelestialBody } from "../data/planets";
import { EARTH_DIAMETER_KM, PLANETS } from "../data/planets";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./Icons";

function rgba(hex: string, a: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

interface InfoPanelProps {
  body: CelestialBody | null;
  prev: CelestialBody | null;
  next: CelestialBody | null;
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

export default function InfoPanel({ body, prev, next, onClose, onNav }: InfoPanelProps) {
  const open = body !== null;
  const c = body?.colors;

  return (
    <aside
      aria-hidden={!open}
      className={[
        "fixed z-50 flex flex-col overflow-hidden bg-[#070d1a]/95 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        // mobile: bottom sheet
        "inset-x-0 bottom-0 max-h-[68vh] rounded-t-2xl border-t border-white/10",
        open ? "translate-y-0" : "translate-y-full",
        // desktop: right dossier
        "md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-h-none md:w-[390px] md:rounded-none md:border-l md:border-t-0",
        open ? "md:translate-x-0 md:translate-y-0" : "md:translate-x-full md:translate-y-0",
      ].join(" ")}
      style={{ boxShadow: open ? `0 0 80px ${rgba(c?.base ?? "#888", 0.12)}` : undefined }}
    >
      {body && c && (
        <>
          {/* colour spine */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] md:inset-y-0 md:h-auto md:w-[3px] md:left-0"
            style={{ background: `linear-gradient(${typeof window !== "undefined" && window.innerWidth >= 768 ? "180deg" : "90deg"}, ${rgba(c.base, 0)}, ${c.base}, ${rgba(c.base, 0)})` }}
          />

          <div className="dossier-scroll flex-1 overflow-y-auto px-6 pb-8 pt-6 md:px-8">
            {/* header */}
            <div className="flex items-start justify-between gap-3">
              <div
                className="font-plex-mono border px-2 py-1 text-[9px] uppercase tracking-[0.24em]"
                style={{ color: c.base, borderColor: rgba(c.base, 0.4), background: rgba(c.base, 0.08) }}
              >
                {body.kind === "star"
                  ? "Star · System Primary"
                  : (() => {
                      const n = PLANETS.findIndex((p) => p.id === body.id);
                      return n === -1 ? body.type : `Planet · No. 0${n + 1}`;
                    })()}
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
            <div key={body.id} className="animate-rise mt-7 flex items-center gap-6">
              <div className="relative shrink-0">
                <div
                  className="h-[74px] w-[74px] rounded-full md:h-[86px] md:w-[86px]"
                  style={{
                    background: `radial-gradient(circle at 32% 30%, ${c.light}, ${c.base} 52%, ${c.dark} 100%)`,
                    boxShadow: `0 0 46px ${rgba(c.base, body.kind === "star" ? 0.55 : 0.32)}, inset -7px -9px 20px rgba(0,0,0,0.5)`,
                  }}
                />
                {body.hasRings && (
                  <div
                    className="absolute left-1/2 top-1/2 h-[30px] w-[124px] -translate-x-1/2 -translate-y-1/2 rotate-[-16deg] rounded-[50%] border-2"
                    style={{ borderColor: rgba("#e3c98f", 0.65) }}
                  />
                )}
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-[26px] font-bold leading-[1.05] text-white md:text-[32px]">
                  {body.name}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#9aa7bd]">{body.blurb}</p>
              </div>
            </div>

            {/* orbital elements */}
            <div
              className="font-plex-mono mt-7 flex items-center gap-3 text-[9.5px] uppercase tracking-[0.18em]"
              style={{ color: c.base }}
            >
              <span>Orbital elements</span>
              <span className="h-px flex-1" style={{ background: rgba(c.base, 0.3) }} />
              <span className="text-[#9aa7bd]">
                {body.kind === "star"
                  ? "—"
                  : `e ${body.ecc.toFixed(3)} · i ${body.inclDeg.toFixed(1)}° · a ${body.aAU.toFixed(2)} AU`}
              </span>
            </div>

            {/* stats */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Stat label="Diameter" value={body.diameter} accent={c.light} />
              <Stat label="Dist. from Sun" value={`${body.distance} · ${body.distanceAU}`} accent={c.light} />
              <Stat label="Orbital period" value={body.orbitPeriod} accent={c.light} />
              <Stat label="Day length" value={body.dayLength} accent={c.light} />
              <Stat label="Orbital velocity" value={body.velocity} accent={c.light} />
              <Stat label="Moons" value={body.moons} accent={c.light} />
              <Stat label="Gravity" value={body.gravity} accent={c.light} />
              <Stat label="Temperature" value={body.temp} accent={c.light} />
            </div>

            {/* scale comparison */}
            {body.kind === "planet" && (
              <div className="mt-4 border border-dashed border-white/15 px-3.5 py-3">
                <div className="font-plex-mono text-[9px] uppercase tracking-[0.22em] text-[#7f8ca3]">Scale check</div>
                <div className="mt-1.5 text-[13px] text-[#c7d2e4]">
                  {body.diameterKm >= EARTH_DIAMETER_KM
                    ? `≈ ${(body.diameterKm / EARTH_DIAMETER_KM).toFixed(body.diameterKm / EARTH_DIAMETER_KM >= 10 ? 1 : 2)} × Earth's diameter`
                    : `≈ ${(body.diameterKm / EARTH_DIAMETER_KM).toFixed(2)} × Earth's diameter`}
                </div>
              </div>
            )}

            {/* field note */}
            <div className="mt-6">
              <div className="font-plex-mono text-[9px] uppercase tracking-[0.28em] text-[#7f8ca3]">Field note</div>
              <p
                className="mt-2.5 border-l-2 pl-4 text-[13.5px] leading-relaxed text-[#c7d2e4]"
                style={{ borderColor: c.base }}
              >
                {body.fact}
              </p>
            </div>
          </div>

          {/* prev / next navigation */}
          <div className="grid grid-cols-2 gap-px border-t border-white/10 bg-white/10">
            {prev && (
              <button
                onClick={() => onNav(prev.id)}
                className="group flex items-center gap-2 bg-[#070d1a] px-4 py-3.5 text-left transition hover:bg-white/[0.06]"
              >
                <ChevronLeftIcon className="h-4 w-4 shrink-0 text-[#7f8ca3] transition group-hover:-translate-x-0.5 group-hover:text-white" />
                <div className="min-w-0">
                  <div className="font-plex-mono text-[8.5px] uppercase tracking-[0.2em] text-[#67748c]">Inward</div>
                  <div className="truncate text-[13px] font-medium text-[#d5deee]">{prev.name}</div>
                </div>
              </button>
            )}
            {next && (
              <button
                onClick={() => onNav(next.id)}
                className="group flex items-center justify-end gap-2 bg-[#070d1a] px-4 py-3.5 text-right transition hover:bg-white/[0.06]"
              >
                <div className="min-w-0">
                  <div className="font-plex-mono text-[8.5px] uppercase tracking-[0.2em] text-[#67748c]">Outward</div>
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
