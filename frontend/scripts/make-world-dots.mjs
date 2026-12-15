// Generates src/content/world-dots.json: the dots of a world map and the map positions of the
// places the hero's network connects. Run again with `node scripts/make-world-dots.mjs` to change them.
import DottedMap from "dotted-map";
import { writeFileSync } from "node:fs";

const map = new DottedMap({ height: 70, grid: "diagonal" });
const places = {
  dhaka: [23.81, 90.41],
  washington: [38.9, -77.04],
  brussels: [50.85, 4.35],
  beijing: [39.9, 116.4],
  delhi: [28.61, 77.21],
  taipei: [25.03, 121.56],
  tokyo: [35.68, 139.69],
  geneva: [46.2, 6.14],
  sanfrancisco: [37.77, -122.42],
  singapore: [1.35, 103.82],
  nairobi: [-1.29, 36.82],
  brasilia: [-15.79, -47.88],
};
const pins = Object.fromEntries(
  Object.entries(places).map(([k, [lat, lng]]) => {
    const p = map.getPin({ lat, lng });
    return [k, [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100]];
  }),
);
const pts = map.getPoints().map((p) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100]);
const w = Math.max(...pts.map((p) => p[0])) + 1;
const h = Math.max(...pts.map((p) => p[1])) + 1;
writeFileSync(new URL("../src/content/world-dots.json", import.meta.url), JSON.stringify({ w, h, dots: pts, pins }));
console.log(`dots ${pts.length}, size ${w}x${h}`, pins);

// Globe: land points as [lat, lng] on an even grid, for the rotating globe in "Right now".
// A grid point is land when its nearest map dot is on land.
const fine = new DottedMap({ height: 120, grid: "vertical" });
const land = new Set(fine.getPoints().map((p) => `${p.x},${p.y}`));
const globe = [];
for (let lat = -58; lat <= 76; lat += 3) {
  const step = 3 / Math.max(0.35, Math.cos((lat * Math.PI) / 180));
  for (let lng = -180; lng < 180; lng += step) {
    const p = fine.getPin({ lat, lng });
    if (land.has(`${p.x},${p.y}`)) globe.push([lat, Math.round(lng * 10) / 10]);
  }
}
writeFileSync(new URL("../src/content/globe-dots.json", import.meta.url), JSON.stringify({ land: globe, places }));
console.log(`globe points ${globe.length}`);
