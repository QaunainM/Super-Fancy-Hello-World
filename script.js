/* ==========================================================================
   script.js — the language list, and everything the page does
   ==========================================================================

   HOW TO EDIT

   • LANGUAGES: edit the `tongues` array below. Each entry is:
       name      the language's own name, shown on its nav button
       lang      ISO code (used for `lang`/text shaping)
       flag      flagcdn country code for the little flag (wales uses "gb")
       coords    [latitude, longitude] — used by the globe pin and weather
       label     "English name · native name"; shown under the greeting and
                 mirrored in the top-left of the page
       greeting  the hello, world
       software  language the code line is written in
       code      the actual one-line program
       dir       optional; add "rtl" for right-to-left scripts
     If the script isn't covered by the fonts already loaded, add a font
     subset link in index.html following the &text= pattern used there.

   • TIMING: STEP_MS holds each language; PASS_GAP_MS is the extra pause
     before the colour proof and music track move on. Language order is
     reshuffled every pass — see shuffledOrder().

   • THEMES live in style.css; MUSIC lives in audio.js; 3D lives in
     scene.js. This file only dispatches events to them:
       sheet:render  — a new language is on the page
       sheet:theme   — the colour proof changed
       sheet:pass    — a full pass of all languages finished
   ========================================================================== */

