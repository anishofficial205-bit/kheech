// Kheech visual toolkit, shared by the landing page and the camera app.
// Everything is drawn in code: the dot-matrix title, the glowing dot-matrix camera, and the dotted illustrations.

export const INK = "#ecebe6", SIGNAL = "#ff3b1f";

// Size a canvas to its CSS box at device resolution; returns a context scaled to CSS pixels
export function fitCanvas(canvas) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

// ---------------------------------------------------------------------
// Title: a high-contrast serif word with a red dot-matrix copy misprinted over it.
// Dots sit up and to the right of the letters; dashes trail off their lower-left edges.
// ---------------------------------------------------------------------
export function dotTitle(canvas, text, { font = "Bodoni Moda", weight = 500, align = "left", ink = INK, dot = SIGNAL } = {}) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  // Fit the word to the canvas
  ctx.font = `${weight} 100px "${font}", serif`;
  const m = ctx.measureText(text);
  const size = Math.min(100 * (w * 0.98) / m.width, h * 1.05);
  ctx.font = `${weight} ${size}px "${font}", serif`;
  const tw = ctx.measureText(text).width;
  const x0 = align === "center" ? (w - tw) / 2 : 0;
  const base = h * 0.5 + size * 0.34;

  // Mask of the letters, sampled on a grid
  const mask = document.createElement("canvas");
  mask.width = Math.ceil(w); mask.height = Math.ceil(h);
  const mc = mask.getContext("2d");
  mc.font = ctx.font;
  mc.fillText(text, x0, base);
  const data = mc.getImageData(0, 0, mask.width, mask.height).data;
  const cell = Math.max(5, size / 15);
  const cols = Math.floor(w / cell), rows = Math.floor(h / cell);
  const on = (cx, cy) => {
    if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) return false;
    const px = Math.floor(cx * cell + cell / 2), py = Math.floor(cy * cell + cell / 2);
    return data[(py * mask.width + px) * 4 + 3] > 110;
  };

  ctx.fillStyle = ink;
  ctx.fillText(text, x0, base);

  const dx = cell * 0.75, dy = -cell * 0.75, s = cell * 0.74;
  ctx.fillStyle = dot;
  ctx.strokeStyle = dot;
  ctx.lineWidth = cell * 0.3;
  ctx.lineCap = "square";
  for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) {
    if (!on(cx, cy)) continue;
    const px = cx * cell + dx, py = cy * cell + dy;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(px - s / 2, py - s / 2, s, s, s * 0.3) : ctx.rect(px - s / 2, py - s / 2, s, s);
    ctx.fill();
    // A dash trails off the lower-left edge of the letter, on every third edge cell
    if (!on(cx - 1, cy + 1) && (cx + cy) % 3 === 0) {
      ctx.beginPath();
      ctx.moveTo(px - cell * 0.6, py + cell * 0.6);
      ctx.lineTo(px - cell * 1.7, py + cell * 1.7);
      ctx.stroke();
    }
  }
}

