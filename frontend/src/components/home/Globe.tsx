"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import globe from "@/content/globe-dots.json";

type LatLng = [number, number];

const PLACES = globe.places as unknown as Record<string, LatLng>;
// Dhaka to the places that write AI's rules and make its chips.
const ROUTES: [string, string][] = [
  ["dhaka", "washington"],
  ["dhaka", "beijing"],
  ["dhaka", "brussels"],
  ["dhaka", "delhi"],
  ["dhaka", "taipei"],
  ["dhaka", "geneva"],
  ["washington", "brussels"],
  ["beijing", "taipei"],
];

const RAD = Math.PI / 180;
const TILT = 18 * RAD; // look slightly down on the northern hemisphere
const REST_LNG = 88; // at rest, South Asia faces the viewer

function toVec([lat, lng]: LatLng) {
  const la = lat * RAD;
  const ln = lng * RAD;
  return [Math.cos(la) * Math.sin(ln), Math.sin(la), Math.cos(la) * Math.cos(ln)];
}

// Points along the great circle from a to b, lifted off the surface in the middle.
function arcPoints(a: LatLng, b: LatLng, n = 48) {
  const va = toVec(a);
  const vb = toVec(b);
  const dot = Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
  const om = Math.acos(dot);
  const pts: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = Math.sin(om) || 1;
    const k1 = Math.sin((1 - t) * om) / s;
    const k2 = Math.sin(t * om) / s;
    const lift = 1 + Math.sin(Math.PI * t) * Math.min(0.22, om * 0.12);
    pts.push([(va[0] * k1 + vb[0] * k2) * lift, (va[1] * k1 + vb[1] * k2) * lift, (va[2] * k1 + vb[2] * k2) * lift]);
  }
  return pts;
}

const LAND = (globe.land as unknown as LatLng[]).map(toVec);
const ARCS = ROUTES.map(([a, b]) => arcPoints(PLACES[a], PLACES[b]));
const NODES = Object.entries(PLACES).map(([k, p]) => ({ k, v: toVec(p) }));

export default function Globe({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;

    const css = getComputedStyle(document.documentElement);
    const brand = css.getPropertyValue("--brand").trim() || "#0e7c7b";
    const deep = css.getPropertyValue("--brand-deep").trim() || "#0a5f5e";
    const dotC = "#8fb0b3";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let size = 0;
    let dpr = 1;
    const resize = () => {
      const r = el.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      size = Math.min(r.width, r.height);
      el.width = r.width * dpr;
      el.height = r.height * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let lng0 = REST_LNG * RAD;
    let visible = true;
    let raf = 0;
    let last = performance.now();
    let clock = 0;

    const project = (v: number[]) => {
      // rotate around the y axis (spin), then around the x axis (tilt)
      const c = Math.cos(-lng0);
      const s = Math.sin(-lng0);
      const x = v[0] * c + v[2] * s;
      const z1 = -v[0] * s + v[2] * c;
      const ct = Math.cos(TILT);
      const st = Math.sin(TILT);
      const y = v[1] * ct - z1 * st;
      const z = v[1] * st + z1 * ct;
      return [x, y, z];
    };

    const draw = () => {
      const w = el.width;
      const h = el.height;
      const R = (size * dpr) / 2 - 6 * dpr;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      // the sphere's edge
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = "#f7fbfb";
      ctx.fill();
      ctx.strokeStyle = "#dbe7e8";
      ctx.lineWidth = dpr;
      ctx.stroke();

      // land
      ctx.fillStyle = dotC;
      const d = Math.max(2 * dpr, R / 75);
      for (const v of LAND) {
        const [x, y, z] = project(v);
        if (z <= 0) continue;
        ctx.globalAlpha = 0.35 + z * 0.65;
        ctx.fillRect(cx + x * R - d / 2, cy - y * R - d / 2, d, d);
      }
      ctx.globalAlpha = 1;

      // routes, each with a light travelling along it
      ARCS.forEach((pts, i) => {
        const proj = pts.map(project);
        ctx.beginPath();
        let open = false;
        for (const [x, y, z] of proj) {
          if (z <= 0.02) {
            open = false;
            continue;
          }
          if (!open) ctx.moveTo(cx + x * R, cy - y * R);
          else ctx.lineTo(cx + x * R, cy - y * R);
          open = true;
        }
        ctx.strokeStyle = brand;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.2 * dpr;
        ctx.stroke();
        ctx.globalAlpha = 1;

        const t = reduce ? 0.55 : ((clock / 3200 + i * 0.13) % 1);
        const p = proj[Math.min(proj.length - 1, Math.max(0, Math.floor(t * (proj.length - 1))))];
        if (p && p[2] > 0.02) {
          ctx.beginPath();
          ctx.arc(cx + p[0] * R, cy - p[1] * R, 2.6 * dpr, 0, Math.PI * 2);
          ctx.fillStyle = brand;
          ctx.fill();
        }
      });

      // places
      for (const { k, v } of NODES) {
        const [x, y, z] = project(v);
        if (z <= 0) continue;
        const home = k === "dhaka";
        ctx.beginPath();
        ctx.arc(cx + x * R, cy - y * R, (home ? 4.5 : 3) * dpr, 0, Math.PI * 2);
        ctx.fillStyle = home ? deep : brand;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + x * R, cy - y * R, (home ? 9 : 6) * dpr, 0, Math.PI * 2);
        ctx.strokeStyle = brand;
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = dpr;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - last));
      last = now;
      if (!pausedRef.current && visible) {
        clock += dt;
        lng0 += dt * 0.00009; // one turn in about 70 s
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else draw();
    });
    io.observe(el);
    draw();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div className={className || "relative"}>
      <canvas ref={canvas} className="size-full" role="img" aria-label="A globe with Dhaka linked to Washington, Beijing, Brussels, New Delhi, Taipei and Geneva" />
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play the globe" : "Pause the globe"}
        className="absolute bottom-0 right-0 z-10 grid size-11 place-items-center rounded-full border border-line bg-snow/90 text-ink2 transition-colors hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-brand motion-reduce:hidden"
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
