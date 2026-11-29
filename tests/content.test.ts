import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { portfolio } from "../src/content";

const local = JSON.stringify(portfolio)
  .match(/"(assets|sites)\/[^"]*"/g)!
  .map((s) => JSON.parse(s) as string);

describe("content", () => {
  it.each(local)("%s exists in public/", (path) => {
    const file = path.endsWith("/") ? path + "index.html" : path;
    expect(existsSync(join(process.cwd(), "public", file))).toBe(true);
  });

  it("links out over https or mailto", () => {
    const external = JSON.stringify(portfolio).match(/"[a-z]+:[^"]*"/g) ?? [];
    for (const url of external) expect(url).toMatch(/^"(https|mailto):/);
  });
});
