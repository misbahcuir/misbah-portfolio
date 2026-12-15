"use client";

import { ArrowDown, ArrowUp, ChevronDown, FileText, ImagePlus, Plus, Trash2, Upload, X } from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { upload } from "@/lib/api";
import { fixLink, tidy, type Field, type Values } from "@/lib/content";
import { PHOTO_TYPES, preparePhoto } from "@/lib/photo";
import { Button, ErrorNote, Modal, btnSecondary, errorText, field as input, iconBtn, labelText, useFeedback } from "./ui";

/* One form for everything: it draws itself from the field lists in lib/content.ts. */

// ---- Saving: tidy what was typed ----

const isEmpty = (v: unknown): boolean =>
  typeof v === "string" ? v.trim() === "" : Array.isArray(v) ? v.every(isEmpty) : typeof v === "object" && v ? Object.values(v).every(isEmpty) : !v;

/** Trims texts, repairs links and drops empty rows. `problem` names the first required field left empty. */
function finish(fields: Field[], values: Values): { values: Values; problem: string | null } {
  const out: Values = {};
  let problem: string | null = null;
  for (const f of fields) {
    const v = values[f.key];
    if (f.kind === "items") {
      const rows = (v as Values[]).filter((row) => !isEmpty(row)).map((row) => finish(f.fields, row));
      out[f.key] = rows.map((r) => r.values);
      const bad = rows.findIndex((r) => r.problem);
      if (bad >= 0) problem ??= `${f.label}, number ${bad + 1}: ${rows[bad].problem}`;
    } else if (f.kind === "list") {
      out[f.key] = (v as string[]).map((s) => s.trim()).filter(Boolean);
    } else if (f.kind === "link") {
      out[f.key] = fixLink(v as string);
    } else {
      out[f.key] = typeof v === "string" ? v.trim() : v;
      if (f.kind === "text" && f.required && !out[f.key]) problem ??= `Fill in "${f.label}".`;
    }
  }
  return { values: out, problem };
}

// ---- Sheet ----

export default function FieldsEditor({
  title,
  fields,
  value,
  isNew = false,
  onSave,
  onDelete,
  onClose,
}: {
  title: string;
  fields: Field[];
  value: Values;
  isNew?: boolean;
  /** Throws to keep the sheet open with the error shown. */
  onSave: (v: Values) => Promise<void>;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const { confirm } = useFeedback();
  const [start] = useState(() => tidy(fields, value));
  const [draft, setDraft] = useState(start);
  const [uploads, setUploads] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function close() {
    if (busy) return;
    const same = JSON.stringify(draft) === JSON.stringify(start);
    if (same || (await confirm({ title: "Leave without saving?", body: "Your changes will be lost.", action: "Leave" }))) onClose();
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const done = finish(fields, draft);
    if (done.problem) return setError(done.problem);
    setBusy(true);
    setError("");
    try {
      await onSave(done.values);
    } catch (err) {
      setError(errorText(err, "Could not save"));
      setBusy(false);
    }
  }

  return (
    <Modal
      title={title}
      onClose={() => void close()}
      footer={
        <div className="w-full space-y-3">
          {error && <ErrorNote>{error}</ErrorNote>}
          <div className="flex gap-3">
            <Button type="submit" form="fields-form" busy={busy} busyLabel="Saving…" disabled={uploads > 0} className="flex-1">
              {uploads > 0 ? "Uploading…" : isNew ? "Add to the page" : "Save changes"}
            </Button>
            {onDelete && (
              <Button kind="secondary" disabled={busy} onClick={onDelete}>
                <Trash2 className="size-4" aria-hidden />
                Delete
              </Button>
            )}
          </div>
        </div>
      }
    >
      <form id="fields-form" noValidate onSubmit={onSubmit}>
        <FieldSet
          fields={fields}
          values={draft}
          path="f"
          onChange={(key, v) => setDraft((d) => ({ ...d, [key]: v }))}
          onUploading={(n) => setUploads((u) => u + n)}
        />
      </form>
    </Modal>
  );
}

// ---- Fields ----

type Common = { path: string; onUploading: (n: 1 | -1) => void };

function FieldSet({ fields, values, onChange, ...rest }: Common & { fields: Field[]; values: Values; onChange: (key: string, v: unknown) => void }) {
  return (
    <div className="space-y-6">
      {fields.map((f) => (
        <OneField key={f.key} f={f} value={values[f.key]} onChange={(v) => onChange(f.key, v)} {...rest} path={`${rest.path}-${f.key}`} />
      ))}
    </div>
  );
}

function OneField({ f, value, onChange, path, onUploading }: Common & { f: Field; value: unknown; onChange: (v: unknown) => void }) {
  const hint = f.hint && (
    <p id={`${path}-hint`} className="mt-1.5 text-sm text-text2">
      {f.hint}
    </p>
  );
  const described = f.hint ? `${path}-hint` : undefined;

  if (f.kind === "switch") {
    return (
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 font-medium">
        {f.label}
        <input type="checkbox" role="switch" checked={value as boolean} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span
          aria-hidden
          className="relative h-7 w-12 shrink-0 rounded-full bg-muted2/50 transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
        />
      </label>
    );
  }

  if (f.kind === "list" || f.kind === "items" || f.kind === "image" || f.kind === "file") {
    return (
      <div role="group" aria-labelledby={`${path}-label`}>
        <p id={`${path}-label`} className={labelText}>
          {f.label}
        </p>
        {f.kind === "items" ? (
          <Items f={f} value={value as Values[]} onChange={onChange} path={path} onUploading={onUploading} />
        ) : f.kind === "list" ? (
          f.long ? (
            <Rows add={f.add} name={f.label} value={value as string[]} onChange={onChange} />
          ) : (
            <Chips add={f.add} name={f.label} value={value as string[]} onChange={onChange} />
          )
        ) : (
          <UploadField pdf={f.kind === "file"} name={f.label} value={value as string} onChange={onChange} onUploading={onUploading} />
        )}
        {hint}
      </div>
    );
  }

  const text = value as string;
  return (
    <div>
      <label htmlFor={path} className={labelText}>
        {f.label}
      </label>
      {f.kind === "long" ? (
        <textarea id={path} rows={4} maxLength={5000} value={text} onChange={(e) => onChange(e.target.value)} aria-describedby={described} className={input} />
      ) : f.kind === "link" ? (
        <input
          id={path}
          type="text"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={500}
          placeholder="Paste a link, or a page like /publications"
          value={text}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => onChange(fixLink(text))}
          aria-describedby={described}
          className={input}
        />
      ) : (
        <input id={path} type="text" maxLength={f.kind === "text" ? f.max : undefined} value={text} onChange={(e) => onChange(e.target.value)} aria-describedby={described} className={input} />
      )}
      {hint}
    </div>
  );
}

