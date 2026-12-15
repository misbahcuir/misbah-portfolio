"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

// Same-site path; the site forwards /api/* to the backend (see next.config.ts).
const API = "";

type Status = "idle" | "sending" | "sent" | "error";
type Problem = "invalid" | "server" | "offline";

const field =
  "w-full rounded-xl border border-line bg-snow px-4 py-3 text-base text-ink2 outline-none transition-colors hover:border-muted2 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25";

const PROBLEMS: Record<Problem, string> = {
  invalid: "Please check your details and try again.",
  server: "Something went wrong.",
  offline: "Couldn't reach the server. Please email me directly instead.",
};

export default function ContactForm({ title, text }: { title: string; text: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [problem, setProblem] = useState<Problem>("server");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    try {
      const res = await fetch(`${API}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setProblem(body?.error === "Invalid input" ? "invalid" : "server");
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("sent");
    } catch {
      setProblem("offline");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-brand/30 bg-brand-soft p-8">
        <CheckCircle2 className="size-8 text-brand" aria-hidden />
        <p className="mt-4 text-2xl font-medium text-ink2">
          {title}
        </p>
        <p className="mt-2 text-text2">
          {text}
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 min-h-11 text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-deep"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium text-text2">
          Name
        </label>
        <input id="name" name="name" required maxLength={100} autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-text2">
          Email
        </label>
        <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className="mb-2 block text-sm font-medium text-text2">
          Message
        </label>
        <textarea id="message" name="message" required maxLength={2000} rows={5} className={`${field} resize-y`} />
      </div>

      {status === "error" && (
        <p role="alert" className="text-sm font-medium text-red-700 sm:col-span-2">
          {PROBLEMS[problem]}
        </p>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          aria-busy={status === "sending"}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 text-base font-medium text-white transition-colors hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? (
            <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden />
          ) : (
            <Send className="size-4" aria-hidden />
          )}
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