const tongues = [
  {
    name: "English",
    lang: "en",
    flag: "gb",
    coords: [51.5, -0.1],
    label: "English",
    greeting: "Hello, world.",
    software: "Python",
    code: 'print("Hello, world!")',
  },
  {
    name: "Français",
    lang: "fr",
    flag: "fr",
    coords: [48.85, 2.35],
    label: "French · Français",
    greeting: "Bonjour, le monde.",
    software: "Ruby",
    code: 'puts "Bonjour, le monde."',
  },
  {
    name: "Deutsch",
    lang: "de",
    flag: "de",
    coords: [52.5, 13.4],
    label: "German · Deutsch",
    greeting: "Hallo, Welt!",
    software: "Rust",
    code: 'println!("Hallo, Welt!");',
  },
  {
    name: "Español",
    lang: "es",
    flag: "es",
    coords: [40.4, -3.7],
    label: "Spanish · Español",
    greeting: "¡Hola, mundo!",
    software: "Perl",
    code: 'print "¡Hola, mundo!\\n";',
  },
  {
    name: "Italiano",
    lang: "it",
    flag: "it",
    coords: [41.9, 12.5],
    label: "Italian · Italiano",
    greeting: "Ciao, mondo!",
    software: "C",
    code: 'puts("Ciao, mondo!");',
  },
  {
    name: "Português",
    lang: "pt",
    flag: "pt",
    coords: [38.7, -9.1],
    label: "Portuguese · Português",
    greeting: "Olá, mundo!",
    software: "Go",
    code: 'fmt.Println("Olá, mundo!")',
  },
  {
    name: "日本語",
    lang: "ja",
    flag: "jp",
    coords: [35.7, 139.7],
    label: "Japanese · 日本語",
    greeting: "こんにちは世界",
    software: "Java",
    code: 'System.out.println("こんにちは世界");',
  },
  {
    name: "Cymraeg",
    lang: "cy",
    flag: "gb-wls",
    coords: [51.5, -3.2],
    label: "Welsh · Cymraeg",
    greeting: "Helo, byd!",
    software: "Elixir",
    code: 'IO.puts "Helo, byd!"',
  },
  {
    name: "العربية",
    lang: "ar",
    flag: "lb",
    coords: [33.89, 35.5],
    dir: "rtl",
    label: "Arabic · العربية",
    greeting: "مرحبا بالعالم",
    software: "PHP",
    code: 'echo "مرحبا بالعالم";',
  },
  {
    name: "فارسی",
    lang: "fa",
    flag: "ir",
    coords: [35.7, 51.4],
    dir: "rtl",
    label: "Farsi · فارسی",
    greeting: "سلام دنیا",
    software: "Swift",
    code: 'print("سلام دنیا")',
  },
  {
    name: "中文",
    lang: "zh",
    flag: "cn",
    coords: [39.9, 116.4],
    label: "Chinese · 中文",
    greeting: "你好，世界",
    software: "Kotlin",
    code: 'println("你好，世界")',
  },
  {
    name: "Русский",
    lang: "ru",
    flag: "ru",
    coords: [55.8, 37.6],
    label: "Russian · Русский",
    greeting: "Привет, мир!",
    software: "C#",
    code: 'Console.WriteLine("Привет, мир!");',
  },
  {
    name: "Türkçe",
    lang: "tr",
    flag: "tr",
    coords: [39.9, 32.9],
    label: "Turkish · Türkçe",
    greeting: "Merhaba, dünya!",
    software: "TypeScript",
    code: 'console.log("Merhaba, dünya!");',
  },
  {
    name: "हिन्दी",
    lang: "hi",
    flag: "in",
    coords: [28.6, 77.2],
    label: "Hindi · हिन्दी",
    greeting: "नमस्ते, दुनिया!",
    software: "Dart",
    code: 'print("नमस्ते, दुनिया!");',
  },
  {
    name: "한국어",
    lang: "ko",
    flag: "kr",
    coords: [37.6, 127.0],
    label: "Korean · 한국어",
    greeting: "안녕, 세상!",
    software: "Scala",
    code: 'println("안녕, 세상!")',
  },
  {
    name: "Tiếng Việt",
    lang: "vi",
    flag: "vn",
    coords: [21.0, 105.8],
    label: "Vietnamese · Tiếng Việt",
    greeting: "Xin chào, thế giới!",
    software: "Lua",
    code: 'print("Xin chào, thế giới!")',
  },
  {
    name: "ქართული",
    lang: "ka",
    flag: "ge",
    coords: [41.7, 44.8],
    label: "Georgian · ქართული",
    greeting: "გამარჯობა, მსოფლიო!",
    software: "Crystal",
    code: 'puts "გამარჯობა, მსოფლიო!"',
  },
  {
    name: "ไทย",
    lang: "th",
    flag: "th",
    coords: [13.75, 100.5],
    label: "Thai · ไทย",
    greeting: "สวัสดีชาวโลก",
    software: "Julia",
    code: 'println("สวัสดีชาวโลก")',
  },
  {
    name: "Svenska",
    lang: "sv",
    flag: "se",
    coords: [59.33, 18.07],
    label: "Swedish · Svenska",
    greeting: "Hej, världen!",
    software: "Groovy",
    code: 'println "Hej, världen!"',
  },
  {
    name: "Íslenska",
    lang: "is",
    flag: "is",
    coords: [64.15, -21.94],
    label: "Icelandic · Íslenska",
    greeting: "Halló, heimur!",
    software: "Fortran",
    code: 'print *, "Halló, heimur!"',
  },
  {
    name: "Ελληνικά",
    lang: "el",
    flag: "gr",
    coords: [37.98, 23.73],
    label: "Greek · Ελληνικά",
    greeting: "Γειά σου, κόσμε!",
    software: "Nim",
    code: 'echo "Γειά σου, κόσμε!"',
  },
  {
    name: "Kiswahili",
    lang: "sw",
    flag: "tz",
    coords: [-6.79, 39.28],
    label: "Swahili · Kiswahili",
    greeting: "Habari, dunia!",
    software: "Racket",
    code: '(displayln "Habari, dunia!")',
  },
  {
    name: "Nederlands",
    lang: "nl",
    flag: "nl",
    coords: [52.37, 4.9],
    label: "Dutch · Nederlands",
    greeting: "Hallo, wereld!",
    software: "OCaml",
    code: 'print_endline "Hallo, wereld!"',
  },
  {
    name: "Indonesian",
    lang: "id",
    flag: "id",
    coords: [-6.21, 106.85],
    label: "Indonesian · Bahasa Indonesia",
    greeting: "Halo, dunia!",
    software: "Erlang",
    code: 'io:format("Halo, dunia!~n").',
  },
];

const greetingEl = document.getElementById("greeting");
const sourceEl = document.getElementById("source");
const softwareEl = document.getElementById("software");
const mastheadFlagEl = document.getElementById("masthead-flag");
const mastheadLanguageEl = document.getElementById("masthead-language");
const languageNameEl = document.getElementById("language-name");
const languageNameTextEl = document.getElementById("language-name-text");
const languageFlagEl = document.getElementById("language-flag");
const nav = document.getElementById("tongues");

