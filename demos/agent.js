/* Agente de IA simulado para las demos.
   No usa ninguna API: responde con reglas y la información de cada negocio (window.__AGENT__).
   En una web real, el agente usa un modelo de IA con la información del negocio. */
(function () {
  "use strict";
  const cfg = window.__AGENT__;
  if (!cfg) return;
  const preview = /[?&]preview=1\b/.test(location.search);
  const autoOpen = /[?&]agente=1\b/.test(location.search);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  function build() {
    const root = el("div", "ag");
    root.innerHTML =
      '<button class="ag-launch" type="button" aria-expanded="false" aria-controls="ag-panel">' +
        '<span class="ag-dot" aria-hidden="true"></span><span class="ag-launch-t"><b>Asistente con IA</b><small>Probalo: preguntale algo</small></span>' +
      '</button>' +
      '<section class="ag-panel" id="ag-panel" role="dialog" aria-label="Asistente con IA" hidden>' +
        '<header class="ag-head"><span class="ag-av" aria-hidden="true"></span><div><b></b><small>Asistente con IA · responde al instante</small></div>' +
        '<button class="ag-x" type="button" aria-label="Cerrar asistente">×</button></header>' +
        '<div class="ag-log" aria-live="polite"></div>' +
        '<div class="ag-chips"></div>' +
        '<form class="ag-form"><input class="ag-in" type="text" autocomplete="off" aria-label="Escribí tu mensaje" placeholder="Escribí tu consulta…"><button type="submit" aria-label="Enviar">➤</button></form>' +
        '<p class="ag-note">Demo: respuestas simuladas. El agente real usa IA con la información de tu negocio.</p>' +
      '</section>';
    document.body.appendChild(root);
    return root;
  }

  function init() {
    const root = build();
    const launch = root.querySelector(".ag-launch");
    const panel = root.querySelector(".ag-panel");
    const log = root.querySelector(".ag-log");
    const chips = root.querySelector(".ag-chips");
    const form = root.querySelector(".ag-form");
    const input = root.querySelector(".ag-in");
    root.querySelector(".ag-av").textContent = cfg.initials;
    root.querySelector(".ag-head b").textContent = cfg.name;
    let started = false, flow = null, busy = false;

    function scroll() { log.scrollTop = log.scrollHeight; }
    function add(text, who) { const p = el("p", "ag-msg ag-" + who, text); log.appendChild(p); scroll(); return p; }
    function setChips(list) {
      chips.textContent = "";
      (list || []).forEach((c) => {
        const b = el("button", "ag-chip", c); b.type = "button";
        b.addEventListener("click", () => send(c));
        chips.appendChild(b);
      });
    }
    function bot(text, nextChips) {
      busy = true;
      const t = el("p", "ag-msg ag-bot ag-typing"); t.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(t); scroll();
      setChips([]);
      setTimeout(() => { t.remove(); add(text, "bot"); setChips(nextChips || cfg.chips); busy = false; }, Math.min(1400, 500 + text.length * 8));
    }
    function open(v) {
      panel.hidden = !v; root.classList.toggle("is-open", v);
      launch.setAttribute("aria-expanded", v ? "true" : "false");
      if (v && !started) { started = true; bot(cfg.greeting); }
      if (v && matchMedia("(pointer: fine)").matches) setTimeout(() => input.focus(), 50);
    }

    function reply(raw) {
      const q = norm(raw);
      if (flow) return flowStep(raw);
      if (/turno|reserv|agend|cita|sacar/.test(q)) {
        flow = { step: "svc" };
        return bot(cfg.book.ask, cfg.book.services);
      }
      for (const it of cfg.intents) {
        if (it.k.some((k) => q.includes(k))) return bot(it.a, it.chips);
      }
      if (/hola|buen|que tal/.test(q)) return bot("¡Hola! ¿En qué te puedo ayudar?");
      if (/gracias|genial|perfecto|dale/.test(q)) return bot("¡De nada! Si necesitás algo más, escribime.");
      return bot(cfg.fallback);
    }
    function flowStep(raw) {
      if (flow.step === "svc") { flow.svc = raw; flow.step = "day"; return bot("Perfecto, " + raw.toLowerCase() + ". ¿Qué día te queda mejor?", cfg.book.days); }
      if (flow.step === "day") { flow.day = raw; flow.step = "time"; return bot("Para " + raw.toLowerCase() + " tengo estos horarios libres:", cfg.book.times); }
      if (flow.step === "time") { flow.time = raw; flow.step = "name"; return bot("¡Genial! ¿A nombre de quién lo agendo?", []); }
      if (flow.step === "name") {
        const f = flow; flow = null;
        return bot("Listo, " + raw.trim().split(/\s+/)[0] + ". Te reservé " + f.svc.toLowerCase() + " para " + f.day.toLowerCase() + " a las " + f.time + ". Te mando un recordatorio el día anterior. (Es una demo: no se reservó nada de verdad).");
      }
    }
    function send(text) {
      text = String(text || "").trim();
      if (!text || busy) return;
      add(text, "user"); input.value = "";
      reply(text);
    }

    launch.addEventListener("click", () => open(panel.hidden));
    root.querySelector(".ag-x").addEventListener("click", () => open(false));
    form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) open(false); });
    document.querySelectorAll("[data-agent-open]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); open(true); }));
    if (autoOpen) setTimeout(() => open(true), 600);
  }

  if (preview && !autoOpen) return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
