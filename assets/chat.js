/* Website chat assistant (talks to /api/chat). Stays hidden until the server says chat is switched on. */
(() => {
  if (document.querySelector(".cbot-btn") || location.pathname.startsWith("/owner")) return;
  const KEY = "cdb_chat";
  const GREETING = "Hi, I'm the Cherry Design & Build assistant. Thinking about an extension, a loft or something else? Ask me anything, or I can point you to the right page.";
  const STARTERS = ["How much will my extension cost?", "Do I need planning permission?", "Tell me about loft conversions", "How does the free call work?"];

  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch { history = []; }
  let sid = "";
  try { sid = sessionStorage.getItem(KEY + "_id") || (crypto.randomUUID ? crypto.randomUUID() : ""); sessionStorage.setItem(KEY + "_id", sid); } catch {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(history.slice(-16))); } catch {} };

  fetch("/api/chat", { cache: "no-store" }).then(r => r.json()).then(d => { if (d && d.enabled) build(); }).catch(() => {});

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* safe formatting: our own links, **bold** and bullet lines; everything else stays plain text */
  function render(text, box) {
    text.split(/\n+/).forEach(line => {
      const bullet = /^\s*[-*•]\s+/.test(line);
      const p = el(bullet ? "li" : "p");
      const parts = line.replace(/^\s*[-*•]\s+/, "").split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/);
      parts.forEach(part => {
        const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (link) {
          const href = link[2];
          const ok = (/^\/[\w\-\/#?=.]*$/.test(href) && !href.startsWith("//")) || /^tel:\+?\d+$/.test(href) || /^https:\/\/wa\.me\//.test(href);
          if (ok) { const a = el("a", null, link[1]); a.href = href; if (href.startsWith("https://")) { a.target = "_blank"; a.rel = "noopener"; } p.appendChild(a); }
          else p.appendChild(document.createTextNode(link[1]));
        } else if (bold) p.appendChild(el("strong", null, bold[1]));
        else if (part) p.appendChild(document.createTextNode(part));
      });
      if (bullet) {
        let ul = box.lastElementChild;
        if (!ul || ul.tagName !== "UL") { ul = el("ul"); box.appendChild(ul); }
        ul.appendChild(p);
      } else box.appendChild(p);
    });
  }

  function build() {
    const btn = el("button", "cbot-btn");
    btn.type = "button";
    btn.setAttribute("aria-label", "Open chat: ask us a question");
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 6.5a1.5 1.5 0 1 0 0 .01zm5 0a1.5 1.5 0 1 0 0 .01zm5 0a1.5 1.5 0 1 0 0 .01z"/></svg><span>Ask a question</span>';

    const panel = el("div", "cbot");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Chat with Cherry Design & Build");
    panel.hidden = true;
    const head = el("div", "cbot-head");
    const title = el("div", "cbot-title");
    title.append(el("strong", null, "Cherry Design & Build"), el("span", null, "Quick answers · replies in seconds"));
    const close = el("button", "cbot-x", "×"); close.type = "button"; close.setAttribute("aria-label", "Close chat");
    head.append(title, close);
    const log = el("div", "cbot-log"); log.setAttribute("aria-live", "polite");
    const chips = el("div", "cbot-chips");
    const form = el("form", "cbot-form");
    const input = el("input"); input.type = "text"; input.maxLength = 600; input.placeholder = "Type your question…"; input.setAttribute("aria-label", "Your question"); input.autocomplete = "off";
    const send = el("button", "cbot-send", "Send"); send.type = "submit";
    form.append(input, send);
    const foot = el("div", "cbot-foot");
    foot.innerHTML = 'Please don\'t type personal details in the chat. Ready to talk? ';
    const leave = el("button", "cbot-leave", "Leave your details"); leave.type = "button";
    foot.appendChild(leave);
    panel.append(head, log, chips, form, foot);
    document.body.append(btn, panel);

    const bubble = (role, text) => {
      const b = el("div", "cbot-msg " + (role === "user" ? "me" : "bot"));
      if (role === "user") b.textContent = text; else render(text, b);
      log.appendChild(b); log.scrollTop = log.scrollHeight; return b;
    };
    bubble("assistant", GREETING);
    history.forEach(m => bubble(m.role, m.content));
    const showChips = () => {
      chips.innerHTML = "";
      if (history.length) return;
      STARTERS.forEach(s => { const c = el("button", "cbot-chip", s); c.type = "button"; c.onclick = () => ask(s); chips.appendChild(c); });
    };
    showChips();

    let busy = false;
    async function ask(text) {
      text = text.trim(); if (!text || busy) return;
      busy = true; send.disabled = true; chips.innerHTML = "";
      history.push({ role: "user", content: text }); save(); bubble("user", text); input.value = "";
      const typing = el("div", "cbot-msg bot cbot-typing"); typing.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(typing); log.scrollTop = log.scrollHeight;
      let reply;
      try {
        const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history, page: location.pathname, sid }) });
        const d = await r.json(); reply = d.reply;
      } catch {}
      typing.remove();
      reply = reply || "Sorry, I can't answer right now. You can [book a free call](/contact/) or ring Russ on 07488 557750.";
      history.push({ role: "assistant", content: reply }); save(); bubble("assistant", reply);
      if (/free call|book|call you|ring russ|get in touch/i.test(reply) && !log.querySelector(".cbot-lead")) {
        const c = el("button", "cbot-chip cbot-cta", "Leave my details for a call back"); c.type = "button";
        c.onclick = () => { c.remove(); showLeadForm(); };
        log.appendChild(c); log.scrollTop = log.scrollHeight;
      }
      busy = false; send.disabled = false; input.focus();
    }
    form.addEventListener("submit", e => { e.preventDefault(); ask(input.value); });

    /* lead form inside the chat: goes straight to /api/enquiry (lead tracker + email to Russ), never to the AI */
    const PROJECTS = ["Extension", "Loft conversion", "Garage conversion", "Garden room", "Refurbishment", "Planning drawings / Principal Designer", "HMO or development", "Something else"];
    function showLeadForm() {
      if (log.querySelector(".cbot-lead")) { log.querySelector(".cbot-lead input").focus(); return; }
      const f = el("form", "cbot-msg bot cbot-lead");
      f.appendChild(el("p", null, "Leave your details and Russ will call you back, usually within one working day."));
      const field = (name, label, type, auto, req) => { const i = el("input"); i.name = name; i.type = type; i.placeholder = label; i.setAttribute("aria-label", label); i.autocomplete = auto; if (req) i.required = true; f.appendChild(i); return i; };
      const nm = field("name", "Your name", "text", "name", true);
      field("phone", "Phone number", "tel", "tel", false);
      field("email", "Email (optional)", "email", "email", false);
      field("postcode", "Postcode", "text", "postal-code", false);
      const sel = el("select"); sel.name = "project"; sel.setAttribute("aria-label", "Project");
      PROJECTS.forEach(p => { const o = el("option", null, p); sel.appendChild(o); }); f.appendChild(sel);
      const hp = el("input"); hp.name = "company"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.className = "cbot-hp"; hp.setAttribute("aria-hidden", "true"); f.appendChild(hp);
      const go = el("button", "cbot-send", "Send to Russ"); go.type = "submit"; f.appendChild(go);
      const note = el("p", "cbot-small"); note.innerHTML = 'We only use these to reply to you. <a href="/privacy/">Privacy</a>'; f.appendChild(note);
      f.addEventListener("submit", async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(f).entries());
        if (!d.phone && !d.email) { note.textContent = "Please add a phone number or email so Russ can reach you."; return; }
        const asked = history.filter(m => m.role === "user").map(m => "- " + m.content).join("\n").slice(0, 3000);
        go.disabled = true; go.textContent = "Sending…";
        try {
          const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...d, form: "chat", page: location.pathname, message: asked ? "Asked in the website chat:\n" + asked : "Left details from the website chat." }) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.error || "failed");
          f.replaceWith(Object.assign(el("div", "cbot-msg bot"), { textContent: "Thanks " + String(d.name).split(" ")[0] + ", that's with Russ now. He'll be in touch soon." }));
          history.push({ role: "assistant", content: "Thanks, your details are with Russ and he'll be in touch soon." }); save();
        } catch (err) {
          go.disabled = false; go.textContent = "Send to Russ";
          note.textContent = (err && err.message && err.message !== "failed") ? err.message : "That didn't send. Please ring Russ on 07488 557750.";
        }
      });
      log.appendChild(f); log.scrollTop = log.scrollHeight; nm.focus();
    }
    leave.addEventListener("click", showLeadForm);

    const open = v => { panel.hidden = !v; btn.classList.toggle("on", v); document.body.classList.toggle("cbot-open", v); if (v) { input.focus(); log.scrollTop = log.scrollHeight; } };
    btn.addEventListener("click", () => open(panel.hidden));
    close.addEventListener("click", () => { open(false); btn.focus(); });
    addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { open(false); btn.focus(); } });
  }
})();
