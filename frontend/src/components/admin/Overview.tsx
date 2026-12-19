"use client";

import { ArrowRight, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { Entry } from "@/data/cv";
import { api } from "@/lib/api";
import type { Section } from "@/lib/entries";
import { DEFAULT_CONTENT, mergeContent } from "@/lib/content";
import { TABS, tabName } from "./ContentManager";
import { ENTRY_KINDS } from "./Entries";
import type { Message } from "./MessagesPanel";
import { btnPrimary, panel } from "./ui";

export default function Overview({ user, messages }: { user: string; messages: Message[] }) {
  const [entries, setEntries] = useState<(Entry & { section: Section })[] | null>(null);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  useEffect(() => {
    api("/api/content")
      .then((c) => setContent(mergeContent(c)))
      .catch(() => null);
    api<(Entry & { section: Section })[]>("/api/entries")
      .then(setEntries)
      .catch(() => null); // the counts are a nicety; the Content screen reports real errors
  }, []);

  const unread = messages.filter((m) => !m.read);

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-brand-deep p-6 text-white sm:p-8">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">Hello, {user}</h2>
          <p className="mt-1.5 text-white/85">
            {unread.length === 0
              ? "No new messages."
              : `You have ${unread.length} unread ${unread.length === 1 ? "message" : "messages"}.`}
          </p>
        </div>
        {unread.length > 0 && (
          <a href="#messages" className={`${btnPrimary} bg-white !text-brand-deep hover:bg-brand-soft focus-visible:outline-white`}>
            Read messages
            <ArrowRight className="size-4" aria-hidden />
          </a>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold">Add something</h2>
        <p className="mt-1 text-text2">It shows on your website as soon as you save it.</p>
        <List
          items={ENTRY_KINDS.map((k) => {
            const n = entries?.filter((e) => e.section === k.section).length;
            return { href: `#entries/${k.section}`, label: k.name, note: n === undefined ? "" : String(n) };
          })}
        />
      </section>

      <section>
        <h2 className="text-lg font-bold">Change the texts on a page</h2>
        <List items={TABS.map((t) => ({ href: `#content/${t}`, label: tabName(content, t), note: "" }))} />
      </section>

      <section>
        <h2 className="text-lg font-bold">Latest messages</h2>
        {messages.length === 0 ? (
          <p className={`${panel} mt-3 p-5 text-text2`}>Messages sent from your contact form will appear here.</p>
        ) : (
          <ul className={`${panel} mt-3 divide-y divide-line`}>
            {messages.slice(0, 3).map((m) => (
              <li key={m.id}>
                <a
                  href={`#messages/${m.id}`}
                  className="flex min-h-16 items-center gap-4 px-5 py-3 transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate ${m.read ? "" : "font-bold"}`}>{m.name}</span>
                    <span className="block truncate text-sm text-text2">{m.message}</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted2" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function List({ items }: { items: { href: string; label: string; note: string }[] }) {
  return (
    <ul className={`${panel} mt-3 divide-y divide-line overflow-hidden`}>
      {items.map((it) => (
        <li key={it.href}>
          <a
            href={it.href}
            className="flex min-h-14 items-center gap-4 px-5 py-3 transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
          >
            <span className="min-w-0 flex-1 truncate font-medium">{it.label}</span>
            {it.note && <span className="text-sm text-text2 tabular-nums">{it.note}</span>}
            <ChevronRight className="size-5 text-muted2" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
