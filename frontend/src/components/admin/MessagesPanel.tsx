"use client";

import { ChevronDown, MailOpen, Reply, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { api } from "@/lib/api";
import { Button, btnPrimary, errorText, panel, useFeedback } from "./ui";

export type Message = { id: number; name: string; email: string; message: string; read: boolean; received_at: string };

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
const full = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" });

export default function MessagesPanel({
  messages,
  setMessages,
  openId,
}: {
  messages: Message[];
  setMessages: Dispatch<SetStateAction<Message[]>>;
  openId: number | null;
}) {
  const { confirm, notify } = useFeedback();
  const [unreadOnly, setUnreadOnly] = useState(false);

  const setRead = useCallback(
    async (id: number, read: boolean) => {
      const apply = (value: boolean) => setMessages((list) => list.map((x) => (x.id === id ? { ...x, read: value } : x)));
      apply(read);
      try {
        await api(`/api/admin/messages/${id}`, { method: "PATCH", body: JSON.stringify({ read }) });
      } catch (err) {
        apply(!read);
        notify(errorText(err, "Could not update the message"), "error");
      }
    },
    [notify, setMessages],
  );

  // Opening a message marks it read, however it was opened (a tap here, or a link from the overview).
  useEffect(() => {
    if (openId && messages.some((m) => m.id === openId && !m.read)) void setRead(openId, true);
    // Only when a different message is opened: marking the open one unread must stick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  async function remove(m: Message) {
    const yes = await confirm({
      title: "Delete this message?",
      body: `The message from ${m.name} will be gone for good.`,
      action: "Delete",
    });
    if (!yes) return;
    try {
      await api(`/api/admin/messages/${m.id}`, { method: "DELETE" });
      setMessages((list) => list.filter((x) => x.id !== m.id));
      notify("Message deleted.");
    } catch (err) {
      notify(errorText(err, "Could not delete the message"), "error");
    }
  }

  const shown = messages.filter((m) => !unreadOnly || !m.read || m.id === openId);

  return (
    <div>
      <div className="flex gap-2">
        {[false, true].map((only) => (
          <button
            key={String(only)}
            type="button"
            aria-pressed={unreadOnly === only}
            onClick={() => setUnreadOnly(only)}
            className={`min-h-11 cursor-pointer rounded-full border px-5 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              unreadOnly === only
                ? "border-brand bg-brand-soft font-medium text-brand-deep"
                : "border-line bg-snow text-text2 hover:border-brand"
            }`}
          >
            {only ? "Unread" : "All"}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className={`${panel} mt-5 p-8 text-center text-text2`}>
          {unreadOnly ? "You've read everything." : "Messages sent from your contact form will appear here."}
        </p>
      ) : (
        <ul className={`${panel} mt-5 divide-y divide-line overflow-hidden`}>
          {shown.map((m) => {
            const open = m.id === openId;
            return (
              <li key={m.id}>
                <a
                  href={open ? "#messages" : `#messages/${m.id}`}
                  aria-expanded={open}
                  className="flex min-h-18 items-center gap-4 px-5 py-3 transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
                >
                  <span className={`size-2.5 shrink-0 rounded-full ${m.read ? "bg-line" : "bg-brand"}`}>
                    {!m.read && <span className="sr-only">Unread</span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate ${m.read ? "" : "font-bold"}`}>{m.name}</span>
                    <span className="block truncate text-sm text-text2">{open ? m.email : m.message}</span>
                  </span>
                  <time dateTime={m.received_at} className="shrink-0 text-sm text-text2">
                    {day(m.received_at)}
                  </time>
                  <ChevronDown className={`size-5 shrink-0 text-muted2 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
                </a>
                {open && (
                  <div className="px-5 pb-5 sm:pl-11.5">
                    <p className="text-sm text-text2">{full(m.received_at)}</p>
                    <p className="mt-3 max-w-2xl whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <a href={`mailto:${m.email}`} className={btnPrimary}>
                        <Reply className="size-4" aria-hidden />
                        Reply by email
                      </a>
                      <Button kind="secondary" onClick={() => void setRead(m.id, !m.read)}>
                        <MailOpen className="size-4" aria-hidden />
                        {m.read ? "Mark unread" : "Mark read"}
                      </Button>
                      <Button kind="secondary" onClick={() => void remove(m)}>
                        <Trash2 className="size-4" aria-hidden />
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
