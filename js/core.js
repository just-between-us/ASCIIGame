// ================= ЭКРАН И МИР =================
const W=150,H=84;                 // размер мира в клетках
let CW=10.5,CH=13.5;              // пересчитывается под размер окна
let VW=W,VH=H;                    // вся карта при fullscreen-виде
const cv=document.getElementById('c'),g=cv.getContext('2d');
let dpr=window.devicePixelRatio||1;   // чтобы мелкие символы не мылились
function resizeViewport(){
 dpr=1;
 const width=document.documentElement.clientWidth;
 const height=document.documentElement.clientHeight;
 // Один размер тайла по обеим осям сохраняет плотность символов на разных разрешениях.
 CW=width/W;
 CH=CW;
 VW=W;
 VH=Math.min(H,Math.ceil(height/CH));
 cv.width=width;
 cv.height=height;
 cv.style.width=width+'px';
 cv.style.height=height+'px';
 g.setTransform(1,0,0,1,0,0);
 g.textBaseline='top';
}
resizeViewport();
addEventListener('resize',resizeViewport);

const rnd=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// объекты: полуширина, высота, увеличение, ширина препятствия, форма, символы, цвет
const BUSH=4,CAMPFIRE=5,LOGS=6,TARGET=7,TENT=8,TORCH=9,CHEST=10,WELL=11,FORGE=12,BAKERY=13,TOWER=14,
 PATH=15,BENCH=16,GRANDMA=17;
const TYPES={
 1:{name:'дерево',rx:6,h:14,size:2,  block:3, chars:'&%@#',col:[70,150,80],shape:(dx,dy)=>dy<3?Math.abs(dx)<2:(dx/6)**2+((dy-8)/6)**2<1},
 2:{name:'камень',rx:5,h:7,size:1.3,block:6,chars:'#W8M',col:[94,101,91],shape:(dx,dy)=>(dx/5.5)**2+((dy-3)/4)**2<1},
 3:{name:'дом',   rx:8,h:12,size:2.2,block:18,chars:'=H|#',col:[170,125,80],shape:(dx,dy)=>dy<7?!(Math.abs(dx)<2&&dy<5):Math.abs(dx)<=8-(dy-7)*1.7},
 [BUSH]:{rx:9,h:12,size:1,block:0},
 [CAMPFIRE]:{rx:4,h:3,size:1,block:2.6},
 [LOGS]:{rx:5,h:3,size:1,block:3.9},
 [TARGET]:{rx:3,h:13,size:1,block:1.4},
 [TENT]:{rx:10,h:11,size:1,block:6.5},
 [TORCH]:{rx:2,h:19,size:1,block:.55},
 [CHEST]:{rx:6,h:6,size:1,block:3.6},
 [WELL]:{rx:8,h:11,size:1,block:5.8},
 [FORGE]:{rx:34,h:37,size:1,block:32},
 [BAKERY]:{rx:30,h:45,size:1,block:28},
 [TOWER]:{rx:30,h:96,size:1,block:17},
 [PATH]:{rx:4,h:4,size:1,block:0},
 [BENCH]:{rx:6,h:12,size:1,block:4.4},
 [GRANDMA]:{rx:5,h:18,size:1,block:0}
};

const cam={x:0,y:0},held=new Set(),mouse={x:0,y:0};
let edit=false,tool=1;

function makeObjectBuffers(){
 const cells=new Array(W*H);
 const solid=new Uint8Array(W*H);
 const front=new Uint8Array(W*H);
 function put(x,y,ch,r,gr,b,rock=false){
  if(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<W&&y<H)
   cells[y*W+x]={ch,r,gr,b,rock};
 }
 return {cells,solid,front,put};
}

