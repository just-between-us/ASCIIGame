// Бабушка: сидит на деревенской скамейке и использует тот же растеризатор персонажей, что кузнец.
const GRANDMA_SKIN = 20,
  GRANDMA_DRESS = 21,
  GRANDMA_SHAWL = 22,
  GRANDMA_BONNET = 23,
  GRANDMA_HAIR = 24,
  GRANDMA_BOOT = 25,
  GRANDMA_BROOCH = 26;
const GRANDMA_COLORS = {
  [GRANDMA_SKIN]: [210, 166, 130],
  [GRANDMA_DRESS]: [75, 92, 102],
  [GRANDMA_SHAWL]: [157, 137, 102],
  [GRANDMA_BONNET]: [193, 184, 157],
  [GRANDMA_HAIR]: [169, 166, 151],
  [GRANDMA_BOOT]: [79, 60, 48],
  [GRANDMA_BROOCH]: [187, 151, 83],
  [DARK]: [58, 47, 39],
};
const GRANDMA_LINES = [
  'Бабушка: Садись, следопыт. Я помню, как белый шум впервые накрыл деревню. Обещали, что он отгонит шёпот.',
  'Бабушка: Только шум глушит и голоса издалека. Путники знали обходной туннель — его звали тремя буквами. Вышка делала вид, будто туннеля нет.',
  'Бабушка: НейроВирус будто разум без сердца. Сначала говорит красиво, а потом льёт нейрослоп — гладкие, пустые слова, пока память не размокнет.',
  'Бабушка: Башни уверяют, что закрывают путь ради нашей защиты. Но кто присматривает за теми, кто держит рубильник?',
  'Бабушка: Когда купол дрожит, трава сереет первой. Проверь резонаторы, пока белый шум не сбился окончательно.',
  'Бабушка: У колодца вода ещё помнит чистую частоту. Может, под камнем найдёшь, кто её испортил.',
];
const grandmaStates = new WeakMap();

function grandmaFeet(object) {
  return { x: object.x, y: object.y };
}

function nearbyGrandma(x, y) {
  let chosen = null,
    best = 9;
  for (const object of map.objects) {
    if (object.t !== GRANDMA) continue;
    const feet = grandmaFeet(object),
      distance = Math.hypot(x - feet.x, (y - feet.y) * 1.35);
    if (distance < best) {
      best = distance;
      chosen = object;
    }
  }
  return chosen;
}

function talkToGrandma() {
  const line = GRANDMA_LINES[grandmaLoreIndex % GRANDMA_LINES.length];
  grandmaLoreIndex = (grandmaLoreIndex + 1) % GRANDMA_LINES.length;
  saveProgress();
  return line;
}

function buyDeepGithubStone() {
  if (inventory.deepGithubStone) return 'Бабушка: Камень «Глубинный гитхаб» уже у тебя.';
  if (inventory.coin < 24) return `Бабушка: Камень стоит 24 монеты. У тебя пока ${inventory.coin}.`;
  inventory.coin -= 24;
  inventory.deepGithubStone = 1;
  saveProgress();
  updateWallet();
  return 'Бабушка: Возьми камень «Глубинный гитхаб». Используй его на крыше башни.';
}

function poseGrandma(face, t, attention) {
  zb.fill(-1e9);
  mb.fill(0);
  F = [Math.sin(face), 0, Math.cos(face)];
  R = [-F[2], 0, F[0]];
  pitchCos = 1;
  pitchSin = 0;
  pivotHeight = 0.88;
  curlScale = 1;
  const sway = Math.sin(t * 1.45) * 0.012 * (1 - attention * 0.76),
    P = (s, y, f) => loc(s, y + sway, f);
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  // Складчатая юбка и подол занимают место согнутых коленей.
  body(
    [
      [0.36, 0.2, 0.16],
      [0.49, 0.26, 0.21],
      [0.72, 0.3, 0.23],
      [0.91, 0.28, 0.2],
      [1.01, 0.2, 0.15],
    ],
    GRANDMA_DRESS
  );
  for (const side of [-1, 1]) {
    const hip = P(side * 0.13, 0.53, 0.02),
      knee = P(side * 0.22, 0.37, 0.31),
      ankle = P(side * 0.2, 0.12, 0.37);
    limb(hip, knee, 0.12, 0.105, GRANDMA_DRESS);
    limb(knee, ankle, 0.085, 0.068, GRANDMA_DRESS);
    ball(ankle, 0.076, 0.07, 0.12, GRANDMA_BOOT);
  }

  // Блуза, тёплая шаль с кистями и сложенные на коленях руки.
  body(
    [
      [0.91, 0.17, 0.13],
      [1.05, 0.17, 0.13],
      [1.19, 0.2, 0.15],
      [1.33, 0.18, 0.13],
      [1.4, 0.12, 0.1],
    ],
    GRANDMA_SHAWL
  );
  body(
    [
      [1.12, 0.13, 0.115],
      [1.22, 0.145, 0.12],
      [1.33, 0.14, 0.105],
      [1.39, 0.08, 0.07],
    ],
    GRANDMA_DRESS
  );
  limb(P(-0.2, 1.3, 0.015), P(-0.27, 1.02, 0.17), 0.075, 0.065, GRANDMA_SHAWL);
  limb(P(-0.27, 1.02, 0.17), P(-0.06, 0.82, 0.26), 0.062, 0.052, GRANDMA_SKIN);
  limb(P(0.2, 1.3, 0.015), P(0.27, 1.02, 0.17), 0.075, 0.065, GRANDMA_SHAWL);
  limb(P(0.27, 1.02, 0.17), P(0.06, 0.82, 0.26), 0.062, 0.052, GRANDMA_SKIN);
  ball(P(0, 0.83, 0.28), 0.068, 0.055, 0.045, GRANDMA_SKIN);
  ball(P(0, 0.93, 0.31), 0.033, 0.032, 0.023, GRANDMA_BROOCH);
  for (const side of [-1, 1])
    limb(P(side * 0.13, 0.97, 0.18), P(side * 0.1, 0.68, 0.23), 0.018, 0.022, GRANDMA_BONNET);

  // Седые пряди, спокойное лицо и светлый деревенский чепец.
  limb(P(0, 1.39, 0.005), P(0, 1.48, 0.008), 0.065, 0.06, GRANDMA_SKIN);
  ball(P(0, 1.61, 0.005), 0.12, 0.145, 0.125, GRANDMA_SKIN);
  ball(P(0, 1.72, -0.035), 0.155, 0.105, 0.145, GRANDMA_HAIR);
  ball(P(-0.12, 1.62, -0.005), 0.06, 0.13, 0.085, GRANDMA_HAIR);
  ball(P(0.12, 1.62, -0.005), 0.06, 0.13, 0.085, GRANDMA_HAIR);
  ball(P(0, 1.78, -0.035), 0.165, 0.1, 0.15, GRANDMA_BONNET);
  limb(P(-0.13, 1.7, 0.04), P(0, 1.71, 0.11), 0.022, 0.018, GRANDMA_BONNET);
  limb(P(0, 1.71, 0.11), P(0.13, 1.7, 0.04), 0.022, 0.018, GRANDMA_BONNET);
  for (const side of [-1, 1]) {
    ball(P(side * 0.045, 1.62, 0.115), 0.016, 0.015, 0.012, DARK);
    ball(P(side * 0.14, 1.59, 0.008), 0.032, 0.045, 0.035, GRANDMA_SKIN);
  }
  limb(P(-0.055, 1.55, 0.116), P(0.055, 1.55, 0.116), 0.012, 0.012, GRANDMA_HAIR);
}

