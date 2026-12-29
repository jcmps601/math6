'use strict';
const duration=90,victory='雙星合體！你把兩座衛星接起來了！';
const intro='看星星的顏色，讓同色的球碰它開鎖。迷你球往上翻，粉球才會動。機器人落地也會換軌！';
const scenes=[[0,'兩極初鳴'],[10,'斷弦梯'],[15,'雙子琴鍵'],[25,'引力瀑布'],[30,'兩道星河'],[35,'錯拍鐘樓'],[45,'極光港'],[50,'袖珍星鏈'],[60,'逆讀樂譜'],[65,'萬花星陣'],[70,'對飛島'],[80,'合奏橋'],[85,'雙星合體']];
const tempo=[[0,0.99],[10,1.08],[20,0.9],[30,1.01],[40,0.96],[50,1.09],[60,1.03],[70,0.95],[80,1.09]];
level.practice={height:820,center:335};
const spawn={mode:'cube',y:89,speedF:0.99,lane:0,lit:-1};
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const span=o=>o.lane&&o.lane!==player.lane?-Infinity:o.e;
const bounds=o=>o.lock!=null&&player.lit>=o.lock?[Infinity,Infinity]:[o.y,o.z];
level.linked=level.landingFX=true;
level.twinCeiling=630;
level.finishFX=()=>burst(player.x,player.y,'#ffe794',48,420);
const links=[];
function link(t,y,upper,at,lo,hi){
 const id=links.length;
 links.push({id,t,y,upper,at,lo,hi});
 hit(at,at+.09,lo,hi,{twin:!upper&&!(t>=60&&t<65),lock:id,art:'lock'})
}
sfx.chime=high=>{if(AC&&soundOn)tone(high?880:554,AC.currentTime,.21,'sine',.2,high?1320:830)};
const mixed=t=>t>=35&&t<45;
level.interact=(t,jumped)=>{
 if(t>=31.825&&t-dt<31.825)player.lane=player.y>196?1:2;
 if(t>=35)player.lane=0;
 if(!player.dual&&player.mode!=='ufo')return;
 const b=player.twin;
 if(player.mode==='ball'||mixed(t)){
  // The remote sphere travels between the two pink stops, with a slower final orbit.
  if(b.target==null){b.target=b.y=601;b.face=1}
  const landed=mixed(t)&&player.lastGround===totalTime&&b.air;
  if(landed||player.mode==='ball'&&player.gdir!==b.face){
   b.face=player.gdir;
   if(!player.mini||player.gdir<0){
    b.target=b.target===601?419:601;
    burst(player.x,b.y,'#ff90e1',9,165);sfx.chime(true)
   }
  }
  b.air=player.lastGround!==totalTime;
  const limit=(t>=70?420:510)*dt;
  b.y+=Math.max(-limit,Math.min(limit,b.target-b.y));
  b.rot=-player.rot
 }else{
  b.y=700-player.y;b.rot=-player.rot
 }
 for(const l of links){
  if(t<l.t||t-dt>=l.t-1e-7||Math.abs((l.upper?b.y:player.y)-l.y)>42)continue;
  player.lit=l.id;
  const color=l.upper?'#ff86df':'#76ffff';
  burst(X(l.t),l.y,color,14,220);burst(X(l.at),(l.lo+l.hi)/2,color,18,240);
  rings.push({x:X(l.t),y:l.y,r:22,life:.32,max:.32,color});sfx.chime(l.upper)
 }
};
function change(t,mode,y){
 gate(t,mode,298);warp(t,462,y)
}
function obstacle(t,w,y,h,art,twin=false,lane=0){
 hit(t-w/2,t+w/2,Math.min(y,y+h),Math.max(y,y+h),{down:h<0,art,twin,lane})
}
function island(a,e,y,z=y,lane=0){
 bed(a,e,y,z);if(lane)Object.assign(track.beds.at(-1),{fold:1,lane})
}
// The star waits at the destination. A wrong face leaves the opposite lock shut.
function orbit(a,e,notes,mini=false){
 bed(a,e-.001,70);roof(a,e-.001,300);
 let target=601;
 notes.forEach((q,i)=>{
  tap(q);
  const up=i%2===0;
  if(!mini||up)target=1020-target;
  const upper=mini?up:i%3!==1;
  link(q+.75,upper?target:up?281:89,upper,q+.94,upper?35:376,upper?316:650);
  // The gate on the destination face has to pass before the roll.
  if(q>3)obstacle(q-.026,.13,up?300:70,up?-75:75,'hook');
  obstacle(q+.64,.16,up?70:300,up?68:-68,'bell');
  if(!mini||up)obstacle(q+.48,.18,target===419?630:390,target===419?-60:60,'pearl',true)
 })
}
gate(.25,'ball',125);gate(.25,'dual',235);
orbit(-1,10,[1.5,3.5,6.375,7.75,9]);
gate(10,'dualOff',579);change(10,'spider',109);
bed(10,15,90);roof(10,14.999,472);
for(const [i,q] of [11.375,12.75,14].entries()){
 tap(q);obstacle(q+.5,.42,i===1?472:90,i===1?-154:154,'hook')
}
// Short press under the low key, hold to clear the long pink tooth.
function charge(a,e,notes){
 change(a,'robot',109);gate(a+.125,'dual',288);
 bed(a,e-.001,90);
 for(const [q,long] of notes){
  tap([q,long?.5:.0625]);
  obstacle(q+.415,.1,90,35,'key');
  if(long)obstacle(q+.625,.095,610,-122,'thorn',true);
  else obstacle(q+.48,.29,316,80,'key',true)
 }
}
charge(15,25,[[16.5,0],[18.25,1],[21.25,1],[22.875,0],[24.125,0]]);
gate(25,'dualOff',586);change(25,'ball',109);
bed(25,30,90);roof(25,29.999,440);
for(const [i,q] of [26.375,27.75,29].entries()){
 tap(q);obstacle(q-.05,.13,i===1?90:440,i===1?170:-170,'hook');
 obstacle(q+.75,.21,i===1?440:90,i===1?-141:141,'fall')
}
// Jump to catch the high shelf or stay low. Only the upper pad leads to an orb.
change(30,'cube',109);
bed(30,31.824,90);island(31.825,34.999,186,186,1);island(31.825,34.999,76,76,2);
tap(31.375,33.375);
springPad(32.875,{y:186,lane:1,type:'yellow'});
orb(33.375,399,'pink');level.orbs.at(-1).lane=1;
obstacle(33.875,.16,186,175,'kite',false,1);
obstacle(32.62,.18,76,48,'shell',false,2);obstacle(34.1,.18,76,48,'shell',false,2);
change(35,'robot',109);gate(35.125,'dual',252);bed(35,44.999,90);
for(const [i,q] of [36.375,38.25,41.25,43.25].entries()){
 tap([q,.0625]);obstacle(q+.42,.12,90,39,'fork');
 obstacle(q+1.42,.12,i%2?385:635,i%2?72:-72,'fork',true)
}
gate(45,'dualOff',579);gate(45,'ship',137);bed(45,49.999,90);
level.coast=(p,on,h)=>p.vy+((on?Math.min(225,(399-p.y)*10):-260)-p.vy)*(1-Math.exp(-h*16));
for(const q of [46.25,48.25]){
 tap([q,q===46.25?1:.75]);
 obstacle(q+.79,.16,90,75,'harp');obstacle(q+1.21,.23,q===46.25?361:298,170,'harp')
}
change(50,'ball',89);gate(50.125,'mini',219,{center:true});gate(50.25,'dual',310);
orbit(50,60,[51.375,52.625,54,56.25,57.625,58.875],true);
gate(60,'dualOff',580);gate(60,'big',124,{center:true});change(60,'ufo',139);
bed(60,64.999,120);
for(const q of [61.375,62.75,64]){
 tap(q);link(q+.475,271,false,q+.75,65,380);
 obstacle(q+.55,.14,453,-90,'bow')
}
charge(65,70,[[66.375,1],[68.25,0]]);
gate(70,'dualOff',550);change(70,'ball',89);gate(70.125,'dual',265);
orbit(70,85,[71.25,72.5,73.875,76.25,77.625,78.875,81.25,82.625,83.875]);
gate(85,'dualOff',491);change(85,'cube',169);
bed(85,86.9,150);bed(87,88.7,200);bed(88.8,91,270);
tap(86.5,88.375);obstacle(86.94,.105,150,58,'kite');obstacle(88.82,.105,200,58,'kite');
const lower=[...keys.filter(k=>k[0]<30),[32.125,.075],[33.625,.075],...keys.filter(k=>k[0]>=35)];
level.portals.sort((a,b)=>a.t-b.t||Number(a.type==='teleport')-Number(b.type==='teleport'));
level.restartRates=Array(18).fill(1);
const gems=level.gems=savePoints([
 [1200,2189,89,0,"ball",0.99,{rot:-16.50434211,lastGround:4.99583333,dual:true,twin:{y:601,vy:0,grounded:true,rot:8.28947368,target:601,face:1,air:false},lit:1,lane:0}],
 [2400,4268,109,0,"spider",1.08,{rot:-22.15776316,lastGround:9.99583333,lit:4,lane:0}],
 [3600,6536,109,0,"robot",1.08,{rot:-28.23011986,lastGround:14.99583333,lit:4,lane:0}],
 [4800,8804,109,0,"robot",0.9,{rot:-39.26990907,lastGround:19.99583333,dual:true,twin:{y:591.02638889,vy:0,grounded:true,rot:25.13274222},lit:4,lane:0}],
 [6000,10694,109,0,"ball",0.9,{rot:-54.97135985,lastGround:24.99583333,lit:4,lane:0}],
 [7200,12584,109,0,"cube",1.01,{rot:-59.99698495,lastGround:29.99583333,lit:4,lane:0}],
 [8400,14705,109,0,"robot",1.01,{rot:-73.82741558,lastGround:34.99583333,lit:4,lane:0,usedOrbs:[0]}],
 [9600,16826,109,0,"robot",0.96,{rot:-83.25220532,lastGround:39.99583333,dual:true,twin:{y:601,vy:0,grounded:true,rot:67.54424205,target:601,face:1,air:false},lit:4,lane:0,usedOrbs:[0]}],
 [10800,18842,109,0,"ship",0.96,{rot:-92.67698328,lastGround:44.99583333,lit:4,lane:0,usedOrbs:[0]}],
 [12000,20858,89,0,"ball",1.09,{rot:-92.76540433,lastGround:49.99583333,lit:4,lane:0,usedOrbs:[0]}],
 [13200,23147,288,0,"ball",1.09,{rot:-104.81277275,lastGround:54.99583333,gdir:-1,size:24,mini:true,dual:true,twin:{y:601,vy:0,grounded:true,rot:82.58744107,target:601,face:-1,air:false},lit:7,lane:0,usedOrbs:[0]}],
 [14400,25436,139,0,"ufo",1.03,{rot:-104.71237802,lastGround:59.99583333,lit:10,lane:0,usedOrbs:[0]}],
 [15600,27599,109,0,"robot",1.03,{rot:-104.76105081,lastGround:64.99583333,lit:13,lane:0,usedOrbs:[0]}],
 [16800,29762,89,0,"ball",0.95,{rot:-116.3337966,lastGround:69.99583333,lit:13,lane:0,usedOrbs:[0]}],
 [18000,31757,281,0,"ball",0.95,{rot:-121.5837966,lastGround:74.99583333,gdir:-1,dual:true,twin:{y:419,vy:0,grounded:true,rot:97.10304277,target:419,face:-1,air:false},lit:16,lane:0,usedOrbs:[0]}],
 [19200,33752,89,0,"ball",1.09,{rot:-121.5837966,lastGround:79.99583333,dual:true,twin:{y:601,vy:0,grounded:true,rot:97.0109375,target:601,face:1,air:false},lit:19,lane:0,usedOrbs:[0]}],
 [20400,36041,169,0,"cube",1.09,{rot:-121.61701121,lastGround:84.99583333,lit:22,lane:0,usedOrbs:[0]}]
],[190,174,194,194,194,194,194,194,194,194,174,373,224,194,174,366,174,254]);
for(const [t,y] of [[1.875,281],[3.875,89],[6.75,281],[8.125,89],[9.375,281],[11.75,453],[13.125,109],[14.375,453],[16.875,239],[18.625,296],[21.625,296],[23.25,239],[24.5,239],[26.75,304],[28.125,226],[29.375,304],[36.75,239],[38.625,239],[41.625,239],[43.625,239],[46.625,180],[48.625,180],[51.75,277],[53,93],[54.375,277],[56.625,93],[58,277],[59.25,93],[61.75,285],[63.125,285],[64.375,285],[66.75,296],[68.625,239],[71.625,281],[72.875,89],[74.25,281],[76.625,89],[78,281],[79.25,89],[81.625,281],[83,89],[84.25,281],[86.875,327],[88.75,377]])level.coins.push({t,x:X(t),y});
// Show both choices until the fork, then only the selected route.
const lowerArc=[32.125,95,32.25,171,32.375,224,32.5,253,32.625,258,32.75,240,32.875,198,33,132,33.125,95,33.625,95,33.75,171,33.875,224,34,253,34.125,258,34.25,240,34.375,198,34.5,132,34.625,95];
level.paths=[Object.assign(lowerArc,{lane:2}),
 [1.5,89,1.625,110,1.75,175,1.875,281,2,281,2.125,281,2.25,281,2.375,281,2.5,281,2.625,281,2.75,281,2.875,281,3,281,3.125,281],
 [3.5,281,3.625,260,3.75,195,3.875,89,4,89,4.125,89,4.25,89,4.375,89,4.5,89,4.625,89,4.75,89,4.875,89],
 [6.375,89,6.5,110,6.625,175,6.75,281,6.875,281,7,281,7.125,281,7.25,281,7.375,281,7.5,281,7.625,281,7.75,281,7.875,260,8,195],
 [7.75,281,7.875,260,8,195,8.125,89,8.25,89,8.375,89,8.5,89,8.625,89,8.75,89,8.875,89,9,89,9.125,110,9.25,175,9.375,281],
 [9,89,9.125,110,9.25,175,9.375,281,9.5,281,9.625,281,9.75,281,9.875,281],
 [11.375,109,11.5,453,11.625,453,11.75,453,11.875,453,12,453,12.125,453,12.25,453,12.375,453,12.5,453,12.625,453,12.75,453,12.875,109,13,109],
 [12.75,453,12.875,109,13,109,13.125,109,13.25,109,13.375,109,13.5,109,13.625,109,13.75,109,13.875,109,14,109,14.125,453,14.25,453,14.375,453],
 [14,109,14.125,453,14.25,453,14.375,453,14.5,453,14.625,453,14.75,453,14.875,453],
 [16.5,109,16.625,175,16.75,219,16.875,239,17,236,17.125,209,17.25,158,17.375,109,17.5,109,17.625,109,17.75,109,17.875,109,18,109,18.125,109],
 [18.25,109,18.375,177,18.5,239,18.625,296,18.75,335,18.875,351,19,343,19.125,311,19.25,255,19.375,176,19.5,109,19.625,109,19.75,109,19.875,109],
 [21.25,109,21.375,177,21.5,239,21.625,296,21.75,335,21.875,351,22,343,22.125,311,22.25,255,22.375,176,22.5,109,22.625,109,22.75,109,22.875,109],
 [22.875,109,23,175,23.125,219,23.25,239,23.375,236,23.5,209,23.625,158,23.75,109,23.875,109,24,109,24.125,109,24.25,175,24.375,219,24.5,239],
 [24.125,109,24.25,175,24.375,219,24.5,239,24.625,236,24.75,209,24.875,158],
 [26.375,109,26.5,130,26.625,195,26.75,304,26.875,421,27,421,27.125,421,27.25,421,27.375,421,27.5,421,27.625,421,27.75,421,27.875,400,28,335],
 [27.75,421,27.875,400,28,335,28.125,226,28.25,109,28.375,109,28.5,109,28.625,109,28.75,109,28.875,109,29,109,29.125,130,29.25,195,29.375,304],
 [29,109,29.125,130,29.25,195,29.375,304,29.5,421,29.625,421,29.75,421,29.875,421],
 Object.assign([31.375,109,31.5,185,31.625,238,31.75,267,31.875,272,32,254,32.125,212,32.25,205,32.375,205,32.5,205,32.625,205,32.75,205,32.875,205,33,288],{lane:1}),
 Object.assign([33.375,403,33.5,487,33.625,548,33.75,584,33.875,597,34,586,34.125,551,34.25,492,34.375,410,34.5,304,34.625,205,34.75,205,34.875,205],{lane:1}),
 [36.375,109,36.5,175,36.625,219,36.75,239,36.875,236,37,209,37.125,158,37.25,109,37.375,109,37.5,109,37.625,109,37.75,109,37.875,109,38,109],
 [38.25,109,38.375,175,38.5,219,38.625,239,38.75,236,38.875,209,39,158,39.125,109,39.25,109,39.375,109,39.5,109,39.625,109,39.75,109,39.875,109],
 [41.25,109,41.375,175,41.5,219,41.625,239,41.75,236,41.875,209,42,158,42.125,109,42.25,109,42.375,109,42.5,109,42.625,109,42.75,109,42.875,109],
 [43.25,109,43.375,175,43.5,219,43.625,239,43.75,236,43.875,209,44,158,44.125,109,44.25,109,44.375,109,44.5,109,44.625,109,44.75,109,44.875,109],
 [46.25,109,46.375,125,46.5,152,46.625,180,46.75,208,46.875,236,47,264,47.125,292,47.25,320,47.375,313,47.5,284,47.625,252,47.75,220,47.875,187],
 [48.25,109,48.375,125,48.5,152,48.625,180,48.75,208,48.875,236,49,264,49.125,257,49.25,228,49.375,196,49.5,163,49.625,131,49.75,109,49.875,109],
 [51.375,82,51.5,103,51.625,168,51.75,277,51.875,288,52,288,52.125,288,52.25,288,52.375,288,52.5,288,52.625,288,52.75,267,52.875,202,53,93],
 [52.625,288,52.75,267,52.875,202,53,93,53.125,82,53.25,82,53.375,82,53.5,82,53.625,82,53.75,82,53.875,82,54,82,54.125,103,54.25,168],
 [54,82,54.125,103,54.25,168,54.375,277,54.5,288,54.625,288,54.75,288,54.875,288],
 [56.25,288,56.375,267,56.5,202,56.625,93,56.75,82,56.875,82,57,82,57.125,82,57.25,82,57.375,82,57.5,82,57.625,82,57.75,103,57.875,168],
 [57.625,82,57.75,103,57.875,168,58,277,58.125,288,58.25,288,58.375,288,58.5,288,58.625,288,58.75,288,58.875,288,59,267,59.125,202,59.25,93],
 [58.875,288,59,267,59.125,202,59.25,93,59.375,82,59.5,82,59.625,82,59.75,82,59.875,82],
 [61.375,139,61.5,209,61.625,258,61.75,285,61.875,291,62,276,62.125,239,62.25,181,62.375,139,62.5,139,62.625,139,62.75,139,62.875,209,63,258],
 [62.75,139,62.875,209,63,258,63.125,285,63.25,291,63.375,276,63.5,239,63.625,181,63.75,139,63.875,139,64,139,64.125,209,64.25,258,64.375,285],
 [64,139,64.125,209,64.25,258,64.375,285,64.5,291,64.625,276,64.75,239,64.875,181],
 [66.375,109,66.5,177,66.625,239,66.75,296,66.875,335,67,351,67.125,343,67.25,311,67.375,255,67.5,176,67.625,109,67.75,109,67.875,109,68,109],
 [68.25,109,68.375,175,68.5,219,68.625,239,68.75,236,68.875,209,69,158,69.125,109,69.25,109,69.375,109,69.5,109,69.625,109,69.75,109,69.875,109],
 [71.25,89,71.375,110,71.5,175,71.625,281,71.75,281,71.875,281,72,281,72.125,281,72.25,281,72.375,281,72.5,281,72.625,260,72.75,195,72.875,89],
 [72.5,281,72.625,260,72.75,195,72.875,89,73,89,73.125,89,73.25,89,73.375,89,73.5,89,73.625,89,73.75,89,73.875,89,74,110,74.125,175],
 [73.875,89,74,110,74.125,175,74.25,281,74.375,281,74.5,281,74.625,281,74.75,281,74.875,281],
 [76.25,281,76.375,260,76.5,195,76.625,89,76.75,89,76.875,89,77,89,77.125,89,77.25,89,77.375,89,77.5,89,77.625,89,77.75,110,77.875,175],
 [77.625,89,77.75,110,77.875,175,78,281,78.125,281,78.25,281,78.375,281,78.5,281,78.625,281,78.75,281,78.875,281,79,260,79.125,195,79.25,89],
 [78.875,281,79,260,79.125,195,79.25,89,79.375,89,79.5,89,79.625,89,79.75,89,79.875,89],
 [81.25,89,81.375,110,81.5,175,81.625,281,81.75,281,81.875,281,82,281,82.125,281,82.25,281,82.375,281,82.5,281,82.625,281,82.75,260,82.875,195],
 [82.625,281,82.75,260,82.875,195,83,89,83.125,89,83.25,89,83.375,89,83.5,89,83.625,89,83.75,89,83.875,89,84,110,84.125,175,84.25,281],
 [83.875,89,84,110,84.125,175,84.25,281,84.375,281,84.5,281,84.625,281,84.75,281,84.875,281],
 [86.5,169,86.625,245,86.75,298,86.875,327,87,332,87.125,314,87.25,272,87.375,219,87.5,219,87.625,219,87.75,219,87.875,219,88,219,88.125,219],
 [88.375,219,88.5,295,88.625,348,88.75,377,88.875,382,89,364,89.125,322,89.25,289,89.375,289,89.5,289,89.625,289,89.75,289,89.875,289]
];
const palettes=[
 ['#14093d','#721568','#09aec7'],['#051342','#124ca8','#cf61ed'],['#210630','#a41159','#ff9348'],
 ['#001534','#007c90','#49f8cc'],['#160d57','#4520b0','#ff65ca'],['#2d0824','#93331e','#ffba43'],
 ['#001238','#006491','#19ed97'],['#18054c','#6814ae','#31c6ff'],['#31082d','#a70b4e','#ff7147'],
 ['#0a103d','#2427a3','#ed57ff'],['#022940','#087c80','#d9e944'],['#1e073a','#93104c','#1cbeff'],
 ['#351349','#ef6068','#ffcf6f']
];
function backdrop(t){
 horizon(t,i=>palettes[i]);
}
const gemY=gems.map(g=>g.cy);
const rose='#ff78d6',mint='#5dfbff';
function panel(o,t,world){
 const x=X(o.a),w=X(o.e)-x;
 if(x>camX+viewW()||x+w<camX||o.lane&&player.lane&&player.lane!==o.lane)return;
 const twin=o.a<10||o.a>=15&&o.a<25||o.a>=50&&o.a<60||o.a>=65&&o.a<85;
 function slab(y,z,d,c){
  ctx.save();ctx.setTransform(world);ctx.translate(x,y);ctx.transform(1,(z-y)/w,0,d,0,0);
  const h=o.a>=50&&o.a<60?16:27;
  poly([0,0,w,0,w-9,h,11,h],'#130928',c,2);
  poly([0,0,w,0],null,'#ffffff',6);poly([0,6,w,6],null,c,5);
  ctx.beginPath();
  for(let j=12;j<w-9;j+=31){ctx.moveTo(j,12);ctx.lineTo(j+9,h-3)}
  ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();
  ctx.restore()
 }
 const d=o.kind==='vault'?1:-1;
 slab(o.y,o.z,d,mint);
 if(twin){const axis=700;slab(axis-o.y,axis-o.z,-d,rose)}
 if(mixed(o.a)){slab(645,645,1,rose);slab(407,407,-1,rose)}
}
level.modeLabel=()=>mixed(totalTime)&&player.dual?'機器人＋球':'';
level.cue=t=>{
 if(!player.dual&&player.mode!=='ufo')return;
 const next=links.find(l=>l.t>=t);
 if(!next||next.t>t+2.5)return;
 const y=next.upper?player.twin.y:player.y;
 const x=SX(player.x),v=SY(y),color=next.upper?rose:mint;
 circle(x,v,19,null,'#141234',5);circle(x,v,19,null,color,3);
 poly([x+19,v-7,x+26,v,x+19,v+7],color)
};
level.drawTwin=()=>{
 circle(0,0,23,null,rose,3);
 if(player.mode==='ball'||mixed(totalTime)){
  circle(0,0,18,rose,'#fff',3);poly([-14,1,0,-10,14,1,0,10],'#4b2452')
 }else{
  poly([-15,9,-20,23,-3,23,0,10,7,23,24,23,15,8],rose,'#31153d',3);
  drawCubeFace(0,0,38,-1);
  if(!wear317&&!crown325)trialLook349.gear?.hat(ctx,-1)
 }
};
level.hazardInk=(o,t)=>{
  if(o.lock!=null&&player.lit>=o.lock||o.lane&&player.lane&&o.lane!==player.lane)return;
  const x=X(o.a),w=X(o.e)-x,h=o.z-o.y,m=w/2;
  if(x>camX+viewW()||x+w<camX)return;
  ctx.save();ctx.translate(x,o.y);
  if(o.down){ctx.translate(0,h);ctx.scale(1,-1)}
  const red='#ff284f',sun='#ffae32',pale='#fff3bd',ink='#3c0929';
  const body=(points,c=red)=>poly(points,c,pale,3);
  switch(o.art){
   case 'lock':
    ctx.fillStyle='#861840';ctx.fillRect(2,0,w-4,h);
    for(let j=0;j<6;j++){
     const y=j*h/6;
     body([0,y,m,y+7,w,y,m,y+h/6+4,0,y],j%2?red:'#c62858')
    }
    circle(m,h/2,19,ink,sun,4);poly([m-8,h/2-8,m+8,h/2+8],null,pale,5);poly([m-8,h/2+8,m+8,h/2-8],null,pale,5);break;
   case 'bell':
    body([0,0,7,h*.7,m,h,w-7,h*.7,w,0,0,0]);circle(m,14,10,ink,sun,4);break;
   case 'hook':
    body([0,0,0,h,w,h,w,h-18,m,h-12,w,0,0,0]);break;
   case 'key':
    body([0,0,w,0,w,h-10,m,h,0,h-10,0,0]);circle(m,h*.6,m*.63,ink,sun,3);break;
   case 'fall':
    for(let j=0;j<3;j++)body([j*w/3,0,(j+.5)*w/3,h,(j+1)*w/3,0]);break;
   case 'shell':
    circle(m,h/2,m,red,pale,3);circle(m,h/2,m*.54,ink,sun,5);break;
   case 'fork':
    body([0,0,0,h,m-7,h,m,h*.44,m+7,h,w,h,w,0,0,0]);break;
   case 'harp':
    body([0,0,w,11,w,h-16,m,h,0,h-18,0,0],ink);
    for(let j=0;j<3;j++)poly([8+j*m*.65,8,8+j*m*.65,h-17],null,j===1?sun:red,9);break;
   case 'pearl':
    for(let j=0;j<2;j++)circle(w*(.26+.48*j),h/2,m*.64,red,pale,3);break;
   case 'bow':
    body([0,0,w,0,w,h*.4,0,h,w,h,0,h*.4,0,0]);break;
   case 'thorn':
    body([0,0,m,h*.28,w,0,w,h,m,h*.78,0,h,0,0]);break;
   case 'kite':
    body([0,0,m,9,w,0,w,h*.68,m,h,0,h*.68,0,0]);poly([m,10,m,h-9],null,sun,7);break;
   case 'reed':
    for(let j=0;j<4;j++){ctx.fillStyle=j%2?red:sun;ctx.fillRect(w*j/4,0,w/4,h-j*4)}
  }
  ctx.restore()
 };
