const GRASS_PHASES = 5;
const GRASS_CHUNK_W = 12,
  GRASS_CHUNK_H = 9;
let scenery = null,
  preview = null;

function makeLayer(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function invalidateScenery() {
  scenery = null;
}

function paintObjects(tile, objects, canvas = makeLayer(W * tile, H * tile)) {
  const context = canvas.getContext('2d');
  const buffers = makeObjectBuffers();
  context.clearRect(0, 0, canvas.width, canvas.height);
  for (const object of objects) {
    if (object.t === 3) {
      const { left, right, scale, style, rise } = houseShape(object);
      const x = object.x * tile,
        y = object.y * tile;
      context.fillStyle = 'rgba(3,8,11,.59)';
      context.beginPath();
      context.moveTo(x + (left - 1.2) * scale * tile, y + tile * 0.85);
      context.lineTo(x + (right + 1.6) * scale * tile, y + tile * 0.85);
      context.lineTo(x + (right + style.depth + 1.4) * scale * tile, y - rise * scale * tile);
      context.lineTo(x + (left + style.depth) * scale * tile, y - rise * scale * tile);
      context.closePath();
      context.fill();
    }
    if (object.t === TOWER) {
      context.fillStyle = 'rgba(3,8,12,.52)';
      context.beginPath();
      context.ellipse(
        object.x * tile,
        (object.y + 1.15) * tile,
        18.7 * tile,
        2.1 * tile,
        0,
        0,
        Math.PI * 2
      );
      context.fill();
    }
    if (object.t === 1 || object.t === 2) {
      const rx = object.t === 2 ? rockDimensions(object).rx : 4 * (object.scale ?? 1);
      context.fillStyle = 'rgba(3,8,12,.54)';
      context.beginPath();
      context.ellipse(
        object.x * tile,
        (object.y + 0.85) * tile,
        rx * tile,
        1.05 * tile,
        0,
        0,
        Math.PI * 2
      );
      context.fill();
    }
    drawObject(object, buffers);
  }
  const { cells, solid } = buffers;
  context.textBaseline = 'top';
  function paintCell(cell, x, y, solidCell) {
    const px = x * tile,
      py = y * tile;
    if (cell.tree || cell.house || cell.prop) {
      if (cell.under) paintCell(cell.under, x, y, true);
      if (cell.tree) {
        context.font = 'bold ' + (tile / TREE_DETAIL) * 1.5 + 'px monospace';
        paintTreeCell(context, cell, px, py, tile);
      } else {
        const unit = tile / (cell.house ? HOUSE_DETAIL : PROP_DETAIL);
        context.font = 'bold ' + unit * 1.35 + 'px monospace';
        paintMaterialCell(context, cell.house || cell.prop, px, py, unit);
      }
      return;
    }
    if (solidCell) {
      context.fillStyle = cell.rock ? '#10191c' : '#09110d';
      context.fillRect(px, py, tile, tile);
    }
    context.fillStyle = 'rgb(' + cell.r + ',' + cell.gr + ',' + cell.b + ')';
    context.font = 'bold ' + (cell.rock ? tile * 0.84 : tile * 1.35) + 'px monospace';
    if (cell.rock) {
      context.fillText(cell.ch, px + 0.06 * tile, py + 0.03 * tile);
      const detail = rnd(x * 73 + 11, y * 71 + 3);
      context.fillText(
        detail > 0.54 ? cell.ch : detail > 0.24 ? 'o' : ':',
        px + 0.53 * tile,
        py + 0.03 * tile
      );
    } else context.fillText(cell.ch, px, py);
  }
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (cell) paintCell(cell, i % W, Math.floor(i / W), solid[i]);
  }
  return { canvas, solid: buffers.solid, front: buffers.front };
}

function clearingAmount(x, y) {
  const { x: cx, y: cy, rx, ry } = currentArea.clearing;
  const radial = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
  return 1 - smoothRange(0.27, 1.22, radial);
}

function paintGround(tile) {
  const canvas = makeLayer(W * tile, H * tile),
    context = canvas.getContext('2d');
  context.fillStyle = '#0a1612';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.textBaseline = 'top';
  context.font = tile * 0.92 + 'px monospace';
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const fleck = rnd(x + 311, y * 7),
        shade = rnd(x, y);
      const open = clearingAmount(x, y);
      if (open > 0.06) {
        const mix = open * (0.79 + shade * 0.21);
        context.fillStyle =
          'rgb(' +
          ((10 + mix * 16) | 0) +
          ',' +
          ((22 + mix * 17) | 0) +
          ',' +
          ((18 + mix * 7) | 0) +
          ')';
        context.fillRect(x * tile, y * tile, tile, tile);
      }
      context.fillStyle = shade > 0.993 ? '#647e62' : shade > 0.72 ? '#274537' : '#213729';
      context.fillText(fleck > 0.9 ? ',' : fleck > 0.61 ? ':' : '.', x * tile, y * tile);
    }
  return canvas;
}

