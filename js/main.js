// ================= ДВИЖЕНИЕ =================
function objectBlocks(o, x, y) {
  if (o.t === PATH || o.t === GRANDMA) return false;
  if (o.t === BENCH) return Math.abs(o.x - x) <= 4.4 && y <= o.y - 0.5 && y > o.y - 11.5;
  if (o.t === BUSH) return false;
  if (o.t === TARGET && !targetState(o).hp) return false;
  if (o.t === WELL) return Math.abs(o.x - x) <= TYPES[WELL].block && y <= o.y + 3 && y > o.y - 1;
  if (o.t === FORGE) return forgeBlocks(o, x, y);
  if (o.t === BAKERY) return bakeryBlocks(o, x, y);
  if (o.t === TOWER) return towerBlocks(o, x, y);
  if (o.t !== 3) return Math.abs(o.x - x) <= TYPES[o.t].block && y <= o.y + 1 && y > o.y - 3;
  const { left, right, scale, rise } = houseShape(o);
  return (
    x >= o.x + left * scale &&
    x <= o.x + right * scale &&
    y <= o.y + 1 &&
    y > o.y - rise * scale - 2
  );
}
const blocked = (x, y) => map.objects.some((o) => objectBlocks(o, x, y));
const free = (x, y) =>
  x > 6 &&
  x < W - 6 &&
  y > 12 &&
  y < H - 1 &&
  (currentArea !== TOWER_ROOF_AREA || towerRoofCanStand(x, y)) &&
  (!blocked(x, y) || blocked(hero.x, hero.y));
const key = (a, b) => (held.has(a) || held.has(b) ? 1 : 0);
const ACTION_LENGTH = { roll: 0.6, strike: 0.58 };
const STRIKE_CONTACT = ACTION_LENGTH.strike * 0.43;
let requestedAction = null,
  recovery = 0,
  actionX = 0,
  actionY = 0;
const stealthStatus = document.getElementById('stealth-status');

function isInCover(x, y, objects) {
  return objects.some((o) => ((x - o.x) / 6.7) ** 2 + ((y - o.y + 2.2) / 3.45) ** 2 <= 1);
}

function moveHero(dx, dy) {
  if (dx && free(hero.x + dx, hero.y)) hero.x += dx;
  if (dy && free(hero.x, hero.y + dy)) hero.y += dy;
}

function update(dt) {
  const ix = key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft'),
    iy = key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp');
  const len = Math.hypot(ix, iy) || 1,
    ox = hero.x,
    oy = hero.y;
  const depth = scenery ? sampleWaterDepth(scenery.waterLayer.depth, hero.x, hero.y) : 0;
  const wading = smoothRange(0.4, 12, depth);
  recovery = Math.max(0, recovery - dt);
  if (
    requestedAction &&
    !edit &&
    !hero.action &&
    !recovery &&
    (requestedAction !== 'roll' || depth < 5)
  ) {
    hero.action = requestedAction;
    hero.actionTime = 0;
    if (ix || iy) {
      const turn = Math.atan2(ix, iy) - hero.face;
      hero.face += Math.atan2(Math.sin(turn), Math.cos(turn));
    }
    actionX = Math.sin(hero.face);
    actionY = Math.cos(hero.face);
  }
  requestedAction = null;
  const runTarget =
    !hero.action && (ix || iy) && key('ShiftLeft', 'ShiftRight') ? 1 - wading * 0.85 : 0;
  hero.run += (runTarget - hero.run) * Math.min(1, dt * 11);
  if (hero.action) {
    const duration = ACTION_LENGTH[hero.action],
      p = Math.min(1, (hero.actionTime + dt * 0.5) / duration);
    if (hero.action === 'roll') {
      const push = Math.sin(p * Math.PI) ** 1.35 * (1 - wading * 0.62);
      moveHero(actionX * 45 * push * dt, actionY * 34 * push * dt);
    } else if (p > 0.25 && p < 0.53) {
      const lunge = Math.sin(((p - 0.25) / 0.28) * Math.PI) * (1 - wading * 0.62);
      moveHero(actionX * 21 * lunge * dt, actionY * 15 * lunge * dt);
    }
    if (
      hero.action === 'strike' &&
      !edit &&
      hero.actionTime < STRIKE_CONTACT &&
      hero.actionTime + dt >= STRIKE_CONTACT
    )
      applySwordHit(actionX, actionY, time);
    hero.actionTime += dt;
    if (hero.actionTime >= duration) {
      hero.action = null;
      hero.actionTime = 0;
      recovery = 0.1;
    }
  } else {
    const speed = (1 + hero.run * 0.78) * (1 - wading * 0.25);
    moveHero((ix / len) * 19 * speed * dt, (iy / len) * 12 * speed * dt);
    if (ix || iy) {
      const angle = Math.atan2(ix, iy) - hero.face;
      hero.face += clamp(Math.atan2(Math.sin(angle), Math.cos(angle)), -11 * dt, 11 * dt);
    }
  }
  const dist = Math.hypot((hero.x - ox) * CW, (hero.y - oy) * CH);
  hero.phase += (dist / (135 + hero.run * 25)) * Math.PI * 2;
  hero.amp += ((dist > 0.1 && !hero.action ? 1 : 0) - hero.amp) * Math.min(1, dt * 9);
  const grassTarget = dist > 0.1 ? Math.min(1.4, dist / Math.max(1, CW * 0.28)) : 0;
  hero.grassImpulse += (grassTarget - hero.grassImpulse) * Math.min(1, dt * 8);
  hero.concealed = Boolean(
    !hero.action &&
    !recovery &&
    !runTarget &&
    wading < 0.15 &&
    scenery &&
    isInCover(hero.x, hero.y, scenery.cover)
  );
  hero.concealment += ((hero.concealed ? 1 : 0) - hero.concealment) * Math.min(1, dt * 16);
  updateLesson(hero.x - ox, hero.y - oy);
  F = [Math.sin(hero.face), 0, Math.cos(hero.face)];
  R = [-F[2], 0, F[0]];
}

