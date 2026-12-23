// ================= УПРАВЛЕНИЕ И РЕДАКТОР =================
addEventListener('keydown',e=>{
 if(e.code==='KeyE'&&!e.repeat)edit=!edit;
 if(/^[0-9]$/.test(e.key)){
  tool=+e.key;
  e.preventDefault();
 }
 if(/^(Arrow|Key[WASD])/.test(e.code)){held.add(e.code);e.preventDefault()}
});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('blur',()=>held.clear());
const cell=()=>({x:mouse.x/CW+cam.x|0,y:mouse.y/CH+cam.y|0});
const track=e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*VW*CW;mouse.y=(e.clientY-r.top)/r.height*VH*CH};
cv.onmousemove=track;
cv.onclick=e=>{
 if(!edit)return;track(e);const p=cell();
 if(tool==5){for(let y=-3;y<=3;y++)for(let x=-6;x<=6;x++)if((x/6)**2+(y/3)**2<=1)water.add((p.x+x)+','+(p.y+y))}
 else if(tool==0){
  map.objects=map.objects.filter(o=>{const T=TYPES[o.t];return!(Math.abs(o.x-p.x)<=T.rx*T.size&&p.y<=o.y&&p.y>o.y-T.h*T.size)});
  for(let y=-3;y<=3;y++)for(let x=-6;x<=6;x++)water.delete((p.x+x)+','+(p.y+y));
 } else if(tool>=6&&tool<=9){
  map.objects.push({t:2,x:p.x,y:p.y,procedural:true,rockType:tool-6,seed:(p.x*73856093^p.y*19349663)&0xfffffff,scale:.72+((p.x+p.y)%5)*.08});
 } else map.objects.push({t:tool,x:p.x,y:p.y});
 save();
};
requestAnimationFrame(loop);