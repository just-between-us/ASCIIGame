// ================= ПЕКАРНЯ: объёмное здание, повёрнутое на 40° =================
// Строится из плоскостей и эллипсоидов в локальных координатах (клетки):
// lx вдоль фасада, y вверх, lz вглубь от фасада. Картинка считается один раз.
const BAKERY_COS = Math.cos((40 * Math.PI) / 180),
  BAKERY_SIN = Math.sin((40 * Math.PI) / 180);
const BAKERY_RISE = 0.55; // насколько глубина поднимает точку на экране
let bakeryCache;

// локальная точка -> [x на экране, высота на экране, глубина]
function bakeryProject(lx, y, lz) {
  const x = lx * BAKERY_COS + lz * BAKERY_SIN,
    deep = -lx * BAKERY_SIN + lz * BAKERY_COS;
  return [x, y + deep * BAKERY_RISE, deep];
}

function bakeryModel() {
  const quads = [],
    balls = [];
  // p: угол, a и b: стороны, paint(u,v,n) возвращает символ и цвет
  function quad(p, a, b, paint, shade = 1, triangle = false) {
    const at = (q) => bakeryProject(...q),
      o = at(p);
    const A = at(p.map((v, i) => v + a[i])).map((v, i) => v - o[i]),
      B = at(p.map((v, i) => v + b[i])).map((v, i) => v - o[i]);
    // переводим обратно: точка плоскости = (x, up - RISE*deep, deep)
    const flat = (v) => [v[0], v[1] - BAKERY_RISE * v[2], v[2]];
    quads.push({
      o: flat(o),
      a: flat(A),
      b: flat(B),
      la: Math.hypot(...a),
      lb: Math.hypot(...b),
      paint,
      shade,
      triangle,
    });
  }
  function ball(p, r, paint) {
    const q = bakeryProject(...p);
    balls.push({ c: [q[0], q[1] - BAKERY_RISE * q[2], q[2]], r, paint });
  }
  // ящик: видны фасадная грань, правый бок и верх
  function box(x, y, z, w, h, d, paint, top = paint) {
    quad([x, y, z], [w, 0, 0], [0, h, 0], paint, 1);
    quad([x + w, y, z], [0, 0, d], [0, h, 0], paint, 0.66);
    quad([x, y + h, z], [w, 0, 0], [0, 0, d], top, 1.1);
  }
  const m = (ch, color, light = 1) => ({ ch, color, light });
  const stone = (u, v, n, color = [128, 120, 108]) => forgeStone(u, v, n, color, 1.7);
  const beam = [108, 66, 40],
    plaster = [206, 178, 130];

  // ---- дом ----
  const wall = (length, openings) => (u, v, n) => {
    for (const o of openings) {
      const part = o(u, v, n);
      if (part) return part;
    }
    if (v < 5) return stone(u, v, n);
    if (v < 6 || v > 16.8) return m('=', beam, 0.95 + n * 0.2);
    if (u % 7.4 < 0.7 || u > length - 0.8) return m('|', beam, 0.95 + n * 0.2);
    if (Math.abs((u % 7.4) - (v - 6) * 0.66) < 0.45) return m('/', beam, 0.95);
    return m(".,:;'"[Math.floor(n * 5)], plaster, 0.76 + n * 0.2 - (v > 15.6 ? 0.14 : 0));
  };
  const window_ =
    (cx, cy, w = 3, h = 3) =>
    (u, v, n) => {
      const x = u - cx,
        y = v - cy;
      if (Math.abs(x) > w + 1 || Math.abs(y) > h + 0.7) return null;
      if (y < -h) return m(n > 0.5 ? '*' : '"', n > 0.55 ? [214, 92, 96] : [96, 150, 82], 1); // ящик с цветами
      if (Math.abs(x) > w) return m(v % 1.4 < 0.4 ? '=' : '|', [78, 118, 96], 0.95); // ставни
      if (y > h || Math.abs(x) > w - 0.5 || Math.abs(x) < 0.3 || Math.abs(y) < 0.3)
        return m('+', [96, 62, 40]);
      return m(n > 0.55 ? ':' : 'o', [248, 184, 80], 0.9 + n * 0.3);
    };
  const door = (u, v, n) => {
    const x = u - 21,
      top = v < 10 ? 4 : Math.sqrt(Math.max(0, 1 - ((v - 10) / 4) ** 2)) * 4;
    if (v > 14.2 || Math.abs(x) > top + 0.9) return null;
    if (Math.abs(x) > top - 0.1 || v > 13.6) return stone(u, v, n, [176, 162, 138]);
    if (Math.abs(v - 4) < 0.4 || Math.abs(v - 10.5) < 0.4) return m('=', [126, 130, 136]);
    if (x > 1.6 && x < 2.8 && v > 7 && v < 8.4) return m('o', [232, 192, 100], 1.2);
    return m(
      (x + 9) % 1.7 < 0.4 ? '|' : n > 0.6 ? ':' : '!',
      [136, 82, 48],
      (x + 9) % 1.7 < 0.4 ? 0.55 : 0.84 + n * 0.25
    );
  };
  quad([-15, 0, 0], [30, 0, 0], [0, 18, 0], wall(30, [door, window_(9, 10.5, 4, 3.2)]), 1); // фасад
  quad([15, 0, 0], [0, 0, 22], [0, 18, 0], wall(22, [window_(6, 10.5), window_(16, 10.5)]), 0.68); // торец
  quad(
    [15, 18, 0],
    [0, 0, 22],
    [0, 12, 11],
    (u, v, n) => {
      // фронтон
      if (Math.hypot(u + v * 0.5 - 11, v * 1.0 - 4) < 2.2)
        return Math.hypot(u + v * 0.5 - 11, v - 4) < 1.4
          ? m('o', [248, 184, 80], 1.1)
          : m('@', [96, 62, 40]);
      if (u % 3.6 < 0.45 || v < 0.8) return m('|', beam);
      return m(':.'[n > 0.5 ? 1 : 0], plaster, 0.8 + n * 0.2);
    },
    0.7,
    true
  );
  const tiles = (u, v, n) => {
    const row = Math.floor(v / 1.6),
      low = v / 1.6 - row < 0.3,
      joint = (u + (row % 2) * 1.3 + 40) % 2.6 < 0.5;
    return m(
      low ? '_' : joint ? '|' : n > 0.6 ? '#' : n > 0.3 ? 'n' : '=',
      [172, 82, 52],
      low ? 0.55 : joint ? 0.72 : 0.86 + rnd(Math.floor(u / 2.6), row) * 0.34
    );
  };
  quad([-16.5, 17.6, -0.8], [33, 0, 0], [0, 12.4, 11.8], tiles, 1); // передний скат
  quad([-16.5, 17, 23.8], [33, 0, 0], [0, 13, -12.8], tiles, 0.7);
  quad([-16.5, 29.6, 10.7], [33, 0, 0], [0, 0.9, 0.6], () => m('=', [212, 128, 82]), 1); // конёк
  box(-11, 22, 12, 4.5, 13, 4.5, (u, v, n) => stone(u, v, n, [150, 104, 86])); // труба
  box(-11.5, 35, 11.5, 5.5, 1, 5.5, () => m('=', [170, 160, 146]));

  // ---- вывеска с кренделем ----
  box(-19.3, 0, -5.6, 0.8, 15, 0.8, () => m('|', [124, 82, 50]));
  quad([-22, 8.6, -6], [6.4, 0, 0], [0, 5.6, 0], (u, v, n) => {
    if (u < 0.6 || u > 5.8 || v < 0.6 || v > 5) return m('=', [176, 126, 70], 1.1);
    const ring = (x, y) => Math.abs(Math.hypot(u - x, v - y) - 1.15) < 0.42;
    return ring(2.3, 3.2) || ring(4.1, 3.2) || (Math.abs(v - 1.7) < 0.4 && u > 1.9 && u < 4.5)
      ? m('8', [240, 184, 84], 1.2)
      : m(':', [62, 42, 30]);
  });

  // ---- прилавок с навесом под окном ----
  const planks = (u, v, n) =>
    m(
      u % 2.4 < 0.45 ? '|' : v > 3.6 ? '=' : '-',
      [146, 100, 60],
      u % 2.4 < 0.45 ? 0.6 : 0.85 + n * 0.2
    );
  box(-13.5, 0, -6, 11.5, 4.4, 3.6, planks);
  const bread = (n, k) => m(k > 0.55 ? '@' : n > 0.5 ? '0' : 'o', [228, 154, 68], 0.95 + n * 0.25);
  for (const [x, z, r] of [
    [-12, -5, 1.3],
    [-9.4, -3.8, 1.5],
    [-6.6, -5, 1.2],
    [-4, -3.6, 1.4],
    [-10.6, -3, 1],
    [-5.2, -3.2, 1],
  ])
    ball([x, 5.2, z], [r * 1.15, r * 0.8, r], (n, h) =>
      h > 0.45 && n > 0.6 ? m('/', [255, 214, 140], 1.1) : bread(n, h)
    );
  for (const x of [-13.5, -2.4]) box(x, 0, -6.4, 0.6, 12.5, 0.6, () => m('|', [124, 82, 50]));
  quad(
    [-14.6, 12, -7.4],
    [13.6, 0, 0],
    [0, 3.6, 6.6],
    (u, v, n) =>
      v < 0.8
        ? u % 1.6 < 1
          ? m('V', u % 4 < 2 ? [196, 70, 60] : [232, 214, 180])
          : null
        : m(n > 0.5 ? '=' : ':', u % 4 < 2 ? [188, 66, 58] : [228, 210, 176], 0.88 + n * 0.2),
    1
  );

  // ---- уличная печь ----
  box(18, 0, 1, 9, 4, 8, (u, v, n) => stone(u, v, n, [142, 112, 92]));
  ball([22.5, 4, 5], [4.6, 5.4, 4.2], (n, h, x, y) => {
    const mouth = Math.hypot((x + 0.3) / 0.48, (y + 0.1) / 0.55);
    if (y > -0.12 && mouth < 1)
      return m(n > 0.5 ? '*' : '%', mouth < 0.6 ? [255, 196, 92] : [222, 96, 40], 1 + n * 0.3);
    if (y > -0.2 && mouth < 1.3) return m('#', [92, 70, 62]);
    return m(
      (y * 7 + (((x * 3) | 0) & 1) * 0.5) % 1 < 0.25 ? ':' : n > 0.5 ? '#' : '%',
      [174, 98, 70],
      0.55 + h * 0.6
    );
  });
  box(23.5, 8, 6, 2, 6, 2, (u, v, n) => stone(u, v, n, [132, 110, 98]));

  // ---- мешки с мукой, бочка, дрова ----
  for (const [x, y, z, r] of [
    [9.5, 2, -3, 2],
    [13, 1.8, -3.4, 1.9],
    [11.4, 4.6, -2.8, 1.6],
  ]) {
    ball([x, y, z], [r, r * 1.1, r * 0.8], (n, h, px, py) =>
      py > 0.66
        ? m('~', [170, 140, 100])
        : m(
            Math.abs(px) < 0.25 && Math.abs(py) < 0.3 ? '%' : n > 0.6 ? ';' : ':',
            [214, 196, 156],
            0.55 + h * 0.6
          )
    );
  }
  ball([2.8, 2.4, -3], [1.9, 2.8, 1.9], (n, h, x, y) =>
    Math.abs(Math.abs(y) - 0.5) < 0.1
      ? m('=', [140, 146, 152])
      : m((x + 2) % 0.45 < 0.12 ? '|' : 'H', [140, 92, 54], 0.55 + h * 0.6)
  );
  for (const [x, y] of [
    [19, 1],
    [21.2, 1],
    [23.4, 1],
    [20.1, 2.8],
    [22.3, 2.8],
  ])
    ball([x, y, -2], [1.15, 1.05, 1.6], (n, h, px, py) => {
      const r = Math.hypot(px, py);
      return m(r < 0.3 ? 'o' : r < 0.7 ? '0' : ')', [186, 132, 82], 0.7 + h * 0.4);
    });

  // ---- мощёная площадка перед домом ----
  quad([-16, 0, -9], [32, 0, 0], [0, 0, 9], (u, v, n) => {
    const s = forgeStone(u, v * 1.6, n, [126, 112, 92], 1.6);
    return {
      ...s,
      ch: s.light < 0.6 ? '.' : n > 0.55 ? 'o' : ':',
      light: s.light * 0.62,
      floor: true,
    };
  });
  return { quads, balls };
}

