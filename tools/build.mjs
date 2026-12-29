// Prepares every knot and writes site/knots/<name>.json. Run: node tools/build.mjs [knot]
import { writeFileSync, mkdirSync } from 'node:fs';
import { R, add, sub, len, unit, cross, dot, lerp, smooth, curve, resample, lengths, helix, tighten, determinant } from './rope.mjs';
const PI = Math.PI, only = process.argv[2], data = {};
const N = p => Math.round(lengths(p).at(-1) / .075);
const nearest = (p, q) => p.reduce((b, r, i) => len(sub(r, q)) < len(sub(p[b], q)) ? i : b, 0) / (p.length - 1);
const pick = (f, n) => Array.from({ length: n }, (_, i) => f[Math.round(i * (f.length - 1) / (n - 1))]).map((q, i) => i ? calmed(q) : q);
// Takes the small tremble of the solver out of a finished frame.
const calmed = f => f.map(p => { let q = p; for (let k = 0; k < 4; k++) q = q.map((v, i) => i && i < q.length - 1 ? v.map((x, a) => x * .5 + (q[i - 1][a] + q[i + 1][a]) * .25) : v); return q; });
const keep = p => p.flatMap(q => q.map(v => Math.round(v * 1000)));
function save(name, ropes, frames, marks, extra = {}) { data[name] = { grow: ropes.map(keep), frames: frames.map(f => f.map(keep)), marks, ...extra }; }

