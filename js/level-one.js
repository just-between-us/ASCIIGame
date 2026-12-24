const FIRST_LEVEL = {
  id: 'shore-camp',
  title: 'Уровень 1 · Лагерь у воды',
  onboarding: true,
  spawn: { x: 43, y: 43, face: Math.PI / 2 },
  clearing: { x: 81, y: 42, rx: 54, ry: 16 },
  objects: [
    { t: 1, x: 17, y: 50, treeType: 0, seed: 5511, scale: 1.13 },
    { t: 1, x: 34, y: 34, treeType: 1, seed: 6619, scale: 0.98 },
    { t: 1, x: 49, y: 35, treeType: 2, seed: 7421, scale: 0.87 },
    { t: 1, x: 87, y: 31, treeType: 0, seed: 7713, scale: 0.87 },
    { t: 1, x: 118, y: 33, treeType: 1, seed: 8312, scale: 0.99 },
    { t: 1, x: 136, y: 50, treeType: 2, seed: 7723, scale: 1.03 },
    { t: 2, x: 31, y: 51, rockType: 0, seed: 1103, scale: 0.57 },
    { t: 2, x: 54, y: 55, rockType: 1, seed: 2207, scale: 0.46 },
    { t: 2, x: 97, y: 53, rockType: 2, seed: 3301, scale: 0.53 },
    { t: 2, x: 126, y: 50, rockType: 3, seed: 4409, scale: 0.57 },
    { t: TENT, x: 64, y: 32 },
    { t: CAMPFIRE, x: 62, y: 46 },
    { t: LOGS, x: 69, y: 38 },
    { t: TORCH, x: 77, y: 36 },
    { t: TARGET, x: 88, y: 41 },
    { t: BUSH, x: 101, y: 42 },
    { t: BUSH, x: 111, y: 35 },
    { t: CHEST, x: 119, y: 43, id: 'camp-chest', loot: [{ item: 'coin', amount: 12 }] },
  ],
  butterflies: [
    { x: 54, y: 43, count: 3 },
    { x: 71, y: 50, count: 3 },
    { x: 99, y: 49, count: 3 },
    { x: 119, y: 45, count: 2 },
  ],
};

const TOWER_STONES = [
  { t: 2, x: 65, y: 26, rockType: 0, seed: 58011, scale: 0.56 },
  { t: 2, x: 110, y: 25, rockType: 1, seed: 58023, scale: 0.54 },
  { t: 2, x: 68, y: 36, rockType: 2, seed: 58037, scale: 0.49 },
  { t: 2, x: 107, y: 36, rockType: 3, seed: 58041, scale: 0.61 },
];

const VILLAGE_PATHS = [
  [
    [18, 50],
    [23, 50],
    [28, 50],
    [33, 50],
    [38, 50],
    [43, 50],
    [48, 50],
    [53, 50],
    [58, 50],
    [63, 50],
    [68, 50],
  ],
  [
    [68, 50],
    [73, 49],
    [78, 48],
    [83, 49],
    [88, 51],
    [93, 53],
    [98, 54],
    [103, 55],
    [108, 56],
    [113, 57],
    [118, 57],
  ],
  [
    [78, 48],
    [80, 46],
    [82, 44],
    [84, 42],
    [86, 40],
    [87, 38],
    [88, 36],
    [88, 34],
    [88, 32],
  ],
  [
    [18, 50],
    [18, 54],
    [18, 58],
    [18, 62],
    [18, 66],
    [18, 68],
  ],
].flatMap((route, branch) =>
  route.map(([x, y], step) => ({
    t: PATH,
    x,
    y,
    id: `village-path-${branch}-${step}`,
    seed: branch * 101 + step * 17 + x * 7 + y,
  }))
);

const VILLAGE_PROPS = [
  { t: 1, x: 23, y: 31, treeType: 0, seed: 91001, scale: 1.02, id: 'forge-oak' },
  { t: 1, x: 43, y: 29, treeType: 1, seed: 91003, scale: 0.96, id: 'forge-birch' },
  { t: 1, x: 103, y: 38, treeType: 1, seed: 91007, scale: 0.98, id: 'bakery-birch' },
  { t: 1, x: 122, y: 35, treeType: 0, seed: 91009, scale: 1.05, id: 'bakery-oak' },
  { t: 1, x: 69, y: 31, treeType: 1, seed: 91015, scale: 0.94, id: 'tower-left-birch' },
  { t: 2, x: 57, y: 57, rockType: 1, seed: 91011, scale: 0.48, id: 'village-rock-west' },
  { t: 2, x: 94, y: 58, rockType: 3, seed: 91013, scale: 0.52, id: 'village-rock-east' },
  { t: CAMPFIRE, x: 82, y: 58, id: 'village-campfire' },
  { t: TORCH, x: 76, y: 55, id: 'village-torch-west' },
  { t: TORCH, x: 88, y: 55, id: 'village-torch-east' },
  { t: BUSH, x: 29, y: 76, id: 'village-bush-southwest-1' },
  { t: BUSH, x: 39, y: 82, id: 'village-bush-southwest-2' },
  { t: BUSH, x: 48, y: 74, id: 'village-bush-southwest-3' },
  { t: BUSH, x: 57, y: 86, id: 'village-bush-southwest-4' },
  { t: BUSH, x: 21, y: 88, id: 'village-bush-southwest-5' },
  {
    t: CHEST,
    x: 54,
    y: 29,
    id: 'forge-hidden-chest',
    loot: [{ item: 'coin', amount: 12 }],
  },
];