// что видно в точке экрана (x, up): ближайшая поверхность
function bakeryHit(model, x, up, n) {
  let best = null,
    near = 1e9;
  const R = BAKERY_RISE;
  for (const q of model.quads) {
    const { o, a, b } = q;
    // решаем o + s*a + t*b = (x, up - R*deep, deep)
    const a1 = a[0],
      a2 = a[1] + R * a[2],
      b1 = b[0],
      b2 = b[1] + R * b[2],
      det = a1 * b2 - b1 * a2;
    if (Math.abs(det) < 1e-6) continue;
    const px = x - o[0],
      py = up - o[1] - R * o[2];
    const s = (px * b2 - b1 * py) / det,
      t = (a1 * py - px * a2) / det;
    if (s < 0 || t < 0 || s > 1 || t > 1 || (q.triangle && Math.abs(s - 0.5 * t * 0) + t > 1))
      continue;
    const deep = o[2] + s * a[2] + t * b[2];
    if (deep >= near) continue;
    const sample = q.paint(s * q.la, t * q.lb, n);
    if (sample) {
      near = deep;
      best = { ...sample, light: sample.light * q.shade, deep };
    }
  }
  for (const { c, r, paint } of model.balls) {
    const ex = (x - c[0]) / r[0],
      ey = (up - c[1]) / r[1],
      ez = -c[2] / r[2],
      dy = -R / r[1],
      dz = 1 / r[2];
    const A = dy * dy + dz * dz,
      B = 2 * (ey * dy + ez * dz),
      C = ex * ex + ey * ey + ez * ez - 1,
      d = B * B - 4 * A * C;
    if (d < 0) continue;
    const deep = (-B - Math.sqrt(d)) / (2 * A);
    if (deep >= near) continue;
    const ny = ey + dy * deep,
      nz = ez + dz * deep;
    const lit = clamp(0.45 - 0.4 * ex + 0.5 * ny - 0.3 * nz, 0, 1);
    near = deep;
    best = { ...paint(n, lit, ex, ny), deep };
  }
  return best;
}

