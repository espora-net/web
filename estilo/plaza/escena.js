import { ANCHO, ALTO, NIDOS, estadoDe, brilloEstrella, proyectar, interpolarAstro, mezcla, rgb, suave, limita, minutosDe, fechaEnHora } from "./modelo.js";
import { crearCiguenas, avanzarCiguenas, pintarCiguena, pintarNido } from "./ciguenas.js";
import { crearVegetacion, pintarVegetacion } from "./vegetacion.js";
import { crearAstros } from "./astros.js";

const PASO = 1 / 60;
const INTERVALO_CIELO = 30_000;
const recurso = (ruta) => new URL(ruta, import.meta.url);
// Centros y vidrio interior medidos sobre el maestro normalizado, no sobre postes ni remates.
const FAROLAS = [
  [618, 442, 15, 16], [574, 483, 14, 17], [657, 483, 14, 17],
  [564, 583, 9, 10], [551, 600, 7, 10], [578, 601, 7, 10],
  [513, 622.5, 6, 8.5], [530, 619, 4, 8],
  [994, 592, 10, 12], [963, 600, 9, 12],
  [904, 645, 5, 8], [936, 637, 5, 8], [1011, 648, 5, 8],
];
const RELOJ = { x: 1443, y: 415.3, rx: 10.3, ry: 11.4 };

async function imagen(ruta) {
  const img = new Image();
  img.src = recurso(ruta).href;
  await img.decode();
  return img;
}

function capa(doc, ancho = ANCHO, alto = ALTO) {
  const c = doc.createElement("canvas");
  c.width = ancho; c.height = alto;
  return c;
}

