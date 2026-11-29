import { $ } from "./env";

export function initViewer() {
  const viewer = $<HTMLDialogElement>("viewer"),
    viewerImg = viewer.querySelector("img")!;

  document.querySelectorAll(".shot .frame .img").forEach((box) =>
    box.addEventListener("click", () => {
      const img = box.querySelector<HTMLImageElement>("img.base")!;
      viewerImg.src = img.currentSrc || img.src;
      viewerImg.alt = img.alt;
      viewer.querySelector("p")!.textContent = box.closest<HTMLElement>(".shot")!.dataset.name!;
      viewer.showModal();
    })
  );

  viewer.addEventListener("click", () => viewer.close());

  document.querySelectorAll<HTMLVideoElement>(".vwrap video").forEach((v) => {
    const hit = document.createElement("i");
    hit.className = "vplay";
    v.after(hit);
    hit.addEventListener("click", () => v.play());
    v.addEventListener("play", () => (hit.hidden = true));
    v.addEventListener("pause", () => (hit.hidden = false));
  });
}

export function initPhotos(onLayout: () => void) {
  const photoBox = document.querySelector<HTMLElement>(".photos")!,
    photoCards = [...photoBox.children] as HTMLElement[];

  let photoCols = 0,
    photoWidth = 0;

  function layoutPhotos() {
    const n = innerWidth <= 820 ? 1 : 2,
      w = photoBox.clientWidth;
    if (n === photoCols && w === photoWidth) return;
    photoCols = n;
    photoWidth = w;
    const cols = Array.from({ length: n }, () =>
      Object.assign(document.createElement("div"), { className: "col" })
    );
    photoBox.replaceChildren(...cols);
    const h = cols.map(() => 0);
    let lastText = -Infinity;
    for (const card of photoCards) {
      const i = h.indexOf(Math.min(...h));
      card.style.marginTop = "";
      cols[i].append(card);
      const textAt = card.querySelector<HTMLElement>(".readout")!.offsetTop,
        top = Math.max(h[i], lastText + 120 - textAt);
      if (top > h[i]) card.style.marginTop = top - h[i] + "px";
      lastText = top + textAt;
      h[i] = top + card.offsetHeight + 28;
    }
    onLayout();
  }

  layoutPhotos();

  addEventListener("resize", () => requestAnimationFrame(layoutPhotos));
}
