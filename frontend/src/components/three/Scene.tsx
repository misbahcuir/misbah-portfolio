import { Pause, Play } from "lucide-react";

const SCENES = {
  Chess: { name: "A chess game played round an AI chip in the middle of the board", dark: true },
  Books: { name: "A stack of books, one for each course, with a graduation cap on top" },
  Briefcase: { name: "An open briefcase with a survey clipboard, a microphone, a magnifying glass and a ballot box rising out of it" },
  Layers: { name: "Five layers one above another: minerals, chips, computing power, models and rules", dark: true },
  March: { name: "A chess king stepping across a moving board, followed by a group of pawns" },
  Plane: { name: "A paper plane flying round a globe, with Dhaka marked" },
  Promotion: { name: "A chess pawn climbing steps and becoming a queen at the top" },
  Table: { name: "Twelve seats round a conference table with an AI chip in the middle" },
  Trophy: { name: "A trophy on a plinth, with a star turning above it", dark: true },
};
export type SceneId = keyof typeof SCENES;

/** The empty box of a 3D scene. scripts/scenes.ts fills it in the browser, so three.js never holds up the page. */
export default function Scene({ id, words }: { id: SceneId; words?: string[] }) {
  const scene: { name: string; dark?: boolean } = SCENES[id];
  return (
    <div className="absolute inset-0" data-scene={id} data-name={scene.name} data-words={words && JSON.stringify(words)}>
      <div data-canvas className="absolute inset-0 cursor-grab active:cursor-grabbing" />
      <div data-tags aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />
      <button
        type="button"
        hidden
        aria-label="Pause the animation"
        className={`absolute bottom-[var(--pause-y,1rem)] left-[var(--pause-x,1.25rem)] z-10 grid size-11 cursor-pointer place-items-center rounded-full border transition-colors focus-visible:outline-2 motion-reduce:hidden lg:left-auto lg:right-[var(--pause-x,2rem)] ${
          scene.dark
            ? "border-white/30 text-white hover:bg-white/10 focus-visible:outline-white"
            : "border-line bg-snow/90 text-ink2 hover:border-brand hover:text-brand focus-visible:outline-brand"
        }`}
      >
        <span>
          <Pause className="size-4" aria-hidden />
        </span>
        <span hidden>
          <Play className="size-4" aria-hidden />
        </span>
      </button>
    </div>
  );
}
