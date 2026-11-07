"use client";

import { BrainCircuit, Gem, ImagePlus, Landmark, Leaf, Loader2, Trash2 } from "lucide-react";
import type { ChangeEvent } from "react";
import type { HeroStyle, Theme } from "@/lib/theme";

type Hero = Theme["hero"];

const FIELDS: { key: keyof Omit<HeroStyle, "angle">; label: string; hint: string }[] = [
  { key: "stageFrom", label: "Stage, start colour", hint: "Gradient start of the dark panel" },
  { key: "stageTo", label: "Stage, end colour", hint: "Gradient end of the dark panel" },
  { key: "glow", label: "Glow behind photo", hint: "Soft light behind your portrait" },
  { key: "outline", label: "Name outline", hint: "Outlined \"MISBAH UDDIN\" lettering" },
  { key: "iconFrom", label: "Icon gradient, start", hint: "Research-area icon squares" },
  { key: "iconTo", label: "Icon gradient, end", hint: "Research-area icon squares" },
];

const PRESETS: { name: string; style: HeroStyle }[] = [
  { name: "Midnight", style: { stageFrom: "#1a1a22", stageTo: "#241c2e", angle: 160, glow: "#8c2f39", outline: "#f5f1e8", iconFrom: "#8c2f39", iconTo: "#1f5f5b" } },
  { name: "Burgundy", style: { stageFrom: "#2a0f18", stageTo: "#4a1527", angle: 150, glow: "#e0586f", outline: "#f7e6e3", iconFrom: "#e0586f", iconTo: "#f0a94d" } },
  { name: "Forest", style: { stageFrom: "#0f2a22", stageTo: "#14402f", angle: 155, glow: "#3fae7a", outline: "#e6f4ec", iconFrom: "#3fae7a", iconTo: "#c9a64b" } },
  { name: "Ocean", style: { stageFrom: "#0b1f3a", stageTo: "#12355c", angle: 135, glow: "#2f7fd1", outline: "#e4f0ff", iconFrom: "#2f7fd1", iconTo: "#35c2b5" } },
  { name: "Slate & gold", style: { stageFrom: "#1c1f26", stageTo: "#2c3140", angle: 170, glow: "#c9a64b", outline: "#f4ecd8", iconFrom: "#c9a64b", iconTo: "#8c2f39" } },
];

const field =
  "w-full rounded-lg border border-rule bg-paper px-3 py-2 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v);

