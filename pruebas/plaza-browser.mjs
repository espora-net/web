import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://127.0.0.1:8799";
const PAGINA = process.env.PAGINA || "/es/index.html";
const SALIDA = resolve(process.env.SALIDA || new URL("../test-output/plaza/", import.meta.url).pathname);
const TOMAS = [
  ["primavera", "2026-04-16T12:00:00Z", "dia", "primavera"],
  ["verano", "2026-06-30T12:00:00Z", "dia", "verano"],
  ["otono", "2026-10-28T12:00:00Z", "dia", "otono"],
  ["invierno", "2026-01-15T12:00:00Z", "dia", "invierno"],
  ["noche", "2026-11-25T23:00:00Z", "noche", "otono"],
  ["amanecer", "2026-03-20T06:50:00Z", "amanecer", "invierno"],
];
await mkdir(SALIDA, { recursive: true });
const browser = await chromium.launch();
const problemas = [];
const datos = [];
const huella = (canvas) => {
  const d = canvas.toDataURL("image/png");
  let h = 2166136261;
  for (let i = 0; i < d.length; i += 32) h = Math.imul(h ^ d.charCodeAt(i), 16777619);
  return h >>> 0;
};

async function abrir({ fecha, movil = false, reducido = false, zona = "Europe/Madrid", bloquear = false, javascript = true, pie = true, pagina = PAGINA }) {
  const contexto = await browser.newContext({
    viewport: movil ? { width: 390, height: 844 } : { width: 1536, height: 1100 },
    deviceScaleFactor: movil ? 2 : 1, timezoneId: zona,
    reducedMotion: reducido ? "reduce" : "no-preference", javaScriptEnabled: javascript, colorScheme: "light",
  });
  const page = await contexto.newPage();
  if (javascript) await page.clock.setFixedTime(new Date(fecha));
  const errores = [], csp = [];
  page.on("console", (mensaje) => { if (mensaje.type() === "error" || mensaje.type() === "warning") errores.push(mensaje.text()); });
  page.on("pageerror", (error) => errores.push(error.message));
  page.on("response", (r) => { if (r.status() >= 400) errores.push(`${r.status()} ${r.url()}`); });
  await contexto.exposeFunction("registrarCSP", (violacion) => csp.push(violacion));
  await contexto.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => window.registrarCSP(`${e.violatedDirective}: ${e.blockedURI}`));
    document.addEventListener("DOMContentLoaded", () => {
      window.temaInicial = {
        tema: document.documentElement.dataset.tema,
        esquema: getComputedStyle(document.documentElement).colorScheme,
        escena: Boolean(document.querySelector(".plaza[data-lista]")),
      };
    }, { once: true });
  });
  if (bloquear) await page.route("**/plaza/catalogo-estrellas.json", (ruta) => ruta.fulfill({ status: 503, body: "Fallo de prueba" }));
  await page.goto(BASE + pagina, { waitUntil: "load" });
  if (pie) {
    await page.locator(".pie").scrollIntoViewIfNeeded();
    if (javascript && !bloquear) await page.waitForSelector(".plaza[data-lista]");
  }
  return { contexto, page, errores, csp };
}

