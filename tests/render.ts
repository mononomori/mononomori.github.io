import { portfolio } from "../src/content";
import { buildSections, pageHTML } from "../src/templates";

export function renderPage() {
  const page = pageHTML(buildSections(portfolio));
  document.body.innerHTML = `<nav id="nav">${page.nav}</nav><main id="main">${page.main}</main>`;
}
