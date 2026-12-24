// ================= КУЗНЯ: дом, двор и навес =================
// Координаты в клетках: x вправо от центра кузни, up вверх от её основания.
// d: насколько предмет "глубже" основания (для перекрытия героя). null: пол и задняя стена.
const forgeCanopyStates = new WeakMap();
const FORGE_DOOR_X = -16;
let forgeCanopySprite;

const inBox = (x, up, l, r, b, t) => x >= l && x <= r && up >= b && up <= t;
const mat = (ch, color, light = 1, d = 0) => ({ ch, color, light, d });

// каменная кладка: ряды со сдвигом и тёмные швы
function forgeStone(x, up, n, color, size = 2) {
  const row = Math.floor(up / (size * 0.8)),
    u = x + (row % 2) * size * 0.7,
    col = Math.floor(u / (size * 1.5));
  const seam = up / (size * 0.8) - row < 0.22 || u / (size * 1.5) - col < 0.13;
  return mat(
    seam ? ':' : '#%8&#'[Math.floor(n * 5)],
    color,
    seam ? 0.55 : 0.82 + rnd(col, row) * 0.35 + (n - 0.5) * 0.16
  );
}

function forgeBuilding(x, up, n) {
  // труба
  if (inBox(x, up, -27.5, -22.5, 24, 36)) {
    if (up > 34.6) return mat('=', [140, 134, 122], 1.05);
    return forgeStone(x, up, n, [112, 106, 98], 1.6);
  }
  // вывеска с наковальней над дверью
  if (inBox(x, up, -19.5, -12.5, 16.2, 20.6)) {
    const sx = x - FORGE_DOOR_X;
    if (Math.abs(sx) > 3 || up < 16.7 || up > 20.1) return mat('=', [150, 108, 62], 1.05);
    const anvil =
      (up > 18.7 && up < 19.5 && sx > -2.4 && sx < 2) ||
      (up > 17.8 && up <= 18.7 && Math.abs(sx) < 0.8) ||
      (up > 17.1 && up <= 17.8 && Math.abs(sx) < 1.7);
    return anvil ? mat('#', [205, 212, 218], 1.1) : mat(':', [64, 45, 32]);
  }
  // крыша: черепица рядами
  if (up >= 17 && up <= 31) {
    const k = (up - 17) * 0.62,
      left = -33 + k,
      right = -1 - k;
    if (x < left || x > right) return null;
    if (up > 30) return mat('=', [172, 122, 78], 1.1);
    if (up < 18) return mat('=', [128, 86, 56], 0.9);
    if (x < left + 1) return mat('/', [170, 104, 70], 1.05);
    if (x > right - 1) return mat('\\', [150, 90, 62], 0.9);
    const row = Math.floor((up - 17) / 1.5),
      low = (up - 17) / 1.5 - row < 0.34,
      joint = (x + 40 + (row % 2) * 1.2) % 2.4 < 0.5;
    return mat(
      low ? '_' : joint ? '|' : n > 0.6 ? '#' : n > 0.3 ? '=' : 'n',
      [146, 72, 54],
      (low ? 0.55 : joint ? 0.72 : 0.86 + rnd(Math.floor(x / 2.4), row) * 0.3) -
        (x > -10 ? 0.12 : 0)
    );
  }
  if (!inBox(x, up, -30, -3, 0, 17)) return null;
  // арочная дверь
  const dx = x - FORGE_DOOR_X,
    arch = up < 11 ? 4.6 : Math.sqrt(Math.max(0, 1 - ((up - 11) / 4.6) ** 2)) * 4.6;
  if (up < 15.6 && Math.abs(dx) <= arch + 1) {
    if (Math.abs(dx) > arch - 0.15 || up > 15) return forgeStone(x, up, n, [166, 158, 140], 1.3);
    if (Math.abs(up - 3.6) < 0.45 || Math.abs(up - 10) < 0.45)
      return mat(n > 0.8 ? 'o' : '=', [120, 128, 136], 1);
    if (dx > 1.8 && dx < 3 && up > 6 && up < 7.6) return mat('o', [222, 184, 96], 1.2);
    const plank = (dx + 9) % 1.8 < 0.4;
    return mat(plank ? '|' : n > 0.7 ? ':' : '!', [118, 74, 44], plank ? 0.55 : 0.82 + n * 0.25);
  }
  // два окна с тёплым светом и ставнями
  for (const wx of [-25, -7.5]) {
    const ox = x - wx;
    if (!inBox(ox, up, -3.6, 3.6, 6.6, 13.4)) continue;
    if (Math.abs(ox) > 2.4) return mat(up % 1.4 < 0.35 ? '=' : '|', [104, 68, 42], 0.9);
    if (up < 7.4) return mat('=', [170, 160, 140], 1.05);
    if (up > 12.6 || Math.abs(ox) > 1.9 || Math.abs(ox) < 0.28 || Math.abs(up - 10) < 0.3)
      return mat('+', [92, 62, 40], 1);
    return mat(
      n > 0.55 ? ':' : 'o',
      [238, 170, 72],
      0.85 + n * 0.3 + (10 - Math.abs(up - 10)) * 0.012
    );
  }
  // низ из камня, верх: штукатурка с деревянным каркасом
  if (up < 5.5) return forgeStone(x, up, n, [118, 120, 112]);
  const u = x + 30,
    brace = Math.abs((u % 6.75) - (up - 5.5) * 0.56) < 0.42;
  if (up < 6.4 || up > 15.8 || u % 6.75 < 0.75 || u > 26.2)
    return mat(up < 6.4 || up > 15.8 ? '=' : '|', [112, 74, 46], 0.95 + n * 0.2);
  if (brace) return mat('/', [112, 74, 46], 0.95);
  return mat(".,:;'"[Math.floor(n * 5)], [170, 150, 116], 0.72 + n * 0.22 - (up > 14.6 ? 0.14 : 0));
}

