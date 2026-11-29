import { portfolio } from "../src/content";
import { buildSections, sectionHTML } from "../src/templates";

export function renderPage() {
  document.body.innerHTML = `<main id="main">${buildSections(portfolio).map(sectionHTML).join("")}</main>`;
}
