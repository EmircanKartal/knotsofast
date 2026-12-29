// Draws the pictures for the README and the link preview from the real 3D knots. node tools/pictures.mjs <hero|knots|steps|share>, with the site on port 4700.
// The moving picture also needs ffmpeg.
import { createRequire } from 'node:module'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { execFileSync } from 'node:child_process';
import { knots } from '../site/lessons.js'; import { needs, ui } from '../site/words.js';
const { chromium } = createRequire(import.meta.url)('playwright'), what = process.argv[2], out = new URL('../docs/', import.meta.url).pathname, tmp = mkdtempSync(join(tmpdir(), 'knots-'));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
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
  await save(await sheet(1600, 640, `<main><img class="logo" src="assets/logo-line.svg"><h1>Learn to tie<br>fishing knots</h1><p>Seven knots in 3D, one step at a time</p><img src="${c}" style="left:830px;width:380px"><img src="${a}" style="left:1010px;width:420px"><img src="${d}" style="left:1270px;width:360px"></main>`, 'main{width:1600px;height:640px;background:#ffd84d;border-radius:44px;position:relative;overflow:hidden;padding:64px 76px}main .logo{position:static;display:block;height:62px}h1{font-size:122px;margin-top:96px;position:relative;z-index:2}p{font-size:34px;font-weight:500;letter-spacing:-.02em;margin-top:34px}img{position:absolute;top:0}'), 'hero.webp');
}
if (what === 'knots') { // every card has the same three rows: the name on one line, two lines of text, and the dots
  const lines = { clinch: 'A hook, for<br>the first time', palomar: 'A hook<br>on braid', uni: 'Anything<br>with a ring', surgeon: 'A loop<br>at the end', snell: 'A hook<br>for bait', doubleuni: 'Two lines<br>together', fg: 'Thin braid to<br>a thick leader' };
  for (const k of knots) if (lines[k.id].replace('<br>', ' ') !== needs[k.id].en[0]) throw new Error(`${k.id} has a new text: ${needs[k.id].en[0]}`);
  const pics = await Promise.all(knots.map(k => knot(k.id, 340, 470, -.35, [VIEW[k.id][0] - .1, 7.3, 0, VIEW[k.id][3]])));
  await save(await sheet(1600, 700, `<main>${knots.map((k, i) => `<section style="background:${k.ground}"><img src="${pics[i]}"><h2>${k.name}</h2><p>${lines[k.id]}</p>${dots(k.level)}</section>`).join('')}</main>`, 'main{display:flex;gap:14px;width:1600px;height:700px}section{flex:1;border-radius:30px;overflow:hidden;position:relative;text-align:center}img{position:absolute;left:50%;top:0;width:340px;translate:-50% 0;mask-image:linear-gradient(#000 86%,transparent)}h2{position:absolute;inset:496px 0 auto;font-size:26px;letter-spacing:-.04em;line-height:1;white-space:nowrap}p{position:absolute;inset:537px 0 auto;font-size:23px;line-height:1.22;font-weight:500;letter-spacing:-.01em}.dots{position:absolute;inset:auto 0 32px;display:flex;justify-content:center;gap:7px}.dots i{width:18px;height:18px;border-radius:50%;border:4px solid #101010}.dots .on{background:#101010}'), 'knots.webp');
}
if (what === 'share') { // the picture that chats and social networks show for a link: only the logo, the title and a knot
  const p = await sheet(1200, 630, `<main><h1>Learn to tie<br>fishing knots</h1><img class="logo" src="assets/logo.svg"><img class="knot" src="${await knot('clinch', 560, 630, -.35, [-.2, 7.1])}"></main>`, 'main{width:1200px;height:630px;background:#ffd84d;position:relative;overflow:hidden}h1{position:absolute;left:64px;top:170px;font-size:110px;line-height:.9;letter-spacing:-.055em;white-space:nowrap;z-index:2}.logo{position:absolute;left:66px;bottom:56px;height:118px}.knot{position:absolute;left:660px;top:0;width:560px}', 1);
  await p.waitForTimeout(300); await p.screenshot({ path: new URL('../site/assets/preview.png', import.meta.url).pathname });
}
if (what === 'steps') { // the numbers, the title and the wheel of dots move exactly as on the site, with its own style sheet
  const W = 1200, H = 600, FPS = 25, p = await sheet(W, H, '<main><canvas id="c"></canvas><section><small></small><h1></h1></section><div id="rail"><b></b></div></main>', `main{width:${W}px;height:${H}px;background:#ffd84d;position:relative}canvas{position:absolute;inset:0;width:100%;height:100%}section{position:absolute;left:64px;top:0;bottom:0;width:590px;display:flex;flex-direction:column;justify-content:center}small{font-size:28px;font-weight:600;opacity:.62}main h1{font-size:78px;line-height:.93;letter-spacing:-.05em;margin-top:16px;text-wrap:balance;white-space:normal}main #rail{right:30px;zoom:1.5}`, 1);
  await p.addStyleTag({ url: 'style.css' }).then(e => e.evaluate(e => document.head.prepend(e)));
  const frames = await p.evaluate(async FPS => {
    const { createScene } = await import('./scene.js'), { knots } = await import('./lessons.js'), k = knots[0], raw = await (await fetch('knots/clinch.json')).json(), s = createScene(document.querySelector('#c')); s.load(k, raw); s.setBox({ x: .7, y: .5, w: .5, h: .94 });
    const list = k.steps(raw.marks), plan = []; list.forEach((q, n) => { const len = Math.round(((q.wet ? 3.9 : n === 6 ? 1.6 : 1.7) + .55) * FPS); for (let i = 0; i < len; i++) plan.push([n, i]); });
    const rail = document.querySelector('#rail'), small = document.querySelector('small'), h1 = document.querySelector('h1'), rise = [{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], how = d => ({ duration: d, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'both' }); let old = list.length;
    rail.append(...list.map((_, i) => { const dot = document.createElement('i'); dot.style.setProperty('--i', i); return dot; })); rail.style.setProperty('--n', list.length); rail.style.setProperty('--at', list.length - 1); void rail.offsetWidth; s.at(.02); s.go({ at: .02, view: list[0].view }, { jump: true });
    window.next = async i => {
      const [n, f] = plan[i], q = list[n];
      if (!f) {
        document.getAnimations().forEach(a => a.finish()); s.go({ ...q, slow: 1.7, damp: n >= 4 }); h1.textContent = q.title; h1.animate(rise, how(700)); rail.style.setProperty('--at', n);
        small.innerHTML = `Step <span class="roll"><b>${n + 1}</b><b>${old}</b></span> of ${list.length}`; const [a, b] = small.querySelectorAll('b'), d = n + 1 > old ? 1 : -1; old = n + 1; a.animate([{ transform: `translateY(${d * 100}%)` }, { transform: 'none' }], how(520)); b.animate([{ transform: 'none' }, { transform: `translateY(${d * -100}%)` }], how(520));
      }
      document.getAnimations().forEach(a => { a.pause(); a.currentTime = f * 1000 / FPS; }); // real time does not matter, each picture gets its own moment
      await new Promise(r => requestAnimationFrame(() => { s.frame(1 / FPS); r(); }));
    }; return plan.length;
  }, FPS);
  for (let i = 0; i < frames; i++) { await p.evaluate(i => next(i), i); await p.screenshot({ path: join(tmp, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 94 }); }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(tmp, '%04d.jpg'), '-c:v', 'libwebp_anim', '-quality', '55', '-loop', '0', out + 'steps.webp']);
}
await b.close(); rmSync(tmp, { recursive: true });
