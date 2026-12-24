const EDITOR_CATEGORIES = [
  { id: 'plants', label: 'Растения' },
  { id: 'rocks', label: 'Камни' },
  { id: 'buildings', label: 'Постройки' },
  { id: 'terrain', label: 'Ландшафт' },
  { id: 'camp', label: 'Лагерь' },
  { id: 'village', label: 'Деревня' },
];
const EDITOR_CATALOG = [
  [1, { name: 'Дуб', category: 'plants', type: 1, treeType: 0, description: 'Широкая крона' }],
  [
    10,
    {
      name: 'Берёза',
      category: 'plants',
      type: 1,
      treeType: 1,
      description: 'Светлый ствол, редкая листва',
    },
  ],
  [
    11,
    { name: 'Ель', category: 'plants', type: 1, treeType: 2, description: 'Хвойная крона ярусами' },
  ],
  [
    4,
    { name: 'Густой куст', category: 'plants', type: BUSH, description: 'Укрытие для персонажа' },
  ],
  [2, { name: 'Камень', category: 'rocks', type: 2 }],
  [6, { name: 'Скальный выступ', category: 'rocks', type: 2, rockType: 0 }],
  [7, { name: 'Пластовая порода', category: 'rocks', type: 2, rockType: 1 }],
  [8, { name: 'Гранёный валун', category: 'rocks', type: 2, rockType: 2 }],
  [9, { name: 'Выветренный валун', category: 'rocks', type: 2, rockType: 3 }],
  [
    3,
    {
      name: 'Сруб',
      category: 'buildings',
      type: 3,
      houseType: 0,
      description: 'Бревенчатые стены и низкая крыша',
    },
  ],
  [
    12,
    {
      name: 'Каменный дом',
      category: 'buildings',
      type: 3,
      houseType: 1,
      description: 'Кладка и сланцевая крыша',
    },
  ],
  [
    13,
    {
      name: 'Фахверковый дом',
      category: 'buildings',
      type: 3,
      houseType: 2,
      description: 'Два этажа и деревянные балки',
    },
  ],
  [5, { name: 'Вода', category: 'terrain' }],
  [14, { name: 'Костёр', category: 'camp', type: CAMPFIRE }],
  [15, { name: 'Брёвна', category: 'camp', type: LOGS }],
  [
    16,
    {
      name: 'Тренировочная мишень',
      category: 'camp',
      type: TARGET,
      description: 'Выдерживает 10 попаданий',
    },
  ],
  [
    17,
    {
      name: 'Палатка',
      category: 'camp',
      type: TENT,
      description: 'Полотняная палатка с растяжками',
    },
  ],
  [
    18,
    {
      name: 'Факел',
      category: 'camp',
      type: TORCH,
      description: 'На высоком шесте с металлической оправой',
    },
  ],
  [19, { name: 'Сундук', category: 'camp', type: CHEST, description: 'Внутри 12 монет' }],
  [
    20,
    {
      name: 'Колодец',
      category: 'village',
      type: WELL,
      description: 'Сердце деревни и источник резонанса',
    },
  ],
  [
    21,
    {
      name: 'Кузня',
      category: 'village',
      type: FORGE,
      description: 'Мастерская с открытым двором и оружейной стойкой',
    },
  ],
  [
    22,
    {
      name: 'Пекарня',
      category: 'village',
      type: BAKERY,
      description: 'Дом под углом, уличная печь и прилавок с хлебом',
    },
  ],
  [
    23,
    {
      name: 'Башня-Маяк',
      category: 'village',
      type: TOWER,
      description: 'Замшелая каменная труба и древние руины',
    },
  ],
  [
    24,
    {
      name: 'Тропинка',
      category: 'terrain',
      type: PATH,
      description: 'Укатывает траву и соединяется с соседними участками',
    },
  ],
  [
    25,
    {
      name: 'Скамейка',
      category: 'village',
      type: BENCH,
      description: 'Деревянная скамья с каменными опорами',
    },
  ],
];
const EDITOR_TOOLS = { 0: { name: 'Ластик' }, ...Object.fromEntries(EDITOR_CATALOG) };

