"use client";

import { CirclePlus, ExternalLink, House, Inbox, Palette, SquarePen, UserRound, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { api, ApiError, SIGNED_OUT } from "@/lib/api";
import AccountPanel from "./AccountPanel";
import AppearanceManager from "./AppearanceManager";
import ContentManager, { isTab } from "./ContentManager";
import { isSection } from "./Entries";
import EntriesManager from "./EntriesManager";
import MessagesPanel, { type Message } from "./MessagesPanel";
import Overview from "./Overview";
import { Button, ErrorNote, FeedbackProvider, Loading, errorText } from "./ui";

type View = "home" | "entries" | "content" | "messages" | "appearance" | "account";

const VIEWS: { id: View; label: string; title: string; icon: LucideIcon }[] = [
  { id: "home", label: "Home", title: "Overview", icon: House },
  { id: "entries", label: "Add", title: "Add and edit", icon: CirclePlus },
  { id: "content", label: "Texts", title: "Page texts", icon: SquarePen },
  { id: "messages", label: "Messages", title: "Messages", icon: Inbox },
  { id: "appearance", label: "Design", title: "Design", icon: Palette },
  { id: "account", label: "Account", title: "Account", icon: UserRound },
];

// Each screen has its own address (/admin#messages, /admin#content/experience), so refresh,
// the back button and bookmarks all work.
function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}
const readHash = () => window.location.hash.slice(1);

export default function Dashboard() {
  return (
    <FeedbackProvider>
      <Shell />
    </FeedbackProvider>
  );
}

function Shell() {
  const router = useRouter();
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  const [name, sub = ""] = hash.split("/");
  const view = VIEWS.find((v) => v.id === name) ?? VIEWS[0];

  const [user, setUser] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [me, m] = await Promise.all([api<{ username: string }>("/api/admin/me"), api<Message[]>("/api/admin/messages")]);
      setMessages(m);
      setUser(me.username);
    } catch (err) {
      // A 401 is handled by the SIGNED_OUT listener below.
      if (!(err instanceof ApiError && err.status === 401)) setError(errorText(err, "Could not load the dashboard"));
    }
  }, [setMessages, setUser]);

  useEffect(() => {
    const toLogin = () => router.replace("/admin/login");
    window.addEventListener(SIGNED_OUT, toLogin);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    return () => window.removeEventListener(SIGNED_OUT, toLogin);
  }, [load, router]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [view.id]);

  async function signOut() {
    await api("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.replace("/admin/login");
  }

  if (!user) {
    return (
      <main className="grid min-h-dvh place-items-center bg-wash px-5">
        {error ? (
          <div className="max-w-sm space-y-4 text-center">
            <ErrorNote>{error}</ErrorNote>
            <Button kind="secondary" onClick={() => void load()}>
              Try again
            </Button>
          </div>
        ) : (
          <Loading />
        )}
      </main>
    );
  }

  const unread = messages.filter((m) => !m.read).length;
  const badge = (id: View) =>
    id === "messages" && unread > 0 ? (
      <span className="rounded-full bg-brand px-1.5 py-0.5 text-[11px] font-bold leading-none text-white tabular-nums">
        {unread}
        <span className="sr-only"> unread</span>
      </span>
    ) : null;

  return (
    <div className="min-h-dvh bg-wash text-ink2 lg:pl-60">
      {/* Larger screens: a sidebar. */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-snow p-4 lg:flex">
        <p className="px-3 pb-6 pt-3 text-2xl font-bold tracking-[-0.04em] text-brand">misbah</p>
        <nav aria-label="Dashboard">
          <ul className="space-y-1">
            {VIEWS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={view.id === id ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                    view.id === id ? "bg-brand-soft font-medium text-brand-deep" : "text-text2 hover:bg-wash hover:text-ink2"
                  }`}
                >
                  <Icon className="size-5" aria-hidden />
                  <span className="flex-1">{label}</span>
                  {badge(id)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <header className="sticky top-0 z-10 border-b border-line bg-snow pt-[env(safe-area-inset-top)]">
        <div className="flex h-16 items-center justify-between gap-4 px-5 lg:px-10">
          <h1 className="text-xl font-bold tracking-[-0.01em]">{view.title}</h1>
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-brand hover:text-brand-deep focus-visible:outline-2 focus-visible:outline-brand"
          >
            View website
            <ExternalLink className="size-4" aria-hidden />
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-32 pt-6 lg:px-10 lg:pb-16 lg:pt-8">
        {view.id === "home" && <Overview user={user} messages={messages} />}
        {view.id === "entries" && <EntriesManager section={isSection(sub) ? sub : "project"} />}
        {view.id === "content" && <ContentManager tab={isTab(sub) ? sub : "home"} />}
        {view.id === "messages" && <MessagesPanel messages={messages} setMessages={setMessages} openId={Number(sub) || null} />}
        {view.id === "appearance" && <AppearanceManager />}
        {view.id === "account" && <AccountPanel username={user} onRenamed={setUser} onSignOut={signOut} />}
      </main>

      {/* Phones and small tablets: a tab bar within thumb's reach. */}
      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-snow pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-6">
          {VIEWS.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={view.id === id ? "page" : undefined}
                className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand ${
                  view.id === id ? "font-medium text-brand-deep" : "text-muted2"
                }`}
              >
                <Icon className="size-5.5" aria-hidden />
                {label}
                <span className="absolute left-1/2 top-1.5 ml-1.5">{badge(id)}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
