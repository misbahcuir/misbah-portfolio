"use client";

import { Check, FolderKanban, Inbox, Loader2, LogOut, MailOpen, Plus, Trash2, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import AppearanceManager from "./AppearanceManager";
import ContentManager from "./ContentManager";

type Stats = { messages: number; unread: number; projects: number; last_7_days: number };
type Message = { id: number; name: string; email: string; message: string; read: boolean; received_at: string };
type Project = { id: number; title: string; description: string; tags: string[]; url: string | null; repo: string | null };

const field =
  "w-full rounded-lg border border-rule bg-paper px-3 py-2 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tab, setTab] = useState<"content" | "appearance" | "messages" | "projects">("content");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [me, s, m, p] = await Promise.all([
        api<{ username: string }>("/api/admin/me"),
        api<Stats>("/api/admin/stats"),
        api<Message[]>("/api/admin/messages"),
        api<Project[]>("/api/projects"),
      ]);
      setUser(me.username);
      setStats(s);
      setMessages(m);
      setProjects(p);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/admin/login");
      else setError(err instanceof Error ? err.message : "Could not load dashboard");
    }
  }, [router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function refreshStats() {
    setStats(await api<Stats>("/api/admin/stats"));
  }

  async function toggleRead(m: Message) {
    await api(`/api/admin/messages/${m.id}`, { method: "PATCH", body: JSON.stringify({ read: !m.read }) });
    setMessages((list) => list.map((x) => (x.id === m.id ? { ...x, read: !m.read } : x)));
    await refreshStats();
  }

  async function removeMessage(m: Message) {
    if (!confirm(`Delete the message from ${m.name}?`)) return;
    await api(`/api/admin/messages/${m.id}`, { method: "DELETE" });
    setMessages((list) => list.filter((x) => x.id !== m.id));
    await refreshStats();
  }

  async function removeProject(p: Project) {
    if (!confirm(`Delete "${p.title}"?`)) return;
    await api(`/api/admin/projects/${p.id}`, { method: "DELETE" });
    setProjects((list) => list.filter((x) => x.id !== p.id));
    await refreshStats();
  }

  async function addProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    try {
      const created = await api<Project>("/api/admin/projects", {
        method: "POST",
        body: JSON.stringify({
          title: d.title,
          description: d.description,
          tags: d.tags.split(",").map((t) => t.trim()).filter(Boolean),
          url: d.url,
          repo: d.repo,
        }),
      });
      setProjects((list) => [...list, created]);
      form.reset();
      setError("");
      await refreshStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add project");
    }
  }

  async function logout() {
    await api("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.replace("/admin/login");
  }

  if (!user) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        {error ? (
          <p role="alert" className="max-w-sm text-center text-accent">
            {error}
          </p>
        ) : (
          <Loader2 className="size-6 animate-spin text-muted" aria-label="Loading" />
        )}
      </main>
    );
  }

  const cards = [
    { label: "Messages", value: stats?.messages, icon: Inbox },
    { label: "Unread", value: stats?.unread, icon: MailOpen },
    { label: "Last 7 days", value: stats?.last_7_days, icon: TrendingUp },
    { label: "Projects", value: stats?.projects, icon: FolderKanban },
  ];

  return (
    <main className="mx-auto max-w-5xl px-6 py-10 lg:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Admin dashboard</p>
          <h1 className="mt-2 font-serif text-3xl">Welcome back, {user}</h1>
        </div>
        <button
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-full border border-ink/30 px-4 py-2 text-sm transition hover:border-accent hover:text-accent"
        >
          <LogOut className="size-4" /> Sign out
        </button>
      </header>

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-rule p-5">
            <Icon className="size-4 text-accent" />
            <dd className="mt-3 font-serif text-4xl">{value ?? "–"}</dd>
            <dt className="mt-1 text-sm text-muted">{label}</dt>
          </div>
        ))}
      </dl>

      <div role="tablist" className="mt-10 flex gap-2 border-b border-rule">
        {(["content", "appearance", "messages", "projects"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-3 text-sm capitalize transition ${
              tab === t ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t}
            {t === "messages" && stats && stats.unread > 0 && (
              <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[11px] text-paper">{stats.unread}</span>
            )}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-accent">
          {error}
        </p>
      )}

      {tab === "content" && <ContentManager />}

      {tab === "appearance" && <AppearanceManager />}

      {tab === "messages" && (
        <ul className="mt-6 space-y-3">
          {messages.length === 0 && <li className="py-10 text-center text-muted">No messages yet.</li>}
          {messages.map((m) => (
            <li key={m.id} className={`rounded-xl border p-5 ${m.read ? "border-rule" : "border-accent/50 bg-accent/5"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    {m.name} <span className="font-normal text-muted">· </span>
                    <a href={`mailto:${m.email}`} className="font-normal text-muted underline-offset-4 hover:text-accent hover:underline">
                      {m.email}
                    </a>
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted">{new Date(m.received_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => toggleRead(m)}
                    className="inline-flex items-center gap-1 rounded-full border border-rule px-3 py-1 text-xs transition hover:border-accent hover:text-accent"
                  >
                    <Check className="size-3" /> {m.read ? "Mark unread" : "Mark read"}
                  </button>
                  <button
                    onClick={() => removeMessage(m)}
                    aria-label={`Delete message from ${m.name}`}
                    className="grid size-7 place-items-center rounded-full border border-rule transition hover:border-accent hover:text-accent"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-ink/90">{m.message}</p>
            </li>
          ))}
        </ul>
      )}

      {tab === "projects" && (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <ul className="space-y-3">
            {projects.length === 0 && <li className="py-10 text-center text-muted">No projects yet.</li>}
            {projects.map((p) => (
              <li key={p.id} className="rounded-xl border border-rule p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-serif text-xl">{p.title}</h2>
                  <button
                    onClick={() => removeProject(p)}
                    aria-label={`Delete ${p.title}`}
                    className="grid size-7 shrink-0 place-items-center rounded-full border border-rule transition hover:border-accent hover:text-accent"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-sm text-muted">{p.description}</p>
                {p.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {p.tags.map((t) => (
                      <li key={t} className="rounded-full border border-rule px-2.5 py-0.5 font-mono text-[11px] text-muted">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>

          <form onSubmit={addProject} className="h-fit space-y-3 rounded-xl border border-rule p-5">
            <h2 className="font-serif text-xl">Add a project</h2>
            <input name="title" required maxLength={150} placeholder="Title" aria-label="Title" className={field} />
            <textarea name="description" required maxLength={1000} rows={3} placeholder="Description" aria-label="Description" className={field} />
            <input name="tags" placeholder="Tags, comma separated" aria-label="Tags" className={field} />
            <input name="url" type="url" placeholder="Live URL (https://…)" aria-label="Live URL" className={field} />
            <input name="repo" type="url" placeholder="Repository URL (https://…)" aria-label="Repository URL" className={field} />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-accent"
            >
              <Plus className="size-4" /> Add project
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
