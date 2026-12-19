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
  | (Base<"about"> & { body: string[]; facts: Fact[]; image: string })
  | (Base<"feature"> & { status: string; title: string; summary: string; questions: string[]; image: string })
  | (Base<"papers"> & { items: { title: string; kind: string; year: string; authors: string; venue: string; link: string }[]; linkLabel: string; link: string })
  | (Base<"highlight"> & { title: string; event: string; when: string; line: string; figures: { value: string; label: string }[]; image: string; linkLabel: string; link: string })
  | (Base<"groups"> & { groups: { title: string; items: string[] }[] })
  | (Base<"tags"> & { items: string[] })
  | (Base<"cards"> & { items: { title: string; status: string; text: string; tags: string[]; image: string; link: string }[] })
  | (Base<"photos"> & { items: { caption: string; image: string }[] })
  | (Base<"text"> & { title: string; body: string[]; image: string; linkLabel: string; link: string })
  | (Base<"contact"> & { line: string; linkLabel: string });
export type BlockType = Block["type"];
export type BlockOf<T extends BlockType> = Extract<Block, { type: T }>;

const linkLabel: Field = { key: "linkLabel", label: "Link text", kind: "text", max: 60 };
const facts: Field = {
  key: "facts",
  label: "Facts",
  kind: "items",
  add: "Add fact",
  fields: [
    { key: "term", label: "Name, such as Studying", kind: "text", max: 40 },
    { key: "value", label: "Fact", kind: "text", max: 120 },
    { key: "detail", label: "Detail", kind: "text", max: 160 },
    { key: "linkLabel", label: "Button text", kind: "text", max: 60 },
    link,
  ],
};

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
    name: "Cards",
    about: "Cards with a photo, text, tags and a link",
    fields: [
      label,
      {
        key: "items",
        label: "Cards",
        kind: "items",
        add: "Add card",
        fields: [
          { key: "title", label: "Title", kind: "text", required: true, max: 150 },
          { key: "status", label: "Status, such as In progress", kind: "text", max: 60 },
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
    about: "Your portrait and a short text, then one large card for each fact",
    homeOnly: true,
    fields: [
      label,
      { key: "body", label: "Paragraphs", kind: "list", long: true, add: "Add paragraph" },
      facts,
      { ...image, label: "Your portrait", hint: "A cut-out with a transparent background looks best. Without one, your original portrait shows." },
    ],
  },
  feature: {
    name: "Current work",
    about: "One big topic beside the 3D conference table",
    homeOnly: true,
    fields: [
      label,
      { key: "title", label: "Title", kind: "text", required: true, max: 160 },
      { key: "status", label: "Status", kind: "text", max: 60 },
      { key: "summary", label: "Summary", kind: "long" },
      { key: "questions", label: "Questions", kind: "list", long: true, add: "Add question" },
      { ...image, hint: "Without a photo, the 3D table shows here." },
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
    name: "Highlight",
    about: "One role or initiative on a dark panel, with numbers if you like",
    homeOnly: true,
    fields: [
      label,
      { key: "title", label: "Title", kind: "text", required: true, max: 160 },
      { key: "event", label: "Line under the title", kind: "text", max: 200 },
      { key: "when", label: "Date", kind: "text", max: 60 },
      { key: "line", label: "Description", kind: "long" },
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
    about: "Large words, your emails and a button to the contact page",
    homeOnly: true,
    fields: [
      { ...label, label: "Large words" },
      { key: "line", label: "Sentence", kind: "text", max: 200 },
      { ...linkLabel, label: "Button text" },
    ],
  },
};

// ---- Pages ----

export type Site = {
  name: string;
  tagline: string;
  emails: string[];
  avatar: string;
  location: string;
  phone: string;
  links: Link[];
  file: string;
  cvLabel: string;
  seoTitle: string;
  seoText: string;
} & Words;
/** Small words the pages share: buttons, links and messages that belong to no section. */
export type Words = {
  shortName: string;
  homeLabel: string;
  menuLabel: string;
  cvButton: string;
  connectLabel: string;
  madeLabel: string;
  reachLabel: string;
  moreLabel: string;
  paperLabel: string;
  certificateLabel: string;
  allLabel: string;
  thesisLabel: string;
  nextLabel: string;
  emptyText: string;
  missingTitle: string;
  missingButton: string;
};
export type Fact = { term: string; value: string; detail: string; linkLabel?: string; link?: string };
export type Hero = { title: string; line: string; buttons: Link[] };
export type Home = { hero: Hero; sections: Block[] };
export type Page = { label: string; title: string; intro: string; inMenu: boolean; sections: Block[] };
export type ResearchPage = Page & { projectsTitle: string; layers: string[] };
export type FormWords = {
  writeLabel: string;
  nameLabel: string;
  emailLabel: string;
  messageLabel: string;
  sendLabel: string;
  sendingLabel: string;
  formTitle: string;
  formText: string;
  againLabel: string;
  invalidText: string;
  failedText: string;
  offlineText: string;
};
export type ContactPage = Page & FormWords;
/** The pages that show a list of entries, in the order of the menu. */
export const ENTRY_PAGES = ["education", "experience", "publications", "leadership", "activities", "recognition"] as const;
export type EntryPage = (typeof ENTRY_PAGES)[number];
export type Content = { site: Site; home: Home; contact: ContactPage; publications: ResearchPage } & Record<Exclude<EntryPage, "publications">, Page>;
export type DocKey = keyof Content;

export const HERO_FIELDS: Field[] = [
  { key: "title", label: "Headline", kind: "text", required: true, max: 120 },
  { key: "line", label: "Sentence under it", kind: "long" },
  {
    key: "buttons",
    label: "Buttons",
    kind: "items",
    add: "Add button",
    fields: [{ key: "label", label: "Button text", kind: "text", required: true, max: 40 }, { ...link, hint: "#about goes to the About section below." }],
  },
];

export const PAGE_FIELDS: Field[] = [
  { key: "label", label: "Name in the menu", kind: "text", required: true, max: 30 },
  { key: "title", label: "Page title", kind: "text", required: true, max: 160 },
  { key: "intro", label: "Introduction", kind: "long" },
  { key: "inMenu", label: "Show this page in the menu", kind: "switch" },
];

const word = (key: string, name: string, max = 60): Field => ({ key, label: name, kind: "text", required: true, max });

export const RESEARCH_FIELDS: Field[] = [
  ...PAGE_FIELDS,
  word("projectsTitle", "Title above your projects", 80),
  { key: "layers", label: "Words on the five 3D layers, from the bottom up", kind: "list", add: "Add word" },
];

export const FORM_FIELDS: Field[] = [
  word("writeLabel", "Button at the top of the page"),
  word("nameLabel", "Name field"),
  word("emailLabel", "Email field"),
  word("messageLabel", "Message field"),
  word("sendLabel", "Send button"),
  word("sendingLabel", "Send button while it sends"),
  word("formTitle", "Title after someone sends a message", 80),
  word("formText", "Text after someone sends a message", 200),
  word("againLabel", "Button to send another message"),
  word("invalidText", "Message when the details are wrong", 200),
  word("failedText", "Message when sending fails", 200),
  word("offlineText", "Message when there is no connection", 200),
];

export const WORD_FIELDS: Field[] = [
  word("shortName", "Your name in the menu bar", 30),
  word("homeLabel", "Home in the menu", 30),
  word("menuLabel", "Menu button on phones", 20),
  word("cvButton", "CV button in About me"),
  word("connectLabel", "Profile button in About me, before the profile's name"),
  word("madeLabel", "Words beside your picture in the footer", 60),
  word("reachLabel", "Words above your profile icons in the footer"),
  word("moreLabel", "Link on a degree, position or role"),
  word("paperLabel", "Link on a paper"),
  word("certificateLabel", "Link on an activity"),
  word("allLabel", "Button that shows every activity", 20),
  word("thesisLabel", "Word above a thesis title"),
  word("nextLabel", "Word above the next page's name"),
  word("emptyText", "Text on a page with nothing added yet", 120),
  word("missingTitle", "Title when a page doesn't exist"),
  word("missingButton", "Button when a page doesn't exist"),
];

export const SITE_FIELDS: Field[] = [
  { key: "name", label: "Your name", kind: "text", required: true, max: 60 },
  { key: "tagline", label: "Line under your name in the footer", kind: "text", max: 120 },
  { ...image, key: "avatar", label: "Small picture at the bottom of every page" },
  { key: "emails", label: "Email addresses", kind: "list", add: "Add email" },
  { key: "location", label: "Location", kind: "text", max: 120 },
  { key: "phone", label: "Phone number", kind: "text", max: 30 },
  {
    key: "links",
    label: "Profiles, such as LinkedIn or Facebook. The first one is the button in About me",
    kind: "items",
    add: "Add profile",
    fields: [{ key: "label", label: "Name", kind: "text", required: true, max: 40 }, link],
  },
  { key: "file", label: "Your CV", kind: "file" },
  { key: "cvLabel", label: "CV link text in the footer", kind: "text", max: 40 },
  { key: "seoTitle", label: "Title in Google results", kind: "text", max: 70 },
  { key: "seoText", label: "Description in Google results", kind: "long" },
  ...WORD_FIELDS,
];

/** The fields in a page's own heading. The contact form's words have a form of their own. */
export const headingFields = (key: EntryPage | "contact") => (key === "publications" ? RESEARCH_FIELDS : PAGE_FIELDS);

export const PAGE_HREF: Record<EntryPage | "contact", string> = {
  education: "/education",
  experience: "/experience",
  publications: "/publications",
  leadership: "/leadership",
  activities: "/activities",
  recognition: "/recognition",
  contact: "/contact",
};

// ---- Built-in words ----

const page = (p: Pick<Page, "label" | "title" | "intro"> & { sections?: Block[] }): Page => ({ inMenu: true, sections: [], ...p });
const skillGroups = skills.map((s) => ({ title: s.group, items: s.items }));

export const DEFAULT_CONTENT: Content = {
  site: {
    name: "Misbah Uddin",
    tagline: "International Relations graduate",
    emails: contact.emails,
    avatar: "/avatar.jpg",
    location: contact.location,
    phone: contact.phone,
    links: contact.links,
    file: "/RESUME_MISBAH.pdf",
    cvLabel: "CV",
    seoTitle: "Misbah Uddin, International Relations researcher",
    seoText:
      "International Relations researcher at the University of Chittagong, working on global AI governance, AI policy and the geopolitics of artificial intelligence.",
    shortName: "Misbah",
    homeLabel: "Home",
    menuLabel: "Menu",
    cvButton: "Download CV",
    connectLabel: "Connect on",
    madeLabel: "Made with love by Misbah",
    reachLabel: "Connect with me",
    moreLabel: "Learn more",
    paperLabel: "Read the paper",
    certificateLabel: "See the certificate",
    allLabel: "All",
    thesisLabel: "Thesis",
    nextLabel: "Next",
    emptyText: "Nothing here yet.",
    missingTitle: "Page not found",
    missingButton: "Back to home",
  },
  home: {
    hero: {
      title: "If artificial intelligence starts a war, who is responsible?",
      line: "I'm Misbah Uddin. I research global AI governance, and I founded the Initiative for Global AI Cooperation.",
      buttons: [
        { label: "Connect", link: "/contact" },
        { label: "About me", link: "#about" },
      ],
    },
    sections: [
      {
        id: "about",
        type: "about",
        hidden: false,
        label: "About me",
        body: [
          "I am an International Relations graduate from the University of Chittagong. I want to understand how states can agree on rules for AI, and what those rules mean for countries like Bangladesh.",
        ],
        facts: [
          { term: "Position", value: "Research Assistant", detail: "Hong Kong Research Center for Asian Studies, Bangladesh Center", linkLabel: "Explore my experience", link: "/experience" },
          { term: "Founder", value: "Initiative for Global AI Cooperation", detail: "I founded it to support cooperation between countries on artificial intelligence.", linkLabel: "Explore my leadership", link: "/leadership" },
          { term: "Research", value: "Global AI governance", detail: "Geopolitics of AI, critical minerals", linkLabel: "Explore my research projects", link: "/publications#projects" },
          { term: "Education", value: "International Relations graduate", detail: "University of Chittagong", linkLabel: "Explore my academia", link: "/education" },
        ],
        image: "",
      },
      {
        id: "current",
        type: "feature",
        hidden: false,
        label: "My research",
        title: "Who gets to write the rules?",
        status: "Research in progress",
        summary:
          "How AI is governed across borders, which states set the rules, and what the race for chips, data and compute means for smaller states such as Bangladesh.",
        questions: [
          "Will Washington, Beijing, Brussels or the UN set the terms?",
          "How do export controls on chips reshape alliances?",
          "Where can a small state like Bangladesh find room to act?",
        ],
        image: "",
      },
      {
        id: "research",
        type: "papers",
        hidden: true,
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
      {
        id: "initiative",
        type: "highlight",
        hidden: true,
        label: "My initiative",
        title: "Initiative for Global AI Cooperation",
        event: "",
        when: "",
        line: "An initiative I founded to support cooperation between countries on artificial intelligence.",
        figures: [],
        image: "",
        linkLabel: "",
        link: "",
      },
      { id: "skills", type: "groups", hidden: false, label: "My skills", groups: skillGroups },
      {
        id: "leadership",
        type: "highlight",
        hidden: true,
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
        label: "Get in touch",
        line: "For research collaboration, conferences or tech policy conversations.",
        linkLabel: "Write a message",
      },
    ],
  },
  education: page({
    label: "Academia",
    title: "Academic training in International Relations",
    intro:
      "Postgraduate and undergraduate study at the University of Chittagong, with a methods-heavy grounding in qualitative and quantitative research.",
    sections: [{ id: "interests", type: "tags", hidden: true, label: "Research interests", items: researchInterests }],
  }),
  experience: page({
    label: "Experience",
    title: "Research and fieldwork",
    intro: "From literature reviews and field surveys to election observation, work that turns evidence into insight.",
    sections: [{ id: "skills", type: "groups", hidden: true, label: "Skills", groups: skillGroups }],
  }),
  publications: {
    projectsTitle: "Projects",
    layers: ["Minerals", "Chips", "Computing power", "Models", "Rules"],
    ...page({
    label: "Research",
    title: "From critical minerals to the rules for AI",
    intro: "My papers, topics and field research on who holds the materials, the technology and the rules.",
    sections: [
      {
        id: "topics",
        type: "groups",
        hidden: false,
        label: "What I study",
        groups: [
          { title: "Global AI governance", items: ["International rules", "Accountability", "Small states"] },
          { title: "Geopolitics of AI", items: ["Chips", "Data", "Computing power", "Export controls"] },
          { title: "Critical minerals", items: ["Rare earths", "Energy transition", "Global South"] },
          { title: "Global politics", items: ["International political economy", "Environmental security"] },
        ],
      },
      {
        id: "field-research",
        type: "cards",
        hidden: false,
        label: "Research experience",
        items: [
          {
            title: "Hong Kong Research Center for Asian Studies, Bangladesh Center",
            status: "June 2026 – Present",
            text: "Literature reviews, proposals, data collection and analysis for the center's research.",
            tags: ["University of Chittagong"],
            image: "",
            link: "",
          },
          {
            title: "BRAC James P. Grant School of Public Health",
            status: "Nov 2025 – Feb 2026",
            text: "Interviews, focus groups and household surveys in Kishoreganj and Shunamganj for two research projects.",
            tags: ["KoboToolbox", "Fieldwork"],
            image: "",
            link: "",
          },
          {
            title: "Election observation with ANFREL",
            status: "February 2026",
            text: "Research, data collection and interpretation for international observers in Feni and Noakhali.",
            tags: ["13th National Parliamentary Election"],
            image: "",
            link: "",
          },
        ],
      },
    ],
  }),
  },
  leadership: page({
    label: "Leadership",
    title: "Organizing, building, and communicating research",
    intro: "Conferences, student research communities, and public-facing analysis of global politics.",
  }),
  activities: page({
    label: "Activities",
    title: "Conferences, seminars and courses I have joined",
    intro: "Conferences, seminars, webinars, sessions and courses that keep adding to what I know.",
  }),
  recognition: page({
    label: "Recognition",
    title: "Awards and recognition",
    intro: "Awards, scholarships and honours I have received.",
  }),
  contact: {
    ...page({
      label: "Connect",
      title: "Get in touch",
      intro: "For research collaboration, conference or editorial enquiries, or just to say hello.",
    }),
    writeLabel: "Write a message",
    nameLabel: "Name",
    emailLabel: "Email",
    messageLabel: "Message",
    sendLabel: "Send message",
    sendingLabel: "Sending…",
    formTitle: "Message received",
    formText: "Thank you. I'll get back to you soon.",
    againLabel: "Send another",
    invalidText: "Please check your details and try again.",
    failedText: "Something went wrong.",
    offlineText: "Couldn't reach the server. Please email me directly instead.",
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
  if (isObject(saved.publications)) {
    out.publications = {
      ...(over(RESEARCH_FIELDS, out.publications, saved.publications) as ResearchPage),
      sections: tidyBlocks(saved.publications.sections),
    };
  }
  for (const key of ENTRY_PAGES) {
    if (key === "publications") continue; // has fields of its own, above
    const s = saved[key];
    if (isObject(s)) out[key] = { ...(over(PAGE_FIELDS, out[key], s) as Page), sections: tidyBlocks(s.sections) };
  }
  if (isObject(saved.contact)) {
    out.contact = { ...(over([...PAGE_FIELDS, ...FORM_FIELDS], out.contact, saved.contact) as ContactPage), sections: tidyBlocks(saved.contact.sections) };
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
    pages: ENTRY_PAGES.filter((k) => c[k].inMenu).map(item),
    contact: c.contact.inMenu ? item("contact") : null,
  };
}
