import {
  useEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { CelestialBody } from "../data/planets";

const TAU = Math.PI * 2;
const DAYS_PER_SECOND = 8; // simulated days per real second at 1×

interface OrreryProps {
  bodies: CelestialBody[];
  selectedId: string | null;
  playing: boolean;
  speed: number;
  showOrbits: boolean;
  showLabels: boolean;
  resetToken: number;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  onTime: (simDays: number) => void;
}

interface Star {
  x: number;
  y: number;
  r: number;
  base: number;
  amp: number;
  ph: number;
  sp: number;
  layer: number;
  warm: boolean;
}

interface Shoot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
}

function hexToRgba(hex: string, a: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export default function Orrery(props: OrreryProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const propsRef = useRef(props);
  useEffect(() => {
    propsRef.current = props;
  });

  const simRef = useRef(0);
  const hoverRef = useRef<string | null>(null);
  const positionsRef = useRef<Map<string, { x: number; y: number; r: number }>>(new Map());

  // reset the clock when the reset button fires
  useEffect(() => {
    if (props.resetToken > 0) simRef.current = 0;
  }, [props.resetToken]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let shoot: Shoot | null = null;
    let shootTimer = 3.5;
    let offX = 0;
    let raf = 0;
    let last = performance.now();
    let timeAcc = 1; // report time immediately on first frame

    const makeStars = () => {
      const count = Math.max(130, Math.min(300, Math.round((w * h) / 5200)));
      stars = Array.from({ length: count }, () => {
        const layer = 1 + Math.floor(Math.random() * 3);
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: layer === 3 ? 0.6 + Math.random() * 1.1 : 0.4 + Math.random() * 0.7,
          base: 0.22 + Math.random() * 0.5,
          amp: 0.12 + Math.random() * 0.3,
          ph: Math.random() * TAU,
          sp: 0.6 + Math.random() * 1.6,
          layer,
          warm: Math.random() < 0.16,
        };
      });
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      makeStars();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const ringArc = (
      x: number,
      y: number,
      pr: number,
      back: boolean,
    ) => {
      const rot = -0.45;
      const squash = 0.42;
      const bands: Array<[number, number, number]> = [
        [2.05, 0.34, 0.4],
        [1.68, 0.2, 0.6],
        [1.42, 0.12, 0.42],
      ];
      for (const [rr, lw, alpha] of bands) {
        ctx.strokeStyle = hexToRgba("#e3c98f", alpha);
        ctx.lineWidth = Math.max(1, pr * lw);
        ctx.beginPath();
        ctx.ellipse(x, y, pr * rr, pr * rr * squash, rot, back ? Math.PI : 0, back ? TAU : Math.PI);
        ctx.stroke();
      }
    };

    const draw = (t: number, dt: number) => {
      const p = propsRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const shiftTarget = p.selectedId && w >= 1024 ? -Math.min(165, w * 0.11) : 0;
      offX += (shiftTarget - offX) * Math.min(1, dt * 5);

      const cx = w / 2 + offX;
      const cy = h / 2;
      const maxR = Math.min(w, h) / 2 - 36;
      const pscale = Math.max(0.72, Math.min(1.15, maxR / 330));

      /* --- starfield -------------------------------------------------- */
      for (const s of stars) {
        const tw = s.base + s.amp * Math.sin(t * 0.001 * s.sp + s.ph);
        ctx.globalAlpha = Math.max(0.06, tw);
        ctx.fillStyle = s.warm ? "#ffe6bd" : "#d5e3ff";
        const x = (((s.x + t * 0.0035 * s.layer + offX * 0.05 * s.layer) % w) + w) % w;
        ctx.beginPath();
        ctx.arc(x, s.y, s.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* --- shooting star ---------------------------------------------- */
      shootTimer -= dt;
      if (!shoot && shootTimer <= 0) {
        const fromLeft = Math.random() < 0.5;
        shoot = {
          x: fromLeft ? -30 : w * (0.2 + Math.random() * 0.6),
          y: h * (0.05 + Math.random() * 0.3),
          vx: (fromLeft ? 1 : Math.random() < 0.5 ? 1 : -1) * (340 + Math.random() * 200),
          vy: 130 + Math.random() * 120,
          life: 0,
          max: 0.85 + Math.random() * 0.4,
        };
        shootTimer = 5 + Math.random() * 7;
      }
      if (shoot) {
        shoot.life += dt;
        shoot.x += shoot.vx * dt;
        shoot.y += shoot.vy * dt;
        const fade = Math.sin((shoot.life / shoot.max) * Math.PI);
        const tailX = shoot.x - shoot.vx * 0.14;
        const tailY = shoot.y - shoot.vy * 0.14;
        const g = ctx.createLinearGradient(shoot.x, shoot.y, tailX, tailY);
        g.addColorStop(0, `rgba(255,255,255,${0.85 * fade})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(shoot.x, shoot.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
        if (shoot.life >= shoot.max) shoot = null;
      }

      const sim = simRef.current;
      const positions = positionsRef.current;
      positions.clear();

      /* --- orbit paths -------------------------------------------------- */
      for (const b of p.bodies) {
        if (b.orbitFrac === 0) continue;
        const r = maxR * b.orbitFrac;
        const active = p.selectedId === b.id || hoverRef.current === b.id;
        if (!p.showOrbits && !active) continue;
        ctx.strokeStyle = active ? hexToRgba(b.colors.base, 0.42) : "rgba(148,163,199,0.11)";
        ctx.lineWidth = active ? 1.3 : 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.stroke();
        if (p.showOrbits && active) {
          ctx.strokeStyle = hexToRgba(b.colors.base, 0.14);
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, TAU);
          ctx.stroke();
        }
      }

      /* --- the Sun ------------------------------------------------------ */
      const sun = p.bodies[0];
      const sunR = sun.size * pscale;
      const pulse = 1 + 0.045 * Math.sin(t * 0.0016);
      let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, sunR * 3.6 * pulse);
      g.addColorStop(0, "rgba(255,196,96,0.34)");
      g.addColorStop(0.35, "rgba(255,150,60,0.13)");
      g.addColorStop(1, "rgba(255,120,40,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, sunR * 3.6 * pulse, 0, TAU);
      ctx.fill();

      const sunActive = p.selectedId === sun.id || hoverRef.current === sun.id;
      if (sunActive) {
        ctx.strokeStyle = hexToRgba(sun.colors.base, 0.55);
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 6]);
        ctx.lineDashOffset = -t * 0.02;
        ctx.beginPath();
        ctx.arc(cx, cy, sunR + 11, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      g = ctx.createRadialGradient(cx - sunR * 0.25, cy - sunR * 0.25, sunR * 0.1, cx, cy, sunR);
      g.addColorStop(0, "#fff6d8");
      g.addColorStop(0.45, "#ffd35e");
      g.addColorStop(0.85, "#ff9d2e");
      g.addColorStop(1, "#ef7424");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, sunR, 0, TAU);
      ctx.fill();
      positions.set(sun.id, { x: cx, y: cy, r: sunR });

      /* --- planets ------------------------------------------------------ */
      ctx.font = `500 ${Math.max(9, 10 * pscale)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = "center";

      for (let i = 1; i < p.bodies.length; i++) {
        const b = p.bodies[i];
        const r = maxR * b.orbitFrac;
        const ang = b.angle0 + (TAU * sim) / b.periodDays;
        const x = cx + Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        const pr = Math.max(2.6, b.size * pscale);
        const active = p.selectedId === b.id;
        const hovered = hoverRef.current === b.id;

        // sunlight direction for shading
        const dx = cx - x;
        const dy = cy - y;
        const dl = Math.hypot(dx, dy) || 1;
        const lx = x + (dx / dl) * pr * 0.5;
        const ly = y + (dy / dl) * pr * 0.5;

        if (b.hasRings) ringArc(x, y, pr, true);

        const pg = ctx.createRadialGradient(lx, ly, pr * 0.12, x, y, pr * 1.08);
        pg.addColorStop(0, b.colors.light);
        pg.addColorStop(0.52, b.colors.base);
        pg.addColorStop(1, b.colors.dark);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(x, y, pr, 0, TAU);
        ctx.fill();

        if (b.hasRings) ringArc(x, y, pr, false);

        // Earth's moon
        if (b.hasMoon) {
          const mr = Math.max(12, pr * 2.15);
          const ma = 1.3 + (TAU * sim) / 27.32;
          const mx = x + Math.cos(ma) * mr;
          const my = y + Math.sin(ma) * mr * 0.55;
          ctx.fillStyle = "#c9d2e2";
          ctx.beginPath();
          ctx.arc(mx, my, Math.max(1.4, pr * 0.24), 0, TAU);
          ctx.fill();
        }

        // hover halo / selection reticle
        if (hovered && !active) {
          ctx.strokeStyle = hexToRgba(b.colors.base, 0.5);
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(x, y, pr + 6, 0, TAU);
          ctx.stroke();
        }
        if (active) {
          ctx.strokeStyle = hexToRgba(b.colors.light, 0.9);
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 5]);
          ctx.lineDashOffset = -t * 0.025;
          ctx.beginPath();
          ctx.arc(x, y, pr + 8, 0, TAU);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = hexToRgba(b.colors.base, 0.25);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, pr + 14, 0, TAU);
          ctx.stroke();
        }

        // labels
        if (p.showLabels || active || hovered) {
          ctx.fillStyle = active || hovered ? hexToRgba("#ffffff", 0.9) : "rgba(203,215,232,0.5)";
          ctx.fillText(b.name.toUpperCase(), x, y - pr - (b.hasRings ? pr * 0.9 : 0) - 9);
        }

        positions.set(b.id, { x, y, r: pr });
      }
    };

    const frame = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const p = propsRef.current;
      if (p.playing) simRef.current += dt * DAYS_PER_SECOND * p.speed;
      draw(t, dt);
      timeAcc += dt;
      if (timeAcc >= 0.2) {
        timeAcc = 0;
        p.onTime(simRef.current);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const pick = (px: number, py: number): string | null => {
    const bodies = propsRef.current.bodies;
    for (let i = bodies.length - 1; i >= 0; i--) {
      const pos = positionsRef.current.get(bodies[i].id);
      if (!pos) continue;
      const rr = Math.max(pos.r + 7, 13);
      if ((px - pos.x) ** 2 + (py - pos.y) ** 2 <= rr * rr) return bodies[i].id;
    }
    return null;
  };

  const toLocal = (
    e: ReactPointerEvent<HTMLCanvasElement> | ReactMouseEvent<HTMLCanvasElement>,
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div ref={wrapRef} className="absolute inset-0 z-10">
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        onPointerMove={(e) => {
          const { x, y } = toLocal(e);
          const id = pick(x, y);
          e.currentTarget.style.cursor = id ? "pointer" : "default";
          if (id !== hoverRef.current) {
            hoverRef.current = id;
            propsRef.current.onHover(id);
          }
        }}
        onPointerLeave={() => {
          hoverRef.current = null;
          propsRef.current.onHover(null);
        }}
        onClick={(e) => {
          const { x, y } = toLocal(e);
          propsRef.current.onSelect(pick(x, y));
        }}
        aria-label="Solar system orrery — click a planet or the Sun to inspect it"
      />
    </div>
  );
}
