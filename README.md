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
| `estilo/espora.css`, `estilo/fuentes/` | Local copies of the shared typography and base components, with no common CDN |
| `estilo/tema.js`, `estilo/plaza.js`, `estilo/pie/`, `estilo/plaza/` | This site's automatic palette and landscape; maintained here, not synchronised from Regalo |
| `estilo/web.css` | Styles specific to this site |
| `assets/js/goodreads.js` | Vanilla JS loader for the book shelves (labels in EN/ES, chosen by `<html lang>`) |
| `assets/*.xml` | Goodreads shelf exports read by the loader (`data-estante` on each shelf) |
| `art/`, `images/` | Artwork and illustrations |
| `art/ilustraciones/` | Original generated reading/STEAM engravings and their responsive-image recipe |
| `pruebas/` | Landscape, initial palette and browser regression tests |
| `config/serendipity.json` | Updated by an external automation; keep this path stable |

Home page order: philosophy (growth mindset) → manifest (values) → what we do (reading, STEAM, Jane & Co.) → apps.

Every page carries a Content Security Policy that only allows its own origin; the book pages also allow cover images from `images.gr-assets.com`. Do not add inline scripts or styles, external fonts or trackers.

Footer engraving: Plaza de Cervantes (Alcalá de Henares), based on a photo by [Raimundo Pastor](https://commons.wikimedia.org/wiki/File:Alcal%C3%A1_de_Henares_(RPS_08-11-2014)_Plaza_de_Cervantes.png), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); the monument follows Carlo Nicoli's statue (1879) and José Noja's pedestal relief (1994). Fonts: Newsreader and Instrument Serif (SIL Open Font License, see `estilo/fuentes/`).

## A living green-ink landscape

All six pages use forest-green ink, sage accents and warm paper. Artwork and book
covers keep their original colours. The footer is progressively enhanced with a
south-facing astronomical sky, articulated storks, roof-supported nests, seasonal
London plane trees and rose beds. At night the birds return to their nests and
sleep; the Moon shows its calculated phase. This is an illustration, not a webcam
or live weather feed.

The whole page switches to a dark forest-green palette at the end of civil
twilight (Sun below −6°), including when the timeline is used. A small local
script applies the palette before the body is painted, without loading the
landscape or star catalogue. Its initial solar approximation follows Inicio;
the scene supplies precise solar altitude once loaded. Neither uses the
visitor's location or time zone. Printing stays light.

The Sun and Moon use Inicio's relative diameters: 92/2560 and 80/2560 of the
illustration width (55.2 and 48 units here). The Moon combines a pale phase,
earthshine, a soft veil and a halo with only 8–30% surface texture; it fades in
daylight and near the horizon, and disappears at new moon. Thirteen lanterns
are lit inside their drawn glass, retaining the iron frames. The town-hall
clock face has a quieter light, retaining its engraved hands and numerals.

The birds start in their nests and fly one at a time, with 2–4 minute rests
between landing and the next take-off. In their nests they look around, preen
and gently stretch instead of constantly flying across the square.

The scene uses the public square's coordinates and the calendar in Europe/Madrid,
not the visitor's time zone. It has English/Spanish pause and explanation controls,
respects reduced motion and stops outside the viewport or in a hidden tab.
Its static engraving remains available without JavaScript or if loading fails.
The static fallback is a transparent architectural engraving over the page's paper
colour, with no fixed Sun, Moon or storks; this also keeps it aligned with the
dark palette. Once ready, the animated scene cross-fades over it. All resources are
served locally; no API or new storage service is required.

The **Alcalá time** timeline previews any minute of the current day, including
while paused. **Now** restores the real clock; reloading also clears the preview.
Arrow keys move five minutes and Page Up/Down an hour. It changes the illustration
and this page's palette, never the browser clock.

**Applications have a separate identity.** Regalo keeps a slightly warmer olive
green and a compact text footer, without this landscape, timeline or automatic
day/night palette. Do not copy the entire `estilo/` directory between the sites.

## Reading and STEAM illustrations

The home pages use two original AI-generated engravings, created on 30 November
2026 as one visual family: forest-green hatching, sage, a restrained ochre accent
and ivory paper. Reading becomes a garden growing from an open book, with a pen
and loose page; STEAM becomes a workshop-garden combining observation, circuits,
gears, a bridge, a brush and geometric orbits. There are no borrowed photographs
or book covers in these illustrations.

The unchanged PNG masters are `art/ilustraciones/lectura.png` and `steam.png`.
`preparar.py` fits them on matching 3:2 sheets without cropping, then produces
640/1024/1536-pixel AVIF, WebP and JPEG versions. Both languages use the same
images and translated alternative text. At night, only these new engravings
become light ink on dark paper; original artworks and book covers are not inverted.

Run the recipe on the development machine with the dependencies in
`art/ilustraciones/requirements.txt`:

```sh
python art/ilustraciones/preparar.py
```

## Tests

The site still needs no build step. On the development machine with Node 24:

```sh
npm ci
npm test
npx playwright install chromium  # first setup only
python3 -m http.server 8799 --bind 127.0.0.1
# In another terminal; close the server when finished:
BASE=http://127.0.0.1:8799 npm run test:navegador
```

The browser checks all six pages' initial night palette, lunar rendering,
responsive illustrations, seasons, motion, pause, simulated time, visitor time
zones, CSP and static fallback. Output goes to `test-output/plaza/` or `SALIDA`.
`BASE=https://www.espora.net npm run test:navegador` is read-only.
GitHub Actions runs the same checks. Classic Pages publishes independently of
that workflow, so run the checks before pushing.

See [`estilo/plaza/ORIGEN.md`](estilo/plaza/ORIGEN.md) for sources, licences, the
projection, nest locations and botanical interpretation. The original square's
masters and mask generator remain archived in Regalo's `arte/`; the current
renderer and tests live here. `POSTER=1` saves a new summer poster alongside
the browser results. Never extract the architectural mask from that poster:
it must come from the clean master, without rendered birds or foliage.
When only part of the master changes (as with the Cervantes monument on
30/11/2026), graft just that masked area from the new capture into the existing
social poster, so the captured storks and foliage stay identical, then run
`arte/preparar-plaza.py` again. It generates transparent AVIF/WebP/PNG reserves
named `plaza-cervantes-reserva-*` at 640/1024/1536, the social
`plaza-cervantes-cartel.jpg`, and the architectural layer. The distinct reserve
names avoid serving a cached copy of the previous static fallback; the old JPEG
and AVIF/WebP paths remain unchanged. Copy the generated outputs from `--destino` into
`estilo/pie/`.
