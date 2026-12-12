(function () {
  "use strict";

  const data = window.__BRAND__ || {};
  const $ = (sel, scope) => (scope || document).querySelector(sel);
  const $$ = (sel, scope) => Array.from((scope || document).querySelectorAll(sel));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const fmt = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
  const money = (n) => "$" + fmt.format(Math.round(n));
  const hasIO = "IntersectionObserver" in window;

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
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };
    btn.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    $$(".mobile-menu a", nav).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); btn.focus(); } });
    document.addEventListener("click", (e) => { if (nav.classList.contains("is-open") && !nav.contains(e.target)) setOpen(false); });
    window.addEventListener("resize", () => { if (window.innerWidth >= 1040) setOpen(false); });
  }

  /* ---------- Título del hero: aparece palabra por palabra ---------- */
  function initSplit() {
    $$("[data-split]").forEach((el) => {
      let i = 0;
      const frag = document.createDocumentFragment();
      const addWord = (word, cls) => {
        const w = document.createElement("span");
        w.className = "w";
        const s = document.createElement("span");
        if (cls) s.className = cls;
        s.textContent = word;
        s.style.setProperty("--i", String(i++));
        w.appendChild(s);
        frag.appendChild(w);
        frag.appendChild(document.createTextNode(" "));
      };
      Array.from(el.childNodes).forEach((node) => {
        const text = node.textContent || "";
        const cls = node.nodeType === 1 ? node.className : "";
        text.split(/\s+/).filter(Boolean).forEach((word) => addWord(word, cls));
      });
      el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
      el.textContent = "";
      el.appendChild(frag);
      Array.from(el.children).forEach((c) => c.setAttribute("aria-hidden", "true"));
    });
  }

  /* ---------- Hero: luz que sigue al mouse ---------- */
  function initMouseLight() {
    const el = $("[data-mouse-light]");
    if (!el || !fineHover || reduced) return;
    const hero = el.closest(".hero");
    let tx = 72, ty = 30, x = 72, y = 30, running = false;
    function loop() {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      el.style.setProperty("--mx", x.toFixed(2) + "%");
      el.style.setProperty("--my", y.toFixed(2) + "%");
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) requestAnimationFrame(loop);
      else running = false;
    }
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 100;
      ty = ((e.clientY - r.top) / r.height) * 100;
      if (!running) { running = true; requestAnimationFrame(loop); }
    });
  }

  /* ---------- Hero: el celular muestra las tres demos ---------- */
  function initHeroScreens() {
    const wrap = $("[data-hv-screens]");
    if (!wrap) return;
    const screens = $$(".hv-screen", wrap);
    const url = $("[data-hv-url]");
    if (screens.length < 2 || reduced) return;
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      screens[i].classList.remove("is-active");
      i = (i + 1) % screens.length;
      screens[i].classList.add("is-active");
      if (url) {
        url.style.opacity = "0";
        setTimeout(() => { url.textContent = screens[i].getAttribute("data-url") || ""; url.style.opacity = "1"; }, 250);
      }
    }, 3800);
  }

  /* ---------- Aparición al entrar en pantalla (con escalonado) ---------- */
  function initReveals() {
    const items = $$(".reveal");
    if (!items.length) return;
    // Escalonado entre hermanos
    const groups = new Map();
    items.forEach((el) => {
      const p = el.parentElement;
      if (!groups.has(p)) groups.set(p, []);
      groups.get(p).push(el);
    });
    groups.forEach((list) => list.forEach((el, idx) => el.style.setProperty("--d", Math.min(idx * 0.07, 0.42).toFixed(2) + "s")));

    const show = (el) => el.classList.add("is-in");
    if (!hasIO || reduced) { items.forEach(show); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => io.observe(el));
    // Red de seguridad: nada queda oculto
    setTimeout(() => items.forEach(show), 7000);
  }

  /* ---------- Menú: indicador de sección activa + brillo de fondo ---------- */
  const GLOW = { orange: "rgba(255,107,44,.12)", none: "rgba(255,107,44,.04)" };
  function initSpy() {
    const secs = $$("main > section[id]");
    const wrap = $("[data-navlinks]");
    const indicator = wrap ? $(".nav-indicator", wrap) : null;
    const links = $$(".nav-links a, .mobile-menu nav a");
    const amb = $(".ambient");
    let lastId = null;

    function moveIndicator(a) {
      if (!indicator || !wrap) return;
      if (!a) { wrap.classList.remove("has-active"); return; }
      wrap.classList.add("has-active");
      indicator.style.width = a.offsetWidth + "px";
      indicator.style.transform = "translateX(" + a.offsetLeft + "px)";
    }
    function onScroll() {
      const mid = window.innerHeight * 0.4;
      let current = null;
      for (const s of secs) {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) { current = s; break; }
      }
      const id = current ? current.id : null;
      if (amb && current) amb.style.setProperty("--glow", GLOW[current.getAttribute("data-glow")] || GLOW.none);
      if (id === lastId) return;
      lastId = id;
      let activeDesk = null;
      links.forEach((a) => {
        const on = !!id && a.getAttribute("href") === "#" + id;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        if (on && a.closest(".nav-links")) activeDesk = a;
      });
      moveIndicator(activeDesk);
    }
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; onScroll(); });
    }, { passive: true });
    window.addEventListener("resize", () => { lastId = null; onScroll(); });
    onScroll();
  }

  /* ---------- Vistas previas en vivo de las demos (carga diferida) ---------- */
  function initLivePreviews() {
    const views = $$(".frame-view[data-live]");
    if (!views.length) return;
    const DESK = 1280, MOB = 390;

    function fit(view) {
      const frame = $("iframe", view);
      if (!frame) return;
      const mobile = view.clientWidth < 520;
      view.classList.toggle("is-mobile", mobile);
      const base = mobile ? MOB : DESK;
      const s = view.clientWidth / base;
      frame.style.setProperty("--s", s.toFixed(4));
      frame.style.height = (view.clientHeight / s) + "px";
    }
    function load(view) {
      if (view.dataset.loaded) return;
      view.dataset.loaded = "1";
      const frame = document.createElement("iframe");
      frame.src = view.getAttribute("data-live") + "?preview=1";
      frame.title = "Vista previa en vivo";
      frame.setAttribute("tabindex", "-1");
      frame.setAttribute("aria-hidden", "true");
      frame.setAttribute("loading", "lazy");
      frame.addEventListener("load", () => setTimeout(() => view.classList.add("is-loaded"), 250));
      view.appendChild(frame);
      fit(view);
    }
    views.forEach((v) => v.classList.toggle("is-mobile", v.clientWidth < 520));
    if (hasIO) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { load(en.target); io.unobserve(en.target); } });
      }, { rootMargin: "400px 0px" });
      views.forEach((v) => io.observe(v));
    } else {
      views.forEach(load);
    }
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver((entries) => entries.forEach((en) => fit(en.target)));
      views.forEach((v) => ro.observe(v));
    } else {
      window.addEventListener("resize", () => views.forEach(fit));
    }
  }

  /* ---------- Visor de demos (vista rápida en escritorio y celular) ---------- */
  function initViewer() {
    const dlg = $("[data-viewer-dialog]");
    if (!dlg || typeof dlg.showModal !== "function") return;
    const frame = $("[data-viewer-frame]", dlg);
    const stage = $("[data-viewer-stage]", dlg);
    const name = $("[data-viewer-name]", dlg);
    const openFull = $("[data-viewer-open]", dlg);
    const devBtns = $$("[data-device]", dlg);
    let lastTrigger = null;

    function setDevice(dev) {
      stage.classList.toggle("is-mobile", dev === "mobile");
      devBtns.forEach((b) => {
        const on = b.getAttribute("data-device") === dev;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    $$("[data-viewer]").forEach((btn) => btn.addEventListener("click", () => {
      const url = btn.getAttribute("data-viewer");
      lastTrigger = btn;
      name.textContent = btn.getAttribute("data-viewer-title") || "Demo";
      openFull.href = url;
      frame.src = url;
      setDevice(window.innerWidth < 900 ? "mobile" : "desktop");
      dlg.showModal();
      document.documentElement.style.overflow = "hidden";
    }));
    devBtns.forEach((b) => b.addEventListener("click", () => setDevice(b.getAttribute("data-device"))));
    $("[data-viewer-close]", dlg).addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => {
      frame.src = "about:blank";
      document.documentElement.style.overflow = "";
      if (lastTrigger) lastTrigger.focus();
    });
  }

  /* ---------- Proceso: paso activo + pantalla del celular ---------- */
  function initProcess() {
    const root = $("[data-process]");
    if (!root) return;
    const steps = $$(".step[data-pstep]", root);
    const screens = $$(".pv-screen[data-pstep]", root);
    let active = -1;
    function update() {
      const mid = window.innerHeight * 0.5;
      let best = 0, bestDist = Infinity;
      steps.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      if (best === active) return;
      active = best;
      steps.forEach((s, i) => s.classList.toggle("is-current", i === best));
      screens.forEach((s) => s.classList.toggle("is-active", s.getAttribute("data-pstep") === String(best)));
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

  /* ---------- Calculadora ----------
     ganancia extra = ganancia por cliente × clientes nuevos por mes
     neto mensual   = ganancia extra − mensual del plan
     recupero       = inversión inicial ÷ neto mensual (redondeado hacia arriba)
     Si el neto no es positivo, no hay recupero y se avisa.
     Se usa el precio habitual de cada plan (lib/manifest.js). */
  function initCalc() {
    const form = $("[data-calc]");
    if (!form || !data.plans) return;
    const valor = form.elements.valor;
    const clientes = form.elements.clientes;
    const out = form.elements.clientesOut;
    const extraEl = $("[data-out='extra']", form);
    const netoEl = $("[data-out='neto']", form);
    const mesesEl = $("[data-out='meses']", form);
    const meterEl = $("[data-out='meter']", form);
    const detalleEl = $("[data-out='detalle']", form);

    function update() {
      const v = Math.max(0, parseFloat(valor.value) || 0);
      const c = Math.min(20, Math.max(1, parseInt(clientes.value, 10) || 1));
      const checked = form.querySelector("input[name='plan']:checked");
      const plan = data.plans[checked ? checked.value : "profesional"];
      const extra = v * c;
      const neto = extra - plan.monthly;

      if (out) out.value = String(c);
      clientes.setAttribute("aria-valuetext", c === 1 ? "1 cliente" : c + " clientes");
      clientes.style.setProperty("--fill", ((c - 1) / 19 * 100).toFixed(1) + "%");
      extraEl.textContent = money(extra);
      netoEl.textContent = (neto < 0 ? "−" : "") + money(Math.abs(neto));

      const base = "Plan " + plan.name + ": " + money(plan.price) + " de inversión inicial y " + money(plan.monthly) + " por mes.";
      if (neto <= 0) {
        mesesEl.textContent = "—";
        if (meterEl) meterEl.style.width = "0%";
        detalleEl.textContent = base + " Con estos números la ganancia extra no cubre el mensual, así que la inversión no se recupera. Probá con otros valores.";
        return;
      }
      const meses = Math.ceil(plan.price / neto);
      mesesEl.textContent = meses > 36 ? "Más de 36 meses" : (meses === 1 ? "1 mes" : meses + " meses");
      // Barra: cuanto más rápido el recupero, más llena (escala de 24 meses)
      if (meterEl) meterEl.style.width = Math.max(6, Math.min(100, (1 - (Math.min(meses, 24) - 1) / 24) * 100)).toFixed(0) + "%";
      detalleEl.textContent = base + (plan.launchPrice ? " Se calcula con el precio habitual; con el precio de lanzamiento (" + money(plan.launchPrice) + ") el recupero sería más rápido." : "");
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

  /* ---------- FAQ: apertura suave ---------- */
  function initFaq() {
    if (reduced || !("animate" in Element.prototype)) return;
    $$("[data-faq] details").forEach((d) => {
      const sum = $("summary", d);
      const body = $(".faq-a", d);
      if (!sum || !body) return;
      sum.addEventListener("click", (e) => {
        e.preventDefault();
        if (d.dataset.anim) return;
        d.dataset.anim = "1";
        if (d.open) {
          const h = body.offsetHeight;
          const a = body.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" });
          a.onfinish = () => { d.open = false; delete d.dataset.anim; };
        } else {
          d.open = true;
          const h = body.offsetHeight;
          const a = body.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
          a.onfinish = () => { delete d.dataset.anim; };
        }
      });
    });
  }

  /* ---------- Botón flotante de WhatsApp ---------- */
  function initWaFloat() {
    const btn = $("[data-wa-float]");
    if (!btn) return;
    const hero = $(".hero");
    const contact = $("#contacto");
    function update() {
      const pastHero = hero ? hero.getBoundingClientRect().bottom < window.innerHeight * 0.6 : window.scrollY > 400;
      let inContact = false;
      if (contact) {
        const r = contact.getBoundingClientRect();
        inContact = r.top < window.innerHeight * 0.6 && r.bottom > 0;
      }
      btn.classList.toggle("is-visible", pastHero && !inContact);
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Cursor propio: anillo (solo con mouse) ---------- */
  function initCursor() {
    if (!fineHover || reduced) return;
    const root = document.documentElement;
    const ring = document.createElement("div");
    ring.className = "cursor-ring";
    ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = "<span>Ver demo</span>";
    document.body.appendChild(ring);
    let mx = -100, my = -100, rx = -100, ry = -100, raf = 0, shown = false;
    const HOVER = "a, button, summary, label, [role='button'], input[type='range']";
    const TEXT = "input:not([type='range']):not([type='radio']), textarea, select";
    function loop() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
      raf = (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) ? requestAnimationFrame(loop) : 0;
    }
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; rx = mx; ry = my; root.classList.add("cursor-on"); }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener("mouseover", (e) => {
      const t = e.target;
      const view = !!t.closest(".case-frame");
      root.classList.toggle("cursor-view", view);
      root.classList.toggle("cursor-text", !!t.closest(TEXT));
      root.classList.toggle("cursor-hover", !view && !!t.closest(HOVER));
    });
    document.addEventListener("mouseleave", () => root.classList.remove("cursor-on"));
    document.addEventListener("mouseenter", () => { if (shown) root.classList.add("cursor-on"); });
  }

  /* ---------- Botones magnéticos ---------- */
  function initMagnetic() {
    if (!fineHover || reduced) return;
    $$(".btn-accent, .btn-ghost, .btn-light").forEach((b) => {
      if (b.closest(".viewer")) return;
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--bx", ((e.clientX - r.left - r.width / 2) * 0.14).toFixed(1) + "px");
        b.style.setProperty("--by", ((e.clientY - r.top - r.height / 2) * 0.22).toFixed(1) + "px");
      });
      b.addEventListener("mouseleave", () => { b.style.setProperty("--bx", "0px"); b.style.setProperty("--by", "0px"); });
    });
  }

  /* ---------- Tarjetas con luz que sigue al mouse ---------- */
  function initSpotlight() {
    if (!fineHover) return;
    $$(".plan, .step, .calc-card, .contact-form, .compare-after, .about-card, .monthly").forEach((c) => {
      c.setAttribute("data-spot", "");
      c.addEventListener("mousemove", (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--sx", (e.clientX - r.left) + "px");
        c.style.setProperty("--sy", (e.clientY - r.top) + "px");
      });
    });
  }

  function boot() {
    safe(initSplit, "split");
    safe(initNav, "nav");
    safe(initBurger, "burger");
    safe(initMouseLight, "mouseLight");
    safe(initHeroScreens, "heroScreens");
    safe(initReveals, "reveals");
    safe(initSpy, "spy");
    safe(initLivePreviews, "livePreviews");
    safe(initViewer, "viewer");
    safe(initProcess, "process");
    safe(initCalc, "calc");
    safe(initContactForm, "contact");
    safe(initFaq, "faq");
    safe(initWaFloat, "waFloat");
    safe(initCursor, "cursor");
    safe(initMagnetic, "magnetic");
    safe(initSpotlight, "spotlight");
    $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });
    requestAnimationFrame(() => document.documentElement.classList.add("is-ready"));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
