const TREE_DETAIL=3;
const TREE_SPECIES=[
 {
  height:31,trunk:1.55,lean:.60,
  leaves:['#213d31','#355441','#4b6c4d','#668557','#8da368'],
  bark:['#47382f','#655043','#8c7057','#b39772'],
  clusters:[[-10,18,6,5],[-11,23,6,5],[-5,24,7,7],[1,28,7,6],[6,22,7,6],[11,17,5,4],[9,25,4,5],[-2,17,6,4]],
  branches:[[0,9,-4,13,.83],[-4,13,-11,19,.63],[-4,13,-6,24,.46],[0,6,3,13,1.04],[3,13,9,17,.67],[3,13,6,23,.62],[0,14,2,27,.73],[-.4,1,-3,-.65,.66],[.5,1.3,2.4,-.54,.59]]
 },
 {
  height:32,trunk:.74,lean:2.1,sparse:.19,
  leaves:['#263d35','#405a49','#587555','#73916b','#a5b88a'],
  bark:['#514e4a','#85847a','#bcbfac','#d3d5bf'],
  clusters:[[-4,16,3,4],[-5,22,3.8,5],[2,19,3.7,5],[5,24,3.2,4],[-2,27,3.6,5],[2,30,3.5,4]],
  branches:[[0,8,-3,14,.49],[-3,14,-5,21,.29],[0,11,4,19,.45],[4,19,5,25,.30],[0,16,-2,27,.33],[0,23,3,30,.28]]
 },
 {
  height:35,trunk:1.08,lean:.42,taper:true,
  leaves:['#19362e','#2b4a3e','#436356','#537467','#728678'],
  bark:['#3c3731','#655143','#85674d','#a98b69'],
  clusters:[[-5,10,5,2.0],[4,11,5.7,2.3],[1,14,7,2.8],[-4,17,5,2.3],[4,19,4.7,2.2],[-1,22,5.4,2.9],[2,25,3.8,2.5],[-1,28,3.3,2.9],[1,31,2.5,2.8],[0,33.2,1.5,2.4]],
  branches:[[0,11,-8,8,.50],[0,11,8,9,.56],[0,16,-7,14,.48],[0,19,7,16,.47],[0,24,-5,21,.33],[0,28,4,24,.29]]
 }
];

function treeShape(object){
 const species=TREE_SPECIES[clamp(object.treeType??0,0,TREE_SPECIES.length-1)|0];
 const seed=object.seed??((object.x*73856093^object.y*19349663)&0xfffffff);
 const scale=object.scale??1.08;
 const flip=rnd(seed,482)>.5?1:-1;
 const lean=species.lean*(.68+rnd(seed,74)*.42);
 const clusters=species.clusters.map(([x,y,rx,ry],i)=>[
  x+(rnd(seed,i+94)-.5)*1.6,y+(rnd(seed,i+89)-.5)*1.4,
  rx*(.87+rnd(seed,i+182)*.25),ry*(.84+rnd(seed,i+176)*.26)
 ]);
 return {
  species,seed,scale,flip,lean,clusters,
  radius:Math.ceil((Math.max(...clusters.map(([x,,rx])=>Math.abs(x)+rx))+lean+1)*scale),
  height:Math.ceil(Math.max(species.height,...clusters.map(([,y,,ry])=>y+ry+1))*scale)
 };
}

