// Two small line drawings: the pull test in the popup, and the line that runs down the story.
const NS = 'http://www.w3.org/2000/svg';
const el = (svg, name, at) => { const e = document.createElementNS(NS, name); for (const k in at) e.setAttribute(k, at[k]); svg.append(e); return e; };
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

// Both lines are pulled harder and harder. The knotted one breaks at 8 kg, the plain one holds until 10.
let run = 0;
export function pullTest(svg, words, done, still) {
  const id = ++run, W = svg.clientWidth, x0 = 10, x1 = W - 34, mid = (x0 + x1) / 2; svg.innerHTML = ''; svg.setAttribute('viewBox', `0 0 ${W} 168`);
  const row = (y, name) => {
    el(svg, 'text', { x: 0, y: y - 26, class: 'name' }).textContent = name; const kg = el(svg, 'text', { x: W, y: y - 26, class: 'kg', 'text-anchor': 'end' });
    const a = el(svg, 'path', { class: 'line' }), b = el(svg, 'path', { class: 'line' }), knot = el(svg, 'g', { class: 'coil' }); el(svg, 'circle', { cx: x0, cy: y, r: 7, class: 'pin' });
    return { y, kg, a, b, knot, ring: el(svg, 'circle', { cy: y, r: 9, class: 'ring' }) };
  };
  const plain = row(52, words.alone), tied = row(138, words.knotted);
  for (let i = -2; i <= 2; i++) el(tied.knot, 'path', { d: `M${i * 9 - 3} -13L${i * 9 + 3} 13` });
  const draw = (r, force, limit, since) => { // since: seconds after the break, or a negative number while it holds
    const pull = Math.min(force, limit) * 1.8, end = x1 + pull, at = mid + pull / 2, broke = since >= 0, s = broke ? 1 - Math.exp(-since * 7) : 0, back = s * W * .1, drop = s * 24 + (broke ? Math.sin(since * 16) * 7 * Math.exp(-since * 5) : 0);
    r.ring.setAttribute('cx', end + s * 5); r.kg.textContent = words.kg(Math.min(force, limit).toFixed(broke || force >= limit ? 0 : 1)); r.kg.classList.toggle('broke', broke);
    r.a.setAttribute('d', broke ? `M${x0} ${r.y}Q${(x0 + at - back) * .6} ${r.y} ${at - back} ${r.y + drop}` : `M${x0} ${r.y}L${at} ${r.y}`);
    r.b.setAttribute('d', broke ? `M${end} ${r.y}Q${end - (end - at - back) * .6} ${r.y} ${at + back} ${r.y + drop}` : `M${end} ${r.y}L${at} ${r.y}`);
    r.knot.setAttribute('transform', `translate(${at - (broke ? back + 8 : 0)} ${r.y + drop}) rotate(${s * 14})`);
  };
  const paint = t => { const f = Math.min(10, 10 * ease(Math.min(1, t / 3)) + 0), t8 = 3 * (1 - Math.sqrt((1 - .8) / 2)); draw(plain, f, 10, t - 3); draw(tied, f, 8, t - t8); };
  done(false); if (still) { paint(9); return done(true); }
  let start = 0; const frame = now => { if (id !== run) return; start ||= now + 450; const t = Math.max(0, (now - start) / 1000); paint(t); if (t > 3.15) done(true); if (t < 5) requestAnimationFrame(frame); };
  paint(0); requestAnimationFrame(frame);
}
export const stopPull = () => { run++; };

// One line from the top of the story to a hook at its end, with a loop beside every paragraph.
export function storyLine(svg, stops, end) {
  const h = end + 26, x = 16; svg.innerHTML = ''; svg.setAttribute('viewBox', `0 0 48 ${h}`); svg.style.height = h + 'px';
  let d = `M${x} ${stops[0] - 10}`; stops.forEach((y, i) => { d += `C${x} ${y + 12} ${x + 24} ${y + 16} ${x + 24} ${y + 2}S${x} ${y - 6} ${x} ${y + 18}`; const next = stops[i + 1] ?? end - 26; d += `V${next - 6}`; });
  el(svg, 'path', { d, class: 'line', pathLength: 1 });
  el(svg, 'path', { d: `M${x} ${end - 24}v22a9 9 0 0 0 18 0v-7l-6 6`, class: 'hook' }); el(svg, 'circle', { cx: x, cy: end - 30, r: 5, class: 'eye' });
}
