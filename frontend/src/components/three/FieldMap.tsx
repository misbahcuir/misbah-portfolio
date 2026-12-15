"use client";

import { useCallback } from "react";
import * as THREE from "three";
import type { Place } from "./districts";
import Stage, { ease, floor, shadows, type Built, type Ctx } from "./Stage";

type LngLat = [number, number];

// Natural Earth, public domain.
const BORDER: LngLat[] = [
  [92.67, 22.04], [92.65, 21.32], [92.3, 21.48], [92.37, 20.67], [92.08, 21.19], [92.03, 21.7], [91.83, 22.18], [91.42, 22.77],
  [90.5, 22.81], [90.59, 22.39], [90.27, 21.84], [89.85, 22.04], [89.7, 21.86], [89.42, 21.97], [89.03, 22.06], [88.88, 22.88],
  [88.53, 23.63], [88.7, 24.23], [88.08, 24.5], [88.31, 24.87], [88.93, 25.24], [88.21, 25.77], [88.56, 26.45], [89.36, 26.01],
  [89.83, 25.97], [89.92, 25.27], [90.87, 25.13], [91.8, 25.15], [92.38, 24.98], [91.92, 24.13], [91.47, 24.07], [91.16, 23.5],
  [91.71, 22.99], [91.87, 23.62], [92.15, 23.63],
];
// The Jamuna, Padma and Meghna, simplified.
const RIVERS: LngLat[][] = [
  [[89.75, 25.9], [89.68, 25.2], [89.76, 24.5], [89.79, 23.84]],
  [[88.35, 24.48], [88.78, 24.28], [89.3, 23.95], [89.79, 23.82], [90.3, 23.48], [90.6, 23.27]],
  [[91.35, 24.75], [90.99, 24.05], [90.64, 23.55], [90.62, 23.25], [90.68, 22.85]],
];

const S = 0.82;
const flat = ([lng, lat]: LngLat) => new THREE.Vector2((lng - 90.35) * Math.cos(23.7 * (Math.PI / 180)) * S, (lat - 23.6) * S);
const TOP = 0.16;

/** Bangladesh in relief, with a pin in every district the entries mention. */
export default function FieldMap({ places }: { places: Place[] }) {
  const key = JSON.stringify(places);
  const build = useCallback(
    ({ scene, color, label }: Ctx): Built => {
      const spots = (JSON.parse(key) as Place[]).sort((a, b) => b.lat - a.lat);
      const root = new THREE.Group();
      scene.add(root);

      const outline = BORDER.map(flat);
      const land = new THREE.Mesh(
        new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: TOP, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }),
        [
          new THREE.MeshStandardMaterial({ color: color.white, roughness: 0.75 }),
          new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.5 }),
        ],
      );
      land.rotation.x = -Math.PI / 2;
      root.add(land);
      const top = TOP + 0.03;

      // The land as dots, like the globe on the home page.
      const inside: THREE.Vector2[] = [];
      for (let x = -2.2; x < 2.3; x += 0.105) {
        for (let y = -2.6; y < 2.6; y += 0.105) {
          let within = false;
          for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
            const a = outline[i];
            const b = outline[j];
            if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) within = !within;
          }
          if (within) inside.push(new THREE.Vector2(x, y));
        }
      }
      const dots = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.012, 10),
        new THREE.MeshStandardMaterial({ color: color.brand.clone().lerp(color.white, 0.55), roughness: 0.8 }),
        inside.length,
      );
      const m = new THREE.Matrix4();
      inside.forEach((p, i) => dots.setMatrixAt(i, m.makeTranslation(p.x, top + 0.004, -p.y)));
      root.add(dots);

      const water = new THREE.MeshStandardMaterial({ color: color.brand.clone().lerp(color.white, 0.25), roughness: 0.3 });
      for (const r of RIVERS) {
        const curve = new THREE.CatmullRomCurve3(r.map((p) => new THREE.Vector3(flat(p).x, top, -flat(p).y)));
        root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.026, 8), water));
      }

      const stemMat = new THREE.MeshStandardMaterial({ color: color.ink, roughness: 0.5 });
      const headMat = new THREE.MeshStandardMaterial({ color: color.deep, roughness: 0.25 });
      const pins = spots.map((s, i) => {
        const p = flat([s.lng, s.lat]);
        const high = 0.98 - (i % 2) * 0.46;
        const pin = new THREE.Group();
        pin.position.set(p.x, top, -p.y);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, high, 8), stemMat);
        stem.position.y = high / 2;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 18), headMat);
        head.position.y = high;
        const tip = new THREE.Object3D();
        tip.position.y = high + 0.12;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.09, 0.115, 40),
          new THREE.MeshBasicMaterial({ color: color.brand, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.025;
        const rise = new THREE.Group();
        rise.add(stem, head, tip);
        pin.add(rise, ring);
        root.add(pin);
        label(s.name, tip);
        return { rise, ring };
      });
      shadows(root);
      dots.castShadow = false;
      for (const { ring } of pins) ring.castShadow = ring.receiveShadow = false;
      floor(scene, -0.35);

      return {
        size: [5.1, 5.9],
        from: [0.6, 6.2, 5.2],
        frame: (t) => {
          const k = ease(t, 0, 1.2);
          root.position.y = (1 - k) * -1.2;
          root.rotation.y = (1 - k) * -0.9 + Math.sin(t * 0.3) * 0.16;
          pins.forEach(({ rise, ring }, i) => {
            rise.scale.setScalar(Math.max(0.001, ease(t, 0.8 + i * 0.16, 0.6)));
            const wave = (t / 2.6 + i * 0.23) % 1;
            ring.scale.setScalar(1 + wave * 2.2);
            ring.material.opacity = 0.7 * (1 - wave) * ease(t, 1);
          });
        },
      };
    },
    [key],
  );
  const where = places.map((p) => p.name).join(", ");
  return <Stage build={build} name={`A 3D map of Bangladesh${where ? ` with pins at ${where}` : ""}`} />;
}
