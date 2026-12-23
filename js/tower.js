// Башня-Маяк: замшелая каменная труба, вход и остатки старого святилища.
const TOWER_DOOR_HEIGHT=18;
const TOWER_DOOR_SHOULDER=11.4;
const TOWER_DOOR_ARCH_HEIGHT=TOWER_DOOR_HEIGHT-TOWER_DOOR_SHOULDER;

function towerStoneSample(x,up,n,ruin=false){
 const row=Math.floor(up/1.48),col=Math.floor((x+38+row%2*.9)/2.35);
 const seam=up/1.48-row<.17||((x+38+row%2*.9)/2.35-col)<.12;
 const mossWave=Math.sin(x*.47+up*.31)+Math.cos(x*.22-up*.39);
 const moss=!seam&&((Math.abs(x)>(ruin?17:8)&&mossWave>.48&&n>.31)||n>.965);
 const color=moss?[69,104,68]:ruin?[102,108,98]:[119,124,115];
 const edge=Math.abs(x);
 const shade=(ruin?.84:1.03)-edge*.012+(x<0?.06:-.08)+(n-.5)*.15;
 const ch=moss?(n>.72?'*':n>.42?';':':'):seam?':':n>.77?'8':n>.48?'#':n>.22?'%':'&';
 return {ch,color,light:shade};
}

function towerRuinsSample(x,up,n){
 const stone=towerStoneSample(x,up,n,true);
 const wall=(left,right,top)=>x>=left&&x<=right&&up>=.1&&up<=top;
 // Остатки западной аркады: низкая кладка, две уцелевшие стойки и обломанная дуга.
 if(x>=-29&&x<=-16&&up>=-.3&&up<=2.6&&n>.11)
  return {...stone,ch:n>.72?'o':n>.42?'#':':'};
 if(wall(-28.1,-26.4,9.4)||wall(-20.8,-19.1,6.2))
  return {...stone,ch:up<1?'#':n>.7?'|':n>.4?'8':'#'};
 const arch=Math.abs(Math.hypot(x+23.1,(up-5.7)*1.02)-5.1);
 if(up>=5.4&&up<=11&&x>=-28.2&&x<=-18&&arch<.78&&n>.08)
  return {...stone,ch:n>.65?'/':n>.35?'#':':' };
 // Восточная часть почти рухнула: короткая перемычка и сломанные колонны.
 if(x>=17.2&&x<=29.3&&up>=-.3&&up<=2.1&&n>.16)
  return {...stone,ch:n>.68?'o':n>.4?'#':'.'};
 if(wall(18.1,19.5,7.2)||wall(25.3,26.7,4.4))
  return {...stone,ch:up<1?'#':n>.7?'|':':'};
 if(x>=19&&x<=25.7&&Math.abs(up-(7.7-(x-19)*.14))<.72&&n>.12)
  return {...stone,ch:x>23?'_':'#'};
 return;
}

function towerPixel(x,up,n){
 const ruin=towerRuinsSample(x,up,n);
 if(ruin)return ruin;

 // Широкое основание постепенно переходит в уходящий вверх цилиндрический ствол.
 const radius=14.25+1.55*(1-Math.exp(-Math.max(0,up)/32))+.24*Math.sin(up*.11);
 if(up>=-1.55&&up<3.25&&Math.abs(x)<=18.2-Math.max(0,Math.abs(up-1.1)-1)*.35&&
   !(up>=0&&Math.abs(x)<=5.75)){
  const rim=Math.abs(Math.abs(x)-17.1)<.85||up<-.75||up>2.65;
  const sample=towerStoneSample(x,up,n);
  return {...sample,ch:rim?(n>.55?'=':'#'):sample.ch,color:rim?[103,112,104]:sample.color,
   light:rim?sample.light*.92:sample.light};
 }
 if(up<0||Math.abs(x)>radius)return;

 // Арочный вход обращён к игроку. Внутри видна закрытая решётка и холодный отблеск.
 if(up<=TOWER_DOOR_HEIGHT+.4&&Math.abs(x)<=5.75){
  const inner=up<TOWER_DOOR_SHOULDER?4.25:
   4.25*Math.sqrt(Math.max(0,1-((up-TOWER_DOOR_SHOULDER)/TOWER_DOOR_ARCH_HEIGHT)**2));
  if(Math.abs(x)>inner-.2||up>TOWER_DOOR_HEIGHT-.3){
   const moss=n>.73&&up<TOWER_DOOR_HEIGHT-1.4;
   return {ch:moss?'*':up>TOWER_DOOR_HEIGHT-1.1?'=':n>.55?'#':':',
    color:moss?[70,112,72]:[133,138,127],light:1.02+n*.25};
  }
  if(up<.65)return {ch:n>.5?'#':'=',color:[58,69,66],light:.6};
  const bar=Math.abs(x)<.28||Math.abs(Math.abs(x)-2.7)<.3;
  const glow=.5+.5*Math.sin(up*.72+x*.45);
  return {ch:bar?'|':glow>.88?'~':n>.66?'o':'.',
   color:glow>.88?[99,157,157]:[28,48,48],light:glow>.88?.95:.56};
 }

 const ratio=Math.abs(x)/radius;
 const ring=(up%17.8)<.46;
 const verticalSeam=Math.abs((x+radius+Math.floor(up/17.8)%2*1.1)%5.9)<.27;
 const material=towerStoneSample(x,up,n);
 if(ratio>.91)return {...material,ch:ring?'=':x<0?'/':'\\',color:[91,103,96],light:material.light*.88};
 if(ring)return {...material,ch:n>.55?'=':'_',color:[99,108,101],light:material.light*.93};
 if(verticalSeam)return {...material,ch:'|',light:material.light*.72};
 return material;
}

