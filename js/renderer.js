// пробы -> клетки с символами
function knightCells() {
  const cells = [],
    has = new Uint8Array(COLS * ROWS);
  const EDGE = {
    3: '-',
    12: '_',
    5: '|',
    10: '|',
    9: '\\',
    6: '/',
    14: '/',
    13: '\\',
    11: '\\',
    7: '/',
  };
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++) {
      let mask = 0,
        n = 0,
        sum = 0,
        best = -1e9,
        m = 0;
      for (let s = 0; s < 4; s++) {
        const k = (j * SS + (s >> 1)) * PX + i * SS + (s & 1);
        if (!mb[k]) continue;
        mask |= 1 << s;
        n++;
        sum += lb[k];
        if (zb[k] > best) {
          best = zb[k];
          m = mb[k];
        }
      }
      if (!n || (n === 1 && m !== BLADE && m !== CLOAK)) continue;
      has[j * COLS + i] = 1;
      cells.push({ i, j, n, m, mask, v: sum / n });
    }
  for (const c of cells) {
    const { i, j, m, n, mask } = c;
    const rim = !has[(j - 1) * COLS + i] || !has[j * COLS + i - 1]; // лунный свет по краю силуэта
    if (rim) c.v += m === CLOAK ? 34 : 30;
    const ramp =
      m === CLOAK ? '::;;||!' : m === BLADE ? '=#%@' : m === STEEL ? ':-=+*#%@' : ':;=x#';
    const top = m === CLOAK ? 75 : m === STEEL || m === BLADE ? 215 : 95;
    c.ch =
      n < 4 ? EDGE[mask] || '.' : ramp[clamp(((c.v / top) * ramp.length) | 0, 0, ramp.length - 1)];
  }
  return cells;
}
const KNIGHT_WIDTH = COLS * KW,
  KNIGHT_HEIGHT = ROWS * KH;
const KNIGHT_BASE_TILE = 10;
const knightColors = Array.from(
  { length: 256 },
  (_, v) =>
    'rgb(' + ((v * 0.93) | 0) + ',' + ((v * 0.97) | 0) + ',' + Math.min(255, (v * 1.1) | 0) + ')'
);
let knightSprite, knightMirror;

function knightFrame(actor, scene) {
  if (!knightSprite) {
    knightSprite = makeLayer(KNIGHT_WIDTH, KNIGHT_HEIGHT);
    knightMirror = makeLayer(KNIGHT_WIDTH, KNIGHT_HEIGHT);
  }
  const depth = sampleWaterDepth(scene.waterLayer.depth, actor.x, actor.y);
  const immersion =
    (5 + smoothRange(0, 20, depth) * 58) * smoothRange(-0.5, 1.5, depth) * (CH / KNIGHT_BASE_TILE);
  const strike = poseKnight(actor);
  const context = knightSprite.getContext('2d');
  context.clearRect(0, 0, KNIGHT_WIDTH, KNIGHT_HEIGHT);
  context.font = 'bold 6.5px monospace';
  context.textBaseline = 'top';
  for (const c of knightCells()) {
    const x = c.i * KW,
      y = c.j * KH;
    if (depth < -0.5 && actor.action !== 'roll' && y > OY - 9 && rnd(c.i, c.j) > 0.6) continue;
    if (c.n >= 3) {
      context.fillStyle = knightColors[clamp((c.v * 0.4) | 0, 0, 255)];
      context.fillRect(x, y, KW + 0.3, KH + 0.3);
    }
    context.fillStyle = knightColors[clamp((c.v * 1.5 + 24) | 0, 0, 255)];
    context.fillText(c.ch, x, y);
  }
  if (strike > 0.28 && strike < 0.7) paintSwordTrail(context, strike);
  const reflection = knightMirror.getContext('2d');
  reflection.clearRect(0, 0, KNIGHT_WIDTH, KNIGHT_HEIGHT);
  reflection.drawImage(knightSprite, 0, 0);
  reflection.globalCompositeOperation = 'source-atop';
  reflection.fillStyle = 'rgba(70,116,146,.37)';
  reflection.fillRect(0, 0, KNIGHT_WIDTH, KNIGHT_HEIGHT);
  reflection.globalCompositeOperation = 'source-over';
  return { depth, immersion };
}

function paintSwordTrail(context, progress) {
  const strength = smoothRange(0.28, 0.39, progress) * (1 - smoothRange(0.52, 0.7, progress));
  context.font = 'bold 6px monospace';
  for (let i = 9; i >= 1; i--) {
    const sample = Math.max(0.22, Math.min(0.62, progress) - i * 0.012);
    const { hand, blade } = strikePose(sample);
    const point = add(loc(...hand), norm(loc(...blade)), 0.87);
    const [x, y] = vert(point, [0, 1, 0], BLADE);
    const alpha = strength * (1 - i / 11) * 0.65;
    context.fillStyle = 'rgba(200,224,237,' + alpha + ')';
    context.fillText(i % 3 === 0 ? '+' : '.', x, y);
  }
}

