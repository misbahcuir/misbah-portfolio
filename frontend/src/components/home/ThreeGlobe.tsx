"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import globe from "@/content/globe-dots.json";

type LatLng = [number, number];

const PLACES = globe.places as unknown as Record<string, LatLng>;
const LAND = globe.land as unknown as LatLng[];
// Dhaka to the places that write AI's rules and make its chips, and the links between them.
const ROUTES: [string, string][] = [
  ["dhaka", "washington"],
  ["dhaka", "beijing"],
  ["dhaka", "brussels"],
  ["dhaka", "delhi"],
  ["dhaka", "taipei"],
  ["dhaka", "geneva"],
  ["dhaka", "singapore"],
  ["washington", "brussels"],
  ["washington", "sanfrancisco"],
  ["beijing", "taipei"],
  ["taipei", "tokyo"],
  ["geneva", "nairobi"],
];
const PULSE_MS = 3200;

const RAD = Math.PI / 180;
function toVec([lat, lng]: LatLng, r = 1) {
  const la = lat * RAD;
  const ln = lng * RAD;
  return new THREE.Vector3(r * Math.cos(la) * Math.sin(ln), r * Math.sin(la), r * Math.cos(la) * Math.cos(ln));
}

// Points along the great circle from a to b, lifted off the surface towards the middle.
function arcPoints(a: LatLng, b: LatLng, n = 64) {
  const va = toVec(a);
  const vb = toVec(b);
  const angle = va.angleTo(vb);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = va.clone().lerp(vb, t).normalize();
    // slerp by normalising the lerp is uneven, but close enough for arcs under 180°
    p.multiplyScalar(1 + Math.sin(Math.PI * t) * Math.min(0.32, angle * 0.18));
    pts.push(p);
  }
  return pts;
}