let currentIndex = 0;

// The greeting is one line, shrunk to fit; these tune that fit.
const MIN_FONT_SIZE = 24;
const FIT_FACTOR = 0.98;

nav.innerHTML = tongues
  .map(
    (t, i) =>
      `<li><button type="button" data-i="${i}" lang="${t.lang}" aria-pressed="${i === 0}">${t.name}</button></li>`
  )
  .join("");

const buttons = nav.querySelectorAll("button");

// Off-screen copy of the greeting, measured unbroken so the layout
// itself can never stretch the sheet while we size the type.
const measure = document.createElement("span");
measure.setAttribute("aria-hidden", "true");
measure.style.cssText =
  "position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none;";

// Set the greeting on one line, shrunk to the measure when it overflows.
function fit() {
  // The sheet may be tilted in 3D; measure it flat so projection can't skew the fit.
  document.documentElement.classList.add("measuring");
  try {
    greetingEl.style.fontSize = "";
    measure.textContent = greetingEl.getAttribute("aria-label") || greetingEl.textContent;
    greetingEl.appendChild(measure);
    const available = greetingEl.parentElement.clientWidth;
    const natural = measure.getBoundingClientRect().width;
    const size = parseFloat(getComputedStyle(greetingEl).fontSize);
    measure.remove();
    if (available > 0 && natural > available) {
      greetingEl.style.fontSize =
        Math.max(MIN_FONT_SIZE, size * (available / natural) * FIT_FACTOR) + "px";
    }
  } finally {
    document.documentElement.classList.remove("measuring");
  }
  // Absolute letter positions are measured in px, so they must be rebuilt
  // whenever fit() changes the font size (resize, webfont arrival, new text).
  // The spans can measure a hair wider than the fitted text, so shrink again
  // until the real glyph extents fit the heading box.
  if (greetingEl.querySelector(".letter")) {
    const label = greetingEl.getAttribute("aria-label");
    buildLetterSpans(greetingEl, label);
    for (let pass = 0; pass < 3; pass++) {
      let extent = 0;
      for (const span of greetingEl.querySelectorAll(".letter")) {
        extent = Math.max(extent, span.offsetLeft + span.offsetWidth);
      }
      const limit = greetingEl.clientWidth;
      if (!limit || extent <= limit + 0.5) break;
      const size = parseFloat(getComputedStyle(greetingEl).fontSize);
      greetingEl.style.fontSize =
        Math.max(MIN_FONT_SIZE, size * (limit / extent) * 0.99) + "px";
      buildLetterSpans(greetingEl, label);
    }
  }
}

// Weather: Open-Meteo (free, keyless). Current conditions are fetched for the
// language's coordinates, cached for ten minutes, and shown as an icon plus
// degrees beneath the caption; any failure simply hides the line.

const weatherEl = document.getElementById("weather");
const weatherIconEl = document.getElementById("weather-icon");
const weatherTempEl = document.getElementById("weather-temp");

const WEATHER_ICONS = {
  clear:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>',
  partly:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M9 2.8v1.4M9 11.8v1.4M3.8 8h1.4M12.8 8h1.4M5.4 4.4l1 1M11.6 10.6l1 1M12.6 4.4l-1 1M6.4 10.6l-1 1"/><path d="M8 19h8.5a3 3 0 0 0 .3-5.98A4.4 4.4 0 0 0 8.4 12 3.6 3.6 0 0 0 8 19z"/></svg>',
  cloudy:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M7 17.5h9.5a3.2 3.2 0 0 0 .3-6.38A4.6 4.6 0 0 0 7.4 10 3.8 3.8 0 0 0 7 17.5z"/></svg>',
  fog:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14.5h8a2.8 2.8 0 0 0 .3-5.58A4.3 4.3 0 0 0 8.2 7.6 3.4 3.4 0 0 0 8 14.5z"/><path d="M5 17.5h14M7 20h11"/></svg>',
  drizzle:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 14.5h9a3 3 0 0 0 .3-5.98A4.5 4.5 0 0 0 7.6 7.4 3.6 3.6 0 0 0 7.5 14.5z"/><path d="M9 17.5v1.4M12 17.5v1.4M15 17.5v1.4"/></svg>',
  rain:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 14.5h9a3 3 0 0 0 .3-5.98A4.5 4.5 0 0 0 7.6 7.4 3.6 3.6 0 0 0 7.5 14.5z"/><path d="M8.6 17l-1 3M12.4 17l-1 3M16.2 17l-1 3"/></svg>',
  snow:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 13.5h9a3 3 0 0 0 .3-5.98A4.5 4.5 0 0 0 7.6 6.4 3.6 3.6 0 0 0 7.5 13.5z"/><path d="M8 17v3M6.6 17.8l2.8 1.4M9.4 17.8l-2.8 1.4M16 17v3M14.6 17.8l2.8 1.4M17.4 17.8l-2.8 1.4"/></svg>',
  thunder:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 13.5h9a3 3 0 0 0 .3-5.98A4.5 4.5 0 0 0 7.6 6.4 3.6 3.6 0 0 0 7.5 13.5z"/><path d="M12.5 14.5l-2 4h2.5l-1.5 3.5"/></svg>',
};

