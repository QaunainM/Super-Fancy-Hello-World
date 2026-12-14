import * as THREE from "three";

// Printer's dust, a dotted globe, and a gentle 3D tilt of the sheet.
//
// The particle field is sampled from the outline of the current greeting and
// springs into that shape. Move the pointer and the dust parts around it; press
// or click and it bursts, then settles back; change language and it flows into
// the new word. Every 12–24 s it performs a pattern of its own. Colours come
// from the active CSS theme. Entirely decorative — the page is complete
// without it.
//
// HOW TO EDIT
//   • Dust density: `count` (particles) and `textShare` (how many sit on the
//     word). Dust strength/size: uniforms `uSize`, `uOpacity`, and the spring
//     (`stiff`) and pointer radius (`RADIUS`) in tick().
//   • Self-patterns: the four patternX() functions and schedulePattern();
//     the delay range is 12000 + random × 12000 ms.
//   • Globe: `GLOBE_R` size and `BORDER_SPACING` dots-per-degree above, its
//     x position in updateView() (a share of the view width), and the pin
//     sizes near `marker`. Country outlines live in world.js.
//   • Colours are read from CSS: change the proof in style.css, not here.

const sheet = document.querySelector(".sheet");
const greetingEl = document.getElementById("greeting");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (sheet && greetingEl) {
  start();
}

