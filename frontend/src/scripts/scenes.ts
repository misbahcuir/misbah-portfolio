import type { SceneId } from "@/components/three/Scene";
import type { Build } from "@/components/three/stage";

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

async function start(box: HTMLElement) {
  const words = JSON.parse(box.dataset.words ?? "[]") as string[];
  const [{ mount }, build] = await Promise.all([import("@/components/three/stage"), SCENES[box.dataset.scene as SceneId](words)]);
  mount(box, build);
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
