// Estantes de libros de books.html y es/books.html.
// Lee las exportaciones de Goodreads (assets/*.xml, una por estante) y las pinta solo con DOM seguro (textContent, nada de innerHTML).
// Cada estante es un <section data-estante="ruta del XML"> con un <ol class="libros"> y un <p class="estante-cuenta">.
(() => {
  'use strict';

  const TEXTOS = {
    en: { cargando: 'Loading…', libros: (n) => (n === 1 ? '1 book' : `${n} books`), error: 'This shelf could not be loaded.' },
    es: { cargando: 'Cargando…', libros: (n) => (n === 1 ? '1 libro' : `${n} libros`), error: 'No se ha podido cargar este estante.' },
  };
  const t = TEXTOS[(document.documentElement.lang || 'en').slice(0, 2)] || TEXTOS.en;
  // Las portadas solo pueden venir de aquí (es lo que permite la CSP de la página); el resto se dibuja como tapa tipográfica.
  const PORTADAS = 'https://images.gr-assets.com/';

  const hijo = (el, nombre) => {
    if (!el) return null;
    for (const c of el.children) if (c.localName === nombre) return c;
    return null;
  };
  const texto = (el, nombre) => (hijo(el, nombre)?.textContent || '').trim();
  const enlaceSeguro = (valor) => {
    try {
      const url = new URL(valor);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    } catch { return null; }
  };
  const crear = (etiqueta, clase, contenido) => {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (contenido) el.textContent = contenido;
    return el;
  };

  function tapaTipografica(tapa, titulo) {
    tapa.classList.add('sin-portada');
    tapa.append(crear('span', 'tapa-titulo', titulo), crear('span', 'tapa-marca', 'espora'));
  }

  function libro(book) {
    const titulo = texto(book, 'title');
    const autores = [...(hijo(book, 'authors')?.children || [])].map((a) => texto(a, 'name')).filter(Boolean).join(', ');
    const enlace = enlaceSeguro(texto(book, 'link'));
    const portada = texto(book, 'image_url');

    const li = crear('li', 'libro');
    const caja = crear(enlace ? 'a' : 'div');
    if (enlace) caja.href = enlace;

    const tapa = crear('span', 'libro-tapa');
    tapa.setAttribute('aria-hidden', 'true');
    if (portada.startsWith(PORTADAS)) {
      const img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => { img.remove(); tapaTipografica(tapa, titulo); }, { once: true });
      img.src = portada;
      tapa.append(img);
    } else {
      tapaTipografica(tapa, titulo);
    }

    caja.append(tapa, crear('span', 'libro-titulo', titulo));
    if (autores) caja.append(crear('span', 'libro-autor', autores));
    li.append(caja);
    return li;
  }

  async function cargar(estante) {
    const lista = estante.querySelector('.libros');
    const cuenta = estante.querySelector('.estante-cuenta');
    if (!lista) return;
    if (cuenta) cuenta.textContent = t.cargando;
    try {
      const respuesta = await fetch(new URL(estante.dataset.estante, document.baseURI));
      if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
      const xml = new DOMParser().parseFromString(await respuesta.text(), 'application/xml');
      if (xml.querySelector('parsererror')) throw new Error('XML no válido');
      const libros = [...xml.querySelectorAll('review > book')].map(libro);
      lista.replaceChildren(...libros);
      if (cuenta) cuenta.textContent = t.libros(libros.length);
    } catch (error) {
      console.warn('Estante sin cargar:', estante.dataset.estante, error);
      if (cuenta) cuenta.textContent = t.error;
    }
  }

  const iniciar = () => document.querySelectorAll('[data-estante]').forEach(cargar);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