try {
  for (const pagina of ["/", "/es/", "/books.html", "/es/books.html", "/jane.html", "/es/jane.html"]) {
    const { contexto, page, errores, csp } = await abrir({ fecha: "2026-11-25T23:00:00Z", reducido: true, pie: false, pagina });
    try {
      assert.deepEqual(await page.evaluate(() => window.temaInicial), { tema: "noche", esquema: "dark", escena: false });
      assert.equal(await page.locator('meta[name="theme-color"]').getAttribute("content"),
        await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--papel").trim()));
      await page.screenshot({ path: `${SALIDA}/pagina-${pagina.replaceAll("/", "-") || "inicio"}-noche.png` });
      if (pagina === "/" || pagina === "/es/") {
        const imagenes = page.locator(".lamina picture img");
        assert.equal(await imagenes.count(), 2);
        for (const imagen of await imagenes.all()) {
          await imagen.scrollIntoViewIfNeeded();
          await imagen.evaluate((e) => e.decode());
          assert.ok(await imagen.evaluate((e) => e.naturalWidth > 0 && Math.abs(e.naturalWidth / e.naturalHeight - 1.5) < .01));
        }
        await page.locator(".destacados").screenshot({ path: `${SALIDA}/ilustraciones-${pagina === "/" ? "en" : "es"}-noche.png` });
        await page.emulateMedia({ media: "print" });
        assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), "light");
        await page.emulateMedia({ media: "screen" });
      }
      assert.deepEqual(errores, []); assert.deepEqual(csp, []);
      datos.push({ pagina, nocheAntesDelPaisaje: true });
    } finally { await contexto.close(); }
  }

  const pruebaAstros = await abrir({ fecha: "2026-11-25T23:00:00Z", reducido: true, pie: false });
  try {
    const dibujo = await pruebaAstros.page.evaluate(async () => {
      const { crearAstros } = await import("/estilo/plaza/astros.js");
      const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 256;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const astros = crearAstros(document, { width: 4, height: 2, data: new Uint8ClampedArray(32).fill(80) });
      const luna = { altura: 45, fraccionIluminada: 1, anguloIluminacion: 0, anguloPolo: 0, libracion: { latitud: 0, longitud: 0 } };
      const limpiar = () => { ctx.fillStyle = "#10251b"; ctx.fillRect(0, 0, 512, 256); };
      limpiar();
      astros.actualizar({ sol: { altura: 35 }, luna }); astros.pintar(ctx, { x: 128, y: 128 }, null);
      astros.actualizar({ sol: { altura: -20 }, luna }); astros.pintar(ctx, null, { x: 384, y: 128 });
      const fila = ctx.getImageData(0, 128, 512, 1).data;
      const ancho = (desde, hasta, umbral) => {
        const puntos = [];
        for (let x = desde; x < hasta; x++) if (fila[x * 4] > umbral) puntos.push(x);
        return puntos.at(-1) - puntos[0] + 1;
      };
      const resultado = {
        sol: ancho(64, 192, 180), luna: ancho(320, 448, 140),
        tintaLunar: fila[384 * 4],
        png: canvas.toDataURL("image/png").split(",")[1],
      };
      const fases = [];
      for (const anguloIluminacion of [0, 180]) {
        limpiar();
        astros.actualizar({ sol: { altura: -20 }, luna: { ...luna, fraccionIluminada: .5, anguloIluminacion } });
        astros.pintar(ctx, null, { x: 128, y: 128 });
        const pixeles = ctx.getImageData(104, 104, 48, 48).data, mitades = [0, 0];
        for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
          if (pixeles[(y * 48 + x) * 4] > 140) mitades[y < 24 ? 0 : 1]++;
        }
        fases.push(mitades);
      }
      resultado.fases = fases;
      limpiar();
      const vacio = canvas.toDataURL();
      astros.actualizar({ sol: { altura: -20 }, luna: { ...luna, fraccionIluminada: .001 } });
      astros.pintar(ctx, null, { x: 128, y: 128 });
      resultado.nuevaInvisible = canvas.toDataURL() === vacio;
      return resultado;
    });
    assert.ok(dibujo.sol >= 54 && dibujo.sol <= 58, `Diametro solar: ${dibujo.sol}`);
    assert.ok(dibujo.luna >= 46 && dibujo.luna <= 50, `Diametro lunar: ${dibujo.luna}`);
    assert.ok(dibujo.tintaLunar > 190, "La textura oscura debe matizar la fase clara, no sustituirla");
    assert.ok(dibujo.fases[0][0] > dibujo.fases[0][1] * 5);
    assert.ok(dibujo.fases[1][1] > dibujo.fases[1][0] * 5);
    assert.ok(dibujo.nuevaInvisible);
    await writeFile(`${SALIDA}/astros-diseno.png`, Buffer.from(dibujo.png, "base64"));
    assert.deepEqual(pruebaAstros.errores, []); assert.deepEqual(pruebaAstros.csp, []);
    datos.push({ astros: { sol: dibujo.sol, luna: dibujo.luna, faseClara: dibujo.tintaLunar, nuevaInvisible: dibujo.nuevaInvisible } });
  } finally { await pruebaAstros.contexto.close(); }

  for (const [nombre, fecha, momento, estacion] of TOMAS) {
    const { contexto, page, errores, csp } = await abrir({ fecha, reducido: true });
    try {
      const canvas = page.locator(".plaza canvas");
      assert.equal(await canvas.getAttribute("data-momento"), momento);
      assert.equal(await canvas.getAttribute("data-estacion"), estacion);
      if (momento === "noche") assert.ok((await canvas.getAttribute("data-aves")).split(",").every((v) => v === "dormida"));
      const captura = await canvas.evaluate(huella);
      await page.waitForTimeout(300);
      assert.equal(await canvas.evaluate(huella), captura, "El movimiento reducido debe conservar un fotograma");
      assert.equal(await page.locator("[style]").count(), 0);
      assert.equal(await page.locator("script:not([src])").count(), 0);
      const excesoHorizontal = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(excesoHorizontal <= 0, `Desbordamiento horizontal: ${excesoHorizontal} px`);
      await page.locator(".pie").screenshot({ path: `${SALIDA}/${nombre}.png` });
      if (nombre === "verano" && process.env.POSTER === "1") {
        const png = await canvas.evaluate((c) => c.toDataURL("image/png").split(",")[1]);
        await writeFile(`${SALIDA}/plaza-poster.png`, Buffer.from(png, "base64"));
      }
      assert.deepEqual(errores, []); assert.deepEqual(csp, []);
      datos.push({ toma: nombre, momento, estacion, aves: await canvas.getAttribute("data-aves") });
    } finally { await contexto.close(); }
  }

  for (const movil of [false, true]) {
    const { contexto, page, errores, csp } = await abrir({ fecha: "2026-06-30T12:00:00Z", movil });
    try {
      const canvas = page.locator(".plaza canvas");
      const f = Number(await canvas.getAttribute("data-fotograma"));
      assert.ok((await canvas.getAttribute("data-aves")).split(",").every((v) => v === "posada"));
      const antes = await canvas.evaluate(huella);
      await page.waitForTimeout(1500);
      const fotogramas = Number(await canvas.getAttribute("data-fotograma")) - f;
      assert.ok(fotogramas >= 20 && fotogramas <= 50, `Cadencia inesperada: ${fotogramas} fotogramas / 1.5 s`);
      assert.notEqual(await canvas.evaluate(huella), antes, "Debe haber movimiento real, no solo callbacks");
      await page.locator(".plaza-pausa").click();
      await page.waitForTimeout(150);
      const congelado = await canvas.evaluate(huella);
      const fPausa = await canvas.getAttribute("data-fotograma");
      await page.waitForTimeout(400);
      assert.equal(await canvas.evaluate(huella), congelado);
      assert.equal(await canvas.getAttribute("data-fotograma"), fPausa);
      const mando = page.locator('.plaza-hora input[type="range"]');
      const relojReal = await page.evaluate(() => Date.now());
      const papelDia = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      await mando.press("Home");
      await page.waitForFunction(() => document.querySelector(".plaza-hora").dataset.simulada === "true"
        && document.querySelector(".plaza canvas").dataset.momento === "noche");
      assert.equal(await page.locator(".plaza-hora output").textContent(), "00:00");
      assert.equal(await page.locator("html").getAttribute("data-tema"), "noche");
      assert.notEqual(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), papelDia);
      assert.ok((await canvas.getAttribute("data-aves")).split(",").every((v) => v === "dormida"));
      assert.equal(await page.locator(".plaza").getAttribute("data-pausa"), "true");
      const nochePausa = await canvas.evaluate(huella);
      await page.waitForTimeout(300);
      assert.equal(await canvas.evaluate(huella), nochePausa, "Simular la hora no debe quitar la pausa");
      await page.locator(".pie").screenshot({ path: `${SALIDA}/hora-noche-${movil ? "movil" : "escritorio"}.png` });
      await mando.press("ArrowRight");
      await page.waitForFunction(() => document.querySelector(".plaza-hora output").textContent === "00:05");
      await mando.press("PageUp");
      await page.waitForFunction(() => document.querySelector(".plaza-hora output").textContent === "01:05");
      assert.equal(await page.evaluate(() => Date.now()), relojReal, "La simulacion no debe cambiar el reloj del navegador");
      await page.locator(".plaza-ahora").click();
      await page.waitForFunction(() => document.querySelector(".plaza-hora").dataset.simulada === "false"
        && document.querySelector(".plaza canvas").dataset.momento === "dia");
      assert.equal(await page.locator(".plaza-hora output").textContent(), "14:00");
      assert.equal(await page.locator("html").getAttribute("data-tema"), "dia");
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), papelDia);
      assert.ok((await canvas.getAttribute("data-aves")).split(",").every((v) => v === "posada"));
      await page.locator(".plaza-detalle summary").click();
      assert.ok(await page.locator(".plaza-detalle").getAttribute("open") !== null);
      await page.keyboard.press("Escape");
      assert.equal(await page.locator(".plaza-detalle").getAttribute("open"), null);
      await page.locator(".plaza").screenshot({ path: `${SALIDA}/verano-${movil ? "movil" : "escritorio"}.png` });
      await page.locator(".plaza-pausa").click();
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForFunction(() => document.querySelector(".plaza").dataset.activa === "false");
      const fFuera = await canvas.getAttribute("data-fotograma");
      await page.waitForTimeout(400);
      assert.equal(await canvas.getAttribute("data-fotograma"), fFuera, "Fuera de pantalla no debe consumir fotogramas");
      await canvas.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".plaza").dataset.activa === "true");
      await page.emulateMedia({ reducedMotion: "reduce" });
      // Una eleccion manual prevalece; una pagina nueva respeta la preferencia del sistema.
      assert.deepEqual(errores, []); assert.deepEqual(csp, []);
      datos.push({ dispositivo: movil ? "movil" : "escritorio", fotogramasEn1_5s: fotogramas, pausa: "correcta",
        horaSimulada: "noche, teclado y vuelta a la hora real", relojDelNavegador: "sin cambios", fueraDePantalla: "sin fotogramas" });
    } finally { await contexto.close(); }
  }

  const huellas = [];
  for (const zona of ["Asia/Tokyo", "America/Los_Angeles"]) {
    const { contexto, page, errores, csp } = await abrir({ fecha: "2026-11-25T23:00:00Z", reducido: true, zona });
    await page.locator('.plaza-hora input[type="range"]').press("End");
    await page.waitForFunction(() => document.querySelector(".plaza-hora").dataset.simulada === "true");
    huellas.push(await page.locator("canvas").evaluate(huella));
    assert.deepEqual(errores, []); assert.deepEqual(csp, []);
    await contexto.close();
  }
  assert.equal(huellas[0], huellas[1], "El cielo de Alcala no debe cambiar con la zona horaria del visitante");

  const fallo = await abrir({ fecha: "2026-06-30T23:00:00Z", bloquear: true });
  try {
    await fallo.page.waitForSelector(".plaza-barra[data-error]");
    assert.equal(await fallo.page.locator(".plaza[data-lista]").count(), 0);
    assert.equal(await fallo.page.locator(".pie-grabado").evaluate((e) => getComputedStyle(e).opacity), "1");
    assert.ok(await fallo.page.locator(".pie-grabado img").evaluate((e) => e.complete && e.naturalWidth > 0));
    const reserva = await fallo.page.locator(".pie-grabado img").evaluate((imagen) => {
      const canvas = document.createElement("canvas");
      canvas.width = imagen.naturalWidth; canvas.height = imagen.naturalHeight;
      const contexto = canvas.getContext("2d", { willReadFrequently: true });
      contexto.drawImage(imagen, 0, 0);
      return {
        tema: document.documentElement.dataset.tema,
        papel: getComputedStyle(document.documentElement).getPropertyValue("--papel").trim(),
        fondo: getComputedStyle(document.querySelector(".pie-grabado")).backgroundColor,
        alphaCielo: contexto.getImageData(Math.floor(canvas.width / 2), 0, 1, 1).data[3],
        fundido: getComputedStyle(document.querySelector(".plaza canvas")).transitionDuration,
      };
    });
    assert.equal(reserva.tema, "noche");
    assert.equal(reserva.fondo, "rgb(16, 37, 27)");
    assert.equal(reserva.alphaCielo, 0, "El cielo de reserva debe dejar ver el papel actual");
    assert.ok(reserva.fundido.includes("0.6s"));
    assert.ok(fallo.errores.some((e) => e.includes("[espora/plaza]")));
    assert.deepEqual(fallo.csp, []);
    datos.push({ falloCatalogo: "error visible y reserva transparente conservada en modo noche" });
  } finally { await fallo.contexto.close(); }

  const estatico = await abrir({ fecha: "2026-06-30T12:00:00Z", javascript: false });
  try {
    assert.equal(await estatico.page.locator("canvas").count(), 0);
    assert.ok(await estatico.page.locator(".pie-grabado img").evaluate((e) => e.complete && e.naturalWidth > 0));
    await estatico.page.locator(".pie").screenshot({ path: `${SALIDA}/sin-javascript.png` });
  } finally { await estatico.contexto.close(); }
} catch (error) {
  problemas.push(error.stack);
} finally {
  await browser.close();
  await writeFile(`${SALIDA}/resultado.json`, JSON.stringify({ datos, problemas }, null, 2));
}
for (const dato of datos) console.log(JSON.stringify(dato));
if (problemas.length) {
  console.error(problemas.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Plaza: estaciones, cielo sur, movimiento, pausa, hora simulada, zona horaria, CSP y fallback correctos.");
}
