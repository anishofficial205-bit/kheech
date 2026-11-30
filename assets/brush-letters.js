// =====================================================================
// Dry-brush lettering. Each capital is a hand-lettering skeleton (strokes in a 0..1 box, x up to ~0.6
// for most letters), painted by a brush of individual bristles. Bristles follow the stroke, each carries
// its own paint and runs dry near the end of the stroke, so streaks run along the stroke direction like
// real paint. Strokes are multiplied over each other, so overlaps go darker.
// =====================================================================
const G = {
  A: [[[0, 1], [0.3, 0], [0.6, 1]], [[0.12, 0.62], [0.5, 0.6]]],
  B: [[[0.02, 1], [0, 0]], [[0, 0.02], [0.4, 0.02], [0.52, 0.22], [0.36, 0.45], [0.02, 0.48]], [[0.02, 0.48], [0.46, 0.52], [0.58, 0.76], [0.42, 0.98], [0.02, 1]]],
  C: [[[0.56, 0.16], [0.36, 0], [0.1, 0.1], [0, 0.5], [0.1, 0.9], [0.36, 1], [0.58, 0.84]]],
  D: [[[0.02, 0], [0, 1]], [[0, 0.02], [0.34, 0.06], [0.58, 0.5], [0.36, 0.95], [0.02, 1]]],
  E: [[[0.56, 0.02], [0.02, 0], [0, 1], [0.58, 0.98]], [[0.02, 0.5], [0.46, 0.48]]],
  F: [[[0.56, 0.02], [0.02, 0], [0, 1]], [[0.02, 0.5], [0.44, 0.48]]],
  G: [[[0.55, 0.16], [0.36, 0], [0.1, 0.1], [0, 0.5], [0.1, 0.9], [0.36, 1], [0.58, 0.82], [0.58, 0.56], [0.32, 0.56]]],
  H: [[[0.02, 0], [0, 1]], [[0.58, 0], [0.58, 1]], [[0, 0.5], [0.58, 0.48]]],
  I: [[[0.16, 0], [0.14, 1]]],
  J: [[[0.5, 0], [0.5, 0.74], [0.36, 1], [0.12, 0.96], [0.02, 0.76]]],
  K: [[[0.02, 0], [0, 1]], [[0.56, 0], [0.04, 0.56]], [[0.2, 0.42], [0.6, 1]]],
  L: [[[0.02, 0], [0, 1], [0.55, 0.98]]],
  M: [[[0, 1], [0.05, 0], [0.32, 0.62], [0.6, 0], [0.66, 1]]],
  N: [[[0, 1], [0.02, 0], [0.58, 1], [0.6, 0]]],
  O: [[[0.3, 0], [0.06, 0.15], [0, 0.5], [0.08, 0.88], [0.3, 1], [0.52, 0.88], [0.6, 0.5], [0.55, 0.15], [0.3, 0], [0.18, 0.04]]],
  P: [[[0.02, 1], [0, 0]], [[0, 0.02], [0.42, 0.04], [0.56, 0.26], [0.42, 0.48], [0.02, 0.5]]],
  Q: [[[0.3, 0], [0.06, 0.15], [0, 0.5], [0.08, 0.88], [0.3, 1], [0.52, 0.88], [0.6, 0.5], [0.55, 0.15], [0.3, 0], [0.18, 0.04]], [[0.34, 0.74], [0.66, 1.06]]],
  R: [[[0.02, 1], [0, 0]], [[0, 0.02], [0.42, 0.04], [0.56, 0.26], [0.42, 0.48], [0.02, 0.5]], [[0.22, 0.5], [0.6, 1]]],
  S: [[[0.56, 0.12], [0.36, 0], [0.08, 0.08], [0.05, 0.3], [0.3, 0.5], [0.55, 0.68], [0.52, 0.92], [0.26, 1], [0, 0.88]]],
  T: [[[0, 0.02], [0.62, 0]], [[0.31, 0], [0.3, 1]]],
  U: [[[0.02, 0], [0, 0.72], [0.12, 0.95], [0.3, 1], [0.48, 0.95], [0.58, 0.72], [0.58, 0]]],
  V: [[[0, 0], [0.3, 1], [0.6, 0]]],
  W: [[[0, 0], [0.16, 1], [0.34, 0.38], [0.52, 1], [0.68, 0]]],
  X: [[[0, 0], [0.6, 1]], [[0.6, 0], [0, 1]]],
  Y: [[[0, 0], [0.3, 0.52], [0.6, 0]], [[0.3, 0.5], [0.3, 1]]],
  Z: [[[0, 0.02], [0.6, 0], [0, 1], [0.6, 0.98]]],
  "'": [[[0.1, 0], [0.07, 0.22]]],
  ".": [[[0.1, 0.9], [0.12, 0.99]]],
  ":": [[[0.1, 0.3], [0.11, 0.38]], [[0.1, 0.88], [0.11, 0.97]]],
  "!": [[[0.1, 0], [0.1, 0.68]], [[0.1, 0.9], [0.11, 0.99]]],
  "+": [[[0, 0.5], [0.5, 0.5]], [[0.25, 0.25], [0.25, 0.75]]],
  "&": [[[0.58, 1], [0.12, 0.42], [0.1, 0.12], [0.3, 0], [0.42, 0.16], [0.08, 0.6], [0.12, 0.92], [0.34, 1], [0.6, 0.55]]],
};
const ADV = (ch) => (ch === " " ? 0.3 : ch === "I" || ch === "'" || ch === "." || ch === ":" || ch === "!" ? 0.3 : ch === "M" || ch === "W" ? 0.78 : 0.66);

