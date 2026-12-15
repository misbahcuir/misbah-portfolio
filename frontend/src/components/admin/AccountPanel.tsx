"use client";

import { useState, type FormEvent } from "react";
import { LogOut } from "lucide-react";
import { api } from "@/lib/api";
import { Button, ErrorNote, PasswordInput, errorText, field, labelText, panel, useFeedback } from "./ui";

const MIN = 12;

export default function AccountPanel({
  username,
  onRenamed,
  onSignOut,
}: {
  username: string;
  onRenamed: (name: string) => void;
  onSignOut: () => void;
}) {
  const { notify } = useFeedback();
  const [name, setName] = useState(username);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const renamed = name.trim() !== username;
  const changed = renamed || next !== "";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (next && next.length < MIN) return setError(`New password must be at least ${MIN} characters.`);
    if (next !== again) return setError("The two new passwords don't match.");
    setBusy(true);
    setError("");
    try {
      const saved = await api<{ username: string }>("/api/admin/account", {
        method: "PUT",
        body: JSON.stringify({
          currentPassword: current,
          ...(renamed ? { username: name.trim() } : {}),
          ...(next ? { newPassword: next } : {}),
        }),
      });
      onRenamed(saved.username);
      setName(saved.username);
      notify(next ? "Password changed. Other devices are signed out." : "Username changed.");
      setCurrent("");
      setNext("");
      setAgain("");
    } catch (err) {
      setError(errorText(err, "Could not save"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-xl space-y-5">
      <form onSubmit={onSubmit} className={`${panel} space-y-5 p-5 sm:p-7`}>
        <h2 className="text-lg font-bold">Username and password</h2>
        <div>
          <label htmlFor="a-username" className={labelText}>
            Username
          </label>
          <input
            id="a-username"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={3}
            maxLength={60}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={field}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="a-new" className={labelText}>
              New password
            </label>
            <PasswordInput
              id="a-new"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              autoComplete="new-password"
              aria-describedby="a-new-hint"
            />
          </div>
          <div>
            <label htmlFor="a-again" className={labelText}>
              Repeat new password
            </label>
            <PasswordInput
              id="a-again"
              value={again}
              onChange={(e) => setAgain(e.target.value)}
              required={next !== ""}
              autoComplete="new-password"
            />
          </div>
          <p id="a-new-hint" className="-mt-2 text-sm text-text2 sm:col-span-2">
            At least {MIN} characters. Leave empty to keep your password.
          </p>
        </div>
        <div className="border-t border-line pt-5">
          <label htmlFor="a-current" className={labelText}>
            Current password, to confirm it&apos;s you
          </label>
          <PasswordInput
            id="a-current"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Button type="submit" busy={busy} busyLabel="Saving…" disabled={!changed} className="max-sm:w-full">
          Save sign-in details
        </Button>
      </form>

      <Button kind="secondary" onClick={onSignOut} className="max-sm:w-full">
        <LogOut className="size-4" aria-hidden />
        Sign out
      </Button>
    </div>
  );
}
