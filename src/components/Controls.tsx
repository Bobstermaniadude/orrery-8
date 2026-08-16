import { useState } from "react";
import type { ReactNode } from "react";
import {
  ChevronUpIcon,
  FrameIcon,
  GridIcon,
  LabelIcon,
  MinusIcon,
  MoonIcon,
  OrbitIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  ResetIcon,
  TrailIcon,
  TrueSizeIcon,
} from "./Icons";

const SPEEDS = [0.5, 1, 2, 5, 10, 25];
export const BASE_DAYS_PER_SECOND = 8;

interface ControlsProps {
  playing: boolean;
  speed: number;
  simDays: number;
  zoom: number;
  showOrbits: boolean;
  showLabels: boolean;
  showTrails: boolean;
  showMoons: boolean;
  trueSizes: boolean;
  showGrid: boolean;
  onTogglePlay: () => void;
  onSpeed: (s: number) => void;
  onReset: () => void;
  onToggleOrbits: () => void;
  onToggleLabels: () => void;
  onToggleTrails: () => void;
  onToggleMoons: () => void;
  onToggleTrueSizes: () => void;
  onToggleGrid: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onViewReset: () => void;
}

function Toggle({
  on,
  label,
  icon,
  title,
  onClick,
}: {
  on: boolean;
  label: string;
  icon: ReactNode;
  title?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      title={title}
      className={[
        "flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-plex-mono text-[10px] uppercase tracking-[0.16em] transition active:scale-95",
        on
          ? "border-[#8fd0d4]/40 bg-[#8fd0d4]/10 text-[#aee4e7]"
          : "border-white/10 text-[#8b98ad] hover:border-white/25 hover:text-white",
      ].join(" ")}
    >
      {icon}
      {label}
    </button>
  );
}

