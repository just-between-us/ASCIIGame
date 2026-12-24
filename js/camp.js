const TARGET_HP = 10;
const TARGET_CENTER = 9.6;
const TORCH_HEAD = 16.8;
const CHEST_SCALE = 1.22;
const CHEST_STONES = [
  [-5.25, -0.35, 0.48, 0.35],
  [-4.48, -0.8, 0.34, 0.29],
  [-3.72, -0.34, 0.42, 0.28],
  [2.78, -0.59, 0.32, 0.28],
  [4.12, -0.75, 0.41, 0.3],
  [4.78, -0.34, 0.49, 0.33],
  [5.52, -0.65, 0.32, 0.3],
];
const targetStates = new WeakMap();
const PROP_DETAIL = 2;
let campSprites;

function targetState(object) {
  let state = targetStates.get(object);
  if (!state) {
    state = { hp: TARGET_HP, hitAt: -Infinity, hitSide: 1 };
    targetStates.set(object, state);
  }
  return state;
}

function applySwordHit(directionX, directionY, t) {
  const forwardY = directionY * 1.45;
  const forwardLength = Math.hypot(directionX, forwardY);
  let nearest = null,
    best = 12.5;
  for (const object of map.objects) {
    if (object.t !== TARGET || !targetState(object).hp) continue;
    const dx = object.x - hero.x,
      dy = object.y - hero.y;
    const range = Math.hypot(dx, dy * 1.45);
    if (range >= best || dx * directionX + dy * 1.45 * forwardY < range * forwardLength * 0.48)
      continue;
    let obstructed = false;
    for (let distance = 1; distance < range - 1; distance++) {
      const k = distance / range;
      if (
        map.objects.some((o) => o !== object && objectBlocks(o, hero.x + dx * k, hero.y + dy * k))
      ) {
        obstructed = true;
        break;
      }
    }
    if (!obstructed) {
      nearest = object;
      best = range;
    }
  }
  if (!nearest) return;
  const state = targetState(nearest);
  state.hp--;
  state.hitAt = t;
  state.hitSide = directionX < 0 ? -1 : 1;
  completeLesson('strike');
}

