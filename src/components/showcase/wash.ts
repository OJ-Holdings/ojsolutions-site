// Motion for the pressure-washing showcase's top (ShowcaseWash.astro). The
// scroll position drives one progress value: the wash line runs from the roof
// to the walkway, revealing the clean photo under the dirty one, with spray
// thrown off the line while it moves. Then the rest of the headline and the
// buttons come in. Loaded only when reduced motion is off.

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 3;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Drop = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; puff: boolean };

export function mountWash(wash: HTMLElement) {
  const canvas = wash.querySelector<HTMLCanvasElement>("[data-wash-spray]");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) {
    wash.classList.remove("is-armed");
    return;
  }

  // A soft white puff, drawn once and stamped for the mist.
  const puff = document.createElement("canvas");
  puff.width = puff.height = 64;
  const pctx = puff.getContext("2d");
  if (pctx) {
    const g = pctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    pctx.fillStyle = g;
    pctx.fillRect(0, 0, 64, 64);
  }

  let w = 0;
  let h = 0;
  let dpr = 1;
  let range = 1;
  const measure = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // Progress runs from the top of the page to where the stage unpins.
    const top = wash.getBoundingClientRect().top + window.scrollY;
    range = Math.max(1, top + wash.offsetHeight - window.innerHeight);
  };

  const drops: Drop[] = [];
  let lastEdge: number | null = null;
  let mist = 0; // 0..1, how hard the line is spraying right now
  let lastP = -1;
  let last = 0;
  let running = false;

  const frame = (now: number) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const p = clamp(window.scrollY / range);

    // The timeline, all from p.
    // Linear: the line keeps pace with the finger, and starts and stops off-screen.
    const t = seg(p, 0.04, 0.8);
    const edge = -0.14 + t * 1.36; // the line, as a share of the stage height
    const zoom = 1.04 - 0.04 * inOut(p);
    const end = out(seg(p, 0.74, 0.86));
    const reveal = out(seg(p, 0.8, 0.95));
    const s = wash.style;
    s.setProperty("--mask-y", `${((edge - 1.5) * h).toFixed(1)}px`);
    s.setProperty("--zoom", zoom.toFixed(4));
    s.setProperty("--hint", (1 - seg(p, 0.01, 0.07)).toFixed(3));
    s.setProperty("--end", end.toFixed(3));
    s.setProperty("--reveal", reveal.toFixed(3));
    wash.classList.toggle("is-revealed", reveal > 0.02);

    // Spray comes off the line in proportion to how far it moved this frame.
    const oy = 0.4 * h; // the photo zooms around 40% down
    const edgeY = oy + (edge * h - oy) * zoom;
    const moved = lastEdge === null ? 0 : Math.abs(edgeY - lastEdge);
    lastEdge = edgeY;
    const onScreen = edgeY > -20 && edgeY < h + 20;
    mist += ((onScreen ? clamp(moved / 6) : 0) - mist) * Math.min(1, dt * 8);
    if (onScreen && moved > 0.2) {
      const n = Math.min(160, Math.round(moved * 2 * (w / 420)));
      for (let i = 0; i < n; i++) {
        drops.push({ x: rand(0, w), y: edgeY + rand(-8, 12), vx: rand(-40, 40), vy: rand(40, 220), r: rand(0.8, 2.4), life: 0, max: rand(0.35, 0.9), puff: false });
      }
      const m = Math.min(18, Math.round(moved * 0.25 * (w / 420)));
      for (let i = 0; i < m; i++) {
        drops.push({ x: rand(0, w), y: edgeY + rand(-10, 6), vx: rand(-18, 18), vy: rand(8, 30), r: rand(22, 60), life: 0, max: rand(0.8, 1.4), puff: true });
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // The spray front: a bright band of mist riding the line while it moves.
    if (mist > 0.01) {
      const top = edgeY - 0.1 * h;
      const g = ctx.createLinearGradient(0, top, 0, edgeY + 0.015 * h);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.75, `rgba(255,255,255,${(0.22 * mist).toFixed(3)})`);
      g.addColorStop(0.93, `rgba(255,255,255,${(0.5 * mist).toFixed(3)})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, top, w, 0.115 * h);
    }
    ctx.fillStyle = "#ffffff";
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.life += dt;
      if (d.life >= d.max) {
        drops.splice(i, 1);
        continue;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += (d.puff ? 0 : 420) * dt;
      const fade = 1 - d.life / d.max;
      if (d.puff) {
        ctx.globalAlpha = 0.18 * fade;
        ctx.drawImage(puff, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
      } else {
        ctx.globalAlpha = 0.75 * fade;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    if (drops.length || mist > 0.01 || p !== lastP) {
      lastP = p;
      requestAnimationFrame(frame);
    } else {
      running = false;
      last = 0;
    }
  };

  const kick = () => {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  };

  measure();
  kick();
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", () => {
    measure();
    lastEdge = null;
    kick();
  });
}
