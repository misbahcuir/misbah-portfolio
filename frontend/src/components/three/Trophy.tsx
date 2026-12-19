"use client";

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import Stage, { ease, shadows, type Built, type Ctx } from "./Stage";

const CUP: [number, number][] = [
  [0, 0], [0.85, 0], [0.85, 0.12], [0.62, 0.2], [0.26, 0.42], [0.18, 0.8], [0.3, 0.96], [0.2, 1.08], [0.55, 1.3], [0.95, 1.75],
  [1.12, 2.4], [1.16, 2.85], [1.2, 2.9], [1.08, 2.9], [1.02, 2.4], [0.85, 1.85], [0.4, 1.5], [0, 1.42],
];
const FLECKS = 46;

function star(outer: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? outer * 0.45 : outer;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }).center();
}

function build({ scene, color, pointer }: Ctx): Built {
  scene.environmentIntensity = 0.6;
  const root = new THREE.Group();
  scene.add(root);
  const ink = color.deep.clone().lerp(color.ink, 0.6);
  const silver = new THREE.MeshPhysicalMaterial({ color: color.white, roughness: 0.2, metalness: 0.25, clearcoat: 1, side: THREE.DoubleSide });
  const brand = new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.35 });
  const add = (to: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, y = 0) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.y = y;
    to.add(mesh);
    return mesh;
  };

  // A stepped plinth, the cup, and a star turning above it.
  add(root, new RoundedBoxGeometry(3.4, 0.34, 3.4, 3, 0.07), new THREE.MeshStandardMaterial({ color: ink, roughness: 0.3 }), -2.45);
  add(root, new RoundedBoxGeometry(2.5, 0.7, 2.5, 3, 0.07), brand, -1.93);
  const cup = new THREE.Group();
  root.add(cup);
  add(cup, new THREE.LatheGeometry(CUP.map(([a, b]) => new THREE.Vector2(a, b)), 64), silver);
  const curve = new THREE.CatmullRomCurve3([[1.1, 2.62], [1.6, 2.72], [1.82, 2.3], [1.5, 1.8], [0.86, 1.62]].map(([a, b]) => new THREE.Vector3(a, b, 0)));
  const handle = new THREE.TubeGeometry(curve, 48, 0.085, 14);
  for (const turn of [0, Math.PI]) add(cup, handle, silver).rotation.y = turn;
  add(cup, new THREE.TorusGeometry(1.09, 0.05, 12, 64), brand, 2.2).rotation.x = Math.PI / 2;
  const prize = add(root, star(0.5), new THREE.MeshStandardMaterial({ color: color.soft, emissive: color.brand, emissiveIntensity: 0.55, roughness: 0.3 }));
  shadows(root);

  // Paper flecks drifting down around it.
  const flecks = Array.from({ length: FLECKS }, (_, i) => {
    const m = add(root, new THREE.PlaneGeometry(0.13, 0.2), new THREE.MeshBasicMaterial({ color: i % 3 ? color.white : color.brand, side: THREE.DoubleSide, transparent: true }));
    return m;
  });

  return {
    size: [6.2, 7.5],
    from: [1.6, 1.9, 9],
    frame: (t) => {
      const k = ease(t, 0.2, 1.1);
      cup.position.y = -1.58 + (1 - k) * 3;
      cup.scale.setScalar(Math.max(0.001, k));
      const s = ease(t, 1, 0.9);
      prize.scale.setScalar(Math.max(0.001, s));
      prize.position.y = 1.95 + Math.sin(t * 1.3) * 0.1;
      prize.rotation.y = t * 0.8;
      flecks.forEach((m, i) => {
        const fall = (t * (0.07 + (i % 5) * 0.012) + i * 0.618) % 1;
        const a = i * 2.4 + t * 0.12;
        const r = 1.75 + ((i * 7) % 10) * 0.12;
        m.position.set(Math.cos(a) * r, 2.9 - fall * 5.4, Math.sin(a) * r);
        m.rotation.set(t * 1.1 + i, t * 0.7 + i * 2, 0);
        m.material.opacity = Math.min(1, fall * 6, (1 - fall) * 5) * ease(t, 1.2, 1);
      });
      root.rotation.y = -0.35 + Math.sin(t * 0.3) * 0.3 + pointer.x * 0.15;
    },
  };
}

/** A cup on a plinth under a turning star. */
export default function Trophy() {
  return <Stage build={build} dark name="A trophy on a plinth, with a star turning above it" />;
}
