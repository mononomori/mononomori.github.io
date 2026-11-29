import { describe, expect, it } from "vitest";
import { portfolio } from "../src/content";
import { buildSections, card, esc, navHTML, shot } from "../src/templates";

const links = (html: string) =>
  [...html.matchAll(/<a href="[^"]*">&gt; (\w+)<\/a>/g)].map((m) => m[1]);

describe("templates", () => {
  it("escapes text", () => {
    expect(esc(`<a href="x">&</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
  });

  it("shows only the buttons a card has links for", () => {
    const base = { title: "t", img: "a.webp" };
    expect(links(card({ ...base, repo: "r" }, [], "s"))).toEqual(["OPEN", "GITHUB"]);
    expect(links(card({ ...base, repo: "r" }, []))).toEqual(["GITHUB"]);
    expect(links(card(base, [], "s"))).toEqual(["OPEN"]);
    expect(links(card(base, []))).toEqual([]);
  });

  it("skips empty meta and optional paragraphs", () => {
    const html = card({ title: "t", part: null }, [null, "Unity", undefined]);
    expect(html).toContain(`<div class="dim body">Unity</div>`);
    expect(html).not.toContain("MY PART");
  });

  it("renders every detail row of every photo", () => {
    for (const p of portfolio.photos) {
      expect(shot(p).match(/<dt>/g)).toHaveLength(p.details.length);
    }
  });

  it("gives every section a nav link and a unique id", () => {
    const sections = buildSections(portfolio);
    const ids = sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of sections) expect(navHTML(s)).toContain(`href="#${s.id}"`);
  });
});