const editorToggle = document.getElementById('ui');
const helpDialog = document.getElementById('game-help');
const editorPanel = document.createElement('section');
editorPanel.id = 'editor-panel';
editorPanel.setAttribute('aria-labelledby', 'editor-title');
editorPanel.hidden = true;
editorPanel.innerHTML =
  '<header class="editor-header"><h2 id="editor-title">Редактор сцены</h2>' +
  '<div class="editor-header-actions">' +
  '<button class="editor-restart" type="button" title="Начать прохождение заново, сохранив правки карты">Перезапуск</button>' +
  '<button class="editor-new-game" type="button" title="Сбросить прогресс и сундуки, начать первый уровень; карта редактора сохранится">Новая игра</button>' +
  '<button class="editor-close" type="button" aria-label="Закрыть редактор">×</button></div></header>' +
  '<div class="editor-filters">' +
  '<input class="editor-search" type="search" aria-label="Поиск по предметам" placeholder="Поиск по предметам" autocomplete="off">' +
  '<div class="editor-categories" role="group" aria-label="Категории"></div></div>' +
  '<div class="editor-catalog" aria-label="Предметы" role="group"></div>' +
  '<footer class="editor-footer"><div class="editor-selection"><span>Выбран инструмент</span>' +
  '<strong class="editor-current" aria-live="polite"></strong></div>' +
  '<button class="editor-eraser" type="button">Ластик <kbd>0</kbd></button></footer>';
document.body.appendChild(editorPanel);

const catalog = editorPanel.querySelector('.editor-catalog');
const search = editorPanel.querySelector('.editor-search');
const categoryBar = editorPanel.querySelector('.editor-categories');
const currentTool = editorPanel.querySelector('.editor-current');
const eraser = editorPanel.querySelector('.editor-eraser');
const closeEditor = editorPanel.querySelector('.editor-close');
const cards = new Map(),
  categoryButtons = new Map();
let category = 'plants';

function normalizeSearch(value) {
  return value.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
}

function makeThumbnail(id) {
  const definition = EDITOR_TOOLS[id];
  if (!definition.type) {
    const waterIcon = document.createElement('span');
    waterIcon.className = 'editor-water-icon';
    waterIcon.textContent = '≈';
    waterIcon.setAttribute('aria-hidden', 'true');
    return waterIcon;
  }
  const thumb = makeLayer(72, 72);
  thumb.setAttribute('aria-hidden', 'true');
  const context = thumb.getContext('2d');
  const tile = 5,
    point = { x: 75, y: 53 };
  const object = objectAt(point, id);
  const { canvas } = paintObjects(tile, [object]);
  if (object.t === CAMPFIRE || object.t === TORCH)
    paintPropFlame(canvas.getContext('2d'), object, tile, 0.42);
  if (object.t === FORGE) paintForgeCanopy(canvas.getContext('2d'), object, tile, 0.95, 0.42);
  let width = 24,
    height = 18;
  if (object.t === CAMPFIRE || object.t === LOGS || object.t === TARGET) {
    width = 13;
    height = 13;
  }
  if (object.t === TARGET) height = 16;
  if (object.t === TORCH) {
    width = 9;
    height = 25;
  }
  if (object.t === CHEST) {
    width = 13;
    height = 9;
  }
  if (object.t === PATH) {
    width = 9;
    height = 6;
  }
  if (object.t === BENCH) {
    width = 13;
    height = 13;
  }
  if (object.t === WELL) {
    width = 16;
    height = 13;
  }
  if (object.t === FORGE) {
    width = 68;
    height = 42;
  }
  if (object.t === BAKERY) {
    width = 54;
    height = 52;
  }
  if (object.t === TOWER) {
    width = 58;
    height = 52;
  }
  if (object.t === 1) {
    const shape = treeShape(object);
    width = Math.max(shape.radius * 2 + 2, shape.height + 3);
    height = shape.height + 3;
  }
  let center = point.x - (object.t === FORGE ? 1 : 0) + (object.t === BAKERY ? 5 : 0);
  if (object.t === 3) {
    const shape = houseShape(object);
    width = (shape.maxX - shape.minX) * shape.scale + 2;
    height = shape.maxY * shape.scale + 2;
    center += ((shape.maxX + shape.minX) * shape.scale) / 2;
  }
  const scale = Math.min(62 / width, 62 / height);
  const destWidth = width * scale,
    destHeight = height * scale;
  context.drawImage(
    canvas,
    (center - width / 2) * tile,
    (point.y - height + 2) * tile,
    width * tile,
    height * tile,
    (72 - destWidth) / 2,
    (72 - destHeight) / 2,
    destWidth,
    destHeight
  );
  return thumb;
}

