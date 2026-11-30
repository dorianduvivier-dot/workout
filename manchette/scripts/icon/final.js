const { chromium } = require('playwright');
const { ball, bg } = require('./ball.js');
const out = process.argv[2];
const svg = (w, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 1024 1024">${body}</svg>`;
const shadow = `<ellipse cx="512" cy="868" rx="200" ry="26" fill="#0A1C5C" opacity="0.45"/>`;
const main = (o) => ball({ swirl: 60, gap: 0, w: 40, ...o });
const assets = {
  'icon.png': [1024, svg(1024, bg + shadow + main({ r: 300, id: 'i' })), false],
  'splash-icon.png': [512, svg(512, main({ r: 330, id: 's' })), true],
  'android-icon-foreground.png': [1024, svg(1024, main({ r: 230, w: 32, id: 'f' })), true],
  'android-icon-background.png': [1024, svg(1024, bg), false],
  'android-icon-monochrome.png': [1024, svg(1024, main({ r: 230, w: 32, seam: '#000', id: 'm' })), true],
  'favicon.png': [48, svg(48, bg + main({ r: 360, w: 70, id: 'v' })), false],
};
(async () => {
  const browser = await chromium.launch();
  for (const [name, [w, markup, transparent]] of Object.entries(assets)) {
    const page = await browser.newPage({ viewport: { width: w, height: w } });
    await page.setContent(`<html><body style="margin:0;background:transparent">${markup}</body></html>`);
    await page.screenshot({ path: `${out}/${name}`, omitBackground: transparent, clip: { x: 0, y: 0, width: w, height: w } });
    await page.close();
  }
  await browser.close();
})();
