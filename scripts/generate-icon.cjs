const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const projectRoot = path.join(__dirname, '..');
const buildDir = path.join(projectRoot, 'build');
const publicDir = path.join(projectRoot, 'public');
fs.mkdirSync(buildDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

// 2x supersampled canvas (1024x1024 -> crisp AA downsampling)
const SCALE = 2;
const LOGICAL = 512;
const W = LOGICAL * SCALE;
const H = LOGICAL * SCALE;
const buf = new Uint8ClampedArray(W * H * 4);

function parseHex(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function blendPixel(x, y, r, g, b, a) {
  if (x < 0 || x >= W || y < 0 || y >= H || a <= 0) return;
  const idx = (y * W + x) * 4;
  const sa = a / 255;
  const da = buf[idx + 3] / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return;
  buf[idx] = Math.round((r * sa + buf[idx] * da * (1 - sa)) / outA);
  buf[idx + 1] = Math.round((g * sa + buf[idx + 1] * da * (1 - sa)) / outA);
  buf[idx + 2] = Math.round((b * sa + buf[idx + 2] * da * (1 - sa)) / outA);
  buf[idx + 3] = Math.round(outA * 255);
}

function fillPoly(hex, coords, alpha = 255) {
  const [r, g, b] = parseHex(hex);
  const pts = [];
  let minY = H;
  let maxY = 0;
  for (let i = 0; i < coords.length; i += 2) {
    const px = coords[i] * SCALE;
    const py = coords[i + 1] * SCALE;
    pts.push([px, py]);
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const y0 = Math.max(0, Math.floor(minY));
  const y1 = Math.min(H - 1, Math.ceil(maxY));
  const n = pts.length;

  for (let y = y0; y <= y1; y++) {
    const sy = y + 0.5;
    const xs = [];
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if ((yi > sy) !== (yj > sy)) {
        xs.push(xi + ((sy - yi) * (xj - xi)) / (yj - yi));
      }
    }
    xs.sort((a, b2) => a - b2);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xStart = Math.max(0, Math.ceil(xs[k] - 0.5));
      const xEnd = Math.min(W - 1, Math.floor(xs[k + 1] - 0.5));
      for (let x = xStart; x <= xEnd; x++) {
        blendPixel(x, y, r, g, b, alpha);
      }
    }
  }
}

function fillCircle(hex, cx, cy, rad, alpha = 255) {
  const [r, g, b] = parseHex(hex);
  const scx = cx * SCALE;
  const scy = cy * SCALE;
  const srad = rad * SCALE;
  const y0 = Math.max(0, Math.floor(scy - srad));
  const y1 = Math.min(H - 1, Math.ceil(scy + srad));
  const x0 = Math.max(0, Math.floor(scx - srad));
  const x1 = Math.min(W - 1, Math.ceil(scx + srad));

  for (let y = y0; y <= y1; y++) {
    const dy = y + 0.5 - scy;
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - scx;
      if (dx * dx + dy * dy <= srad * srad) {
        blendPixel(x, y, r, g, b, alpha);
      }
    }
  }
}

function drawCapsule(hex, x1, y1, x2, y2, thickness, alpha = 255) {
  const [r, g, b] = parseHex(hex);
  const sx1 = x1 * SCALE;
  const sy1 = y1 * SCALE;
  const sx2 = x2 * SCALE;
  const sy2 = y2 * SCALE;
  const rad = (thickness * SCALE) / 2;
  const dx = sx2 - sx1;
  const dy = sy2 - sy1;
  const len2 = dx * dx + dy * dy || 1;
  const minX = Math.max(0, Math.floor(Math.min(sx1, sx2) - rad - 1));
  const maxX = Math.min(W - 1, Math.ceil(Math.max(sx1, sx2) + rad + 1));
  const minY = Math.max(0, Math.floor(Math.min(sy1, sy2) - rad - 1));
  const maxY = Math.min(H - 1, Math.ceil(Math.max(sy1, sy2) + rad + 1));

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const t = Math.max(0, Math.min(1, ((px - sx1) * dx + (py - sy1) * dy) / len2));
      const projX = sx1 + t * dx;
      const projY = sy1 + t * dy;
      const dist = Math.hypot(px - projX, py - projY);
      if (dist <= rad) {
        blendPixel(x, y, r, g, b, alpha);
      }
    }
  }
}

