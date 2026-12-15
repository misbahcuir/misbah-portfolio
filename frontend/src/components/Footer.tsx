"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/components/nav/Navbar";

export default function Footer() {
  if (usePathname().startsWith("/admin")) return null;

  return (
    <footer className="bg-wash">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-2xl font-bold tracking-tight text-ink2">
              Misbah Uddin
            </p>
            <p className="mt-1 text-text2">
              International Relations, University of Chittagong
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {[...NAV, { href: "/contact", label: "Contact" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-11 items-center text-text2 transition-colors hover:text-brand">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <a href="/RESUME_MISBAH.pdf" className="inline-flex min-h-11 min-w-11 items-center text-text2 transition-colors hover:text-brand">
                CV
              </a>
            </li>
          </ul>
        </div>
        <div className="mt-10 text-sm text-muted2">
          <p>&copy; Misbah Uddin</p>
        </div>
      </div>
    </footer>
  );
}