function campPropSample(object, x, up, n) {
  if (object.t === GRANDMA) return;
  if (object.t === PATH) {
    const seed = object.seed ?? object.x * 31 + object.y * 47;
    const width = 2.85 + (rnd(seed, 7) - 0.5) * 0.34,
      height = 1.55 + (rnd(seed, 11) - 0.5) * 0.18;
    const edge = Math.hypot(x / width, (up - 0.05) / height);
    if (edge > 1 + (n - 0.5) * 0.12) return;
    const rim = edge > 0.78,
      stone = n > 0.9 || (rim && n > 0.72);
    const color = stone ? [119, 112, 91] : rim ? [91, 74, 57] : [112, 82, 56];
    const glyph = stone
      ? n > 0.6
        ? 'o'
        : ':'
      : rim
        ? n > 0.55
          ? '.'
          : ','
        : n > 0.83
          ? '='
          : n > 0.58
            ? ';'
            : n > 0.28
              ? ':'
              : '.';
    return {
      ch: glyph,
      color,
      light: (rim ? 0.67 : 0.78) + n * 0.28 - (Math.abs(x) / width) * 0.07,
    };
  }
  if (object.t === BENCH) {
    const wood = [132, 87, 52],
      edge = [166, 119, 73],
      iron = [104, 111, 105],
      moss = [68, 105, 68];
    const slat = (cy, half = 4.2) => Math.abs(up - cy) < 0.53 && Math.abs(x) <= half;
    if (slat(6.3, 4.8)) {
      const end = Math.abs(x) > 4.25;
      return {
        ch: end ? '#' : n > 0.67 ? '=' : n > 0.34 ? '-' : '_',
        color: end ? edge : wood,
        light: (end ? 0.92 : 0.78) + n * 0.28 - Math.abs(x) * 0.02,
      };
    }
    if ((Math.abs(x - 3.75) < 0.43 || Math.abs(x + 3.75) < 0.43) && up >= 6.4 && up < 11.2)
      return {
        ch: up > 10.5 ? '#' : n > 0.6 ? '|' : 'I',
        color: up > 10.4 ? edge : wood,
        light: 0.76 + n * 0.3,
      };
    if (slat(8.15, 3.65) || slat(10.0, 3.85)) {
      const lichen = n > 0.8 && up > 9.7;
      return {
        ch: lichen ? '*' : n > 0.63 ? '=' : n > 0.3 ? '-' : '_',
        color: lichen ? moss : wood,
        light: (lichen ? 0.72 : 0.8) + n * 0.26,
      };
    }
    if ((Math.abs(x - 3.35) < 0.48 || Math.abs(x + 3.35) < 0.48) && up >= 0.35 && up < 5.8)
      return {
        ch: up < 1 ? '#' : n > 0.6 ? '|' : 'l',
        color: up < 1 ? iron : wood,
        light: 0.71 + n * 0.28,
      };
    if (Math.abs(x) < 3.3 && Math.abs(up - 3.25) < 0.42)
      return { ch: n > 0.65 ? '=' : '_', color: n > 0.85 ? iron : wood, light: 0.75 + n * 0.3 };
    if (
      (Math.abs(x - 4.15) < 0.42 && up < 1.15 && up >= 0.1) ||
      (Math.abs(x + 4.15) < 0.42 && up < 1.15 && up >= 0.1)
    )
      return { ch: n > 0.55 ? 'o' : '.', color: [104, 108, 94], light: 0.66 + n * 0.25 };
    return;
  }
  if (object.t === WELL) {
    const ax = Math.abs(x);
    const roof = 10.4 - ax * 0.55;
    if (up > 0.7 && up < 5.9) {
      const rim = Math.hypot(x / 5.35, (up - 3.25) / 2.2);
      if (rim > 0.71 && rim < 1.14) {
        const moss = n > 0.78 && up < 3.45;
        return {
          ch: moss ? '*' : n > 0.67 ? 'o' : n > 0.35 ? '#' : ':',
          color: moss ? [69, 111, 78] : [103, 117, 112],
          light: 0.79 + n * 0.36,
        };
      }
      if (rim <= 0.71)
        return {
          ch: n > 0.75 ? '~' : n > 0.45 ? '.' : ':',
          color: [31, 68, 72],
          light: 0.65 + n * 0.32,
        };
    }
    const base = Math.hypot(x / 5.42, (up - 0.42) / 1.72);
    if (base > 0.82 && base < 1.14) {
      const moss = n > 0.82 && up < 0.62;
      return {
        ch: moss ? '*' : n > 0.68 ? 'o' : n > 0.35 ? '#' : ':',
        color: moss ? [66, 103, 72] : [92, 104, 100],
        light: 0.72 + n * 0.35,
      };
    }
    if (ax < 0.34 && up > 3.76 && up < roof - 0.08) {
      const joint = up > roof - 1.25;
      return {
        ch: joint ? '|' : n > 0.75 ? '|' : 'l',
        color: joint ? [117, 80, 52] : [130, 91, 59],
        light: 0.78 + n * 0.28,
      };
    }
    if (ax <= 6.25 && up >= roof - 1.25 && up <= roof + 0.1) {
      const edge = up >= roof - 0.38;
      return {
        ch: edge ? (x < 0 ? '/' : '\\') : n > 0.62 ? '=' : n > 0.28 ? '#' : '.',
        color: edge ? [157, 116, 72] : [105, 72, 49],
        light: edge ? 1.05 : 0.76 + n * 0.32,
      };
    }
    if (ax > 4.65 && ax < 5.42 && up > 3.35 && up < roof - 0.62)
      return {
        ch: n > 0.72 ? '#' : '|',
        color: n > 0.72 ? [143, 99, 61] : [112, 76, 49],
        light: 0.76 + n * 0.34,
      };
    const lowerEdge = -0.08 + (ax / 5.2) ** 2 * 1.55;
    if (up >= lowerEdge && up <= 2.58 && ax < 5.2) {
      const crack = Math.abs(x - 0.72 * Math.sin(up * 1.45)) < 0.24 && up > 0.55;
      const moss = n > 0.84 && up < 1.6;
      return {
        ch: crack ? '|' : moss ? '*' : n > 0.69 ? '#' : n > 0.33 ? ':' : 'o',
        color: crack ? [51, 77, 76] : moss ? [70, 108, 75] : [99, 112, 107],
        light: 0.73 + n * 0.39 - up * 0.025,
      };
    }
    return;
  }
  if (object.t === CHEST) {
    if (up < 0) {
      const stone = CHEST_STONES.find(
        ([px, py, rx, ry]) => ((x - px) / rx) ** 2 + ((up - py) / ry) ** 2 <= 1
      );
      if (stone)
        return { ch: n > 0.52 ? 'o' : '.', color: [123, 131, 112], light: 0.72 + n * 0.37 };
      return;
    }
    x /= CHEST_SCALE;
    up /= CHEST_SCALE;
    if (Math.abs(x) > 3.6) return;
    const top = object.opened ? 4.65 : 3.5 - Math.abs(x) * 0.25;
    if (up > top) return;
    const binding = Math.abs(Math.abs(x) - 2.65) < 0.4;
    const hinge = up > top - 0.43;
    const hollow = object.opened && up > 2.2 && !hinge && !binding;
    const latch = !object.opened && Math.abs(x) < 0.57 && Math.abs(up - 1.95) < 0.57;
    const color = latch
      ? [223, 170, 75]
      : hollow
        ? [63, 38, 26]
        : binding || hinge
          ? [146, 141, 121]
          : [154, 91, 49];
    const ch = latch
      ? 'o'
      : binding
        ? '|'
        : up % 1 < 0.27 || hinge
          ? '='
          : hollow
            ? '.'
            : '-.:='[Math.floor(n * 4)];
    return { ch, color, light: 0.85 + n * 0.28 - x * 0.027 };
  }
  if (object.t === BUSH) {
    const lobe = Math.min(
      (x / 8.9) ** 2 + ((up - 3.1) / 3.7) ** 2,
      ((x + 4.4) / 4.3) ** 2 + ((up - 5.8) / 4.6) ** 2,
      ((x - 2.8) / 5.6) ** 2 + ((up - 6.2) / 5.2) ** 2
    );
    if (lobe > 0.94 + (n - 0.5) * 0.24) return;
    const color = up > 6 && n > 0.43 ? [119, 147, 81] : up > 3 ? [82, 117, 65] : [49, 82, 52];
    return { ch: '*oxo:;'[Math.floor(n * 6)], color, light: 0.79 + n * 0.46 - x * 0.014 };
  }
  if (object.t === TENT) {
    const sideShift = (x - 4.1) / 5.2;
    const sideTop = 8.2 + sideShift * 1.6;
    const front = x >= -7.3 && x <= 4.2 && up >= 0 && up <= 8.4 - Math.abs(x + 1.6) * 1.44;
    const side =
      x > -1.6 &&
      x < 9.3 &&
      up >= Math.max(0, sideShift) * 1.7 &&
      up <= Math.min(sideTop, (9.3 - x) * 1.4 + 1.7) &&
      up >= Math.max(0, 8.2 - (x + 1.6) * 1.43);
    const rope = Math.abs(up - (x + 9.3) * 0.65) < 0.35 && x < -4.2 && up >= 0;
    if (!front && !side && !rope) return;
    if (rope) return { ch: '/', color: [169, 137, 89], light: 0.86 };
    const door = front && up < 5.4 && x > -1.6 - (5.4 - up) * 0.49 && x < -1.6 + (5.4 - up) * 0.4;
    const seam = front
      ? Math.abs(up - (8.4 - Math.abs(x + 1.6) * 1.44)) < 0.5
      : Math.abs(up - Math.min(sideTop, (9.3 - x) * 1.4 + 1.7)) < 0.48;
    const color = door ? [61, 51, 39] : front ? [175, 155, 111] : [137, 117, 78];
    const ch = door
      ? n > 0.68
        ? '|'
        : '.'
      : seam
        ? x < -1.6
          ? '/'
          : '\\'
        : '.,:|;'[Math.floor(n * 5)];
    return { ch, color, light: door ? 0.57 : seam ? 1.17 : 0.86 + n * 0.26 };
  }
  if (object.t === TORCH) {
    if (up < 0 || up > TORCH_HEAD + 0.7) return;
    const metal = up > TORCH_HEAD - 2.75;
    const width = metal ? 0.58 + (up - (TORCH_HEAD - 2.75)) * 0.17 : up < 0.6 ? 0.57 : 0.42;
    if (Math.abs(x) > width) return;
    if (!metal) return { ch: n > 0.58 ? '|' : 'l', color: [145, 103, 63], light: 0.86 + n * 0.27 };
    const rim = up > TORCH_HEAD + 0.15 || Math.abs(up - (TORCH_HEAD - 1.6)) < 0.32;
    return {
      ch: rim ? '=' : x < 0 ? '\\' : '/',
      color: rim ? [174, 179, 164] : [119, 135, 137],
      light: 0.83 + n * 0.35,
    };
  }
  if (object.t === TARGET) {
    if (object.broken) {
      if (up > 1.65 || Math.abs(x) > 2.7) return;
      if (Math.abs(x) < 0.46 && up > 0) return { ch: '|', color: [121, 86, 59], light: 0.9 };
      if (up > 0.55 || n < 0.19) return;
      return {
        ch: n > 0.58 ? '/' : '_',
        color: n > 0.66 ? [146, 74, 63] : [115, 83, 56],
        light: 0.84 + n * 0.25,
      };
    }
    const radius = Math.hypot(x, (up - TARGET_CENTER) * 0.98);
    if (radius < 2.63) {
      const colors = [
        [212, 109, 71],
        [147, 54, 49],
        [196, 158, 105],
        [140, 59, 51],
        [179, 138, 88],
        [101, 73, 55],
      ];
      const band =
        radius < 0.37
          ? 0
          : radius < 0.78
            ? 1
            : radius < 1.23
              ? 2
              : radius < 1.67
                ? 3
                : radius < 2.38
                  ? 4
                  : 5;
      return {
        ch: n > 0.66 ? 'o' : n > 0.35 ? ':' : '.',
        color: colors[band],
        light: 1.04 - x * 0.065 + (n - 0.5) * 0.24,
      };
    }
    if (
      up < TARGET_CENTER - 0.65 &&
      (Math.abs(x) < 0.39 || (up < 2.5 && Math.abs(Math.abs(x) - (1.45 - up * 0.46)) < 0.32))
    ) {
      return {
        ch: Math.abs(x) < 0.39 ? '|' : x < 0 ? '/' : '\\',
        color: [148, 105, 66],
        light: 0.72 + n * 0.35,
      };
    }
    return;
  }
  if (object.t === LOGS) {
    for (const [left, right, center] of [
      [-3.8, 3.8, 2],
      [-4.8, 2.4, 0.62],
      [-2.8, 4.7, 0.6],
    ]) {
      const cap = Math.hypot((x - right) / 0.76, (up - center) / 0.64);
      if (cap < 1) {
        return {
          ch: cap < 0.39 ? 'o' : cap < 0.75 ? ')' : ':',
          color: [188, 136, 84],
          light: 1.03 - cap * 0.26 + (n - 0.5) * 0.18,
        };
      }
      if (x >= left && x <= right && Math.abs(up - center) < 0.65) {
        return {
          ch: n > 0.43 ? '=' : '-',
          color: [122, 81, 52],
          light: 1.02 + (up - center) * 0.41 + (n - 0.5) * 0.21,
        };
      }
    }
    return;
  }
  const oval = Math.hypot(x / 3.65, (up - 0.37) / 1.44);
  if (oval > 0.74 && oval < 1.12)
    return { ch: n > 0.44 ? 'o' : ':', color: [131, 131, 112], light: 0.71 + n * 0.28 };
  if (oval >= 0.74) return;
  const ember = n > 0.78;
  return {
    ch: ember ? '*' : n > 0.37 ? '=' : '.',
    color: ember ? [206, 91, 36] : [132, 72, 43],
    light: 0.74 + n * 0.29,
  };
}

