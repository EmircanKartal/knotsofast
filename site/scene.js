// The 3D layer: the rope, the hook, the water and the camera.
import * as THREE from 'three';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RAD = .11, SIDES = 14, RINGS = 560, V = THREE.Vector3;
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const BLUE = '#2a3fe5', RED = '#e8321c', WHITE = '#ffffff', INK = '#23252b';

// A round tube whose path can change on every frame.
class Tube {
  constructor(scene, thick = RAD) {
    this.thick = thick; const n = RINGS * SIDES, g = this.g = new THREE.BufferGeometry(), index = [];
    for (const a of ['position', 'normal', 'color']) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    for (let i = 0; i < RINGS - 1; i++) for (let j = 0; j < SIDES; j++) { const a = i * SIDES + j, b = i * SIDES + (j + 1) % SIDES; index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
    g.setIndex(index);
    this.mesh = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .38, clearcoat: .7, clearcoatRoughness: .25 }));
    this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; scene.add(this.mesh);
  }
  // path: list of [x, y, z, k]; k is 0 for the main line and 1 for the end you tie with.
  set(path, main, end) {
    this.mesh.visible = path.length > 2; if (!this.mesh.visible) return;
    const s = [0]; for (let i = 1; i < path.length; i++) s.push(s[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]));
    const L = s.at(-1), P = []; let j = 0;
    for (let i = 0; i < RINGS; i++) {
      let t = i / (RINGS - 1) * L; const edge = this.thick; // more rings at both tips, so that they look round
      if (i < 6) t = edge * (1 - Math.cos(i / 6 * Math.PI / 2)); else if (i > RINGS - 7) t = L - edge * (1 - Math.cos((RINGS - 1 - i) / 6 * Math.PI / 2)); else t = edge + (i - 6) / (RINGS - 13) * (L - 2 * edge);
      while (j < path.length - 2 && s[j + 1] < t) j++; const u = Math.min(1, (t - s[j]) / (s[j + 1] - s[j] || 1)), a = path[j], b = path[j + 1]; P.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]);
    }
    const pos = this.g.attributes.position.array, nor = this.g.attributes.normal.array, col = this.g.attributes.color.array, T = new V(), N = new V(1, .13, .07), B = new V(), c = new THREE.Color();
    for (let i = 0; i < RINGS; i++) {
      const a = P[Math.max(0, i - 2)], b = P[Math.min(RINGS - 1, i + 2)], p = P[i]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
      const e = Math.min(i, RINGS - 1 - i), r = this.thick * (e < 6 ? Math.sin(e / 6 * Math.PI / 2) : 1), cap = e < 6 ? (i < 6 ? -1 : 1) * Math.cos(e / 6 * Math.PI / 2) : 0; c.copy(main).lerp(end, p[3]);
      for (let k = 0; k < SIDES; k++) { const w = k / SIDES * Math.PI * 2, x = Math.cos(w), y = Math.sin(w), o = (i * SIDES + k) * 3; ['x', 'y', 'z'].forEach((q, m) => { const d = N[q] * x + B[q] * y; pos[o + m] = p[m] + d * r; nor[o + m] = d * Math.sqrt(1 - cap * cap) + T[q] * cap; }); col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; }
    }
    for (const a of ['position', 'normal', 'color']) this.g.attributes[a].needsUpdate = true;
  }
}

