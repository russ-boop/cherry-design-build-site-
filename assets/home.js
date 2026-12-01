/* Homepage — JM-style: one video fixed behind the whole page, scrubbed by page scroll,
   with the light gently dimming and lifting as you go down. */
(() => {
  const v = document.getElementById("bgv"), veil = document.getElementById("veil"), caps = document.getElementById("caps");
  v.src = innerWidth < 760 ? "/assets/video/build-m.mp4" : "/assets/video/build.mp4";
  document.body.classList.add("has-video");
  if (caps) caps.remove();
  /* The film plays on its own, on a loop. Scrolling moves it forwards or backwards;
     when you stop scrolling it carries on playing from there. */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const play = () => { if (!reduce) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } };
  v.addEventListener("loadeddata", play); play();
  let last = scrollY, idle = 0, ticking = false;
  const tick = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    const d = scrollY - last; last = scrollY;
    if (v.duration && d) {
      v.pause();
      const secsPerPx = v.duration / Math.max(innerHeight * 3, 1); // three screens of scrolling = the whole film
      let t = (v.currentTime + d * secsPerPx) % v.duration; if (t < 0) t += v.duration;
      try { v.currentTime = t; } catch (e) {}
      clearTimeout(idle); idle = setTimeout(play, 350);
    }
    // hero stays bright; below it the light dims and lifts as you scroll
    const hero = Math.min(1, scrollY / (innerHeight * 0.8));
    const wave = (1 - Math.cos(p * Math.PI * 4)) / 2;
    veil.style.opacity = String(0.52 + hero * (0.25 + wave * 0.15));
    document.body.style.setProperty("--hp", hero.toFixed(3));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
  addEventListener("resize", tick);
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
