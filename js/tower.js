// Башня-Маяк: замшелая каменная труба, вход и остатки старого святилища.
const TOWER_DOOR_HEIGHT = 18;
const TOWER_DOOR_SHOULDER = 11.4;
const TOWER_DOOR_ARCH_HEIGHT = TOWER_DOOR_HEIGHT - TOWER_DOOR_SHOULDER;

function towerStoneSample(x, up, n, ruin = false) {
  const row = Math.floor(up / 1.48),
    col = Math.floor((x + 38 + (row % 2) * 0.9) / 2.35);
  const seam = up / 1.48 - row < 0.17 || (x + 38 + (row % 2) * 0.9) / 2.35 - col < 0.12;
  const mossWave = Math.sin(x * 0.47 + up * 0.31) + Math.cos(x * 0.22 - up * 0.39);
  const moss =
    !seam && ((Math.abs(x) > (ruin ? 17 : 8) && mossWave > 0.48 && n > 0.31) || n > 0.965);
  const color = moss ? [69, 104, 68] : ruin ? [102, 108, 98] : [119, 124, 115];
  const edge = Math.abs(x);
  const shade = (ruin ? 0.84 : 1.03) - edge * 0.012 + (x < 0 ? 0.06 : -0.08) + (n - 0.5) * 0.15;
  const ch = moss
    ? n > 0.72
      ? '*'
      : n > 0.42
        ? ';'
        : ':'
    : seam
      ? ':'
      : n > 0.77
        ? '8'
        : n > 0.48
          ? '#'
          : n > 0.22
            ? '%'
            : '&';
  return { ch, color, light: shade };
}

function towerRuinsSample(x, up, n) {
  const stone = towerStoneSample(x, up, n, true);
  const wall = (left, right, top) => x >= left && x <= right && up >= 0.1 && up <= top;
  // Остатки западной аркады: низкая кладка, две уцелевшие стойки и обломанная дуга.
  if (x >= -29 && x <= -16 && up >= -0.3 && up <= 2.6 && n > 0.11)
    return { ...stone, ch: n > 0.72 ? 'o' : n > 0.42 ? '#' : ':' };
  if (wall(-28.1, -26.4, 9.4) || wall(-20.8, -19.1, 6.2))
    return { ...stone, ch: up < 1 ? '#' : n > 0.7 ? '|' : n > 0.4 ? '8' : '#' };
  const arch = Math.abs(Math.hypot(x + 23.1, (up - 5.7) * 1.02) - 5.1);
  if (up >= 5.4 && up <= 11 && x >= -28.2 && x <= -18 && arch < 0.78 && n > 0.08)
    return { ...stone, ch: n > 0.65 ? '/' : n > 0.35 ? '#' : ':' };
  // Восточная часть почти рухнула: короткая перемычка и сломанные колонны.
  if (x >= 17.2 && x <= 29.3 && up >= -0.3 && up <= 2.1 && n > 0.16)
    return { ...stone, ch: n > 0.68 ? 'o' : n > 0.4 ? '#' : '.' };
  if (wall(18.1, 19.5, 7.2) || wall(25.3, 26.7, 4.4))
    return { ...stone, ch: up < 1 ? '#' : n > 0.7 ? '|' : ':' };
  if (x >= 19 && x <= 25.7 && Math.abs(up - (7.7 - (x - 19) * 0.14)) < 0.72 && n > 0.12)
    return { ...stone, ch: x > 23 ? '_' : '#' };
  return;
}