function drawObject(o,buffers){
 if(o.t===GRANDMA)return;
 if(o.t===2){drawProceduralRock(o,buffers);return}
 if(o.t===1){drawProceduralTree(o,buffers);return}
 if(o.t===3){drawProceduralHouse(o,buffers);return}
 if(o.t===FORGE){drawForge(o,buffers);return}
 if(o.t===BAKERY){drawBakery(o,buffers);return}
 if(o.t===TOWER){drawTower(o,buffers);return}
 drawCampProp(o,buffers);
}

const ROCK_PROFILES=[
 {height:13,width:9,left:[-.82,-1,-.82,-.42],right:[.68,.92,.72,.24],ridge:-.18},
 {height:10,width:11,left:[-.79,-1,-.92,-.55],right:[.87,1,.75,.45],ridge:.20},
 {height:16,width:8,left:[-.67,-.94,-.98,-.40],right:[.75,1,.64,.20],ridge:.06},
 {height:11,width:9,left:[-.72,-1,-.84,-.36],right:[.74,1,.78,.28],ridge:-.04}
];

function rockEdge(points,height){
 const segment=Math.min(2,Math.floor(height*3));
 const mix=height*3-segment;
 return points[segment]+(points[segment+1]-points[segment])*mix;
}

function rockDimensions(o){
 const type=clamp(o.rockType??0,0,3)|0;
 const shape=ROCK_PROFILES[type];
 const scale=o.scale??1;
 return {type,shape,rx:Math.max(4,Math.round(shape.width*scale)),
  height:Math.max(6,Math.round(shape.height*scale))};
}

function rockRow(o,dimensions,dy){
 const seed=o.seed??((o.x*73856093^o.y*19349663)&0xfffffff);
 const {shape,rx,height}=dimensions;
 const up=dy/(height-1);
 const left=Math.ceil(rockEdge(shape.left,up)*rx+(rnd(seed+dy*23,71)-.5)*1.1);
 const right=Math.floor(rockEdge(shape.right,up)*rx+(rnd(seed+dy*29,83)-.5)*1.1);
 return {up,left,right};
}

function drawProceduralRock(o,buffers){
 const {put,solid,front}=buffers;
 const seed=o.seed??((o.x*73856093^o.y*19349663)&0xfffffff);
 const dimensions=rockDimensions(o);
 const {type,shape,rx,height}=dimensions;
 const ramp=".,:;-=+cosx#8%@";
 for(let dy=0;dy<height;dy++){
  const {up,left,right}=rockRow(o,dimensions,dy);
  const ridge=shape.ridge+(up-.5)*.24;
  for(let dx=left;dx<=right;dx++){
   const x=o.x+dx,y=o.y-dy;
   if(x<0||y<0||x>=W||y>=H)continue;
   const lateral=dx/rx;
   const n=rnd(seed+dx*31,dy*19);
   const shoulder=.51+.23*lateral+.09*Math.sin(lateral*4+type);
   const topPlane=clamp((up-shoulder)*4+.5,0,1);
   const darkPlane=clamp((lateral-ridge+(up-.4)*.06)*3.2+.22,0,1);
   const stratum=Math.sin(dy*1.35+dx*(type===1?.34:.53)+seed*.07);
   const fissure=(type===1&&stratum<-.82&&up>.22&&up<.70)||
    (Math.abs(lateral-ridge-.21-up*.18+Math.sin(dy*1.18)*.06)<.07&&up>.17&&up<.62);
   const shade=clamp(.35+topPlane*.43-darkPlane*.22+up*.13+
    (n-.5)*.14+stratum*.04-(fissure?.18:0)-(1-up)**4*.10,.11,.95);
   const moss=type===3&&up>.42&&n>.66;
   const light=33+shade*169;
   const index=Math.min(ramp.length-1,Math.floor(shade*(ramp.length-1)+(n-.5)*2));
   put(x,y,ramp[Math.max(0,index)],light-(moss?21:3)|0,light+(moss?10:4)|0,
    light+(moss?-15:7)|0,true);
   solid[y*W+x]=1;
   front[y*W+x]=o.y;
  }
 }
}