function sampleTree(shape,x,y,sx,sy){
 const {species,seed,scale,flip,lean,clusters}=shape;
 const up=y/scale;
 const dx=x/scale*flip-lean*(Math.max(0,up)/species.height)**1.4;
 const n=rnd(seed+sx*29,sy*47+seed);
 const grain=rnd(seed+Math.floor(sx/2)*67,Math.floor(sy/2)*73);
 let leaf=null,volume=-1;
 for(const [cx,cy,rx,ry] of clusters){
  const v=(up-cy)/ry;
  if(Math.abs(v)>1.16)continue;
  const u=(dx-cx)/(rx*(species.taper?1-v*.30:1));
  if(Math.abs(u)>1.16)continue;
  const face=1-u*u-v*v+(grain-.5)*.24+(n-.5)*.18;
  if(face<=volume||face<0)continue;
  volume=face;
  const lit=clamp(.32+.62*(v*.68-u*flip*.53)+face*.18+(n-.5)*.35,0,.99);
  leaf={tone:Math.floor(lit*species.leaves.length),wood:false,ch:lit>.63?'os*+'.charAt(Math.floor(n*4)):
   lit>.27?':;ox'.charAt(Math.floor(n*4)):'..,:'.charAt(Math.floor(n*4))};
 }
 if(leaf&&n> (species.sparse??.075)+(volume<.22?.17:0))return leaf;
 let width=0,offset=0;
 if(up>-.85&&up<species.height){
  const trunk=species.trunk*(1-up/species.height)**.73;
  const radius=trunk+.65*Math.max(0,1-up/2.5);
  if(Math.abs(dx)<radius){width=radius;offset=dx}
 }
 if(!width)for(const [ax,ay,bx,by,radius] of species.branches){
  const vx=bx-ax,vy=by-ay;
  const projection=((dx-ax)*vx+(up-ay)*vy)/(vx*vx+vy*vy);
  if(projection<0||projection>1)continue;
  const distance=((dx-ax)*vy-(up-ay)*vx)/Math.hypot(vx,vy);
  const taper=radius*(1-projection*.68);
  if(Math.abs(distance)<taper){width=taper;offset=distance;break}
 }
 if(!width)return null;
 const birch=species===TREE_SPECIES[1];
 const band=birch&&rnd(seed,Math.floor(sy/2))>.80;
 const light=clamp(.53-offset/width*flip*.33+(n-.5)*.32-(band?.48:0),0,.99);
 const ch=band?'-':n>.70?'|':n>.31?'l':offset*flip>0?'\\':'/';
 return {tone:Math.floor(light*species.bark.length),wood:true,ch};
}

function treeCell(shape,object,x,y){
 const samples=[];
 for(let sy=0;sy<TREE_DETAIL;sy++)for(let sx=0;sx<TREE_DETAIL;sx++){
  const dx=x-object.x+(sx+.5)/TREE_DETAIL-.5;
  const up=object.y-y-(sy+.5)/TREE_DETAIL+.5;
  const sample=sampleTree(shape,dx,up,x*TREE_DETAIL+sx,y*TREE_DETAIL+sy);
  if(sample)samples.push({sx,sy,...sample});
 }
 return samples;
}

function treeContains(object,point){
 const shape=treeShape(object);
 return Math.abs(point.x-object.x)<=shape.radius&&point.y>=object.y-shape.height&&
  point.y<=object.y+1&&treeCell(shape,object,point.x,point.y).length>0;
}

function drawProceduralTree(object,{cells,solid,front}){
 const shape=treeShape(object);
 for(let y=Math.max(0,object.y-shape.height);y<=Math.min(H-1,object.y+1);y++){
  for(let x=Math.max(0,object.x-shape.radius);x<=Math.min(W-1,object.x+shape.radius);x++){
   const samples=treeCell(shape,object,x,y);
   if(!samples.length)continue;
   const i=y*W+x;
   const previous=cells[i];
   // Keep the gaps in the canopy transparent, including those over a farther object.
   cells[i]={tree:{samples,species:shape.species},under:previous};
   if(samples.length>=3||samples.some(sample=>sample.wood)){
    solid[i]=1;
    front[i]=object.y;
   }
  }
 }
}

function paintTreeCell(context,cell,x,y,tile){
 const {samples,species}=cell.tree;
 const unit=tile/TREE_DETAIL;
 for(const {sx,sy,tone,wood,ch} of samples){
  const px=x+sx*unit,py=y+sy*unit;
  context.fillStyle=wood?'#231d18':'#101d18';
  context.fillRect(px,py,unit+.12,unit+.12);
  context.fillStyle=(wood?species.bark:species.leaves)[tone];
  context.fillText(ch,px,py);
 }
}
