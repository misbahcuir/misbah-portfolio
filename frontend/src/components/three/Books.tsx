"use client";

import { useCallback } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import Stage, { ease, floor, shadows, type Built, type Ctx } from "./Stage";

const THICK = 0.3;
const MAX = 12;

function spine(text: string, ink: string, paper: string) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 110;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const family = getComputedStyle(document.body).fontFamily;
  const paint = () => {
    const g = c.getContext("2d")!;
    g.fillStyle = paper;
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = ink;
    let px = 56;
    g.font = `500 ${px}px ${family}`;
    while (g.measureText(text).width > c.width - 90 && px > 26) g.font = `500 ${(px -= 2)}px ${family}`;
    g.textBaseline = "middle";
    g.fillText(text, 45, c.height / 2 + 3);
    tex.needsUpdate = true;
  };
  paint();
  void document.fonts.ready.then(paint);
  return tex;
}

/** The courses as a stack of books, one spine each, with a graduation cap on top. */
export default function Books({ titles }: { titles: string[] }) {
  const key = JSON.stringify(titles.slice(0, MAX));
  const build = useCallback(
    ({ scene, color }: Ctx): Built => {
      const names = JSON.parse(key) as string[];
      const list = names.length ? names : ["", "", "", "", ""];
      const root = new THREE.Group();
      scene.add(root);
      const looks = [
        [color.brand, "#ffffff"],
        [color.white, `#${color.ink.getHexString()}`],
        [color.deep, "#ffffff"],
        [color.soft, `#${color.deep.getHexString()}`],
      ] as const;
      const height = list.length * THICK;
      const pages = new THREE.MeshStandardMaterial({ color: "#f3efe6", roughness: 0.9 });

      const books = list.map((title, i) => {
        const [cover, ink] = looks[i % looks.length];
        const book = new THREE.Group();
        const w = 3 - ((i * 37) % 5) * 0.07;
        const d = 2.1 - ((i * 23) % 4) * 0.08;
        const mat = new THREE.MeshStandardMaterial({ color: cover, roughness: 0.55 });
        for (const side of [1, -1]) {
          const board = new THREE.Mesh(new RoundedBoxGeometry(w, 0.035, d, 2, 0.015), mat);
          board.position.y = side * (THICK / 2 - 0.0175);
          book.add(board);
        }
        const block = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, THICK - 0.07, d - 0.1), pages);
        block.position.z = 0.02;
        book.add(block);
        const back = new THREE.Mesh(new THREE.BoxGeometry(w, THICK, 0.05), mat);
        back.position.z = d / 2;
        book.add(back);
        const face = new THREE.Mesh(
          new THREE.PlaneGeometry(w - 0.04, (w - 0.04) * (110 / 1024)),
          new THREE.MeshStandardMaterial({ map: spine(title, ink, `#${cover.getHexString()}`), roughness: 0.6 }),
        );
        face.position.z = d / 2 + 0.027;
        book.add(face);
        book.rotation.y = (((i * 53) % 7) - 3) * 0.035;
        book.position.x = (((i * 31) % 5) - 2) * 0.035;
        root.add(book);
        return book;
      });

      const cap = new THREE.Group();
      const felt = new THREE.MeshStandardMaterial({ color: color.ink, roughness: 0.75 });
      const gold = new THREE.MeshStandardMaterial({ color: color.brand, roughness: 0.4 });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.34, 40), felt);
      band.position.y = 0.17;
      const board = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.06, 1.75, 2, 0.02), felt);
      board.position.y = 0.37;
      board.rotation.y = Math.PI / 4;
      const button = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), gold);
      button.position.y = 0.42;
      const cord = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.43, 0),
            new THREE.Vector3(0.55, 0.42, 0.42),
            new THREE.Vector3(0.78, 0.36, 0.56),
            new THREE.Vector3(0.8, 0.26, 0.58),
          ]),
          32,
          0.016,
          8,
        ),
        gold,
      );
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 14), gold);
      tassel.position.set(0.8, 0.17, 0.58);
      cap.add(band, board, button, cord, tassel);
      cap.rotation.z = -0.05;
      root.add(cap);
      shadows(root);

      const base = -(height + 0.5) / 2;
      floor(scene, base);
      return {
        size: [4.9, height + 2.1],
        from: [2.2, 2.3, 8],
        frame: (t) => {
          books.forEach((b, i) => {
            const k = ease(t, i * 0.09, 0.7);
            b.position.y = base + THICK * (i + 0.5) + (1 - k) * 4;
            b.visible = k > 0;
          });
          const k = ease(t, list.length * 0.09 + 0.2);
          cap.visible = k > 0;
          cap.position.y = base + height + (1 - k) * 3 + Math.max(0, Math.sin(t * 1.1)) * 0.07 * k;
          cap.rotation.y = 0.2 + Math.sin(t * 0.55) * 0.12;
          root.rotation.y = -0.1 + Math.sin(t * 0.35) * 0.22;
        },
      };
    },
    [key],
  );
  return <Stage build={build} name="A stack of books, one for each course, with a graduation cap on top" />;
}
