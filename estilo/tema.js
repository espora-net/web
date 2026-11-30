// Primer pintado sin destello claro. La escena aporta despues la altura solar precisa.
(() => {
  "use strict";
  const raiz = document.documentElement;
  const RAD = Math.PI / 180, LAT = 40.482594 * RAD, LON = -3.364294;
  let elegida = null, alturaElegida = null, reloj = 0;

  function alturaSolar(ms) {
    const n = ms / 86400000 - 10957.5;
    const g = (357.528 + .9856003 * n) * RAD;
    const lam = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD;
    const eps = (23.439 - 4e-7 * n) * RAD;
    const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    const asc = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
    const h = (280.46061837 + 360.98564736629 * n + LON) * RAD - asc;
    return Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(h)) / RAD;
  }

  function aplicar(altura) {
    const tema = altura < -6 ? "noche" : "dia";
    if (raiz.dataset.tema === tema) return;
    raiz.dataset.tema = tema;
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(raiz).getPropertyValue("--papel").trim();
  }

  function actualizar() {
    aplicar(elegida === null ? alturaSolar(Date.now()) : alturaElegida);
  }

  document.addEventListener("plaza:reloj", ({ detail }) => {
    elegida = detail?.simulada ? detail.fecha.getTime() : null;
    alturaElegida = detail?.sol.altura ?? null;
    if (detail) aplicar(detail.sol.altura);
    else actualizar();
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) actualizar(); });
  window.addEventListener("pagehide", () => { clearInterval(reloj); reloj = 0; });
  function iniciar() {
    actualizar();
    if (!reloj) reloj = setInterval(() => { if (!document.hidden) actualizar(); }, 30_000);
  }
  window.addEventListener("pageshow", iniciar);
  iniciar();
})();
