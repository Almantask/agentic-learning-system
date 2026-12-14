Kingdom.add({
  date: '2026-12-12',
  found: 'Three foxes began running errands across the valley, each with its own satchel and its own lantern color.',
  draw({ c, at, oval, line, poly, box }, t) {
    const coats = ['#d8753c', '#c95f4a', '#e0974a'], lamps = ['#8ff0de', '#ffd978', '#f5a3d0'];
    for (let i = 0; i < 3; i++) {
      const phase = t * (.13 + i * .03) + i * 2.2, x = 330 + i * 60 + Math.sin(phase) * (150 + i * 35), y = 556 + i * 22 + Math.cos(phase * 2) * 7;
      const dir = Math.cos(phase) > 0 ? 1 : -1, run = Math.sin(t * 9 + i * 2);
      at(x, y, .95, dir, () => {
        oval('rgba(25,40,30,.22)', 0, 2, 24, 4);
        for (const [lx, q] of [[-10, 1], [-6, -1], [9, -1], [13, 1]]) line('#4d342e', 3, [lx, -9], [lx + run * q * 6, 0]);
        c.save(); c.translate(-14, -14); c.rotate(-.35 + run * .12); oval(coats[i], -13, 0, 16, 6); oval('#fff3dd', -25, 0, 6, 4); c.restore();
        oval(coats[i], 0, -14, 17, 8);
        poly(coats[i], [12, -27], [15, -38], [20, -29], [26, -37], [27, -26], [37, -18], [16, -15]);
        oval('#35252a', 37, -18, 2); oval('#35252a', 25, -23, 1.6);
        box('#76543f', -7, -23, 13, 11); line('#553b30', 2, [-7, -21], [8, -10]);
        oval(lamps[i] + '55', 34, -5, 12); oval(lamps[i], 34, -5, 4);
      });
    }
  },
});
