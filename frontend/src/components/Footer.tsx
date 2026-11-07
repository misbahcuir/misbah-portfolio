"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav } from "@/data/cv";

export default function Footer() {
  if (usePathname().startsWith("/admin")) return null;

  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <p>© Misbah Uddin · University of Chittagong</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {nav.slice(1).map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="transition hover:text-accent">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
