// ================= РЫЦАРЬ: 3D-модель -> символы =================
const M = 95; // пикселей в метре
const CT = Math.cos(0.5),
  ST = Math.sin(0.5); // наклон камеры
const KW = 4,
  KH = 5; // клетка символа рыцаря (мельче, чем у мира)
const COLS = 90,
  ROWS = 70,
  SS = 2; // кадр рыцаря и 2x2 пробы на клетку
const PX = COLS * SS,
  PY = ROWS * SS;
const OX = (COLS * KW) / 2,
  OY = 46 * KH; // где в кадре стоят ноги
const zb = new Float32Array(PX * PY),
  lb = new Float32Array(PX * PY),
  mb = new Uint8Array(PX * PY);
const STEEL = 1,
  CLOAK = 2,
  LEATHER = 3,
  TABARD = 4,
  DARK = 5,
  BLADE = 6;

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
let F = [0, 0, 1],
  R = [-1, 0, 0]; // куда смотрит герой и где у него правая рука
const loc = (s, y, f) => [R[0] * s + F[0] * f, y, R[2] * s + F[2] * f]; // (вправо, вверх, вперёд) -> мир

// вершина: проекция на экран + яркость по нормали (свет сверху слева)
let pitchCos = 1,
  pitchSin = 0,
  pivotHeight = 0.88,
  curlScale = 1;
function vert(p, n, m) {
  if (pitchSin !== 0 || pivotHeight !== 0.88) {
    const y = (p[1] - 0.88) * curlScale,
      f = p[0] * F[0] + p[2] * F[2];
    const shift = f * (pitchCos - 1) + y * pitchSin;
    p = [p[0] + F[0] * shift, pivotHeight + y * pitchCos - f * pitchSin, p[2] + F[2] * shift];
    const forward = n[0] * F[0] + n[2] * F[2],
      tilt = forward * (pitchCos - 1) + n[1] * pitchSin;
    n = [n[0] + F[0] * tilt, n[1] * pitchCos - forward * pitchSin, n[2] + F[2] * tilt];
  }
  const nx = n[0],
    ny = n[1] * CT - n[2] * ST,
    nz = n[2] * CT + n[1] * ST;
  const d = Math.max(0, -0.45 * nx + 0.65 * ny + 0.6 * nz),
    spec = Math.max(0, -0.25 * nx + 0.36 * ny + 0.9 * nz);
  let l;
  if (m === STEEL) l = 30 + 112 * d + 105 * spec ** 24;
  else if (m === CLOAK) l = 10 + 46 * d * d + 28 * (1 - Math.abs(nz)) ** 2;
  else if (m === LEATHER) l = 22 + 52 * d;
  else if (m === TABARD) l = 14 + 44 * d;
  else if (m === BLADE) l = 110 + 90 * d + 60 * spec ** 10;
  else l = 5;
  return [OX + p[0] * M, OY - (p[1] * CT - p[2] * ST) * M, p[2] * CT + p[1] * ST, l];
}

function tri(a, b, c, m) {
  const sx = KW / SS,
    sy = KH / SS;
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]) / sx)),
    x1 = Math.min(PX - 1, Math.ceil(Math.max(a[0], b[0], c[0]) / sx));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]) / sy)),
    y1 = Math.min(PY - 1, Math.ceil(Math.max(a[1], b[1], c[1]) / sy));
  for (let j = y0; j <= y1; j++)
    for (let i = x0; i <= x1; i++) {
      const x = (i + 0.5) * sx,
        y = (j + 0.5) * sy;
      const u = ((b[0] - x) * (c[1] - y) - (c[0] - x) * (b[1] - y)) / area;
      const v = ((c[0] - x) * (a[1] - y) - (a[0] - x) * (c[1] - y)) / area;
      const w = 1 - u - v;
      if (u < 0 || v < 0 || w < 0) continue;
      const k = j * PX + i,
        z = u * a[2] + v * b[2] + w * c[2];
      if (z > zb[k]) {
        zb[k] = z;
        lb[k] = u * a[3] + v * b[3] + w * c[3];
        mb[k] = m;
      }
    }
}

