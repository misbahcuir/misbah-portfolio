"use client";

import { ChevronDown, Trash2, Upload } from "lucide-react";
import { useCallback, useEffect, useState, type ChangeEvent, type CSSProperties } from "react";
import { api, upload } from "@/lib/api";
import { GOOGLE_FONTS } from "@/lib/fonts";
import {
  DEFAULT_THEME,
  ROLE_VAR,
  colorVars,
  fontFaceCss,
  fontStack,
  mergeTheme,
  themeHref,
  type Colors,
  type FontChoice,
  type Role,
  type Theme,
} from "@/lib/theme";
import { Button, ErrorNote, Loading, btnSecondary, errorText, field, iconBtn, labelText, panel, useFeedback } from "./ui";

type UploadedFont = { id: number; name: string; format: string; size: number };

// The settings the website uses. The rest of the saved theme is kept as it is.
const COLOR_FIELDS: { key: keyof Colors; label: string }[] = [
  { key: "accent", label: "Main colour" },
  { key: "ink", label: "Text" },
  { key: "muted", label: "Quiet text" },
  { key: "rule", label: "Lines" },
];

const ROLES: { role: Role; label: string }[] = [
  { role: "heading", label: "Titles" },
  { role: "body", label: "Text" },
];

const PRESETS: { name: string; colors: Colors }[] = [
  { name: "Teal", colors: DEFAULT_THEME.colors },
  { name: "Oxblood", colors: { paper: "#ffffff", ink: "#1a1a22", muted: "#625f66", rule: "#e8e3e4", accent: "#8c2f39", accent2: "#1f5f5b" } },
  { name: "Forest", colors: { paper: "#ffffff", ink: "#1c2420", muted: "#5f6a63", rule: "#dde3da", accent: "#3f6b4f", accent2: "#8a5a2b" } },
  { name: "Blue", colors: { paper: "#ffffff", ink: "#14202b", muted: "#566572", rule: "#dbe3ea", accent: "#1f5f8b", accent2: "#b5532a" } },
];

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
  const { confirm, notify } = useFeedback();
  const [saved, setSaved] = useState<Theme | null>(null);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [fonts, setFonts] = useState<UploadedFont[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fontName, setFontName] = useState("");

  const load = useCallback(async () => {
    try {
      const [t, f] = await Promise.all([api<Theme>("/api/settings"), api<UploadedFont[]>("/api/admin/fonts")]);
      const merged = mergeTheme(t);
      setSaved(merged);
      setTheme(merged);
      setFonts(f);
    } catch (err) {
      setError(errorText(err, "Could not load appearance settings"));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // Load the draft's fonts so the preview card can show them before they are saved.
  useEffect(() => {
    if (!theme) return;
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
      style.remove();
      link?.remove();
    };
  }, [theme]);

  if (!theme || !saved) return error ? <ErrorNote>{error}</ErrorNote> : <Loading />;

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
    try {
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(toPayload(theme)) });
      setSaved(theme);
      notify("Saved. Your website updates in a few seconds.");
    } catch (err) {
      setError(errorText(err, "Could not save"));
    } finally {
      setBusy(false);
    }
  }

  async function resetAll() {
    const yes = await confirm({
      title: "Reset the design?",
      body: "Colours and fonts go back to the originals. Fonts you uploaded are kept.",
      action: "Reset",
    });
    if (!yes) return;
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/settings/reset", { method: "POST" });
      setSaved(DEFAULT_THEME);
      setTheme(DEFAULT_THEME);
      notify("Back to the original design.");
    } catch (err) {
      setError(errorText(err, "Could not reset"));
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
    try {
      const form = new FormData();
      form.append("font", file);
      form.append("name", name);
      const created = await upload<UploadedFont>("/api/admin/fonts", form);
      setFonts((list) => [...list, created].sort((a, b) => a.name.localeCompare(b.name)));
      setFontName("");
      notify(`${created.name} uploaded. Choose it in a font menu.`);
    } catch (err) {
      setError(errorText(err, "Upload failed"));
    } finally {
      setUploading(false);
    }
  }

  async function removeFont(f: UploadedFont) {
    const yes = await confirm({
      title: "Delete this font?",
      body: `Anything using ${f.name} goes back to the original font.`,
      action: "Delete",
    });
    if (!yes) return;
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
      setError(errorText(err, "Could not delete font"));
    }
  }

  const hardToRead = COLOR_FIELDS.filter(({ key }) => key !== "rule" && contrast(theme.colors[key], "#ffffff") < 4.5);

  const preview: Record<string, string> = {
    "--brand": theme.colors.accent,
    "--brand-deep": DEFAULT_THEME.colors.accent2,
    "--brand-soft": "#e5f2f2",
    "--site-ink": theme.colors.ink,
    "--site-text": "#3b4a4d",
    "--site-muted": theme.colors.muted,
    "--site-line": theme.colors.rule,
    ...colorVars(theme.colors),
  };
  for (const { role } of ROLES) {
    const stack = fontStack(theme.fonts[role], role);
    if (stack) preview[ROLE_VAR[role]] = stack;
  }

  return (
    <div className="space-y-5">
      {error && <ErrorNote>{error}</ErrorNote>}

      <section className={`${panel} p-5 sm:p-7`}>
        <h2 className="text-lg font-bold">Colours and fonts</h2>
        <p className="mt-1 text-[15px] text-text2">
          For the whole website and this dashboard.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setTheme({ ...theme, colors: p.colors })}
              aria-pressed={JSON.stringify(p.colors) === JSON.stringify(theme.colors)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-line px-4 text-[15px] transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-pressed:border-brand aria-pressed:bg-brand-soft aria-pressed:text-brand-deep"
            >
              <span className="size-4 rounded-full" style={{ background: p.colors.accent }} aria-hidden />
              {p.name}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {COLOR_FIELDS.map(({ key, label }) => (
            <div key={key}>
              <label htmlFor={`c-${key}`} className={labelText}>
                {label}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  aria-label={`Pick the ${label.toLowerCase()} colour`}
                  value={theme.colors[key]}
                  onChange={(e) => setColor(key, e.target.value)}
                  className="h-12.5 w-14 shrink-0 cursor-pointer rounded-xl border border-line bg-snow p-1 focus-visible:outline-2 focus-visible:outline-brand"
                />
                <input
                  id={`c-${key}`}
                  key={theme.colors[key]}
                  defaultValue={theme.colors[key]}
                  onChange={(e) => isHex(e.target.value) && setColor(key, e.target.value.toLowerCase())}
                  onBlur={(e) => (e.target.value = theme.colors[key])}
                  maxLength={7}
                  spellCheck={false}
                  autoCapitalize="none"
                  className={field}
                />
              </div>
            </div>
          ))}
          {ROLES.map(({ role, label }) => (
            <div key={role}>
              <label htmlFor={`f-${role}`} className={labelText}>
                {label} font
              </label>
              <div className="relative">
                <select id={`f-${role}`} value={choiceValue(theme.fonts[role])} onChange={(e) => setFont(role, e.target.value)} className={`${field} appearance-none pr-12`}>
                  <option value="default">Google Sans, the original</option>
                  {fonts.length > 0 && (
                    <optgroup label="Your fonts">
                      {fonts.map((f) => (
                        <option key={f.id} value={`c:${f.id}`}>
                          {f.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {(["serif", "sans", "mono"] as const).map((group) => (
                    <optgroup key={group} label={{ serif: "Serif", sans: "Sans-serif", mono: "Monospace" }[group]}>
                      {GOOGLE_FONTS.filter((g) => g.role === group).map((g) => (
                        <option key={g.family} value={`g:${g.family}`}>
                          {g.family}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted2" aria-hidden />
              </div>
            </div>
          ))}
        </div>
        {hardToRead.length > 0 && (
          <p role="status" className="mt-4 text-sm text-red-800">
            {hardToRead.map((f) => f.label).join(" and ")} will be hard to read on white. Try a darker colour.
          </p>
        )}

        <h3 className="mt-8 text-sm font-medium">Preview</h3>
        <div style={preview as CSSProperties} className="mt-1.5 rounded-xl border border-line bg-white p-5 text-ink2 [font-family:var(--font-text,var(--font-google-sans),sans-serif)] sm:p-6">
          <p className="font-medium text-brand-deep">June 2026 – Present</p>
          <p className="title-face mt-1 text-2xl font-bold leading-snug sm:text-3xl">Research Assistant</p>
          <p className="mt-1 text-text2">University of Chittagong</p>
          <p className="text-sm text-muted2">Department of International Relations</p>
          <span className="mt-4 inline-flex min-h-11 items-center rounded-full bg-brand px-5 text-[15px] font-medium text-white">Button</span>
        </div>

        {/* Stays in reach while you scroll, above the phone's tab bar. */}
        {dirty && (
          <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 mt-6 flex gap-2 rounded-full border border-line bg-snow p-2 shadow-lg lg:bottom-6">
            <Button busy={busy} busyLabel="Saving…" onClick={() => void save()} className="flex-1">
              Save design
            </Button>
            <Button kind="secondary" disabled={busy} onClick={() => setTheme(saved)}>
              Undo
            </Button>
          </div>
        )}
      </section>

      <section className={`${panel} p-5 sm:p-7`}>
        <h2 className="text-lg font-bold">Your fonts</h2>
        <p className="mt-1 text-[15px] text-text2">
          Upload a WOFF2, WOFF, TTF or OTF file up to 2 MB. Make sure its licence allows use on a website.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-56">
            <label htmlFor="font-name" className={labelText}>
              Font name, if you want a different one
            </label>
            <input id="font-name" value={fontName} onChange={(e) => setFontName(e.target.value)} maxLength={40} className={field} />
          </div>
          <label
            className={`${btnSecondary} has-focus-visible:outline-2 has-focus-visible:outline-brand sm:min-h-12.5 ${uploading ? "pointer-events-none opacity-50" : ""}`}
          >
            <Upload className="size-4" aria-hidden />
            {uploading ? "Uploading…" : "Choose a font file"}
            <input type="file" accept=".woff2,.woff,.ttf,.otf" className="sr-only" disabled={uploading} onChange={onUpload} />
          </label>
        </div>
        {fonts.length > 0 && (
          <ul className="mt-5 divide-y divide-line border-t border-line">
            {fonts.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-1.5">
                <span className="min-w-0 truncate">
                  {f.name} <span className="text-sm text-text2">{(f.size / 1024).toFixed(0)} KB</span>
                </span>
                <button type="button" onClick={() => void removeFont(f)} aria-label={`Delete the font ${f.name}`} className={iconBtn}>
                  <Trash2 className="size-5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Button kind="secondary" disabled={busy} onClick={() => void resetAll()} className="max-sm:w-full">
        Reset to the original design
      </Button>
    </div>
  );
}
