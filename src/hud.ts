import { $, setText } from "./env";
import { esc } from "./templates";
import { V, clock, win } from "./visitor";

export const hud = {
  x: 0,
  y: 0,
  section: "PROFILE",
  scan: "...",
  panic: false,
};

export const H: Record<string, HTMLElement> = {};

const pad = (n: number) => String(n).padStart(4, "0");

const GLITCH = "#%@&$!?<>/|=+*";

let hudQueued = false;

export function hudPanic() {
  const r = (d: number) => String((Math.random() * 10 ** d) | 0).padStart(d, "0");
  setText(H.xy, `X ${r(4)} Y ${r(4)}`);
  setText(
    H.sec,
    Math.random() < 0.4
      ? "???"
      : [...hud.section]
          .map((c) => (Math.random() < 0.5 ? GLITCH[(Math.random() * GLITCH.length) | 0] : c))
          .join("")
  );
  setText(H.win, `${r(4)} × ${r(3)} @${r(1)}X`);
  setText(H.clock, `${r(2)}:${r(2)}:${r(2)}`);
}

function drawHud() {
  hudQueued = false;
  if (hud.panic) return hudPanic();
  setText(H.xy, `X ${pad(hud.x)} Y ${pad(hud.y)}`);
  setText(H.sec, hud.section);
  setText(H.win, `${win()} ${V.dpr.toUpperCase()}`);
  setText(H.clock, clock());
  setText(H.scan, hud.scan);
}

export const queueHud = () => {
  if (!hudQueued) {
    hudQueued = true;
    requestAnimationFrame(drawHud);
  }
};

export function initHud() {
  const el = $("bghud");
  el.innerHTML = `<div data-h="xy"></div><div>SECTION <span class="hot" data-h="sec"></span></div>\n  <div data-h="sys">${esc(V.browser.toUpperCase())} ${esc(V.os.toUpperCase())}</div><div data-h="win"></div>\n  <div><span data-h="clock"></span> <span data-h="city">${esc(V.city.toUpperCase())}</span></div><div data-h="scanline">SCANNING <span class="hot" data-h="scan"></span></div>`;
  el.querySelectorAll<HTMLElement>("[data-h]").forEach((e) => (H[e.dataset.h!] = e));

  addEventListener(
    "mousemove",
    (e) => {
      hud.x = e.clientX;
      hud.y = e.clientY;
      queueHud();
    },
    { passive: true }
  );

  setInterval(queueHud, 1e3);

  drawHud();
}
