/* Homepage — JM-style: one video fixed behind the whole page, scrubbed by page scroll,
   with the light gently dimming and lifting as you go down. */
(() => {
  const v = document.getElementById("bgv"), veil = document.getElementById("veil"), caps = document.getElementById("caps");
  v.src = innerWidth < 760 ? "/assets/video/falcondale-m.mp4" : "/assets/video/falcondale.mp4";
  document.body.classList.add("has-video");
  if (caps) caps.remove();
  let ticking = false;
  const tick = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    if (v.duration) { const t = p * (v.duration - 0.05); if (Math.abs(v.currentTime - t) > 0.02) { try { v.currentTime = t; } catch (e) {} } }
    // hero stays bright; below it the room dims and lifts twice as you scroll
    const hero = Math.min(1, scrollY / (innerHeight * 0.8));
    const wave = (1 - Math.cos(p * Math.PI * 4)) / 2;
    veil.style.opacity = String(0.55 + hero * (0.2 + wave * 0.15));
    document.body.style.setProperty("--hp", hero.toFixed(3));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
  addEventListener("resize", tick);
  v.addEventListener("loadedmetadata", tick);
  tick();

  /* Calculator: hidden until a project is picked */
  const wrap = document.getElementById("calcwrap");
  document.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-pick]").forEach(x => x.setAttribute("aria-pressed", x === b));
    const seg = document.querySelector(`.seg[data-key="project"] button[data-v="${b.dataset.pick}"]`);
    if (seg) seg.click();
    wrap.hidden = false;
    setTimeout(() => wrap.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }));

  /* phone quick-action bar after the hero */
  const bar = document.getElementById("mbar"), stage = document.getElementById("stage");
  if (bar && stage) { const upd = () => bar.classList.toggle("on", scrollY > stage.offsetHeight * 0.6); addEventListener("scroll", upd, { passive: true }); upd(); }
})();
