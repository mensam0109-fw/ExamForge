// Script to generate valid PNG icons for PWA compliance without external binary dependencies
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const publicDir = path.resolve(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 1. Create Brand SVG icon (Compass + Exam Sheet + Graduation Cap)
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ea580c"/>
      <stop offset="40%" stop-color="#e11d48"/>
      <stop offset="80%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f8fafc"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000000" flood-opacity="0.3"/>
    </filter>
  </defs>

  <!-- Background rounded squircle -->
  <rect width="512" height="512" rx="112" fill="url(#bgGrad)"/>

  <!-- Subtle glow inner circle -->
  <circle cx="256" cy="256" r="210" fill="none" stroke="#ffffff" stroke-opacity="0.15" stroke-width="4"/>

  <!-- Main Card Floating -->
  <g filter="url(#shadow)">
    <!-- Document 1 (background tilt) -->
    <rect x="150" y="110" width="220" height="280" rx="20" fill="#ffffff" fill-opacity="0.75" transform="rotate(-6 260 250)"/>
    
    <!-- Document 2 (foreground) -->
    <rect x="146" y="116" width="220" height="280" rx="20" fill="url(#cardGrad)"/>
    
    <!-- Document Header & Lines -->
    <rect x="176" y="150" width="70" height="12" rx="6" fill="#f97316"/>
    <rect x="176" y="174" width="160" height="8" rx="4" fill="#cbd5e1"/>
    <rect x="176" y="194" width="140" height="8" rx="4" fill="#cbd5e1"/>
    <rect x="176" y="214" width="150" height="8" rx="4" fill="#cbd5e1"/>

    <!-- Central Stamp / Badge -->
    <circle cx="256" cy="285" r="42" fill="#059669"/>
    <!-- Checkmark & Compass -->
    <path d="M242 284 L252 294 L272 274" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- Graduation Cap Floating Top Right -->
  <g transform="translate(310, 80) scale(0.9)" filter="url(#shadow)">
    <path d="M60 20 L115 48 L60 76 L5 48 Z" fill="#1e293b"/>
    <path d="M25 60 L25 90 Q60 112 95 90 L95 60" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
    <path d="M105 52 L116 85" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
    <circle cx="116" cy="88" r="5" fill="#f59e0b"/>
  </g>

  <!-- Title Bottom Text -->
  <text x="256" y="446" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="34" fill="#ffffff" text-anchor="middle" letter-spacing="1">
    EXAMFORGE
  </text>
</svg>`;

fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgContent, 'utf-8');
console.log('✓ Created public/icon.svg');

// Function to generate pure uncompressed/deflated RGBA PNG buffer
function createRgbaPng(width, height, isMaskable = false) {
  // RGBA buffer
  const stride = width * 4;
  const rawData = Buffer.alloc((stride + 1) * height);

  const cx = width / 2;
  const cy = height / 2;
  const rMax = Math.min(width, height) / 2;

  // Maskable padding: inner content inside 80% circle
  const safeScale = isMaskable ? 0.75 : 0.88;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * (stride + 1);
    rawData[rowOffset] = 0; // Filter type: None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Gradient colors
      // Top-left: Orange (#f97316), Top-right: Rose (#e11d48), Bottom-left: Blue (#0284c7), Bottom-right: Emerald (#059669)
      const u = x / width;
      const v = y / height;

      // Squircle corner roundness
      const cornerR = isMaskable ? 0 : rMax * 0.44;
      const ax = Math.abs(dx) - (cx - cornerR);
      const ay = Math.abs(dy) - (cy - cornerR);
      let inCorner = false;
      let cornerDist = 0;
      if (ax > 0 && ay > 0) {
        cornerDist = Math.sqrt(ax * ax + ay * ay);
        if (cornerDist > cornerR) inCorner = true;
      }

      if (inCorner) {
        // Transparent outside squircle
        rawData[pxOffset] = 0;
        rawData[pxOffset + 1] = 0;
        rawData[pxOffset + 2] = 0;
        rawData[pxOffset + 3] = 0;
        continue;
      }

      // Background gradient
      let red = Math.round(249 * (1 - u) * (1 - v) + 225 * u * (1 - v) + 2 * (1 - u) * v + 5 * u * v);
      let green = Math.round(115 * (1 - u) * (1 - v) + 29 * u * (1 - v) + 132 * (1 - u) * v + 150 * u * v);
      let blue = Math.round(22 * (1 - u) * (1 - v) + 72 * u * (1 - v) + 199 * (1 - u) * v + 105 * u * v);
      let alpha = 255;

      // Draw emblem badge in center
      const badgeR = rMax * safeScale * 0.55;
      if (dist < badgeR) {
        // Inner white card / circle
        if (dist > badgeR - 4) {
          // Border
          red = 255; green = 255; blue = 255;
        } else if (dist < badgeR * 0.6) {
          // Inner emerald stamp
          red = 5; green = 150; blue = 105;
        } else {
          red = 255; green = 255; blue = 255;
        }
      }

      rawData[pxOffset] = red;
      rawData[pxOffset + 1] = green;
      rawData[pxOffset + 2] = blue;
      rawData[pxOffset + 3] = alpha;
    }
  }

  // Deflate rawData
  const deflated = zlib.deflateSync(rawData);

  // Build PNG chunks (IHDR, IDAT, IEND)
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);

    const typeBuf = Buffer.from(type, 'ascii');
    const toCrc = Buffer.concat([typeBuf, data]);

    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(toCrc), 0);

    return Buffer.concat([len, toCrc, crcBuf]);
  }

  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type: RGBA
  ihdrData[10] = 0; // compression method
  ihdrData[11] = 0; // filter method
  ihdrData[12] = 0; // interlace method

  const ihdrChunk = makeChunk('IHDR', ihdrData);
  const idatChunk = makeChunk('IDAT', deflated);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// CRC32 table & function
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Generate PNG files
const p192 = createRgbaPng(192, 192, false);
fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), p192);
console.log('✓ Generated public/pwa-192x192.png');

const p512 = createRgbaPng(512, 512, false);
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), p512);
console.log('✓ Generated public/pwa-512x512.png');

const pMaskable = createRgbaPng(512, 512, true);
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), pMaskable);
console.log('✓ Generated public/pwa-maskable-512x512.png');

const pApple = createRgbaPng(180, 180, false);
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), pApple);
console.log('✓ Generated public/apple-touch-icon.png');

fs.writeFileSync(path.join(publicDir, 'favicon.ico'), p192);
console.log('✓ Generated public/favicon.ico');
