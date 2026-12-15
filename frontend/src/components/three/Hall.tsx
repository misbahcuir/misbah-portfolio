"use client";

import * as THREE from "three";
import Stage, { ease, floor, type Ctx } from "./Stage";

const ROWS = 8;
const STEP = 0.16;

function build({ scene, color }: Ctx) {
  const root = new THREE.Group();
  scene.add(root);

  // Seats in arcs facing the speaker, rising row by row: about 300 people.
  const people: { x: number; y: number; z: number; face: number; row: number; a: number }[] = [];
  const stand = new THREE.MeshStandardMaterial({ color: color.white, roughness: 0.85 });
  for (let r = 0; r < ROWS; r++) {
    const radius = 1.75 + r * 0.42;
    const seats = Math.floor((Math.PI * radius) / 0.295);
    for (let s = 0; s < seats; s++) {
      const a = 0.06 + ((Math.PI - 0.12) * (s + 0.5)) / seats;
      people.push({ x: Math.cos(a) * radius, y: STEP * (r + 1), z: -Math.sin(a) * radius, face: a, row: r, a });
    }
    const tier = new THREE.Shape();
    tier.absarc(0, 0, radius + 0.21, 0, Math.PI, false);
    tier.absarc(0, 0, radius - 0.21, Math.PI, 0, true);
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(tier, { depth: STEP * (r + 1), bevelEnabled: false, curveSegments: 64 }), stand);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = mesh.castShadow = true;
    root.add(mesh);
  }

  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.075, 0.12, 4, 12), new THREE.MeshStandardMaterial({ roughness: 0.6 }), people.length);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.062, 16, 12), new THREE.MeshStandardMaterial({ roughness: 0.6 }), people.length);
  const tones = [color.brand, color.deep, color.brand.clone().lerp(color.white, 0.45), color.brand.clone().lerp(color.white, 0.7), color.ink];
  people.forEach((_, i) => {
    const tone = tones[(i * 7 + Math.floor(i / 3)) % tones.length];
    body.setColorAt(i, tone);
    head.setColorAt(i, tone);
  });
  body.castShadow = head.castShadow = body.receiveShadow = true;
  body.frustumCulled = head.frustumCulled = false;
  root.add(body, head);

  // The speaker at the lectern.
  const speaker = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: color.deep, roughness: 0.4 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1, 0.1, 64), stand);
  disc.position.y = 0.05;
  const desk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.24), dark);
  desk.position.set(0, 0.31, -0.22);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.26, 6, 16), new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.5 }));
  torso.position.set(0, 0.35, 0.12);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), torso.material);
  face.position.set(0, 0.7, 0.12);
  speaker.add(disc, desk, torso, face);
  speaker.traverse((o) => (o.castShadow = o.receiveShadow = true));
  root.add(speaker);

  // What is said travels out through the hall.
  const waves = [0, 1, 2].map(() => {
    const w = new THREE.Mesh(
      new THREE.RingGeometry(0.985, 1, 96, 1, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: color.brand, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
    );
    w.rotation.x = -Math.PI / 2;
    root.add(w);
    return w;
  });
  floor(scene, -0.9, 0.1);
  root.position.set(0, -0.9, 1.9);

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const pos = new THREE.Vector3();
  const size = new THREE.Vector3();
  return {
    size: [11.2, 4.6] as [number, number],
    from: [0, 4.4, 9] as [number, number, number],
    frame: (t: number) => {
      people.forEach((p, i) => {
        const k = ease(t, 0.2 + p.row * 0.1 + Math.abs(p.a - Math.PI / 2) * 0.25, 0.6);
        const hop = Math.max(0, Math.sin(t * 1.9 - p.row * 0.75)) ** 6 * 0.085;
        q.setFromAxisAngle(up, p.face);
        size.setScalar(Math.max(0.001, k));
        body.setMatrixAt(i, m.compose(pos.set(p.x, p.y + 0.12 * k + hop, p.z), q, size));
        head.setMatrixAt(i, m.compose(pos.set(p.x, p.y + 0.31 * k + hop, p.z), q, size));
      });
      body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
      waves.forEach((w, i) => {
        const k = (t / 3.3 + i / 3) % 1;
        w.scale.setScalar(0.9 + k * 4);
        w.position.y = 0.12 + k * STEP * (ROWS + 2);
        w.material.opacity = 0.5 * (1 - k) * ease(t, 1.2);
      });
      root.rotation.y = Math.sin(t * 0.28) * 0.14;
    },
  };
}

/** A full conference hall listening to one speaker. */
export default function Hall() {
  return <Stage build={build} name="A conference hall of about three hundred people facing a speaker" />;
}
