import { contact, researchInterests, skills } from "@/data/cv";

/*
 * Everything on the site that isn't a CV entry, in one place:
 *   1. the fields each page and section has (the dashboard builds its forms from these),
 *   2. the built-in words, shown until a page is edited in the dashboard,
 *   3. clean-up, so saved data always fits the fields.
 * Fields holding an address must be named link, image or file: the backend checks those names.
 */

// ---- Fields ----

export type Field = { key: string; label: string; hint?: string } & (
  | { kind: "text"; required?: boolean; max?: number }
  | { kind: "long" | "link" | "image" | "file" | "switch" }
  | { kind: "list"; long?: boolean; add: string } // a list of texts
  | { kind: "items"; add: string; fields: Field[] } // a list of small forms; the first text names each one
);
export type Values = Record<string, unknown>;

const label: Field = { key: "label", label: "Section name", kind: "text", required: true, max: 60 };
const link: Field = { key: "link", label: "Link", kind: "link" };
const image: Field = { key: "image", label: "Photo", kind: "image" };

type Link = { label: string; link: string };
type Base<T extends string> = { id: string; type: T; hidden: boolean; label: string };
export type Block =
  | (Base<"about"> & { body: string[]; facts: { term: string; value: string; detail: string }[]; image: string })
  | (Base<"feature"> & { status: string; title: string; summary: string; questions: string[]; image: string })
  | (Base<"papers"> & { items: { title: string; kind: string; year: string; authors: string; venue: string; link: string }[]; linkLabel: string; link: string })
  | (Base<"highlight"> & { title: string; event: string; when: string; line: string; figures: { value: string; label: string }[]; image: string; linkLabel: string; link: string })
  | (Base<"groups"> & { groups: { title: string; items: string[] }[] })
  | (Base<"tags"> & { items: string[] })
  | (Base<"cards"> & { items: { title: string; text: string; tags: string[]; image: string; link: string }[] })
  | (Base<"photos"> & { items: { caption: string; image: string }[] })
  | (Base<"text"> & { title: string; body: string[]; image: string; linkLabel: string; link: string })
  | (Base<"contact"> & { line: string; emailLabel: string });
export type BlockType = Block["type"];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;

const linkLabel: Field = { key: "linkLabel", label: "Link text", kind: "text", max: 60 };

