import { rain } from "./bg";
import { $, reduced, setText } from "./env";
import { H, hud, hudPanic, queueHud } from "./hud";
import { V } from "./visitor";

const WARN =
  "WHAT IS H A P  P   E    N   I    N     G        T       O             M         E           ?         ! ";

const MAX_ON_SCREEN = 12;

const HUD_GLITCH_MS = 125;

interface Phrase {
  c: HTMLCanvasElement;
  w: number;
  h: number;
  pad: number;
}

interface Band {
  img: Phrase;
  r: number;
  y: number;
  a: number;
  o: number;
  dur: number;
  e: number;
  rev: boolean;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function initPanic(main: HTMLElement) {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="warn" id="warn" aria-hidden="true"></div>`
  );

  const warn = $("warn");

  const wcv = document.createElement("canvas"),
    wx = wcv.getContext("2d")!;

  warn.append(wcv);

  const bands: Band[] = [],
    warnImg = new Map<string, Phrase>();

  let wdpr = 1,
    ww = 0,
    wh = 0,
    warnOn = false,
    warnLast = 0;

  function warnSize() {
    wdpr = 1;
    ww = warn.clientWidth;
    wh = warn.clientHeight;
    wcv.width = Math.round(ww * wdpr);
    wcv.height = Math.round(wh * wdpr);
    drawBands();
  }

  function phrase(size: number) {
    const key = size + "@" + wdpr;
    const hit = warnImg.get(key);
    if (hit) return hit;
    const step = size * 0.6 + 3,
      pad = 6,
      w = WARN.length * step,
      h = size;
    const c = document.createElement("canvas");
    c.width = Math.ceil((w + 2 * pad) * wdpr);
    c.height = Math.ceil((h + 2 * pad) * wdpr);
    const x = c.getContext("2d")!;
    x.scale(wdpr, wdpr);
    x.font = `${size}px "Share Tech Mono", monospace`;
    x.textBaseline = "middle";
    x.fillStyle = "#e4c9af";
    for (const [color, dx, blur] of [
      ["rgba(0,30,255,.5)", 1.5, 1],
      ["rgba(255,0,80,.3)", -1.5, 1],
      ["#e4c9af", 0, 3],
    ] as const) {
      x.shadowColor = color;
      x.shadowOffsetX = dx * wdpr;
      x.shadowBlur = blur * wdpr;
      for (let i = 0; i < WARN.length; i++)
        if (WARN[i] !== " ") x.fillText(WARN[i], pad + i * step, pad + h / 2);
    }
    const img = { c, w, h, pad };
    warnImg.set(key, img);
    return img;
  }

  document.fonts.ready.then(() => warnImg.clear());

  function addBand() {
    const img = phrase(18 + ((Math.random() * 7) | 0) * 7);
    const r = Math.hypot(ww, wh) / 2 + 40;
    bands.push({
      img,
      r,
      y: rand(0.05, 0.95),
      a: (rand(-70, 70) * Math.PI) / 180,
      o: rand(0.25, 0.9),
      dur: ((2 * r + img.w) / rand(25, 60)) * 1e3,
      e: 0,
      rev: Math.random() < 0.5,
    });
  }

  function drawBands() {
    wx.setTransform(1, 0, 0, 1, 0, 0);
    wx.clearRect(0, 0, wcv.width, wcv.height);
    for (const b of bands) {
      const from = b.r,
        to = -b.r - b.img.w,
        q = b.e / b.dur;
      const x = reduced ? -b.img.w / 2 : b.rev ? to + (from - to) * q : from + (to - from) * q;
      wx.setTransform(wdpr, 0, 0, wdpr, 0, 0);
      wx.translate(ww / 2, b.y * wh);
      wx.rotate(b.a);
      wx.globalAlpha = b.o;
      wx.drawImage(
        b.img.c,
        x - b.img.pad,
        -b.img.h / 2 - b.img.pad,
        b.img.c.width / wdpr,
        b.img.c.height / wdpr
      );
    }
    wx.globalAlpha = 1;
  }

  function warnTick(now: number) {
    if (!warnOn || reduced) return;
    const dt = Math.min(100, now - (warnLast || now));
    warnLast = now;
    for (let i = bands.length - 1; i >= 0; i--)
      if ((bands[i].e += dt) >= bands[i].dur) bands.splice(i, 1);
    drawBands();
  }

  warnSize();

  new ResizeObserver(warnSize).observe(warn);

  let wait = 3e3,
    warnTimer: ReturnType<typeof setTimeout> | null = null,
    warnReset: ReturnType<typeof setTimeout> | null = null;

  main.insertAdjacentHTML("beforeend", `<div class="abyss" id="abyss" aria-hidden="true"></div>`);

  const clearBands = () => {
    bands.length = 0;
    drawBands();
  };

  const stopSpawn = () => {
    if (warnTimer) {
      clearTimeout(warnTimer);
      warnTimer = null;
    }
  };

  const scheduleSpawn = (delay = wait) => {
    stopSpawn();
    warnTimer = setTimeout(spawn, delay);
  };

  const spawn = () => {
    if (!warnOn) return;
    if (bands.length < MAX_ON_SCREEN) addBand();
    wait = Math.max(900, wait * 0.9);
    scheduleSpawn(wait);
  };

  new IntersectionObserver(
    ([e]) => {
      warnOn = e.isIntersecting;
      warn.classList.toggle("on", warnOn);
      if (reduced) {
        if (warnOn && !bands.length) {
          for (let i = 0; i < 8; i++) addBand();
          drawBands();
        }
        return;
      }
      if (warnOn) {
        if (warnReset) {
          clearTimeout(warnReset);
          warnReset = null;
        }
        clearBands();
        wait = 3e3;
        warnLast = 0;
        scheduleSpawn(wait);
      } else {
        stopSpawn();
        wait = 3e3;
        warnReset = setTimeout(() => {
          clearBands();
          warnReset = null;
        }, 360);
      }
    },
    { threshold: 0.2 }
  ).observe($("abyss"));

  const scanHTML = H.scanline.innerHTML;

  let hudLast = 0,
    hudAcc = 0;

  const tick = (now: number) => {
    warnTick(now);
    const dt = Math.min(200, now - (hudLast || now));
    hudLast = now;
    if (!hud.panic || reduced) return;
    hudAcc += dt;
    if (hudAcc < HUD_GLITCH_MS) return;
    while (hudAcc >= HUD_GLITCH_MS) {
      hudPanic();
      hudAcc -= HUD_GLITCH_MS;
    }
  };

  new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting === hud.panic) return;
      hud.panic = e.isIntersecting;
      hudAcc = 0;
      hudLast = 0;
      rain.panic(hud.panic, document.querySelector<HTMLElement>(".sidebar")?.offsetWidth || 0);
      if (hud.panic) {
        H.scanline.className = "hot";
        H.scanline.textContent = "WHAT IS HAPPENING TO ME?";
        setText(H.sys, "THE WIRED COPLAND OS");
        setText(H.city, "NOWHERE");
      } else {
        setText(H.sys, `${V.browser.toUpperCase()} ${V.os.toUpperCase()}`);
        setText(H.city, V.city.toUpperCase());
        H.scanline.className = "";
        H.scanline.innerHTML = scanHTML;
        H.scan = H.scanline.querySelector<HTMLElement>("[data-h=scan]")!;
      }
      queueHud();
    },
    { threshold: 0.2 }
  ).observe($("abyss"));

  return { tick };
}
