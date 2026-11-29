import { parseUA } from "./ua";

export const V = (() => {
  const { browser, os } = parseUA(navigator.userAgent);
  const visits = (+(localStorage.getItem("mm-visits") ?? 0) || 0) + 1;
  localStorage.setItem("mm-visits", String(visits));
  let ref = "direct";
  try {
    if (document.referrer) ref = new URL(document.referrer).hostname || "direct";
  } catch {
    ref = "direct";
  }
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown";
  return {
    browser,
    os,
    visits,
    ref,
    tz,
    name: browser.split(" ")[0],
    screen: `${screen.width}×${screen.height}`,
    dpr: `@${+devicePixelRatio.toFixed(2)}x`,
    lang: navigator.language || "??",
    cores: navigator.hardwareConcurrency || "?",
    city: tz.split("/").pop()!.replace(/_/g, " "),
  };
})();

const clockFmt = new Intl.DateTimeFormat([], {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export const clock = () => clockFmt.format(new Date());

export const win = () => `${innerWidth}×${innerHeight}`;
