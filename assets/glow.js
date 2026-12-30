/* Light-up hover: a soft glow follows the pointer on buttons and cards */
(() => {
  if (matchMedia("(hover: none)").matches) return;
  const sel = ".btn,.tile,.ptile,.rcard,.chip,.soc a,.seg button,.caps a";
  addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest(sel);
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px");
    el.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });
})();
/* Before/after slider */
(() => {
  const ba = document.getElementById("ba"); if (!ba) return;
  const r = ba.querySelector("input");
  const set = v => ba.style.setProperty("--x", v + "%");
  r.addEventListener("input", () => set(r.value));
  // project tabs: swap the before/after pair
  const P = {
    falcondale: { a: "/assets/projects/falcondale-road/after-dusk.jpg?v=20261202", b: "/assets/projects/falcondale-road/before-front.jpg?v=20261202",
      aa: "Falcondale Road after: two-storey side extension, new roof and render, at dusk", ba: "Falcondale Road before: single-storey garage and original roof",
      sub: "Two-storey side extension, new roof, insulation and render · Westbury-on-Trym" },
    brislington: { a: "/assets/projects/brislington/ba-after.jpg?v=20261204", b: "/assets/projects/brislington/ba-before.jpg?v=20261204",
      aa: "Brislington after: rendered timber-frame rear extension with sliding doors", ba: "Brislington before: bungalow rear with two bay windows",
      sub: "Timber-frame rear extension, 4m × 9m, flat roof and rooflights · Brislington" }
  };
  const ia = document.getElementById("ba-after"), ib = document.getElementById("ba-before"), sub = document.getElementById("ba-sub");
  document.querySelectorAll("[data-ba]").forEach(t => t.addEventListener("click", () => {
    const d = P[t.dataset.ba]; if (!d) return;
    document.querySelectorAll("[data-ba]").forEach(x => x.setAttribute("aria-selected", x === t));
    ba.classList.add("swap");
    setTimeout(() => { ia.src = d.a; ia.alt = d.aa; ib.src = d.b; ib.alt = d.ba; sub.textContent = d.sub; set(50); r.value = 50; ba.classList.remove("swap"); }, 220);
  }));
  // gentle hint: sweep once when it comes into view
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.disconnect();
      let t0 = null; const run = t => { t0 = t0 || t; const k = Math.min(1, (t - t0) / 1600);
        const v = 50 + Math.sin(k * Math.PI * 2) * 22; set(v); r.value = v; if (k < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    }), { threshold: .5 });
    io.observe(ba);
  }
})();

/* WhatsApp chat button on every page */
(() => {
  if (document.querySelector(".wa")) return;
  const page = (document.querySelector("h1")?.textContent || document.title).trim().replace(/\s+/g, " ").slice(0, 60);
  const msg = `Hi Russ, I've come from the Cherry Design & Build website (${page}). I'd like to ask about: `;
  const a = document.createElement("a");
  a.className = "wa";
  a.href = "https://wa.me/447488557750?text=" + encodeURIComponent(msg);
  a.target = "_blank"; a.rel = "noopener";
  a.setAttribute("aria-label", "Chat with us on WhatsApp");
  a.innerHTML = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path fill="#fff" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 6.9L3 29l6.5-2c1.9 1 4.1 1.6 6.5 1.6 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.3c-2.1 0-4.1-.6-5.8-1.6l-.4-.2-3.9 1.2 1.2-3.7-.3-.4c-1.2-1.7-1.8-3.7-1.8-5.8C5 9.9 9.9 5.2 16 5.2s11 4.7 11 10.6-4.9 10.5-11 10.5zm6-7.9c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.8.2-.2.3-.9 1.1-1.1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1.1-2.5c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.3 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.4 1.4.6 1.9.7.8.3 1.6.2 2.2.1.7-.1 2-.8 2.3-1.6.3-.8.3-1.5.2-1.6-.1-.1-.3-.2-.6-.3z"/></svg><span>Chat on WhatsApp</span>';
  document.body.appendChild(a);
  /* Home page: the hero already has a WhatsApp button, so hide the floating one until the hero scrolls away */
  const hero = document.querySelector(".herox");
  if (hero && "IntersectionObserver" in window) {
    a.classList.add("wa-hide");
    new IntersectionObserver(([e]) => a.classList.toggle("wa-hide", e.isIntersecting), { threshold: 0.15 }).observe(hero);
  }
})();

/* Chat assistant: loads only if switched on in Cloudflare (see worker/chat.js) */
(() => {
  if (document.querySelector('script[src^="/assets/chat.js"]')) return;
  const s = document.createElement("script"); s.src = "/assets/chat.js?v=1797446786"; s.defer = true; document.head.appendChild(s);
})();
/* Reels: play muted while on screen, pause when scrolled away (tap for sound via controls) */
(() => {
  const vids = document.querySelectorAll("video[data-autoplay]");
  if (!vids.length || !("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  }), { threshold: 0.5 });
  vids.forEach(v => io.observe(v));
})();
/* Render-to-real film behind every inner page (the homepage has its own copy in home.js).
   The still shows first; the film is fetched after the page has loaded, and never with reduced motion or data saver on. */
(() => {
  if (document.querySelector(".bgfix") || !document.querySelector("header.top")) return;
  const phone = matchMedia("(max-width: 760px)").matches, bg = document.createElement("div"), v = document.createElement("video");
  bg.className = "bgfix"; bg.setAttribute("aria-hidden", "true"); v.className = "bgv"; v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.preload = "none"; v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
  const veil = document.createElement("div"); veil.className = "veil"; bg.append(v, veil); document.body.prepend(bg); document.body.classList.add("filmbg");
  const shade = () => { veil.style.opacity = (.62 + .2 * Math.min(1, scrollY / (innerHeight * .6))).toFixed(3); };   // clearer at the top, darker behind the reading
  addEventListener("scroll", shade, { passive: true }); shade();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData)) return;
  const go = () => { if (v.src && !document.hidden) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } };
  const start = () => { v.src = `/assets/video/real-${phone ? "phone" : "wide"}.mp4?v=20261230`; go(); };
  v.addEventListener("playing", () => v.classList.add("on"));
  document.readyState === "complete" ? setTimeout(start, 300) : addEventListener("load", () => setTimeout(start, 300));
  ["touchstart", "scroll", "pointermove"].forEach(e => addEventListener(e, () => { if (v.paused) go(); }, { passive: true, once: true }));
  document.addEventListener("visibilitychange", () => document.hidden ? v.pause() : go());
})();
