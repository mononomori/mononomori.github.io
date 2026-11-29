import { reduced } from "./env";
import { hud, queueHud } from "./hud";

export function initNav(nav: HTMLElement) {
  const links = [...nav.querySelectorAll<HTMLAnchorElement>(".nav-link")];

  const sidebar = document.querySelector(".sidebar")!;

  const navMore = () => {
    const end = nav.scrollWidth - nav.clientWidth;
    sidebar.classList.toggle("more-l", end > 1 && nav.scrollLeft > 1);
    sidebar.classList.toggle("more-r", end > 1 && nav.scrollLeft < end - 1);
  };

  nav.addEventListener("scroll", navMore, { passive: true });

  addEventListener("resize", navMore);

  document.fonts.ready.then(navMore);

  navMore();

  const showLink = (a: HTMLElement) => {
    if (nav.scrollWidth - nav.clientWidth <= 1) return;
    const nr = nav.getBoundingClientRect(),
      lr = a.getBoundingClientRect();
    nav.scrollTo({
      left: nav.scrollLeft + lr.left - nr.left - (nr.width - lr.width) / 2,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const secs = [...document.querySelectorAll("section")];

  const io = new IntersectionObserver(
    () => {
      const s = secs.filter((s) => s.getBoundingClientRect().top <= innerHeight / 2).pop();
      const on = s && links.find((l) => l.getAttribute("href") === "#" + s.id);
      if (!on || on.classList.contains("active")) return;
      links.forEach((l) => l.classList.toggle("active", l === on));
      showLink(on);
      hud.section = s.id.toUpperCase();
      queueHud();
    },
    { rootMargin: "-50% 0px -50% 0px" }
  );

  secs.forEach((s) => io.observe(s));

  return { links, showLink };
}
