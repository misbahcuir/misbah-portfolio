export type Entry = {
  id?: number;
  title: string;
  org: string;
  place?: string;
  period: string;
  note?: string;
  bullets?: string[];
  tags?: string[];
  link?: string | null;
  image_url?: string | null;
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/education", label: "Education" },
  { href: "/experience", label: "Experience" },
  { href: "/leadership", label: "Leadership" },
  { href: "/publications", label: "Publications" },
  { href: "/contact", label: "Contact" },
] as const;

export const education: Entry[] = [
  {
    title: "M.S.S. in International Relations",
    org: "University of Chittagong",
    place: "Department of International Relations, Chattogram, Bangladesh",
    period: "April 2026 – Ongoing",
    tags: ["Maritime Affairs", "International Political Economy", "International Security"],
  },
  {
    title: "B.S.S. in International Relations",
    org: "University of Chittagong",
    place: "Department of International Relations, Chattogram, Bangladesh",
    period: "Dec 2022 – May 2026",
    note: "Final result awaited",
    tags: [
      "Qualitative Research Methodology",
      "Quantitative Research Methodology",
      "Strategic Studies",
      "Foreign Policy Analysis",
      "Peace and Conflict Studies",
      "Global Environmental Politics",
      "Introduction to Economics",
    ],
  },
];

export const experience: Entry[] = [
  {
    title: "Research Assistant",
    org: "University of Chittagong",
    place: "Hong Kong Research Center for Asian Studies – Bangladesh Center, Department of International Relations",
    period: "June 2026 – Present",
    bullets: [
      "Conduct literature reviews and assist with proposals, data collection, analysis, and the preparation of research outputs and publications.",
      "Maintain the official website, institutional databases, and digital communication platforms of the center.",
      "Contribute to academic events, international conferences, and research initiatives run by the center.",
    ],
  },
  {
    title: "Field Research Assistant",
    org: "BRAC University",
    place: "Dhaka, Bangladesh",
    period: "Nov 2025 – Feb 2026",
    bullets: [
      "Coordinated data collection across rural and urban sites in Kishoreganj and Shunamganj for two research projects under the BRAC James P. Grant School of Public Health.",
      "Conducted Key Informant Interviews, In-depth Interviews, Focus Group Discussions, and structured household surveys using KoboToolbox.",
      "Managed field logistics, stakeholder coordination, and interview scheduling with government officers and professionals.",
      "Maintained documentation including transcription, data organization, and field reports.",
    ],
  },
  {
    title: "Research Assistant and Interpreter",
    org: "Asian Network for Free Elections (ANFREL)",
    place: "Bangkok, Thailand",
    period: "February 2026",
    note: "International Election Observation Mission, 13th National Parliamentary Election and Referendum 2026, Bangladesh",
    bullets: [
      "Assisted international observers with research, data collection, and monitoring of the national election process across Feni and Noakhali.",
      "Liaised with 10+ stakeholders, including election officials, university vice-chancellors, law enforcement, and candidates, to enable meetings and information flow.",
      "Provided real-time interpretation and ensured accurate documentation during field visits and discussions.",
    ],
  },
];

export const leadership: Entry[] = [
  {
    title: "Executive Secretary",
    org: "1st RCASBC International Conference 2026",
    place: "Chattogram, Bangladesh",
    period: "September 2026",
    bullets: [
      "Contributed to planning, the conference proposal, paper submission guidelines, and end-to-end coordination of a conference with 200+ papers and nearly 300 participants from 24 countries.",
      "Developed the official conference website, managed formal academic communications with keynote speakers, scholars, presenters, and participants, and maintained paper and participant databases.",
      "Coordinated logistics, branding, event operations, and IT systems, including on-site technical support.",
    ],
  },
  {
    title: "Co-Founder, Content Generator & Visualizer",
    org: "Kutnitik",
    place: "Chattogram, Bangladesh",
    period: "Jun 2025 – Present",
    bullets: [
      "Produce content on global politics, including analysis of international relations and geopolitical trends.",
      "Create data-driven infographics that make complex political topics accessible.",
      "Translate international news and analysis into Bangla for local audiences.",
    ],
  },
  {
    title: "IT Secretary",
    org: "Chittagong University Research and Higher Study Society",
    place: "Chattogram, Bangladesh",
    period: "Feb 2024 – March 2026",
    bullets: [
      "Led a team of 8, built and maintained the official website and databases, and handled IT issues.",
      "Supported 15+ seminars and events on research, including TEDxChittagongUniversity and the Chattogram Research and Innovation Festival 2025.",
      "Managed organizational communications, including official email and digital platforms.",
    ],
  },
];

export const publications = [
  {
    title:
      "Green Colonialism and the Global South: Critical Minerals and Rare Earth Elements Extraction in the Age of Energy Transition",
    authors: "Misbah Uddin, Tanvir Alam Rifat",
    venue: "1st RCASBC International Conference 2026",
    date: "September 2026",
    type: "Conference paper",
  },
];

export const researchInterests = [
  "AI Governance",
  "International Political Economy",
  "Critical Minerals",
  "Environmental Security",
];

export const skills = [
  {
    group: "Research",
    items: [
      "Literature Review",
      "Data Visualization",
      "Reference Management",
      "Data Collection Methods",
      "Focus Group Discussion",
      "Key Informant Interview",
      "In-depth Interview",
      "Quantitative Survey",
    ],
  },
  {
    group: "Communication & Documentation",
    items: ["Report Writing", "Proposal Writing", "English–Bangla Translation", "Data Documentation"],
  },
  {
    group: "Technical",
    items: ["Web Development", "WordPress", "Microsoft Office", "Google Workspace", "SPSS", "R (Basic)", "KoboToolbox", "Canva"],
  },
  { group: "Languages", items: ["Bengali (Native)", "English (Fluent)", "Chinese (Learning)"] },
];

export const contact = {
  emails: ["misbah.strat@gmail.com", "misbah.ir@std.cu.ac.bd"],
  location: "Alaol Hall, University of Chittagong, Chattogram-4331, Bangladesh",
  phone: "+880 1798 192029",
  links: [{ label: "LinkedIn", link: "https://www.linkedin.com/in/misbahrumman/" }],
};
