/* Homepage — JM-style: one video fixed behind the whole page, scrubbed by page scroll,
   with the light gently dimming and lifting as you go down. */
(() => {
  const v = document.getElementById("bgv"), veil = document.getElementById("veil"), caps = document.getElementById("caps");
  /* Phones get their own fast vertical edit that just plays on a loop (old house → build → finished).
     Laptops get the scroll-driven intro below. */
  /* Every screen: land straight on the hero with the before/after films playing behind it.
     Phones get a vertical edit, laptops the widescreen loop (Brislington, Beverley Gardens, Falcondale). */
  const phone = matchMedia("(max-width: 760px)").matches;
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
  document.body.classList.add("phone-film");
  // the still frame (CSS background) shows instantly; the film is fetched once the page has finished loading
  const startFilm = () => { if (v.src) return; v.preload = "auto"; v.src = phone ? "/assets/video/flick-m.mp4?v=20261207b" : "/assets/video/loop.mp4?v=20261207"; v.loop = true; go(); };
  if (document.readyState === "complete") setTimeout(startFilm, 300); else addEventListener("load", () => setTimeout(startFilm, 300));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const go = () => { if (reduce) return; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  v.addEventListener("canplay", go);
  v.addEventListener("playing", () => v.classList.add("on"));
  ["touchstart", "scroll", "pointermove"].forEach(e => addEventListener(e, () => { if (v.paused) go(); }, { passive: true, once: true }));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); });
  const shade = () => {
    const hero = Math.min(1, scrollY / (innerHeight * .8));
    veil.style.opacity = String(.42 + hero * .3);
    document.body.style.setProperty("--hp", hero.toFixed(3));
  };
  addEventListener("scroll", shade, { passive: true }); shade();

  /* Calculator: hidden until a project is picked */
  const wrap = document.getElementById("calcwrap");
  document.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-pick]").forEach(x => x.setAttribute("aria-pressed", x === b));
    const seg = document.querySelector(`.seg[data-key="project"] button[data-v="${b.dataset.pick}"]`);
    if (seg) seg.click();
    wrap.hidden = false;
    setTimeout(() => wrap.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 60);
  }));
  /* links that open the right tool: /#price-ext and /#price-loft (add ?utm_source=... before the # as usual) */
  const fromHash = () => { const m = /^#price-(\w+)$/.exec(location.hash), t = m && document.querySelector(`[data-pick="${m[1]}"]`); if (t) t.click(); return !!t; };
  if (fromHash()) addEventListener("load", () => setTimeout(() => { if (Math.abs(wrap.getBoundingClientRect().top - 62) > 20 && !document.activeElement.closest("#calc")) wrap.scrollIntoView({ block: "start" }); }, 900));
  addEventListener("hashchange", fromHash);

  /* Services: hover drops down on laptops, tap opens on phones */
  document.querySelectorAll(".svc-h").forEach(h => h.addEventListener("click", () => {
    const open = h.getAttribute("aria-expanded") !== "true";
    document.querySelectorAll(".svc-h").forEach(x => { x.setAttribute("aria-expanded", "false"); x.parentElement.classList.remove("open"); });
    if (open) { h.setAttribute("aria-expanded", "true"); h.parentElement.classList.add("open"); }
  }));
  document.querySelectorAll("[data-calc]").forEach(a => a.addEventListener("click", e => {
    const t = document.querySelector(`[data-pick="${a.dataset.calc}"]`); if (!t) return;
    e.preventDefault(); t.click();
  }));

  /* phone quick-action bar after the hero */
  const bar = document.getElementById("mbar");
  if (bar && stage) { const upd = () => bar.classList.toggle("on", scrollY > document.getElementById("stage").offsetHeight - innerHeight * .4); addEventListener("scroll", upd, { passive: true }); upd(); }
})();
