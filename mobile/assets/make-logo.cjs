// Builds the app icon + splash source images from the Swipit logo (assets/logo-source.png, 1600x1600:
// a glossy black rounded tile with "Swipit" in white, on black).
const sharp = require('sharp'), path = require('path');
const dir = __dirname, src = path.join(dir, 'logo-source.png');
(async () => {
  const p = (n) => path.join(dir, n);
  // iPhone + older Android icons: the inside of the tile, edge to edge (the phone rounds the corners itself)
  await sharp(src).extract({ left: 280, top: 280, width: 1040, height: 1040 }).resize(1024, 1024).flatten({ background: '#000' }).png().toFile(p('icon-only.png'));
  // Android adaptive icon: the whole logo; the phone shows the middle part, where the name sits
  await sharp(src).resize(1024, 1024).flatten({ background: '#000' }).png().toFile(p('icon-foreground.png'));
  await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#000' } }).png().toFile(p('icon-background.png'));
  // Splash: the logo in the middle of a black screen
  const logo = await sharp(src).resize(900, 900).flatten({ background: '#000' }).png().toBuffer();
  for (const n of ['splash.png', 'splash-dark.png'])
    await sharp({ create: { width: 2732, height: 2732, channels: 3, background: '#000' } }).composite([{ input: logo, gravity: 'center' }]).png().toFile(p(n));
  console.log('ok');
})();
