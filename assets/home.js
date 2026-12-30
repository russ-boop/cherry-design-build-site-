/* Homepage — JM-style: one video fixed behind the whole page, scrubbed by page scroll,
   with the light gently dimming and lifting as you go down. */
(() => {
  const v = document.getElementById("bgv"), veil = document.getElementById("veil"), caps = document.getElementById("caps");
  /* Phones get their own fast vertical edit that just plays on a loop (old house → build → finished).
     Laptops get the scroll-driven intro below. */
  /* Every screen: land straight on the hero with the before/after films playing behind it.
     Render-to-real film (30 Dec 2026): each 3D sits where the real photo was taken and turns into it. */
  const phone = matchMedia("(max-width: 760px)").matches;
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
  document.body.classList.add("phone-film");
  // the still frame (CSS background) shows instantly; the film is fetched once the page has finished loading
  const startFilm = () => { if (v.src) return; v.preload = "auto"; v.src = phone ? "/assets/video/real-phone.mp4?v=20261230" : "/assets/video/real-wide.mp4?v=20261230"; v.loop = true; go(); };
  if (document.readyState === "complete") setTimeout(startFilm, 300); else addEventListener("load", () => setTimeout(startFilm, 300));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const go = () => { if (reduce || renderOn) return; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  v.addEventListener("canplay", go);
  v.addEventListener("playing", () => v.classList.add("on"));
  ["touchstart", "scroll", "pointermove"].forEach(e => addEventListener(e, () => { if (v.paused) go(); }, { passive: true, once: true }));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); });
  const rview = document.getElementById("rview"), rvid = document.getElementById("rvid");
  let renderOn = false;
  const shade = () => {
    const hero = Math.min(1, scrollY / (innerHeight * .8));
    let dim = .42 + hero * .3;
    if (renderOn) {   // clear while the gap above the calculator is on screen, dim again behind the panels
      const away = Math.abs(document.getElementById("calcwrap").getBoundingClientRect().top - 70);
      dim = .1 + .58 * Math.min(1, Math.max(0, away - 60) / 220);
    }
    veil.style.opacity = String(dim);
    document.body.style.setProperty("--hp", hero.toFixed(3));
  };
  addEventListener("scroll", shade, { passive: true }); shade();

  /* Calculator: hidden until a project is picked */
  const wrap = document.getElementById("calcwrap");
  const other = document.getElementById("otherwrap");
  document.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", e => {
    e.preventDefault();   // "Something else" is a link to the contact page when scripts are off
    document.querySelectorAll("[data-pick]").forEach(x => { if (x.tagName === "BUTTON") x.setAttribute("aria-pressed", x === b); else x.classList.toggle("on", x === b); });
    const isOther = b.dataset.pick === "other";
    const seg = document.querySelector(`.seg[data-key="project"] button[data-v="${b.dataset.pick}"]`);
    if (seg) seg.click();
    wrap.hidden = isOther; other.hidden = !isOther;
    pickRender(b.dataset.pick);
    const box = isOther ? other : wrap;
    setTimeout(() => box.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 60);
  }));

  /* 3D render behind the calculator: matches the pick. The still shows first; the short loop is only
     fetched after a pick, and not at all with reduced motion or data saver on. */
  const clips = { ext: "rear", loft: "loft", garden: "garden" }, saver = !!(navigator.connection && navigator.connection.saveData);
  let clip = "", inCalc = false;
  const playRender = () => { if (renderOn && rvid.src && !document.hidden) { const p = rvid.play(); if (p && p.catch) p.catch(() => {}); } };
  const showRender = () => {
    renderOn = !!clip && inCalc && !wrap.hidden;
    rview.classList.toggle("on", renderOn); document.body.classList.toggle("render-on", renderOn);
    if (renderOn) { v.pause(); playRender(); } else { rvid.pause(); go(); }
    shade();
  };
  const pickRender = pick => {
    if (!clips[pick]) { clip = ""; return showRender(); }
    if (clip === clips[pick]) return;
    clip = clips[pick];
    const f = `/assets/video/calc-${clip}-${phone ? "phone" : "wide"}`;
    rview.dataset.clip = clip;
    rview.style.backgroundImage = `url("${f}.jpg?v=20261230")`;
    rvid.classList.remove("on"); rvid.removeAttribute("src");
    if (!reduce && !saver) { rvid.muted = true; rvid.src = f + ".mp4?v=20261230"; }
    showRender();
  };
  rvid.addEventListener("playing", () => rvid.classList.add("on"));
  document.addEventListener("visibilitychange", playRender);
  if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { inCalc = en.isIntersecting; showRender(); }, { rootMargin: "-30% 0px -30% 0px" }).observe(wrap);

  /* "Something else": short form for jobs the calculator can't price */
  const of = document.getElementById("oform"), oErr = document.getElementById("oErr");
  const say = (n, msg) => { of.querySelector(`[data-err="${n}"]`).textContent = msg; of.querySelectorAll(`[name="${n}"]`).forEach(x => msg ? x.setAttribute("aria-invalid", "true") : x.removeAttribute("aria-invalid")); };
  const check = {
    project: () => of.querySelector("[name=project]:checked") ? "" : "Please pick one. Not sure yet is fine.",
    postcode: () => /^[A-Z]{1,2}\d[A-Z\d]?(\s*\d[A-Z]{2})?$/i.test(of.postcode.value.trim()) ? "" : "Please check the postcode, like BS7 8AA.",
    name: () => of.elements.name.value.trim() ? "" : "Please fill in your name.",
    contact: () => of.contact.value.trim() && of.contact.checkValidity() ? "" : "Please give a phone number or an email address."
  };
  of.addEventListener("input", e => { const n = e.target.name; if (check[n] && e.target.getAttribute("aria-invalid") && !check[n]()) say(n, ""); });
  of.addEventListener("submit", e => {
    e.preventDefault();
    const btn = of.querySelector("button[type=submit]"); if (btn.disabled) return;
    let bad = null;
    Object.keys(check).forEach(n => { const msg = check[n](); say(n, msg); if (msg && !bad) bad = of.querySelector(`[name="${n}"]`); });
    oErr.textContent = "";
    if (bad) { bad.focus(); return; }
    btn.disabled = true; const label = btn.textContent; btn.textContent = "Sending…";
    fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(of))) })
      .then(r => r.json().then(d => { if (!r.ok) throw Object.assign(new Error(d.error), { known: true }); }))
      .then(() => {
        const first = of.elements.name.value.trim().split(/\s+/)[0], d = document.createElement("div");
        d.className = "cform panel sent"; d.setAttribute("role", "status"); d.tabIndex = -1;
        const h = document.createElement("h2"); h.textContent = `Thanks ${first}, Russ has your details`;
        const p = document.createElement("p"); p.innerHTML = 'He\'ll get back to you within one working day. If it\'s urgent, ring <a href="tel:+447488557750">07488 557750</a>.';
        d.append(h, p); of.replaceWith(d); d.focus({ preventScroll: true }); other.scrollIntoView({ block: "start" });
      })
      .catch(x => { oErr.textContent = x.known && x.message ? x.message : "That didn't send. Please try again, or call 07488 557750."; btn.disabled = false; btn.textContent = label; });
  });
  if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => document.body.classList.toggle("other-on", en.isIntersecting), { rootMargin: "-25% 0px -25% 0px" }).observe(of);
  /* links that open the right tool: /#price-ext, /#price-loft, /#price-other (add ?utm_source=... before the # as usual) */
  const fromHash = () => { const m = /^#price-(\w+)$/.exec(location.hash), t = m && document.querySelector(`[data-pick="${m[1]}"]`); if (t) t.click(); return !!t; };
  if (fromHash()) addEventListener("load", () => setTimeout(() => { const box = wrap.hidden ? other : wrap; if (Math.abs(box.getBoundingClientRect().top - 80) > 40 && !document.activeElement.closest("#calc, #oform")) box.scrollIntoView({ block: "start" }); }, 900));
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
