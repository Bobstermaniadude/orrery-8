import { LabelIcon, OrbitIcon, PauseIcon, PlayIcon, ResetIcon } from "./Icons";

const SPEEDS = [0.5, 1, 2, 5, 10];
export const BASE_DAYS_PER_SECOND = 8;

interface ControlsProps {
  playing: boolean;
  speed: number;
  simDays: number;
  showOrbits: boolean;
  showLabels: boolean;
  onTogglePlay: () => void;
  onSpeed: (s: number) => void;
  onReset: () => void;
  onToggleOrbits: () => void;
  onToggleLabels: () => void;
}

export default function Controls({
  playing,
  speed,
  simDays,
  showOrbits,
  showLabels,
  onTogglePlay,
  onSpeed,
  onReset,
  onToggleOrbits,
  onToggleLabels,
}: ControlsProps) {
  const days = Math.floor(simDays);
  const years = (simDays / 365.25).toFixed(1);

  return (
    <div className="absolute inset-x-4 bottom-4 z-30 md:inset-x-auto md:bottom-6 md:left-6">
      <div className="flex max-w-full flex-wrap items-center gap-x-5 gap-y-3 border border-white/10 bg-[#070d1a]/85 px-4 py-3 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md md:px-5">
        {/* transport */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onTogglePlay}
            aria-label={playing ? "Pause simulation" : "Play simulation"}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffb547] text-[#241503] shadow-[0_0_26px_rgba(255,181,71,0.35)] transition hover:bg-[#ffc66b] hover:shadow-[0_0_34px_rgba(255,181,71,0.5)] active:scale-90"
          >
            {playing ? <PauseIcon className="h-[18px] w-[18px]" /> : <PlayIcon className="ml-0.5 h-[18px] w-[18px]" />}
          </button>
          <button
            onClick={onReset}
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
                onClick={() => onSpeed(s)}
                aria-pressed={speed === s}
                className={[
                  "font-plex-mono px-2.5 py-1.5 text-[11px] transition",
                  speed === s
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
            DAY {days.toLocaleString("en-US")}
          </div>
          <div className="mt-0.5 text-[9.5px] tabular-nums tracking-wide text-[#7f8ca3]">
            ≈ {years} EARTH YR · 1S ≈ {BASE_DAYS_PER_SECOND * speed} D
          </div>
        </div>

        <div className="hidden h-8 w-px bg-white/10 lg:block" />

        {/* view toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleOrbits}
            aria-pressed={showOrbits}
            className={[
              "flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-plex-mono text-[10px] uppercase tracking-[0.16em] transition active:scale-95",
              showOrbits
                ? "border-[#8fd0d4]/40 bg-[#8fd0d4]/10 text-[#aee4e7]"
                : "border-white/10 text-[#8b98ad] hover:border-white/25 hover:text-white",
            ].join(" ")}
          >
            <OrbitIcon className="h-3.5 w-3.5" />
            Orbits
          </button>
          <button
            onClick={onToggleLabels}
            aria-pressed={showLabels}
            className={[
              "flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-plex-mono text-[10px] uppercase tracking-[0.16em] transition active:scale-95",
              showLabels
                ? "border-[#8fd0d4]/40 bg-[#8fd0d4]/10 text-[#aee4e7]"
                : "border-white/10 text-[#8b98ad] hover:border-white/25 hover:text-white",
            ].join(" ")}
          >
            <LabelIcon className="h-3.5 w-3.5" />
            Labels
          </button>
        </div>
      </div>
    </div>
  );
}
