import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { TAG } from "@/components/three/tag";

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

/** Lets the browser answer a tap or a scroll between two pieces of setup. */
const pause = () => new Promise<void>((done) => setTimeout(done));

/**
 * Runs one 3D scene inside the box that Scene.tsx draws: light, shadow, camera fit, dragging, and a pause button.
 * It fills the nearest positioned parent and draws only while on screen. It is set up in pieces, with the shaders made
 * in the background, so the page never stands still.
 */
export async function mount(box: HTMLElement, build: Build, canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const el = box.querySelector<HTMLElement>("[data-canvas]");
  const tagBox = box.querySelector<HTMLElement>("[data-tags]");
  const button = box.querySelector("button");
  if (!el || !tagBox || !button) return;
  const name = box.dataset.name ?? "";
  let paused = false;

  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  renderer.debug.checkShaderErrors = import.meta.env.DEV; // the check makes the page wait for the graphics card
  let sharpness = Math.min(2, window.devicePixelRatio || 1);
  renderer.setPixelRatio(sharpness);
  renderer.shadowMap.enabled = true;
  canvas.style.cssText = "width:100%;height:100%;display:block";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", name);
  await pause();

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
  await pause();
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
      node.className = TAG;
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
  await pause();
  await renderer.compileAsync(scene, camera);
  el.appendChild(canvas);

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
  let frames = 0;
  let since = 0;
  const loop = (now: number) => {
    // A device that can't keep up draws fewer pixels, so the page stays smooth.
    if (++frames === 40) {
      if (now - since > 40 * 24 && sharpness > 1) {
        renderer.setPixelRatio((sharpness = Math.max(1, sharpness * 0.75)));
        resize();
      }
      frames = 0;
    }
    if (!frames) since = now;
    if (!paused && !reduce) time += Math.min(0.05, Math.max(0, (now - last) / 1000));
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
    last = since = performance.now();
    frames = 0;
    raf = requestAnimationFrame(loop);
  });
  io.observe(el);
  resize();

  button.hidden = false;
  button.addEventListener("click", () => {
    paused = !paused;
    button.setAttribute("aria-label", paused ? "Play the animation" : "Pause the animation");
    button.querySelectorAll("span").forEach((icon, i) => (icon.hidden = (i === 0) === paused));
  });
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