function towerPixel(x, up, n) {
  const ruin = towerRuinsSample(x, up, n);
  if (ruin) return ruin;

  // Широкое основание постепенно переходит в уходящий вверх цилиндрический ствол.
  const radius = 14.25 + 1.55 * (1 - Math.exp(-Math.max(0, up) / 32)) + 0.24 * Math.sin(up * 0.11);
  if (
    up >= -1.55 &&
    up < 3.25 &&
    Math.abs(x) <= 18.2 - Math.max(0, Math.abs(up - 1.1) - 1) * 0.35 &&
    !(up >= 0 && Math.abs(x) <= 5.75)
  ) {
    const rim = Math.abs(Math.abs(x) - 17.1) < 0.85 || up < -0.75 || up > 2.65;
    const sample = towerStoneSample(x, up, n);
    return {
      ...sample,
      ch: rim ? (n > 0.55 ? '=' : '#') : sample.ch,
      color: rim ? [103, 112, 104] : sample.color,
      light: rim ? sample.light * 0.92 : sample.light,
    };
  }
  if (up < 0 || Math.abs(x) > radius) return;

  // Арочный вход обращён к игроку. Внутри видна закрытая решётка и холодный отблеск.
  if (up <= TOWER_DOOR_HEIGHT + 0.4 && Math.abs(x) <= 5.75) {
    const inner =
      up < TOWER_DOOR_SHOULDER
        ? 4.25
        : 4.25 *
          Math.sqrt(Math.max(0, 1 - ((up - TOWER_DOOR_SHOULDER) / TOWER_DOOR_ARCH_HEIGHT) ** 2));
    if (Math.abs(x) > inner - 0.2 || up > TOWER_DOOR_HEIGHT - 0.3) {
      const moss = n > 0.73 && up < TOWER_DOOR_HEIGHT - 1.4;
      return {
        ch: moss ? '*' : up > TOWER_DOOR_HEIGHT - 1.1 ? '=' : n > 0.55 ? '#' : ':',
        color: moss ? [70, 112, 72] : [133, 138, 127],
        light: 1.02 + n * 0.25,
      };
    }
    if (up < 0.65) return { ch: n > 0.5 ? '#' : '=', color: [58, 69, 66], light: 0.6 };
    const bar = Math.abs(x) < 0.28 || Math.abs(Math.abs(x) - 2.7) < 0.3;
    const glow = 0.5 + 0.5 * Math.sin(up * 0.72 + x * 0.45);
    return {
      ch: bar ? '|' : glow > 0.88 ? '~' : n > 0.66 ? 'o' : '.',
      color: glow > 0.88 ? [99, 157, 157] : [28, 48, 48],
      light: glow > 0.88 ? 0.95 : 0.56,
    };
  }

  const ratio = Math.abs(x) / radius;
  const ring = up % 17.8 < 0.46;
  const verticalSeam = Math.abs((x + radius + (Math.floor(up / 17.8) % 2) * 1.1) % 5.9) < 0.27;
  const material = towerStoneSample(x, up, n);
  if (ratio > 0.91)
    return {
      ...material,
      ch: ring ? '=' : x < 0 ? '/' : '\\',
      color: [91, 103, 96],
      light: material.light * 0.88,
    };
  if (ring)
    return {
      ...material,
      ch: n > 0.55 ? '=' : '_',
      color: [99, 108, 101],
      light: material.light * 0.93,
    };
  if (verticalSeam) return { ...material, ch: '|', light: material.light * 0.72 };
  return material;
}

function drawTower(object, { cells, solid, front }) {
  const { rx, h } = TYPES[TOWER];
  for (let y = Math.max(0, object.y - h); y <= Math.min(H - 1, object.y + 3); y++)
    for (let x = Math.max(0, object.x - rx); x <= Math.min(W - 1, object.x + rx); x++) {
      const samples = [];
      for (let sy = 0; sy < PROP_DETAIL; sy++)
        for (let sx = 0; sx < PROP_DETAIL; sx++) {
          const dx = x - object.x + (sx + 0.5) / PROP_DETAIL - 0.5;
          const up = object.y - y - (sy + 0.5) / PROP_DETAIL + 0.5;
          const sample = towerPixel(dx, up, rnd(Math.floor(dx * 2) + 211, Math.floor(up * 2) + 73));
          if (sample) samples.push({ sx, sy, ...sample });
        }
      if (!samples.length) continue;
      const i = y * W + x;
      cells[i] = { prop: samples, under: cells[i] };
      solid[i] = 1;
      front[i] = object.y;
    }
}

function towerBlocks(object, x, y) {
  const dx = x - object.x,
    up = object.y - y;
  return dx >= -16.5 && dx <= 16.5 && up >= -1.5 && up <= 9;
}

function towerRoofCanStand(x, y) {
  const dx = (x - 75) / 56,
    dy = (y - 46) / 26;
  if (dx * dx + dy * dy > 0.82 ** 2) return false;
  const resonatorX = (x - TOWER_ROOF_RESONATOR.x) / 12.4;
  const resonatorY = (y - (TOWER_ROOF_RESONATOR.y - 0.5)) / 5.2;
  return resonatorX * resonatorX + resonatorY * resonatorY >= 1;
}

let towerRoofSurface;
const TOWER_ROOF_CENTER = { x: 75, y: 46 };
const TOWER_ROOF_RADIUS = { x: 56, y: 26 };

function drawRoofStaircase(context, tile) {
  const exit = TOWER_ROOF_EXIT;
  const shaft = [
    { text: ' .----------. ', color: '#738073' },
    { text: ' |##########| ', color: '#8a9487' },
    { text: ' |#        #| ', color: '#56645a' },
    { text: ' |#  |  |  #| ', color: '#49584d' },
    { text: ' |#  |==|  #| ', color: '#667468' },
    { text: ' |#  |  |  #| ', color: '#455449' },
    { text: ' |##########| ', color: '#4d5b51' },
    { text: ' `----------` ', color: '#323f36' },
  ];
  context.save();
  context.fillStyle = '#211911';
  context.fillRect((exit.x - 4.5) * tile, (exit.y - 3.85) * tile, tile * 9, tile * 7.7);
  // Тёплая тень внутри шахты отделяет деревянную стремянку от каменного обрамления.
  context.fillStyle = 'rgba(92,59,34,.58)';
  context.fillRect((exit.x - 1.55) * tile, (exit.y - 1.28) * tile, tile * 3.1, tile * 3.62);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = 'bold ' + tile + 'px monospace';
  for (let row = 0; row < shaft.length; row++) {
    const y = (exit.y - 3.45 + row * 0.98) * tile;
    const text = shaft[row].text;
    for (let column = 0; column < text.length; column++) {
      const ch = text[column];
      const ladder =
        ((row === 3 || row === 5) && (column === 5 || column === 8)) ||
        (row === 4 && column >= 5 && column <= 8);
      context.fillStyle = ladder ? (ch === '=' ? '#c1935e' : '#936238') : shaft[row].color;
      context.fillText(ch, exit.x * tile + (column - (text.length - 1) / 2) * tile * 0.6, y);
    }
  }
  context.restore();
  context.textAlign = 'start';
  context.textBaseline = 'top';
}