// клетки пекарни относительно её точки на карте
function bakeryCells() {
  if (bakeryCache) return bakeryCache;
  const model = bakeryModel();
  bakeryCache = [];
  for (let dy = -48; dy <= 10; dy++)
    for (let dx = -22; dx <= 33; dx++) {
      const samples = [];
      let ground = null;
      for (let sy = 0; sy < PROP_DETAIL; sy++)
        for (let sx = 0; sx < PROP_DETAIL; sx++) {
          const x = dx + (sx + 0.5) / PROP_DETAIL - 0.5,
            up = -dy - (sy + 0.5) / PROP_DETAIL + 0.5;
          const hit = bakeryHit(model, x, up, rnd(Math.floor(x * 2) + 53, Math.floor(up * 2) + 17));
          if (!hit) continue;
          samples.push({ sx, sy, ch: hit.ch, color: hit.color, light: hit.light });
          if (!hit.floor) ground = Math.max(ground ?? -99, -hit.deep * BAKERY_RISE); // где стоит то, что видно
        }
      if (samples.length) bakeryCache.push({ dx, dy, samples, ground });
    }
  return bakeryCache;
}

function drawBakery(object, { cells, solid, front }) {
  for (const { dx, dy, samples, ground } of bakeryCells()) {
    const x = object.x + dx,
      y = object.y + dy;
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const i = y * W + x;
    cells[i] = { prop: samples, under: cells[i] };
    solid[i] = 1;
    if (ground !== null) front[i] = clamp(Math.round(object.y - ground), 0, 255);
  }
}