const SECOND_LEVEL = {
  id: 'sunlit-meadow',
  title: 'Уровень 2 · Деревня',
  onboarding: false,
  spawn: { x: 88, y: 52, face: Math.PI },
  clearing: { x: 75, y: 42, rx: 130, ry: 75 },
  objects: [
    ...VILLAGE_PATHS,
    { t: BENCH, x: 18, y: 68, id: 'village-bench' },
    { t: GRANDMA, x: 18, y: 68, id: 'village-grandma', benchId: 'village-bench' },
    { t: WELL, x: 75, y: 42 },
    { t: FORGE, x: 33, y: 46 },
    { t: BAKERY, x: 112, y: 52 },
    { t: TOWER, x: 88, y: 28 },
    ...TOWER_STONES.map((object) => ({ ...object })),
    ...VILLAGE_PROPS.map((object) => ({ ...object })),
  ],
  butterflies: [
    { x: 33, y: 31, count: 3 },
    { x: 60, y: 53, count: 3 },
    { x: 91, y: 34, count: 3 },
    { x: 119, y: 52, count: 2 },
  ],
};
const TOWER_ROOF_TORCHES = [
  { t: TORCH, x: 34, y: 46, id: 'tower-roof-torch-west' },
  { t: TORCH, x: 116, y: 46, id: 'tower-roof-torch-east' },
  { t: TORCH, x: 50, y: 32, id: 'tower-roof-torch-northwest' },
  { t: TORCH, x: 100, y: 32, id: 'tower-roof-torch-northeast' },
  { t: TORCH, x: 50, y: 60, id: 'tower-roof-torch-southwest' },
  { t: TORCH, x: 100, y: 60, id: 'tower-roof-torch-southeast' },
  { t: TORCH, x: 65, y: 27, id: 'tower-roof-torch-northwest-inner' },
  { t: TORCH, x: 87, y: 27, id: 'tower-roof-torch-northeast-inner' },
];
const TOWER_ROOF_AREA = {
  id: 'tower-roof',
  parent: 'sunlit-meadow',
  spawn: { x: 87, y: 63, face: Math.PI },
  clearing: { x: 75, y: 43, rx: 120, ry: 80 },
  butterflies: [],
  objects: TOWER_ROOF_TORCHES,
};
const TOWER_ROOF_RESONATOR = { x: 75, y: 47 };
const TOWER_ROOF_EXIT = { x: 77, y: 25 };
const LEVELS = [FIRST_LEVEL, SECOND_LEVEL];

function readLevelSave(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (e) {
    return null;
  }
}

