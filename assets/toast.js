/* "Price your build" pop-up: slides in once per visit, links to the calculator */
(() => {
  let seen = false; try { seen = sessionStorage.getItem("cdbToast") === "1"; } catch (e) {}
  const onHome = location.pathname === "/" || location.pathname === "/index.html";
  if (seen || onHome || document.getElementById("calc") || document.getElementById("cform")) return;   // pages with the calculator or contact form on them don't need it, and the homepage has the calculator right there; keep it clean
  const el = document.createElement("aside");
  el.className = "toast"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Free online price");
  el.innerHTML = `<button class="tx" aria-label="Close">×</button>
    <p class="tk">Free · 30 seconds</p>
    <p class="tt">Design and cost your whole build right now</p>
    <p class="ts">Pick your extension or loft, see it drawn live and get a rough price.</p>
    <a class="btn" href="${onHome ? "#price" : "/#price"}">Price my build</a>`;
  const close = () => { el.classList.remove("on"); try { sessionStorage.setItem("cdbToast", "1"); } catch (e) {} };
  el.querySelector(".tx").addEventListener("click", close);
  el.querySelector(".btn").addEventListener("click", close);
  document.body.appendChild(el);
  let shown = false;
  const show = () => { if (shown) return; shown = true; el.classList.add("on"); };
  // on the homepage wait until the intro film has finished, so it never covers it
  const stage = document.getElementById("stage");
  const ready = () => !stage || scrollY > stage.offsetHeight - innerHeight * 0.2;
  setTimeout(() => { if (ready()) show(); }, onHome ? 8000 : 4000);
  addEventListener("scroll", () => { if (ready() && scrollY > (stage ? stage.offsetHeight + innerHeight * 0.3 : innerHeight * 0.9)) show(); }, { passive: true });
  // hide once they reach the calculator
  const calc = document.getElementById("price");
  if (calc && "IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && shown) close(); })).observe(calc);
})();
