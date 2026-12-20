/* Ignacio Cena IA: interacciones propias de esta landing (el resto lo hace ../main.js) */
(function () {
  "use strict";
  const $ = (sel, scope) => (scope || document).querySelector(sel);
  const money = (n) => "$" + Math.round(n).toLocaleString("es-AR");

  /* Calculadora: cuánto cuesta por mes hacer todo a mano
     tiempo  = horas por semana × 4,3 × valor de la hora
     ventas  = consultas sin respuesta × (de cada 10, cuántas compran) ÷ 10 × ganancia por cliente
     total   = tiempo + ventas */
  function initCalc() {
    const form = $("[data-ia-calc]");
    if (!form) return;
    const el = (k) => $("[data-ia-out='" + k + "']", form);
    const num = (n, min, max) => {
      const v = parseFloat(form.elements[n].value);
      return Math.min(max, Math.max(min, isNaN(v) ? 0 : v));
    };
    function update() {
      const horas = num("horas", 1, 40);
      const hora = num("hora", 0, 1e9);
      const consultas = num("consultas", 0, 60);
      const conv = num("conv", 0, 10);
      const ganancia = num("ganancia", 0, 1e9);
      const horasMes = horas * 4.3;
      const tiempo = horasMes * hora;
      const ventas = consultas * (conv / 10) * ganancia;
      const total = tiempo + ventas;

      form.elements.horasOut.value = String(horas);
      form.elements.consultasOut.value = String(consultas);
      form.elements.horas.setAttribute("aria-valuetext", horas + (horas === 1 ? " hora" : " horas"));
      form.elements.consultas.setAttribute("aria-valuetext", consultas + (consultas === 1 ? " consulta" : " consultas"));
      form.elements.horas.style.setProperty("--fill", ((horas - 1) / 39 * 100).toFixed(1) + "%");
      form.elements.consultas.style.setProperty("--fill", (consultas / 60 * 100).toFixed(1) + "%");

      el("tiempo").textContent = money(tiempo);
      el("ventas").textContent = money(ventas);
      el("total").textContent = money(total);
      el("meter").style.width = Math.max(6, Math.min(100, total / 1500000 * 100)).toFixed(0) + "%";
      const h = Math.round(horasMes);
      const jornadas = Math.floor(horasMes / 8);
      el("detalle").textContent = "Son " + h + " horas por mes" +
        (jornadas >= 1 ? ": " + (jornadas === 1 ? "más de 1 jornada" : "más de " + jornadas + " jornadas") + " de trabajo." : ".") +
        " Al año, unos " + money(total * 12) + ".";
    }
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    update();
  }

  function boot() {
    try { initCalc(); } catch (e) { if (window.console) console.warn("[calc-ia]", e); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
