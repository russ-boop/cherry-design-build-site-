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
