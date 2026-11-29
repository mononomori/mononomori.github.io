import { afterEach, describe, expect, it, vi } from "vitest";
import { startBoot } from "../src/boot";
import { portfolio } from "../src/content";
import { buildSections } from "../src/templates";
import { renderPage } from "./render";

describe("prerendered page", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("reserves the same boot log lines the script types", () => {
    vi.useFakeTimers();
    renderPage();
    const boot = document.getElementById("boot")!;
    const before = [...boot.children].map((c) => c.children.length);
    startBoot(boot, buildSections(portfolio));
    expect([...boot.children].map((c) => c.children.length)).toEqual(before);
  });

  it("has every section and its nav link", () => {
    renderPage();
    const ids = [...document.querySelectorAll("section")].map((s) => s.id);
    const hrefs = [...document.querySelectorAll("#nav a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(ids.map((id) => "#" + id));
    expect(ids).toEqual(["profile", "games", "qa", "web", "visuals", "contact"]);
  });
});