// ---------- предметы во дворе ----------
function forgeHearth(x, up, n) {
  // горн с вытяжкой
  if (inBox(x, up, 2.2, 6.2, 12, 20)) return forgeStone(x, up, n, [104, 92, 86], 1.3);
  if (up >= 10.6 && up <= 12.6 && Math.abs(x - 4.2) <= 4.6 - (up - 10.6))
    return mat(up < 11.2 ? '=' : '#', [130, 112, 100], up < 11.2 ? 1.1 : 0.85, 4);
  if (!inBox(x, up, -0.2, 8.6, 4, 10.6)) return null;
  const hole = Math.hypot((x - 4.2) / 2.6, (up - 6.2) / 2.9);
  if (up >= 5.8 && up < 9.2 && hole < 1) {
    const heat = 1 - hole;
    return {
      ...mat(
        heat > 0.45 ? '*' : n > 0.5 ? '%' : '=',
        heat > 0.45 ? [255, 196, 92] : heat > 0.2 ? [226, 104, 42] : [132, 52, 34],
        0.95 + n * 0.3
      ),
      d: 4,
    };
  }
  if (up > 9.6) return { ...mat('=', [166, 158, 142], 1), d: 4 };
  return { ...forgeStone(x, up, n, [132, 112, 98], 1.4), d: 4 };
}

function forgeAnvil(x, up, n) {
  const steel = (ch, light) => mat(ch, [168, 182, 196], light, 1);
  // наковальня: лицо, рог, талия, основание
  if (inBox(x, up, 11.8, 17.6, 6, 7.4))
    return steel(up > 6.9 ? '=' : '#', up > 6.9 ? 1.35 : 0.9 + n * 0.15);
  if (x >= 9.2 && x < 11.8 && up <= 7.2 && up >= 7.2 - (x - 9.2) * 0.45)
    return steel(x < 10.2 ? '<' : '=', 1.15);
  if (inBox(x, up, 13.4, 16, 4.8, 6)) return steel('|', 0.72 + n * 0.2);
  if (inBox(x, up, 12.6, 16.8, 4, 4.8)) return steel('=', 0.9);
  // дубовая колода с железным обручем
  if (!inBox(x, up, 12.4, 17, 1, 4)) return null;
  if (Math.abs(up - 2.2) < 0.35) return mat('=', [126, 132, 138], 0.95, 1);
  if (up > 3.5) return mat(n > 0.5 ? '@' : 'o', [190, 142, 90], 1, 1);
  return mat((x * 1.7) % 1 < 0.4 ? '|' : 'l', [130, 86, 52], 0.75 + n * 0.3 - (x - 14.7) * 0.05, 1);
}

