import { describe, expect, it } from "vitest";
import {
  coverAbove,
  coverBelow,
  crosses,
  firstBelow,
  side,
  touched,
  type Box,
} from "../src/scan-math";

const box = (top: number, bottom: number): Box => ({
  top,
  bottom,
  left: 0,
  right: 0,
  h: bottom - top,
});

const run = (b: Box, lines: [number, number][]) => {
  let pT: ReturnType<typeof side> | null = null,
    pB: ReturnType<typeof side> | null = null;
  return lines.map(([yT, yB]) => {
    const sT = side(b, yT),
      sB = side(b, yB);
    const hit = touched(pT, pB, sT, sB);
    pT = sT;
    pB = sB;
    return hit;
  });
};

describe("scanner math", () => {
  it("places a box above, on or below a line", () => {
    const b = box(100, 120);
    expect(side(b, 130)).toBe(-1);
    expect(side(b, 110)).toBe(0);
    expect(side(b, 90)).toBe(1);
    expect(side(b, 120)).toBe(-1);
    expect(side(b, 100)).toBe(1);
  });

  it("decodes when a line first touches a title, scrolling down or up", () => {
    const b = box(500, 520);
    const down: [number, number][] = [
      [0, 400],
      [0, 505],
      [0, 515],
      [100, 600],
      [505, 1000],
      [600, 1100],
    ];
    expect(run(b, down)).toEqual([false, true, false, false, true, false]);
    expect(run(b, [...down].reverse())).toEqual([false, true, false, true, false, false]);
  });

  it("decodes on load when a title starts between or on the lines", () => {
    expect(run(box(500, 520), [[100, 900]])).toEqual([true]);
    expect(run(box(500, 520), [[510, 900]])).toEqual([true]);
    expect(run(box(500, 520), [[0, 400]])).toEqual([false]);
  });

  it("crosses only when a box overlaps the band", () => {
    expect(crosses(box(0, 100), 50, 500)).toBe(true);
    expect(crosses(box(0, 50), 50, 500)).toBe(false);
    expect(crosses(box(500, 600), 50, 500)).toBe(false);
  });

  it("covers the parts of an image outside the band", () => {
    expect(coverAbove(100, 200, 150)).toBe(50);
    expect(coverAbove(100, 200, 50)).toBe(0);
    expect(coverAbove(100, 200, 400)).toBe(200);
    expect(coverBelow(100, 200, 250)).toBe(50);
    expect(coverBelow(100, 200, 400)).toBe(0);
  });

  it("finds the first word below a line", () => {
    const words = [0, 10, 10, 20, 30].map((t) => ({ b: box(t, t + 5) }));
    expect(firstBelow(words, -1)).toBe(0);
    expect(firstBelow(words, 10)).toBe(3);
    expect(firstBelow(words, 15)).toBe(3);
    expect(firstBelow(words, 30)).toBe(5);
  });
});
