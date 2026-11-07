import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import Reveal from "@/components/ui/Reveal";

export default function HomeSection({
  id,
  index,
  label,
  title,
  href,
  children,
}: {
  id: string;
  index: string;
  label: string;
  title: string;
  href?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-b border-rule py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
              <span className="text-accent">{index}</span> — {label}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium leading-tight tracking-tight sm:text-4xl">{title}</h2>
          </div>
          {href && (
            <Link
              href={href}
              className="group inline-flex items-center gap-1 text-sm text-muted transition hover:text-accent"
            >
              View page <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          )}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
