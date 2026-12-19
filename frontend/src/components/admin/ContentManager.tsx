"use client";

import { ArrowDown, ArrowUp, ChevronRight, ExternalLink, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  BLOCKS,
  ENTRY_PAGES,
  FORM_FIELDS,
  HERO_FIELDS,
  PAGE_HREF,
  SITE_FIELDS,
  WORD_FIELDS,
  headingFields,
  mergeContent,
  newBlock,
  type Block,
  type BlockType,
  type Content,
  type DocKey,
  type Field,
  type Values,
} from "@/lib/content";
import { ENTRY_KINDS } from "./Entries";
import FieldsEditor from "./FieldsEditor";
import { Button, ErrorNote, Loading, Modal, Tabs, errorText, iconBtn, panel, useFeedback } from "./ui";

// In the website's own order.
export const TABS: DocKey[] = ["home", ...ENTRY_PAGES, "contact", "site"];
export const isTab = (v: string): v is DocKey => (TABS as string[]).includes(v);
export const tabName = (c: Content, key: DocKey) => (key === "home" ? "Home page" : key === "site" ? "Site details" : c[key].label);

// Site details, split so each form stays short.
const SITE_PARTS: { title: string; about: string; keys: string[] }[] = [
  { title: "Name and footer", about: "Your name, the line under it and your small picture", keys: ["name", "tagline", "avatar"] },
  { title: "Contact details", about: "Emails, phone, location, LinkedIn and other profiles", keys: ["emails", "phone", "location", "links"] },
  { title: "CV", about: "The PDF people download", keys: ["file", "cvLabel"] },
  { title: "Google results", about: "The title and description search engines show", keys: ["seoTitle", "seoText"] },
  { title: "Small words", about: "Menu, buttons, links and messages used across the site", keys: WORD_FIELDS.map((f) => f.key) },
];

const SHOWN: Field = { key: "shown", label: "Show on the website", kind: "switch" };

type Sheet =
  | { kind: "fields"; title: string; fields: Field[]; value: Values; save: (v: Values) => Content[DocKey] }
  | { kind: "block"; block: Block; isNew: boolean }
  | { kind: "pick" };

export default function ContentManager({ tab }: { tab: DocKey }) {
  const [content, setContent] = useState<Content | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setContent(mergeContent(await api("/api/content")));
    } catch (err) {
      setError(errorText(err, "Could not load your pages"));
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  if (!content) {
    return error ? (
      <div className="space-y-4">
        <ErrorNote>{error}</ErrorNote>
        <Button kind="secondary" onClick={() => void load()}>
          Try again
        </Button>
      </div>
    ) : (
      <Loading />
    );
  }

  async function save(value: Content[DocKey]) {
    await api(`/api/admin/content/${tab}`, { method: "PUT", body: JSON.stringify(value) });
    setContent((c) => (c ? { ...c, [tab]: value } : c));
  }

  return (
    <div>
      <Tabs label="Pages" current={tab} items={TABS.map((t) => ({ id: t, label: tabName(content, t), href: `#content/${t}` }))} />
      <PageEditor key={tab} tab={tab} content={content} save={save} />
    </div>
  );
}

