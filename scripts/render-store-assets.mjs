import { mkdir, writeFile } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';

const outputDir = new URL('../assets/store/', import.meta.url);

await mkdir(outputDir, { recursive: true });

const crcTable = new Uint32Array(256).map((_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = (value & 1) !== 0 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  return value >>> 0;
});

function crc32(buffer) {
  let value = 0xffffffff;
  for (const byte of buffer) {
    value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8);
  }
  return (value ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);

  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);

  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(width, height, pixels) {
  const scanlines = Buffer.alloc((width * 4 + 1) * height);

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * (width * 4 + 1);
    scanlines[rowOffset] = 0;

    for (let x = 0; x < width; x += 1) {
      const pixelOffset = (y * width + x) * 4;
      const scanOffset = rowOffset + 1 + x * 4;
      scanlines[scanOffset] = pixels[pixelOffset];
      scanlines[scanOffset + 1] = pixels[pixelOffset + 1];
      scanlines[scanOffset + 2] = pixels[pixelOffset + 2];
      scanlines[scanOffset + 3] = pixels[pixelOffset + 3];
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  header[10] = 0;
  header[11] = 0;
  header[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(scanlines)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function createCanvas(width, height, color) {
  const pixels = new Uint8Array(width * height * 4);
  const canvas = { width, height, pixels };
  fillRect(canvas, 0, 0, width, height, color);
  return canvas;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(a, b, t) {
  return [
    Math.round(mix(a[0], b[0], t)),
    Math.round(mix(a[1], b[1], t)),
    Math.round(mix(a[2], b[2], t)),
    Math.round(mix(a[3] ?? 255, b[3] ?? 255, t)),
  ];
}

function blendPixel(canvas, x, y, color) {
  if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) {
    return;
  }

  const offset = (Math.floor(y) * canvas.width + Math.floor(x)) * 4;
  const alpha = clamp((color[3] ?? 255) / 255, 0, 1);
  const inverse = 1 - alpha;

  canvas.pixels[offset] = Math.round(canvas.pixels[offset] * inverse + color[0] * alpha);
  canvas.pixels[offset + 1] = Math.round(canvas.pixels[offset + 1] * inverse + color[1] * alpha);
  canvas.pixels[offset + 2] = Math.round(canvas.pixels[offset + 2] * inverse + color[2] * alpha);
  canvas.pixels[offset + 3] = 255;
}

function fillRect(canvas, x, y, width, height, color) {
  for (let yy = Math.max(0, y); yy < Math.min(canvas.height, y + height); yy += 1) {
    for (let xx = Math.max(0, x); xx < Math.min(canvas.width, x + width); xx += 1) {
      const offset = (yy * canvas.width + xx) * 4;
      canvas.pixels[offset] = color[0];
      canvas.pixels[offset + 1] = color[1];
      canvas.pixels[offset + 2] = color[2];
      canvas.pixels[offset + 3] = color[3] ?? 255;
    }
  }
}

function fillRoundedRect(canvas, x, y, width, height, radius, color) {
  for (let yy = y; yy < y + height; yy += 1) {
    for (let xx = x; xx < x + width; xx += 1) {
      const dx = Math.max(Math.abs(xx - (x + width / 2)) - (width / 2 - radius), 0);
      const dy = Math.max(Math.abs(yy - (y + height / 2)) - (height / 2 - radius), 0);
      if (dx * dx + dy * dy <= radius * radius) {
        blendPixel(canvas, xx, yy, color);
      }
    }
  }
}

function addLinearGradient(canvas, startColor, endColor, verticalWeight = 0.8) {
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const tx = x / Math.max(1, canvas.width - 1);
      const ty = y / Math.max(1, canvas.height - 1);
      const color = lerpColor(startColor, endColor, clamp(tx * (1 - verticalWeight) + ty * verticalWeight, 0, 1));
      const offset = (y * canvas.width + x) * 4;
      canvas.pixels[offset] = color[0];
      canvas.pixels[offset + 1] = color[1];
      canvas.pixels[offset + 2] = color[2];
      canvas.pixels[offset + 3] = 255;
    }
  }
}

function addGlow(canvas, centerX, centerY, radius, color) {
  for (let y = Math.max(0, Math.floor(centerY - radius)); y < Math.min(canvas.height, Math.ceil(centerY + radius)); y += 1) {
    for (let x = Math.max(0, Math.floor(centerX - radius)); x < Math.min(canvas.width, Math.ceil(centerX + radius)); x += 1) {
      const distance = Math.hypot(x - centerX, y - centerY);
      if (distance > radius) {
        continue;
      }
      const alpha = Math.pow(1 - distance / radius, 2) * (color[3] ?? 255);
      blendPixel(canvas, x, y, [color[0], color[1], color[2], Math.round(alpha)]);
    }
  }
}

function fillCircle(canvas, centerX, centerY, radius, color) {
  for (let y = Math.floor(centerY - radius); y <= Math.ceil(centerY + radius); y += 1) {
    for (let x = Math.floor(centerX - radius); x <= Math.ceil(centerX + radius); x += 1) {
      if ((x - centerX) ** 2 + (y - centerY) ** 2 <= radius ** 2) {
        blendPixel(canvas, x, y, color);
      }
    }
  }
}

function drawRibbon(canvas, points, width, color) {
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x1, y1] = points[index];
    const [x2, y2] = points[index + 1];
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));

    for (let step = 0; step <= steps; step += 1) {
      const t = steps === 0 ? 0 : step / steps;
      fillCircle(canvas, mix(x1, x2, t), mix(y1, y2, t), width / 2, color);
    }
  }
}

