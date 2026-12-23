// ================= КУЗНЕЦ: персонаж у наковальни =================
// Та же техника, что у рыцаря (3D-модель -> символы), но в цвете.
const SMITH_X=17,SMITH_UP=1.4;       // где стоят ноги (в клетках от основания кузни)
const SKIN=7,APRON=8,SHIRT=9,HAIR=10,IRON=11,WOOD=12,PANTS=14,BOOT=15;
const SMITH_COLORS={[SKIN]:[214,156,118],[APRON]:[134,88,52],[SHIRT]:[150,132,110],[HAIR]:[172,88,46],
 [IRON]:[178,188,200],[WOOD]:[158,108,64],[PANTS]:[92,82,78],[BOOT]:[84,60,44],[DARK]:[60,40,32]};
const SMITH_LINES=[
 'Кузнец: Здравствуй, следопыт. Клинок затупился? Давай сюда, заточу — глазом моргнуть не успеешь.',
 'Кузнец: Железо слушается, пока горн горит. А горн горит, пока башня держит купол.',
 'Кузнец: Вчера видел мох на старом гвозде. Живой мох, на железе... Не нравится мне это.',
 'Кузнец: Пойдёшь за купол — поищи мне добрую руду. Из здешнего лома только подковы и ковать.',
 'Кузнец: Пекарь опять жалуется на мой стук. Пусть сначала перестанет дразнить меня запахом хлеба.'
];
const SMITH_CYCLE=4.4;                // три удара, потом передышка
const smithStates=new WeakMap();
let smithLine=0,anvilSprite;

const smithFeet=forge=>({x:forge.x+SMITH_X,y:forge.y-SMITH_UP});

function smithState(forge){
 let s=smithStates.get(forge);
 if(!s){
  s={canvas:makeLayer(KNIGHT_WIDTH,KNIGHT_HEIGHT),time:0,drawn:-1,work:0,attention:0,face:-.25,hits:0,hitAt:-9};
  smithStates.set(forge,s);
 }
 return s;
}

function nearbySmith(x,y){
 let chosen=null,best=10;
 for(const object of map.objects){
  if(object.t!==FORGE)continue;
  const feet=smithFeet(object),distance=Math.hypot(x-feet.x,(y-feet.y)*1.35);
  if(distance<best){best=distance;chosen=object}
 }
 return chosen;
}

function talkToSmith(){
 const line=SMITH_LINES[smithLine];
 smithLine=(smithLine+1)%SMITH_LINES.length;
 return line;
}

// swing: 0 молот на железе, 1 молот поднят над плечом
function smithSwing(phase){
 if(phase>=2.55)return .12;                        // передышка
 const p=(phase%.85)/.85;
 if(p<.62)return smoothRange(0,.62,p);             // замах
 if(p<.76)return 1-((p-.62)/.14)**2;               // удар
 return Math.sin((p-.76)/.24*Math.PI)*.12;         // отскок
}

