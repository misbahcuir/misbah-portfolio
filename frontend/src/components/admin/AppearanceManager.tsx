"use client";

import { Check, Loader2, RotateCcw, Trash2, Type, Upload } from "lucide-react";
import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { api, upload } from "@/lib/api";
import { GOOGLE_FONTS } from "@/lib/fonts";
import HeroAppearance from "./HeroAppearance";
import {
  DEFAULT_THEME,
  ROLE_VAR,
  fontFaceCss,
  fontStack,
  mergeTheme,
  themeHref,
  type Colors,
  type FontChoice,
  type HeroStyle,
  type Role,
  type Theme,
} from "@/lib/theme";

type UploadedFont = { id: number; name: string; format: string; size: number };

const COLOR_FIELDS: { key: keyof Colors; label: string; hint: string }[] = [
  { key: "paper", label: "Background", hint: "Page background" },
  { key: "ink", label: "Text", hint: "Headings and body text" },
  { key: "muted", label: "Muted text", hint: "Captions and labels" },
  { key: "rule", label: "Lines", hint: "Borders and dividers" },
  { key: "accent", label: "Accent", hint: "Links, highlights, dots" },
  { key: "accent2", label: "Accent 2", hint: "Secondary highlight" },
];

const ROLES: { role: Role; label: string; hint: string }[] = [
  { role: "heading", label: "Headings", hint: "Titles and your name" },
  { role: "body", label: "Body text", hint: "Paragraphs, buttons, navigation" },
  { role: "mono", label: "Labels", hint: "Small uppercase labels and tags" },
];

const PRESETS: { name: string; colors: Colors }[] = [
  { name: "Classic paper", colors: DEFAULT_THEME.colors },
  { name: "Sage", colors: { paper: "#f1f4ee", ink: "#1c2420", muted: "#5f6a63", rule: "#d3dacf", accent: "#3f6b4f", accent2: "#8a5a2b" } },
  { name: "Ocean", colors: { paper: "#eef3f7", ink: "#14202b", muted: "#566572", rule: "#d2dce5", accent: "#1f5f8b", accent2: "#b5532a" } },
  { name: "Rose", colors: { paper: "#f8f1ef", ink: "#2a1b1d", muted: "#745f62", rule: "#e6d6d2", accent: "#b3365a", accent2: "#2f6f6b" } },
  { name: "Monochrome", colors: { paper: "#f4f4f2", ink: "#111111", muted: "#595959", rule: "#d8d8d4", accent: "#111111", accent2: "#555555" } },
];

const field =
  "w-full rounded-lg border border-rule bg-paper px-3 py-2 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v);
const sameTheme = (a: Theme, b: Theme) => JSON.stringify(a) === JSON.stringify(b);

function toPayload(t: Theme) {
  const f = (c: FontChoice) =>
    c.kind === "google" ? { kind: "google", family: c.family } : c.kind === "custom" ? { kind: "custom", fontId: c.fontId } : { kind: "default" };
  const { imageUrl: _image, ...heroStyle } = t.hero;
  void _image;
  return { colors: t.colors, fonts: { heading: f(t.fonts.heading), body: f(t.fonts.body), mono: f(t.fonts.mono) }, hero: heroStyle };
}

function choiceValue(c: FontChoice) {
  return c.kind === "google" ? `g:${c.family}` : c.kind === "custom" ? `c:${c.fontId}` : "default";
}

