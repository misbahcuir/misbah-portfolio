// Sends the contact form without leaving the page.
const form = document.querySelector<HTMLFormElement>("#message-form");
const sent = document.getElementById("message-sent");

if (form && sent) {
  const send = form.querySelector<HTMLButtonElement>("[type=submit]")!;
  const problem = form.querySelector<HTMLElement>("[role=alert]")!;
  const fail = (text = "") => {
    problem.textContent = text;
    problem.hidden = false;
  };
  const show = (done: boolean) => {
    form.hidden = done;
    sent.hidden = !done;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(form)));
    problem.hidden = true;
    send.disabled = true;
    send.setAttribute("aria-busy", "true");
    try {
      // Same-site path; the site forwards /api/* to the backend (see astro.config.ts).
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      if (res.ok) {
        form.reset();
        show(true);
        sent.focus({ preventScroll: true });
      } else {
        const answer = await res.json().catch(() => null);
        fail(answer?.error === "Invalid input" ? form.dataset.invalid : form.dataset.failed);
      }
    } catch {
      fail(form.dataset.offline);
    } finally {
      send.disabled = false;
      send.removeAttribute("aria-busy");
    }
  });
  sent.querySelector("button")?.addEventListener("click", () => show(false));
}
