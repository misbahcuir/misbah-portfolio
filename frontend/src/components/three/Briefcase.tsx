"use client";

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import Stage, { ease, floor, shadows, type Built, type Ctx } from "./Stage";

const W = 4.6;
const D = 2.5;
const WALL = 0.12;
const DEEP = 0.95; // height of the lower half
const LID = 0.42;
const BASE = -2.1;

function build({ scene, color, pointer }: Ctx): Built {
  scene.environmentIntensity = 0.5;
  const root = new THREE.Group();
  scene.add(root);
  const ink = color.deep.clone().lerp(color.ink, 0.6);
  const leather = new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.5 });
  const lining = new THREE.MeshStandardMaterial({ color: ink, roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: ink, roughness: 0.3 });
  const white = new THREE.MeshPhysicalMaterial({ color: color.white, roughness: 0.3, clearcoat: 0.6 });
  const paper = new THREE.MeshStandardMaterial({ color: color.white, roughness: 0.8 });
  const teal = new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.35 });
  const add = (to: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    to.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, r);

  // An open tray standing on y = 0, used for both halves of the case.
  const tray = (to: THREE.Object3D, h: number) => {
    add(to, box(W, WALL, D), leather, 0, WALL / 2);
    add(to, new THREE.BoxGeometry(W - WALL * 2, 0.02, D - WALL * 2), lining, 0, WALL + 0.01);
    for (const s of [-1, 1]) {
      add(to, box(W, h, WALL), leather, 0, h / 2, (s * (D - WALL)) / 2);
      add(to, box(WALL, h, D), leather, (s * (W - WALL)) / 2, h / 2);
    }
  };
  const body = new THREE.Group();
  body.position.y = BASE;
  root.add(body);
  tray(body, DEEP);
  for (const s of [-1, 1]) add(body, box(0.34, 0.3, 0.08, 0.03), white, s * 1.35, DEEP - 0.16, D / 2 + 0.02);
  const grip = new THREE.CatmullRomCurve3([[-0.6, 0], [-0.55, 0.3], [0, 0.38], [0.55, 0.3], [0.6, 0]].map(([a, b]) => new THREE.Vector3(a, 0, b)));
  add(body, new THREE.TubeGeometry(grip, 40, 0.07, 12), dark, 0, DEEP * 0.55, D / 2);
  // The lid is the same tray turned over, hinged along the back edge.
  const hinge = new THREE.Group();
  hinge.position.set(0, DEEP, -D / 2);
  body.add(hinge);
  const lid = new THREE.Group();
  lid.position.set(0, LID, D / 2);
  lid.rotation.x = Math.PI;
  hinge.add(lid);
  tray(lid, LID);

  // Surveys: a clipboard whose boxes get ticked.
  const survey = new THREE.Group();
  add(survey, box(1.15, 1.55, 0.07), teal);
  add(survey, new THREE.BoxGeometry(0.98, 1.3, 0.02), paper, 0, -0.05, 0.045);
  add(survey, box(0.46, 0.16, 0.1, 0.03), dark, 0, 0.7, 0.05);
  const tickShape = new THREE.CatmullRomCurve3([[-0.08, 0], [-0.025, -0.06], [0.09, 0.08]].map(([a, b]) => new THREE.Vector3(a, b, 0)), false, "catmullrom", 0);
  const tickGeo = new THREE.TubeGeometry(tickShape, 16, 0.022, 8);
  const ticks = [0.38, 0.1, -0.18, -0.46].map((y) => {
    add(survey, new THREE.BoxGeometry(0.17, 0.17, 0.02), new THREE.MeshStandardMaterial({ color: color.soft }), -0.32, y, 0.055);
    add(survey, new THREE.BoxGeometry(0.46, 0.05, 0.02), dark, 0.12, y, 0.05);
    return add(survey, tickGeo, teal, -0.32, y, 0.09);
  });

  // Interviews: a microphone.
  const mic = new THREE.Group();
  add(mic, new THREE.CylinderGeometry(0.17, 0.11, 1.05, 32), dark, 0, -0.35);
  add(mic, new THREE.CylinderGeometry(0.235, 0.2, 0.13, 32), teal, 0, 0.22);
  add(mic, new THREE.SphereGeometry(0.31, 32, 24), white, 0, 0.48);
  add(mic, new THREE.TorusGeometry(0.312, 0.022, 10, 48), teal, 0, 0.48).rotation.x = Math.PI / 2;
  const waves = [0, 1].map(() => {
    const m = new THREE.MeshBasicMaterial({ color: color.brand, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 48), m);
    ring.position.y = 0.48;
    mic.add(ring);
    return ring;
  });

  // Research: a magnifying glass.
  const lens = new THREE.Group();
  add(lens, new THREE.TorusGeometry(0.42, 0.065, 16, 64), white, 0, 0.3);
  add(lens, new THREE.CircleGeometry(0.4, 48), new THREE.MeshPhysicalMaterial({ color: color.soft, transparent: true, opacity: 0.45, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide }), 0, 0.3);
  add(lens, new THREE.CylinderGeometry(0.07, 0.09, 0.8, 24), dark, 0, -0.57);

  // Election observation: a ballot box with a paper going in.
  const ballot = new THREE.Group();
  add(ballot, box(1.15, 0.85, 0.8, 0.05), white, 0, -0.2);
  add(ballot, box(1.25, 0.1, 0.9, 0.03), teal, 0, 0.27);
  add(ballot, new THREE.BoxGeometry(0.66, 0.012, 0.1), dark, 0, 0.325);
  add(ballot, tickGeo, teal, 0, -0.2, 0.42).scale.setScalar(2.6);
  const vote = add(ballot, new THREE.BoxGeometry(0.5, 0.5, 0.02), paper, 0, 0.6);

  // Each thing, where it ends up (x, y, z), its tilt and size.
  const things: [THREE.Group, number, number, number, number, number][] = [
    [survey, -1.6, 0.35, 0.25, 0.1, 1.05],
    [mic, -0.42, 1.0, -0.1, -0.28, 1.1],
    [lens, 0.62, 0.15, 0.45, -0.42, 1.05],
    [ballot, 1.62, 0.85, -0.1, -0.06, 1],
  ];
  for (const [g] of things) root.add(g);
  shadows(root);
  for (const g of [lid, ballot]) g.traverse((o) => (o.castShadow = false)); // theirs would run past the edge of the picture
  for (const r of waves) r.castShadow = r.receiveShadow = false;
  floor(scene, BASE);

  return {
    size: [6.7, 6],
    from: [1.5, 2.6, 9],
    frame: (t) => {
      const arrive = ease(t, 0.1, 0.8);
      body.position.y = BASE + (1 - arrive) * 1.2;
      body.scale.setScalar(Math.max(0.001, arrive));
      hinge.rotation.x = -ease(t, 0.8, 1.1) * 1.9;
      things.forEach(([g, x, y, z, tilt, size], i) => {
        const k = ease(t, 1.3 + i * 0.22, 1.1);
        g.visible = k > 0;
        g.position.set(x * (0.55 + 0.45 * k), BASE + 0.5 + (y - BASE - 0.5) * k + Math.sin(t * 1.1 + i * 1.7) * 0.07 * k, z);
        g.scale.setScalar(Math.max(0.001, size * k));
        g.rotation.set(0, Math.sin(t * 0.6 + i) * 0.2, tilt);
      });
      const round = Math.max(0, t - 2.6) % 6;
      ticks.forEach((m, i) => m.scale.setScalar(Math.max(0.001, ease(round, 0.3 + i * 0.7, 0.3) * (1 - ease(round, 5.5, 0.4)))));
      waves.forEach((r, i) => {
        const w = (t * 0.55 + i * 0.5) % 1;
        r.scale.setScalar(0.36 + w * 0.4);
        r.material.opacity = 0.6 * (1 - w);
      });
      const drop = (t / 3) % 1;
      const fall = Math.min(1, drop / 0.6);
      vote.position.y = 1.0 - fall * fall * 0.95;
      vote.visible = fall < 1;
      vote.scale.setScalar(Math.max(0.001, Math.min(1, drop * 8)));
      root.rotation.y = -0.12 + Math.sin(t * 0.3) * 0.16 + pointer.x * 0.12;
    },
  };
}

/** The tools of the work so far, rising out of an opened briefcase. */
export default function Briefcase() {
  return <Stage build={build} name="An open briefcase with a survey clipboard, a microphone, a magnifying glass and a ballot box rising out of it" />;
}
