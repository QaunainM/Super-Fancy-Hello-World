// A printer's registration mark for a pointer: a proof-coloured core sits
// exactly on the mouse, and an inked ring with four ticks follows it with a
// little weight. It grows and picks up the proof colour over anything
// clickable. Fine pointers only — touch devices keep their own behaviour, and
// the native cursor is never hidden until this has drawn once.
//
// HOW TO EDIT
//   • Appearance (size, colours, ticks) is in the ".cursor-ring"/".cursor-core"
//     rules in style.css — it follows the current colour proof automatically.
//   • Feel: the 0.22/0.18 lerp factors below are the lag and growth speed;
//     `targetScale` values set the hover and press sizes.
//   • What counts as clickable: the INTERACTIVE selector below.

const fine = window.matchMedia("(pointer: fine)");

if (fine.matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  start();
}

function start() {
  const ring = document.createElement("div");
  ring.className = "cursor-ring";
  ring.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 4; i++) {
    const tick = document.createElement("i");
    tick.className = "cursor-tick t" + i;
    ring.appendChild(tick);
  }

  const core = document.createElement("div");
  core.className = "cursor-core";
  core.setAttribute("aria-hidden", "true");

  document.body.append(ring, core);
  document.documentElement.classList.add("custom-cursor");

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let rx = x;
  let ry = y;
  let scale = 1;
  let targetScale = 1;
  let down = false;
  let visible = false;
  let frame = 0;

  const INTERACTIVE = "a, button, kbd, [role='button'], input, select, textarea";

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        visible = true;
        ring.style.opacity = "1";
        core.style.opacity = "1";
        rx = x;
        ry = y;
      }
      const hit = e.target instanceof Element && e.target.closest(INTERACTIVE);
      targetScale = hit ? 2.05 : down ? 0.75 : 1;
      ring.classList.toggle("is-hot", Boolean(hit));
    },
    { passive: true }
  );

  document.addEventListener("pointerdown", () => {
    down = true;
    targetScale = 0.75;
  });
  document.addEventListener("pointerup", () => {
    down = false;
    targetScale = 1;
  });

  document.addEventListener("pointerleave", () => {
    visible = false;
    ring.style.opacity = "0";
    core.style.opacity = "0";
  });

  // Keep it honest when the pointer lands on a page that was scrolled away.
  window.addEventListener("blur", () => {
    visible = false;
    ring.style.opacity = "0";
    core.style.opacity = "0";
  });

  function frameLoop() {
    if (visible) {
      rx += (x - rx) * 0.22;
      ry += (y - ry) * 0.22;
      scale += (targetScale - scale) * 0.18;
      ring.style.transform =
        `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      core.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }
    frame = requestAnimationFrame(frameLoop);
  }
  frameLoop();

  window.addEventListener("pagehide", () => cancelAnimationFrame(frame));
}
