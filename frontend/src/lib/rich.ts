/*
 * Longer texts are stored as plain text with three marks, so nothing but words is ever saved:
 *   **bold**   *italic*   and "- " at the start of a line for a bullet.
 * A star that is meant as a star is stored as \*. Every line is a paragraph of its own.
 */
export type Run = { text: string; bold: boolean; italic: boolean };
export type Line = { bullet: boolean; runs: Run[] };

function readRuns(text: string): Run[] {
  const runs: Run[] = [];
  let bold = false;
  let italic = false;
  let now = "";
  const push = () => {
    if (now) runs.push({ text: now, bold, italic });
    now = "";
  };
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\\" && (text[i + 1] === "*" || text[i + 1] === "\\")) now += text[++i];
    else if (text[i] === "*") {
      push();
      if (text[i + 1] === "*") {
        bold = !bold;
        i++;
      } else italic = !italic;
    } else now += text[i];
  }
  push();
  // A mark that never closes was only a star.
  return bold || italic ? [{ text: text.replace(/\\([\\*])/g, "$1"), bold: false, italic: false }] : runs;
}

export const readRich = (text: string): Line[] =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && l !== "-")
    .map((l) => ({ bullet: l.startsWith("- "), runs: readRuns(l.startsWith("- ") ? l.slice(2) : l) }));

export function writeRich(lines: Line[]): string {
  return lines
    .filter((l) => l.runs.some((r) => r.text.trim()))
    .map((l) => {
      let bold = false;
      let italic = false;
      let out = "";
      for (const r of [...l.runs.filter((r) => r.text), { text: "", bold: false, italic: false }]) {
        if (r.bold !== bold) out += "**";
        if (r.italic !== italic) out += "*";
        ({ bold, italic } = r);
        out += r.text.replace(/[\\*]/g, "\\$&");
      }
      return (l.bullet ? "- " : "") + out.trim();
    })
    .join("\n");
}

/** Neighbouring bullets belong to one list. */
export function groupLines(lines: Line[]): Line[][] {
  const groups: Line[][] = [];
  for (const l of lines) {
    const last = groups.at(-1);
    if (l.bullet && last?.[0].bullet) last.push(l);
    else groups.push([l]);
  }
  return groups;
}