function writeLevelSave(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

const currentLevelId = readLevelSave('current-level');
let currentLevel = LEVELS.find((level) => level.id === currentLevelId) || FIRST_LEVEL;
const savedAreaId = readLevelSave('current-area');
let currentArea =
  currentLevel.id === SECOND_LEVEL.id && savedAreaId === TOWER_ROOF_AREA.id
    ? TOWER_ROOF_AREA
    : currentLevel;
const levelMapKey = () => `map:${currentLevel.id}`;
const areaMapKey = (level = currentLevel, area = currentArea) =>
  area.id === TOWER_ROOF_AREA.id ? `map:${level.id}:${area.id}` : `map:${level.id}`;
const levelProgressKey = () => `progress:${currentLevel.id}`;

function defaultWaterFor(level) {
  if (level.id !== FIRST_LEVEL.id) return [];
  const cells = [];
  for (let x = 0; x < W; x++) {
    const bank = Math.round(53 + Math.sin(x * 0.078) * 3 + Math.sin(x * 0.25) * 1.2);
    for (let y = bank; y < H; y++) cells.push(x + ',' + y);
  }
  return cells;
}

function readLevelMap(level) {
  const key = `map:${level.id}`,
    saved = readLevelSave(key);
  const objects = Array.isArray(saved?.objects)
    ? saved.objects.filter((o) => o && Object.hasOwn(TYPES, o.t))
    : level.objects.map((object) => ({ ...object }));
  const waterTiles = Array.isArray(saved?.water) ? saved.water : defaultWaterFor(level);
  const version = Number(saved?.version) || 0;
  if (level.id === SECOND_LEVEL.id && saved) {
    if (version < 3) {
      if (version < 1 && !objects.some((object) => object.t === WELL))
        objects.push(
          ...level.objects.filter((object) => object.t === WELL).map((object) => ({ ...object }))
        );
      if (!objects.some((object) => object.t === FORGE))
        objects.push(
          ...level.objects.filter((object) => object.t === FORGE).map((object) => ({ ...object }))
        );
    }
    if (version < 4 && !objects.some((object) => object.t === BAKERY))
      objects.push(
        ...level.objects.filter((object) => object.t === BAKERY).map((object) => ({ ...object }))
      );
    if (version < 5) {
      if (!objects.some((object) => object.t === TOWER))
        objects.push(
          ...level.objects.filter((object) => object.t === TOWER).map((object) => ({ ...object }))
        );
    }
    let movedForge = false;
    for (const object of objects)
      if (object.t === FORGE && object.x === 42 && object.y === 46) {
        object.x = 33;
        movedForge = true;
      }
    if (version < 6) {
      const oldTower = objects.find(
        (object) => object.t === TOWER && object.x === 126 && object.y === 70
      );
      if (oldTower) {
        oldTower.x = 88;
        oldTower.y = 28;
      }
      const oldTowerSeeds = new Set([57011, 57023, 57037, 57041]);
      for (let i = objects.length - 1; i >= 0; i--) {
        const object = objects[i];
        if (object.t === 2 && oldTowerSeeds.has(object.seed)) objects.splice(i, 1);
      }
      if (!objects.some((object) => object.t === TOWER)) objects.push({ t: TOWER, x: 88, y: 28 });
      for (const stone of TOWER_STONES)
        if (
          !objects.some((object) => object.t === 2 && object.x === stone.x && object.y === stone.y)
        )
          objects.push({ ...stone });
    }
    if (version < 7) {
      for (const path of VILLAGE_PATHS)
        if (!objects.some((object) => object.id === path.id)) objects.push({ ...path });
      for (const prop of SECOND_LEVEL.objects.filter(
        (object) => object.t === BENCH || object.t === GRANDMA
      ))
        if (!objects.some((object) => object.id === prop.id)) objects.push({ ...prop });
    }
    if (version < 9) {
      for (let i = objects.length - 1; i >= 0; i--) {
        const object = objects[i];
        if (typeof object.id === 'string' && object.id.startsWith('village-path-3-'))
          objects.splice(i, 1);
      }
      for (const path of VILLAGE_PATHS) {
        const existing = objects.find((object) => object.id === path.id);
        if (existing) Object.assign(existing, path);
        else objects.push({ ...path });
      }
      for (const prop of SECOND_LEVEL.objects.filter(
        (object) => object.t === BENCH || object.t === GRANDMA
      )) {
        const existing = objects.find((object) => object.id === prop.id);
        if (existing) Object.assign(existing, prop);
        else objects.push({ ...prop });
      }
    }
    let villagePropsChanged = false;
    for (const prop of VILLAGE_PROPS) {
      const matchingObjects = objects.filter(
        (object) =>
          (prop.id && object.id === prop.id) ||
          (object.t === prop.t &&
            Number(object.x) === Number(prop.x) &&
            Number(object.y) === Number(prop.y))
      );
      if (matchingObjects.length !== 1) villagePropsChanged = true;
      for (let i = objects.length - 1; i >= 0; i--) {
        const object = objects[i];
        const sameId = prop.id && object.id === prop.id;
        const samePosition =
          object.t === prop.t &&
          Number(object.x) === Number(prop.x) &&
          Number(object.y) === Number(prop.y);
        if (sameId || samePosition) objects.splice(i, 1);
      }
      objects.push({ ...prop });
    }
    if (version < 13 || movedForge || villagePropsChanged)
      writeLevelSave(key, { version: 13, objects, water: waterTiles });
  }
  return { objects, water: waterTiles };
}

function readAreaMap(level, area) {
  if (area.id !== TOWER_ROOF_AREA.id) return readLevelMap(level);
  const saved = readLevelSave(areaMapKey(level, area));
  const objects = Array.isArray(saved?.objects)
    ? saved.objects.filter((o) => o && Object.hasOwn(TYPES, o.t))
    : [];
  const waterTiles = Array.isArray(saved?.water) ? saved.water : [];
  const version = Number(saved?.version) || 0;
  if (version < 7) {
    for (const torch of area.objects ?? []) {
      const alreadyPlaced = objects.some(
        (object) =>
          object.id === torch.id ||
          (object.t === TORCH && object.x === torch.x && object.y === torch.y)
      );
      if (!alreadyPlaced) objects.push({ ...torch });
    }
    writeLevelSave(areaMapKey(level, area), { version: 7, objects, water: waterTiles });
  }
  return { objects, water: waterTiles };
}

const map = readAreaMap(currentLevel, currentArea);
const water = new Set(map.water);
const save = () =>
  writeLevelSave(areaMapKey(), { version: 13, objects: map.objects, water: [...water] });

let initialHero = {
  ...currentArea.spawn,
  phase: 0,
  amp: 0,
  grassImpulse: 0,
  run: 0,
  action: null,
  actionTime: 0,
  concealed: false,
  concealment: 0,
};
const hero = { ...initialHero };
const savedProgress = readLevelSave(levelProgressKey());
const openedChests = new Set(Array.isArray(savedProgress?.opened) ? savedProgress.opened : []);
const lessonsDone = new Set(Array.isArray(savedProgress?.lessons) ? savedProgress.lessons : []);
let towerRoofLoreIndex = Math.max(0, Math.min(5, Number(savedProgress?.towerLoreIndex) || 0));
let grandmaLoreIndex = Math.max(0, Number(savedProgress?.grandmaLoreIndex) || 0);
let towerResonatorUpgraded = Boolean(savedProgress?.towerResonatorUpgraded);
let towerResonatorUpgradeFlashUntil = 0;
const savedTowerRoofReturn = readLevelSave('tower-roof-return');
let towerRoofReturn =
  Number.isFinite(Number(savedTowerRoofReturn?.x)) &&
  Number.isFinite(Number(savedTowerRoofReturn?.y))
    ? {
        x: Number(savedTowerRoofReturn.x),
        y: Number(savedTowerRoofReturn.y),
        face: Number(savedTowerRoofReturn.face) || SECOND_LEVEL.spawn.face,
      }
    : { ...SECOND_LEVEL.spawn };
const savedInventory = readLevelSave('inventory');
const inventory = {
  coin: Math.max(0, Number(savedInventory?.coin ?? savedProgress?.inventory?.coin) || 0),
  deepGithubStone: Math.max(
    0,
    Number(savedInventory?.deepGithubStone ?? savedProgress?.inventory?.deepGithubStone) || 0
  ),
};
let chestSerial = 0,
  runDistance = 0,
  shownLesson,
  shownCompleted = false,
  transitionInProgress = false;

function saveProgress() {
  writeLevelSave(levelProgressKey(), {
    opened: [...openedChests],
    lessons: [...lessonsDone],
    inventory,
    towerLoreIndex: towerRoofLoreIndex,
    grandmaLoreIndex,
    towerResonatorUpgraded,
  });
  writeLevelSave('inventory', inventory);
}

function resetLevelProgress() {
  openedChests.clear();
  lessonsDone.clear();
  for (const item of Object.keys(inventory)) delete inventory[item];
  inventory.coin = 0;
  inventory.deepGithubStone = 0;
  towerRoofLoreIndex = 0;
  grandmaLoreIndex = 0;
  towerResonatorUpgraded = false;
  towerResonatorUpgradeFlashUntil = 0;
  runDistance = 0;
  shownLesson = undefined;
  shownCompleted = false;
  saveProgress();
  updateWallet();
}

function loadLevel(level) {
  save();
  saveProgress();
  currentLevel = level;
  currentArea = level;
  writeLevelSave('current-level', level.id);
  writeLevelSave('current-area', level.id);
  const levelMap = readAreaMap(level, currentArea);
  map.objects.splice(0, map.objects.length, ...levelMap.objects);
  map.water = levelMap.water;
  water.clear();
  for (const cell of map.water) water.add(cell);
  const progress = readLevelSave(levelProgressKey());
  openedChests.clear();
  for (const id of Array.isArray(progress?.opened) ? progress.opened : []) openedChests.add(id);
  lessonsDone.clear();
  for (const id of Array.isArray(progress?.lessons) ? progress.lessons : []) lessonsDone.add(id);
  towerRoofLoreIndex = Math.max(0, Math.min(5, Number(progress?.towerLoreIndex) || 0));
  grandmaLoreIndex = Math.max(0, Number(progress?.grandmaLoreIndex) || 0);
  towerResonatorUpgraded = Boolean(progress?.towerResonatorUpgraded);
  towerResonatorUpgradeFlashUntil = 0;
  initialHero = {
    ...currentArea.spawn,
    phase: 0,
    amp: 0,
    grassImpulse: 0,
    run: 0,
    action: null,
    actionTime: 0,
    concealed: false,
    concealment: 0,
  };
  runDistance = 0;
  shownLesson = undefined;
  shownCompleted = false;
  invalidateScenery();
  resetLevelRuntime();
  updateWallet();
}

function loadArea(area, spawn = area.spawn) {
  save();
  saveProgress();
  currentArea = area;
  writeLevelSave('current-area', area.id);
  const areaMap = readAreaMap(currentLevel, area);
  map.objects.splice(0, map.objects.length, ...areaMap.objects);
  map.water = areaMap.water;
  water.clear();
  for (const cell of map.water) water.add(cell);
  initialHero = {
    ...spawn,
    phase: 0,
    amp: 0,
    grassImpulse: 0,
    run: 0,
    action: null,
    actionTime: 0,
    concealed: false,
    concealment: 0,
  };
  interactionMessage = '';
  interactionMessageUntil = 0;
  invalidateScenery();
  resetLevelRuntime();
  updateWallet();
}

function newChestId() {
  let id;
  do {
    id = 'chest-' + ++chestSerial;
  } while (openedChests.has(id) || map.objects.some((o) => o.t === CHEST && o.id === id));
  return id;
}

function chestIsOpen(object) {
  return openedChests.has(object.id);
}

function nearbyChest(x, y) {
  let chosen = null,
    best = 1;
  for (const object of map.objects) {
    if (object.t !== CHEST || chestIsOpen(object)) continue;
    const distance = ((object.x - x) / 6.7) ** 2 + ((object.y - y) / 4.5) ** 2;
    if (distance < best) {
      best = distance;
      chosen = object;
    }
  }
  return chosen;
}

function nearbyWell(x, y) {
  let chosen = null,
    best = 19;
  for (const object of map.objects) {
    if (object.t !== WELL) continue;
    const distance = Math.hypot(object.x - x, (object.y - y) * 1.18);
    if (distance < best) {
      best = distance;
      chosen = object;
    }
  }
  return chosen;
}

function nearbyForgeDoor(x, y) {
  let chosen = null,
    best = 8.5;
  for (const object of map.objects) {
    if (object.t !== FORGE) continue;
    const distance = Math.hypot(x - (object.x + FORGE_DOOR_X), (y - (object.y + 1.2)) * 1.35);
    if (distance < best) {
      best = distance;
      chosen = object;
    }
  }
  return chosen;
}

function nearbyTowerDoor(x, y) {
  if (currentArea !== currentLevel) return null;
  let chosen = null,
    best = 8;
  for (const object of map.objects) {
    if (object.t !== TOWER) continue;
    const distance = Math.hypot(x - object.x, (y - (object.y + 1.3)) * 1.35);
    if (distance < best) {
      best = distance;
      chosen = object;
    }
  }
  return chosen;
}

function nearbyTowerResonator(x, y) {
  if (currentArea !== TOWER_ROOF_AREA) return false;
  return Math.hypot(x - TOWER_ROOF_RESONATOR.x, (y - TOWER_ROOF_RESONATOR.y) * 1.25) < 15;
}

function nearbyTowerRoofExit(x, y) {
  if (currentArea !== TOWER_ROOF_AREA) return false;
  return Math.hypot(x - TOWER_ROOF_EXIT.x, (y - TOWER_ROOF_EXIT.y) * 1.25) < 5.2;
}

const WELL_THOUGHTS = [
  'Вроде обычный колодец, но от него веет слопом...',
  'Эскин? Искусственный интеллект... Надеюсь, Чёрный заслон между ним и колодцем ещё держится.',
  'Вода мутнеет и шепчет. Под колодцем пульсирует заражённый узел.',
  'Глубинный гитхаб... Надеюсь, там есть README с инструкцией по глушителю.',
  'Если там внизу данж, пусть хотя бы лестницу оставили.',
];
let wellThoughtIndex = 0;
const TOWER_ROOF_THOUGHTS = [
  'С высоты видно несколько Очагов. Вокруг каждого держится светлый круг.',
  'Старые записи называют его белым шумом. Он перебивает шёпот НейроВируса.',
  'Пока частота ровная, трава внутри купола остаётся живой. За его краем всё сереет.',
  'Этот резонатор собирает сигнал башни и разносит его по периметру.',
  'Но сигнал сбивается: НейроВирус пытается переписать частоту катушек.',
  'Если одна катушка замолчит, защита даст трещину. Нужно будет проверить остальные.',
];

function inspectTowerResonator() {
  const index = Math.min(towerRoofLoreIndex, TOWER_ROOF_THOUGHTS.length - 1);
  interactionMessage = TOWER_ROOF_THOUGHTS[index];
  towerRoofLoreIndex = Math.min(TOWER_ROOF_THOUGHTS.length - 1, towerRoofLoreIndex + 1);
  interactionMessageUntil = time + 8;
  saveProgress();
}

function openNearbyChest() {
  if (edit) return false;
  const chest = nearbyChest(hero.x, hero.y);
  if (!chest) return false;
  for (const { item, amount } of chest.loot) {
    inventory[item] = (inventory[item] ?? 0) + amount;
  }
  openedChests.add(chest.id);
  if (!completeLesson('chest')) saveProgress();
  updateWallet();
  return true;
}

function interactNearby() {
  if (openNearbyChest()) return true;
  if (edit) return false;
  if (currentArea === TOWER_ROOF_AREA) {
    if (nearbyTowerRoofExit(hero.x, hero.y)) {
      startTowerRoofExit();
      return true;
    }
    if (nearbyTowerResonator(hero.x, hero.y)) {
      inspectTowerResonator();
      return true;
    }
    return false;
  }
  const well = nearbyWell(hero.x, hero.y);
  if (well) {
    interactionMessage = WELL_THOUGHTS[wellThoughtIndex];
    wellThoughtIndex = (wellThoughtIndex + 1) % WELL_THOUGHTS.length;
    interactionMessageUntil = time + 8;
    return true;
  }
  const grandma = nearbyGrandma(hero.x, hero.y);
  const smith = nearbySmith(hero.x, hero.y);
  if (grandma) interactionMessage = talkToGrandma();
  else if (smith) interactionMessage = talkToSmith(smith);
  else if (nearbyForgeDoor(hero.x, hero.y))
    interactionMessage = 'Внутренняя часть кузни появится позже.';
  else if (nearbyTowerDoor(hero.x, hero.y)) {
    startTowerRoofEntry();
    return true;
  } else return false;
  interactionMessageUntil = time + 8;
  return true;
}

function upgradeTowerResonator() {
  if (towerResonatorUpgraded) {
    interactionMessage = 'Резонатор уже усилен камнем «Глубинный гитхаб».';
  } else if (!inventory.deepGithubStone) {
    interactionMessage = 'Для усиления нужен камень «Глубинный гитхаб».';
  } else {
    inventory.deepGithubStone = 0;
    towerResonatorUpgraded = true;
    towerResonatorUpgradeFlashUntil = time + 3;
    saveProgress();
    updateWallet();
    interactionMessage = 'Резонатор усилен. Молнии бьют по крыше.';
  }
  interactionMessageUntil = time + 8;
  return true;
}

function quickActionNearby() {
  if (nearbyGrandma(hero.x, hero.y)) {
    interactionMessage = buyDeepGithubStone();
  } else if (currentArea === TOWER_ROOF_AREA && nearbyTowerResonator(hero.x, hero.y)) {
    upgradeTowerResonator();
  } else {
    return false;
  }
  interactionMessageUntil = time + 8;
  return true;
}

const lessons = [
  {
    id: 'camp',
    object: CAMPFIRE,
    height: 6,
    hint: 'Подойди к костру по траве вдоль берега. Двигайся на WASD или стрелками, ориентируйся по стрелке.',
  },
  { id: 'run', hint: 'Удерживай Shift вместе с клавишей движения несколько шагов подряд.' },
  { id: 'roll', hint: 'Нажми пробел на суше. Клавиша движения задаёт направление переката.' },
  {
    id: 'strike',
    object: TARGET,
    height: 16,
    hint: 'Подойди ближе и повернись к круглой мишени. Нажми F или кликни левой кнопкой мыши. Достаточно одного попадания.',
  },
  {
    id: 'cover',
    object: BUSH,
    height: 12,
    hint: 'Отпусти Shift и войди в отмеченный куст. Появится надпись «В укрытии».',
  },
  {
    id: 'chest',
    object: CHEST,
    height: 7,
    hint: 'Ищи золотое мерцание у сундука. Подойди к нему и нажми R, чтобы забрать монеты.',
  },
];

const guidePanel = document.getElementById('level-guide');
const hintLabel = document.getElementById('level-hint');
const wallet = document.getElementById('coin-count');
const deepGithubStone = document.getElementById('deep-github-stone');
const interactPrompt = document.getElementById('interact-prompt');
const interactAction = document.getElementById('interact-action');
const quickActionPrompt = document.getElementById('quick-action-prompt');
const quickAction = document.getElementById('quick-action');
let interactionMessage = '',
  interactionMessageUntil = 0;

function updateWallet() {
  wallet.hidden = inventory.coin === 0;
  wallet.querySelector('output').value = inventory.coin;
  deepGithubStone.hidden = !inventory.deepGithubStone;
}
updateWallet();

function completeLesson(id) {
  if (!currentLevel.onboarding || lessonsDone.has(id)) return false;
  lessonsDone.add(id);
  saveProgress();
  return true;
}

function isOnboardingComplete() {
  return currentLevel.onboarding && lessons.every((lesson) => lessonsDone.has(lesson.id));
}

function updateLesson(dx, dy) {
  if (!currentLevel.onboarding || edit) return;
  if (
    !lessonsDone.has('camp') &&
    map.objects.some((o) => o.t === CAMPFIRE && Math.hypot(o.x - hero.x, o.y - hero.y) < 9)
  )
    completeLesson('camp');
  if (!lessonsDone.has('run') && hero.run > 0.5) {
    runDistance += Math.hypot(dx, dy);
    if (runDistance >= 4.5) completeLesson('run');
  }
  if (hero.action === 'roll' && hero.actionTime > 0.27) completeLesson('roll');
  if (hero.concealed) completeLesson('cover');
}

function activeLesson() {
  if (!currentLevel.onboarding) return;
  return lessons.find(
    (lesson) =>
      !lessonsDone.has(lesson.id) &&
      (!lesson.object ||
        map.objects.some(
          (o) =>
            o.t === lesson.object &&
            (o.t !== CHEST || !chestIsOpen(o)) &&
            (o.t !== TARGET || targetState(o).hp)
        ))
  );
}

function updateLevelHUD(t, lesson) {
  const helpOpen = helpDialog.open;
  const complete = isOnboardingComplete();
  guidePanel.hidden = !currentLevel.onboarding || edit || helpOpen || transitionInProgress;
  const chest = nearbyChest(hero.x, hero.y),
    well = nearbyWell(hero.x, hero.y),
    forgeDoor = nearbyForgeDoor(hero.x, hero.y),
    towerDoor = nearbyTowerDoor(hero.x, hero.y),
    smith = nearbySmith(hero.x, hero.y),
    grandma = nearbyGrandma(hero.x, hero.y);
  const roofResonator = nearbyTowerResonator(hero.x, hero.y),
    roofExit = nearbyTowerRoofExit(hero.x, hero.y);
  interactPrompt.hidden =
    edit ||
    helpOpen ||
    transitionInProgress ||
    (!chest &&
      !well &&
      !forgeDoor &&
      !towerDoor &&
      !smith &&
      !grandma &&
      !roofResonator &&
      !roofExit);
  if (!interactPrompt.hidden) {
    interactAction.textContent =
      t < interactionMessageUntil
        ? interactionMessage
        : chest
          ? 'Открыть сундук'
          : well
            ? 'Осмотреть колодец'
            : grandma
              ? 'Поговорить с бабушкой'
              : smith
                ? 'Поговорить с кузнецом'
                : forgeDoor
                  ? 'Войти в кузню'
                  : towerDoor
                    ? 'Войти на крышу'
                    : roofResonator
                      ? 'Осмотреть резонатор'
                      : 'Спуститься по лестнице';
    if (t >= interactionMessageUntil) interactionMessage = '';
  }
  quickActionPrompt.hidden =
    edit ||
    helpOpen ||
    transitionInProgress ||
    t < interactionMessageUntil ||
    (!grandma && !(currentArea === TOWER_ROOF_AREA && roofResonator));
  if (!quickActionPrompt.hidden) {
    quickAction.textContent = grandma
      ? 'Купить «Глубинный гитхаб»'
      : towerResonatorUpgraded
        ? 'Резонатор усилен'
        : 'Усилить резонатор камнем';
  }
  if (shownLesson !== lesson || shownCompleted !== complete) {
    hintLabel.textContent = complete ? 'Обучение завершено. Продолжить — F' : (lesson?.hint ?? '');
    shownLesson = lesson;
    shownCompleted = complete;
  }
}

function startSceneTransition(changeScene) {
  if (transitionInProgress) return true;
  transitionInProgress = true;
  const screen = document.getElementById('level-transition');
  screen.hidden = false;
  screen.classList.remove('is-visible');
  screen.offsetHeight;
  const handleTransitionEnd = (event) => {
    if (event.target !== screen || event.propertyName !== 'opacity') return;
    if (screen.classList.contains('is-visible')) {
      changeScene();
      requestAnimationFrame(() => screen.classList.remove('is-visible'));
    } else {
      screen.hidden = true;
      transitionInProgress = false;
      screen.removeEventListener('transitionend', handleTransitionEnd);
    }
  };
  screen.addEventListener('transitionend', handleTransitionEnd);
  requestAnimationFrame(() => screen.classList.add('is-visible'));
  return true;
}

function startNextLevelTransition() {
  if (currentLevel.id !== FIRST_LEVEL.id || !isOnboardingComplete()) return false;
  return startSceneTransition(() => loadLevel(SECOND_LEVEL));
}

function startNewGame() {
  return startSceneTransition(() => {
    openedChests.clear();
    lessonsDone.clear();
    for (const key of Object.keys(inventory)) delete inventory[key];
    inventory.coin = 0;
    inventory.deepGithubStone = 0;
    towerRoofLoreIndex = 0;
    grandmaLoreIndex = 0;
    towerResonatorUpgraded = false;
    towerResonatorUpgradeFlashUntil = 0;
    wellThoughtIndex = 0;
    chestSerial = 0;
    runDistance = 0;
    shownLesson = undefined;
    shownCompleted = false;
    interactionMessage = '';
    interactionMessageUntil = 0;
    towerRoofReturn = { ...SECOND_LEVEL.spawn };
    writeLevelSave('tower-roof-return', towerRoofReturn);
    for (const level of LEVELS)
      writeLevelSave(`progress:${level.id}`, {
        opened: [],
        lessons: [],
        inventory: { coin: 0, deepGithubStone: 0 },
        towerLoreIndex: 0,
        grandmaLoreIndex: 0,
        towerResonatorUpgraded: false,
      });
    writeLevelSave('inventory', inventory);
    loadLevel(FIRST_LEVEL);
  });
}

function startTowerRoofEntry() {
  if (currentLevel.id !== SECOND_LEVEL.id || currentArea !== currentLevel) return false;
  towerRoofReturn = { x: hero.x, y: hero.y, face: hero.face };
  writeLevelSave('tower-roof-return', towerRoofReturn);
  return startSceneTransition(() => loadArea(TOWER_ROOF_AREA));
}

function startTowerRoofExit() {
  if (currentArea !== TOWER_ROOF_AREA) return false;
  return startSceneTransition(() => loadArea(currentLevel, towerRoofReturn));
}

function drawLessonMarker(t, tile, lesson) {
  if (edit || !lesson?.object) return;
  const object = map.objects.find(
    (o) =>
      o.t === lesson.object &&
      (o.t !== TARGET || targetState(o).hp) &&
      (o.t !== CHEST || !chestIsOpen(o))
  );
  if (!object) return;
  const x = object.x * tile,
    y = (object.y - lesson.height + Math.sin(t * 3) * 0.35) * tile;
  g.save();
  g.strokeStyle = '#a5dcd5';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(x - tile * 0.43, y);
  g.lineTo(x, y + tile * 0.43);
  g.lineTo(x + tile * 0.43, y);
  g.stroke();
  g.restore();
}

let butterflyArt;
function makeButterflyArt(tile) {
  const size = tile * 3;
  return Array.from({ length: 5 }, (_, frame) => {
    const canvas = makeLayer(size, size),
      context = canvas.getContext('2d');
    const x = size / 2,
      y = size / 2,
      wing = tile * (0.28 + frame * 0.105);
    const haze = context.createRadialGradient(x, y, 0, x, y, tile * 1.05);
    haze.addColorStop(0, 'rgba(104,201,255,.36)');
    haze.addColorStop(0.38, 'rgba(62,161,248,.18)');
    haze.addColorStop(1, 'rgba(64,163,248,0)');
    context.fillStyle = haze;
    context.fillRect(0, 0, size, size);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = 'bold ' + tile * 1.04 + 'px monospace';
    context.fillStyle = '#a3e4ff';
    context.fillText(frame < 2 ? '(' : '\\', x - wing, y - tile * 0.25);
    context.fillText(frame < 2 ? ')' : '/', x + wing, y - tile * 0.25);
    context.font = 'bold ' + tile * 0.71 + 'px monospace';
    context.fillStyle = '#72bcef';
    context.fillText('/', x - wing * 0.72, y + tile * 0.24);
    context.fillText('\\', x + wing * 0.72, y + tile * 0.24);
    context.fillStyle = '#e2f8ff';
    context.fillText('|', x, y);
    return canvas;
  });
}

function drawButterflies(t, tile) {
  if (butterflyArt?.tile !== tile) butterflyArt = { tile, frames: makeButterflyArt(tile) };
  const { frames } = butterflyArt;
  for (const [group, patch] of currentArea.butterflies.entries())
    for (let i = 0; i < patch.count; i++) {
      const seed = group * 19 + i;
      const phase = t * (0.72 + rnd(seed, 4) * 0.43) + rnd(seed, 5) * Math.PI * 2;
      const x =
        (patch.x +
          (rnd(seed, 9) - 0.5) * 12 +
          Math.sin(phase) * 2.5 +
          Math.cos(phase * 0.47) * 1.5) *
        tile;
      const y = (patch.y + (rnd(seed, 17) - 0.5) * 5 + Math.cos(phase * 0.76) * 1.6 - 2) * tile;
      const flap = Math.abs(Math.sin(t * (10 + rnd(seed, 43) * 5) + seed));
      const image = frames[Math.round(flap * (frames.length - 1))];
      const size = image.width * (0.72 + rnd(seed, 27) * 0.35);
      g.drawImage(image, x - size / 2, y - size / 2, size, size);
    }
}