function grassAtlas(tile) {
  const width = tile * 3,
    height = tile * 4;
  const shapes = 12;
  const canvas = makeLayer(width * GRASS_PHASES, height * shapes);
  const context = canvas.getContext('2d');
  context.textBaseline = 'top';
  const greens = ['#284f3d', '#365f4b', '#47765c', '#578368', '#3d6555'];
  for (let shape = 0; shape < shapes; shape++)
    for (let phase = 0; phase < GRASS_PHASES; phase++) {
      const center = phase * width + width / 2;
      const foot = shape * height + height - tile * 0.32;
      const drift = (phase - (GRASS_PHASES - 1) / 2) * 0.24;
      const count = shape % 3 === 0 ? 3 : 2;
      for (let blade = 0; blade < count; blade++) {
        const n = rnd(shape * 13, blade * 79 + 2);
        const size = (0.78 + n * 0.84 + (shape === 9 ? 0.58 : shape === 10 ? 0.33 : 0)) * tile;
        const lean = (n - 0.47) * 0.68 + drift;
        context.fillStyle = greens[(shape + blade) % greens.length];
        context.font = 'bold ' + tile * (0.64 + n * 0.22) + 'px monospace';
        for (let segment = 0; segment < 3; segment++) {
          const q = (segment + 0.47) / 3;
          const ch = segment === 0 || Math.abs(lean) < 0.15 ? '|' : lean < 0 ? '\\' : '/';
          context.fillText(
            ch,
            center + (blade - (count - 1) / 2) * tile * 0.29 + lean * tile * q * q,
            foot - size * q - tile * 0.38
          );
        }
        if ((shape === 9 || shape === 11) && blade === 0) {
          context.fillStyle = shape === 11 ? '#ced9b9' : '#8c8d63';
          context.font = 'bold ' + tile * 0.61 + 'px monospace';
          context.fillText(
            shape === 11 ? '*' : '+',
            center + lean * tile,
            foot - size - tile * 0.42
          );
        }
      }
    }
  return { canvas, width, height };
}

function paintTuft(context, atlas, tuft, phase, offsetX = 0, offsetY = 0) {
  context.drawImage(
    atlas.canvas,
    phase * atlas.width,
    tuft.shape * atlas.height,
    atlas.width,
    atlas.height,
    tuft.x - offsetX,
    tuft.y - offsetY,
    atlas.width,
    atlas.height
  );
}

function paintGrass(tile, wet, objects) {
  const atlas = grassAtlas(tile);
  const frames = Array.from({ length: GRASS_PHASES }, () => makeLayer(W * tile, H * tile));
  const contexts = frames.map((canvas) => canvas.getContext('2d'));
  const patches = [];
  const cols = Math.ceil(W / GRASS_CHUNK_W);
  for (let y = 0; y < H; y += GRASS_CHUNK_H)
    for (let x = 0; x < W; x += GRASS_CHUNK_W) {
      patches.push({
        x,
        y,
        width: Math.min(GRASS_CHUNK_W, W - x) * tile,
        height: Math.min(GRASS_CHUNK_H, H - y) * tile,
        tufts: [],
      });
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (wet[i] || objects.solid[i]) continue;
      // Suppress tufts rooted behind a rock or tree. The roots in front can overlap its base.
      if (y > 0 && objects.front[i - W] > y) continue;
      const n = rnd(x * 113, y * 197);
      const field =
        Math.sin(x * 0.17 + y * 0.26) +
        Math.sin(x * 0.33 - y * 0.16) * 0.45 +
        Math.sin(x * 0.06 - y * 0.37 + 0.7) * 0.4;
      const shore = y < H - 1 && wet[i + W];
      const density =
        (shore ? 0.52 : clamp(0.65 + field * 0.26, 0.29, 0.94)) * (1 - clearingAmount(x, y) * 0.66);
      if (n > density) continue;
      const flora = rnd(x * 347 + 17, y * 521 + 29);
      const shape =
        flora > 0.983 ? 11 : flora > 0.961 ? 10 : flora > 0.926 ? 9 : (rnd(x * 59, y * 83) * 9) | 0;
      const gx = x + 0.25 + (rnd(x * 47, y * 53) - 0.5) * 0.84;
      const gy = y + 0.85 + (rnd(x * 67, y * 43) - 0.5) * 0.82;
      const tuft = {
        gx,
        gy,
        shape,
        x: Math.round((gx - 1.5) * tile),
        y: Math.round((gy - 3.68) * tile),
      };
      for (let phase = 0; phase < GRASS_PHASES; phase++)
        paintTuft(contexts[phase], atlas, tuft, phase);
      const firstCol = clamp(Math.floor(tuft.x / (tile * GRASS_CHUNK_W)), 0, cols - 1);
      const lastCol = clamp(
        Math.floor((tuft.x + atlas.width - 1) / (tile * GRASS_CHUNK_W)),
        0,
        cols - 1
      );
      const lastRow = Math.ceil(H / GRASS_CHUNK_H) - 1;
      const top = clamp(Math.floor(tuft.y / (tile * GRASS_CHUNK_H)), 0, lastRow);
      const bottom = clamp(
        Math.floor((tuft.y + atlas.height - 1) / (tile * GRASS_CHUNK_H)),
        0,
        lastRow
      );
      for (let row = top; row <= bottom; row++)
        for (let col = firstCol; col <= lastCol; col++) patches[row * cols + col].tufts.push(tuft);
    }
  const movingPatch = makeLayer(GRASS_CHUNK_W * tile, GRASS_CHUNK_H * tile);
  return { atlas, frames, patches, movingPatch };
}

