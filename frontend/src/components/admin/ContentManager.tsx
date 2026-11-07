"use client";

import { ArrowDown, ArrowUp, ImagePlus, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Entry } from "@/data/cv";
import { api, upload } from "@/lib/api";
import type { Section } from "@/lib/entries";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "education", label: "Education" },
  { id: "experience", label: "Experience" },
  { id: "leadership", label: "Leadership" },
  { id: "publication", label: "Publications" },
];

// Field labels differ for publications (they reuse the same columns).
const LABELS: Record<Section, { title: string; org: string; place: string; period: string; note: string }> = {
  education: { title: "Degree / title", org: "Institution", place: "Department / location", period: "Period", note: "Note (optional)" },
  experience: { title: "Role", org: "Organization", place: "Location / unit", period: "Period", note: "Note (optional)" },
  leadership: { title: "Role", org: "Organization", place: "Location", period: "Period", note: "Note (optional)" },
  publication: { title: "Paper title", org: "Venue / journal", place: "Authors", period: "Date", note: "Type (e.g. Conference paper)" },
};

const MAX_BYTES = 5 * 1024 * 1024;
const field =
  "w-full rounded-lg border border-rule bg-paper px-3 py-2 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";
const label = "mb-1.5 block font-mono text-[11px] uppercase tracking-[0.15em] text-muted";

type Editing = { entry: Entry | null } | null;

