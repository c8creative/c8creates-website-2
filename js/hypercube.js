/* The c8 hypercube: a real four-dimensional cube (16 corners, 32 edges, 24 faces, 8 cubes), turned in 4D,
   then flattened to 3D and to the screen. Seen corner-on it makes a hexagon inside a hexagon, like the c8 logo.
   A quarter turn in any plane brings it back to that same shape, so each fold starts and ends there. */
(() => {
  const fig = document.querySelector('.cube'), cv = fig && fig.querySelector('canvas'), g = cv && cv.getContext('2d');
  if (!g) return;
  const hero = fig.closest('.hero'), sky = hero.querySelector('.stars'), k = sky.getContext('2d');
  const FOLD = 9;            // seconds for one fold
  const EYE4 = 3.1, EYE3 = 7; // how strong the perspective is in 4D and in 3D
  const TONES = [[158, 150, 240], [104, 92, 200], [52, 34, 150]]; // the logo's three shades, lifted to glow on indigo
  const NEAR = [255, 255, 255], MID = [176, 166, 255], FAR = [94, 222, 200]; // color shows depth in the fourth dimension
  const TURNS = [[0, 3, 1, 2], [1, 3, 2, 0], [2, 3, 0, 1]];        // the pair of planes that turn in each fold

  // corners, edges and faces
  const V = [...Array(16)].map((_, i) => [0, 1, 2, 3].map(a => (i >> a & 1) * 2 - 1)), E = [], F = [];
  for (let i = 0; i < 16; i++) for (let a = 0; a < 4; a++) {
    if (!(i >> a & 1)) E.push([i, i | 1 << a]);
    for (let b = a + 1; b < 4; b++) if (!(i >> a & 1) && !(i >> b & 1)) F.push([i, i | 1 << a, i | 1 << a | 1 << b, i | 1 << b]);
  }
  // look straight at a corner, turned so the hexagon's points face left and right
  const r2 = Math.SQRT1_2, r3 = 1 / Math.sqrt(3), r6 = 1 / Math.sqrt(6);
  const VIEW = [[2 * r6, -r6, -r6], [0, r2, -r2], [r3, r3, r3]];

  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const hue = w => w > .5 ? mix(MID, NEAR, (w - .5) * 2) : mix(FAR, MID, w * 2);
  const spin = (p, a, b, t) => { const c = Math.cos(t), s = Math.sin(t), x = p[a], y = p[b]; p[a] = x * c - y * s; p[b] = x * s + y * c };
  const ease = u => u - .82 * Math.sin(2 * Math.PI * u) / (2 * Math.PI); // slow near the logo shape, quicker between
  // where every corner stands at the start of each fold, until the whole sequence comes back around
  const START = [V];
  do for (const [a, b, c, d] of TURNS) START.push(START[START.length - 1].map(v => { const p = v.slice(); spin(p, a, b, Math.PI / 2); spin(p, c, d, Math.PI / 2); return p.map(Math.round) }));
  while (START[START.length - 1].some((v, i) => v.some((x, a) => x !== V[i][a])));
  START.pop();

  const corners = (time, tx, ty) => {
    const n = Math.floor(time / FOLD), u = time / FOLD - n;
    const angle = Math.PI / 2 * ease(u);
    const N = START.length, f = ((n % N) + N) % N, [a, b, c, d] = TURNS[f % 3];
    return START[f].map(v => {
      const p = v.slice(); spin(p, a, b, angle); spin(p, c, d, angle);
      const k = EYE4 / (EYE4 - p[3]), q = [p[0] * k, p[1] * k, p[2] * k];
      const o = VIEW.map(m => m[0] * q[0] + m[1] * q[1] + m[2] * q[2]);
      spin(o, 0, 2, tx); spin(o, 1, 2, ty);
      const s = EYE3 / (EYE3 - o[2]);
      return { x: o[0] * s, y: -o[1] * s, z: o[2], w: p[3], o, q };
    });
  };
  // the widest the shape ever gets, so it always fits
  let reach = 0;
  for (let t = 0; t < FOLD; t += FOLD / 90) for (const p of corners(t, .2, .2)) reach = Math.max(reach, Math.hypot(p.x, p.y));

  let size = 0, dpr = 1, time = 0, last = 0, running = false, visible = true, raf = 0, px = 0, py = 0, tx = 0, ty = 0;

  // the stars: a ball of points around the cube, turning about one tilted axis. The same seed every visit
  let seed = 8; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const STARS = [...Array(1700)].map(() => {
    const z = rnd() * 2 - 1, a = rnd() * 2 * Math.PI, r = Math.cbrt(rnd()), q = Math.sqrt(1 - z * z), big = rnd() ** 7, c = rnd();
    return { x: r * q * Math.cos(a), y: r * q * Math.sin(a), z: r * z, big, c: c < .14 ? FAR : c < .5 ? MID : NEAR, beat: rnd() * 6.3, pace: .5 + rnd() * 1.3 };
  });
  const AX = [.2, .8, .57], AL = Math.hypot(...AX), [ax, ay, az] = AX.map(v => v / AL);
  let W = 0, H = 0, cx = 0, cy = 0;
  const drawStars = () => {
    const n = Math.floor(time / FOLD), turn = time * .016 + .25 * (n + ease(time / FOLD - n)); // they surge a little with each fold
    const c = Math.cos(turn), s = Math.sin(turn), o = 1 - c, R = Math.max(W, H) * .95, wide = W > 860;
    k.setTransform(dpr, 0, 0, dpr, 0, 0); k.clearRect(0, 0, W, H); k.globalCompositeOperation = 'lighter';
    for (let i = 0, count = wide ? 1700 : 850; i < count; i++) {
      const p = STARS[i], d = (ax * p.x + ay * p.y + az * p.z) * o;
      const v = [p.x * c + (ay * p.z - az * p.y) * s + ax * d, p.y * c + (az * p.x - ax * p.z) * s + ay * d, p.z * c + (ax * p.y - ay * p.x) * s + az * d];
      spin(v, 0, 2, tx * .5); spin(v, 1, 2, ty * .5);
      const near = 1.7 / (1.7 - v[2]), x = cx + v[0] * near * R, y = cy + v[1] * near * R;
      if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
      const depth = (v[2] + 1) / 2, away = Math.hypot(x - cx, y - cy) / (wide ? W * .6 : H * .62);
      const calm = 1 - .72 * Math.min(1, Math.max(0, away - .35) / .55);            // quieter behind the words
      const a = (.34 + .66 * depth) * calm * (.78 + .22 * Math.sin(time * p.pace + p.beat)), r = (.42 + .72 * depth + 1.4 * p.big) * (.8 + .25 * near);
      if (p.big > .3) {
        const l = k.createRadialGradient(x, y, 0, x, y, r * 6); l.addColorStop(0, `rgba(${p.c},${(.4 * a).toFixed(3)})`); l.addColorStop(1, `rgba(${p.c},0)`);
        k.fillStyle = l; k.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
      }
      k.fillStyle = `rgba(${p.c},${a.toFixed(3)})`; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill();
    }
  };

  const draw = () => {
    if (!size) return;
    drawStars();
    const R = size * .465 / reach, mid = size / 2;
    const lean = [.13 * Math.sin(time * .31) + tx, .1 * Math.cos(time * .23) - .02 + ty];
    const P = corners(time, ...lean), near = p => Math.min(1, Math.max(0, (p.w + 1.45) / 2.9)), front = z => Math.min(1, Math.max(0, (z + 2.6) / 5.2));
    const X = p => mid + p.x * R, Y = p => mid + p.y * R;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, size, size); g.lineJoin = g.lineCap = 'round';

    const u = size / 560, thin = Math.max(u, .7);
    g.globalCompositeOperation = 'lighter';

    // light trails: where each corner was a moment ago
    g.lineCap = 'butt';
    const past = [P]; for (let k = 1; k <= 28; k++) past.push(corners(time - k * .05, ...lean));
    for (let k = 1; k < past.length; k++) for (let i = 0; i < 16; i++) {
      const a = past[k - 1][i], b = past[k][i], fade = (1 - k / past.length) ** 2;
      g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b));
      g.strokeStyle = `rgba(${hue(near(b))},${(.6 * fade).toFixed(3)})`; g.lineWidth = (.8 + 3 * fade * front(b.z)) * thin; g.stroke();
    }
    g.lineCap = 'round';

    // glass faces, far to near, shaded by the way they face and tinted by their place in the fourth dimension
    F.map(f => ({ f, z: f.reduce((t, i) => t + P[i].z, 0) / 4 })).sort((a, b) => a.z - b.z).forEach(({ f }) => {
      const c = f.map(i => P[i]), [a, b, , d] = c.map(p => p.q), e = [0, 1, 2].map(i => b[i] - a[i]), h = [0, 1, 2].map(i => d[i] - a[i]);
      const n = [e[1] * h[2] - e[2] * h[1], e[2] * h[0] - e[0] * h[2], e[0] * h[1] - e[1] * h[0]], m = Math.hypot(...n) || 1;
      const k = n.map(v => (v / m) ** 2), base = [0, 1, 2].map(j => k[0] * TONES[0][j] + k[1] * TONES[1][j] + k[2] * TONES[2][j]);
      const far = i => (1 - near(c[i])) ** 1.5, fill = i => `rgba(${mix(base, FAR, .75 * far(i))},${(.13 + .15 * far(i)).toFixed(3)})`;
      const l = g.createLinearGradient(X(c[0]), Y(c[0]), X(c[2]), Y(c[2])); l.addColorStop(0, fill(0)); l.addColorStop(1, fill(2));
      g.beginPath(); c.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](X(p), Y(p))); g.closePath(); g.fillStyle = l; g.fill();
    });

    // edges: a soft glow, then a fine bright line, stronger the nearer they are
    E.map(e => ({ e, z: (P[e[0]].z + P[e[1]].z) / 2 })).sort((a, b) => a.z - b.z).forEach(({ e: [i, j], z }) => {
      const A = P[i], B = P[j], f = front(z), l = g.createLinearGradient(X(A), Y(A), X(B), Y(B));
      [A, B].forEach((p, t) => l.addColorStop(t, `rgba(${hue(near(p))},${(.3 + .7 * front(p.z)).toFixed(3)})`));
      g.beginPath(); g.moveTo(X(A), Y(A)); g.lineTo(X(B), Y(B)); g.strokeStyle = l;
      g.globalAlpha = .07; g.lineWidth = (9 + 12 * f) * u; g.stroke();
      g.globalAlpha = .12; g.lineWidth = (4 + 5 * f) * u; g.stroke();
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.lineWidth = (1 + 1.6 * f) * thin; g.stroke(); g.globalCompositeOperation = 'lighter';
    });
    P.forEach(p => {
      const f = front(p.z), r = (9 + 15 * f) * u, l = g.createRadialGradient(X(p), Y(p), 0, X(p), Y(p), r), c = hue(near(p));
      l.addColorStop(0, `rgba(255,255,255,${(.5 + .5 * f).toFixed(3)})`); l.addColorStop(.16, `rgba(${c},${(.4 + .5 * f).toFixed(3)})`); l.addColorStop(.3, `rgba(${c},.16)`); l.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = l; g.beginPath(); g.arc(X(p), Y(p), r, 0, 7); g.fill();
    });
    g.globalCompositeOperation = 'source-over';
  };

  const tick = now => {
    raf = 0; if (!running || !visible) return;
    time += Math.min(.05, (now - last) / 1000 || 0); last = now;
    tx += (px - tx) * .05; ty += (py - ty) * .05;
    draw(); raf = requestAnimationFrame(tick);
  };
  const go = () => { if (running && visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick) } };
  const set = on => { running = on; go() };

  const fit = () => {
    dpr = Math.min(2, devicePixelRatio || 1); size = cv.clientWidth; W = hero.clientWidth; H = hero.clientHeight;
    const a = cv.getBoundingClientRect(), b = hero.getBoundingClientRect(); cx = a.left - b.left + size / 2; cy = a.top - b.top + size / 2;
    cv.width = cv.height = Math.round(size * dpr); sky.width = Math.round(W * dpr); sky.height = Math.round(H * dpr); draw();
  };
  const ro = new ResizeObserver(fit); ro.observe(cv); ro.observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; go() }).observe(hero);
  // the view leans a little toward the mouse
  if (matchMedia('(hover: hover)').matches) hero.addEventListener('pointermove', e => { px = (e.clientX / innerWidth - .5) * .5; py = (e.clientY / innerHeight - .5) * .35 });
  // people who ask their device for less motion get a still picture
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  time = calm ? FOLD * .3 : 0; set(!calm);
  window.c8cube = { at(t) { set(false); time = t; draw() } }; // for taking still pictures
})();
