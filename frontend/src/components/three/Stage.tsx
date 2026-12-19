"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Palette = { brand: THREE.Color; deep: THREE.Color; soft: THREE.Color; ink: THREE.Color; white: THREE.Color };
export type Ctx = {
  scene: THREE.Scene;
  color: Palette;
  /** Pins a text label to a point in the scene. */
  label: (text: string, at: THREE.Object3D) => void;
  /** Where the mouse is over the page, -1 to 1 each way, softened. Stays at 0 on touch screens. */
  pointer: THREE.Vector2;
};
export type Built = {
  /** Width and height the camera must keep in view, in scene units. */
  size: [number, number];
  /** Where the camera looks from. */
  from: [number, number, number];
  /** Called every frame with the seconds played; under reduced motion once, with a time long after the entrance. */
  frame: (t: number) => void;
};
export type Build = (ctx: Ctx) => Built;

/** 0 to 1 with a soft landing: how far something starting at `delay` has come at time `t`. */
export const ease = (t: number, delay: number, duration = 0.9) => {
  const k = Math.min(1, Math.max(0, (t - delay) / duration));
  return 1 - (1 - k) ** 3;
};

const FOV = 28;

/**
 * Runs one 3D scene: light, shadow, camera fit, dragging, and a pause button.
 * It fills the nearest positioned parent and draws only while on screen. `build` must be a stable function.
 */
export default function Stage({ build, name, dark = false }: { build: Build; name: string; dark?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const el = host.current;
    const tagBox = tags.current;
    if (!el || !tagBox) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFailed(true); // no WebGL: the page reads fine without the scene
      return;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    const canvas = renderer.domElement;
    canvas.style.cssText = "width:100%;height:100%;display:block";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", name);
    el.appendChild(canvas);

    const css = getComputedStyle(document.documentElement);
    const read = (v: string, fallback: string) => new THREE.Color(css.getPropertyValue(v).trim() || fallback);
    const color: Palette = {
      brand: read("--brand", "#0e7c7b"),
      deep: read("--brand-deep", "#0a5f5e"),
      soft: read("--brand-soft", "#e5f2f2"),
      ink: read("--site-ink", "#0f1b1d"),
      white: new THREE.Color("#ffffff"),
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.32;
    const sun = new THREE.DirectionalLight(0xffffff, 1.9);
    sun.position.set(-4, 8, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 6;
    sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 });
    scene.add(sun);

    const labels: { node: HTMLElement; at: THREE.Object3D; lift: number; x: number; y: number }[] = [];
    const pointer = new THREE.Vector2();
    const aim = new THREE.Vector2();
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !reduce) aim.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const built = build({
      scene,
      color,
      pointer,
      label: (text, at) => {
        const node = document.createElement("span");
        node.textContent = text;
        node.className =
          "absolute left-0 top-0 whitespace-nowrap rounded-full border border-line bg-snow/95 px-2 py-0.5 text-[11px] sm:px-2.5 sm:text-[13px] font-medium text-ink2 shadow-sm";
        tagBox.appendChild(node);
        labels.push({ node, at, lift: -1, x: 0, y: 0 });
      },
    });

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    camera.position.set(...built.from);
    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.rotateSpeed = 0.6;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.maxPolarAngle = Math.PI * 0.52;
    canvas.style.touchAction = "pan-y"; // a finger moving down scrolls the page

    let w = 0;
    let h = 0;
    const resize = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const half = Math.tan((FOV / 2) * (Math.PI / 180));
      camera.position.setLength(Math.max(built.size[1] / 2 / half, built.size[0] / 2 / half / camera.aspect));
      camera.updateProjectionMatrix();
      draw();
    };

    const v = new THREE.Vector3();
    let time = reduce ? 60 : 0;
    function draw() {
      if (!w || !h) return;
      built.frame(time);
      controls.update();
      renderer.render(scene, camera);
      for (const l of labels) {
        l.at.getWorldPosition(v).project(camera);
        const half = l.node.offsetWidth / 2;
        l.x = Math.min(w - half - 4, Math.max(half + 4, ((v.x + 1) / 2) * w));
        l.y = ((1 - v.y) / 2) * h;
      }
      // From the lowest up, a label that would cover another one moves above it.
      const set: typeof labels = [];
      for (const l of [...labels].sort((a, b) => b.y - a.y)) {
        const tall = l.node.offsetHeight + 3;
        let lift = 0;
        for (const o of set) {
          const near = Math.abs(o.x - l.x) < (o.node.offsetWidth + l.node.offsetWidth) / 2 + 4;
          const gap = o.y - o.lift - (l.y - lift);
          if (near && Math.abs(gap) < tall) lift += tall - gap;
        }
        l.lift = l.lift < 0 || reduce ? lift : l.lift + (lift - l.lift) * 0.12;
        l.node.style.transform = `translate(${l.x}px, ${l.y - l.lift}px) translate(-50%, -130%)`;
        l.node.style.opacity = String(Math.min(1, Math.max(0, (time - 1.4) * 2)));
        set.push(l);
      }
    }

    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      if (!pausedRef.current && !reduce) time += Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      pointer.lerp(aim, 0.06);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    });
    io.observe(el);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.InstancedMesh) o.dispose();
        const m = o as Partial<THREE.Mesh>;
        m.geometry?.dispose();
        for (const mat of m.material ? [m.material].flat() : []) {
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        }
      });
      sun.shadow.dispose();
      room.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
      tagBox.replaceChildren();
    };
  }, [build, name]);

  if (failed) return null;
  return (
    <div className="absolute inset-0">
      <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
      <div ref={tags} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play the animation" : "Pause the animation"}
        className={`absolute bottom-[var(--pause-y,1rem)] left-[var(--pause-x,1.25rem)] z-10 grid size-11 cursor-pointer place-items-center rounded-full border transition-colors focus-visible:outline-2 motion-reduce:hidden lg:left-auto lg:right-[var(--pause-x,2rem)] ${
          dark
            ? "border-white/30 text-white hover:bg-white/10 focus-visible:outline-white"
            : "border-line bg-snow/90 text-ink2 hover:border-brand hover:text-brand focus-visible:outline-brand"
        }`}
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </div>
  );
}

/** A floor that shows only the shadows falling on it. */
export function floor(scene: THREE.Scene, y: number, opacity = 0.14) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

/** Every mesh under `root` casts and takes shadows. */
export function shadows(root: THREE.Object3D) {
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
  });
}
