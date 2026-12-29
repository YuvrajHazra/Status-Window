// Zero-dependency procedural PNG generator for ALL Equipment & UI logos (128x128 RGBA).
// Consistent Solo Leveling glowing steel-blue / electric cyan holographic icon set.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const OUT_DIR = path.join(__dirname, "..", "app", "assets", "icons");
fs.mkdirSync(OUT_DIR, { recursive: true });

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, "ascii");
  const body = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
function encodePNG(w, h, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// SDF primitives in [-1, 1] space
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * clamp01(t);
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
const sdCircle = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) - r;
const sdBox = (x, y, cx, cy, hw, hh, r = 0.04) => {
  const dx = Math.abs(x - cx) - (hw - r);
  const dy = Math.abs(y - cy) - (hh - r);
  return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - r;
};
const sdSeg = (px, py, ax, ay, bx, by, r = 0.05) => {
  const abx = bx - ax, aby = by - ay;
  const t = clamp01(((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby));
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t)) - r;
};
const sdRing = (x, y, cx, cy, r, th) => Math.abs(Math.hypot(x - cx, y - cy) - r) - th;
const sMin = (...args) => Math.min(...args);

// Each icon returns signed distance to the glowing silhouette (negative = inside)
const SHAPES = {
  // Bodyweight figure (muscular warrior silhouette)
  eq_none: (x, y) => sMin(
    sdCircle(x, y, 0, -0.40, 0.14),
    sdSeg(x, y, 0, -0.22, 0, 0.16, 0.09),
    sdSeg(x, y, -0.34, -0.10, 0, -0.17, 0.065),
    sdSeg(x, y, 0.34, -0.10, 0, -0.17, 0.065),
    sdSeg(x, y, -0.34, -0.10, -0.42, -0.28, 0.055),
    sdSeg(x, y, 0.34, -0.10, 0.42, -0.28, 0.055),
    sdSeg(x, y, -0.05, 0.14, -0.20, 0.50, 0.07),
    sdSeg(x, y, 0.05, 0.14, 0.20, 0.50, 0.07)
  ),
  // Chair / Dip station
  eq_chair: (x, y) => sMin(
    sdSeg(x, y, -0.26, -0.42, -0.26, 0.48, 0.055),
    sdSeg(x, y, -0.26, 0.04, 0.28, 0.04, 0.065),
    sdSeg(x, y, 0.28, 0.04, 0.28, 0.48, 0.055),
    sdSeg(x, y, -0.26, -0.34, 0.08, -0.34, 0.05)
  ),
  // Loaded Backpack
  eq_backpack: (x, y) => sMin(
    sdBox(x, y, 0, 0.08, 0.32, 0.38, 0.14),
    sdRing(x, y, 0, -0.30, 0.14, 0.045),
    sdBox(x, y, 0, 0.22, 0.18, 0.12, 0.05)
  ),
  // Resistance band loop
  eq_band: (x, y) => sMin(
    sdRing(x * 0.72, y * 1.12, 0, 0, 0.30, 0.055),
    sdSeg(x, y, -0.34, -0.28, -0.22, -0.28, 0.05),
    sdSeg(x, y, 0.22, 0.28, 0.34, 0.28, 0.05)
  ),
  // Pull-up bar
  eq_bar: (x, y) => sMin(
    sdSeg(x, y, -0.48, -0.26, 0.48, -0.26, 0.06),
    sdSeg(x, y, -0.40, -0.26, -0.40, 0.48, 0.05),
    sdSeg(x, y, 0.40, -0.26, 0.40, 0.48, 0.05),
    sdSeg(x, y, -0.22, -0.26, -0.22, -0.06, 0.045),
    sdSeg(x, y, 0.22, -0.26, 0.22, -0.06, 0.045)
  ),
  // Dumbbells
  eq_dumbbells: (x, y) => sMin(
    sdSeg(x, y, -0.34, 0, 0.34, 0, 0.055),
    sdBox(x, y, -0.34, 0, 0.09, 0.28, 0.04),
    sdBox(x, y, 0.34, 0, 0.09, 0.28, 0.04),
    sdBox(x, y, -0.46, 0, 0.05, 0.19, 0.03),
    sdBox(x, y, 0.46, 0, 0.05, 0.19, 0.03)
  ),
  // Kettlebell
  eq_kettlebell: (x, y) => sMin(
    sdCircle(x, y, 0, 0.16, 0.31),
    sdRing(x, y, 0, -0.22, 0.20, 0.065)
  ),
  // Jump rope
  eq_jump_rope: (x, y) => sMin(
    sdSeg(x, y, -0.36, -0.34, -0.36, -0.06, 0.055),
    sdSeg(x, y, 0.36, -0.34, 0.36, -0.06, 0.055),
    sdRing(x, y, 0, 0.0, 0.36, 0.04) > 0 && y < -0.04 ? 9 : sdRing(x, y, 0, 0.02, 0.36, 0.045)
  ),
  // Yoga / Floor Mat (rolled mat with strap)
  eq_mat: (x, y) => sMin(
    sdBox(x, y, 0, 0.08, 0.46, 0.18, 0.12),
    sdRing(x, y, -0.30, 0.08, 0.13, 0.04),
    sdSeg(x, y, 0.10, -0.10, 0.10, 0.26, 0.035),
    sdSeg(x, y, -0.10, -0.10, -0.10, 0.26, 0.035)
  ),
  // Ab Roller Wheel
  eq_ab_wheel: (x, y) => sMin(
    sdRing(x, y, 0, 0, 0.32, 0.085),
    sdSeg(x, y, -0.48, 0, 0.48, 0, 0.05),
    sdCircle(x, y, 0, 0, 0.10)
  ),
  // Heavy Punching Bag
  eq_punching_bag: (x, y) => sMin(
    sdBox(x, y, 0, 0.12, 0.22, 0.36, 0.10),
    sdSeg(x, y, 0, -0.48, -0.16, -0.22, 0.035),
    sdSeg(x, y, 0, -0.48, 0.16, -0.22, 0.035),
    sdSeg(x, y, -0.22, -0.06, 0.22, -0.06, 0.025)
  ),
  // Gymnastic Rings / TRX
  eq_rings: (x, y) => sMin(
    sdRing(x, y, -0.26, 0.16, 0.18, 0.052),
    sdRing(x, y, 0.26, 0.16, 0.18, 0.052),
    sdSeg(x, y, -0.26, -0.48, -0.26, -0.02, 0.038),
    sdSeg(x, y, 0.26, -0.48, 0.26, -0.02, 0.038)
  ),
  // System Emblem / Chat Icon
  ui_system: (x, y) => sMin(
    sdRing(x, y, 0, 0, 0.44, 0.05),
    sdSeg(x, y, 0, -0.32, 0, 0.32, 0.06),
    sdSeg(x, y, -0.28, -0.04, 0, -0.30, 0.055),
    sdSeg(x, y, 0.28, -0.04, 0, -0.30, 0.055)
  )
};

