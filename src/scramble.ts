import { reduced } from "./env";

const glyphs = "#%&*+=?<>/\\|01";

interface Run {
  chars: string[];
  lockAt: number[];
  f: number;
  end: number;
}

const active = new Map<HTMLElement, Run>();

let decodeTimer: ReturnType<typeof setInterval> | null = null;

export function scramble(el: HTMLElement) {
  if (reduced || active.has(el)) return;
  const final = el.dataset.t ?? (el.dataset.t = el.textContent!);
  const chars = [...final],
    delay = (Math.random() * 6) | 0,
    steps = 8 + ((Math.random() * 10) | 0);
  const lockAt = chars.map(() => delay + 1 + ((Math.random() * steps) | 0));
  active.set(el, { chars, lockAt, f: 0, end: delay + steps + 1 });
  decodeTimer ??= setInterval(() => {
    for (const [e, s] of active) {
      s.f++;
      e.textContent = s.chars
        .map((c, i) =>
          s.f >= s.lockAt[i] || c === " " ? c : glyphs[(Math.random() * glyphs.length) | 0]
        )
        .join("");
      if (s.f >= s.end) {
        e.textContent = s.chars.join("");
        active.delete(e);
      }
    }
    if (!active.size) {
      clearInterval(decodeTimer!);
      decodeTimer = null;
    }
  }, 32);
}
