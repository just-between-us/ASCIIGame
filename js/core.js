// ================= ЭКРАН И МИР =================
const W=150,H=84;                 // размер мира в клетках
const CW=10.5,CH=13.5;            // клетка мира на экране, px
const VW=100,VH=56;               // сколько клеток видно
const cv=document.getElementById('c'),g=cv.getContext('2d');
const dpr=window.devicePixelRatio||1;   // чтобы мелкие символы не мылились
cv.width=VW*CW*dpr;cv.height=VH*CH*dpr;cv.style.width=VW*CW+'px';
g.scale(dpr,dpr);g.textBaseline='top';

const rnd=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// объекты: полуширина, высота, увеличение, ширина препятствия, форма, символы, цвет
const TYPES={
 1:{name:'дерево',rx:6,h:14,size:2,  block:3, chars:'&%@#',col:[70,150,80],shape:(dx,dy)=>dy<3?Math.abs(dx)<2:(dx/6)**2+((dy-8)/6)**2<1},
 2:{name:'камень',rx:5,h:7,size:1.3,block:6,chars:'#W8M',col:[94,101,91],shape:(dx,dy)=>(dx/5.5)**2+((dy-3)/4)**2<1},
 3:{name:'дом',   rx:8,h:12,size:2.2,block:18,chars:'=H|#',col:[170,125,80],shape:(dx,dy)=>dy<7?!(Math.abs(dx)<2&&dy<5):Math.abs(dx)<=8-(dy-7)*1.7},
 4:{name:'куст',  rx:3,h:4, size:1.3,block:3, chars:'*%&',col:[90,185,90],shape:(dx,dy)=>(dx/3.5)**2+((dy-1)/2.8)**2<1}
};

const defaultMap={
 objects:[
  {t:2,x:38,y:43,procedural:true,rockType:0,seed:1103,scale:.92},
  {t:2,x:57,y:49,procedural:true,rockType:1,seed:2207,scale:.78},
  {t:2,x:79,y:41,procedural:true,rockType:2,seed:3301,scale:.86},
  {t:2,x:101,y:48,procedural:true,rockType:3,seed:4409,scale:.72},
  {t:1,x:24,y:48,seed:5511,scale:1.18},
  {t:1,x:123,y:45,seed:6619,scale:1.05}
 ],
 water:[]
};
for(let x=0;x<W;x++){const top=Math.round(50+Math.sin(x/14)*4);for(let y=top;y<H;y++)defaultMap.water.push(x+','+y)}
let map=defaultMap;
try{
 const stored=JSON.parse(localStorage.getItem('map'));
 if(stored&&Array.isArray(stored.water)){
   const storedRocks=Array.isArray(stored.objects)?stored.objects.filter(o=>o&&o.t===2):[];
   const defaultTrees=defaultMap.objects.filter(o=>o.t===1);
   map={objects:[...(storedRocks.length?storedRocks:defaultMap.objects.filter(o=>o.t===2)),...defaultTrees],water:stored.water};
 }
}catch(e){}
let water=new Set(map.water);
const save=()=>{map={objects:map.objects,water:[...water]};try{localStorage.setItem('map',JSON.stringify(map))}catch(e){}};

// Детминированная генерация валунов и крупных камней на суше.
function generateProceduralStones(){
 // Основная сцена намеренно очищена и не пересоздаёт объекты.
 return;
 if(map.objects.some(o=>o.procedural))return;
 let attempts=0;
 while(attempts<500&&map.objects.filter(o=>o.procedural).length<14){
  const n=rnd(attempts,73);
  const x=10+(rnd(attempts,149)*130|0);
  const y=14+(rnd(attempts,227)*34|0);
  const tooClose=map.objects.some(o=>Math.hypot(o.x-x,(o.y-y)*.75)<(o.t===2?8:14));
  const nearHero=Math.hypot(hero.x-x,(hero.y-y)*.75)<12;
  if(!water.has(x+','+y)&&!tooClose&&!nearHero){
   map.objects.push({
    t:2,x,y,
    procedural:true,
    seed:(n*1000000|0)+(attempts*977),
    scale:.48+rnd(attempts,811)*.92
   });
  }
  attempts++;
 }
}