// ================= КАДР =================
function render(t, actor = hero) {
  const scene = getScenery(),
    tile = scene.tile;
  const towerRoof = currentArea === TOWER_ROOF_AREA;
  const lesson = activeLesson();
  updateLevelHUD(t, lesson);
  const knight = knightFrame(actor, scene);
  const showCover = hero.concealed && !edit;
  if (stealthStatus.hidden === showCover) stealthStatus.hidden = !showCover;
  cam.x = clamp(actor.x - VW / 2, 0, W - VW);
  cam.y = clamp(actor.y - 6 - VH / 2, 0, H - VH);
  g.fillStyle = '#070b12';
  g.fillRect(0, 0, cv.width, cv.height);
  g.save();
  g.translate(-cam.x * CW, -cam.y * CH);
  g.scale(CW / tile, CH / tile);
  g.drawImage(scene.ground, 0, 0);
  if (towerRoof) {
    drawTowerRoofFloor(t, tile);
    drawTowerRoofLightning(t, tile);
  }
  drawWater(t, scene, actor, knight);
  const shadow = (1 - smoothRange(-1, 1, knight.depth)) * (1 - actor.concealment * 0.78);
  if (shadow > 0) {
    g.fillStyle = 'rgba(3,8,11,' + shadow * 0.48 + ')';
    g.beginPath();
    g.ellipse(actor.x * tile, actor.y * tile, 4.7 * tile, 1.35 * tile, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.drawImage(scene.objects.canvas, 0, 0);
  if (!towerRoof) drawGrass(t, scene, actor);
  drawCamp(t, tile, scene.camp, actor);
  if (!towerRoof) drawButterflies(t, tile);
  drawLessonMarker(t, tile, lesson);
  if (towerRoof && actor.y > TOWER_ROOF_RESONATOR.y) drawTowerRoofResonator(t, tile);
  drawForgeCanopies(t, tile, scene.camp, actor, true);
  drawSmiths(t, tile, scene.camp, actor, true);
  drawGrandmas(t, tile, map.objects, actor, true);
  g.restore();
  drawHero(actor, scene, knight);
  // Кузнец, навес и предпросмотр редактора учитывают глубину относительно героя.
  g.save();
  g.translate(-cam.x * CW, -cam.y * CH);
  g.scale(CW / tile, CH / tile);
  if (towerRoof) drawTowerRoofForeground(t, tile, actor);
  if (towerRoof && actor.y <= TOWER_ROOF_RESONATOR.y) drawTowerRoofResonator(t, tile);
  drawSmiths(t, tile, scene.camp, actor, false);
  drawGrandmas(t, tile, map.objects, actor, false);
  drawForgeCanopies(t, tile, scene.camp, actor, false);
  drawObjectPreview(tile);
  g.restore();
}

const STEP = 1 / 60;
const previousActor = { ...hero };
let last = null,
  acc = 0,
  time = 0;

function resetLevelRuntime() {
  held.clear();
  requestedAction = null;
  recovery = actionX = actionY = 0;
  cloth.length = 0;
  for (const object of map.objects) if (object.t === TARGET) targetStates.delete(object);
  Object.assign(hero, initialHero);
  Object.assign(previousActor, hero);
  last = null;
  acc = time = 0;
}

function restartLevel() {
  resetLevelProgress();
  resetLevelRuntime();
}

function loop(now) {
  if (last !== null) acc += Math.min(0.1, (now - last) / 1000);
  else acc = STEP;
  last = now;
  while (acc >= STEP) {
    Object.assign(previousActor, hero);
    time += STEP;
    update(STEP);
    clothStep(time);
    acc -= STEP;
  }
  const mix = acc / STEP;
  const blend = (key) => previousActor[key] + (hero[key] - previousActor[key]) * mix;
  const action = hero.action || previousActor.action;
  const actionTime = action
    ? (previousActor.actionTime || 0) * (1 - mix) +
      (hero.action ? hero.actionTime : ACTION_LENGTH[action]) * mix
    : 0;
  render(time - STEP + acc, {
    x: blend('x'),
    y: blend('y'),
    face: blend('face'),
    phase: blend('phase'),
    amp: blend('amp'),
    grassImpulse: blend('grassImpulse'),
    run: blend('run'),
    concealment: blend('concealment'),
    action,
    actionTime,
  });
  requestAnimationFrame(loop);
}