/** homeOnly sections are drawn for the home page; the rest can be added to any page. */
export const BLOCKS: Record<BlockType, { name: string; about: string; homeOnly?: boolean; fields: Field[] }> = {
  text: {
    name: "Text",
    about: "A title and paragraphs, with a photo if you like",
    fields: [
      label,
      { key: "title", label: "Title", kind: "text", max: 200 },
      { key: "body", label: "Paragraphs", kind: "list", long: true, add: "Add paragraph" },
      image,
      linkLabel,
      link,
    ],
  },
  photos: {
    name: "Photos",
    about: "A gallery with captions",
    fields: [
      label,
      { key: "items", label: "Photos", kind: "items", add: "Add photo", fields: [{ key: "caption", label: "Caption", kind: "text", max: 200 }, image] },
    ],
  },
  cards: {
    name: "Projects",
    about: "Cards with a photo, text, tags and a link",
    fields: [
      label,
      {
        key: "items",
        label: "Projects",
        kind: "items",
        add: "Add project",
        fields: [
          { key: "title", label: "Title", kind: "text", required: true, max: 150 },
          { key: "text", label: "Description", kind: "long" },
          { key: "tags", label: "Tags", kind: "list", add: "Add tag" },
          image,
          link,
        ],
      },
    ],
  },
  groups: {
    name: "Skills",
    about: "Groups of skills, courses or tools",
    fields: [
      label,
      {
        key: "groups",
        label: "Groups",
        kind: "items",
        add: "Add group",
        fields: [
          { key: "title", label: "Group name", kind: "text", required: true, max: 80 },
          { key: "items", label: "In this group", kind: "list", add: "Add" },
        ],
      },
    ],
  },
  tags: {
    name: "Tags",
    about: "A simple row of short items, such as interests",
    fields: [label, { key: "items", label: "Items", kind: "list", add: "Add" }],
  },
  about: {
    name: "About",
    about: "Paragraphs beside a short list of facts",
    homeOnly: true,
    fields: [
      label,
      { key: "body", label: "Paragraphs", kind: "list", long: true, add: "Add paragraph" },
      {
        key: "facts",
        label: "Facts",
        kind: "items",
        add: "Add fact",
        fields: [
          { key: "term", label: "Name, such as Studying", kind: "text", max: 40 },
          { key: "value", label: "Fact", kind: "text", max: 120 },
          { key: "detail", label: "Detail", kind: "text", max: 160 },
        ],
      },
      image,
    ],
  },
  feature: {
    name: "Current work",
    about: "One big topic beside the moving globe",
    homeOnly: true,
    fields: [
      label,
      { key: "title", label: "Title", kind: "text", required: true, max: 160 },
      { key: "status", label: "Status", kind: "text", max: 60 },
      { key: "summary", label: "Summary", kind: "long" },
      { key: "questions", label: "Questions", kind: "list", long: true, add: "Add question" },
      { ...image, hint: "Without a photo, the globe shows here." },
    ],
  },
  papers: {
    name: "Research papers",
    about: "Papers with the year set large",
    homeOnly: true,
    fields: [
      label,
      {
        key: "items",
        label: "Papers",
        kind: "items",
        add: "Add paper",
        fields: [
          { key: "title", label: "Title", kind: "text", required: true, max: 300 },
          { key: "authors", label: "Authors", kind: "text", max: 300 },
          { key: "venue", label: "Venue or journal", kind: "text", max: 300 },
          { key: "year", label: "Year", kind: "text", max: 12 },
          { key: "kind", label: "Type, such as Conference paper", kind: "text", max: 60 },
          link,
        ],
      },
      { ...linkLabel, label: "Text of the link at the top" },
      { ...link, label: "Where that link goes" },
    ],
  },
  highlight: {
    name: "Leadership highlight",
    about: "One role on a dark panel, with big numbers",
    homeOnly: true,
    fields: [
      label,
      { key: "title", label: "Role", kind: "text", required: true, max: 160 },
      { key: "event", label: "Event or organization", kind: "text", max: 200 },
      { key: "when", label: "Date", kind: "text", max: 60 },
      { key: "line", label: "What you did", kind: "long" },
      {
        key: "figures",
        label: "Numbers",
        kind: "items",
        add: "Add number",
        fields: [
          { key: "value", label: "Number, such as 200+", kind: "text", max: 12 },
          { key: "label", label: "What it counts", kind: "text", max: 40 },
        ],
      },
      image,
      { ...linkLabel, label: "Text of the link at the top" },
      { ...link, label: "Where that link goes" },
    ],
  },
  contact: {
    name: "Contact",
    about: "Large moving words, your emails and the message form",
    homeOnly: true,
    fields: [
      { ...label, label: "Large moving words" },
      { key: "line", label: "Sentence", kind: "text", max: 200 },
      { key: "emailLabel", label: "Word above your emails", kind: "text", max: 40 },
    ],
  },
};

// ---- Pages ----

export type Site = {
  name: string;
  tagline: string;
  emails: string[];
  location: string;
  links: Link[];
  file: string;
  cvLabel: string;
  seoTitle: string;
  seoText: string;
};
export type Hero = { name: string; line: string; cvLabel: string; roles: string[]; image: string };
export type Home = { hero: Hero; sections: Block[] };
export type Page = { label: string; title: string; intro: string; inMenu: boolean; sections: Block[] };
export type ContactPage = Page & { formTitle: string; formText: string };
export type EntryPage = "education" | "experience" | "publications" | "leadership";
export type Content = { site: Site; home: Home; contact: ContactPage } & Record<EntryPage, Page>;
export type DocKey = keyof Content;

export const HERO_FIELDS: Field[] = [
  { key: "name", label: "Large name", kind: "text", required: true, max: 12, hint: "One short word fits best." },
  { key: "line", label: "Sentence in the white card", kind: "long" },
  { key: "cvLabel", label: "CV button text", kind: "text", max: 40, hint: "Leave empty to hide the button. The PDF itself is under Site details." },
  { key: "roles", label: "Topics", kind: "list", add: "Add topic" },
  { ...image, label: "Your portrait", hint: "A cut-out with a transparent background looks best. Without one, your original portrait shows." },
];

export const PAGE_FIELDS: Field[] = [
  { key: "label", label: "Name in the menu", kind: "text", required: true, max: 30 },
  { key: "title", label: "Page title", kind: "text", required: true, max: 160 },
  { key: "intro", label: "Introduction", kind: "long" },
  { key: "inMenu", label: "Show this page in the menu", kind: "switch" },
];

export const CONTACT_FIELDS: Field[] = [
  ...PAGE_FIELDS,
  { key: "formTitle", label: "Title after someone sends a message", kind: "text", max: 80 },
  { key: "formText", label: "Text after someone sends a message", kind: "text", max: 200 },
];