function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  g.beginPath();
  g.arc(32, 32, 28, 0, Math.PI * 2);
  g.fillStyle = "#fff";
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function ThreeGlobe({ className = "", onFail }: { className?: string; onFail?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      onFail?.();
      return;
    }

    const css = getComputedStyle(document.documentElement);
    const brand = new THREE.Color(css.getPropertyValue("--brand").trim() || "#0e7c7b");
    const deep = new THREE.Color(css.getPropertyValue("--brand-deep").trim() || "#0a5f5e");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute(
      "aria-label",
      "A 3D globe with Dhaka linked to Washington, Beijing, Brussels, New Delhi, Taipei, Geneva and Singapore",
    );
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 1.55, 4.8);
    const DIST = camera.position.length();

    scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    sun.position.set(-3, 2.5, 4);
    scene.add(sun);

    const world = new THREE.Group();
    world.rotation.y = -88 * RAD; // South Asia faces the viewer at rest
    scene.add(world);

    // The sphere: a pale teal ball with soft shading.
    const sphereGeo = new THREE.SphereGeometry(1, 64, 64);
    const sphereMat = new THREE.MeshPhongMaterial({ color: 0xeef7f7, shininess: 18, specular: 0x335555 });
    world.add(new THREE.Mesh(sphereGeo, sphereMat));

    // A teal halo round the edge.
    const haloGeo = new THREE.SphereGeometry(1.1, 64, 64);
    const haloMat = new THREE.ShaderMaterial({
      uniforms: { c: { value: brand } },
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 c; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(c, f * 0.55); }`,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(haloGeo, haloMat));

    // Land as dots.
    const tex = dotTexture();
    const landPos = new Float32Array(LAND.length * 3);
    LAND.forEach((p, i) => toVec(p, 1.006).toArray(landPos, i * 3));
    const landGeo = new THREE.BufferGeometry();
    landGeo.setAttribute("position", new THREE.BufferAttribute(landPos, 3));
    const landMat = new THREE.PointsMaterial({
      size: 0.05,
      map: tex,
      color: 0x2f6a6c,
      transparent: true,
      alphaTest: 0.5,
      sizeAttenuation: true,
    });
    world.add(new THREE.Points(landGeo, landMat));

    // Routes: a faint line, a bright trail and a head that run along it.
    const disposables: { dispose: () => void }[] = [sphereGeo, sphereMat, haloGeo, haloMat, tex, landGeo, landMat];
    const arcMat = new THREE.LineBasicMaterial({ color: brand, transparent: true, opacity: 0.35 });
    const trailMat = new THREE.LineBasicMaterial({ color: brand, transparent: true, opacity: 0.95 });
    const headGeo = new THREE.SphereGeometry(0.016, 12, 12);
    const headMat = new THREE.MeshBasicMaterial({ color: brand });
    disposables.push(arcMat, trailMat, headGeo, headMat);

    const pulses = ROUTES.map(([a, b], i) => {
      const pts = arcPoints(PLACES[a], PLACES[b]);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const trailGeo = new THREE.BufferGeometry().setFromPoints(pts);
      disposables.push(geo, trailGeo);
      world.add(new THREE.Line(geo, arcMat));
      world.add(new THREE.Line(trailGeo, trailMat));
      const head = new THREE.Mesh(headGeo, headMat);
      world.add(head);
      return { pts, trailGeo, head, offset: (i * 0.29) % 1 };
    });

    // Places: a dot and a ring that breathes.
    const nodeGeo = new THREE.SphereGeometry(0.022, 16, 16);
    const homeGeo = new THREE.SphereGeometry(0.034, 16, 16);
    const nodeMat = new THREE.MeshBasicMaterial({ color: brand });
    const homeMat = new THREE.MeshBasicMaterial({ color: deep });
    const ringGeo = new THREE.RingGeometry(0.04, 0.05, 40);
    disposables.push(nodeGeo, homeGeo, nodeMat, homeMat, ringGeo);
    const rings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number; base: number }[] = [];
    Object.entries(PLACES).forEach(([k, p], i) => {
      const home = k === "dhaka";
      const pos = toVec(p, 1.008);
      const dot = new THREE.Mesh(home ? homeGeo : nodeGeo, home ? homeMat : nodeMat);
      dot.position.copy(pos);
      world.add(dot);
      const mat = new THREE.MeshBasicMaterial({ color: brand, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
      disposables.push(mat);
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.position.copy(toVec(p, 1.01));
      ring.lookAt(pos.clone().multiplyScalar(2));
      world.add(ring);
      rings.push({ mesh: ring, mat, phase: (i * 0.37) % 1, base: home ? 1.4 : 1 });
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.6;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.7;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 0.5;

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the whole globe in frame on narrow boxes
      camera.position.setLength(w / h < 1 ? DIST / (w / h) ** 0.6 : DIST);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let clock = 0;
    let last = performance.now();
    let raf = 0;
    let visible = false;

    const place = (t: number) => {
      for (const p of pulses) {
        const k = reduce ? 0.6 : (t / PULSE_MS + p.offset) % 1;
        const n = p.pts.length;
        const headI = Math.min(n - 1, Math.floor(k * (n - 1)));
        const len = 12;
        const start = Math.max(0, headI - len);
        p.trailGeo.setDrawRange(start, headI - start + 1);
        p.head.position.copy(p.pts[headI]);
      }
      for (const r of rings) {
        const k = reduce ? 0.3 : (t / 2600 + r.phase) % 1;
        r.mesh.scale.setScalar(r.base * (0.8 + k * 1.4));
        r.mat.opacity = 0.55 * (1 - k);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - last));
      last = now;
      const playing = !pausedRef.current;
      controls.autoRotate = playing && !reduce;
      if (playing) clock += dt;
      place(clock);
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else cancelAnimationFrame(raf);
    });
    io.observe(el);

    place(0);
    renderer.render(scene, camera);
    // Under reduced motion the globe still turns by hand; render only when it is dragged.
    const onChange = () => {
      if (!visible) renderer.render(scene, camera);
    };
    controls.addEventListener("change", onChange);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      controls.removeEventListener("change", onChange);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onFail]);

  return (
    <div className={className || "relative"}>
      <div ref={host} className="size-full cursor-grab active:cursor-grabbing" />
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play the globe" : "Pause the globe"}
        aria-pressed={paused}
        className="absolute bottom-0 right-0 z-10 grid size-11 place-items-center rounded-full border border-line bg-snow/90 text-ink2 transition-colors hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-brand motion-reduce:hidden"
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