const knots = {
  clinch() {
    const c = [[0, 7, 0], [0, 4, 0], [0, 1.2, 0], [0, .55, .2], [0, .05, .16], [0, -.04, -.12], [.03, .3, -.34], [.12, .8, -.42], ...helix(0, 0, .46, 1.25, 3.3, -PI / 2, 5), [.55, 3.75, -.5], [1.25, 3.7, -.3], [1.6, 2.7, 0], [1.4, 1.3, 0], [.8, .72, -.08], [.05, .62, -.12], [-.65, .75, .05], [-.85, 1.15, .6], [-.2, 1.5, .95], [.55, 1.75, .75], [1.0, 2.05, .1], [1.25, 2.3, -.6], [1.9, 2.7, -1.3]];
    let p = curve(c); p = resample(p, N(p)); const gate = nearest(p, [0, 1.2, 0]) * (p.length - 1);
    const t = tighten([{ p, fixed: (i) => i <= gate || i === p.length - 1 }]);
    save('clinch', [p], pick(t.frames, 28), { eye: nearest(p, [.12, .8, -.42]), wraps: nearest(p, [.55, 3.75, -.5]), small: nearest(p, [-.65, .75, .05]), big: 1 }); return t.info;
  },
  uni() {
    const c = [[0, 7, 0], [0, 4, 0], [0, 1.2, 0], [0, .55, .2], [0, .05, .16], [0, -.04, -.12], [.06, .3, -.34], [.22, .8, -.2], [.26, 1.6, 0], [.26, 3.4, 0], [.45, 4.2, 0], [1.05, 4.55, 0], [1.75, 4.1, 0], [1.9, 2.8, 0], [1.6, 1.6, .1], ...helix(.13, 0, .52, 1.25, 3.2, .35, 5.35), [-.9, 3.6, -.45], [-2.3, 3.9, -.3]];
    let p = curve(c); p = resample(p, N(p)); const gate = nearest(p, [0, 1.2, 0]) * (p.length - 1), lo = nearest(p, [1.6, 1.6, .1]) * (p.length - 1), hi = nearest(p, [-.9, 3.6, -.45]) * (p.length - 1);
    // First the turns close where they are; then a moving floor lets the knot travel down to the eye.
    const slide = 290, floor = f => Math.max(.45, 1.5 - Math.max(0, f - slide) * .01);
    const t = tighten([{ p, fixed: i => i <= gate || i === p.length - 1 }], { rate: .0028, busy: 470, maxSteps: 500, take: (q, i, f) => f > slide && i > gate && i < lo && q[1] > .1 && q[1] < floor(f) + .5, pull: (X, f) => { const y = floor(f); for (let i = Math.round(lo); i < hi; i++) { if (X[i][1] < y) X[i][1] += Math.min(.02, y - X[i][1]); else if (f > slide && X[i][1] > y + 1.4) X[i][1] -= .012; } } });
    save('uni', [p], pick(t.frames, 40), { eye: nearest(p, [.26, 3.4, 0]), loop: lo / (p.length - 1), wraps: 1 }); return t.info;
  },
  snell() {
    const c = [[0, 7, .0], [0, 3, 0], [0, 1.2, .1], [0, .5, .3], [0, .08, .14], [0, -.12, -.16], [0, -.5, -.24], [0, -1.5, -.22], [0, -2.1, -.24], [-.3, -2.75, -.3], [-.95, -2.95, -.2], [-1.6, -2.4, 0], [-1.65, -1.3, 0], [-1.25, -.7, .1], ...helix(0, -.1, .47, -.72, -2.0, PI * .85, 5.9, -1), [-1.0, -2.2, .7], [-2.3, -2.1, .8]];
    let p = curve(c); p = resample(p, N(p)); const gate = nearest(p, [0, 1.2, .1]) * (p.length - 1);
    const t = tighten([{ p, fixed: i => i <= gate || i === p.length - 1 }], { shank: true });
    save('snell', [p], pick(t.frames, 28), { eye: nearest(p, [0, -2.1, -.24]), loop: nearest(p, [-1.25, -.7, .1]), wraps: 1 }); return t.info;
  },
  doubleuni() {
    const c = [[-.13, 8, 0], [-.13, 3, 0], [-.13, 0, 0], [-.13, -3.2, 0], [-.35, -3.9, 0], [-.95, -4.2, 0], [-1.65, -3.7, 0], [-1.75, -2.2, 0], [-1.45, -1.0, .1], ...helix(0, 0, .55, -.75, -2.75, PI * .9, 4.3, -1), [-.95, -3.1, -.8], [-2.2, -3.2, -1]];
    let p = curve(c); p = resample(p, N(p)); const q = p.map(([x, y, z]) => [-x, -y, z]);
    const t = tighten([p, q].map(r => ({ p: r, fixed: i => i === 0 || i === r.length - 1 })), { eye: false, stop: .06, busy: 420, maxSteps: 480, pull: (X, f) => { // the two knots travel towards each other
      const n = p.length, lo = Math.round(n * .48), hi = Math.round(n * .87), y = Math.min(.1, -2.7 + Math.max(0, f - 120) * .011);
      for (let i = lo; i < hi; i++) { const a = X[i], b = X[i + n]; if (a[1] < y - 1.1) a[1] += Math.min(.014, y - 1.1 - a[1]); if (b[1] > -y + 1.1) b[1] -= Math.min(.014, b[1] + y - 1.1); }
    } });
    save('doubleuni', [p, q], pick(t.frames, 34), { over: nearest(p, [-.13, -3.2, 0]), loop: nearest(p, [-1.45, -1.0, .1]), wraps: 1 }); return t.info;
  },
  // Knots tied with a doubled line: a centre path, two strands beside it, and the bend that joins them.
  palomar() {
    const c = [[0, 7, 0], [0, 4, 0], [0, 1.6, .05], [0, .62, .32], [0, .05, .16], [0, -.06, -.14], [.1, .35, -.42], [.55, 1.0, -.4], [1.15, 1.9, -.1], [1.05, 2.75, .45], [.2, 3.05, .75], [-.75, 2.8, .5], [-1.05, 2.2, -.2], [-.55, 1.75, -.75], [.1, 1.65, -.75], [.55, 1.6, -.1], [.6, 1.35, .7], [.45, .8, 1.2], [.35, .1, 1.45]];
    const D = strands(c, [1, 0, 0]);
    // The bend opens, travels under the hook, and comes up behind it.
    const pose = u => { // u 0..1
      const a = u * PI, w = .2 + 1.75 * smooth(u * 3), wEnd = w - .85 * smooth((u - .72) / .28), y = u < .4 ? lerp([.1], [-4.1], smooth(u / .4))[0] : u < .55 ? -4.1 - .1 * Math.sin((u - .4) / .15 * PI) : lerp([-4.1], [.62], smooth((u - .55) / .45))[0], z = u < .3 ? 1.45 : lerp([1.45], [u > .72 ? -1.45 + .4 * smooth((u - .72) / .28) : -1.45], smooth((u - .3) / .25))[0], cx = .35 + .25 * smooth(u * 3) - .45 * smooth((u - .7) / .3); return { w: wEnd, y, z, cx };
    };
    const n = 560, full = u => { const s = pose(u), k = D.P.findIndex((q, i) => i > D.P.length * .8 && q[1] < 1.25 && q[2] > .7), A = D.a.slice(0, k), B = D.b.slice(0, k), e = [A.at(-1), B.at(-1)], left = e[0][0] < e[1][0] ? 0 : 1;
      const m = [(e[0][0] + e[1][0]) / 2, e[0][1], e[0][2]], arc = Array.from({ length: 25 }, (_, i) => { const a = PI * i / 24, side = left ? Math.cos(a) : -Math.cos(a), f = Math.sin(a); const far = [s.cx, s.y, s.z], h = lerp(m, far, .55 + .45 * f); return [h[0] + side * s.w, h[1] - (u > .55 ? 0 : .0), h[2]]; });
      const raw = curve([A.at(-9), A.at(-1), ...arc, B.at(-1), B.at(-9)], 12); return resample([...A.slice(0, -9), ...raw, ...B.slice(0, -9).reverse()], n); };
    const over = Array.from({ length: 26 }, (_, i) => full(i / 25)), p = over.at(-1);
    const t = tighten([{ p, fixed: i => i < 70 || i > n - 70 }], { rate: .002 });
    const s = lengths(D.P), at = q => nearest(resample(D.P, 600), q);
    save('palomar', [D.P, D.n], [...over.map(f => [f]), ...pick(t.frames, 28)], { bight: 1, eye: at([.55, 1.0, -.4]), over: at([-1.05, 2.2, -.2]), through: 1, passed: 25 }); return { ...t.info, centre: determinant(D.P) };
  },
  surgeon() {
    const r = 1.05, circ = (a, h = 0, z = 0) => [r + (r + h) * Math.cos(a), 1 + (r + h) * Math.sin(a), z], g = PI / 180;
    const make = dir => { const c = [[0, 7, 0], [0, 4, 0], [0, 2.4, 0]]; for (let a = 180; a <= 460; a += 20) c.push(circ(a * g, 0, .45 * smooth((a - 330) / 110)));
      const turns = 2, k = turns * 9; for (let i = 0; i <= k; i++) { const u = i / k, a = (492 + u * 118) * g, f = PI / 2 + dir * u * turns * 2 * PI; c.push(circ(a, .5 * Math.cos(f), .5 * Math.sin(f))); }
      c.push([.95, -1.0, .5], [.75, -1.9, .3], [.7, -3.1, .1]); return c; };
    let c = make(1); if (determinant(curve(c)) !== 5) c = make(-1);
    const D = strands(c, [1, 0, 0]), n = 520, close = w => { const k = D.P.length - 34, A = D.a.slice(0, k), B = D.b.slice(0, k), s = A.at(-1)[0] < B.at(-1)[0] ? -1 : 1, m = lerp(A.at(-1), B.at(-1), .5), arc = Array.from({ length: 17 }, (_, i) => { const a = PI * i / 16; return [m[0] + s * Math.cos(a) * w, m[1] - .9 - Math.sin(a) * 1.0, m[2]]; }); return resample([...A.slice(0, -6), ...curve([A.at(-6), A.at(-1), ...arc, B.at(-1), B.at(-6)], 14), ...B.slice(0, -6).reverse()], n); };
    const open = Array.from({ length: 8 }, (_, i) => close(.2 + .75 * i / 7)), p = open.at(-1);
    // A round peg holds the loop open while the knot closes above it.
    const t = tighten([{ p, fixed: i => i < 60 || i > n - 60 }], { eye: false, rate: .002, peg: f => [D.P[D.P.length - 34][0] - Math.min(.5, f * .004), D.P[D.P.length - 34][1] - .9, .8] });
    const at = q => nearest(resample(D.P, 600), q);
    save('surgeon', [D.P, D.n], [...open.map(f => [f]), ...pick(t.frames, 28)], { bight: 1, double: at([0, 2.0, 0]), loop: at(circ(480 * g, 0, .45)), once: at(c[3 + 15 + 9]), twice: 1, passed: 7 }); return { ...t.info, centre: determinant(D.P) };
  },
  fg() {
    // The braid's two sides run up the leader and cross in front and behind, taking turns on the outside.
    const turns = 7, r0 = .37, per = 26, K = turns * per, S = 1.45, y0 = -1.7;
    const thin = .075, wov = (i, side, h, squeeze) => { const a = i / per * 2 * PI, r = r0 - squeeze * .09, o = .085 * Math.cos(a) * side; return [side * (r + o) * Math.sin(a), y0 + h * i / K, (r + o) * Math.cos(a)]; };
    const hands = [[-1.7, 6.2, .9], [.35, 7.5, .2]], H = 60, T = 150;
    // Each hitch goes around the leader and the main line, over its own start, and out under itself.
    const hitch = h => { const c = []; for (const k of [0, 1]) { const b = y0 + h + .3 + k * .5; for (let i = 0; i <= 28; i++) { const u = i / 28, a = -.5 - u * 7.6, over = Math.exp(-(((u - .87) / .07) ** 2)), wide = .46 + .17 * over; c.push([wide * Math.sin(a), b + .26 * smooth(u / .7) - .2 * smooth((u - .78) / .2), .1 + wide * Math.cos(a)]); } } c.push([-1.0, y0 + h + 1.25, .5], [-1.9, y0 + h + 1.9, .6]); return curve(c, 12); };
    const frame = (u, h, squeeze, g) => { const done = Math.round(u * K), leg = side => Array.from({ length: K + 1 }, (_, i) => i <= done ? wov(i, side, h, squeeze) : null), hand = (from, to, m) => Array.from({ length: m }, (_, i) => lerp(from, to, (i + 1) / m));
      const fill = (L, to, extra) => { const last = L[done], rest = K - done + extra, line = hand(last, to, rest); return [...L.slice(0, done + 1), ...line]; };
      const main = fill(leg(1), hands[1], H); if (g !== undefined) { const c = resample(curve([main[K], [.02, y0 + h + .22, .3], [.03, y0 + h + 1.3, .3], [.1, y0 + h + 2.2, .3], hands[1]]), H + 1); main.splice(K + 1, H, ...c.slice(1)); } let tag;
      if (g === undefined) tag = fill(leg(-1), hands[0], T); else { const L = leg(-1), path = [L[K], ...hitch(h)], m = resample(path, 400), q = m.slice(0, Math.max(4, Math.round(400 * g))); tag = [...L, ...resample(q, T + 1).slice(1)]; }
      return [...main.reverse(), ...tag.slice(1)]; };
    const f = []; const W = 57; for (let i = 0; i < W; i++) f.push([frame(i / (W - 1), 3.3, 0)]);
    f.push([frame(1, 3.3, 0, .04)]); for (let i = 1; i <= 24; i++) f.push([frame(1, 3.3, 0, .04 + .96 * i / 24)]);
    for (let i = 1; i <= 10; i++) { const e = smooth(i / 10); f.push([frame(1, 3.3 - 1.0 * e, e, 1)]); }
    save('fg', [f[0][0]], f, { custom: 1, woven: W - 1, hitched: W + 24, snug: W + 34, n: f[0][0].length }); return { nodes: f[0][0].length };
  },
};
function strands(c, side) {
  let P = curve(c); P = resample(P, 420); let v = side; const n = P.map((q, i) => { const t = unit(sub(P[Math.min(i + 1, 419)], P[Math.max(i - 1, 0)])); v = unit(add(v, t, -dot(v, t))); return v; });
  const o = R * 1.12; return { P, n, a: P.map((q, i) => add(q, n[i], -o)), b: P.map((q, i) => add(q, n[i], o)) };
}
for (const [k, f] of Object.entries(knots)) if (!only || only === k) { const t = Date.now(), i = f(); console.log(k, JSON.stringify(i), ((Date.now() - t) / 1000).toFixed(1) + 's', JSON.stringify(data[k].marks)); }
mkdirSync(new URL('../site/knots/', import.meta.url), { recursive: true });
for (const k in data) writeFileSync(new URL(`../site/knots/${k}.json`, import.meta.url), JSON.stringify(data[k]));
