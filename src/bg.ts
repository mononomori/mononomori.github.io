import type { Motion } from "./motion";

const KANA =
  "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん";
const LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ?!";
const PHRASE =
  "WHAT IS H A P  P   E    N   I    N     G        T       O             M         E           ?         !";
const RAMP = " .'`,:;-~=+*#%@";
const RAIN = 14;
const BASE_TICK_MS = 1e3 / 24;
const MOTION_ALPHA = 0.45;

let panicImpl: ((on: boolean, left: number) => void) | null = null;

export const rain = {
  panic(on: boolean, left = 0) {
    panicImpl?.(on, left);
  },
};

interface Cell {
  i: number;
  g: number;
}

interface PanicLine {
  row: number;
  cells: (Cell | null)[];
  typed: number;
  a: number;
  dying: boolean;
}

export function startBackground(M: Motion | null, onTick: (now: number) => void) {
  const cv = document.getElementById("bg") as HTMLCanvasElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cols = 0,
    rows = 0,
    glyph = new Uint8Array(0),
    alpha = new Float32Array(0),
    speed = new Float32Array(0),
    fading = new Uint8Array(0),
    rainData = new Uint8Array(0),
    pinG = new Int16Array(0),
    pinA = new Float32Array(0);
  let lines: PanicLine[] = [],
    panicOn = false,
    panicLeft = 0,
    panicNext = 0,
    panicWait = 3e3;
  function rainSize() {
    cols = Math.ceil(innerWidth / RAIN);
    rows = Math.ceil(innerHeight / RAIN);
    const n = cols * rows;
    glyph = new Uint8Array(n);
    alpha = new Float32Array(n);
    speed = new Float32Array(n);
    fading = new Uint8Array(n);
    rainData = new Uint8Array(n * 2);
    pinG = new Int16Array(n).fill(-1);
    pinA = new Float32Array(n);
    lines = [];
    for (let i = 0; i < n; i++) {
      glyph[i] = (Math.random() * KANA.length) | 0;
      alpha[i] = 0.04 + Math.random() * 0.22;
      speed[i] = 0.02 + Math.random() * 0.05;
    }
  }
  function rainStep(stepMul = 1) {
    const n = cols * rows;
    for (let k = 0, m = n * 0.03 * stepMul; k < m; k++) {
      const i = (Math.random() * n) | 0;
      if (fading[i]) {
        alpha[i] -= speed[i];
        if (alpha[i] <= 0) {
          glyph[i] = (Math.random() * KANA.length) | 0;
          fading[i] = 0;
          alpha[i] = 0;
        }
      } else {
        alpha[i] += speed[i];
        if (alpha[i] >= 0.26) {
          alpha[i] = 0.26;
          if (Math.random() < 0.3) fading[i] = 1;
        }
      }
    }
  }
  function addLine() {
    const left = Math.ceil(panicLeft / RAIN) + 1,
      usable = cols - 1 - left,
      chars = [...PHRASE];
    if (usable < 24) return;
    const firsts = chars.filter((c, k) => c !== " " || chars[k - 1] !== " ").length;
    const f = Math.max(0, Math.min(1, (usable - firsts) / (chars.length - firsts)));
    const span = Math.round(firsts + (chars.length - firsts) * f);
    const start = left + ((Math.random() * Math.max(1, usable - span)) | 0);
    let pos = start;
    let row = -1;
    for (let t = 0; t < 30 && row < 0; t++) {
      const r = Math.round(rows * (0.35 + Math.random() * 0.58));
      if (r < rows - 1 && !lines.some((L) => Math.abs(L.row - r) < 2)) row = r;
    }
    if (row < 0) return;
    let last = -1;
    const cells = chars.map((ch, k) => {
      if (ch === " ") {
        pos += chars[k - 1] === " " ? f : 1;
        return null;
      }
      const col = Math.min(cols - 1, Math.max(last + 1, Math.round(pos)));
      last = col;
      pos += 1;
      return { i: row * cols + col, g: KANA.length + LATIN.indexOf(ch) };
    });
    lines.push({ row, cells, typed: 0, a: 1, dying: false });
  }
  function panicTick(now: number, stepMul = 1) {
    if (panicOn && lines.length < 12 && now >= panicNext) {
      addLine();
      panicWait = Math.max(900, panicWait * 0.85);
      panicNext = now + panicWait;
    }
    const typeStep = reduced ? Infinity : Math.max(1, Math.round(3 * stepMul));
    for (const L of lines) {
      if (L.dying) L.a -= 0.06 * stepMul;
      const k = L.dying ? L.typed : Math.min(L.cells.length, L.typed + typeStep);
      for (let j = 0; j < k; j++) {
        const c = L.cells[j];
        if (!c) continue;
        if (L.a <= 0) {
          pinG[c.i] = -1;
          continue;
        }
        pinG[c.i] = c.g;
        pinA[c.i] = (j >= L.typed || Math.random() > 0.04 ? 0.6 : 0.15) * L.a;
      }
      L.typed = k;
    }
    lines = lines.filter((L) => L.a > 0);
  }
  panicImpl = (on, left) => {
    panicOn = on;
    panicLeft = left;
    if (on) {
      panicWait = 3e3;
      panicNext = performance.now() + 600;
    } else lines.forEach((L) => (L.dying = true));
  };
  function atlas(
    chars: string,
    cw: number,
    ch: number,
    font: string,
    glow: number,
    base: number,
    pad: number
  ) {
    const sw = Math.ceil(cw + 2 * pad),
      shh = Math.ceil(ch + 2 * pad);
    const c = document.createElement("canvas");
    c.width = sw * chars.length;
    c.height = shh;
    const x = c.getContext("2d")!;
    x.font = font;
    x.fillStyle = "#fff";
    x.textBaseline = "alphabetic";
    if (glow) {
      x.shadowColor = "rgba(255,255,255,.45)";
      x.shadowBlur = glow;
    }
    [...chars].forEach((g, i) => {
      x.save();
      x.beginPath();
      x.rect(i * sw, 0, sw, shh);
      x.clip();
      x.fillText(g, i * sw + pad, pad + ch * base);
      x.restore();
    });
    return { c, sw, sh: shh };
  }
  const glOrNull = cv.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!glOrNull) return fallback();
  const gl = glOrNull;
  const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const HEAD = `precision mediump float;\n    const vec3 BG = vec3(19., 17., 17.) / 255., CREAM = vec3(228., 201., 175.) / 255., ROSE = vec3(210., 115., 138.) / 255.;`;
  const FS_MOTION =
    HEAD +
    `\n    uniform sampler2D uMot, uMotAt;\n    uniform vec2 uMotGrid, uMotCell, uMotStride, uMotAtSize;\n    uniform float uH, uMotA, uMotPad;\n    void main() {\n      vec2 p = vec2(gl_FragCoord.x, uH - gl_FragCoord.y);\n      vec2 c = floor(p / uMotCell);\n      float keep = 1.;\n      for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {\n        vec2 n = c + vec2(float(dx), float(dy));\n        if (n.x < 0. || n.y < 0. || n.x >= uMotGrid.x || n.y >= uMotGrid.y) continue;\n        float g = floor(texture2D(uMot, (n + .5) / uMotGrid).r * 255. + .5);\n        if (g < .5) continue;\n        vec2 l = p - n * uMotCell + uMotPad;\n        if (l.x < 0. || l.y < 0. || l.x >= uMotStride.x || l.y >= uMotStride.y) continue;\n        keep *= 1. - texture2D(uMotAt, vec2(g * uMotStride.x + l.x, l.y) / uMotAtSize).a;\n      }\n      gl_FragColor = vec4(mix(BG, CREAM, (1. - keep) * uMotA), 1.);\n    }`;
  const FS_RAIN =
    HEAD +
    `\n    uniform sampler2D uLayer, uRain, uRainAt;\n    uniform vec2 uRainGrid, uAtRain, uSize;\n    uniform float uRainCell, uH, uLayerOn;\n    void main() {\n      vec2 p = vec2(gl_FragCoord.x, uH - gl_FragCoord.y);\n      vec3 col = uLayerOn > .5 ? texture2D(uLayer, gl_FragCoord.xy / uSize).rgb : BG;\n      vec2 c = floor(p / uRainCell), f = fract(p / uRainCell);\n      vec4 r = texture2D(uRain, (c + .5) / uRainGrid);\n      float a = texture2D(uRainAt, vec2((floor(r.r * 255. + .5) + f.x) * uAtRain.x, f.y * uAtRain.y)).a;\n      gl_FragColor = vec4(mix(col, ROSE, a * r.a), 1.);\n    }`;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const program = (fs: string) => {
    const pr = gl.createProgram();
    gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(pr, 0, "p");
    gl.linkProgram(pr);
    return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
  };
  const uni = (pr: WebGLProgram) => {
    const cache: Record<string, WebGLUniformLocation | null> = {};
    return (n: string) => (cache[n] ??= gl.getUniformLocation(pr, n));
  };
  const tex = (unit: number) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  let pMot: WebGLProgram,
    pRain: WebGLProgram,
    UM: ReturnType<typeof uni>,
    UR: ReturnType<typeof uni>,
    tLayer: WebGLTexture,
    fbo: WebGLFramebuffer;
  function initGL() {
    const m = program(FS_MOTION),
      r = program(FS_RAIN);
    if (!m || !r) return false;
    pMot = m;
    pRain = r;
    UM = uni(pMot);
    UR = uni(pRain);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    tex(0);
    tex(1);
    tex(2);
    tex(3);
    tLayer = tex(4);
    gl.activeTexture(gl.TEXTURE1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    fbo = gl.createFramebuffer();
    gl.useProgram(pMot);
    gl.uniform1i(UM("uMot"), 2);
    gl.uniform1i(UM("uMotAt"), 3);
    gl.uniform1f(UM("uMotA"), MOTION_ALPHA);
    gl.useProgram(pRain);
    gl.uniform1i(UR("uLayer"), 4);
    gl.uniform1i(UR("uRain"), 0);
    gl.uniform1i(UR("uRainAt"), 1);
    return true;
  }
  if (!initGL()) return fallback();
  let dpr = 1,
    motVersion = -1,
    motCols = 0,
    motRows = 0,
    layerOn = false;
  function setup() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(innerWidth * dpr);
    cv.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
    rainSize();
    const rc = RAIN * dpr,
      mw = 4.8 * dpr,
      mh = 8 * dpr;
    const pad = Math.ceil(4 * dpr);
    const ra = atlas(KANA + LATIN, RAIN, RAIN, `${RAIN}px "Share Tech Mono", monospace`, 0, 1, 0);
    const ma = atlas(RAMP, mw, mh, `${8 * dpr}px "Share Tech Mono", monospace`, 3 * dpr, 0.8, pad);
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ra.c);
    gl.activeTexture(gl.TEXTURE3);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ma.c);
    gl.activeTexture(gl.TEXTURE4);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      cv.width,
      cv.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tLayer, 0);
    gl.clearColor(19 / 255, 17 / 255, 17 / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(pMot);
    gl.uniform2f(UM("uMotStride"), ma.sw, ma.sh);
    gl.uniform2f(UM("uMotAtSize"), ma.c.width, ma.c.height);
    gl.uniform1f(UM("uMotPad"), pad);
    gl.uniform2f(UM("uMotCell"), mw, mh);
    gl.uniform1f(UM("uH"), cv.height);
    gl.useProgram(pRain);
    gl.uniform2f(UR("uAtRain"), ra.sw / ra.c.width, RAIN / ra.c.height);
    gl.uniform1f(UR("uRainCell"), rc);
    gl.uniform2f(UR("uRainGrid"), cols, rows);
    gl.uniform1f(UR("uH"), cv.height);
    gl.uniform2f(UR("uSize"), cv.width, cv.height);
    gl.uniform1f(UR("uLayerOn"), 0);
    motVersion = -1;
    motCols = motRows = 0;
    layerOn = false;
  }
  function drawMotion() {
    if (!M || M.version === motVersion || !M.cols) return;
    motVersion = M.version;
    gl.activeTexture(gl.TEXTURE2);
    gl.useProgram(pMot);
    if (M.cols !== motCols || M.rows !== motRows) {
      motCols = M.cols;
      motRows = M.rows;
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.LUMINANCE,
        motCols,
        motRows,
        0,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        M.idx
      );
      gl.uniform2f(UM("uMotGrid"), motCols, motRows);
    } else
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        motCols,
        motRows,
        gl.LUMINANCE,
        gl.UNSIGNED_BYTE,
        M.idx
      );
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!layerOn) {
      layerOn = true;
      gl.useProgram(pRain);
      gl.uniform1f(UR("uLayerOn"), 1);
    }
  }
  function draw() {
    drawMotion();
    const n = cols * rows;
    for (let i = 0; i < n; i++) {
      const g = pinG[i];
      rainData[i * 2] = g >= 0 ? g : glyph[i];
      rainData[i * 2 + 1] = (g >= 0 ? pinA[i] : alpha[i]) * 255;
    }
    gl.useProgram(pRain);
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE_ALPHA,
      cols,
      rows,
      0,
      gl.LUMINANCE_ALPHA,
      gl.UNSIGNED_BYTE,
      rainData
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let last = 0;
  let lost = false;
  const every = reduced ? 1e3 : 66;
  function loop(now: number) {
    if (!lost) {
      M?.tick?.(now);
      const stepMul = Math.max(0.8, Math.min(2.5, (now - last) / BASE_TICK_MS));
      if (!reduced) rainStep(stepMul);
      panicTick(now, stepMul);
      draw();
      onTick(now);
    }
    last = now;
    setTimeout(
      () => requestAnimationFrame(loop),
      Math.max(0, every - 8 - (performance.now() - now))
    );
  }
  cv.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
  });
  cv.addEventListener("webglcontextrestored", () => {
    if (initGL()) {
      setup();
      lost = false;
    }
  });
  let setupTimer: ReturnType<typeof setTimeout> | undefined;
  addEventListener("resize", () => {
    clearTimeout(setupTimer);
    setupTimer = setTimeout(() => {
      setup();
      draw();
    }, 150);
  });
  document.fonts.load(`14px "Share Tech Mono"`).finally(() => {
    setup();
    draw();
    requestAnimationFrame(loop);
  });
  function fallback() {
    const x = cv.getContext("2d")!;
    const resize = () => {
      cv.width = innerWidth;
      cv.height = innerHeight;
      rainSize();
      x.fillStyle = "#131111";
      x.fillRect(0, 0, cv.width, cv.height);
      x.font = `${RAIN}px "Share Tech Mono", monospace`;
      for (let i = 0; i < cols * rows; i++) cell(i);
    };
    const cell = (i: number) => {
      const px = (i % cols) * RAIN,
        py = ((i / cols) | 0) * RAIN;
      x.fillStyle = "#131111";
      x.fillRect(px, py, RAIN, RAIN + 2);
      x.fillStyle = `rgba(210,115,138,${alpha[i].toFixed(3)})`;
      x.fillText(KANA[glyph[i]], px, py + RAIN);
    };
    resize();
    addEventListener("resize", resize);
    if (reduced) return;
    let last = 0;
    const loop = (now: number) => {
      requestAnimationFrame(loop);
      if (now - last < 66) return;
      last = now;
      const stepMul = 66 / BASE_TICK_MS;
      const n = cols * rows;
      for (let k = 0, m = n * 0.03 * stepMul; k < m; k++) {
        const i = (Math.random() * n) | 0;
        if (fading[i]) {
          alpha[i] -= speed[i];
          if (alpha[i] <= 0) {
            glyph[i] = (Math.random() * KANA.length) | 0;
            fading[i] = 0;
            alpha[i] = 0;
          }
        } else {
          alpha[i] += speed[i];
          if (alpha[i] >= 0.26) {
            alpha[i] = 0.26;
            if (Math.random() < 0.3) fading[i] = 1;
          }
        }
        cell(i);
      }
      onTick(now);
    };
    requestAnimationFrame(loop);
  }
}