export default function ContentManager() {
  const [section, setSection] = useState<Section>("education");
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [error, setError] = useState("");

  const load = useCallback(async (s: Section) => {
    try {
      setEntries(await api<Entry[]>(`/api/entries?section=${s}`));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load entries");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(section);
  }, [section, load]);

  async function remove(e: Entry) {
    if (!confirm(`Delete "${e.title}"? This also removes its image.`)) return;
    try {
      await api(`/api/admin/entries/${e.id}`, { method: "DELETE" });
      await load(section);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete");
    }
  }

  async function move(e: Entry, direction: "up" | "down") {
    try {
      await api(`/api/admin/entries/${e.id}/move`, { method: "POST", body: JSON.stringify({ direction }) });
      await load(section);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reorder");
    }
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSection(s.id);
                setEntries(null);
                setEditing(null);
              }}
              aria-pressed={section === s.id}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${
                section === s.id ? "border-ink bg-ink text-paper" : "border-rule text-muted hover:border-accent hover:text-accent"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setEditing({ entry: null })}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper transition hover:bg-accent"
        >
          <Plus className="size-4" /> Add entry
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-accent">
          {error}
        </p>
      )}

      {editing && (
        <EntryEditor
          key={editing.entry?.id ?? "new"}
          section={section}
          entry={editing.entry}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await load(section);
          }}
        />
      )}

      <ul className="mt-6 space-y-3">
        {entries === null && !error && (
          <li className="grid place-items-center py-10">
            <Loader2 className="size-5 animate-spin text-muted" aria-label="Loading" />
          </li>
        )}
        {entries?.length === 0 && <li className="py-10 text-center text-muted">No entries yet. Add the first one.</li>}
        {entries?.map((e, i) => (
          <li key={e.id} className="flex gap-4 rounded-xl border border-rule p-4">
            <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-rule bg-rule/30 text-muted">
              {e.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.image_url} alt="" className="size-full object-cover" />
              ) : (
                <ImagePlus className="size-5" aria-label="No image" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif text-lg">{e.title}</p>
              <p className="truncate text-sm text-muted">{[e.org, e.period].filter(Boolean).join(" · ")}</p>
            </div>
            <div className="flex shrink-0 items-start gap-1.5">
              <IconButton label="Move up" disabled={i === 0} onClick={() => move(e, "up")}>
                <ArrowUp className="size-3.5" />
              </IconButton>
              <IconButton label="Move down" disabled={i === entries.length - 1} onClick={() => move(e, "down")}>
                <ArrowDown className="size-3.5" />
              </IconButton>
              <IconButton label={`Edit ${e.title}`} onClick={() => setEditing({ entry: e })}>
                <Pencil className="size-3.5" />
              </IconButton>
              <IconButton label={`Delete ${e.title}`} onClick={() => remove(e)}>
                <Trash2 className="size-3.5" />
              </IconButton>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function IconButton({
  label: aria,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={aria}
      title={aria}
      onClick={onClick}
      disabled={disabled}
      className="grid size-8 place-items-center rounded-full border border-rule transition hover:border-accent hover:text-accent disabled:opacity-30 disabled:hover:border-rule disabled:hover:text-inherit"
    >
      {children}
    </button>
  );
}

function EntryEditor({
  section,
  entry,
  onClose,
  onSaved,
}: {
  section: Section;
  entry: Entry | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const L = LABELS[section];
  const isPub = section === "publication";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setError("Use a JPEG, PNG or WebP image.");
    if (f.size > MAX_BYTES) return setError("Image must be 5 MB or smaller.");
    setError("");
    setRemoveImage(false);
    setFile(f);
  }

  const shownImage = removeImage ? null : (file ? preview : null) ?? entry?.image_url ?? null;

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.currentTarget)) as Record<string, string>;
    const lines = (v: string) => v.split("\n").map((x) => x.trim()).filter(Boolean);
    const payload = {
      title: d.title,
      org: d.org,
      place: d.place,
      period: d.period,
      note: d.note,
      bullets: isPub ? [] : lines(d.bullets ?? ""),
      tags: isPub ? [] : (d.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
      link: d.link,
    };
    setBusy(true);
    setError("");
    try {
      const saved = entry
        ? await api<Entry>(`/api/admin/entries/${entry.id}`, { method: "PUT", body: JSON.stringify(payload) })
        : await api<Entry>("/api/admin/entries", { method: "POST", body: JSON.stringify({ ...payload, section }) });
      if (file) {
        const form = new FormData();
        form.append("image", file);
        await upload(`/api/admin/entries/${saved.id}/image`, form);
      } else if (removeImage && entry?.image_url) {
        await api(`/api/admin/entries/${saved.id}/image`, { method: "DELETE" });
      }
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl border border-accent/40 bg-accent/[0.03] p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl">{entry ? "Edit entry" : "New entry"}</h2>
        <button type="button" onClick={onClose} aria-label="Close editor" className="grid size-8 place-items-center rounded-full border border-rule hover:border-accent hover:text-accent">
          <X className="size-4" />
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="e-title" className={label}>{L.title}</label>
          <input id="e-title" name="title" required maxLength={300} defaultValue={entry?.title} className={field} />
        </div>
        <div>
          <label htmlFor="e-org" className={label}>{L.org}</label>
          <input id="e-org" name="org" maxLength={300} defaultValue={entry?.org} className={field} />
        </div>
        <div>
          <label htmlFor="e-place" className={label}>{L.place}</label>
          <input id="e-place" name="place" maxLength={300} defaultValue={entry?.place} className={field} />
        </div>
        <div>
          <label htmlFor="e-period" className={label}>{L.period}</label>
          <input id="e-period" name="period" maxLength={100} defaultValue={entry?.period} className={field} />
        </div>
        <div>
          <label htmlFor="e-note" className={label}>{L.note}</label>
          <input id="e-note" name="note" maxLength={500} defaultValue={entry?.note} className={field} />
        </div>
        {!isPub && (
          <>
            <div className="sm:col-span-2">
              <label htmlFor="e-bullets" className={label}>Highlights (one per line)</label>
              <textarea id="e-bullets" name="bullets" rows={5} defaultValue={entry?.bullets?.join("\n")} className={field} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="e-tags" className={label}>Tags (comma separated)</label>
              <input id="e-tags" name="tags" defaultValue={entry?.tags?.join(", ")} className={field} />
            </div>
          </>
        )}
        <div className="sm:col-span-2">
          <label htmlFor="e-link" className={label}>Link (optional, https://…)</label>
          <input id="e-link" name="link" type="url" maxLength={500} defaultValue={entry?.link ?? ""} className={field} />
        </div>
      </div>

      <div>
        <span className={label}>Image (optional)</span>
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-24 w-32 place-items-center overflow-hidden rounded-lg border border-dashed border-rule bg-paper text-muted">
            {shownImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shownImage} alt="Selected" className="size-full object-cover" />
            ) : (
              <ImagePlus className="size-6" aria-hidden />
            )}
          </div>
          <div className="space-y-2 text-sm">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/30 px-4 py-2 transition hover:border-accent hover:text-accent">
              <ImagePlus className="size-4" />
              {shownImage ? "Replace image" : "Upload image"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
            {shownImage && (
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                  setRemoveImage(true);
                }}
                className="block text-muted underline-offset-4 hover:text-accent hover:underline"
              >
                Remove image
              </button>
            )}
            <p className="text-xs text-muted">JPEG, PNG or WebP, up to 5 MB. Without an image the entry uses the plain design.</p>
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-paper transition hover:bg-accent disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" />}
          {busy ? "Saving…" : entry ? "Save changes" : "Create entry"}
        </button>
        <button type="button" onClick={onClose} className="rounded-full border border-rule px-6 py-2.5 text-sm hover:border-accent hover:text-accent">
          Cancel
        </button>
      </div>
    </form>
  );
}
