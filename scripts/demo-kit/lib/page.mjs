// What every demo needs and no design should redo: the head, the link card tags, the demo label, the quote form that sends nothing,
// the before/after slider, tap to call. Designs only arrange and dress these.
import { UI, SERVICE_LINES, say } from "./copy.mjs";
import { ink } from "./colour.mjs";

export const SITE = "https://ojsolutions.org";
export const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Bits a design can place. ctx: { biz, v (slots), base (asset address), photos, pairs, logo, pal, kind (copy key for the trade) } */
export function parts(ctx) {
  const { biz, v, base, pairs, photos, logo, kind } = ctx, t = (line, more = {}) => esc(say(line, { ...v, ...more }));
  const url = f => `${base}/${f}`;
  const arrow = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>`;
  const handset = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3 10 3.9l.9 4.3-2.3 1.7c1 2.200 2.700 4 5 5.100l1.800-2.200 4.200 1 .800 3.500c.100 1.800-1.300 3.200-3 3.100C9.600 19.900 4 14.200 3.600 6.500 3.500 4.600 4.800 3 6.600 3z" fill="currentColor"/></svg>`;
  const img = (p, alt, cls = "", { eager = false, sizes = "100vw" } = {}) => `<img${cls ? ` class="${cls}"` : ""} src="${url(p.file)}" srcset="${url(p.small)} ${p.sw}w, ${url(p.file)} ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
  const photoAlt = p => p.label ? say(UI.photoAlt, { ...v, label: p.label }) : say(UI.photoPlain, v);
  const call = (cls = "btn", text = UI.callNumber) => biz.phone ? `<a class="${cls}" href="${biz.phone.href}">${handset}<span>${t(text)}</span></a>` : "";
  const quote = (cls = "btn", text = UI.quote) => `<a class="${cls}" href="#quote"><span>${t(text)}</span>${arrow}</a>`;
  const serviceLine = (s, i) => { const l = SERVICE_LINES[s.key]; if (!l) return ""; const before = biz.services.slice(0, i).filter(x => x.key === s.key).length; return before < l.length ? l[((ctx.seed >>> (s.key.length + s.key.charCodeAt(1) % 9)) + before) % l.length] : ""; };
  // Where a line comes in more than one wording, the lead picks which.
  const pick = x => Array.isArray(x) ? x[(ctx.seed >>> 9) % x.length] : x;
  const services = biz.services.map((s, i) => ({ ...s, line: serviceLine(s, i), i }));
  const wordmark = (cls = "mark") => logo ? `<a class="${cls} has-logo" href="#top"><img src="${url(logo.file)}" width="${logo.w}" height="${logo.h}" alt="${t(UI.logoAlt)}"></a>` : `<a class="${cls}${biz.short.length > 26 ? " long" : ""}${biz.short.length > 52 ? " longer" : ""}" href="#top">${ctx.motif ? ctx.motif.draw("currentColor", "var(--m2,currentColor)") : ""}<span>${esc(biz.short)}</span></a>`;
  const strip = `<p class="demo-strip">${UI.strip}</p>`;
  const credit = `<p class="credit"><span>${UI.credit}.</span> <span>${UI.creditMore}</span></p>`;
  const areaTowns = biz.area.length ? biz.area : [];
  const compare = (p, cls = "") => {
    const name = p.label, sizes = "(min-width: 900px) 60vw, 100vw";
    const b = img(p.before, name ? say(UI.beforeAlt, { label: name }) : UI.beforePlain, "", { sizes }), a = img(p.after, name ? say(UI.afterAlt, { label: name }) : UI.afterPlain, "", { sizes });
    if (!p.slider) return `<figure class="pair ${cls}" style="--ratio:${p.ratio.toFixed(3)}"><div>${b}<span class="tag">${UI.before}</span></div><div>${a}<span class="tag">${UI.after}</span></div>${name ? `<figcaption>${esc(name)}</figcaption>` : ""}</figure>`;
    return `<figure class="compare ${cls}" style="--ratio:${p.ratio.toFixed(3)}" data-compare><div class="frame">${a}<div class="under">${b}</div><span class="tag b">${UI.before}</span><span class="tag a">${UI.after}</span><span class="grip" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></span><input type="range" min="0" max="100" value="55" aria-label="${UI.drag}"></div>${name ? `<figcaption>${esc(name)}</figcaption>` : ""}</figure>`;
  };
  const review = (r, cls = "review") => `<blockquote class="${cls}"><p>${esc(r.text)}</p><footer>${esc(r.name || UI.customer)}${r.source ? `<span> ${esc(say(UI.onSource, { source: r.source }))}</span>` : ""}</footer></blockquote>`;
  const ratingLine = !biz.rating ? "" : v.count && v.source ? t(UI.ratingFrom) : v.source ? t(UI.ratingOn) : v.count ? t(UI.ratingPlain) : t(UI.stars);
  const F = UI.form;
  const form = (id = "f", extra = "") => `<form class="ask" data-ask autocomplete="on">
${!biz.services.length ? `<p class="field"><label for="${id}-job">${(new Set(biz.services.map(x => x.trade)).size > 1 ? F.title.other : F.title[kind] ?? F.title.other)}</label><textarea id="${id}-job" name="job" rows="2" placeholder="${F.hint[biz.trade] ?? F.hint.other}"></textarea></p>` : `<fieldset class="picks"><legend>${(new Set(biz.services.map(x => x.trade)).size > 1 ? F.title.other : F.title[kind] ?? F.title.other)}</legend><div>${[...biz.services.map(s => s.name), F.else].map((s, i) => `<label><input type="checkbox" name="job" value="${esc(s)}"${i === 0 && biz.services.length === 1 ? " checked" : ""}><span>${esc(s)}</span></label>`).join("")}</div></fieldset>`}${extra}
<p class="field f-where"><label for="${id}-where">${F.where}</label><input id="${id}-where" name="where" type="text" autocomplete="street-address" placeholder="${F.whereHint}"></p>
<p class="field half"><label for="${id}-name">${F.name}</label><input id="${id}-name" name="who" type="text" autocomplete="name"></p>
<p class="field half"><label for="${id}-phone">${F.phone}</label><input id="${id}-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" aria-describedby="${id}-err"></p>
${biz.services.length ? `<p class="field"><label for="${id}-more">${F.more}</label><textarea id="${id}-more" name="more" rows="2"></textarea></p>` : ""}
<p class="err" id="${id}-err" role="alert"></p>
<button class="btn send" type="submit" disabled>${F.send}</button><noscript><p class="err">${F.noscript}</p></noscript></form>
<div class="sent" data-sent hidden tabindex="-1" role="status"><p class="sent-title">${F.done}</p><p>${t(F.would)}</p><dl></dl><button class="again" type="button" data-again>${F.again}</button></div>`;
  // What the hero shows to answer "The problem to fix". The validator looks for data-answers in the first screenful.
  const answer = {
    quote: `<div class="hero-form" id="quote" data-answers="quote">${form("q")}</div>`,
    call: biz.phone ? `<p class="big-call" data-answers="call"><a href="${biz.phone.href}">${esc(biz.phone.show)}</a></p>` : "",
    reviews: `<div class="hero-say" data-answers="reviews">${biz.reviews[0] ? review(biz.reviews[0]) : `<p>${ratingLine}</p>`}</div>`,
    services: `<ul class="hero-list" data-answers="services">${services.slice(0, 6).map(s => `<li><a href="#quote" data-pick="${esc(s.name)}">${esc(s.name)}</a></li>`).join("")}</ul>`,
    area: `<ul class="hero-list" data-answers="area">${(areaTowns.length ? areaTowns : [biz.areaPhrase || biz.place].filter(Boolean)).slice(0, 8).map(a => `<li>${esc(a[0].toUpperCase() + a.slice(1))}</li>`).join("")}</ul>`,
    photos: pairs[0] ? `<div class="hero-pair" data-answers="photos">${compare(pairs[0])}</div>` : photos[0] ? `<div class="hero-pair" data-answers="photos">${img(photos[0], photoAlt(photos[0]), "", { eager: true })}</div>` : "",
  }[ctx.answer] ?? "";
  const where = [biz.tradeLabel, biz.place].filter(Boolean).join(", ");
  const dock = `<nav class="dock" aria-label="${UI.contact}">${biz.phone ? call("dock-call", UI.callUs) : ""}<a class="dock-quote" href="#quote">${UI.quote}</a></nav>`;
  const areaAsk = UI.areaAsk[ctx.seed % UI.areaAsk.length];
  // General tips are padding. Only a page with next to nothing on it gets them.
  const thin = [biz.services.length > 1, photos.length + pairs.length, biz.reviews.length, biz.area.length || biz.areaPhrase, biz.about].filter(Boolean).length < 2;
  const contact = [biz.phone && `<li><a href="${biz.phone.href}">${esc(biz.phone.show)}</a></li>`, biz.email && `<li><a href="mailto:${esc(biz.email)}">${esc(biz.email)}</a></li>`, biz.place && `<li>${esc(biz.place)}</li>`].filter(Boolean).join("");
  const hours = biz.hours.length ? `<ul class="hours">${biz.hours.map(h => `<li>${esc(h)}</li>`).join("")}</ul>` : "";
  return { answer, where, t, url, arrow, handset, img, photoAlt, call, quote, services, wordmark, strip, credit, compare, review, ratingLine, form, dock, contact, hours, areaTowns, areaAsk, thin, pick, photos, pairs };
}

/** Styles the shared bits need to work at all. Looks belong to the design. */
const BASE_CSS = `*,*::before,*::after{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:72px}body,h1,h2,h3,p,ul,ol,dl,dd,figure,blockquote,fieldset{margin:0;padding:0}ul,ol{list-style:none}fieldset{border:0;min-width:0}img,svg,canvas{display:block;max-width:100%}img{height:auto}a{color:inherit}button,input,textarea{font:inherit;color:inherit}button{cursor:pointer}h1,h2,h3,p,li,a,dd,figcaption,blockquote{overflow-wrap:break-word}h1,h2,h3{text-wrap:balance}p{text-wrap:pretty}body{-webkit-font-smoothing:antialiased;overflow-x:clip}
.sr,.skip:not(:focus){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.skip:focus{position:fixed;z-index:99;left:12px;top:12px;padding:12px 16px;background:#fff;color:#111}.ico{width:1.15em;height:1.15em;flex:none}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:.6em;min-height:52px;text-decoration:none;border:0;touch-action:manipulation}
.review p::before{content:"\\201C"}.review p::after{content:"\\201D"}@media(max-width:899px){body:has(.top .top-call[href^="tel:"]) .go .btn[href^="tel:"]{display:none}}.mark,.mark span,.services strong,.street li,.towns li,.hero-list li,.picks span,.sent dd,.foot-name{overflow-wrap:anywhere;min-width:0}.mark:has(.motif){display:flex;align-items:center;gap:.42em}.mark .motif{width:1.5em;height:1.5em;flex:none}.demo-strip{text-align:center;padding:8px 16px;font-size:13px;line-height:1.35}
.compare .frame{position:relative;aspect-ratio:var(--ratio);overflow:hidden;--at:55%;touch-action:pan-y;user-select:none}.compare img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.compare .under{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--at)) 0 0)}.compare input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0;touch-action:pan-y}.compare .grip{position:absolute;top:0;bottom:0;left:var(--at);width:3px;margin-left:-1.5px;background:#fff;pointer-events:none}.compare .grip svg{position:absolute;top:50%;left:50%;width:48px;height:48px;padding:11px;translate:-50% -50%;background:#fff;color:#111;border-radius:50%}.compare input:focus-visible~.grip svg,.compare .frame:has(input:focus-visible) .grip svg{outline:3px solid #111;outline-offset:2px}
.tag{position:absolute;bottom:12px;background:#111;color:#fff;font-size:14px;line-height:1;padding:8px 10px;pointer-events:none}.tag.b{left:12px}.tag.a{right:12px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:4px}.pair>div{position:relative;aspect-ratio:calc(var(--ratio)*.86);overflow:hidden}.pair img{width:100%;height:100%;object-fit:cover}.pair .tag{left:12px}.pair figcaption{grid-column:1/-1}
.ask{display:grid;grid-template-columns:1fr 1fr;gap:16px}.ask>*{grid-column:1/-1}.ask>.half{grid-column:span 1}.ask legend,.ask .field label{display:block;margin-bottom:8px;padding:0}.picks div{display:flex;flex-wrap:wrap;gap:8px}.picks label{position:relative;display:block}.picks input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer}.picks span,li,strong{overflow-wrap:anywhere}.picks span{display:block;min-height:44px;padding:10px 14px;line-height:24px;border:2px solid}.ask .field input,.ask .field textarea{display:block;width:100%;min-height:52px;padding:12px 14px;border:2px solid;border-radius:0;font-size:16px;line-height:1.5}.ask textarea{resize:vertical}.ask .err{min-height:0;font-weight:700}.ask .err:empty{display:none}.send{width:100%}.send[disabled]{opacity:1}
.sent dl{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:16px 0}.sent dd{overflow-wrap:anywhere}.sent-title{font-weight:800}.again{min-height:44px;padding:8px 0;background:none;border:0;text-decoration:underline;text-underline-offset:3px}
.dock{display:none}@media(max-width:760px){.dock{position:fixed;z-index:40;left:0;right:0;bottom:0;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;translate:0 110%;visibility:hidden;transition:translate .25s,visibility .25s;padding-bottom:env(safe-area-inset-bottom)}.dock.on{translate:0 0;visibility:visible}.dock a{display:flex;align-items:center;justify-content:center;gap:.5em;min-height:58px;text-decoration:none}}
/* Nothing to put beside the form: let it run the full width instead of leaving a hole. */
@media(min-width:900px){.end.bare{grid-template-columns:minmax(0,1fr)!important}.bare .ask{grid-template-columns:repeat(4,1fr)}.bare .ask .f-where{grid-column:span 2}.bare .ask>.half{grid-column:span 1}}
:focus-visible{outline:3px solid currentColor;outline-offset:3px}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation:none!important;transition:none!important}}`;

const BASE_JS = `(()=>{const d=document,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)],F=LABELS;
$$('[data-compare]').forEach(c=>{const f=$('.frame',c),i=$('input',c);i.addEventListener('input',()=>f.style.setProperty('--at',i.value+'%'))});
$$('[data-ask]').forEach(f=>{const out=f.nextElementSibling,b=$('.send',f),err=$('.err',f);b.disabled=false;
f.addEventListener('submit',e=>{e.preventDefault();const v=new FormData(f),ph=(v.get('phone')||'').trim();if(ph.replace(/\\D/g,'').length<7){err.textContent=F.missing;f.elements.phone.setAttribute('aria-invalid','true');f.elements.phone.focus();return}
err.textContent='';f.elements.phone.removeAttribute('aria-invalid');const dl=$('dl',out);dl.replaceChildren();for(const[k,x]of[['what',v.getAll('job').join(', ')],['count',v.get('count')],['where',v.get('where')],['who',v.get('who')],['phone',ph],['more',v.get('more')]]){if(!x&&(k==='more'||k==='count'))continue;const t=d.createElement('dt'),q=d.createElement('dd');t.textContent=F.sum[k];q.textContent=(x||'').trim()||F.blank;dl.append(t,q)}
f.hidden=true;out.hidden=false;out.focus()});
$('[data-again]',out).addEventListener('click',()=>{f.reset();out.hidden=true;f.hidden=false;f.elements.where.focus()})});
const pick=n=>$$('.picks input').forEach(x=>{if(x.value===n)x.checked=true});$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>pick(a.dataset.pick)));
const dock=$('.dock'),hero=$('[data-hero]'),q=$('#quote');if(dock&&hero&&'IntersectionObserver'in window){const s=new Map;const o=new IntersectionObserver(x=>{x.forEach(e=>s.set(e.target,e.isIntersecting));dock.classList.toggle('on',!s.get(hero)&&!s.get(q))},{rootMargin:'-80px 0px'});[hero,q].forEach(e=>e&&o.observe(e))}})();`;

export function page(ctx, { css, body, js = "", fonts, theme }) {
  const { biz, slug, v, base, icon, card } = ctx, e = esc, title = say(UI.title, v), meta = say(UI.meta, v), address = `${SITE}/for/${slug}`, pic = `${SITE}${base}/preview.jpg`;
  const faces = fonts.map(f => `@font-face{font-family:"${f.family}";src:url(${base}/${f.as}) format("woff2");font-weight:${f.weight ?? 400};${f.stretch ? `font-stretch:${f.stretch};` : ""}${f.style ? `font-style:${f.style};` : ""}font-display:swap}`).join("");
  const labels = JSON.stringify({ missing: UI.form.missing, sum: UI.form.sum, blank: UI.form.blank }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="generator" content="OJ demo kit">
<title>${e(title)}</title>
<meta name="description" content="${e(meta)}">
<meta name="theme-color" content="${theme}">
<link rel="canonical" href="${address}">
<meta property="og:type" content="website"><meta property="og:url" content="${address}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(meta)}">
<meta property="og:image" content="${pic}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${e(card)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:image" content="${pic}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">
${fonts.filter(f => f.preload).map(f => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}/${f.as}">`).join("")}
<script src="/count.js" defer></script>
<style>${faces}${BASE_CSS}
${css.replace(/\n\s*/g, "\n").trim()}</style></head>
<body id="top"><a class="skip" href="#main">${UI.skip}</a>
${body.trim()}
<script>${BASE_JS.replace("LABELS", labels)}${js}</script>
</body></html>
`;
}
/** A tab icon out of the first letter. */
export const iconFor = (name, colour, motif) => motif ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${colour}"/><g transform="translate(5 5) scale(.22)">${motif.art(ink(colour), ink(colour))}</g></svg>` : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${colour}"/><text x="16" y="23" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="20" fill="${ink(colour)}">${esc((name.match(/[A-Za-z0-9]/) ?? ["?"])[0].toUpperCase())}</text></svg>`;
