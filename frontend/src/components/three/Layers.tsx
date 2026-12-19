"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import Stage, { ease, shadows, type Built, type Ctx } from "./Stage";

const W = 2.5;
const GAP = 1.02;

const build = (names: string[]) => ({ scene, color, label }: Ctx): Built => {
  scene.environmentIntensity = 0.5;
  const root = new THREE.Group();
  scene.add(root);
  const mix = (k: number) => color.brand.clone().lerp(color.white, k);
  const mat = (c: THREE.Color, roughness = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness });
  const white = mat(color.white);
  const pale = mat(mix(0.6));
  const mid = mat(mix(0.25));
  const brand = mat(color.brand);
  const ink = mat(color.ink, 0.35);
  const add = (to: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    to.add(mesh);
    return mesh;
  };

  // From the ground up, what AI is built on. Each layer draws itself on its slab.
  const layers: [THREE.Material, (g: THREE.Group) => void][] = [
    [
      mid,
      (g) => {
        for (let i = 0; i < 11; i++) {
          const a = i * 2.4;
          const r = 0.28 + (i / 11) * 0.72;
          const s = 0.13 + ((i * 7) % 5) * 0.03;
          const rock = add(g, new THREE.IcosahedronGeometry(s, 0), new THREE.MeshStandardMaterial({ color: mix([0.15, 0.5, 0.8][i % 3]), roughness: 0.35, flatShading: true }), Math.cos(a) * r, s * 0.7, Math.sin(a) * r);
          rock.rotation.set(i, i * 2, i * 3);
        }
      },
    ],
    [
      white,
      (g) => {
        for (const x of [-0.6, 0.6])
          for (const z of [-0.6, 0.6]) {
            add(g, new RoundedBoxGeometry(0.82, 0.06, 0.82, 2, 0.02), brand, x, 0.03, z);
            add(g, new RoundedBoxGeometry(0.5, 0.1, 0.5, 2, 0.02), ink, x, 0.08, z);
          }
      },
    ],
    [
      pale,
      (g) => {
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++) {
            const x = -0.84 + i * 0.56;
            const z = -0.72 + j * 0.72;
            add(g, new RoundedBoxGeometry(0.3, 0.42, 0.5, 2, 0.02), ink, x, 0.21, z);
            for (const y of [0.1, 0.2, 0.3]) add(g, new THREE.BoxGeometry(0.2, 0.025, 0.01), pale, x, y, z + 0.253);
          }
      },
    ],
    [
      white,
      (g) => {
        const cols = [3, 4, 4, 3].map((n, c) => Array.from({ length: n }, (_, i) => new THREE.Vector3(-0.84 + c * 0.56, 0.14, (i - (n - 1) / 2) * 0.5)));
        const pts: THREE.Vector3[] = [];
        cols.slice(1).forEach((to, c) => cols[c].forEach((a) => to.forEach((b) => pts.push(a, b))));
        g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: color.brand, transparent: true, opacity: 0.6 })));
        for (const p of cols.flat()) add(g, new THREE.SphereGeometry(0.1, 20, 14), brand, p.x, p.y, p.z);
      },
    ],
    [
      brand,
      (g) => {
        // A treaty: two pages, lines of text, and a seal.
        for (const x of [-0.5, 0.5]) {
          add(g, new RoundedBoxGeometry(0.92, 0.04, 1.5, 2, 0.015), white, x, 0.04);
          for (let i = 0; i < 7; i++) add(g, new THREE.BoxGeometry(i % 3 === 2 ? 0.42 : 0.66, 0.008, 0.045), pale, x - (i % 3 === 2 ? 0.12 : 0), 0.064, -0.55 + i * 0.15);
        }
        add(g, new THREE.CylinderGeometry(0.13, 0.13, 0.05, 32), mat(color.deep, 0.3), 0.66, 0.075, 0.56);
      },
    ],
  ];

  const slabs = layers.map(([top, draw], i) => {
    const g = new THREE.Group();
    add(g, new RoundedBoxGeometry(W, 0.13, W, 3, 0.05), top, 0, -0.065);
    draw(g);
    root.add(g);
    const at = new THREE.Object3D();
    at.position.set(W / 2, -0.32, W / 2);
    g.add(at);
    if (names[i]) label(names[i], at);
    return { g, i };
  });

  // What passes between the layers, up the four corners.
  const bead = new THREE.SphereGeometry(0.045, 12, 10);
  const beads = Array.from({ length: 12 }, (_, i) => {
    const corner = i % 4;
    const m = add(root, bead, new THREE.MeshBasicMaterial({ color: color.white }), (corner < 2 ? -1 : 1) * (W / 2 - 0.12), 0, (corner % 2 ? 1 : -1) * (W / 2 - 0.12));
    return m;
  });
  const wire = new THREE.MeshBasicMaterial({ color: mix(0.5), transparent: true, opacity: 0.55 });
  const tall = GAP * (layers.length - 1);
  const wires = [0, 1, 2, 3].map((c) => add(root, new THREE.CylinderGeometry(0.008, 0.008, 1, 6), wire, (c < 2 ? -1 : 1) * (W / 2 - 0.12), 0, (c % 2 ? 1 : -1) * (W / 2 - 0.12)));
  shadows(root);
  for (const m of [...beads, ...wires]) m.castShadow = false;

  return {
    size: [5.4, 6.3],
    from: [0, 4.4, 9],
    frame: (t) => {
      const open = ease(t, 0.3, 1.6);
      const gap = GAP * (0.2 + 0.8 * open) + Math.sin(t * 0.7) * 0.025 * open;
      slabs.forEach(({ g, i }) => (g.position.y = (i - 2) * gap));
      for (const w of wires) w.scale.y = tall * (gap / GAP);
      beads.forEach((b, i) => {
        const k = (t / 5 + (i * 5) / 12) % 1;
        b.position.y = (k - 0.5) * 4 * gap;
        b.visible = t > 1.2;
      });
      root.rotation.y = Math.PI / 4 + Math.sin(t * 0.25) * 0.22;
    },
  };
};

/** What AI stands on, layer by layer, from minerals to the rules written over it. */
export default function Layers({ names }: { names: string[] }) {
  const key = names.join("\n");
  const scene = useMemo(() => build(key.split("\n")), [key]);
  return <Stage build={scene} dark name="Five layers one above another: minerals, chips, computing power, models and rules" />;
}
