/*
 * The home page's words. Kept to what is current: study, position, research, the latest leadership role.
 * Older roles (society posts, fieldwork) live on the detail pages.
 */

export const hero = {
  name: "misbah",
  line: "Researching AI governance and tech policy.",
  cv: "Download CV",
  roles: ["Tech Policy", "AI Governance", "Geopolitics of AI"],
};

export const about = {
  number: "01",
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
};

export const current = {
  number: "02",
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
};

export const research = {
  number: "03",
  label: "Research",
  all: "All research",
  items: [
    {
      authors: "Uddin, M., & Rifat, T. A.",
      year: "2026",
      title: "Green Colonialism and the Global South: Critical Minerals and Rare Earth Elements Extraction in the Age of Energy Transition",
      venue: "1st RCASBC International Conference, University of Chittagong",
      kind: "Conference paper",
      href: "/publications",
    },
  ],
};

export const leadership = {
  number: "04",
  label: "Leadership",
  role: "Executive Secretary",
  event: "1st RCASBC International Conference 2026",
  when: "September 2026",
  line: "Ran the conference secretariat: the call for papers, review, programme and delegates.",
  figures: [
    { value: "200+", label: "papers handled" },
    { value: "~300", label: "participants" },
    { value: "24", label: "countries" },
  ],
  more: "All leadership",
};

export const contactCopy = {
  marquee: "Let's talk",
  line: "For research collaboration, conferences or tech policy conversations.",
  email: "Email",
};
