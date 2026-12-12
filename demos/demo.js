(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  function safe(fn, n) { try { fn(); } catch (e) { console.warn("[" + n + "]", e); } }

  function initNav() {
    const nav = $(".d-nav");
    if (!nav) return;
    const burger = $(".d-burger", nav);
    if (burger) burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".d-mobile a", nav).forEach((a) => a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      if (burger) burger.setAttribute("aria-expanded", "false");
    }));
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initReveal() {
    const items = $$(".rv");
    if (!items.length) return;
    const show = (el) => el.classList.add("is-in");
    if (!("IntersectionObserver" in window)) { items.forEach(show); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }), { threshold: 0.05 });
    items.forEach((el) => io.observe(el));
    setTimeout(() => items.forEach(show), 6000);
  }

  // Formularios: arman el mensaje y muestran cómo llegaría al WhatsApp del negocio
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
    safe(initWhatsAppForms, "forms");
    if (typeof window.__DEMO_INIT__ === "function") safe(window.__DEMO_INIT__, "demo");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