function toolCard(id) {
  if (cards.has(id)) return cards.get(id);
  const definition = EDITOR_TOOLS[id];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'editor-tool';
  const label = document.createElement('span');
  label.className = 'editor-tool-label';
  const name = document.createElement('strong');
  name.textContent = definition.name;
  label.append(name);
  if (definition.description) {
    const description = document.createElement('span');
    description.textContent = definition.description;
    label.append(description);
  }
  button.append(makeThumbnail(id), label);
  if (id < 10) {
    const shortcut = document.createElement('kbd');
    shortcut.textContent = id;
    button.append(shortcut);
    button.setAttribute('aria-keyshortcuts', id);
  }
  button.addEventListener('click', () => selectTool(id, false));
  cards.set(id, button);
  return button;
}

function updateEditorSelection() {
  eraser.setAttribute('aria-pressed', String(tool === 0));
  currentTool.textContent = EDITOR_TOOLS[tool].name;
  for (const [id, button] of cards) button.setAttribute('aria-pressed', String(id === tool));
}

function showCatalog() {
  const query = normalizeSearch(search.value);
  const words = query.split(/\s+/);
  const results = EDITOR_CATALOG.filter(([, definition]) => {
    if (!query) return definition.category === category;
    const group = EDITOR_CATEGORIES.find((group) => group.id === definition.category);
    const text = normalizeSearch(
      definition.name + ' ' + group.label + ' ' + (definition.description ?? '')
    );
    return words.every((word) => text.includes(word));
  });
  catalog.replaceChildren(...results.map(([id]) => toolCard(id)));
  if (!results.length) {
    const empty = document.createElement('p');
    empty.className = 'editor-empty';
    empty.textContent = 'Ничего не найдено';
    catalog.append(empty);
  }
  catalog.scrollTop = 0;
  for (const [id, button] of categoryButtons)
    button.setAttribute('aria-pressed', String(!query && id === category));
  updateEditorSelection();
}

for (const group of EDITOR_CATEGORIES) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = group.label;
  button.addEventListener('click', () => {
    category = group.id;
    search.value = '';
    showCatalog();
  });
  categoryBar.append(button);
  categoryButtons.set(group.id, button);
}

function selectTool(id, reveal) {
  tool = id;
  if (reveal && edit && EDITOR_TOOLS[id].category) {
    category = EDITOR_TOOLS[id].category;
    search.value = '';
    showCatalog();
  } else updateEditorSelection();
}

function setEditor(open) {
  edit = open;
  editorPanel.hidden = !open;
  editorToggle.setAttribute('aria-expanded', String(open));
  if (open) {
    showCatalog();
    closeEditor.focus({ preventScroll: true });
  } else cv.focus({ preventScroll: true });
}

editorToggle.addEventListener('click', () => {
  helpDialog.close();
  setEditor(!edit);
});
closeEditor.addEventListener('click', () => setEditor(false));
editorPanel.querySelector('.editor-restart').addEventListener('click', () => {
  restartLevel();
  setEditor(false);
});
editorPanel.querySelector('.editor-new-game').addEventListener('click', () => {
  startNewGame();
  setEditor(false);
});
eraser.addEventListener('click', () => selectTool(0, false));
search.addEventListener('input', showCatalog);

addEventListener('keydown', (e) => {
  if (e.code === 'KeyI' && e.target !== search && !e.altKey && !e.ctrlKey && !e.metaKey) {
    if (!e.repeat) {
      if (helpDialog.open) helpDialog.close();
      else {
        held.clear();
        requestedAction = null;
        helpDialog.showModal();
      }
    }
    e.preventDefault();
    return;
  }
  if (helpDialog.open) return;
  if (e.code === 'Escape' && edit) {
    if (e.target === search && search.value) {
      search.value = '';
      showCatalog();
    } else setEditor(false);
    e.preventDefault();
    return;
  }
  if (e.target === search || e.altKey || e.ctrlKey || e.metaKey) return;
  if (!edit && e.code === 'KeyF' && startNextLevelTransition()) {
    e.preventDefault();
    return;
  }
  if (e.code === 'KeyE' && !e.repeat) {
    setEditor(!edit);
    e.preventDefault();
  } else if (!edit && e.code === 'KeyR') {
    if (!e.repeat) interactNearby();
    e.preventDefault();
  } else if (!edit && e.code === 'KeyQ') {
    if (!e.repeat) quickActionNearby();
    e.preventDefault();
  } else if (
    !edit &&
    (e.code === 'KeyF' || (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)))
  ) {
    if (!e.repeat) requestedAction = e.code === 'Space' ? 'roll' : 'strike';
    e.preventDefault();
  } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    held.add(e.code);
  } else if (/^[0-9]$/.test(e.key)) {
    selectTool(+e.key, true);
    e.preventDefault();
  } else if (/^(Arrow|Key[WASD])/.test(e.code)) {
    if (e.code.startsWith('Arrow') && editorPanel.contains(e.target)) return;
    held.add(e.code);
    e.preventDefault();
  }
});
addEventListener('keyup', (e) => held.delete(e.code));
addEventListener('blur', () => {
  held.clear();
  requestedAction = null;
});

