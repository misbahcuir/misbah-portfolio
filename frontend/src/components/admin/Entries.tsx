"use client";

import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Entry } from "@/data/cv";
import { api, upload } from "@/lib/api";
import { fixLink, PAGE_HREF, type EntryPage } from "@/lib/content";
import { readDegree, writeDegree, type Course } from "@/lib/degree";
import type { Section } from "@/lib/entries";
import { PHOTO_TYPES, preparePhoto } from "@/lib/photo";
import { Button, ErrorNote, Loading, Modal, btnSecondary, errorText, field, iconBtn, labelText, panel, useFeedback } from "./ui";

/** The lists people add to, in the order of the "Add" screen. `page` is where each one shows. */
export const ENTRY_KINDS: { section: Section; name: string; one: string; page: EntryPage }[] = [
  { section: "project", name: "Projects", one: "project", page: "publications" },
  { section: "publication", name: "Publications", one: "publication", page: "publications" },
  { section: "education", name: "Academia", one: "degree", page: "education" },
  { section: "experience", name: "Experience", one: "position", page: "experience" },
  { section: "leadership", name: "Leadership", one: "role", page: "leadership" },
  { section: "course", name: "Activities", one: "activity", page: "activities" },
  { section: "award", name: "Recognition", one: "award", page: "recognition" },
];
export const isSection = (v: string): v is Section => ENTRY_KINDS.some((k) => k.section === v);
const kindOf = (section: Section) => ENTRY_KINDS.find((k) => k.section === section)!;

// Field labels differ per section (publications reuse the same columns).
const LABELS: Record<Section, { title: string; org: string; place: string; period: string; note: string }> = {
  education: { title: "Degree", org: "Institution", place: "Department and city", period: "Dates", note: "Result or note" },
  experience: { title: "Role", org: "Organization", place: "Location or unit", period: "Dates", note: "Note" },
  leadership: { title: "Role", org: "Organization", place: "Location", period: "Dates", note: "Note" },
  publication: { title: "Paper title", org: "Venue or journal", place: "Authors", period: "Date", note: "Type, such as Conference paper" },
  project: { title: "Project title", org: "Institution or partners", place: "", period: "Dates", note: "Status, such as In progress" },
  course: { title: "Name", org: "Organizer or institution", place: "Place, or Online", period: "Date", note: "Type, such as Conference, Seminar, Webinar or Course" },
  award: { title: "Award", org: "Organization that gave it", place: "Place", period: "Date", note: "Note, such as the level or prize" },
};

const ABOUT: Partial<Record<Section, string>> = {
  project: "About the project, one paragraph per line",
  course: "What it was about, one point per line",
  award: "What it was for, one point per line",
};

