const canvas=document.getElementById('test');
const g=canvas.getContext('2d');
const rnd=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const held=new Set();
const player={x:innerWidth*.5,y:innerHeight*.58};

function resize(){
 const dpr=devicePixelRatio||1;
 canvas.width=innerWidth*dpr;
 canvas.height=innerHeight*dpr;
 g.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener('resize',resize);resize();
addEventListener('keydown',e=>held.add(e.code));
addEventListener('keyup',e=>held.delete(e.code));

const flora=[];
for(let y=35;y<innerHeight;y+=15+(rnd(3,y)*12|0)){
 for(let x=-20;x<innerWidth+20;x+=9+(rnd(x,7)*10|0)){
  const n=rnd(x+17,y*29);
  if(n<.08)continue;
  const r=rnd(x*9,y*13);
  flora.push({x:x+(rnd(x,y)-.5)*12,y:y+(rnd(y,x)-.5)*8,n,r,type:r>.955?2:r>.92?1:0,phase:rnd(x+81,y+37)*6.28});
 }
}

function drawBlade(p,t,moving){
 const wind=Math.sin(t*.72+p.phase+p.x*.012+p.y*.009)*2.2+
            Math.sin(t*.31+p.phase*1.7)*.7;
 const dx=p.x-player.x,dy=p.y-(player.y+6);
 const d=Math.sqrt((dx/150)**2+(dy/42)**2);
 const reach=moving?clamp(1-d,0,1):0;
 const away=Math.sign(dx||(rnd(p.x,p.y)-.5));
 const bend=wind+away*reach*moving*16;
 const length=30+p.n*34;
 const sticks=3+(p.r*3|0)%3;
 g.font='bold 9px monospace';
 g.fillStyle=`rgb(${48+p.n*18|0},${118+p.n*45|0},${55+p.n*20|0})`;
 for(let s=0;s<sticks;s++){
  const q=(s+.5)/sticks;
  g.fillText('|',p.x+bend*q*q+(s-(sticks-1)/2)*1.6,p.y-length*q);
 }
}

function drawWeed(p,t,moving){
 const wind=Math.sin(t*.69+p.phase+p.x*.011)*1.9;
 const dx=p.x-player.x,dy=p.y-(player.y+6);
 const d=Math.sqrt((dx/150)**2+(dy/42)**2),reach=moving?clamp(1-d,0,1):0;
 const bend=wind+Math.sign(dx||(rnd(p.x,p.y)-.5))*reach*13;
 g.font='bold 9px monospace';
 g.fillStyle='rgb(92,132,60)';
 g.fillText('/',p.x+bend*.25,p.y-18);
 g.fillText('|',p.x+bend*.55,p.y-31);
 g.fillText('\\',p.x+bend*.82,p.y-42);
 g.fillText('|',p.x+bend,p.y-52);
 g.font='bold 5px monospace';
 g.fillStyle='rgb(175,150,93)';
 g.fillText(p.n>.5?'+':'.',p.x+bend,p.y-58);
}

function drawFern(p,t,moving){
 const dx=p.x-player.x,dy=p.y-(player.y+6);
 const d=Math.sqrt((dx/150)**2+(dy/42)**2),reach=moving?clamp(1-d,0,1):0;
 const bend=Math.sin(t*.64+p.phase+p.x*.01)*1.5+Math.sign(dx||(rnd(p.x,p.y)-.5))*reach*12;
 g.font='bold 8px monospace';
 g.fillStyle='rgb(66,138,78)';
 g.fillText('|',p.x+bend*.25,p.y-18);
 g.fillText('/',p.x+bend*.45-4,p.y-29);
 g.fillText('\\',p.x+bend*.45+4,p.y-29);
 g.fillText('|',p.x+bend*.70,p.y-43);
 g.fillText('/',p.x+bend*.85-3,p.y-52);
 g.fillText('\\',p.x+bend*.85+3,p.y-52);
}

function drawFlower(p,t,moving){
 const dx=p.x-player.x,dy=p.y-(player.y+6);
 const d=Math.sqrt((dx/150)**2+(dy/42)**2),reach=moving?clamp(1-d,0,1):0;
 const bend=Math.sin(t*.72+p.phase)*1.6+Math.sign(dx||(rnd(p.x,p.y)-.5))*reach*12;
 const count=1+(p.r*5|0)%5;
 g.font='bold 5px monospace';
 g.fillStyle='rgb(244,244,232)';
 for(let i=0;i<count;i++){
  const a=i*Math.PI*2/count;
  g.fillText(p.n>.5?'*':'.',p.x+bend+Math.cos(a)*(i%2?2.0:3.2),p.y-55+Math.sin(a)*1.4);
 }
}

let last=performance.now();
function frame(now){
 const dt=Math.min(.032,(now-last)/1000);last=now;
 const speed=110*dt;
 if(held.has('KeyA')||held.has('ArrowLeft'))player.x-=speed;
 if(held.has('KeyD')||held.has('ArrowRight'))player.x+=speed;
 if(held.has('KeyW')||held.has('ArrowUp'))player.y-=speed;
 if(held.has('KeyS')||held.has('ArrowDown'))player.y+=speed;
 player.x=clamp(player.x,20,innerWidth-20);player.y=clamp(player.y,20,innerHeight-20);
 const moving=held.size>0;
 g.fillStyle='#05080d';g.fillRect(0,0,innerWidth,innerHeight);
 g.fillStyle='#0b1510';
 g.fillRect(0,0,innerWidth,innerHeight);
 flora.sort((a,b)=>a.y-b.y).forEach(p=>{
  if(p.type===1)drawWeed(p,now/1000,moving);
  else if(p.type===2)drawFern(p,now/1000,moving);
  else drawBlade(p,now/1000,moving);
  if(p.n>.965)drawFlower(p,now/1000,moving);
 });
 g.fillStyle='rgba(220,225,210,.8)';
 g.font='bold 12px monospace';
 g.fillText('@',player.x-4,player.y);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
