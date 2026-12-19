import { CheckCircle2, Loader2, Send } from "lucide-react";
import type { FormWords } from "@/lib/content";

const field =
  "w-full rounded-xl border border-line bg-snow px-4 py-3 text-base text-ink2 outline-none transition-colors hover:border-muted2 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25";

/** The message form and, hidden until a message is sent, the thank-you in its place (scripts/contact.ts). */
export default function ContactForm({ words }: { words: FormWords }) {
  return (
    <>
      <div id="message-sent" hidden role="status" tabIndex={-1} className="rounded-2xl border border-brand/30 bg-brand-soft p-8 outline-none">
        <CheckCircle2 className="size-8 text-brand" aria-hidden />
        <p className="mt-4 text-2xl font-medium text-ink2">{words.formTitle}</p>
        <p className="mt-2 text-text2">{words.formText}</p>
        <button type="button" className="mt-6 min-h-11 text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-deep">
          {words.againLabel}
        </button>
      </div>

      <form
        id="message-form"
        className="grid gap-5 sm:grid-cols-2"
        data-invalid={words.invalidText}
        data-failed={words.failedText}
        data-offline={words.offlineText}
      >
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-text2">
            {words.nameLabel}
          </label>
          <input id="name" name="name" required maxLength={100} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-text2">
            {words.emailLabel}
          </label>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className="mb-2 block text-sm font-medium text-text2">
            {words.messageLabel}
          </label>
          <textarea id="message" name="message" required maxLength={2000} rows={5} className={`${field} resize-y`} />
        </div>

        <p role="alert" hidden className="text-sm font-medium text-red-700 sm:col-span-2" />

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 text-base font-medium text-white transition-colors hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="contents group-disabled:hidden">
              <Send className="size-4" aria-hidden />
              {words.sendLabel}
            </span>
            <span className="hidden group-disabled:contents">
              <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden />
              {words.sendingLabel}
            </span>
          </button>
        </div>
      </form>
    </>
  );
}
