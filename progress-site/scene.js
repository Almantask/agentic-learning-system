// Draws the kingdom. Contains no text, by design.
//   s       the kingdom's real state: how strong, how grown, how threatened
//   s.seed  rolled at random when the castle was first damaged: decides what breaks, until all is repaired
//   s.changes  one random roll each time learning built something: decides what appeared, and then stays.
//           Its size runs from 1 early in a syllabus down to .25 at the end.
//   s.done  the syllabus is finished: the full castle stands, and nothing attacks it
//   visit   rolled on every page load: light, weather, wanderers, attackers
//   additions  one-off drawings invented after a session or a missed ping
const plural = (n, word, many = word + 's') => `${n} ${n === 1 ? word : many}`;

function startScene(canvas, kind, s, additions, visit) {
  const W = 1280, H = 640, CX = 640, TOP = 372;
  const damage = 1 - s.strength / 100;
  const threat = Math.min(1, (s.waves ? .45 : 0) + s.waves * .11 + (s.scouts ? .15 : 0));
  const theme = {
    leadership: { roof: '#b8483c', roofDark: '#7f2c2b', stone: '#d9cdb8', shade: '#9c8d80', far: ['#a9bfd3', '#86a5b5'] },
    projects: { roof: '#2f8c92', roofDark: '#1d5c68', stone: '#e0d3b6', shade: '#a39079', far: ['#b2cfd4', '#8fb5b2'] },
    ai: { roof: '#7559ac', roofDark: '#4a3780', stone: '#cfc9d8', shade: '#8f87a6', far: ['#bab3d6', '#9092bd'] },
  }[kind];

  let c; // the context being drawn to
  const rand = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const roll = n => rand(visit + n * 3.7);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t))})`; };
  const grad = (x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v)); return g; };
  const trace = pts => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
  const poly = (fill, ...pts) => { c.fillStyle = fill; trace(pts); c.closePath(); c.fill(); };
  const oval = (fill, x, y, rx, ry = rx, rot = 0) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); };
  const box = (fill, x, y, w, h) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
  const line = (color, width, ...pts) => { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; trace(pts); c.stroke(); };
  const at = (x, y, size, dir, fn) => { c.save(); c.translate(x, y); c.scale(size * dir, size); fn(); c.restore(); };

  // What each change brought: any mix of a tower, a landmark and up to five smaller things.
  // The roll is stored with the change, so it never moves afterwards. There is no last change.
  const castleSize = (changes, done) => done ? 12 : Math.min(12, Math.round(changes.reduce((sum, ch) => sum + ch.size, 0)));
  const g = castleSize(s.changes, s.done); // size of the castle itself, which has to fit the picture
  const take = (pool, seed) => pool.length ? pool.splice(Math.floor(rand(seed) * pool.length), 1)[0] : null;
  const freeSlots = [[-182, 100], [182, 100], [-62, 176], [62, 186], [-262, 108], [262, 108], [-334, 92], [334, 92]];
  const freeFeatures = ['gardens', 'inner', 'village', 'forest', 'crowd', 'fields', 'windmill', 'outerWall', 'market', 'bridge', 'statues', 'balloon', 'blossoms', 'lanterns', 'riders', 'ruins', 'springs'];
  const thingKinds = ['cottage', 'manor', 'hut', 'treehouse', 'watchtower', 'shrine', 'tent', 'barn', 'well', 'pond', 'flowerbed', 'orchard', 'pines', 'boulders', 'crystals', 'statue', 'sheep', 'beehives', 'campfire', 'pavilion', 'mushrooms', 'woodpile'];
  const freeSpots = [];
  for (let row = 0; row < 4; row++) for (let x = 45; x < W - 30; x += 64) {
    const px = x + (rand(x + row * 9) - .5) * 34 + row % 2 * 26;
    if ((row ? px > 455 && px < 715 : Math.abs(px - CX) < 440) || (row && px > 975 && px < 1090)) continue;
    freeSpots.push({ x: px, row, y: [0, 506, 546, 590][row] + (rand(x * 3 + row) - .5) * 16, size: [.58, .72, .86, 1][row] });
  }
  const built = new Set(), raised = [[-100, 112, 1, 0], [100, 112, 2, 0]], things = [];
  const features = []; // in the order they came, for the event log
  const replaced = [];
  // Something built while the castle was damaged only breaks if the damage gets worse than that.
  // order: which change brought it. born: how damaged the castle was then.
  for (const [i, { seed, size, strength = 100 }] of s.changes.entries()) {
    const order = i + 1, born = 1 - strength / 100;
    const before = built.size + raised.length;
    if (rand(seed + 1) < .6 * size && freeSlots.length) raised.push([...take(freeSlots, seed + 2), seed, order, born]);
    if (rand(seed + 5) < .65 * size && freeFeatures.length) { features.push({ name: take(freeFeatures, seed), order, born }); built.add(features.at(-1).name); }
    let n = Math.floor(rand(seed + 6) * 7 * size);
    if (!n && before === built.size + raised.length) n = size > .6 ? 2 : 1; // something always changes
    for (let i = 0; i < n; i++) {
      const thing = { kind: thingKinds[Math.floor(rand(seed + i * 7 + 8) * thingKinds.length)], seed: seed + i, order, born, scale: (.8 + rand(seed + i + 40) * .4) * (.75 + size * .35) };
      if (freeSpots.length) things.push({ ...thing, ...take(freeSpots, seed + i * 3 + 9) });
      else { // full: rebuild an older place
        const old = things[Math.floor(rand(seed + i + 70) * things.length)];
        replaced.push({ ...old, gone: order });
        Object.assign(old, thing);
      }
    }
  }
  if (s.done) { // the finished castle has every tower and its outer wall
    if (!built.has('outerWall')) features.push({ name: 'outerWall', order: Infinity, born: 0 });
    built.add('outerWall');
    while (freeSlots.length) raised.push([...take(freeSlots, freeSlots.length * 13), freeSlots.length * 17 + 3, Infinity, 0]);
  }
  // These take the damage and its seed, so that the event log can ask about earlier moments.
  const now = { damage, seed: s.seed };
  const towerFalls = (i, born = 0, w = now) => w.damage > born && w.damage > .16 + .72 * rand(w.seed + i * 5);
  const burnt = (seed, born = 0, w = now) => w.damage > born && w.damage > .15 && rand(w.seed + seed * 3 + 11) < w.damage * .8;
  const treeBurnt = (seed, w = now) => w.damage > .25 && rand(w.seed + seed + 3) < w.damage * .75;
  const towers = raised.map(([dx, h, seed, order, born], i) => ({
    order, born, i,
    x: CX + dx, w: 42 + g * .6, h: h + g * 2 + rand(seed + 3) * 34, back: h > 150, seed,
    roof: i < 2 ? 'cone' : ['cone', 'dome', 'spire', 'flat'][Math.floor(rand(seed + 4) * 4)],
    broken: towerFalls(i, born),
  }));
  const reach = Math.max(...towers.map(t => Math.abs(t.x - CX)));
  const keep = { w: 92 + g * 2.5, h: 160 + g * 3, broken: damage > .8 };
  const plateau = reach + 70;
  const hillY = x => { const d = Math.max(0, Math.abs(x - CX) - plateau) / 300; return TOP + 105 * (1 - 1 / (1 + d * d * 3)); };
  const groundY = x => 478 + Math.sin(x / 150) * 9;
  const riverX = y => 1010 + (y - 480) * .35 + Math.sin(y / 34) * 26;

  // This visit's light and weather
  const light = [
    { sky: ['#4da6d1', '#9dd5e3', '#f8e8bd'], glow: '#fff7d8', sun: [930, 150], dark: 0 },
    { sky: ['#6b8fc4', '#e9b7ae', '#ffe0a8'], glow: '#ffe1a6', sun: [250, 265], dark: .08 },
    { sky: ['#5278ad', '#eda27c', '#ffd58c'], glow: '#ffc273', sun: [1030, 255], dark: .13 },
    { sky: ['#1d2c57', '#48598c', '#9d8fae'], glow: '#f5efd9', sun: [960, 115], dark: .42 },
    { sky: ['#7ea9ae', '#bdd2c8', '#eee9d2'], glow: '#fffbe6', sun: [760, 170], dark: .03 },
  ][Math.floor(roll(1) * 5)];
  const weather = s.happiness < 35 && roll(14) < .6 ? 'rain' : ['clear', 'clear', 'rain', 'snow', 'petals', 'fireflies'][Math.floor(roll(2) * 6)];
  const visitor = ['whale', 'giant', 'lanterns', 'deer', 'none'][Math.floor(roll(3) * 5)];
  const foeLook = [['#8caa60', '#6d3038'], ['#d9d5c4', '#4a4658'], ['#b3664f', '#4a3a2f'], ['#7d8fb5', '#59334f']][Math.floor(roll(4) * 4)];

  function ridge(fill, base, height, seed, step) {
    c.fillStyle = fill; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + step; x += step) {
      const i = x / step, y = base - height * (.25 + .75 * rand(seed + i));
      c.lineTo(x, y); c.lineTo(x + step * .5, y + height * (.2 + .25 * rand(seed + i + 50)));
    }
    c.lineTo(W, H); c.fill();
  }

  function cloud(x, y, size, seed) {
    for (const [color, off] of [[mix('#b9ccda', '#59434f', Math.max(threat, light.dark)), 7], [mix('#ffffff', '#8c6f7d', Math.max(threat, light.dark)), 0]])
      for (let i = 0; i < 9; i++) {
        const t = i / 8 - .5, k = size * (1.15 - Math.abs(t));
        oval(color, x + t * 190 * size, y + off - Math.cos(t * 3) * 28 * size * rand(seed + i), (26 + 24 * rand(seed + i + 20)) * k, (22 + 16 * rand(seed + i + 9)) * k);
      }
  }

  function tree(x, y, size, seed) {
    const burnt = treeBurnt(seed);
    at(x, y, size, 1, () => {
      oval('rgba(28,50,35,.25)', 4, 2, 24, 6);
      line('#664a38', 6, [0, 0], [0, -32]);
      if (burnt) { line('#4b3a35', 4, [-12, -48], [0, -28], [2, -58]); line('#4b3a35', 4, [0, -24], [13, -43]); return; }
      if (kind === 'leadership' && seed % 3) {
        for (let i = 0; i < 3; i++) poly(['#2e6250', '#3c785b', '#519069'][i], [-23 + i * 4, -15 - i * 18], [0, -55 - i * 17], [23 - i * 4, -15 - i * 18]);
        return;
      }
      const pink = built.has('blossoms') ? seed % 2 === 0 : kind === 'ai' && seed % 5 === 0;
      const [dark, mid, pale] = pink ? ['#b0617f', '#dc93a8', '#f7c8cf'] : ['#39724c', '#559557', '#8ebd69'];
      oval(dark, -11, -38, 20, 18); oval(dark, 13, -38, 19, 17); oval(mid, 0, -52, 22, 20); oval(mid, -13, -44, 14, 13); oval(pale, -6, -59, 12, 9);
    });
  }

  function house(x, y, size, seed, born) {
    if (burnt(seed, born)) {
      at(x, y, size, 1, () => {
        oval('rgba(30,25,30,.35)', 0, 2, 40, 7);
        poly('#75665f', [-26, 1], [-26, -25], [-15, -14], [-6, -28], [4, -9], [17, -22], [26, -7], [26, 1]);
        line('#40343a', 4, [-27, -24], [-9, -47]); line('#40343a', 4, [17, -20], [1, -44]); line('#40343a', 3, [-13, -5], [21, -33]);
      });
      return;
    }
    at(x, y, size, 1, () => {
      oval('rgba(28,50,35,.22)', 0, 2, 36, 6);
      box('#efdfbd', -26, -29, 52, 30); box('rgba(90,62,50,.18)', 10, -29, 16, 30);
      box('#7f593f', 10, -60, 8, 22);
      poly(['#c96b4b', '#b85542', '#d58a50'][seed % 3], [-33, -27], [-18, -54], [18, -54], [33, -27]);
      box('#674738', -5, -18, 11, 19); box('#ffdf82', -20, -19, 9, 9); box('#ffdf82', 13, -19, 9, 9);
    });
  }

  function stones(x, y, w, h, seed) {
    for (let i = 0; i < w * h / 420; i++) box(i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(80,58,64,.13)', x + 4 + rand(seed + i) * (w - 15), y + 6 + rand(seed + i + 70) * (h - 14), 8 + 5 * rand(i), 4);
  }

  function crenels(x, y, w, color) {
    const n = Math.max(3, Math.round(w / 13)), step = w / n;
    for (let i = 0; i < n; i++) box(color, x + i * step, y - 8, step * .6, 9);
  }

  function cracks(x, y, w, h, seed) {
    for (let i = 0; i < Math.floor(damage * 5); i++) {
      let px = x + w * (.15 + .7 * rand(s.seed + seed + i)), py = y + h * .6 * rand(s.seed + seed + i + 5);
      const pts = [[px, py]];
      for (let j = 0; j < 4; j++) pts.push([px = Math.min(x + w, Math.max(x, px + (rand(seed + i * 7 + j) - .5) * 15)), py += Math.min(9, h / 12)]);
      line('rgba(54,39,47,.65)', 2, ...pts);
    }
  }

  function rubble(x, y, w, seed) {
    for (let i = 0; i < 15; i++) {
      const px = x + (rand(seed + i) - .5) * w * 1.7, r = 4 + 8 * rand(seed + i + 30);
      poly(i % 2 ? theme.stone : theme.shade, [px - r, y + 5], [px - r * .6, y - r], [px + r * .6, y - r * 1.1], [px + r, y + 5]);
    }
  }

  const roofHeight = (w, style) => ({ cone: 1.35, spire: 2.1, dome: .85, flat: .1 })[style] * w;

  function tower(x, base, w, h, broken, seed, style = 'cone') {
    const left = x - w / 2, body = grad(left, 0, left + w, 0, theme.stone, theme.stone, theme.shade);
    if (broken) {
      const top = base - h * (.38 + .2 * rand(s.seed + seed)), cut = i => top + (rand(s.seed + seed + i * 3) - .35) * 42;
      poly(body, [left, base], [left, cut(1)], [left + w * .2, cut(2)], [left + w * .38, cut(3)], [left + w * .55, cut(4)], [left + w * .76, cut(5)], [left + w, cut(6)], [left + w, base]);
      cracks(left, top + 35, w, h * .35, seed); rubble(x, base, w, s.seed + seed);
      return;
    }
    poly(body, [left - 3, base], [left, base - h], [left + w, base - h], [left + w + 3, base]);
    stones(left, base - h + 10, w, h - 12, seed);
    box(theme.stone, left - 5, base - h - 5, w + 10, 15); box('rgba(70,52,62,.23)', left - 5, base - h + 8, w + 10, 3);
    crenels(left - 5, base - h - 5, w + 10, theme.stone);
    if (style !== 'flat') {
      const ry = base - h - 9, rh = roofHeight(w, style);
      c.fillStyle = grad(left, 0, left + w, 0, theme.roof, theme.roof, theme.roofDark);
      c.beginPath(); c.moveTo(left - 9, ry);
      if (style === 'dome') { c.bezierCurveTo(left - 12, ry - rh * .9, x - w * .1, ry - rh * .75, x, ry - rh * 1.1); c.bezierCurveTo(x + w * .1, ry - rh * .75, left + w + 12, ry - rh * .9, left + w + 9, ry); }
      else { c.quadraticCurveTo(x - w * .18, ry - rh * .38, x, ry - rh); c.quadraticCurveTo(x + w * .18, ry - rh * .38, left + w + 9, ry); }
      c.quadraticCurveTo(x, ry + 8, left - 9, ry); c.fill();
      line('rgba(255,255,255,.22)', 2, [x - w * .3, ry - 8], [x - w * .16, ry - rh * .4]);
    }
    for (let i = 0; i < Math.floor(h / 68); i++) { const wy = base - h + 27 + i * 52; box('#594858', x - 5, wy, 10, 18); box('#ffd978', x - 3, wy + 3, 6, 13); }
    cracks(left, base - h + 20, w, h, seed);
  }

  function wall(x0, x1, base, h, gate) {
    const n = Math.round((x1 - x0) / 34), w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * w, inGate = gate && x < CX + 34 && x + w > CX - 34;
      if (!inGate && rand(s.seed + i + x0) < damage * .75) { poly(theme.shade, [x, base], [x, base - h * .42], [x + w * .4, base - h * .24], [x + w * .7, base - h * .35], [x + w, base - 9], [x + w, base]); rubble(x + w / 2, base + 3, w * .7, s.seed + i * 9); continue; }
      box(grad(0, base - h, 0, base, theme.stone, theme.shade), x, base - h, w + .8, h);
      stones(x, base - h, w, h, i * 13 + 5); crenels(x, base - h, w, theme.stone); cracks(x, base - h, w, h, i * 17);
    }
  }

  function castle() {
    for (const t of towers.filter(t => t.back)) tower(t.x, TOP, t.w, t.h, t.broken, t.seed, t.roof);
    tower(CX, TOP, keep.w, keep.h, keep.broken, 99, 'flat');
    if (!keep.broken) {
      const y = TOP - keep.h;
      for (const side of [-1, 1]) tower(CX + side * keep.w * .46, y + 34, 24, 58, damage > .62, 150 + side);
      tower(CX, y, keep.w * .42, 36 + g, damage > .7, 180);
      if (damage < .6) { oval('#5c4960', CX, y + 58, 17); oval('#ffe08d', CX, y + 58, 13); line('#8e6c65', 2, [CX - 13, y + 58], [CX + 13, y + 58]); line('#8e6c65', 2, [CX, y + 45], [CX, y + 71]); }
    }
    if (built.has('inner')) for (let i = 0; i < 6; i++) {
      const x = CX + (i % 2 ? 1 : -1) * (78 + Math.floor(i / 2) * 34), h = 72 + rand(i + 5) * 34;
      if (Math.abs(x - CX) > reach - 8) continue;
      box(['#ead9b8', '#dcc3a0', '#e6d2c3'][i % 3], x - 15, TOP - h, 30, h); box('#ffd978', x - 5, TOP - h + 8, 9, 11);
      if (!burnt(i + 60, bornWith('inner'))) poly(['#b85542', '#8d6b52', '#c98a4c'][i % 3], [x - 20, TOP - h + 2], [x, TOP - h - 24], [x + 20, TOP - h + 2]);
    }
    for (const t of towers.filter(t => !t.back)) tower(t.x, TOP + 12, t.w, t.h, t.broken, t.seed, t.roof);
    wall(CX - reach, CX + reach, TOP + 22, 54 + g, true);
    tower(CX - 43, TOP + 24, 27, 78 + g, damage > .75, 210, 'flat'); tower(CX + 43, TOP + 24, 27, 78 + g, damage > .68, 220, 'flat');
    c.fillStyle = '#49373b'; c.beginPath(); c.moveTo(CX - 25, TOP + 24); c.lineTo(CX - 25, TOP - 8); c.quadraticCurveTo(CX, TOP - 39, CX + 25, TOP - 8); c.lineTo(CX + 25, TOP + 24); c.fill();
    for (let i = -2; i < 3; i++) line('#8a6a50', 3, [CX + i * 9, TOP + 22], [CX + i * 9, TOP - 12]);
    if (built.has('outerWall')) { wall(CX - reach - 45, CX - 55, TOP + 62, 30); wall(CX + 55, CX + reach + 45, TOP + 62, 30); }
  }

  const trees = Array.from({ length: 18 + g * 4 + (built.has('forest') ? 34 : 0) }, (_, i) => {
    const x = CX + (i % 2 ? 1 : -1) * (plateau + 24 + rand(i + 2) * (W / 2 - plateau));
    return { x, y: hillY(x) + 22 + rand(i + 90) * 46, size: .65 + rand(i + 40) * .55, seed: i };
  }).sort((a, b) => a.y - b.y);
  for (const t of things) if (!t.row) t.y = hillY(t.x) + 34;
  things.sort((a, b) => a.y - b.y);
  const homes = ['cottage', 'manor', 'hut', 'barn'], wooden = [...homes, 'treehouse', 'watchtower', 'tent', 'pavilion'];
  const ruined = t => wooden.includes(t.kind) && burnt(t.seed, t.born);
  const bornWith = name => features.find(f => f.name === name)?.born;

  function thing(t) {
    if (ruined(t) || t.kind === 'cottage') { house(t.x, t.y, t.size * t.scale, t.seed, t.born); return; }
    const r = i => rand(t.seed + i * 1.3), roof = ['#c96b4b', '#6f8f9c', '#d58a50', theme.roof, '#8b6f9e'][Math.floor(r(1) * 5)];
    const around = (n, fn) => { for (let i = 0; i < n; i++) fn((r(i + 2) - .5) * 54, (r(i + 30) - .5) * 14, i); };
    at(t.x, t.y, t.size * t.scale, r(9) < .5 ? -1 : 1, () => ({
      manor() { oval('rgba(28,50,35,.22)', 0, 2, 46, 7); box('#eadcc2', -36, -46, 50, 47); box('#d9c5a3', 12, -30, 26, 31); poly(roof, [-43, -44], [-11, -80], [21, -44]); poly(roof, [8, -28], [25, -50], [43, -28]); for (const x of [-28, -12, 2]) box('#ffdf82', x, -35, 7, 10); box('#674738', -16, -17, 11, 18); },
      hut() { oval('rgba(28,50,35,.22)', 0, 2, 26, 5); poly('#cfae7d', [-18, 1], [-15, -20], [15, -20], [18, 1]); poly('#b98f4e', [-26, -17], [0, -52], [26, -17]); line('#d8b36b', 2, [-15, -20], [0, -48], [15, -20]); box('#5b4033', -5, -15, 10, 16); },
      treehouse() { line('#664a38', 13, [0, 0], [0, -48]); oval('#39724c', -20, -62, 25, 21); oval('#39724c', 22, -62, 24, 20); oval('#559557', 0, -82, 28, 22); box('#b98a5b', -15, -62, 30, 22); poly(roof, [-21, -60], [0, -80], [21, -60]); box('#ffdf82', -5, -56, 10, 9); line('#8c6548', 2, [14, -40], [18, 0]); line('#8c6548', 2, [7, -40], [10, 0]); },
      watchtower() { for (const x of [-11, 11]) line('#76543f', 4, [x, 0], [x * .7, -62]); line('#76543f', 3, [-10, -6], [8, -34], [-8, -58]); box('#9b7148', -15, -76, 30, 15); poly(roof, [-20, -84], [0, -106], [20, -84]); for (const x of [-12, 12]) line('#76543f', 3, [x, -76], [x, -86]); },
      shrine() { box('#b7b0a6', -22, -6, 44, 7); for (const x of [-15, 0, 15]) box('#e2dccf', x - 3, -32, 6, 27); poly('#cfc7b9', [-24, -31], [0, -48], [24, -31]); oval('#ffe49b', 8, -16, 4); },
      tent() { oval('rgba(28,50,35,.22)', 0, 2, 28, 5); for (let i = 0; i < 4; i++) poly(i % 2 ? '#fff0d1' : roof, [-26 + i * 13, 1], [0, -40], [-13 + i * 13, 1]); },
      barn() { oval('rgba(28,50,35,.22)', 0, 2, 38, 6); poly('#a8483e', [-30, 1], [-30, -28], [-18, -46], [18, -46], [30, -28], [30, 1]); line('#f0dfc0', 3, [-30, -28], [-18, -46], [18, -46], [30, -28]); box('#6e3430', -11, -23, 22, 24); line('#f0dfc0', 2, [-11, -23], [11, 0]); line('#f0dfc0', 2, [11, -23], [-11, 0]); },
      well() { box('#a7a099', -13, -14, 26, 15); oval('#4f7c8c', 0, -14, 13, 4); line('#76543f', 3, [-11, -14], [-11, -34]); line('#76543f', 3, [11, -14], [11, -34]); poly(roof, [-19, -32], [0, -46], [19, -32]); },
      pond() { oval('#7f9b62', 0, 0, 42, 13); oval('#79c3cc', 0, -1, 37, 10); line('rgba(255,255,255,.6)', 2, [-16, -3], [-4, -3]); oval('#4f8f57', 14, 1, 7, 2.6); oval('#f4b6c8', 15, -1, 3); for (const x of [-33, -29, 31]) line('#4b7c4a', 2, [x, 0], [x + 2, -18]); },
      flowerbed() { oval('#55894f', 0, 0, 36, 10); around(22, (x, y, i) => oval(['#f7d36b', '#ec8fa5', '#ffffff', '#a98ad6', '#ef8354'][Math.floor(r(50) * 3) + i % 3], x, y * .8 - 3, 3.2)); },
      orchard() { for (const x of [-26, 0, 26]) { line('#664a38', 5, [x, 0], [x, -20]); oval('#4d8a50', x, -31, 14, 14); for (let i = 0; i < 5; i++) oval(r(60) < .5 ? '#e2573f' : '#f0b04a', x + Math.cos(i * 2.4) * 8, -31 + Math.sin(i * 2.4) * 8, 2.4); } },
      pines() { for (const [x, h] of [[-18, .9], [3, 1.2], [21, .75]]) { line('#5c4334', 5, [x, 0], [x, -14]); for (let i = 0; i < 3; i++) poly(['#2e6250', '#3c785b', '#519069'][i], [x - (17 - i * 3) * h, -10 - i * 14 * h], [x, (-40 - i * 13) * h], [x + (17 - i * 3) * h, -10 - i * 14 * h]); } },
      boulders() { for (const [x, w] of [[-18, 17], [6, 23], [26, 11]]) { poly('#8f9490', [x - w, 2], [x - w * .7, -w * .9], [x + w * .2, -w * 1.2], [x + w, 2]); poly('#b4b8ae', [x - w * .7, -w * .9], [x + w * .2, -w * 1.2], [x, -w * .4]); } oval('#6d9a5b', 4, -24, 9, 4); },
      crystals() { const col = ['#82cbd0', '#c39be0', '#f2a7b8'][Math.floor(r(70) * 3)]; for (const [x, h] of [[-14, 26], [0, 46], [13, 32]]) { poly(col, [x - 7, 1], [x - 7, -h * .7], [x, -h], [x + 7, -h * .7], [x + 7, 1]); poly('rgba(255,255,255,.4)', [x - 7, 1], [x - 7, -h * .7], [x, -h], [x - 1, 1]); } },
      statue() { box('#a6a09b', -13, -12, 26, 13); poly('#d5d0c6', [-9, -12], [-7, -40], [7, -40], [9, -12]); oval('#d5d0c6', 0, -47, 7); r(80) < .5 ? line('#d5d0c6', 4, [5, -34], [17, -58]) : poly('#d5d0c6', [-7, -38], [-25, -54], [-9, -22], [9, -22], [25, -54], [7, -38]); },
      sheep() { around(4, (x, y) => { line('#4b423f', 2, [x - 5, y - 4], [x - 5, y + 2]); line('#4b423f', 2, [x + 5, y - 4], [x + 5, y + 2]); oval('#f6f0e2', x, y - 9, 11, 8); oval('#4b423f', x + 10, y - 11, 4.5, 4); }); },
      beehives() { for (const x of [-18, 2, 21]) { box('#76543f', x - 9, -5, 18, 4); for (let i = 0; i < 3; i++) oval('#e2b04a', x, -9 - i * 6, 9 - i * 2, 5); oval('#5b4033', x, -8, 2.5); } },
      campfire() { for (let i = 0; i < 7; i++) oval('#8f9490', Math.cos(i * .9) * 15, Math.sin(i * .9) * 5, 4, 3); line('#5a3b28', 5, [-9, 0], [9, -5]); line('#5a3b28', 5, [-9, -5], [9, 0]); line('#7f593f', 7, [-38, 2], [-24, 2]); line('#7f593f', 7, [24, 2], [38, 2]); },
      pavilion() { box('#d9d2c2', -27, -5, 54, 6); for (const x of [-22, -8, 8, 22]) box('#f2ead9', x - 2, -32, 4, 28); c.fillStyle = roof; c.beginPath(); c.moveTo(-31, -31); c.quadraticCurveTo(0, -68, 31, -31); c.fill(); },
      mushrooms() { for (const [x, h] of [[-19, 22], [3, 40], [22, 17]]) { line('#f3e7d2', h * .25, [x, 0], [x, -h * .7]); c.fillStyle = roof; c.beginPath(); c.ellipse(x, -h * .7, h * .55, h * .5, 0, Math.PI, 0); c.fill(); oval('#fff4dd', x - h * .2, -h * .92, h * .07); oval('#fff4dd', x + h * .16, -h * .98, h * .09); } },
      woodpile() { for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { oval('#76543f', -18 + i * 12 + j * 6, -6 - j * 10, 6.5); oval('#d3aa74', -18 + i * 12 + j * 6, -6 - j * 10, 4); } },
    })[t.kind]());
  }

  function backdrop() {
    box(grad(0, 0, 0, 440, mix(light.sky[0], '#4d4262', threat), mix(light.sky[1], '#b46868', threat), mix(light.sky[2], '#f0a565', threat)), 0, 0, W, H);
    if (light.dark > .3) for (let i = 0; i < 90; i++) oval('rgba(255,255,240,.75)', roll(i + 20) * W, roll(i + 120) * 260, .7 + roll(i + 220) * 1.4);
    const [x, y] = light.sun, sun = c.createRadialGradient(x, y, 12, x, y, 230);
    sun.addColorStop(0, 'rgba(255,245,200,.9)'); sun.addColorStop(.16, 'rgba(255,237,180,.45)'); sun.addColorStop(1, 'rgba(255,225,160,0)');
    box(sun, x - 230, y - 230, 460, 460); oval(mix('#fff7d8', '#ffb36c', threat), x, y, 34);
  }

  function land() {
    const far = theme.far.map((f, i) => mix(f, '#78566a', threat * (.55 + i * .1)));
    ridge(far[0], 390, kind === 'leadership' ? 270 : 170, 4, 128);
    if (kind === 'leadership') for (let i = 0; i <= 10; i++) { const x = i * 128, y = 390 - 270 * (.25 + .75 * rand(4 + i)); poly('rgba(255,252,242,.8)', [x, y], [x - 21, y + 32], [x - 5, y + 25], [x + 6, y + 38], [x + 25, y + 29]); }
    ridge(far[1], 420, kind === 'ai' ? 150 : 95, 70, 92);
    if (kind === 'projects') { box(grad(0, 365, 0, 470, mix('#66bac9', '#735e78', threat), mix('#3889a3', '#554a64', threat)), 0, 365, W, 130); for (let i = 0; i < 38; i++) { const x = rand(i) * W, y = 374 + rand(i + 60) * 72; line('rgba(255,255,255,.3)', 2, [x, y], [x + 24, y]); } }
    if (kind === 'ai') for (let i = 0; i < 9; i++) { const x = 40 + i * 150, h = 45 + 65 * rand(i + 8); poly(['#82cbd0', '#b5a0de', '#7aabd2'][i % 3], [x - 12, 438], [x - 7, 438 - h * .7], [x + 4, 438 - h], [x + 15, 438]); poly('rgba(255,255,255,.35)', [x - 5, 438], [x - 1, 438 - h * .7], [x + 4, 438 - h], [x + 4, 438]); }

    const worn = Math.max(threat * .6, damage * .7);
    c.fillStyle = grad(0, TOP, 0, H, mix('#a9cb72', '#7c7951', worn), mix('#5e995d', '#4e5846', worn)); c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) c.lineTo(x, hillY(x) + 12 + Math.sin(x / 50) * 3);
    c.lineTo(W, H); c.fill();
    trees.forEach(t => tree(t.x, t.y, t.size, t.seed));
    if (built.has('village')) for (let i = 0; i < 9; i++) { const x = CX - plateau - 25 - (i % 5) * 46, y = hillY(x) + 26 + Math.floor(i / 5) * 25; house(x, y, .62, i + 30, bornWith('village')); }
    castle();

    c.fillStyle = grad(0, 470, 0, H, mix('#8dbb62', '#736f4a', threat * .55), mix('#437f4e', '#3e4c3f', threat * .6)); c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) c.lineTo(x, groundY(x));
    c.lineTo(W, H); c.fill();
    for (const [fill, e] of [['#b99b6b', 4], ['#dec58e', 0]]) { c.fillStyle = fill; c.beginPath(); c.moveTo(CX - 22 - e, TOP + 24); c.bezierCurveTo(CX - 75 - e, 450, CX + 25 - e, 500, CX - 125 - e, H); c.lineTo(CX + 25 + e, H); c.bezierCurveTo(CX + 75 + e, 505, CX - 5 + e, 450, CX + 22 + e, TOP + 24); c.fill(); }
    for (const [color, width] of [['#467e72', 42], ['#6dbdc7', 33]]) { const left = [], right = []; for (let y = 478; y <= 660; y += 6) { const w = width / 2 * Math.min(1, .12 + (y - 478) / 90); left.push([riverX(y) - w, y]); right.unshift([riverX(y) + w, y]); } poly(color, ...left, ...right); }

    if (built.has('gardens')) for (const side of [-1, 1]) {
      const x = CX + side * 118;
      oval('#55894f', x, 500, 62, 17); oval('#79b060', x, 498, 54, 13);
      for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34); oval(['#f7d36b', '#ec8fa5', '#ffffff', '#a98ad6'][i % 4], x + Math.cos(a) * r * 50, 497 + Math.sin(a) * r * 11, 3.2); }
      oval('#3d7048', x, 487, 11, 14); oval('#62995a', x - 3, 483, 7, 8);
    }
    if (built.has('fields')) for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) { const x = 60 + f * 100, y = 535 + i * 9; line(['#e0bc57', '#cfa94d', '#b9c45d'][f], 5, [x - i * 4, y], [x + 72 - i * 4, y + 3]); }
    if (built.has('bridge')) { const y = 552, x = riverX(y); line('#8b7c72', 18, [x - 44, y], [x - 18, y - 17], [x + 18, y - 17], [x + 44, y]); line('#d5c3a5', 9, [x - 44, y - 3], [x - 18, y - 21], [x + 18, y - 21], [x + 44, y - 3]); }
    if (built.has('springs')) { oval('#d5c8b0', 820, 590, 62, 17); oval('#86d3d2', 820, 588, 53, 12); }
    if (built.has('ruins')) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, x = 1165 + Math.cos(a) * 62, y = 545 + Math.sin(a) * 18, h = 30 + rand(i) * 25; poly('#a9aaa0', [x - 8, y], [x - 6, y - h], [x + 5, y - h - 5], [x + 9, y]); oval('#6d9a5b', x - 2, y - h + 3, 7, 4); }
    things.forEach(thing);
    if (built.has('market')) for (let i = 0; i < 4; i++) at(720 + i * 53, 500 + (i % 2) * 22, .9, 1, () => { box('#76543f', -16, -12, 32, 12); for (let j = 0; j < 4; j++) poly(j % 2 ? '#fff0d1' : theme.roof, [-21 + j * 10.5, -15], [-14 + j * 7, -34], [-7 + j * 7, -34], [-10.5 + j * 10.5, -15]); });
    if (built.has('statues')) for (const x of [CX - 145, CX + 125]) { box('#a6a09b', x - 12, 462, 24, 24); poly('#d5d0c6', [x - 8, 462], [x - 6, 428], [x + 6, 428], [x + 8, 462]); oval('#d5d0c6', x, 421, 7); line('#d5d0c6', 4, [x + 5, 435], [x + 15, 408]); }
    if (light.dark) { c.globalCompositeOperation = 'source-atop'; box(`rgba(24,32,76,${light.dark})`, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
  }

  // Moving parts
  const bob = (t, p) => Math.abs(Math.sin(t * 5 + p)) * 2.5;

  function flag(x, y, t, size = 1, color = theme.roof) {
    line('#5d4639', 2.5 * size, [x, y], [x, y - 32 * size]);
    const edge = (i, dy) => [x + i * 3.6 * size, y + (dy + Math.sin(t * 4 - i * .7 + x) * i * .45) * size];
    const top = [], bottom = [];
    for (let i = 0; i <= 8; i++) { top.push(edge(i, -31)); bottom.unshift(edge(i, -16 - i * .7)); }
    poly(color, ...top, ...bottom);
  }

  function soldier(x, y, size, dir, t, p, foe) {
    const step = Math.sin(t * 6 + p) * 4;
    at(x, y - bob(t, p), size, dir, () => {
      oval('rgba(25,30,30,.25)', 0, 2 + bob(t, p), 11, 3);
      line('#453a3d', 4, [-2, -9], [-3 + step, 0]); line('#453a3d', 4, [3, -9], [3 - step, 0]);
      poly(foe ? foeLook[1] : theme.roof, [-7, -8], [-6, -23], [6, -23], [8, -8]);
      oval(foe ? foeLook[0] : '#efbd92', 1, -28, 6); if (foe) poly(foeLook[0], [5, -29], [15, -33], [7, -25]);
      poly(foe ? '#3e343f' : '#c8d2d6', [-7, -29], [-4, -36], [4, -37], [8, -29]);
      line('#765642', 2, [11, 0], [13, -42]); poly('#d8dadb', [10, -41], [13, -51], [16, -41]);
      oval(foe ? '#3e343f' : '#f2cc6c', 7, -15, 6, 8); oval(foe ? '#b34a3e' : theme.roofDark, 7, -15, 3, 4);
    });
  }

  function knight(x, y, size, dir, t, p) {
    const run = Math.sin(t * 10 + p);
    at(x, y - Math.abs(run) * 4, size, dir, () => {
      oval('rgba(25,30,30,.2)', 0, 4, 28, 4);
      for (const [lx, q] of [[-14, 1], [-9, -1], [11, -1], [16, 1]]) line('#795039', 4, [lx, -14], [lx + run * q * 8, 0]);
      oval('#a87250', 0, -20, 22, 10); poly('#a87250', [12, -24], [24, -43], [35, -35], [29, -29], [22, -19]); line('#4c3834', 5, [14, -30], [23, -42]); line('#4c3834', 4, [-21, -22], [-31, -12 + run * 3]);
      poly(theme.roof, [-13, -13], [-10, -29], [9, -29], [12, -13]); poly('#c8d2d6', [-6, -28], [-5, -44], [6, -44], [7, -28]); oval('#dce3e4', 1, -49, 7); line(theme.roof, 5, [0, -56], [-9, -61]);
      line('#765642', 3, [-8, -34], [47, -41]); poly('#e9eced', [45, -45], [57, -42], [45, -38]);
    });
  }

  function villager(x, y, size, dir, t, i) {
    at(x, y - bob(t * .7, i), size, dir, () => {
      oval('rgba(25,30,30,.2)', 0, 2, 10, 3); poly(['#4f7890', '#b8694f', '#758b4e', '#8f668d'][i % 4], [-8, 0], [-4, -21], [5, -21], [9, 0]);
      oval(i % 2 ? '#b57f5c' : '#efbd92', 1, -26, 6); oval('#503c32', -1, -30, 6, 4);
    });
  }

  function fire(x, y, size, t) {
    for (let i = 0; i < 3; i++) {
      const h = [46, 32, 18][i] * size * (1 + .22 * Math.sin(t * 9 + x + i * 2)), w = [17, 11, 6][i] * size, sway = Math.sin(t * 5 + x) * 5 * size;
      c.fillStyle = ['#de4d2d', '#f59a38', '#ffe27a'][i]; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 1.1, y - h * .5, x + sway, y - h); c.quadraticCurveTo(x + w * 1.3, y - h * .35, x + w, y); c.quadraticCurveTo(x, y + 6 * size, x - w, y); c.fill();
    }
  }

  function smoke(x, y, size, t, dark) {
    for (let i = 0; i < 9; i++) {
      const a = (t * .11 + i / 9 + rand(x)) % 1;
      c.globalAlpha = (1 - a) * Math.min(1, a * 6) * (dark ? .42 : .3);
      oval(dark ? '#3f3440' : '#ffffff', x + a * 75 * size + Math.sin(a * 8 + i) * 7, y - a * 165 * size, (7 + a * 28) * size);
    }
    c.globalAlpha = 1;
  }

  const foes = Array.from({ length: s.foes ?? s.waves * 8 }, (_, i) => {
    const dir = roll(i + 300) < .5 ? -1 : 1;
    return { x: CX - dir * (215 + roll(i + 350) * 400), y: 498 + roll(i + 400) * 105, dir, i };
  }).sort((a, b) => a.y - b.y);

  function catapult(x, y, dir, t, p) {
    const cycle = (t / 4.5 + p) % 1, arm = cycle < .12 ? cycle / .12 : Math.max(0, 1 - (cycle - .12) / .5), target = [CX - dir * reach * .75, TOP - 25];
    at(x, y, 1.15, dir, () => {
      line('#573e32', 7, [-30, -10], [30, -10]); line('#76543f', 6, [-19, -10], [0, -38], [19, -10]);
      c.save(); c.translate(0, -34); c.rotate(-1.1 + arm * 1.6); line('#8c6548', 6, [0, 12], [0, -43]); oval('#503d37', 0, -44, 8, 5); c.restore();
      for (const wx of [-22, 22]) { oval('#443431', wx, -5, 11); oval('#8c6548', wx, -5, 6); }
    });
    if (cycle > .1 && cycle < .48) { const a = (cycle - .1) / .38, rx = x + (target[0] - x) * a, ry = y - 60 + (target[1] - y + 60) * a - Math.sin(a * Math.PI) * 150; oval('#4e4548', rx, ry, 9); fire(rx, ry + 3, .42, t); }
    if (cycle >= .48 && cycle < .68) { const a = (cycle - .48) / .2; c.globalAlpha = 1 - a; for (let i = 0; i < 9; i++) oval(i % 2 ? '#e2c79a' : '#87717a', target[0] + Math.cos(i * .8) * a * 48, target[1] - Math.sin(i * .6) * a * 45 + a * a * 22, 7 * (1 - a * .4)); c.globalAlpha = 1; }
  }

  function arrows(t) {
    for (let i = 0; i < 5 + s.waves * 2; i++) {
      const a = (t * .45 + roll(i + 8)) % 1.6; if (a > 1) continue;
      const dir = i % 2 ? 1 : -1, x0 = CX + dir * reach * (.3 + .6 * roll(i + 500)), x1 = x0 + dir * (180 + 130 * roll(i + 520)), pos = q => [x0 + (x1 - x0) * q, TOP - 45 + 180 * q * q - Math.sin(q * Math.PI) * 65];
      line('#4d3a36', 2.5, pos(Math.max(0, a - .05)), pos(a));
    }
  }

  function dragon(t) {
    const a = t * .28 + roll(6) * 6, x = CX + Math.cos(a) * 420, y = 125 + Math.sin(a * 2) * 48, dir = Math.sin(a) > 0 ? -1 : 1, f = Math.sin(t * 4);
    at(x, y, 1.15, dir, () => {
      c.fillStyle = '#51303f'; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-35, -70 * f - 20, -87, -55 * f); c.quadraticCurveTo(-60, -20 * f, -62, 4 * f); c.quadraticCurveTo(-38, -8 * f, -34, 14); c.lineTo(12, 8); c.fill();
      c.strokeStyle = '#753b45'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-72, 28); c.quadraticCurveTo(-45, 4, 0, 4); c.quadraticCurveTo(28, 5, 43, -14); c.stroke();
      oval('#753b45', 0, 5, 30, 13); poly('#753b45', [38, -23], [58, -20], [74, -10], [50, -5], [37, -10]); poly('#e0b277', [41, -22], [33, -37], [49, -22]); oval('#ffe27a', 55, -17, 2.5);
      c.fillStyle = '#934b4d'; c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(-9, -87 * f - 18, -57, -80 * f); c.quadraticCurveTo(-35, -37 * f, -40, -8 * f); c.quadraticCurveTo(-18, -17 * f, -18, 8); c.fill();
    });
    if (Math.sin(t * .9) > .3) for (let i = 0; i < 7; i++) fire(x + dir * (82 + i * 12), y - 2 + i * 7, .25 + i * .07, t + i);
  }

  function windmill(t) {
    const x = 215, y = 500;
    poly(grad(x - 22, 0, x + 22, 0, '#f2e4c7', '#bca88e'), [x - 23, y], [x - 14, y - 70], [x + 14, y - 70], [x + 23, y]); poly(theme.roof, [x - 19, y - 68], [x, y - 94], [x + 19, y - 68]); box('#6e4c3c', x - 6, y - 22, 12, 22);
    c.save(); c.translate(x, y - 66); c.rotate(t * .7); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); line('#76543f', 4, [0, 0], [0, -54]); box('rgba(255,247,222,.95)', 2, -53, 14, 39); } c.restore(); oval('#76543f', x, y - 66, 5);
  }

  function balloon(t) {
    const x = 250 + Math.sin(t * .08) * 90, y = 150 + Math.sin(t * .5) * 9;
    for (let i = 0; i < 5; i++) oval(i % 2 ? '#fff0ce' : theme.roof, x, y, 42 * (1 - i * .23), 49);
    line('#76543f', 1.5, [x - 20, y + 42], [x - 9, y + 68]); line('#76543f', 1.5, [x + 20, y + 42], [x + 9, y + 68]); box('#9a6a43', x - 11, y + 67, 22, 15);
  }

  function skyVisitor(t) {
    if (visitor === 'whale') { const x = (t * 11 + roll(9) * 1500) % 1600 - 160, y = 120 + Math.sin(t * .4) * 14; at(x, y, 1.3, 1, () => { const tail = Math.sin(t * 1.1) * 9; poly('#6288ad', [-62, 0], [-108, -18 + tail], [-96, 2 + tail], [-110, 20 + tail]); oval('#6f97ba', 0, 0, 72, 27); oval('#dbe6e6', 12, 10, 54, 15); oval('#2e4257', 48, -3, 3.5); oval('#56799c', -2, 19, 24, 7, .6 + Math.sin(t) * .25); }); }
    if (visitor === 'giant') { const x = (t * 7 + roll(9) * W) % 1500 - 100, sway = Math.sin(t * .7) * 8; c.globalAlpha = .55; const col = '#5d8283'; line(col, 25, [x - 22, 300], [x - 25 + sway, 420]); line(col, 25, [x + 22, 300], [x + 25 - sway, 420]); oval(col, x, 270, 50, 72); line(col, 17, [x - 42, 245], [x - 64 - sway, 340]); line(col, 17, [x + 42, 245], [x + 64 - sway, 340]); oval(col, x + sway * .3, 188, 34, 31); line(col, 6, [x - 18, 165], [x - 38, 126], [x - 55, 119]); line(col, 6, [x + 18, 165], [x + 38, 126], [x + 55, 119]); oval('#fff4b8', x - 11, 187, 4); oval('#fff4b8', x + 11, 187, 4); c.globalAlpha = 1; }
    if (visitor === 'lanterns') for (let i = 0; i < 16; i++) { const a = (t * .018 + roll(i + 40)) % 1, x = roll(i + 60) * W + Math.sin(t * .4 + i) * 22, y = 420 - a * 440; oval('rgba(255,196,92,.25)', x, y, 20); poly('#ffc765', [x - 7, y - 9], [x + 7, y - 9], [x + 5, y + 8], [x - 5, y + 8]); oval('#fff0b5', x, y + 4, 3.5); }
  }

  function scaffold(t) { // builders at whatever was raised last
    const n = towers[towers.length - 1], x = n.x, base = n.back ? TOP : TOP + 14, top = base - n.h * (n.broken ? .5 : .95), side = n.x < CX ? -1 : 1, x0 = x + side * (n.w / 2 + 4), x1 = x0 + side * 34;
    for (const px of [x0, x1]) line('#9b7148', 4, [px, base], [px, top]);
    for (let y = base - 14; y > top; y -= 37) { line('#c79a61', 5, [x0, y], [x1, y]); line('#9b7148', 2, [x0, y], [x1, y - 34]); }
    for (let i = 0; i < 2; i++) at((x0 + x1) / 2 + i * 12 - 6, base - 53 - i * 37, .72, -side, () => { poly('#4f7890', [-6, 0], [-5, -17], [6, -17], [7, 0]); oval('#efbd92', 0, -23, 6); poly('#e3b84f', [-9, -24], [0, -32], [9, -24]); c.save(); c.translate(6, -13); c.rotate(Math.sin(t * 6 + i) * .6); line('#73513c', 3, [0, 0], [15, -5]); box('#666', 11, -11, 7, 11); c.restore(); });
  }

  function falling(t) {
    if (weather === 'clear') return;
    for (let i = 0; i < 110; i++) {
      const a = roll(i + 700), b = roll(i + 900);
      if (weather === 'rain') { const x = (a * W + t * 120) % W, y = (b * H + t * 620) % H; line('rgba(220,240,250,.4)', 1.5, [x, y], [x - 4, y - 18]); }
      if (weather === 'snow') oval('rgba(255,255,255,.85)', (a * W + Math.sin(t + i) * 20 + t * 12) % W, (b * H + t * (24 + a * 24)) % H, 1.5 + b * 2.5);
      if (weather === 'petals' && i < 45) oval('#f5b9c4', (a * W + t * 45) % W, (b * H + t * 32 + Math.sin(t + i) * 15) % H, 5, 2.5, t + i);
      if (weather === 'fireflies' && i < 45) { c.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 1.5 + i)); oval('#fff0a0', a * W + Math.sin(t * .6 + i) * 35, 420 + b * 200 + Math.cos(t * .5 + i) * 18, 2.6); c.globalAlpha = 1; }
    }
  }

  // The toolkit that invented additions draw with.
  const kit = {
    get c() { return c; }, W, H, rand, mix, grad, poly, oval, box, line, at, fire, smoke, flag, soldier, knight, villager, groundY, hillY, riverX, theme, state: s,
    castle: { x: CX, ground: TOP, reach, keepTop: TOP - keep.h, wallTop: TOP - 32 - g },
  };
  const broken = new Set();
  function invented(layer, t) {
    for (const a of additions) {
      if (broken.has(a) || (a.layer || 'front') !== layer || (a.when && !a.when(s))) continue;
      c.save();
      try { a.draw(kit, t); } catch (error) { broken.add(a); console.error('Addition failed:', a.found, error); }
      c.restore(); c.globalAlpha = 1;
    }
  }

  function frame(t) {
    c.drawImage(layers[0], 0, 0, W, H);
    for (let i = 0; i < 6; i++) cloud((roll(i + 30) * 1600 + t * (5 + i * 1.5)) % 1600 - 160, 62 + roll(i + 12) * 135, .7 + roll(i + 22) * .7, visit + i * 40);
    skyVisitor(t);
    invented('sky', t);
    if (!s.waves) { if (built.has('balloon')) balloon(t); for (let i = 0; i < 7; i++) { const x = (t * 24 + i * 34 + roll(5) * 1400) % 1450 - 80, y = 130 + Math.abs(i - 3) * 15 + Math.sin(t + i) * 5, f = Math.sin(t * 7 + i) * 6; line('#536970', 2.2, [x - 9, y - f], [x, y], [x + 9, y - f]); } }
    c.drawImage(layers[1], 0, 0, W, H);

    if (kind === 'projects' && damage < .85) for (const [p, size] of [[70, .85], [1120, 1.1]]) { const x = p + Math.sin(t * .09 + p) * 42; if (hillY(x) > 440) at(x, 432 + Math.sin(t * 1.4 + p) * 2, size, 1, () => { poly('#70503c', [-27, 0], [27, 0], [18, 13], [-19, 13]); line('#70503c', 3, [0, 0], [0, -55]); poly('#fff2d4', [3, -52], [31, -8], [3, -8]); poly(theme.roof, [-3, -46], [-23, -8], [-3, -8]); }); }
    const spire = TOP - keep.h - 44 - g - keep.w * .42 * 1.35;
    if (kind === 'ai' && !keep.broken) { const y = spire - 26 + Math.sin(t * 1.3) * 5; c.globalAlpha = .28 + .1 * Math.sin(t * 2); oval('#93f3ed', CX, y, 31); c.globalAlpha = 1; poly('#5fcfd0', [CX - 11, y], [CX, y - 22], [CX + 11, y], [CX, y + 22]); poly('#d2fff5', [CX - 11, y], [CX, y - 22], [CX, y + 22]); for (let i = 0; i < 3; i++) oval('#b9aee0', CX + Math.cos(t * .7 + i * 2.1) * 46, y + Math.sin(t * .7 + i * 2.1) * 13, 5); }
    if (built.has('windmill')) windmill(damage > .6 ? 0 : t);

    for (const tw of towers) if (!tw.broken) flag(tw.x, (tw.back ? TOP : TOP + 12) - tw.h - 8 - roofHeight(tw.w, tw.roof), t, .7);
    if (!keep.broken && damage <= .7 && kind !== 'ai') flag(CX, spire, t, 1.15);
    const guards = s.waves ? 9 : 4;
    for (let i = 0; i < guards; i++) { const x = CX - reach * .9 + i * reach * 1.8 / (guards - 1); if (Math.abs(x - CX) > 60) soldier(x + (s.waves ? 0 : Math.sin(t * .35 + i) * 18), TOP - 32 - g, .5, x < CX ? -1 : 1, s.waves ? 0 : t * .5, i, false); }

    if (damage > .1) towers.filter(tw => tw.broken).forEach((tw, i) => { const y = TOP + 5 - tw.h * .42; smoke(tw.x, y, .9, t + i * 3, true); if (s.waves) fire(tw.x - 4, y + 10, .75, t); });
    if (s.waves) fire(CX - reach * (roll(7) - .5) * 1.4, TOP - 20, .6, t);
    for (const h of things) {
      const size = h.size * h.scale;
      if (ruined(h)) { smoke(h.x, h.y - 25 * size, .55, t + h.seed, true); if (s.waves) fire(h.x, h.y - 12, .5, t); }
      else if (h.kind === 'cottage' && !s.waves) smoke(h.x + 13 * size, h.y - 58 * size, .3, t + h.seed, false);
      else if (h.kind === 'campfire' && !s.waves) fire(h.x, h.y - 2, .5 * size, t);
    }
    if (['grew', 'repaired'].includes(s.lastChange) && !s.waves) scaffold(t);
    for (let i = 0; i < 12; i++) { const y = 530 + (i * 13 + t * 16) % 112, x = riverX(y); line('rgba(235,255,250,.6)', 2, [x - 9 + i % 3 * 5, y], [x + 1 + i % 3 * 5, y + 3]); }
    if (built.has('springs')) for (let i = 0; i < 9; i++) { const a = (t * .5 + i / 9) % 1; oval('rgba(225,255,252,.75)', 820 + Math.sin(i * 2.4) * a * 30, 586 - Math.sin(a * Math.PI) * 45, 3.5); }
    if (built.has('lanterns')) for (let i = 0; i < 5; i++) { const x = CX - 55 - i * 11 + (i % 2) * 110, y = 480 + i * 31; line('#5d4639', 3, [x, y], [x, y - 34]); oval(`rgba(255,205,105,${.22 + .07 * Math.sin(t * 3 + i)})`, x, y - 38, 17); oval('#ffe49b', x, y - 38, 5, 7); }

    if (s.scouts) for (let i = 0; i < 4; i++) { const x = (roll(8) < .5 ? 92 : 1050) + i * 47 + Math.sin(t * .4 + i) * 5, y = hillY(x) + 16; soldier(x, y, .85, roll(8) < .5 ? 1 : -1, t * .25, i, true); line('#4d3830', 3, [x - 11, y - 8], [x - 11, y - 34]); fire(x - 11, y - 32, .32, t + i); }
    for (const f of foes) soldier(f.x + f.dir * Math.sin(t * .6 + f.i) * 12, f.y, 1.02, f.dir, t, f.i, true);
    for (let i = 0; i < Math.min(4, s.waves); i++) { const dir = (i + (roll(10) < .5)) % 2 ? -1 : 1; catapult(CX - dir * (400 + roll(i + 600) * 180), 580 + i * 9, dir, t, roll(i + 610)); }
    if (s.waves) arrows(t);
    if (s.waves >= 3) dragon(t);
    if (s.waves) for (let i = 0; i < 4; i++) flag(90 + i * 320 + roll(i + 620) * 100, 560 + (i % 2) * 35, t, 1.2, '#842f35');

    if (s.repelled && !s.waves) { // the last attackers are chased away, with a quiet gap between charges
      const run = (t + 4) % 18, n = 5 + s.repelled * 2;
      if (run < 13) for (let i = 0; i < n; i++) { const dir = roll(i + 640) < .5 ? 1 : -1, y = 515 + roll(i + 660) * 90, x = CX + dir * (90 + run * 72 + roll(i + 680) * 90); soldier(x + dir * 115, y, 1, dir, t * 1.7, i, true); if (i < 6) knight(x - dir * 25, y + 7, 1, dir, t, i); }
    } else if (!s.waves) {
      const people = Math.min(26, Math.round(s.population / 55) + (built.has('crowd') ? 8 : 0));
      for (let i = 0; i < people; i++) {
        const a = (t * .022 + roll(i + 630)) % 1, q = a < .5 ? a * 2 : 2 - a * 2;
        if (i < 8) villager(CX - 42 + q * 42 + (i % 3 - 1) * 14, 600 - q * 170, .9 - q * .3, a < .5 ? 1 : -1, t, i);
        else villager(CX + (roll(i + 900) < .5 ? -1 : 1) * (130 + roll(i + 920) * 270) + Math.sin(t * .2 + i) * 35, 525 + roll(i + 940) * 85, .85, Math.cos(t * .2 + i) > 0 ? 1 : -1, t, i);
      }
      if (s.happiness >= 75) { // dancing, and fireworks when they are overjoyed
        const x = 935, y = 596;
        fire(x, y, .7, t);
        for (let i = 0; i < 7; i++) { const a = t * .7 + i / 7 * 6.28; villager(x + Math.cos(a) * 56, y + Math.sin(a) * 17 - Math.abs(Math.sin(t * 5 + i)) * 7, .85, Math.sin(a) > 0 ? -1 : 1, t * 1.5, i); }
        if (s.happiness >= 90) for (let i = 0; i < 3; i++) { const p = (t * .3 + i / 3) % 1, n = Math.floor(t * .3 + i / 3), bx = 180 + rand(n * 3 + i) * 920, by = 60 + rand(n * 5 + i) * 110; if (p < .25) oval('#fff0b5', bx, by + (.25 - p) * 900, 3); else { c.globalAlpha = 1 - (p - .25) / .75; for (let j = 0; j < 22; j++) { const r = (p - .25) * 105, b = j / 22 * 6.28; oval(['#ffd766', '#ff9fb0', '#9ff0e0'][i], bx + Math.cos(b) * r, by + Math.sin(b) * r + p * p * 22, 3); } c.globalAlpha = 1; } }
      }
      if (built.has('riders')) for (let i = 0; i < 2; i++) knight(CX - 330 + i * 60 + Math.sin(t * .16) * 120, 604, .95, Math.cos(t * .16) > 0 ? 1 : -1, t * .7, i);
      if (visitor === 'deer') for (let i = 0; i < 3; i++) { const x = 870 + i * 38 + Math.sin(t * .12 + i) * 18, y = 535 + i * 13, graze = Math.sin(t * .5 + i * 2) > 0; at(x, y, .9, -1, () => { for (const lx of [-13, -8, 8, 13]) line('#7c5339', 3, [lx, -14], [lx, 0]); oval('#b67d4f', 0, -20, 18, 9); if (graze) { line('#b67d4f', 7, [14, -23], [24, -8]); oval('#b67d4f', 27, -5, 7, 4.5); } else { line('#b67d4f', 7, [14, -23], [21, -40]); oval('#b67d4f', 25, -42, 7, 4.5); line('#7c5339', 2, [20, -45], [14, -57], [10, -55]); line('#7c5339', 2, [22, -46], [24, -60]); } oval('#fff0d8', -17, -23, 4); }); }
    }
    invented('front', t);

    if (s.waves) for (let i = 0; i < 35; i++) { const a = (t * .09 + roll(i + 800)) % 1; c.globalAlpha = 1 - a; oval('#ffb052', (roll(i + 840) * W + t * 12 + Math.sin(t + i) * 18) % W, 600 - a * 480, 2 + roll(i + 880)); }
    c.globalAlpha = 1;
    for (let i = 0; i < 150; i++) { const x = i * 8.7, h = 13 + rand(i) * 22, sway = Math.sin(t * 1.4 + x * .015) * 5; line(mix(i % 3 ? '#346f46' : '#6aa052', '#2b3a44', Math.max(threat * .7, light.dark)), 3, [x, H + 3], [x + sway * .4, H - h * .6], [x + sway, H - h]); if (i % 6 === 0 && damage < .5) oval(['#fff1a8', '#f3b2b0', '#ffffff', theme.roof][i / 6 % 4], x + sway, H - h, 4.2); }
    falling(t);
  }

  let layers, scale = 0, clock = 2, last = 0, visible = true, request = 0;
  function layout() {
    const next = Math.min(2.5, Math.max(.4, canvas.clientWidth * (window.devicePixelRatio || 1) / W));
    if (!canvas.clientWidth || Math.abs(next - scale) < .01) return;
    scale = next; canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale);
    layers = [backdrop, land].map(draw => { const off = document.createElement('canvas'); off.width = canvas.width; off.height = canvas.height; c = off.getContext('2d'); c.scale(scale, scale); draw(); return off; });
    c = canvas.getContext('2d'); c.fillText = c.strokeText = () => {}; // no text in the illustration
    c.setTransform(scale, 0, 0, scale, 0, 0); frame(clock);
  }

  // Playback stops off screen, and stays still when the system asks for reduced motion.
  const names = { gardens: 'gardens', inner: 'homes inside the walls', village: 'a hillside village', forest: 'a forest', crowd: 'a busier road', fields: 'fields', windmill: 'a windmill', outerWall: 'an outer wall', market: 'a market', bridge: 'a bridge', statues: 'statues', balloon: 'a balloon', blossoms: 'blossom trees', lanterns: 'road lanterns', riders: 'mounted knights', ruins: 'a stone circle', springs: 'a spring' };
  const listed = [...built].filter(Boolean).map(f => names[f]);
  const plurals = { hut: 'huts', sheep: 'flocks of sheep', tent: 'tents', crystals: 'crystal clusters', boulders: 'boulder piles', pines: 'pine groves', mushrooms: 'mushroom rings', beehives: 'beehive rows' };
  const singles = { sheep: 'a flock of sheep', orchard: 'an orchard', crystals: 'a crystal cluster', boulders: 'a boulder pile', pines: 'a pine grove', mushrooms: 'a mushroom ring', beehives: 'a row of beehives' };
  for (const kind of thingKinds) { const n = things.filter(t => t.kind === kind).length; if (n) listed.push(n === 1 ? singles[kind] || `a ${kind}` : `${n} ${plurals[kind] || kind + 's'}`); }
  if (towers.length > 2) listed.unshift(towers.length === 3 ? 'a new tower' : `${towers.length - 2} new towers`);

  // The event log: one sentence for each thing that changed in the picture, worked out by comparing
  // what stood before and after. history is the list from kingdom.py, newest first.
  const arrival = {
    gardens: 'Gardens were planted on both sides of the road.', inner: 'Homes were built inside the walls.', village: 'A village grew up on the hillside.',
    forest: 'A forest spread around the castle.', crowd: 'The road to the gate became busier.', fields: 'Fields were plowed and sown.', windmill: 'A windmill started turning.',
    outerWall: 'An outer wall went up.', market: 'A market opened beside the road.', bridge: 'A bridge was built over the river.', statues: 'Two statues were raised beside the road.',
    balloon: 'A balloon took off over the valley.', blossoms: 'Trees burst into blossom.', lanterns: 'Lanterns were lit along the road.', riders: 'Mounted knights began to patrol.',
    ruins: 'A ring of old stones came to light.', springs: 'A spring broke through the ground.',
  };
  const verbs = { sheep: 'came to graze', campfire: 'was lit', tent: 'was pitched', pond: 'formed', flowerbed: 'bloomed', orchard: 'was planted', pines: 'took root', boulders: 'rolled in', crystals: 'grew out of the ground', mushrooms: 'sprang up', beehives: 'was set out', woodpile: 'was stacked', statue: 'was raised', well: 'was dug' };
  const capital = text => text[0].toUpperCase() + text.slice(1);
  const one = t => singles[t.kind] || `a ${t.kind}`;
  const side = x => x < CX - 190 ? 'on the left' : x > CX + 190 ? 'on the right' : 'near the road';
  const towerName = t => `${{ cone: 'pointed', dome: 'domed', spire: 'tall-roofed', flat: 'flat-topped' }[t.roof]} tower ${t.x < CX ? 'on the left' : 'on the right'}`;
  const parts = [[.62, "The keep's corner turrets"], [.68, 'The right gate tower'], [.7, 'The top of the keep'], [.75, 'The left gate tower'], [.8, 'The keep itself']];
  function describe(history) {
    let was = { strength: 100, seed: 0, foes: 0, waves: 0, built: 0, done: false, happiness: 60 };
    return [...history].reverse().map(is => {
      const good = [], bad = [];
      const before = { damage: 1 - was.strength / 100, seed: was.seed }, after = { damage: 1 - is.strength / 100, seed: is.seed };
      const isNew = t => t.order <= is.built ? t.order > was.built : t.order === Infinity && is.done && !was.done;
      const stood = t => t.order <= was.built && !(t.gone <= is.built);
      const compare = (fell, down, up) => { const a = fell(before), b = fell(after); if (b && !a) bad.push(down); if (a && !b) good.push(up); };

      if (is.kind === 'scouts') bad.push('Enemy scouts lit torches on the ridge.');
      if (is.foes > was.foes) bad.push(`${plural(is.foes - was.foes, 'attacker')} marched into the valley.`);
      if (Math.min(4, is.waves) > Math.min(4, was.waves)) bad.push('A catapult was rolled into place.');
      if (is.waves >= 3 && was.waves < 3) bad.push('A dragon came and circled the castle.');
      if (is.waves < 3 && was.waves >= 3) good.push('The dragon flew away.');
      if (is.waves < was.waves) good.push(is.waves ? `${plural(Math.max(1, was.foes - is.foes), 'attacker')} fled. The rest are still here.` : 'The last attackers were chased out of the valley.');

      for (const t of towers) if (stood(t)) compare(w => towerFalls(t.i, t.born, w), `The ${towerName(t)} collapsed.`, `The ${towerName(t)} was rebuilt.`);
      for (const [limit, name] of parts) compare(w => w.damage > limit, `${name} broke apart.`, `${name} stood whole again.`);
      for (const t of [...things, ...replaced]) if (stood(t) && wooden.includes(t.kind)) compare(w => burnt(t.seed, t.born, w), `${capital(one(t))} ${side(t.x)} burned down.`, `${capital(one(t))} ${side(t.x)} was rebuilt.`);
      for (const [name, n, from, where] of [['village', 9, 30, 'in the hillside village'], ['inner', 6, 60, 'inside the walls']]) {
        const f = features.find(f => f.name === name);
        if (!f || !stood(f)) continue;
        const count = w => Array.from({ length: n }, (_, i) => burnt(from + i, f.born, w)).filter(Boolean).length, change = count(after) - count(before);
        if (change > 0) bad.push(`${plural(change, 'home')} ${where} burned.`);
        if (change < 0) good.push(`${plural(-change, 'home')} ${where} ${change === -1 ? 'was' : 'were'} repaired.`);
      }
      const charred = w => trees.filter(t => t.seed < 18 && treeBurnt(t.seed, w)).length;
      if (charred(after) > charred(before)) bad.push('Fire spread through the trees.');
      if (charred(after) < charred(before)) good.push('Burnt trees turned green again.');
      if (is.strength < was.strength) bad.push('The walls cracked and crumbled.');
      if (is.strength > was.strength) good.push(is.strength === 100 ? 'The walls were made whole again.' : 'Masons repaired part of the walls.');

      for (const t of replaced) if (t.gone > was.built && t.gone <= is.built) good.push(`${capital(one(t))} ${side(t.x)} made way for something new.`);
      for (const t of towers) if (isNew(t)) good.push(`A ${towerName(t)} was built.`);
      for (const f of features) if (isNew(f)) good.push(arrival[f.name]);
      for (const t of [...things, ...replaced]) if (isNew(t)) good.push(`${capital(one(t))} ${verbs[t.kind] || 'was built'} ${side(t.x)}.`);
      if (castleSize(s.changes.slice(0, is.built), is.done) > castleSize(s.changes.slice(0, was.built), was.done)) good.push('The castle grew taller, and young trees sprang up around it.');

      if (is.kind === 'echo') good.push('Travelers set out for another kingdom with the news.');
      if (is.people > 0) good.push(`${plural(is.people, 'person', 'people')} ${is.kind === 'visitors' ? 'came from another kingdom and stayed' : 'moved in'}.`);
      if (is.people < 0) bad.push(`${plural(-is.people, 'person', 'people')} fled.`);
      for (const [limit, start, stop] of [[75, 'People started dancing.', 'The dancing stopped.'], [90, 'Fireworks went up over the castle.', 'The fireworks ended.']]) {
        if (is.happiness >= limit && was.happiness < limit) good.push(start);
        if (is.happiness < limit && was.happiness >= limit) bad.push(stop);
      }
      if (!good.length && !bad.length) ['attacked', 'ruined', 'exodus'].includes(is.kind) ? bad.push('The siege dragged on.') : good.push('People told stories by the fire, and spirits rose.');
      was = is;
      return { date: is.date, good, bad };
    }).reverse();
  }

  const api = { built: listed, describe, paused: matchMedia('(prefers-reduced-motion: reduce)').matches };
  const tick = now => { request = 0; clock += last ? Math.min(.05, (now - last) / 1000) : 0; last = now; frame(clock); schedule(); };
  function schedule() {
    const run = !api.paused && visible && layers;
    if (run && !request) request = requestAnimationFrame(tick);
    if (!run) { cancelAnimationFrame(request); request = last = 0; }
  }
  new ResizeObserver(() => { layout(); schedule(); }).observe(canvas);
  const holder = canvas.parentElement, show = v => { visible = v; last = 0; schedule(); };
  if ('contentVisibility' in document.documentElement.style) holder.addEventListener('contentvisibilityautostatechange', e => show(!e.skipped));
  else new IntersectionObserver(([e]) => show(e.isIntersecting), { rootMargin: '200px' }).observe(holder);
  layout(); schedule();
  return api;
}