// 1. Diagonal sage-green brand gradient background (#517c6a -> #3e6253 -> #24352f)
const cTL = parseHex('#517c6a');
const cMid = parseHex('#3e6253');
const cBR = parseHex('#24352f');
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const t = (x / (W - 1) + y / (H - 1)) * 0.5;
    let r, g, b;
    if (t < 0.5) {
      const u = t / 0.5;
      r = Math.round(cTL[0] + (cMid[0] - cTL[0]) * u);
      g = Math.round(cTL[1] + (cMid[1] - cTL[1]) * u);
      b = Math.round(cTL[2] + (cMid[2] - cTL[2]) * u);
    } else {
      const u = (t - 0.5) / 0.5;
      r = Math.round(cMid[0] + (cBR[0] - cMid[0]) * u);
      g = Math.round(cMid[1] + (cBR[1] - cMid[1]) * u);
      b = Math.round(cMid[2] + (cBR[2] - cMid[2]) * u);
    }
    const idx = (y * W + x) * 4;
    buf[idx] = r;
    buf[idx + 1] = g;
    buf[idx + 2] = b;
    buf[idx + 3] = 255;
  }
}

// Soft ambient studio glow
fillCircle('#9fbbae', 176, 150, 170, 34);
fillCircle('#182420', 256, 396, 130, 58);

// 2. Isometric 3D Cube (matching ErgoSculpt 3D brand motif)
const cx = 256;
const cy = 258;
const R = 152;
const dx = R * 0.8660254;
const dy = R * 0.5;

const pTop = [cx, cy - R];
const pRight = [cx + dx, cy - dy];
const pBottomRight = [cx + dx, cy + dy];
const pBottom = [cx, cy + R];
const pBottomLeft = [cx - dx, cy + dy];
const pLeft = [cx - dx, cy - dy];
const pCenter = [cx, cy];

// Filled shaded faces
fillPoly('#f4f7f5', [...pTop, ...pRight, ...pCenter, ...pLeft], 245);
fillPoly('#c7d8ce', [...pLeft, ...pCenter, ...pBottom, ...pBottomLeft], 245);
fillPoly('#9fbbae', [...pCenter, ...pRight, ...pBottomRight, ...pBottom], 245);

// Clean structural edges
const edgeColor = '#24352f';
const strokeW = 14;
drawCapsule(edgeColor, pTop[0], pTop[1], pRight[0], pRight[1], strokeW);
drawCapsule(edgeColor, pRight[0], pRight[1], pBottomRight[0], pBottomRight[1], strokeW);
drawCapsule(edgeColor, pBottomRight[0], pBottomRight[1], pBottom[0], pBottom[1], strokeW);
drawCapsule(edgeColor, pBottom[0], pBottom[1], pBottomLeft[0], pBottomLeft[1], strokeW);
drawCapsule(edgeColor, pBottomLeft[0], pBottomLeft[1], pLeft[0], pLeft[1], strokeW);
drawCapsule(edgeColor, pLeft[0], pLeft[1], pTop[0], pTop[1], strokeW);
drawCapsule(edgeColor, pLeft[0], pLeft[1], pCenter[0], pCenter[1], strokeW * 0.85);
drawCapsule(edgeColor, pRight[0], pRight[1], pCenter[0], pCenter[1], strokeW * 0.85);
drawCapsule(edgeColor, pCenter[0], pCenter[1], pBottom[0], pBottom[1], strokeW * 0.85);

