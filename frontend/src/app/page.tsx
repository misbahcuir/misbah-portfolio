import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileText, Mail } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import GlobeLive from "@/components/home/GlobeLive";
import HeroStage from "@/components/home/HeroStage";
import { DriftNumber, Tilt3D } from "@/components/home/Scroll3D";
import { contact } from "@/data/cv";
import { about, contactCopy, current, leadership, research } from "@/content/home";
import { getTheme } from "@/lib/settings";

const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const section = "relative isolate overflow-hidden py-20 sm:py-28";
const h2 = "text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-ink2 sm:text-4xl lg:text-5xl";
const textLink =
  "inline-flex min-h-11 items-center gap-2 font-medium text-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand";

/** A section's head, set like a numbered chapter: a big outlined number drifting behind, the label and title in front. */
function ChapterHead({ n, label, id, children }: { n: string; label: string; id: string; children?: React.ReactNode }) {
  return (
    <div className="relative min-w-0 flex-1">
      <div className="absolute -top-10 right-0 -z-10 sm:-top-16">
        <DriftNumber n={n} />
      </div>
      <p className="flex items-center gap-3 text-sm font-medium text-brand">
        <span className="tabular-nums">{n}</span>
        <span className="h-px w-10 bg-brand/40" aria-hidden />
        <span id={id}>{label}</span>
      </p>
      {children}
    </div>
  );
}

async function Hero() {
  const theme = await getTheme();
  return <HeroStage portrait={theme.hero.imageUrl || "/profile-hero.png"} unoptimized={!!theme.hero.imageUrl} />;
}

