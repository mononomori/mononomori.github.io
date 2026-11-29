export interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
  h: number;
}

export type Side = -1 | 0 | 1;

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

export const side = (b: { top: number; bottom: number }, y: number): Side =>
  b.bottom <= y ? -1 : b.top >= y ? 1 : 0;

export const touched = (prevT: Side | null, prevB: Side | null, sT: Side, sB: Side) =>
  prevT === null
    ? sT !== sB || sT === 0
    : (prevT !== 0 && sT !== prevT) || (prevB !== 0 && sB !== prevB);

export const crosses = (b: Box, yT: number, yB: number) => b.top < yB && b.top + b.h > yT;

export const coverAbove = (top: number, h: number, yT: number) => Math.round(clamp(yT - top, 0, h));

export const coverBelow = (top: number, h: number, yB: number) =>
  Math.round(clamp(top + h - yB, 0, h));

export function firstBelow(sorted: { b: Box }[], y: number) {
  let l = 0,
    r = sorted.length;
  while (l < r) {
    const m = (l + r) >> 1;
    if (sorted[m].b.top <= y) l = m + 1;
    else r = m;
  }
  return l;
}
