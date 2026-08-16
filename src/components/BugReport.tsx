import { useEffect, useMemo, useState } from "react";
import { BugIcon, CloseIcon } from "./Icons";

/**
 * ── HOW BUG REPORTS REACH YOU ──────────────────────────────────────────────
 * Paste a form endpoint below and submissions will be POSTed there as JSON.
 * Free options that deliver straight to your inbox, no backend required:
 *
 *   • FormSubmit   →  "https://formsubmit.co/ajax/YOUR@EMAIL.com"
 *                     (free, sends you an activation email on first report)
 *   • Formspree    →  "https://formspree.io/f/YOUR_FORM_ID"
 *   • Your own API →  any Resend / nodemailer route you already run
 *
 * While it is empty, the reporter composes a pre-filled email draft via the
 * visitor's mail client instead, so the feature always works.
 * ───────────────────────────────────────────────────────────────────────────
 */
const REPORT_ENDPOINT = "https://formsubmit.co/ajax/testemail3475@gmail.com";
const REPORT_INBOX = "testemail3475@gmail.com"; // used for the mailto draft fallback

const SEVERITIES = ["Low", "Medium", "High", "Critical"] as const;
const CATEGORIES = ["Visual glitch", "Incorrect data", "Controls / camera", "Performance", "Crash", "Feature idea", "Other"];

interface BugReportProps {
  open: boolean;
  onClose: () => void;
  simDays: number;
  speed: number;
  selectedName: string | null;
}

type Status = "idle" | "sending" | "sent" | "error";