function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Catmull-Rom through the skeleton points, sampled every `step` px
function densify(pts, step) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
// One brush stroke, painted on its own small canvas (so a stroke never darkens itself), then multiplied
// onto the page (so separate strokes that cross go darker, like wet paint over wet paint).
// A near-opaque body, bristles that fray the edges and streak in a darker green, and dry streaks
// scraped through the paint toward the end of the stroke.
const scratch = typeof document !== "undefined" ? document.createElement("canvas") : null;
function darker(hex, k) { const n = parseInt(hex.slice(1), 16); return `rgb(${((n >> 16) & 255) * k | 0},${((n >> 8) & 255) * k | 0},${(n & 255) * k | 0})`; }
function brushStroke(g, pts, w, col, R) {
  const P0 = densify(pts, 2.2);
  if (P0.length < 2) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of P0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const pad = w * 0.8 + 4, ox = Math.floor(x0 - pad), oy = Math.floor(y0 - pad);
  scratch.width = Math.ceil(x1 - x0 + pad * 2); scratch.height = Math.ceil(y1 - y0 + pad * 2);
  const c = scratch.getContext("2d");
  const P = P0.map(([x, y]) => [x - ox, y - oy]), n = P.length;
  const L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const total = L[n - 1] || 1;
  const nx = [], ny = [];
  for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; nx.push(-dy / l); ny.push(dx / l); }
  const press = (s) => { const u = s / total; return Math.min(1, 0.6 + u * 6) * (1 - Math.pow(u, 3) * 0.4); };
  const hash = (a, b) => ((Math.sin(a * 91.7 + b * 13.3) * 43758.5) % 1 + 1) % 1;
  // Walk one bristle: offset across the stroke, stopping where it runs out of paint or skips dry
  const bristle = (off, ink, dryAt, gapLen, seed, dryEdge) => {
    let down = false; c.beginPath();
    for (let i = 0; i < n; i++) {
      const u = L[i] / total, dry = Math.max(0, (u - dryAt) * 2.4) + dryEdge;
      if (u > ink || hash(seed, Math.floor(L[i] / gapLen)) < dry) { down = false; continue; }
      const p = press(L[i]), x = P[i][0] + nx[i] * off * p, y = P[i][1] + ny[i] * off * p;
      down ? c.lineTo(x, y) : c.moveTo(x, y); down = true;
    }
    c.stroke();
  };
  c.lineCap = "round"; c.lineJoin = "round";
  // Rough edges: slow random wobble along each side
  const ph = [R() * 6, R() * 6, R() * 6, R() * 6];
  const wob = (s0, k) => Math.sin(s0 / 9 + ph[k]) * 0.5 + Math.sin(s0 / 3.7 + ph[k + 1]) * 0.3 + Math.sin(s0 / 1.6 + ph[k] * 2) * 0.2;
  // Body: a filled ribbon, heavy where the brush lands, tapering as the paint runs out
  const endU = 0.72 + R() * 0.1, Lp = [], Rp = [];
  for (let i = 0; i < n; i++) {
    const u = L[i] / total; if (u > endU) break;
    const taper = Math.min(1, u * 9 + 0.35) * (1 - Math.pow(u / endU, 4) * 0.55);
    const hl = w * 0.5 * taper * (1 + wob(L[i], 0) * 0.09), hr = w * 0.5 * taper * (1 + wob(L[i], 2) * 0.09);
    Lp.push([P[i][0] + nx[i] * hl, P[i][1] + ny[i] * hl]); Rp.push([P[i][0] - nx[i] * hr, P[i][1] - ny[i] * hr]);
  }
  if (Lp.length > 1) {
    c.fillStyle = col; c.globalAlpha = 0.98; c.beginPath();
    Lp.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); for (let i = Rp.length - 1; i >= 0; i--) c.lineTo(Rp[i][0], Rp[i][1]);
    c.closePath(); c.fill();
  }
  // Bristles: ride the full width; past the body they carry on alone and fray out into dry flicks
  const B = 30;
  for (let b = 0; b < B; b++) {
    const t = b / (B - 1) - 0.5, edge = Math.abs(t) * 2, off = t * w * (0.8 + R() * 0.1);
    const ink = endU + 0.04 + R() * (0.3 - edge * 0.15);
    c.strokeStyle = R() < 0.1 ? darker(col, 0.75) : col; c.globalAlpha = (0.55 + R() * 0.35) * (edge > 0.75 ? 0.45 : 1); c.lineWidth = (w / B) * (1.2 + R() * 1.6);
    // a few gaps of random length toward the end, never a regular dash
    const gaps = []; for (let k = 0; k < 3; k++) { const a = endU * (0.6 + R() * 0.6); gaps.push([a, a + R() * 0.06 * (1 + edge * 2)]); }
    let down = false; c.beginPath();
    for (let i = 0; i < n; i++) {
      const u = L[i] / total;
      if (u > ink || gaps.some(([a, z]) => u > a && u < z)) { down = false; continue; }
      const p = press(L[i]), x = P[i][0] + nx[i] * off * p * (1 + wob(L[i], b % 3) * 0.05), y = P[i][1] + ny[i] * off * p * (1 + wob(L[i], b % 3) * 0.05);
      down ? c.lineTo(x, y) : c.moveTo(x, y); down = true;
    }
    c.stroke();
  }
  // Dry streaks: long, uneven scratches through the paint, starting partway along the stroke
  c.globalCompositeOperation = "destination-out";
  for (let k = 0; k < 9; k++) {
    const off = (R() - 0.5) * w * 0.85, u0 = 0.12 + R() * 0.5, u1 = Math.min(1.1, u0 + 0.25 + R() * 0.6);
    c.globalAlpha = 0.25 + R() * 0.5; c.lineWidth = 0.5 + R() * 1.4;
    let down = false; c.beginPath();
    for (let i = 0; i < n; i++) { const u = L[i] / total; if (u < u0 || u > u1) { down = false; continue; } const p = press(L[i]), x = P[i][0] + nx[i] * off * p, y = P[i][1] + ny[i] * off * p; down ? c.lineTo(x, y) : c.moveTo(x, y); down = true; }
    c.stroke();
  }
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  g.drawImage(scratch, ox, oy);
}
// Paint rows of words to fill a W×H page. rows: [["WORD", rotation], ...]. Returns nothing; draws into g.
export function paintWords(g, W, H, rows, { color = "#55db2c", seed = 1, top = 0.0, bottom = 1.0, weight = 0.22 } = {}) {
  const R = rngOf(seed);
  const rowH = (bottom - top) * H / rows.length;
  g.save(); g.globalCompositeOperation = "multiply";
  rows.forEach(([word, rot = 0], ri) => {
    const adv = [...word].reduce((s, ch) => s + ADV(ch), 0);
    const h = Math.min(rowH * 1.02, (W * 0.98) / Math.max(1, adv));
    let x = (W - adv * h) / 2 + (R() - 0.5) * W * 0.04;
    const y0 = top * H + ri * rowH + (rowH - h) / 2;
    g.save(); g.translate(W / 2, y0 + h / 2); g.rotate(rot); g.translate(-W / 2, -(y0 + h / 2));
    for (const ch of word) {
      const strokes = G[ch];
      if (strokes) {
        const hh = h * (0.94 + R() * 0.14), lean = 0.06 + (R() - 0.5) * 0.06, by = y0 + (h - hh) + (R() - 0.5) * h * 0.06;
        for (const s of strokes) {
          const pts = s.map(([px, py]) => [x + (px + (R() - 0.5) * 0.05 + (1 - py) * lean) * hh, by + (py + (R() - 0.5) * 0.04) * hh]);
          brushStroke(g, pts, hh * weight * (0.9 + R() * 0.2), color, R);
        }
      }
      x += ADV(ch) * h;
    }
    g.restore();
  });
  // Splatter: fine flicks near the letters, a few heavier drops
  g.globalCompositeOperation = "source-over"; g.fillStyle = color;
  for (let i = 0; i < 140; i++) { const big = R() < 0.12, r = big ? 2 + R() * 4 : 0.6 + R() * 1.6; g.globalAlpha = 0.55 + R() * 0.4; g.beginPath(); g.arc(R() * W, R() * H, r, 0, 7); g.fill(); }
  g.restore();
}

// Gen Z lines for the lettering (one set per round)
export const BRUSH_ROWS = [
  [["IT'S", -0.03], ["GIVING", 0.02], ["MAIN", -0.02], ["CHARACTER", 0.03]],
  [["AURA", -0.02], ["MAXXING", 0.03], ["NO CAP", -0.02], ["ATE.", 0.02]],
  [["CANON", 0.02], ["EVENT", -0.03], ["LOWKEY", 0.02], ["ICONIC", -0.02]],
  [["DELULU", -0.03], ["IS THE", 0.02], ["SOLULU", -0.02]],
  [["POV:", 0.02], ["YOU", -0.03], ["ATE", 0.02], ["THAT", -0.02]],
  [["IN MY", -0.02], ["SOFT", 0.03], ["ERA", -0.02]],
];
