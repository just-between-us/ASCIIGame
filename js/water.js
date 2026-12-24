function distanceToCells(wet, target) {
  const distances = new Float32Array(W * H);
  for (let i = 0; i < wet.length; i++) distances[i] = wet[i] === target ? 0 : W + H;
  const diagonal = Math.SQRT2;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let d = distances[i];
      if (x > 0) d = Math.min(d, distances[i - 1] + 1);
      if (y > 0) {
        d = Math.min(d, distances[i - W] + 1);
        if (x > 0) d = Math.min(d, distances[i - W - 1] + diagonal);
        if (x < W - 1) d = Math.min(d, distances[i - W + 1] + diagonal);
      }
      distances[i] = d;
    }
  for (let y = H - 1; y >= 0; y--)
    for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      let d = distances[i];
      if (x < W - 1) d = Math.min(d, distances[i + 1] + 1);
      if (y < H - 1) {
        d = Math.min(d, distances[i + W] + 1);
        if (x > 0) d = Math.min(d, distances[i + W - 1] + diagonal);
        if (x < W - 1) d = Math.min(d, distances[i + W + 1] + diagonal);
      }
      distances[i] = d;
    }
  return distances;
}

function waterDepthField(wet) {
  const intoWater = distanceToCells(wet, 0),
    ontoLand = distanceToCells(wet, 1);
  return Float32Array.from(wet, (cell, i) => {
    if (!cell) return 0.5 - ontoLand[i];
    const x = i % W,
      y = Math.floor(i / W);
    const slope =
      1.07 + Math.sin(x * 0.15 + y * 0.11) * 0.19 + Math.cos(x * 0.072 - y * 0.21) * 0.12;
    return (intoWater[i] - 0.5) * slope;
  });
}

function sampleWaterDepth(field, x, y) {
  const px = clamp(x - 0.5, 0, W - 1),
    py = clamp(y - 0.5, 0, H - 1);
  const x0 = Math.floor(px),
    y0 = Math.floor(py),
    x1 = Math.min(x0 + 1, W - 1),
    y1 = Math.min(y0 + 1, H - 1);
  const u = px - x0,
    v = py - y0;
  const a = field[y0 * W + x0] * (1 - u) + field[y0 * W + x1] * u;
  const b = field[y1 * W + x0] * (1 - u) + field[y1 * W + x1] * u;
  return a * (1 - v) + b * v;
}

function smoothRange(from, to, value) {
  const blend = clamp((value - from) / (to - from), 0, 1);
  return blend * blend * (3 - 2 * blend);
}