export async function crearEscena(canvas, notificar, fallar) {
  const [arquitectura, mapa, respuesta] = await Promise.all([
    imagen("../pie/plaza-cervantes-capa.webp"),
    imagen("./vendor/luna-lro/albedo.webp"),
    fetch(recurso("./catalogo-estrellas.json"), { signal: AbortSignal.timeout(15_000) }),
  ]);
  if (!respuesta.ok) throw new Error(`Catalogo de estrellas: HTTP ${respuesta.status}`);
  const catalogo = await respuesta.json(), doc = canvas.ownerDocument;
  const contexto = canvas.getContext("2d", { alpha: false });
  if (!contexto) throw new Error("Canvas 2D no disponible");
  const fondo = capa(doc), terreno = capa(doc), textura = capa(doc, mapa.naturalWidth, mapa.naturalHeight);
  const fondoCtx = fondo.getContext("2d"), terrenoCtx = terreno.getContext("2d", { willReadFrequently: true });
  const texturaCtx = textura.getContext("2d", { willReadFrequently: true });
  texturaCtx.drawImage(mapa, 0, 0);
  const albedo = texturaCtx.getImageData(0, 0, textura.width, textura.height);
  const astros = crearAstros(doc, albedo);
  terrenoCtx.drawImage(arquitectura, 0, 0, ANCHO, ALTO);
  const tinta = terrenoCtx.getImageData(0, 0, ANCHO, ALTO);
  let estado, siguiente, bandada, vegetacion, estrellas, claveVegetal;
  let activo = false, destruida = false, raf = 0, anterior = 0, ultimoDibujo = 0, acumulado = 0;
  let instante = Date.now(), fotogramas = 0, ultimoEstadoAves = "";
  let horaElegida = null, cambioHora = false, rafHora = 0;

  function alumbrar(luz) {
    const ctx = terrenoCtx;
    function halo(x, y, radio, intensidad) {
      const gradiente = ctx.createRadialGradient(x, y, 0, x, y, radio);
      gradiente.addColorStop(0, rgb([236, 204, 133], intensidad * luz));
      gradiente.addColorStop(1, rgb([236, 204, 133], 0));
      ctx.fillStyle = gradiente; ctx.fillRect(x - radio, y - radio, radio * 2, radio * 2);
    }
    function recuperar(trazo, x, y, ancho, alto, intensidad) {
      const izquierda = x - ancho / 2, arriba = y - alto / 2;
      ctx.save(); ctx.clip(trazo);
      ctx.globalAlpha = intensidad * luz;
      ctx.drawImage(arquitectura,
        izquierda * arquitectura.naturalWidth / ANCHO, arriba * arquitectura.naturalHeight / ALTO,
        ancho * arquitectura.naturalWidth / ANCHO, alto * arquitectura.naturalHeight / ALTO,
        izquierda, arriba, ancho, alto);
      // Calidez sobre el papel original: se conservan los hierros, las cifras y las agujas.
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = rgb([255, 225, 163], .3 * luz);
      ctx.fillRect(izquierda, arriba, ancho, alto);
      ctx.restore();
    }
    for (const [x, y, ancho, alto] of FAROLAS) {
      halo(x, y, Math.max(ancho, alto) * 1.9, .14);
      const vidrio = new Path2D();
      vidrio.moveTo(x - ancho / 2, y - alto / 2);
      vidrio.lineTo(x + ancho / 2, y - alto / 2);
      vidrio.lineTo(x + ancho * .34, y + alto / 2);
      vidrio.lineTo(x - ancho * .34, y + alto / 2); vidrio.closePath();
      recuperar(vidrio, x, y, ancho, alto, .78);
    }
    const { x, y, rx, ry } = RELOJ, esfera = new Path2D();
    esfera.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    halo(x, y, ry * 2, .035);
    recuperar(esfera, x, y, rx * 2, ry * 2, .32);
  }

  function actualizarCielo() {
    estado = estadoDe(new Date(instante), catalogo);
    siguiente = estadoDe(new Date(instante + INTERVALO_CIELO), catalogo);
    if (!bandada || cambioHora) bandada = crearCiguenas(estado.actividad);
    const { noche } = estado;
    const crepusculo = suave(-16, -4, estado.sol.altura) * (1 - suave(-3, 15, estado.sol.altura));
    const cima = mezcla([241, 246, 230], [8, 28, 23], noche);
    const horizonte = mezcla(mezcla([234, 240, 221], [232, 194, 145], crepusculo * 0.65), [38, 65, 47], noche * 0.84);
    const gradiente = fondoCtx.createLinearGradient(0, 0, 0, 640);
    gradiente.addColorStop(0, rgb(cima)); gradiente.addColorStop(0.64, rgb(mezcla(cima, horizonte, 0.55)));
    gradiente.addColorStop(1, rgb(horizonte));
    fondoCtx.fillStyle = gradiente; fondoCtx.fillRect(0, 0, ANCHO, ALTO);
    estrellas = estado.estrellas.map((e, i) => ({ ...e, siguiente: siguiente.estrellas[i], brillo: brilloEstrella(e, estado) }))
      .filter((e) => e.brillo > 0.003 && (proyectar(e.azimut, e.altura) || proyectar(e.siguiente.azimut, e.siguiente.altura)));
    astros.actualizar(estado);
    const luzLuna = estado.luna.fraccionIluminada * suave(0, 55, estado.luna.altura);
    const clave = `${Math.round(estado.vegetal.dia * 4)}:${Math.round(noche * 32)}:${Math.round(luzLuna * 24)}`;
    if (clave !== claveVegetal) {
      terrenoCtx.clearRect(0, 0, ANCHO, ALTO);
      terrenoCtx.drawImage(arquitectura, 0, 0, ANCHO, ALTO);
      terrenoCtx.globalCompositeOperation = "source-atop";
      terrenoCtx.fillStyle = rgb([13, 35, 26], noche * (0.78 - 0.1 * luzLuna));
      terrenoCtx.fillRect(0, 0, ANCHO, ALTO);
      terrenoCtx.globalCompositeOperation = "source-over";
      const luz = suave(0.35, 0.85, noche);
      if (luz > 0) alumbrar(luz);
      vegetacion = crearVegetacion(doc, estado, tinta);
      claveVegetal = clave;
    }
    canvas.dataset.momento = estado.momento;
    canvas.dataset.estacion = estado.vegetal.estacion;
    notificar({ ...estado, minutos: minutosDe(estado.fecha), simulada: horaElegida !== null });
    cambioHora = false;
  }

  function actualizarReloj() {
    instante = horaElegida ?? Date.now();
    if (cambioHora || instante - estado.fecha.getTime() >= INTERVALO_CIELO || instante < estado.fecha.getTime()) actualizarCielo();
  }

  function posicion(antes, despues, t) {
    const p = interpolarAstro(
      { ...antes, altura: antes.alturaAparente ?? antes.altura },
      { ...despues, altura: despues.alturaAparente ?? despues.altura }, t,
    );
    return proyectar(p.azimut, p.altura);
  }

  function dibujar() {
    if (destruida || !canvas.width || !canvas.height) return;
    const ctx = contexto, t = limita((instante - estado.fecha.getTime()) / INTERVALO_CIELO);
    ctx.setTransform(canvas.width / ANCHO, 0, 0, canvas.height / ALTO, 0, 0);
    ctx.drawImage(fondo, 0, 0);
    for (const estrella of estrellas) {
      const p = posicion(estrella, estrella.siguiente, t);
      if (!p) continue;
      const centelleo = 0.87 + 0.13 * Math.sin(bandada.tiempo * (1.1 + estrella.magnitud * 0.1) + estrella.azimut * 5);
      const radio = limita(1.3 - estrella.magnitud * 0.17, 0.42, 1.7);
      ctx.fillStyle = rgb(estrella.indiceColor > 0.8 ? [244, 221, 171] : [230, 240, 218], estrella.brillo * centelleo);
      ctx.beginPath(); ctx.arc(p.x, p.y, radio, 0, Math.PI * 2); ctx.fill();
      if (estrella.magnitud < 0.6) {
        ctx.fillStyle = "rgb(229 236 207 / .07)";
        ctx.beginPath(); ctx.arc(p.x, p.y, radio * 3.1, 0, Math.PI * 2); ctx.fill();
      }
    }
    astros.pintar(ctx, posicion(estado.sol, siguiente.sol, t), posicion(estado.luna, siguiente.luna, t));
    for (const ave of [...bandada.aves].sort((a, b) => b.z - a.z)) {
      if (ave.estado === "vuelo") pintarCiguena(ctx, ave, bandada.tiempo, estado.noche);
    }
    ctx.drawImage(terreno, 0, 0);
    pintarVegetacion(ctx, vegetacion, bandada.tiempo, estado);
    for (const nido of NIDOS) pintarNido(ctx, nido, estado.noche);
    for (const ave of bandada.aves) {
      if (ave.estado !== "vuelo") pintarCiguena(ctx, ave, bandada.tiempo, estado.noche);
    }
    for (const nido of NIDOS) pintarNido(ctx, nido, estado.noche, true);
    const estados = bandada.aves.map((a) => a.estado).join(",");
    if (estados !== ultimoEstadoAves) {
      canvas.dataset.aves = estados; ultimoEstadoAves = estados;
    }
    canvas.dataset.fotograma = String(++fotogramas);
  }

  function errorDeDibujo(error) {
    suspender(); cancelAnimationFrame(rafHora); destruida = true; observador.disconnect(); fallar(error);
  }

  function fotograma(ahora) {
    if (!activo || destruida) return;
    raf = requestAnimationFrame(fotograma);
    const intervalo = 1000 / 30, desdeDibujo = ahora - ultimoDibujo;
    if (desdeDibujo < intervalo) return;
    try {
      actualizarReloj();
      const dt = anterior ? Math.min((ahora - anterior) / 1000, 0.1) : 0;
      anterior = ahora; ultimoDibujo = ahora - (desdeDibujo % intervalo); acumulado += dt;
      while (acumulado >= PASO) {
        avanzarCiguenas(bandada, PASO, estado.actividad); acumulado -= PASO;
      }
      dibujar();
    } catch (error) {
      errorDeDibujo(error);
    }
  }

  function redimensionar() {
    const ancho = canvas.getBoundingClientRect().width;
    if (!ancho) return;
    const dpr = Math.min(devicePixelRatio || 1, 2, 2400 / ancho);
    canvas.width = Math.round(ancho * dpr);
    canvas.height = Math.round(canvas.width * ALTO / ANCHO);
    dibujar();
  }

  function suspender() {
    activo = false; cancelAnimationFrame(raf); raf = 0; anterior = 0; acumulado = 0;
  }

  actualizarCielo();
  redimensionar();
  const observador = new ResizeObserver(() => {
    try { redimensionar(); } catch (error) { errorDeDibujo(error); }
  });
  observador.observe(canvas);
  canvas.addEventListener("contextlost", () => errorDeDibujo(new Error("Se perdio el contexto grafico")), { once: true });
  return {
    fijarHora(minutos) {
      if (destruida) return;
      horaElegida = minutos === null ? null : fechaEnHora(new Date(), minutos).getTime();
      cambioHora = true;
      if (!rafHora) rafHora = requestAnimationFrame(() => {
        rafHora = 0;
        if (!cambioHora || destruida) return;
        try { actualizarReloj(); dibujar(); } catch (error) { errorDeDibujo(error); }
      });
    },
    activar(continuar) {
      if (destruida) return;
      if (!continuar) { suspender(); return; }
      if (activo) return;
      try {
        instante = horaElegida ?? Date.now(); actualizarCielo(); activo = true;
        raf = requestAnimationFrame(fotograma);
      } catch (error) { errorDeDibujo(error); }
    },
    destruir() { suspender(); cancelAnimationFrame(rafHora); observador.disconnect(); destruida = true; },
  };
}