const cell = () => ({ x: Math.floor(mouse.x / CW + cam.x), y: Math.floor(mouse.y / CH + cam.y) });
const track = (e) => {
  const rect = cv.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * cv.width;
  mouse.y = ((e.clientY - rect.top) / rect.height) * cv.height;
  mouse.onCanvas = true;
};

function objectAt(point, id) {
  const { type, treeType, rockType, houseType } = EDITOR_TOOLS[id];
  const { x, y } = point;
  const seed = ((x * 73856093) ^ (y * 19349663)) & 0xfffffff;
  if (treeType != null)
    return { t: type, x, y, treeType, seed, scale: 0.92 + rnd(seed, 28) * 0.24 };
  if (rockType != null)
    return { t: type, x, y, procedural: true, rockType, seed, scale: 0.72 + ((x + y) % 5) * 0.08 };
  if (houseType != null) return { t: type, x, y, houseType, seed };
  if (type === PATH) return { t: type, x, y, seed };
  if (type === CHEST) return { t: type, x, y, loot: [{ item: 'coin', amount: 12 }] };
  return { t: type, x, y };
}

function objectContains(object, point) {
  if (object.t === 1) return treeContains(object, point);
  if (object.t === 3) return houseContains(object, point);
  if (object.t === TOWER) {
    const dx = point.x - object.x,
      up = object.y - point.y;
    return Boolean(towerPixel(dx, up, rnd(point.x * 29, point.y * 43)));
  }
  if (object.t === BAKERY)
    return bakeryCells().some((c) => object.x + c.dx === point.x && object.y + c.dy === point.y);
  const dy = object.y - point.y,
    dx = point.x - object.x;
  if (object.t === PATH) return Math.hypot(dx / 2.9, (dy - 0.05) / 1.55) <= 1.08;
  if (object.t === 2) {
    const dimensions = rockDimensions(object);
    if (dy < 0 || dy >= dimensions.height) return false;
    const { left, right } = rockRow(object, dimensions, dy);
    return dx >= left && dx <= right;
  }
  const type = TYPES[object.t];
  return Math.abs(dx) <= type.rx * type.size && dy >= 0 && dy < type.h * type.size;
}

cv.addEventListener('pointermove', track);
cv.addEventListener('pointerleave', () => {
  mouse.onCanvas = false;
});
cv.addEventListener('click', (e) => {
  if (!edit) {
    if (e.button === 0) {
      cv.focus({ preventScroll: true });
      requestedAction = 'strike';
    }
    return;
  }
  track(e);
  cv.focus({ preventScroll: true });
  const point = cell();
  if (point.x < 0 || point.x >= W || point.y < 0 || point.y >= H) return;
  if (tool === 5) {
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -6; dx <= 6; dx++) {
        const x = point.x + dx,
          y = point.y + dy;
        if (x >= 0 && x < W && y >= 0 && y < H && (dx / 6) ** 2 + (dy / 3) ** 2 <= 1)
          water.add(x + ',' + y);
      }
  } else if (tool === 0) {
    map.objects = map.objects.filter((object) => !objectContains(object, point));
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -6; dx <= 6; dx++) water.delete(point.x + dx + ',' + (point.y + dy));
  } else {
    const object = objectAt(point, tool);
    if (object.t === CHEST) object.id = newChestId();
    map.objects.push(object);
  }
  invalidateScenery();
  save();
});

requestAnimationFrame(loop);
