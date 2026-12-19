"use client";

import * as THREE from "three";
import Stage, { ease, type Built, type Ctx } from "./Stage";

type P = [number, number, number];
const BOW: P = [1, 0.58, 0];
const STERN: P = [-1, 0.58, 0];
const FRONT: P = [0.5, 0, 0];
const BACK: P = [-0.5, 0, 0];
const TOP: P = [0, 1.02, 0];

// Paces behind the leader, and to the side. Each boat repeats the leader's turns a little later.
const FOLLOWERS: [number, number][] = [[1.9, -0.95], [2.0, 1.0], [3.8, -1.75], [3.7, 0.05], [3.9, 1.85], [5.6, -0.95], [5.7, 1.05]];
const TRAIL = 9;
const LEAD_X = 3.1;

/** A folded paper boat pointing along x. */
function paperBoat() {
  const faces: P[] = [];
  for (const s of [1, -1]) {
    const side: P = [0, 0.3, 0.42 * s];
    faces.push(BOW, FRONT, side, FRONT, BACK, side, BACK, STERN, side);
    faces.push(TOP, [0.52, 0.28, 0], side, TOP, side, [-0.52, 0.28, 0]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(faces.flat(), 3));
  g.computeVertexNormals();
  return g;
}

const sea = (x: number, z: number, t: number) => 0.13 * Math.sin(0.9 * x + 0.5 * z + 1.7 * t) + 0.08 * Math.sin(1.4 * z - 0.6 * x + 1.2 * t) + 0.04 * Math.sin(2.3 * x + 2.6 * t);
const course = (t: number) => Math.sin(t * 0.5) * 1.05;

function build({ scene, color, pointer }: Ctx): Built {
  scene.environmentIntensity = 0.5;
  const root = new THREE.Group();
  scene.add(root);

  const water = new THREE.PlaneGeometry(34, 21, 96, 60).rotateX(-Math.PI / 2).translate(0, 0, 4.6);
  const surface = new THREE.Mesh(water, new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.45, flatShading: true }));
  surface.receiveShadow = true;
  surface.frustumCulled = false;
  root.add(surface);
  const at = water.attributes.position as THREE.BufferAttribute;

  const shape = paperBoat();
  const white = new THREE.MeshStandardMaterial({ color: color.white, roughness: 0.75, side: THREE.DoubleSide, flatShading: true });
  const dark = new THREE.MeshStandardMaterial({ color: color.ink, roughness: 0.6, side: THREE.DoubleSide, flatShading: true });
  const boats = [[0, 0] as [number, number], ...FOLLOWERS].map(([back, side], i) => {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(shape, i ? white : dark);
    hull.castShadow = hull.receiveShadow = true;
    g.add(hull);
    root.add(g);
    return { g, back, side, size: i ? 0.72 : 1.12 };
  });

  // The leader's flag, which ripples as it sails.
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.75, 10), white);
  pole.position.y = 1.3;
  const cloth = new THREE.PlaneGeometry(0.62, 0.36, 12, 1).translate(-0.31, 0, 0);
  const flag = new THREE.Mesh(cloth, white);
  flag.position.y = 1.48;
  pole.castShadow = flag.castShadow = true;
  boats[0].g.add(pole, flag);
  const flagAt = cloth.attributes.position as THREE.BufferAttribute;

  // Foam each boat leaves along the way it came.
  const foam = new THREE.InstancedMesh(new THREE.CircleGeometry(0.11, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: color.soft, transparent: true, opacity: 0.75 }), boats.length * TRAIL);
  foam.frustumCulled = false;
  root.add(foam);

  const m = new THREE.Matrix4();
  const flat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const size = new THREE.Vector3();
  root.position.y = -0.9;
  return {
    size: [10.6, 4.7],
    from: [2.6, 4.2, 8.6],
    frame: (t) => {
      for (let i = 0; i < at.count; i++) at.setY(i, sea(at.getX(i), at.getZ(i), t));
      at.needsUpdate = true;
      for (let i = 0; i < flagAt.count; i++) {
        const x = flagAt.getX(i);
        flagAt.setZ(i, Math.sin(x * 9 + t * 7) * 0.07 * -x * 1.6);
      }
      flagAt.needsUpdate = true;

      boats.forEach(({ g, back, side, size: s }, b) => {
        const late = t - back * 0.42;
        const k = ease(t, 0.1 + b * 0.14, 1.8);
        const x = LEAD_X - back + Math.sin(t * 0.7 + b * 2.1) * 0.12 - (1 - k) * 9;
        const z = course(late) + side;
        const y = sea(x, z, t);
        g.position.set(x, y - 0.07, z);
        g.scale.setScalar(s);
        g.rotation.set(Math.atan(sea(x, z + 0.3, t) - sea(x, z - 0.3, t)) * -0.9, -Math.atan(Math.cos(late * 0.5) * 0.45), Math.atan((sea(x + 0.5, z, t) - sea(x - 0.5, z, t)) * 1.1), "YXZ");
        for (let n = 0; n < TRAIL; n++) {
          const gone = (n + ((t * 2.2) % 1)) * 0.3;
          const fx = x - 0.85 * s - gone;
          const fz = course(late - gone * 0.42) + side + (n % 2 ? 1 : -1) * gone * 0.16;
          const fade = Math.max(0.001, (1 - gone / (TRAIL * 0.3)) * s);
          foam.setMatrixAt(b * TRAIL + n, m.compose(pos.set(fx, sea(fx, fz, t) + 0.04, fz), flat, size.set(fade * 1.3, 1, fade)));
        }
      });
      foam.instanceMatrix.needsUpdate = true;
      root.rotation.y = Math.sin(t * 0.2) * 0.07 + pointer.x * 0.08;
    },
  };
}

/** A fleet of paper boats following the one that leads. */
export default function Fleet() {
  return <Stage build={build} name="A fleet of white paper boats following a dark one with a flag across the waves" />;
}
