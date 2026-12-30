// Generates the QMobile "Q" logo assets as PNG files without external dependencies.
// Usage: node scripts/generate-icons.mjs
import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const TEAL_LIGHT = [18, 169, 155]; // #12A99B
const TEAL_DARK = [7, 107, 98]; // #076B62
const WHITE = [255, 255, 255];
const TRANSPARENT = [0, 0, 0, 0];

const crcTable = [];
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (const byte of buf) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([length, typeBuf, data, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  const scanlines = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    scanlines[rowStart] = 0;
    rgba.copy(scanlines, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(scanlines, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function hexLerp(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function gradientColor(u, v) {
  return hexLerp(TEAL_LIGHT, TEAL_DARK, Math.min(1, Math.max(0, (u + v) / 2)));
}

// Signed distance helpers (normalized coordinates, center 0.5/0.5)
function ringCoverage(dx, dy, radius, thickness, edge) {
  const d = Math.sqrt(dx * dx + dy * dy);
  const distToRing = Math.abs(d - radius);
  const half = thickness / 2;
  if (distToRing >= half + edge) return 0;
  if (distToRing <= half - edge) return 1;
  return (half + edge - distToRing) / (2 * edge);
}

function segmentCoverage(px, py, x1, y1, x2, y2, width, edge) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const len2 = vx * vx + vy * vy;
  let t = ((px - x1) * vx + (py - y1) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * vx;
  const cy = y1 + t * vy;
  const d = Math.sqrt((px - cx) ** 2 + (py - cy) ** 2);
  const half = width / 2;
  if (d >= half + edge) return 0;
  if (d <= half - edge) return 1;
  return (half + edge - d) / (2 * edge);
}

function roundedRectCoverage(u, v, radius, edge) {
  // distance outside a rounded rect spanning [0,1]x[0,1] with corner radius
  const cx = Math.max(radius, Math.min(1 - radius, u));
  const cy = Math.max(radius, Math.min(1 - radius, v));
  const inX = u >= 0 && u <= 1;
  const inY = v >= 0 && v <= 1;
  if (inX && inY) {
    // inside the box; check corner circles
    const cornerX = u < radius ? radius : u > 1 - radius ? 1 - radius : u;
    const cornerY = v < radius ? radius : v > 1 - radius ? 1 - radius : v;
    const d = Math.sqrt((u - cornerX) ** 2 + (v - cornerY) ** 2);
    if ((u < radius || u > 1 - radius) && (v < radius || v > 1 - radius)) {
      if (d >= radius + edge) return 0;
      if (d <= radius - edge) return 1;
      return (radius + edge - d) / (2 * edge);
    }
    return 1;
  }
  const d = Math.sqrt((u - cx) ** 2 + (v - cy) ** 2);
  if (d >= radius + edge) return 0;
  if (d <= radius - edge) return 1;
  return (radius + edge - d) / (2 * edge);
}

// Draws the white Q mark. Returns coverage 0..1 at normalized (u, v) within the
// logo's own bounding square, where qSize is the ring diameter fraction.
function qCoverage(u, v, cx, cy, qSize, edge) {
  const R = qSize / 2;
  const thickness = qSize * 0.155;
  const dx = u - cx;
  const dy = v - cy;
  const ring = ringCoverage(dx, dy, R - thickness / 2, thickness, edge);
  const angle = Math.PI / 4;
  const inner = R * 0.3;
  const outer = R * 1.08;
  const tail = segmentCoverage(
    u,
    v,
    cx + Math.cos(angle) * inner,
    cy + Math.sin(angle) * inner,
    cx + Math.cos(angle) * outer,
    cy + Math.sin(angle) * outer,
    thickness * 0.95,
    edge,
  );
  return Math.max(ring, tail);
}

function render(size, painter) {
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const [r, g, b, a] = painter(u, v, 1.2 / size);
      const offset = (y * size + x) * 4;
      rgba[offset] = r;
      rgba[offset + 1] = g;
      rgba[offset + 2] = b;
      rgba[offset + 3] = a;
    }
  }
  return encodePng(size, size, rgba);
}

function compositeOver(base, mark, coverage) {
  if (coverage <= 0) return [...base.slice(0, 3), 255];
  const [r, g, b] = base;
  return [
    Math.round(mark[0] * coverage + r * (1 - coverage)),
    Math.round(mark[1] * coverage + g * (1 - coverage)),
    Math.round(mark[2] * coverage + g * 0 + b * (1 - coverage)),
    255,
  ];
}

const painters = {
  // Full-bleed gradient square with centered Q (iOS / legacy Android icon)
  'icon.png': (size) => (u, v, edge) => {
    const bg = gradientColor(u, v);
    const q = qCoverage(u, v, 0.5, 0.5, 0.55, edge);
    return compositeOver(bg, WHITE, q);
  },
  // Transparent foreground for adaptive icons — white Q with generous padding
  'android-icon-foreground.png': () => (u, v, edge) => {
    const q = qCoverage(u, v, 0.5, 0.5, 0.58, edge);
    return q > 0 ? [...WHITE, Math.round(q * 255)] : TRANSPARENT;
  },
  // Adaptive icon background — solid-ish teal gradient
  'android-icon-background.png': () => (u, v) => {
    const [r, g, b] = gradientColor(u, v);
    return [r, g, b, 255];
  },
  // Monochrome themed icon — white Q on transparent
  'android-icon-monochrome.png': () => (u, v, edge) => {
    const q = qCoverage(u, v, 0.5, 0.5, 0.58, edge);
    return q > 0 ? [...WHITE, Math.round(q * 255)] : TRANSPARENT;
  },
  // Rounded-square gradient tile with Q — favicon / in-app display
  'q-logo-rounded.png': () => (u, v, edge) => {
    const radius = 0.23;
    const inside = roundedRectCoverage(u, v, radius, edge);
    if (inside <= 0) return TRANSPARENT;
    const bg = gradientColor(u, v);
    const q = qCoverage(u, v, 0.5, 0.5, 0.58, edge);
    const [r, g, b] = compositeOver(bg, WHITE, q);
    return [r, g, b, Math.round(inside * 255)];
  },
  // Bare white Q glyph on transparent — for use inside colored containers
  'q-logo-mark.png': () => (u, v, edge) => {
    const q = qCoverage(u, v, 0.5, 0.5, 0.78, edge);
    return q > 0 ? [...WHITE, Math.round(q * 255)] : TRANSPARENT;
  },
};

const outputs = [
  ['icon.png', 1024, 'icon.png'],
  ['android-icon-foreground.png', 1024, 'android-icon-foreground.png'],
  ['android-icon-background.png', 1024, 'android-icon-background.png'],
  ['android-icon-monochrome.png', 1024, 'android-icon-monochrome.png'],
  ['favicon.png', 128, 'q-logo-rounded.png'],
  ['q-logo-rounded.png', 512, 'q-logo-rounded.png'],
  ['q-logo-mark.png', 512, 'q-logo-mark.png'],
];

const assetsDir = path.resolve(import.meta.dirname, '..', 'assets');
for (const [file, size, painterKey] of outputs) {
  const png = render(size, painters[painterKey](size));
  fs.writeFileSync(path.join(assetsDir, file), png);
  console.log(`${file}: ${size}x${size} ${(png.length / 1024).toFixed(1)}KB`);
}
console.log('done');
