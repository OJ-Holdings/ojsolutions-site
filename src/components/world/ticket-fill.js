// Live work orders: hide the values only once this script runs, then fill
// them in (60ms apart, 220ms each) and land the stamp the first time the
// ticket is half on screen. Reduced motion: tickets stay filled, no motion.

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fill one ticket now. Resolves when its stamp has landed. */
export function fillTicket(el) {
  if (!el.hasAttribute("data-armed")) return Promise.resolve();
  el.removeAttribute("data-armed");
  const n = Number(getComputedStyle(el).getPropertyValue("--n")) || 0;
  return new Promise((done) => setTimeout(done, n * 60 + 220 + 160));
}

/** Arm every live ticket on the page once; each fills when half visible. */
export function armLiveTickets(root = document) {
  if (reduce() || !("IntersectionObserver" in window)) return;
  const tickets = [...root.querySelectorAll("[data-ticket-live]:not([data-armed-once])")];
  if (!tickets.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        fillTicket(e.target);
      }
    },
    { threshold: 0.5 },
  );
  for (const t of tickets) {
    t.setAttribute("data-armed-once", "");
    t.setAttribute("data-armed", "");
    io.observe(t);
  }
}
