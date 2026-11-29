import { beforeEach, describe, expect, it, vi } from "vitest";
import { HIDDEN, placeHidden, splitWords } from "../src/words";
import { renderPage } from "./render";

describe("hidden message", () => {
  beforeEach(() => {
    renderPage();
    splitWords();
  });

  it("spells the message", () => {
    expect(HIDDEN.map(([, , letter]) => letter).join("")).toBe("you'reprettycleverforfindingthis.");
  });

  it("finds every word in its card, in reading order", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { tagged, missing } = placeHidden();
    expect(missing).toEqual([]);
    expect(tagged).toHaveLength(HIDDEN.length);
    warn.mockRestore();
  });

  it("marks the right letter in each word", () => {
    const { tagged } = placeHidden();
    tagged.forEach((b, i) => {
      expect(b.textContent!.toLowerCase()).toBe(HIDDEN[i][2]);
      expect(b.parentElement!.textContent).toBe(HIDDEN[i][1]);
    });
  });
});
