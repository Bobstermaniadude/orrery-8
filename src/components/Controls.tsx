import type { ReactNode } from "react";
import { FrameIcon, GridIcon, LabelIcon, MinusIcon, OrbitIcon, PauseIcon, PlayIcon, PlusIcon, ResetIcon, TrailIcon, TrueSizeIcon } from "./Icons";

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
  trueSizes: boolean;
  showGrid: boolean;
  onTogglePlay: () => void;
  onSpeed: (s: number) => void;
  onReset: () => void;
  onToggleOrbits: () => void;
  onToggleLabels: () => void;
  onToggleTrails: () => void;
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
  const { simDays } = props;
  const days = Math.floor(simDays);
  const years = (simDays / 365.25).toFixed(1);
  const date = new Date(Date.now() + simDays * 864e5)
    .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .toUpperCase();

  return (
    <div className="absolute inset-x-4 bottom-4 z-30 md:inset-x-auto md:bottom-6 md:left-6">
      <div className="flex max-w-full flex-wrap items-center gap-x-5 gap-y-3 border border-white/10 bg-[#070d1a]/85 px-4 py-3 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md md:px-5">
        {/* transport */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={props.onTogglePlay}
            aria-label={props.playing ? "Pause simulation" : "Play simulation"}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffb547] text-[#241503] shadow-[0_0_26px_rgba(255,181,71,0.35)] transition hover:bg-[#ffc66b] hover:shadow-[0_0_34px_rgba(255,181,71,0.5)] active:scale-90"
          >
            {props.playing ? <PauseIcon className="h-[18px] w-[18px]" /> : <PlayIcon className="ml-0.5 h-[18px] w-[18px]" />}
          </button>
          <button
            onClick={props.onReset}
            aria-label="Reset simulation clock"
            title="Reset clock to day 0"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#aab6cc] transition hover:border-white/40 hover:text-white active:scale-90"
          >
            <ResetIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="hidden h-8 w-px bg-white/10 sm:block" />

        {/* speed */}
        <div className="flex items-center gap-2.5">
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

        <div className="hidden h-8 w-px bg-white/10 sm:block" />

        {/* mission clock */}
        <div className="font-plex-mono">
          <div className="text-[13px] font-medium tabular-nums text-[#e8eef7]">
            DAY {days.toLocaleString("en-US")} <span className="text-[#7f8ca3]">· {date}</span>
          </div>
          <div className="mt-0.5 text-[9.5px] tabular-nums tracking-wide text-[#7f8ca3]">
            ≈ {years} EARTH YR · 1S ≈ {BASE_DAYS_PER_SECOND * props.speed} D
          </div>
        </div>

        <div className="hidden h-8 w-px bg-white/10 lg:block" />

        {/* zoom + view */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={props.onZoomOut}
            aria-label="Zoom out"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-[#aab6cc] transition hover:border-white/30 hover:text-white active:scale-90"
          >
            <MinusIcon className="h-3.5 w-3.5" />
          </button>
          <span className="font-plex-mono w-11 text-center text-[10px] tabular-nums text-[#aab6cc]">
            {Math.round(props.zoom * 100)}%
          </span>
          <button
            onClick={props.onZoomIn}
            aria-label="Zoom in"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-[#aab6cc] transition hover:border-white/30 hover:text-white active:scale-90"
          >
            <PlusIcon className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={props.onViewReset}
            aria-label="Reset camera view"
            title="Reset camera"
            className="ml-1 flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-[#aab6cc] transition hover:border-white/30 hover:text-white active:scale-90"
          >
            <FrameIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="hidden h-8 w-px bg-white/10 lg:block" />

        {/* view toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <Toggle on={props.showOrbits} label="Orbits" icon={<OrbitIcon className="h-3.5 w-3.5" />} onClick={props.onToggleOrbits} />
          <Toggle on={props.showLabels} label="Labels" icon={<LabelIcon className="h-3.5 w-3.5" />} onClick={props.onToggleLabels} />
          <Toggle on={props.showTrails} label="Trails" icon={<TrailIcon className="h-3.5 w-3.5" />} onClick={props.onToggleTrails} />
          <Toggle
            on={props.trueSizes}
            label="True sizes"
            title="Show planets at their true relative sizes (Sun kept enlarged for visibility)"
            icon={<TrueSizeIcon className="h-3.5 w-3.5" />}
            onClick={props.onToggleTrueSizes}
          />
          <Toggle on={props.showGrid} label="AU grid" icon={<GridIcon className="h-3.5 w-3.5" />} onClick={props.onToggleGrid} />
        </div>
      </div>
    </div>
  );
}
