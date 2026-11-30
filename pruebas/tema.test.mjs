import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const codigo = readFileSync(new URL("../estilo/tema.js", import.meta.url), "utf8");

function pagina(fecha) {
  let ahora = Date.parse(fecha), pulso;
  const raiz = { dataset: {} }, meta = {}, eventos = new Map(), ventana = new Map();
  const document = {
    documentElement: raiz, hidden: false,
    querySelector: () => meta,
    addEventListener: (nombre, funcion) => eventos.set(nombre, funcion),
  };
  runInNewContext(codigo, {
    document,
    window: { addEventListener: (nombre, funcion) => ventana.set(nombre, funcion) },
    Date: { now: () => ahora },
    getComputedStyle: () => ({ getPropertyValue: () => `papel-${raiz.dataset.tema}` }),
    setInterval: (funcion) => { pulso = funcion; return 1; },
    clearInterval: () => { pulso = undefined; },
  });
  return {
    raiz, meta, document,
    avanzar(fecha) { ahora = Date.parse(fecha); pulso?.(); },
    reloj(detail) { eventos.get("plaza:reloj")({ detail }); },
    evento(nombre) { (eventos.get(nombre) || ventana.get(nombre))(); },
  };
}

test("la paleta nace de noche sin necesitar el pie y sigue el Sol de verano e invierno", () => {
  for (const mes of ["01", "06", "11"]) {
    const p = pagina(`2026-${mes}-15T00:00:00Z`);
    assert.equal(p.raiz.dataset.tema, "noche");
    assert.equal(p.meta.content, "papel-noche");
    p.avanzar(`2026-${mes}-15T12:00:00Z`);
    assert.equal(p.raiz.dataset.tema, "dia");
    assert.equal(p.meta.content, "papel-dia");
    p.avanzar(`2026-${mes}-15T23:00:00Z`);
    assert.equal(p.raiz.dataset.tema, "noche");
  }
});

test("la hora elegida conserva el tema y Ahora o un error restablecen el reloj real", () => {
  const p = pagina("2026-11-25T12:00:00Z");
  p.reloj({ simulada: true, fecha: new Date("2026-11-25T23:00:00Z"), sol: { altura: -30 } });
  assert.equal(p.raiz.dataset.tema, "noche");
  p.avanzar("2026-11-25T13:00:00Z");
  assert.equal(p.raiz.dataset.tema, "noche");
  p.reloj({ simulada: false, fecha: new Date("2026-11-25T13:00:00Z"), sol: { altura: 25 } });
  assert.equal(p.raiz.dataset.tema, "dia");
  p.reloj({ simulada: true, fecha: new Date("2026-11-25T23:00:00Z"), sol: { altura: -30 } });
  p.reloj(null);
  assert.equal(p.raiz.dataset.tema, "dia");
});

test("volver de una pestana oculta o de la cache de navegacion actualiza el tema", () => {
  const p = pagina("2026-11-25T12:00:00Z");
  p.document.hidden = true;
  p.avanzar("2026-11-25T23:00:00Z");
  assert.equal(p.raiz.dataset.tema, "dia");
  p.document.hidden = false; p.evento("visibilitychange");
  assert.equal(p.raiz.dataset.tema, "noche");
  p.evento("pagehide");
  p.avanzar("2026-11-26T12:00:00Z");
  assert.equal(p.raiz.dataset.tema, "noche");
  p.evento("pageshow");
  assert.equal(p.raiz.dataset.tema, "dia");
  p.avanzar("2026-11-26T23:00:00Z");
  assert.equal(p.raiz.dataset.tema, "noche");
});
