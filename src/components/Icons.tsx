interface IconProps {
  className?: string;
}

export function PlayIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8.5 5.9c0-1.1 1.2-1.8 2.15-1.22l10.1 6.1a1.42 1.42 0 0 1 0 2.44l-10.1 6.1c-.95.58-2.15-.1-2.15-1.22V5.9Z" />
    </svg>
  );
}

export function PauseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <rect x="6.2" y="4.6" width="3.7" height="14.8" rx="1.1" />
      <rect x="14.1" y="4.6" width="3.7" height="14.8" rx="1.1" />
    </svg>
  );
}

export function ResetIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4.5 9.5A8 8 0 1 1 4 13" />
      <path d="M4.5 4.5v5h5" />
    </svg>
  );
}

export function OrbitIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className} aria-hidden="true">
      <ellipse cx="12" cy="12" rx="9" ry="4.6" transform="rotate(-18 12 12)" />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="19.4" cy="7.4" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LabelIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="3.1" />
      <path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3" />
    </svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </svg>
  );
}

export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M14.5 5.5L8 12l6.5 6.5" />
    </svg>
  );
}

export function ChevronRightIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9.5 5.5L16 12l-6.5 6.5" />
    </svg>
  );
}

export function SunMark({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="5.4" fill="#ffc94d" />
      <circle cx="16" cy="16" r="8.6" fill="none" stroke="#ffc94d" strokeOpacity="0.4" strokeWidth="1.1" />
      <ellipse cx="16" cy="16" rx="13.4" ry="5.4" fill="none" stroke="#8fd0d4" strokeOpacity="0.55" strokeWidth="1.1" transform="rotate(-16 16 16)" />
      <circle cx="27.1" cy="11.2" r="1.7" fill="#8fd0d4" />
    </svg>
  );
}