function weatherForCode(code) {
  if (code === 0) return { key: "clear", label: "Clear" };
  if (code === 1) return { key: "clear", label: "Mainly clear" };
  if (code === 2) return { key: "partly", label: "Partly cloudy" };
  if (code === 3) return { key: "cloudy", label: "Overcast" };
  if (code === 45 || code === 48) return { key: "fog", label: "Fog" };
  if (code >= 51 && code <= 57) return { key: "drizzle", label: "Drizzle" };
  if (code >= 61 && code <= 67) return { key: "rain", label: "Rain" };
  if (code >= 71 && code <= 77) return { key: "snow", label: "Snow" };
  if (code >= 80 && code <= 82) return { key: "rain", label: "Rain showers" };
  if (code === 85 || code === 86) return { key: "snow", label: "Snow showers" };
  if (code >= 95) return { key: "thunder", label: "Thunderstorm" };
  return { key: "cloudy", label: "Cloudy" };
}

const weatherCache = new Map();
let weatherRequest = 0;

function showWeather(temp, code) {
  const w = weatherForCode(code);
  weatherIconEl.innerHTML = WEATHER_ICONS[w.key];
  weatherTempEl.textContent = `${temp}°C`;
  weatherEl.setAttribute("aria-label", `${w.label}, ${temp} degrees Celsius`);
  weatherEl.hidden = false;
}

async function updateWeather(t) {
  if (!t.coords) {
    weatherEl.hidden = true;
    return;
  }
  const id = ++weatherRequest;
  const cached = weatherCache.get(t.lang);
  if (cached && Date.now() - cached.at < 600000) {
    showWeather(cached.temp, cached.code);
    return;
  }
  weatherEl.hidden = true;
  try {
    const [lat, lon] = t.coords;
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      "&current=temperature_2m,weather_code&temperature_unit=celsius";
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const temp = Math.round(data.current.temperature_2m);
    const code = data.current.weather_code;
    weatherCache.set(t.lang, { temp, code, at: Date.now() });
    if (id === weatherRequest) showWeather(temp, code);
  } catch (e) {
    if (id === weatherRequest) weatherEl.hidden = true;
  }
}

// Languages whose glyphs shape independently can be split into per-letter
// spans for the pointer effect. Joining/shaping scripts (Arabic, Farsi,
// Hindi, Thai) must stay whole, so they keep the word-level lean instead.
const SPLIT_LANGS = ["en","fr","de","es","it","pt","ja","cy","zh","ru","tr","ko","vi","ka","el","sw","is","nl","id","sv"];

// Measurement context for laying each glyph at its exact advance.
const kernCtx = document.createElement("canvas").getContext("2d");

function buildLetterSpans(el, textIn) {
  const text = textIn || el.getAttribute("aria-label") || el.textContent;
  const cs = getComputedStyle(el);
  kernCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  if ("letterSpacing" in kernCtx) {
    kernCtx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
  }

  el.textContent = "";
  // Invisible twin keeps the heading's natural width and height.
  const ghost = document.createElement("span");
  ghost.className = "letter-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.textContent = text;
  el.appendChild(ghost);

  // Each glyph sits absolutely at its own measured advance, so spacing is
  // the font's own (kerning and letter-spacing included) — and the spans
  // are free to be transformed without disturbing one another.
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === " ") continue;
    const span = document.createElement("span");
    span.className = "letter";
    span.setAttribute("aria-hidden", "true");
    span.textContent = ch;
    span.style.left = kernCtx.measureText(text.slice(0, i)).width + "px";
    el.appendChild(span);
  }
  el.setAttribute("aria-label", text);
}

