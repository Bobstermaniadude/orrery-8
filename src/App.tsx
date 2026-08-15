import { useCallback, useEffect, useState } from "react";
import Controls from "./components/Controls";
import InfoPanel from "./components/InfoPanel";
import Orrery from "./components/Orrery";
import { SunMark } from "./components/Icons";
import { BODIES, INDEX_BODIES } from "./data/planets";

const NOISE =
  "image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E";

interface ViewCommand {
  kind: "in" | "out" | "reset";
  id: number;
}

function CornerTicks() {
  const base = "pointer-events-none fixed z-20 h-5 w-5 border-[#8b98ad]/35";
  return (
    <>
      <div className="pointer-events-none fixed inset-3 z-20 border border-white/[0.05]" />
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
  const [trueSizes, setTrueSizes] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [simDays, setSimDays] = useState(0);
  const [liveAU, setLiveAU] = useState<number | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const [viewCommand, setViewCommand] = useState<ViewCommand | null>(null);

  const selected = BODIES.find((b) => b.id === selectedId) ?? null;
  const active = BODIES.find((b) => b.id === (hoveredId ?? selectedId)) ?? null;
  const idx = selected ? BODIES.indexOf(selected) : -1;
  const prev = idx > 0 ? BODIES[idx - 1] : null;
  const next = idx >= 0 && idx < BODIES.length - 1 ? BODIES[idx + 1] : null;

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
        setSelectedId((cur) => {
          const i = BODIES.findIndex((b) => b.id === cur);
          if (i === -1) return BODIES[0].id;
          const n = e.key === "ArrowRight" ? (i + 1) % BODIES.length : (i - 1 + BODIES.length) % BODIES.length;
          return BODIES[n].id;
        });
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
      <header className="pointer-events-none absolute left-6 top-6 z-30 md:left-8 md:top-7">
        <div className="flex items-center gap-3.5">
          <SunMark className="h-9 w-9 animate-scan md:h-10 md:w-10" />
          <div>
            <h1 className="font-display text-[19px] font-bold leading-none tracking-[0.14em] text-white md:text-[24px]">
              ORRERY<span className="text-[#ffb547]">·8</span>
            </h1>
            <p className="font-plex-mono mt-1.5 text-[9px] uppercase tracking-[0.32em] text-[#7f8ca3]">
              Interactive Solar System
            </p>
          </div>
        </div>
        <div className="font-plex-mono mt-5 flex items-center gap-2.5 text-[9.5px] uppercase tracking-[0.26em] text-[#93a1b8]">
          <span
            className={active ? "h-1.5 w-1.5 rounded-full" : "animate-pulse-soft h-1.5 w-1.5 rounded-full bg-[#8b98ad]"}
            style={active ? { background: active.colors.base, boxShadow: `0 0 10px ${active.colors.base}` } : undefined}
          />
          {active ? (
            <span>
              {hoveredId ? "Locking" : "Tracking"} · <span style={{ color: active.colors.light }}>{active.name}</span>
              {selected && selected.kind === "planet" && liveAU !== null && (
                <span className="text-[#7f8ca3]"> · r {liveAU.toFixed(2)} AU</span>
              )}
            </span>
          ) : (
            <span>Scanning — select a body</span>
          )}
        </div>
      </header>

      {/* ---- body index chips ------------------------------------------- */}
      <nav
        aria-label="Celestial bodies"
        className="absolute right-6 top-6 z-30 flex max-w-[52vw] flex-wrap justify-end gap-1.5 md:right-8 md:top-7 md:max-w-[44vw]"
      >
        {INDEX_BODIES.map((b) => {
          const isSel = selectedId === b.id;
          const isHov = hoveredId === b.id;
          return (
            <button
              key={b.id}
              onClick={() => setSelectedId(isSel ? null : b.id)}
              onMouseEnter={() => setHoveredId(b.id)}
              onMouseLeave={() => setHoveredId((h) => (h === b.id ? null : h))}
              aria-pressed={isSel}
              title={`${b.name} — ${b.distanceAU} from the Sun`}
              className={[
                "flex items-center gap-1.5 border px-2 py-1 transition-all duration-200",
                isSel
                  ? "border-white/30 bg-white/[0.08]"
                  : isHov
                    ? "border-white/20 bg-white/[0.05]"
                    : "border-white/[0.08] bg-[#070d1a]/60 hover:border-white/20",
              ].join(" ")}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  background: b.colors.base,
                  boxShadow: isSel || isHov ? `0 0 8px ${b.colors.base}` : "none",
                }}
              />
              <span
                className={[
                  "font-plex-mono hidden text-[9px] uppercase tracking-[0.18em] sm:inline",
                  isSel ? "text-white" : "text-[#8b98ad]",
                ].join(" ")}
              >
                {b.name}
              </span>
            </button>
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
        trueSizes={trueSizes}
        showGrid={showGrid}
        onTogglePlay={() => setPlaying((p) => !p)}
        onSpeed={setSpeed}
        onReset={handleReset}
        onToggleOrbits={() => setShowOrbits((v) => !v)}
        onToggleLabels={() => setShowLabels((v) => !v)}
        onToggleTrails={() => setShowTrails((v) => !v)}
        onToggleTrueSizes={() => setTrueSizes((v) => !v)}
        onToggleGrid={() => setShowGrid((v) => !v)}
        onZoomIn={() => sendView("in")}
        onZoomOut={() => sendView("out")}
        onViewReset={() => sendView("reset")}
      />

      {/* ---- hint line --------------------------------------------------- */}
      <div className="font-plex-mono pointer-events-none absolute bottom-6 right-8 z-30 hidden text-right text-[9px] uppercase leading-relaxed tracking-[0.22em] text-[#5f6b82] lg:block">
        Drag rotate · Scroll zoom · Right-drag pan
        <br />
        Space pause · ← → travel · Click a world for its dossier
      </div>

      {/* ---- grain -------------------------------------------------------- */}
      <div
        className="pointer-events-none fixed inset-0 z-40 opacity-[0.05]"
        style={{ backgroundImage: `url("${NOISE}")` }}
      />

      {/* ---- dossier panel ------------------------------------------------- */}
      <InfoPanel
        body={selected}
        prev={prev}
        next={next}
        onClose={() => setSelectedId(null)}
        onNav={(id) => setSelectedId(id)}
      />
    </div>
  );
}