function roofFenceGlyph(x, y, band) {
  const dx = (x + 0.5 - TOWER_ROOF_CENTER.x) / TOWER_ROOF_RADIUS.x;
  const dy = (y + 0.5 - TOWER_ROOF_CENTER.y) / TOWER_ROOF_RADIUS.y;
  const radius = Math.hypot(dx, dy),
    n = rnd(x * 67 + 331, y * 53 + 149);
  if (band === 'outer' ? radius < 0.965 || radius > 1.085 : radius < 0.825 || radius >= 0.955)
    return;
  const exit = TOWER_ROOF_EXIT;
  if (band === 'inner' && Math.abs(x + 0.5 - exit.x) < 5.2 && y > exit.y - 4 && y < exit.y + 4)
    return;
  const angle = Math.atan2(dy, dx);
  const post = Math.floor((angle + Math.PI) * 20) % 5 === 0;
  const localX = (x + 0.5 - TOWER_ROOF_CENTER.x) * 0.58,
    localUp = (TOWER_ROOF_CENTER.y - y - 0.5) * 0.58;
  const stone = towerStoneSample(localX, localUp, n, false);
  const moss =
    n > 0.7 || (Math.sin(x * 0.34 + y * 0.21) + Math.cos(y * 0.28 - x * 0.17) > 0.9 && n > 0.34);
  if (band === 'outer')
    return {
      top: post ? '#' : stone.ch,
      body: moss ? (n > 0.62 ? '*' : '#') : n > 0.64 ? '#' : '%',
      color: moss ? [83, 119, 72] : [104, 115, 105],
      post,
      radius,
    };
  return {
    top: moss ? '*' : n > 0.62 ? '#' : ':',
    body: moss ? ';' : n > 0.55 ? ':' : '=',
    color: moss ? [91, 128, 76] : [91, 104, 94],
    radius,
  };
}

function drawRoofFence(context, tile, front, band) {
  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = 'bold ' + tile * 0.8 + 'px monospace';
  for (let y = 18; y < 75; y++)
    for (let x = 16; x < 134; x++) {
      if (y > TOWER_ROOF_CENTER.y !== front) continue;
      const sample = roofFenceGlyph(x, y, band);
      if (!sample) continue;
      const px = (x + 0.5) * tile,
        py = (y + 0.5) * tile;
      context.fillStyle = 'rgb(' + sample.color.join(',') + ')';
      if (band === 'outer') {
        context.fillStyle = 'rgba(34,43,37,.96)';
        context.fillRect(px - tile * 0.53, py - tile * 0.03, tile * 1.06, tile * 0.94);
        context.fillStyle = 'rgba(63,74,64,.96)';
        context.fillRect(px - tile * 0.53, py - tile * 0.97, tile * 1.06, tile * 0.88);
        context.fillStyle = 'rgb(' + sample.color.join(',') + ')';
        context.fillText(sample.body, px, py + tile * 0.44);
        context.fillStyle = sample.post ? '#929b89' : '#758176';
        context.fillText(sample.top, px, py - tile * 0.48);
        if (sample.post) context.fillText('=', px, py - tile * 1.26);
      } else {
        context.fillStyle = 'rgba(35,47,39,.94)';
        context.fillRect(px - tile * 0.53, py - tile * 0.08, tile * 1.06, tile * 0.92);
        context.fillStyle = 'rgba(57,69,59,.94)';
        context.fillRect(px - tile * 0.53, py - tile * 0.88, tile * 1.06, tile * 0.78);
        context.fillStyle = 'rgb(' + sample.color.join(',') + ')';
        context.fillText(sample.body, px, py + tile * 0.16);
        context.fillStyle = sample.color[1] > 115 ? '#78906b' : '#67756b';
        context.fillText(sample.top, px, py - tile * 0.38);
      }
    }
  context.restore();
}