// куда нельзя пройти: переводим точку на земле в локальные координаты
function bakeryBlocks(o, x, y) {
  const X = x - o.x,
    deep = (o.y - y) / BAKERY_RISE;
  const lx = X * BAKERY_COS - deep * BAKERY_SIN,
    lz = X * BAKERY_SIN + deep * BAKERY_COS;
  return [
    [-16, 16, -1, 23],
    [-14, -1.5, -7, -2],
    [17, 28, 0, 10],
    [8, 15, -5, -1],
    [1, 5, -5, -1],
    [17.5, 25, -4, 0],
    [-20, -18, -6.5, -4.5],
  ].some(([l, r, n, f]) => inBox(lx, lz, l, r, n, f));
}

// огонь в уличной печи и дым из труб
function drawBakeryEffects(t, tile, object) {
  const at = (lx, y, lz) => {
    const [x, up] = bakeryProject(lx, y, lz);
    return [(object.x + x) * tile, (object.y - up) * tile];
  };
  const [fx, fy] = at(21.5, 5, 1);
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = 0.12 + 0.04 * Math.sin(t * 5 + object.x);
  g.fillStyle = '#f07838';
  g.beginPath();
  g.ellipse(fx, fy, 4 * tile, 3 * tile, 0, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = 'source-over';
  g.font = 'bold ' + tile * 1.3 + 'px monospace';
  g.fillStyle = '#aab0ac';
  for (const [x, y] of [at(-8.7, 36.5, 14), at(24.5, 14.5, 7)])
    for (let i = 0; i < 8; i++) {
      const p = (t * 0.17 + i / 8) % 1;
      g.globalAlpha = (1 - p) * 0.5;
      g.fillText(
        '°o@%'[i % 4],
        x + (p * p * 6 + Math.sin(t + i * 2) * p * 1.5) * tile,
        y - p * 9 * tile
      );
    }
  g.restore();
}