function drawTower(object,{cells,solid,front}){
 const {rx,h}=TYPES[TOWER];
 for(let y=Math.max(0,object.y-h);y<=Math.min(H-1,object.y+3);y++)
  for(let x=Math.max(0,object.x-rx);x<=Math.min(W-1,object.x+rx);x++){
   const samples=[];
   for(let sy=0;sy<PROP_DETAIL;sy++)for(let sx=0;sx<PROP_DETAIL;sx++){
    const dx=x-object.x+(sx+.5)/PROP_DETAIL-.5;
    const up=object.y-y-(sy+.5)/PROP_DETAIL+.5;
    const sample=towerPixel(dx,up,rnd(Math.floor(dx*2)+211,Math.floor(up*2)+73));
    if(sample)samples.push({sx,sy,...sample});
   }
   if(!samples.length)continue;
   const i=y*W+x;
   cells[i]={prop:samples,under:cells[i]};
   solid[i]=1;
   front[i]=object.y;
  }
}

function towerBlocks(object,x,y){
 const dx=x-object.x,up=object.y-y;
 return dx>=-16.5&&dx<=16.5&&up>=-1.5&&up<=9;
}

function drawTowerEffects(t,tile,object){
 const x=object.x*tile,y=object.y*tile,pixel=tile/CW,glowX=x+pixel;
 const pulse=.5+.5*Math.sin(t*1.45+object.x*.2);
 g.save();
 g.globalCompositeOperation='screen';
 g.globalAlpha=.62+.2*pulse;
 const nearY=y+tile*.8-pixel,farY=y+tile*15.5-pixel;
 const nearHalf=tile*4.25,farHalf=tile*11.5;
 const glow=g.createLinearGradient(glowX,nearY,glowX,farY);
 glow.addColorStop(0,'rgba(114,189,192,.36)');
 glow.addColorStop(.38,'rgba(114,189,192,.2)');
 glow.addColorStop(1,'rgba(114,189,192,0)');
 g.fillStyle=glow;
 g.beginPath();
 g.moveTo(glowX-nearHalf,nearY);
 g.lineTo(glowX+nearHalf,nearY);
 g.lineTo(glowX+farHalf,farY);
 g.lineTo(glowX-farHalf,farY);
 g.closePath();
 g.fill();
 g.restore();
 g.save();
 g.textAlign='center';g.textBaseline='middle';
 g.font='bold '+tile*.82+'px monospace';
 for(let i=0;i<5;i++){
  const phase=(t*.23+i*.197)%1,up=1.5+phase*Math.min(object.y,55);
  const side=i%2?-1:1,wide=14.5+Math.min(up,30)*.035;
  g.globalAlpha=(.25+.3*pulse)*(1-phase*.42);
  g.fillStyle=i%2?'#84c9c0':'#668e96';
  g.fillText(i%2?'·':'~',(object.x+side*wide)*tile,(object.y-up)*tile);
 }
 g.restore();
}