// кольцо вершин и "обтяжка" между кольцами
function ring(c, u, v, ru, rv, m, N = 10) {
  const out = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2,
      cs = Math.cos(a),
      sn = Math.sin(a);
    out.push(
      vert(
        add(add(c, u, cs * ru), v, sn * rv),
        norm(add([(u[0] * cs) / ru, (u[1] * cs) / ru, (u[2] * cs) / ru], v, sn / rv)),
        m
      )
    );
  }
  return out;
}
function loft(rings, m) {
  for (let r = 1; r < rings.length; r++) {
    const A = rings[r - 1],
      B = rings[r],
      N = A.length;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      tri(A[i], A[j], B[i], m);
      tri(A[j], B[j], B[i], m);
    }
  }
}
function ball(c, rs, ry, rf, m) {
  const rings = [];
  for (let k = 0; k <= 6; k++) {
    const a = -Math.PI / 2 + (k / 6) * Math.PI,
      q = Math.max(0.04, Math.cos(a));
    const N = ring(add(c, [0, 1, 0], Math.sin(a) * ry), R, F, rs * q, rf * q, m);
    // нормали сферы: добавляем наклон вверх/вниз
    N.forEach((p, i) => {
      const t = (i / 10) * Math.PI * 2;
      const n = norm(
        add(
          add([0, Math.sin(a) / ry, 0], R, (Math.cos(t) * Math.cos(a)) / rs),
          F,
          (Math.sin(t) * Math.cos(a)) / rf
        )
      );
      N[i] = vert(
        add(
          add(add(c, [0, 1, 0], Math.sin(a) * ry), R, Math.cos(t) * rs * q),
          F,
          Math.sin(t) * rf * q
        ),
        n,
        m
      );
    });
    rings.push(N);
  }
  loft(rings, m);
}
function limb(a, b, ra, rb, m) {
  const d = norm(add(b, a, -1));
  let u = cross(d, F);
  if (Math.hypot(...u) < 0.1) u = cross(d, R);
  u = norm(u);
  const v = norm(cross(d, u));
  loft([ring(a, u, v, ra, ra, m, 8), ring(b, u, v, rb, rb, m, 8)], m);
}
const body = (list, m) =>
  loft(
    list.map(([y, rs, rf]) => ring([0, y, 0], R, F, rs, rf, m, 14)),
    m
  );

// ---------- плащ: сетка точек с гравитацией и сопротивлением воздуха ----------
const CC = 9,
  CR = 13,
  SEG = 0.108,
  cloth = [];
