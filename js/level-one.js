const FIRST_LEVEL={
 id:'shore-camp',
 title:'Уровень 1 · Лагерь у воды',
 onboarding:true,
 spawn:{x:43,y:43,face:Math.PI/2},
 clearing:{x:81,y:42,rx:54,ry:16},
 objects:[
  {t:1,x:17,y:50,treeType:0,seed:5511,scale:1.13},
  {t:1,x:34,y:34,treeType:1,seed:6619,scale:.98},
  {t:1,x:49,y:35,treeType:2,seed:7421,scale:.87},
  {t:1,x:87,y:31,treeType:0,seed:7713,scale:.87},
  {t:1,x:118,y:33,treeType:1,seed:8312,scale:.99},
  {t:1,x:136,y:50,treeType:2,seed:7723,scale:1.03},
  {t:2,x:31,y:51,rockType:0,seed:1103,scale:.57},
  {t:2,x:54,y:55,rockType:1,seed:2207,scale:.46},
  {t:2,x:97,y:53,rockType:2,seed:3301,scale:.53},
  {t:2,x:126,y:50,rockType:3,seed:4409,scale:.57},
  {t:TENT,x:64,y:32},
  {t:CAMPFIRE,x:62,y:46},
  {t:LOGS,x:69,y:38},
  {t:TORCH,x:77,y:36},
  {t:TARGET,x:88,y:41},
  {t:BUSH,x:101,y:42},
  {t:BUSH,x:111,y:35},
  {t:CHEST,x:119,y:43,id:'camp-chest',loot:[{item:'coin',amount:12}]}
 ],
 butterflies:[
  {x:54,y:43,count:3},{x:71,y:50,count:3},{x:99,y:49,count:3},{x:119,y:45,count:2}
 ]
};

const currentLevel=FIRST_LEVEL;
const levelMapKey='map:'+currentLevel.id;
const levelProgressKey='progress:'+currentLevel.id;

function readLevelSave(key){
 try{return JSON.parse(localStorage.getItem(key))}catch(e){return null}
}

function writeLevelSave(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}catch(e){}
}

const savedLevel=readLevelSave(levelMapKey);
const defaultWater=[];
for(let x=0;x<W;x++){
 const bank=Math.round(53+Math.sin(x*.078)*3+Math.sin(x*.25)*1.2);
 for(let y=bank;y<H;y++)defaultWater.push(x+','+y);
}
const map={
 objects:Array.isArray(savedLevel?.objects)?savedLevel.objects.filter(o=>o&&Object.hasOwn(TYPES,o.t)):
  currentLevel.objects.map(object=>({...object})),
 water:Array.isArray(savedLevel?.water)?savedLevel.water:defaultWater
};
const water=new Set(map.water);
const save=()=>writeLevelSave(levelMapKey,{objects:map.objects,water:[...water]});

const initialHero={...currentLevel.spawn,phase:0,amp:0,grassImpulse:0,run:0,action:null,actionTime:0,concealed:false,concealment:0};
const hero={...initialHero};
const savedProgress=readLevelSave(levelProgressKey);
const openedChests=new Set(Array.isArray(savedProgress?.opened)?savedProgress.opened:[]);
const lessonsDone=new Set(Array.isArray(savedProgress?.lessons)?savedProgress.lessons:[]);
const inventory={coin:Math.max(0,Number(savedProgress?.inventory?.coin)||0)};
let chestSerial=0,runDistance=0,guideFinishAt=-Infinity,shownLesson;

function saveProgress(){
 writeLevelSave(levelProgressKey,{opened:[...openedChests],lessons:[...lessonsDone],inventory});
}

function resetLevelProgress(){
 openedChests.clear();
 lessonsDone.clear();
 for(const item of Object.keys(inventory))delete inventory[item];
 inventory.coin=0;
 runDistance=0;
 guideFinishAt=-Infinity;
 shownLesson=undefined;
 saveProgress();
 updateWallet();
}

function newChestId(){
 let id;
 do{id='chest-'+(++chestSerial)}while(openedChests.has(id)||map.objects.some(o=>o.t===CHEST&&o.id===id));
 return id;
}

function chestIsOpen(object){
 return openedChests.has(object.id);
}

function nearbyChest(x,y){
 let chosen=null,best=1;
 for(const object of map.objects){
  if(object.t!==CHEST||chestIsOpen(object))continue;
  const distance=((object.x-x)/6.7)**2+((object.y-y)/4.5)**2;
  if(distance<best){best=distance;chosen=object}
 }
 return chosen;
}

function openNearbyChest(){
 if(edit)return false;
 const chest=nearbyChest(hero.x,hero.y);
 if(!chest)return false;
 for(const {item,amount} of chest.loot){
  inventory[item]=(inventory[item]??0)+amount;
 }
 openedChests.add(chest.id);
 if(!completeLesson('chest'))saveProgress();
 updateWallet();
 return true;
}

const lessons=[
 {id:'camp',object:CAMPFIRE,height:6,
  hint:'Подойди к костру по траве вдоль берега. Двигайся на WASD или стрелками, ориентируйся по стрелке.'},
 {id:'run',
  hint:'Удерживай Shift вместе с клавишей движения несколько шагов подряд.'},
 {id:'roll',
  hint:'Нажми пробел на суше. Клавиша движения задаёт направление переката.'},
 {id:'strike',object:TARGET,height:16,
  hint:'Подойди ближе и повернись к круглой мишени. Нажми F или кликни левой кнопкой мыши. Достаточно одного попадания.'},
 {id:'cover',object:BUSH,height:12,
  hint:'Отпусти Shift и войди в отмеченный куст. Появится надпись «В укрытии».'},
 {id:'chest',object:CHEST,height:7,
  hint:'Ищи золотое мерцание у сундука. Подойди к нему и нажми R, чтобы забрать монеты.'}
];

