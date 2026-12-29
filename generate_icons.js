import sharp from 'sharp';
import fs from 'fs';

const N_PLUS_PATHS = `
  <path d="M251 338H328L457 550V338H536V685H458L329 474V685H251Z"/>
  <path d="M635 435H699V509H772V573H699V646H635V573H561V509H635Z"/>
`;

function makeSvg(bg, fg, scale = 1.38) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <rect fill="${bg}" width="1024" height="1024"/>
  <g fill="${fg}" transform="translate(512 512) scale(${scale}) translate(-511.5 -511.5)">
    ${N_PLUS_PATHS}
  </g>
</svg>`;
}

function makeAdaptiveIconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <style>
    .bg { fill: #FFFFFF; }
    .fg { fill: #000000; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: #000000; }
      .fg { fill: #FFFFFF; }
    }
  </style>
  <rect class="bg" width="1024" height="1024"/>
  <g class="fg" transform="translate(512 512) scale(1.38) translate(-511.5 -511.5)">
    ${N_PLUS_PATHS}
  </g>
</svg>`;
}

// Build a standard ICO file containing PNG images for each size (supported by all modern browsers).
function buildPngIco(pngBuffers) {
  const count = pngBuffers.length;
  const headerSize = 6;
  const entrySize = 16;
  let offset = headerSize + count * entrySize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(count, 4);

  const entries = [];
  for (const { size, buf } of pngBuffers) {
    const entry = Buffer.alloc(entrySize);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(buf.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += buf.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffers.map((p) => p.buf)]);
}

async function renderPng(svg, bg, size, outPath) {
  await sharp(Buffer.from(svg), { density: 144 })
    .resize(size, size, { fit: 'fill' })
    .flatten({ background: bg })
    .png({ compressionLevel: 9 })
    .toFile(outPath);
}

async function generate() {
  // Adaptive SVG favicon
  await fs.promises.writeFile('public/icon.svg', makeAdaptiveIconSvg());

  // Standard icons (comfortable padding, zero edge artifacts)
  const lightAny = makeSvg('#FFFFFF', '#000000', 1.38);
  const darkAny = makeSvg('#000000', '#FFFFFF', 1.38);

  // Maskable icons (safe-zone padding: fits cleanly inside Android safe-zone circle)
  const lightMaskable = makeSvg('#FFFFFF', '#000000', 1.12);
  const darkMaskable = makeSvg('#000000', '#FFFFFF', 1.12);

  // Light icons
  await renderPng(lightAny, '#FFFFFF', 512, 'public/neo-logo.png');
  await renderPng(lightAny, '#FFFFFF', 512, 'public/pwa-512x512.png');
  await renderPng(lightAny, '#FFFFFF', 192, 'public/pwa-192x192.png');
  await renderPng(lightMaskable, '#FFFFFF', 512, 'public/pwa-maskable-512x512.png');
  await renderPng(lightMaskable, '#FFFFFF', 192, 'public/pwa-maskable-192x192.png');
  await renderPng(lightAny, '#FFFFFF', 180, 'public/apple-touch-icon.png');
  await renderPng(lightAny, '#FFFFFF', 150, 'public/mstile-150x150.png');
  await renderPng(lightAny, '#FFFFFF', 64, 'public/favicon.png');
  await renderPng(lightAny, '#FFFFFF', 64, 'public/favicon-light.png');
  await renderPng(lightAny, '#FFFFFF', 32, 'public/favicon-light-32x32.png');

  // Dark icons
  await renderPng(darkAny, '#000000', 512, 'public/neo-logo-dark.png');
  await renderPng(darkAny, '#000000', 512, 'public/pwa-dark-512x512.png');
  await renderPng(darkAny, '#000000', 192, 'public/pwa-dark-192x192.png');
  await renderPng(darkMaskable, '#000000', 512, 'public/pwa-dark-maskable-512x512.png');
  await renderPng(darkAny, '#000000', 180, 'public/apple-touch-icon-dark.png');
  await renderPng(darkAny, '#000000', 64, 'public/favicon-dark.png');
  await renderPng(darkAny, '#000000', 32, 'public/favicon-dark-32x32.png');

  // Crisp multi-size favicon.ico (16, 32, 48, 64)
  const icoSizes = [16, 32, 48, 64];
  const pngBuffers = [];
  for (const size of icoSizes) {
    const buf = await sharp(Buffer.from(lightAny), { density: 144 })
      .resize(size, size, { fit: 'fill' })
      .flatten({ background: '#FFFFFF' })
      .png({ compressionLevel: 9 })
      .toBuffer();
    pngBuffers.push({ size, buf });
  }
  await fs.promises.writeFile('public/favicon.ico', buildPngIco(pngBuffers));

  console.log('All N+ icons, maskable icons, favicons, and favicon.ico generated cleanly.');
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});
