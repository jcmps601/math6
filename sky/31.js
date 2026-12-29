'use strict';
const duration=80,victory='展翼成功！',spawn={y:139,speedF:0.8};
const intro='沿著淺藍線飛，被黃墊彈起後，碰到粉紅球再點一次。雙船遇到上風，記得放手讓粉船降下來！';
const tempo=[[0,0.8],[10,0.89],[20,0.94],[30,0.84],[40,0.97],[50,0.86],[60,0.91],[70,0.99]];
level.practice={height:680,center:292};
level.restartRates=Array(16).fill(1);
level.linked=true;
const span=o=>o.e;
const height=(o,q)=>o.y+(o.z-o.y)*(q-o.a)/(o.e-o.a);
function bounds(o,t){
 const shift=o.open?o.open*96*(1-smooth21(o.a-3.4,o.a-2.4,t)):0;
 return [o.y+shift,o.z+shift]
}
// One phrase per safe landing. The tooth sits under the middle of the arc.
function leap(q,y,h=42){
 tap(q);teeth(q+(h<0?.46:q>=30&&q<35?.4:.45),y,h,.105)
}
function turn(q,y,d){
 tap(q);teeth(q+.78,y,d*94,.32)
}
function sail(q,d,lo,hi){
 tap([q,d]);
 hit(q+.68,q+.79,72,lo);
 hit(q+1.04,q+1.23,hi,585,{down:true})
}
bed(-2,1.96,120);bed(2.04,3.76,158);bed(3.86,7.98,192);
leap(1.5,120);leap(3.375,158);
gate(5,'robot',235);
tap([6.375,.075]);teeth(6.79,192,36,.1);hit(6.65,6.95,394,466,{down:true});
gate(7.5,'cube',224);
springPad(7.875,{y:192,type:'yellow'});
orb(8.375,407,'pink');tap(8.375);hit(8.81,9,88,351);
bed(9,14.999,255);roof(10,19.999,501);
gate(10,'spider',289);
turn(11.375,255,1);turn(12.875,501,-1);turn(14.25,255,1);
gate(15,'cube',472,{flip:true});
leap(16.5,501,-53);leap(18.375,501,-65);
// A soft landing between flights lets a child correct a long or short hold.
level.coast=(p,on,h)=>{
 // Ease into the upper air current so both ships remain in view during a hold.
 const lift=Math.min(180,Math.max(-180,((p.dual?298:390)-p.y)*10));
 return p.vy+((on?lift:-280)-p.vy)*(1-Math.exp(-h*16))
};
gate(20,'normal',327);gate(20,'ship',263);
bed(20,35,90);
sail(21.5,.875,148,310);sail(23.5,.75,142,285);
gate(25,'mini',96);gate(25,'dual',171);
const gusts=[26.5,28.5];
level.interact=t=>{
 if(!player.dual)return;
 let wind=0;
 for(const q of gusts){
  if(t>=q&&t-dt<q){burst(player.x,player.twin.y,'#a6edff',12,165);sfx.pad()}
  wind+=(q===26.5?50:78)*(smooth21(q,q+.5,t)-smooth21(q+1.15,q+1.6,t))
 }
 player.twin.y=player.y+176+wind;
 player.twin.rot=-player.vy/900
};
level.drawTwin=()=>{
 poly([-21,20,24,20,13,4,-12,4],'#e2e8f0','#0f172a',3);
 ctx.fillStyle='#ff85cd';ctx.fillRect(-21,15,45,5);drawCubeFace(0,-9,27,0)
};
for(const q of gusts){
 tap([q,q===26.5?.875:.8125]);teeth(q+.72,90,45,.15);
 hit(q+1.02,q+1.25,522,590,{twin:true,down:true})
}
gate(30,'dualOff',354);gate(30,'cube',116);
leap(31.375,90,38);leap(32.875,90,32);leap(34.125,90,28);
gate(35,'big',122);gate(35,'ball',128);
bed(35,40,90);roof(35,39.999,391);
turn(36.375,90,1);turn(38.25,391,-1);
gate(40,'wave',110);
bed(40,55,90);
for(const q of [41.375,43.25,46.375,48.375]){
 tap([q,q===48.375?.75:.875]);
 if(q===46.375)hit(q+.79,q+.86,136,154,{crystal:true});
 else teeth(q+.69,90,38,.12);
 hit(q+1.14,q+1.35,260,425,{down:true})
}
const lowerWave=[46.5,.0625];
gate(50,'ufo',140);
for(const q of [51.375,52.625,54]){
 tap(q);teeth(q+.47,90,55,.14)
}
gate(55,'cube',110);
bed(55,56.9,90);bed(57,58.76,145);bed(58.87,64.999,201);
leap(56.5,90);leap(58.375,145);
gate(60,'spider',237);roof(60,69.999,495);
turn(61.375,201,1);turn(62.75,495,-1);turn(64.125,201,1);
gate(65,'cube',462,{flip:true});
leap(66.375,495,-62);leap(68.25,495,-37);
gate(70,'normal',301);gate(70,'ship',166);
bed(70,76.94,90);
sail(71.5,.875,149,299);sail(73.5,.75,140,278);
track.haz.at(-2).open=1;track.haz.at(-1).open=-1;
gate(75,'cube',140);
leap(76.5,90);bed(77,78.68,139);
springPad(77.875,{y:139,type:'yellow'});
orb(78.375,350,'pink');tap(78.375);hit(78.82,79,60,298);
bed(79,81,260);
const lower=keys.map(k=>k[0]===46.375?lowerWave:k);
const gems=level.gems=savePoints([
 [1200,1790,211,0,"robot",0.8,{rot:-9.42477796,lastGround:4.99583333}],
 [2400,3470,274,0,"spider",0.89,{rot:-23.63561874,lastGround:9.99583333,usedOrbs:[0]}],
 [3600,5339,482,0,"cube",0.89,{rot:-33.5023943,lastGround:14.99583333,gdir:-1,usedOrbs:[0]}],
 [4800,7208,482.02638889,2.53333333,"ship",0.94,{rot:-23.56194487,lastGround:19.99583333,grounded:false,usedOrbs:[0]}],
 [6000,9182,102,0,"ship",0.94,{rot:-23.56194487,lastGround:24.99583333,size:24,mini:true,dual:true,twin:{y:277.92475815,vy:0,grounded:true,rot:0.02006449},usedOrbs:[0]}],
 [7200,11156,102,0,"cube",0.84,{rot:-23.56194487,lastGround:29.99583333,size:24,mini:true,usedOrbs:[0]}],
 [8400,12920,109,0,"ball",0.84,{rot:-37.68982919,lastGround:34.99583333,usedOrbs:[0]}],
 [9600,14684,105,0,"wave",0.97,{rot:-60.82298708,lastGround:39.99583333,size:30,usedOrbs:[0]}],
 [10800,16721,105,0,"wave",0.97,{rot:-60.82298708,lastGround:43.25,size:30,usedOrbs:[0]}],
 [12000,18758,109,0,"ufo",0.86,{rot:-60.82298708,lastGround:49.99583333,usedOrbs:[0]}],
 [13200,20564,109,0,"cube",0.86,{rot:-60.86314347,lastGround:54.99583333,usedOrbs:[0]}],
 [14400,22370,220,0,"spider",0.91,{rot:-70.76504523,lastGround:59.99583333,usedOrbs:[0]}],
 [15600,24281,476,0,"cube",0.91,{rot:-80.97776564,lastGround:64.99583333,gdir:-1,usedOrbs:[0]}],
 [16800,26192,476.02638889,2.53333333,"ship",0.99,{rot:-72.25663103,lastGround:69.99583333,grounded:false,usedOrbs:[0]}],
 [18000,28271,109,0,"cube",0.99,{rot:-72.25663103,lastGround:74.99583333,usedOrbs:[0]}]
],[190,296,359,397,397,187,187,194,190,190,194,194,305,391,391,194]);
for(const [t,y] of [[1.875,297],[3.75,335],[6.75,346],[8.75,590],[11.75,482],[13.25,274],[14.625,482],[16.875,324],[18.75,324],[21.875,166],[23.875,166],[26.875,159],[28.875,159],[31.75,228],[33.25,228],[34.5,228],[36.75,304],[38.625,177],[41.75,154],[43.625,154],[48.75,154],[51.75,255],[53,255],[54.375,255],[56.875,267],[58.75,322],[61.75,476],[63.125,220],[64.5,476],[66.75,318],[68.625,318],[71.875,166],[73.875,166],[76.875,267],[78.75,537]])level.coins.push({t,x:X(t),y});
level.paths=[
 [1.5,139,1.625,215,1.75,268,1.875,297,2,302,2.125,284,2.25,242,2.375,177,2.5,177,2.625,177,2.75,177,2.875,177,3,177,3.125,177],
 [3.375,177,3.5,253,3.625,306,3.75,335,3.875,340,4,322,4.125,280,4.25,214,4.375,211,4.5,211,4.625,211,4.75,211,4.875,211],
 [6.375,211,6.5,278,6.625,324,6.75,346,6.875,344,7,319,7.125,270,7.25,211,7.375,211,7.5,211,7.625,211,7.75,211,7.875,211,8,294],
 [8.375,409,8.5,493,8.625,554,8.75,590,8.875,603,9,592,9.125,557,9.25,498,9.375,416,9.5,310,9.625,274,9.75,274,9.875,274],
 [11.375,274,11.5,482,11.625,482,11.75,482,11.875,482,12,482,12.125,482,12.25,482,12.375,482,12.5,482,12.625,482,12.75,482,12.875,482,13,274],
 [12.875,482,13,274,13.125,274,13.25,274,13.375,274,13.5,274,13.625,274,13.75,274,13.875,274,14,274,14.125,274,14.25,274,14.375,482,14.5,482],
 [14.25,274,14.375,482,14.5,482,14.625,482,14.75,482,14.875,482],
 [16.5,482,16.625,406,16.75,353,16.875,324,17,319,17.125,337,17.25,379,17.375,445,17.5,482,17.625,482,17.75,482,17.875,482,18,482,18.125,482],
 [18.375,482,18.5,406,18.625,353,18.75,324,18.875,319,19,337,19.125,379,19.25,445,19.375,482,19.5,482,19.625,482,19.75,482,19.875,482],
 [21.5,109,21.625,122,21.75,143,21.875,166,22,188,22.125,211,22.25,233,22.375,256,22.5,245,22.625,213,22.75,178,22.875,143,23,109,23.125,109],
 [23.5,109,23.625,122,23.75,143,23.875,166,24,188,24.125,211,24.25,233,24.375,222,24.5,190,24.625,156,24.75,121,24.875,109],
 [26.5,102,26.625,115,26.75,136,26.875,159,27,181,27.125,204,27.25,226,27.375,249,27.5,238,27.625,206,27.75,171,27.875,136,28,102,28.125,102],
 [28.5,102,28.625,115,28.75,136,28.875,159,29,181,29.125,204,29.25,226,29.375,237,29.5,211,29.625,177,29.75,143,29.875,108],
 [31.375,102,31.5,168,31.625,210,31.75,228,31.875,223,32,194,32.125,141,32.25,102,32.375,102,32.5,102,32.625,102,32.75,102,32.875,102,33,168],
 [32.875,102,33,168,33.125,210,33.25,228,33.375,223,33.5,194,33.625,141,33.75,102,33.875,102,34,102,34.125,102,34.25,168,34.375,210,34.5,228],
 [34.125,102,34.25,168,34.375,210,34.5,228,34.625,223,34.75,194,34.875,141],
 [36.375,109,36.5,130,36.625,195,36.75,304,36.875,372,37,372,37.125,372,37.25,372,37.375,372,37.5,372,37.625,372,37.75,372,37.875,372,38,372],
 [38.25,372,38.375,351,38.5,286,38.625,177,38.75,109,38.875,109,39,109,39.125,109,39.25,109,39.375,109,39.5,109,39.625,109,39.75,109,39.875,109],
 [41.375,105,41.5,121,41.625,138,41.75,154,41.875,170,42,186,42.125,203,42.25,219,42.375,203,42.5,186,42.625,170,42.75,154,42.875,138,43,121],
 [43.25,105,43.375,121,43.5,138,43.625,154,43.75,170,43.875,186,44,203,44.125,219,44.25,203,44.375,186,44.5,170,44.625,154,44.75,138,44.875,121],
 [46.375,105,46.5,121,46.625,138,46.75,154,46.875,170,47,186,47.125,203,47.25,219,47.375,203,47.5,186,47.625,170,47.75,154,47.875,138,48,121],
 [48.375,105,48.5,121,48.625,138,48.75,154,48.875,170,49,186,49.125,203,49.25,186,49.375,170,49.5,154,49.625,138,49.75,121,49.875,105],
 [51.375,109,51.5,179,51.625,228,51.75,255,51.875,261,52,246,52.125,209,52.25,151,52.375,109,52.5,109,52.625,109,52.75,179,52.875,228,53,255],
 [52.625,109,52.75,179,52.875,228,53,255,53.125,261,53.25,246,53.375,209,53.5,151,53.625,109,53.75,109,53.875,109,54,109,54.125,179,54.25,228],
 [54,109,54.125,179,54.25,228,54.375,255,54.5,261,54.625,246,54.75,209,54.875,151],
 [56.5,109,56.625,185,56.75,238,56.875,267,57,272,57.125,254,57.25,212,57.375,164,57.5,164,57.625,164,57.75,164,57.875,164,58,164,58.125,164],
 [58.375,164,58.5,240,58.625,293,58.75,322,58.875,327,59,309,59.125,267,59.25,220,59.375,220,59.5,220,59.625,220,59.75,220,59.875,220],
 [61.375,220,61.5,476,61.625,476,61.75,476,61.875,476,62,476,62.125,476,62.25,476,62.375,476,62.5,476,62.625,476,62.75,476,62.875,220,63,220],
 [62.75,476,62.875,220,63,220,63.125,220,63.25,220,63.375,220,63.5,220,63.625,220,63.75,220,63.875,220,64,220,64.125,220,64.25,476,64.375,476],
 [64.125,220,64.25,476,64.375,476,64.5,476,64.625,476,64.75,476,64.875,476],
 [66.375,476,66.5,400,66.625,347,66.75,318,66.875,313,67,331,67.125,373,67.25,439,67.375,476,67.5,476,67.625,476,67.75,476,67.875,476,68,476],
 [68.25,476,68.375,400,68.5,347,68.625,318,68.75,313,68.875,331,69,373,69.125,439,69.25,476,69.375,476,69.5,476,69.625,476,69.75,476,69.875,476],
 [71.5,109,71.625,122,71.75,143,71.875,166,72,188,72.125,211,72.25,233,72.375,256,72.5,245,72.625,213,72.75,178,72.875,143,73,109,73.125,109],
 [73.5,109,73.625,122,73.75,143,73.875,166,74,188,74.125,211,74.25,233,74.375,222,74.5,190,74.625,156,74.75,121,74.875,109],
 [76.5,109,76.625,185,76.75,238,76.875,267,77,272,77.125,254,77.25,212,77.375,158,77.5,158,77.625,158,77.75,158,77.875,158,78,241,78.125,303],
 [78.375,356,78.5,440,78.625,501,78.75,537,78.875,550,79,539,79.125,504,79.25,445,79.375,363,79.5,279,79.625,279,79.75,279,79.875,279]
];
const gemY=gems.map(g=>g.cy);
sky.src='img/game/jz401-sky.webp';
const navy='#082958',ice='#9efaff',sun='#ffca52';
const scenes=[[0,'雲海晨光'],[10,'機翼骨架'],[25,'翼背晴空'],[40,'翼下深谷'],[50,'外翼星海'],[70,'展翼日出']];
// Bake the distant layers at load/resize. Only two opaque plates are needed during a dissolve.