export default function Entries({ section }: { section: Section }) {
  const { confirm, notify } = useFeedback();
  const kind = kindOf(section);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [editing, setEditing] = useState<{ entry: Entry | null } | null>(null);
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setEntries(await api<Entry[]>(`/api/entries?section=${section}`));
      setError("");
    } catch (err) {
      setError(errorText(err, "Could not load the entries"));
    }
  }, [section]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function remove(e: Entry) {
    const yes = await confirm({
      title: `Delete this ${kind.one}?`,
      body: `"${e.title}" and its photo will be removed from your website for good.`,
      action: "Delete",
    });
    if (!yes) return;
    try {
      await api(`/api/admin/entries/${e.id}`, { method: "DELETE" });
      setEditing(null);
      notify("Deleted.");
      await load();
    } catch (err) {
      notify(errorText(err, "Could not delete the entry"), "error");
    }
  }

  async function move(e: Entry, direction: "up" | "down") {
    setMoving(true);
    try {
      await api(`/api/admin/entries/${e.id}/move`, { method: "POST", body: JSON.stringify({ direction }) });
      await load();
    } catch (err) {
      notify(errorText(err, "Could not change the order"), "error");
    } finally {
      setMoving(false);
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{kind.name}</h2>
          <a
            href={PAGE_HREF[kind.page]}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-2 text-[15px] text-text2 hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
          >
            See them on your website
            <ExternalLink className="size-4" aria-hidden />
          </a>
        </div>
        <Button onClick={() => setEditing({ entry: null })}>
          <Plus className="size-4" aria-hidden />
          Add {kind.one}
        </Button>
      </div>

      {error && (
        <div className="mt-4">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}
      {entries === null && !error && <Loading />}
      {entries?.length === 0 && (
        <p className={`${panel} mt-4 p-8 text-center text-text2`}>Nothing here yet. Add your first {kind.one} and it shows on your website.</p>
      )}

      {entries && entries.length > 0 && (
        <ul className={`${panel} mt-4 divide-y divide-line overflow-hidden`}>
          {entries.map((e, i) => (
            <li key={e.id} className="flex items-center gap-1 pr-2">
              <button
                type="button"
                onClick={() => setEditing({ entry: e })}
                className="flex min-h-20 min-w-0 flex-1 cursor-pointer items-center gap-4 py-3 pl-4 text-left transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand sm:pl-5"
              >
                {e.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={e.image_url} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium leading-snug">{e.title}</span>
                  <span className="mt-0.5 block truncate text-sm text-text2">{e.org}</span>
                  <span className="block truncate text-sm text-text2">{e.period}</span>
                </span>
                <span className="sr-only">Edit</span>
              </button>
              {entries.length > 1 && (
                <span className="flex shrink-0 flex-col sm:flex-row">
                  <button type="button" className={iconBtn} aria-label={`Move ${e.title} up`} disabled={i === 0 || moving} onClick={() => move(e, "up")}>
                    <ArrowUp className="size-5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={iconBtn}
                    aria-label={`Move ${e.title} down`}
                    disabled={i === entries.length - 1 || moving}
                    onClick={() => move(e, "down")}
                  >
                    <ArrowDown className="size-5" aria-hidden />
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <EntryEditor
          section={section}
          entry={editing.entry}
          onClose={() => setEditing(null)}
          onDelete={remove}
          onSaved={async () => {
            setEditing(null);
            notify(editing.entry ? "Saved. It is on your website now." : "Added. It is on your website now.");
            await load();
          }}
        />
      )}
    </section>
  );
}

function EntryEditor({
  section,
  entry,
  onClose,
  onDelete,
  onSaved,
}: {
  section: Section;
  entry: Entry | null;
  onClose: () => void;
  onDelete: (e: Entry) => void;
  onSaved: () => Promise<void>;
}) {
  const { confirm } = useFeedback();
  const L = LABELS[section];
  const { one } = kindOf(section);
  const isPub = section === "publication";
  const isDegree = section === "education";
  const [degree] = useState(() => readDegree(entry ?? {}));
  const [courses, setCourses] = useState<Course[]>(degree.courses);
  const [saved, setSaved] = useState(entry); // set as soon as a new entry exists, so a retry never adds it twice
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);

  async function pick(picked: File | undefined) {
    if (!picked) return;
    try {
      const file = await preparePhoto(picked);
      setError("");
      setRemovePhoto(false);
      setDirty(true);
      setPhoto({ file, url: URL.createObjectURL(file) });
    } catch (err) {
      setError(errorText(err, "This photo can't be used."));
    }
  }

  async function close() {
    if (busy) return;
    const leave =
      !dirty || (await confirm({ title: "Leave without saving?", body: "Your changes to this entry will be lost.", action: "Leave" }));
    if (leave) onClose();
  }

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.currentTarget)) as Record<string, string>;
    const split = (v: string | undefined, by: string) =>
      (v ?? "")
        .split(by)
        .map((x) => x.trim())
        .filter(Boolean);
    const payload = {
      title: d.title,
      org: d.org,
      place: d.place ?? "",
      period: d.period,
      note: d.note,
      ...(isDegree
        ? writeDegree({ thesis: d.thesis ?? "", courses, points: split(d.bullets, "\n") })
        : { bullets: isPub ? [] : split(d.bullets, "\n"), tags: isPub ? [] : split(d.tags, ",") }),
      link: fixLink(d.link),
    };
    setBusy(true);
    setError("");
    try {
      const result = saved
        ? await api<Entry>(`/api/admin/entries/${saved.id}`, { method: "PUT", body: JSON.stringify(payload) })
        : await api<Entry>("/api/admin/entries", { method: "POST", body: JSON.stringify({ ...payload, section }) });
      setSaved(result);
      if (photo) {
        const form = new FormData();
        form.append("image", photo.file);
        await upload(`/api/admin/entries/${result.id}/image`, form);
      } else if (removePhoto && saved?.image_url) {
        await api(`/api/admin/entries/${result.id}/image`, { method: "DELETE" });
      }
      await onSaved();
    } catch (err) {
      setError(errorText(err, "Could not save"));
      setBusy(false);
    }
  }

  const shownPhoto = removePhoto ? null : (photo?.url ?? saved?.image_url ?? null);
  const text = (name: "title" | "org" | "place" | "period" | "note", max: number, required = false) => (
    <div>
      <label htmlFor={`e-${name}`} className={labelText}>
        {L[name]}
      </label>
      <input id={`e-${name}`} name={name} required={required} maxLength={max} defaultValue={entry?.[name] ?? ""} className={field} />
    </div>
  );

  return (
    <Modal
      title={entry ? `Edit ${one}` : `New ${one}`}
      onClose={() => void close()}
      footer={
        <>
          <Button type="submit" form="entry-form" busy={busy} busyLabel="Saving…" className="flex-1">
            {entry ? "Save changes" : `Add ${one}`}
          </Button>
          {entry && (
            <Button kind="secondary" disabled={busy} onClick={() => onDelete(entry)}>
              <Trash2 className="size-4" aria-hidden />
              Delete
            </Button>
          )}
        </>
      }
    >
      <form id="entry-form" onSubmit={onSubmit} onInput={() => setDirty(true)} className="space-y-5">
        {error && <ErrorNote>{error}</ErrorNote>}
        {text("title", 300, true)}
        {text("org", 300)}
        {L.place && text("place", 300)}
        {text("period", 100)}
        {text("note", 500)}
        {isDegree && (
          <>
            <div>
              <label htmlFor="e-thesis" className={labelText}>
                Thesis title
              </label>
              <textarea id="e-thesis" name="thesis" rows={2} maxLength={900} defaultValue={degree.thesis} className={field} />
            </div>
            <CourseRows
              courses={courses}
              onChange={(next) => {
                setDirty(true);
                setCourses(next);
              }}
            />
            <div>
              <label htmlFor="e-bullets" className={labelText}>
                Anything else, one point per line
              </label>
              <textarea id="e-bullets" name="bullets" rows={3} defaultValue={degree.points.join("\n")} className={field} />
            </div>
          </>
        )}
        {!isPub && !isDegree && (
          <>
            <div>
              <label htmlFor="e-bullets" className={labelText}>
                {ABOUT[section] ?? "What you did, one point per line"}
              </label>
              <textarea id="e-bullets" name="bullets" rows={6} defaultValue={entry?.bullets?.join("\n")} className={field} />
            </div>
            <div>
              <label htmlFor="e-tags" className={labelText}>
                Tags, separated by commas
              </label>
              <input id="e-tags" name="tags" defaultValue={entry?.tags?.join(", ")} className={field} />
            </div>
          </>
        )}
        <div>
          <label htmlFor="e-link" className={labelText}>
            Link
          </label>
          <input
            id="e-link"
            name="link"
            type="text"
            autoCorrect="off"
            spellCheck={false}
            inputMode="url"
            autoCapitalize="none"
            maxLength={500}
            placeholder="Paste a link"
            defaultValue={entry?.link ?? ""}
            className={field}
          />
        </div>
        <div>
          <p className={labelText}>Photo</p>
          {shownPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shownPhoto} alt="Photo for this entry" className="mb-3 aspect-[4/3] w-full rounded-xl object-cover" />
          )}
          <div className="flex flex-wrap gap-2">
            <label className={`${btnSecondary} has-focus-visible:outline-2 has-focus-visible:outline-brand`}>
              <ImagePlus className="size-4" aria-hidden />
              {shownPhoto ? "Replace photo" : "Choose a photo"}
              <input
                type="file"
                accept={PHOTO_TYPES}
                className="sr-only"
                onChange={(e) => {
                  void pick(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            {shownPhoto && (
              <Button
                kind="secondary"
                onClick={() => {
                  setPhoto(null);
                  setRemovePhoto(true);
                  setDirty(true);
                }}
              >
                Remove photo
              </Button>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}

function CourseRows({ courses, onChange }: { courses: Course[]; onChange: (next: Course[]) => void }) {
  const set = (i: number, part: Partial<Course>) => onChange(courses.map((c, j) => (j === i ? { ...c, ...part } : c)));
  return (
    <fieldset>
      <legend className={labelText}>Courses</legend>
      <ul className="space-y-3">
        {courses.map((c, i) => (
          <li key={i} className="flex gap-1 rounded-xl border border-line p-3">
            <div className="min-w-0 flex-1 space-y-2">
              <input
                aria-label={`Course ${i + 1} name`}
                placeholder="Course name"
                maxLength={120}
                value={c.name}
                onChange={(e) => set(i, { name: e.target.value })}
                className={field}
              />
              <textarea
                aria-label={`Course ${i + 1} details`}
                placeholder="What it covered (optional)"
                rows={2}
                maxLength={800}
                value={c.detail}
                onChange={(e) => set(i, { detail: e.target.value })}
                className={field}
              />
            </div>
            <button type="button" className={iconBtn} aria-label={`Remove ${c.name || `course ${i + 1}`}`} onClick={() => onChange(courses.filter((_, j) => j !== i))}>
              <X className="size-5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {courses.length < 60 && (
        <Button kind="secondary" className="mt-3" onClick={() => onChange([...courses, { name: "", detail: "" }])}>
          <Plus className="size-4" aria-hidden />
          Add course
        </Button>
      )}
    </fieldset>
  );
}