// Warm terracotta ergonomic accent node at top center
fillCircle('#b84a2d', cx, cy - dy * 0.92, 34, 255);
fillCircle('#e07a5f', cx - 4, cy - dy * 0.92 - 4, 26, 255);
fillCircle('#f8c4b4', cx - 10, cy - dy * 0.92 - 11, 9, 200);

// 3. Rounded-square app icon mask with subtle specular rim
const margin = 18 * SCALE;
const radius = 112 * SCALE;
const rimWidth = 4 * SCALE;
const innerMin = margin + radius;
const innerMax = W - margin - radius;

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const rx = Math.max(innerMin, Math.min(innerMax, x + 0.5));
    const ry = Math.max(innerMin, Math.min(innerMax, y + 0.5));
    const dist = Math.hypot(x + 0.5 - rx, y + 0.5 - ry);
    const idx = (y * W + x) * 4;
    if (dist > radius) {
      buf[idx + 3] = 0;
    } else if (dist > radius - rimWidth) {
      blendPixel(x, y, 255, 255, 255, 70);
    }
  }
}

function downsample(srcBuf, srcSize, dstSize) {
  const dst = new Uint8ClampedArray(dstSize * dstSize * 4);
  const ratio = srcSize / dstSize;
  for (let dy2 = 0; dy2 < dstSize; dy2++) {
    const sy0 = Math.floor(dy2 * ratio);
    const sy1 = Math.max(sy0 + 1, Math.floor((dy2 + 1) * ratio));
    for (let dx2 = 0; dx2 < dstSize; dx2++) {
      const sx0 = Math.floor(dx2 * ratio);
      const sx1 = Math.max(sx0 + 1, Math.floor((dx2 + 1) * ratio));
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      let count = 0;
      for (let sy = sy0; sy < sy1; sy++) {
        for (let sx = sx0; sx < sx1; sx++) {
          const i = (sy * srcSize + sx) * 4;
          const pa = srcBuf[i + 3] / 255;
          r += srcBuf[i] * pa;
          g += srcBuf[i + 1] * pa;
          b += srcBuf[i + 2] * pa;
          a += pa;
          count++;
        }
      }
      const di = (dy2 * dstSize + dx2) * 4;
      const avgA = a / count;
      if (avgA > 0) {
        dst[di] = Math.round(r / a);
        dst[di + 1] = Math.round(g / a);
        dst[di + 2] = Math.round(b / a);
        dst[di + 3] = Math.round(avgA * 255);
      }
    }
  }
  return dst;
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBytes, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBytes, data, crcBuf]);
}

function encodePNG(rgba, width, height) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(raw, rowStart + 1);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

const png512 = encodePNG(downsample(buf, W, 512), 512, 512);
const iconPngBuild = path.join(buildDir, 'icon.png');
const iconPngPublic = path.join(publicDir, 'icon.png');
fs.writeFileSync(iconPngBuild, png512);
fs.writeFileSync(iconPngPublic, png512);

const icoSizes = [16, 32, 48, 64, 128, 256];
const frames = icoSizes.map((sz) => ({
  sz,
  data: encodePNG(downsample(buf, W, sz), sz, sz),
}));

const header = Buffer.alloc(6 + 16 * frames.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(frames.length, 4);

let offset = header.length;
frames.forEach((f, idx) => {
  const pos = 6 + idx * 16;
  header[pos] = f.sz === 256 ? 0 : f.sz;
  header[pos + 1] = f.sz === 256 ? 0 : f.sz;
  header[pos + 2] = 0;
  header[pos + 3] = 0;
  header.writeUInt16LE(1, pos + 4);
  header.writeUInt16LE(32, pos + 6);
  header.writeUInt32LE(f.data.length, pos + 8);
  header.writeUInt32LE(offset, pos + 12);
  offset += f.data.length;
});

const icoPath = path.join(buildDir, 'icon.ico');
fs.writeFileSync(icoPath, Buffer.concat([header, ...frames.map((f) => f.data)]));
console.log('Generated icons:', iconPngBuild, iconPngPublic, icoPath);
