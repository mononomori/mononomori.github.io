export function parseUA(ua: string) {
  const m = (re: RegExp) => (ua.match(re) || [])[1];
  const browser = m(/Firefox\/(\d+)/)
    ? `firefox ${m(/Firefox\/(\d+)/)}`
    : m(/Edg\/(\d+)/)
      ? `edge ${m(/Edg\/(\d+)/)}`
      : m(/OPR\/(\d+)/)
        ? `opera ${m(/OPR\/(\d+)/)}`
        : m(/Chrome\/(\d+)/)
          ? `chrome ${m(/Chrome\/(\d+)/)}`
          : m(/Version\/(\d+).*Safari/)
            ? `safari ${m(/Version\/(\d+).*Safari/)}`
            : "unknown browser";
  const os = /Android/.test(ua)
    ? "android"
    : /iPhone|iPad/.test(ua)
      ? "ios"
      : /Windows/.test(ua)
        ? "windows"
        : /Mac OS X/.test(ua)
          ? "macos"
          : /CrOS/.test(ua)
            ? "chromeos"
            : /Linux/.test(ua)
              ? "linux"
              : "unknown os";
  return { browser, os };
}
