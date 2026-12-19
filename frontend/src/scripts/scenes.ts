import type { SceneId } from "@/components/three/Scene";
import type { Build } from "@/components/three/stage";
import { TAG } from "@/components/three/tag";

// Each scene and three.js itself load only on the page that shows them, a screen before they come into view.
const SCENES: Record<SceneId, (words: string[]) => Promise<Build>> = {
  Chess: async () => (await import("@/components/three/Chess")).default,
  Books: async (words) => (await import("@/components/three/Books")).default(words),
  Briefcase: async () => (await import("@/components/three/Briefcase")).default,
  Layers: async (words) => (await import("@/components/three/Layers")).default(words),
  March: async () => (await import("@/components/three/March")).default,
  Plane: async () => (await import("@/components/three/Plane")).default,
  Promotion: async () => (await import("@/components/three/Promotion")).default,
  Table: async () => (await import("@/components/three/Table")).default,
  Trophy: async () => (await import("@/components/three/Trophy")).default,
};

// The still pictures, for a device without a graphics card: there the moving scene would freeze the whole page.
// Each is public/scenes/<id>.webp, as wide and high as the scene's `size` plus 15% on every side.
const STILLS: Record<SceneId, { size: [number, number]; tags?: [number, number][] }> = {
  Chess: { size: [11.4, 7.6] },
  Books: { size: [4.9, 3.6] },
  Briefcase: { size: [6.7, 6] },
  Layers: { size: [5.4, 6.3], tags: [[79.5, 78.4], [80.4, 66], [81.5, 52.7], [82.6, 38.5], [83.7, 23.3]] },
  March: { size: [7.4, 6.4] },
  Plane: { size: [5.1, 3.6] },
  Promotion: { size: [7, 5.6] },
  Table: { size: [6.9, 5] },
  Trophy: { size: [6.2, 7.5] },
};

function still(box: HTMLElement) {
  const id = box.dataset.scene as SceneId;
  const { size, tags = [] } = STILLS[id];
  const el = box.querySelector<HTMLElement>("[data-canvas]")!;
  el.className = "absolute inset-0 overflow-hidden [container-type:size]";
  const ratio = size[0] / size[1];
  const frame = document.createElement("div");
  frame.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${ratio};width:min(100cqw,${100 * ratio}cqh)`;
  const img = new Image();
  img.src = `/scenes/${id}.webp`;
  img.alt = box.dataset.name ?? "";
  img.style.cssText = "position:absolute;left:-15%;top:-15%;width:130%;max-width:none;height:130%";
  frame.append(img);
  const words = JSON.parse(box.dataset.words ?? "[]") as string[];
  tags.forEach(([x, y], i) => {
    if (!words[i]) return;
    const tag = document.createElement("span");
    tag.textContent = words[i];
    tag.className = TAG;
    tag.style.cssText = `left:${x}%;top:${y}%;transform:translate(-50%,-130%)`;
    frame.append(tag);
  });
  el.append(frame);
}

const loaded = new Promise<void>((done) => (document.readyState === "complete" ? done() : addEventListener("load", () => done(), { once: true })));

/** True when there is no graphics card and the processor would have to draw every picture itself. */
function drawnByProcessor(gl: WebGL2RenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const slow = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  if (slow) gl.getExtension("WEBGL_lose_context")?.loseContext();
  return slow;
}

async function start(box: HTMLElement) {
  await loaded; // the words and pictures come first
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!context || drawnByProcessor(context)) return still(box);
  const words = JSON.parse(box.dataset.words ?? "[]") as string[];
  const [{ mount }, build] = await Promise.all([import("@/components/three/stage"), SCENES[box.dataset.scene as SceneId](words)]);
  await mount(box, build, canvas, context);
}

const io = new IntersectionObserver(
  (list) => {
    for (const e of list)
      if (e.isIntersecting) {
        io.unobserve(e.target);
        void start(e.target as HTMLElement);
      }
  },
  { rootMargin: "100% 0px" },
);
document.querySelectorAll("[data-scene]").forEach((box) => io.observe(box));
