// Cuts the Swipit logo tile out of assets/logo-source.png with transparent corners (Mac app-icon shape)
// and writes the website icons into ../public.
const sharp = require('sharp'), path = require('path');
const src = path.join(__dirname, 'logo-source.png'), pub = path.join(__dirname, '..', '..', 'public');
const S = 1200, R = 268, IN = 1;
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect x="${IN}" y="${IN}" width="${S - 2 * IN}" height="${S - 2 * IN}" rx="${R}" ry="${R}" fill="#fff"/></svg>`);
(async () => {
  const tile = await sharp(src).extract({ left: 200, top: 200, width: S, height: S }).ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  await sharp(tile).toFile(path.join(pub, 'icons', 'swipit-logo.png'));
  // Mac-style icon: the tile on a transparent 1024 canvas with the standard margin and a soft shadow
  const t824 = await sharp(tile).resize(824, 824).toBuffer();
  const shadow = await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect x="100" y="112" width="824" height="824" rx="185" fill="#000" fill-opacity=".45"/></svg>`) }])
    .png().toBuffer();
  const shadowBlur = await sharp(shadow).blur(14).png().toBuffer();
  await sharp(shadowBlur).composite([{ input: t824, left: 100, top: 100 }]).png().toFile(path.join(pub, 'icons', 'swipit-logo-mac.png'));
  for (const s of [16, 32, 48, 96, 192, 512]) await sharp(tile).resize(s, s).png().toFile(path.join(pub, 'icons', `icon-${s}.png`));
  console.log('ok');
})();