function paintGrandma(canvas) {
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
    const light = clamp(
      0.48 + v / 180 + (rim ? 0.13 : 0) + (rnd(i + 11, j + 5) - 0.5) * 0.11,
      0.3,
      1.28
    );
    const color = GRANDMA_COLORS[m] || GRANDMA_COLORS[DARK];
    const shade = (k) =>
      'rgb(' + color.map((c) => Math.min(255, (c * light * k) | 0)).join(',') + ')';
    const ramp =
      m === GRANDMA_DRESS
        ? ':;=+x#H'
        : m === GRANDMA_HAIR
          ? '.,:;o#'
          : m === GRANDMA_BONNET
            ? '.:-=+'
            : m === GRANDMA_BROOCH
              ? 'o@#'
              : '::-=x#8@';
    if (n >= 3) {
      context.fillStyle = shade(0.62);
      context.fillRect(i * KW, j * KH, KW + 0.3, KH + 0.3);
    }
    context.fillStyle = shade(1.08);
    context.fillText(
      ramp[clamp(((light / 1.25) * ramp.length) | 0, 0, ramp.length - 1)],
      i * KW,
      j * KH
    );
  }
}

function grandmaState(object) {
  let state = grandmaStates.get(object);
  if (!state) {
    state = {
      canvas: makeLayer(KNIGHT_WIDTH, KNIGHT_HEIGHT),
      time: 0,
      drawn: -1,
      face: -1.15,
      attention: 0,
    };
    grandmaStates.set(object, state);
  }
  return state;
}

function drawGrandma(t, tile, object, actor) {
  const state = grandmaState(object),
    feet = grandmaFeet(object),
    dt = clamp(t - state.time, 0, 0.1);
  state.time = t;
  const dx = actor.x - feet.x,
    dy = actor.y - feet.y,
    greet = !edit && Math.hypot(dx, dy * 1.35) < 14 ? 1 : 0;
  state.attention += (greet - state.attention) * (1 - Math.exp(-dt * 5));
  const target = Math.atan2(dx, Math.max(4, dy));
  state.face += clamp(
    Math.atan2(Math.sin(target - state.face), Math.cos(target - state.face)),
    -1.7 * dt,
    1.7 * dt
  );
  const frame = Math.floor(t * 18);
  if (frame !== state.drawn) {
    state.drawn = frame;
    poseGrandma(state.face, t, state.attention);
    paintGrandma(state.canvas);
  }
  const scale = tile / 10.67;
  g.save();
  g.fillStyle = 'rgba(3,8,11,.38)';
  g.beginPath();
  g.ellipse(feet.x * tile, feet.y * tile, 3.5 * tile, 1.08 * tile, 0, 0, Math.PI * 2);
  g.fill();
  g.drawImage(
    state.canvas,
    feet.x * tile - OX * scale,
    feet.y * tile - OY * scale,
    KNIGHT_WIDTH * scale,
    KNIGHT_HEIGHT * scale
  );
  g.restore();
}

function drawGrandmas(t, tile, objects, actor, behind) {
  for (const object of objects) {
    if (object.t === GRANDMA && actor.y > grandmaFeet(object).y === behind)
      drawGrandma(t, tile, object, actor);
  }
}
