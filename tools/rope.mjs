// Rope maths used to prepare the knots: smooth paths, and a small solver that pulls a loose knot tight
// without ever letting the rope pass through itself or the hook.
export const R = .11;                       // rope radius
export const EYE = { r: .45, t: .1 };       // hook eye: ring in the xy plane at the origin
export const SHANK = { y0: -.5, y1: -2.6, t: .1 };
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => add(a, b, -1);
export const len = a => Math.hypot(...a);
export const unit = a => { const l = len(a) || 1; return a.map(v => v / l); };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// Centripetal Catmull-Rom through the control points, then equal spacing.
export function curve(c, per = 40) {
  const P = [add(c[0], sub(c[0], c[1])), ...c, add(c.at(-1), sub(c.at(-1), c.at(-2)))], out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [a, b, d, e] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    const t1 = Math.sqrt(len(sub(b, a))) || 1e-4, t2 = t1 + (Math.sqrt(len(sub(d, b))) || 1e-4), t3 = t2 + (Math.sqrt(len(sub(e, d))) || 1e-4);
    for (let j = 0; j < per; j++) {
      const t = t1 + (t2 - t1) * j / per, m = (p, q, u, v) => p.map((_, k) => ((v - t) * p[k] + (t - u) * q[k]) / (v - u));
      const A = m(a, b, 0, t1), B = m(b, d, t1, t2), C = m(d, e, t2, t3), D = m(A, B, 0, t2), E = m(B, C, t1, t3);
      out.push(m(D, E, t1, t2));
    }
  }
  out.push(c.at(-1)); return out;
}
export function lengths(p) { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + len(sub(p[i], p[i - 1]))); return s; }
export function resample(p, n) {
  const s = lengths(p), L = s.at(-1), out = []; let j = 0;
  for (let i = 0; i < n; i++) { const t = L * i / (n - 1); while (j < p.length - 2 && s[j + 1] < t) j++; out.push(lerp(p[j], p[j + 1], Math.min(1, (t - s[j]) / (s[j + 1] - s[j] || 1)))); }
  return out;
}
// Points on a helix about a vertical axis. Angle 0 points right (+x), 90 degrees points at the viewer (+z).
export const helix = (cx, cz, r, y0, y1, a0, turns, dir = 1, per = 10) => Array.from({ length: Math.round(turns * per) + 1 }, (_, i, ) => { const u = i / (turns * per), a = a0 + dir * u * turns * 2 * Math.PI; return [cx + r * Math.cos(a), y0 + (y1 - y0) * u, cz + r * Math.sin(a)]; });

