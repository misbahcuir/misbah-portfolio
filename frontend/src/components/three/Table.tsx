"use client";

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import Stage, { ease, floor, shadows, type Built, type Ctx } from "./Stage";

const SEATS = 12;

/** The top of a chip with "AI" printed on it. */
function print(ink: string, paper: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const family = getComputedStyle(document.body).fontFamily;
  const paint = () => {
    const g = c.getContext("2d")!;
    g.fillStyle = paper;
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = ink;
    g.font = `700 270px ${family}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("AI", 256, 274);
    tex.needsUpdate = true;
  };
  paint();
  void document.fonts.ready.then(paint);
  return tex;
}

function build({ scene, color }: Ctx): Built {
  const root = new THREE.Group();
  root.position.y = -0.55;
  scene.add(root);
  const white = new THREE.MeshStandardMaterial({ color: color.white, roughness: 0.5 });
  const brand = new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.45 });
  const deep = new THREE.MeshStandardMaterial({ color: color.deep, roughness: 0.5 });
  const soft = new THREE.MeshStandardMaterial({ color: color.brand.clone().lerp(color.white, 0.55), roughness: 0.6 });
  const add = (to: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    to.add(m);
    return m;
  };

  add(root, new THREE.CylinderGeometry(2.05, 2.05, 0.1, 96), white, 0, 0.95);
  add(root, new THREE.CylinderGeometry(2.06, 1.98, 0.08, 96), brand, 0, 0.86);
  add(root, new THREE.CylinderGeometry(0.55, 0.95, 0.82, 64), deep, 0, 0.41);

  const chip = new THREE.Group();
  root.add(chip);
  add(chip, new RoundedBoxGeometry(1.2, 0.1, 1.2, 3, 0.04), brand);
  const die = add(chip, new RoundedBoxGeometry(0.88, 0.12, 0.88, 3, 0.04), new THREE.MeshStandardMaterial({ color: color.ink, roughness: 0.35 }), 0, 0.1);
  const face = add(
    die,
    new THREE.PlaneGeometry(0.78, 0.78),
    new THREE.MeshStandardMaterial({ map: print("#ffffff", `#${color.ink.getHexString()}`), roughness: 0.4 }),
    0,
    0.0615,
  );
  face.rotation.x = -Math.PI / 2;
  const pin = new THREE.BoxGeometry(0.06, 0.04, 0.12);
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 7; i++) {
      const leg = add(new THREE.Group(), pin, soft, (i - 3) * 0.15, -0.02, 0.64);
      leg.parent!.rotation.y = (side * Math.PI) / 2;
      chip.add(leg.parent!);
    }
  }

  // A place for each delegation: chair, name plate, microphone, and a line from the chip.
  const places = Array.from({ length: SEATS }, (_, i) => {
    const turn = new THREE.Group();
    turn.rotation.y = (i / SEATS) * Math.PI * 2;
    root.add(turn);
    const chair = new THREE.Group();
    chair.position.z = 2.62;
    turn.add(chair);
    const cloth = [brand, deep, soft][i % 3];
    add(chair, new RoundedBoxGeometry(0.56, 0.12, 0.52, 3, 0.05), cloth, 0, 0.55);
    add(chair, new RoundedBoxGeometry(0.56, 0.72, 0.1, 3, 0.05), cloth, 0, 0.98, 0.25).rotation.x = 0.12;
    add(chair, new THREE.CylinderGeometry(0.035, 0.035, 0.5, 12), deep, 0, 0.26);
    add(chair, new THREE.CylinderGeometry(0.22, 0.24, 0.04, 32), deep, 0, 0.02);

    add(turn, new THREE.BoxGeometry(0.014, 0.006, 0.95), soft, 0, 1.003, 1.13);
    add(turn, new RoundedBoxGeometry(0.36, 0.13, 0.05, 2, 0.015), deep, 0, 1.07, 1.72).rotation.x = -0.25;
    const stem = add(turn, new THREE.CylinderGeometry(0.011, 0.011, 0.28, 8), deep, 0.27, 1.13, 1.7);
    stem.rotation.x = 0.35;
    const light = new THREE.MeshStandardMaterial({ color: color.deep, emissive: color.brand, emissiveIntensity: 0, roughness: 0.4 });
    const mic = add(turn, new THREE.SphereGeometry(0.04, 16, 12), light, 0.27, 1.27, 1.75);
    const pulse = add(turn, new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: color.brand }), 0, 1.03);
    return { chair, light, mic, pulse };
  });
  shadows(root);
  floor(scene, -0.55, 0.13);

  return {
    size: [6.9, 5],
    from: [0, 4.6, 7.4],
    frame: (t) => {
      root.rotation.y = 0.26 + t * 0.07;
      chip.rotation.y = -root.rotation.y + 0.35 + Math.sin(t * 0.3) * 0.2; // the print stays readable while the table turns
      const up = ease(t, 0.5, 1.2);
      chip.position.y = 1.06 + (1 - up) * 0.9 + (0.24 + Math.sin(t * 1.3) * 0.05) * up;
      places.forEach(({ chair, light, mic, pulse }, i) => {
        const k = ease(t, 0.15 + i * 0.05, 0.8);
        chair.position.z = 2.62 + (1 - k) * 0.8;
        chair.scale.setScalar(Math.max(0.001, k));
        // Every place hears from the chip in turn, then its microphone lights.
        const run = (t / 4 + ((i * 5) % SEATS) / SEATS) % 1;
        const go = Math.min(1, run / 0.3);
        pulse.visible = t > 1.4 && run < 0.3;
        pulse.position.z = 0.65 + go * 0.95;
        const on = run < 0.3 ? 0 : Math.max(0, 1 - (run - 0.3) / 0.4);
        light.emissiveIntensity = on * 2.2;
        mic.scale.setScalar(1 + on * 0.7);
      });
    },
  };
}

/** Delegations round one table, with AI in the middle of it. */
export default function Table() {
  return <Stage build={build} name="Twelve seats round a conference table with an AI chip in the middle" />;
}
