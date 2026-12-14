Kingdom.add({
  date: '2026-12-13',
  found: 'An ancient turtle settled by the river with a mossy garden on its shell, and glowing moths began to stream past it.',
  draw({ c, oval, line, poly, rand }, t) {
    const x = 1150, y = 590, breath = Math.sin(t * .9) * 1.5;
    oval('rgba(25,40,30,.25)', x, y + 4, 84, 10);
    for (const lx of [-46, 42]) oval('#6e8c63', x + lx, y - 5, 17, 12);
    const nod = Math.sin(t * .5) * 3;
    line('#7d9c6e', 18, [x - 58, y - 16], [x - 82, y - 27 + nod]);
    oval('#7d9c6e', x - 90, y - 30 + nod, 17, 12); oval('#26342c', x - 96, y - 33 + nod, 2.3);
    c.fillStyle = '#80684c'; c.beginPath(); c.ellipse(x, y - 10, 66, 47 + breath, 0, Math.PI, 0); c.fill();
    for (let i = -2; i <= 2; i++) oval('#a78b62', x + i * 23, y - 25 + Math.abs(i) * 5, 10, 8);
    oval('#5f944f', x, y - 49 - breath, 45, 12); oval('#86b867', x - 12, y - 54 - breath, 25, 8);
    line('#6b4d3a', 5, [x + 13, y - 52 - breath], [x + 16, y - 77 - breath]);
    oval('#d990a7', x + 16, y - 85 - breath, 22, 15); oval('#f6c5cf', x + 10, y - 91 - breath, 12, 8);
    poly('#d9d2c2', [x - 23, y - 53 - breath], [x - 20, y - 72 - breath], [x - 11, y - 72 - breath], [x - 8, y - 53 - breath]);
    for (let i = 0; i < 18; i++) {
      const a = (t * .07 + rand(i)) % 1, mx = x + 125 - a * 330, my = y - 75 - rand(i + 30) * 70 + Math.sin(a * 11 + i) * 15, flap = 2 + Math.abs(Math.sin(t * 9 + i)) * 4;
      c.globalAlpha = Math.sin(a * Math.PI);
      oval('rgba(150,240,232,.28)', mx, my, 10); oval('#d8fff6', mx - 3, my, 3, flap); oval('#d8fff6', mx + 3, my, 3, flap);
    }
  },
});
