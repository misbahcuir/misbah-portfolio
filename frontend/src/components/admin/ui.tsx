"use client";

import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

/* Shared pieces of the dashboard. Text in fields is 16px so phones don't zoom in when you tap one. */

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const btn = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;

export const btnPrimary = `${btn} bg-brand text-white hover:bg-brand-deep`;
export const btnSecondary = `${btn} border border-line bg-snow text-ink2 hover:border-brand hover:text-brand-deep`;
export const btnDanger = `${btn} bg-red-700 text-white hover:bg-red-800`;
export const iconBtn = `grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted2 transition-colors hover:bg-wash hover:text-brand-deep disabled:cursor-not-allowed disabled:opacity-30 ${focus}`;
export const panel = "rounded-2xl border border-line bg-snow";
export const field =
  "w-full rounded-xl border border-line bg-snow px-4 py-3 text-base text-ink2 outline-none transition-colors placeholder:text-muted2 hover:border-muted2 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25";
export const labelText = "mb-1.5 block text-sm font-medium text-ink2";

export function Button({
  busy,
  busyLabel,
  kind = "primary",
  children,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean; busyLabel?: string; kind?: "primary" | "secondary" | "danger" }) {
  const look = { primary: btnPrimary, secondary: btnSecondary, danger: btnDanger }[kind];
  return (
    <button type="button" {...rest} disabled={busy || rest.disabled} aria-busy={busy} className={`${look} ${className}`}>
      {busy && <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden />}
      {busy && busyLabel ? busyLabel : children}
    </button>
  );
}

export function PasswordInput({ id, className = "", ...rest }: InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        {...rest}
        type={shown ? "text" : "password"}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={`${field} pr-14 ${className}`}
      />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        className={`${iconBtn} absolute right-1 top-1/2 -translate-y-1/2`}
      >
        {shown ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
      </button>
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

export function Loading() {
  return (
    <div className="grid place-items-center py-16">
      <Loader2 className="size-6 text-brand motion-safe:animate-spin" aria-label="Loading" />
    </div>
  );
}

/**
 * A modal built on <dialog>, which keeps keyboard focus inside and closes on Escape.
 * "sheet" fills a phone's screen and slides in from the right on larger ones; "alert" is a small box.
 */
export function Modal({
  title,
  onClose,
  children,
  footer,
  variant = "sheet",
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  variant?: "sheet" | "alert";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      d?.close();
      // Another modal may still be open underneath (a confirmation over an editor).
      if (!document.querySelector("dialog[open]")) document.documentElement.style.overflow = "";
    };
  }, []);

  const sheet = variant === "sheet";
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        // File pickers also fire "cancel", which bubbles up to here.
        if (e.target !== ref.current) return;
        e.preventDefault();
        onClose();
      }}
      className={`flex-col bg-snow text-ink2 backdrop:bg-ink2/40 open:flex ${
        sheet
          ? "admin-sheet ml-auto mr-0 h-dvh max-h-none w-full max-w-none sm:max-w-xl"
          : "m-auto w-[calc(100%-2.5rem)] max-w-sm rounded-2xl"
      }`}
    >
      <header className={`flex items-center justify-between gap-4 pl-5 pr-3 ${sheet ? "border-b border-line py-3" : "pt-4"}`}>
        <h2 className="text-lg font-bold">{title}</h2>
        {sheet && (
          <button type="button" onClick={onClose} aria-label="Close" className={iconBtn}>
            <X className="size-5" aria-hidden />
          </button>
        )}
      </header>
      <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 ${sheet ? "py-5" : "py-2"}`}>{children}</div>
      {footer && (
        <footer
          className={`flex gap-3 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 ${sheet ? "border-t border-line" : "justify-end"}`}
        >
          {footer}
        </footer>
      )}
    </dialog>
  );
}

type Ask = { title: string; body: string; action: string };
type Feedback = {
  /** Ask before something that can't be undone. Resolves to the user's answer. */
  confirm: (ask: Ask) => Promise<boolean>;
  /** A short message at the bottom of the screen. */
  notify: (text: string, kind?: "ok" | "error") => void;
};

const FeedbackContext = createContext<Feedback | null>(null);

export function useFeedback() {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error("useFeedback needs a FeedbackProvider");
  return value;
}

export const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [ask, setAsk] = useState<(Ask & { answer: (yes: boolean) => void }) | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string; kind: "ok" | "error" } | null>(null);

  const confirm = useCallback((a: Ask) => new Promise<boolean>((answer) => setAsk({ ...a, answer })), []);
  const notify = useCallback((text: string, kind: "ok" | "error" = "ok") => setToast({ id: Date.now(), text, kind }), []);
  const [value] = useState<Feedback>({ confirm, notify });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.kind === "error" ? 7000 : 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const reply = (yes: boolean) => {
    ask?.answer(yes);
    setAsk(null);
  };

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      {ask && (
        <Modal
          variant="alert"
          title={ask.title}
          onClose={() => reply(false)}
          footer={
            <>
              <Button kind="secondary" onClick={() => reply(false)}>
                Cancel
              </Button>
              <Button kind="danger" onClick={() => reply(true)}>
                {ask.action}
              </Button>
            </>
          }
        >
          <p className="text-[15px] leading-relaxed text-text2">{ask.body}</p>
        </Modal>
      )}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-8"
      >
        {toast && (
          <p
            key={toast.id}
            className={`enter flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-white shadow-lg ${toast.kind === "ok" ? "bg-ink2" : "bg-red-700"}`}
          >
            {toast.kind === "ok" ? (
              <CheckCircle2 className="size-4 shrink-0" aria-hidden />
            ) : (
              <AlertCircle className="size-4 shrink-0" aria-hidden />
            )}
            {toast.text}
          </p>
        )}
      </div>
    </FeedbackContext.Provider>
  );
}

/** A row of links between the parts of one screen. It scrolls sideways on a phone. */
export function Tabs({ label, current, items }: { label: string; current: string; items: { id: string; label: string; href: string }[] }) {
  return (
    <nav aria-label={label} className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:px-0">
      <ul className="flex w-max gap-2 py-1">
        {items.map((t) => (
          <li key={t.id}>
            <a
              href={t.href}
              aria-current={current === t.id ? "page" : undefined}
              // Brings the current tab into view on a phone.
              ref={current === t.id ? (el) => el?.scrollIntoView({ inline: "center", block: "nearest" }) : undefined}
              className={`flex min-h-11 items-center rounded-full border px-5 text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                current === t.id ? "border-brand bg-brand-soft font-medium text-brand-deep" : "border-line bg-snow text-text2 hover:border-brand"
              }`}
            >
              {t.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
