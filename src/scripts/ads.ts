// Sample ads on /commercials: silent previews that only load near the screen, the
// full player, and the three-openings switcher. Nothing autoplays for reduced
// motion or data saver, and every moving thing has a pause button.
const still = matchMedia("(prefers-reduced-motion: reduce)");
const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
let previewsOff = still.matches || saver;
let dialogOpen = false;

/* ---- previews ---- */
const tiles = [...document.querySelectorAll<HTMLAnchorElement>("[data-ad]")];
const visible = new Set<HTMLAnchorElement>();
const videoOf = (tile: HTMLElement) => tile.querySelector<HTMLVideoElement>("video[data-loop]")!;
/** How many previews may move at once: two on a phone, more on a wide screen. */
const limit = () => (innerWidth < 640 ? 2 : innerWidth < 1024 ? 4 : 9);

function settle() {
  const middle = innerHeight / 2;
  const order = [...visible].sort((a, b) => {
    const d = (t: HTMLElement) => { const r = t.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - middle); };
    return d(a) - d(b);
  });
  const on = new Set(previewsOff || dialogOpen || document.hidden ? [] : order.slice(0, limit()));
  for (const tile of tiles) {
    const v = videoOf(tile);
    if (on.has(tile)) {
      if (!v.src) v.src = v.dataset.loop!;
      if (v.paused) v.play().then(() => v.setAttribute("data-on", ""), (e: DOMException) => {
        // The phone said no (Low Power Mode, some in-app browsers): stop asking and offer Play.
        if (e.name === "NotAllowedError" && !previewsOff) { previewsOff = true; paintToggles(); settle(); }
      });
    } else if (!v.paused) v.pause();
  }
}
let queued = 0;
const queue = () => { cancelAnimationFrame(queued); queued = requestAnimationFrame(settle); };
if (tiles.length) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) (e.isIntersecting ? visible.add(e.target as HTMLAnchorElement) : visible.delete(e.target as HTMLAnchorElement));
    queue();
  }, { threshold: 0.35 });
  tiles.forEach((t) => seen.observe(t));
  addEventListener("scroll", queue, { passive: true });
  document.addEventListener("visibilitychange", queue);
}
const toggles = document.querySelectorAll<HTMLButtonElement>("[data-previews-toggle]");
const paintToggles = () => toggles.forEach((b) => { b.hidden = false; b.textContent = previewsOff ? "Play previews" : "Pause previews"; });
toggles.forEach((b) => b.addEventListener("click", () => { previewsOff = !previewsOff; paintToggles(); settle(); }));
paintToggles();

/* ---- the full player ---- */
const dialog = document.querySelector<HTMLDialogElement>("[data-ad-dialog]");
if (dialog && typeof dialog.showModal === "function") {
  const full = dialog.querySelector<HTMLVideoElement>("[data-ad-full]")!;
  const set = (name: string, text = "") => { dialog.querySelector(`[data-ad-${name}]`)!.textContent = text; };
  let at = 0;
  const show = (i: number) => {
    at = (i + tiles.length) % tiles.length;
    const t = tiles[at];
    set("title", t.dataset.style); set("use", t.dataset.use); set("says", t.dataset.says);
    full.poster = t.querySelector("img")!.currentSrc || t.querySelector("img")!.src;
    full.src = t.href;
    full.muted = false;
    full.play().catch(() => {});
  };
  tiles.forEach((t, i) => t.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    dialogOpen = true; settle(); hookPause();
    dialog.showModal(); document.documentElement.style.overflow = "hidden";
    show(i);
  }));
  dialog.querySelector("[data-ad-prev]")!.addEventListener("click", () => show(at - 1));
  dialog.querySelector("[data-ad-next]")!.addEventListener("click", () => show(at + 1));
  dialog.querySelector("[data-ad-close]")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    full.pause(); full.removeAttribute("src"); full.load();
    document.documentElement.style.overflow = ""; dialogOpen = false; settle(); hookResume();
    tiles[at]?.focus({ preventScroll: true });
  });
}

