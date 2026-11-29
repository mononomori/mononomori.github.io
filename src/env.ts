export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;

export const setText = (el: Element, t: string) => {
  if (el.textContent !== t) el.textContent = t;
};
