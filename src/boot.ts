import { reduced } from "./env";
import { esc, type Section } from "./templates";
import { V, clock, win } from "./visitor";

interface Piece {
  t: string;
  c?: string;
  live?: string;
}

type Line = (string | Piece)[];

const val = (t: unknown, live?: string): Piece => ({ t: String(t), c: "v", live });

const ok: Piece = { t: "ok", c: "ok" };

const dots = (s: string) => (s + " ").padEnd(37, ".") + " ";

const caret = '<span class="caret"></span>';

const pieces = (line: Line): Piece[] => line.map((p) => (typeof p === "string" ? { t: p } : p));

const length = (line: Piece[]) => line.reduce((a, p) => a + p.t.length, 0);

const partial = (line: Piece[], n: number) =>
  line
    .map((p) => {
      const t = p.t.slice(0, Math.max(0, n));
      n -= p.t.length;
      return !t
        ? ""
        : p.c
          ? `<span class="${p.c}"${p.live ? ` data-live="${p.live}"` : ""}>${esc(t)}</span>`
          : esc(t);
    })
    .join("");

export function startBoot(boot: HTMLElement, sections: Section[]) {
  const left: Line[] = [
    ["> booting mono.mori.portfolio ..."],
    ...sections
      .filter((s) => s.count)
      .map((s): Line => [
        `> mounting /${(s.id + " ").padEnd(9, ".")}... ${s.count}`.padEnd(38),
        ok,
      ]),
    [dots("> linking caltrans feeds"), ok],
    [dots("> calibrating scanner"), ok],
  ];

  const right: Line[] = [
    ["> jacking in: ", val(V.browser), " // ", val(V.os)],
    ["> deck: ", val(V.cores + "-core"), " · ", val(screen.colorDepth + "-bit colour")],
    ["> display: ", val(V.screen + " " + V.dpr)],
    ["> window: ", val(win(), "win")],
    ["> locale: ", val(V.lang), " · ", val(V.tz)],
    ["> clock: ", val(clock(), "clock")],
    ["> origin: ", val(V.ref), " · visit ", val(V.visits)],
    ["> welcome, ", val(V.name), " user"],
  ];

  const columns = [left, right].map((col) => col.map(pieces));

  boot.innerHTML = columns
    .map((col) => `<div class="col">${col.map(() => `<div class="ln"></div>`).join("")}</div>`)
    .join("");

  const rows = [...boot.querySelectorAll(".col")].flatMap((c, ci) =>
    [...c.children].map((el, li) => ({ el, line: columns[ci][li] }))
  );

  let bootDone = false;

  if (reduced) {
    rows.forEach(
      (r, i) => (r.el.innerHTML = partial(r.line, Infinity) + (i === rows.length - 1 ? caret : ""))
    );
    bootDone = true;
  } else {
    let r = 0,
      n = 0;
    const type = () => {
      const { el, line } = rows[r],
        total = length(line);
      const okAt = line.at(-1) === ok ? total - ok.t.length : -1;
      n = Math.min(okAt > n ? okAt : total, n + 3);
      el.innerHTML = partial(line, n) + caret;
      if (n < total) {
        setTimeout(type, n === okAt ? 220 : 16);
        return;
      }
      if (r === rows.length - 1) {
        bootDone = true;
        return;
      }
      el.innerHTML = partial(line, n);
      r++;
      n = 0;
      setTimeout(type, 70);
    };
    type();
  }

  const refreshLive = () => {
    if (!bootDone) return;
    boot.querySelectorAll('[data-live="clock"]').forEach((e) => (e.textContent = clock()));
    boot.querySelectorAll('[data-live="win"]').forEach((e) => (e.textContent = win()));
  };

  setInterval(refreshLive, 1e3);

  addEventListener("resize", refreshLive);

  addEventListener("gamepadconnected", (e) => {
    const id = e.gamepad.id.replace(/\s*\(.*\)$/, "").slice(0, 40);
    boot.querySelector(".caret")?.remove();
    boot.lastElementChild!.insertAdjacentHTML(
      "beforeend",
      `<div class="ln">&gt; controller: <span class="v">${esc(id)}</span> <span class="ok">ok</span>${caret}</div>`
    );
  });
}