export const SITE_FIELDS: Field[] = [
  { key: "name", label: "Your name", kind: "text", required: true, max: 60 },
  { key: "tagline", label: "Line under your name in the footer", kind: "text", max: 120 },
  { key: "emails", label: "Email addresses", kind: "list", add: "Add email" },
  { key: "location", label: "Location", kind: "text", max: 120 },
  {
    key: "links",
    label: "Profiles, such as LinkedIn or ORCID",
    kind: "items",
    add: "Add profile",
    fields: [{ key: "label", label: "Name", kind: "text", required: true, max: 40 }, link],
  },
  { key: "file", label: "Your CV", kind: "file" },
  { key: "cvLabel", label: "CV link text in the footer", kind: "text", max: 40 },
  { key: "seoTitle", label: "Title in Google results", kind: "text", max: 70 },
  { key: "seoText", label: "Description in Google results", kind: "long" },
];

export const PAGE_HREF: Record<EntryPage | "contact", string> = {
  education: "/education",
  experience: "/experience",
  publications: "/publications",
  leadership: "/leadership",
  contact: "/contact",
};

// ---- Built-in words ----

const page = (p: Pick<Page, "label" | "title" | "intro"> & { sections?: Block[] }): Page => ({ inMenu: true, sections: [], ...p });
const skillGroups = skills.map((s) => ({ title: s.group, items: s.items }));

export const DEFAULT_CONTENT: Content = {
  site: {
    name: "Misbah Uddin",
    tagline: "International Relations, University of Chittagong",
    emails: contact.emails,
    location: contact.location,
    links: [],
    file: "/RESUME_MISBAH.pdf",
    cvLabel: "CV",
    seoTitle: "Misbah Uddin, International Relations researcher",
    seoText:
      "International Relations researcher at the University of Chittagong, working on global AI governance, AI policy and the geopolitics of artificial intelligence.",
  },
  home: {
    hero: {
      name: "misbah",
      line: "Researching AI governance and tech policy.",
      cvLabel: "Download CV",
      roles: ["Tech Policy", "AI Governance", "Geopolitics of AI"],
      image: "",
    },
    sections: [
      {
        id: "about",
        type: "about",
        hidden: false,
        label: "About",
        body: [
          "I am a postgraduate student in International Relations at the University of Chittagong and a Research Assistant at the Hong Kong Research Center for Asian Studies, Bangladesh Center.",
          "My work sits where technology meets world politics: how states write rules for AI, compete over chips, data and compute, and what that race means for countries like Bangladesh.",
        ],
        facts: [
          { term: "Studying", value: "M.S.S. in International Relations", detail: "University of Chittagong, since April 2026" },
          { term: "Position", value: "Research Assistant", detail: "HKRCAS Bangladesh Center, since June 2026" },
          { term: "Interests", value: "Tech policy, AI governance", detail: "Geopolitics of AI, critical minerals" },
        ],
        image: "",
      },
      {
        id: "current",
        type: "feature",
        hidden: false,
        label: "Current work",
        title: "The geopolitics of artificial intelligence",
        status: "Research in progress",
        summary:
          "How AI is governed across borders, which states set the rules, and what the race for chips, data and compute means for smaller states such as Bangladesh.",
        questions: [
          "Who writes the rules for AI: Washington, Beijing, Brussels or the UN?",
          "How do export controls on chips reshape alliances?",
          "Where can a small state like Bangladesh find room to act?",
        ],
        image: "",
      },
      {
        id: "research",
        type: "papers",
        hidden: false,
        label: "Research",
        items: [
          {
            title: "Green Colonialism and the Global South: Critical Minerals and Rare Earth Elements Extraction in the Age of Energy Transition",
            kind: "Conference paper",
            year: "2026",
            authors: "Uddin, M., & Rifat, T. A.",
            venue: "1st RCASBC International Conference, University of Chittagong",
            link: "/publications",
          },
        ],
        linkLabel: "All research",
        link: "/publications",
      },
      { id: "skills", type: "groups", hidden: false, label: "Skills", groups: skillGroups },
      {
        id: "leadership",
        type: "highlight",
        hidden: false,
        label: "Leadership",
        title: "Executive Secretary",
        event: "1st RCASBC International Conference 2026",
        when: "September 2026",
        line: "Ran the conference secretariat: the call for papers, review, programme and delegates.",
        figures: [
          { value: "200+", label: "papers handled" },
          { value: "~300", label: "participants" },
          { value: "24", label: "countries" },
        ],
        image: "",
        linkLabel: "All leadership",
        link: "/leadership",
      },
      {
        id: "contact",
        type: "contact",
        hidden: false,
        label: "Let's talk",
        line: "For research collaboration, conferences or tech policy conversations.",
        emailLabel: "Email",
      },
    ],
  },
  education: page({
    label: "Academia",
    title: "Academic training in International Relations",
    intro:
      "Postgraduate and undergraduate study at the University of Chittagong, with a methods-heavy grounding in qualitative and quantitative research.",
    sections: [{ id: "interests", type: "tags", hidden: false, label: "Research interests", items: researchInterests }],
  }),
  experience: page({
    label: "Work",
    title: "Research and fieldwork",
    intro: "From literature reviews and field surveys to election observation, work that turns evidence into insight.",
    sections: [{ id: "skills", type: "groups", hidden: false, label: "Skills", groups: skillGroups }],
  }),
  publications: page({
    label: "Research",
    title: "Conference papers",
    intro: "Research on critical minerals, the Global South, and the politics of the energy transition.",
  }),
  leadership: page({
    label: "Leadership",
    title: "Organizing, building, and communicating research",
    intro: "Conferences, student research communities, and public-facing analysis of global politics.",
  }),
  contact: {
    ...page({
      label: "Contact",
      title: "Get in touch",
      intro: "For research collaboration, conference or editorial enquiries, or just to say hello.",
    }),
    formTitle: "Message received",
    formText: "Thank you. I'll get back to you soon.",
  },
};

