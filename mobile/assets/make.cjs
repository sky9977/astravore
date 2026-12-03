// Renders the Swipit logo into the source images @capacitor/assets needs.
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const dir = __dirname;
const logo = fs.readFileSync(path.join(dir, 'icon.svg'), 'utf8');
const mark = logo.replace(/<rect[^>]*\/>/, ''); // logo without the black square
const onBlack = (size, scale) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="#000"/><g transform="translate(${size/2} ${size/2}) scale(${scale}) translate(-512 -512)">${mark.replace(/^<svg[^>]*>|<\/svg>\s*$/g,'')}</g></svg>`;
const clear = (size, scale) => onBlack(size, scale).replace('<rect width="'+size+'" height="'+size+'" fill="#000"/>', '');
(async () => {
  const out = (n, svg) => sharp(Buffer.from(svg)).png().toFile(path.join(dir, n));
  await out('icon-only.png', onBlack(1024, 1));
  await out('icon-foreground.png', clear(1024, 0.62));   // Android adaptive icon: keep inside the safe zone
  await out('icon-background.png', `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#000"/></svg>`);
  await out('splash.png', onBlack(2732, 0.5));
  await out('splash-dark.png', onBlack(2732, 0.5));
  console.log('ok');
})();
