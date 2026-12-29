// Moves through the knots and their steps. Down goes forward, up goes back.
import { knots, sources } from './lessons.js';
import { ui, needs, tests, turkish } from './words.js';
import { pullTest, stopPull, storyLine } from './draw.js';
import { createScene } from './scene.js';
const $ = s => document.querySelector(s), COVER = '#ffd84d', STORY = '#93d3f2';
const scene = createScene($('#world')), files = {}, small = matchMedia('(max-aspect-ratio: 1/1)');
const fetchKnot = id => files[id] ??= fetch(`knots/${id}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete files[id]; throw e; });

// The language: English, unless this visitor chose Turkish before.
let lang = 'en'; try { if (localStorage.getItem('lang') === 'tr') lang = 'tr'; } catch { /* storage may be off */ }
const w = (key, ...a) => { const v = ui[lang][key]; return typeof v === 'function' ? v(...a) : v; };
const say = k => lang === 'tr' ? turkish[k.id] : k; // the name, use and proof of a knot
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const range = k => w('range', ...k.strength);
const level = n => `<span class="level">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}<span>${w('levels')[n]}</span></span>`;
const arc = (a, b) => { const p = v => { const t = Math.PI * (1 - v / 100); return `${(100 + 80 * Math.cos(t)).toFixed(1)} ${(100 - 80 * Math.sin(t)).toFixed(1)}`; }; return `M${p(a)}A80 80 0 0 1 ${p(b)}`; };
function dial(k) {
  const [a, b] = k.strength, mid = (a + b) / 2, lo = b - a < 3 ? mid - 1.5 : a, hi = b - a < 3 ? mid + 1.5 : b;
  return `<div class="strength"><svg class="dial" viewBox="0 0 200 124" role="img" aria-label="${w('gauge')}: ${range(k)}"><path class="track" d="${arc(0, 100)}"/><path class="band ${k.guess ? 'guess' : ''}" d="${arc(lo, hi)}"/><g class="needle" style="--to:${(mid * 1.8 - 90).toFixed(1)}deg"><path style="fill:var(--red)" d="M95 100L100 34L105 100z"/></g><circle cx="100" cy="100" r="9" fill="var(--ink)"/><text x="20" y="122">0</text><text x="180" y="122">100</text></svg><p style="margin:0"><b>${range(k)}</b><span>${w(k.guess ? 'guess' : 'kept')}</span></p></div><button type="button" class="how" data-knot="${k.id}" aria-haspopup="dialog">${w('ask')}</button>`;
}
const bar = k => `<span class="bar"><i class="${k.guess ? 'guess' : ''}" style="left:${k.strength[0]}%;width:${k.strength[1] - k.strength[0]}%"></i></span>`;
function speak(to) {
  lang = to; document.documentElement.lang = to; document.title = w('title'); try { localStorage.setItem('lang', to); } catch { /* storage may be off */ }
  document.querySelectorAll('[data-w]').forEach(e => { e.textContent = w(e.dataset.w); }); document.querySelectorAll('[data-a]').forEach(e => e.setAttribute('aria-label', w(e.dataset.a)));
  document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === to));
  let i = 0; $('h1').innerHTML = w('h1').map(line => line.split(' ').map(x => `<span style="--i:${i++}">${x}</span>`).join(' ')).join(' <br>'); // always two lines
  $('#list').innerHTML = '<i id="light"></i>' + knots.map((k, i) => { const [need, aka] = needs[k.id][to]; return `<button type="button" id="pick-${k.id}" data-i="${i}" style="--i:${i}"><b>${need}</b><span class="more"><span><strong>${say(k).name}</strong><span>${aka}</span><span class="facts">${level(k.level)}<span>${(k.guess ? '~' : '') + range(k)} ${w(k.guess ? 'guess' : 'kept')}</span></span></span></span></button>`; }).join(''); mark();
  $('#storyText').innerHTML = w('storyText').map(t => `<p>${t}</p>`).join('');
  const row = k => `<li id="test-${k.id}"><b>${say(k).name}<em>${w('here')}</em></b>${bar(k)}<strong>${(k.guess ? '~' : '') + range(k)}</strong><p>${tests[k.id][to]}<span>${tests[k.id].from.map(s => `<a href="${sources[s][1]}" target="_blank" rel="noopener">${sources[s][0]}</a>`).join('')}</span></p></li>`, joins = k => k.id === 'doubleuni' || k.id === 'fg';
  $('#tests').innerHTML = `<h3>${w('hooks')}</h3><ul>${knots.filter(k => !joins(k)).map(row).join('')}</ul><h3>${w('joins')}</h3><ul>${knots.filter(joins).map(row).join('')}</ul>`; $('#also').href = sources.steps[1]; drawStory();
}

// The line beside the story is measured from the paragraphs, and drawn when the story comes into view.
function drawStory() { const box = $('#story'); if (!box.offsetHeight) return; const link = box.querySelector('a'); storyLine($('#storyLine'), [...$('#storyText').children].map(p => p.offsetTop + 12), link.offsetTop + 22); }
new IntersectionObserver(([e]) => $('#story').classList.toggle('in', e.isIntersecting), { threshold: .35 }).observe($('#story')); addEventListener('resize', drawStory); document.fonts.ready.then(drawStory);

// The welcome screen has three parts: the hello, the list and the story. In the list one knot is always chosen.
// It opens to say what it is, and the knot on the right and the colour follow it.
var pick = 0, loaded = '', calling = 0, zone = 0, bound = false, edge = 0, away = false; // bound: on the way to the list, away: the knot has left the screen
function mark() {
  const list = $('#list'), rows = [...list.querySelectorAll('button')]; rows.forEach((b, i) => b.setAttribute('aria-current', i === pick)); if (!list.offsetHeight) return;
  const row = rows[pick], head = row.firstChild.offsetHeight; $('#light').style.cssText = `height:${head + row.querySelector('.more > span').scrollHeight}px;transform:translateY(${pick * head}px)`;
}
const tint = () => zone === 2 ? STORY : zone ? knots[pick].ground : COVER;
// On a phone the knot belongs to the first screen: it scrolls away with the words, and the list gets the whole height.
function slide() { const y = small.matches && now < 0 ? Math.max(0, cover.scrollTop) : 0; away = y > edge + 40; const s = $('#world').style; s.transform = y ? `translateY(${-Math.min(y, innerHeight)}px)` : ''; s.setProperty('--lift', `${y}px`); s.setProperty('--top', Math.max(0, 1 - y / 60)); }
function look() { slide(); if (now >= 0) return; const y = cover.scrollTop + cover.clientHeight / 2, z = $('#story').offsetTop <= y ? 2 : $('#pick').offsetTop <= y ? 1 : 0; if (z === 1) bound = false; if (z === zone) return; zone = z; count(); boxes(); if (steps.length) ground(tint()); }
// Keys and taps can choose a row that is still hidden behind the lower edge.
function reveal() { const head = $('#list b').offsetHeight, top = $('#list').offsetTop + pick * head, low = top + parseFloat($('#light').style.height) + 130 - cover.clientHeight; if (low > cover.scrollTop) glide(low); else if (top - 120 < cover.scrollTop) glide(Math.max($('#pick').offsetTop, top - 120)); }
async function choose(i, show) {
  if (i === pick || !knots[i]) return; pick = i; mark(); count(); if (show) reveal(); const id = ++calling, k = knots[i], raw = await fetchKnot(k.id).catch(() => 0); if (!raw || id !== calling || now >= 0) return;
  scene.load(k, raw); loaded = k.id; steps = build(k, raw.marks); step = 0; ground(tint()); if (!calm.matches) scene.at(1.4); scene.go({ ...steps[0], slow: 1.2 });
}

var now = -1, step = 0, steps = [], ticket = 0, shown = '';
const CLOSE = { clinch: [.5, 4.6], palomar: [.6, 4.8], uni: [.6, 4.8], surgeon: [-.4, 6.2, 0, .5], snell: [-1, 5.2], doubleuni: [0, 5], fg: [.2, 5.4] };
function build(k, m) {
  const view = CLOSE[k.id], done = { at: 2, cut: true, spin: true, view };
  const list = k.steps(m), dip = list.findIndex(q => q.wet);
  return [{ ...done, intro: true }, ...list.map((q, n) => ({ ...q, damp: n >= dip })), { ...done, end: true }];
}
// The logo's loop is blue and red on yellow, and white and blue on every other colour, where red would fade.
function ropes(c) { const s = $('#brand').style, [from, onto] = c === COVER ? ['--blue', '--red'] : ['--white', '--blue']; s.setProperty('--from', `var(${from})`); s.setProperty('--onto', `var(${onto})`); }
function ground(c) { if (c === shown) return; const [a, b] = $('#ground').children, top = b.dataset.top ? a : b, old = top === a ? b : a; old.style.zIndex = 0; top.style.cssText = `background:${c};z-index:1`; top.classList.remove('wipe'); void top.offsetWidth; if (shown) top.classList.add('wipe'); a.dataset.top = b.dataset.top = ''; top.dataset.top = '1'; shown = c; document.body.style.setProperty('--ground', c); ropes(c); $('meta[name=theme-color]').content = c; }
function boxes() {
  const cover = now < 0; if (small.matches) { // on a phone the knot gets all the room above the words
    const H = innerHeight, hello = $('h1').getBoundingClientRect().top + $('#cover').scrollTop - 14, end = cover ? hello : $('#lesson').offsetTop + 6, top = 40; edge = end; document.body.style.setProperty('--edge', `${Math.round(end)}px`); slide();
    return scene.setBox({ x: cover && hello < H * .4 ? .63 : .5, y: (top + end) / 2 / H, w: .96, h: Math.max(.16, (end - top) / H) });
  }
  slide(); scene.setBox({ x: cover ? .77 : .68, y: .5, w: cover ? .4 : .56, h: .92 });
}
async function openStep(i, s = 0, { jump = false } = {}) {
  const id = ++ticket, cover = i < 0, k = knots[cover ? pick : i]; let raw; if (!cover) pick = i;
  try { raw = await fetchKnot(k.id); } catch { if (id === ticket) { document.body.classList.remove('cover'); $('#lesson').hidden = false; $('#lesson').innerHTML = `<h2>${w('failed')}</h2><p>${w('retry')}</p>`; } return; }
  if (id !== ticket) return; const same = now === i && steps.length;
  if (!same) { if (loaded !== k.id) { scene.load(k, raw); loaded = k.id; } const home = cover && now >= 0; steps = build(k, raw.marks); steps.forEach((q, n) => { if (q.at === undefined && q.frame === undefined || q.at === null) { let p = n - 1; q.at = scene.place(steps[p]); } }); now = i; document.body.classList.toggle('cover', cover); if (home) { $('#cover').scrollTop = $('#pick').offsetTop; look(); } ground(cover ? tint() : k.ground); }
  const back = same && s < step; step = Math.max(0, Math.min(s < 0 ? steps.length + s : s, steps.length - 1));
  document.body.classList.toggle('cover', cover); if (cover) { titles(); drawStory(); mark(); } $('#lesson').hidden = cover; const hid = away; boxes(); if (hid && !cover && !calm.matches) $('#world').animate([{ opacity: 0, transform: 'translateY(-40px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  scene.go(steps[step], { jump: jump || !same, back }); if (!cover) { write(k); boxes(); } rail(); hash(cover ? '' : k.id); (cover ? knots : knots.slice(i + 1, i + 2)).forEach(k => fetchKnot(k.id).catch(() => {}));
}
// No title ever takes a third line. A title that would gets smaller: in Turkish a little, if that brings it onto one line, and otherwise only as much as two lines need.
function fit(h) {
  if (!h?.offsetHeight) return; h.style.cssText = ''; const size = parseFloat(getComputedStyle(h).fontSize), left = h.getBoundingClientRect().left, room = small.matches ? h.clientWidth : Math.max(h.clientWidth, innerWidth * .47 - left);
  let now = size; const fits = () => h.offsetHeight < now * 2.5 && h.scrollWidth <= h.clientWidth + 1, two = fits(); if (two && !(lang === 'tr' && small.matches && h.offsetHeight > size * 1.5)) return;
  h.style.cssText = 'white-space:nowrap;width:max-content'; const one = Math.floor(size * (room - 1) / h.offsetWidth * 10) / 10; if (lang === 'tr' && one >= size * (two ? .86 : .75)) { let s = one; do h.style.fontSize = `${s}px`; while (h.offsetWidth > room - 1 && (s -= .5) > 16); return; } // measured again, because some systems round the letters
  h.style.cssText = ''; if (two) return; h.style.cssText = `width:${room}px`; while (!fits() && now > 16) h.style.fontSize = `${now -= 1}px`;
}
const titles = () => { fit($('#lesson h2')); fit($('#storyTitle')); }; addEventListener('resize', titles); document.fonts.ready.then(titles);
function write(k) {
  const q = steps[step], box = $('#lesson'), t = say(k), [title, text] = lang === 'tr' ? t.steps[step - 1] ?? [] : [q.title, q.text];
  box.innerHTML = q.intro ? `${level(k.level)}<h2>${t.name}</h2><p>${t.use}</p><p class="aka">${needs[k.id][lang][1]}</p>${dial(k)}`
    : q.end ? `<h2>${w('done', t.name)}</h2><p>${w('compare')}</p>${dial(k)}<p class="proof">${t.proof}</p>`
    : `<h2>${title}</h2><p>${text}</p>`;
  titles(); $('#crumb').textContent = q.intro || q.end ? '' : t.name; $('#again').hidden = !!(q.intro || q.end);
}
// The step number rolls over like a counter, and the wheel of dots turns to its new place.
var counted = 0;
function count() {
  const el = $('#count'), q = steps[step], after = knots[now + 1], n = steps.length - 2, old = counted; counted = 0;
  if (now < 0) el.textContent = zone === 1 ? w('learn', say(knots[pick]).name) : w('start'); else if (q.intro) el.textContent = w('count', n); else if (q.end) el.textContent = after ? w('nextKnot', say(after).name) : w('last');
  else {
    counted = step; el.innerHTML = w('step', `<span class="roll"><b>${step}</b></span>`, n); if (!old || old === step || calm.matches) return;
    const roll = el.querySelector('.roll'), out = document.createElement('b'), d = step > old ? 1 : -1, how = { duration: 520, easing: 'cubic-bezier(.16, 1, .3, 1)' }; out.textContent = old; out.ariaHidden = 'true'; roll.append(out);
    roll.firstChild.animate([{ transform: `translateY(${d * 100}%)` }, { transform: 'none' }], how); out.animate([{ transform: 'none' }, { transform: `translateY(${d * -100}%)` }], how).onfinish = () => out.remove();
  }
}
function rail() {
  const el = $('#rail'), cover = now < 0; $('#prev').hidden = cover; el.classList.toggle('off', cover); count(); if (cover) { $('#again').hidden = true; return; }
  while (el.children.length - 1 < steps.length) { const dot = document.createElement('i'); dot.style.setProperty('--i', el.children.length - 1); el.append(dot); } while (el.children.length - 1 > steps.length) el.lastChild.remove();
  el.style.setProperty('--at', step); el.style.setProperty('--n', steps.length);
}
function hash(h) { const want = h ? '#' + h : ''; if (location.hash !== want) try { history.replaceState(null, '', want || location.pathname + location.search); } catch { /* the frame may refuse */ } }
const forward = () => now < 0 ? !zone ? toList() : zone === 1 ? pick < knots.length - 1 ? choose(pick + 1, true) : toStory() : 0 : step < steps.length - 1 ? open(now, step + 1) : open(now + 1 < knots.length ? now + 1 : -1);
const backward = () => now < 0 ? zone === 2 ? toList() : zone && pick ? choose(pick - 1, true) : (bound = false, glide(0)) : step > 0 ? open(now, step - 1) : now ? open(now - 1, -1) : open(-1);
function again() { const q = steps[step], p = steps[step - 1]; if (now < 0 || q.intro || q.end) return; const start = p.intro ? (q.frame !== undefined ? scene.place(q) : .02) : scene.place(p); if (!p.intro || q.frame === undefined) scene.at(start); scene.go({ ...q }); }
// Coming from the finished knot on the first screen, the first step starts with an empty hook.
async function open(i, s = 0, o) { const was = now === i ? step : -1; await openStep(i, s, o); if (now === i && i >= 0 && was === 0 && step === 1) again(); }

$('#next').onclick = () => now < 0 ? open(zone === 1 ? pick : 0) : forward(); $('#prev').onclick = backward; $('#again').onclick = again; $('#home').onclick = () => open(-1);
// A mouse chooses by pointing and opens with a click. A finger chooses with the first tap and opens with the second.
let soon = 0, finger = false; const list = $('#list'); addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; }, true);
list.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; $('#light').style.setProperty('--x', `${Math.round(Math.min(e.clientX - list.getBoundingClientRect().left, list.offsetWidth / 2))}px`); const b = e.target.closest('button'); clearTimeout(soon); if (b) soon = setTimeout(() => choose(+b.dataset.i), 70); });
list.addEventListener('pointerleave', () => clearTimeout(soon)); list.addEventListener('focusin', e => { if (e.target.matches('button:focus-visible')) choose(+e.target.dataset.i); });
list.onclick = e => { const b = e.target.closest('button'); if (!b) return; clearTimeout(soon); const i = +b.dataset.i; finger && i !== pick ? choose(i, true) : open(i); };
// The language switch, the story and the page about the strength tests.
$('#lang').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.lang === lang) return; speak(b.dataset.lang); if (now >= 0) write(knots[now]); boxes(); counted = 0; count(); };
const cover = $('#cover'), glide = top => cover.scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
const toList = () => { bound = true; glide($('#pick').offsetTop); $('#pickTitle').focus({ preventScroll: true }); }, toStory = () => { bound = false; glide($('#story').offsetTop); $('#storyTitle').focus({ preventScroll: true }); };
$('#toList').onclick = toList; $('#toStory').onclick = toStory; cover.addEventListener('scroll', look, { passive: true }); addEventListener('resize', mark); document.fonts.ready.then(mark);
const how = $('dialog');
document.addEventListener('click', e => { const b = e.target.closest('button.how'); if (!b) return; document.querySelectorAll('#tests .here').forEach(x => x.classList.remove('here')); how.style.setProperty('--tone', b.dataset.knot ? knots[now].ground : COVER); how.showModal(); how.scrollTop = 0; pull(); const row = b.dataset.knot && $('#test-' + b.dataset.knot); if (row) row.classList.add('here'); });
const pull = () => pullTest($('#pull'), { alone: w('alone'), knotted: w('knotted'), kg: n => w('kg', n) }, on => $('#result').classList.toggle('on', on), calm.matches);
$('#pullAgain').onclick = pull; how.onclose = stopPull;
$('#close').onclick = () => how.close(); how.onclick = e => { if (e.target === how) how.close(); };
addEventListener('keydown', e => {
  if (how.open) return; look(); if (e.key === 'Enter' && now < 0 && (zone === 1 || bound) && !e.target.closest('button, a')) { open(pick); return e.preventDefault(); }
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key;
  if (k === 'ArrowDown' || k === 'PageDown') forward(); else if (k === 'ArrowUp' || k === 'PageUp') backward();
  else if (k === 'ArrowRight') open(Math.min(knots.length - 1, now + 1)); else if (k === 'ArrowLeft') open(Math.max(-1, now - 1)); else if (k === 'Escape') open(-1); else if (k === 'r') again(); else return;
  e.preventDefault();
});
// One push of the wheel is one step, however long the trackpad keeps gliding.
let sum = 0, last = 0, rested = 0;
addEventListener('wheel', e => {
  const t = e.timeStamp; if (how.open) return; // when the push happened, not when a busy computer got to it
  if (now < 0 && cover.contains(e.target)) { last = t; rested = t + 500; return; } // over the words the wheel only scrolls, through the list and down to the story
  if (t - last > 160) sum = 0; last = t; if (t < rested) { if (t > rested - 350) rested = Math.max(rested, t + 120); return; }
  sum += e.deltaY; if (Math.abs(sum) > 40) { (sum > 0 ? forward : backward)(); sum = 0; rested = t + 700; }
}, { passive: true });
let grab = null; const canvas = $('#world');
canvas.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse' }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!grab) return; scene.drag(e.clientX - grab.x, grab.touch ? 0 : e.clientY - grab.y); grab.x = e.clientX; grab.y = e.clientY; });
canvas.addEventListener('pointerup', e => { if (!grab) return; const dx = e.clientX - grab.x0, dy = e.clientY - grab.y0; if (grab.touch && Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx) * 1.3) (dy < 0 ? forward : backward)(); grab = null; });
canvas.addEventListener('pointercancel', () => { grab = null; });
// On a phone the words lie over the knot of the first screen: a finger moving up scrolls, and one moving sideways turns the knot.
let held = null; cover.addEventListener('pointerdown', e => { held = small.matches && !zone && e.clientY < edge ? e.clientX : null; }); cover.addEventListener('pointermove', e => { if (held === null) return; scene.drag(e.clientX - held, 0); held = e.clientX; }); for (const end of ['pointerup', 'pointercancel', 'pointerleave']) cover.addEventListener(end, () => { held = null; });
for (const own of ['wheel', 'touchmove']) cover.addEventListener(own, () => { bound = false; }, { passive: true });
small.addEventListener('change', boxes); addEventListener('resize', boxes); document.fonts.ready.then(boxes);
addEventListener('hashchange', () => { const i = knots.findIndex(k => '#' + k.id === location.hash); if (i !== now) open(i); });

// Small name tags that follow the line.
const tags = { end: $('.end'), main: $('.main'), fold: $('.fold'), lead: $('.lead') };
function label(el, p, on, dx = 16, dy = -14) { el.classList.toggle('on', !!(on && p)); if (!on || !p) return; const [x, y] = scene.screen(p), w = el.offsetWidth; if (x < -9 || y < -9 || x > innerWidth + 9 || y > innerHeight + 9) return el.classList.remove('on'); el.style.transform = `translate(${Math.max(6, Math.min(innerWidth - w - (small.matches ? 32 : 6), x + dx))}px,${Math.max(66, Math.min(innerHeight - 30, y + dy))}px)`; }
function names() {
  const q = steps[step], k = knots[now], tip = scene.tips(), on = now >= 0 && q && !q.intro && !q.end, bight = tip.fold && !k?.id.startsWith('fg');
  label(tags.end, tip[0], on && !(bight && scene.T() < 1.5) && !(q.cut && !scene.moving()), tip[0]?.[0] < 0 && tip[0]?.[0] > -9 && !bight ? -86 : 16);
  label(tags.fold, tip.fold, on && bight && scene.T() < 1.98); const e = scene.eye; label(tags.main, k?.id === 'fg' ? [.3, e.y + e.h * .34, 0] : [k?.id === 'doubleuni' ? -.13 : 0, e.y + e.h * .36, 0], on && q.both, k?.id === 'doubleuni' ? -106 : 16);
  label(tags.lead, k?.id === 'doubleuni' ? [.13, -e.h * .36, 0] : [0, e.y - e.h * .3, 0], on && q.both && (k.id === 'fg' || k.id === 'doubleuni'), 20);
}
let prev = performance.now();
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - prev) / 1000); prev = t; if (!away) scene.frame(dt); names(); }
requestAnimationFrame(loop);
window.guide = { open, scene, get state() { return { now, step, n: steps.length, zone }; } };
speak(lang);
open(knots.findIndex(k => '#' + k.id === location.hash), 0, { jump: true });
