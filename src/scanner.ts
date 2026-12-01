import { $, setText } from "./env";
import { hud, queueHud } from "./hud";
import {
  coverAbove,
  coverBelow,
  crosses,
  firstBelow,
  side,
  touched,
  type Box,
  type Side,
} from "./scan-math";
import { scramble } from "./scramble";

export const BEAM_T = 0.1,
  BEAM_B = 0.9,
  GLOW = 8;

interface Target {
  el: HTMLElement;
  b: Box;
  img: HTMLElement | null;
  cb: Box | null;
  vw: HTMLElement | null;
  vb: Box | null;
  lit: boolean;
  ya: number;
  yb: number;
  va: number;
  vb2: number;
}

interface Geometry {
  t: Target[];
  d: { el: HTMLElement; b: Box; sT: Side | null; sB: Side | null }[];
  w: { el: HTMLElement; b: Box }[];
  hm: { el: HTMLElement; top: number; found: boolean }[];
  first: Box;
}

const box = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return {
    top: r.top + scrollY,
    bottom: r.bottom + scrollY,
    left: r.left,
    right: r.right,
    h: r.height,
  };
};

export function initScanner(opts: {
  main: HTMLElement;
  decodables: HTMLElement[];
  hidden: HTMLElement[];
  links: HTMLElement[];
  showLink: (a: HTMLElement) => void;
}) {
  const { main, decodables, hidden, links, showLink } = opts;

  const targets = [...document.querySelectorAll<HTMLElement>(".scan")];

  const rootStyle = document.documentElement.style;

  const wordsAll = [...document.querySelectorAll<HTMLElement>(".scan .w")];

  let G: Geometry | null = null,
    stale = true,
    queued = false,
    glowing = new Set<HTMLElement>();

  function measure(prev: Geometry | null): Geometry {
    return {
      t: targets.map((el) => {
        const img = el.querySelector<HTMLElement>(".img"),
          color = img?.querySelector("img.color"),
          vw = el.querySelector<HTMLElement>(".vwrap");
        return {
          el,
          b: box(el),
          img,
          cb: color ? box(color) : null,
          vw,
          vb: vw ? box(vw) : null,
          lit: false,
          ya: -1,
          yb: -1,
          va: -1,
          vb2: -1,
        };
      }),
      d: decodables.map((el, i) => ({
        el,
        b: box(el),
        sT: prev?.d[i].sT ?? null,
        sB: prev?.d[i].sB ?? null,
      })),
      w: wordsAll.map((el) => ({ el, b: box(el) })).sort((a, b) => a.b.top - b.b.top),
      hm: hidden.map((el) => ({
        el,
        top: box(el).top,
        found: el.classList.contains("found"),
      })),
      first: box(main.querySelector("section")!),
    };
  }

  const css: Record<string, string> = {};

  const setVar = (k: string, px: number) => {
    if (!Number.isFinite(px)) return;
    const v = Math.round(px) + "px";
    if (css[k] !== v) {
      css[k] = v;
      rootStyle.setProperty(k, v);
    }
  };

  const label = $("sc-label");

  function update() {
    queued = false;
    if (stale || !G) {
      G = measure(G);
      stale = false;
    }
    const vh = innerHeight;
    setVar("--beam-t", vh * BEAM_T);
    setVar("--beam-b", vh * BEAM_B);
    const yT = scrollY + vh * BEAM_T,
      yB = scrollY + vh * BEAM_B;
    const crossing: Target[] = [];
    for (const t of G.t) {
      const isC = crosses(t.b, yT, yB);
      if (isC) crossing.push(t);
      if (isC !== t.lit) {
        t.el.classList.toggle("lit", isC);
        t.lit = isC;
      }
      if (t.cb) {
        const a = coverAbove(t.cb.top, t.cb.h, yT),
          b = coverBelow(t.cb.top, t.cb.h, yB);
        if (a !== t.ya) t.img!.style.setProperty("--ya", (t.ya = a) + "px");
        if (b !== t.yb) t.img!.style.setProperty("--yb", (t.yb = b) + "px");
      }
      if (t.vb) {
        const a = coverAbove(t.vb.top, t.vb.h, yT),
          b = coverBelow(t.vb.top, t.vb.h, yB);
        if (a !== t.va) t.vw!.style.setProperty("--ya", (t.va = a) + "px");
        if (b !== t.vb2) t.vw!.style.setProperty("--yb", (t.vb2 = b) + "px");
      }
    }
    for (const d of G.d) {
      const sT = side(d.b, yT),
        sB = side(d.b, yB);
      if (touched(d.sT, d.sB, sT, sB)) scramble(d.el);
      d.sT = sT;
      d.sB = sB;
    }
    const hits = new Set<HTMLElement>();
    const yM = (yT + yB) / 2,
      g0 = yM - GLOW,
      g1 = yM + GLOW;
    for (let i = firstBelow(G.w, g1) - 1; i >= 0 && G.w[i].b.top > g0 - 80; i--)
      if (G.w[i].b.bottom >= g0) hits.add(G.w[i].el);
    glowing.forEach((w) => hits.has(w) || w.classList.remove("hit"));
    hits.forEach((w) => glowing.has(w) || w.classList.add("hit"));
    glowing = hits;
    for (const h of G.hm) {
      if (!h.found && h.top <= yB) {
        h.found = true;
        h.el.classList.add("found");
      }
    }
    setVar("--lx", G.first.left - 22);
    setVar("--rx", G.first.right + 12);
    if (document.body.classList.contains("idle") === !!crossing.length)
      document.body.classList.toggle("idle", !crossing.length);
    const names = crossing.map((t) => t.el.dataset.name);
    const scan = names.length ? `[${names.join(", ")}]` : "...";
    if (scan !== hud.scan) {
      hud.scan = scan;
      setText(label, names.length ? `SCANNING ▸ ${scan}` : "SCANNING ...");
      queueHud();
    }
    if (scrollY < 40 && hud.section !== "PROFILE") {
      links.forEach((a, i) => a.classList.toggle("active", i === 0));
      showLink(links[0]);
      hud.section = "PROFILE";
      queueHud();
    }
  }

  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };

  const invalidate = () => {
    stale = true;
    queue();
  };

  return { update, queue, invalidate };
}
