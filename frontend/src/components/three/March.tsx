"use client";

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { PROFILE, type Kind } from "./profiles";
import Stage, { ease, shadows, type Built, type Ctx } from "./Stage";

const S = 0.95; // one square
const BEAT = 1.7; // seconds a step
const LANES = 5;
const AHEAD = 2;
const BEHIND = 5;

// Piece, squares behind the king, lane from the middle.
const TEAM: [Kind, number, number][] = [
  ["king", 0, 0],
  ["pawn", 1, -1],
  ["pawn", 1, 1],
  ["pawn", 2, -2],
  ["pawn", 2, 0],
  ["pawn", 2, 2],
  ["pawn", 3, -1],
  ["pawn", 3, 1],
];

function build({ scene, color, pointer }: Ctx): Built {
  scene.environmentIntensity = 0.55;
  const root = new THREE.Group();
  scene.add(root);
  const ink = color.deep.clone().lerp(color.ink, 0.6);
  const brand = new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.4 });
  const pale = new THREE.MeshStandardMaterial({ color: color.white, roughness: 0.45 });
  const leader = new THREE.MeshPhysicalMaterial({ color: ink, roughness: 0.18, clearcoat: 1 });
  const follower = new THREE.MeshPhysicalMaterial({ color: color.white, roughness: 0.25, clearcoat: 1 });

  // The board never ends: squares rise in front of the king and sink behind the last pawn.
  const block = new RoundedBoxGeometry(S * 0.98, 0.5, S * 0.98, 2, 0.04).translate(0, -0.25, 0);
  const columns = Array.from({ length: AHEAD + BEHIND + 1 }, () => {
    const g = new THREE.Group();
    const squares = Array.from({ length: LANES }, (_, lane) => {
      const m = new THREE.Mesh(block, brand);
      m.position.z = (lane - (LANES - 1) / 2) * S;
      g.add(m);
      return m;
    });
    root.add(g);
    return { g, squares };
  });

  const team = TEAM.map(([kind, back, lane]) => {
    const p = new THREE.Group();
    const mat = kind === "king" ? leader : follower;
    p.add(new THREE.Mesh(new THREE.LatheGeometry(PROFILE[kind].map(([a, b]) => new THREE.Vector2(a, b)), 44), mat));
    if (kind === "king")
      for (const [w, h] of [[0.06, 0.28], [0.2, 0.06]]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, w), mat);
        bar.position.y = 1.76;
        p.add(bar);
      }
    root.add(p);
    return { p, back, lane, size: kind === "king" ? 1.45 : 1.1, wait: back * 0.16 + Math.abs(lane) * 0.04 };
  });
  shadows(root);

  // A ring spreads from the king each time it lands.
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 64), new THREE.MeshBasicMaterial({ color: color.brand, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  root.add(ring);

  return {
    size: [7.4, 6.4],
    from: [1.2, 4.6, 8.4],
    frame: (t) => {
      const clock = Math.max(0, t - 1.6) / BEAT;
      // The view glides along with the team while each piece moves square by square.
      const glide = clock - 0.4 + 0.4 * Math.exp(-clock);
      const first = Math.floor(glide);
      columns.forEach(({ g, squares }, i) => {
        const n = first - BEHIND + i + 1;
        const at = n - glide;
        const edge = Math.min(1, Math.max(0, AHEAD + 0.75 - at)) * Math.min(1, Math.max(0, at + BEHIND - 0.5));
        const k = edge * edge * (3 - 2 * edge) * ease(t, 0.05 + i * 0.08, 0.8);
        g.position.set(at * S, (1 - k) * -1.1, 0);
        g.visible = k > 0.01;
        squares.forEach((m, lane) => (m.material = (((n + lane) % 2) + 2) % 2 ? brand : pale));
      });
      let land = 0;
      team.forEach(({ p, back, lane, size, wait }, i) => {
        const own = Math.max(0, clock - wait);
        const raw = Math.min(1, (own % 1) / 0.38);
        const go = raw * raw * (3 - 2 * raw);
        const k = ease(t, 0.5 + i * 0.09, 0.7);
        const x = (Math.floor(own) + go - back - glide) * S;
        p.position.set(x, Math.sin(go * Math.PI) * 0.55 + (1 - k) * 2.5, lane * S);
        p.rotation.z = -Math.sin(go * Math.PI) * 0.12;
        p.scale.setScalar(Math.max(0.001, size * k));
        if (!i) {
          land = Math.max(0, ((own % 1) - 0.38) / 0.62);
          ring.position.set(x, 0.02, 0);
        }
      });
      ring.visible = t > 1.6 && land > 0;
      ring.scale.setScalar(0.5 + land * 1.1);
      ring.material.opacity = 0.8 * (1 - land);
      root.position.set(0.75, -0.7, 0.2);
      root.rotation.y = -0.62 + Math.sin(t * 0.25) * 0.12 + pointer.x * 0.12;
    },
  };
}

/** A king stepping forward one square at a time, with its pawns following. */
export default function March() {
  return <Stage build={build} name="A chess king stepping across a moving board, followed by a group of pawns" />;
}