function drawTowerRoofClouds(t, tile) {
  const clouds = [
    { x: 8, y: 11, scale: 1.6, speed: 0.62, phase: 0.2, alpha: 0.62 },
    { x: 82, y: 23, scale: 1.3, speed: -0.46, phase: 1.7, alpha: 0.55 },
    { x: 137, y: 8, scale: 1.8, speed: 0.43, phase: 3.1, alpha: 0.64 },
    { x: 48, y: 34, scale: 1.18, speed: -0.32, phase: 4.5, alpha: 0.48 },
  ];
  const art = [
    '        .----.             ',
    '    .--(      `-.          ',
    ' .-(              )        ',
    '  `---._______.--`          ',
  ];
  const spans = [
    [8, 20],
    [3, 25],
    [0, 28],
    [3, 25],
  ];
  g.save();
  g.globalCompositeOperation = 'screen';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const colors = ['#f1f5f0', '#ccd8ce', '#e9f0e9', '#a6b5a9'];
  for (const cloud of clouds) {
    const width = art[1].length * 0.46 * cloud.scale,
      span = W + width + 6;
    const x = (((cloud.x + t * cloud.speed) % span) + span) % span;
    const y = cloud.y + Math.sin(t * 0.24 + cloud.phase) * 0.52;
    g.font = 'bold ' + tile * 0.76 * cloud.scale + 'px monospace';
    g.globalAlpha = cloud.alpha;
    for (let row = 0; row < art.length; row++) {
      const [start, end] = spans[row],
        charWidth = 0.46 * cloud.scale;
      g.fillStyle = 'rgba(235,243,236,.78)';
      g.fillRect(
        (x + (start - art[row].length / 2) * charWidth) * tile,
        (y + row * 0.78 * cloud.scale) * tile,
        (end - start) * charWidth * tile,
        tile * 0.7 * cloud.scale
      );
      g.fillStyle = colors[row];
      g.fillText(art[row], x * tile, (y + (row * 0.78 + 0.35) * cloud.scale) * tile);
    }
  }
  g.restore();
}

function drawTowerRoofLightning(t, tile) {
  const upgradedStrike =
    typeof towerResonatorUpgradeFlashUntil === 'number' && t < towerResonatorUpgradeFlashUntil;
  const period = 6.8,
    offset = 4,
    elapsed = upgradedStrike ? 0.1 : (t + offset) % period;
  const strikeTimes = [0, 0.3, 0.68, 1.06],
    strikeLength = 0.22;
  let strike = -1,
    age = 0;
  for (let i = 0; i < strikeTimes.length; i++)
    if (elapsed >= strikeTimes[i] && elapsed < strikeTimes[i] + strikeLength) {
      strike = i;
      age = elapsed - strikeTimes[i];
      break;
    }
  if (strike < 0) return;
  const event = Math.floor((t + offset) / period),
    envelope = Math.sin((age / strikeLength) * Math.PI);
  const seed = event * 13 + strike * 37;
  const baseX = TOWER_ROOF_RESONATOR.x + (rnd(seed + 21, 63) - 0.5) * 3.2;
  const baseY = TOWER_ROOF_RESONATOR.y - 9.6 * TOWER_RESONATOR_SCALE;
  const skyY = -20 - rnd(seed + 49, 17) * 14;
  const points = [{ x: baseX, y: baseY }];
  let x = baseX;
  const count = 14;
  for (let i = 1; i <= count; i++) {
    if (i < count) x += (rnd(seed * 17 + i * 23, 79) - 0.5) * 4.2;
    points.push({ x, y: baseY - ((baseY - skyY) * i) / count });
  }
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = 0.24 + 0.76 * envelope;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold ' + tile * 1.18 + 'px monospace';
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i],
      b = points[i + 1],
      dx = b.x - a.x,
      dy = b.y - a.y;
    const steps = Math.ceil(Math.hypot(dx, dy) / 0.78),
      glyph = Math.abs(dx) < 0.42 ? '|' : dx > 0 ? '/' : '\\';
    for (let j = 0; j <= steps; j++) {
      const k = j / steps,
        px = a.x + dx * k,
        py = a.y + dy * k;
      g.fillStyle = (i + j + event) % 3 ? '#8cdbd4' : '#ecfff2';
      g.fillText(glyph, px * tile, py * tile);
    }
    if ((i === 2 || i === 5) && strike !== 1) {
      const side = (i + strike) % 2 ? -1 : 1;
      for (let j = 1; j <= 3; j++) {
        g.fillStyle = j === 1 ? '#a9e9df' : '#6ebcb8';
        g.fillText(side < 0 ? '\\' : '/', (b.x + side * j * 0.62) * tile, (b.y + j * 0.48) * tile);
      }
    }
  }
  g.fillStyle = '#effff2';
  g.fillText('*', baseX * tile, baseY * tile);
  g.restore();
}

