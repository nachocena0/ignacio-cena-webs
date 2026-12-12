(function () {
  "use strict";

  const data = window.__BRAND__ || {};
  const $ = (sel, scope) => (scope || document).querySelector(sel);
  const $$ = (sel, scope) => Array.from((scope || document).querySelectorAll(sel));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const fmt = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
  const money = (n) => "$" + fmt.format(Math.round(n));

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* ---------- Nav: fondo al hacer scroll ---------- */
  function initNav() {
    const nav = $("[data-nav]");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Menú en celular ---------- */
  function initBurger() {
    const nav = $("[data-nav]");
    const btn = $("[data-burger]");
    if (!nav || !btn) return;
    const close = () => { nav.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".mobile-menu a", nav).forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ---------- Hero: gradiente que sigue al mouse ---------- */
  function initMouseGradient() {
    const el = $("[data-mouse-gradient]");
    if (!el || !fineHover) return;
    const hero = el.parentElement;
    let tx = 70, ty = 35, x = 70, y = 35, raf = 0, running = false;

    function loop() {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      el.style.setProperty("--mx", x.toFixed(2) + "%");
      el.style.setProperty("--my", y.toFixed(2) + "%");
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) {
        raf = requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }
    function kick() {
      if (!running) { running = true; raf = requestAnimationFrame(loop); }
    }
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 100;
      ty = ((e.clientY - r.top) / r.height) * 100;
      kick();
    });
  }

  /* ---------- Reveals al entrar en pantalla ---------- */
  function initReveals() {
    const items = $$(".reveal");
    if (!items.length) return;
    const show = (el) => el.classList.add("is-in");
    if (!("IntersectionObserver" in window)) { items.forEach(show); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -5% 0px" });
    items.forEach((el) => io.observe(el));
    // Red de seguridad: nada queda oculto
    setTimeout(() => items.forEach(show), 6000);
  }

  /* ---------- Títulos: brillo que los recorre al aparecer y al pasar el mouse ---------- */
  function initHeadings() {
    const heads = $$(".huge");
    if (!heads.length) return;
    const light = (el) => { el.classList.remove("is-lit"); void el.offsetWidth; el.classList.add("is-lit"); };
    if (!reduced && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { setTimeout(() => light(en.target), 350); io.unobserve(en.target); }
        });
      }, { threshold: 0.6 });
      heads.forEach((h) => io.observe(h));
    }
    if (fineHover && !reduced) {
      heads.forEach((h) => {
        let last = 0;
        h.addEventListener("mouseover", (e) => {
          if (e.relatedTarget && h.contains(e.relatedTarget)) return;
          const now = Date.now();
          if (now - last < 1200) return;
          last = now;
          light(h);
        });
      });
    }
  }

  /* ---------- Puntero propio: punto + anillo (solo con mouse) ---------- */
  function initCursor() {
    if (!fineHover) return;
    const root = document.documentElement;
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot"; ring.className = "cursor-ring";
    dot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = "<span>Ver demo</span>";
    document.body.append(dot, ring);
    root.classList.add("has-cursor");
    let mx = -100, my = -100, rx = -100, ry = -100, raf = 0, shown = false;
    const HOVER = "a, button, summary, label, [role='button'], input[type='range'], .work-head";
    const TEXT = "input:not([type='range']):not([type='radio']), textarea, select";
    function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      raf = (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) ? requestAnimationFrame(loop) : 0;
    }
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; rx = mx; ry = my; root.classList.add("cursor-on"); }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener("mouseover", (e) => {
      const t = e.target;
      root.classList.toggle("cursor-view", !!t.closest(".shot"));
      root.classList.toggle("cursor-text", !!t.closest(TEXT));
      root.classList.toggle("cursor-hover", !t.closest(".shot") && !!t.closest(HOVER));
    });
    document.addEventListener("mouseleave", () => root.classList.remove("cursor-on"));
    document.addEventListener("mouseenter", () => { if (shown) root.classList.add("cursor-on"); });
    document.addEventListener("mousedown", () => root.classList.add("cursor-down"));
    document.addEventListener("mouseup", () => root.classList.remove("cursor-down"));
  }

  /* ---------- Botones magnéticos (se acercan un poco al mouse) ---------- */
  function initMagnetic() {
    if (!fineHover || reduced) return;
    $$(".btn-accent, .btn-ghost, .btn-small, .wa-float").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.28;
        b.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- Tarjetas con luz que sigue al mouse ---------- */
  function initSpotlight() {
    if (!fineHover) return;
    $$(".plan, .includes-grid li, .calc-card, .monthly, .demo-tips, .trust .step").forEach((c) => {
      c.setAttribute("data-spot", "");
      c.addEventListener("mousemove", (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--sx", (e.clientX - r.left) + "px");
        c.style.setProperty("--sy", (e.clientY - r.top) + "px");
      });
    });
  }

  /* ---------- Acordeón de conceptos ---------- */
  function initAccordion() {
    const rows = $$(".work-row");
    rows.forEach((row, i) => {
      const btn = $(".work-head", row);
      if (!btn) return;
      btn.addEventListener("click", () => {
        const open = !row.classList.contains("is-open");
        rows.forEach((r) => {
          r.classList.remove("is-open");
          const b = $(".work-head", r);
          if (b) b.setAttribute("aria-expanded", "false");
        });
        if (open) {
          row.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
      if (i === 0) { row.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); }
    });
  }

  /* ---------- Números que cuentan ---------- */
  function initCountUp() {
    const nums = $$("[data-count]");
    if (!nums.length || !("IntersectionObserver" in window)) return;
    const run = (el) => {
      const end = parseFloat(el.getAttribute("data-count")) || 0;
      if (end <= 1) return;
      const t0 = performance.now(), dur = 1200;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(end * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = "0";
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.05 });
    nums.forEach((n) => io.observe(n));
  }

  /* ---------- Calculadora ----------
     ingreso extra = ganancia por cliente × clientes nuevos por mes
     neto mensual  = ingreso extra − mensual del plan
     recupero      = inversión inicial ÷ neto mensual (redondeado hacia arriba)
     Si el neto no es positivo, no hay recupero y se avisa. */
  function initCalc() {
    const form = $("[data-calc]");
    if (!form || !data.plans) return;
    const valor = form.elements.valor;
    const clientes = form.elements.clientes;
    const out = form.elements.clientesOut;
    const extraEl = $("[data-out='extra']", form);
    const netoEl = $("[data-out='neto']", form);
    const mesesEl = $("[data-out='meses']", form);
    const detalleEl = $("[data-out='detalle']", form);

    function update() {
      const v = Math.max(0, parseFloat(valor.value) || 0);
      const c = Math.min(20, Math.max(1, parseInt(clientes.value, 10) || 1));
      const checked = form.querySelector("input[name='plan']:checked");
      const plan = data.plans[checked ? checked.value : "profesional"];
      const extra = v * c;
      const neto = extra - plan.monthly;

      if (out) out.value = String(c);
      clientes.style.setProperty("--fill", ((c - 1) / 19 * 100).toFixed(1) + "%");
      extraEl.textContent = money(extra);
      netoEl.textContent = (neto < 0 ? "−" : "") + money(Math.abs(neto));

      const base = "Plan " + plan.name + ": " + money(plan.price) + " de inversión inicial y " + money(plan.monthly) + " por mes.";
      if (neto <= 0) {
        mesesEl.textContent = "—";
        detalleEl.textContent = base + " Con estos números el ingreso extra no cubre el mensual, así que la inversión no se recupera. Probá con otros valores.";
        return;
      }
      const meses = Math.ceil(plan.price / neto);
      mesesEl.textContent = meses === 1 ? "1 mes" : meses + " meses";
      detalleEl.textContent = base + " Recupero = inversión inicial ÷ (ingreso extra − mensual).";
    }

    form.addEventListener("input", update);
    form.addEventListener("change", update);
    update();
  }

  /* ---------- Formulario de contacto: arma el mensaje y abre WhatsApp ---------- */
  function initContactForm() {
    const form = $("[data-contact]");
    if (!form || !data.contact) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = (n) => ((form.elements[n] && form.elements[n].value) || "").trim();
      const nec = form.querySelector("input[name='necesidad']:checked");
      const lines = [data.contact.waMessage];
      if (val("nombre")) lines.push("Nombre: " + val("nombre"));
      if (val("rubro")) lines.push("Rubro: " + val("rubro"));
      if (nec) lines.push("Necesito: " + nec.value);
      if (val("whatsapp")) lines.push("Mi WhatsApp: " + val("whatsapp"));
      const url = "https://wa.me/" + data.contact.whatsapp + "?text=" + encodeURIComponent(lines.join("\n"));
      const win = window.open(url, "_blank", "noopener");
      if (!win) window.location.href = url;
    });
  }

  /* ---------- Secciones que aparecen al entrar en pantalla ---------- */
  function initScenes() {
    const secs = $$("main > section").filter((s) => !s.classList.contains("hero") && !s.classList.contains("story"));
    if (!secs.length) return;
    secs.forEach((s) => {
      s.classList.add("scene");
      const c = $(".container", s);
      if (c) Array.from(c.children).forEach((el, i) => el.style.setProperty("--i", String(Math.min(i, 6))));
    });
    if (!("IntersectionObserver" in window)) { secs.forEach((s) => s.classList.add("in-view")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in-view"); io.unobserve(en.target); }
      });
    }, { threshold: 0, rootMargin: "0px 0px -15% 0px" });
    secs.forEach((s) => io.observe(s));
  }

  /* ---------- Brillo de fondo según la sección + menú con sección activa ---------- */
  const GLOW = { orange: "rgba(255,106,26,.16)", blue: "rgba(55,129,250,.16)", green: "rgba(37,211,102,.14)", none: "rgba(255,106,26,0)" };
  let storyColor = null;
  function setGlow(name) {
    const amb = $(".ambient");
    if (amb) amb.style.setProperty("--glow", GLOW[name] || GLOW.none);
  }
  function initSpyAndGlow() {
    const secs = $$("main > section");
    const links = $$(".nav-links a, .mobile-menu a");
    function onScroll() {
      const mid = window.innerHeight * 0.45;
      let current = null;
      for (const s of secs) {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) { current = s; break; }
      }
      if (!current) return;
      if (current.classList.contains("story")) {
        setGlow(storyColor || "orange");
      } else {
        setGlow(current.getAttribute("data-glow") || "none");
      }
      const id = current.id;
      links.forEach((a) => a.classList.toggle("is-active", !!id && a.getAttribute("href") === "#" + id));
    }
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; onScroll(); });
    }, { passive: true });
    onScroll();
    window.__onScrollSpy = onScroll;
  }

  /* ---------- Escena fija: cambia pantalla, número y texto al bajar ---------- */
  function initStory() {
    const story = $(".story");
    if (!story) return;
    const n = parseInt(story.getAttribute("data-steps"), 10) || 4;
    story.style.setProperty("--n", String(n));
    const parts = $$("[data-step]", story);
    let active = -1;
    function update() {
      const r = story.getBoundingClientRect();
      const total = story.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      const step = Math.min(n - 1, Math.floor(p * n));
      if (step === active) return;
      active = step;
      parts.forEach((el) => el.classList.toggle("is-active", el.getAttribute("data-step") === String(step)));
      const num = $(".story-num[data-step='" + step + "']", story);
      storyColor = num ? num.getAttribute("data-color") : "orange";
      if (window.__onScrollSpy) window.__onScrollSpy();
    }
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; update(); });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function boot() {
    safe(initNav, "initNav");
    safe(initBurger, "initBurger");
    safe(initMouseGradient, "initMouseGradient");
    safe(initReveals, "initReveals");
    safe(initHeadings, "initHeadings");
    safe(initCursor, "initCursor");
    safe(initMagnetic, "initMagnetic");
    safe(initSpotlight, "initSpotlight");
    safe(initAccordion, "initAccordion");
    if (!reduced) safe(initCountUp, "initCountUp");
    safe(initCalc, "initCalc");
    safe(initContactForm, "initContactForm");
    safe(initStory, "initStory");
    safe(initScenes, "initScenes");
    safe(initSpyAndGlow, "initSpyAndGlow");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