const heroM = () => [(hero.x * CW) / M, 0, (hero.y * CH) / M];
const pin = (c) => {
  const q = (c / (CC - 1) - 0.5) * 2.7; // дуга вокруг плеч
  return add(heroM(), loc(Math.sin(q) * 0.29, 1.5 - Math.abs(q) * 0.025, -0.155 * Math.cos(q)));
};
function clothStep(t) {
  const O = heroM(),
    dt2 = 1 / 3600;
  if (!cloth.length)
    for (let r = 0; r < CR; r++)
      for (let c = 0; c < CC; c++) {
        const p = pin(c);
        p[1] -= r * SEG;
        cloth.push({ p, q: [...p] });
      }
  cloth.forEach((n, i) => {
    const r = (i / CC) | 0,
      c = i % CC;
    if (!r) {
      n.p = pin(c);
      n.q = [...n.p];
      return;
    }
    const v = add(n.p, n.q, -1);
    n.q = [...n.p];
    n.p = add(n.p, v, 0.942 - (0.04 * r) / CR + 0.01 * Math.sin(c * 2.1)); // сопротивление воздуха: на бегу плащ отлетает
    n.p[1] -= 9.8 * dt2;
    const side = c / (CC - 1) - 0.5,
      k = ((hero.amp * r) / CR) * dt2;
    n.p = add(n.p, R, ((side * 4 * r) / CR) * dt2); // плащ чуть расходится книзу
    n.p[1] += (Math.sin(t * 9 - r * 0.75 + c * 0.5) * 22 - side * R[2] * 22) * k; // волна и перекручивание на бегу
    n.p = add(n.p, F, Math.sin(t * 7 - r * 0.6 + c * 1.1) * 10 * k);
    n.p = add(n.p, R, (side * 14 + Math.cos(t * 8 - r * 0.7) * 6) * k);
  });
  const link = (i, j, len) => {
    const a = cloth[i],
      b = cloth[j],
      d = add(b.p, a.p, -1),
      l = Math.hypot(...d) || 1;
    const k = (l - len) / l,
      wa = i < CC ? 0 : 0.5,
      wb = j < CC ? 0 : 0.5,
      s = wa + wb ? 1 / (wa + wb) : 0;
    a.p = add(a.p, d, k * wa * s);
    b.p = add(b.p, d, -k * wb * s);
  };
  for (let it = 0; it < 8; it++) {
    for (let r = 0; r < CR; r++)
      for (let c = 0; c < CC; c++) {
        const i = r * CC + c;
        if (r < CR - 1) link(i, i + CC, SEG);
        if (c < CC - 1 && r) link(i, i + 1, (0.68 + (r / (CR - 1)) * 0.42) / (CC - 1));
      }
    for (let i = CC; i < cloth.length; i++) {
      // плащ не проходит сквозь тело и землю
      const p = cloth[i].p,
        rel = add(p, O, -1),
        s = rel[0] * R[0] + rel[2] * R[2],
        f = rel[0] * F[0] + rel[2] * F[2];
      const lim = -0.18 * Math.sqrt(Math.max(0, 1 - (s / 0.34) ** 2));
      if (Math.abs(s) < 0.34 && f > lim) cloth[i].p = add(p, F, lim - f);
      if (cloth[i].p[1] < 0.04) cloth[i].p[1] = 0.04;
    }
  }
}
function drawCloak(tuck) {
  const O = heroM(),
    P = (r, c) => cloth[clamp(r, 0, CR - 1) * CC + clamp(c, 0, CC - 1)].p;
  const V = [];
  for (let r = 0; r < CR; r++)
    for (let c = 0; c < CC; c++) {
      let n = norm(cross(add(P(r, c + 1), P(r, c - 1), -1), add(P(r + 1, c), P(r - 1, c), -1)));
      if (n[2] * CT + n[1] * ST < 0) n = [-n[0], -n[1], -n[2]]; // показываем ту сторону, что видна
      n = norm(add(n, R, Math.sin(c * 2.4) * 0.8 * Math.min(1, r / 3))); // складки
      const p = add(P(r, c), O, -1);
      if (tuck) {
        p[0] *= 1 - tuck * 0.45;
        p[1] += (0.88 - p[1]) * tuck * 0.5;
        p[2] *= 1 - tuck * 0.45;
      }
      const v = vert(p, n, CLOAK);
      v[3] *= c % 2 ? 1.7 : 0.75; // гребни складок светлее
      if (r === CR - 2) v[3] += 16; // кайма
      V.push(v);
    }
  for (let r = 0; r < CR - 1; r++)
    for (let c = 0; c < CC - 1; c++) {
      const i = r * CC + c;
      tri(V[i], V[i + 1], V[i + CC], CLOAK);
      if (r < CR - 2) tri(V[i + 1], V[i + CC + 1], V[i + CC], CLOAK);
    } // нижний ряд зубцами: рваный край
}

function strikePose(progress) {
  const swing = smoothRange(0.22, 0.62, progress);
  const angle = 1.98 - swing * 3.65;
  const reach = 0.45 + 0.22 * Math.sin(swing * Math.PI);
  return {
    hand: [
      Math.sin(angle) * reach,
      1.3 + 0.24 * Math.cos(swing * Math.PI),
      Math.cos(angle) * reach,
    ],
    blade: [Math.sin(angle + 0.22), 0.28 - 0.62 * swing, Math.cos(angle + 0.22)],
  };
}