// ---- Clean-up ----

const isObject = (v: unknown): v is Values => typeof v === "object" && v !== null && !Array.isArray(v);

/** Values that fit the fields exactly: wrong or missing ones become empty. */
export function tidy(fields: Field[], raw: unknown): Values {
  const from = isObject(raw) ? raw : {};
  return Object.fromEntries(
    fields.map((f) => {
      const v = from[f.key];
      if (f.kind === "switch") return [f.key, v === true];
      if (f.kind === "list") return [f.key, Array.isArray(v) ? v.filter((x) => typeof x === "string") : []];
      if (f.kind === "items") return [f.key, Array.isArray(v) ? v.map((x) => tidy(f.fields, x)) : []];
      return [f.key, typeof v === "string" ? v : ""];
    }),
  );
}

export const newId = () => Math.random().toString(36).slice(2, 10);

export function newBlock(type: BlockType): Block {
  return { ...tidy(BLOCKS[type].fields, { label: type === "contact" ? "Let's talk" : BLOCKS[type].name }), id: newId(), type, hidden: false } as Block;
}

function tidyBlocks(raw: unknown): Block[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((b) =>
    isObject(b) && typeof b.type === "string" && Object.hasOwn(BLOCKS, b.type)
      ? [{ ...tidy(BLOCKS[b.type as BlockType].fields, b), id: String(b.id || newId()), type: b.type, hidden: b.hidden === true } as Block]
      : [],
  );
}

/** Saved documents laid over the built-in words. A page never saved keeps its built-in version whole. */
export function mergeContent(raw: unknown): Content {
  const saved = isObject(raw) ? raw : {};
  const out = { ...DEFAULT_CONTENT };
  // A field added to the site after a page was saved falls back to its built-in words.
  const over = (fields: Field[], base: object, from: Values) => tidy(fields, { ...base, ...from });

  if (isObject(saved.site)) out.site = over(SITE_FIELDS, out.site, saved.site) as Site;
  if (isObject(saved.home)) {
    out.home = {
      hero: over(HERO_FIELDS, out.home.hero, isObject(saved.home.hero) ? saved.home.hero : {}) as Hero,
      sections: tidyBlocks(saved.home.sections),
    };
  }
  for (const key of ["education", "experience", "publications", "leadership"] as const) {
    const s = saved[key];
    if (isObject(s)) out[key] = { ...(over(PAGE_FIELDS, out[key], s) as Page), sections: tidyBlocks(s.sections) };
  }
  if (isObject(saved.contact)) {
    out.contact = { ...(over(CONTACT_FIELDS, out.contact, saved.contact) as ContactPage), sections: tidyBlocks(saved.contact.sections) };
  }
  return out;
}

/** Turns what people type into a working address: "linkedin.com/in/me" gets https://, an email gets mailto:. */
export function fixLink(v: string): string {
  const s = v.trim();
  if (!s || /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(s)) return s;
  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(s)) return `mailto:${s}`;
  return `https://${s.replace(/^\/+/, "")}`;
}

/** The menu, in order. Pages can be renamed or taken out of it. */
export type NavItem = { href: string; label: string };
export function navItems(c: Content): { pages: NavItem[]; contact: NavItem | null } {
  const item = (key: EntryPage | "contact") => ({ href: PAGE_HREF[key], label: c[key].label });
  return {
    pages: (["education", "experience", "publications", "leadership"] as const).filter((k) => c[k].inMenu).map(item),
    contact: c.contact.inMenu ? item("contact") : null,
  };
}
