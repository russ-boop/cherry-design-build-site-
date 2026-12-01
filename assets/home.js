/* Homepage: scroll-driven background video + minimal calculator reveal */
(() => {
  /* ---- Background video, scrubbed by scroll ----
     VIDEO: one MP4 (all clips joined). STAGES: caption + link shown at each point (0–1) of the scroll. */
  const VIDEO = innerWidth < 760 ? "/assets/video/falcondale-m.mp4" : "/assets/video/falcondale.mp4";
  const STAGES = [{at:.35, t:"27 Falcondale Road · two-storey side extension  →", h:"/projects/#falcondale-road"}];
  const stage = document.getElementById("stage"), v = document.getElementById("bgv"), caps = document.getElementById("caps");
  if (VIDEO && v) {
    stage.classList.add("has-video");
    v.src = VIDEO;
    caps.innerHTML = STAGES.map(s => `<li><a href="${s.h}">${s.t}</a></li>`).join("");
    caps.removeAttribute("aria-hidden");
    const items = [...caps.children];
    let target = 0, ticking = false;
    const prog = () => {
      const r = stage.getBoundingClientRect(), span = stage.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
    };
    const tick = () => {
      ticking = false;
      const p = prog();
      if (v.duration) { target = p * (v.duration - 0.05); if (Math.abs(v.currentTime - target) > 0.03) v.currentTime = target; }
      stage.style.setProperty("--p", p.toFixed(3));
      let on = -1; STAGES.forEach((s, i) => { if (p >= s.at) on = i; });
      items.forEach((li, i) => li.classList.toggle("on", i === on));
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
    v.addEventListener("loadedmetadata", tick);
  }

  /* ---- Calculator: hidden until a project is picked ---- */
  const wrap = document.getElementById("calcwrap");
  document.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-pick]").forEach(x => x.setAttribute("aria-pressed", x === b));
    const seg = document.querySelector(`.seg[data-key="project"] button[data-v="${b.dataset.pick}"]`);
    if (seg) seg.click();
    if (wrap.hidden) { wrap.hidden = false; }
    setTimeout(() => wrap.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }));
})();
/* phone: quick-action bar appears after the hero */
(() => {
  const bar = document.getElementById("mbar"), stage = document.getElementById("stage");
  if (!bar || !stage) return;
  const upd = () => bar.classList.toggle("on", scrollY > stage.offsetHeight * 0.55);
  addEventListener("scroll", upd, { passive: true }); upd();
})();
