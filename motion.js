// Live city cameras -> "only motion", drifting to a new camera every 30 s (the 2.9 look).
// Exposes window.MOTION = { cols, rows, cellW, cellH, idx, version }: idx holds one ramp index (0 = blank .. RAMP_TOP = strongest)
// per 8px character cell; bg.js draws it. Everything pauses while the tab is hidden.
window.MOTION = (() => {
  const RAMP_TOP = 14;                              // bg.js RAMP " .'`,:;-~=+*#%@" has 15 steps
  const CELL_W = 4.8, CELL_H = 8;                   // one 8px Share Tech Mono character
  const HOLD = 15000, MIX = 3500;                   // a new camera every 30 s
  const CROP_TOP = .12, CROP_BOTTOM = .14;          // hide burned-in captions and logos
  const out = { cols: 0, rows: 0, cellW: CELL_W, cellH: CELL_H, idx: new Uint8Array(0), version: 0 };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || navigator.connection?.saveData) return out;   // no live video for these visitors

  // hls.js (light build) only for browsers without native HLS, loaded after the page is up.
  const nativeHls = document.createElement("video").canPlayType("application/vnd.apple.mpegurl");
  const hlsReady = nativeHls ? Promise.resolve() : new Promise((ok, fail) => {
    const s = Object.assign(document.createElement("script"), { src: "https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.light.min.js", onload: ok, onerror: fail });
    document.head.append(s);
  });

  let pool = [];
  // Frames are read in a worker where the browser can hand video frames to one (VideoFrame + OffscreenCanvas).
  let worker = null, reqId = 0;
  const asked = new Map();
  if (typeof VideoFrame === "function" && typeof OffscreenCanvas === "function") {
    try {
      worker = new Worker("motion-worker.js");
      worker.onmessage = ({ data: { id, lum } }) => {
        const f = asked.get(id); asked.delete(id);
        if (!f) return;
        f.copying = false;
        if (lum) { f.vfLum = lum; f.frameFails = 0; } else if (++f.frameFails > 3) f.noFrames = true;   // this camera can't: main thread until replaced
      };
    } catch { worker = null; }
  }
  const inUse = new Set();
  const pick = () => {
    const free = pool.filter(u => !inUse.has(u)), list = free.length ? free : pool;
    return list[Math.random() * list.length | 0];
  };

  class Feed {
    constructor() {
      this.vid = Object.assign(document.createElement("video"), { muted: true, playsInline: true, crossOrigin: "anonymous" });
      this.cv = document.createElement("canvas");
      // A CPU canvas: measured fastest overall (much faster with software video decoding, about even with hardware).
      this.cx = this.cv.getContext("2d", { willReadFrequently: true });
      this.lut = new Float32Array(256);
      this.lev = { lo: 0, hi: 120 };
      this.lastSwap = -Infinity;
      this.vid.addEventListener("error", () => this.swap());
      this.swap();
    }
    swap() {
      const now = performance.now();
      if (now - this.lastSwap < 2000) return;
      this.lastSwap = now;
      if (this.url) inUse.delete(this.url);
      this.url = pick(); inUse.add(this.url);
      this.hls?.destroy(); this.hls = null;
      if (!nativeHls && window.Hls?.isSupported()) {
        this.hls = new Hls({ liveSyncDurationCount: 2, maxBufferLength: 6, backBufferLength: 0 });
        this.hls.on(Hls.Events.ERROR, (_, d) => d.fatal && this.swap());
        this.hls.loadSource(this.url);
        this.hls.attachMedia(this.vid);
      } else this.vid.src = this.url;
      if (!document.hidden) this.vid.play().catch(() => {});
      this.bg = null; this.n = 0; this.hit = null;   // n = 0: step() rebuilds the grids on the next frame
      this.moved = now; this.t = -1; this.since = now;
      this.vfLum = null; this.noFrames = false; this.frameFails = 0; this.wrapFails = 0;
    }
    // A camera that never starts, or freezes for 10 s, is replaced.
    watch(now) {
      if (this.vid.currentTime !== this.t) { this.t = this.vid.currentTime; this.moved = now; }
      if (now - this.moved > 10000) this.swap();
    }
    // Brightness (0..255) on a w x h grid covering the cropped picture, or null if there is none yet.
    readLum(w, h, aspect) {
      const v = this.vid;
      if (v.readyState < 2 || !v.videoWidth) return null;
      const vw = v.videoWidth, vh = v.videoHeight, y0 = vh * CROP_TOP, uh = vh * (1 - CROP_TOP - CROP_BOTTOM);
      let sw = vw, sh = vw / aspect;
      if (sh > uh) { sh = uh; sw = uh * aspect; }
      const sx = (vw - sw) / 2, sy = y0 + (uh - sh) / 2, n = w * h;
      if (worker && !this.noFrames) {
        // Hand the current frame to the worker (wrapping it is nearly free); its brightness grid
        // comes back a frame later, so reading pixels never blocks the page.
        if (!this.copying) {
          let vf = null;
          // Fails for moments while a live stream buffers ("Invalid source state"): skip that tick.
          // Only after ~3 s of failing in a row does this camera fall back to the main thread.
          try { vf = new VideoFrame(v); this.wrapFails = 0; } catch { if (++this.wrapFails > 45) this.noFrames = true; }
          if (vf) {
            this.copying = true;
            const id = ++reqId; asked.set(id, this);
            worker.postMessage({ id, frame: vf, crop: [sx, sy, sw, sh], w, h }, [vf]);
          }
        }
        if (!this.noFrames) return this.vfLum && this.vfLum.length === n ? this.vfLum : null;
      }
      // Fallback: read the frame here on the main thread.
      if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
      this.cx.drawImage(v, sx, sy, sw, sh, 0, 0, w, h);
      let px;
      try { px = this.cx.getImageData(0, 0, w, h).data; } catch { return null; }   // file:// pages can't read video
      const lum = this.lum && this.lum.length === n ? this.lum : (this.lum = new Uint8Array(n));
      for (let i = 0, j = 0; i < n; i++, j += 4) lum[i] = (px[j] * 77 + px[j + 1] * 151 + px[j + 2] * 28) >> 8;
      return lum;
    }
    // Update this camera's motion map (0..1 per cell). `rate` scales how fast the background is learned.
    step(w, h, aspect, rate) {
      const lum = this.readLum(w, h, aspect);
      if (!lum) return false;
      const n = w * h;
      if (this.n !== n) { this.n = n; this.bg = null; this.hit = new Float32Array(w); this.since = performance.now(); }
      const hist = new Uint32Array(256);
      for (let i = 0; i < n; i++) hist[lum[i]]++;
      // Auto exposure (2nd..99.5th percentile, eased), applied through a 256-entry table.
      let acc = 0, lo = 0, hi = 255;
      for (let b = 0; b < 256; b++) { acc += hist[b]; if (acc < n * .02) lo = b; if (acc < n * .995) hi = b; }
      if (hi < 4) return false;                       // a blank (black) frame: no picture yet
      const L = this.lev;
      L.lo += (lo - L.lo) * .2; L.hi += (Math.max(hi, lo + 12) - L.hi) * .2;
      const span = Math.max(8, L.hi - L.lo), lut = this.lut;
      for (let b = 0; b < 256; b++) lut[b] = Math.pow(Math.min(1, Math.max(0, (b - L.lo) / span)), .8);
      if (!this.bg || this.bg.length !== n) {
        this.bg = new Float32Array(n); this.m = new Float32Array(n);
        for (let i = 0; i < n; i++) this.bg[i] = lut[lum[i]];
        return true;
      }
      const bg = this.bg, m = this.m, a = .04 * rate, hit = this.hit;
      for (let i = 0, x = 0; i < n; i++) {
        const c = lut[lum[i]], d = Math.abs(c - bg[i]);
        bg[i] += (c - bg[i]) * a;
        const k = (d - .03) * 5, mi = m[i] * 0.5;     // was (d - .07) * 5: picks up fainter motion
        m[i] = mi > k ? mi : k > 1 ? 1 : k;
        hit[x] += m[i];                                 // how much motion each screen column gets
        if (++x === w) x = 0;
      }
      // The first 4 s don't count (auto exposure is still settling, so everything looks like motion);
      // after that older motion fades out over about 15 s.
      if (performance.now() - this.since < 4000) hit.fill(0);
      else for (let x = 0; x < w; x++) hit[x] *= .995;
      return true;
    }
    // After 12 s of picture: false for a camera with next to no motion (a blank slate, a frozen
    // picture, a camera aimed at a wall). null = not known yet.
    judged(now) {
      const hit = this.hit;
      if (!hit || now - this.since < 12000) return null;
      let total = 0;
      for (const h of hit) total += h;
      return total >= hit.length;
    }
    pause() { this.vid.pause(); }
    play() { this.vid.play().catch(() => {}); }
  }

  // ---------- Drift between two cameras ----------
  let feeds = [], S = {}, buf = new Float32Array(0), tick = 0;
  out.feeds = () => feeds;                           // for debugging in the console
  function size() {
    out.cols = Math.ceil(innerWidth / CELL_W); out.rows = Math.ceil(innerHeight / CELL_H);
    out.idx = new Uint8Array(out.cols * out.rows); buf = new Float32Array(out.cols * out.rows);
    S = { start: performance.now() };
  }

  // ---------- Transitions: each writes buf for progress p (0..1) from camera a's motion to b's ----------
  const FX = ["drift", "dirtymix", "decode", "pixelate"];
  const FX_TIME = { drift: MIX, dirtymix: 5000, decode: 2500, pixelate: 2500 };
  const TRANSITIONS = {
    // Columns flip to the next camera at random moments while rows shear and pixel-sort.
    drift(p, ma, mb, cols, rows) {
      const s = Math.sin(Math.PI * p);
      const cut = S.cut ??= Float32Array.from({ length: cols }, Math.random);
      const row = S.row ??= Float32Array.from({ length: rows }, Math.random);
      for (let y = 0; y < rows; y++) {
        const shift = Math.round((row[y] - .5) * s * cols * .3), o = y * cols;
        for (let x = 0; x < cols; x++) buf[o + x] = (cut[x] < p ? mb : ma)[o + ((x - shift) % cols + cols) % cols];
        if (row[y] < s * .6) {
          const a0 = o + (row[y] * cols * .5 | 0);
          buf.subarray(a0, Math.min(o + cols, a0 + (s * cols * .6 | 0))).sort().reverse();
        }
      }
    },
    // Two unsynced feeds through a dirty video mixer, the knob turned from the old feed to the new one:
    // both pictures are added together; the scratchy pot crackles and now and then drops out to one
    // source for a frame; the new feed isn't locked to the old one's vertical sync, so it rolls
    // through the frame with its black blanking bar, slowing until it locks; where both signals are
    // bright the sum overdrives past white and folds back into an inverted picture.
    dirtymix(p, ma, mb, cols, rows) {
      const s = Math.sin(Math.PI * p);
      let k = p + (Math.random() - .5) * .5 * s;
      if (Math.random() < .08 * s) k = Math.random() < .5 ? 0 : 1;
      k = Math.max(0, Math.min(1, k));
      // Two full rolls, slowing to a stop exactly where the frames line up.
      const off = Math.floor(rows * 2 * (1 - (1 - p) * (1 - p))) % rows;
      const bar = Math.max(3, rows * .07 | 0);
      for (let y = 0; y < rows; y++) {
        const yb = (y + off) % rows, o = y * cols, ob = yb * cols;
        const dark = yb >= rows - bar ? 1 - .9 * s : 1;    // the new feed's blanking interval
        for (let x = 0; x < cols; x++) {
          const av = ma[o + x], bv = mb[ob + x];
          let v = av * (1 - k) + bv * k + av * bv * 1.5 * s;
          if (v > 1) v = Math.max(0, 2 - v);
          buf[o + x] = v * dark;
        }
      }
    },
    // Like the headers: each cell scrambles through random characters, then locks into the new camera.
    decode(p, ma, mb, cols, rows, n) {
      const lock = S.lock ??= Float32Array.from({ length: n }, () => .1 + Math.random() * .85);
      for (let i = 0; i < n; i++) {
        const L = lock[i];
        if (p >= L) buf[i] = mb[i];
        else if (p > L - .25) buf[i] = ma[i] > .04 || mb[i] > .04 || Math.random() < .03 ? .25 + Math.random() * .75 : 0;
        else buf[i] = ma[i];
      }
    },
    // The old picture gets chunkier (blocks of 2, 4, 8, 12 rows), then sharpens into the new one.
    pixelate(p, ma, mb, cols, rows) {
      const src = p < .5 ? ma : mb, q = p < .5 ? p * 2 : (1 - p) * 2;
      const bh = [1, 2, 4, 8, 12][Math.round(q * 4)], bw = Math.ceil(bh * 5 / 3);   // about square on screen
      if (bh === 1) { buf.set(src); return; }
      for (let by = 0; by < rows; by += bh) for (let bx = 0; bx < cols; bx += bw) {
        const y1 = Math.min(rows, by + bh), x1 = Math.min(cols, bx + bw);
        let v = 0;
        for (let y = by; y < y1; y++) for (let x = bx, i = y * cols + bx; x < x1; x++, i++) if (src[i] > v) v = src[i];
        for (let y = by; y < y1; y++) buf.fill(v, y * cols + bx, y * cols + x1);
      }
    },
  };

  function frame(now) {
    const { cols, rows } = out, n = cols * rows, A = (cols * CELL_W) / (rows * CELL_H);
    feeds.forEach(f => f.watch(now));
    // If the camera on screen has had no picture for 3 s and the waiting one is warmed up, swap them.
    if (feeds[0].failSince && now - feeds[0].failSince > 3000 && feeds[1].m) {
      feeds = [feeds[1], feeds[0]]; feeds[1].swap(); S = { start: now };
    }
    const [a, b] = feeds, t = now - S.start;
    const okA = a.step(cols, rows, A, 1);
    a.failSince = okA ? 0 : a.failSince || now;
    // The waiting camera learns its scene at a third of the rate, until just before it appears.
    const warm = t > HOLD - 2000;
    const okB = (warm || tick % 3 === 0) && b.step(cols, rows, A, warm ? 1 : 3);
    tick++;
    // A waiting camera with too little motion is replaced before it can appear; the drift waits for
    // one that has passed. An on-screen camera with too little motion drifts away early.
    const goodB = b.judged(now);
    if (goodB === false) b.swap();
    else if (goodB && t < HOLD - 2000 && a.judged(now) === false) S.start = now - HOLD + 2000;
    if (t < HOLD || !okB || !b.m || !goodB) {
      if (okA && a.m) buf.set(a.m); else for (let i = 0; i < n; i++) buf[i] *= .85;
    } else {
      // A random transition each time, timed from its own first frame (the next camera may have been
      // ready later than HOLD).
      const fx = S.fx ??= FX[Math.random() * FX.length | 0];
      const p = Math.min(1, (now - (S.drift ??= now)) / FX_TIME[fx]);
      const ma = a.m && a.m.length === n ? a.m : (S.zero ??= new Float32Array(n));
      TRANSITIONS[fx](p, ma, b.m, cols, rows, n, a, b);
      if (p >= 1) { feeds = [b, a]; a.swap(); S = { start: now }; }
    }    const idx = out.idx;
    for (let i = 0; i < n; i++) { const v = buf[i]; idx[i] = v >= 1 ? RAMP_TOP : (v * RAMP_TOP) | 0; }
    out.version++;
  }

  let last = 0;
  function loop(now) {
    requestAnimationFrame(loop);                     // rAF stops on its own in hidden tabs
    if (now - last < 66) return;                     // 15 fps, like 2.9
    last = now;
    frame(now);
  }

  // Live streams paused for long go stale (what was buffered has expired), so after more than 5 s
  // away both cameras are replaced with fresh ones instead of resumed.
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    const now = performance.now();
    if (document.hidden) { hiddenAt = now; feeds.forEach(f => f.pause()); return; }
    if (now - hiddenAt < 5000) { feeds.forEach(f => f.play()); return; }
    feeds.forEach(f => { f.lastSwap = -Infinity; f.copying = false; f.swap(); });
    S = { start: now };
  });
  addEventListener("resize", () => { clearTimeout(size.t); size.t = setTimeout(size, 150); });

  // Start once the page has painted, so the cameras never delay the first view.
  // cams-light.json: cameras up to 800px wide, plenty for an 8px grid and far cheaper to read each frame.
  const start = () => Promise.all([fetch("assets/cams-light.json").then(r => r.json()), hlsReady]).then(([list]) => {
    pool = list;
    size();
    feeds = [new Feed(), new Feed()];
    requestAnimationFrame(loop);
  }).catch(() => {});
  (window.requestIdleCallback || setTimeout)(start, { timeout: 1500 });
  return out;
})();