function drawCampProp(object, { cells, front, solid }) {
  const { rx, h } = TYPES[object.t];
  for (let y = Math.max(0, object.y - h); y <= Math.min(H - 1, object.y + 1); y++)
    for (let x = Math.max(0, object.x - rx); x <= Math.min(W - 1, object.x + rx); x++) {
      const samples = [];
      for (let sy = 0; sy < PROP_DETAIL; sy++)
        for (let sx = 0; sx < PROP_DETAIL; sx++) {
          const offsetX = x - object.x + (sx + 0.5) / PROP_DETAIL - 0.5;
          const up = object.y - y - (sy + 0.5) / PROP_DETAIL + 0.5;
          const sample = campPropSample(object, offsetX, up, rnd(x * 31 + sx, y * 47 + sy));
          if (sample) samples.push({ sx, sy, ...sample });
        }
      if (!samples.length) continue;
      const i = y * W + x;
      cells[i] = { prop: samples, under: cells[i] };
      if (object.t === PATH) {
        solid[i] = 1;
      } else if (y <= object.y && object.t !== TARGET) {
        solid[i] = 1;
        if (object.t !== BUSH) front[i] = object.y;
      }
    }
}

function paintCampFlame(context, x, y, tile, t, seed) {
  context.save();
  context.textBaseline = 'top';
  for (let i = 0; i < 19; i++) {
    const phase = (t * (1.55 + (i % 4) * 0.21) + rnd(i, seed)) % 1;
    const spread = (rnd(i * 17, seed) - 0.5) * (2.35 - phase * 1.72);
    const wx = Math.sin(t * 7.4 + i * 0.82) * phase * 0.45;
    const py = y - (phase * (3.25 + rnd(seed, i) * 2) + 0.18) * tile;
    context.globalAlpha = (1 - phase * 0.82) * (0.7 + rnd(seed + i, 46) * 0.3);
    context.fillStyle = phase < 0.26 ? '#fff0ac' : phase < 0.59 ? '#ffb74c' : '#f77736';
    context.font = 'bold ' + tile * (0.64 + rnd(i, 17) * 0.49) + 'px monospace';
    context.fillText('|/\\*+'[i % 5], x + (spread + wx) * tile, py);
  }
  context.font = 'bold ' + tile * 0.59 + 'px monospace';
  context.fillStyle = '#ffbb67';
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.63 + i * 0.23 + rnd(seed, i)) % 1;
    context.globalAlpha = 0.72 * (1 - p);
    context.fillText(
      i % 2 ? '.' : '+',
      x + (rnd(i * 19, seed) - 0.42) * tile * (1 + p * 2),
      y - (2.1 + p * 6.4) * tile
    );
  }
  context.restore();
}

