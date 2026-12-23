// Counts visits for OJ Workspace: the page, the time in view, how far down, and which of our buttons. No cookies.
// Never sent: the address after ? or #, anything typed, who they are. What we say about it is on /privacy.
(() => {
  const store = (area, key, value) => { try { return value === undefined ? window[area].getItem(key) : window[area].setItem(key, value); } catch { return null; } };
  const url = new URL(location.href), q = url.searchParams, to = q.get("to"), tag = q.get("src") || q.get("utm_source"), us = q.get("us") === "1";
  if (us) store("localStorage", "oj-us", "1");
  if (q.has("to") || q.has("us")) { q.delete("to"); q.delete("us"); history.replaceState(history.state, "", url); }
  if (!/^(www\.)?ojsolutions\.org$/.test(location.hostname) || window.top !== window || us || store("localStorage", "oj-us") || navigator.globalPrivacyControl || navigator.webdriver
    || /bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent)) return;

  // One visit is one tab. It keeps where they came from, and the code in a link we sent.
  let visit = {};
  try { visit = JSON.parse(store("sessionStorage", "oj-visit")) || {}; } catch {}
  let from = "";
  try { from = new URL(document.referrer).hostname.replace(/^www\./, ""); } catch {}
  visit.v ||= crypto.randomUUID();
  visit.f ??= tag || (from === "ojsolutions.org" ? "" : from);
  if (/^[a-f0-9]{8}$/.test(to)) visit.c = to;
  store("sessionStorage", "oj-visit", JSON.stringify(visit));

  const id = crypto.randomUUID(), acts = new Set(), demo = /^\/(for|showcase)\//.test(location.pathname);
  let secs = 0, deep = 0, last = "", view = window;
  // Not readable once a link inside a locked demo went to another site.
  const look = () => { try { deep = Math.max(deep, Math.min(100, Math.round((view.scrollY + view.innerHeight) / view.document.documentElement.scrollHeight * 100) || 0)); } catch {} };
  const send = () => {
    if (secs < 2) return;
    look();
    const body = JSON.stringify({ i: id, v: visit.v, s: "solutions", p: location.pathname, c: visit.c || null, t: secs, d: deep, a: [...acts], f: visit.f || null, m: /Mobi|Android/.test(navigator.userAgent) });
    if (body === last) return;
    last = body;
    // Not sendBeacon: that would take the cookie the database's host offers.
    fetch("https://vgckpcktsfuithqggknd.supabase.co/rest/v1/rpc/oj_site_seen?apikey=sb_publishable_zuuqWaQIT8ZZCwkDe3etfA_YIrc-erM", { method: "POST", body, keepalive: true, credentials: "omit" }).catch(() => {});
  };
  const start = frame => {
    if (frame) view = frame.contentWindow;
    view.addEventListener("scroll", look, { passive: true });
    setInterval(() => { if (document.visibilityState === "visible" && ++secs === 2) send(); }, 1000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(); });
    addEventListener("pagehide", send);
    // In a demo the buttons are the shop's, not ours.
    if (demo) view.document.addEventListener("click", e => {
      const b = e.target.closest?.("a, button"), href = b?.getAttribute("href") || "", says = b?.textContent.trim() || "";
      if (!b) return;
      if (/^(tel|sms):/.test(href) || /^call\b/i.test(says)) acts.add("in_demo_call");
      else if (/quote|estimate|exact price/i.test(says)) acts.add("in_demo_quote");
      else if (/^(https:\/\/(www\.)?ojsolutions\.org)?\/(?!for\/|showcase\/)/.test(href)) acts.add("in_demo_back");
    }, true);
    // On our own pages, the events BaseLayout already sends to ojTrack.
    else {
      const seen = x => { if (x && x.event) acts.add(x.event); }, list = window.dataLayer ||= [], push = list.push;
      list.forEach(seen);
      list.push = (...x) => { x.forEach(seen); return push.apply(list, x); };
    }
  };
  // A locked demo counts once it is open: its page then calls this with the frame it is in.
  if (!document.querySelector("script[data-locked]")) start();
  else if (window.ojOpened) start(window.ojOpened);
  else window.ojCount = start;
})();