/* ---- one ad, three openings ---- */
const hook = document.querySelector<HTMLElement>("[data-hook]");
let hookPause = () => {};
let hookResume = () => {};
if (hook) {
  const v = hook.querySelector<HTMLVideoElement>("video")!;
  const picks = [...hook.querySelectorAll<HTMLButtonElement>("[data-hook-pick]")];
  const play = hook.querySelector<HTMLButtonElement>("[data-hook-play]")!;
  const sound = hook.querySelector<HTMLButtonElement>("[data-hook-sound]")!;
  const bar = hook.querySelector<HTMLElement>("[data-hook-bar]")!;
  const part = hook.querySelector<HTMLElement>("[data-hook-part]")!;
  const ends = Number(hook.dataset.ends);
  const length = Number(hook.dataset.length);
  let wanted = !previewsOff;
  let current = picks[0];
  let frame = 0;
  const paint = () => {
    play.dataset.state = v.paused ? "paused" : "playing";
    play.setAttribute("aria-label", v.paused ? "Play the ad" : "Pause the ad");
    sound.dataset.state = v.muted ? "off" : "on";
    sound.querySelector("[data-label]")!.textContent = v.muted ? "Unmute" : "Mute";
  };
  const tick = () => {
    bar.style.transform = `scaleX(${Math.min(1, v.currentTime / (v.duration || length))})`;
    const opening = v.currentTime < ends;
    if (part.dataset.opening !== String(opening)) {
      part.dataset.opening = String(opening);
      part.textContent = opening ? "This part changes" : "The rest stays the same";
    }
    if (!v.paused) frame = requestAnimationFrame(tick);
  };
  const load = () => { if (!v.getAttribute("src")) v.src = current.dataset.src!; };
  const start = () => { load(); v.play().catch(paint); };
  hookPause = () => v.pause();
  v.addEventListener("play", () => { paint(); cancelAnimationFrame(frame); tick(); });
  v.addEventListener("pause", paint);
  v.addEventListener("volumechange", paint);
  play.addEventListener("click", () => { wanted = v.paused; if (v.paused) start(); else v.pause(); });
  sound.addEventListener("click", () => { v.muted = !v.muted; if (!v.muted && v.paused) { wanted = true; start(); } });
  picks.forEach((b) => {
    b.addEventListener("click", () => {
      current = b;
      picks.forEach((p) => p.setAttribute("aria-pressed", String(p === b)));
      v.poster = b.dataset.poster!;
      v.src = b.dataset.src!;
      v.setAttribute("aria-label", `Sample ad for our own company, OJ Exterior Care. It opens with: ${b.dataset.line} Then green siding, concrete and stairs get washed clean, and it ends with Get a free quote.`);
      wanted = true;
      bar.style.transform = "scaleX(0)";
      start();
    });
    // Fetch the other posters only when a finger or pointer gets close.
    b.addEventListener("pointerenter", () => { new Image().src = b.dataset.poster!; }, { once: true });
  });
  // The still paints first. The video starts once the page has finished loading.
  let on = false;
  const seen = new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    // Off screen it stops and goes quiet, so it never starts talking on the way back up.
    if (!on) { v.pause(); v.muted = true; } else if (wanted && !dialogOpen && document.readyState === "complete") start();
  }, { threshold: 0.3 });
  seen.observe(v);
  const begin = () => { if (on && wanted && !dialogOpen) start(); };
  hookResume = begin;
  if (document.readyState === "complete") begin(); else addEventListener("load", () => setTimeout(begin, 200), { once: true });
  hook.dataset.ready = "";
  paint();
}

/* ---- phone bar: shows between the hero button and the next one ---- */
const slim = document.querySelector<HTMLElement>("[data-slim-cta]");
if (slim) {
  const others = [...document.querySelectorAll<HTMLElement>("main a[data-book], #request, footer")].filter((a) => !slim.contains(a) && !a.closest("dialog"));
  const near = new Set<Element>();
  const o = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target)));
    const show = near.size === 0;
    slim.toggleAttribute("data-show", show);
    slim.inert = !show;
  });
  others.forEach((a) => o.observe(a));
}
export {};
