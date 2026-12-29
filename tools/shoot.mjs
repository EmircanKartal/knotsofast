// Takes a picture of every step. node tools/shoot.mjs <knot> <width> <height> <folder>
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [id, w, h, dir] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: +w, height: +h }, reducedMotion: 'reduce' });
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('LOG', m.text()));
await p.goto(`http://localhost:4700/${id === 'cover' ? '' : '#' + id}`); await p.waitForFunction(() => window.guide?.state.n > 0, null, { timeout: 9000 }); const n = id === 'cover' ? 1 : await p.evaluate(() => guide.state.n);
for (let i = 0; i < n; i++) { if (i) await p.evaluate(i => guide.open(guide.state.now, i), i); await p.waitForTimeout(700); await p.screenshot({ path: `${dir}/${id}-${i}.png` }); } await b.close();
