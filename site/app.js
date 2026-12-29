// Moves through the knots and their steps. Down goes forward, up goes back.
import { knots, sources } from './lessons.js';
import { ui, needs, tests, turkish } from './words.js';
import { pullTest, stopPull, storyLine } from './draw.js';
import { createScene } from './scene.js';
const $ = s => document.querySelector(s), COVER = '#ffd84d', STORY = '#93d3f2';
const scene = createScene($('#world')), files = {}, small = { get matches() { return innerWidth <= innerHeight; } }; // upright, the same question as in style.css. Safari's matchMedia can still give the old answer while a phone turns
const fetchKnot = id => files[id] ??= fetch(`knots/${id}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).catch(e => { delete files[id]; throw e; }), readKnot = async id => { const f = await fetchKnot(id); return typeof f === 'string' ? JSON.parse(f) : f; }; // fetched early as plain text, and only worked out when it is shown

// The language: the one this visitor chose with the switch, or else the phone's or computer's own: Turkish if that comes first, English for everybody else.
let lang = /^tr\b/i.test(navigator.languages?.[0] ?? navigator.language) ? 'tr' : 'en'; try { const chosen = localStorage.getItem('language') ?? (localStorage.getItem('lang') === 'tr' ? 'tr' : null); if (chosen) lang = chosen === 'tr' ? 'tr' : 'en'; } catch { /* storage may be off */ }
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
  lang = to; document.documentElement.lang = to; document.title = w('title');
  document.querySelectorAll('[data-w]').forEach(e => { e.textContent = w(e.dataset.w); }); document.querySelectorAll('[data-a]').forEach(e => e.setAttribute('aria-label', w(e.dataset.a)));
  document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === to));
  let i = 0; $('h1').innerHTML = w('h1').map(line => line.split(' ').map(x => `<span style="--i:${i++}">${x}</span>`).join(' ')).join(' <br>'); // always two lines
  $('#list').innerHTML = '<i id="light"></i>' + knots.map((k, i) => { const [need, aka] = needs[k.id][to]; return `<button type="button" id="pick-${k.id}" data-i="${i}" style="--i:${i}"><b>${need}</b><span class="more"><span><strong>${say(k).name}</strong><span>${aka}</span><span class="facts">${level(k.level)}<span>${(k.guess ? '~' : '') + range(k)} ${w('short')}</span></span></span></span></button>`; }).join(''); shade = glow = ''; mark(); if (!$('#motion').hidden) park(parked); // the light is new too, so it needs its colour again
  $('#storyText').innerHTML = w('storyText').map(t => `<p>${t}</p>`).join('');
  const row = k => `<li id="test-${k.id}"><b>${say(k).name}<em>${w('here')}</em></b>${bar(k)}<strong>${(k.guess ? '~' : '') + range(k)}</strong><p>${tests[k.id][to]}<span>${tests[k.id].from.map(s => `<a href="${sources[s][1]}" target="_blank" rel="noopener">${sources[s][0]}</a>`).join('')}</span></p></li>`, joins = k => k.id === 'doubleuni' || k.id === 'fg';
  $('#tests').innerHTML = `<h3>${w('hooks')}</h3><ul>${knots.filter(k => !joins(k)).map(row).join('')}</ul><h3>${w('joins')}</h3><ul>${knots.filter(joins).map(row).join('')}</ul>`; $('#also').href = sources.steps[1]; drawStory();
}

// The line beside the story is measured from the paragraphs, and drawn when the story comes into view.
function drawStory() { const box = $('#story'); if (!box.offsetHeight) return; const link = box.querySelector('a'); storyLine($('#storyLine'), [...$('#storyText').children].map(p => p.offsetTop + 12), link.offsetTop + 22); }
new IntersectionObserver(([e], me) => { if (e.isIntersecting) { $('#story').classList.add('in'); me.disconnect(); } }, { threshold: .2 }).observe($('#story')); // once, so that nothing moves again on the way back
document.fonts.ready.then(drawStory);

// The welcome screen has three parts: the hello, the list and the story. In the list one knot is always chosen.
// It opens to say what it is, and the knot on the right and the colour follow it.
var pick = 0, loaded = '', calling = 0, zone = 0, bound = false, edge = 0, away = false; // bound: on the way to the list, away: the knot has left the screen
function mark() {
  const list = $('#list'), rows = [...list.querySelectorAll('button')]; rows.forEach((b, i) => b.setAttribute('aria-current', i === pick)); if (!list.offsetHeight) return;
  const row = rows[pick], head = row.firstChild.offsetHeight; const light = $('#light').style; light.height = `${head + row.querySelector('.more > span').scrollHeight}px`; light.transform = `translateY(${pick * head}px)`;
}
// On a phone the welcome screen is an ordinary page that the browser itself scrolls, so pulling down reloads it and its bars can hide. Elsewhere the words scroll in a box beside the knot.
const scroller = () => small.matches ? document.scrollingElement : cover, view = () => small.matches ? scene.size().h : cover.clientHeight;
// On a phone the knot belongs to the first screen, so it lives inside the page there and scrolls with the words. In a lesson it goes back behind everything.
// Once it has left the screen it rests, and stays at rest until somebody starts it again with a touch or its button.
var parked = false, redraw = -1; // redraw: one more picture of a resting knot, after this many seconds
function slide() {
  const world = $('#world'), inside = small.matches && now < 0; if (inside !== (world.parentNode === cover)) (inside ? cover : document.body).prepend(world);
  const y = inside ? scroller().scrollTop : 0, was = away; away = y > edge + 20; document.body.classList.toggle('slid', y > 6);
  if (away && !parked && !calm.matches) park(true); else if (!inside && parked) park(false); if (was && !away) redraw = Math.max(redraw, 0);
}
function park(on) { parked = on; const b = $('#motion'); if (on) b.hidden = false; b.classList.toggle('on', !on); b.setAttribute('aria-label', w(on ? 'play' : 'pause')); }
// The part of the page at the top of the window, and how far into it: a share of the part, or pixels in the story. A phone that is turned stays there.
// Safari reports a scroll to the top before it reports the turn, so while the window has a new shape, and until the place is found again, nothing is remembered.
var spot = [0, 0], turning = 0, turns = 0, wide = innerWidth, tall = small.matches;
const parts = () => [0, $('#pick').offsetTop, $('#story').offsetTop];
function remember() { if (innerWidth !== wide || small.matches !== tall || turning) return; const at = scroller().scrollTop, p = parts(), part = p.findLastIndex(v => v <= at + 1); spot = [part, part < 2 ? (at - p[part]) / (p[part + 1] - p[part]) : at - p[2]]; }
function stay() { if (now >= 0) return; const p = parts(), [part, far] = spot; scroller().scrollTop = p[part] + (part < 2 ? far * (p[part + 1] - p[part]) : far); look(); }
function look() { slide(); if (now >= 0) return; remember(); const y = scroller().scrollTop + view() / 2, z = $('#story').offsetTop <= y ? 2 : $('#pick').offsetTop <= y ? 1 : 0; if (z === 1) bound = false; if (z === zone) return; zone = z; count(); }
// Keys and taps can choose a row that is still hidden behind the lower edge.
function reveal() { const head = $('#list b').offsetHeight, top = $('#list').offsetTop + pick * head, low = top + parseFloat($('#light').style.height) + 130 - (small.matches ? innerHeight : cover.clientHeight), y = scroller().scrollTop; if (low > y) glide(low); else if (top - 120 < y) glide(Math.max($('#pick').offsetTop, top - 120)); }
async function choose(i, show) {
  if (i === pick || !knots[i]) return; pick = i; mark(); count(); ground(knots[i].ground); if (show) reveal(); const id = ++calling, k = knots[i]; if (away) return; const raw = await readKnot(k.id).catch(() => 0); if (!raw || id !== calling || now >= 0) return;
  scene.load(k, raw); loaded = k.id; steps = build(k, raw.marks); step = 0; if (!calm.matches) scene.at(1.4); scene.go({ ...steps[0], slow: 1.2 });
}

var now = -1, step = 0, steps = [], ticket = 0, shown = '';
const CLOSE = { clinch: [.5, 4.6], palomar: [.6, 4.8], uni: [.6, 4.8], surgeon: [-.4, 6.2, 0, .5], snell: [-1, 5.2], doubleuni: [0, 5], fg: [.2, 5.4] };
function build(k, m) {
  const view = CLOSE[k.id], done = { at: 2, cut: true, spin: true, view };
  const list = k.steps(m), dip = list.findIndex(q => q.wet);
  return [{ ...done, intro: true }, ...list.map((q, n) => ({ ...q, damp: n >= dip })), { ...done, end: true }];
}
// The colour behind everything. Between two knots it melts from one into the other. On the welcome screen it follows the scroll position,
// so it changes with the page. It is mixed in OKLab, where the colours in between stay clean.
const lab = hex => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), [l, m, s] = [.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b, .0883024619 * r + .2817188376 * g + .6299787005 * b].map(Math.cbrt); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const rgb = ([L, a, b]) => { const [l, m, s] = [L + .3963377774 * a + .2158037573 * b, L - .1055613458 * a - .0638541728 * b, L - .0894841775 * a - 1.291485548 * b].map(v => v ** 3); return `rgb(${[4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => Math.round(255 * Math.min(1, Math.max(0, v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)))).join(' ')})`; };
// Halfway between two opposite colours, such as peach and blue, lies a dirty grey. What a mix loses in colour it gets back as light and as a soft tint:
// the one it is closest to, or the lilac of an evening sky if it has none of its own.
const blend = (a, b, u) => { const c = a.map((v, i) => v + (b[i] - v) * u), full = ([, x, y]) => Math.hypot(x, y), lost = Math.max(0, full(a) + (full(b) - full(a)) * u - full(c)); if (!lost) return c;
  const x = (a[1] + b[1]) / 2, y = (a[2] + b[2]) / 2, own = Math.hypot(x, y), s = smooth((own - .015) / .03); c[0] = Math.min(Math.max(.95, a[0], b[0]), c[0] + .9 * lost); c[1] += lost * .6 * (own ? x / own * s : 0) + lost * .6 * .72 * (1 - s); c[2] += lost * .6 * (own ? y / own * s : 0) - lost * .6 * .69 * (1 - s); return c; }, smooth = u => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); }, MELT = 900, HELLO = lab(COVER), TALE = lab(STORY);
const edges = [$('header'), $('nav'), $('#lesson')], sky = $('#sky').style, floor = $('#floor').style, tint = $('meta[name=theme-color]'); let floored = '', glow = '', barred = 0;
var from = HELLO, to = HELLO, base = HELLO, painted = HELLO, since = -MELT, shade = '', rest = 0, seen = 0, tide = [{ at: 0, v: 0 }, { at: 0, v: 0 }]; // tide: how far the list's and the story's colour have come in
// The colour follows the page like something on a soft spring: right behind a slow finger, but never faster than the eye likes when the page jumps.
function follow(p, goal, dt) { const w = 8, d = p.at - goal, k = (p.v + w * d) * dt, e = Math.exp(-w * dt); p.at = goal + (d + k) * e; p.v = (p.v - w * k) * e; if (calm.matches || Math.abs(p.at - goal) + Math.abs(p.v) < .002) { p.at = goal; p.v = 0; } return p.at; }
// How a new colour arrives. The first one is what everybody sees: change the order to change that. The others can be tried by adding ?color=tide or
// ?color=ripple to the address. Melt turns the whole ground, a tide rises from below, and a ripple spreads from the place that was touched.
const WAYS = ['melt', 'tide', 'ripple'], way = WAYS.find(x => x === new URLSearchParams(location.search).get('color')) ?? WAYS[0], WAVE = 1000, SOFT = [1, .9, .65, .35, .1, 0];
let under = HELLO, waves = [], mix = c => c, touch = [innerWidth / 2, innerHeight / 2]; if (way !== 'melt') document.body.classList.add('waves');
for (const e of ['pointerdown', 'pointermove']) addEventListener(e, e => { touch = [e.clientX, e.clientY]; }, { passive: true, capture: true }); addEventListener('keydown', () => { touch = [innerWidth / 2, innerHeight / 2]; }, true);
function ground(c) { const next = lab(c); if (next.every((v, i) => v === to[i]) && now < 0) return;
  if (now >= 0) { under = mix(under); waves.forEach(v => { v.to = mix(v.to); }); mix = c => c; } if (way === 'melt' || calm.matches) { under = next; waves = []; } else waves.push({ to: next, since: performance.now(), at: touch });
  from = now < 0 ? base : painted; to = next; since = performance.now(); }
function paint(t) {
  base = blend(from, to, calm.matches ? 1 : smooth((t - since) / MELT)); let c = base, sun = to === HELLO || to.every((v, i) => v === HELLO[i]);
  const dt = Math.min(.05, (t - seen) / 1000); seen = t; /* a late frame doesn't make the colour skip ahead */ if (now >= 0) { tide[0] = { at: 1, v: 0 }; tide[1] = { at: 0, v: 0 }; } // a lesson always goes back to the list
  else { const y = scroller().scrollTop, H = view(), near = e => smooth((y - e.offsetTop) / (H * .7) + 1), a = follow(tide[0], near($('#pick')), dt), b = follow(tide[1], near($('#story')), dt); mix = c => blend(blend(HELLO, c, a), TALE, b); c = mix(base); sun = b < .5 && (a < .5 || sun); }
  painted = c; const all = way === 'melt' ? '' : wash(t), css = rgb(way === 'melt' ? c : mix(under)); if (!away && floored !== css) floor.setProperty('--ground', floored = css); if (css + all === shade) return; shade = css + all;
  // Only the few parts that show the colour are told about it. Through the body, every element on the page would be worked out again on every frame.
  sky.backgroundColor = css; for (const e of edges) e.style.setProperty('--ground', css);
  // The light behind the chosen row has the row's own colour, only deeper. On the way to the story it fades, which costs a phone nothing. A new colour on every frame would mean drawing the list again and again.
  const light = $('#light').style, deep = rgb([base[0] - .075, base[1] * 1.5, base[2] * 1.5]).slice(4, -1); if (deep !== glow) light.setProperty('--deep', glow = deep); light.opacity = now < 0 ? (1 - smooth(tide[1].at * 1.6)).toFixed(2) : 1;
  // The logo's loop is blue and red on yellow, and white and blue on every other colour, where red would fade.
  const s = $('#brand').style; s.setProperty('--from', sun ? 'var(--blue)' : 'var(--white)'); s.setProperty('--onto', sun ? 'var(--red)' : 'var(--blue)');
  // The browser's own bars change along with the page, ten times a second. What shows when the page is pulled follows once the colour rests.
  if (t - barred > 100) { barred = t; tint.content = css; } clearTimeout(rest); rest = setTimeout(() => { tint.content = css; rest = setTimeout(() => { document.body.style.backgroundColor = css; }, 200); }, 100);
}
// The tide's and the ripple's layers, the newest on top. On phones the soft edges of the header, the words and the buttons show the same picture, shifted to where they are.
function wash(t) {
  const done = waves.findLastIndex(v => t - v.since >= WAVE); if (done >= 0) { under = waves[done].to; waves.splice(0, done + 1); }
  const css = waves.map(v => { const p = smooth((t - v.since) / WAVE), c = rgb(mix(v.to)).slice(4, -1), [x, y] = v.at, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), full = way === 'tide' ? innerHeight : far, edge = full * .6, at = p * (full + edge) - edge;
    const stops = SOFT.map((a, i) => `rgb(${c} / ${a}) ${Math.round(at + edge * i / 5)}px`).join(); return way === 'tide' ? `linear-gradient(to top, ${stops})` : `radial-gradient(circle at ${Math.round(x)}px ${Math.round(y)}px, ${stops})`; }).reverse().join() || 'none';
  sky.backgroundImage = css; for (const e of edges) e.style.setProperty('--wash', css); if (small.matches && waves.length) for (const [q, x, y] of [['header', 0, 20], ['nav', 20, 46], ['#lesson', 20, 56]]) { const r = $(q).getBoundingClientRect(); $(q).style.setProperty('--wash-at', `${x - r.left}px ${y - r.top}px`); } return css;
}
function boxes() {
  redraw = 1; const first = now < 0; if (small.matches) { // on a phone the knot gets all the room above the words
    const H = scene.size().h, hello = $('h1').getBoundingClientRect().top - cover.getBoundingClientRect().top - 14, end = Math.round(first ? hello : $('#lesson').offsetTop + 6), top = first ? 40 : 64; edge = end; if (first) cover.style.setProperty('--edge', `${end}px`); slide();
    return scene.setBox({ x: first && hello < H * .4 ? .63 : .5, y: (top + end) / 2 / H, w: .96, h: Math.max(.16, (end - top) / H) }, first ? end : 0);
  }
  slide(); scene.setBox({ x: first ? .77 : .68, y: .5, w: first ? .4 : .56, h: .92 });
}
async function openStep(i, s = 0, { jump = false } = {}) {
  const id = ++ticket, cover = i < 0, k = knots[cover ? pick : i]; let raw; if (!cover) pick = i;
  try { raw = await readKnot(k.id); } catch { if (id === ticket) { document.body.classList.remove('cover'); $('#lesson').hidden = false; $('#lesson').innerHTML = `<h2>${w('failed')}</h2><p>${w('retry')}</p>`; } return; }
  if (id !== ticket) return; const same = now === i && steps.length;
  if (!same) { if (loaded !== k.id) { scene.load(k, raw); loaded = k.id; } const home = cover && now >= 0; steps = build(k, raw.marks); steps.forEach((q, n) => { if (q.at === undefined && q.frame === undefined || q.at === null) { let p = n - 1; q.at = scene.place(steps[p]); } }); now = i; document.body.classList.toggle('cover', cover); if (home) { scroller().scrollTop = $('#pick').offsetTop; look(); } ground(k.ground); }
  const back = same && s < step; step = Math.max(0, Math.min(s < 0 ? steps.length + s : s, steps.length - 1));
  document.body.classList.toggle('cover', cover); if (cover) { titles(); drawStory(); mark(); } $('#lesson').hidden = cover; const hid = away; boxes(); if (hid && !cover && !calm.matches) $('#world').animate([{ opacity: 0, transform: 'translateY(-40px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16, 1, .3, 1)' });
  scene.go(steps[step], { jump: jump || !same, back }); if (!cover) { write(k); boxes(); } rail(); hash(cover ? '' : k.id); ahead(cover ? knots : knots.slice(i + 1, i + 2));
}
// The next knots are fetched one after the other, so a phone is never busy with all of them while somebody scrolls.
async function ahead(list) { const id = ticket; for (const k of list) { if (id !== ticket) return; if (!files[k.id]) { await new Promise(r => setTimeout(r, 250)); await fetchKnot(k.id).catch(() => {}); } } }
// No title ever takes a third line. A title that would gets smaller: in Turkish a little, if that brings it onto one line, and otherwise only as much as two lines need.
function fit(h) {
  if (!h?.offsetHeight) return; h.style.cssText = ''; const size = parseFloat(getComputedStyle(h).fontSize), left = h.getBoundingClientRect().left, room = small.matches ? h.clientWidth : Math.max(h.clientWidth, innerWidth * .47 - left);
  let now = size; const fits = () => h.offsetHeight < now * 2.5 && h.scrollWidth <= h.clientWidth + 1, two = fits(); if (two && !(lang === 'tr' && small.matches && h.offsetHeight > size * 1.5)) return;
  h.style.cssText = 'white-space:nowrap;width:max-content'; const one = Math.floor(size * (room - 1) / h.offsetWidth * 10) / 10; if (lang === 'tr' && one >= size * (two ? .86 : .75)) { let s = one; do h.style.fontSize = `${s}px`; while (h.offsetWidth > room - 1 && (s -= .5) > 16); return; } // measured again, because some systems round the letters
  h.style.cssText = ''; if (two) return; h.style.cssText = `width:${room}px`; while (!fits() && now > 16) h.style.fontSize = `${now -= 1}px`;
}
// The big title and the rows of the list never run over the edge, also with a bigger text size or if a browser translates the page anyway.
function hold(boxes, room) { boxes.forEach(e => { e.style.fontSize = ''; }); const size = parseFloat(getComputedStyle(boxes[0]).fontSize), over = Math.max(...boxes.map(e => { const r = document.createRange(); r.selectNodeContents(e); return Math.max(e.scrollWidth, r.getBoundingClientRect().width) / room(e); })); if (over > 1) boxes.forEach(e => { e.style.fontSize = `${Math.floor(size / over * 10) / 10}px`; }); }
const titles = () => { fit($('#lesson h2')); fit($('#storyTitle')); if (!cover.offsetHeight) return; hold([$('h1')], e => e.clientWidth); hold([...document.querySelectorAll('#list b')], e => e.clientWidth); };
let retitled = 0; const words = new MutationObserver(() => { cancelAnimationFrame(retitled); retitled = requestAnimationFrame(titles); }); for (const q of ['h1', '#list', '#lesson', '#storyTitle']) words.observe($(q), { childList: true, characterData: true, subtree: true }); document.fonts.ready.then(titles);
function write(k) {
  const q = steps[step], box = $('#lesson'), t = say(k), [title, text] = lang === 'tr' ? t.steps[step - 1] ?? [] : [q.title, q.text];
  box.innerHTML = q.intro ? `${level(k.level)}<h2>${t.name}</h2><p>${t.use}</p><p class="aka">${needs[k.id][lang][1]}</p>${dial(k)}`
    : q.end ? `<h2>${w('done', t.name)}</h2><p>${w('compare')}</p>${dial(k)}<p class="proof">${t.proof}</p>`
    : `<h2>${title}</h2><p>${text}</p>`;
  titles(); $('#crumb').textContent = t.name; $('#again').hidden = !!(q.intro || q.end);
}
// The step number rolls over like a counter, and the wheel of dots turns to its new place.
var counted = 0;
function count() {
  const el = $('#count'), q = steps[step], after = knots[now + 1], n = steps.length - 2, old = counted; counted = 0;
  if (now < 0) { const to = zone === 1 ? w('learn', say(knots[pick]).name) : w('start'); if (el.textContent === to) return; el.textContent = to; if (!calm.matches) el.animate([{ opacity: 0 }, { opacity: 1 }], 350); } else if (q.intro) el.textContent = w('count', n); else if (q.end) el.textContent = after ? w('nextKnot', say(after).name) : w('last');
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
$('#lang').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.lang === lang) return; speak(b.dataset.lang); try { localStorage.setItem('language', lang); } catch { /* storage may be off */ } titles(); if (now >= 0) write(knots[now]); boxes(); counted = 0; count(); };
const cover = $('#cover'), glide = top => scroller().scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
const toList = () => { bound = true; glide($('#pick').offsetTop); $('#pickTitle').focus({ preventScroll: true }); }, toStory = () => { bound = false; glide($('#story').offsetTop); $('#storyTitle').focus({ preventScroll: true }); };
$('#toList').onclick = toList; $('#toStory').onclick = toStory; for (const s of [cover, window]) s.addEventListener('scroll', look, { passive: true }); document.fonts.ready.then(mark);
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
  if (now < 0 && (small.matches || cover.contains(e.target))) { last = t; rested = t + 500; return; } // over the words the wheel only scrolls, through the list and down to the story
  if (t - last > 160) sum = 0; last = t; if (t < rested) { if (t > rested - 350) rested = Math.max(rested, t + 120); return; }
  sum += e.deltaY; if (Math.abs(sum) > 40) { (sum > 0 ? forward : backward)(); sum = 0; rested = t + 700; }
}, { passive: true });
let grab = null; const canvas = $('#world');
canvas.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: e.pointerType !== 'mouse' }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!grab) return; if (parked && Math.abs(e.clientX - grab.x0) > 6) park(false); scene.drag(e.clientX - grab.x, grab.touch ? 0 : e.clientY - grab.y); grab.x = e.clientX; grab.y = e.clientY; });
canvas.addEventListener('pointerup', e => { if (!grab) return; const dx = e.clientX - grab.x0, dy = e.clientY - grab.y0; if (now < 0 && small.matches) { if (parked && Math.hypot(dx, dy) < 10) park(false); } else if (grab.touch && Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx) * 1.3) (dy < 0 ? forward : backward)(); grab = null; });
canvas.addEventListener('pointercancel', () => { grab = null; });
for (const own of ['wheel', 'touchmove']) cover.addEventListener(own, () => { bound = false; }, { passive: true });
$('#motion').onclick = () => park(!parked);
// A phone's browser hides and shows its bars while the page scrolls. That changes only the height of the window, and must not touch the page.
const fitAll = () => { scene.resize(); titles(); drawStory(); mark(); boxes(); };
addEventListener('resize', () => { const bars = small.matches && tall && innerWidth === wide, turned = tall !== small.matches || small.matches; const turn = !bars && turned ? turning = ++turns : 0; wide = innerWidth; tall = small.matches; if (!bars) { fitAll(); if (turned) { stay(); requestAnimationFrame(() => { if (turning === turn) stay(); }); setTimeout(() => { if (turning === turn) { stay(); turning = 0; } }, 250); } } else if (now >= 0) boxes(); });
for (const own of ['touchstart', 'wheel', 'keydown']) addEventListener(own, () => { turning = 0; }, { passive: true, capture: true }); // whoever scrolls already is in charge
document.fonts.ready.then(boxes); document.addEventListener('visibilitychange', () => { redraw = Math.max(redraw, 0); }); canvas.addEventListener('webglcontextrestored', () => { redraw = 1; });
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
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - prev) / 1000); prev = t; if (steps.length) paint(performance.now()); if (!away && (!parked || redraw >= 0)) { scene.frame(parked ? redraw : dt); redraw = -1; } names(); }
requestAnimationFrame(loop);
window.guide = { open, scene, get scroller() { return scroller(); }, get state() { return { now, step, n: steps.length, zone, parked }; } };
speak(lang);
open(knots.findIndex(k => '#' + k.id === location.hash), 0, { jump: true });
