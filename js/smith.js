// ================= КУЗНЕЦ: персонаж у наковальни =================
// Та же техника, что у рыцаря (3D-модель -> символы), но в цвете.
const SMITH_X = 17,
  SMITH_UP = 1.4; // где стоят ноги (в клетках от основания кузни)
const SKIN = 7,
  APRON = 8,
  SHIRT = 9,
  HAIR = 10,
  IRON = 11,
  WOOD = 12,
  PANTS = 14,
  BOOT = 15;
const SMITH_COLORS = {
  [SKIN]: [214, 156, 118],
  [APRON]: [134, 88, 52],
  [SHIRT]: [150, 132, 110],
  [HAIR]: [172, 88, 46],
  [IRON]: [178, 188, 200],
  [WOOD]: [158, 108, 64],
  [PANTS]: [92, 82, 78],
  [BOOT]: [84, 60, 44],
  [DARK]: [60, 40, 32],
};
const SMITH_LINES = [
  'Кузнец: Здравствуй, следопыт. Клинок затупился? Давай сюда, заточу — глазом моргнуть не успеешь.',
  'Кузнец: Железо слушается, пока горн горит. А горн горит, пока башня держит купол.',
  'Кузнец: Вчера видел мох на старом гвозде. Живой мох, на железе... Не нравится мне это.',
  'Кузнец: Пойдёшь за купол — поищи мне добрую руду. Из здешнего лома только подковы и ковать.',
  'Кузнец: Пекарь опять жалуется на мой стук. Пусть сначала перестанет дразнить меня запахом хлеба.',
];
const SMITH_CYCLE = 4.4; // три удара, потом передышка
const smithStates = new WeakMap();
let smithLine = 0,
  anvilSprite;

const smithFeet = (forge) => ({ x: forge.x + SMITH_X, y: forge.y - SMITH_UP });

function smithState(forge) {
  let s = smithStates.get(forge);
  if (!s) {
    s = {
      canvas: makeLayer(KNIGHT_WIDTH, KNIGHT_HEIGHT),
      time: 0,
      drawn: -1,
      work: 0,
      attention: 0,
      face: -0.25,
      hits: 0,
      hitAt: -9,
    };
    smithStates.set(forge, s);
  }
  return s;
}

function nearbySmith(x, y) {
  let chosen = null,
    best = 10;
  for (const object of map.objects) {
    if (object.t !== FORGE) continue;
    const feet = smithFeet(object),
      distance = Math.hypot(x - feet.x, (y - feet.y) * 1.35);
    if (distance < best) {
      best = distance;
      chosen = object;
    }
  }
  return chosen;
}

function talkToSmith(forge) {
  const line = SMITH_LINES[smithLine];
  smithLine = (smithLine + 1) % SMITH_LINES.length;
  revealForgeCanopy(forge);
  return line;
}

// swing: 0 молот на железе, 1 молот поднят над плечом
function smithSwing(phase) {
  if (phase >= 2.55) return 0.12; // передышка
  const p = (phase % 0.85) / 0.85;
  if (p < 0.62) return smoothRange(0, 0.62, p); // замах
  if (p < 0.76) return 1 - ((p - 0.62) / 0.14) ** 2; // удар
  return Math.sin(((p - 0.76) / 0.24) * Math.PI) * 0.12; // отскок
}

