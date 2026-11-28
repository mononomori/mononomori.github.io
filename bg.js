// The page background on the GPU: the live motion (window.MOTION) as dim 8px ASCII,
// with the hiragana rain on top. Glyphs come from two small atlases; per-cell data is uploaded as
// tiny textures, so the CPU only updates numbers. Falls back to a plain canvas rain without WebGL.
(() => {
  const cv = document.getElementById("bg");
  const KANA = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん";
  const LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ?!";       // for the phrase the rain spells at the bottom of the page
  const PHRASE = "WHAT IS H A P  P   E    N   I    N     G        T       O             M         E           ?         !";
  const RAMP = " .'`,:;-~=+*#%@";
  const RAIN = 14;                                   // rain cell, css px
  const MOTION_ALPHA = .45;                          // the motion layer's opacity
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const M = window.MOTION;

  // ---------- Rain simulation (CPU, tiny): glyph index + opacity per cell ----------
  let cols = 0, rows = 0, glyph, alpha, speed, fading, rainData, pinG, pinA;
  function rainSize() {
    cols = Math.ceil(innerWidth / RAIN); rows = Math.ceil(innerHeight / RAIN);
    const n = cols * rows;
    glyph = new Uint8Array(n); alpha = new Float32Array(n); speed = new Float32Array(n); fading = new Uint8Array(n);
    rainData = new Uint8Array(n * 2);
    pinG = new Int16Array(n).fill(-1); pinA = new Float32Array(n); lines = [];   // cells the phrase holds
    for (let i = 0; i < n; i++) {
      glyph[i] = Math.random() * KANA.length | 0; alpha[i] = .04 + Math.random() * .22; speed[i] = .02 + Math.random() * .05;
    }
  }
  function rainStep() {
    const n = cols * rows;
    for (let k = 0, m = n * .03; k < m; k++) {
      const i = Math.random() * n | 0;
      if (fading[i]) { alpha[i] -= speed[i]; if (alpha[i] <= 0) { glyph[i] = Math.random() * KANA.length | 0; fading[i] = 0; alpha[i] = 0; } }
      else { alpha[i] += speed[i]; if (alpha[i] >= .26) { alpha[i] = .26; if (Math.random() < .3) fading[i] = 1; } }
    }
  }

  // ---------- The rain panics: at the bottom of the page it types out PHRASE, line after line ----------
  // Each letter takes one rain cell, with the phrase's own spacing (squeezed evenly if the screen is
  // narrow). A line types in a few cells per rain tick, then holds, letters flickering; more lines come
  // sooner and sooner, up to 12. Leaving the bottom fades them out. It only changes which glyph and
  // opacity some rain cells get, so it costs nothing extra to draw.
  let lines = [], panicOn = false, panicLeft = 0, panicNext = 0, panicWait = 3000;
  function addLine() {
    const left = Math.ceil(panicLeft / RAIN) + 1, usable = cols - 1 - left, chars = [...PHRASE];
    if (usable < 24) return;
    // Every letter and the first space of each gap keep a full cell, so words stay apart; only the
    // extra spaces of the long gaps shrink (by f) when the screen is too narrow for all of it.
    const firsts = chars.filter((c, k) => c !== " " || chars[k - 1] !== " ").length;
    const f = Math.max(0, Math.min(1, (usable - firsts) / (chars.length - firsts)));
    const span = Math.round(firsts + (chars.length - firsts) * f);
    const start = left + (Math.random() * Math.max(1, usable - span) | 0);
    let pos = start;
    let row = -1;
    for (let t = 0; t < 30 && row < 0; t++) {
      const r = Math.round(rows * (.35 + Math.random() * .58));
      if (r < rows - 1 && !lines.some(L => Math.abs(L.row - r) < 2)) row = r;
    }
    if (row < 0) return;
    let last = -1;
    const cells = chars.map((ch, k) => {
      if (ch === " ") { pos += chars[k - 1] === " " ? f : 1; return null; }
      const col = Math.min(cols - 1, Math.max(last + 1, Math.round(pos)));
      last = col; pos += 1;
      return { i: row * cols + col, g: KANA.length + LATIN.indexOf(ch) };
    });
    lines.push({ row, cells, typed: 0, a: 1, dying: false });
  }
  function panicTick(now) {
    if (panicOn && lines.length < 12 && now >= panicNext) {
      addLine(); panicWait = Math.max(900, panicWait * .85); panicNext = now + panicWait;
    }
    for (const L of lines) {
      if (L.dying) L.a -= .06;
      const k = L.dying ? L.typed : Math.min(L.cells.length, L.typed + (reduced ? L.cells.length : 3));
      for (let j = 0; j < k; j++) {
        const c = L.cells[j];
        if (!c) continue;
        if (L.a <= 0) { pinG[c.i] = -1; continue; }
        pinG[c.i] = c.g;
        pinA[c.i] = (j >= L.typed || Math.random() > .04 ? .6 : .15) * L.a;   // a few letters flicker
      }
      L.typed = k;
    }
    lines = lines.filter(L => L.a > 0);
  }
  window.RAIN = {
    // on: the visitor is at the bottom; left: px covered by the sidebar on the left, kept clear.
    panic(on, left = 0) {
      panicOn = on; panicLeft = left;
      if (on) { panicWait = 3000; panicNext = performance.now() + 600; }
      else lines.forEach(L => L.dying = true);
    },
  };

  // ---------- Glyph atlases: one row of glyphs, white with alpha, at device resolution ----------
  // Each cell is padded by `pad` px so a glyph's glow can reach past its own cell.
  function atlas(chars, cw, ch, font, glow, base, pad) {
    const sw = Math.ceil(cw + 2 * pad), shh = Math.ceil(ch + 2 * pad);
    const c = document.createElement("canvas");
    c.width = sw * chars.length; c.height = shh;
    const x = c.getContext("2d");
    x.font = font; x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
    if (glow) { x.shadowColor = "rgba(255,255,255,.45)"; x.shadowBlur = glow; }
    [...chars].forEach((g, i) => { x.save(); x.beginPath(); x.rect(i * sw, 0, sw, shh); x.clip(); x.fillText(g, i * sw + pad, pad + ch * base); x.restore(); });
    return { c, sw, sh: shh };
  }

  const gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl) return fallback();

  // Two passes. 1) The motion layer (glyphs + glow) is drawn into a texture, only when the camera
  // image changes (15 fps). 2) Every rain tick (24 fps) that texture is copied out with the rain on top.
  const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const HEAD = `precision mediump float;
    const vec3 BG = vec3(19., 17., 17.) / 255., CREAM = vec3(228., 201., 175.) / 255., ROSE = vec3(210., 115., 138.) / 255.;`;
  const FS_MOTION = HEAD + `
    uniform sampler2D uMot, uMotAt;
    uniform vec2 uMotGrid, uMotCell, uMotStride, uMotAtSize;
    uniform float uH, uMotA, uMotPad;
    void main() {
      vec2 p = vec2(gl_FragCoord.x, uH - gl_FragCoord.y);
      // This cell's glyph combined with the glow spilling over from its 8 neighbours.
      vec2 c = floor(p / uMotCell);
      float keep = 1.;
      for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
        vec2 n = c + vec2(float(dx), float(dy));
        if (n.x < 0. || n.y < 0. || n.x >= uMotGrid.x || n.y >= uMotGrid.y) continue;
        float g = floor(texture2D(uMot, (n + .5) / uMotGrid).r * 255. + .5);
        if (g < .5) continue;
        vec2 l = p - n * uMotCell + uMotPad;
        if (l.x < 0. || l.y < 0. || l.x >= uMotStride.x || l.y >= uMotStride.y) continue;
        keep *= 1. - texture2D(uMotAt, vec2(g * uMotStride.x + l.x, l.y) / uMotAtSize).a;
      }
      gl_FragColor = vec4(mix(BG, CREAM, (1. - keep) * uMotA), 1.);
    }`;
  const FS_RAIN = HEAD + `
    uniform sampler2D uLayer, uRain, uRainAt;
    uniform vec2 uRainGrid, uAtRain, uSize;
    uniform float uRainCell, uH, uLayerOn;
    void main() {
      vec2 p = vec2(gl_FragCoord.x, uH - gl_FragCoord.y);
      vec3 col = uLayerOn > .5 ? texture2D(uLayer, gl_FragCoord.xy / uSize).rgb : BG;
      vec2 c = floor(p / uRainCell), f = fract(p / uRainCell);
      vec4 r = texture2D(uRain, (c + .5) / uRainGrid);
      float a = texture2D(uRainAt, vec2((floor(r.r * 255. + .5) + f.x) * uAtRain.x, f.y * uAtRain.y)).a;
      gl_FragColor = vec4(mix(col, ROSE, a * r.a), 1.);
    }`;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = fs => {
    const pr = gl.createProgram();
    gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr);
    return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
  };
  const uni = pr => { const cache = {}; return n => cache[n] ??= gl.getUniformLocation(pr, n); };
  const tex = unit => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  let pMot, pRain, UM, UR, tLayer, fbo;
  // Creates every GPU object. Runs at start and again if the GPU resets (context restored).
  function initGL() {
    pMot = program(FS_MOTION); pRain = program(FS_RAIN);
    if (!pMot || !pRain) return false;
    UM = uni(pMot); UR = uni(pRain);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // one big triangle
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    // Texture units: 0 rain data, 1 rain atlas, 2 motion data, 3 motion atlas, 4 the motion layer.
    tex(0); tex(1); tex(2); tex(3); tLayer = tex(4);
    // The rain atlas is smoothed when stretched, like the original 2D-canvas rain on high-density screens.
    gl.activeTexture(gl.TEXTURE1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    fbo = gl.createFramebuffer();
    gl.useProgram(pMot);
    gl.uniform1i(UM("uMot"), 2); gl.uniform1i(UM("uMotAt"), 3); gl.uniform1f(UM("uMotA"), MOTION_ALPHA);
    gl.useProgram(pRain);
    gl.uniform1i(UR("uLayer"), 4); gl.uniform1i(UR("uRain"), 0); gl.uniform1i(UR("uRainAt"), 1);
    return true;
  }
  if (!initGL()) return fallback();

  let dpr = 1, motVersion = -1, motCols = 0, motRows = 0, layerOn = false;
  function setup() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
    rainSize();
    const rc = RAIN * dpr, mw = 4.8 * dpr, mh = 8 * dpr;
    const pad = Math.ceil(4 * dpr);                  // room for a 3px text-shadow glow
    // The rain is drawn at standard resolution and stretched, as 2.14 did: crisp on 1x screens, soft on 2x.
    const ra = atlas(KANA + LATIN, RAIN, RAIN, `${RAIN}px "Share Tech Mono", monospace`, 0, 1, 0);          // sits on the cell's bottom, as before
    const ma = atlas(RAMP, mw, mh, `${8 * dpr}px "Share Tech Mono", monospace`, 3 * dpr, .8, pad);  // like a line of 8px <pre> text with its glow
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ra.c);
    gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ma.c);
    // The motion layer's texture, the size of the canvas.
    gl.activeTexture(gl.TEXTURE4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cv.width, cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tLayer, 0);
    gl.clearColor(19 / 255, 17 / 255, 17 / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT);   // start as plain background
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(pMot);
    gl.uniform2f(UM("uMotStride"), ma.sw, ma.sh); gl.uniform2f(UM("uMotAtSize"), ma.c.width, ma.c.height);
    gl.uniform1f(UM("uMotPad"), pad); gl.uniform2f(UM("uMotCell"), mw, mh); gl.uniform1f(UM("uH"), cv.height);
    gl.useProgram(pRain);
    gl.uniform2f(UR("uAtRain"), ra.sw / ra.c.width, RAIN / ra.c.height);
    gl.uniform1f(UR("uRainCell"), rc); gl.uniform2f(UR("uRainGrid"), cols, rows);
    gl.uniform1f(UR("uH"), cv.height); gl.uniform2f(UR("uSize"), cv.width, cv.height);
    gl.uniform1f(UR("uLayerOn"), 0);
    motVersion = -1; motCols = motRows = 0; layerOn = false;
  }

  // Pass 1: only when the motion grid has changed.
  function drawMotion() {
    if (!M || M.version === motVersion || !M.cols) return;
    motVersion = M.version;
    gl.activeTexture(gl.TEXTURE2);
    gl.useProgram(pMot);
    if (M.cols !== motCols || M.rows !== motRows) {
      motCols = M.cols; motRows = M.rows;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, motCols, motRows, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, M.idx);
      gl.uniform2f(UM("uMotGrid"), motCols, motRows);
    } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, motCols, motRows, gl.LUMINANCE, gl.UNSIGNED_BYTE, M.idx);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!layerOn) { layerOn = true; gl.useProgram(pRain); gl.uniform1f(UR("uLayerOn"), 1); }
  }

  // Pass 2: the rain over the motion layer, to the screen.
  function draw() {
    drawMotion();
    const n = cols * rows;
    for (let i = 0; i < n; i++) {
      const g = pinG[i];
      rainData[i * 2] = g >= 0 ? g : glyph[i]; rainData[i * 2 + 1] = (g >= 0 ? pinA[i] : alpha[i]) * 255;
    }
    gl.useProgram(pRain);
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, cols, rows, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, rainData);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let last = 0;
  let lost = false;
  function loop(now) {
    requestAnimationFrame(loop);
    if (lost || now - last < (reduced ? 1000 : 42)) return;  // the rain ticks at 24 fps, as before
    last = now;
    if (!reduced) rainStep();
    panicTick(now);
    draw();
    window.onBgTick?.(now);                          // the page animates on this same tick (one redraw, not two)
  }
  // If the GPU resets, pause and rebuild in place (no page reload, so the visitor keeps their place).
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); lost = true; });
  cv.addEventListener("webglcontextrestored", () => { if (initGL()) { setup(); lost = false; } });
  addEventListener("resize", () => { clearTimeout(setup.t); setup.t = setTimeout(() => { setup(); draw(); }, 150); });
  document.fonts.load(`14px "Share Tech Mono"`).finally(() => { setup(); draw(); requestAnimationFrame(loop); });

  // ---------- No WebGL: the rain alone on a 2D canvas, redrawing only the cells that change ----------
  function fallback() {
    const x = cv.getContext("2d");
    const resize = () => {
      cv.width = innerWidth; cv.height = innerHeight; rainSize();
      x.fillStyle = "#131111"; x.fillRect(0, 0, cv.width, cv.height);
      x.font = `${RAIN}px "Share Tech Mono", monospace`;
      for (let i = 0; i < cols * rows; i++) cell(i);
    };
    const cell = i => {
      const px = (i % cols) * RAIN, py = (i / cols | 0) * RAIN;
      x.fillStyle = "#131111"; x.fillRect(px, py, RAIN, RAIN + 2);
      x.fillStyle = `rgba(210,115,138,${alpha[i].toFixed(3)})`; x.fillText(KANA[glyph[i]], px, py + RAIN);
    };
    resize(); addEventListener("resize", resize);
    if (reduced) return;
    let last = 0;
    const loop = now => {
      requestAnimationFrame(loop);
      if (now - last < 42) return; last = now;
      const n = cols * rows;
      for (let k = 0, m = n * .03; k < m; k++) {
        const i = Math.random() * n | 0;
        if (fading[i]) { alpha[i] -= speed[i]; if (alpha[i] <= 0) { glyph[i] = Math.random() * KANA.length | 0; fading[i] = 0; alpha[i] = 0; } }
        else { alpha[i] += speed[i]; if (alpha[i] >= .26) { alpha[i] = .26; if (Math.random() < .3) fading[i] = 1; } }
        cell(i);
      }
      window.onBgTick?.(now);
    };
    requestAnimationFrame(loop);
  }
})();
