"use client";

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import Stage, { ease, shadows, type Built, type Ctx } from "./Stage";

type Kind = "pawn" | "rook" | "bishop" | "queen" | "king";
const PROFILE: Record<Kind, [number, number][]> = {
  pawn: [[0.3, 0], [0.3, 0.08], [0.22, 0.14], [0.13, 0.26], [0.1, 0.5], [0.18, 0.54], [0.1, 0.6], [0.17, 0.7], [0.18, 0.78], [0.12, 0.89], [0, 0.93]],
  rook: [[0.34, 0], [0.34, 0.1], [0.25, 0.17], [0.18, 0.32], [0.17, 0.72], [0.27, 0.8], [0.28, 1.02], [0.2, 1.02], [0.19, 0.92], [0, 0.92]],
  bishop: [[0.33, 0], [0.33, 0.1], [0.23, 0.17], [0.13, 0.36], [0.1, 0.78], [0.2, 0.83], [0.11, 0.89], [0.19, 1.03], [0.15, 1.2], [0.05, 1.33], [0.06, 1.39], [0, 1.43]],
  queen: [[0.37, 0], [0.37, 0.11], [0.26, 0.19], [0.15, 0.42], [0.11, 1.0], [0.23, 1.06], [0.13, 1.13], [0.25, 1.44], [0.16, 1.4], [0.07, 1.48], [0.07, 1.56], [0, 1.6]],
  king: [[0.38, 0], [0.38, 0.12], [0.27, 0.2], [0.16, 0.44], [0.13, 1.08], [0.25, 1.14], [0.14, 1.21], [0.23, 1.52], [0.14, 1.6], [0, 1.64]],
};
type Piece = [Kind, 0 | 1, number, number];
const SET: Piece[] = [
  ["king", 0, 6, 7], ["queen", 0, 3, 6], ["rook", 0, 4, 7], ["bishop", 0, 2, 5], ["pawn", 0, 5, 6], ["pawn", 0, 6, 6], ["pawn", 0, 7, 5], ["pawn", 0, 1, 6],
  ["king", 1, 1, 0], ["queen", 1, 4, 1], ["rook", 1, 3, 0], ["bishop", 1, 6, 2], ["pawn", 1, 0, 1], ["pawn", 1, 1, 1], ["pawn", 1, 2, 2], ["pawn", 1, 6, 1], ["rook", 1, 7, 0],
];
// Piece, to column, to row. The last moves bring everyone home, so it loops.
const MOVES: [number, number, number][] = [[3, 5, 2], [11, 6, 5], [1, 1, 4], [9, 7, 4], [2, 4, 5], [10, 3, 2], [2, 4, 7], [10, 3, 0], [1, 3, 6], [9, 4, 1], [3, 2, 5], [11, 6, 2]];
const BEAT = 1.9;

function build({ scene, color, pointer }: Ctx): Built {
  scene.environmentIntensity = 0.55;
  const root = new THREE.Group();
  scene.add(root);
  const x = (c: number) => (c - 3.5) * 0.9;
  const ink = color.deep.clone().lerp(color.ink, 0.6);
  const dark = new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.35 });
  const pale = new THREE.MeshStandardMaterial({ color: color.white, roughness: 0.4 });
  const frame = new THREE.Mesh(new RoundedBoxGeometry(7.9, 0.3, 7.9, 3, 0.08), new THREE.MeshStandardMaterial({ color: ink, roughness: 0.3 }));
  frame.position.y = -0.17;
  root.add(frame);
  const tile = new THREE.BoxGeometry(0.88, 0.05, 0.88);
  for (let c = 0; c < 8; c++)
    for (let r = 0; r < 8; r++) {
      const s = new THREE.Mesh(tile, (c + r) % 2 ? dark : pale);
      s.position.set(x(c), 0, x(r));
      root.add(s);
    }

  // The two sides, and the prize between them.
  const sides = [
    new THREE.MeshPhysicalMaterial({ color: color.white, roughness: 0.22, clearcoat: 1 }),
    new THREE.MeshPhysicalMaterial({ color: ink, roughness: 0.18, clearcoat: 1 }),
  ];
  const pieces = SET.map(([kind, side, c, r]) => {
    const p = new THREE.Group();
    p.add(new THREE.Mesh(new THREE.LatheGeometry(PROFILE[kind].map(([a, b]) => new THREE.Vector2(a, b)), 40), sides[side]));
    if (kind === "king")
      for (const s of [[0.06, 0.28], [0.2, 0.06]]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(s[0], s[1], 0.06), sides[side]);
        bar.position.y = 1.76;
        p.add(bar);
      }
    p.scale.setScalar(1.12);
    p.position.set(x(c), 0.025, x(r));
    root.add(p);
    return p;
  });
  const chip = new THREE.Group();
  const board = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.12, 1.15, 3, 0.04), dark);
  const die = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.14, 0.8, 3, 0.04), new THREE.MeshStandardMaterial({ color: color.ink, roughness: 0.25 }));
  die.position.y = 0.11;
  const core = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.04, 0.34, 2, 0.02), new THREE.MeshStandardMaterial({ color: color.brand, emissive: color.brand, emissiveIntensity: 1.5 }));
  core.position.y = 0.19;
  chip.add(board, die, core);
  for (let side = 0; side < 4; side++)
    for (let i = -2; i <= 2; i++) {
      const holder = new THREE.Group();
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.14), pale);
      pin.position.set(i * 0.2, 0, 0.62);
      holder.rotation.y = (side * Math.PI) / 2;
      holder.add(pin);
      chip.add(holder);
    }
  root.add(chip);
  shadows(root);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 64), new THREE.MeshBasicMaterial({ color: color.white, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.05;
  root.add(halo);

  const spot = (i: number, done: number): [number, number] => {
    for (let k = done - 1; k >= 0; k--) if (MOVES[k][0] === i) return [MOVES[k][1], MOVES[k][2]];
    return [SET[i][2], SET[i][3]];
  };
  return {
    size: [11.4, 7.6],
    from: [5.5, 6, 8.6],
    frame: (t) => {
      const clock = Math.max(0, t - 2) / BEAT;
      const step = Math.floor(clock) % MOVES.length;
      const raw = Math.min(1, (clock % 1) / 0.6);
      const go = t < 2 ? 0 : raw * raw * (3 - 2 * raw);
      pieces.forEach((p, i) => {
        const [c, r] = spot(i, step);
        let px = c;
        let pr = r;
        let hop = 0;
        if (MOVES[step][0] === i) {
          px += (MOVES[step][1] - c) * go;
          pr += (MOVES[step][2] - r) * go;
          hop = Math.sin(go * Math.PI) * 1.35;
        }
        const k = ease(t, 0.2 + i * 0.06, 0.8);
        p.position.set(x(px), 0.025 + hop + (1 - k) * 3, x(pr));
        p.scale.setScalar(Math.max(0.001, 1.12 * k));
      });
      chip.scale.setScalar(1.35);
      chip.position.y = 0.95 + Math.sin(t * 1.4) * 0.1;
      chip.rotation.y = t * 0.4;
      const w = (t / 2.6) % 1;
      halo.scale.setScalar(0.5 + w * 1.5);
      halo.material.opacity = 0.7 * (1 - w);
      root.rotation.y = -0.15 + Math.sin(t * 0.13) * 0.22 + pointer.x * 0.15;
    },
  };
}

/** States as players, with AI as the piece everyone wants. */
export default function Chess() {
  return <Stage build={build} dark name="A chess game played round an AI chip in the middle of the board" />;
}