export default function AppearanceManager() {
  const [saved, setSaved] = useState<Theme | null>(null);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [fonts, setFonts] = useState<UploadedFont[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fontName, setFontName] = useState("");
  const [imageBusy, setImageBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, f] = await Promise.all([api<Theme>("/api/settings"), api<UploadedFont[]>("/api/admin/fonts")]);
      const merged = mergeTheme(t);
      setSaved(merged);
      setTheme(merged);
      setFonts(f);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load appearance settings");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // Live preview: apply the draft to the page you're looking at (this dashboard) without saving.
  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    const names: string[] = [];
    for (const [k, v] of Object.entries(theme.colors)) {
      const name = `--${k === "accent2" ? "accent-2" : k}`;
      root.style.setProperty(name, v);
      names.push(name);
    }
    for (const { role } of ROLES) {
      const stack = fontStack(theme.fonts[role], role);
      if (stack) {
        root.style.setProperty(ROLE_VAR[role], stack);
        names.push(ROLE_VAR[role]);
      }
    }
    const style = document.createElement("style");
    style.textContent = Object.values(theme.fonts).map(fontFaceCss).join("");
    document.head.append(style);
    const href = themeHref(theme);
    let link: HTMLLinkElement | null = null;
    if (href) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.append(link);
    }
    return () => {
      names.forEach((n) => root.style.removeProperty(n));
      style.remove();
      link?.remove();
    };
  }, [theme]);

  if (!theme || !saved) {
    return (
      <div className="mt-8 grid place-items-center py-10">
        {error ? (
          <p role="alert" className="text-sm text-accent">
            {error}
          </p>
        ) : (
          <Loader2 className="size-5 animate-spin text-muted" aria-label="Loading" />
        )}
      </div>
    );
  }

  const dirty = !sameTheme(theme, saved);

  function setColor(key: keyof Colors, value: string) {
    setTheme((t) => (t ? { ...t, colors: { ...t.colors, [key]: value } } : t));
  }

  function setFont(role: Role, value: string) {
    let choice: FontChoice = { kind: "default" };
    if (value.startsWith("g:")) choice = { kind: "google", family: value.slice(2) };
    if (value.startsWith("c:")) {
      const f = fonts.find((x) => x.id === Number(value.slice(2)));
      if (f) choice = { kind: "custom", fontId: f.id, family: f.name, url: `/api/fonts/${f.id}/file`, format: f.format };
    }
    setTheme((t) => (t ? { ...t, fonts: { ...t.fonts, [role]: choice } } : t));
  }

  async function save() {
    if (!theme) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(toPayload(theme)) });
      setSaved(theme);
      setNotice("Saved. Visitors will see the new look within a few seconds.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  function setHero(patch: Partial<HeroStyle>) {
    setTheme((t) => (t ? { ...t, hero: { ...t.hero, ...patch } } : t));
  }

  // The profile image is stored the moment it is uploaded (it is not part of Save).
  const applyImage = (imageUrl: string | null) => {
    const apply = (t: Theme): Theme => ({ ...t, hero: { ...t.hero, imageUrl } });
    setTheme((t) => (t ? apply(t) : t));
    setSaved((t) => (t ? apply(t) : t));
  };

  async function uploadHeroImage(file: File) {
    if (!["image/png", "image/webp", "image/jpeg"].includes(file.type)) return setError("Use a PNG, WebP or JPEG image.");
    if (file.size > 5 * 1024 * 1024) return setError("Image must be 5 MB or smaller.");
    setImageBusy(true);
    setError("");
    setNotice("");
    try {
      const form = new FormData();
      form.append("image", file);
      const { imageUrl } = await upload<{ imageUrl: string }>("/api/admin/hero-image", form);
      applyImage(imageUrl);
      setNotice("Profile image updated. It's live on the home page within a few seconds.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setImageBusy(false);
    }
  }

  async function removeHeroImage() {
    setImageBusy(true);
    setError("");
    try {
      await api("/api/admin/hero-image", { method: "DELETE" });
      applyImage(null);
      setNotice("Back to the original photo.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove image");
    } finally {
      setImageBusy(false);
    }
  }

  async function resetAll() {
    if (!confirm("Reset colours, fonts, hero and profile image to the original design? Uploaded fonts are kept.")) return;
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/settings/reset", { method: "POST" });
      setSaved(DEFAULT_THEME);
      setTheme(DEFAULT_THEME);
      setNotice("Back to the original design.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset");
    } finally {
      setBusy(false);
    }
  }

  async function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const name = (fontName.trim() || file.name.replace(/\.[^.]+$/, "")).replace(/[^A-Za-z0-9 _-]/g, "").slice(0, 40);
    if (!name) return setError("Give the font a name first.");
    if (file.size > 2 * 1024 * 1024) return setError("Font must be 2 MB or smaller.");
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const form = new FormData();
      form.append("font", file);
      form.append("name", name);
      const created = await upload<UploadedFont>("/api/admin/fonts", form);
      setFonts((list) => [...list, created].sort((a, b) => a.name.localeCompare(b.name)));
      setFontName("");
      setNotice(`"${created.name}" uploaded. Pick it in a font menu below.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function removeFont(f: UploadedFont) {
    if (!confirm(`Delete the font "${f.name}"? Anything using it goes back to the default font.`)) return;
    try {
      await api(`/api/admin/fonts/${f.id}`, { method: "DELETE" });
      setFonts((list) => list.filter((x) => x.id !== f.id));
      const fallback = (c: FontChoice): FontChoice => (c.kind === "custom" && c.fontId === f.id ? { kind: "default" } : c);
      const apply = (t: Theme): Theme => ({
        ...t,
        fonts: { heading: fallback(t.fonts.heading), body: fallback(t.fonts.body), mono: fallback(t.fonts.mono) },
      });
      setTheme((t) => (t ? apply(t) : t));
      setSaved((t) => (t ? apply(t) : t));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete font");
    }
  }

  const ratios = [
    { label: "Text on background", value: contrast(theme.colors.ink, theme.colors.paper) },
    { label: "Muted text", value: contrast(theme.colors.muted, theme.colors.paper) },
    { label: "Accent", value: contrast(theme.colors.accent, theme.colors.paper) },
  ];

  return (
    <div className="mt-6 space-y-10">
      {/* Save bar */}
      <div className="sticky top-0 z-10 -mx-2 flex flex-wrap items-center gap-3 rounded-xl border border-rule bg-paper/90 px-4 py-3 backdrop-blur">
        <p className="mr-auto text-sm text-muted">
          {dirty ? "Previewing unsaved changes. This dashboard is showing them live." : "No unsaved changes."}
        </p>
        <button
          onClick={() => setTheme(saved)}
          disabled={!dirty || busy}
          className="rounded-full border border-rule px-4 py-2 text-sm transition hover:border-accent hover:text-accent disabled:opacity-40"
        >
          Undo changes
        </button>
        <button
          onClick={save}
          disabled={!dirty || busy}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper transition hover:bg-accent disabled:opacity-40"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Save
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-accent2">
          {notice}
        </p>
      )}

      {/* Colours */}
      <section>
        <h2 className="font-serif text-2xl">Colours</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => setTheme({ ...theme, colors: p.colors })}
              className="inline-flex items-center gap-2 rounded-full border border-rule px-3 py-1.5 text-sm transition hover:border-accent"
            >
              <span className="flex -space-x-1">
                {[p.colors.paper, p.colors.ink, p.colors.accent].map((c, i) => (
                  <span key={i} className="size-4 rounded-full border border-ink/20" style={{ background: c }} />
                ))}
              </span>
              {p.name}
            </button>
          ))}
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COLOR_FIELDS.map(({ key, label, hint }) => (
            <div key={key} className="rounded-xl border border-rule p-4">
              <label htmlFor={`c-${key}`} className="font-medium">
                {label}
              </label>
              <p className="text-xs text-muted">{hint}</p>
              <div className="mt-3 flex items-center gap-3">
                <input
                  id={`c-${key}`}
                  type="color"
                  value={theme.colors[key]}
                  onChange={(e) => setColor(key, e.target.value)}
                  className="size-10 cursor-pointer rounded-lg border border-rule bg-transparent p-0.5"
                />
                <input
                  aria-label={`${label} hex value`}
                  value={theme.colors[key]}
                  onChange={(e) => isHex(e.target.value) && setColor(key, e.target.value.toLowerCase())}
                  onBlur={(e) => (e.target.value = theme.colors[key])}
                  maxLength={7}
                  spellCheck={false}
                  className={`${field} font-mono`}
                />
              </div>
            </div>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
          {ratios.map((r) => (
            <li key={r.label}>
              {r.label}: <span className={r.value < 4.5 ? "font-medium text-accent" : ""}>{r.value.toFixed(1)}:1</span>
              {r.value < 4.5 && " (hard to read, aim for 4.5 or more)"}
            </li>
          ))}
        </ul>
      </section>

      {/* Fonts */}
      <section>
        <h2 className="font-serif text-2xl">Fonts</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {ROLES.map(({ role, label, hint }) => (
            <div key={role} className="rounded-xl border border-rule p-4">
              <label htmlFor={`f-${role}`} className="font-medium">
                {label}
              </label>
              <p className="text-xs text-muted">{hint}</p>
              <select
                id={`f-${role}`}
                value={choiceValue(theme.fonts[role])}
                onChange={(e) => setFont(role, e.target.value)}
                className={`${field} mt-3`}
              >
                <option value="default">Original design font</option>
                {(["serif", "sans", "mono"] as const).map((group) => (
                  <optgroup key={group} label={`Google · ${group === "serif" ? "Serif" : group === "sans" ? "Sans-serif" : "Monospace"}`}>
                    {GOOGLE_FONTS.filter((g) => g.role === group).map((g) => (
                      <option key={g.family} value={`g:${g.family}`}>
                        {g.family}
                      </option>
                    ))}
                  </optgroup>
                ))}
                {fonts.length > 0 && (
                  <optgroup label="Your uploaded fonts">
                    {fonts.map((f) => (
                      <option key={f.id} value={`c:${f.id}`}>
                        {f.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          ))}
        </div>

        {/* Upload */}
        <div className="mt-6 rounded-xl border border-dashed border-rule p-5">
          <h3 className="flex items-center gap-2 font-medium">
            <Type className="size-4 text-accent" /> Upload your own font
          </h3>
          <p className="mt-1 text-xs text-muted">
            WOFF2, WOFF, TTF or OTF, up to 2 MB. Make sure you have the licence to use the font on a website.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              aria-label="Font name"
              value={fontName}
              onChange={(e) => setFontName(e.target.value)}
              placeholder="Font name (optional)"
              maxLength={40}
              className={`${field} max-w-xs`}
            />
            <label
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/30 px-4 py-2 text-sm transition hover:border-accent hover:text-accent ${uploading ? "pointer-events-none opacity-60" : ""}`}
            >
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {uploading ? "Uploading…" : "Choose font file"}
              <input type="file" accept=".woff2,.woff,.ttf,.otf" className="sr-only" onChange={onUpload} />
            </label>
          </div>
          {fonts.length > 0 && (
            <ul className="mt-5 divide-y divide-rule rounded-lg border border-rule">
              {fonts.map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span>
                    {f.name} <span className="ml-2 font-mono text-xs uppercase text-muted">{f.format} · {(f.size / 1024).toFixed(0)} KB</span>
                  </span>
                  <button
                    onClick={() => removeFont(f)}
                    aria-label={`Delete font ${f.name}`}
                    className="grid size-8 place-items-center rounded-full border border-rule transition hover:border-accent hover:text-accent"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <HeroAppearance
        hero={theme.hero}
        onStyle={setHero}
        onImage={uploadHeroImage}
        onRemoveImage={removeHeroImage}
        imageBusy={imageBusy}
      />

      {/* Sample */}
      <section aria-label="Preview" className="rounded-2xl border border-rule bg-paper p-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
          <span className="text-accent">01</span> — Preview
        </p>
        <h2 className="mt-3 font-serif text-4xl leading-tight">Misbah Uddin</h2>
        <p className="mt-1 font-serif text-xl italic text-accent">International Political Economy</p>
        <p className="mt-4 max-w-xl text-ink/90">
          A postgraduate International Relations student working at the intersection of data, research and international affairs.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-full bg-ink px-4 py-2 text-sm text-paper">Primary button</span>
          <span className="rounded-full border border-ink/30 px-4 py-2 text-sm">Secondary</span>
          <span className="rounded-full border border-rule px-3 py-1 font-mono text-[11px] text-muted">Tag label</span>
          <span className="rounded-full border border-accent2/50 px-3 py-1 text-sm text-accent2">Accent 2</span>
        </div>
      </section>

      <div>
        <button
          onClick={resetAll}
          disabled={busy}
          className="inline-flex items-center gap-2 text-sm text-muted underline-offset-4 transition hover:text-accent hover:underline"
        >
          <RotateCcw className="size-4" /> Reset to the original design
        </button>
      </div>
    </div>
  );
}