export default function BugReport({ open, onClose, simDays, speed, selectedName }: BugReportProps) {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [severity, setSeverity] = useState<(typeof SEVERITIES)[number]>("Medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [showDiag, setShowDiag] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (open) {
      setStatus("idle");
      setTitle("");
      setDescription("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const diagnostics = useMemo(() => {
    const ua = navigator.userAgent;
    let device = "Desktop";
    if (/iPhone|iPad/.test(ua)) device = "iOS device";
    else if (/Android/.test(ua)) device = "Android device";
    else if (/Mobi/.test(ua)) device = "Mobile";
    return {
      app: "Orrery·8 — Interactive Solar System",
      reportedAt: new Date().toISOString(),
      device,
      screen: `${window.screen.width}×${window.screen.height} @${window.devicePixelRatio || 1}x`,
      viewport: `${window.innerWidth}×${window.innerHeight}`,
      browser: ua,
      language: navigator.language,
      simDay: Math.floor(simDays),
      simSpeed: `${speed}×`,
      selectedBody: selectedName ?? "—",
    };
  }, [simDays, speed, selectedName]);

  const diagText = Object.entries(diagnostics)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  const canSubmit = title.trim().length >= 4 && description.trim().length >= 10;

  const submit = async () => {
    if (!canSubmit || status === "sending") return;
    const payload = {
      _subject: `[Orrery·8] ${severity} — ${title.trim()}`,
      category,
      severity,
      title: title.trim(),
      description: description.trim(),
      replyTo: email.trim() || "not provided",
      diagnostics: diagText,
    };

    if (REPORT_ENDPOINT) {
      setStatus("sending");
      try {
        const res = await fetch(REPORT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setStatus("sent");
      } catch {
        setStatus("error");
      }
      return;
    }

    // Fallback: open the visitor's mail client with a fully pre-filled draft
    const subject = encodeURIComponent(payload._subject);
    const bodyLines = [
      `CATEGORY: ${category}`,
      `SEVERITY: ${severity}`,
      `REPLY-TO: ${payload.replyTo}`,
      "",
      "WHAT HAPPENED",
      description.trim(),
      "",
      "DIAGNOSTICS",
      diagText,
    ];
    window.location.href = `mailto:${REPORT_INBOX}?subject=${subject}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
    setStatus("sent");
  };

  const inputCls =
    "w-full border border-white/12 bg-white/[0.04] px-3 py-2.5 text-[13px] text-[#e8eef7] placeholder-[#5c687e] outline-none transition focus:border-[#ffb547]/60 focus:bg-white/[0.06]";

  return (
    <>
      <div
        className={`fixed inset-0 z-[60] bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Report a bug"
        className={`fixed inset-0 z-[70] flex items-end justify-center p-0 transition-all duration-300 sm:items-center sm:p-6 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <div
          className={`relative flex max-h-[92vh] w-full max-w-[540px] flex-col overflow-hidden rounded-t-xl border border-white/12 bg-[#070d1a] shadow-[0_40px_120px_rgba(0,0,0,0.7)] transition-transform duration-300 sm:rounded-lg ${open ? "translate-y-0" : "translate-y-8"}`}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px]" style={{ background: "linear-gradient(90deg, transparent, #ffb547, transparent)" }} />

          {/* header */}
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-3">
              <BugIcon className="h-5 w-5 text-[#ffb547]" />
              <div>
                <h3 className="font-display text-[15px] font-bold tracking-[0.1em] text-white">TRANSMIT BUG REPORT</h3>
                <p className="font-plex-mono mt-0.5 text-[8.5px] uppercase tracking-[0.26em] text-[#7f8ca3]">
                  {REPORT_ENDPOINT ? "Secure uplink · auto-diagnostics attached" : "Opens a pre-filled email draft"}
                </p>
              </div>
            </div>
            <button onClick={onClose} aria-label="Close" className="p-1.5 text-[#7f8ca3] transition hover:text-white">
              <CloseIcon className="h-[18px] w-[18px]" />
            </button>
          </div>

          {status === "sent" ? (
            /* ---- success state ---- */
            <div className="flex flex-col items-center px-8 py-14 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#7ee2a8]/40 bg-[#7ee2a8]/10">
                <svg viewBox="0 0 24 24" fill="none" stroke="#7ee2a8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </div>
              <h4 className="font-display mt-5 text-[16px] font-bold tracking-[0.12em] text-white">REPORT TRANSMITTED</h4>
              <p className="mt-2 max-w-[340px] text-[13px] leading-relaxed text-[#9aa7bd]">
                Thank you, commander. Your report{REPORT_ENDPOINT ? " is on its way to mission control." : " draft is ready in your mail app — just press send."}
              </p>
              <button
                onClick={onClose}
                className="mt-7 border border-white/15 px-6 py-2.5 font-plex-mono text-[11px] uppercase tracking-[0.22em] text-[#d5deee] transition hover:border-white/40 hover:text-white"
              >
                Return to the stars
              </button>
            </div>
          ) : (
            /* ---- form state ---- */
            <div className="dossier-scroll flex-1 overflow-y-auto px-6 py-5">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="font-plex-mono text-[9px] uppercase tracking-[0.22em] text-[#7f8ca3]">Category</span>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputCls} mt-1.5 appearance-none`}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-[#0b1220]">
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <div>
                  <span className="font-plex-mono text-[9px] uppercase tracking-[0.22em] text-[#7f8ca3]">Severity</span>
                  <div className="mt-1.5 grid grid-cols-4 overflow-hidden border border-white/12">
                    {SEVERITIES.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSeverity(s)}
                        aria-pressed={severity === s}
                        className={`px-1 py-2.5 font-plex-mono text-[8.5px] uppercase tracking-[0.08em] transition ${
                          severity === s
                            ? s === "Critical"
                              ? "bg-[#e5484d]/25 text-[#ff9a9e]"
                              : s === "High"
                                ? "bg-[#ffb547]/20 text-[#ffc66b]"
                                : "bg-[#8fd0d4]/15 text-[#aee4e7]"
                            : "text-[#8b98ad] hover:bg-white/[0.05]"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <label className="mt-4 block">
                <span className="font-plex-mono text-[9px] uppercase tracking-[0.22em] text-[#7f8ca3]">Summary *</span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={90}
                  placeholder="e.g. Saturn's rings flicker at 10× speed"
                  className={`${inputCls} mt-1.5`}
                />
              </label>

              <label className="mt-4 block">
                <span className="font-plex-mono text-[9px] uppercase tracking-[0.22em] text-[#7f8ca3]">What happened? *</span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Describe the bug and how to reproduce it…"
                  className={`${inputCls} mt-1.5 resize-none leading-relaxed`}
                />
              </label>

              <label className="mt-4 block">
                <span className="font-plex-mono text-[9px] uppercase tracking-[0.22em] text-[#7f8ca3]">Your email (optional, for follow-up)</span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="you@example.com"
                  className={`${inputCls} mt-1.5`}
                />
              </label>

              {/* diagnostics */}
              <button
                onClick={() => setShowDiag((v) => !v)}
                className="mt-4 flex w-full items-center justify-between border border-dashed border-white/15 px-3.5 py-2.5 text-left transition hover:border-white/30"
              >
                <span className="font-plex-mono text-[9px] uppercase tracking-[0.22em] text-[#8b98ad]">
                  Auto-diagnostics · {Object.keys(diagnostics).length} fields attached
                </span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" className={`h-3.5 w-3.5 text-[#8b98ad] transition-transform ${showDiag ? "rotate-180" : ""}`}>
                  <path d="M6 9.5l6 6 6-6" />
                </svg>
              </button>
              {showDiag && (
                <pre className="font-plex-mono mt-2 max-h-36 overflow-y-auto border border-white/10 bg-black/30 p-3 text-[10px] leading-relaxed text-[#8fa0ba]">
                  {diagText}
                </pre>
              )}

              {status === "error" && (
                <p className="mt-3 border border-[#e5484d]/30 bg-[#e5484d]/10 px-3 py-2 text-[12px] text-[#ff9a9e]">
                  Transmission failed — check your connection and try again.
                </p>
              )}
            </div>
          )}

          {status !== "sent" && (
            <div className="flex items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
              <p className="font-plex-mono hidden text-[8.5px] uppercase tracking-[0.18em] text-[#5c687e] sm:block">
                * required · sim state auto-attached
              </p>
              <div className="flex flex-1 justify-end gap-2.5 sm:flex-none">
                <button
                  onClick={onClose}
                  className="border border-white/15 px-5 py-2.5 font-plex-mono text-[11px] uppercase tracking-[0.2em] text-[#aab6cc] transition hover:border-white/40 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={submit}
                  disabled={!canSubmit || status === "sending"}
                  className={`px-6 py-2.5 font-plex-mono text-[11px] uppercase tracking-[0.2em] transition ${
                    canSubmit && status !== "sending"
                      ? "bg-[#ffb547] text-[#241503] shadow-[0_0_24px_rgba(255,181,71,0.35)] hover:bg-[#ffc66b]"
                      : "cursor-not-allowed bg-white/[0.06] text-[#5c687e]"
                  }`}
                >
                  {status === "sending" ? "Sending…" : "Transmit"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
