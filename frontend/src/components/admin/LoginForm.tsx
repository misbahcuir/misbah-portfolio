"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { Button, ErrorNote, PasswordInput, errorText, field, labelText } from "./ui";

export default function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ username: d.get("username"), password: d.get("password"), remember: d.get("remember") === "on" }),
      });
      router.replace("/admin");
    } catch (err) {
      setError(errorText(err, "Sign-in failed"));
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <form onSubmit={onSubmit} className="space-y-5 rounded-3xl border border-line bg-snow p-6 sm:p-9">
        <div>
          <p className="text-3xl font-bold tracking-[-0.04em] text-brand">misbah</p>
          <h1 className="mt-6 text-2xl font-bold tracking-[-0.01em] text-ink2">Sign in to your dashboard</h1>
        </div>
        <div>
          <label htmlFor="username" className={labelText}>
            Username
          </label>
          <input
            id="username"
            name="username"
            required
            maxLength={100}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="password" className={labelText}>
            Password
          </label>
          <PasswordInput id="password" name="password" required maxLength={200} autoComplete="current-password" />
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] text-text2">
          <input type="checkbox" name="remember" className="size-5 accent-[var(--brand)]" />
          Keep me signed in for 30 days
        </label>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button type="submit" busy={busy} busyLabel="Signing in…" className="min-h-12 w-full">
          Sign in
        </Button>
      </form>
      <Link
        href="/"
        className="mx-auto mt-5 flex min-h-11 w-fit items-center gap-2 text-[15px] text-text2 hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to the website
      </Link>
    </div>
  );
}