function paintPropFlame(context, object, tile, t) {
  const raised = object.t === TORCH;
  paintCampFlame(
    context,
    object.x * tile,
    (object.y - (raised ? TORCH_HEAD + 0.5 : 0)) * tile,
    tile * (raised ? 0.65 : 1),
    t,
    object.x * 37 + object.y * 71
  );
}

function getCampSprites(tile) {
  if (campSprites?.tile === tile) return campSprites;
  const origin = { x: 7, y: 14 };
  function sprite(type, variant) {
    const image = makeLayer(15 * tile, 16 * tile);
    const { canvas } = paintObjects(tile, [{ ...origin, t: type, ...variant }]);
    image
      .getContext('2d')
      .drawImage(canvas, 0, 0, image.width, image.height, 0, 0, image.width, image.height);
    return image;
  }
  const targets = [false, true].map((broken) => sprite(TARGET, { broken }));
  const chests = [false, true].map((opened) => sprite(CHEST, { opened }));
  const glow = makeLayer(tile * 24, tile * 18),
    context = glow.getContext('2d');
  context.scale(1, 0.75);
  const radius = tile * 12;
  const light = context.createRadialGradient(radius, radius, 0, radius, radius, radius);
  light.addColorStop(0, 'rgba(249,125,44,.50)');
  light.addColorStop(0.31, 'rgba(204,93,35,.23)');
  light.addColorStop(1, 'rgba(125,53,24,0)');
  context.fillStyle = light;
  context.fillRect(0, 0, radius * 2, radius * 2);
  campSprites = { tile, targets, chests, glow, origin };
  return campSprites;
}

