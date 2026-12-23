// ================= ДВИЖЕНИЕ =================
const blocked=(x,y)=>map.objects.some(o=>Math.abs(o.x-x)<=TYPES[o.t].block&&y<=o.y+1&&y>o.y-3);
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
 hero.grassImpulse+=(dist>.1?Math.min(1.4,dist/18):0-hero.grassImpulse)*Math.min(1,dt*8);
 hero.grassImpulse*=.985;
 if(ix||iy){let d=Math.atan2(ix,iy)-hero.face;d=Math.atan2(Math.sin(d),Math.cos(d));hero.face+=clamp(d,-11*dt,11*dt)}
 F=[Math.sin(hero.face),0,Math.cos(hero.face)];R=[-F[2],0,F[0]];
}

// ================= КАДР =================
function render(t){
 solid.length=0;front.length=0;
 rockMap.fill(0);
 rockOutline.fill(0);
 rockOutlineDepth.fill(0);
 cam.x=clamp(hero.x-VW/2,0,W-VW);cam.y=clamp(hero.y-6-VH/2,0,H-VH);
 // 1. земля и многослойная трава
 const grass=new Uint8Array(W*H);
 const grassDepth=new Uint8Array(W*H);
 const grassLength=new Float32Array(W*H);
 const grassFlower=new Uint8Array(W*H);
 const grassFlora=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const n=rnd(x,y),mottled=rnd(x+311,y*7);
  if(rnd(x,y)>.985){put(x,y,'o',150,200,170);continue}
  put(x,y,mottled>.93?'`':mottled>.82?',':'.',
   (18+n*12)|0,(56+n*24)|0,(32+n*18)|0);
 }
 // Частые хаотичные кластеры травы. Ячейки мира служат только сеткой якорей:
 // случайный сдвиг внутри каждой ячейки и несколько перекрывающихся пучков
 // убирают регулярный "табличный" рисунок.
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(water.has(x+','+y))continue;
  const cluster=rnd(Math.floor(x/4)*73+17,Math.floor(y/3)*91+29);
  const density=cluster>.18?.91:.96;
  if(rnd(x*53+991,y*71+283)>density)continue;
  const i=y*W+x,n=rnd(x*113,y*197);
  put(x,y,n>.56?'`':n>.28?',':'.',
   (18+n*18)|0,(86+n*58)|0,(38+n*28)|0);
  grass[i]=1;
  grassDepth[i]=2+(rnd(x+811,y+149)>.72?1:0);
  grassLength[i]=2.2+n*2.2;
  grassFlower[i]=rnd(x*271,y*419)>.965?1:0;
  const flora=rnd(x*347+17,y*521+29);
  grassFlora[i]=flora>.985?2:flora>.958?1:0;
 }
 // 2. объекты: дальние рисуются первыми
 for(const o of [...map.objects].sort((a,b)=>a.y-b.y))drawObject(o);
 // тень под героем
 for(let y=(hero.y|0)-2;y<=(hero.y|0)+2;y++)for(let x=(hero.x|0)-6;x<=(hero.x|0)+6;x++){
  const i=y*W+x;
  if(!buf[i]||solid[i]||water.has(x+','+y)||((x-hero.x)/5.5)**2+((y-hero.y)/1.8)**2>1)continue;
  const [ch,r,gr,b]=buf[i];buf[i]=[ch,r*.4|0,gr*.4|0,b*.4|0];
 }
 // 3. вода: берём клетку выше берега, переворачиваем, затемняем и качаем волной
 const src=buf.slice();
 for(let x=0;x<W;x++){let shore=0;
  for(let y=0;y<H;y++){
   if(!water.has(x+','+y)){shore=y+1;continue}
   const i=y*W+x;if(solid[i])continue;
   const sx=clamp(x+Math.round(Math.sin(t*2.5+y*.8)*1.2),0,W-1);
   const sy=2*shore-y-1,s=sy>=0&&!water.has(sx+','+sy)?src[sy*W+sx]:null;
   const wave=Math.sin(t*1.5+x*.25+y*.9);
   if(s)put(x,y,wave>.8?'-':s[0],s[1]*.42|0,s[2]*.46|0,s[3]*.5+22|0);
   else put(x,y,wave>.7?'~':wave<-.8?'-':' ',40,60,95);
   const mx=x-118+Math.sin(t*2+y)*.8,my=(y-68)*1.3;      // луна в воде
   if(mx*mx+my*my<64){const k=.7+rnd(x,y)*.3;put(x,y,'@%8'[rnd(y,x)*3|0],190*k|0,200*k|0,210*k|0)}
  }
 }
 // 4. полупрозрачный объект под курсором
 if(edit&&TYPES[tool])drawObject({t:tool,...cell()},.7);
 // 5. вывод мира
 g.fillStyle='#070b12';g.fillRect(0,0,VW*CW,VH*CH);
 g.fillStyle='#0c1022';
 for(let y=cam.y|0;y<=(cam.y|0)+VH&&y<H;y++)for(let x=cam.x|0;x<=(cam.x|0)+VW&&x<W;x++)
  if(water.has(x+','+y))g.fillRect((x-cam.x)*CW,(y-cam.y)*CH,CW+.6,CH+.6);
 for(let y=cam.y|0;y<=(cam.y|0)+VH&&y<H;y++)for(let x=cam.x|0;x<=(cam.x|0)+VW&&x<W;x++){
  const i=y*W+x,[ch,r,gr,b]=buf[i];
  const outlineInFront=!front[i]||front[i]<=rockOutlineDepth[i];
  if(rockOutline[i]&&rockOutlineDepth[i]&&outlineInFront){
   const px=(x-cam.x)*CW,py=(y-cam.y)*CH;
   g.fillStyle='#05080d';
   g.fillRect(px,py,CW+.6,CH+.6);
   continue;
  }
  if(ch===' ')continue;
  if(grass[i]&&!solid[i]&&!water.has(x+','+y))continue;
  g.fillStyle=`rgb(${r},${gr},${b})`;
  g.font='bold 15px monospace';
  if(rockMap[i]){
  g.font='bold 9px monospace';
  const px=(x-cam.x)*CW,py=(y-cam.y)*CH;
  const jitterX=rnd(x*73+5,y*91+11)-.5;
  const jitterY=rnd(x*59+17,y*67+19)-.5;
  g.fillText(ch,px+3.1+jitterX*3.4,py+1.4+jitterY*2.8);
  if(rnd(x*131+23,y*149+31)>.24)
   g.fillText(ch,px+7.0+(rnd(x*83+37,y*101+43)-.5)*3.2,py+5.2+(rnd(x*53+47,y*79+59)-.5)*3.0);
  if(rnd(x*173+61,y*191+67)>.48)
   g.fillText(ch,px+(rnd(x*97+71,y*113+73)-.5)*4.2,py+7.6+(rnd(x*89+79,y*127+83)-.5)*2.4);
  }else{
   g.fillText(ch,(x-cam.x)*CW,(y-cam.y)*CH);
  }
 }
 // Пучок состоит из 3-5 отдельных палок |. Кривая контролируется плавным ветром,
 // поэтому стебли сгибаются вместе, но не скачут и не разрываются.
 for(let y=(cam.y|0);y<=(cam.y|0)+VH&&y<H;y++)for(let x=(cam.x|0);x<=(cam.x|0)+VW&&x<W;x++){
  const i=y*W+x;if(!grass[i]||solid[i]||water.has(x+','+y))continue;
  const n=rnd(x*113,y*197);
  const heroDy=hero.y-y;
  const heroDx=(hero.x-x);
  const heroDistance=Math.sqrt((heroDx/7)**2+(heroDy/3.8)**2);
  const walkReach=Math.max(0,1-heroDistance);
  const walkDirection=Math.sign(x-hero.x||(rnd(x*97,y*61)-.5));
  const impulse=walkReach*hero.grassImpulse*(.7+hero.amp*.6);

  if(grassFlora[i]===1){
   const weedCount=3+(rnd(x*431,y*617)*4|0)%4;
   const baseX=(x-cam.x)*CW+CW*.5+(rnd(x*47,y*53)-.5)*CW*.7;
   const baseY=(y-cam.y)*CH+CH*.85;
   const wind=Math.sin(t*.69+x*.21+y*.13+n*2.4)*1.8;
   g.font='bold 8.5px monospace';
   g.fillStyle=`rgb(${70+n*24|0},${126+n*38|0},${52+n*24|0})`;
   for(let s=0;s<weedCount;s++){
    const q=(s+.5)/weedCount;
    const side=(s-(weedCount-1)/2)*2.1;
    const bend=(wind+impulse*walkDirection*15)*(q*q);
    g.fillText(s%2?'|':'/',baseX+bend+side,baseY-CH*(1.0+.45*rnd(x*71+s,y*83+s))*q);
   }
   g.font='bold 5px monospace';
   g.fillStyle='rgb(165,145,90)';
   g.fillText(n>.5?'+':'.',baseX+wind+impulse*walkDirection*10,baseY-CH*1.48);
   continue;
  }

  if(grassFlora[i]===2){
   const baseX=(x-cam.x)*CW+CW*.5+(rnd(x*73,y*79)-.5)*CW*.55;
   const baseY=(y-cam.y)*CH+CH*.82;
   const wind=Math.sin(t*.64+x*.17+y*.15+n*2.2)*1.3;
   const bend=wind+impulse*walkDirection*13;
   g.font='bold 8px monospace';
   g.fillStyle=`rgb(${42+n*20|0},${105+n*42|0},${49+n*20|0})`;
   for(let side=-1;side<=1;side++){
    g.fillText(side===0?'|':side<0?'\\':'/',baseX+bend*(.2+Math.abs(side)*.35)+side*1.1,baseY-CH*(.55+Math.abs(side)*.18));
   }
   g.fillText('|',baseX+bend*.75,baseY-CH*1.42);
   g.fillText('|',baseX+bend*.92,baseY-CH*1.78);
   g.fillStyle='rgb(85,145,75)';
   g.fillText('/',baseX+bend*.55-2.4,baseY-CH*1.05);
   g.fillText('\\',baseX+bend*.55+2.4,baseY-CH*1.05);
   continue;
  }

  for(let blade=0;blade<(n>.30?2:1);blade++){
   const bladeN=rnd(x*191+y*17+blade*97,y*283+x*13);
   const bladeCount=3+(bladeN*3|0)%3;
   const baseJitterX=(rnd(x*47+blade*31,y*53+blade*67)-.5)*CW*.78;
   const baseJitterY=(rnd(x*67+blade*19,y*43+blade*83)-.5)*CH*.22;
   const baseX=(x-cam.x)*CW+CW*.5+baseJitterX;
   const baseY=(y-cam.y)*CH+CH*.85+baseJitterY;
   const bladeLength=CH*(1.05+grassLength[i]*.18+bladeN*.28);
   const windPhase=t*.72+x*.19+y*.11+n*2.1+blade*.4;
   const wind=Math.sin(windPhase)*1.55+Math.sin(windPhase*.53+blade)*.65;
   const windLean=wind*(.75+bladeN*.35);

   g.font=`bold ${(9.2+bladeN*1.2).toFixed(1)}px monospace`;
   g.fillStyle=`rgb(${18+n*12|0},${83+n*48|0},${34+n*24|0})`;
   for(let s=0;s<bladeCount;s++){
    const q=(s+.5)/bladeCount;
    const bezierLean=(windLean+impulse*walkDirection*18)*(q*q)*(bladeN>.5?1:.82);
    const sideLean=(bladeN-.5)*4.2*q;
    const px=baseX+bezierLean+sideLean;
    const py=baseY-bladeLength*q;
    g.fillText('|',px,py);
   }
  }

  if(grassFlower[i]){
   const flowerCount=1+(rnd(x*613,y*733)*5|0)%5;
   const baseJitterX=(rnd(x*97,y*119)-.5)*CW*.55;
   const flowerLength=CH*(1.05+grassLength[i]*.18+rnd(x*521,y*647)*.28);
   const baseY=(y-cam.y)*CH+CH*.85-flowerLength;
   const baseX=(x-cam.x)*CW+CW*.5+baseJitterX;
   const wind=Math.sin(t*.72+x*.19+y*.11+n*2.1)*1.55;
   g.font='bold 4.6px monospace';
   g.fillStyle='rgb(238,238,225)';
   const flowerChars=['*','.',':','·','o'];
   for(let s=0;s<flowerCount;s++){
    const angle=s*Math.PI*2/flowerCount;
    const px=baseX+wind+Math.cos(angle)*((s%2?1.2:2.0));
    const py=baseY+Math.sin(angle)*(.7+(s%3*.18));
    g.fillText(flowerChars[(s+n*flowerChars.length|0)%flowerChars.length],px,py);
   }
  }
 }
 // 6. рыцарь поверх мира, своими мелкими символами
 poseKnight();drawHero(t);
 const rockNames=['скальный выступ','пласт','гранёный валун','выветренный валун'];
 const selectedRock=tool>=6&&tool<=9?rockNames[tool-6]:null;
 document.getElementById('ui').textContent=edit
  ?`РЕДАКТОР: 1 дерево, 2 камень, 3 дом, 4 куст, 5 вода, 6-9 типы камня, 0 стереть | тип камня: ${selectedRock?`${tool-5}. ${selectedRock}`:'не выбран'} | E выйти`
  :'WASD или стрелки (можно зажимать): ходить | E: редактор';
}

let last=null,acc=0,time=0;
function loop(now){
 if(last!==null)acc+=Math.min(.1,(now-last)/1000);else acc=1/60;
 last=now;
 while(acc>=1/60){time+=1/60;update(1/60);clothStep(time);acc-=1/60}   // физика с постоянным шагом
 render(time);
 requestAnimationFrame(loop);
}