const guidePanel=document.getElementById('level-guide');
const hintLabel=document.getElementById('level-hint');
const wallet=document.getElementById('coin-count');
const interactPrompt=document.getElementById('interact-prompt');

function updateWallet(){
 wallet.hidden=inventory.coin===0;
 wallet.querySelector('output').value=inventory.coin;
}
updateWallet();

function completeLesson(id){
 if(!currentLevel.onboarding||lessonsDone.has(id))return false;
 lessonsDone.add(id);
 if(lessons.every(lesson=>lessonsDone.has(lesson.id)))guideFinishAt=time+5;
 saveProgress();
 return true;
}

function updateLesson(dx,dy){
 if(!currentLevel.onboarding||edit)return;
 if(!lessonsDone.has('camp')&&map.objects.some(o=>o.t===CAMPFIRE&&Math.hypot(o.x-hero.x,o.y-hero.y)<9))completeLesson('camp');
 if(!lessonsDone.has('run')&&hero.run>.5){
  runDistance+=Math.hypot(dx,dy);
  if(runDistance>=4.5)completeLesson('run');
 }
 if(hero.action==='roll'&&hero.actionTime>.27)completeLesson('roll');
 if(hero.concealed)completeLesson('cover');
}

function activeLesson(){
 if(!currentLevel.onboarding)return;
 return lessons.find(lesson=>!lessonsDone.has(lesson.id)&&
  (!lesson.object||map.objects.some(o=>o.t===lesson.object&&
   (o.t!==CHEST||!chestIsOpen(o))&&(o.t!==TARGET||targetState(o).hp))));
}

function updateLevelHUD(t,lesson){
 const helpOpen=helpDialog.open;
 guidePanel.hidden=!currentLevel.onboarding||edit||helpOpen||(!lesson&&t>guideFinishAt);
 interactPrompt.hidden=!currentLevel.onboarding||edit||helpOpen||!nearbyChest(hero.x,hero.y);
 if(shownLesson!==lesson){
  hintLabel.textContent=lesson?.hint??'';
  shownLesson=lesson;
 }
}

function drawLessonMarker(t,tile,lesson){
 if(edit||!lesson?.object)return;
 const object=map.objects.find(o=>o.t===lesson.object&&
  (o.t!==TARGET||targetState(o).hp)&&(o.t!==CHEST||!chestIsOpen(o)));
 if(!object)return;
 const x=object.x*tile,y=(object.y-lesson.height+Math.sin(t*3)*.35)*tile;
 g.save();
 g.strokeStyle='#a5dcd5';
 g.lineWidth=1.1;
 g.beginPath();
 g.moveTo(x-tile*.43,y);
 g.lineTo(x,y+tile*.43);
 g.lineTo(x+tile*.43,y);
 g.stroke();
 g.restore();
}

let butterflyArt;
function makeButterflyArt(tile){
 const size=tile*3;
 return Array.from({length:5},(_,frame)=>{
  const canvas=makeLayer(size,size),context=canvas.getContext('2d');
  const x=size/2,y=size/2,wing=tile*(.28+frame*.105);
  const haze=context.createRadialGradient(x,y,0,x,y,tile*1.05);
  haze.addColorStop(0,'rgba(104,201,255,.36)');
  haze.addColorStop(.38,'rgba(62,161,248,.18)');
  haze.addColorStop(1,'rgba(64,163,248,0)');
  context.fillStyle=haze;
  context.fillRect(0,0,size,size);
  context.textAlign='center';
  context.textBaseline='middle';
  context.font='bold '+tile*1.04+'px monospace';
  context.fillStyle='#a3e4ff';
  context.fillText(frame<2?'(':'\\',x-wing,y-tile*.25);
  context.fillText(frame<2?')':'/',x+wing,y-tile*.25);
  context.font='bold '+tile*.71+'px monospace';
  context.fillStyle='#72bcef';
  context.fillText('/',x-wing*.72,y+tile*.24);
  context.fillText('\\',x+wing*.72,y+tile*.24);
  context.fillStyle='#e2f8ff';
  context.fillText('|',x,y);
  return canvas;
 });
}

function drawButterflies(t,tile){
 if(butterflyArt?.tile!==tile)butterflyArt={tile,frames:makeButterflyArt(tile)};
 const {frames}=butterflyArt;
 for(const [group,patch] of currentLevel.butterflies.entries())for(let i=0;i<patch.count;i++){
  const seed=group*19+i;
  const phase=t*(.72+rnd(seed,4)*.43)+rnd(seed,5)*Math.PI*2;
  const x=(patch.x+(rnd(seed,9)-.5)*12+Math.sin(phase)*2.5+Math.cos(phase*.47)*1.5)*tile;
  const y=(patch.y+(rnd(seed,17)-.5)*5+Math.cos(phase*.76)*1.6-2)*tile;
  const flap=Math.abs(Math.sin(t*(10+rnd(seed,43)*5)+seed));
  const image=frames[Math.round(flap*(frames.length-1))];
  const size=image.width*(.72+rnd(seed,27)*.35);
  g.drawImage(image,x-size/2,y-size/2,size,size);
 }
}
