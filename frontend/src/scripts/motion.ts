// What moves with the page: cards that rise out of a tilt, the line beside the positions, and the "scroll on" button.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

/** A value that follows its target like a weight on a spring. */
function spring(stiffness: number, damping: number, mass: number) {
  let at: number | null = null;
  let speed = 0;
  return (target: number, seconds: number) => {
    if (at === null) return { at: (at = target), still: true };
    for (let left = seconds; left > 0; left -= 1 / 240) {
      const dt = Math.min(left, 1 / 240);
      speed += ((stiffness * (target - at) - damping * speed) / mass) * dt;
      at += speed * dt;
    }
    const still = Math.abs(target - at) < 0.0005 && Math.abs(speed) < 0.005;
    if (still) [at, speed] = [target, 0];
    return { at, still };
  };
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
type Mover = { seen: boolean; target: () => number; step: ReturnType<typeof spring>; show: (p: number) => void };
const movers = new Map<Element, Mover>();

// Flat and in place once a card's top reaches a third of the way up the screen.
for (const box of document.querySelectorAll<HTMLElement>("[data-tilt]")) {
  const card = box.firstElementChild as HTMLElement;
  const depth = Number(box.dataset.tilt) || 1;
  movers.set(box, {
    seen: false,
    target: () => clamp((innerHeight - box.getBoundingClientRect().top) / (innerHeight * 0.65)),
    step: spring(120, 26, 0.4),
    show: (p) => {
      const q = 1 - p;
      card.style.transform = q < 0.0005 ? "none" : `translateY(${90 * depth * q}px) scale(${1 - 0.07 * q}) rotateX(${16 * depth * q}deg)`;
    },
  });
}

// Full once the end of the list is past the middle of the screen.
for (const box of document.querySelectorAll<HTMLElement>("[data-route]")) {
  const fill = box.querySelector<HTMLElement>("[data-fill]")!;
  movers.set(box, {
    seen: false,
    target: () => {
      const r = box.getBoundingClientRect();
      return clamp((innerHeight * 0.6 - r.top) / r.height);
    },
    step: spring(140, 30, 1),
    show: (p) => (fill.style.transform = `scaleY(${p})`),
  });
}

if (movers.size && !reduce.matches) {
  let running = false;
  let last = 0;
  const run = (now: number) => {
    const seconds = Math.min(0.064, Math.max(0, (now - last) / 1000));
    last = now;
    let moving = false;
    // Read every place first, then write, so the browser lays the page out once.
    const todo = [...movers.values()].filter((m) => m.seen).map((m) => ({ m, to: m.target() }));
    for (const { m, to } of todo) {
      const { at, still } = m.step(to, seconds);
      m.show(at);
      moving ||= !still;
    }
    running = moving;
    if (moving) requestAnimationFrame(run);
  };
  const wake = () => {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(run);
  };
  for (const m of movers.values()) m.show(m.step(m.target(), 0).at);
  const io = new IntersectionObserver(
    (list) => {
      for (const e of list) movers.get(e.target)!.seen = e.isIntersecting;
      wake();
    },
    { rootMargin: "25% 0px" },
  );
  movers.forEach((_, box) => io.observe(box));
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
}

for (const button of document.querySelectorAll("[data-scroll-hint]"))
  button.addEventListener("click", () => {
    const hero = button.closest("section");
    if (hero) window.scrollTo({ top: hero.getBoundingClientRect().bottom + window.scrollY, behavior: reduce.matches ? "auto" : "smooth" });
  });
