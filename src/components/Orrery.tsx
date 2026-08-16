import { useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { CelestialBody } from "../data/planets";
import { MOONS, moonsOf } from "../data/moons";
import { BELTS } from "../data/belts";
import { PROBES, probeRAU } from "../data/probes";
import {
  TAU,
  auToFrac,
  makeBelt,
  makeKuiper,
  orbitalPosition,
  probeFrac,
  sampleOrbit,
  toElements,
} from "../lib/orbits";
import type { BeltParticle, Elements, Vec3 } from "../lib/orbits";

const DAYS_PER_SECOND = 8; // simulated days per real second at 1×
const PERSP = 2400; // perspective focal length in px

interface ViewCommand {
  kind: "in" | "out" | "reset";
  id: number;
}

interface OrreryProps {
  bodies: CelestialBody[];
  selectedId: string | null;
  playing: boolean;
  speed: number;
  showOrbits: boolean;
  showLabels: boolean;
  showTrails: boolean;
  showMoons: boolean;
  trueSizes: boolean;
  showGrid: boolean;
  resetToken: number;
  viewCommand: ViewCommand | null;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  onTime: (simDays: number, liveAU: number | null) => void;
  onZoom: (zoom: number) => void;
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

const BELT = makeBelt(520, 1337);
const KUIPER = makeKuiper(240, 4242);
const GRID_AUS = [1, 2, 5, 10, 20, 30, 40];

export default function Orrery(props: OrreryProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const propsRef = useRef(props);
  useEffect(() => {
    propsRef.current = props;
  });

  const simRef = useRef(0);
  const camRef = useRef({ yaw: 0, pitch: 0.42, zoom: 1, panX: 0, panY: 0 });
  const hoverRef = useRef<string | null>(null);
  const positionsRef = useRef<Map<string, { x: number; y: number; r: number }>>(new Map());
  const trailsRef = useRef<Map<string, Vec3[]>>(new Map());
  const lastPushRef = useRef<Map<string, number>>(new Map());
  const beltBandsRef = useRef<
    Map<string, { cx: number; cy: number; ao: number; bo: number; ai: number; bi: number }>
  >(new Map());

  useEffect(() => {
    if (props.resetToken > 0) {
      simRef.current = 0;
      trailsRef.current.clear();
      lastPushRef.current.clear();
    }
  }, [props.resetToken]);

  useEffect(() => {
    if (!props.viewCommand) return;
    const cam = camRef.current;
    if (props.viewCommand.kind === "in") cam.zoom = Math.min(6, cam.zoom * 1.3);
    if (props.viewCommand.kind === "out") cam.zoom = Math.max(0.45, cam.zoom / 1.3);
    if (props.viewCommand.kind === "reset") {
      cam.yaw = 0;
      cam.pitch = 0.42;
      cam.zoom = 1;
      cam.panX = 0;
      cam.panY = 0;
    }
    propsRef.current.onZoom(cam.zoom);
  }, [props.viewCommand]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let maxR = 300;
    let stars: Star[] = [];
    let shoot: Shoot | null = null;
    let shootTimer = 3.5;
    let raf = 0;
    let last = performance.now();
    let timeAcc = 1;

    /* ---- static orbital geometry -------------------------------------- */
    const bodies = propsRef.current.bodies;
    const elems = new Map<string, Elements>();
    const orbitPts = new Map<string, Vec3[]>();
    for (const b of bodies) {
      if (b.aAU <= 0) continue;
      const el = toElements(b);
      elems.set(b.id, el);
      orbitPts.set(b.id, sampleOrbit(el, b.id === "halley" ? 260 : 150));
    }

    /* bound spacecraft (Parker) run through the same Kepler solver */
    const probeElems = new Map<string, Elements>();
    const probeOrbitPts = new Map<string, Vec3[]>();
    for (const pr of PROBES) {
      if (!pr.bound) continue;
      const el: Elements = {
        a: pr.bound.aAU,
        e: pr.bound.ecc,
        i: (pr.bound.inclDeg * Math.PI) / 180,
        node: (pr.bound.nodeDeg * Math.PI) / 180,
        peri: (pr.bound.periDeg * Math.PI) / 180,
        m0: (pr.bound.m0Deg * Math.PI) / 180,
        period: pr.bound.periodDays,
      };
      probeElems.set(pr.id, el);
      probeOrbitPts.set(pr.id, sampleOrbit(el, 160));
    }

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
      maxR = Math.min(w, h) / 2 - 34;
      makeStars();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    /* ---- camera projection --------------------------------------------- */
    const project = (x: number, y: number, z: number) => {
      const cam = camRef.current;
      const cyw = Math.cos(cam.yaw);
      const syw = Math.sin(cam.yaw);
      const x1 = x * cyw - y * syw;
      const y1 = x * syw + y * cyw;
      const cp = Math.cos(cam.pitch);
      const sp = Math.sin(cam.pitch);
      const y2 = y1 * cp - z * sp;
      const z2 = Math.max(-1800, Math.min(1800, y1 * sp + z * cp));
      const s = PERSP / (PERSP - z2);
      return {
        x: w / 2 + x1 * s * cam.zoom + cam.panX,
        y: h / 2 + y2 * s * cam.zoom + cam.panY,
        s: s * Math.pow(cam.zoom, 0.3),
        z2,
      };
    };

    /** world px coords (AU already compressed & scaled) for a body at sim day t */
    const worldOf = (b: CelestialBody, t: number) => {
      const el = elems.get(b.id)!;
      const p = orbitalPosition(el, t);
      const k = (maxR * auToFrac(el.a)) / el.a;
      return { x: p.x * k, y: p.y * k, z: p.z * k, rAU: p.r };
    };

    /* ---- painters ------------------------------------------------------- */
    const ringArc = (
      x: number,
      y: number,
      pr: number,
      back: boolean,
      rot = -0.45,
      squash = 0.42,
      color = "#e3c98f",
      bands: Array<[number, number, number]> = [
        [2.05, 0.34, 0.4],
        [1.68, 0.2, 0.6],
        [1.42, 0.12, 0.42],
      ],
    ) => {
      for (const [rr, lw, alpha] of bands) {
        ctx.strokeStyle = hexToRgba(color, alpha);
        ctx.lineWidth = Math.max(1, pr * lw);
        ctx.beginPath();
        ctx.ellipse(x, y, pr * rr, pr * rr * squash, rot, back ? Math.PI : 0, back ? TAU : Math.PI);
        ctx.stroke();
      }
    };

    const drawSun = (sx: number, sy: number, sr: number, t: number, active: boolean) => {
      const pulse = 1 + 0.045 * Math.sin(t * 0.0016);
      let g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 3.6 * pulse);
      g.addColorStop(0, "rgba(255,196,96,0.34)");
      g.addColorStop(0.35, "rgba(255,150,60,0.13)");
      g.addColorStop(1, "rgba(255,120,40,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, sr * 3.6 * pulse, 0, TAU);
      ctx.fill();

      if (active) {
        ctx.strokeStyle = "rgba(255,201,77,0.55)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 6]);
        ctx.lineDashOffset = -t * 0.02;
        ctx.beginPath();
        ctx.arc(sx, sy, sr + 11, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      g = ctx.createRadialGradient(sx - sr * 0.25, sy - sr * 0.25, sr * 0.1, sx, sy, sr);
      g.addColorStop(0, "#fff6d8");
      g.addColorStop(0.45, "#ffd35e");
      g.addColorStop(0.85, "#ff9d2e");
      g.addColorStop(1, "#ef7424");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, TAU);
      ctx.fill();
    };

    const drawPlanet = (
      b: CelestialBody,
      sx: number,
      sy: number,
      pr: number,
      sunX: number,
      sunY: number,
      sim: number,
      active: boolean,
      hovered: boolean,
      t: number,
    ) => {
      const dx = sunX - sx;
      const dy = sunY - sy;
      const dl = Math.hypot(dx, dy) || 1;
      const lx = sx + (dx / dl) * pr * 0.5;
      const ly = sy + (dy / dl) * pr * 0.5;

      if (b.hasRings) ringArc(sx, sy, pr, true);
      /* Uranus: tipped 98° on its side, so its faint rings stand nearly vertical */
      if (b.id === "uranus")
        ringArc(sx, sy, pr, true, -1.12, 0.3, "#9fd8dd", [
          [1.9, 0.16, 0.3],
          [1.55, 0.1, 0.45],
        ]);

      const pg = ctx.createRadialGradient(lx, ly, pr * 0.12, sx, sy, pr * 1.08);
      pg.addColorStop(0, b.colors.light);
      pg.addColorStop(0.52, b.colors.base);
      pg.addColorStop(1, b.colors.dark);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(sx, sy, pr, 0, TAU);
      ctx.fill();

      if (b.hasRings) ringArc(sx, sy, pr, false);
      if (b.id === "uranus")
        ringArc(sx, sy, pr, false, -1.12, 0.3, "#9fd8dd", [
          [1.9, 0.16, 0.3],
          [1.55, 0.1, 0.45],
        ]);

      if (hovered && !active) {
        ctx.strokeStyle = hexToRgba(b.colors.base, 0.5);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(sx, sy, pr + 6, 0, TAU);
        ctx.stroke();
      }
      if (active) {
        ctx.strokeStyle = hexToRgba(b.colors.light, 0.9);
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.lineDashOffset = -t * 0.025;
        ctx.beginPath();
        ctx.arc(sx, sy, pr + 8, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = hexToRgba(b.colors.base, 0.25);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sx, sy, pr + 14, 0, TAU);
        ctx.stroke();
      }
    };

    const drawComet = (sx: number, sy: number, s: number, sunX: number, sunY: number, rAU: number, active: boolean, t: number) => {
      const hr = Math.max(2.2, 2.6 * s);
      if (rAU < 7) {
        const len = Math.min(110, 16 * Math.pow(7 / rAU, 1.8)) * s;
        const dx = sx - sunX;
        const dy = sy - sunY;
        const dl = Math.hypot(dx, dy) || 1;
        const ux = dx / dl;
        const uy = dy / dl;
        // dust tail
        let g = ctx.createLinearGradient(sx, sy, sx + ux * len, sy + uy * len);
        g.addColorStop(0, "rgba(190,235,255,0.55)");
        g.addColorStop(1, "rgba(190,235,255,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.4 * s;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + ux * len, sy + uy * len);
        ctx.stroke();
        // ion tail (offset, bluer, thinner)
        g = ctx.createLinearGradient(sx, sy, sx + (ux - uy * 0.18) * len * 1.25, sy + (uy + ux * 0.18) * len * 1.25);
        g.addColorStop(0, "rgba(120,190,255,0.5)");
        g.addColorStop(1, "rgba(120,190,255,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.1 * s;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (ux - uy * 0.18) * len * 1.25, sy + (uy + ux * 0.18) * len * 1.25);
        ctx.stroke();
      }
      const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, hr * 3.4);
      glow.addColorStop(0, "rgba(210,240,255,0.5)");
      glow.addColorStop(1, "rgba(210,240,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, hr * 3.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#eef8ff";
      ctx.beginPath();
      ctx.arc(sx, sy, hr, 0, TAU);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = "rgba(190,235,255,0.85)";
        ctx.lineWidth = 1.1;
        ctx.setLineDash([3, 4]);
        ctx.lineDashOffset = -t * 0.025;
        ctx.beginPath();
        ctx.arc(sx, sy, hr + 8, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    };

    /* ---- main frame ------------------------------------------------------ */
    const draw = (t: number, dt: number) => {
      const p = propsRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cam = camRef.current;
      const sim = simRef.current;
      const positions = positionsRef.current;
      positions.clear();

      /* stars — parallax tied to camera yaw */
      for (const st of stars) {
        const tw = st.base + st.amp * Math.sin(t * 0.001 * st.sp + st.ph);
        ctx.globalAlpha = Math.max(0.06, tw);
        ctx.fillStyle = st.warm ? "#ffe6bd" : "#d5e3ff";
        const x = (((st.x + t * 0.0035 * st.layer + cam.yaw * 26 * st.layer) % w) + w) % w;
        ctx.beginPath();
        ctx.arc(x, st.y, st.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* shooting star */
      shootTimer -= dt;
      if (!shoot && shootTimer <= 0) {
        shoot = {
          x: w * (0.1 + Math.random() * 0.5),
          y: h * (0.04 + Math.random() * 0.3),
          vx: (Math.random() < 0.5 ? 1 : -1) * (340 + Math.random() * 200),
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
        const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 0.14, shoot.y - shoot.vy * 0.14);
        g.addColorStop(0, `rgba(255,255,255,${0.85 * fade})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(shoot.x, shoot.y);
        ctx.lineTo(shoot.x - shoot.vx * 0.14, shoot.y - shoot.vy * 0.14);
        ctx.stroke();
        if (shoot.life >= shoot.max) shoot = null;
      }

      /* AU distance grid */
      if (p.showGrid) {
        ctx.setLineDash([2, 6]);
        ctx.font = '500 9px "IBM Plex Mono", monospace';
        ctx.textAlign = "left";
        for (const au of GRID_AUS) {
          const R = maxR * auToFrac(au);
          ctx.strokeStyle = "rgba(140,163,205,0.13)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let k = 0; k <= 90; k++) {
            const a = (TAU * k) / 90;
            const pr = project(Math.cos(a) * R, Math.sin(a) * R, 0);
            if (k === 0) ctx.moveTo(pr.x, pr.y);
            else ctx.lineTo(pr.x, pr.y);
          }
          ctx.stroke();
          const lp = project(Math.cos(-0.9) * R, Math.sin(-0.9) * R, 0);
          ctx.fillStyle = "rgba(150,172,210,0.45)";
          ctx.fillText(`${au} AU`, lp.x + 4, lp.y - 4);
        }
        ctx.setLineDash([]);
      }

      /* orbit paths */
      if (p.showOrbits) {
        for (const b of bodies) {
          const pts = orbitPts.get(b.id);
          if (!pts) continue;
          const el = elems.get(b.id)!;
          const k = (maxR * auToFrac(el.a)) / el.a;
          const active = p.selectedId === b.id || hoverRef.current === b.id;
          if (active) {
            ctx.strokeStyle = hexToRgba(b.colors.base, 0.16);
            ctx.lineWidth = 5;
            strokePath(pts, k);
          }
          ctx.strokeStyle = active ? hexToRgba(b.colors.base, 0.5) : "rgba(148,163,199,0.13)";
          ctx.lineWidth = active ? 1.3 : 1;
          if (b.id === "halley") {
            ctx.setLineDash([4, 5]);
          }
          strokePath(pts, k);
          ctx.setLineDash([]);

          /* perihelion marker on the active orbit */
          if (active && b.id !== "halley") {
            const elp = elems.get(b.id)!;
            const tPeri = (((TAU - elp.m0) % TAU) / TAU) * elp.period;
            const pp = orbitalPosition(elp, tPeri);
            const pj = project(pp.x * k, pp.y * k, pp.z * k);
            ctx.save();
            ctx.translate(pj.x, pj.y);
            ctx.rotate(Math.PI / 4);
            ctx.fillStyle = hexToRgba(b.colors.light, 0.9);
            ctx.fillRect(-2.6, -2.6, 5.2, 5.2);
            ctx.restore();
            if (p.showLabels) {
              ctx.font = '500 8px "IBM Plex Mono", monospace';
              ctx.textAlign = "center";
              ctx.fillStyle = hexToRgba(b.colors.light, 0.55);
              ctx.fillText("PERIHELION", pj.x, pj.y + 14);
            }
          }
        }
        /* Parker Solar Probe's tight solar orbit */
        for (const pr of PROBES) {
          const pts = probeOrbitPts.get(pr.id);
          if (!pts) continue;
          const el = probeElems.get(pr.id)!;
          const k = (maxR * auToFrac(el.a)) / el.a;
          const active = p.selectedId === pr.id || hoverRef.current === pr.id;
          ctx.strokeStyle = active ? hexToRgba(pr.colors.base, 0.6) : hexToRgba(pr.colors.base, 0.25);
          ctx.lineWidth = active ? 1.3 : 1;
          ctx.setLineDash([2, 4]);
          strokePath(pts, k);
          ctx.setLineDash([]);
        }
      }

      /* motion trails */
      if (p.showTrails) {
        for (const b of bodies) {
          const tr = trailsRef.current.get(b.id);
          if (!tr || tr.length < 2) continue;
          const el = elems.get(b.id)!;
          const k = (maxR * auToFrac(el.a)) / el.a;
          for (let i = 1; i < tr.length; i++) {
            const a0 = tr[i - 1];
            const a1 = tr[i];
            const p0 = project(a0.x * k, a0.y * k, a0.z * k);
            const p1 = project(a1.x * k, a1.y * k, a1.z * k);
            const al = Math.pow(i / tr.length, 1.6) * 0.4;
            ctx.strokeStyle = hexToRgba(b.colors.base, al);
            ctx.lineWidth = b.id === "halley" ? 1 : 1.2;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }
      }

      /* belt labels */
      if (p.showLabels) {
        ctx.font = '500 9px "IBM Plex Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(179,165,146,0.4)";
        const ab = project(Math.cos(2.45) * maxR * auToFrac(2.7), Math.sin(2.45) * maxR * auToFrac(2.7), 0);
        ctx.fillText("ASTEROID BELT", ab.x, ab.y);
        ctx.fillStyle = "rgba(126,138,160,0.42)";
        const kb = project(Math.cos(0.65) * maxR * auToFrac(43), Math.sin(0.65) * maxR * auToFrac(43), 0);
        ctx.fillText("KUIPER BELT", kb.x, kb.y);
      }

      /* ---- belt screen-bands: picking targets + hover highlight -------- */
      const bandOf = (innerAU: number, outerAU: number) => {
        const c = project(0, 0, 0);
        let ao = 0;
        let bo = 1e9;
        let ai = 0;
        let bi = 1e9;
        for (let i = 0; i < 24; i++) {
          const ang = (i / 24) * TAU;
          const ca = Math.cos(ang);
          const sa = Math.sin(ang);
          const po = project(ca * maxR * auToFrac(outerAU), sa * maxR * auToFrac(outerAU), 0);
          const pi = project(ca * maxR * auToFrac(innerAU), sa * maxR * auToFrac(innerAU), 0);
          const dO = Math.hypot(po.x - c.x, po.y - c.y);
          const dI = Math.hypot(pi.x - c.x, pi.y - c.y);
          ao = Math.max(ao, dO);
          bo = Math.min(bo, dO);
          ai = Math.max(ai, dI);
          bi = Math.min(bi, dI);
        }
        return { cx: c.x, cy: c.y, ao, bo, ai, bi };
      };
      for (const belt of BELTS) {
        const band = bandOf(belt.innerAU, belt.outerAU);
        beltBandsRef.current.set(belt.id, band);
        const bActive = p.selectedId === belt.id;
        const bHover = hoverRef.current === belt.id;
        if (bActive || bHover) {
          ctx.beginPath();
          ctx.ellipse(band.cx, band.cy, band.ao, band.bo, 0, 0, TAU);
          ctx.ellipse(band.cx, band.cy, band.ai, band.bi, 0, 0, TAU);
          ctx.fillStyle = hexToRgba(belt.colors.base, bActive ? 0.14 : 0.09);
          ctx.fill("evenodd");
          ctx.strokeStyle = hexToRgba(belt.colors.base, bActive ? 0.65 : 0.4);
          ctx.lineWidth = bActive ? 1.4 : 1;
          ctx.setLineDash(bActive ? [5, 6] : []);
          ctx.lineDashOffset = -t * 0.02;
          ctx.beginPath();
          ctx.ellipse(band.cx, band.cy, (band.ao + band.ai) / 2, (band.bo + band.bi) / 2, 0, 0, TAU);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '600 10px "IBM Plex Mono", monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = hexToRgba(belt.colors.light, 0.92);
          ctx.fillText(belt.name.toUpperCase() + (bActive ? " · SELECTED" : ""), band.cx, band.cy - band.bo - 10);
        }
      }

      /* ---- depth-sorted pass: belts + bodies --------------------------- */
      type Drawable = { z2: number; fn: () => void };
      const drawables: Drawable[] = [];

      const beltDraw = (parts: BeltParticle[]) => {
        for (const pt of parts) {
          const pos = orbitalPosition(pt.el, sim);
          const k = (maxR * auToFrac(pt.el.a)) / pt.el.a;
          const pj = project(pos.x * k, pos.y * k, pos.z * k);
          if (pj.x < -20 || pj.x > w + 20 || pj.y < -20 || pj.y > h + 20) continue;
          const size = Math.max(0.4, pt.size * pj.s * 0.85);
          drawables.push({
            z2: pj.z2,
            fn: () => {
              ctx.globalAlpha = pt.alpha;
              ctx.fillStyle = pt.color;
              ctx.beginPath();
              ctx.arc(pj.x, pj.y, size, 0, TAU);
              ctx.fill();
              ctx.globalAlpha = 1;
            },
          });
        }
      };
      beltDraw(BELT);
      beltDraw(KUIPER);

      const pscale = Math.max(0.72, Math.min(1.2, maxR / 330));
      const sun = bodies[0];
      const sunPj = project(0, 0, 0);
      const sunR = sun.size * pscale * sunPj.s;
      drawables.push({
        z2: sunPj.z2,
        fn: () => {
          drawSun(sunPj.x, sunPj.y, sunR, t, p.selectedId === sun.id || hoverRef.current === sun.id);
          positions.set(sun.id, { x: sunPj.x, y: sunPj.y, r: sunR });
        },
      });

      let selectedRAU: number | null = null;
      for (let i = 1; i < bodies.length; i++) {
        const b = bodies[i];
        const wp = worldOf(b, sim);
        const pj = project(wp.x, wp.y, wp.z);
        const active = p.selectedId === b.id;
        const hovered = hoverRef.current === b.id;
        if (p.selectedId === b.id) selectedRAU = wp.rAU;

        /* trail recording */
        if (p.playing) {
          const el = elems.get(b.id)!;
          const step = Math.max(el.period * (b.id === "halley" ? 0.0035 : 0.007), 0.4);
          const lastPush = lastPushRef.current.get(b.id) ?? -1e9;
          if (sim - lastPush >= step) {
            lastPushRef.current.set(b.id, sim);
            const elAU = { x: wp.x / ((maxR * auToFrac(el.a)) / el.a), y: wp.y / ((maxR * auToFrac(el.a)) / el.a), z: wp.z / ((maxR * auToFrac(el.a)) / el.a) };
            const tr = trailsRef.current.get(b.id) ?? [];
            tr.push(elAU);
            const cap = b.id === "halley" ? 300 : 150;
            if (tr.length > cap) tr.splice(0, tr.length - cap);
            trailsRef.current.set(b.id, tr);
          }
        }

        if (b.id === "halley") {
          drawables.push({
            z2: pj.z2,
            fn: () => {
              drawComet(pj.x, pj.y, pj.s, sunPj.x, sunPj.y, wp.rAU, active, t);
              positions.set(b.id, { x: pj.x, y: pj.y, r: Math.max(3, 2.6 * pj.s) + 4 });
            },
          });
          continue;
        }

        const trueR = p.trueSizes ? Math.max(1.35, (b.diameterKm / 139820) * 15) : b.size;
        const pr = Math.max(1.2, trueR * pscale * pj.s);
        drawables.push({
          z2: pj.z2,
          fn: () => {
            drawPlanet(b, pj.x, pj.y, pr, sunPj.x, sunPj.y, sim, active, hovered, t);
            positions.set(b.id, { x: pj.x, y: pj.y, r: pr });
          },
        });

        /* ---- major moons of this planet ---------------------------------- */
        if (!p.showMoons) continue;
        for (const m of moonsOf(b.id)) {
          const orb = Math.max(m.orbitR * pr, pr + 8);
          const dir = m.retrograde ? -1 : 1;
          const mAng = m.angle0 + (dir * TAU * sim) / m.periodDays;
          /* screen-space tilt of the orbit plane (Uranus's moons go sideways) */
          const tilt = ((m.orbitTiltDeg ?? 0) * Math.PI) / 180;
          const ct = Math.cos(tilt);
          const st = Math.sin(tilt);
          const ox = Math.cos(mAng) * orb;
          const oy = Math.sin(mAng) * orb * 0.42;
          const mx = pj.x + ox * ct - oy * st;
          const my = pj.y + ox * st + oy * ct;
          const mTrue = p.trueSizes ? Math.max(0.8, (m.diameterKm / 5268) * 2.6) : m.size;
          const mrad = Math.max(1.1, mTrue * pscale * pj.s);
          const mActive = p.selectedId === m.id;
          const mHover = hoverRef.current === m.id;
          const behind = Math.sin(mAng) < 0;
          drawables.push({
            z2: pj.z2 + 0.5,
            fn: () => {
              if (p.showOrbits) {
                ctx.strokeStyle = "rgba(160,175,200,0.15)";
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.ellipse(pj.x, pj.y, orb, orb * 0.42, tilt, 0, TAU);
                ctx.stroke();
              }
              ctx.globalAlpha = behind ? 0.5 : 1;
              const mg = ctx.createRadialGradient(mx - mrad * 0.3, my - mrad * 0.3, mrad * 0.1, mx, my, mrad * 1.1);
              mg.addColorStop(0, m.colors.light);
              mg.addColorStop(0.55, m.colors.base);
              mg.addColorStop(1, m.colors.dark);
              ctx.fillStyle = mg;
              ctx.beginPath();
              ctx.arc(mx, my, mrad, 0, TAU);
              ctx.fill();
              ctx.globalAlpha = 1;
              if (mHover && !mActive) {
                ctx.strokeStyle = hexToRgba(m.colors.base, 0.6);
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(mx, my, mrad + 4, 0, TAU);
                ctx.stroke();
              }
              if (mActive) {
                ctx.strokeStyle = hexToRgba(m.colors.light, 0.9);
                ctx.lineWidth = 1.1;
                ctx.setLineDash([3, 4]);
                ctx.lineDashOffset = -t * 0.02;
                ctx.beginPath();
                ctx.arc(mx, my, mrad + 6, 0, TAU);
                ctx.stroke();
                ctx.setLineDash([]);
              }
              if (p.showLabels || mActive || mHover) {
                ctx.font = '500 8px "IBM Plex Mono", monospace';
                ctx.textAlign = "center";
                ctx.fillStyle = mActive || mHover ? "rgba(255,255,255,0.92)" : "rgba(190,203,222,0.35)";
                ctx.fillText(m.name.toUpperCase(), mx, my - mrad - 6);
              }
              positions.set(m.id, { x: mx, y: my, r: mrad });
            },
          });
        }
      }

      /* ---- human spacecraft ------------------------------------------------ */
      for (const pr of PROBES) {
        const prActive = p.selectedId === pr.id;
        const prHover = hoverRef.current === pr.id;
        let wx = 0;
        let wy = 0;
        let wz = 0;
        let rAU = 0;
        if (pr.bound) {
          const el = probeElems.get(pr.id)!;
          const pos = orbitalPosition(el, sim);
          const k = (maxR * auToFrac(el.a)) / el.a;
          wx = pos.x * k;
          wy = pos.y * k;
          wz = pos.z * k;
          rAU = pos.r;
        } else {
          rAU = probeRAU(pr, sim);
          const R = maxR * probeFrac(rAU);
          const lon = (pr.lonDeg * Math.PI) / 180;
          const lat = (pr.latDeg * Math.PI) / 180;
          wx = R * Math.cos(lat) * Math.cos(lon);
          wy = R * Math.cos(lat) * Math.sin(lon);
          wz = R * Math.sin(lat);
        }
        const ppj = project(wx, wy, wz);
        drawables.push({
          z2: ppj.z2,
          fn: () => {
            /* flight line back to the Sun */
            ctx.strokeStyle = hexToRgba(pr.colors.base, prActive || prHover ? 0.55 : 0.2);
            ctx.lineWidth = 1;
            if (!pr.bound) ctx.setLineDash([2, 6]);
            ctx.beginPath();
            ctx.moveTo(sunPj.x, sunPj.y);
            ctx.lineTo(ppj.x, ppj.y);
            ctx.stroke();
            ctx.setLineDash([]);

            /* diamond marker */
            const rr = Math.max(2.6, pr.size * pscale * ppj.s * 0.85);
            ctx.save();
            ctx.translate(ppj.x, ppj.y);
            ctx.rotate(Math.PI / 4);
            const pg2 = ctx.createRadialGradient(0, 0, 0, 0, 0, rr * 1.6);
            pg2.addColorStop(0, pr.colors.light);
            pg2.addColorStop(1, pr.colors.base);
            ctx.fillStyle = pg2;
            ctx.fillRect(-rr, -rr, rr * 2, rr * 2);
            ctx.restore();
            ctx.strokeStyle = hexToRgba(pr.colors.light, 0.5);
            ctx.lineWidth = 1;
            ctx.strokeRect(ppj.x - rr - 2.5, ppj.y - rr - 2.5, (rr + 2.5) * 2, (rr + 2.5) * 2);

            if (prHover && !prActive) {
              ctx.strokeStyle = hexToRgba(pr.colors.base, 0.6);
              ctx.beginPath();
              ctx.arc(ppj.x, ppj.y, rr + 8, 0, TAU);
              ctx.stroke();
            }
            if (prActive) {
              ctx.strokeStyle = hexToRgba(pr.colors.light, 0.9);
              ctx.lineWidth = 1.2;
              ctx.setLineDash([4, 5]);
              ctx.lineDashOffset = -t * 0.025;
              ctx.beginPath();
              ctx.arc(ppj.x, ppj.y, rr + 9, 0, TAU);
              ctx.stroke();
              ctx.setLineDash([]);
            }

            /* name + live distance tag */
            if (p.showLabels || prActive || prHover) {
              ctx.font = '500 9px "IBM Plex Mono", monospace';
              ctx.textAlign = "center";
              ctx.fillStyle = prActive || prHover ? "rgba(255,255,255,0.92)" : hexToRgba(pr.colors.light, 0.65);
              ctx.fillText(pr.name.toUpperCase(), ppj.x, ppj.y - rr - 15);
              ctx.fillStyle = hexToRgba(pr.colors.light, prActive || prHover ? 0.95 : 0.55);
              ctx.fillText(`${rAU >= 100 ? rAU.toFixed(0) : rAU.toFixed(2)} AU`, ppj.x, ppj.y - rr - 4);
            }
            positions.set(pr.id, { x: ppj.x, y: ppj.y, r: rr + 3 });
          },
        });
      }

      drawables.sort((a, b) => a.z2 - b.z2);
      for (const d of drawables) d.fn();

      /* labels on top */
      ctx.font = `500 ${Math.max(9, 10 * pscale)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = "center";
      for (const b of bodies) {
        const pos = positions.get(b.id);
        if (!pos) continue;
        const active = p.selectedId === b.id;
        const hovered = hoverRef.current === b.id;
        if (!(p.showLabels || active || hovered)) continue;
        ctx.fillStyle = active || hovered ? "rgba(255,255,255,0.92)" : "rgba(203,215,232,0.5)";
        ctx.fillText(b.name.toUpperCase(), pos.x, pos.y - pos.r - 9);
      }

      void selectedRAU;
      return selectedRAU;
    };

    const strokePath = (pts: Vec3[], k: number) => {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const pj = project(pts[i].x * k, pts[i].y * k, pts[i].z * k);
        if (i === 0) ctx.moveTo(pj.x, pj.y);
        else ctx.lineTo(pj.x, pj.y);
      }
      ctx.stroke();
    };

    const frame = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      const p = propsRef.current;
      if (p.playing) simRef.current += dt * DAYS_PER_SECOND * p.speed;
      const selRAU = draw(t, dt);
      timeAcc += dt;
      if (timeAcc >= 0.2) {
        timeAcc = 0;
        p.onTime(simRef.current, selRAU);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    /* ---- wheel zoom (non-passive so we can prevent page scroll) -------- */
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const cam = camRef.current;
      cam.zoom = Math.max(0.45, Math.min(6, cam.zoom * Math.exp(-e.deltaY * 0.0012)));
      propsRef.current.onZoom(cam.zoom);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("wheel", onWheel);
    };
  }, []);

  /* ---- picking ---------------------------------------------------------- */
  const pick = (px: number, py: number): string | null => {
    const bodies = propsRef.current.bodies;
    // 1. sun / planets / comet
    for (let i = bodies.length - 1; i >= 0; i--) {
      const pos = positionsRef.current.get(bodies[i].id);
      if (!pos) continue;
      const rr = Math.max(pos.r + 7, 13);
      if ((px - pos.x) ** 2 + (py - pos.y) ** 2 <= rr * rr) return bodies[i].id;
    }
    // 2. major moons
    for (const m of MOONS) {
      const pos = positionsRef.current.get(m.id);
      if (!pos) continue;
      const rr = Math.max(pos.r + 8, 12);
      if ((px - pos.x) ** 2 + (py - pos.y) ** 2 <= rr * rr) return m.id;
    }
    // 3. spacecraft
    for (const pr of PROBES) {
      const pos = positionsRef.current.get(pr.id);
      if (!pos) continue;
      const rr = Math.max(pos.r + 8, 14);
      if ((px - pos.x) ** 2 + (py - pos.y) ** 2 <= rr * rr) return pr.id;
    }
    // 4. belts — elliptical annulus hit-test
    for (const belt of BELTS) {
      const band = beltBandsRef.current.get(belt.id);
      if (!band) continue;
      const dx = px - band.cx;
      const dy = py - band.cy;
      const pad = 7;
      const ao = band.ao + pad;
      const bo = band.bo + pad;
      const ai = Math.max(2, band.ai - pad);
      const bi = Math.max(2, band.bi - pad);
      const tOut = (dx * dx) / (ao * ao) + (dy * dy) / (bo * bo);
      const tIn = (dx * dx) / (ai * ai) + (dy * dy) / (bi * bi);
      if (tOut <= 1 && tIn >= 1) return belt.id;
    }
    return null;
  };

  const dragRef = useRef<{ mode: "rotate" | "pan"; lx: number; ly: number; moved: boolean } | null>(null);

  const toLocal = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div ref={wrapRef} className="absolute inset-0 z-10">
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        style={{ touchAction: "none", cursor: "grab" }}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const mode: "rotate" | "pan" = e.button === 2 || e.shiftKey ? "pan" : "rotate";
          dragRef.current = { mode, lx: e.clientX, ly: e.clientY, moved: false };
          e.currentTarget.style.cursor = mode === "pan" ? "move" : "grabbing";
        }}
        onPointerMove={(e) => {
          const d = dragRef.current;
          if (d) {
            const dx = e.clientX - d.lx;
            const dy = e.clientY - d.ly;
            if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
            const cam = camRef.current;
            if (d.mode === "rotate") {
              cam.yaw -= dx * 0.006;
              cam.pitch = Math.max(0.03, Math.min(1.53, cam.pitch - dy * 0.006));
            } else {
              cam.panX += dx;
              cam.panY += dy;
            }
            d.lx = e.clientX;
            d.ly = e.clientY;
            return;
          }
          const { x, y } = toLocal(e);
          const id = pick(x, y);
          e.currentTarget.style.cursor = id ? "pointer" : "grab";
          if (id !== hoverRef.current) {
            hoverRef.current = id;
            propsRef.current.onHover(id);
          }
        }}
        onPointerUp={(e) => {
          const d = dragRef.current;
          dragRef.current = null;
          e.currentTarget.style.cursor = "grab";
          if (d && !d.moved) {
            const { x, y } = toLocal(e);
            propsRef.current.onSelect(pick(x, y));
          }
        }}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
        onPointerLeave={() => {
          if (!dragRef.current) {
            hoverRef.current = null;
            propsRef.current.onHover(null);
          }
        }}
        aria-label="Solar system orrery — drag to rotate the view, scroll to zoom, click a body to inspect it"
      />
    </div>
  );
}
