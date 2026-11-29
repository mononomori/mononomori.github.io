import { startBackground } from "./bg";
import { startBoot } from "./boot";
import { portfolio } from "./content";
import { $ } from "./env";
import { initHud } from "./hud";
import { initPhotos, initViewer } from "./media";
import { startMotion } from "./motion";
import { initNav } from "./nav";
import { initPanic } from "./panic";
import { initScanner } from "./scanner";
import { buildSections, navHTML, sectionHTML } from "./templates";
import { V } from "./visitor";
import { placeHidden, splitWords } from "./words";

$("nav-sub").textContent = `// ${V.browser.toUpperCase()}`;

const sections = buildSections(portfolio);

const main = $("main"),
  nav = $("nav");

main.insertAdjacentHTML("beforeend", `<div class="boot" id="boot"></div>`);

sections.forEach((s) => {
  main.insertAdjacentHTML("beforeend", sectionHTML(s));
  nav.insertAdjacentHTML("beforeend", navHTML(s));
});

startBoot($("boot"), sections);

splitWords();

const hidden = placeHidden().tagged;

const decodables = [...document.querySelectorAll<HTMLElement>("h2 .ht, .title .w")];

initHud();

const { links, showLink } = initNav(nav);

const scanner = initScanner({ main, decodables, hidden, links, showLink });

const panic = initPanic(main);

initViewer();

initPhotos(scanner.invalidate);

addEventListener("scroll", scanner.queue, { passive: true });

new ResizeObserver(scanner.invalidate).observe(main);

addEventListener("resize", scanner.invalidate);

document.fonts.ready.then(scanner.invalidate);

scanner.update();

startBackground(startMotion(), panic.tick);