function save(canvas, fileName) {
  return writeFile(new URL(fileName, outputDir), encodePng(canvas.width, canvas.height, canvas.pixels));
}

function buildSmallPromo() {
  const canvas = createCanvas(440, 280, [8, 15, 24, 255]);
  addLinearGradient(canvas, [7, 16, 27, 255], [20, 34, 51, 255]);
  addGlow(canvas, 116, 28, 120, [92, 188, 255, 70]);
  addGlow(canvas, 334, 48, 90, [76, 132, 255, 56]);

  drawRibbon(
    canvas,
    [
      [38, 60],
      [96, 34],
      [172, 38],
      [236, 56],
      [306, 44],
      [370, 24],
    ],
    10,
    [93, 205, 255, 160],
  );
  drawRibbon(
    canvas,
    [
      [58, 94],
      [116, 70],
      [184, 72],
      [248, 82],
      [322, 74],
      [376, 60],
    ],
    4,
    [200, 247, 255, 88],
  );

  fillCircle(canvas, 344, 76, 32, [231, 247, 255, 255]);
  fillCircle(canvas, 356, 70, 28, [21, 35, 52, 255]);

  fillRoundedRect(canvas, 42, 128, 236, 112, 18, [17, 30, 45, 255]);
  fillRoundedRect(canvas, 43, 129, 234, 110, 17, [14, 24, 36, 255]);
  fillRoundedRect(canvas, 58, 146, 204, 16, 8, [28, 42, 59, 255]);

  for (const x of [58, 120, 182]) {
    fillRoundedRect(canvas, x, 178, 46, 46, 12, [11, 21, 33, 255]);
    fillRoundedRect(canvas, x + 1, 179, 44, 44, 11, [14, 25, 39, 255]);
  }

  fillRoundedRect(canvas, 296, 112, 106, 128, 22, [12, 23, 36, 255]);
  fillRoundedRect(canvas, 308, 132, 58, 18, 9, [230, 243, 255, 255]);
  fillRoundedRect(canvas, 308, 164, 74, 18, 9, [94, 198, 255, 255]);
  fillRoundedRect(canvas, 308, 198, 78, 10, 5, [152, 174, 201, 255]);

  return canvas;
}

function buildMarquee() {
  const canvas = createCanvas(1400, 560, [8, 15, 24, 255]);
  addLinearGradient(canvas, [7, 16, 26, 255], [19, 32, 50, 255]);
  addGlow(canvas, 260, 40, 260, [92, 188, 255, 72]);
  addGlow(canvas, 1090, 118, 160, [77, 137, 255, 52]);

  drawRibbon(
    canvas,
    [
      [114, 126],
      [226, 76],
      [356, 64],
      [516, 84],
      [676, 112],
      [834, 90],
      [944, 44],
    ],
    16,
    [94, 206, 255, 156],
  );
  drawRibbon(
    canvas,
    [
      [142, 170],
      [264, 122],
      [404, 118],
      [542, 140],
      [704, 164],
      [868, 154],
      [1014, 112],
    ],
    6,
    [201, 245, 255, 84],
  );

  fillCircle(canvas, 1106, 124, 54, [230, 245, 255, 255]);
  fillCircle(canvas, 1128, 114, 48, [19, 32, 50, 255]);

  fillRoundedRect(canvas, 108, 172, 720, 296, 28, [18, 31, 46, 255]);
  fillRoundedRect(canvas, 110, 174, 716, 292, 26, [11, 22, 34, 255]);
  fillRoundedRect(canvas, 144, 210, 644, 28, 14, [28, 42, 59, 255]);

  for (const x of [144, 282, 420]) {
    fillRoundedRect(canvas, x, 266, 108, 108, 20, [10, 21, 33, 255]);
    fillRoundedRect(canvas, x + 2, 268, 104, 104, 18, [13, 25, 39, 255]);
  }

  fillRoundedRect(canvas, 558, 266, 230, 164, 22, [25, 39, 54, 255]);
  fillRoundedRect(canvas, 582, 294, 182, 18, 9, [46, 127, 226, 255]);
  fillRoundedRect(canvas, 582, 330, 152, 12, 6, [137, 183, 255, 200]);
  fillRoundedRect(canvas, 582, 360, 126, 12, 6, [137, 183, 255, 120]);

  fillRoundedRect(canvas, 900, 200, 296, 28, 14, [233, 243, 255, 255]);
  fillRoundedRect(canvas, 900, 248, 236, 18, 9, [99, 198, 255, 255]);
  fillRoundedRect(canvas, 900, 316, 356, 16, 8, [157, 176, 201, 214]);
  fillRoundedRect(canvas, 900, 348, 310, 16, 8, [157, 176, 201, 166]);
  fillRoundedRect(canvas, 900, 402, 248, 60, 18, [46, 127, 226, 255]);

  return canvas;
}

await Promise.all([
  save(buildSmallPromo(), 'store-small-promo-440x280.png'),
  save(buildMarquee(), 'store-marquee-1400x560.png'),
]);

console.log('store promo assets rendered');