export function createScene(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); gl.setClearColor(0, 0); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 200), world = new THREE.Group(); scene.add(world);
  const studio = new THREE.Scene(); studio.background = new THREE.Color(0x8a8a8a);
  for (const [x, y, z, w, h, i] of [[0, 9, 3, 12, 6, 5], [-9, 2, 4, 3, 9, 4], [9, 0, 4, 2, 9, 2.4], [0, -8, 0, 14, 8, .5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); }
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(studio, .04).texture; scene.environmentIntensity = .62; pm.dispose();
  const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(-5, 9, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -8, near: 1, far: 34 }); scene.add(sun, sun.target);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: .13 })); wall.position.z = -3; wall.receiveShadow = true; scene.add(wall);

  // The hook hangs from its eye, which sits at the origin.
  const steel = new THREE.MeshStandardMaterial({ color: '#aeb6c2', roughness: .2, metalness: .95 }), hook = new THREE.Group(), bend = new THREE.CatmullRomCurve3([[0, -.44, 0], [0, -1.2, 0], [0, -2.3, 0], [.05, -2.75, 0], [.3, -3.15, 0], [.68, -3.28, 0], [1.06, -3.12, 0], [1.28, -2.75, 0], [1.3, -2.3, 0], [1.24, -1.95, 0]].map(p => new V(...p)));
  const barb = new THREE.Mesh(new THREE.ConeGeometry(.1, .5, 20), steel), spur = new THREE.Mesh(new THREE.ConeGeometry(.055, .36, 12), steel); barb.position.set(1.185, -1.72, 0); barb.rotation.z = .2; spur.position.set(1.12, -2.14, 0); spur.rotation.z = 2.65;
  hook.add(new THREE.Mesh(new THREE.TorusGeometry(.45, .1, 20, 60), steel), new THREE.Mesh(new THREE.TubeGeometry(bend, 90, .1, 18), steel), barb, spur); hook.traverse(o => { o.castShadow = o.receiveShadow = true; }); world.add(hook);

  const ropes = [new Tube(world), new Tube(world)], bits = [new Tube(world), new Tube(world), new Tube(world, .17)], leader = new Tube(world, .17);
  // Water that rises over the knot: one sheet behind the rope and a thin one in front of it, each with its own waves.
  const water = [[-2.8, '#58b9f0', .82, 1], [1.9, '#1c8fe3', .3, 5]].map(([z, color, opacity, order], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 40, 220, 1), new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false })); m.position.z = z; m.renderOrder = order; m.visible = false; m.frustumCulled = false; m.userData.shift = i * 1.9; scene.add(m); return m; });
  const lines = [...ropes, ...bits, leader].map(r => r.mesh.material);
  const C = [BLUE, RED, WHITE, '#ff9d1f', INK].map(c => new THREE.Color(c));

  let knot = null, T = 0, cut = 0; // cut: 0 whole, 1 trimmed
  const un = a => { const o = []; for (let i = 0; i < a.length; i += 3) o.push([a[i] / 1000, a[i + 1] / 1000, a[i + 2] / 1000]); return o; };
  function load(info, raw) { knot = { info, m: raw.marks, grow: raw.grow.map(un), frames: raw.frames.map(f => f.map(un)) }; hook.visible = !info.noHook; }
  const place = s => s.frame !== undefined ? 1 + s.frame / (knot.frames.length - 1) : s.at;

  const far = (p, end) => { const a = end ? p.at(-1) : p[0], b = end ? p.at(-4) : p[3], d = [0, 1, 2].map(k => a[k] - b[k]), l = Math.hypot(...d); return [0, 1, 2].map(k => a[k] + d[k] / l * 12); };
  function paths() { // the ropes as they are now, with the colour value in the fourth place
    const { m, grow, frames } = knot;
    if (T < 1 && !m.custom) {
      if (m.bight) {
        const [P, n] = grow, last = P.length - 1, e = Math.max(4, T * last), k = Math.floor(e), a = [], b = [], w = i => .125 + .11 * Math.exp(-((((e - i) - 13) / 9) ** 2));
        for (let i = 0; i <= k; i++) { const o = w(i); a.push([0, 1, 2].map(q => P[i][q] - n[i][q] * o)); b.push([0, 1, 2].map(q => P[i][q] + n[i][q] * o)); }
        const t = [0, 1, 2].map(q => P[k][q] - P[k - 2][q]), l = Math.hypot(...t), o = w(k), capp = Array.from({ length: 9 }, (_, i) => { const g = Math.PI * (i + 1) / 10; return [0, 1, 2].map(q => P[k][q] - n[k][q] * o * Math.cos(g) + t[q] / l * o * Math.sin(g)); });
        return [[...a, ...capp, ...b.reverse()]];
      }
      return grow.map(p => { const e = Math.max(3, T * (p.length - 1)), k = Math.floor(e), u = e - k, q = p.slice(0, k + 1); if (u > 0 && p[k + 1]) q.push(p[k].map((v, i) => v + (p[k + 1][i] - v) * u)); return q; });
    }
    const f = Math.min(1, Math.max(0, T - 1)) * (frames.length - 1), i = Math.min(frames.length - 2, Math.floor(f)), u = f - i;
    return frames[i].map((p, r) => p.map((q, j) => q.map((v, k) => v + (frames[i + 1][r][j][k] - v) * u)));
  }
  let tips = {};
  function draw(cutting) {
    const { m, info } = knot, P = paths(); tips = {}; bits.forEach(b => { b.mesh.visible = false; });
    ropes.forEach((tube, r) => {
      let p = P[r]; if (!p) { tube.mesh.visible = false; return; }
      const n = p.length, full = T < 1 && !m.bight && !m.custom ? knot.grow[r].length : n, first = m.custom ? .4235 : m.bight ? .5 : info.id === 'doubleuni' ? m.over : info.turn ?? .2, soft = .012;
      let q = p.map((v, i) => [...v, Math.min(1, Math.max(0, (i / (full - 1) - first) / soft + .5))]);
      let stop = q.length - 1; const topOf = y => { let i = q.length - 1; while (i > 4 && q[i][1] > y) i--; return i; };
      if (m.bight) stop = topOf(4.6);
      if (cutting > 0) { const c = info.cutY !== undefined ? topOf(info.cutY) : Math.round(info.cutAt * (q.length - 1)); if (c < stop) { const piece = q.slice(c, stop + 1).map(v => [v[0] + cutting * .5 * (m.bight ? 1 : Math.sign(v[0] || 1)), v[1] - cutting ** 2 * 9, v[2] + cutting * 1.2, v[3]]); if (cutting < 1) bits[r].set(piece, r ? C[2] : C[0], r ? C[3] : C[1]); stop = c; } }
      q = q.slice(0, stop + 1); tips[r] = q.at(-1); if (m.bight && T < 1.999) tips.fold = q[Math.floor(n / 2)];
      tube.set([[...far(p), q[0][3]], ...q], r ? C[2] : C[0], r ? C[3] : C[1]);
    });
    if (m.custom) { const end = cutting > 0 ? info.leaderCut : 3.4, line = (a, b, dy = 0, dx = 0, dz = 0) => Array.from({ length: 30 }, (_, i) => { const y = a + (b - a) * i / 29; return [Math.max(0, y - 1.6) ** 2 * .12 + dx, y + dy, Math.max(0, y - 1.6) ** 2 * -.05 + dz, 0]; }); leader.set(line(-16, end), C[2], C[2]); if (cutting > 0 && cutting < 1) bits[2].set(line(end, 3.4, -(cutting ** 2) * 9, cutting, cutting), C[2], C[2]); } else leader.mesh.visible = false;
  }

  /* Movement */
  let from = 0, to = 0, t = 1, dur = 1, cutTo = 0, wetAt = -9, damp = 0, dampTo = 0, time = 0, dirty = true, dragX = 0, dragY = 0, spin = 0, spinTo = 0;
  const eye = { y: 1, h: 6, x: 0, yaw: 0 }, look = { ...eye }; let box = { x: .5, y: .5, w: 1, h: 1 };
  function go(step, { jump = false, back = false, intro = false } = {}) {
    const target = place(step) ?? T; from = T; to = target; t = 0; dur = jump || calm ? 0 : intro ? .001 : back ? .9 : target === from ? .01 : step.slow || 2.2; if (dur === 0) { T = target; t = 1; }
    cutTo = step.cut ? 1 : 0; if (!cutTo) cut = 0; else if (jump || calm) cut = 1;
    wetAt = step.wet && !calm ? time : -9; dampTo = step.damp ? 1 : 0; if (jump || calm) damp = dampTo; const v = step.view; Object.assign(look, { y: v[0], h: v[1], yaw: v[2] || 0, x: v[3] || 0 }); if (jump) Object.assign(eye, look);
    dragX = dragY = 0; spinTo = step.spin ? 1 : 0; dirty = true;
  }
  const at = v => { T = v; from = to = v; t = 1; dirty = true; };
  // The picture is as big as the canvas. A new size empties it, so nothing happens while the size stays the same.
  let wide = 0, high = 0, clip = 0; const cut3 = () => { gl.setScissorTest(clip > 0); if (clip) gl.setScissor(0, high - clip, wide, clip); };
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (w === wide && h === high) return; wide = w; high = h; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); cam.aspect = w / h; cut3(); dirty = true; }
  resize();
  let yaw = 0, pitch = 0, turn = 0;
  function frame(dt) {
    time += dt; if (!knot) return;
    if (t < 1) { t = Math.min(1, t + dt / Math.max(dur, .001)); T = from + (to - from) * ease(t); dirty = true; } else if (cut < cutTo) { cut = Math.min(1, cut + dt / .8); dirty = true; }
    if (dirty) { draw(cut); dirty = false; }
    const k = calm ? 1 : 1 - Math.exp(-dt * 3.2); for (const n in eye) eye[n] += (look[n] - eye[n]) * k;
    spin += (spinTo - spin) * k; if (spinTo && !calm) turn += dt * .5 * spin; else turn += (Math.round(turn / (2 * Math.PI)) * 2 * Math.PI - turn) * k;
    yaw += (eye.yaw + dragX + (calm ? 0 : Math.sin(time * .55) * .13) - yaw) * (calm ? 1 : 1 - Math.exp(-dt * 9)); pitch += (.1 + dragY - pitch) * (calm ? 1 : 1 - Math.exp(-dt * 9)); world.rotation.set(0, yaw + turn, 0);
    // Fit the step into the free part of the window, then move that part to its place.
    const W = wide, H = high, tall = Math.max(eye.h / box.h, 5.2 * (eye.h / 6.6) / (box.w * W / H)), D = tall / 2 / Math.tan(cam.fov * Math.PI / 360);
    cam.position.set(eye.x * 1, eye.y + Math.sin(pitch) * D, Math.cos(pitch) * D); cam.lookAt(eye.x, eye.y, 0); cam.setViewOffset(W, H, (.5 - box.x) * W, (.5 - box.y) * H, W, H); sun.target.position.y = eye.y; sun.position.y = eye.y + 9;
    // Up over the knot, a short rest, and down again. The line comes out darker and glossier, and stays so while it is wet.
    const w = time - wetAt, soft = u => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); }, up = soft(w / 1.5) - soft((w - 2.1) / 1.7), under = wetAt >= 0 && w < 3.9;
    if (!under || w > 1.3) { damp += (dampTo - damp) * (1 - Math.exp(-dt * 4)); } lines.forEach(m => { m.roughness = .38 - .3 * damp; m.color.setScalar(1 - .24 * damp); });
    water.forEach(m => { m.visible = under; if (!under) return; const near = (D - m.position.z) / D; m.position.y = eye.y + eye.h * (-.62 + 1 * up) * near - 20; m.position.x = eye.x; const p = m.geometry.attributes.position; for (let i = 0; i < 221; i++) { const x = p.getX(i) + m.userData.shift; p.setY(i, 20 + Math.sin(x * 1.1 + time * 2.1) * .09 + Math.sin(x * .47 - time * 1.4) * .13); } p.needsUpdate = true; });
    gl.render(scene, cam);
  }
  const point = new V(), screen = p => { point.set(p[0], p[1], p[2]).applyMatrix4(world.matrixWorld).project(cam); return [(point.x + 1) / 2 * wide, (1 - point.y) / 2 * high]; };
  return { load, go, at, frame, screen, place: s => place(s), tips: () => tips, resize, size: () => ({ w: wide, h: high }), setBox: (b, end = 0) => { box = b; if (end !== clip) { clip = end; cut3(); gl.setScissorTest(false); gl.clear(); cut3(); } }, // end: nothing is drawn below this line
    drag: (x, y) => { dragX += x * .009; dragY = Math.max(-.5, Math.min(.7, dragY + y * .006)); }, moving: () => t < 1 || cut < cutTo, get eye() { return eye; }, T: () => T };
}
