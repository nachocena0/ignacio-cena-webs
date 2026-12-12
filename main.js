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

  /* ---------- Títulos grandes que se invierten al pasar (también en pantalla táctil) ---------- */
  function initInvert() {
    if (fineHover) return; // en escritorio lo hace el :hover de CSS
    const heads = $$("[data-invert]");
    if (!heads.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.target.classList.toggle("is-inverted", en.isIntersecting));
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
    heads.forEach((h) => io.observe(h));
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

  /* ---------- Calculadora ---------- */
  function initCalc() {
    const form = $("[data-calc]");
    if (!form || !data.plans) return;
    const valor = form.elements.valor;
    const clientes = form.elements.clientes;
    const out = form.elements.clientesOut;
    const extraEl = $("[data-out='extra']", form);
    const mesesEl = $("[data-out='meses']", form);
    const detalleEl = $("[data-out='detalle']", form);

    function update() {
      const v = Math.max(0, parseFloat(valor.value) || 0);
      const c = parseInt(clientes.value, 10) || 0;
      const checked = form.querySelector("input[name='plan']:checked");
      const plan = data.plans[checked ? checked.value : "profesional"];
      const extra = v * c;
      const neto = extra - plan.monthly;

      if (out) out.value = String(c);
      clientes.style.setProperty("--fill", ((c - 1) / 19 * 100).toFixed(1) + "%");
      extraEl.textContent = money(extra);

      if (neto <= 0) {
        mesesEl.textContent = "—";
        detalleEl.textContent = "Con estos números el ingreso extra no cubre el mensual. Probá con otro valor o con otro plan.";
        return;
      }
      const meses = Math.max(1, Math.ceil(plan.price / neto));
      mesesEl.textContent = meses === 1 ? "1 mes" : meses + " meses";
      detalleEl.textContent = "Cuenta el precio del plan " + plan.name + " (" + money(plan.price) + ") y su mensual (" + money(plan.monthly) + ").";
    }

    form.addEventListener("input", update);
    form.addEventListener("change", update);
    update();
  }

  function boot() {
    safe(initNav, "initNav");
    safe(initBurger, "initBurger");
    safe(initMouseGradient, "initMouseGradient");
    safe(initReveals, "initReveals");
    safe(initInvert, "initInvert");
    safe(initAccordion, "initAccordion");
    if (!reduced) safe(initCountUp, "initCountUp");
    safe(initCalc, "initCalc");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
