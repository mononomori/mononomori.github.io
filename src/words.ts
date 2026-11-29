export const HIDDEN: [card: string, word: string, letter: string][] = [
  ["BOMBA KART", "Gameplay", "y"],
  ["BOMBA KART", "obstacles", "o"],
  ["SUGARHIGH", "cube,", "u"],
  ["DAIKONSCRAMBLE", "beat-'em-up:", "'"],
  ["DAIKONSCRAMBLE", "burrow.", "r"],
  ["DAIKONSCRAMBLE", "electronelle.", "e"],
  ["BRAMVALE", "three-person", "p"],
  ["BRAMVALE", "discovery", "r"],
  ["BUG REPORT", "Leave", "e"],
  ["BUG REPORT", "bottom", "t"],
  ["BUG REPORT", "first", "t"],
  ["TAILBLAZER", "TypeScript", "y"],
  ["TAILBLAZER", "geocoding,", "c"],
  ["TAILBLAZER", "terminal.", "l"],
  ["MY-NOTES", "React,", "e"],
  ["MY-NOTES", "over", "v"],
  ["MY-NOTES", "delete", "e"],
  ["FITLAB", "Node.js/Express,", "r"],
  ["FITLAB", "find", "f"],
  ["FITLAB", "portal", "o"],
  ["DAIKONSOFT.CA", "Personal", "r"],
  ["DAIKONSOFT.CA", "for", "f"],
  ["DAIKONSOFT.CA", "with", "i"],
  ["MAXSOFT", "Sony", "n"],
  ["MAXSOFT", "Composited", "d"],
  ["MAXSOFT", "tiny", "i"],
  ["GORESHIT LIVE", "NightShot", "n"],
  ["GORESHIT LIVE", "Goreshit,", "g"],
  ["BOMBA KART", "Kart,", "t"],
  ["BOMBA KART", "Photoshop", "h"],
  ["UNTITLED", "Sigma", "i"],
  ["UNTITLED", "Super", "s"],
  ["CONTACT", "mac42@sfu.ca", "."],
];

export function splitWords(doc: Document = document) {
  doc.querySelectorAll(".scan .readout").forEach((root) => {
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode())
      if (walker.currentNode.textContent!.trim()) nodes.push(walker.currentNode as Text);
    nodes.forEach((n) => {
      const frag = doc.createDocumentFragment();
      n.textContent!.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) {
          frag.append(tok);
          return;
        }
        const s = doc.createElement("span");
        s.className = "w";
        s.textContent = tok;
        frag.append(s);
      });
      n.replaceWith(frag);
    });
  });
}

export function placeHidden(doc: Document = document) {
  const words = [...doc.querySelectorAll<HTMLElement>(".body .w")];
  const tagged: HTMLElement[] = [];
  const missing: string[] = [];
  let at = 0;
  HIDDEN.forEach(([card, word, letter]) => {
    const i = words.findIndex(
      (w, j) =>
        j >= at &&
        w.textContent === word &&
        w.closest<HTMLElement>("[data-name]")?.dataset.name === card
    );
    if (i < 0) {
      console.warn("hidden message: no", word, "in", card);
      missing.push(`${word} in ${card}`);
      return;
    }
    at = i + 1;
    const w = words[i],
      text = w.textContent!,
      k = text.toLowerCase().indexOf(letter);
    const b = doc.createElement("b");
    b.className = "hm";
    b.textContent = text[k];
    w.textContent = "";
    w.append(text.slice(0, k), b, text.slice(k + 1));
    tagged.push(b);
  });
  return { tagged, missing };
}