function poseKnight(actor) {
  zb.fill(-1e9);
  mb.fill(0);
  const { phase, amp, face } = actor,
    run = actor.run ?? 0;
  F = [Math.sin(face), 0, Math.cos(face)];
  R = [-F[2], 0, F[0]];
  const roll = actor.action === 'roll' ? clamp(actor.actionTime / ACTION_LENGTH.roll, 0, 1) : 0;
  const strike =
    actor.action === 'strike' ? clamp(actor.actionTime / ACTION_LENGTH.strike, 0, 1) : 0;
  const tuck = Math.sin(roll * Math.PI) ** 0.62;
  const swingWeight = smoothRange(0, 0.22, strike) * (1 - smoothRange(0.63, 1, strike));
  const pitch =
    2 * Math.PI * smoothRange(0.07, 0.96, roll) + run * 0.2 * amp * (1 - tuck) + swingWeight * 0.12;
  pitchCos = Math.cos(pitch);
  pitchSin = Math.sin(pitch);
  pivotHeight = 0.88 - 0.22 * tuck;
  curlScale = 1 - 0.33 * tuck;
  const mix = (from, to, amount) => from + (to - from) * amount;
  const legs = [];
  for (const k of [-1, 1]) {
    // -1 левая сторона, 1 правая
    const ph = phase + (k > 0 ? 0 : Math.PI);
    const a = Math.sin(ph) * (0.4 + run * 0.26) * amp,
      b = Math.max(0, Math.cos(ph)) * (0.85 + run * 0.42) * amp;
    const knee = [
      k * 0.11,
      mix(0.95 - 0.45 * Math.cos(a), 0.7, tuck),
      mix(0.45 * Math.sin(a), 0.39, tuck),
    ];
    const ankle = [
      k * 0.11,
      mix(knee[1] - 0.43 * Math.cos(a - b), 0.47, tuck),
      mix(knee[2] + 0.43 * Math.sin(a - b), 0.04, tuck),
    ];
    legs.push({ k, ph, knee, ankle });
  }
  const up = (0.08 - Math.min(legs[0].ankle[1], legs[1].ankle[1])) * (1 - tuck);
  const attack = swingWeight ? strikePose(strike) : null;
  const P = (s, y, f) => loc(s, y + up, f);
  for (const { k, ph, knee, ankle } of legs) {
    const hip = P(k * 0.1, 0.95, 0),
      kn = P(...knee),
      an = P(...ankle);
    limb(hip, kn, 0.108, 0.075, LEATHER);
    limb(kn, an, 0.082, 0.058, STEEL); // поножи
    ball(kn, 0.072, 0.072, 0.078, STEEL); // наколенник
    ball(add(an, F, 0.05), 0.066, 0.055, 0.13, LEATHER); // сапог
    // рука
    const a = -Math.sin(ph) * (0.35 + run * 0.48) * amp;
    const sh = [k * 0.25, 1.42, 0];
    const el = [
      k * 0.32,
      mix(sh[1] - 0.3 * Math.cos(a), 1.05, tuck),
      mix(0.3 * Math.sin(a), 0.29, tuck),
    ];
    const ha = [
      k * 0.33,
      mix(el[1] - 0.27 * Math.cos(a + 0.4), 0.84, tuck),
      mix(el[2] + 0.27 * Math.sin(a + 0.4), 0.34, tuck),
    ];
    if (k > 0 && swingWeight) {
      const { hand } = attack;
      for (let i = 0; i < 3; i++) {
        ha[i] = mix(ha[i], hand[i], swingWeight);
        el[i] = mix(el[i], (sh[i] + hand[i]) * 0.5 + (i === 1 ? -0.1 : 0), swingWeight);
      }
    }
    limb(P(...sh), P(...el), 0.07, 0.055, LEATHER);
    limb(P(...el), P(...ha), 0.062, 0.048, STEEL); // наручи
    ball(P(...el), 0.062, 0.062, 0.062, STEEL);
    ball(P(...ha), 0.056, 0.062, 0.056, STEEL); // перчатка
    ball(P(k * 0.265, 1.45, 0), 0.14, 0.095, 0.135, STEEL); // наплечник
    ball(P(k * 0.31, 1.37, 0), 0.088, 0.055, 0.1, STEEL); // нижняя пластина
    limb(P(k * 0.2, 1.53, 0.03), P(k * 0.38, 1.45, 0.03), 0.016, 0.012, STEEL);
    if (k > 0) {
      // меч в правой руке
      const resting = [0.22, -0.72, 0.66];
      const target = attack ? attack.blade : [0.05, 0.72, -0.48];
      const dir = norm(
        loc(...resting.map((v, i) => mix(v, target[i], Math.max(swingWeight, tuck))))
      );
      const hand = P(...ha),
        guard = add(hand, dir, 0.09),
        side = norm(cross(dir, F));
      limb(add(hand, dir, -0.13), guard, 0.026, 0.026, LEATHER);
      ball(add(hand, dir, -0.15), 0.036, 0.036, 0.036, STEEL);
      limb(add(guard, side, -0.13), add(guard, side, 0.13), 0.024, 0.024, STEEL);
      const bladeLength = 1 - tuck * 0.2;
      limb(guard, add(guard, dir, 0.72 * bladeLength), 0.034, 0.028, BLADE);
      limb(
        add(guard, dir, 0.72 * bladeLength),
        add(guard, dir, 0.86 * bladeLength),
        0.028,
        0.004,
        BLADE
      );
    }
  }
  const yy = (list) => list.map(([y, s, f]) => [y + up, s, f]);
  body(
    yy([
      [0.92, 0.155, 0.11],
      [1.08, 0.135, 0.1],
      [1.22, 0.17, 0.125],
      [1.36, 0.215, 0.145],
      [1.47, 0.205, 0.115],
      [1.54, 0.08, 0.07],
    ]),
    STEEL
  ); // кираса
  body(
    yy([
      [0.64, 0.195, 0.135],
      [0.84, 0.17, 0.125],
      [1.03, 0.145, 0.108],
    ]),
    TABARD
  ); // подол
  body(
    yy([
      [1.0, 0.152, 0.115],
      [1.07, 0.148, 0.112],
    ]),
    LEATHER
  ); // пояс
  limb(P(0, 1.04, 0.12), P(0, 0.68, 0.15), 0.045, 0.06, TABARD);
  limb(P(0, 1.5, 0), P(0, 1.6, 0), 0.075, 0.065, LEATHER); // шея
  ball(P(0, 1.69, 0.005), 0.12, 0.145, 0.13, STEEL); // шлем
  limb(P(-0.095, 1.7, 0.108), P(0, 1.7, 0.142), 0.023, 0.023, DARK); // прорезь забрала
  limb(P(0, 1.7, 0.142), P(0.095, 1.7, 0.108), 0.023, 0.023, DARK);
  limb(P(0, 1.85, 0.01), P(0, 1.61, 0.142), 0.013, 0.013, STEEL); // гребень и наносник
  ball(P(0, 1.51, -0.075), 0.21, 0.075, 0.11, CLOAK); // ворот плаща
  limb(P(0, 1.44, 0.15), P(0, 1.12, 0.135), 0.015, 0.012, STEEL); // ребро кирасы
  ball(P(0, 1.035, 0.125), 0.04, 0.035, 0.02, STEEL); // пряжка
  limb(P(-0.19, 1.0, 0), P(-0.3, 0.42, -0.22), 0.032, 0.026, LEATHER); // ножны
  ball(P(-0.3, 0.42, -0.22), 0.03, 0.035, 0.03, STEEL);
  drawCloak(tuck);
  return strike;
}