function drawChestShine(t, tile, x, y, seed) {
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 6; i++) {
    const phase = (t * (0.56 + (i % 3) * 0.14) + rnd(seed, i + 37)) % 1;
    const rise = Math.sin(phase * Math.PI);
    const dx = (rnd(seed + i * 37, 81) - 0.5) * (8.3 + 2.6 * phase);
    const dy = 1.9 + rnd(seed + i * 19, 93) * 2.1 + phase * 3.4;
    g.globalAlpha = rise ** 2 * (i < 2 ? 0.92 : 0.58);
    g.font = 'bold ' + tile * (i < 2 ? 1.32 : 0.93) + 'px monospace';
    g.fillStyle = i < 2 ? '#fff0bb' : '#e9b75d';
    g.fillText(i < 2 ? '+' : i % 2 ? '*' : '.', x + dx * tile, y - dy * tile);
  }
  const flash = Math.max(0, Math.sin(t * 2.35 + seed)) ** 8;
  g.globalAlpha = flash * 0.96;
  g.fillStyle = '#fff4c9';
  g.font = 'bold ' + tile * 1.25 + 'px monospace';
  g.fillText('*', x, y - tile * 2.39);
  g.restore();
}

function drawWellWater(t, tile, x, y, seed) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.7 + seed);
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = 0.48 + pulse * 0.26;
  g.fillStyle = '#70b8b8';
  g.font = 'bold ' + tile * 1.42 + 'px monospace';
  g.fillText(
    '~',
    x + Math.sin(t * 0.8 + seed) * tile * 0.32,
    y - tile * (3.25 + Math.sin(t * 0.71 + seed) * 0.12)
  );
  g.globalAlpha = 0.34 + pulse * 0.38;
  g.fillStyle = '#a4d1c6';
  g.font = 'bold ' + tile * 0.76 + 'px monospace';
  g.fillText(
    '.',
    x + Math.sin(t * 1.1 + seed + 1.7) * tile * 1.62,
    y - tile * (3.25 + Math.sin(t * 0.63 + seed) * 0.72)
  );
  g.globalAlpha = 0.29 + pulse * 0.27;
  g.fillStyle = '#7daeb0';
  g.fillText('~', x + Math.cos(t * 0.88 + seed) * tile * 1.55, y - tile * (3.13 - pulse * 0.24));
  if (pulse > 0.91) {
    g.globalAlpha = (pulse - 0.91) * 5.5;
    g.fillStyle = '#b7c49a';
    g.font = 'bold ' + tile * 0.71 + 'px monospace';
    g.fillText('?', x + Math.cos(t * 1.3 + seed) * tile * 0.7, y - tile * 4.04);
  }
  g.restore();
}