function paintWater(tile, wet, land) {
  const bed = makeLayer(W * tile, H * tile),
    bedContext = bed.getContext('2d');
  const surface = makeLayer(bed.width, bed.height),
    context = surface.getContext('2d');
  const mirrors = makeLayer(bed.width, bed.height),
    reflections = mirrors.getContext('2d');
  const colors = makeLayer(W, H),
    colorContext = colors.getContext('2d');
  const buffer = colorContext.createImageData(W, H);
  const depth = waterDepthField(wet),
    mask = new Path2D(),
    bank = new Path2D();
  const glints = Array.from({ length: 8 }, () => new Path2D());
  for (let x = 0; x < W; x++) {
    let y = 0,
      dry = 0;
    while (y < H) {
      if (!wet[y * W + x]) {
        dry++;
        y++;
        continue;
      }
      const shore = y;
      while (y < H && wet[y * W + x]) y++;
      const px = x * tile,
        py = shore * tile,
        run = y - shore;
      mask.rect(px, py, tile, run * tile);
      const length = Math.min(run, dry) * tile;
      if (length) {
        reflections.save();
        reflections.translate(px, py);
        reflections.scale(1, -1);
        reflections.drawImage(land, px, py - length, tile, length, 0, -length, tile, length);
        reflections.restore();
      }
      dry = 0;
    }
  }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const d = Math.max(0, depth[i]);
      const shelf = 1 - smoothRange(0, 11, d);
      const channel = smoothRange(7, 28, d);
      const grain = (Math.sin(x * 0.31 - y * 0.21) + Math.cos(x * 0.17 + y * 0.38)) * 0.7 * shelf;
      buffer.data[i * 4] = 17 + 21 * shelf - 10 * channel + grain;
      buffer.data[i * 4 + 1] = 39 + 34 * shelf - 21 * channel + grain;
      buffer.data[i * 4 + 2] = 52 + 21 * shelf - 17 * channel + grain;
      buffer.data[i * 4 + 3] = 255;
      if (!wet[i]) continue;
      const px = x * tile,
        py = y * tile,
        n = rnd(x * 21 + 3, y * 11 + 19);
      if (n > 0.24 && shelf > 0.06) {
        context.fillStyle = 'rgba(107,141,127,' + (0.1 + n * 0.2) * shelf + ')';
        context.fillRect(
          px + tile * n * 0.63,
          py + tile * 0.64,
          tile * (0.12 + n * 0.26),
          Math.max(1, tile * 0.11)
        );
      }
      if (n > 0.59) {
        const group = Math.floor(rnd(x + 17, y + 57) * glints.length);
        const gx = px + rnd(x * 32, y * 19) * 0.65 * tile;
        const gy = py + (0.22 + rnd(x * 63, y * 29) * 0.65) * tile;
        glints[group].moveTo(gx, gy);
        glints[group].lineTo(gx + tile * (0.14 + n * 0.77), gy);
      }
      if (n > 0.38) {
        if (y > 0 && !wet[i - W]) {
          bank.moveTo(px + n * tile * 0.24, py + 0.5);
          bank.lineTo(px + tile * 0.94, py + 0.5);
        }
        if (y < H - 1 && !wet[i + W]) {
          bank.moveTo(px + tile * 0.18, py + tile - 0.5);
          bank.lineTo(px + tile * 0.86, py + tile - 0.5);
        }
        if (x > 0 && !wet[i - 1]) {
          bank.moveTo(px + 0.5, py + tile * 0.23);
          bank.lineTo(px + 0.5, py + tile * 0.82);
        }
        if (x < W - 1 && !wet[i + 1]) {
          bank.moveTo(px + tile - 0.5, py + tile * 0.17);
          bank.lineTo(px + tile - 0.5, py + tile * 0.77);
        }
      }
    }
  colorContext.putImageData(buffer, 0, 0);
  bedContext.clip(mask);
  bedContext.drawImage(colors, 0, 0, bed.width, bed.height);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        n = rnd(x + 71, y + 27),
        d = depth[i];
      if (d <= 0 || d > 10 || n < 0.82) continue;
      const alpha = (1 - d / 12) * (0.19 + n * 0.23);
      bedContext.fillStyle = 'rgba(9,24,28,' + alpha + ')';
      bedContext.beginPath();
      bedContext.ellipse(
        (x + n * 0.55) * tile,
        (y + 0.4) * tile,
        tile * (0.1 + n * 0.21),
        tile * 0.13,
        -0.25,
        0,
        Math.PI * 2
      );
      bedContext.fill();
    }
  reflections.globalCompositeOperation = 'destination-in';
  reflections.drawImage(bed, 0, 0);

  context.save();
  context.clip(mask);
  context.textBaseline = 'top';
  context.font = tile * 0.74 + 'px monospace';
  const moonX = 118 * tile,
    moonY = 68 * tile;
  const moonlight = context.createRadialGradient(moonX, moonY, 0, moonX, moonY, tile * 11);
  moonlight.addColorStop(0, 'rgba(151,177,200,.21)');
  moonlight.addColorStop(1, 'rgba(151,177,200,0)');
  context.fillStyle = moonlight;
  context.fillRect(moonX - tile * 11, moonY - tile * 11, tile * 22, tile * 22);
  for (let y = 61; y <= 75; y++)
    for (let x = 110; x <= 126; x++) {
      if (!wet[y * W + x]) continue;
      const n = rnd(x * 21 + 3, y * 11 + 19);
      if (Math.hypot(x - 118, (y - 68) * 1.45) >= 7.5 || n < 0.27) continue;
      context.fillStyle = n > 0.69 ? '#93a9b8' : '#587284';
      context.fillText(n > 0.67 ? 'o' : n > 0.36 ? '+' : ':', (x + n * 0.37) * tile, y * tile);
    }
  context.lineWidth = 0.85;
  context.strokeStyle = 'rgba(144,180,158,.43)';
  context.stroke(bank);
  context.restore();
  return { bed, surface, mirrors, mask, glints, depth };
}

function drawWater(t, { tile, waterLayer }, actor, knight) {
  const { bed, surface, mirrors, mask, glints } = waterLayer;
  g.drawImage(bed, 0, 0);
  g.save();
  g.clip(mask);
  g.globalAlpha = 0.29;
  const stripe = tile * 2;
  const top = Math.max(0, Math.floor(cam.y / 2) * stripe);
  const bottom = Math.min(mirrors.height, Math.ceil(cam.y + VH) * tile);
  for (let row = top; row < bottom; row += stripe) {
    const height = Math.min(stripe, bottom - row);
    const shift = Math.sin(t * 2.15 + (row / tile) * 0.67) * tile * 0.28;
    g.drawImage(mirrors, 0, row, mirrors.width, height, shift, row, mirrors.width, height);
  }
  drawKnightReflection(t, tile, actor, knight);
  g.restore();
  g.drawImage(surface, 0, 0);
  g.lineWidth = 0.72;
  for (let i = 0; i < glints.length; i++) {
    const alpha = 0.05 + 0.22 * Math.max(0, Math.sin(t * 1.6 + (i * Math.PI) / 4)) ** 3;
    g.strokeStyle = 'rgba(153,187,218,' + alpha + ')';
    g.stroke(glints[i]);
  }
  const strength = smoothRange(-3, 1, knight.depth);
  if (!strength) return;
  g.save();
  g.clip(mask);
  g.lineWidth = 0.95;
  for (let i = 0; i < 3; i++) {
    const q = (t * (0.33 + actor.amp * 0.18) + i / 3) % 1;
    const radius = (0.4 + q * (2.5 + actor.amp * 1.75)) * tile;
    const alpha = Math.sin(q * Math.PI) * (1 - q) * strength * (0.3 + actor.amp * 0.34);
    const trail = actor.amp * q * 2.2 * tile;
    g.strokeStyle = 'rgba(178,215,220,' + alpha + ')';
    g.beginPath();
    g.ellipse(
      actor.x * tile - Math.sin(actor.face) * trail,
      actor.y * tile - Math.cos(actor.face) * trail,
      radius,
      radius * 0.42,
      0,
      0,
      Math.PI * 2
    );
    g.stroke();
  }
  g.restore();
}
