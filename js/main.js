// ================= ДВИЖЕНИЕ =================
const blocked=(x,y)=>map.objects.some(o=>{
 if(o.t!==3)return Math.abs(o.x-x)<=TYPES[o.t].block&&y<=o.y+1&&y>o.y-3;
 const {left,right,scale,rise}=houseShape(o);
 return x>=o.x+left*scale&&x<=o.x+right*scale&&y<=o.y+1&&y>o.y-rise*scale-2;
});
const free=(x,y)=>x>6&&x<W-6&&y>12&&y<H-1&&(!blocked(x,y)||blocked(hero.x,hero.y));
const key=(a,b)=>held.has(a)||held.has(b)?1:0;
function update(dt){
 const ix=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),iy=key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
 const len=Math.hypot(ix,iy)||1,ox=hero.x,oy=hero.y;
 if(ix&&free(hero.x+ix/len*19*dt,hero.y))hero.x+=ix/len*19*dt;
 if(iy&&free(hero.x,hero.y+iy/len*12*dt))hero.y+=iy/len*12*dt;
 const dist=Math.hypot((hero.x-ox)*CW,(hero.y-oy)*CH);
 hero.phase+=dist/135*Math.PI*2;
 hero.amp+=((dist>.1?1:0)-hero.amp)*Math.min(1,dt*9);
 const grassTarget=dist>.1?Math.min(1.4,dist/Math.max(1,CW*.28)):0;
 hero.grassImpulse+=(grassTarget-hero.grassImpulse)*Math.min(1,dt*8);
 if(ix||iy){let d=Math.atan2(ix,iy)-hero.face;d=Math.atan2(Math.sin(d),Math.cos(d));hero.face+=clamp(d,-11*dt,11*dt)}
 F=[Math.sin(hero.face),0,Math.cos(hero.face)];R=[-F[2],0,F[0]];
}

// ================= КАДР =================
function render(t,actor=hero){
 const scene=getScenery(),tile=scene.tile;
 const knight=knightFrame(actor,scene);
 cam.x=clamp(actor.x-VW/2,0,W-VW);
 cam.y=clamp(actor.y-6-VH/2,0,H-VH);
 g.fillStyle='#070b12';
 g.fillRect(0,0,cv.width,cv.height);
 g.save();
 g.translate(-cam.x*CW,-cam.y*CH);
 g.scale(CW/tile,CH/tile);
 g.drawImage(scene.ground,0,0);
 drawWater(t,scene,actor,knight);
 const shadow=1-smoothRange(-1,1,knight.depth);
 if(shadow>0){
  g.fillStyle='rgba(3,8,11,'+shadow*.48+')';
  g.beginPath();
  g.ellipse(actor.x*tile,actor.y*tile,4.7*tile,1.35*tile,0,0,Math.PI*2);
  g.fill();
 }
 g.drawImage(scene.objects.canvas,0,0);
 drawGrass(t,scene,actor);
 drawObjectPreview(tile);
 g.restore();
 drawHero(actor,scene,knight);
}

const STEP=1/60;
const previousActor={...hero};
let last=null,acc=0,time=0;
function loop(now){
 if(last!==null)acc+=Math.min(.1,(now-last)/1000);else acc=STEP;
 last=now;
 while(acc>=STEP){
  Object.assign(previousActor,hero);
  time+=STEP;
  update(STEP);
  clothStep(time);
  acc-=STEP;
 }
 const mix=acc/STEP;
 const blend=key=>previousActor[key]+(hero[key]-previousActor[key])*mix;
 render(time-STEP+acc,{x:blend('x'),y:blend('y'),face:blend('face'),phase:blend('phase'),
  amp:blend('amp'),grassImpulse:blend('grassImpulse')});
 requestAnimationFrame(loop);
}