function poseSmith(face,swing,attention,breath){
 zb.fill(-1e9);mb.fill(0);
 F=[Math.sin(face),0,Math.cos(face)];R=[-F[2],0,F[0]];
 pitchCos=1;pitchSin=0;pivotHeight=.88;curlScale=1;
 const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
 const bend=(1-attention)*(1-swing*.6);            // наклон над наковальней
 const P=(s,y,f)=>loc(s,y,f+Math.max(0,y-.9)*.16*bend);
 const Y=y=>y+breath;
 // ноги и сапоги
 for(const k of [-1,1]){
  limb(P(k*.12,.9,0),P(k*.17,.48,.02),.11,.085,PANTS);
  limb(P(k*.17,.48,.02),P(k*.18,.09,0),.085,.075,BOOT);
  ball(P(k*.18,.06,.05),.09,.065,.14,BOOT);
 }
 // широкий торс в рубахе
 body([[.86,.2,.15],[1.0,.19,.15],[1.16,.23,.17],[1.32,.3,.19],[1.45,.29,.16],[1.53,.12,.1]]
  .map(([y,rs,rf])=>[Y(y),rs,rf]),SHIRT);
 // кожаный фартук, лямки и пояс с пряжкой
 for(let i=0;i<=8;i++){
  const y=.5+i*.1,half=y>1.12?.14:.21,f=y>1.12?.19:.175;
  limb(P(-half,Y(y),f),P(half,Y(y),f),.062,.062,APRON);
 }
 for(const k of [-1,1])limb(P(k*.13,Y(1.3),.19),P(k*.17,Y(1.52),.08),.028,.028,BOOT);
 limb(P(-.21,Y(.99),.21),P(.21,Y(.99),.21),.035,.035,BOOT);
 ball(P(0,Y(.99),.25),.045,.04,.02,IRON);
 // голова: лысина, кожаная повязка, брови, борода
 ball(P(0,Y(1.54),.01),.09,.09,.09,SKIN);
 ball(P(0,Y(1.68),.03),.14,.155,.135,SKIN);
 limb(P(-.14,Y(1.735),.09),P(0,Y(1.735),.17),.024,.024,BOOT);
 limb(P(0,Y(1.735),.17),P(.14,Y(1.735),.09),.024,.024,BOOT);
 ball(P(0,Y(1.555),.11),.14,.115,.085,HAIR);
 ball(P(0,Y(1.47),.14),.085,.09,.06,HAIR);
 limb(P(-.09,Y(1.61),.155),P(.09,Y(1.61),.155),.028,.028,HAIR);
 ball(P(0,Y(1.655),.175),.033,.035,.035,SKIN);
 for(const k of [-1,1]){
  ball(P(k*.055,Y(1.69),.163),.021,.017,.014,DARK);
  ball(P(k*.14,Y(1.66),.02),.033,.045,.03,SKIN);
 }
 // руки: правая с молотом, левая с клещами
 const iron=loc(.3,.93,.38);
 const high={hand:P(.47,1.5,.04),head:P(.56,1.84,-.1),elbow:P(.52,1.24,.02)};
 const low={hand:P(.4,1.08,.17),head:loc(.29,1.02,.38),elbow:P(.46,1.12,-.02)};
 const rest={hand:P(.42,.95,.12),head:P(.47,.6,.18),elbow:P(.43,1.18,0)};
 let hand=mix(low.hand,high.hand,swing),head=mix(low.head,high.head,swing),elbow=mix(low.elbow,high.elbow,swing);
 hand=mix(hand,rest.hand,attention);head=mix(head,rest.head,attention);elbow=mix(elbow,rest.elbow,attention);
 const right=P(.27,Y(1.42),0),left=P(-.27,Y(1.42),0);
 const leftElbow=mix(P(-.4,1.14,.06),P(-.4,1.14,-.02),attention);
 const leftHand=mix(P(-.12,1.02,.27),P(-.36,.88,.08),attention);
 for(const [sh,el,ha] of [[right,elbow,hand],[left,leftElbow,leftHand]]){
  ball(sh,.115,.105,.115,SHIRT);
  limb(sh,el,.095,.078,SHIRT);
  ball(el,.078,.078,.078,SKIN);
  limb(el,ha,.072,.052,SKIN);
  limb(mix(el,ha,.55),mix(el,ha,.85),.072,.064,BOOT);   // кожаный наруч
  ball(ha,.064,.064,.064,SKIN);
 }
 // молот
 limb(hand,head,.028,.026,WOOD);
 let side=norm(cross(norm(add(head,hand,-1)),F));
 if(side[0]*R[0]+side[2]*R[2]<0)side=side.map(v=>-v);
 limb(add(head,side,-.11),add(head,side,.11),.07,.07,IRON);
 if(attention<.5){                                   // клещи и заготовка
  limb(leftHand,add(iron,R,-.12),.018,.016,IRON);
  limb(add(leftHand,[0,.04,0]),add(iron,R,-.12),.018,.016,IRON);
 }else limb(leftHand,add(leftHand,[0,-.38,0]),.022,.018,IRON);
}

function paintSmith(canvas){
 const context=canvas.getContext('2d');
 context.clearRect(0,0,KNIGHT_WIDTH,KNIGHT_HEIGHT);
 context.font='bold 6.5px monospace';
 context.textBaseline='top';
 const has=new Uint8Array(COLS*ROWS),cells=[];
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){
  let n=0,sum=0,best=-1e9,m=0;
  for(let s=0;s<4;s++){
   const k=(j*SS+(s>>1))*PX+i*SS+(s&1);
   if(!mb[k])continue;
   n++;sum+=lb[k];
   if(zb[k]>best){best=zb[k];m=mb[k]}
  }
  if(n<2)continue;
  has[j*COLS+i]=1;cells.push({i,j,n,m,v:sum/n});
 }
 for(const {i,j,n,m,v} of cells){
  const rim=!has[(j-1)*COLS+i]||!has[j*COLS+i-1];
  const light=clamp(.42+v/175+(rim?.16:0)+(rnd(i,j)-.5)*.14,.3,1.3);
  const color=SMITH_COLORS[m]||SMITH_COLORS[DARK];
  const shade=k=>'rgb('+color.map(c=>Math.min(255,c*light*k|0)).join(',')+')';
  const x=i*KW,y=j*KH;
  if(n>=3){context.fillStyle=shade(.6);context.fillRect(x,y,KW+.3,KH+.3)}
  const ramp=m===HAIR?'(){}&%$':m===APRON?':;=+x#H':m===IRON?'-=+*#%@':':-=+o#8@';
  context.fillStyle=shade(1.08);
  context.fillText(ramp[clamp(light/1.25*ramp.length|0,0,ramp.length-1)],x,y);
 }
}