function routeArt(t,world){
 ctx.save();ctx.setTransform(world);
 for(const l of links){
  const x=X(l.t),end=X(l.at),y=l.y,v=(l.lo+l.hi)/2;
  if(x>camX+viewW()+20||end<camX-90)continue;
  const on=player.lit===l.id,tint=l.upper?rose:mint;
  ctx.save();ctx.setLineDash(on?[]:[9,10]);poly([x,y,end,v],null,on?'#ffffc4':tint,on?6:3);ctx.restore();
  circle(x,y,32,'#231040',tint,5);
  const star=[];
  for(let i=0;i<10;i++){
   let a=i*Math.PI/5,r=i%2?11:24;
   star.push(x+Math.sin(a)*r,y+Math.cos(a)*r)
  }
  poly(star,on?'#fffdb2':tint,'white',2)
 }
 ctx.restore()
}
// Antiphonal mallets: the second voice replies a sixth above the bass.
const beats=new Set([...keys,...lower,...tempo].map(([t])=>t*8));
function scheduleStep(i,when){
 const j=i%16,bar=Math.floor(i/16),root=[41,44,48,39,46,43,37,39][bar%8];
 if(j===0||j===6||j===11){
  tone(114,when,.19,'sine',.25,42);
  tone(midiHz(root+(j===6?7:0)),when,.29,'triangle',.13)
 }
 if(j===4||j===13)noise(when,.07,.07,'highpass',4700);
 if(beats.has(i)||j===3||j===9){
  const note=root+[12,19,15,22,24,19,27,17][(bar+j)%8]+(j>=8?9:0);
  tone(midiHz(note),when,.19,'sine',.17);
  tone(midiHz(note+19),when,.064,'triangle',.042)
 }
}
