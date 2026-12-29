// Follows the real movement: down through one knot with the keyboard, pictures while it moves.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [id, st, dir] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 640, height: 400 } });
p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('http://localhost:4700/#' + id); await p.waitForFunction(() => window.guide?.state.n > 0);
await p.evaluate(i => guide.open(guide.state.now, i), +st - 1); await p.waitForTimeout(1500); await p.keyboard.press('ArrowDown');
for (let i = 0; i < 8; i++) { await p.waitForTimeout(500); await p.screenshot({ path: `${dir}/m${id}-${i}.png` }); } console.log(id, JSON.stringify(await p.evaluate(() => guide.state))); await b.close();
