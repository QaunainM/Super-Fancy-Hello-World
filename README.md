# Hello, World — A Letterpress Hello World

The fanciest Hello World page around — a tactile, zero-build template
jam-packed with modern features, styles and interactions, built for others to
make their own.

Vanilla HTML, CSS and JavaScript with Three.js via CDN: it combines 24-language
typography, glyph-sampled particle physics, a rotating country globe, live
weather and synthesised Web Audio in a single sheet ready to fork and adapt.
The colours, timing, globe, weather, sound and particles are already in place
and can be adapted to another project.

**[View Live Demo →](https://qaunainm.github.io/Hello-World-Super-Fancy/)**

![Super Fancy Hello World on the Blue proof](docs/screenshot.jpg)

---

## Highlights

### Typography & Letterpress Motion

* **24 Languages + RTL Support:** Cycles automatically through 24 scripts —
  including right-to-left Arabic and Farsi — while keeping code snippets
  strictly left-to-right.
* **Single-Line Auto-Fit:** Every greeting is measured off-screen and scaled to
  fill the sheet cleanly on one line without wrapping.
* **Impression Physics:** Each language change triggers a mechanical strike
  animation with a misregistered proof-colour ghost. Letters overshoot and
  settle like sprung metal, scatter like loose type on click, and dodge the
  cursor.
* **Five Colour Proofs:** Switch between *Day*, *Night*, *Blue*, *Pink* and
  *Green* (`T` key or masthead dots). Preferences persist in `localStorage` and
  tint text selection to match the active proof.

### 3D WebGL & Environment

* **Glyph-Ringed Particle Dust:** A Three.js particle field samples the outline
  of the active greeting, parting and swirling around the pointer while tilting
  the sheet in 3D. Autonomous dust formations (*burst*, *vortex*, *wave*,
  *scatter*) trigger every 6–12 seconds.
* **Particle Birds:** Two 138-point articulated birds cross the sheet at
  independent randomized intervals, heights, scales and wingbeat speeds in the
  active proof colour.
* **Interactive Dotted Globe:** Built from public-domain Natural Earth outlines,
  the globe spins smoothly, supports click-and-drag rotation, and automatically
  eases to pin the current language's country.
* **Live Local Weather:** Fetches current conditions for each language's
  reference city via Open-Meteo (free, no API key required).

### Sound, Controls & Polish

* **Zero-Asset Generative Audio:** Three procedural synth tracks (*Press*,
  *Still*, *Carousel*) plus synthesized print-shop Foley — platen thunks on
  strike, paper rustles on proof changes and hover ticks — built purely with the
  Web Audio API.
* **Keyboard & Deep Linking:** Full keyboard navigation (`Arrows`, `WASD`,
  `Space`, `T`, and `?` for the shortcut overlay) plus URL state syncing
  (`?lang=ja&theme=blue`).
* **Print & PWA Ready:** Includes a dedicated `@media print` stylesheet
  (turning the page into a clean black-on-white proof sheet on `Ctrl+P`), a web
  manifest, a network-first offline service worker, and custom
  registration-mark cursors and favicons.

---

## Languages

The proof cycles through all 24 languages, each paired with a genuine one-line
`hello, world` in a different programming language:

| Language | Greeting | Hello world in |
| --- | --- | --- |
| English | Hello, world. | Python |
| French · Français | Bonjour, le monde. | Ruby |
| German · Deutsch | Hallo, Welt! | Rust |
| Spanish · Español | ¡Hola, mundo! | Perl |
| Italian · Italiano | Ciao, mondo! | C |
| Portuguese · Português | Olá, mundo! | Go |
| Japanese · 日本語 | こんにちは世界 | Java |
| Welsh · Cymraeg | Helo, byd! | Elixir |
| Arabic · العربية | مرحبا بالعالم | PHP |
| Farsi · فارسی | سلام دنیا | Swift |
| Chinese · 中文 | 你好，世界 | Kotlin |
| Russian · Русский | Привет, мир! | C# |
| Turkish · Türkçe | Merhaba, dünya! | TypeScript |
| Hindi · हिन्दी | नमस्ते, दुनिया! | Dart |
| Korean · 한국어 | 안녕, 세상! | Scala |
| Vietnamese · Tiếng Việt | Xin chào, thế giới! | Lua |
| Georgian · ქართული | გამარჯობა, მსოფლიო! | Crystal |
| Thai · ไทย | สวัสดีชาวโลก | Julia |
| Swedish · Svenska | Hej, världen! | Groovy |
| Icelandic · Íslenska | Halló, heimur! | Fortran |
| Greek · Ελληνικά | Γειά σου, κόσμε! | Nim |
| Swahili · Kiswahili | Habari, dunia! | Racket |
| Dutch · Nederlands | Hallo, wereld! | OCaml |
| Indonesian · Bahasa Indonesia | Halo, dunia! | Erlang |

## Quick Start

Because the project loads Three.js, Google Fonts, flag assets and Open-Meteo
data over HTTP/HTTPS, serve the directory locally rather than opening
`index.html` directly via `file://`:

```bash
git clone https://github.com/QaunainM/Hello-World-Super-Fancy.git
cd Hello-World-Super-Fancy
python -m http.server 4173
```

Open `http://localhost:4173` in your browser. No `npm install` or build step
required.

## Project Structure

```
├── index.html            # Markup, subsetted font links, theme bootstrap, import map
├── style.css             # Proof palettes, typography, layout, keyframe animations
├── script.js             # Language data, coordinates, keyboard handling, cycle timer
├── scene.js              # Three.js particle field, particle birds, dotted globe, 3D tilt
├── audio.js              # Web Audio procedural soundtrack & print-shop Foley
├── cursor.js             # Custom registration-mark cursor for fine pointers
├── world.js              # Natural Earth 1:110m country outlines (public domain)
├── manifest.webmanifest  # Installable PWA configuration
├── sw.js                 # Network-first offline service worker
├── favicon.svg           # Registration-mark tab icon
├── og-image.png          # 1200×630 social share card
├── robots.txt            # Crawler directives
├── sitemap.xml           # Search engine sitemap
└── docs/                 # README preview assets
```

## Under the Hood

* **The Sheet:** A `.sheet` container fills the viewport over a `--bed`-coloured
  background, inset by a gutter with corner crop marks. Content flows in a flex
  column: masthead, centred greeting stage, and a colophon containing the source
  line, language list and control hints.
* **CSS Custom Properties:** All palettes are defined once per proof via
  `:root[data-theme="..."]` (`--bed`, `--paper`, `--ink`, `--proof`). An inline
  script in `<head>` applies any saved theme before first paint to prevent
  flashing. Each masthead switcher dot renders in its own proof colour with a
  single outline that shifts from `--ink` to `--proof` when active.
* **Subsetting & Off-Screen Fit:** Display type uses Bodoni Moda (italicised in
  the colophon) paired with IBM Plex Mono for code, falling back to Noto Serif
  (JP, SC, KR, Georgian, Thai, Cyrillic, Greek, Devanagari) and Amiri (Arabic,
  Persian). CJK and Cyrillic Google Fonts requests use `&text=` subsetting so
  only the required glyphs download. To keep greetings on one line, `fit()`
  measures the text inside an off-screen, absolutely-positioned `<span>` and
  steps down the inline `font-size` — avoiding the intrinsic container
  expansion that would skew live measurement.
* **Glyph-Edge Sampling:** `scene.js` prepends a `pointer-events: none` canvas
  rendering 4,200 `THREE.Points` (1,800 below `720px`). Roughly 84% of particles
  belong to the active word: the greeting is rasterised to an off-screen 2D
  canvas using the heading's computed font, scanned at 2px intervals for glyph
  edges, and pushed outward by `clamp(0.16 × fontSize, 8px, 28px)` so dust halos
  the letterforms instead of hiding behind them. The remaining 16% drift along
  slow sine paths.
* **Spring & Cursor Physics:** Word particles spring toward their targets
  (stiffness `9`, velocity damping `0.86` per frame at 60fps) and swirl
  tangentially outside a `3.6`-unit radius around the pointer. Camera parallax
  tilts the sheet up to `∓5° / ±6°` with an `8px` vertical bob (temporarily
  disabled during `fit()` measurement). If WebGL is unavailable, the canvas
  removes itself cleanly.
* **Particle Birds:** Two independent `THREE.Points` silhouettes (138 points
  each: teardrop body, head and beak, 5-feather tail, and swept `9×4` grid wings
  with tip phase lag) launch independently 7–17s and 11–24s after load, then
  reschedule every 14–34s with randomised speed, scale, depth and trajectory.
* **Dotted Globe:** Natural Earth `1:110m` rings are sampled every `3.2°` of arc
  onto a sphere (`r = 1.8`) positioned to the lower right (`0.35×` view width on
  desktop). Each language passes `[lat, lon]` coordinates via the
  `sheet:render` event, easing the globe's Y-rotation along the shortest arc to
  place a proof-coloured pin facing the camera.
* **Procedural Soundtracks:** `audio.js` routes sine and triangle chord voices
  through a drifting lowpass filter layered with soft sine bells: Press
  (`D / Bm / G / Asus`, 10s chords), Still (slower, darker, sparser) and
  Carousel (brisker, brighter). Tracks advance automatically on each full
  language pass or manually via masthead controls, respecting browser autoplay
  policies until the first user gesture.
* **Self-Rescheduling Timer:** Language cycling uses a chained `setTimeout`
  (`autoStep → scheduleAuto`) rather than `setInterval` so the pause at the end
  of a full pass can breathe longer than individual steps. Any manual language
  or theme pick calls `restartAuto()` to reset the timer without halting the
  loop.
* **Reduced Motion:** Under `prefers-reduced-motion: reduce`, strike/ghost
  transitions disable, particles render a single static frame, birds are
  skipped, and the globe snaps directly to coordinates without spinning.

## Customizing as a Boilerplate

1. **Add or edit languages:** Update the `tongues` array in `script.js` with
   your greeting string, locale code, reference city and `[lat, lon]`
   coordinates.
2. **Create new colour proofs:** Duplicate a `[data-theme="..."]` block in
   `style.css` and register the theme key in `index.html` and `script.js`.
3. **Swap the centrepiece:** Replace the greeting stage in `index.html` with
   your own headline, project launch countdown or personal card — the particle
   sampler automatically traces whatever text renders inside the heading
   element.

## Credits & Licence

* **Created by:** [Qaunain Meghjee](https://github.com/QaunainM)
* **Typefaces:** Bodoni Moda, IBM Plex Mono, Noto Serif (JP/SC/KR/Georgian/Thai),
  Noto Serif Devanagari and Amiri via Google Fonts.
* **Data:** Country outlines from [Natural Earth](https://www.naturalearthdata.com/)
  (public domain); live weather from [Open-Meteo](https://open-meteo.com/).
* **Licence:** [MIT](LICENSE) — use, modify, redistribute and sell freely with
  the copyright notice preserved. Attribution is optional, though a link back to
  [github.com/QaunainM](https://github.com/QaunainM) is always appreciated.
