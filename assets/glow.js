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