/** A miniature of the home page hero, drawn straight from the draft colours. */
function Preview({ hero }: { hero: Hero }) {
  const icons = [BrainCircuit, Landmark, Gem, Leaf];
  return (
    <div
      className="relative aspect-[16/9] w-full overflow-hidden rounded-[1.5rem]"
      style={{ background: `linear-gradient(${hero.angle}deg, ${hero.stageFrom}, ${hero.stageTo})` }}
      aria-label="Preview of the home page hero"
    >
      <div
        aria-hidden
        className="absolute left-1/2 top-[42%] h-[85%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
        style={{ background: `radial-gradient(closest-side, ${hero.glow}99, transparent)` }}
      />
      <p className="absolute inset-x-0 top-[6%] text-center text-[0.55rem] font-light text-white/80 sm:text-xs">Hello, I&apos;m</p>
      <p
        className="absolute inset-x-0 top-[12%] whitespace-nowrap text-center font-serif text-[clamp(1.4rem,6.4vw,3.2rem)] font-bold uppercase leading-none tracking-tighter text-transparent"
        style={{ WebkitTextStroke: `1.2px ${hero.outline}88` }}
      >
        Misbah Uddin
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={hero.imageUrl ?? "/profile-hero.png"}
        alt=""
        className="absolute bottom-0 left-1/2 h-[86%] -translate-x-1/2 object-contain object-bottom"
      />
      <ul className="absolute right-[4%] top-[32%] w-[28%] space-y-[3%]">
        {icons.map((Icon, i) => (
          <li key={i} className="flex items-center gap-[6%] rounded-lg border border-white/15 bg-white/10 p-[3%] backdrop-blur-sm">
            <span
              className="grid aspect-square w-[22%] place-items-center rounded-md text-white"
              style={{ background: `linear-gradient(135deg, ${hero.iconFrom}, ${hero.iconTo})` }}
            >
              <Icon className="size-[60%]" />
            </span>
            <span className="h-1.5 w-[55%] rounded-full bg-white/50" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HeroAppearance({
  hero,
  onStyle,
  onImage,
  onRemoveImage,
  imageBusy,
}: {
  hero: Hero;
  onStyle: (patch: Partial<HeroStyle>) => void;
  onImage: (file: File) => void;
  onRemoveImage: () => void;
  imageBusy: boolean;
}) {
  function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) onImage(file);
  }

  return (
    <section>
      <h2 className="font-serif text-2xl">Home page hero</h2>
      <p className="mt-1 text-sm text-muted">The dark panel at the top of the home page. Changes preview below and apply after you press Save.</p>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Preview hero={hero} />

        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => onStyle(p.style)}
                className="inline-flex items-center gap-2 rounded-full border border-rule px-3 py-1.5 text-sm transition hover:border-accent"
              >
                <span
                  className="size-4 rounded-full border border-ink/20"
                  style={{ background: `linear-gradient(${p.style.angle}deg, ${p.style.stageFrom}, ${p.style.stageTo})` }}
                />
                {p.name}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="hero-angle" className="flex items-center justify-between text-sm font-medium">
              Gradient direction <span className="font-mono text-xs text-muted">{hero.angle}°</span>
            </label>
            <input
              id="hero-angle"
              type="range"
              min={0}
              max={360}
              step={5}
              value={hero.angle}
              onChange={(e) => onStyle({ angle: Number(e.target.value) })}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </div>

          <div className="rounded-xl border border-rule p-4">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <ImagePlus className="size-4 text-accent" /> Profile image
            </h3>
            <div className="mt-3 flex items-center gap-4">
              <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={hero.imageUrl ?? "/profile-hero.png"} alt="Current profile" className="size-full object-contain object-bottom" />
              </div>
              <div className="space-y-2 text-sm">
                <label
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/30 px-4 py-2 transition hover:border-accent hover:text-accent ${imageBusy ? "pointer-events-none opacity-60" : ""}`}
                >
                  {imageBusy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                  {imageBusy ? "Uploading…" : hero.imageUrl ? "Replace image" : "Upload image"}
                  <input type="file" accept="image/png,image/webp,image/jpeg" className="sr-only" onChange={pick} />
                </label>
                {hero.imageUrl && (
                  <button
                    type="button"
                    onClick={onRemoveImage}
                    disabled={imageBusy}
                    className="flex items-center gap-1.5 text-muted underline-offset-4 hover:text-accent hover:underline"
                  >
                    <Trash2 className="size-3.5" /> Use the original photo
                  </button>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">
              PNG or WebP up to 5 MB. A cutout with a transparent background looks best. The image goes live straight away; no need to press Save.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FIELDS.map(({ key, label, hint }) => (
          <div key={key} className="rounded-xl border border-rule p-4">
            <label htmlFor={`h-${key}`} className="font-medium">
              {label}
            </label>
            <p className="text-xs text-muted">{hint}</p>
            <div className="mt-3 flex items-center gap-3">
              <input
                id={`h-${key}`}
                type="color"
                value={hero[key]}
                onChange={(e) => onStyle({ [key]: e.target.value })}
                className="size-10 cursor-pointer rounded-lg border border-rule bg-transparent p-0.5"
              />
              <input
                aria-label={`${label} hex value`}
                value={hero[key]}
                onChange={(e) => isHex(e.target.value) && onStyle({ [key]: e.target.value.toLowerCase() })}
                onBlur={(e) => (e.target.value = hero[key])}
                maxLength={7}
                spellCheck={false}
                className={`${field} font-mono`}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
