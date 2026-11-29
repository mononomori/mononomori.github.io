import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { portfolio } from "./src/content";
import { buildSections, pageHTML } from "./src/templates";

const fill = (html: string, empty: string, inner: string) => {
  if (!html.includes(empty)) throw new Error(`prerender: ${empty} not found in index.html`);
  return html.replace(empty, () => empty.replace("></", () => `>${inner}</`));
};

const prerender = (): Plugin => ({
  name: "prerender",
  transformIndexHtml(html) {
    const page = pageHTML(buildSections(portfolio));
    html = fill(html, `<main id="main"></main>`, page.main);
    return fill(html, `<nav class="nav-links" id="nav"></nav>`, page.nav);
  },
});

export default defineConfig({
  plugins: [prerender()],
  test: {
    environment: "happy-dom",
  },
});
