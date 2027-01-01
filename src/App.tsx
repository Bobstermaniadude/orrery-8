import { useCallback, useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import Controls from "./components/Controls";
import InfoPanel from "./components/InfoPanel";
import Orrery from "./components/Orrery";
import BugReport from "./components/BugReport";
import { BugIcon, SunMark } from "./components/Icons";
import { BODIES } from "./data/planets";
import { CHIP_INDEX, entityNeighbors, findEntity, isBody, isProbe, stepEntity } from "./data/entities";
import { probeRAU } from "./data/probes";

const NOISE =
  "image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E";

interface ViewCommand {
  kind: "in" | "out" | "reset";
  id: number;
}

function CornerTicks() {
  const base = "pointer-events-none fixed z-20 hidden h-5 w-5 border-[#8b98ad]/35 md:block";
  return (
    <>
      <div className="pointer-events-none fixed inset-3 z-20 hidden border border-white/[0.05] md:block" />
      <div className={`${base} left-3 top-3 border-l border-t`} />
      <div className={`${base} right-3 top-3 border-r border-t`} />
      <div className={`${base} bottom-3 left-3 border-b border-l`} />
      <div className={`${base} bottom-3 right-3 border-b border-r`} />
    </>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showTrails, setShowTrails] = useState(true);
  const [showMoons, setShowMoons] = useState(true);
  const [trueSizes, setTrueSizes] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [simDays, setSimDays] = useState(0);
  const [liveAU, setLiveAU] = useState<number | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const [viewCommand, setViewCommand] = useState<ViewCommand | null>(null);
  const [bugOpen, setBugOpen] = useState(false);

  const selected = findEntity(selectedId);
  const active = findEntity(hoveredId ?? selectedId);
  const { prev, next } = selected ? entityNeighbors(selected) : { prev: null, next: null };

  const handleSelect = useCallback((id: string | null) => setSelectedId(id), []);
  const handleHover = useCallback((id: string | null) => setHoveredId(id), []);
  const handleTime = useCallback((d: number, rAU: number | null) => {
    setSimDays(d);
    setLiveAU(rAU);
  }, []);
  const handleZoom = useCallback((z: number) => setZoom(z), []);
  const handleReset = useCallback(() => {
    setResetToken((t) => t + 1);
  }, []);
  const sendView = useCallback((kind: ViewCommand["kind"]) => {
    setViewCommand((v) => ({ kind, id: (v?.id ?? 0) + 1 }));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        const el = e.target as HTMLElement | null;
        if (el && (el.tagName === "BUTTON" || el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        setSelectedId((cur) => stepEntity(cur, e.key === "ArrowRight" ? 1 : -1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-[#04070f] text-[#e8eef7]">
      {/* ---- layered ambient background -------------------------------- */}
      <div className="absolute inset-0 z-0">
        <div
          className="animate-nebula absolute inset-0"
          style={{
            background:
              "radial-gradient(58% 46% at 16% 22%, rgba(45,212,191,0.075), transparent 70%)," +
              "radial-gradient(52% 44% at 84% 78%, rgba(251,146,60,0.06), transparent 72%)," +
              "radial-gradient(70% 60% at 55% 50%, rgba(63,105,180,0.085), transparent 75%)," +
              "radial-gradient(120% 120% at 50% 50%, transparent 55%, rgba(2,4,10,0.9) 100%)",
          }}
        />
      </div>

      {/* ---- the orrery ------------------------------------------------ */}
      <Orrery
        bodies={BODIES}
        selectedId={selectedId}
        playing={playing}
        speed={speed}
        showOrbits={showOrbits}
        showLabels={showLabels}
        showTrails={showTrails}
        showMoons={showMoons}
        trueSizes={trueSizes}
        showGrid={showGrid}
        resetToken={resetToken}
        viewCommand={viewCommand}
        onSelect={handleSelect}
        onHover={handleHover}
        onTime={handleTime}
        onZoom={handleZoom}
      />

      <CornerTicks />

      {/* ---- mission header -------------------------------------------- */}
      <header className="pointer-events-none absolute left-4 top-4 z-30 md:left-8 md:top-7">
        <div className="flex items-center gap-3 md:gap-3.5">
          <SunMark className="h-8 w-8 animate-scan md:h-10 md:w-10" />
          <div>
            <h1 className="font-display text-[16px] font-bold leading-none tracking-[0.14em] text-white md:text-[24px]">
              ORRERY<span className="text-[#ffb547]">·8</span>
            </h1>
            <p className="font-plex-mono mt-1 text-[8px] uppercase tracking-[0.26em] text-[#7f8ca3] md:mt-1.5 md:text-[9px] md:tracking-[0.32em]">
              Interactive Solar System
            </p>
          </div>
        </div>

        {/* live tracking readout */}
        <div className="font-plex-mono mt-3 flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-[#93a1b8] md:mt-5 md:gap-2.5 md:text-[9.5px] md:tracking-[0.26em]">
          <span
            className={active ? "h-1.5 w-1.5 shrink-0 rounded-full" : "animate-pulse-soft h-1.5 w-1.5 shrink-0 rounded-full bg-[#8b98ad]"}
            style={active ? { background: active.colors.base, boxShadow: `0 0 10px ${active.colors.base}` } : undefined}
          />
          {active ? (
            <span className="truncate">
              {hoveredId ? "Locking" : "Tracking"} · <span style={{ color: active.colors.light }}>{active.name}</span>
              {selected && isBody(selected) && selected.kind === "planet" && liveAU !== null && (
                <span className="text-[#7f8ca3]"> · r {liveAU.toFixed(2)} AU</span>
              )}
              {isProbe(active) && (
                <span className="text-[#7f8ca3]">
                  {" "}
                  · {probeRAU(active, simDays).toFixed(active.bound ? 2 : 1)} AU {active.bound ? "from Sun" : "out"}
                </span>
              )}
            </span>
          ) : (
            <span>Scanning — select a body</span>
          )}
        </div>

        {/* desktop: bug report link */}
        <button
          onClick={() => setBugOpen(true)}
          className="font-plex-mono pointer-events-auto mt-4 hidden items-center gap-2 border border-white/10 bg-[#070d1a]/60 px-3 py-1.5 text-[9px] uppercase tracking-[0.22em] text-[#8b98ad] transition hover:border-[#ffb547]/40 hover:text-[#ffb547] md:flex"
        >
          <BugIcon className="h-3.5 w-3.5" />
          Report a bug
        </button>
      </header>

      {/* mobile: floating bug button */}
      <button
        onClick={() => setBugOpen(true)}
        aria-label="Report a bug"
        className="absolute right-4 top-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#070d1a]/80 text-[#aab6cc] backdrop-blur-sm transition hover:text-[#ffb547] active:scale-90 md:hidden"
      >
        <BugIcon className="h-4 w-4" />
      </button>

      {/* ---- body index chips ------------------------------------------- */}
      <nav
        aria-label="Celestial bodies"
        className={[
          "absolute z-30",
          // mobile: scrollable strip under the header
          "no-scrollbar inset-x-0 top-[82px] flex gap-1.5 overflow-x-auto px-4 pb-1",
          // desktop: wrapping grid, top right
          "md:inset-x-auto md:left-auto md:right-8 md:top-7 md:max-w-[44vw] md:flex-wrap md:justify-end md:overflow-visible md:px-0 md:pb-0",
        ].join(" ")}
      >
        {CHIP_INDEX.map((e, i) => {
          const isSel = selectedId === e.id;
          const isHov = hoveredId === e.id;
          const prev = CHIP_INDEX[i - 1];
          /* thin dividers: where a planet's moons begin, before the comet, before the spacecraft */
          const groupBreak =
            (e.kind === "moon" && (prev == null || prev.kind !== "moon" || prev.parentId !== e.parentId)) ||
            e.id === "halley" ||
            (e.kind === "probe" && prev?.kind !== "probe");
          return (
            <span key={e.id} className="flex shrink-0 items-center md:contents">
              {groupBreak && <span className="mr-1 h-3 w-px shrink-0 bg-white/15 md:mx-0.5" />}
              <button
                onClick={() => setSelectedId(isSel ? null : e.id)}
                onMouseEnter={() => setHoveredId(e.id)}
                onMouseLeave={() => setHoveredId((h) => (h === e.id ? null : h))}
                aria-pressed={isSel}
                title={
                  e.kind === "moon"
                    ? `${e.name} — moon of ${e.parentName}`
                    : isBody(e)
                      ? `${e.name} — ${e.distanceAU} from the Sun`
                      : e.name
                }
                className={[
                  "flex shrink-0 items-center gap-1.5 border px-2 py-1 transition-all duration-200 md:shrink",
                  isSel
                    ? "border-white/30 bg-white/[0.08]"
                    : isHov
                      ? "border-white/20 bg-white/[0.05]"
                      : "border-white/[0.08] bg-[#070d1a]/60 hover:border-white/20",
                ].join(" ")}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    background: e.colors.base,
                    boxShadow: isSel || isHov ? `0 0 8px ${e.colors.base}` : "none",
                  }}
                />
                <span
                  className={[
                    "font-plex-mono whitespace-nowrap text-[9px] uppercase tracking-[0.18em]",
                    isSel ? "text-white" : "text-[#8b98ad]",
                  ].join(" ")}
                >
                  {e.name}
                </span>
              </button>
            </span>
          );
        })}
      </nav>

      {/* ---- transport console ------------------------------------------ */}
      <Controls
        playing={playing}
        speed={speed}
        simDays={simDays}
        zoom={zoom}
        showOrbits={showOrbits}
        showLabels={showLabels}
        showTrails={showTrails}
        showMoons={showMoons}
        trueSizes={trueSizes}
        showGrid={showGrid}
        onTogglePlay={() => setPlaying((p) => !p)}
        onSpeed={setSpeed}
        onReset={handleReset}
        onToggleOrbits={() => setShowOrbits((v) => !v)}
        onToggleLabels={() => setShowLabels((v) => !v)}
        onToggleTrails={() => setShowTrails((v) => !v)}
        onToggleMoons={() => setShowMoons((v) => !v)}
        onToggleTrueSizes={() => setTrueSizes((v) => !v)}
        onToggleGrid={() => setShowGrid((v) => !v)}
        onZoomIn={() => sendView("in")}
        onZoomOut={() => sendView("out")}
        onViewReset={() => sendView("reset")}
      />

      {/* ---- hint line (desktop) ----------------------------------------- */}
      <div className="font-plex-mono pointer-events-none absolute bottom-6 right-8 z-30 hidden text-right text-[9px] uppercase leading-relaxed tracking-[0.22em] text-[#5f6b82] lg:block">
        Drag rotate · Scroll zoom · Right-drag pan
        <br />
        Space pause · ← → travel · Click a world, moon or belt for its dossier
      </div>

      {/* ---- grain -------------------------------------------------------- */}
      <div
        className="pointer-events-none fixed inset-0 z-40 opacity-[0.05]"
        style={{ backgroundImage: `url("${NOISE}")` }}
      />

      {/* ---- dossier panel ------------------------------------------------- */}
      <InfoPanel
        entity={selected}
        prev={prev}
        next={next}
        simDays={simDays}
        onClose={() => setSelectedId(null)}
        onNav={(id) => setSelectedId(id)}
      />

      {/* ---- bug report modal ---------------------------------------------- */}
      <BugReport
        open={bugOpen}
        onClose={() => setBugOpen(false)}
        simDays={simDays}
        speed={speed}
        selectedName={selected?.name ?? null}
      />

      {/* ---- vercel web analytics ------------------------------------------ */}
      <Analytics />
    </div>
  );
}