export default function Controls(props: ControlsProps) {
  const [mobileView, setMobileView] = useState(false);
  const days = Math.floor(props.simDays);
  const years = (props.simDays / 365.25).toFixed(1);
  const date = new Date(Date.now() + props.simDays * 864e5)
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .toUpperCase();

  const cycleSpeed = () => {
    const i = SPEEDS.indexOf(props.speed);
    props.onSpeed(SPEEDS[(i + 1) % SPEEDS.length]);
  };

  const toggles = (
    <>
      <Toggle on={props.showOrbits} label="Orbits" icon={<OrbitIcon className="h-3.5 w-3.5" />} onClick={props.onToggleOrbits} />
      <Toggle on={props.showLabels} label="Labels" icon={<LabelIcon className="h-3.5 w-3.5" />} onClick={props.onToggleLabels} />
      <Toggle on={props.showTrails} label="Trails" icon={<TrailIcon className="h-3.5 w-3.5" />} onClick={props.onToggleTrails} />
      <Toggle
        on={props.showMoons}
        label="Moons"
        title="Show the major moons orbiting each planet"
        icon={<MoonIcon className="h-3.5 w-3.5" />}
        onClick={props.onToggleMoons}
      />
      <Toggle
        on={props.trueSizes}
        label="True sizes"
        title="Show planets at their true relative sizes (Sun kept enlarged for visibility)"
        icon={<TrueSizeIcon className="h-3.5 w-3.5" />}
        onClick={props.onToggleTrueSizes}
      />
      <Toggle on={props.showGrid} label="AU grid" icon={<GridIcon className="h-3.5 w-3.5" />} onClick={props.onToggleGrid} />
    </>
  );

  return (
    <div className="absolute inset-x-0 bottom-0 z-30 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-6 md:left-6 md:pb-0">
      {/* mobile: expandable view-toggles drawer */}
      <div className={`mx-3 overflow-hidden transition-all duration-300 md:hidden ${mobileView ? "mb-2 max-h-44" : "max-h-0"}`}>
        <div className="flex flex-wrap justify-center gap-2 border border-white/10 bg-[#070d1a]/95 px-3 py-3 shadow-[0_-12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
          {toggles}
        </div>
      </div>

      <div className="mx-3 flex items-center gap-2 rounded-lg border border-white/10 bg-[#070d1a]/90 px-2.5 py-2 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md md:mx-0 md:flex-wrap md:gap-x-4 md:gap-y-3 md:rounded-none md:px-5 md:py-3">
        {/* transport */}
        <div className="flex items-center gap-1.5 md:gap-2.5">
          <button
            onClick={props.onTogglePlay}
            aria-label={props.playing ? "Pause simulation" : "Play simulation"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ffb547] text-[#241503] shadow-[0_0_26px_rgba(255,181,71,0.35)] transition hover:bg-[#ffc66b] active:scale-90 md:h-11 md:w-11"
          >
            {props.playing ? <PauseIcon className="h-[17px] w-[17px]" /> : <PlayIcon className="ml-0.5 h-[17px] w-[17px]" />}
          </button>
          <button
            onClick={props.onReset}
            aria-label="Reset simulation clock"
            title="Reset clock to day 0"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#aab6cc] transition hover:border-white/40 hover:text-white active:scale-90 md:flex"
          >
            <ResetIcon className="h-4 w-4" />
          </button>
        </div>

        {/* speed — tap-to-cycle on mobile, chip row on desktop */}
        <button
          onClick={cycleSpeed}
          aria-label={`Simulation speed ${props.speed}×, tap to change`}
          title="Tap to cycle speed"
          className="font-plex-mono shrink-0 rounded-md border border-[#ffb547]/30 bg-[#ffb547]/10 px-2 py-1.5 text-[12px] font-medium text-[#ffb547] active:scale-95 md:hidden"
        >
          {props.speed}×
        </button>
        <div className="hidden items-center gap-2.5 md:flex">
          <span className="font-plex-mono text-[9px] uppercase tracking-[0.24em] text-[#67748c]">Speed</span>
          <div className="flex overflow-hidden rounded-md border border-white/10">
            {SPEEDS.map((s) => (
              <button
                key={s}
                onClick={() => props.onSpeed(s)}
                aria-pressed={props.speed === s}
                className={[
                  "font-plex-mono px-2 py-1.5 text-[11px] transition sm:px-2.5",
                  props.speed === s
                    ? "bg-[#ffb547]/15 text-[#ffb547] shadow-[inset_0_-2px_0_#ffb547]"
                    : "text-[#8b98ad] hover:bg-white/[0.05] hover:text-white",
                ].join(" ")}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>

        {/* mission clock */}
        <div className="font-plex-mono min-w-0 flex-1 md:flex-none">
          <div className="truncate text-[11px] font-medium tabular-nums text-[#e8eef7] md:text-[13px]">
            DAY {days.toLocaleString("en-US")} <span className="hidden text-[#7f8ca3] sm:inline">· {date}</span>
          </div>
          <div className="mt-0.5 hidden text-[9.5px] tabular-nums tracking-wide text-[#7f8ca3] md:block">
            ≈ {years} EARTH YR · 1S ≈ {BASE_DAYS_PER_SECOND * props.speed} D
          </div>
        </div>

        {/* zoom */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={props.onZoomOut}
            aria-label="Zoom out"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-[#aab6cc] transition hover:border-white/30 hover:text-white active:scale-90"
          >
            <MinusIcon className="h-3.5 w-3.5" />
          </button>
          <span className="font-plex-mono hidden w-10 text-center text-[10px] tabular-nums text-[#aab6cc] sm:block">
            {Math.round(props.zoom * 100)}%
          </span>
          <button
            onClick={props.onZoomIn}
            aria-label="Zoom in"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-[#aab6cc] transition hover:border-white/30 hover:text-white active:scale-90"
          >
            <PlusIcon className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={props.onViewReset}
            aria-label="Reset camera view"
            title="Reset camera"
            className="hidden h-8 w-8 items-center justify-center rounded-md border border-white/10 text-[#aab6cc] transition hover:border-white/30 hover:text-white active:scale-90 sm:flex"
          >
            <FrameIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* mobile: view toggles trigger */}
        <button
          onClick={() => setMobileView((v) => !v)}
          aria-expanded={mobileView}
          aria-label="Toggle view options"
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition active:scale-90 md:hidden ${
            mobileView ? "border-[#8fd0d4]/40 bg-[#8fd0d4]/10 text-[#aee4e7]" : "border-white/10 text-[#aab6cc]"
          }`}
        >
          <ChevronUpIcon className={`h-4 w-4 transition-transform duration-300 ${mobileView ? "rotate-180" : ""}`} />
        </button>

        {/* desktop: inline toggles */}
        <div className="hidden flex-wrap items-center gap-2 md:flex">{toggles}</div>
      </div>
    </div>
  );
}