// ---------------------------------------------------------------------
// Dot-matrix screen: draws any image or video as a field of dots sized by brightness.
// The glow comes from a CSS drop-shadow on the canvas (see .glow in the pages).
// ---------------------------------------------------------------------
export class DotMatrix {
  constructor(canvas, { cols = 88, mirror = true, color = INK, contrast = 1.25 } = {}) {
    Object.assign(this, { canvas, cols, mirror, color, contrast });
    this.small = document.createElement("canvas");
    this.sctx = this.small.getContext("2d", { willReadFrequently: true });
  }
  draw(source, sw, sh) {
    const { ctx, w, h } = fitCanvas(this.canvas);
    const cols = this.cols, cell = w / cols, rows = Math.max(1, Math.round(h / cell));
    this.small.width = cols; this.small.height = rows;
    // Cover-crop the source into the small grid
    const s = Math.max(cols / sw, rows / sh), dw = sw * s, dh = sh * s;
    const sc = this.sctx;
    sc.save();
    if (this.mirror) { sc.translate(cols, 0); sc.scale(-1, 1); }
    sc.drawImage(source, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
    sc.restore();
    const px = sc.getImageData(0, 0, cols, rows).data;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      let l = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
      l = Math.min(1, Math.max(0, (l - 0.1) * this.contrast));
      const r = cell * 0.46 * l;
      if (r < 0.35) continue;
      const cx = x * cell + cell / 2, cy = y * cell + cell / 2;
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

// ---------------------------------------------------------------------
// Dotted illustrations: small pixel scenes drawn as dots.
// A scene is a list of cells [x, y, key]; the key picks the dot's tone.
// ---------------------------------------------------------------------
export const TONES = { k: [INK, 1, 0.46], w: [INK, 0.42, 0.4], s: [INK, 0.2, 0.4], f: [SIGNAL, 1, 0.42], r: [SIGNAL, 1, 0.46], q: [INK, 0.12, 0.36], d: [INK, 0.85, 0.3] };

export function drawCells(canvas, cells, gw, gh, tones = TONES) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const cell = Math.min(w / gw, h / gh), ox = (w - gw * cell) / 2, oy = (h - gh * cell) / 2;
  for (const key of Object.keys(tones)) {
    const [color, alpha, rad] = tones[key];
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (const [x, y, k] of cells) {
      if (k !== key) continue;
      const cx = ox + (x + 0.5) * cell, cy = oy + (y + 0.5) * cell, r = cell * rad;
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// L-shaped hand: index finger up, thumb pointing right (k outline, w skin, s shade)
export const HAND = [
  "..kkk..........", "..kwk..........", "..kwk..........", "..kwk..........", "..kwk..........",
  "..kwk..........", ".kkwkkk........", "kwwwwwwk.......", "kwswswswkkkkkk.", "kwwwwwwwwwwwwwk",
  "kwwwwwwwwwwwwwk", "kswwwwwwkkkkkk.", "kssswwssk......", ".kssssssk......", "..kkkkkk.......",
];
export const GESTURES = {
  pinch: [
    "...............", "kkkkkkkk.......", "wwwwwwwwkk.....", "kkkkkkkwwwk....", ".......kkwwk...",
    ".........kwk.r.", "..........kkrrr", ".........kwk.r.", ".......kkwwk...", "kkkkkkkwwwk....",
    "wwwwwwwwkk.....", "kkkkkkkk.......", "...............", "...............", "...............",
  ],
  peace: [
    "kkk....kkk.....", "kwk....kwk.....", ".kwk..kwk......", ".kwk..kwk......", "..kwkkwk.......",
    "..kwkkwk.......", ".kkwkkwkkk.....", "kwwwwwwwwwk....", "kwswswswswk....", "kwwwwwwwwwkk...",
    "kwwwwwwwwwwwk..", "kswwwwwwwkkk...", "kssswwwwsk.....", ".kssssssk......", "..kkkkkk.......",
  ],
  // two fists: knuckles in a row, thumb tucked across
  fist: [
    "...............", "...............", "...............", "...kkkkkkkk....", "..kwkwkwkwkk...",
    "..kwkwkwkwkwk..", ".kkwswswswswk..", "kwwkkkkkkkkwk..", "kwwwwwwwwwwwk..", "kwwwwwwwwwwwk..",
    "kswwwwwwwwwsk..", ".kssswwwwsssk..", "..kssssssssk...", "...kkkkkkkk....", "...............",
  ],
  wide: [
    "...............", ".k.k.k.k.k.k.k.", "...............", ".k...........k.", "...............",
    "..r.........r..", ".rr.........rr.", "rrrrr.....rrrrr", ".rr.........rr.", "..r.........r..",
    "...............", ".k...........k.", "...............", ".k.k.k.k.k.k.k.", "...............",
  ],
};

export function sprite(rows, ox = 0, oy = 0, flip = false) {
  const out = [], h = rows.length, w = rows[0].length;
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === ".") return;
    out.push([ox + (flip ? w - 1 - x : x), oy + (flip ? h - 1 - y : y), c]);
  }));
  return out;
}
export const fill = (x, y, w, h, k) => { const o = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o.push([x + i, y + j, k]); return o; };
export const dashed = (x0, y0, x1, y1, k) => {
  const o = [];
  for (let x = x0; x <= x1; x += 2) o.push([x, y0, k], [x, y1, k]);
  for (let y = y0; y <= y1; y += 2) o.push([x0, y, k], [x1, y, k]);
  return o;
};

// Scenes on a 64 × 48 grid
export const SCENES = {
  // 1: make an L with both hands, corners close together
  1: () => [...fill(26, 18, 12, 9, "q"), ...dashed(25, 17, 38, 27, "f"), ...sprite(HAND, 20, 19), ...sprite(HAND, 29, 11, true)],
  // 2: pull apart, the frame opens wide
  2: () => [...fill(10, 10, 44, 28, "q"), ...dashed(9, 9, 54, 38, "f"), ...sprite(HAND, 4, 30), ...sprite(HAND, 45, 3, true)],
  // 3: close and reopen, a new look fills the frame
  3: () => {
    const c = [];
    for (let y = 11; y < 38; y += 2) for (let x = 11 + (y % 4 === 1 ? 1 : 0); x < 54; x += 2) c.push([x, y, "r"]);
    return [...c, ...dashed(9, 9, 54, 38, "k"), ...sprite(HAND, 4, 30), ...sprite(HAND, 45, 3, true)];
  },
  // 4: a film strip playing inside the frame
  4: () => {
    const c = [...fill(10, 10, 44, 28, "s")];
    for (let x = 12; x < 52; x += 4) c.push(...fill(x, 11, 2, 2, "k"), ...fill(x, 35, 2, 2, "k"));
    c.push(...fill(13, 15, 38, 18, "q"), ...fill(15, 26, 9, 7, "r"), ...fill(19, 22, 7, 11, "r"), ...fill(36, 24, 13, 9, "r"), ...fill(42, 17, 3, 3, "k"));
    return [...c, ...dashed(9, 9, 54, 38, "f"), ...sprite(HAND, 4, 30), ...sprite(HAND, 45, 3, true)];
  },
};

export function drawScene(canvas, n, tones) { drawCells(canvas, SCENES[n](), 64, 48, tones); }
export function drawGesture(canvas, name, tones) { drawCells(canvas, sprite(GESTURES[name]), 15, 15, tones); }

// ---------------------------------------------------------------------
// Dither screen: draws an image or video as a two-tone ordered (Bayer) dither.
// px = size of one dither pixel in CSS pixels; tones = [dark, light] as [r, g, b].
// ---------------------------------------------------------------------
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export class Dither {
  constructor(canvas, { px = 3, tones = [[14, 27, 143], [74, 99, 255]], mirror = true, contrast = 1.35, lift = 0.06 } = {}) {
    Object.assign(this, { canvas, px, tones, mirror, contrast, lift });
    this.small = document.createElement("canvas");
    this.sctx = this.small.getContext("2d", { willReadFrequently: true });
  }
  draw(source, sw, sh) {
    const { ctx, w, h } = fitCanvas(this.canvas);
    const cols = Math.ceil(w / this.px), rows = Math.ceil(h / this.px);
    if (this.small.width !== cols || this.small.height !== rows) { this.small.width = cols; this.small.height = rows; }
    const sc = this.sctx, s = Math.max(cols / sw, rows / sh), dw = sw * s, dh = sh * s;
    sc.save();
    if (this.mirror) { sc.translate(cols, 0); sc.scale(-1, 1); }
    sc.drawImage(source, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
    sc.restore();
    const img = sc.getImageData(0, 0, cols, rows), d = img.data;
    const [a, b] = this.tones;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      let l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      l = (l - this.lift) * this.contrast;
      const t = l > BAYER[(y & 3) * 4 + (x & 3)] ? b : a;
      d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2]; d[i + 3] = 255;
    }
    sc.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.small, 0, 0, w, h);
    return { ctx, w, h };
  }
}
