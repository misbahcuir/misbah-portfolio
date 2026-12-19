"use client";

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { PROFILE } from "./profiles";
import Stage, { ease, floor, shadows, type Built, type Ctx } from "./Stage";

const STEPS = 5;
const RISE = 0.5;
const HOP = 0.9; // seconds a step
const CLIMB = HOP * (STEPS - 1);
const ROUND = 6.8;

function build({ scene, color, pointer }: Ctx): Built {
  scene.environmentIntensity = 0.5;
  const root = new THREE.Group();
  scene.add(root);
  const ink = color.deep.clone().lerp(color.ink, 0.6);
  const brand = new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.4 });
  const pale = new THREE.MeshStandardMaterial({ color: color.white, roughness: 0.45 });
  const glossy = new THREE.MeshPhysicalMaterial({ color: ink, roughness: 0.18, clearcoat: 1 });
  const x = (i: number) => (i - (STEPS - 1) / 2) * 1.15;
  const top = (i: number) => -1.6 + (i + 1) * RISE;

  // A flight of steps in the colours of a chessboard, two squares deep.
  const steps = Array.from({ length: STEPS }, (_, i) => {
    const g = new THREE.Group();
    const tall = (i + 1) * RISE;
    for (const z of [0, 1]) {
      const m = new THREE.Mesh(new RoundedBoxGeometry(1.13, tall, 1.13, 2, 0.04), (i + z) % 2 ? pale : brand);
      m.position.set(0, tall / 2, (z - 0.5) * 1.15);
      g.add(m);
    }
    g.position.set(x(i), -1.6, 0);
    root.add(g);
    return g;
  });

  const piece = (kind: "pawn" | "queen") => {
    const m = new THREE.Mesh(new THREE.LatheGeometry(PROFILE[kind].map(([a, b]) => new THREE.Vector2(a, b)), 48), glossy);
    root.add(m);
    return m;
  };
  const pawn = piece("pawn");
  const queen = piece("queen");
  shadows(root);
  floor(scene, -1.6);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.9, 0.96, 64), new THREE.MeshBasicMaterial({ color: color.brand, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  halo.rotation.x = -Math.PI / 2;
  root.add(halo);

  const FRONT = 0.575;
  return {
    size: [7, 5.6],
    from: [-3.4, 3.2, 8],
    frame: (t) => {
      steps.forEach((g, i) => (g.scale.y = Math.max(0.001, ease(t, i * 0.12, 0.8))));
      const clock = Math.max(0, t - 1.2) % ROUND;
      const at = Math.min(STEPS - 1, Math.floor(clock / HOP));
      const raw = at < STEPS - 1 ? Math.min(1, (clock / HOP - at) / 0.65) : 0;
      const go = raw * raw * (3 - 2 * raw);
      const next = Math.min(STEPS - 1, at + 1);
      const up = clock < CLIMB ? 0 : Math.min(ease(clock, CLIMB + 0.1, 0.6), 1 - ease(clock, ROUND - 0.4, 0.35));
      const enter = t < 1.2 ? ease(t, 0.5, 0.6) : ease(clock, 0, 0.3);
      pawn.position.set(x(at) + (x(next) - x(at)) * go, top(at) + (top(next) - top(at)) * go + Math.sin(go * Math.PI) * 0.6, FRONT);
      pawn.scale.setScalar(Math.max(0.001, 1.15 * (clock < CLIMB ? enter : 1 - ease(clock, CLIMB, 0.3))));
      queen.position.set(x(STEPS - 1), top(STEPS - 1), FRONT);
      queen.scale.setScalar(Math.max(0.001, 1.15 * up));
      queen.rotation.y = t;
      const w = ((clock - CLIMB) / 1.4) % 1;
      halo.visible = up > 0.5;
      halo.position.set(x(STEPS - 1), top(STEPS - 1) + 0.02, FRONT);
      halo.scale.setScalar(0.4 + w * 0.9);
      halo.material.opacity = 0.8 * (1 - w);
      root.rotation.y = Math.sin(t * 0.3) * 0.14 + pointer.x * 0.12;
    },
  };
}

/** Learning as a pawn's walk: step by step to the last square, where it becomes a queen. */
export default function Promotion() {
  return <Stage build={build} name="A chess pawn climbing steps and becoming a queen at the top" />;
}
