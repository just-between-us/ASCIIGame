const HOUSE_STYLES = [
  {
    width: 17,
    wall: 7.5,
    roof: 6,
    depth: 5,
    wallColor: [130, 101, 74],
    roofColor: [86, 91, 84],
    trim: [120, 94, 66],
  },
  {
    width: 22,
    wall: 9,
    roof: 5,
    depth: 6,
    wallColor: [139, 146, 136],
    roofColor: [76, 93, 106],
    trim: [109, 115, 106],
  },
  {
    width: 16,
    wall: 12,
    roof: 8,
    depth: 5,
    wallColor: [174, 157, 122],
    roofColor: [112, 76, 66],
    trim: [77, 63, 52],
  },
];
const HOUSE_DETAIL = 2;

function houseShape(object) {
  const style = HOUSE_STYLES[clamp(object.houseType ?? 0, 0, HOUSE_STYLES.length - 1) | 0];
  const type = HOUSE_STYLES.indexOf(style);
  const left = -style.width / 2,
    right = left + style.width,
    peak = left + style.width * 0.47;
  const rise = style.depth * 0.53;
  const eave = style.wall,
    ridge = eave + style.roof;
  const scale = (object.scale ?? 1) * 1.58;
  return {
    style,
    type,
    left,
    right,
    peak,
    rise,
    eave,
    ridge,
    scale,
    minX: left - 1,
    maxX: right + style.depth + 1,
    maxY: ridge + rise + 3,
  };
}

function housePixel(shape, x, y, seed) {
  const { style, type, left, right, peak, rise, eave, ridge } = shape;
  const wall = style.wall;
  const slope = x < peak ? (x - left) / (peak - left) : (right - x) / (right - peak);
  const gable = eave + style.roof * slope;
  const front = x >= left && x <= right && y >= 0 && y <= Math.max(eave, gable);
  const roofEdge =
    y >= eave - 0.45 && Math.abs(y - gable) < 0.56 && x >= left - 1 && x <= right + 1;
  const roofOffset =
    (x - peak - ((ridge - y) * (right - peak)) / style.roof) /
    (style.depth + (rise * (right - peak)) / style.roof);
  const roofHeight = y - rise * roofOffset;
  const roof =
    roofOffset >= 0 && roofOffset <= 1 && roofHeight >= eave - 0.45 && roofHeight <= ridge;
  const sideOffset = (x - right) / style.depth;
  const sideY = y - rise * sideOffset;
  const side = sideOffset > 0 && sideOffset <= 1 && sideY >= 0 && sideY <= wall;
  const n = rnd(Math.floor(x * 7) + seed, Math.floor(y * 7));
  const u = x - left,
    v = x - right;
  let ch, color, light;
  if (
    type !== 0 &&
    x > peak + style.depth * 0.71 &&
    x < peak + style.depth * 0.71 + 2.25 &&
    y > ridge - 1.6 &&
    y < ridge + rise + 2.2
  ) {
    color = type === 1 ? [111, 106, 98] : [129, 88, 72];
    ch = y > ridge + rise + 1.65 ? '=' : ':o#'[Math.floor(n * 3)];
    light = x < peak + style.depth * 0.71 + 1.1 ? 1 : 0.69;
  } else if (roofEdge || (!front && roof)) {
    color = style.roofColor;
    const edge = roofEdge || roofHeight < eave + 0.25 || roofHeight > ridge - 0.45;
    ch = edge
      ? roofEdge
        ? x < peak
          ? '/'
          : '\\'
        : '='
      : roofHeight % 1.15 < 0.24
        ? '_'
        : '.,:;o'[Math.floor(n * 5)];
    light = edge ? 1.18 : 0.87 + Math.sin(roofHeight * 3) * 0.1 + n * 0.25;
  } else if (front || side) {
    const level = front ? y : sideY;
    const foundation = level < 0.55;
    const door = front && Math.abs(x - 0.8) < 1.36 && level < 4.2;
    const groundWindow =
      front &&
      Math.abs(x) > 2.8 &&
      Math.abs(x) < right - 1.45 &&
      Math.abs(Math.abs(x) - right * 0.65) < 1.38 &&
      level > 3 &&
      level < 5.35;
    const upperWindow =
      front &&
      ((type === 2 && Math.abs(x + 1.2) < 1.5 && level > 7.5 && level < 10.5) ||
        (type === 1 && Math.abs(x - peak) < 1.2 && level > eave + 0.55 && level < eave + 2.3));
    const sideWindow = side && sideOffset > 0.29 && sideOffset < 0.72 && level > 3.1 && level < 5.5;
    if (foundation) {
      color = door ? [128, 122, 103] : [81, 85, 80];
      ch = '=';
      light = front ? 0.9 : 0.63;
    } else if (door) {
      const border = Math.abs(x - 0.8) > 1.05 || level > 3.75;
      color = border ? style.trim : [53, 40, 32];
      ch = border ? '|' : level > 1.8 && level < 2.2 && x > 1.1 ? 'o' : '|';
      light = border ? 1 : 0.82 + n * 0.25;
    } else if (groundWindow || upperWindow || sideWindow) {
      const offset = sideWindow
        ? sideOffset - 0.5
        : upperWindow
          ? x - (type === 2 ? -1.2 : peak)
          : Math.abs(x) - right * 0.65;
      const low = sideWindow ? 3.1 : upperWindow ? (type === 2 ? 7.5 : eave + 0.55) : 3;
      const span = upperWindow ? (type === 2 ? 3 : 1.75) : sideWindow ? 2.4 : 2.35;
      const frame =
        level - low < 0.39 ||
        low + span - level < 0.39 ||
        Math.abs(offset) < (sideWindow ? 0.04 : 0.24);
      color = frame ? style.trim : sideWindow ? [98, 78, 53] : [187, 139, 68];
      ch = frame ? '+' : n > 0.53 ? ':' : 'o';
      light = frame ? 0.72 : 0.78 + n * 0.3;
    } else {
      const timber =
        type === 2 &&
        (level < 0.55 ||
          Math.abs(level - 6.4) < 0.35 ||
          Math.abs(level - eave) < 0.31 ||
          (front
            ? u % 4.2 < 0.45 ||
              u > style.width - 0.42 ||
              Math.abs((u % 4.2) - ((level % 6.4) / 6.4) * 4.2) < 0.36
            : v % 2.6 < 0.43));
      const mortar =
        type === 1 &&
        (level % 1.1 < 0.27 ||
          ((front ? u : v) + (Math.floor(level / 1.1) % 2) * 1.1) % 2.3 < 0.27);
      const logs = type === 0 && level % 1 < 0.27;
      color = timber ? style.trim : style.wallColor;
      ch = timber
        ? level % 6.4 < 0.42
          ? '='
          : '|'
        : mortar
          ? ':'
          : logs
            ? '='
            : type === 1
              ? 'o.x:;'[Math.floor(n * 5)]
              : '.,:|;'[Math.floor(n * 5)];
      light = (front ? 0.89 : 0.59) + (n - 0.5) * 0.24 - (mortar || logs ? 0.18 : 0);
    }
  } else return null;
  return { ch, color, light };
}

