// Draws the pictures for the README from the real 3D knots. node tools/pictures.mjs <hero|knots|steps>, with the site on port 4700.
// The moving picture also needs ffmpeg.
import { createRequire } from 'node:module'; import { mkdtempSync, readFileSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { execFileSync } from 'node:child_process';
import { knots } from '../site/lessons.js'; import { needs, ui } from '../site/words.js';
const { chromium } = createRequire(import.meta.url)('playwright'), what = process.argv[2], out = new URL('../docs/', import.meta.url).pathname, tmp = mkdtempSync(join(tmpdir(), 'knots-'));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), logo = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8').match(/<svg viewBox="60[\s\S]*?<\/svg>/)[0];
const VIEW = { clinch: [.3, 6.4], palomar: [.2, 6.4], uni: [.3, 6.4], surgeon: [-.7, 6.6, 0, .4], snell: [-1, 6.4], doubleuni: [0, 6.2], fg: [.2, 6.6] };
const shell = (body, css) => `<!DOCTYPE html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"./vendor/three.module.js"}}</script><style>@font-face{font-family:Geist;src:url(assets/geist.woff2);font-weight:100 900}*{box-sizing:border-box;margin:0}body{font:600 28px/1.3 Geist;color:#101010;background:transparent;overflow:hidden}h1,h2{letter-spacing:-.05em;line-height:.93;font-weight:700}svg{display:block}${css}</style>${body}`;
async function sheet(width, height, body, css, scale = 2) { const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: scale }); await p.route('**/_picture.html', r => r.fulfill({ contentType: 'text/html', body: shell(body, css) })); await p.goto('http://localhost:4700/_picture.html'); await p.evaluate(() => document.fonts.ready); return p; }
// One finished knot on a clear background, as an image address.
async function knot(id, w, h, yaw = -.35, view = VIEW[id]) {
  const p = await sheet(w, h, '<canvas id="c" style="position:fixed;inset:0;width:100%;height:100%"></canvas>', '');
  await p.evaluate(async ({ id, view, yaw }) => { const { createScene } = await import('./scene.js'), { knots } = await import('./lessons.js'); const s = createScene(document.querySelector('#c')); s.load(knots.find(k => k.id === id), await (await fetch(`knots/${id}.json`)).json()); s.go({ at: 2, cut: true, view: [view[0], view[1], yaw, view[3] || 0] }, { jump: true }); s.setBox({ x: .5, y: .5, w: 1, h: 1 }); await new Promise(r => requestAnimationFrame(() => { for (let i = 0; i < 30; i++) s.frame(.05); r(); })); }, { id, view, yaw });
  const png = await p.screenshot({ omitBackground: true }); await p.close(); return 'data:image/png;base64,' + png.toString('base64');
}
const save = async (p, name) => { await p.waitForTimeout(300); await p.screenshot({ path: join(tmp, 'a.png'), omitBackground: true }); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(tmp, 'a.png'), '-c:v', 'libwebp', '-quality', '88', out + name]); };
const dots = n => `<span class="dots">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

if (what === 'hero') {
  const [a, c, d] = await Promise.all([knot('clinch', 420, 640), knot('surgeon', 380, 640, -.5, [-1.17, 7.54, 0, .4]), knot('doubleuni', 360, 640, -.2, [-.87, 7.94])]);
  await save(await sheet(1600, 640, `<main>${logo}<h1>Learn to tie<br>fishing knots</h1><p>Seven knots in 3D, one step at a time</p><img src="${c}" style="left:830px;width:380px"><img src="${a}" style="left:1010px;width:420px"><img src="${d}" style="left:1270px;width:360px"></main>`, 'main{width:1600px;height:640px;background:#ffd84d;border-radius:44px;position:relative;overflow:hidden;padding:64px 76px}main>svg{height:54px}h1{font-size:122px;margin-top:104px;position:relative;z-index:2}p{font-size:34px;font-weight:500;letter-spacing:-.02em;margin-top:34px}img{position:absolute;top:0}'), 'hero.webp');
}
if (what === 'knots') {
  const pics = await Promise.all(knots.map(k => knot(k.id, 214, 330, -.35, [VIEW[k.id][0], 7.4, 0, VIEW[k.id][3]])));
  await save(await sheet(1600, 640, `<main>${knots.map((k, i) => `<section style="background:${k.ground}"><img src="${pics[i]}"><div><h2>${k.name}</h2><p>${needs[k.id].en[0]}</p><footer>${dots(k.level)}<b>${k.guess ? '~' : ''}${[...new Set(k.strength)].join(' to ')}%</b></footer></div></section>`).join('')}</main>`, 'main{display:flex;gap:14px;width:1600px;height:640px}section{flex:1;border-radius:30px;overflow:hidden;position:relative}img{width:100%;display:block;mask-image:linear-gradient(#000 84%,transparent)}div{position:absolute;inset:338px 20px 20px;display:flex;flex-direction:column}h2{font-size:36px;letter-spacing:-.045em;min-height:68px;line-height:.95}p{font-size:23px;line-height:1.2;font-weight:500;margin-top:12px}footer{margin-top:auto;display:grid;gap:12px}b{font-size:32px;letter-spacing:-.04em;line-height:1;white-space:nowrap}.dots{display:flex;gap:5px}.dots i{width:17px;height:17px;border-radius:50%;border:4px solid #101010}.dots .on{background:#101010}'), 'knots.webp');
}
if (what === 'steps') {
  const W = 1200, H = 600, FPS = 15, p = await sheet(W, H, '<main><canvas id="c"></canvas><section><small></small><h1></h1></section><nav></nav></main>', `main{width:${W}px;height:${H}px;background:#ffd84d;position:relative}canvas{position:absolute;inset:0;width:100%;height:100%}section{position:absolute;left:64px;top:0;bottom:0;width:520px;display:flex;flex-direction:column;justify-content:center}small{font-size:28px;font-weight:600;opacity:.62}h1{font-size:78px;margin-top:16px;text-wrap:balance}nav{position:absolute;right:44px;top:50%;translate:0 -50%;display:grid;gap:13px;justify-items:center}nav i{width:14px;height:14px;border-radius:9px;background:#101010;opacity:.24}nav .on{height:38px;opacity:1}`, 1);
  const frames = await p.evaluate(async FPS => {
    const { createScene } = await import('./scene.js'), { knots } = await import('./lessons.js'), k = knots[0], raw = await (await fetch('knots/clinch.json')).json(), s = createScene(document.querySelector('#c')); s.load(k, raw); s.setBox({ x: .7, y: .5, w: .5, h: .94 });
    const list = k.steps(raw.marks), plan = []; let at = 0; list.forEach((q, n) => { const move = q.wet ? 3.9 : n === 6 ? 1.6 : 1.7, len = Math.round((move + .55) * FPS); for (let i = 0; i < len; i++) plan.push([n, i]); at += len; });
    document.querySelector('nav').innerHTML = list.map(() => '<i></i>').join(''); s.at(.02); s.go({ at: .02, view: list[0].view }, { jump: true });
    window.next = async i => { const [n, f] = plan[i], q = list[n]; if (!f) { s.go({ ...q, slow: 1.7, damp: n >= 4 }); document.querySelector('small').textContent = `Step ${n + 1} of ${list.length}`; document.querySelector('h1').textContent = q.title; document.querySelectorAll('nav i').forEach((e, j) => e.classList.toggle('on', j === n)); } await new Promise(r => requestAnimationFrame(() => { s.frame(1 / FPS); r(); })); }; return plan.length;
  }, FPS);
  for (let i = 0; i < frames; i++) { await p.evaluate(i => next(i), i); await p.screenshot({ path: join(tmp, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 94 }); }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(tmp, '%04d.jpg'), '-c:v', 'libwebp_anim', '-quality', '72', '-loop', '0', out + 'steps.webp']);
}
await b.close(); rmSync(tmp, { recursive: true });