function poseSmith(face, swing, attention, breath) {
  zb.fill(-1e9);
  mb.fill(0);
  F = [Math.sin(face), 0, Math.cos(face)];
  R = [-F[2], 0, F[0]];
  pitchCos = 1;
  pitchSin = 0;
  pivotHeight = 0.88;
  curlScale = 1;
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const bend = (1 - attention) * (1 - swing * 0.6); // наклон над наковальней
  const P = (s, y, f) => loc(s, y, f + Math.max(0, y - 0.9) * 0.16 * bend);
  const Y = (y) => y + breath;
  // ноги и сапоги
  for (const k of [-1, 1]) {
    limb(P(k * 0.12, 0.9, 0), P(k * 0.17, 0.48, 0.02), 0.11, 0.085, PANTS);
    limb(P(k * 0.17, 0.48, 0.02), P(k * 0.18, 0.09, 0), 0.085, 0.075, BOOT);
    ball(P(k * 0.18, 0.06, 0.05), 0.09, 0.065, 0.14, BOOT);
  }
  // широкий торс в рубахе
  body(
    [
      [0.86, 0.2, 0.15],
      [1.0, 0.19, 0.15],
      [1.16, 0.23, 0.17],
      [1.32, 0.3, 0.19],
      [1.45, 0.29, 0.16],
      [1.53, 0.12, 0.1],
    ].map(([y, rs, rf]) => [Y(y), rs, rf]),
    SHIRT
  );
  // кожаный фартук, лямки и пояс с пряжкой
  for (let i = 0; i <= 8; i++) {
    const y = 0.5 + i * 0.1,
      half = y > 1.12 ? 0.14 : 0.21,
      f = y > 1.12 ? 0.19 : 0.175;
    limb(P(-half, Y(y), f), P(half, Y(y), f), 0.062, 0.062, APRON);
  }
  for (const k of [-1, 1])
    limb(P(k * 0.13, Y(1.3), 0.19), P(k * 0.17, Y(1.52), 0.08), 0.028, 0.028, BOOT);
  limb(P(-0.21, Y(0.99), 0.21), P(0.21, Y(0.99), 0.21), 0.035, 0.035, BOOT);
  ball(P(0, Y(0.99), 0.25), 0.045, 0.04, 0.02, IRON);
  // голова: лысина, кожаная повязка, брови, борода
  ball(P(0, Y(1.54), 0.01), 0.09, 0.09, 0.09, SKIN);
  ball(P(0, Y(1.68), 0.03), 0.14, 0.155, 0.135, SKIN);
  limb(P(-0.14, Y(1.735), 0.09), P(0, Y(1.735), 0.17), 0.024, 0.024, BOOT);
  limb(P(0, Y(1.735), 0.17), P(0.14, Y(1.735), 0.09), 0.024, 0.024, BOOT);
  ball(P(0, Y(1.555), 0.11), 0.14, 0.115, 0.085, HAIR);
  ball(P(0, Y(1.47), 0.14), 0.085, 0.09, 0.06, HAIR);
  limb(P(-0.09, Y(1.61), 0.155), P(0.09, Y(1.61), 0.155), 0.028, 0.028, HAIR);
  ball(P(0, Y(1.655), 0.175), 0.033, 0.035, 0.035, SKIN);
  for (const k of [-1, 1]) {
    ball(P(k * 0.055, Y(1.69), 0.163), 0.021, 0.017, 0.014, DARK);
    ball(P(k * 0.14, Y(1.66), 0.02), 0.033, 0.045, 0.03, SKIN);
  }
  // руки: правая с молотом, левая с клещами
  const iron = loc(0.3, 0.93, 0.38);
  const high = { hand: P(0.47, 1.5, 0.04), head: P(0.56, 1.84, -0.1), elbow: P(0.52, 1.24, 0.02) };
  const low = {
    hand: P(0.4, 1.08, 0.17),
    head: loc(0.29, 1.02, 0.38),
    elbow: P(0.46, 1.12, -0.02),
  };
  const rest = { hand: P(0.42, 0.95, 0.12), head: P(0.47, 0.6, 0.18), elbow: P(0.43, 1.18, 0) };
  let hand = mix(low.hand, high.hand, swing),
    head = mix(low.head, high.head, swing),
    elbow = mix(low.elbow, high.elbow, swing);
  hand = mix(hand, rest.hand, attention);
  head = mix(head, rest.head, attention);
  elbow = mix(elbow, rest.elbow, attention);
  const right = P(0.27, Y(1.42), 0),
    left = P(-0.27, Y(1.42), 0);
  const leftElbow = mix(P(-0.4, 1.14, 0.06), P(-0.4, 1.14, -0.02), attention);
  const leftHand = mix(P(-0.12, 1.02, 0.27), P(-0.36, 0.88, 0.08), attention);
  for (const [sh, el, ha] of [
    [right, elbow, hand],
    [left, leftElbow, leftHand],
  ]) {
    ball(sh, 0.115, 0.105, 0.115, SHIRT);
    limb(sh, el, 0.095, 0.078, SHIRT);
    ball(el, 0.078, 0.078, 0.078, SKIN);
    limb(el, ha, 0.072, 0.052, SKIN);
    limb(mix(el, ha, 0.55), mix(el, ha, 0.85), 0.072, 0.064, BOOT); // кожаный наруч
    ball(ha, 0.064, 0.064, 0.064, SKIN);
  }
  // молот
  limb(hand, head, 0.028, 0.026, WOOD);
  let side = norm(cross(norm(add(head, hand, -1)), F));
  if (side[0] * R[0] + side[2] * R[2] < 0) side = side.map((v) => -v);
  limb(add(head, side, -0.11), add(head, side, 0.11), 0.07, 0.07, IRON);
  if (attention < 0.5) {
    // клещи и заготовка
    limb(leftHand, add(iron, R, -0.12), 0.018, 0.016, IRON);
    limb(add(leftHand, [0, 0.04, 0]), add(iron, R, -0.12), 0.018, 0.016, IRON);
  } else limb(leftHand, add(leftHand, [0, -0.38, 0]), 0.022, 0.018, IRON);
}