const swap = <T,>(list: T[], a: number, b: number) => {
  const next = [...list];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
};

/** Up, down and remove, for one row of a list. */
function RowTools({ name, i, n, onMove, onRemove }: { name: string; i: number; n: number; onMove: (to: number) => void; onRemove: () => void }) {
  return (
    <span className="flex shrink-0">
      <button type="button" className={iconBtn} aria-label={`Move ${name} up`} disabled={i === 0} onClick={() => onMove(i - 1)}>
        <ArrowUp className="size-5" aria-hidden />
      </button>
      <button type="button" className={iconBtn} aria-label={`Move ${name} down`} disabled={i === n - 1} onClick={() => onMove(i + 1)}>
        <ArrowDown className="size-5" aria-hidden />
      </button>
      <button type="button" className={iconBtn} aria-label={`Remove ${name}`} onClick={onRemove}>
        <Trash2 className="size-5" aria-hidden />
      </button>
    </span>
  );
}

/** Longer texts, such as paragraphs: one box each. */
function Rows({ value, onChange, add, name }: { value: string[]; onChange: (v: string[]) => void; add: string; name: string }) {
  return (
    <div className="space-y-3">
      {value.map((t, i) => (
        <div key={i} className="rounded-xl border border-line focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25">
          <textarea
            aria-label={`${name}, ${i + 1}`}
            rows={3}
            maxLength={5000}
            value={t}
            onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
            className="block w-full rounded-t-xl bg-transparent px-4 pt-3 text-base outline-none [field-sizing:content]"
          />
          <div className="flex justify-end px-1">
            <RowTools
              name={`${name}, ${i + 1}`}
              i={i}
              n={value.length}
              onMove={(to) => onChange(swap(value, i, to))}
              onRemove={() => onChange(value.filter((_, j) => j !== i))}
            />
          </div>
        </div>
      ))}
      <Button kind="secondary" onClick={() => onChange([...value, ""])}>
        <Plus className="size-4" aria-hidden />
        {add}
      </Button>
    </div>
  );
}

