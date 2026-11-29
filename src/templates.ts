import type { CardBase, Photo, Portfolio } from "./types";

export const esc = (s: unknown) =>
  String(s).replace(
    /[&<>"]/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
      })[c]!
  );

export interface Section {
  id: string;
  label: string;
  desc: string;
  count: string | null;
  html: string;
}

const size = (w?: number, h?: number) => (w ? ` width="${w}" height="${h}"` : "");

export const imgBox = (
  src: string | undefined,
  alt: string,
  kind: string,
  w?: number,
  h?: number
) =>
  src
    ? `<div class="img${kind ? " " + kind : ""}"><img class="base" src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async"${size(w, h)}><img class="color" src="${src}" alt="" loading="lazy" decoding="async"${size(w, h)}></div>`
    : `<div class="img"><span class="glyph">${esc(alt.toUpperCase())}</span></div>`;

export const kindOf = (c: CardBase) =>
  c.pixel ? "pixel" : c.logo ? "logo" : c.fit ? "fit" : c.crisp ? "crisp" : "";

export const card = (c: CardBase, meta: (string | null | undefined)[], site?: string) =>
  `\n    <div class="card scan" data-name="${esc(c.title.toUpperCase())}">\n      ${imgBox(c.img, c.title, kindOf(c))}\n      <div class="info readout"><h3 class="title">${esc(c.title.toUpperCase())}</h3>\n        <div class="dim body">${meta.filter(Boolean).map(esc).join(" · ")}</div>\n        ${c.desc ? `<p class="body" style="font-size:14px">${esc(c.desc)}</p>` : ""}\n        ${c.part ? `<p class="body" style="font-size:14px"><span class="dim">MY PART ::</span> ${esc(c.part)}</p>` : ""}\n        ${c.aside ? `<p class="aside body">${esc(c.aside)}</p>` : ""}\n        ${c.warn ? `<p class="aside body">${esc(c.warn)}</p>` : ""}\n        <div class="go">${[site && `<a href="${site}">&gt; OPEN</a>`, c.repo && `<a href="${c.repo}">&gt; GITHUB</a>`].filter(Boolean).join("")}</div></div>\n    </div>`;

export const shot = (p: Photo) =>
  `\n  <div class="shot scan" data-name="${esc(p.file.toUpperCase())}">\n    <div class="frame">${"video" in p ? `<div class="vwrap"><video src="${p.video}" poster="${p.poster}" controls playsinline preload="none"${size(p.w, p.h)}></video><i class="tint"></i><i class="tint b"></i></div>` : imgBox(p.img, p.file, "", p.w, p.h)}</div>\n    <div class="readout"><h3 class="title">${esc(p.file.toUpperCase())}</h3>\n      <dl class="body">${p.details.map(([k, v]) => `<dt>${esc(k.toUpperCase())}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div>\n  </div>`;

export const buildSections = (P: Portfolio): Section[] => {
  const B = P.qa.bug;
  return [
    {
      id: "profile",
      label: "PROFILE",
      desc: "behind the screen...",
      count: null,
      html: `\n    <div class="who scan" data-name="PROFILE">\n      <div class="img mark"><img class="base" src="assets/alex-logo-dark-280.webp" alt="" width="140" height="140"><img class="color" src="assets/alex-logo-dark-280.webp" alt="" width="140" height="140"></div>\n      <div class="readout"><h1 class="title">${esc(P.name.toUpperCase())}</h1>\n        <div class="tag">${esc(P.tagline.toUpperCase())}</div>\n        <p class="body">${esc(P.blurb)}</p>\n        <div class="quick">${P.quick.map((q) => `<a href="${q.href}">&gt; ${esc(q.label.toUpperCase())}</a>`).join("")}</div></div>\n    </div>`,
    },
    {
      id: "games",
      label: "GAMES",
      desc: "building worlds...",
      count: `${P.games.length} entries`,
      html: `<div class="cards">${P.games.map((g) => card(g, [g.role, g.engine, g.event], g.href)).join("")}</div>`,
    },
    {
      id: "qa",
      label: "QA",
      desc: "finding the cracks...",
      count: `2 entries`,
      html: `\n    <div class="panel scan" data-name="BRAMVALE">\n      <div class="readout">\n      <div class="dim">${esc(P.qa.role.toUpperCase())} · ${esc(P.qa.dates)}</div>\n      <h3 class="title" style="letter-spacing:2px;margin:4px 0 8px"><a href="${P.qa.href}">${esc(P.qa.studio.toUpperCase())}</a> / ${esc(P.qa.title.toUpperCase())}</h3>\n      <p class="body">${esc(P.qa.intro).replace("{studio}", `<a href="${P.qa.href}">${esc(P.qa.studio)}</a>`)}</p></div>\n    </div>\n    <div class="panel scan" data-name="BUG REPORT">\n      <div class="bug">\n        <div class="readout"><div class="dim">BUG REPORT</div>\n          <h3 class="title">${esc(B.summary)}</h3>\n          <dl class="body">${B.fields.map(([k, v]) => `<dt>${esc(k.toUpperCase())}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div>\n        <div class="vwrap"><video src="${B.video}" poster="${B.poster}" controls muted loop playsinline preload="none"></video><i class="tint"></i><i class="tint b"></i></div>\n      </div>\n    </div>`,
    },
    {
      id: "web",
      label: "WEB",
      desc: "on the wired...",
      count: `${P.web.length} entries`,
      html: `<div class="cards">${P.web.map((w) => card(w, [w.stack, w.note], w.site)).join("")}</div>`,
    },
    {
      id: "visuals",
      label: "VISUALS",
      desc: "through a glass...",
      count: `${P.photos.length} frames`,
      html: `<div class="photos">${P.photos.map(shot).join("")}</div>`,
    },
    {
      id: "contact",
      label: "CONTACT",
      desc: "a signal...",
      count: `${P.links.length} links`,
      html: `<div class="panel contact scan" data-name="CONTACT"><div class="readout body">${P.links.map((l) => `<a href="${l.href}">${esc(l.label.toUpperCase())} :: ${esc(l.text)}</a>`).join("")}</div></div>\n    <footer style="margin-top:20px">${esc(P.footer)} · Background video: Caltrans</footer>`,
    },
  ];
};

export const sectionHTML = (s: Section) =>
  `<section id="${s.id}"><h2><span class="ht">${s.label}</span></h2>${s.html}</section>`;

export const navHTML = (s: Section) =>
  `<div><a class="nav-link" href="#${s.id}">${s.label}</a><p class="nav-desc">${s.desc}</p></div>`;

export const BOOT_RIGHT_LINES = 8;

export const bootHTML = (sections: Section[]) => {
  const col = (n: number) => `<div class="col">${`<div class="ln"></div>`.repeat(n)}</div>`;
  return `<div class="boot" id="boot">${col(3 + sections.filter((s) => s.count).length)}${col(BOOT_RIGHT_LINES)}</div>`;
};

export const pageHTML = (sections: Section[]) => ({
  main: bootHTML(sections) + sections.map(sectionHTML).join(""),
  nav: sections.map(navHTML).join(""),
});
