# espora.net

A site about personal writing, and professional findings.

- Eva Fernandez 

site address: [www.espora.net](https://www.espora.net/)

## Contributions

- Carlos de Huerta

## Structure

Static site, no build step, published by GitHub Pages from `master` (root).

| Path | What |
| --- | --- |
| `index.html`, `jane.html`, `books.html` | English pages (default, `x-default`) |
| `es/index.html`, `es/jane.html`, `es/books.html` | Spanish pages; every page links to its pair (EN / ES switch and `hreflang` alternates) |
| `estilo/espora.css`, `estilo/fuentes/`, `estilo/pie/` | Shared «espora» style kit (also used by regalo.espora.net). Do not edit here; change it at its source and copy it over |
| `estilo/web.css` | Styles specific to this site |
| `assets/js/goodreads.js` | Vanilla JS loader for the book shelves (labels in EN/ES, chosen by `<html lang>`) |
| `assets/*.xml` | Goodreads shelf exports read by the loader (`data-estante` on each shelf) |
| `art/`, `images/` | Artwork and illustrations |
| `config/serendipity.json` | Updated by an external automation; keep this path stable |

Home page order: philosophy (growth mindset) → manifest (values) → what we do (reading, STEAM, Jane & Co.) → apps.

Every page carries a Content Security Policy that only allows its own origin; the book pages also allow cover images from `images.gr-assets.com`. Do not add inline scripts or styles, external fonts or trackers.

Footer engraving: Plaza de Cervantes (Alcalá de Henares), based on a photo by [Raimundo Pastor](https://commons.wikimedia.org/wiki/File:Alcal%C3%A1_de_Henares_(RPS_08-11-2014)_Plaza_de_Cervantes.png), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Fonts: Newsreader and Instrument Serif (SIL Open Font License, see `estilo/fuentes/`).
