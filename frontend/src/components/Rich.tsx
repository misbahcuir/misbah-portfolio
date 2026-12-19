import { groupLines, readRich, type Run } from "@/lib/rich";

const Runs = ({ runs }: { runs: Run[] }) =>
  runs.map((r, i) => {
    const text = r.italic ? <em key={i}>{r.text}</em> : r.text;
    return r.bold ? (
      <strong key={i} className="font-bold">
        {text}
      </strong>
    ) : (
      text
    );
  });

/** Text from the dashboard's editors: paragraphs, with any bold, italic and bullets set there. */
export default function Rich({ text, className = "" }: { text: string | string[] | undefined; className?: string }) {
  const groups = groupLines(readRich(Array.isArray(text) ? text.join("\n") : (text ?? "")));
  if (!groups.length) return null;
  return (
    <div className={`space-y-[0.7em] ${className}`}>
      {groups.map((g, i) =>
        g[0].bullet ? (
          <ul key={i} className="list-disc space-y-[0.4em] pl-[1.2em]">
            {g.map((l, j) => (
              <li key={j}>
                <Runs runs={l.runs} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <Runs runs={g[0].runs} />
          </p>
        ),
      )}
    </div>
  );
}

/** The same for a text that stays on one line, such as a thesis title. */
export const RichLine = ({ text }: { text: string }) => <Runs runs={readRich(text).flatMap((l) => l.runs)} />;