function makeTowerRoofSurface(tile) {
  const background = makeLayer(W * tile, H * tile),
    backdropContext = background.getContext('2d');
  const canvas = makeLayer(W * tile, H * tile),
    context = canvas.getContext('2d');
  const foregroundOuter = makeLayer(W * tile, H * tile),
    outerContext = foregroundOuter.getContext('2d');
  const foregroundInner = makeLayer(W * tile, H * tile),
    innerContext = foregroundInner.getContext('2d');
  const backdrop = backdropContext.createLinearGradient(0, 0, 0, canvas.height);
  backdrop.addColorStop(0, '#2a3c31');
  backdrop.addColorStop(0.52, '#1b2c28');
  backdrop.addColorStop(1, '#111d20');
  backdropContext.fillStyle = backdrop;
  backdropContext.fillRect(0, 0, background.width, background.height);
  backdropContext.textBaseline = 'top';
  backdropContext.font = 'bold ' + tile * 0.82 + 'px monospace';
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const n = rnd(x + 901, y + 613);
      if (n > 0.986) {
        backdropContext.fillStyle = n > 0.996 ? '#687a61' : '#385042';
        backdropContext.fillText(n > 0.996 ? ':' : '.', x * tile, y * tile);
      }
    }

  const { x: cx, y: cy } = TOWER_ROOF_CENTER,
    { x: rx, y: ry } = TOWER_ROOF_RADIUS;
  const unit = tile / PROP_DETAIL;
  context.font = 'bold ' + unit * 1.35 + 'px monospace';
  // Внешняя цилиндрическая стена продолжается ниже переднего края крыши.
  for (let y = cy; y < H; y++)
    for (let x = 16; x < 134; x++) {
      const samples = [];
      for (let sy = 0; sy < PROP_DETAIL; sy++)
        for (let sx = 0; sx < PROP_DETAIL; sx++) {
          const px = x + (sx + 0.5) / PROP_DETAIL - 0.5,
            py = y + (sy + 0.5) / PROP_DETAIL - 0.5;
          const dx = (px - cx) / rx;
          if (Math.abs(dx) > 1) continue;
          const edgeY = cy + ry * Math.sqrt(Math.max(0, 1 - dx * dx));
          if (py < edgeY) continue;
          const drop = py - edgeY,
            n = rnd(px * 59 + 417, py * 31 + 227);
          const stone = towerStoneSample(px - cx, -drop, n, false);
          const band = Math.abs((drop + 8) % 16.5) < 0.22;
          const moss = stone.color[1] > stone.color[0] + 8;
          const shade = 0.62 + Math.max(0, 1 - Math.abs(dx)) * 0.18;
          samples.push({
            sx,
            sy,
            ch: band ? '=' : stone.ch,
            color: moss ? [66, 99, 65] : [91, 101, 93],
            light: stone.light * shade * (band ? 0.86 : 1),
          });
        }
      if (samples.length) paintMaterialCell(context, samples, x * tile, y * tile, unit);
    }
  // Нижний срез башни: тёмная кладка под плитой читается по ASCII-камням.
  for (let y = 18; y < 76; y++)
    for (let x = 17; x < 133; x++) {
      const samples = [];
      for (let sy = 0; sy < PROP_DETAIL; sy++)
        for (let sx = 0; sx < PROP_DETAIL; sx++) {
          const px = x + (sx + 0.5) / PROP_DETAIL - 0.5,
            py = y + (sy + 0.5) / PROP_DETAIL - 0.5;
          const dx = (px - cx) / rx,
            topDy = (py - cy) / ry,
            lowerDy = (py - cy - 1.9) / ry;
          const topR = Math.hypot(dx, topDy),
            lowerR = Math.hypot(dx, lowerDy);
          if (py <= cy || topR < 0.99 || lowerR >= 1.015) continue;
          const n = rnd(px * 43 + 817, py * 67 + 19);
          const stone = towerStoneSample(px - cx, cy - py, n, true);
          samples.push({
            sx,
            sy,
            ch: n > 0.72 ? '#' : stone.ch,
            color: [76, 86, 78],
            light: 0.76 + n * 0.12,
          });
        }
      if (samples.length) paintMaterialCell(context, samples, x * tile, y * tile, unit);
    }

  // Верх платформы — цельная кладка со спокойными швами и мхом, прорисованная субячейками.
  for (let y = 19; y < 74; y++)
    for (let x = 18; x < 132; x++) {
      const samples = [];
      for (let sy = 0; sy < PROP_DETAIL; sy++)
        for (let sx = 0; sx < PROP_DETAIL; sx++) {
          const px = x + (sx + 0.5) / PROP_DETAIL - 0.5,
            py = y + (sy + 0.5) / PROP_DETAIL - 0.5;
          const dx = (px - cx) / rx,
            dy = (py - cy) / ry,
            r = Math.hypot(dx, dy);
          if (r > 1.005) continue;
          const n = rnd(px * 31 + 711, py * 47 + 29);
          const row = Math.floor((py - cy + ry) / 1.55),
            localX = px - cx + (row % 2) * 1.15;
          const seam = py - cy + ry - row * 1.55 < 0.13 || (localX + rx) % 3.15 < 0.13;
          const patch = Math.sin(px * 0.18 + py * 0.08) + Math.cos(py * 0.21 - px * 0.12);
          const moss = !seam && patch > 0.62 && n > 0.26;
          const color = moss ? [75, 112, 70] : r > 0.96 ? [92, 103, 94] : [104, 114, 105];
          const ch = moss
            ? n > 0.8
              ? '*'
              : n > 0.5
                ? ';'
                : ':'
            : seam
              ? n > 0.78
                ? '|'
                : ':'
              : n > 0.78
                ? '#'
                : n > 0.48
                  ? '8'
                  : '%';
          const light = seam ? 0.58 : 0.84 + n * 0.19 - (r > 0.96 ? 0.1 : 0);
          samples.push({ sx, sy, ch, color, light });
        }
      if (samples.length) paintMaterialCell(context, samples, x * tile, y * tile, unit);
    }

  drawRoofStaircase(context, tile);
  drawRoofFence(context, tile, false, 'outer');
  drawRoofFence(context, tile, false, 'inner');
  drawRoofFence(outerContext, tile, true, 'outer');
  drawRoofFence(innerContext, tile, true, 'inner');
  return { background, canvas, foregroundOuter, foregroundInner };
}