function houseCell(object, shape, x, y) {
  const samples = [];
  for (let sy = 0; sy < HOUSE_DETAIL; sy++)
    for (let sx = 0; sx < HOUSE_DETAIL; sx++) {
      const dx = (x - object.x + (sx + 0.5) / HOUSE_DETAIL - 0.5) / shape.scale;
      const up = (object.y - y - (sy + 0.5) / HOUSE_DETAIL + 0.5) / shape.scale;
      const pixel = housePixel(shape, dx, up, object.seed ?? object.x * 179 + object.y * 113);
      if (pixel) samples.push({ sx, sy, ...pixel });
    }
  return samples;
}

function houseContains(object, point) {
  return houseCell(object, houseShape(object), point.x, point.y).length > 0;
}

function drawProceduralHouse(object, { cells, solid, front }) {
  const shape = houseShape(object);
  for (
    let y = Math.max(0, object.y - Math.ceil(shape.maxY * shape.scale));
    y <= object.y && y < H;
    y++
  ) {
    for (
      let x = Math.max(0, object.x + Math.floor(shape.minX * shape.scale));
      x <= Math.min(W - 1, object.x + Math.ceil(shape.maxX * shape.scale));
      x++
    ) {
      const samples = houseCell(object, shape, x, y);
      if (!samples.length) continue;
      const i = y * W + x;
      cells[i] = { house: samples, under: cells[i] };
      solid[i] = 1;
      front[i] = object.y;
    }
  }
}

function paintMaterialCell(context, samples, x, y, unit) {
  for (const { sx, sy, ch, color, light } of samples) {
    const px = x + sx * unit,
      py = y + sy * unit;
    const [r, g, b] = color.map((channel) => Math.min(255, (channel * light) | 0));
    context.fillStyle =
      'rgb(' + ((r * 0.38) | 0) + ',' + ((g * 0.39) | 0) + ',' + ((b * 0.42) | 0) + ')';
    context.fillRect(px, py, unit + 0.12, unit + 0.12);
    context.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    context.fillText(ch, px, py);
  }
}
