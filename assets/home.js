/* Homepage — JM-style: one video fixed behind the whole page, scrubbed by page scroll,
   with the light gently dimming and lifting as you go down. */
(() => {
  const v = document.getElementById("bgv"), veil = document.getElementById("veil"), caps = document.getElementById("caps");
  /* Phones get their own fast vertical edit that just plays on a loop (old house → build → finished).
     Laptops get the scroll-driven intro below. */
  const phone = matchMedia("(max-width: 760px)").matches;
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
  if (phone) {
    document.body.classList.add("phone-film");
    v.poster = "/assets/video/flick-m-poster.jpg?v=20261203";
    v.src = "/assets/video/flick-m.mp4?v=20261207b"; v.loop = true; v.autoplay = true;
    const go = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    v.addEventListener("canplay", go); go();
    ["touchstart", "scroll"].forEach(e => addEventListener(e, () => { if (v.paused) go(); }, { passive: true, once: true }));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); });
    const veilPhone = () => {
      const hero = Math.min(1, scrollY / (innerHeight * .8));
      veil.style.opacity = String(.45 + hero * .3);
      document.body.style.setProperty("--hp", hero.toFixed(3));
    };
    addEventListener("scroll", veilPhone, { passive: true }); veilPhone();
  } else {
  v.src = "/assets/video/build.mp4?v=20261207b";
  document.body.classList.add("has-video");
  if (caps) caps.remove();
  /* Intro: the film starts as a centred widescreen panel and plays quickly as you scroll,
     then zooms out to fill the screen and becomes the homepage background.
     After that it loops on its own, and scrolling moves it faster. */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fix = document.querySelector(".bgfix"), stage = document.getElementById("stage");
  const play = () => { if (!reduce) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } };
  let last = scrollY, idle = 0, ticking = false;
  const bgl = document.getElementById("bgl"), LOOP = "/assets/video/loop.mp4?v=20261207";
  let wasInside = null;
  // fetch the background loop quietly once the page has loaded, so it is ready when the visitor scrolls in
  addEventListener("load", () => setTimeout(() => { if (!bgl.src) { bgl.preload = "auto"; bgl.src = LOOP; } }, 1500));
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const tick = () => {
    ticking = false;
    const vw = innerWidth, vh = innerHeight;
    const introLen = Math.max(1, stage.offsetHeight - vh);
    const ip = reduce ? 1 : Math.min(1, Math.max(0, scrollY / introLen));   // 0 → 1 through the intro
    const z = ease(Math.min(1, Math.max(0, (ip - .35) / .65)));              // zoom starts a third of the way in
    // framed panel → full screen
    const W = Math.min(vw * (vw < 760 ? .9 : .72), 1180), H = W * 9 / 16;
    const ix = (vw - W) / 2 * (1 - z), iy = Math.max(0, (vh - H) / 2) * (1 - z), r = 24 * (1 - z);
    fix.style.clipPath = `inset(${iy}px ${ix}px ${iy}px ${ix}px round ${r}px)`;
    // shrink the film so the whole widescreen frame fits the panel, then grow it to fill the screen
    const coverW = Math.max(vw, vh * 16 / 9), fit = W / coverW;
    // size the film box to a true 16:9 that covers the screen, centred, so scaling keeps the whole frame
    v.style.width = coverW + "px"; v.style.height = (coverW * 9 / 16) + "px";
    v.style.transform = `translate(-50%, -50%) scale(${(fit + (1 - fit) * z).toFixed(4)})`;
    fix.style.setProperty("--z", z.toFixed(3));
    document.body.style.setProperty("--ip", ip.toFixed(3));
    document.body.classList.toggle("intro-done", ip >= 1);
    if (v.duration && ip < 1) {                     // entry: scroll plays the Falcondale before → after
      const t = ip * (v.duration - .05);
      if (Math.abs(v.currentTime - t) > .03) { try { v.currentTime = t; } catch (e) {} }
    }
    // once inside, the three before/after films loop gently behind the page
    const inside = ip >= .98;
    if (inside !== wasInside) {
      wasInside = inside;
      document.body.classList.toggle("loop-on", inside);
      if (inside) { if (!bgl.src) bgl.src = LOOP; if (!reduce) { const q = bgl.play(); if (q && q.catch) q.catch(() => {}); } }
      else bgl.pause();
    }
    last = scrollY;
    // lighting: vivid in the panel, darker once it is the background, then a gentle wave
    const max = document.documentElement.scrollHeight - vh;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    const after = Math.min(1, Math.max(0, (scrollY - introLen) / (vh * .8)));
    const wave = (1 - Math.cos(p * Math.PI * 4)) / 2;
    veil.style.opacity = String(.08 + z * .44 + after * (.22 + wave * .12));
    document.body.style.setProperty("--hp", after.toFixed(3));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
  addEventListener("resize", tick);
  v.pause(); v.loop = false; v.autoplay = false; v.removeAttribute("autoplay");
  v.addEventListener("loadedmetadata", tick);
  tick();

  } // end laptop intro

  /* Calculator: hidden until a project is picked */
  const wrap = document.getElementById("calcwrap");
  document.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-pick]").forEach(x => x.setAttribute("aria-pressed", x === b));
    const seg = document.querySelector(`.seg[data-key="project"] button[data-v="${b.dataset.pick}"]`);
    if (seg) seg.click();
    wrap.hidden = false;
    setTimeout(() => wrap.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }));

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