const hero={x:80,y:45,face:0.9,phase:0,amp:0,grassImpulse:0};   // face: 0 = лицом к нам, PI/2 = вправо
generateProceduralStones();
const cam={x:0,y:0},held=new Set(),mouse={x:0,y:0};
let edit=false,tool=1;

const buf=[],solid=[],front=[];    // кадр мира; занятые клетки; "глубина" объекта в клетке
const rockMap=new Uint8Array(W*H);
const rockOutline=new Uint8Array(W*H);
const rockOutlineDepth=new Uint16Array(W*H);
const put=(x,y,ch,r,gr,b)=>{if(x>=0&&y>=0&&x<W&&y<H)buf[y*W+x]=[ch,r,gr,b]};
const asciiIndex=(value,length)=>((Math.floor(value)%length)+length)%length;

function drawObject(o,alpha=1){
 const T=TYPES[o.t],k=T.size,rx=Math.round(T.rx*k),h=Math.round(T.h*k);
 if(o.t===2){drawProceduralRock(o,alpha);return}
 if(o.t===1){drawProceduralTree(o,alpha);return}
 for(let dy=0;dy<h;dy++)for(let dx=-rx;dx<=rx;dx++){
  if(!T.shape(dx/k,dy/k))continue;
  const x=o.x+dx,y=o.y-dy,n=rnd(x,y);
  if(x<0||y<0||x>=W||y>=H)continue;
  const light=(0.55+0.5*dy/h-dx/rx*0.2+n*0.2)*alpha;   // свет сверху слева
  put(x,y,T.chars[n*T.chars.length|0],...T.col.map(c=>c*light|0));
  solid[y*W+x]=1;front[y*W+x]=o.y;
 }
}

