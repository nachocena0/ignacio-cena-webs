(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const preview = /[?&]preview=1\b/.test(location.search);
  function safe(fn, n) { try { fn(); } catch (e) { console.warn("[" + n + "]", e); } }

  if (preview) document.documentElement.classList.add("is-preview");

  /* ---------- Navegación: menú móvil, fondo al bajar y sección activa ---------- */
  function initNav() {
    const nav = $(".d-nav");
    if (!nav) return;
    const burger = $(".d-burger", nav);
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      if (burger) {
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      }
    };
    if (burger) burger.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    $$(".d-mobile a", nav).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    window.addEventListener("resize", () => { if (window.innerWidth >= 980) setOpen(false); });

    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Sección activa
    const links = $$(".d-links a[href^='#']", nav);
    const secs = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    if (!secs.length) return;
    let ticking = false;
    const spy = () => {
      ticking = false;
      const mid = window.innerHeight * 0.35;
      let id = null;
      secs.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) id = s.id; });
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();
  }

  /* ---------- Aparición al hacer scroll ---------- */
  function initReveal() {
    const items = $$(".rv");
    if (!items.length) return;
    const groups = new Map();
    items.forEach((el) => { const p = el.parentElement; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(el); });
    groups.forEach((list) => list.forEach((el, i) => el.style.setProperty("--d", Math.min(i * 0.08, 0.4).toFixed(2) + "s")));
    const show = (el) => el.classList.add("is-in");
    if (preview || reduced || !("IntersectionObserver" in window)) { items.forEach(show); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }), { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
    items.forEach((el) => io.observe(el));
    setTimeout(() => items.forEach(show), 7000);
  }

  /* ---------- Botón para volver al portfolio ---------- */
  function initBack() {
    const back = $(".demo-back");
    if (!back) return;
    const onScroll = () => back.classList.toggle("is-visible", window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Fechas: no se puede elegir un día pasado ---------- */
  function initDates() {
    const d = new Date();
    const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    $$("input[type='date']").forEach((el) => { el.min = iso; });
  }

  /* ---------- Botones que completan el formulario (ej.: "Reservar este servicio") ---------- */
  function initPrefill() {
    $$("[data-fill]").forEach((btn) => btn.addEventListener("click", () => {
      const parts = (btn.getAttribute("data-fill") || "").split("=");
      const name = parts[0], value = parts.slice(1).join("=");
      const form = $("form[data-wa]");
      if (!form || !name) return;
      const els = form.elements[name];
      if (!els) return;
      if (els.tagName === "SELECT") {
        els.value = value;
        els.classList.add("is-filled");
      } else if (els.length) {
        Array.from(els).forEach((r) => { if (r.value === value) r.checked = true; });
      } else {
        els.value = value;
      }
    }));
  }

  /* ---------- Pestañas accesibles ---------- */
  function initTabs() {
    $$("[data-tabs]").forEach((root) => {
      const tabs = $$("[role='tab']", root);
      const select = (tab, focus) => {
        tabs.forEach((t) => {
          const on = t === tab;
          t.setAttribute("aria-selected", on ? "true" : "false");
          t.tabIndex = on ? 0 : -1;
          const panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      };
      tabs.forEach((t, i) => {
        t.addEventListener("click", () => select(t));
        t.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
            select(tabs[n], true);
          }
        });
      });
    });
  }

  /* ---------- Filtro de galería ---------- */
  function initFilter() {
    $$("[data-filter]").forEach((root) => {
      const btns = $$("button[data-cat]", root);
      const items = $$("[data-item]", document.getElementById(root.getAttribute("data-filter")) || document);
      btns.forEach((b) => b.addEventListener("click", () => {
        const cat = b.getAttribute("data-cat");
        btns.forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
        items.forEach((it) => {
          const show = cat === "todos" || (it.getAttribute("data-item") || "").split(" ").includes(cat);
          it.classList.toggle("is-hidden", !show);
        });
      }));
    });
  }

  /* ---------- Visor de imágenes de la galería ---------- */
  function initLightbox() {
    const dlg = $(".lb");
    if (!dlg || typeof dlg.showModal !== "function") return;
    const stage = $(".lb-stage", dlg);
    const cap = $(".lb-cap", dlg);
    const items = $$("[data-lightbox]");
    let idx = 0;
    const visible = () => items.filter((i) => !i.closest(".is-hidden"));
    function show(i) {
      const list = visible();
      if (!list.length) return;
      idx = (i + list.length) % list.length;
      const it = list[idx];
      const art = $(".g-art", it);
      stage.innerHTML = "";
      if (art) stage.appendChild(art.cloneNode(true));
      cap.textContent = it.getAttribute("data-lightbox") || "";
    }
    items.forEach((it) => it.addEventListener("click", () => {
      show(visible().indexOf(it));
      dlg.showModal();
    }));
    $(".lb-prev", dlg).addEventListener("click", () => show(idx - 1));
    $(".lb-next", dlg).addEventListener("click", () => show(idx + 1));
    $(".lb-close", dlg).addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(idx + 1);
      if (e.key === "ArrowLeft") show(idx - 1);
    });
  }

  /* ---------- "Abierto ahora" según los horarios de ejemplo ---------- */
  function initOpenNow() {
    const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    $$("[data-hours]").forEach((el) => {
      let h;
      try { h = JSON.parse(el.getAttribute("data-hours")); } catch (e) { return; }
      const now = new Date();
      const day = now.getDay();
      const t = now.getHours() + now.getMinutes() / 60;
      const today = h[day];
      const fmt = (x) => { const hh = Math.floor(x), mm = Math.round((x - hh) * 60); return hh + (mm ? ":" + String(mm).padStart(2, "0") : "") + " h"; };
      if (today && t >= today[0] && t < today[1]) {
        el.classList.add("is-open");
        el.textContent = "Abierto ahora · hasta las " + fmt(today[1]);
        return;
      }
      if (today && t < today[0]) { el.textContent = "Cerrado ahora · abre hoy a las " + fmt(today[0]); return; }
      for (let i = 1; i <= 7; i++) {
        const d = (day + i) % 7;
        if (h[d]) { el.textContent = "Cerrado ahora · abre el " + DAYS[d] + " a las " + fmt(h[d][0]); return; }
      }
    });
  }

  /* ---------- Formularios: arman el mensaje y muestran cómo llegaría al WhatsApp del negocio ---------- */
  function initWhatsAppForms() {
    const modal = $(".wa-modal");
    $$("form[data-wa]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const lines = [form.getAttribute("data-wa")];
        $$("[data-label]", form).forEach((el) => {
          let v = "";
          if (el.matches("fieldset")) {
            const c = $("input:checked", el);
            v = c ? c.value : "";
          } else {
            v = (el.value || "").trim();
            if (el.type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
              const parts = v.split("-");
              v = parts[2] + "/" + parts[1] + "/" + parts[0];
            }
          }
          if (v) lines.push(el.getAttribute("data-label") + ": " + v);
        });
        const text = lines.join("\n");
        if (modal && typeof modal.showModal === "function") {
          $(".wa-bubble span", modal).textContent = text;
          const now = new Date();
          $(".wa-bubble time", modal).textContent = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
          modal.showModal();
        } else {
          alert(text);
        }
      });
    });
    if (modal) {
      $$("[data-close]", modal).forEach((b) => b.addEventListener("click", () => modal.close()));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
    }
  }

  function boot() {
    safe(initNav, "nav");
    safe(initReveal, "reveal");
    safe(initBack, "back");
    safe(initDates, "dates");
    safe(initPrefill, "prefill");
    safe(initTabs, "tabs");
    safe(initFilter, "filter");
    safe(initLightbox, "lightbox");
    safe(initOpenNow, "openNow");
    safe(initWhatsAppForms, "forms");
    $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });
    if (typeof window.__DEMO_INIT__ === "function") safe(window.__DEMO_INIT__, "demo");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