function drawTowerRoofFloor(t, tile) {
  if (towerRoofSurface?.tile !== tile) towerRoofSurface = { tile, ...makeTowerRoofSurface(tile) };
  g.drawImage(towerRoofSurface.background, 0, 0);
  drawTowerRoofClouds(t, tile);
  g.drawImage(towerRoofSurface.canvas, 0, 0);
}

function drawTowerRoofForeground(t, tile, actor) {
  const dx = (actor.x - TOWER_ROOF_CENTER.x) / TOWER_ROOF_RADIUS.x;
  const frontEdge = TOWER_ROOF_CENTER.y + TOWER_ROOF_RADIUS.y * Math.sqrt(Math.max(0, 1 - dx * dx));
  const behind = actor.y < frontEdge - 1.5;
  if (towerRoofSurface?.tile !== tile) towerRoofSurface = { tile, ...makeTowerRoofSurface(tile) };
  g.save();
  g.globalAlpha = 0.92;
  g.drawImage(towerRoofSurface.foregroundOuter, 0, 0);
  g.globalAlpha = behind ? 0.38 : 0.82;
  g.drawImage(towerRoofSurface.foregroundInner, 0, 0);
  g.restore();
  drawTowerRoofExitMarker(t, tile);
}

function drawTowerRoofExitMarker(t, tile) {
  const x = TOWER_ROOF_EXIT.x * tile;
  const bob = (0.5 - 0.5 * Math.cos(t * 3.6)) * 0.72;
  const y = (TOWER_ROOF_EXIT.y - 5.15 + bob) * tile;
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold ' + tile * 1.12 + 'px monospace';
  g.fillStyle = 'rgba(27,39,31,.82)';
  g.fillText('|', x + tile * 0.08, y - tile * 0.82);
  g.fillStyle = '#b6d89d';
  g.fillText('v', x, y);
  g.restore();
}

const TOWER_RESONATOR_COS = Math.cos((34 * Math.PI) / 180);
const TOWER_RESONATOR_SIN = Math.sin((34 * Math.PI) / 180);
const TOWER_RESONATOR_RISE = 0.38;
const TOWER_RESONATOR_SCALE = 1.8;
let towerResonatorSprite;

function towerResonatorProject(x, up, z) {
  const sx = x * TOWER_RESONATOR_COS + z * TOWER_RESONATOR_SIN;
  const deep = -x * TOWER_RESONATOR_SIN + z * TOWER_RESONATOR_COS;
  return [sx, up + deep * TOWER_RESONATOR_RISE, deep];
}