function paintSmith(canvas) {
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, KNIGHT_WIDTH, KNIGHT_HEIGHT);
  context.font = 'bold 6.5px monospace';
  context.textBaseline = 'top';
  const has = new Uint8Array(COLS * ROWS),
    cells = [];
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++) {
      let n = 0,
        sum = 0,
        best = -1e9,
        m = 0;
      for (let s = 0; s < 4; s++) {
        const k = (j * SS + (s >> 1)) * PX + i * SS + (s & 1);
        if (!mb[k]) continue;
        n++;
        sum += lb[k];
        if (zb[k] > best) {
          best = zb[k];
          m = mb[k];
        }
      }
      if (n < 2) continue;
      has[j * COLS + i] = 1;
      cells.push({ i, j, n, m, v: sum / n });
    }
  for (const { i, j, n, m, v } of cells) {
    const rim = !has[(j - 1) * COLS + i] || !has[j * COLS + i - 1];
    const light = clamp(0.42 + v / 175 + (rim ? 0.16 : 0) + (rnd(i, j) - 0.5) * 0.14, 0.3, 1.3);
    const color = SMITH_COLORS[m] || SMITH_COLORS[DARK];
    const shade = (k) =>
      'rgb(' + color.map((c) => Math.min(255, (c * light * k) | 0)).join(',') + ')';
    const x = i * KW,
      y = j * KH;
    if (n >= 3) {
      context.fillStyle = shade(0.6);
      context.fillRect(x, y, KW + 0.3, KH + 0.3);
    }
    const ramp =
      m === HAIR ? '(){}&%$' : m === APRON ? ':;=+x#H' : m === IRON ? '-=+*#%@' : ':-=+o#8@';
    context.fillStyle = shade(1.08);
    context.fillText(ramp[clamp(((light / 1.25) * ramp.length) | 0, 0, ramp.length - 1)], x, y);
  }
}

// наковальня перерисовывается поверх кузнеца, чтобы он стоял за ней
function paintAnvilFront(forge, tile) {
  if (anvilSprite?.tile !== tile) {
    const canvas = makeLayer(13 * tile, 10 * tile),
      c = canvas.getContext('2d'),
      unit = tile / PROP_DETAIL;
    c.textBaseline = 'top';
    c.font = 'bold ' + unit * 1.35 + 'px monospace';
    for (let y = -9; y <= 0; y++)
      for (let x = 8; x <= 20; x++) {
        const samples = [];
        for (let sy = 0; sy < PROP_DETAIL; sy++)
          for (let sx = 0; sx < PROP_DETAIL; sx++) {
            const dx = x + (sx + 0.5) / PROP_DETAIL - 0.5,
              up = -y - (sy + 0.5) / PROP_DETAIL + 0.5;
            const sample = forgeAnvil(
              dx,
              up,
              rnd(Math.floor(dx * 2) + 97, Math.floor(up * 2) + 31)
            );
            if (sample) samples.push({ sx, sy, ...sample });
          }
        if (samples.length) paintMaterialCell(c, samples, (x - 8) * tile, (y + 9) * tile, unit);
      }
    anvilSprite = { tile, canvas };
  }
  g.drawImage(anvilSprite.canvas, (forge.x + 8) * tile, (forge.y - 9) * tile);
}

