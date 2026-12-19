import { RichLine } from "@/components/Rich";
import type { Course } from "@/lib/degree";
import { Chips } from "./cards";

/** Course names as tags, or a list with what each one covered once any has details. */
export default function Courses({ items, dark }: { items: Course[]; dark: boolean }) {
  if (!items.some((c) => c.detail)) return <Chips items={items.map((c) => c.name)} dark={dark} />;
  return (
    <dl className="mt-7 grid gap-x-8 sm:grid-cols-2">
      {items.map((c, i) => (
        <div key={i} className={`border-t py-4 ${dark ? "border-white/25" : "border-line"}`}>
          <dt className="font-bold leading-snug">{c.name}</dt>
          {c.detail && <dd className={`mt-1 text-[15px] leading-relaxed ${dark ? "text-white/85" : "text-text2"}`}><RichLine text={c.detail} /></dd>}
        </div>
      ))}
    </dl>
  );
}