function strike() {
  greetingEl.classList.remove("bump");
  void greetingEl.offsetWidth;
  greetingEl.classList.add("bump");
}

function render(index) {
  currentIndex = index;
  const t = tongues[index];
  greetingEl.textContent = t.greeting;
  greetingEl.dataset.text = t.greeting;
  greetingEl.lang = t.lang;
  greetingEl.dir = t.dir || "ltr";
  greetingEl.classList.toggle("warp-text", !SPLIT_LANGS.includes(t.lang));
  if (SPLIT_LANGS.includes(t.lang)) {
    buildLetterSpans(greetingEl, t.greeting);
  } else {
    // The warp renderer reads the label; the element keeps it accessible.
    greetingEl.setAttribute("aria-label", t.greeting);
  }
  languageNameTextEl.textContent = t.label || "";
  languageNameEl.hidden = !t.label;
  if (t.flag) {
    languageFlagEl.style.display = "";
    languageFlagEl.src = `https://flagcdn.com/w40/${t.flag}.png`;
  } else {
    languageFlagEl.hidden = true;
  }
  sourceEl.textContent = t.code;
  softwareEl.textContent = t.software;
  mastheadLanguageEl.textContent = t.label;
  if (t.flag) {
    mastheadFlagEl.style.display = "";
    mastheadFlagEl.src = `https://flagcdn.com/w40/${t.flag}.png`;
  }
  updateWeather(t);
  document.title = `${t.greeting} — Super Fancy Hello World`;
  buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
  fit();
  strike();
  document.dispatchEvent(
    new CustomEvent("sheet:render", { detail: { lang: t.lang, coords: t.coords } })
  );
}

// Deep links: ?lang=sv&theme=green restores the exact moment, and every
// manual move in the page writes the current state back to the address bar.
const urlParams = new URLSearchParams(window.location.search);

function syncURL() {
  const params = new URLSearchParams();
  params.set("lang", tongues[currentIndex].lang);
  params.set("theme", document.documentElement.dataset.theme);
  history.replaceState(null, "", `?${params}${window.location.hash}`);
}

const helpEl = document.getElementById("help");
const helpCloseEl = document.getElementById("help-close");

function openHelp() {
  helpEl.hidden = false;
  helpCloseEl.focus();
}

function closeHelp() {
  helpEl.hidden = true;
}

nav.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (button) {
    restartAuto();
    render(Number(button.dataset.i));
    syncPassTo(currentIndex);
    syncURL();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const target = e.target;
  if (target instanceof Element && target.closest("input, textarea, [contenteditable]")) {
    return;
  }

  const next = () => {
    restartAuto();
    render((currentIndex + 1) % tongues.length);
    syncPassTo(currentIndex);
    syncURL();
  };
  const previous = () => {
    restartAuto();
    render((currentIndex - 1 + tongues.length) % tongues.length);
    syncPassTo(currentIndex);
    syncURL();
  };

  if (e.key === "Escape" && !helpEl.hidden) {
    closeHelp();
    return;
  }
  if (e.key === "?") {
    e.preventDefault();
    if (helpEl.hidden) openHelp();
    else closeHelp();
    return;
  }

  if (e.key === " ") {
    // Leave Space to native activation when a button or link has focus.
    if (target instanceof Element && target.closest("button, a, .help")) return;
    e.preventDefault();
    next();
    return;
  }

  switch (e.key.length === 1 ? e.key.toLowerCase() : e.key) {
    case "ArrowRight":
    case "ArrowDown":
    case "d":
    case "s":
      e.preventDefault();
      next();
      break;
    case "ArrowLeft":
    case "ArrowUp":
    case "a":
    case "w":
      e.preventDefault();
      previous();
      break;
    case "t":
      e.preventDefault();
      chooseTheme(themeOrder[(themeCursor + 1) % themeOrder.length]);
      break;
  }
});

