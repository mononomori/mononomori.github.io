window.MOTION = (() => {
  const RAMP_TOP = 14;
  const CELL_W = 4.8, CELL_H = 8;
  const HOLD = 15e3, MIX = 3500;
  const CROP_TOP = .12, CROP_BOTTOM = .14;
  const out = {
    cols: 0,
    rows: 0,
    cellW: CELL_W,
    cellH: CELL_H,
    idx: new Uint8Array(0),
    version: 0
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || navigator.connection?.saveData) return out;
  const nativeHls = document.createElement("video").canPlayType("application/vnd.apple.mpegurl");
  const hlsReady = nativeHls ? Promise.resolve() : new Promise((ok, fail) => {
    const s = Object.assign(document.createElement("script"), {
      src: "https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.light.min.js",
      onload: ok,
      onerror: fail
    });
    document.head.append(s);
  });
  let pool = [];
  let worker = null, reqId = 0;
  const asked = new Map;
  if (typeof VideoFrame === "function" && typeof OffscreenCanvas === "function") {
    try {
      worker = new Worker("motion-worker.js");
      worker.onmessage = ({data: {id: id, lum: lum}}) => {
        const f = asked.get(id);
        asked.delete(id);
        if (!f) return;
        f.copying = false;
        if (lum) {
          f.vfLum = lum;
          f.frameFails = 0;
        } else if (++f.frameFails > 3) f.noFrames = true;
      };
    } catch {
      worker = null;
    }
  }
  const inUse = new Set;
  const pick = () => {
    const free = pool.filter(u => !inUse.has(u)), list = free.length ? free : pool;
    return list[Math.random() * list.length | 0];
  };
  class Feed {
    constructor() {
      this.vid = Object.assign(document.createElement("video"), {
        muted: true,
        playsInline: true,
        crossOrigin: "anonymous"
      });
      this.cv = document.createElement("canvas");
      this.cx = this.cv.getContext("2d", {
        willReadFrequently: true
      });
      this.lut = new Float32Array(256);
      this.lev = {
        lo: 0,
        hi: 120
      };
      this.lastSwap = -Infinity;
      this.vid.addEventListener("error", () => this.swap());
      this.swap();
    }
    swap() {
      const now = performance.now();
      if (now - this.lastSwap < 2e3) return;
      this.lastSwap = now;
      if (this.url) inUse.delete(this.url);
      this.url = pick();
      inUse.add(this.url);
      this.hls?.destroy();
      this.hls = null;
      if (!nativeHls && window.Hls?.isSupported()) {
        this.hls = new Hls({
          liveSyncDurationCount: 2,
          maxBufferLength: 6,
          backBufferLength: 0
        });
        this.hls.on(Hls.Events.ERROR, (_, d) => d.fatal && this.swap());
        this.hls.loadSource(this.url);
        this.hls.attachMedia(this.vid);
      } else this.vid.src = this.url;
      if (!document.hidden) this.vid.play().catch(() => {});
      this.bg = null;
      this.n = 0;
      this.hit = null;
      this.moved = now;
      this.t = -1;
      this.since = now;
      this.vfLum = null;
      this.noFrames = false;
      this.frameFails = 0;
      this.wrapFails = 0;
    }
    watch(now) {
      if (this.vid.currentTime !== this.t) {
        this.t = this.vid.currentTime;
        this.moved = now;
      }
      if (now - this.moved > 1e4) this.swap();
    }
    readLum(w, h, aspect) {
      const v = this.vid;
      if (v.readyState < 2 || !v.videoWidth) return null;
      const vw = v.videoWidth, vh = v.videoHeight, y0 = vh * CROP_TOP, uh = vh * (1 - CROP_TOP - CROP_BOTTOM);
      let sw = vw, sh = vw / aspect;
      if (sh > uh) {
        sh = uh;
        sw = uh * aspect;
      }
      const sx = (vw - sw) / 2, sy = y0 + (uh - sh) / 2, n = w * h;
      if (worker && !this.noFrames) {
        if (!this.copying) {
          let vf = null;
          try {
            vf = new VideoFrame(v);
            this.wrapFails = 0;
          } catch {
            if (++this.wrapFails > 45) this.noFrames = true;
          }
          if (vf) {
            this.copying = true;
            const id = ++reqId;
            asked.set(id, this);
            worker.postMessage({
              id: id,
              frame: vf,
              crop: [ sx, sy, sw, sh ],
              w: w,
              h: h
            }, [ vf ]);
          }
        }
        if (!this.noFrames) return this.vfLum && this.vfLum.length === n ? this.vfLum : null;
      }
      if (this.cv.width !== w || this.cv.height !== h) {
        this.cv.width = w;
        this.cv.height = h;
      }
      this.cx.drawImage(v, sx, sy, sw, sh, 0, 0, w, h);
      let px;
      try {
        px = this.cx.getImageData(0, 0, w, h).data;
      } catch {
        return null;
      }
      const lum = this.lum && this.lum.length === n ? this.lum : this.lum = new Uint8Array(n);
      for (let i = 0, j = 0; i < n; i++, j += 4) lum[i] = px[j] * 77 + px[j + 1] * 151 + px[j + 2] * 28 >> 8;
      return lum;
    }
    step(w, h, aspect, rate) {
      const lum = this.readLum(w, h, aspect);
      if (!lum) return false;
      const n = w * h;
      if (this.n !== n) {
        this.n = n;
        this.bg = null;
        this.hit = new Float32Array(w);
        this.since = performance.now();
      }
      const hist = new Uint32Array(256);
      for (let i = 0; i < n; i++) hist[lum[i]]++;
      let acc = 0, lo = 0, hi = 255;
      for (let b = 0; b < 256; b++) {
        acc += hist[b];
        if (acc < n * .02) lo = b;
        if (acc < n * .995) hi = b;
      }
      if (hi < 4) return false;
      const L = this.lev;
      L.lo += (lo - L.lo) * .2;
      L.hi += (Math.max(hi, lo + 12) - L.hi) * .2;
      const span = Math.max(8, L.hi - L.lo), lut = this.lut;
      for (let b = 0; b < 256; b++) lut[b] = Math.pow(Math.min(1, Math.max(0, (b - L.lo) / span)), .8);
      if (!this.bg || this.bg.length !== n) {
        this.bg = new Float32Array(n);
        this.m = new Float32Array(n);
        for (let i = 0; i < n; i++) this.bg[i] = lut[lum[i]];
        return true;
      }
      const bg = this.bg, m = this.m, a = .04 * rate, hit = this.hit;
      for (let i = 0, x = 0; i < n; i++) {
        const c = lut[lum[i]], d = Math.abs(c - bg[i]);
        bg[i] += (c - bg[i]) * a;
        const k = (d - .03) * 5, mi = m[i] * .5;
        m[i] = mi > k ? mi : k > 1 ? 1 : k;
        hit[x] += m[i];
        if (++x === w) x = 0;
      }
      if (performance.now() - this.since < 4e3) hit.fill(0); else for (let x = 0; x < w; x++) hit[x] *= .995;
      return true;
    }
    judged(now) {
      const hit = this.hit;
      if (!hit || now - this.since < 12e3) return null;
      let total = 0;
      for (const h of hit) total += h;
      return total >= hit.length;
    }
    pause() {
      this.vid.pause();
    }
    play() {
      this.vid.play().catch(() => {});
    }
  }
  let feeds = [], S = {}, buf = new Float32Array(0), tick = 0;
  out.feeds = () => feeds;
  function size() {
    out.cols = Math.ceil(innerWidth / CELL_W);
    out.rows = Math.ceil(innerHeight / CELL_H);
    out.idx = new Uint8Array(out.cols * out.rows);
    buf = new Float32Array(out.cols * out.rows);
    S = {
      start: performance.now()
    };
  }
  const FX = [ "drift", "dirtymix", "decode", "pixelate" ];
  const FX_TIME = {
    drift: MIX,
    dirtymix: 5e3,
    decode: 2500,
    pixelate: 2500
  };
  const TRANSITIONS = {
    drift(p, ma, mb, cols, rows) {
      const s = Math.sin(Math.PI * p);
      const cut = S.cut ??= Float32Array.from({
        length: cols
      }, Math.random);
      const row = S.row ??= Float32Array.from({
        length: rows
      }, Math.random);
      for (let y = 0; y < rows; y++) {
        const shift = Math.round((row[y] - .5) * s * cols * .3), o = y * cols;
        for (let x = 0; x < cols; x++) buf[o + x] = (cut[x] < p ? mb : ma)[o + ((x - shift) % cols + cols) % cols];
        if (row[y] < s * .6) {
          const a0 = o + (row[y] * cols * .5 | 0);
          buf.subarray(a0, Math.min(o + cols, a0 + (s * cols * .6 | 0))).sort().reverse();
        }
      }
    },
    dirtymix(p, ma, mb, cols, rows) {
      const s = Math.sin(Math.PI * p);
      let k = p + (Math.random() - .5) * .5 * s;
      if (Math.random() < .08 * s) k = Math.random() < .5 ? 0 : 1;
      k = Math.max(0, Math.min(1, k));
      const off = Math.floor(rows * 2 * (1 - (1 - p) * (1 - p))) % rows;
      const bar = Math.max(3, rows * .07 | 0);
      for (let y = 0; y < rows; y++) {
        const yb = (y + off) % rows, o = y * cols, ob = yb * cols;
        const dark = yb >= rows - bar ? 1 - .9 * s : 1;
        for (let x = 0; x < cols; x++) {
          const av = ma[o + x], bv = mb[ob + x];
          let v = av * (1 - k) + bv * k + av * bv * 1.5 * s;
          if (v > 1) v = Math.max(0, 2 - v);
          buf[o + x] = v * dark;
        }
      }
    },
    decode(p, ma, mb, cols, rows, n) {
      const lock = S.lock ??= Float32Array.from({
        length: n
      }, () => .1 + Math.random() * .85);
      for (let i = 0; i < n; i++) {
        const L = lock[i];
        if (p >= L) buf[i] = mb[i]; else if (p > L - .25) buf[i] = ma[i] > .04 || mb[i] > .04 || Math.random() < .03 ? .25 + Math.random() * .75 : 0; else buf[i] = ma[i];
      }
    },
    pixelate(p, ma, mb, cols, rows) {
      const src = p < .5 ? ma : mb, q = p < .5 ? p * 2 : (1 - p) * 2;
      const bh = [ 1, 2, 4, 8, 12 ][Math.round(q * 4)], bw = Math.ceil(bh * 5 / 3);
      if (bh === 1) {
        buf.set(src);
        return;
      }
      for (let by = 0; by < rows; by += bh) for (let bx = 0; bx < cols; bx += bw) {
        const y1 = Math.min(rows, by + bh), x1 = Math.min(cols, bx + bw);
        let v = 0;
        for (let y = by; y < y1; y++) for (let x = bx, i = y * cols + bx; x < x1; x++, i++) if (src[i] > v) v = src[i];
        for (let y = by; y < y1; y++) buf.fill(v, y * cols + bx, y * cols + x1);
      }
    }
  };
  function frame(now) {
    const {cols: cols, rows: rows} = out, n = cols * rows, A = cols * CELL_W / (rows * CELL_H);
    feeds.forEach(f => f.watch(now));
    if (feeds[0].failSince && now - feeds[0].failSince > 3e3 && feeds[1].m) {
      feeds = [ feeds[1], feeds[0] ];
      feeds[1].swap();
      S = {
        start: now
      };
    }
    const [a, b] = feeds, t = now - S.start;
    const okA = a.step(cols, rows, A, 1);
    a.failSince = okA ? 0 : a.failSince || now;
    const warm = t > HOLD - 2e3;
    const okB = (warm || tick % 3 === 0) && b.step(cols, rows, A, warm ? 1 : 3);
    tick++;
    const goodB = b.judged(now);
    if (goodB === false) b.swap(); else if (goodB && t < HOLD - 2e3 && a.judged(now) === false) S.start = now - HOLD + 2e3;
    if (t < HOLD || !okB || !b.m || !goodB) {
      if (okA && a.m) buf.set(a.m); else for (let i = 0; i < n; i++) buf[i] *= .85;
    } else {
      const fx = S.fx ??= FX[Math.random() * FX.length | 0];
      const p = Math.min(1, (now - (S.drift ??= now)) / FX_TIME[fx]);
      const ma = a.m && a.m.length === n ? a.m : S.zero ??= new Float32Array(n);
      TRANSITIONS[fx](p, ma, b.m, cols, rows, n, a, b);
      if (p >= 1) {
        feeds = [ b, a ];
        a.swap();
        S = {
          start: now
        };
      }
    }
    const idx = out.idx;
    for (let i = 0; i < n; i++) {
      const v = buf[i];
      idx[i] = v >= 1 ? RAMP_TOP : v * RAMP_TOP | 0;
    }
    out.version++;
  }
  let last = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (now - last < 66) return;
    last = now;
    frame(now);
  }
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    const now = performance.now();
    if (document.hidden) {
      hiddenAt = now;
      feeds.forEach(f => f.pause());
      return;
    }
    if (now - hiddenAt < 5e3) {
      feeds.forEach(f => f.play());
      return;
    }
    feeds.forEach(f => {
      f.lastSwap = -Infinity;
      f.copying = false;
      f.swap();
    });
    S = {
      start: now
    };
  });
  addEventListener("resize", () => {
    clearTimeout(size.t);
    size.t = setTimeout(size, 150);
  });
  const start = () => Promise.all([ fetch("assets/cams-light.json").then(r => r.json()), hlsReady ]).then(([list]) => {
    pool = list;
    size();
    feeds = [ new Feed, new Feed ];
    requestAnimationFrame(loop);
  }).catch(() => {});
  (window.requestIdleCallback || setTimeout)(start, {
    timeout: 1500
  });
  return out;
})();