function drawGrass(t, scene, actor) {
  const { tile, grass } = scene;
  const { atlas, frames, patches, movingPatch } = grass;
  const context = movingPatch.getContext('2d');
  for (const patch of patches) {
    const { x, y, width, height, tufts } = patch;
    if (!tufts.length || y + GRASS_CHUNK_H <= cam.y || y > cam.y + VH) continue;
    const phase = 2 + 1.75 * Math.sin(t * 0.92 + x * 0.083 + y * 0.16);
    const px = x * tile,
      py = y * tile;
    const reacts =
      actor.grassImpulse > 0.02 &&
      actor.x >= x - 8 &&
      actor.x <= x + GRASS_CHUNK_W + 8 &&
      actor.y >= y - 7 &&
      actor.y <= y + GRASS_CHUNK_H + 5;
    if (!reacts) {
      g.drawImage(frames[Math.round(phase)], px, py, width, height, px, py, width, height);
      continue;
    }
    context.clearRect(0, 0, width, height);
    for (const tuft of tufts) {
      const dx = tuft.gx - actor.x,
        dy = tuft.gy - actor.y;
      const reach = Math.max(0, 1 - Math.hypot(dx / 7, dy / 3.8));
      const bend = phase + Math.sign(dx) * reach * actor.grassImpulse * 3.1;
      paintTuft(context, atlas, tuft, clamp(Math.round(bend), 0, GRASS_PHASES - 1), px, py);
    }
    g.drawImage(movingPatch, 0, 0, width, height, px, py, width, height);
  }
}

function getScenery() {
  const tile = clamp(Math.round(CW), 4, 10);
  if (scenery?.tile === tile) return scenery;
  const wet = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) wet[y * W + x] = water.has(x + ',' + y);
  const ground = paintGround(tile);
  const priority = (object) => (object.t === PATH ? -2 : object.t === TOWER ? -1 : 0);
  const ordered = [...map.objects].sort((a, b) => priority(a) - priority(b) || a.y - b.y);
  const objects = paintObjects(
    tile,
    ordered.filter((object) => object.t !== TARGET && object.t !== CHEST)
  );
  const camp = ordered.filter(
    (object) =>
      object.t === CAMPFIRE ||
      object.t === TARGET ||
      object.t === TORCH ||
      object.t === CHEST ||
      object.t === WELL ||
      object.t === FORGE ||
      object.t === BAKERY ||
      object.t === TOWER
  );
  const cover = ordered.filter((object) => object.t === BUSH);
  const grass = currentArea === TOWER_ROOF_AREA ? null : paintGrass(tile, wet, objects);
  const reflectedLand = makeLayer(ground.width, ground.height);
  const reflection = reflectedLand.getContext('2d');
  reflection.drawImage(ground, 0, 0);
  reflection.drawImage(objects.canvas, 0, 0);
  if (grass) {
    reflection.globalAlpha = 0.49;
    reflection.drawImage(grass.frames[2], 0, 0);
  }
  const waterLayer = paintWater(tile, wet, reflectedLand);
  scenery = { tile, wet, objects, ground, grass, waterLayer, camp, cover };
  return scenery;
}

function drawObjectPreview(tile) {
  if (!edit || !EDITOR_TOOLS[tool]?.type || !mouse.onCanvas) return;
  const point = cell();
  if (point.x < 0 || point.x >= W || point.y < 0 || point.y >= H) return;
  const key = tool + ':' + point.x + ':' + point.y;
  if (preview?.tile !== tile) preview = { tile, key: '', canvas: makeLayer(W * tile, H * tile) };
  if (preview.key !== key) {
    const object = objectAt(point, tool);
    paintObjects(tile, [object], preview.canvas);
    if (object.t === CAMPFIRE || object.t === TORCH)
      paintPropFlame(preview.canvas.getContext('2d'), object, tile, 0.42);
    if (object.t === FORGE)
      paintForgeCanopy(preview.canvas.getContext('2d'), object, tile, 0.8, 0.42);
    preview.key = key;
  }
  g.globalAlpha = 0.6;
  g.drawImage(preview.canvas, 0, 0);
  g.globalAlpha = 1;
}