function PageEditor({ tab, content, save }: { tab: DocKey; content: Content; save: (v: Content[DocKey]) => Promise<void> }) {
  const { confirm, notify } = useFeedback();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [moving, setMoving] = useState(false);

  const sections = tab === "site" ? [] : content[tab].sections;
  const lists = ENTRY_KINDS.filter((k) => k.page === tab);
  const withSections = (next: Block[]) => ({ ...content[tab], sections: next }) as Content[DocKey];

  async function move(i: number, to: number) {
    const next = [...sections];
    [next[i], next[to]] = [next[to], next[i]];
    setMoving(true);
    try {
      await save(withSections(next));
    } catch (err) {
      notify(errorText(err, "Could not change the order"), "error");
    } finally {
      setMoving(false);
    }
  }

  async function remove(b: Block) {
    const yes = await confirm({
      title: "Delete this section?",
      body: `"${b.label}" and everything in it will be gone for good. To keep it for later, turn off "Show on the website" instead.`,
      action: "Delete",
    });
    if (!yes) return;
    try {
      await save(withSections(sections.filter((x) => x.id !== b.id)));
      setSheet(null);
      notify("Section deleted.");
    } catch (err) {
      notify(errorText(err, "Could not delete the section"), "error");
    }
  }

  async function saveBlock(b: Block, isNew: boolean, { shown, ...values }: Values) {
    const next = { ...values, id: b.id, type: b.type, hidden: !shown } as Block;
    if (!isNew) return save(withSections(sections.map((x) => (x.id === b.id ? next : x))));
    // A new section goes last, but above the contact form that closes the home page.
    const end = sections.at(-1)?.type === "contact" ? sections.length - 1 : sections.length;
    await save(withSections([...sections.slice(0, end), next, ...sections.slice(end)]));
  }

  const done = (text: string) => {
    setSheet(null);
    notify(text);
  };

  return (
    <div className="mt-3 space-y-8">
      <div>
        {tab !== "site" && (
          <a
            href={tab === "home" ? "/" : PAGE_HREF[tab]}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-2 text-[15px] text-text2 hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
          >
            See this page
            <ExternalLink className="size-4" aria-hidden />
          </a>
        )}

        {tab === "site" ? (
          <ul className={`${panel} mt-5 divide-y divide-line overflow-hidden`}>
            {SITE_PARTS.map((p) => (
              <li key={p.title}>
                <Row
                  title={p.title}
                  about={p.about}
                  onClick={() =>
                    setSheet({
                      kind: "fields",
                      title: p.title,
                      fields: SITE_FIELDS.filter((f) => p.keys.includes(f.key)),
                      value: content.site,
                      save: (v) => ({ ...content.site, ...v }),
                    })
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className={`${panel} mt-2 overflow-hidden`}>
            {tab === "home" ? (
              <Row
                title="Top of the page"
                about="The headline, the sentence under it and the buttons"
                onClick={() =>
                  setSheet({
                    kind: "fields",
                    title: "Top of the page",
                    fields: HERO_FIELDS,
                    value: content.home.hero,
                    save: (v) => ({ ...content.home, hero: v as Content["home"]["hero"] }),
                  })
                }
              />
            ) : (
              <Row
                title="Page heading"
                about={content[tab].title}
                note={content[tab].inMenu ? "" : "Not in the menu"}
                onClick={() =>
                  setSheet({
                    kind: "fields",
                    title: "Page heading",
                    fields: headingFields(tab),
                    value: content[tab],
                    save: (v) => ({ ...content[tab], ...v }) as Content[DocKey],
                  })
                }
              />
            )}
            {tab === "contact" && (
              <div className="border-t border-line">
                <Row
                  title="Message form"
                  about="The fields, the buttons and what people see after sending"
                  onClick={() =>
                    setSheet({
                      kind: "fields",
                      title: "Message form",
                      fields: FORM_FIELDS,
                      value: content.contact,
                      save: (v) => ({ ...content.contact, ...v }) as Content[DocKey],
                    })
                  }
                />
              </div>
            )}
          </div>
        )}
      </div>

      {lists.length > 0 && (
        <section>
          <h2 className="text-lg font-bold">Lists on this page</h2>
          <ul className={`${panel} mt-4 divide-y divide-line overflow-hidden`}>
            {lists.map((k) => (
              <li key={k.section}>
                <a
                  href={`#entries/${k.section}`}
                  className="flex min-h-14 items-center gap-4 px-5 py-3 transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                >
                  <span className="min-w-0 flex-1 font-medium">{k.name}</span>
                  <span className="text-sm text-text2">Add or edit</span>
                  <ChevronRight className="size-5 shrink-0 text-muted2" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab !== "site" && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">{tab === "home" ? "Sections" : "More sections"}</h2>
            <Button kind="secondary" onClick={() => setSheet({ kind: "pick" })}>
              <Plus className="size-4" aria-hidden />
              Add section
            </Button>
          </div>
          {sections.length === 0 ? (
            <p className={`${panel} mt-4 p-8 text-center text-text2`}>Add photos, cards, skills or text to this page.</p>
          ) : (
            <ul className={`${panel} mt-4 divide-y divide-line overflow-hidden`}>
              {sections.map((b, i) => (
                <li key={b.id} className="flex items-center pr-2">
                  <Row
                    title={b.label}
                    about={BLOCKS[b.type].name === b.label ? BLOCKS[b.type].about : BLOCKS[b.type].name}
                    note={b.hidden ? "Hidden" : ""}
                    chevron={false}
                    onClick={() => setSheet({ kind: "block", block: b, isNew: false })}
                  />
                  {sections.length > 1 && (
                    <span className="flex shrink-0 flex-col sm:flex-row">
                      <button type="button" className={iconBtn} aria-label={`Move ${b.label} up`} disabled={i === 0 || moving} onClick={() => void move(i, i - 1)}>
                        <ArrowUp className="size-5" aria-hidden />
                      </button>
                      <button
                        type="button"
                        className={iconBtn}
                        aria-label={`Move ${b.label} down`}
                        disabled={i === sections.length - 1 || moving}
                        onClick={() => void move(i, i + 1)}
                      >
                        <ArrowDown className="size-5" aria-hidden />
                      </button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {sheet?.kind === "fields" && (
        <FieldsEditor
          title={sheet.title}
          fields={sheet.fields}
          value={sheet.value}
          onClose={() => setSheet(null)}
          onSave={async (v) => {
            await save(sheet.save(v));
            done("Saved. Your website updates in a few seconds.");
          }}
        />
      )}
      {sheet?.kind === "block" && (
        <FieldsEditor
          key={sheet.block.id}
          title={sheet.isNew ? `New section: ${BLOCKS[sheet.block.type].name}` : sheet.block.label}
          fields={[SHOWN, ...BLOCKS[sheet.block.type].fields]}
          value={{ ...sheet.block, shown: !sheet.block.hidden }}
          isNew={sheet.isNew}
          onClose={() => setSheet(null)}
          onDelete={sheet.isNew ? undefined : () => void remove(sheet.block)}
          onSave={async (v) => {
            await saveBlock(sheet.block, sheet.isNew, v);
            done(sheet.isNew ? "Section added." : "Saved. Your website updates in a few seconds.");
          }}
        />
      )}
      {sheet?.kind === "pick" && (
        <PickSection
          types={(Object.keys(BLOCKS) as BlockType[]).filter(
            (t) => (tab === "home" || !BLOCKS[t].homeOnly) && !(t === "contact" && sections.some((b) => b.type === "contact")),
          )}
          onClose={() => setSheet(null)}
          onPick={(t) => setSheet({ kind: "block", block: newBlock(t), isNew: true })}
        />
      )}
    </div>
  );
}

function Row({
  title,
  about,
  note,
  chevron = true,
  onClick,
}: {
  title: string;
  about: string;
  note?: string;
  chevron?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-20 w-full min-w-0 flex-1 cursor-pointer items-center gap-4 px-5 py-3 text-left transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
    >
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 font-medium leading-snug">{title}</span>
        <span className="mt-0.5 line-clamp-2 text-sm text-text2">{about}</span>
      </span>
      {note && <span className="shrink-0 rounded-full bg-wash px-3 py-1 text-sm text-text2">{note}</span>}
      {chevron && <ChevronRight className="size-5 shrink-0 text-muted2" aria-hidden />}
    </button>
  );
}

function PickSection({ types, onPick, onClose }: { types: BlockType[]; onPick: (t: BlockType) => void; onClose: () => void }) {
  return (
    <Modal title="What do you want to add?" onClose={onClose}>
      <ul className="-mx-5 -my-5 divide-y divide-line">
        {types.map((t) => (
          <li key={t}>
            <Row title={BLOCKS[t].name} about={BLOCKS[t].about} onClick={() => onPick(t)} />
          </li>
        ))}
      </ul>
    </Modal>
  );
}
