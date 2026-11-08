"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

// Same-site path; the site forwards /api/* to the backend (see next.config.ts).
const API = "";

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "w-full rounded-lg border border-rule bg-paper px-4 py-3 text-base outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    setError("");
    try {
      const res = await fetch(`${API}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error === "Invalid input" ? "Please check your details and try again." : "Something went wrong.");
      }
      form.reset();
      setStatus("sent");
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Couldn't reach the server. Please email me directly instead."
          : err instanceof Error
            ? err.message
            : "Something went wrong.",
      );
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-accent2/40 bg-accent2/5 p-8">
        <CheckCircle2 className="size-8 text-accent2" />
        <h2 className="mt-4 font-serif text-2xl">Message received</h2>
        <p className="mt-2 text-muted">Thank you. I&apos;ll get back to you soon.</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 text-sm underline underline-offset-4 hover:text-accent"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
      <div>
        <label htmlFor="name" className="mb-2 block font-mono text-xs uppercase tracking-[0.15em] text-muted">
          Name
        </label>
        <input id="name" name="name" required maxLength={100} autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor="email" className="mb-2 block font-mono text-xs uppercase tracking-[0.15em] text-muted">
          Email
        </label>
        <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
      </div>
      <div>
        <label htmlFor="message" className="mb-2 block font-mono text-xs uppercase tracking-[0.15em] text-muted">
          Message
        </label>
        <textarea id="message" name="message" required maxLength={2000} rows={6} className={`${field} resize-y`} />
      </div>

      {status === "error" && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition hover:bg-accent disabled:opacity-60"
      >
        {status === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
