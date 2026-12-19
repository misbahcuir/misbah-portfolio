// The phone menu: opens out of its button and closes by the button, Escape, a link, or a window grown to desktop size.
const button = document.querySelector<HTMLButtonElement>("[aria-controls=mobile-menu]");
const menu = document.getElementById("mobile-menu");

if (button && menu) {
  const wide = window.matchMedia("(min-width: 1024px)");
  const set = (open: boolean) => {
    menu.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close menu" : (button.dataset.label ?? "Menu"));
    // The page behind stays still and out of reach.
    document.documentElement.style.overflow = open ? "hidden" : "";
    document.querySelectorAll<HTMLElement>("main, footer").forEach((el) => (el.inert = open));
  };
  button.addEventListener("click", () => set(menu.hidden));
  menu.addEventListener("click", (e) => (e.target as Element).closest("a") && set(false));
  window.addEventListener("keydown", (e) => e.key === "Escape" && !menu.hidden && set(false));
  wide.addEventListener("change", () => wide.matches && set(false));
}
