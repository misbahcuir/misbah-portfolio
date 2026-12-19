"use client";

import { Bold, Italic, List } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { groupLines, readRich, writeRich, type Line } from "@/lib/rich";
import { labelText } from "./ui";

const safe = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function toHtml(text: string) {
  const inside = (l: Line) =>
    l.runs.map((r) => `${r.bold ? "<b>" : ""}${r.italic ? "<i>" : ""}${safe(r.text)}${r.italic ? "</i>" : ""}${r.bold ? "</b>" : ""}`).join("");
  return groupLines(readRich(text))
    .map((g) => (g[0].bullet ? `<ul>${g.map((l) => `<li>${inside(l)}</li>`).join("")}</ul>` : `<div>${inside(g[0])}</div>`))
    .join("");
}

function fromDom(box: HTMLElement): string {
  const lines: Line[] = [];
  let line: Line = { bullet: false, runs: [] };
  const end = (bullet: boolean) => {
    if (line.runs.length) lines.push(line);
    line = { bullet, runs: [] };
  };
  const walk = (node: Node, bold: boolean, italic: boolean, bullet: boolean) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent ?? "").replace(/[\s\u00a0]+/g, " ");
      const last = line.runs.at(-1);
      if (last && last.bold === bold && last.italic === italic) last.text += text;
      else if (text) line.runs.push({ text, bold, italic });
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName === "BR") return end(bullet);
    const block = /^(DIV|P|UL|OL|LI)$/.test(node.tagName);
    const inList = bullet || node.tagName === "LI";
    if (block) end(inList);
    const { fontWeight, fontStyle } = node.style;
    const b = fontWeight ? fontWeight === "bold" || Number(fontWeight) >= 600 : bold || /^(B|STRONG)$/.test(node.tagName);
    const i = fontStyle ? fontStyle === "italic" : italic || /^(I|EM)$/.test(node.tagName);
    node.childNodes.forEach((n) => walk(n, b, i, inList));
    if (block) end(bullet);
  };
  box.childNodes.forEach((n) => walk(n, false, false, false));
  end(false);
  return writeRich(lines);
}

const TOOLS = [
  { command: "bold", label: "Bold", Icon: Bold },
  { command: "italic", label: "Italic", Icon: Italic },
  { command: "insertUnorderedList", label: "Bullets", Icon: List },
] as const;

/** The dashboard's text box: plain text, with buttons for bold, italic and bullets. `oneLine` leaves out bullets and new lines. */
export default function RichText({
  label,
  hideLabel = false,
  value,
  onChange,
  name,
  id,
  placeholder,
  describedBy,
  oneLine = false,
  max = 5000,
  tall = false,
}: {
  label: string;
  hideLabel?: boolean;
  value: string;
  onChange?: (v: string) => void;
  /** Sends the text along with a plain form. */
  name?: string;
  id: string;
  placeholder?: string;
  describedBy?: string;
  oneLine?: boolean;
  max?: number;
  tall?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const shown = useRef<string | null>(null);
  const [text, setText] = useState(value);
  const [on, setOn] = useState<string[]>([]);

  // Fill the box only when the text changes from outside, so typing never moves the cursor.
  useLayoutEffect(() => {
    if (!box.current || shown.current === value) return;
    box.current.innerHTML = toHtml(value);
    shown.current = value;
    setText(value);
  }, [value]);

  useEffect(() => {
    const look = () => {
      const at = document.getSelection()?.anchorNode;
      const here = !!at && !!box.current?.contains(at);
      const next = here ? TOOLS.filter((t) => document.queryCommandState(t.command)).map((t) => t.command as string) : [];
      setOn((was) => (was.join() === next.join() ? was : next));
    };
    document.addEventListener("selectionchange", look);
    return () => document.removeEventListener("selectionchange", look);
  }, []);

  function read() {
    if (!box.current) return;
    const next = fromDom(box.current);
    shown.current = next;
    setText(next);
    onChange?.(next);
  }

  function run(command: string) {
    box.current?.focus();
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(command);
    setOn(TOOLS.filter((t) => document.queryCommandState(t.command)).map((t) => t.command));
  }

  const tools = oneLine ? TOOLS.slice(0, 2) : TOOLS;
  return (
    <div>
      {!hideLabel && (
        <p id={`${id}-label`} className={labelText} onClick={() => box.current?.focus()}>
          {label}
        </p>
      )}
      <div className="rounded-xl border border-line bg-snow transition-colors hover:border-muted2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25">
        <div role="group" aria-label={`Style for ${label}`} className="flex gap-1 border-b border-line p-1">
          {tools.map(({ command, label: tip, Icon }) => (
            <button
              key={command}
              type="button"
              aria-label={tip}
              title={tip}
              aria-pressed={on.includes(command)}
              onMouseDown={(e) => e.preventDefault()} // keeps the selected words selected
              onClick={() => run(command)}
              className="grid size-11 cursor-pointer place-items-center rounded-lg text-text2 hover:bg-wash hover:text-ink2 focus-visible:outline-2 focus-visible:outline-brand aria-pressed:bg-brand-soft aria-pressed:text-brand-deep"
            >
              <Icon className="size-[18px]" aria-hidden />
            </button>
          ))}
        </div>
        <div className="relative">
          {placeholder && !text && !on.includes("insertUnorderedList") && (
            <span aria-hidden className="pointer-events-none absolute left-4 top-3 text-muted2">
              {placeholder}
            </span>
          )}
          <div
            ref={box}
            id={id}
            role="textbox"
            aria-multiline={!oneLine}
            aria-labelledby={hideLabel ? undefined : `${id}-label`}
            aria-label={hideLabel ? label : undefined}
            aria-describedby={describedBy}
            contentEditable
            suppressContentEditableWarning
            onInput={read}
            onFocus={() => document.execCommand("defaultParagraphSeparator", false, "div")}
            onKeyDown={(e) => {
              if (oneLine && e.key === "Enter") e.preventDefault();
            }}
            onBeforeInput={(e) => {
              if (text.length >= max && (e.nativeEvent as InputEvent).data) e.preventDefault();
            }}
            onPaste={(e) => {
              e.preventDefault();
              const pasted = e.clipboardData.getData("text/plain").replace(/\r/g, "").slice(0, Math.max(0, max - text.length));
              document.execCommand("insertText", false, oneLine ? pasted.replace(/\s+/g, " ") : pasted);
            }}
            onDrop={(e) => e.preventDefault()}
            className={`max-h-[60vh] space-y-2 overflow-y-auto break-words px-4 py-3 text-base leading-relaxed text-ink2 outline-none [&_b]:font-bold [&_strong]:font-bold [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 ${
              oneLine ? "min-h-[3.25rem]" : tall ? "min-h-40" : "min-h-28"
            }`}
          />
        </div>
      </div>
      {name && <input type="hidden" name={name} value={text} />}
    </div>
  );
}
