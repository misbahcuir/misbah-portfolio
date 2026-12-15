"use client";

import * as THREE from "three";
import Stage, { ease, type Ctx } from "./Stage";

// Each crystal: lean, direction, length, thickness.
const SHARDS: [number, number, number, number][] = [
  [0.04, 0, 2.5, 0.42], [0.42, 0.5, 1.9, 0.32], [0.5, 1.7, 1.6, 0.3], [0.38, 2.9, 2.05, 0.34], [0.55, 4.0, 1.5, 0.28],
  [0.4, 5.2, 1.75, 0.31], [0.85, 0.1, 1.05, 0.22], [0.9, 1.15, 1.2, 0.2], [0.82, 2.3, 1.1, 0.22], [0.95, 3.45, 1.0, 0.2], [0.88, 4.6, 1.15, 0.22],
];

function shard(length: number, r: number) {
  const pts = [[0, 0], [r * 0.8, 0], [r, length * 0.3], [r * 0.9, length * 0.74], [0, length]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 6).toNonIndexed();
}

function build({ scene, color }: Ctx) {
  scene.environmentIntensity = 1.1;
  const root = new THREE.Group();
  scene.add(root);
  const tones = [color.brand.clone().lerp(color.white, 0.35), color.brand.clone().lerp(color.white, 0.6), color.brand.clone().lerp(color.white, 0.12)];
  const up = new THREE.Vector3(0, 1, 0);
  const shards = SHARDS.map(([lean, turn, length, r], i) => {
    const geo = shard(length, r);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({ color: tones[i % 3], roughness: 0.12, metalness: 0.05, clearcoat: 1, flatShading: true, transparent: true, opacity: 0.93 }),
    );
    const dir = new THREE.Vector3(Math.sin(lean) * Math.cos(turn), Math.cos(lean), Math.sin(lean) * Math.sin(turn));
    mesh.quaternion.setFromUnitVectors(up, dir);
    mesh.position.y = -1.15;
    root.add(mesh);
    return mesh;
  });
  const rock = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 1),
    new THREE.MeshStandardMaterial({ color: color.deep.clone().lerp(color.ink, 0.45), roughness: 0.9, flatShading: true }),
  );
  rock.scale.set(1.15, 0.42, 1.15);
  rock.position.y = -1.2;
  root.add(rock);

  // The supply chain round the mineral: linked nodes on a tilted shell.
  const net = new THREE.Group();
  scene.add(net);
  const nodes = Array.from({ length: 22 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 22;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - y * y);
    return new THREE.Vector3(Math.cos(a) * r, y * 0.72, Math.sin(a) * r).multiplyScalar(2.35);
  });
  const ends: THREE.Vector3[] = [];
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => a.distanceTo(b) < 1.5 && ends.push(a, b)));
  const pale = color.brand.clone().lerp(color.white, 0.65);
  net.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(ends),
      new THREE.LineBasicMaterial({ color: pale, transparent: true, opacity: 0.28 }),
    ),
  );
  const ball = new THREE.SphereGeometry(0.045, 14, 10);
  const ballMat = new THREE.MeshBasicMaterial({ color: pale });
  for (const n of nodes) {
    const b = new THREE.Mesh(ball, ballMat);
    b.position.copy(n);
    net.add(b);
  }
  const pulses = Array.from({ length: 7 }, (_, i) => {
    const p = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: color.white }));
    net.add(p);
    return { p, i };
  });

  return {
    size: [5.2, 4.2] as [number, number],
    from: [0, 2, 8] as [number, number, number],
    frame: (t: number) => {
      shards.forEach((s, i) => s.scale.setScalar(Math.max(0.001, ease(t, 0.15 + i * 0.08, 1.1))));
      root.rotation.y = t * 0.16;
      net.rotation.y = -t * 0.08;
      net.rotation.z = 0.18;
      net.scale.setScalar(0.7 + 0.3 * ease(t, 0.2, 1.4));
      for (const { p, i } of pulses) {
        const run = t / 2.2 + i * 0.37;
        const line = (Math.floor(run) * 7 + i * 5) % (ends.length / 2);
        p.position.lerpVectors(ends[line * 2], ends[line * 2 + 1], run % 1);
      }
    },
  };
}

/** A cluster of mineral crystals inside a network: the materials the research is about. */
export default function Crystals() {
  return <Stage build={build} dark name="A cluster of mineral crystals inside a turning network of linked points" />;
}