function forgeRack(x, up, n) {
  // стойка с готовым оружием
  const steel = [186, 200, 214],
    wood = [136, 92, 56],
    gold = [214, 174, 90];
  const m = (ch, c, l = 1) => mat(ch, c, l, 4);
  // круглый щит прислонён спереди
  const r = Math.hypot(x - 26.6, up - 6.4);
  if (r < 2.6) {
    if (r < 0.65) return m('O', gold, 1.1);
    if (r > 1.95) return m('#', [150, 158, 166], 0.95);
    return m(
      Math.abs(x - 26.6) < 0.35 || Math.abs(up - 6.4) < 0.35 ? '+' : ':',
      [140, 58, 48],
      0.9 + n * 0.25
    );
  }
  // два меча
  for (const sx of [20.8, 22.6]) {
    const ox = x - sx;
    if (Math.abs(ox) <= 0.95 && Math.abs(up - 11.4) < 0.32) return m('=', gold, 1.05);
    if (Math.abs(ox) < 0.36) {
      if (up >= 13.5 && up < 14.3) return m('o', gold, 1.1);
      if (up > 11.4 && up < 13.5) return m(':', wood, 0.9);
      if (up >= 5.6 && up < 11.4) return m('|', steel, 1.1 + n * 0.15);
      if (up >= 4.8 && up < 5.6) return m('V', steel, 1.2);
    }
  }
  // секира
  if (Math.abs(up - 12) < 1.8 && x > 24.7 && x <= 24.7 + 1.9 - Math.abs(up - 12) * 0.25)
    return m(x > 26 ? ')' : '#', steel, x > 26 ? 1.25 : 0.9);
  if (Math.abs(x - 24.4) < 0.34 && up >= 4.4 && up < 14) return m('|', wood, 1);
  // копьё
  if (up >= 13.6 && up < 16.6 && Math.abs(x - 28.3) < (16.6 - up) * 0.28 + 0.2)
    return m('A', steel, 1.2);
  if (Math.abs(x - 28.3) < 0.3 && up >= 4 && up < 13.6) return m('|', wood, 0.9);
  // перекладины и стойки
  if (inBox(x, up, 19.6, 29, 10, 10.7) || inBox(x, up, 19.6, 29, 6, 6.7))
    return m('=', [120, 82, 50], 0.95);
  if ((Math.abs(x - 19.7) < 0.45 || Math.abs(x - 29) < 0.45) && up >= 4 && up < 12)
    return m('|', [108, 74, 46], 0.95);
  return null;
}

function forgeSmall(x, up, n) {
  // бочка для закалки
  const bx = x - 23.4;
  if (Math.abs(bx) <= 2.5 - Math.abs(up - 2.4) * 0.18 && up >= 0.3 && up <= 4.5) {
    if (up > 3.9)
      return mat(
        Math.abs(bx) > 1.8 ? '=' : n > 0.6 ? '~' : '-',
        Math.abs(bx) > 1.8 ? [150, 108, 66] : [80, 150, 178],
        1,
        0.5
      );
    if (Math.abs(up - 1.2) < 0.3 || Math.abs(up - 3.2) < 0.3)
      return mat('=', [134, 142, 150], 0.95, 0.5);
    return mat((bx + 9) % 1.1 < 0.3 ? '|' : 'H', [128, 86, 52], 0.8 + n * 0.25 - bx * 0.06, 0.5);
  }
  // куча угля и слитки
  if (((x - 1.4) / 2.8) ** 2 + ((up - 0.7) / 1.7) ** 2 <= 1 + (n - 0.5) * 0.4)
    return mat(
      n > 0.86 ? '*' : n > 0.45 ? '@' : 'o',
      n > 0.86 ? [190, 96, 50] : [72, 70, 76],
      0.9 + n * 0.3,
      0
    );
  if (inBox(x, up, 5, 9, 0.3, 2.1) && !(up > 1.3 && (x < 5.7 || x > 8.3)))
    return mat((up * 1.9) % 1 < 0.35 ? '_' : '=', [150, 156, 166], 0.8 + n * 0.35, 0);
  // стол с инструментом и клещи, молоты на стене
  if (inBox(x, up, 8.8, 12, 8.2, 9)) return mat('=', [140, 96, 58], 1, null);
  if ((Math.abs(x - 9.2) < 0.3 || Math.abs(x - 11.6) < 0.3) && inBox(x, up, 8.8, 12, 4.5, 8.2))
    return mat('|', [108, 74, 46], 0.9, null);
  for (const [hx, top] of [
    [13.4, 12.6],
    [15.4, 12],
  ]) {
    if (Math.abs(x - hx) <= 0.9 && up > top - 1.1 && up <= top)
      return mat('#', [150, 162, 174], 1, null);
    if (Math.abs(x - hx) < 0.3 && up > top - 4.2 && up <= top - 1.1)
      return mat('|', [146, 100, 60], 0.95, null);
  }
  if (
    up > 8.4 &&
    up < 12.6 &&
    (Math.abs(x - 17.6 - (up - 10.5) * 0.3) < 0.28 || Math.abs(x - 17.6 + (up - 10.5) * 0.3) < 0.28)
  )
    return mat(up < 10.5 ? '(' : 'X', [130, 140, 152], 1, null);
  return null;
}