// ropes: [{p, fixed:Set, rest?}]. Shrinks every free stretch until the knot is snug.
export function tighten(ropes, { eye = true, shank = false, stop = .05, rate = .0025, maxSteps = 1100, bend = .25, hook, pull, iters = 24, busy = 0, peg, take } = {}) {
  const X = [], rope = [], idx = [], fix = []; ropes.forEach((r, k) => r.p.forEach((q, i) => { X.push([...q]); rope.push(k); idx.push(i); fix.push(r.fixed(i, q)); }));
  const n = X.length, rest = X.map((q, i) => i + 1 < n && rope[i + 1] === rope[i] ? len(sub(X[i + 1], q)) : 0), rest0 = rest.slice();
  const frames = [], snap = () => frames.push(ropes.map((_, k) => X.filter((_, i) => rope[i] === k).map(q => [...q]))); snap();
  const push = (i, d, l, w) => { const m = Math.min(w, .03); X[i][0] += d[0] / l * m; X[i][1] += d[1] / l * m; X[i][2] += d[2] / l * m; };
  let scale = 1, steps = 0, strain = 0, stuck = 0, moved = 0;
  for (; steps < maxSteps; steps++) {
    if (strain < stop) { scale *= 1 - rate; stuck = 0; moved++; } else if (++stuck > 45 && !(steps < busy)) break;
    for (let i = 0; i < n; i++) if (rest[i] && !(fix[i] && fix[i + 1])) { if (take?.(X[i], i, steps)) rest0[i] *= .994; rest[i] = rest0[i] * scale; }
    pull?.(X, steps, rope, idx);
    const near = [], reach = 2 * R + .25;
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
      const dx = X[i][0] - X[j][0], dy = X[i][1] - X[j][1], dz = X[i][2] - X[j][2];
      if (rope[i] === rope[j] && (j - i) * Math.min(rest[i] || 9, rest[j - 1] || 9) < Math.PI * R * 1.15) continue;
      if (dx * dx + dy * dy + dz * dz < reach * reach) near.push(i, j);
    }
    for (let it = 0; it < iters; it++) {
      for (let i = 1; i < n - 1; i++) if (!fix[i] && rope[i - 1] === rope[i] && rope[i + 1] === rope[i]) for (let k = 0; k < 3; k++) X[i][k] += bend * ((X[i - 1][k] + X[i + 1][k]) / 2 - X[i][k]);
      for (let pass = 0; pass < 6; pass++) for (let q = 0; q < n - 1; q++) {
        const i = pass % 2 ? n - 2 - q : q; if (!rest[i]) continue; const a = fix[i] ? 0 : 1, b = fix[i + 1] ? 0 : 1; if (!a && !b) continue;
        const d = sub(X[i + 1], X[i]), l = len(d) || 1e-6, e = (l - rest[i]) / l / (a + b);
        for (let k = 0; k < 3; k++) { X[i][k] += d[k] * e * a; X[i + 1][k] -= d[k] * e * b; }
      }
      for (let pass = 0; pass < 2; pass++) for (let c = 0; c < near.length; c += 2) {
        const i = near[c], j = near[c + 1], d = sub(X[i], X[j]), l = len(d) || 1e-6; if (l >= 2 * R) continue;
        const a = fix[i] ? 0 : 1, b = fix[j] ? 0 : 1; if (a + b === 0) continue; const e = (2 * R - l) / (a + b); if (a) push(i, d, l, e); if (b) push(j, d.map(v => -v), l, e);
      }
      for (let i = 0; i < n; i++) if (!fix[i]) {
        const q = X[i];
        if (peg) { const c = peg(steps), d = [q[0] - c[0], q[1] - c[1], 0], l = len(d) || 1e-6; if (l < c[2] && q[1] < c[1] + c[2]) { push(i, d, l, c[2] - l); q[2] *= .97; } }
        if (eye) { const h = Math.hypot(q[0], q[1]) || 1e-6, d = [q[0] - q[0] / h * EYE.r, q[1] - q[1] / h * EYE.r, q[2]], l = len(d) || 1e-6, m = R + EYE.t; if (l < m) push(i, d, l, m - l); }
        if (shank) { const y = Math.min(SHANK.y0, Math.max(SHANK.y1, q[1])), d = [q[0], q[1] - y, q[2]], l = len(d) || 1e-6, m = R + SHANK.t; if (l < m) push(i, d, l, m - l); }
      }
    }
    let s = 0, c = 0; for (let i = 0; i < n - 1; i++) if (rest[i] && !(fix[i] && fix[i + 1])) { s += Math.max(0, len(sub(X[i + 1], X[i])) / rest[i] - 1); c++; } strain = s / c;
    if (!stuck && moved % 5 === 4) snap();
  }
  snap(); let min = 9; for (let i = 0; i < n; i++) for (let j = i + 8; j < n; j++) if (rope[i] !== rope[j] || (j - i) * rest[i] > Math.PI * R * 1.4) min = Math.min(min, len(sub(X[i], X[j])));
  return { frames, info: { steps, scale: +scale.toFixed(3), strain: +strain.toFixed(4), closest: +(min / (2 * R)).toFixed(2) } };
}
// Knot determinant of an open rope closed far away: 1 is unknotted, 3 an overhand, 5 a double overhand.
export function determinant(path) {
  const a = .37, b = .21, rot = q => { const x = q[0] * Math.cos(a) + q[2] * Math.sin(a), z = -q[0] * Math.sin(a) + q[2] * Math.cos(a); return [x, q[1] * Math.cos(b) - z * Math.sin(b), q[1] * Math.sin(b) + z * Math.cos(b)]; };
  let p = path.map(rot); const f = p[0], l = p.at(-1); p = [...p, [l[0], l[1], l[2] + 60], [f[0] + .013, f[1] + .017, f[2] + 60]]; const n = p.length, cr = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue; const A = p[i], B = p[(i + 1) % n], C = p[j], D = p[(j + 1) % n], r = [B[0] - A[0], B[1] - A[1]], s = [D[0] - C[0], D[1] - C[1]], den = r[0] * s[1] - r[1] * s[0]; if (Math.abs(den) < 1e-12) continue;
    const t = ((C[0] - A[0]) * s[1] - (C[1] - A[1]) * s[0]) / den, u = ((C[0] - A[0]) * r[1] - (C[1] - A[1]) * r[0]) / den; if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
    const top = A[2] + (B[2] - A[2]) * t > C[2] + (D[2] - C[2]) * u; cr.push(top ? { under: j + u, over: i + t } : { under: i + t, over: j + u });
  }
  cr.sort((x, y) => x.under - y.under); const c = cr.length; if (c < 3) return 1; const arc = v => { let k = cr.findIndex(q => q.under > v); return k < 0 ? 0 : k; };
  const M = cr.map((q, k) => { const row = Array(c).fill(0); row[arc(q.over)] += 2; row[k] -= 1; row[(k + 1) % c] -= 1; return row; }).slice(1).map(r => r.slice(1));
  let det = 1; for (let i = 0; i < c - 1; i++) { let m = i; for (let k = i; k < c - 1; k++) if (Math.abs(M[k][i]) > Math.abs(M[m][i])) m = k; if (Math.abs(M[m][i]) < 1e-9) return 0; [M[i], M[m]] = [M[m], M[i]]; det *= M[i][i]; for (let k = i + 1; k < c - 1; k++) { const f = M[k][i] / M[i][i]; for (let j = i; j < c - 1; j++) M[k][j] -= f * M[i][j]; } }
  return Math.round(Math.abs(det));
}
