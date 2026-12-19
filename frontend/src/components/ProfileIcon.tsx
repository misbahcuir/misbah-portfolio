import { ArrowUpRight } from "lucide-react";

// Each site's own mark, drawn on a 24 by 24 grid.
const MARKS: [RegExp, string][] = [
  [
    /(^|\.)linkedin\.com$/,
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z",
  ],
  [/(^|\.)(facebook\.com|fb\.com)$/, "M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"],
  [/(^|\.)(x\.com|twitter\.com)$/, "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"],
];

/** The mark of the site a profile link goes to, or an arrow for a site without one here. */
export default function ProfileIcon({ href, className }: { href: string; className: string }) {
  let host = "";
  try {
    host = new URL(href).hostname.toLowerCase();
  } catch {}
  const mark = MARKS.find(([site]) => site.test(host));
  if (!mark) return <ArrowUpRight className={className} aria-hidden />;
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d={mark[1]} />
    </svg>
  );
}