function renderIcon(key, accentRGB, size = 128) {
  const fn = SHAPES[key];
  const buf = Buffer.alloc(size * size * 4);
  const aa = 2.2 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x - size * 0.5) / (size * 0.5);
      const v = (y - size * 0.5) / (size * 0.5);
      const dBox = sdBox(u, v, 0, 0, 0.90, 0.90, 0.24);
      const idx = (y * size + x) * 4;
      if (dBox > 0.08) { buf[idx + 3] = 0; continue; }
      if (dBox > 0) {
        const t = clamp01(1 - dBox / 0.08);
        buf[idx] = Math.round(accentRGB[0]);
        buf[idx + 1] = Math.round(accentRGB[1]);
        buf[idx + 2] = Math.round(accentRGB[2]);
        buf[idx + 3] = Math.round(110 * t * t);
        continue;
      }

      // Dark smoked-glass backing
      const rad = Math.hypot(u, v + 0.1);
      let col = mix([18, 34, 62], [4, 9, 19], clamp01(rad * 0.95));

      // Subtle holographic grid
      const gx = Math.abs(((u + 1) * 3.5) % 1 - 0.5);
      const gy = Math.abs(((v + 1) * 3.5) % 1 - 0.5);
      if (gx < 0.03 || gy < 0.03) col = mix(col, accentRGB, 0.10);

      // Metallic steel-blue outer border
      const bMask = clamp01(1 - Math.abs(dBox + 0.03) / (0.03 + aa));
      const bCol = mix([200, 232, 255], accentRGB, clamp01((v + 1) * 0.55));
      col = mix(col, bCol, bMask * 0.92);

      // Top angled beveled accent bar
      if (v < -0.70 && u > -0.58 && u < 0.58) {
        col = mix(col, [120, 185, 255], 0.55);
      }

      // Shape + glowing aura
      const d = fn(u, v);
      const glow = Math.exp(-Math.max(0, d) * 11);
      col = mix(col, accentRGB, clamp01(glow * 0.62));
      const fill = clamp01(-d / aa);
      const core = mix([235, 250, 255], accentRGB, clamp01((v + 0.5) * 0.7));
      col = mix(col, core, fill);

      buf[idx] = Math.round(col[0]);
      buf[idx + 1] = Math.round(col[1]);
      buf[idx + 2] = Math.round(col[2]);
      buf[idx + 3] = 255;
    }
  }
  const outPath = path.join(OUT_DIR, key + ".png");
  fs.writeFileSync(outPath, encodePNG(size, size, buf));
  console.log(`Generated ${key}.png (${size}x${size})`);
}

const ACCENTS = {
  eq_none: [0, 229, 255],
  eq_chair: [96, 165, 250],
  eq_backpack: [167, 139, 250],
  eq_band: [52, 211, 153],
  eq_bar: [56, 189, 248],
  eq_dumbbells: [120, 175, 255],
  eq_kettlebell: [251, 191, 36],
  eq_jump_rope: [34, 211, 238],
  eq_mat: [74, 222, 128],
  eq_ab_wheel: [251, 113, 133],
  eq_punching_bag: [248, 113, 113],
  eq_rings: [129, 140, 248],
  ui_system: [0, 229, 255]
};

for (const k of Object.keys(SHAPES)) {
  renderIcon(k, ACCENTS[k] || [0, 229, 255], 128);
}