function drawSmith(t, tile, forge, actor) {
  const s = smithState(forge),
    feet = smithFeet(forge);
  const dt = clamp(t - s.time, 0, 0.1);
  s.time = t;
  const dx = actor.x - feet.x,
    dy = actor.y - feet.y;
  const greet = !edit && Math.hypot(dx, dy * 1.35) < 14 ? 1 : 0;
  s.attention += (greet - s.attention) * (1 - Math.exp(-dt * 6));
  const before = s.work % SMITH_CYCLE;
  if (!greet) s.work += dt;
  const phase = s.work % SMITH_CYCLE;
  for (let k = 0; k < 3; k++) {
    // момент удара
    const at = k * 0.85 + 0.85 * 0.76;
    if (!greet && before < at && phase >= at) {
      s.hitAt = t;
      s.hits++;
    }
  }
  const want = greet ? clamp(Math.atan2(dx, Math.max(6, dy * 2 + 6)), -1, 1) : -0.25;
  s.face += (want - s.face) * (1 - Math.exp(-dt * 6));
  const frame = Math.floor(t * 24);
  if (frame !== s.drawn) {
    s.drawn = frame;
    poseSmith(s.face, smithSwing(phase), s.attention, Math.sin(t * 2.1) * 0.008);
    paintSmith(s.canvas);
  }
  const scale = tile / 10.67; // тот же рост, что у героя
  g.save();
  g.fillStyle = 'rgba(3,8,11,.4)';
  g.beginPath();
  g.ellipse(feet.x * tile, feet.y * tile, 3.4 * tile, 1 * tile, 0, 0, Math.PI * 2);
  g.fill();
  g.drawImage(
    s.canvas,
    feet.x * tile - OX * scale,
    feet.y * tile - OY * scale,
    KNIGHT_WIDTH * scale,
    KNIGHT_HEIGHT * scale
  );
  paintAnvilFront(forge, tile);
  // раскалённая заготовка на наковальне
  const x = (forge.x + 14.2) * tile,
    y = (forge.y - 7.45) * tile,
    since = t - s.hitAt;
  if (s.attention < 0.5) {
    g.fillStyle = '#d8531f';
    g.fillRect(x - 1.7 * tile, y - 0.35 * tile, 3.4 * tile, 0.7 * tile);
    g.fillStyle = '#ffd273';
    g.fillRect(x - 0.9 * tile, y - 0.35 * tile, 1.9 * tile, 0.35 * tile);
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = 0.16 + (since < 0.18 ? (1 - since / 0.18) * 0.4 : 0);
    g.fillStyle = '#ff8a35';
    g.beginPath();
    g.ellipse(x, y, 3 * tile, 1.8 * tile, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  if (since >= 0 && since < 0.55) {
    // искры
    g.font = 'bold ' + tile * 0.95 + 'px monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI * (0.05 + rnd(s.hits, i) * 0.9),
        v = 7 + rnd(i, s.hits) * 13,
        life = 0.22 + rnd(i + 3, s.hits) * 0.33;
      if (since > life) continue;
      g.globalAlpha = 1 - since / life;
      g.fillStyle = i % 3 ? '#ffb23e' : '#fff0b8';
      g.fillText(
        "*+.'"[i % 4],
        x + Math.cos(a) * v * since * tile,
        y + (Math.sin(a) * v * since + 22 * since * since) * tile
      );
    }
  }
  g.restore();
}

// behind=true: кузнец позади героя (рисуется до него), иначе поверх героя
function drawSmiths(t, tile, objects, actor, behind) {
  for (const object of objects) {
    if (object.t === FORGE && actor.y > smithFeet(object).y === behind)
      drawSmith(t, tile, object, actor);
  }
}