// наковальня перерисовывается поверх кузнеца, чтобы он стоял за ней
function paintAnvilFront(forge,tile){
 if(anvilSprite?.tile!==tile){
  const canvas=makeLayer(13*tile,10*tile),c=canvas.getContext('2d'),unit=tile/PROP_DETAIL;
  c.textBaseline='top';c.font='bold '+unit*1.35+'px monospace';
  for(let y=-9;y<=0;y++)for(let x=8;x<=20;x++){
   const samples=[];
   for(let sy=0;sy<PROP_DETAIL;sy++)for(let sx=0;sx<PROP_DETAIL;sx++){
    const dx=x+(sx+.5)/PROP_DETAIL-.5,up=-y-(sy+.5)/PROP_DETAIL+.5;
    const sample=forgeAnvil(dx,up,rnd(Math.floor(dx*2)+97,Math.floor(up*2)+31));
    if(sample)samples.push({sx,sy,...sample});
   }
   if(samples.length)paintMaterialCell(c,samples,(x-8)*tile,(y+9)*tile,unit);
  }
  anvilSprite={tile,canvas};
 }
 g.drawImage(anvilSprite.canvas,(forge.x+8)*tile,(forge.y-9)*tile);
}

function drawSmith(t,tile,forge,actor){
 const s=smithState(forge),feet=smithFeet(forge);
 const dt=clamp(t-s.time,0,.1);s.time=t;
 const dx=actor.x-feet.x,dy=actor.y-feet.y;
 const greet=!edit&&Math.hypot(dx,dy*1.35)<14?1:0;
 s.attention+=(greet-s.attention)*(1-Math.exp(-dt*6));
 const before=s.work%SMITH_CYCLE;
 if(!greet)s.work+=dt;
 const phase=s.work%SMITH_CYCLE;
 for(let k=0;k<3;k++){                               // момент удара
  const at=k*.85+.85*.76;
  if(!greet&&before<at&&phase>=at){s.hitAt=t;s.hits++}
 }
 const want=greet?clamp(Math.atan2(dx,Math.max(6,dy*2+6)),-1,1):-.25;
 s.face+=(want-s.face)*(1-Math.exp(-dt*6));
 const frame=Math.floor(t*24);
 if(frame!==s.drawn){
  s.drawn=frame;
  poseSmith(s.face,smithSwing(phase),s.attention,Math.sin(t*2.1)*.008);
  paintSmith(s.canvas);
 }
 const scale=tile/10.67;                             // тот же рост, что у героя
 g.save();
 g.fillStyle='rgba(3,8,11,.4)';
 g.beginPath();g.ellipse(feet.x*tile,feet.y*tile,3.4*tile,1*tile,0,0,Math.PI*2);g.fill();
 g.drawImage(s.canvas,feet.x*tile-OX*scale,feet.y*tile-OY*scale,KNIGHT_WIDTH*scale,KNIGHT_HEIGHT*scale);
 paintAnvilFront(forge,tile);
 // раскалённая заготовка на наковальне
 const x=(forge.x+14.2)*tile,y=(forge.y-7.45)*tile,since=t-s.hitAt;
 if(s.attention<.5){
  g.fillStyle='#d8531f';g.fillRect(x-1.7*tile,y-.35*tile,3.4*tile,.7*tile);
  g.fillStyle='#ffd273';g.fillRect(x-.9*tile,y-.35*tile,1.9*tile,.35*tile);
  g.globalCompositeOperation='screen';
  g.globalAlpha=.16+(since<.18?(1-since/.18)*.4:0);
  g.fillStyle='#ff8a35';
  g.beginPath();g.ellipse(x,y,3*tile,1.8*tile,0,0,Math.PI*2);g.fill();
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
 }
 if(since>=0&&since<.55){                            // искры
  g.font='bold '+tile*.95+'px monospace';g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<18;i++){
   const a=-Math.PI*(.05+rnd(s.hits,i)*.9),v=7+rnd(i,s.hits)*13,life=.22+rnd(i+3,s.hits)*.33;
   if(since>life)continue;
   g.globalAlpha=1-since/life;
   g.fillStyle=i%3?'#ffb23e':'#fff0b8';
   g.fillText("*+.'"[i%4],x+Math.cos(a)*v*since*tile,y+(Math.sin(a)*v*since+22*since*since)*tile);
  }
 }
 g.restore();
}

// behind=true: кузнец позади героя (рисуется до него), иначе поверх героя
function drawSmiths(t,tile,objects,actor,behind){
 for(const object of objects){
  if(object.t===FORGE&&(actor.y>smithFeet(object).y)===behind)drawSmith(t,tile,object,actor);
 }
}
