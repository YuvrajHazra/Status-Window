// Generates crisp Solo Leveling [ SYSTEM ] hexagonal crest icons for Electron & Android.
// Zero external deps: procedural SDF renderer + raw PNG encoder.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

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
function encodePNG(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function lerp(a, b, t) { return a + (b - a) * clamp01(t); }
function mix(c1, c2, t) { return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]; }
function sdRoundRect(x, y, cx, cy, hw, hh, r) {
  const dx = Math.abs(x - cx) - (hw - r);
  const dy = Math.abs(y - cy) - (hh - r);
  return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - r;
}
function sdSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax, aby = by - ay;
  const t = clamp01(((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby));
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
}
function sdHexagon(px, py, r) {
  let x = Math.abs(px), y = Math.abs(py);
  // Pointy-top hexagon: swap x,y for standard flat-top SDF
  const kx = -0.866025404, ky = 0.5, kz = 0.577350269;
  const tmp = x; x = y; y = tmp;
  let d = 2.0 * Math.min(kx * x + ky * y, 0.0);
  x -= d * kx;
  y -= d * ky;
  x -= Math.max(-kz * r, Math.min(kz * r, x));
  y -= r;
  return Math.hypot(x, y) * Math.sign(y);
}
function sdDiamond(px, py, rx, ry) {
  return (Math.abs(px) / rx + Math.abs(py) / ry - 1.0) * Math.min(rx, ry);
}

function sample(x, y, s) {
  const u = (x - s * 0.5) / (s * 0.5); // -1..1
  const v = (y - s * 0.5) / (s * 0.5); // -1..1
  const aa = 2.0 / s;

  const dBox = sdRoundRect(u, v, 0, 0, 0.89, 0.89, 0.24);
  if (dBox > 0.09) return [0, 0, 0, 0];

  // Outer shadow/cyan aura
  if (dBox > 0) {
    const t = clamp01(1 - dBox / 0.09);
    return [0, 210, 255, Math.round(150 * t * t)];
  }

  // Background obsidian radial gradient
  const rDist = Math.hypot(u, v + 0.12);
  let col = mix([14, 34, 72], [3, 7, 18], clamp01(rDist * 0.95));

  // Subtle holographic grid inside badge
  const gx = Math.abs(((u + 1) * 5) % 1 - 0.5);
  const gy = Math.abs(((v + 1) * 5) % 1 - 0.5);
  if (gx < 0.025 || gy < 0.025) {
    col = mix(col, [0, 229, 255], 0.08);
  }

  // Outer cyan-to-blue border ring
  const borderMask = clamp01(1 - Math.abs(dBox + 0.028) / (0.028 + aa));
  const bCol = mix([110, 248, 255], [37, 99, 235], clamp01((v + 1) * 0.5));
  col = mix(col, bCol, borderMask * 0.98);

  // Hexagonal System Crest
  const dHex = sdHexagon(u, v, 0.56);
  const hexFill = clamp01(-dHex / aa);
  col = mix(col, [0, 185, 255], hexFill * 0.13);

  const hexGlow = Math.exp(-Math.abs(dHex) * 14);
  col = mix(col, [0, 229, 255], clamp01(hexGlow * 0.65));

  const hexStroke = clamp01(1 - (Math.abs(dHex) - 0.026) / (aa * 1.4));
  const hexCol = mix([140, 252, 255], [48, 128, 255], clamp01((v + 0.6) * 0.8));
  col = mix(col, hexCol, hexStroke);

  // Glowing inner blade / spearhead crystal
  const ty = v < -0.08 ? 0.24 : 0.50;
  const bladeH = v < -0.08 ? 0.36 : 0.50;
  const dBlade = sdDiamond(u, v + 0.04, 0.19, 0.44);
  const bladeGlow = Math.exp(-Math.max(0, dBlade) * 16);
  col = mix(col, [0, 229, 255], clamp01(bladeGlow * 0.55));
  const bladeMask = clamp01(-dBlade / aa);
  const bladeCol = mix([180, 254, 255], [0, 210, 255], clamp01((v + 0.45) * 1.1));
  col = mix(col, bladeCol, bladeMask);

  // Pure white inner core
  const dCore = sdDiamond(u, v + 0.04, 0.09, 0.28);
  const coreMask = clamp01(-dCore / aa);
  col = mix(col, [238, 252, 255], coreMask * 0.96);

  // Rising chevron wings
  const dChev1 = sdSegment(u, v, -0.35, 0.04, 0.0, -0.24) - 0.026;
  const dChev2 = sdSegment(u, v, 0.35, 0.04, 0.0, -0.24) - 0.026;
  const dChev = Math.min(dChev1, dChev2);
  const chevGlow = Math.exp(-Math.max(0, dChev) * 18);
  col = mix(col, [0, 229, 255], clamp01(chevGlow * 0.5));
  const chevMask = clamp01(-dChev / aa);
  col = mix(col, [215, 252, 255], chevMask);

  return [Math.round(col[0]), Math.round(col[1]), Math.round(col[2]), 255];
}

function render(size) {
  const buf = Buffer.alloc(size * size * 4);
  const samples = size <= 96 ? 2 : 1; // 2x2 supersampling on small icons
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const px = x + (sx + 0.5) / samples;
          const py = y + (sy + 0.5) / samples;
          const c = sample(px, py, size);
          r += c[0]; g += c[1]; b += c[2]; a += c[3];
        }
      }
      const n = samples * samples;
      const idx = (y * size + x) * 4;
      buf[idx] = Math.round(r / n);
      buf[idx + 1] = Math.round(g / n);
      buf[idx + 2] = Math.round(b / n);
      buf[idx + 3] = Math.round(a / n);
    }
  }
  return encodePNG(size, size, buf);
}

const ROOT = path.join(__dirname, "..");
const outputs = [
  { file: path.join(ROOT, "app", "icon.png"), size: 256 },
  { file: path.join(ROOT, "app", "tray.png"), size: 32 },
  { file: path.join(ROOT, "android", "res", "mipmap-mdpi", "ic_launcher.png"), size: 48 },
  { file: path.join(ROOT, "android", "res", "mipmap-hdpi", "ic_launcher.png"), size: 72 },
  { file: path.join(ROOT, "android", "res", "mipmap-xhdpi", "ic_launcher.png"), size: 96 },
  { file: path.join(ROOT, "android", "res", "mipmap-xxhdpi", "ic_launcher.png"), size: 144 },
  { file: path.join(ROOT, "android", "res", "mipmap-xxxhdpi", "ic_launcher.png"), size: 192 }
];

for (const o of outputs) {
  fs.mkdirSync(path.dirname(o.file), { recursive: true });
  fs.writeFileSync(o.file, render(o.size));
  console.log(`Generated ${path.relative(ROOT, o.file)} (${o.size}x${o.size})`);
}