function drawProceduralTree(o,alpha=1){
 const seed=o.seed??((o.x*73856093^o.y*19349663)&0xfffffff);
 const scale=o.scale??1.45;
 const h=Math.round(21*scale);
 const crownWidth=Math.round(13*scale);

 // Ground shadow: broken ellipse below-right of the trunk.
 for(let dx=-crownWidth;dx<=crownWidth+5;dx++){
  for(let dy=-1;dy<=2;dy++){
   const nx=(dx-4)/(crownWidth*1.15),ny=(dy+.2)/2.2;
   if(nx*nx+ny*ny>1)continue;
   const x=o.x+dx,y=o.y+dy,n=rnd(seed+dx*17,dy*29+seed);
   if(n>.48)put(x,y,n>.78?'.':',',29+n*10,35+n*13,27+n*10);
  }
 }

 // Root flare and lateral roots.
 for(let dx=-5;dx<=5;dx++){
  const flare=4-Math.floor(Math.abs(dx)/2);
  for(let dy=0;dy<flare;dy++){
   const x=o.x+dx,y=o.y-dy,n=rnd(seed+dx*31,dy*43);
   if(y<0||y>=H||x<0||x>=W)continue;
   const left=dx<0;
   const ch=n>.72?(left?'/':'\\'):n>.35?'|':'I';
   put(x,y,ch,left?111:95,left?83:72,left?58:52);
   solid[y*W+x]=1;front[y*W+x]=o.y;
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<7;i++){
   const dx=side*(2+i),dy=1+Math.round(i*.28);
   const x=o.x+dx,y=o.y+dy,n=rnd(seed+i*13,side*71);
   put(x,y,side<0?'/':'\\',76+n*20,65+n*18,48+n*14);
  }
 }

 // Vertical, tapering trunk with bark marks.
 for(let dy=0;dy<h*.58;dy++){
  const up=dy/(h*.58);
  const halfWidth=Math.max(1,Math.round(2.1-(up*.65)));
  for(let dx=-halfWidth;dx<=halfWidth;dx++){
   if(dy>h*.48&&Math.abs(dx)===halfWidth&&rnd(seed+dx*19,dy*47)>.72)continue;
   const x=o.x+dx,y=o.y-dy,n=rnd(seed+x*37,y*23);
   const left=dx<0;
   const edge=Math.abs(dx)>halfWidth*.55;
   let ch=edge?(n>.58?(left?'|':'\\'):left?'[':']'):n>.72?'I':n>.42?'|':'l';
   put(x,y,ch,left?118+n*38:82+n*25,left?91+n*28:68+n*20,left?58+n*18:49+n*15);
   solid[y*W+x]=1;front[y*W+x]=o.y;
  }
 }

 // Main branches extending into canopy.
 for(const side of [-1,1]){
  for(let i=0;i<8;i++){
   const dx=o.x+side*(2+i*.95),dy=o.y-Math.round(h*.34+i*.72);
   put(dx,dy,side<0?'/':'\\',82,74,52);
  }
 }

 // Crown clusters: 3-4 overlapping, stepped masses with internal gaps.
 const clusters=[
  {cx:-.42,cy:.68,rw:.78,rh:.34},
  {cx:.34,cy:.73,rw:.82,rh:.36},
  {cx:.02,cy:.90,rw:.92,rh:.42},
  {cx:-.12,cy:1.06,rw:.62,rh:.28}
 ];
 for(let ci=0;ci<clusters.length;ci++){
  const c=clusters[ci];
  const cx=o.x+Math.round(c.cx*crownWidth*.48);
  const crownTop=o.y-Math.round(h*.72);
  const cy=crownTop-Math.round(c.cy*crownWidth*.20);
  const rw=Math.round(crownWidth*c.rw);
  const rh=Math.round(h*c.rh);
  for(let dy=-rh;dy<=rh;dy++){
   for(let dx=-rw;dx<=rw;dx++){
    const ellipse=(dx/rw)**2+(dy/rh)**2;
    if(ellipse>1)continue;
    const n=rnd(seed+ci*1000+dx*41,dy*53+seed);
    if(n<.11||((Math.abs(dx)<rw*.18)&&ci===2&&n>.38))continue;
    const x=cx+dx,y=cy+dy;
    if(x<0||y<0||x>=W||y>=H)continue;
    const upperLeft=-dx/rw>.15&&dy/rh<-.05;
    const deep=ellipse>.72&&dy>0;
    let ch;
    if(deep)ch=n>.72?'#':n>.45?':':'d';
    else if(upperLeft)ch=n>.72?'8':n>.48?'S':n>.25?'W':'*';
    else ch=n>.72?'M':n>.48?'D':n>.25?'o':'&';
    const r=upperLeft?92+n*48:deep?18+n*12:48+n*28;
    const gr=upperLeft?138+n*52:deep?58+n*20:94+n*38;
    const b=upperLeft?54+n*32:deep?42+n*18:48+n*24;
    put(x,y,ch,r*alpha|0,gr*alpha|0,b*alpha|0);
    solid[y*W+x]=1;front[y*W+x]=Math.min(front[y*W+x]||o.y,o.y);
   }
  }
 }
}