function towerResonatorModel() {
  const quads = [],
    ellipsoids = [],
    rise = TOWER_RESONATOR_RISE;
  const projectFlat = (point) => {
    const q = towerResonatorProject(...point);
    return [q[0], q[1] - rise * q[2], q[2]];
  };
  function plane(p, a, b, paint, shade = 1, triangle = false) {
    const o = projectFlat(p);
    const A = projectFlat(p.map((v, i) => v + a[i])).map((v, i) => v - o[i]);
    const B = projectFlat(p.map((v, i) => v + b[i])).map((v, i) => v - o[i]);
    quads.push({
      o,
      a: A,
      b: B,
      la: Math.hypot(...a),
      lb: Math.hypot(...b),
      paint,
      shade,
      triangle,
    });
  }
  function box(x, up, z, w, h, d, paint, top = paint) {
    plane([x, up, z], [w, 0, 0], [0, h, 0], paint, 1);
    plane([x + w, up, z], [0, 0, d], [0, h, 0], paint, 0.72);
    plane([x, up, z + d], [w, 0, 0], [0, h, 0], paint, 0.84);
    plane([x, up + h, z], [w, 0, 0], [0, 0, d], top, 1.08);
  }
  function ellipsoid(center, radii, paint) {
    const q = towerResonatorProject(...center);
    ellipsoids.push({ c: [q[0], q[1] - rise * q[2], q[2]], r: radii, paint });
  }
  function triangle(a, b, c, paint, shade = 1) {
    plane(
      a,
      b.map((v, i) => v - a[i]),
      c.map((v, i) => v - a[i]),
      paint,
      shade,
      true
    );
  }

  const stone = (n, light, x, y, z) => {
    const moss =
      n > 0.82 ||
      (Math.sin(x * 0.71 + z * 0.34) + Math.cos(y * 0.92 - z * 0.43) > 0.96 && n > 0.42);
    const color = moss ? [76, 111, 70] : [110, 119, 108];
    const seam = n < 0.18 || Math.abs(Math.sin(x * 1.4 + y * 0.22)) > 0.965;
    return {
      ch: moss
        ? n > 0.67
          ? '*'
          : n > 0.37
            ? ';'
            : ':'
        : seam
          ? ':'
          : n > 0.72
            ? '#'
            : n > 0.43
              ? '8'
              : '%',
      color,
      light: 0.65 + light * 0.48 + (moss ? 0.08 : 0),
    };
  };
  const iron = (u, v, n) => ({
    ch: n > 0.78 ? '#' : Math.abs(u % 1.8) < 0.28 ? '|' : n > 0.36 ? '=' : '+',
    color: [113, 130, 129],
    light: 0.66 + n * 0.42 + v * 0.012,
  });
  const copper = (u, v, n) => ({
    ch: n > 0.76 ? '#' : n > 0.42 ? '=' : ':',
    color: [133, 102, 67],
    light: 0.7 + n * 0.32,
  });

  // Низкий двухъярусный каменный пьедестал с неодинаковыми блоками и мхом.
  ellipsoid([0, 0.95, 0], [6.8, 0.95, 4.5], (n, l, x, y, z) =>
    stone(n, l, x * 6.8, y * 0.95, z * 4.5)
  );
  ellipsoid([0, 1.62, 0], [5.35, 0.5, 3.55], (n, l, x, y, z) => {
    const sample = stone(n, l, x * 5.35, y * 0.5, z * 3.55);
    if (Math.abs(y) > 0.7)
      return { ...sample, ch: n > 0.6 ? '=' : ':', light: sample.light * 0.84 };
    return sample;
  });
  ellipsoid([0, 2.02, 0], [3.95, 0.26, 2.65], (n, l, x, y, z) => ({
    ch: Math.abs(y) > 0.65 ? '=' : n > 0.68 ? '#' : n > 0.38 ? '+' : ':',
    color: [101, 116, 105],
    light: 0.7 + l * 0.4,
  }));

  // Кованая рама держит кристалл и связывает его с основанием.
  for (const px of [-3.85, 3.85])
    for (const pz of [-2.55, 2.55]) box(px - 0.28, 2.05, pz - 0.28, 0.56, 4.45, 0.56, iron);
  for (const pz of [-2.58, 2.58]) {
    box(-4.12, 6.16, pz - 0.25, 1.2, 0.45, 0.5, iron, copper);
    box(2.92, 6.16, pz - 0.25, 1.2, 0.45, 0.5, iron, copper);
  }
  for (const px of [-3.9, 3.9]) box(px - 0.2, 2.1, -2.55, 0.4, 0.5, 5.1, copper, iron);

  // Огранённый резонансный кристалл: верхние и нижние треугольные грани имеют разный тон.
  const ring = [
    [2.15, 5.45, 0],
    [0, 5.45, 1.62],
    [-2.15, 5.45, 0],
    [0, 5.45, -1.62],
  ];
  const tip = [0, 9.55, 0],
    bottom = [0, 2.8, 0];
  const facets = [
    { color: [102, 184, 176], edge: [177, 226, 209], ch: '/' },
    { color: [87, 157, 161], edge: [157, 222, 213], ch: '\\' },
    { color: [117, 196, 176], edge: [190, 237, 211], ch: '/' },
    { color: [76, 143, 150], edge: [147, 213, 211], ch: '\\' },
  ];
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4,
      facet = facets[i];
    const paint = (upper) => (u, v, n) => {
      const edge = u < 0.14 || v < 0.14 || u + v > 0.88;
      const core = Math.abs(u - v) < 0.1 && u > 0.25 && u < 0.78;
      return {
        ch: edge ? facet.ch : core ? '|' : n > 0.75 ? '*' : n > 0.43 ? '#' : '.',
        color: edge ? facet.edge : facet.color,
        light: (upper ? 0.82 : 0.66) + n * 0.42 + (core ? 0.15 : 0),
      };
    };
    triangle(ring[i], tip, ring[next], paint(true), i % 2 ? 0.9 : 1.08);
    triangle(bottom, ring[i], ring[next], paint(false), i % 2 ? 0.72 : 0.84);
  }
  // Узкий световой сердечник остаётся виден сквозь металлическую раму.
  ellipsoid([0, 5.75, 0], [0.34, 2.35, 0.34], (n, l, x, y) => ({
    ch: n > 0.76 ? '*' : Math.abs(x) < 0.32 ? '|' : '+',
    color: n > 0.7 ? [199, 244, 223] : [117, 210, 196],
    light: 0.86 + l * 0.45,
  }));
  return { quads, ellipsoids };
}

function towerResonatorHit(model, x, up, n) {
  let best = null,
    near = 1e9;
  const rise = TOWER_RESONATOR_RISE;
  for (const q of model.quads) {
    const { o, a, b } = q;
    const a1 = a[0],
      a2 = a[1] + rise * a[2],
      b1 = b[0],
      b2 = b[1] + rise * b[2];
    const det = a1 * b2 - b1 * a2;
    if (Math.abs(det) < 1e-6) continue;
    const px = x - o[0],
      py = up - o[1] - rise * o[2];
    const s = (px * b2 - b1 * py) / det,
      v = (a1 * py - px * a2) / det;
    if (s < 0 || v < 0 || s > 1 || v > 1 || (q.triangle && s + v > 1)) continue;
    const deep = o[2] + s * a[2] + v * b[2];
    if (deep >= near) continue;
    const sample = q.paint(s * q.la, v * q.lb, n);
    if (sample) {
      near = deep;
      best = { ...sample, light: sample.light * q.shade, deep };
    }
  }
  for (const { c, r, paint } of model.ellipsoids) {
    const ex = (x - c[0]) / r[0],
      ey = (up - c[1]) / r[1],
      ez = -c[2] / r[2],
      dy = -rise / r[1],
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
    best = { ...paint(n, lit, ex, ny, nz), deep };
  }
  return best;
}

