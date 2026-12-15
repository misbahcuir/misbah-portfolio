"use client";

import * as THREE from "three";
import globe from "@/content/globe-dots.json";
import Stage, { ease, type Ctx } from "./Stage";

const LAND = globe.land as unknown as [number, number][];
const RAD = Math.PI / 180;
const at = ([lat, lng]: [number, number], r: number) =>
  new THREE.Vector3(Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lng * RAD)).multiplyScalar(r);

const TRAIL = 46;

function build({ scene, color }: Ctx) {
  scene.add(new THREE.HemisphereLight(color.white, color.soft, 1));
  const world = new THREE.Group();
  scene.add(world);
  world.add(new THREE.Mesh(new THREE.SphereGeometry(1.25, 64, 48), new THREE.MeshStandardMaterial({ color: color.white, roughness: 0.6 })));
  const dots = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.021, 8, 6),
    new THREE.MeshStandardMaterial({ color: color.brand.clone().lerp(color.white, 0.2), roughness: 0.7 }),
    LAND.length,
  );
  const m = new THREE.Matrix4();
  LAND.forEach((p, i) => dots.setMatrixAt(i, m.setPosition(at(p, 1.255))));
  world.add(dots);
  const home = new THREE.Group();
  home.position.copy(at(globe.places.dhaka as [number, number], 1.26));
  home.lookAt(0, 0, 0);
  const homeDot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), new THREE.MeshStandardMaterial({ color: color.deep, roughness: 0.3 }));
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.075, 0.09, 40),
    new THREE.MeshBasicMaterial({ color: color.brand, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
  );
  home.add(homeDot, ring);
  world.add(home);

  // One folded sheet: two wings and a keel.
  const plane = new THREE.Group();
  const tri = (pts: number[][], c: THREE.Color) => {
    const g = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...(p as [number, number, number]))));
    g.computeVertexNormals();
    plane.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, side: THREE.DoubleSide })));
  };
  const nose = [0, 0, 0.5];
  tri([nose, [-0.42, 0.07, -0.4], [-0.05, 0, -0.34]], color.brand);
  tri([nose, [0.05, 0, -0.34], [0.42, 0.07, -0.4]], color.brand.clone().lerp(color.white, 0.25));
  tri([nose, [-0.05, 0, -0.34], [0, -0.17, -0.34]], color.deep);
  tri([nose, [0, -0.17, -0.34], [0.05, 0, -0.34]], color.deep);
  plane.scale.setScalar(1.25);
  scene.add(plane);

  // Once round the world with a loop in the middle.
  const path = new THREE.CatmullRomCurve3(
    [
      [2.1, 0.1, 0.5], [1.35, 0.75, 1.6], [0.1, 0.55, 2.05], [-1.2, 0.2, 1.75], [-2.05, 0.6, 0.7], [-1.9, 1.35, 0.1], [-1.35, 1.2, 0.75],
      [-1.75, 0.35, 0.6], [-2.1, -0.2, -0.5], [-1.2, -0.1, -1.8], [0.3, 0.25, -2.1], [1.6, 0.2, -1.3],
    ].map((p) => new THREE.Vector3(...(p as [number, number, number]))),
    true,
  );
  for (const q of path.points) q.multiply(new THREE.Vector3(0.94, 1, 0.8));
  const trail = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: color.brand }), TRAIL);
  trail.frustumCulled = false;
  scene.add(trail);

  const p = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const none = new THREE.Quaternion();
  const size = new THREE.Vector3();
  return {
    size: [5.1, 3.6] as [number, number],
    from: [0, 1.5, 8] as [number, number, number],
    frame: (t: number) => {
      const k = ease(t, 0, 1.2);
      world.scale.setScalar(0.6 + 0.4 * k);
      world.rotation.y = -88 * RAD + (1 - k) * -1.6 + Math.sin(t * 0.14) * 0.55;
      const pulse = (t / 2.4) % 1;
      ring.scale.setScalar(1 + pulse * 2);
      ring.material.opacity = 0.7 * (1 - pulse);
      const u = (t / 13 + 0.05) % 1;
      path.getPointAt(u, p);
      path.getPointAt((u + 0.012) % 1, ahead);
      plane.position.copy(p);
      plane.lookAt(ahead);
      plane.rotateZ(Math.sin(t * 1.3) * 0.22);
      for (let i = 0; i < TRAIL; i++) {
        path.getPointAt((((u - 0.03 - i * 0.0065) % 1) + 1) % 1, p);
        trail.setMatrixAt(i, m.compose(p, none, size.setScalar(Math.max(0.001, 1 - i / TRAIL))));
      }
      trail.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A paper plane carrying a message round the world. */
export default function Plane() {
  return <Stage build={build} name="A paper plane flying round a globe, with Dhaka marked" />;
}