function forgePixel(x, up, n) {
  // столбы навеса
  for (const px of [-1.4, 29.8])
    if (Math.abs(x - px) < 0.75 && up >= -0.5 && up <= 15)
      return mat(
        up < 1 ? '#' : up % 3.4 < 0.4 ? '=' : '|',
        up < 1 ? [140, 140, 130] : [134, 92, 58],
        x < px ? 1.05 : 0.75,
        0
      );
  if (x < -2.6 || (up > 17 && x < 0)) return forgeBuilding(x, up, n);
  const item =
    forgeAnvil(x, up, n) || forgeSmall(x, up, n) || forgeHearth(x, up, n) || forgeRack(x, up, n);
  if (item) return item;
  if (!inBox(x, up, -2.6, 31, -1.6, 14)) return null;
  if (up >= 5) {
    // задняя дощатая стена
    if (x > 30) return null;
    const plank = (x + 3) % 2.6 < 0.42;
    return mat(
      plank ? '|' : up > 13.2 || up < 5.7 ? '=' : n > 0.82 ? ':' : '.',
      [104, 72, 50],
      plank ? 0.45 : 0.6 + n * 0.18,
      null
    );
  }
  const s = forgeStone(x, up * 1.5, n, [104, 104, 96], 1.5); // брусчатка
  return {
    ...s,
    ch: s.light < 0.6 ? '.' : n > 0.6 ? 'o' : n > 0.3 ? '=' : ':',
    light: s.light * 0.72,
    d: null,
  };
}

function drawForge(object, { cells, solid, front }) {
  const { rx, h } = TYPES[FORGE];
  for (let y = Math.max(0, object.y - h); y <= Math.min(H - 1, object.y + 2); y++)
    for (let x = Math.max(0, object.x - rx); x <= Math.min(W - 1, object.x + rx); x++) {
      const samples = [];
      let depth = null;
      for (let sy = 0; sy < PROP_DETAIL; sy++)
        for (let sx = 0; sx < PROP_DETAIL; sx++) {
          const dx = x - object.x + (sx + 0.5) / PROP_DETAIL - 0.5,
            up = object.y - y - (sy + 0.5) / PROP_DETAIL + 0.5;
          const sample = forgePixel(dx, up, rnd(Math.floor(dx * 2) + 97, Math.floor(up * 2) + 31));
          if (!sample) continue;
          samples.push({ sx, sy, ...sample });
          if (sample.d !== null) depth = sample.d;
        }
      if (!samples.length) continue;
      const i = y * W + x;
      cells[i] = { prop: samples, under: cells[i] };
      solid[i] = 1; // на полу кузни трава не растёт
      if (depth !== null) front[i] = Math.max(0, Math.round(object.y - depth));
    }
}

// куда нельзя пройти
function forgeBlocks(o, x, y) {
  const dx = x - o.x,
    up = o.y - y;
  return (
    inBox(dx, up, -32, -2, -1, 8) ||
    inBox(dx, up, -2, 31, 6.5, 9.5) || // дом и задняя стена
    inBox(dx, up, -1, 8, 2.5, 7) ||
    inBox(dx, up, 19, 31, 2.5, 7) || // горн и стойка
    inBox(dx, up, 11, 18.5, 0, 2) ||
    inBox(dx, up, 15.5, 19, 0, 3) ||
    inBox(dx, up, 20.5, 26.5, -0.5, 1.2) || // наковальня и бочка
    inBox(dx, up, -2.5, 0, -0.8, 0.8) ||
    inBox(dx, up, 28.8, 31, -0.8, 0.8)
  ); // столбы
}