const themeButtons = document.querySelectorAll("[data-theme-option]");
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme(theme, persist) {
  document.documentElement.dataset.theme = theme;
  if (persist) {
    try {
      localStorage.setItem("hello-theme", theme);
    } catch (e) { /* storage unavailable */ }
  }
  themeButtons.forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.themeOption === theme))
  );
  document.dispatchEvent(new CustomEvent("sheet:theme"));
}

applyTheme(document.documentElement.dataset.theme || "light", false);

const themeOrder = ["light", "dark", "blue", "pink", "green"];
let themeCursor = Math.max(0, themeOrder.indexOf(document.documentElement.dataset.theme));

function chooseTheme(id) {
  const apply = () => {
    restartAuto();
    themeCursor = Math.max(0, themeOrder.indexOf(id));
    applyTheme(id, true);
    syncURL();
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !calm) document.startViewTransition(apply);
  else apply();
}

themeButtons.forEach((b) =>
  b.addEventListener("click", () => chooseTheme(b.dataset.themeOption))
);

helpCloseEl.addEventListener("click", closeHelp);
helpEl.addEventListener("click", (e) => {
  if (e.target === helpEl) closeHelp();
});

// The sheet performs itself: it walks every language inside one proof, pauses
// 1s longer at the end of the pass, then advances to the next proof and starts
// again. Manual input never stops it — a manual step just restarts the 4s
// timer, and picking a proof pins the rotation to that proof until the
// current pass ends.
const STEP_MS = 5000;
const PASS_GAP_MS = 2000;
let autoTimer = 0;

function shuffledOrder() {
  const order = tongues.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// Each pass walks all sixteen languages in a fresh random order; the very
// first pass keeps English first so the page opens as designed.
let passOrder = [0].concat(shuffledOrder().filter((index) => index !== 0));
let passStep = 0;

function syncPassTo(index) {
  const at = passOrder.indexOf(index);
  if (at !== -1) passStep = at;
}

function restartAuto() {
  if (autoTimer) {
    clearTimeout(autoTimer);
    autoTimer = 0;
  }
  scheduleAuto(STEP_MS);
}

function scheduleAuto(delay) {
  autoTimer = window.setTimeout(autoStep, delay);
}

function autoStep() {
  autoTimer = 0;
  if (document.hidden) {
    scheduleAuto(STEP_MS);
    return;
  }

  if (passStep >= passOrder.length - 1) {
    // A full pass is done: change proof, advance the music, reshuffle,
    // then begin again.
    themeCursor = (themeCursor + 1) % themeOrder.length;
    applyTheme(themeOrder[themeCursor], false);
    document.dispatchEvent(new CustomEvent("sheet:pass"));
    passOrder = shuffledOrder();
    passStep = 0;
    render(passOrder[0]);
    scheduleAuto(STEP_MS);
    return;
  }

  passStep += 1;
  render(passOrder[passStep]);
  const endedPass = passStep === passOrder.length - 1;
  scheduleAuto(endedPass ? STEP_MS + PASS_GAP_MS : STEP_MS);
}

function startAuto() {
  if (autoTimer) return;
  scheduleAuto(STEP_MS);
}

// A ?lang=… in the address bar opens on that language.
const initialLang = tongues.findIndex((t) => t.lang === urlParams.get("lang"));
if (initialLang !== -1) {
  render(initialLang);
  syncPassTo(initialLang);
}

startAuto();

// Follow the system theme until the visitor picks one by hand.
darkQuery.addEventListener("change", (e) => {
  let stored = null;
  try {
    stored = localStorage.getItem("hello-theme");
  } catch (err) { /* storage unavailable */ }
  if (!stored) applyTheme(e.matches ? "dark" : "light", false);
});

let resizeFrame = 0;
window.addEventListener("resize", () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(fit);
});

let revealed = false;
function reveal() {
  if (revealed) return;
  revealed = true;
  document.documentElement.classList.add("ready");
  fit();
  strike();
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(reveal);
  if (document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", () => fit());
  }
}
setTimeout(reveal, 1500);

// Offline shell (fonts, three.js, flags and weather still need the network).
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