function drawProceduralRock(o,alpha=1){
 const seed=o.seed??((o.x*73856093^o.y*19349663)&0xfffffff);
 const scale=o.scale??1;
 const type=clamp(o.rockType??0,0,3)|0;
 const rx=Math.max(6,Math.round(8.6*scale));
 const h=Math.max(11,Math.round(14*scale));
 const rockCells=new Uint8Array(W*H);

 // Контактная тень под основанием камня.
 for(let dx=-rx-2;dx<=rx+2;dx++){
  const x=o.x+dx,y=o.y+1,n=rnd(seed+dx*19,991);
  if(x<0||y<0||x>=W||y>=H||dx*dx/(rx*rx)>1.16)continue;
  if(n>.28)put(x,y,n>.72?'.':':',18,27,31);
 }

 for(let dy=0;dy<h;dy++){
  const up=dy/(h-1);
  const rowN=rnd(seed,dy*37);
  let width;
  if(type===0){
   const step=dy< h*.28?.63:dy<h*.58?.88:.72;
   width=rx*(step+.10*Math.sin(dy*.71+seed)*.22);
  }else if(type===1){
   width=rx*(.78+.16*Math.sin(dy*.56+seed*.01));
  }else if(type===2){
   width=rx*(.52+.48*Math.pow(up,.72));
  }else{
   width=rx*(.70+.30*Math.sin(up*Math.PI));
  }
  const centerShift=type===0?rx*.16*(up-.35):type===1?rx*.10*Math.sin(up*Math.PI):rx*(rnd(seed,dy*11)-.5)*.12;
  const leftJag=rnd(seed+dy*23,71)-.5;
  const rightJag=rnd(seed+dy*29,83)-.5;
  const leftEdge=Math.floor(centerShift-width+(leftJag*3)+ (type===1&&dy%5===2?2:0));
  const rightEdge=Math.ceil(centerShift+width+(rightJag*3)- (type===1&&dy%5===2?1:0));
  for(let dx=leftEdge;dx<=rightEdge;dx++){
   if(type===0&&dy<h*.18&&dx>rightEdge-2-rnd(seed+dy,dx)*2)continue;
   if(type===2&&((dy===0&&dx>rightEdge-2)||(dy===h-1&&dx<leftEdge+2)))continue;
   const x=o.x+dx,y=o.y-dy,n=rnd(seed+x*31,y*19+seed);
   if(x<0||y<0||x>=W||y>=H)continue;

   const leftLight=clamp(1-(dx+rx*.18)/(rx*1.55),0,1);
   const topLight=clamp(up*1.16-.08,0,1);
   const rightShadow=clamp((dx/rx+.72)/1.72,0,1);
   let light=(.14+.62*topLight+.28*leftLight)*(.93-rightShadow*.18);
   light+=n*.055;
   light=clamp(light,.10,1.18);

   const crackA=-rx*.18+Math.sin(dy*.57+seed)*rx*.12;
   const crackB=rx*.30+Math.sin(dy*.43+seed*.03)*rx*.08;
   const crack=(Math.abs(dx-crackA-Math.sin(dy*.48)*1.2)<.34&&dy>h*.18&&dy<h*.86)
    ||(Math.abs(dx-crackB-dy*.10)<.26&&dy>h*.38&&dy<h*.78);
   const rift=(type===0&&((dy>h*.30&&dy<h*.35)||(dy>h*.62&&dy<h*.67))&&Math.abs(dx)<width*.78)
    ||(type===1&&dy%5===2&&Math.abs(dx)<width*.88)
    ||(type===2&&Math.abs(dx+rx*.08-dy*.16)<.22&&dy>h*.27);

   let ch;
   if(crack||rift){
    ch=(up>.43&&n>.82?'@':'#');
   }else if(up>.68&&dx/rx<.08){
    const bright=['w','s','8','$','S','0','B'];
    ch=bright[asciiIndex(n*bright.length+dx-dy,bright.length)];
   }else if(up>.38&&dx/rx<.42){
    const upper=['H','W','M','N','D','#'];
    ch=upper[asciiIndex(n*upper.length+dx*2-dy,upper.length)];
    }else if(up<.18||dx/rx>.72){
    const lower=['d','c',':','.','#'];
    ch=lower[asciiIndex(n*lower.length+dx-dy*2,lower.length)];
   }else{
    ch=n>.58?'M':'D';
   }

   const upperLeft=up>.54&&dx/rx<.10;
    const lowerRight=up<.18||dx/rx>.72;
   let col;
   if(crack||rift)col=[5,9,12];
   else if(upperLeft)col=[128+light*78,132+light*74,128+light*70];
   else if(lowerRight)col=[28+light*30,38+light*34,41+light*39];
   else col=[92+light*66,96+light*60,94+light*58];
   if(type===3&&up>.68&&n>.86)col=[74,91,66];
   put(x,y,ch,clamp(col[0]*alpha,0,255)|0,clamp(col[1]*alpha,0,255)|0,clamp(col[2]*alpha,0,255)|0);
   rockMap[y*W+x]=1;
   rockCells[y*W+x]=1;
   solid[y*W+x]=1;front[y*W+x]=o.y;
  }
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!rockCells[y*W+x])continue;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,ny=y+dy;
   if(nx<0||ny<0||nx>=W||ny>=H||rockCells[ny*W+nx])continue;
   rockOutline[ny*W+nx]=1;
   rockOutlineDepth[ny*W+nx]=Math.max(rockOutlineDepth[ny*W+nx],o.y);
  }
 }
}