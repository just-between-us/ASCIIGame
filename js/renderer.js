// пробы -> клетки с символами
function knightCells(){
 const cells=[],has=new Uint8Array(COLS*ROWS);
 const EDGE={3:'-',12:'_',5:'|',10:'|',9:'\\',6:'/',14:'/',13:'\\',11:'\\',7:'/'};
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){
  let mask=0,n=0,sum=0,best=-1e9,m=0;
  for(let s=0;s<4;s++){
   const k=(j*SS+(s>>1))*PX+i*SS+(s&1);
   if(!mb[k])continue;
   mask|=1<<s;n++;sum+=lb[k];
   if(zb[k]>best){best=zb[k];m=mb[k]}
  }
  if(!n||(n===1&&m!==BLADE&&m!==CLOAK))continue;
  has[j*COLS+i]=1;cells.push({i,j,n,m,mask,v:sum/n});
 }
 for(const c of cells){
  const {i,j,m,n,mask}=c;
  const rim=!has[(j-1)*COLS+i]||!has[j*COLS+i-1];    // лунный свет по краю силуэта
  if(rim)c.v+=m===CLOAK?34:30;
  const ramp=m===CLOAK?'::;;||!':m===BLADE?'=#%@':m===STEEL?':-=+*#%@':':;=x#';
  const top=m===CLOAK?75:m===STEEL||m===BLADE?215:95;
  c.ch=n<4?(EDGE[mask]||'.'):ramp[clamp(c.v/top*ramp.length|0,0,ramp.length-1)];
 }
 return cells;
}
const tone=v=>`rgb(${v*.93|0},${v*.97|0},${Math.min(255,v*1.1)|0})`;

function drawHero(t){
 const cells=knightCells();
 const fx=(hero.x-cam.x)*CW,fy=(hero.y-cam.y)*CH,bx=fx-OX,by=fy-OY;
 const col=px=>Math.floor(px/CW+cam.x),row=py=>Math.floor(py/CH+cam.y);
 const shore={};
 const shoreY=x=>{ if(!(x in shore)){shore[x]=null;
   for(let y=Math.floor(hero.y)-1;y<hero.y+18;y++)if(water.has(x+','+y)){shore[x]=(y-cam.y)*CH;break}}
  return shore[x]};
 g.font='bold 6.5px monospace';
 // отражение в воде
 for(const c of cells){
  const px=bx+c.i*KW,py=by+c.j*KH,x=col(px+KW/2),s=shoreY(x);
  if(s===null)continue;
  const my=2*s-py-KH;
  if(!water.has(x+','+row(my)))continue;
  const mx=px+Math.sin(t*2.5+my*.11)*2.5;
  g.fillStyle='rgba(3,6,12,.65)';g.fillRect(mx,my,KW+.3,KH+.3);
  g.fillStyle=`rgb(${c.v*.45|0},${c.v*.55|0},${c.v*.72+24|0})`;
  g.fillText(c.ch==='/'?'\\':c.ch==='\\'?'/':c.ch,mx,my);
 }
 drawShine(t);
 g.font='bold 6.5px monospace';
 // сам рыцарь
 for(const c of cells){
  const px=bx+c.i*KW,py=by+c.j*KH,x=col(px+KW/2),y=row(py+KH/2);
  g.globalAlpha=front[y*W+x]>hero.y+1?.3:1;          // за деревом виден только силуэт
  if(py>fy-9&&rnd(c.i,c.j)>.6&&!water.has(x+','+y))continue;   // сапоги утопают в траве
  if(c.n>=3){g.fillStyle=tone(c.v*.4);g.fillRect(px,py,KW+.3,KH+.3)}
  g.fillStyle=tone(c.v*1.5+24);g.fillText(c.ch,px,py);
 }
 g.globalAlpha=1;
}

// ================= БЛЕСК ВОДЫ =================
// Мелкая сетка (4 ячейки на клетку мира) поверх воды и отражения.
const SHINE=1;             // яркость бликов: 0 выключить, 1.5 поярче
const RIPPLES=true;        // круги на воде возле героя
function drawShine(t){
 let ring=null;            // круги расходятся от ближайшей воды под героем
 if(RIPPLES)for(let y=hero.y|0;y<hero.y+10;y++)if(water.has((hero.x|0)+','+y)){
  ring={x:(hero.x-cam.x)*CW,y:(y-cam.y)*CH+34,power:1-(y-hero.y)/11};break}
 g.font='bold 9px monospace';
 for(let wy=cam.y|0;wy<=(cam.y|0)+VH&&wy<H;wy++)for(let wx=cam.x|0;wx<=(cam.x|0)+VW&&wx<W;wx++){
  if(!water.has(wx+','+wy)||solid[wy*W+wx])continue;
  const moon=Math.abs(wx-118)<9;                       // под луной бликов больше
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const gx=wx*2+i,gy=wy*2+j,px=(gx/2-cam.x)*CW,py=(gy/2-cam.y)*CH;
   let ch='-',a=0,col='165,195,240';
   // блики: короткие штрихи, которые плавно загораются и гаснут
   const d=(gx+(rnd(gy,3)*40|0))/5|0;
   if(rnd(d,gy)>(moon?.45:.66)){
    a=Math.max(0,Math.sin(t*1.7+rnd(gy,d)*40))**3*(moon?.9:.6)*SHINE;
    if(rnd(gx,gy)>.75)ch='~';
   }
   // редкие короткие искры
   if(rnd(gx+31,gy+17)>.993){
    const f=Math.max(0,Math.sin(t*2.2+rnd(gy,gx)*60))**10*SHINE;
    if(f>a){a=f;ch='+';col='230,242,255'}
   }
   // круги: символ повёрнут по касательной к кольцу
   if(ring){
    const dx=px-ring.x,dy=(py-ring.y)/.55,r=Math.hypot(dx,dy);
    for(let k=0;k<3;k++){
     const rr=(t*24+k*57)%170,al=(1-rr/170)*.95*ring.power;
     if(Math.abs(r-rr)>3.6||al<=a)continue;
     const ax=Math.abs(dx),ay=Math.abs(dy/.55);
     a=al;col='200,220,250';
     ch=ay>2.4*ax?'-':ax>2.4*ay?(dx<0?'(':')'):dx*dy>0?'/':'\\';
    }
   }
   if(a<.06)continue;
   g.fillStyle=`rgba(${col},${Math.min(1,a).toFixed(2)})`;g.fillText(ch,px,py);
  }
 }
}