function skyPlate(id){
 // These opaque layers are drawn once and read back into the game every frame.
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true,alpha:false});
 const h=Math.min(220,H),w=Math.ceil(h*W/H*1.08);
 c.width=w;c.height=h;
 const colors=[
  ['#18286c','#8869ae','#ffa878'],['#050f35','#227ca5','#091534'],
  ['#041954','#147fcc','#85e6ff'],['#130e37','#573873','#090e2b'],
  ['#070724','#292167','#2361a4'],['#341654','#c75578','#ffbd60']
 ][id];
 const grad=g.createLinearGradient(0,0,0,h);
 colors.forEach((v,i)=>grad.addColorStop(i*.5,v));g.fillStyle=grad;g.fillRect(0,0,w,h);
 function glow(x,y,r,color){
  const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');
  g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
 }
 // Distant folded solar sails, above the curve of Earth.
 if(id>0&&id<5){
  g.save();g.translate(w*(id%2?.32:.66),h*(id===3?.31:.4));g.rotate(id*.51);
  for(let k=0;k<id+1;k++){
   const a=h*(.37+.08*Math.sin(k+id));
   g.rotate(6.28/(id+1));
   const light=g.createLinearGradient(0,0,a,0);
   light.addColorStop(0,'#fdcf8252');light.addColorStop(1,'#ffbe7000');
   g.fillStyle=light;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(a*.5,6,a,-a*.53);
   g.lineTo(a,a*.4);g.closePath();g.fill()
  }
  g.restore()
 }
 // The cloud texture is distant. The planet extends beyond the frame.
 if(sky.naturalWidth&&(id===0||id===2||id===5)){
  const s=Math.max(w/sky.naturalWidth,h/sky.naturalHeight)*1.2;
  g.globalAlpha=.35;
  g.drawImage(sky,(w-s*sky.naturalWidth)*.64,(h-s*sky.naturalHeight)*.65,sky.naturalWidth*s,sky.naturalHeight*s);
  g.globalAlpha=1
 }
 const dawn=id===0||id===5;
 glow(w*(id===5?.83:.15),h*.12,h*.88,dawn?'#ffb86aa3':'#4ec6ff75');
 const R=Math.max(h*1.4,w*1.1),x=w*(id%2?.8:.2),y=R+h*(id===4?.68:.81);
 const rim=g.createRadialGradient(x,y,0,x,y,R+h*.24);
 const edge=R/(R+h*.24);
 rim.addColorStop(0,'#081637');rim.addColorStop(edge-.08,'#183677');
 rim.addColorStop(edge-.012,dawn?'#ad717f':'#368fbc');
 rim.addColorStop(edge,dawn?'#ffc489':'#88e3f4');
 rim.addColorStop(edge+.018,dawn?'#ffad7660':'#46cdff50');
 rim.addColorStop(1,'#2488ff00');
 g.fillStyle=rim;g.fillRect(0,0,w,h);
 g.fillStyle='#080f3d60';g.fillRect(0,0,w,h);
 return c
}
function backdrop(t){
 if(!views.length)views=scenes.map((_,i)=>skyPlate(i));
 const i=sceneIndex(t+.8),mix=i?smooth21(scenes[i][0]-.8,scenes[i][0]+.8,t):1;
 const x=Math.round(-.04*W*(1+(calm.matches?0:Math.sin(t*.157)))),w=Math.ceil(W*1.08);
 if(mix<1)ctx.drawImage(views[i-1],x,0,w,H);
 ctx.globalAlpha=mix;ctx.drawImage(views[i],x,0,w,H);ctx.globalAlpha=1;
}
// Only the sail fabric moves. The landing edge remains visible throughout.
function panel(o,t,world){
 const x=X(o.a),e=X(span(o,t));if(e<camX||x>camX+viewW())return;
 const a=height(o,o.a,t),b=height(o,span(o,t),t),up=o.kind==='vault',len=Math.hypot(e-x,b-a);
 ctx.save();ctx.setTransform(world);
 ctx.translate(x,a);ctx.rotate(Math.atan2(b-a,e-x));ctx.scale(1,up?1:-1);
 const wing=o.a>=9&&o.a<20||o.a>=58&&o.a<70;
 if(wing){
  // The same silver spar and radially striped pivot wrap round the two faces.
  const flip=smooth21(o.a-1.4,o.a-.14,t);
  ctx.save();ctx.translate(0,21);
  ctx.scale(1,.15+flip*.85);
  poly([0,0,len,0,len*.87,114,len*.26,163,0,66],'#d4f2ffe8','#fee0a1',4);
  poly([0,0,len*.89,105,len*.26,159],'#84b9e8');
  for(let i=1;i<=6;i++){
   const u=i/7;
   poly([len*u,0,len*(.25+u*.59),153-44*u],null,'#fff',4)
  }
  poly([0,13,len*.72,74,len*.26,125],'#155aa4',sun,4);
  poly([0,13,len*.54,69,len*.23,88],ice);
  ctx.restore();
  const hub=len*.26;
  ctx.save();ctx.translate(hub,70);
  circle(0,0,32,'#123e7c',sun,4);circle(0,0,22,null,'#fff',2);
  for(let i=0;i<4;i++){ctx.rotate(Math.PI*.5);poly([-6,3,0,26,6,3],i===0?sun:ice)}
  circle(0,0,8,'#fff',sun,3);ctx.restore()
 }
 ctx.restore();
 // dreamTile uses screen coordinates. Limit its depth to keep the folding sails visible.
 dreamTile(ctx,SX(x),SX(e),SY(a),SY(b),SCALE,o.kind)
}
// Both wind columns and the low passage are visible before the choice.
function routeArt(t,world){
 ctx.save();ctx.setTransform(world);
 for(const q of gusts)if(t>q-7&&t<q+2)for(const u of [0,.25,.5]){
  const x=X(q+u);poly([x-16,239,x,259,x+16,239],null,'#a6edff',6)
 }
 if(t>39&&t<48)poly([X(46.3),109,X(47.35),109],null,'#a7faff',4);
 ctx.restore()
}
level.obstacleBack=function obstacleBack(o,t,g,u,l,r,w,h,d,y,bottom,stroke){
 if(o.open&&t<(o.a-2.4)){
   const rest=SY(o.down?o.y:o.z);
   g.setLineDash([5,5]);stroke(l,rest,r,rest,'white',2);g.setLineDash([])
 }
}
function obstacleArt(o,t,g,u,l,r,w,h,d,y,bottom,stroke){
 if(Math.abs(h)>107*u){
  // Mirror the inset armour from the tooth edge. The outer rails stay on bounds().
  const H=Math.abs(h),m=w/2,b=Math.min(w*.19,24*u),tip=Math.min(H*.36,75*u);
  g.save();g.translate(l,y);g.scale(1,d);g.beginPath();g.rect(0,0,w,H);g.clip();
  poly([0,0,b,tip,b,H,0,H],'#93244e');
  poly([w,0,w-b,tip,w-b,H,w,H],'#5c214c');
  if(o.a>=39&&o.a<49){
   // Split ruby spires with a bright ridge and alternating cut faces.
   const p=m+(o.a%1>.5?1:-1)*w*.13;
   poly([0,tip,m,22*u,p,H*.55,0,H],'#b1345e');
   poly([m,22*u,w,tip,w,H*.68,p,H*.55],'#741839');
   poly([0,H,p,H*.55,w,H*.68,m,H],'#471235');
   poly([p,H*.55,w,tip,w,H*.68],'#951e4a');
   poly([0,H,m,H,p,H*.55],'#df4762');
   poly([0,tip,m,22*u,w,tip],null,'#ff8b94',2);
   poly([m,22*u,p,H*.55,0,H],null,'#ff738799',1.5)
  }else if(o.a>=65||o.a>=49&&o.a<55){
   // Two photovoltaic banks braced along a central spine.
   const rows=Math.max(2,Math.round((H-tip)/(48*u))),step=(H-tip)/rows;
   for(const side of [-1,1]){
    g.save();g.translate(m,0);g.scale(side,1);
    for(let j=0;j<rows;j++){
     const a=tip+j*step,k=m-b*.55;
     poly([3,a, k,a-b*.68,k,a+step-b*.68-2,3,a+step-2],j%2?'#382559':'#482965','#ea698b',1.5);
     for(let n=1;n<4;n++)stroke(k*n/4,a-b*.17*n,k*n/4,a+step-b*.17*n,'#bd81ce88',1)
    }
    poly([0,tip,m,tip-b,m,tip-b-10*u],null,'#ffae78',3*u);g.restore()
   }
   stroke(m,tip,m,H,'#ff754f',3*u)
  }else{
   // Hinged ladder truss.
   const step=56*u;
   for(let a=tip;a<H;a+=step){
    stroke(b,a,w-b,a,'#da5271',4*u);
    stroke(b,a,m,a+step,'#803250',7*u);stroke(w-b,a,m,a+step,'#bd4460',7*u)
   }
   for(const x of [b,w-b])stroke(x,tip,x,H,'#ff836e',3*u);
   const pivot=tip+b*1.45;
   circle(m,pivot,b*1.42,'#300e2b','#ff8164',3*u);
   circle(m,pivot,b*.89,'#e64455','#ffbc85',2*u);
   circle(m,pivot,b*.42,'#fff2b0')
  }
  poly([0,20*u,w,20*u,w,tip*.69,m,tip,0,tip*.69],'#a82646','#ff7884',1.5);
  g.restore()
 }
}
// 120 bpm. The lead doubles the route cues. Inversion answers the ascent.
const accents=new Set([...keys,lowerWave].map(([t])=>t*8));
function scheduleStep(i,when){
 const t=i/8,back=t>=10&&t<20||t>=60&&t<70,final=t>=70,drop=t>=39&&t<40;
 const root=(final?[50,57,59,55,52,57,50]:t<8?[50,54,55,57]:back?[59,57,55,54]:[47,55,50,57])[Math.floor(t/2)%(final?7:4)];
 const chord=[0,root===59||root===47||root===54||root===52?3:4,7,14,19];
 const play=(n,d,v,type='triangle')=>tone(midiHz(n),when,d,type,v);
 if(drop){if(i===312){tone(690,when,.82,'sine',.23,72);noise(when,.69,.15,'lowpass',2400)}return}
 if(i%4===0){
  tone(138,when,.16,'sine',.22,38);play(root-12,.39,.19);
  if(i%8===4)noise(when,.14,.062,'highpass',2100)
 }
 if(i%2===1&&t<76)noise(when,.043,.026,'highpass',6900);
 if(i%16===0)for(const n of chord.slice(0,3))play(root+n,1.93,.063,'sine');
 if(i%2===0||final||t>=40&&t<48)play(root+chord[(back?15-i%16:i)%5]+(final?12:0),.24,.062);
 if(accents.has(i)){
  const note=root+12+chord[[2,0,3,1,2,3,4,2][Math.floor(i/3)%8]];
  play(note,.48,.145);play(note+12,.31,.05,'sine')
 }
}