function start() {
  const canvas = document.createElement("canvas");
  canvas.className = "ink-field";
  canvas.setAttribute("aria-hidden", "true");
  sheet.insertBefore(canvas, sheet.firstChild);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    canvas.remove();
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 16);

  const isNarrow = window.innerWidth < 720;
  const count = isNarrow ? 1800 : 4200;
  const textShare = 0.84;

  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const targets = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const kinds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    seeds[i] = Math.random();
    sizes[i] = 1.1 + Math.random() * 2.5;
    kinds[i] = i < count * textShare ? 0 : 1;
  }

  let textSlots = 0;
  for (let i = 0; i < count; i++) {
    if (kinds[i] === 0) textSlots++;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aKind", new THREE.BufferAttribute(kinds, 1));

  const uniforms = {
    uPixelRatio: { value: renderer.getPixelRatio() },
    uInk: { value: new THREE.Color("#1e1c18") },
    uProof: { value: new THREE.Color("#2b3fd9") },
    uOpacity: { value: 0.45 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uPixelRatio;

      attribute float aSeed;
      attribute float aSize;
      attribute float aKind;

      varying float vSeed;
      varying float vKind;
      varying float vFade;

      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        vFade = mix(0.22, 1.0, smoothstep(-20.0, -11.0, mv.z));
        vSeed = aSeed;
        vKind = aKind;
        gl_PointSize = aSize * uPixelRatio * (30.0 / -mv.z);
      }
    `,
    fragmentShader: `
      uniform vec3 uInk;
      uniform vec3 uProof;
      uniform float uOpacity;

      varying float vSeed;
      varying float vKind;
      varying float vFade;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.1, d);
        vec3 col = mix(uInk, uProof, step(0.78, vSeed));
        float k = mix(1.0, 0.5, vKind);
        gl_FragColor = vec4(col, a * vFade * uOpacity * k);
      }
    `,
  });

  scene.add(new THREE.Points(geometry, material));

  // A globe of dots behind the sheet. It turns slowly, and on each new
  // language it eases round so that language's country faces the camera.

  const globe = new THREE.Group();
  globe.position.set(0, -1.35, -3.2);
  globe.rotation.z = -0.22;
  scene.add(globe);

  const GLOBE_R = 1.8;

  function lonLatToVec(lon, lat, r) {
    const latR = (lat * Math.PI) / 180;
    const lonR = (lon * Math.PI) / 180;
    return [
      r * Math.cos(latR) * Math.sin(lonR),
      r * Math.sin(latR),
      r * Math.cos(latR) * Math.cos(lonR),
    ];
  }

  // Dotted coastlines and borders: sample the Natural Earth rings at a
  // fixed arc spacing so the land outlines match the particle look.
  const dots = [];
  const BORDER_SPACING = 3.2; // degrees of arc between dots
  if (typeof WORLD_RINGS !== "undefined") {
    for (const ring of WORLD_RINGS) {
      const n = ring.length / 2;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const lonA = ring[i * 2];
        const latA = ring[i * 2 + 1];
        const lonB = ring[j * 2];
        const latB = ring[j * 2 + 1];
        const dx = (lonB - lonA) * Math.cos((((latA + latB) / 2) * Math.PI) / 180);
        const dy = latB - latA;
        const seg = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.round(seg / BORDER_SPACING));
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          const v = lonLatToVec(
            lonA + (lonB - lonA) * t,
            latA + (latB - latA) * t,
            GLOBE_R
          );
          dots.push(v[0], v[1], v[2]);
        }
      }
    }
  }
  if (!dots.length) {
    // Fallback: a plain dot sphere if the border data is unavailable.
    for (let i = 0; i < 900; i++) {
      const t = (i + 0.5) / 900;
      const phi = Math.acos(1 - 2 * t);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      dots.push(
        GLOBE_R * Math.sin(phi) * Math.cos(theta),
        GLOBE_R * Math.cos(phi),
        GLOBE_R * Math.sin(phi) * Math.sin(theta)
      );
    }
  }
  const globeGeometry = new THREE.BufferGeometry();
  globeGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(dots), 3)
  );

  const pointVert = `
    uniform float uPixelRatio;
    uniform float uSize;
    varying float vFade;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      vFade = mix(0.08, 1.0, smoothstep(-23.0, -15.0, mv.z));
      gl_PointSize = uSize * uPixelRatio * (30.0 / -mv.z);
    }`;
  const pointFrag = `
    uniform vec3 uColor;
    uniform float uOpacity;
    varying float vFade;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      float a = smoothstep(0.5, 0.15, d);
      gl_FragColor = vec4(uColor, a * vFade * uOpacity);
    }`;

  const globeUniforms = {
    uPixelRatio: uniforms.uPixelRatio,
    uColor: { value: new THREE.Color("#1e1c18") },
    uOpacity: { value: 0.32 },
    uSize: { value: 1.5 },
  };
  const globeMaterial = new THREE.ShaderMaterial({
    uniforms: globeUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: pointVert,
    fragmentShader: pointFrag,
  });
  globe.add(new THREE.Points(globeGeometry, globeMaterial));

  // A little map pin: pale base dot, thin stem, proof-coloured head.
  const pinMaterial = new THREE.MeshBasicMaterial({ color: "#2b3fd9" });
  const pinBaseMaterial = new THREE.MeshBasicMaterial({ color: "#e9e6da" });

  const pin = new THREE.Group();
  const stemGeometry = new THREE.CylinderGeometry(0.035, 0.035, 0.34, 8);
  stemGeometry.translate(0, 0.17, 0);
  const headGeometry = new THREE.SphereGeometry(0.11, 14, 12);
  headGeometry.translate(0, 0.36, 0);
  const baseGeometry = new THREE.SphereGeometry(0.07, 10, 8);
  pin.add(new THREE.Mesh(baseGeometry, pinBaseMaterial));
  pin.add(new THREE.Mesh(stemGeometry, pinMaterial));
  pin.add(new THREE.Mesh(headGeometry, pinMaterial));
  pin.traverse((o) => {
    o.renderOrder = 2;
  });
  globe.add(pin);

  const GLOBE_SPIN = 0.06;
  let globeTarget = 0;
  let globeEasing = false;

  function shortestTurn(from, to) {
    const twoPi = Math.PI * 2;
    return (((to - from + Math.PI) % twoPi) + twoPi) % twoPi - Math.PI;
  }

  function setMarker(lat, lon) {
    const latR = (lat * Math.PI) / 180;
    const lonR = (lon * Math.PI) / 180;
    const p = lonLatToVec(lon, lat, GLOBE_R);
    pin.position.set(p[0], p[1], p[2]);
    pin.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(p[0], p[1], p[2]).normalize()
    );

    const target = -lonR;
    if (reduceMotion.matches) {
      globe.rotation.y = target;
      globeEasing = false;
      return;
    }
    globeTarget = globe.rotation.y + shortestTurn(globe.rotation.y, target);
    globeEasing = true;
  }

  setMarker(51.5, -0.1);

  window.sheetGlobe = {
    get angle() {
      return globe.rotation.y;
    },
    get target() {
      return globeTarget;
    },
    get easing() {
      return globeEasing;
    },
    get screen() {
      return { x: globeScreen.x, y: globeScreen.y, r: globeScreen.r };
    },
  };

  window.sheetBird = {
    fly: (i = 0) => birds[i % birds.length].launch(),
    flyAll: () => birds.forEach((b) => b.launch()),
    get birds() {
      return birds;
    },
    get active() {
      return birds.some((b) => b.state.active);
    },
    get visible() {
      return birds.some((b) => b.points.visible);
    },
    get pos() {
      return birds[0].pos();
    },
  };

  window.sheetDust = {
    run: () => runPattern(),
    get lastPattern() {
      return lastPattern;
    },
    get runs() {
      return patternRuns;
    },
    get nextIn() {
      return Math.max(0, Math.round(patternDueAt - Date.now()));
    },
  };

  let viewW = 20;
  let viewH = 12;

  const globeScreen = { x: 0, y: 0, r: 0 };

  function updateView() {
    const w = sheet.clientWidth || 1;
    const h = sheet.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uPixelRatio.value = renderer.getPixelRatio();
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    viewH = halfH * 2;
    viewW = viewH * camera.aspect;

    // The globe keeps to the right; on wider sheets it goes further out.
    // Portrait phones get it lower and smaller, short landscape screens
    // shrink it so it never crowds the word.
    const portrait = window.innerHeight >= window.innerWidth;
    const shortLandscape = !portrait && window.innerHeight < 560;
    globe.scale.setScalar(shortLandscape ? 0.72 : isNarrow && portrait ? 0.5 : 1);
    globe.position.x = isNarrow
      ? viewW * (portrait ? 0.34 : 0.28)
      : viewW * 0.35;
    globe.position.y = shortLandscape
      ? -1.6
      : isNarrow && portrait
        ? -2.1
        : -1.35;

    // Screen-space disc, used to hit-test grabs for dragging.
    const dist = camera.position.z - globe.position.z;
    const pxPerUnit = h / (2 * Math.tan((camera.fov * Math.PI) / 360) * dist);
    globeScreen.x = w / 2 + globe.position.x * pxPerUnit;
    globeScreen.y = h / 2 - globe.position.y * pxPerUnit;
    globeScreen.r = GLOBE_R * globe.scale.x * pxPerUnit;
  }

  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    const ink = cs.getPropertyValue("--ink").trim();
    const proof = cs.getPropertyValue("--proof").trim();
    const paper = cs.getPropertyValue("--paper").trim();
    if (ink) {
      uniforms.uInk.value.set(ink);
      globeUniforms.uColor.value.set(ink);
    }
    if (proof) {
      uniforms.uProof.value.set(proof);
      pinMaterial.color.set(proof);
    }
    if (paper) {
      const c = new THREE.Color(paper);
      const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      const dark = lum <= 0.35;
      pinBaseMaterial.color.set(paper);
      uniforms.uOpacity.value = dark ? 0.81 : 0.65;
      material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      material.needsUpdate = true;
      globeUniforms.uOpacity.value = dark ? 0.34 : 0.3;
      globeMaterial.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      globeMaterial.needsUpdate = true;
    }
  }
  readColors();

  // Ambient particles drift across the whole sheet.
  function layoutAmbient() {
    for (let i = 0; i < count; i++) {
      if (kinds[i] === 0) continue;
      const i3 = i * 3;
      targets[i3] = (Math.random() * 2 - 1) * viewW * 0.52;
      targets[i3 + 1] = (Math.random() * 2 - 1) * viewH * 0.52;
      targets[i3 + 2] = -1 - Math.random() * 3.2;
    }
  }

  // Sample the greeting's outline into world-space targets.
  const samplerCanvas = document.createElement("canvas");
  function textTargets() {
    // Measure flat: the sheet may be tilted by the pointer at this moment.
    document.documentElement.classList.add("measuring");
    const sRect = sheet.getBoundingClientRect();
    const gRect = greetingEl.getBoundingClientRect();
    document.documentElement.classList.remove("measuring");
    const W = Math.max(1, sheet.clientWidth);
    const H = Math.max(1, sheet.clientHeight);
    if (W < 8 || H < 8) return;

    samplerCanvas.width = W;
    samplerCanvas.height = H;
    const ctx = samplerCanvas.getContext("2d", { willReadFrequently: true });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const cs = getComputedStyle(greetingEl);
    ctx.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    if ("letterSpacing" in ctx) {
      ctx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = greetingEl.dir === "rtl" ? "rtl" : "ltr";
    ctx.fillStyle = "#000";

    const cx = gRect.left - sRect.left + gRect.width / 2;
    const cy = gRect.top - sRect.top + gRect.height / 2;
    ctx.fillText(greetingEl.getAttribute("aria-label") || greetingEl.textContent || "", cx, cy);

    const data = ctx.getImageData(0, 0, W, H).data;
    const alphaAt = (x, y) => data[(y * W + x) * 4 + 3];

    // Dust sits just outside the glyph edge, not under the opaque type,
    // so the aura stays visible around every letter.
    const fontSize = parseFloat(cs.fontSize) || 48;
    const halo = Math.min(28, Math.max(8, fontSize * 0.16));
    const step = 2;
    const edges = [];
    for (let y = step; y < H - step; y += step) {
      for (let x = step; x < W - step; x += step) {
        if (alphaAt(x, y) < 120) continue;
        if (alphaAt(x - step, y) < 60) edges.push(x - halo, y);
        if (alphaAt(x + step, y) < 60) edges.push(x + halo, y);
        if (alphaAt(x, y - step) < 60) edges.push(x, y - halo);
        if (alphaAt(x, y + step) < 60) edges.push(x, y + halo);
      }
    }

    const total = edges.length / 2;

    let textIndex = -1;

    for (let i = 0; i < count; i++) {
      if (kinds[i] !== 0) continue;
      textIndex++;
      const i3 = i * 3;

      if (!total) {
        targets[i3] = (Math.random() * 2 - 1) * viewW * 0.4;
        targets[i3 + 1] = (Math.random() * 2 - 1) * viewH * 0.4;
        targets[i3 + 2] = -0.5 - Math.random();
        continue;
      }

      const pick = Math.min(total - 1, Math.floor((textIndex / textSlots) * total));
      const ex = edges[pick * 2] + (Math.random() - 0.5) * step;
      const ey = edges[pick * 2 + 1] + (Math.random() - 0.5) * step;

      targets[i3] = (ex / W - 0.5) * viewW;
      targets[i3 + 1] = -(ey / H - 0.5) * viewH;
      targets[i3 + 2] = -0.3 - Math.random() * 2.2;
    }
  }

  function seedPositions() {
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() * 2 - 1) * viewW * 0.6;
      positions[i3 + 1] = (Math.random() * 2 - 1) * viewH * 0.6;
      positions[i3 + 2] = -2 - Math.random() * 2;
      velocities[i3] = 0;
      velocities[i3 + 1] = 0;
      velocities[i3 + 2] = 0;
    }
  }

  function settle() {
    for (let i = 0; i < count * 3; i++) {
      positions[i] = targets[i];
      velocities[i] = 0;
    }
    geometry.attributes.position.needsUpdate = true;
  }

  updateView();
  layoutAmbient();
  seedPositions();
  textTargets();
  if (reduceMotion.matches) settle();

  function burstFrom(x, y, strength) {
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const px = positions[i3] - x;
      const py = positions[i3 + 1] - y;
      const d = Math.hypot(px, py) || 1;
      const k = strength * (0.55 + Math.random() * 0.9);
      velocities[i3] += (px / d) * k;
      velocities[i3 + 1] += (py / d) * k;
      velocities[i3 + 2] += (Math.random() - 0.5) * 2.2;
    }
  }

  // Every so often the dust performs a pattern of its own, independent of
  // the pointer: a burst somewhere on the sheet, a vortex, a wave, or a
  // scatter. The delay is random between 12 and 24 seconds.

  let patternTimer = 0;
  let patternDueAt = 0;
  let lastPattern = "";
  let patternRuns = 0;

  function patternBurst(scale) {
    const x = (Math.random() * 2 - 1) * viewW * 0.35;
    const y = (Math.random() * 2 - 1) * viewH * 0.3;
    burstFrom(x, y, (30 + Math.random() * 22) * scale);
  }

  function patternVortex(scale) {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const pull = (2 + Math.random() * 1.4) * scale;
    for (let i = 0; i < count; i++) {
      if (kinds[i] !== 0) continue;
      const i3 = i * 3;
      const px = positions[i3];
      const py = positions[i3 + 1];
      velocities[i3] += -py * pull * dir;
      velocities[i3 + 1] += px * pull * dir;
    }
  }

  function patternWave(scale) {
    const k = 0.45 + Math.random() * 0.5;
    const phase = Math.random() * Math.PI * 2;
    const amp = (18 + Math.random() * 13) * scale;
    for (let i = 0; i < count; i++) {
      if (kinds[i] !== 0) continue;
      const i3 = i * 3;
      velocities[i3] += Math.sin(positions[i3 + 1] * k + phase) * amp * 0.4;
      velocities[i3 + 1] += Math.sin(positions[i3] * k + phase) * amp;
    }
  }

  function patternScatter(scale) {
    for (let i = 0; i < count; i++) {
      if (kinds[i] !== 0) continue;
      const i3 = i * 3;
      velocities[i3] += (Math.random() - 0.5) * 30 * scale;
      velocities[i3 + 1] += (Math.random() - 0.5) * 30 * scale;
    }
  }

  // Each pattern fires as three quick pulses so the movement lasts about
  // half a second instead of one frame.
  function runPattern() {
    patternTimer = 0;
    if (motion && !document.hidden) {
      const patterns = [
        ["burst", patternBurst],
        ["vortex", patternVortex],
        ["wave", patternWave],
        ["scatter", patternScatter],
      ];
      const pick = patterns[Math.floor(Math.random() * patterns.length)];
      lastPattern = pick[0];
      patternRuns++;
      let pulses = 5;
      let scale = 1;
      const fire = () => {
        if (!motion) return;
        pick[1](scale);
        pulses--;
        if (pulses > 0) {
          scale *= 0.7;
          window.setTimeout(fire, 130);
        }
      };
      fire();
    }
    schedulePattern();
  }

  function schedulePattern() {
    window.clearTimeout(patternTimer);
    const delay = 6000 + Math.random() * 6000;
    patternDueAt = Date.now() + delay;
    patternTimer = window.setTimeout(runPattern, delay);
  }

  const pointer = new THREE.Vector3(999, 999, 0);
  const pointerNdc = new THREE.Vector2(999, 999);
  const pointerWorld = new THREE.Vector3();
  let hasPointer = false;

  // Two pointer reactions: splittable scripts get individual letters that
  // dodge and float; joining scripts keep a whole-word lean.
  const pointerClient = { x: 0, y: 0 };
  const wordLean = { x: 0, y: 0, r: 0 };
  let letterBase = [];

  function sampleLetters() {
    letterBase = [...greetingEl.querySelectorAll(".letter")].map((el) => {
      el.style.transform = "";
      const r = el.getBoundingClientRect();
      return {
        el,
        ox: r.left + r.width / 2,
        oy: r.top + r.height / 2,
        seed: Math.random(),
        x: 0,
        y: 0,
        r: 0,
        s: 1,
        vx: 0,
        vy: 0,
        vr: 0,
      };
    });
  }
  sampleLetters();

  window.addEventListener(
    "pointermove",
    (e) => {
      const rect = sheet.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerClient.x = e.clientX;
      pointerClient.y = e.clientY;
      pointerNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      pointerWorld.set(pointerNdc.x, pointerNdc.y, 0.5).unproject(camera);
      pointerWorld.sub(camera.position).normalize();
      const t = -camera.position.z / pointerWorld.z;
      pointerWorld.multiplyScalar(t).add(camera.position);
      pointer.set(pointerWorld.x, pointerWorld.y, 0);
      hasPointer = true;
    },
    { passive: true }
  );

  // Drag the globe: grab within its screen disc and spin it by hand.
  const globeDrag = { active: false, lastX: 0 };

  function globeHit(e) {
    const rect = sheet.getBoundingClientRect();
    const dx = e.clientX - rect.left - globeScreen.x;
    const dy = e.clientY - rect.top - globeScreen.y;
    return Math.hypot(dx, dy) <= globeScreen.r * 1.15;
  }

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (!motion || !globeHit(e)) return;
      globeDrag.active = true;
      globeDrag.lastX = e.clientX;
      globeEasing = false;
      e.preventDefault();
    },
    { capture: true, passive: false }
  );

  window.addEventListener(
    "pointermove",
    (e) => {
      if (!globeDrag.active) return;
      globe.rotation.y += (e.clientX - globeDrag.lastX) * 0.006;
      globeDrag.lastX = e.clientX;
    },
    { passive: true }
  );

  window.addEventListener("pointerup", () => {
    globeDrag.active = false;
  });
  window.addEventListener("pointercancel", () => {
    globeDrag.active = false;
  });

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (globeDrag.active) return;
      burstFrom(hasPointer ? pointer.x : 0, hasPointer ? pointer.y : 0, 12);
      if (letterBase.length && motion) {
        for (const l of letterBase) {
          const dx = l.ox - e.clientX;
          const dy = l.oy - e.clientY;
          const d = Math.hypot(dx, dy) || 1;
          const k = 15 * Math.max(0.25, 1 - d / 420);
          l.vx += (dx / d) * k;
          l.vy += (dy / d) * k - 2;
          l.vr += (Math.random() - 0.5) * (k * 0.5);
        }
      }
    },
    { passive: true }
  );

  document.addEventListener("sheet:render", (e) => {
    if (!reduceMotion.matches) burstFrom(0, 0, 6);
    const coords = e && e.detail && e.detail.coords;
    if (coords) setMarker(coords[0], coords[1]);
    textTargets();
    sampleLetters();
    if (reduceMotion.matches) settle();
  });

  document.addEventListener("sheet:theme", readColors);

  let resizeFrame = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      updateView();
      layoutAmbient();
      textTargets();
      sampleLetters();
      if (reduceMotion.matches) settle();
    });
  });
  observer.observe(sheet);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      textTargets();
      sampleLetters();
      if (reduceMotion.matches) settle();
    });
    if (document.fonts.addEventListener) {
      document.fonts.addEventListener("loadingdone", () => {
        textTargets();
        sampleLetters();
      });
    }
  }

  // Joined scripts (Arabic, Farsi, Hindi, Thai) cannot be split into letter
  // spans without losing their shaping, so their word is drawn on a canvas
  // and sliced into strips that ripple near the pointer.

  const warpCanvas = document.createElement("canvas");
  warpCanvas.className = "warp-field";
  warpCanvas.setAttribute("aria-hidden", "true");

  // The shaped word is rendered once to this off-screen canvas; each frame we
  // redraw it as 2px columns displaced by a travelling wave, so a ripple flows
  // through the letterforms (like ink on water) with no duplicated glyphs.
  const warpOff = document.createElement("canvas");
  let warpSig = "";

  function drawWarp(time) {
    const active = greetingEl.classList.contains("warp-text");
    if (!active) {
      if (warpCanvas.parentNode) warpCanvas.remove();
      warpSig = "";
      return;
    }
    if (warpCanvas.parentNode !== greetingEl) greetingEl.appendChild(warpCanvas);

    const rect = greetingEl.getBoundingClientRect();
    const PAD = 30; // room for displacement and descenders so glyphs never clip
    const w = Math.max(1, Math.round(rect.width)) + PAD * 2;
    const lineH = Math.max(1, Math.round(rect.height));
    const h = lineH + PAD * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (warpCanvas.width !== w * dpr || warpCanvas.height !== h * dpr) {
      warpCanvas.width = w * dpr;
      warpCanvas.height = h * dpr;
    }

    const cs = getComputedStyle(greetingEl);
    const ink =
      getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() ||
      cs.color;
    const text = greetingEl.getAttribute("aria-label") || "";
    const fontSpec = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const ls = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    const dir = cs.direction === "rtl" ? "rtl" : "ltr";

    const ctx = warpCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const sig = [text, fontSpec, ls, ink, dir, w, h, dpr].join("|");
    if (sig !== warpSig) {
      warpSig = sig;
      warpOff.width = w * dpr;
      warpOff.height = h * dpr;
      const off = warpOff.getContext("2d");
      off.setTransform(dpr, 0, 0, dpr, 0, 0);
      off.clearRect(0, 0, w, h);
      off.font = fontSpec;
      if ("letterSpacing" in off) off.letterSpacing = ls;
      off.fillStyle = ink;
      off.textAlign = "center";
      off.textBaseline = "alphabetic";
      off.direction = dir;
      const size = parseFloat(cs.fontSize) || 48;
      const metrics = off.measureText(text);
      const ascent = metrics.fontBoundingBoxAscent || size * 0.8;
      const descent = metrics.fontBoundingBoxDescent || size * 0.2;
      const baseline = PAD + (lineH - (ascent + descent)) / 2 + ascent;
      off.fillText(text, w / 2, baseline);
    }

    const calm = reduceMotion.matches;
    let px = 0;
    let near = false;
    if (hasPointer && !calm) {
      px = pointerClient.x - rect.left + PAD;
      const py = pointerClient.y - rect.top + PAD;
      near = px > -200 && px < w + 200 && py > -200 && py < h + 200;
    }

    // Inverse mapping: every destination column samples from a displaced
    // source column, so the word always covers the full width — the wave
    // squeezes and stretches letters instead of tearing holes in them.
    // The offset's gradient is limited per column so the mapping stays
    // monotonic and no glyph part can be drawn twice.
    const COL = 2;
    let prevDx = 0;
    for (let x = 0; x < w; x += COL) {
      const cw = Math.min(COL, w - x);
      let dx = calm ? 0 : Math.sin(x * 0.024 - time * 1.5) * 1.6;
      if (near) {
        const d = Math.abs(x + cw / 2 - px);
        const pr = Math.max(0, 1 - d / 240);
        dx +=
          Math.sin(x * 0.075 + time * 5.5) * pr * 4 +
          Math.sign(x + cw / 2 - px) * pr * 9;
      }
      dx = Math.max(-14, Math.min(14, dx));
      dx = prevDx + Math.max(-0.9, Math.min(0.9, dx - prevDx));
      prevDx = dx;

      let sx = x - dx;
      sx = Math.max(0, Math.min(w - cw, sx));
      ctx.drawImage(
        warpOff,
        sx * dpr,
        0,
        cw * dpr,
        h * dpr,
        x,
        0,
        cw,
        h
      );
    }
  }

  // A small bird made of particles that crosses the sheet now and then.
  // A side-profile silhouette: teardrop body, round head with beak, fanned
  // tail, and two swept wings that flap about the body's forward axis with a
  // phase lag toward the tips, so the wings bend like real airfoils.
  // Purely decorative, like the dust.

  const BIRD_BODY = 28; // 16 outline + 12 fill
  const BIRD_HEAD = 10;
  const BIRD_BEAK = 4;
  const BIRD_TAIL = 20; // 5 feathers x 4
  const BIRD_RIGID = BIRD_BODY + BIRD_HEAD + BIRD_BEAK + BIRD_TAIL;
  const BIRD_SPANS = [0.07, 0.18, 0.3, 0.42, 0.54, 0.66, 0.78, 0.89, 0.97];
  const BIRD_CHORDS = [0, 0.33, 0.66, 1];
  const BIRD_WING = BIRD_SPANS.length * BIRD_CHORDS.length + 2;
  const BIRD_N = BIRD_RIGID + BIRD_WING * 2;
  const birdSize = new Float32Array(BIRD_N);
  const birdLocal = new Float32Array(BIRD_RIGID * 2);
  const wingS = [];
  const wingU = [];

  {
    let bi = 0;
    const putRigid = (x, y, sz) => {
      birdLocal[bi * 2] = x;
      birdLocal[bi * 2 + 1] = y;
      birdSize[bi] = sz;
      bi++;
    };
    // body outline: teardrop, slimmer toward the tail
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const cx = Math.cos(a);
      const taper = 1 - 0.4 * (0.5 - 0.5 * cx);
      putRigid(
        cx * 0.54 - 0.02,
        Math.sin(a) * 0.185 * taper + 0.02 + cx * 0.02,
        0.9
      );
    }
    // body fill
    for (let i = 0; i < 12; i++) {
      const row = i < 6 ? 1 : -1;
      const k = i % 6;
      putRigid(-0.35 + k * 0.14, row * 0.06, 0.72);
    }
    // head
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      putRigid(0.5 + Math.cos(a) * 0.1, 0.145 + Math.sin(a) * 0.1, 0.92);
    }
    // beak
    for (let i = 0; i < 4; i++) {
      putRigid(0.6 + i * 0.05, 0.15 - i * 0.014, 0.8 - i * 0.1);
    }
    // tail fan: five feathers spreading from the rump
    for (let f = 0; f < 5; f++) {
      const spread = (f - 2) / 2; // -1..1
      const tipX = -1.02 - 0.05 * (1 - Math.abs(spread));
      const tipY = 0.02 + spread * 0.17;
      for (let k = 1; k <= 4; k++) {
        const t = k / 4;
        putRigid(
          -0.5 + (tipX + 0.5) * t,
          0.02 + (tipY - 0.02) * t,
          0.9 - 0.09 * k
        );
      }
    }
    // wing grid (shared params for both wings)
    for (const s of BIRD_SPANS) {
      for (const u of BIRD_CHORDS) {
        wingS.push(s);
        wingU.push(u);
      }
    }
    wingS.push(1.05, 1.01); // primary feathers at the tip
    wingU.push(0.15, 0.6);
    for (let w = 0; w < 2; w++) {
      for (let k = 0; k < BIRD_WING; k++) {
        birdSize[BIRD_RIGID + w * BIRD_WING + k] =
          k < BIRD_WING - 2 ? (wingU[k] === 0 ? 0.9 : 0.7) : 0.6;
      }
    }
  }

  const birdUniforms = {
    uPixelRatio: uniforms.uPixelRatio,
    uColor: { value: new THREE.Color("#2b3fd9") },
    uOpacity: { value: 0.8 },
    uSize: { value: 4.2 },
  };
  const birdMaterial = new THREE.ShaderMaterial({
    uniforms: birdUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uPixelRatio;
      uniform float uSize;
      attribute float aSize;
      varying float vFade;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        vFade = mix(0.35, 1.0, smoothstep(-20.0, -12.0, mv.z));
        gl_PointSize = uSize * aSize * uPixelRatio * (30.0 / -mv.z);
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vFade;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.12, d);
        gl_FragColor = vec4(uColor, a * vFade * uOpacity);
      }`,
  });

  function refreshBirdColors() {
    const cs = getComputedStyle(document.documentElement);
    const proof = cs.getPropertyValue("--proof").trim();
    const paper = cs.getPropertyValue("--paper").trim();
    if (proof) birdUniforms.uColor.value.set(proof);
    if (paper) {
      const c = new THREE.Color(paper);
      const dark =
        0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b <= 0.35;
      birdUniforms.uOpacity.value = dark ? 0.78 : 0.74;
      birdMaterial.blending = dark
        ? THREE.AdditiveBlending
        : THREE.NormalBlending;
      birdMaterial.needsUpdate = true;
    }
  }
  refreshBirdColors();
  document.addEventListener("sheet:theme", refreshBirdColors);

  const birds = [];

  function makeBird(firstDelay) {
    const positions = new Float32Array(BIRD_N * 3);
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geom.setAttribute("aSize", new THREE.BufferAttribute(birdSize, 1));
    const points = new THREE.Points(geom, birdMaterial);
    points.frustumCulled = false; // positions move; the auto bounding sphere is stale
    points.visible = false;
    scene.add(points);

    const state = {
      active: false,
      nextIn: firstDelay,
      t: 0,
      dir: 1,
      x0: 0,
      y0: 0,
      speed: 6,
      flap: 9,
      scale: 1,
      depth: -0.9,
      sway: 0.55,
      swayFreq: 1.5,
      phase0: 0,
    };

    function launch() {
      state.active = true;
      state.t = 0;
      state.dir = Math.random() < 0.5 ? 1 : -1;
      state.x0 = state.dir * (viewW / 2 + 2.6);
      state.y0 = (Math.random() * 2 - 1) * viewH * 0.23;
      state.speed = 5.2 + Math.random() * 3;
      state.flap = 8 + Math.random() * 3.2;
      state.scale = 0.82 + Math.random() * 0.26;
      state.depth = -(0.6 + Math.random() * 0.9);
      state.sway = 0.45 + Math.random() * 0.4;
      state.swayFreq = 1.2 + Math.random() * 0.8;
      state.phase0 = Math.random() * Math.PI * 2;
      points.visible = true;
    }

    function update(dt) {
      if (reduceMotion.matches) {
        points.visible = false;
        return;
      }
      if (!state.active) {
        points.visible = false;
        state.nextIn -= dt;
        if (state.nextIn <= 0) launch();
        return;
      }
      state.t += dt;
      const st = state;
      const travel = st.t * st.speed;
      const x = st.x0 - st.dir * travel;
      const phase = st.t * st.flap;
      const y =
        st.y0 +
        Math.sin(st.t * st.swayFreq) * st.sway +
        Math.sin(phase) * 0.035;
      const heading = -st.dir;
      const k0 = st.scale;
      const z0 = st.depth;
      const arr = positions;

      for (let i = 0; i < BIRD_RIGID; i++) {
        const p = i * 3;
        arr[p] = x + heading * birdLocal[i * 2] * k0;
        arr[p + 1] = y + birdLocal[i * 2 + 1] * k0;
        arr[p + 2] = z0;
      }
      // wings: swept airfoils flapping about the forward axis, with a phase
      // lag toward the tip, a backward arc when raised, and a depth tilt so
      // the near wing sits lower; the baseline keeps them from going flat
      const amp =
        0.85 * (0.72 + 0.28 * Math.sin(st.t * 1.3 + st.phase0));
      const L = 1.3 * k0;
      for (let w = 0; w < 2; w++) {
        const side = w === 0 ? -1 : 1;
        for (let k = 0; k < BIRD_WING; k++) {
          const s = wingS[k];
          const u = wingU[k];
          const xLE = 0.22 - 0.5 * Math.pow(s, 1.25);
          const chord = 0.36 * (1 - 0.7 * s) + 0.06;
          const theta = 0.38 + amp * Math.sin(phase - s * 1.15);
          const lift = Math.max(0, Math.sin(theta));
          const lx =
            (xLE - chord * u - 0.2 * u * s - 0.22 * Math.pow(s, 1.6) * lift) *
            k0;
          const lat = side * s * L;
          const ly = (0.06 - 0.05 * u * s) * k0 + lat * Math.sin(theta);
          const lz = lat * Math.cos(theta);
          const p = (BIRD_RIGID + w * BIRD_WING + k) * 3;
          arr[p] = x + heading * lx;
          arr[p + 1] = y + ly + lz * 0.34;
          arr[p + 2] = z0 + lz * 0.5;
        }
      }
      geom.attributes.position.needsUpdate = true;

      if (travel > viewW + 6) {
        state.active = false;
        state.nextIn = 14 + Math.random() * 20;
        points.visible = false;
      }
    }

    const bird = {
      state,
      points,
      launch,
      update,
      pos: () => [positions[0], positions[1], positions[2]],
    };
    birds.push(bird);
    return bird;
  }

  makeBird(7 + Math.random() * 10);
  makeBird(11 + Math.random() * 13);

  const clock = new THREE.Clock();

  const RADIUS = 3.6;
  const RADIUS2 = RADIUS * RADIUS;
  let motion = !reduceMotion.matches;
  let rafId = 0;
  let tiltX = 0;
  let tiltY = 0;

  function tick() {
    const dt = Math.min(clock.getDelta(), 0.033);

    if (motion) {
      const time = clock.elapsedTime;
      const stiff = 9;
      const damp = Math.pow(0.86, dt * 60);

      // Letters dodge the pointer and float gently when it is away.
      const R = 170;
      for (const l of letterBase) {
        let tx = 0;
        let ty = Math.sin(time * 1.6 + l.seed * 10) * 1.2;
        let tr = 0;
        let ts = 1;
        if (hasPointer) {
          const dx = l.ox - pointerClient.x;
          const dy = l.oy - pointerClient.y;
          const d = Math.hypot(dx, dy);
          if (d > 0.001 && d < R) {
            const f = 1 - d / R;
            const nx = dx / d;
            const ny = dy / d;
            tx = nx * f * 16;
            ty += ny * f * 12 - f * 6;
            tr = nx * f * 10;
            ts = 1 + f * 0.08;
          }
        }
        // Under-damped springs give a small overshoot and settle.
        l.vx = (l.vx + (tx - l.x) * 0.22) * 0.84;
        l.vy = (l.vy + (ty - l.y) * 0.22) * 0.84;
        l.vr = (l.vr + (tr - l.r) * 0.22) * 0.84;
        l.x += l.vx;
        l.y += l.vy;
        l.r += l.vr;
        l.s += (ts - l.s) * 0.14;
        l.el.style.transform =
          `translate(${l.x.toFixed(2)}px, ${l.y.toFixed(2)}px) ` +
          `rotate(${l.r.toFixed(2)}deg) scale(${l.s.toFixed(3)})`;
      }

      // Whole-word lean for joining scripts (no letter spans).
      if (!letterBase.length) {
        if (hasPointer) {
          const rect = greetingEl.getBoundingClientRect();
          const baseX = rect.left + rect.width / 2 - wordLean.x;
          const baseY = rect.top + rect.height / 2 - wordLean.y;
          const dx = pointerClient.x - baseX;
          const dy = pointerClient.y - baseY;
          const dist = Math.hypot(dx, dy);
          const falloff = Math.max(0.3, 1 - dist / 800);
          const tx = Math.max(-26, Math.min(26, dx * 0.18)) * falloff;
          const ty = Math.max(-16, Math.min(16, dy * 0.13)) * falloff;
          wordLean.x += (tx - wordLean.x) * 0.1;
          wordLean.y += (ty - wordLean.y) * 0.1;
        } else {
          wordLean.x *= 0.92;
          wordLean.y *= 0.92;
        }
        wordLean.r = Math.max(-6, Math.min(6, wordLean.x * 0.18));
        greetingEl.style.transform =
          `translate(${wordLean.x.toFixed(2)}px, ${wordLean.y.toFixed(2)}px) ` +
          `rotate(${wordLean.r.toFixed(2)}deg)`;
      }

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        let px = positions[i3];
        let py = positions[i3 + 1];
        let pz = positions[i3 + 2];
        let vx = velocities[i3];
        let vy = velocities[i3 + 1];
        let vz = velocities[i3 + 2];

        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < RADIUS2 && d2 > 0.0001) {
          const d = Math.sqrt(d2);
          const falloff = 1 - d2 / RADIUS2;
          const force = (falloff * 70) / d;
          // Push out, then swirl around the cursor.
          vx += dx * force * dt - dy * falloff * 34 * dt;
          vy += dy * force * dt + dx * falloff * 34 * dt;
        }

        let tx = targets[i3];
        let ty = targets[i3 + 1];
        if (kinds[i] === 1) {
          tx += Math.sin(time * 0.35 + seeds[i] * 40) * 0.35;
          ty += Math.cos(time * 0.28 + seeds[i] * 33) * 0.3;
        }

        vx += (tx - px) * stiff * dt;
        vy += (ty - py) * stiff * dt;
        vz += (targets[i3 + 2] - pz) * stiff * dt;

        vx *= damp;
        vy *= damp;
        vz *= damp;

        positions[i3] = px + vx * dt;
        positions[i3 + 1] = py + vy * dt;
        positions[i3 + 2] = pz + vz * dt;
        velocities[i3] = vx;
        velocities[i3 + 1] = vy;
        velocities[i3 + 2] = vz;
      }
      geometry.attributes.position.needsUpdate = true;
    }

    if (hasPointer && motion) {
      camera.position.x += (pointerNdc.x * 0.6 - camera.position.x) * 0.05;
      camera.position.y += (pointerNdc.y * 0.42 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);
    }

    if (motion) {
      // Tilt the whole sheet — and with it the word and its dust — in 3D.
      const nx = Math.max(-1, Math.min(1, hasPointer ? pointerNdc.x : 0));
      const ny = Math.max(-1, Math.min(1, hasPointer ? pointerNdc.y : 0));
      tiltX += (-ny * 5 - tiltX) * 0.07;
      tiltY += (nx * 6 - tiltY) * 0.07;
      const lift = Math.sin(clock.elapsedTime * 0.8) * 8;
      sheet.style.transform =
        "rotateX(" + tiltX.toFixed(2) + "deg) rotateY(" + tiltY.toFixed(2) +
        "deg) translateZ(" + lift.toFixed(2) + "px)";

      for (const b of birds) b.update(dt);

      // Turn the globe: ease to the current country, otherwise drift.
      if (globeEasing) {
        const d = globeTarget - globe.rotation.y;
        if (Math.abs(d) < 0.01) {
          globe.rotation.y = globeTarget;
          globeEasing = false;
        } else {
          globe.rotation.y += d * Math.min(1, dt * 3);
        }
      } else {
        globe.rotation.y += GLOBE_SPIN * dt;
      }
    }

    drawWarp(clock.elapsedTime);
    renderer.render(scene, camera);
    rafId = motion ? requestAnimationFrame(tick) : 0;
  }
  tick();
  schedulePattern();


  const onMotionChange = (e) => {
    motion = !e.matches;
    if (motion && !rafId) rafId = requestAnimationFrame(tick);
    if (!motion) {
      sheet.style.transform = "";
      settle();
      renderer.render(scene, camera);
    }
  };
  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", onMotionChange);
  }
}