"use client";

import { Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";

const field =
  "w-full rounded-lg border border-rule bg-paper px-4 py-3 text-base outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

export default function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/login", { method: "POST", body: JSON.stringify(data) });
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm space-y-5 rounded-2xl border border-rule bg-paper p-8 shadow-sm">
      <div>
        <span className="grid size-10 place-items-center rounded-full border border-ink/30">
          <Lock className="size-4" />
        </span>
        <h1 className="mt-5 font-serif text-3xl">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted">Dashboard access for site owner only.</p>
      </div>
      <div>
        <label htmlFor="username" className="mb-2 block font-mono text-xs uppercase tracking-[0.15em] text-muted">
          Username
        </label>
        <input id="username" name="username" required autoComplete="username" className={field} />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block font-mono text-xs uppercase tracking-[0.15em] text-muted">
          Password
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={field} />
      </div>
      {error && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition hover:bg-accent disabled:opacity-60"
      >
        {busy && <Loader2 className="size-4 animate-spin" />}
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