function makeTowerResonatorSprite(tile) {
  const width = 22,
    height = 14,
    top = 14,
    canvas = makeLayer(width * tile, height * tile),
    context = canvas.getContext('2d');
  const model = towerResonatorModel(),
    unit = tile / PROP_DETAIL;
  context.font = 'bold ' + unit * 1.35 + 'px monospace';
  context.textBaseline = 'top';
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const samples = [];
      for (let sy = 0; sy < PROP_DETAIL; sy++)
        for (let sx = 0; sx < PROP_DETAIL; sx++) {
          const px = x - width / 2 + (sx + 0.5) / PROP_DETAIL;
          const up = top - y - (sy + 0.5) / PROP_DETAIL;
          const n = rnd(x * 53 + sx * 17 + 311, y * 71 + sy * 29 + 97);
          const sample = towerResonatorHit(model, px, up, n);
          if (sample) samples.push({ sx, sy, ...sample });
        }
      if (samples.length) paintMaterialCell(context, samples, x * tile, y * tile, unit);
    }
  return { tile, canvas, width, height };
}

function drawTowerRoofResonator(t, tile) {
  const x = TOWER_ROOF_RESONATOR.x * tile,
    feet = TOWER_ROOF_RESONATOR.y * tile;
  if (towerResonatorSprite?.tile !== tile) towerResonatorSprite = makeTowerResonatorSprite(tile);
  const scale = TOWER_RESONATOR_SCALE;
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.8),
    upgraded = Boolean(towerResonatorUpgraded);
  g.save();
  g.globalCompositeOperation = 'screen';
  const glowY = feet - tile * 7.2 * scale;
  const glow = g.createRadialGradient(
    x,
    glowY,
    0,
    x,
    glowY,
    tile * (10 + pulse * 2) * scale * (upgraded ? 1.55 : 1)
  );
  glow.addColorStop(0, upgraded ? 'rgba(118,205,206,.58)' : 'rgba(118,205,206,.34)');
  glow.addColorStop(0.42, upgraded ? 'rgba(78,157,164,.30)' : 'rgba(78,157,164,.16)');
  glow.addColorStop(1, 'rgba(55,115,126,0)');
  g.fillStyle = glow;
  g.fillRect(x - tile * 14 * scale, feet - tile * 19 * scale, tile * 28 * scale, tile * 20 * scale);
  g.restore();

  const width = towerResonatorSprite.width * tile * scale,
    height = towerResonatorSprite.height * tile * scale;
  g.drawImage(towerResonatorSprite.canvas, x - width / 2, feet - height, width, height);
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 5; i++) {
    const phase = (t * 0.42 + i / 5) % 1,
      angle = phase * Math.PI * 2;
    const px = x + Math.cos(angle) * tile * (5.4 + Math.sin(t * 1.3 + i) * 0.35) * scale;
    const py = feet - tile * (5.3 + Math.sin(angle) * 2.5) * scale;
    g.globalAlpha = 0.34 + 0.52 * pulse;
    g.font = 'bold ' + tile * (i % 2 ? 1.08 : 0.72) * scale + 'px monospace';
    g.fillStyle = i % 2 ? '#b5e5dc' : '#74b9bc';
    g.fillText(i % 2 ? '+' : '.', px, py);
  }
  g.globalAlpha = 1;
  g.restore();
}

function drawTowerEffects(t, tile, object) {
  const x = object.x * tile,
    y = object.y * tile,
    pixel = tile / CW,
    glowX = x + pixel;
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.45 + object.x * 0.2);
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = 0.62 + 0.2 * pulse;
  const nearY = y + tile * 0.8 - pixel,
    farY = y + tile * 15.5 - pixel;
  const nearHalf = tile * 4.25,
    farHalf = tile * 11.5;
  const glow = g.createLinearGradient(glowX, nearY, glowX, farY);
  glow.addColorStop(0, 'rgba(114,189,192,.36)');
  glow.addColorStop(0.38, 'rgba(114,189,192,.2)');
  glow.addColorStop(1, 'rgba(114,189,192,0)');
  g.fillStyle = glow;
  g.beginPath();
  g.moveTo(glowX - nearHalf, nearY);
  g.lineTo(glowX + nearHalf, nearY);
  g.lineTo(glowX + farHalf, farY);
  g.lineTo(glowX - farHalf, farY);
  g.closePath();
  g.fill();
  g.restore();
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold ' + tile * 0.82 + 'px monospace';
  for (let i = 0; i < 5; i++) {
    const phase = (t * 0.23 + i * 0.197) % 1,
      up = 1.5 + phase * Math.min(object.y, 55);
    const side = i % 2 ? -1 : 1,
      wide = 14.5 + Math.min(up, 30) * 0.035;
    g.globalAlpha = (0.25 + 0.3 * pulse) * (1 - phase * 0.42);
    g.fillStyle = i % 2 ? '#84c9c0' : '#668e96';
    g.fillText(i % 2 ? '·' : '~', (object.x + side * wide) * tile, (object.y - up) * tile);
  }
  g.restore();
}