/** Short texts, such as skills. Tap one to change it. */
function Chips({ value, onChange, add, name }: { value: string[]; onChange: (v: string[]) => void; add: string; name: string }) {
  const [text, setText] = useState("");
  const [at, setAt] = useState<number | null>(null); // the one being changed, or null when adding

  function commit() {
    const t = text.trim();
    if (at !== null) onChange(t ? value.map((x, j) => (j === at ? t : x)) : value.filter((_, j) => j !== at));
    else if (t) onChange([...value, t]);
    setText("");
    setAt(null);
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    commit();
  }

  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {value.map((t, i) => (
            <li key={i} className={`flex max-w-full items-center rounded-full border ${at === i ? "border-brand bg-brand-soft" : "border-line bg-wash"}`}>
              <button
                type="button"
                aria-label={`Change ${t}`}
                // Keeps the box focused, so its "leave" doesn't fire before this click.
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => {
                  commit();
                  setText(t);
                  setAt(i);
                }}
                className="min-h-11 min-w-0 cursor-pointer truncate rounded-l-full pl-4 pr-1 text-[15px] focus-visible:outline-2 focus-visible:outline-brand"
              >
                {t}
              </button>
              <button
                type="button"
                aria-label={`Remove ${t}`}
                onClick={() => {
                  setAt(null);
                  setText("");
                  onChange(value.filter((_, j) => j !== i));
                }}
                className="grid h-11 w-9 shrink-0 cursor-pointer place-items-center rounded-r-full text-muted2 hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
              >
                <X className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          aria-label={at === null ? `${name}: ${add}` : `Change ${value[at]}`}
          value={text}
          maxLength={200}
          placeholder="Type here"
          autoCapitalize="none"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={commit} // so nothing typed is lost by pressing Save straight away
          className={`${input} min-w-0`}
        />
        <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={commit} className={`${btnSecondary} shrink-0`}>
          {at === null ? add : "Change"}
        </button>
      </div>
    </div>
  );
}

/** A list of small forms, such as papers or photos. One is open at a time. */
function Items({
  f,
  value,
  onChange,
  path,
  onUploading,
}: Common & { f: Extract<Field, { kind: "items" }>; value: Values[]; onChange: (v: Values[]) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const nameKey = f.fields.find((x) => x.kind === "text")?.key ?? "";
  const imageKey = f.fields.find((x) => x.kind === "image")?.key ?? "";

  return (
    <div className="space-y-3">
      {value.map((row, i) => {
        const name = String(row[nameKey] || "") || `Number ${i + 1}`;
        const isOpen = open === i;
        return (
          <div key={i} className="rounded-xl border border-line">
            <div className="flex flex-wrap items-center">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-14 min-w-0 flex-1 basis-40 cursor-pointer items-center gap-3 rounded-xl px-4 py-2 text-left focus-visible:outline-2 focus-visible:outline-brand"
              >
                <ChevronDown className={`size-5 shrink-0 text-muted2 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                {typeof row[imageKey] === "string" && row[imageKey] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={row[imageKey]} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
                )}
                <span className="line-clamp-2 min-w-0 font-medium leading-snug">{name}</span>
              </button>
              <RowTools
                name={name}
                i={i}
                n={value.length}
                onMove={(to) => {
                  onChange(swap(value, i, to));
                  if (open !== null) setOpen(open === i ? to : open === to ? i : open);
                }}
                onRemove={() => {
                  onChange(value.filter((_, j) => j !== i));
                  setOpen(null);
                }}
              />
            </div>
            {isOpen && (
              <div className="border-t border-line p-4">
                <FieldSet
                  fields={f.fields}
                  values={row}
                  path={`${path}-${i}`}
                  onUploading={onUploading}
                  onChange={(key, v) => onChange(value.map((x, j) => (j === i ? { ...x, [key]: v } : x)))}
                />
              </div>
            )}
          </div>
        );
      })}
      <Button
        kind="secondary"
        onClick={() => {
          onChange([...value, tidy(f.fields, {})]);
          setOpen(value.length);
        }}
      >
        <Plus className="size-4" aria-hidden />
        {f.add}
      </Button>
    </div>
  );
}

/** A photo or the CV. It uploads at once, and appears on the website when the form is saved. */
function UploadField({
  value,
  onChange,
  pdf,
  name,
  onUploading,
}: {
  value: string;
  onChange: (v: string) => void;
  pdf: boolean;
  name: string;
  onUploading: (n: 1 | -1) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    if (pdf && file.type !== "application/pdf") return setError("Choose a PDF file.");
    if (pdf && file.size > 4 * 1024 * 1024) return setError("The PDF must be 4 MB or smaller.");
    setBusy(true);
    onUploading(1);
    try {
      const form = new FormData();
      form.append("file", pdf ? file : await preparePhoto(file));
      onChange((await upload<{ url: string }>("/api/admin/uploads", form)).url);
    } catch (err) {
      setError(errorText(err, "Upload failed"));
    } finally {
      setBusy(false);
      onUploading(-1);
    }
  }

  return (
    <div className="space-y-3">
      {value && !pdf && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt={name} className="max-h-72 w-full rounded-xl bg-brand-soft object-contain" />
      )}
      {value && pdf && (
        <a href={value} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 font-medium text-brand hover:text-brand-deep">
          <FileText className="size-5" aria-hidden />
          Open the current PDF
        </a>
      )}
      <div className="flex flex-wrap gap-2">
        <label className={`${btnSecondary} has-focus-visible:outline-2 has-focus-visible:outline-brand ${busy ? "pointer-events-none opacity-50" : ""}`}>
          {pdf ? <Upload className="size-4" aria-hidden /> : <ImagePlus className="size-4" aria-hidden />}
          {busy ? "Uploading…" : pdf ? (value ? "Replace the PDF" : "Choose a PDF") : value ? "Replace photo" : "Choose a photo"}
          <input
            type="file"
            accept={pdf ? "application/pdf" : PHOTO_TYPES}
            aria-label={name}
            disabled={busy}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void pick(file);
            }}
          />
        </label>
        {value && (
          <Button kind="secondary" disabled={busy} onClick={() => onChange("")}>
            Remove
          </Button>
        )}
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
    </div>
  );
}