// ---------- навес ----------
function canopyPixel(x, up, n) {
  const t = (up - 13) / 14; // 0 передний край, 1 у задней кромки
  if (t < 0 || t > 1) return null;
  const left = -3.6 + t * 1.4,
    right = 32 - t * 3;
  if (x < left || x > right) return null;
  if (up < 14) {
    // передняя балка и бахрома из дранки
    if (up < 13.45 && (x + 40) % 1.6 > 1) return null;
    return mat(up < 13.45 ? 'V' : '=', [176, 126, 78], up < 13.45 ? 0.85 : 1.15);
  }
  if (t > 0.93) return mat('=', [170, 118, 74], 1.05);
  if (x < left + 0.9 || x > right - 0.9) return mat('|', [142, 96, 60], 0.95);
  const row = Math.floor((up - 14) / 1.7),
    low = (up - 14) / 1.7 - row < 0.3,
    joint = (x + 40 + (row % 2) * 1.3) % 2.6 < 0.45;
  return mat(
    low ? '_' : joint ? '|' : n > 0.62 ? '#' : n > 0.3 ? '=' : '.',
    [128, 90, 60],
    low ? 0.55 : joint ? 0.7 : 0.82 + rnd(Math.floor(x / 2.6), row + 9) * 0.34
  );
}

function paintForgeCanopy(context, object, tile, alpha = 1) {
  if (forgeCanopySprite?.tile !== tile) {
    // рисуем один раз и запоминаем
    const canvas = makeLayer(38 * tile, 16 * tile),
      c = canvas.getContext('2d'),
      unit = tile / PROP_DETAIL;
    c.textBaseline = 'top';
    c.font = 'bold ' + unit * 1.35 + 'px monospace';
    for (let j = 0; j < 16 * PROP_DETAIL; j++)
      for (let i = 0; i < 38 * PROP_DETAIL; i++) {
        const x = -4 + (i + 0.5) / PROP_DETAIL,
          up = 28 - (j + 0.5) / PROP_DETAIL;
        const s = canopyPixel(x, up, rnd(i + 211, j + 53));
        if (s) paintMaterialCell(c, [{ sx: 0, sy: 0, ...s }], i * unit, j * unit, unit);
      }
    forgeCanopySprite = { tile, canvas };
  }
  context.save();
  context.globalAlpha *= alpha;
  context.drawImage(forgeCanopySprite.canvas, (object.x - 4) * tile, (object.y - 28) * tile);
  context.restore();
}

// Навес плавно становится почти прозрачным, когда герой под ним.
function forgeCanopyOpacity(object, actor, t) {
  let state = forgeCanopyStates.get(object);
  if (!state) {
    state = { opacity: 1, time: t, revealed: false };
    forgeCanopyStates.set(object, state);
  }
  const dx = actor.x - object.x,
    up = object.y - actor.y;
  const target = state.revealed || (dx >= -4 && dx <= 32 && up >= -1.5 && up <= 13) ? 0.12 : 1;
  const dt = clamp(t - state.time, 0, 0.12);
  state.time = t;
  state.opacity += (target - state.opacity) * (1 - Math.exp(-dt * 10));
  return state.opacity;
}

function revealForgeCanopy(object) {
  let state = forgeCanopyStates.get(object);
  if (!state) {
    state = { opacity: 1, time: 0, revealed: false };
    forgeCanopyStates.set(object, state);
  }
  state.revealed = true;
}

// behind=true: герой стоит перед кузней, навес рисуется за ним. Иначе поверх него.
function drawForgeCanopies(t, tile, objects, actor, behind) {
  for (const object of objects) {
    if (object.t !== FORGE || actor.y > object.y + 1.5 !== behind) continue;
    paintForgeCanopy(g, object, tile, forgeCanopyOpacity(object, actor, t));
  }
}

// огонь в горне и дым из трубы
function drawForgeEffects(t, tile, object) {
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = 0.12 + 0.04 * Math.sin(t * 5 + object.x);
  g.fillStyle = '#f07838';
  g.beginPath();
  g.ellipse((object.x + 4.2) * tile, (object.y - 6) * tile, 6 * tile, 4 * tile, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  paintCampFlame(
    g,
    (object.x + 4.2) * tile,
    (object.y - 6) * tile,
    tile * 0.8,
    t,
    object.x * 41 + object.y * 17
  );
  g.save();
  g.font = 'bold ' + tile * 1.3 + 'px monospace';
  g.fillStyle = '#8d979c';
  for (let i = 0; i < 11; i++) {
    const p = (t * 0.16 + i / 11) % 1;
    g.globalAlpha = (1 - p) * 0.55;
    g.fillText(
      '°o@%'[i % 4],
      (object.x - 25.5 + p * p * 7 + Math.sin(t + i * 2.1) * p * 1.6) * tile,
      (object.y - 36.5 - p * 9) * tile
    );
  }
  g.restore();
}