function drawCamp(t, tile, objects, actor) {
  if (!objects.length) return;
  const { targets, chests, glow, origin } = getCampSprites(tile);
  for (const object of objects) {
    if (object.y < cam.y - 9 || object.y > cam.y + VH + 24) continue;
    const x = object.x * tile,
      y = object.y * tile;
    if (object.t === WELL) {
      drawWellWater(t, tile, x, y, object.x * 23 + object.y * 13);
      continue;
    }
    if (object.t === FORGE) {
      drawForgeEffects(t, tile, object);
      continue;
    }
    if (object.t === BAKERY) {
      drawBakeryEffects(t, tile, object);
      continue;
    }
    if (object.t === TOWER) {
      drawTowerEffects(t, tile, object);
      continue;
    }
    if (object.t === CHEST) {
      const opened = chestIsOpen(object);
      g.drawImage(chests[opened ? 1 : 0], x - origin.x * tile, y - origin.y * tile);
      if (!opened) drawChestShine(t, tile, x, y, object.x * 23 + object.y * 13);
      continue;
    }
    if (object.t === CAMPFIRE || object.t === TORCH) {
      const seed = object.x * 37 + object.y * 71;
      const raised = object.t === TORCH;
      g.save();
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = 0.65 + 0.11 * Math.sin(t * 8 + seed) + 0.08 * Math.sin(t * 13.8);
      const centerY = y - (raised ? TORCH_HEAD * 0.77 * tile : 0);
      g.drawImage(glow, x - glow.width / 2, centerY - glow.height / 2);
      g.restore();
      paintPropFlame(g, object, tile, t);
      continue;
    }
    const state = targetState(object),
      age = Math.max(0, t - state.hitAt);
    const recoil = age < 0.52 ? Math.sin(age * 27) * Math.exp(-age * 8) * state.hitSide : 0;
    g.save();
    g.translate(x, y);
    g.rotate(recoil * 0.2);
    g.drawImage(targets[state.hp === 0 ? 1 : 0], -origin.x * tile, -origin.y * tile);
    if (age < 0.15 && state.hp) {
      g.globalCompositeOperation = 'screen';
      g.fillStyle = 'rgba(255,168,100,' + 0.55 * (1 - age / 0.15) + ')';
      g.beginPath();
      g.arc(0, -TARGET_CENTER * tile, 2.48 * tile, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    if (age < 0.48) {
      g.font = 'bold ' + tile * 0.78 + 'px monospace';
      g.textBaseline = 'top';
      g.fillStyle = 'rgba(234,177,106,' + (1 - age / 0.48) + ')';
      for (let i = 0; i < 7; i++) {
        const dx = (rnd(i, 41) - 0.46) * (1 + age * 12);
        const dy = (rnd(i, 71) - 0.6) * (1 + age * 9) + age * age * 10;
        g.fillText(i % 2 ? '.' : '·', x + dx * tile, y + (-TARGET_CENTER + dy) * tile);
      }
    }
    if (state.hp && (Math.hypot(actor.x - object.x, actor.y - object.y) < 18 || age < 1.5)) {
      const width = tile * 6.1,
        barY = y - tile * (TARGET_CENTER + 4.3);
      g.fillStyle = '#140d0b';
      g.fillRect(x - width / 2, barY, width, tile * 0.56);
      for (let i = 0; i < TARGET_HP; i++) {
        g.fillStyle = i < state.hp ? '#db895e' : '#48312a';
        g.fillRect(
          x - width / 2 + 0.24 * tile + (i * width) / TARGET_HP,
          barY + tile * 0.13,
          width / TARGET_HP - tile * 0.14,
          tile * 0.29
        );
      }
      g.textBaseline = 'bottom';
      g.textAlign = 'center';
      g.font = 'bold ' + Math.max(9, tile * 1.14) + 'px monospace';
      g.fillStyle = '#f6d8b8';
      g.fillText(state.hp + '/' + TARGET_HP, x, barY - tile * 0.17);
      g.textAlign = 'start';
    }
  }
}