function drawKnightReflection(t, tile, actor, frame) {
  const opacity =
    smoothRange(-10, 0.2, frame.depth) *
    (0.5 - smoothRange(3, 24, frame.depth) * 0.19) *
    (1 - actor.concealment * 0.78);
  if (opacity < 0.003) return;
  const scale = tile / KNIGHT_BASE_TILE,
    top = OY - frame.immersion / (CH / KNIGHT_BASE_TILE);
  const x = actor.x * tile - OX * scale,
    y = actor.y * tile;
  g.save();
  g.translate(0, y);
  g.scale(1, -1);
  const band = 10;
  for (let bottom = top; bottom > 0; bottom -= band) {
    const sourceY = Math.max(0, bottom - band),
      height = bottom - sourceY;
    const offset = (top - bottom) * scale;
    const fraction = (top - bottom) / top;
    const bend =
      (Math.sin(t * 5 + offset * 0.13) * 1.45 + Math.sin(t * 2.7 - offset * 0.09)) *
      scale *
      (0.48 + fraction * 0.94 + actor.amp * 0.45);
    g.globalAlpha = opacity * (1 - smoothRange(0.08, 1, fraction) * 0.86);
    g.drawImage(
      knightMirror,
      0,
      sourceY,
      KNIGHT_WIDTH,
      height,
      x + bend,
      -offset - height * scale,
      KNIGHT_WIDTH * scale,
      height * scale
    );
  }
  g.restore();
}

function drawHero(actor, scene, frame) {
  const opacity = 1 - actor.concealment * 0.78;
  const scaleX = CW / KNIGHT_BASE_TILE,
    scaleY = CH / KNIGHT_BASE_TILE;
  const width = KNIGHT_WIDTH * scaleX;
  const x = (actor.x - cam.x) * CW - OX * scaleX;
  const sourceImmersion = frame.immersion / scaleY;
  const y = (actor.y - cam.y) * CH - OY * scaleY + frame.immersion;
  const visible =
    frame.immersion > 0.05 ? clamp(OY - sourceImmersion, 0, KNIGHT_HEIGHT) : KNIGHT_HEIGHT;
  const visibleHeight = visible * scaleY;
  const hidden = new Path2D();
  const left = Math.max(0, Math.floor(x / CW + cam.x)),
    right = Math.min(W - 1, Math.floor((x + width) / CW + cam.x));
  const top = Math.max(0, Math.floor(y / CH + cam.y)),
    bottom = Math.min(H - 1, Math.floor((y + visibleHeight) / CH + cam.y));
  let occluded = false;
  for (let cy = top; cy <= bottom; cy++)
    for (let cx = left; cx <= right; cx++) {
      if (scene.objects.front[cy * W + cx] <= actor.y + 1) continue;
      hidden.rect((cx - cam.x) * CW, (cy - cam.y) * CH, CW, CH);
      occluded = true;
    }
  g.save();
  g.globalAlpha = opacity;
  if (occluded) {
    const exposed = new Path2D();
    exposed.rect(x, y, width, visibleHeight);
    exposed.addPath(hidden);
    g.save();
    g.clip(exposed, 'evenodd');
    g.drawImage(knightSprite, 0, 0, KNIGHT_WIDTH, visible, x, y, width, visibleHeight);
    g.restore();
    g.save();
    g.clip(hidden);
    g.globalAlpha = 0.3 * opacity;
    g.drawImage(knightSprite, 0, 0, KNIGHT_WIDTH, visible, x, y, width, visibleHeight);
    g.restore();
  } else g.drawImage(knightSprite, 0, 0, KNIGHT_WIDTH, visible, x, y, width, visibleHeight);
  if (frame.immersion > 0.05) {
    g.save();
    g.translate(-cam.x * CW, -cam.y * CH);
    g.scale(CW / scene.tile, CH / scene.tile);
    g.clip(scene.waterLayer.mask);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 0.28 * opacity * (1 - smoothRange(1, 26, frame.depth) * 0.7);
    const height = KNIGHT_HEIGHT - visible;
    g.drawImage(
      knightMirror,
      0,
      visible,
      KNIGHT_WIDTH,
      height,
      x,
      y + visibleHeight,
      width,
      height * scaleY
    );
    g.restore();
  }
  g.restore();
}