function About() {
  return (
    <section className={`${section} bg-snow`} aria-labelledby="about-label">
      <div className={container}>
        <ChapterHead n={about.number} label={about.label} id="about-label" />
        <Tilt3D className="mt-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-5 text-xl leading-relaxed text-ink2 sm:text-2xl lg:col-span-7">
              {about.body.map((p, i) => (
                <p key={i} className={i ? "text-text2" : ""}>
                  {p}
                </p>
              ))}
            </div>
            <dl className="divide-y divide-line border-y border-line lg:col-span-5">
              {about.facts.map((f) => (
                <div key={f.term} className="grid grid-cols-[6.5rem_1fr] gap-4 py-5">
                  <dt className="pt-0.5 text-sm text-muted2">{f.term}</dt>
                  <dd>
                    <p className="font-medium text-ink2">{f.value}</p>
                    <p className="mt-0.5 text-sm text-text2">{f.detail}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Tilt3D>
      </div>
    </section>
  );
}

function CurrentWork() {
  return (
    <section className={`${section} bg-wash`} aria-labelledby="current-title">
      <div className={container}>
        <ChapterHead n={current.number} label={current.label} id="current-label" />
        <Tilt3D className="mt-8">
          <article className="grid overflow-hidden rounded-3xl border border-line bg-snow lg:grid-cols-2">
            <div className="flex flex-col p-7 sm:p-10">
              <p className="inline-flex items-center gap-2 self-start rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand-deep">
                <span className="size-1.5 rounded-full bg-brand motion-safe:animate-pulse" aria-hidden />
                {current.status}
              </p>
              <h2 id="current-title" className={`${h2} mt-5`}>
                {current.title}
              </h2>
              <p className="mt-4 max-w-lg text-text2">{current.summary}</p>
              <ol className="mt-8 space-y-3 border-t border-line pt-6">
                {current.questions.map((q, i) => (
                  <li key={q} className="flex gap-4 text-ink2">
                    <span className="text-sm font-medium text-brand tabular-nums">Q{i + 1}</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative min-h-[320px] bg-[radial-gradient(circle_at_50%_45%,var(--brand-soft),var(--site-wash)_70%)] sm:min-h-[420px]">
              <GlobeLive className="absolute inset-0" />
            </div>
          </article>
        </Tilt3D>
      </div>
    </section>
  );
}

function Research() {
  return (
    <section id="research" className={`${section} scroll-mt-20 bg-snow`} aria-labelledby="research-label">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <ChapterHead n={research.number} label={research.label} id="research-label" />
          <Link href="/publications" className={textLink}>
            {research.all}
            <ArrowRight className="arrow-nudge size-4" aria-hidden />
          </Link>
        </div>
        <ul className="mt-8 space-y-5">
          {research.items.map((it) => (
            <li key={it.title}>
              <Tilt3D>
                <Link
                  href={it.href}
                  className="lift group grid gap-6 rounded-3xl border border-line bg-snow p-7 hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:p-10 lg:grid-cols-12"
                >
                  <div className="flex items-start gap-4 lg:col-span-3 lg:flex-col lg:justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-brand text-white">
                      <FileText className="size-5" aria-hidden />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-brand">{it.kind}</p>
                      <p className="text-4xl font-bold tracking-[-0.03em] text-ink2 tabular-nums">{it.year}</p>
                    </div>
                  </div>
                  <div className="lg:col-span-9">
                    <h3 className="text-2xl font-bold leading-snug tracking-[-0.01em] text-ink2 group-hover:text-brand-deep sm:text-3xl">
                      {it.title}
                    </h3>
                    <p className="mt-4 text-text2">{it.authors}</p>
                    <p className="mt-1 flex items-center justify-between gap-4 text-sm text-muted2">
                      <span className="italic">{it.venue}</span>
                      <ArrowUpRight className="arrow-nudge size-5 shrink-0 text-brand" aria-hidden />
                    </p>
                  </div>
                </Link>
              </Tilt3D>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Leadership() {
  return (
    <section className={`${section} bg-wash`} aria-labelledby="leadership-label">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <ChapterHead n={leadership.number} label={leadership.label} id="leadership-label" />
          <Link href="/leadership" className={textLink}>
            {leadership.more}
            <ArrowRight className="arrow-nudge size-4" aria-hidden />
          </Link>
        </div>
        <Tilt3D className="mt-8">
          <article className="grid gap-10 rounded-3xl bg-brand-deep p-7 text-white sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm text-white/75">{leadership.when}</p>
              <h3 className="mt-2 text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">{leadership.role}</h3>
              <p className="mt-1 text-lg text-white/90">{leadership.event}</p>
              <p className="mt-6 max-w-md text-white/80">{leadership.line}</p>
            </div>
            <dl className="grid grid-cols-3 gap-4 self-end lg:col-span-5">
              {leadership.figures.map((f) => (
                <div key={f.label} className="flex flex-col-reverse gap-1 border-t border-white/25 pt-4">
                  <dt className="text-sm text-white/75">{f.label}</dt>
                  <dd className="text-3xl font-bold tracking-[-0.03em] tabular-nums sm:text-4xl">{f.value}</dd>
                </div>
              ))}
            </dl>
          </article>
        </Tilt3D>
      </div>
    </section>
  );
}

function Contact() {
  const words = Array.from({ length: 6 });
  return (
    <section id="contact" className="scroll-mt-20 overflow-hidden bg-snow pb-20 pt-14 sm:pb-24" aria-labelledby="contact-title">
      <h2 id="contact-title" className="sr-only">
        {contactCopy.marquee}
      </h2>
      <div aria-hidden className="flex w-max select-none text-brand">
        {[0, 1].map((half) => (
          <div key={half} className="marquee-track flex shrink-0 items-center">
            {words.map((_, i) => (
              <span key={i} className="flex items-center whitespace-nowrap text-[clamp(3.5rem,10vw,8.5rem)] font-bold leading-[1.1] tracking-[-0.04em]">
                {contactCopy.marquee}
                <span className="mx-[0.35em] inline-block size-[0.18em] rounded-full bg-brand/40" />
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className={`${container} mt-12 grid gap-10 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <p className="max-w-sm text-xl font-medium leading-snug text-ink2 sm:text-2xl">{contactCopy.line}</p>
          <p className="mt-8 text-sm text-muted2">{contactCopy.email}</p>
          <ul className="mt-1 space-y-1">
            {contact.emails.map((e) => (
              <li key={e}>
                <a href={`mailto:${e}`} className="inline-flex min-h-11 items-center gap-3 break-all text-lg text-ink2 hover:text-brand hover:underline">
                  <Mail className="size-5 shrink-0 text-brand" aria-hidden />
                  {e}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-line bg-wash p-6 sm:p-8 lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <CurrentWork />
      <Research />
      <Leadership />
      <Contact />
    </main>
  );
}
