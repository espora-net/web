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
| `estilo/espora.css`, `estilo/plaza.js`, `estilo/fuentes/`, `estilo/pie/`, `estilo/plaza/` | Shared «espora» style kit, also used by regalo.espora.net. Edit its [source in Regalo](https://github.com/espora-net/regalo/tree/main/web/estilo), then copy it here without overwriting `web.css` |
| `estilo/web.css` | Styles specific to this site |
| `assets/js/goodreads.js` | Vanilla JS loader for the book shelves (labels in EN/ES, chosen by `<html lang>`) |
| `assets/*.xml` | Goodreads shelf exports read by the loader (`data-estante` on each shelf) |
| `art/`, `images/` | Artwork and illustrations |
| `config/serendipity.json` | Updated by an external automation; keep this path stable |

Home page order: philosophy (growth mindset) → manifest (values) → what we do (reading, STEAM, Jane & Co.) → apps.

Every page carries a Content Security Policy that only allows its own origin; the book pages also allow cover images from `images.gr-assets.com`. Do not add inline scripts or styles, external fonts or trackers.

Footer engraving: Plaza de Cervantes (Alcalá de Henares), based on a photo by [Raimundo Pastor](https://commons.wikimedia.org/wiki/File:Alcal%C3%A1_de_Henares_(RPS_08-11-2014)_Plaza_de_Cervantes.png), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Fonts: Newsreader and Instrument Serif (SIL Open Font License, see `estilo/fuentes/`).

## A living green-ink landscape

All six pages use forest-green ink, sage accents and warm paper. Artwork and book
covers keep their original colours. The footer is progressively enhanced with a
south-facing astronomical sky, articulated storks, roof-supported nests, seasonal
London plane trees and rose beds. At night the birds return to their nests and
sleep; the Moon shows its calculated phase. This is an illustration, not a webcam
or live weather feed.

The birds start in their nests and fly one at a time, with 2–4 minute rests
between landing and the next take-off. In their nests they look around, preen
and gently stretch instead of constantly flying across the square.

The scene uses the public square's coordinates and the calendar in Europe/Madrid,
not the visitor's time zone. It has English/Spanish pause and explanation controls,
respects reduced motion and stops outside the viewport or in a hidden tab.
Its static engraving remains available without JavaScript or if loading fails.
All resources are served locally; no API or new storage service is required.

The **Alcalá time** timeline previews any minute of the current day, including
while paused. **Now** restores the real clock; reloading also clears the preview.
Arrow keys move five minutes and Page Up/Down an hour. Only the landscape's clock
changes, not the browser clock or forms in Regalo.

See [`estilo/plaza/ORIGEN.md`](estilo/plaza/ORIGEN.md) for sources, licences, the
projection, nest locations and botanical interpretation. The generator, masters
and scene tests live in Regalo (`arte/` and `pruebas/`); test this site with
`BASE=http://127.0.0.1:8799 PAGINA=/es/index.html node pruebas/plaza-browser.mjs`
from that repository while serving this checkout on that address.
