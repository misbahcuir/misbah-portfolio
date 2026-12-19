import Link from "next/link";
import { getContent } from "@/lib/getContent";

export default async function NotFound() {
  const { site } = await getContent();
  return (
    <main className="grid min-h-[75vh] place-items-center bg-[linear-gradient(180deg,var(--site-white)_35%,var(--brand-soft))] px-5 text-center">
      <div>
        <p className="text-[clamp(7rem,26vw,18rem)] font-bold leading-none tracking-[-0.05em] text-brand">404</p>
        <h1 className="text-3xl font-bold text-ink2">{site.missingTitle}</h1>
        <Link
          href="/"
          className="btn-step mt-8 inline-flex min-h-12 items-center rounded-full bg-brand px-6 font-medium text-white hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {site.missingButton}
        </Link>
      </div>
    </main>
  );
}
