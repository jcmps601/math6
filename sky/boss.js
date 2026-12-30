'use strict';
// Local clearance: start, end, vertical relief, inset per side (seconds).
level.clearance=[
 [22,30,46,0.029],
 [97,111.56,84,0.038],
 [111.56,126,69,0.032]
];

// 天穹執行者・零號 — all attack times are in score seconds.
const duration=151.25,victory='零號停止回收！天空又展開了！';
const intro='碰金色靶心反擊四次！雙擺先看亮鎖，再看另一側。空心鎖不用翻，留在原面。';
const scenes=[[0,'天穹回收'],[22,'巨臂封鎖'],[46,'雙星囚籠'],[72,'重力處刑'],[98,'核心暴走'],[126,'最後的天空']];
const tempo=[[0,1],[8,1.13],[15,.96],[22,1.12],[30,1.06],[38,1.15],[46,1],[54,1.14],[63,1.08],[72,1.16],[79,.91],[85,1.14],[92,1],[98,1.13],[105,.97],[112,1.12],[119,1],[126,1.09],[131,1.14],[137,1.12],[142,.94],[146,1.06]];
const spawn={y:99,damage:0,lane:0,locks:0};
const blue='#67ffff',pink='#ffa3ee',brass='#ffdc86',steel='#122044';
sky.src='img/game/jz401-sky.webp';
level.linked=level.landingFX=level.customHazards=true;
level.twinCeiling=536;
if(typeof document!=='undefined')for(const chip of document.querySelectorAll('#hud-info .chip'))chip.style.backgroundColor='#0b1433';
level.flagY=190;
level.finishFX=()=>burst(player.x,player.y,brass,36,248);
function camera(snap){
 level.minScale=W<500?Math.min(.54,W/730):.48;
 const cage=smooth21(45,46,totalTime)-smooth21(72,73,totalTime);
 SCALE=Math.min(H/(640+192*cage),W/924);camX=player.x-viewW()*(W<500?.105:.225);
 const y=(player.dual?280:player.y*.57+132)+(W<500?100*cage:0)-viewH()*.43;
 camY=snap?y:camY+(y-camY)*dt*9
}
const cuts=[],strikes=[],relays=[];
const at=(a,t)=>t>=a-1e-7&&t<a+dt-1e-7;
function attack(type,time,q,y,props={}){
 const a={type,time,q,y,warn:time-1.5,...props};cuts.push(a);return a
}
function deck(a,e,y,z=y,opt={}){
 bed(a,e,y,z,opt.top?'vault':'root25',1);
 return Object.assign(track.beds[track.beds.length-1],opt)
}
function change(t,type,y){
 gate(t,type,226);warp(t,380,y)
}
function wall(a,e,y,z,opt={}){
 hit(a,e,Math.min(y,z),Math.max(y,z),{grade:(opt.slope||0)*(e-a)/(X(e)-X(a)),art:'shard',down:z<y,...opt});
 return track.haz[track.haz.length-1]
}
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const active=(o,t)=>(!o.pull||t<o.pull)&&(!o.need||player.damage>=o.need)&&(!o.build||t>=o.build)&&(!o.lane||!player.lane||player.lane===o.lane);
const span=(o,t)=>active(o,t)?o.e-1e-6:-Infinity;
function bounds(o,t){
 if(o.guard&&(player.locks&o.guard))return [Infinity,Infinity];
 if(totalTime<o.a-1.55||totalTime>o.e+.064)return [Infinity,Infinity];
 if(o.need&&player.damage>=o.need)return [Infinity,Infinity];

 const dy=(o.slope||0)*Math.max(0,Math.min(o.e-o.a,t-o.a));
 return [o.y+dy,o.z+dy]
}
// Shackle, claw, breastplate, control lens. The player has to intersect
// each target. The associated bridge or opening is the only way forward.
function seal(q,y,mode){
 strikes.push({q,y,mode,id:strikes.length+1})
}
function stones(a,e,notes,ys,style){
 let start=a;
 notes.forEach((n,i)=>{
  const [q,d]=Array.isArray(n)?n:[n,.075],y=ys[i],z=ys[i+1];
  tap([q,d]);
  const short=(style==='bot'||style==='shell')&&d<.2;
  const edge=q+(short?.16:.165),land=q+(short?.262:.355);
  deck(start,edge,y,y,{style});
  if(style==='rip'||style==='bot'){
   const part=deck(edge,land,y,z,{pull:q+.14});
   attack(0,part.pull,edge,y,{part})
  }else if(style==='scale'||style==='shell'){
   attack(4,land-.48,land,z,{end:notes[i+1]?.[0]||notes[i+1]||e});
  }
  if(short){
   wall(q+.08,q+.315,y+225,y+182);
   wall(q+.215,q+.24,y-36,y+6)
  }else if(z<y-69)wall(q+.207,q+.3,y-89,y+24);
  else if(style!=='rip'||i%2)wall(edge+(q===8.375?.065:.02),land-.018,Math.min(y,z)-48,Math.min(y,z)+(style==='small'?10:31));
  start=land
 });
 deck(start,e,ys[ys.length-1],ys[ys.length-1],{style})
}
stones(-1,8,[1.125,1.75,2.375,3.5,4.125,4.75,5.5,6.125,6.875,7.625],[80,146,195,104,172,214,120,172,192,117,166],'rip');
change(8,'robot',114);
stones(8,15,[[8.375,.375],[9.25,.125],[9.875,.3125],[10.75,.125],[11.5,.125],[12.125,.375],[13,.125],[13.625,.125],[14.25,.25]],[95,206,181,258,220,191,307,266,236,295],'bot');
// UFO vaults up a staircase, then baits the claw high above the axle.
function saucer(a,e,y,notes,ys){
 change(a,'ufo',y+19);let left=a;
 for(let i=0;i<notes.length;i++){
  const q=notes[i];tap([q,a===142?.125:.1875]);
  attack(a===142?4:0,q+.08,q+.217,y+32);
  if(a===142){
   deck(left,q+.145,y);
   wall(q+.2,q+.295,y-110,y+26);
  }else{deck(left,q+.115,y);wall(q+.177,q+.29,y-38,y+35)}
  left=q+.31;y=ys[i]
 }
 deck(left,e,y)
}
saucer(15,20.64,100,[15.25,15.8125,16.375,16.9375,17.5,18.125,18.75,19.375,20],[138,169,219,234,189,215,188,222,249]);
tap(20.5);seal(20.75,354,'ufo');attack(0,20.75,20.75,354);
deck(20.86,22,267,418,{need:1,style:'arm'});
level.pads.push({x:X(21.5),y:352,power:860,dir:1,cool:0});
wall(21.67,21.82,378,422);
// Flight: successive pairs of oblique jaws. Launch vents reset drift
// between phrases. The meteor reverses the thrust, including its braking.
const meteor=t=>t>=98&&t<105;
level.modeLabel=()=>meteor(totalTime)?'流星':player.dual?'雙擺護鎖':'';
level.meteor=meteor;
function flight(a,e,y,mode,notes){
 function tempoAt(t){
  for(let j=tempo.length-1;j>=0;j--)if(tempo[j][0]<=t)return tempo[j][1];
 }
 change(a,mode,y);
 for(const [q,d] of notes)tap([q,d]);
 // Each jaw pair is an actual inclined aperture. The tips use the
 // same endpoints in bounds() and in routeArt().
 let h=y,v=0,i=0;
 const ship={gdir:1,glideAge:0,glideDown:null};
 for(let k=0;k<(e-a)*240;k++){
  const t=a+k/240;
  if(notes[i+1]?.[0]<=t)i++;
  const [q,d]=notes[i],up=t>=q&&t<q+d;
  v=mode==='wave'?(up?1:-1)*.62*420*tempoAt(t):
    meteor(t)?diveVelocity(v,up,dt):glide31(Object.assign(ship,{vy:v}),up,dt);
  h+=v/240;
  if(a>=98){
   // The exposed rib at the end of each thrust alternates with a
   // counterweight on the return stroke. No full-height barriers.
   const dive=meteor(t),sign=dive?-1:1;
   const turn=at(q+d,t),drift=at(q,t)&&i>0;
   if(!turn&&(!drift||i%3!==1))continue;
   const face=(turn?-1:1)*sign,len=a===119?.103:turn?.102:.076;
   // Give the two lower ribs extra clearance as the meteor reverses.
   const extra=dive&&(t===101.625||t===103.375)?48:0;
   const edge=h+face*(a===119?102:dive?118+extra:137);
   const slope=a===119?0:v*.67;
   const b=edge-slope*len/2;
   wall(t-len/2,t+len/2,b+face*(drift?54:a===98?118:a===112?97:69),b,{slope,art:'rib'});
   attack(4,t-.09,t,edge,{rib:true});
   continue
  }
  if(t<a+.375||t>e-.25||!at(q+d-.125,t))continue;
  const w=mode==='wave'?.13:.105,m=v*.55,b=h-m*w/2,r=mode==='wave'?121:q===29.5?108:135;
  const jaw={slope:m,art:'jaw',focus:h};
  wall(t-w/2,t+w/2,b-r-890,b-r,jaw);
  wall(t-w/2,t+w/2,b+r+890,b+r,jaw);
  // Offset one tooth of each pincer in the wave passage.
  const lip=t+w/2;
  if(mode==='wave'){
   const high=i%2===0;
   const sign=high?1:-1,len=.31;
   const tip=b+m*w+sign*r;
   const slope=high?64:-407;
   wall(lip,lip+len,tip+sign*79,tip,{slope,art:'bevel'})
  }
  attack(a<46?1:4,t-.125,t,h,{jaw:true})
 }
}
flight(22,30,340,'ship',[[22.25,0.658333],[23.5,0.5],[24.5,0.708333],[25.375,0.379167],[26.375,0.808333],[27.75,0.4625],[28.5,0.766667],[29.5,0.216667]]);
flight(30,38,345,'wave',[[30.625,.875],[31.875,.5],[33,.375],[33.625,.625],[34.875,.875],[36.125,.375],[37,.625]]);
// A face is occupied until the next flip. The teeth occupy the abandoned face.
// Shape, preview and contact all use the same wall endpoints.
function faces(a,e,mode,notes,low,high,style){
 change(a,mode,low[0]+19);
 const count=low.length-1,len=(e-a)/count;
 for(const top of [false,true]){
  const ys=top?high:low;
  for(let i=0;i<count;i++)deck(a+i*len,a+(i+1)*len,ys[i],ys[i+1],{style,top})
 }
 function blade(q,end,top){
  const i=Math.min(count-1,Math.floor((q-a)/len)),ys=top?high:low;
  const slope=(ys[i+1]-ys[i])/len,y=ys[i]+slope*(q-a-i*len);
  const o=wall(q,end,y,y+(top?-1:1)*(mode==='spider'?104:49),{slope,art:'fin'});
  attack(a<46?1:a<92?2:4,q,q,y,{o})
 }
 notes.forEach((t,i)=>{
  tap(t);
  const next=notes[i+1]??e;
  const start=t+(mode==='swing'?.4:mode==='ball'?.36:.225);
  blade(start,Math.min(start+.19,next-.125),!!(i%2))
 })
}
faces(38,46,'spider',[38.625,39.5,40.125,41.125,41.875,42.375,43.375,44,44.5,45],
 [65,174,91,52,126,170,83,128,90],[355,413,315,384,456,374,285,422,353],'wire');
seal(45.3125,133,'spider');


// The lock is sampled once. A missed solid key leaves its matching shutter closed.
// Empty outlines contain no key. Flipping to reach one exposes the other pendulum.
change(46,'swing',95);gate(46,'dual',244);
deck(46,71.999,76);deck(46,71.999,246,246,{top:true});
function latch(q,upper,raised,empty=false){
 const h=raised?227:95,y=upper?600-h:h,id=relays.length;
 const l={q,y,upper,empty,bit:1<<id};
 relays.push(l);
 if(!empty){
  const start=q+.1875;
  l.door=wall(start,start+.105,upper?35:316,upper?277:570,{twin:!upper,guard:l.bit,art:'gate'});
 }else{
  l.door=wall(q-.07,q+.09,y-47,y+47,{twin:upper,art:'fin'})
 }
}
let raised=false;
for(const [i,q] of [46.875,47.875,48.875,50.25,51.75,52.75].entries()){
 tap(q);raised=!raised;latch(q+.625,i%2===1,raised)
}
for(const [i,q] of [54.375,55.5,56.5,57.875,59,60.125,61.375,62.25].entries()){
 tap(q);raised=!raised;
 const upper=i%3!==1;
 latch(q+.5625,upper,raised);latch(q+.8125,!upper,raised)
}
for(const [i,q] of [63.625,64.5,66,67.125,68.875,69.875,71.125].entries()){
 tap(q);raised=!raised;latch(q+.5625,!!(i%2),raised);
 if(i===1||i===3||i===5)latch(q+1,!(i%2),!raised,true)
}
gate(72,'dualOff',511);
faces(72,79,'ball',[72.625,73.375,74,74.625,75.625,76.375,77,77.625,78.375],
 [65,94,48,77,59],[273,252,225,277,237],'bind');
faces(79,85,'swing',[79.375,80.125,80.875,81.75,82.5,83.125,83.875,84.5],
 [83,57,121,91],[318,277,331,304],'bind');
wall(83.93,83.99,335,228,{art:'press'});
faces(85,92,'ball',[85.375,86.125,86.75,87.625,88.25,89,89.625,90.5,91.25],
 [95,155,112,105,78,148,88,64],[287,334,282,313,293,327,299,284],'bind');
gate(92,'mini',70,{center:true});change(92,'cube',112);
stones(92,96.625,[92.3125,92.9375,93.625,94.5,95.3125,96],[100,128,163,80,126,160,105],'small');
tap(96.75);deck(96.625,98,105);
const breast=wall(96.98,97.075,104,147,{art:'press'});
attack(2,96.875,97,105,{o:breast});seal(97,217,'cube');

gate(98,'big',70,{center:true});
flight(98,105,444,'ship',[[98.1875,.3125],[98.6875,.1875],[99.125,.25],[99.625,.1875],[100.0625,.1875],[100.5,.25],[101,.25],[101.625,.375],[102.1875,.1875],[102.75,.25],[103.375,.375],[103.9375,.1875],[104.5,.25]]);
change(105,'robot',119);
stones(105,112,[[105.1875,.125],[105.8125,.375],[106.625,.125],[107.25,.375],[108.0625,.125],[108.6875,.125],[109.3125,.3125],[110.125,.125],[110.75,.125],[111.375,.3125]],[100,72,181,158,260,224,195,293,260,228,312],'shell');
flight(112,119,288,'ship',[[112.25,0.408333],[113,0.3125],[113.625,0.4125],[114.375,0.345833],[115,0.475],[115.875,0.2625],[116.375,0.4125],[117.125,0.308333],[117.625,0.429167],[118.375,0.366667]]);
flight(119,126,323,'wave',[[119.25,.1875],[120,.4375],[120.5,.375],[121.25,.25],[121.875,.5],[122.75,.25],[123.25,.375],[124,.25],[124.625,.375],[125.375,.375]]);
wall(119.75,119.81,425,315,{art:'rib'});
change(126,'cube',91);
stones(126,131,[126.375,[127.1875,.3125],128.0625,128.875,129.625,130.375],[72,159,48,132,184,107,178],'scale');
// Three pairs of palms. Stay after the first choice, switch twice in the
// second pair, then wait through the last sweep.
faces(131,137,'spider',[131.625,133.5,134.25,135.875],
 [62,172,76,128,42,125,90],[338,413,289,322,374,446,329],'iris');
for(const [q,y] of [[132.625,104],[136.625,344]]){
 const o=wall(q,q+.16,y-64,y+65,{art:'press'});attack(4,q,q,y,{o})
}
faces(137,142,'ball',[137.625,138.375,139,139.875,140.625,141.375],
 [75,112,95,53,119,84],[239,249,262,210,270,228],'iris');
saucer(142,146,124,[142.375,143,143.5,144.125,144.625,145.25],[151,196,211,255,268,305]);
change(146,'cube',120);deck(146,146.55,101);
tap(146.375,146.8125,147.625);orb(146.8125,244);
deck(147.125,147.77,259,259,{style:'scale'});
wall(146.625,147.04,50,146);wall(147.828,147.975,184,317);
seal(148.25,295,'cube');attack(4,148.25,148.25,295);
deck(148.065,148.375,276);
deck(148.375,149.1,276,190,{need:4,style:'dawn'});
deck(149.1,152,190,190,{need:4,style:'dawn'});

// A high route over the detached breastplate, using a suspended booster.
const branch=[ [128.0625,.075],[128.5,.075],[129.5,.075],[130.375,.075] ];
const lower=keys.map(k=>k.slice());
keys.splice(keys.findIndex(k=>k[0]===128.0625),4,...branch);
orb(128.5,185,'pink');
for(const o of track.beds)if(o.a>128.25&&o.a<130.5)o.lane=2;
for(const o of track.haz)if(o.a>128.5&&o.a<130.5)o.lane=2;
deck(128.87,129.63,231,231,{lane:1,style:'scale'});
deck(129.875,130.52,280,280,{lane:1,style:'scale'});
wall(129.7,129.82,183,289,{lane:1});
wall(130.56,130.73,180,323,{lane:1});
// Armour leaves its socket, rotates and engages at the scheduled beat.
// Rails enter before the player can reach their first supported point.
for(const o of track.beds){
 if((o.style==='shell'||o.style==='scale')&&o.a!==105&&o.a!==126){
  o.build=o.a-.48
 }
}
// Rates only affect the first input after countdown, then ease back to 1.
level.restartRates=[1,.75,1,1,1,1,1,1,1,1,.8,1,1,.85,.75,1,1,.75];
// tick, x, y, vy, mode, speed, restart overrides
const gems=level.gems=savePoints([
 [1834,3319.5,149.847222222,813.333333333,"cube",1,{grounded:false,rot:-28.499334125,damage:0,lane:0,locks:0}],
 [3479,6552.9225,362.859375,360.208333333,"robot",1.13,{grounded:false,rot:-56.298092202,lastGround:14.25,robotHold:0.114166667,damage:0,lane:0,locks:0,usedOrbs:[]}],
 [5100,9312.2,337.657894737,0,"ufo",0.96,{grounded:true,rot:-58.122613552,lastGround:21.245833333,damage:1,lane:0,locks:0,struck:20.75,usedOrbs:[]}],
 [7200,13377.8,345,0,"wave",1.06,{size:30,grounded:true,rot:-58.122613552,lastGround:22,damage:1,lane:0,locks:0,struck:20.75,usedOrbs:[]}],
 [8205,15242.075,465.7605,276.024,"wave",1.06,{size:30,grounded:false,rot:-58.122613552,lastGround:30,damage:1,lane:0,locks:0,struck:20.75,usedOrbs:[]}],
 [10965,20652.462500001,120.875,0,"spider",1.15,{grounded:true,rot:-75.697218815,lastGround:45.683333333,damage:2,lane:0,locks:0,struck:45.3125,lastFace:1,usedOrbs:[]}],
 [12211,22852.65,95,0,"swing",1,{grounded:true,rot:-83.53537671,lastGround:50.875,twin:{y:505.035590278,vy:0,grounded:true,rot:83.53537671},damage:2,lane:0,locks:15,struck:45.3125,lastFace:1,usedOrbs:[],dual:true}],
 [15045,28322.974999998,95,0,"swing",1.14,{grounded:true,rot:-83.53537671,lastGround:62.683333333,twin:{y:493.167844403,vy:0,grounded:true,rot:83.53537671},damage:2,lane:0,locks:1048575,struck:45.3125,lastFace:1,usedOrbs:[],dual:true}],
 [16891,31819.789999997,95,0,"swing",1.08,{grounded:true,rot:-83.53537671,lastGround:70.375,twin:{y:500.951257657,vy:0,grounded:true,rot:83.53537671},damage:2,lane:0,locks:385875967,struck:45.3125,lastFace:1,usedOrbs:[],dual:true}],
 [19954,37548.344999999,309.956597222,-34.166666667,"swing",0.91,{grounded:false,rot:-90.152218815,lastGround:83.125,twin:{y:372.975977773,vy:0,grounded:true,rot:83.53537671},damage:2,lane:0,locks:-1224736769,struck:45.3125,lastFace:1,flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}],
 [21975,41400.725000004,235.795833333,863.333333333,"ball",1.14,{gdir:-1,grounded:false,rot:-76.061034605,lastGround:91.25,twin:{y:372.975977773,vy:0,grounded:true,rot:83.53537671},damage:2,lane:0,locks:-1224736769,sub:false,flux:false,web21:false,struck:45.3125,glideTrim:0,glideOn:0.216666667,glideAge:0.283333333,glideDown:false,lastFace:1}],
 [23400,43920.2,117,0,"cube",1,{size:24,grounded:true,rot:-86.392054275,lastGround:97.495833333,mini:true,damage:3,lane:0,locks:-1224736769,struck:97,lastFace:1,usedOrbs:[]}],
 [26775,50125.962500003,332.8203125,398.125,"robot",0.97,{grounded:false,rot:-115.667676927,lastGround:111.375,robotHold:0.1725,damage:3,lane:0,locks:-1224736769,struck:97,lastFace:1,usedOrbs:[]}],
 [30334,56716.305,104.847222222,813.333333333,"cube",1.09,{grounded:false,rot:-117.899755906,twin:{y:372.975977773,vy:0,grounded:true,rot:83.53537671},damage:3,lane:0,locks:-1224736769,struck:97,lastFace:1,flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}],
 [31350,58654.325000001,425.041666667,160,"cube",1.09,{grounded:false,rot:-133.296793865,lastGround:-9,damage:3,lane:1,locks:-1224736769,struck:97,lastFace:1,usedOrbs:[1]}],
 [33390,62698.4,134.970833333,338.333333333,"ball",1.12,{gdir:-1,grounded:false,rot:-119.483899129,lastGround:139,twin:{y:372.975977773,vy:0,grounded:true,rot:83.53537671},damage:3,lane:1,locks:-1224736769,sub:false,flux:false,web21:false,struck:97,glideTrim:0,glideOn:0.366666667,glideAge:0.258333333,glideDown:false,lastFace:1,usedOrbs:[1]}],
 [34966,65508.269999997,342.714409722,-387.916666667,"ufo",0.94,{grounded:false,rot:-116.286004392,lastGround:145.25,damage:3,lane:1,locks:-1224736769,struck:97,lastFace:1,usedOrbs:[1]}]
],350);
const gemY=[],speedY={};
gems.forEach((g,i)=>{
 const y=()=>camY+(H-(W<500?223:98))/SCALE;
 Object.defineProperty(g,'cy',{get:y});
 Object.defineProperty(gemY,i,{get:y})
});
// Cache only the static neon rings. Symbols and teleport traces still
// use the live transform. Bound the atlas by colour, not by level time.
const halos=new Map();
level.paintRings=(st,paint)=>{
 let c=halos.get(st[0]);
 if(!c){
  c=document.createElement('canvas');c.width=192;c.height=288;
  const g=c.getContext('2d',{willReadFrequently:true});g.translate(96,144);g.scale(1.5,1.5);
  paint(g,st);halos.set(st[0],c)
 }
 ctx.drawImage(c,-64,-96,128,192)
};
const columns=new Map();
level.portalY=p=>{
 if(!columns.has(p)){
  const group=level.portals.filter(q=>q.type!=='teleportExit'&&q.t===p.t).sort((a,b)=>gateY.get(b)-gateY.get(a));
  group.forEach((v,i)=>columns.set(v,[i,group.length]))
 }
 const [i,count]=columns.get(p);
 if(totalTime>p.t+.065||state==='countdown'&&p.t<=totalTime)return camY-260;
 const top=W<500?325:174,step=Math.min(146*SCALE,(H-top-51)/Math.max(1,count-1));
 const y=Math.max(top+i*step,Math.min(H-51-(count-i-1)*step,SY(gateY.get(p))));
 return camY+(H-y)/SCALE
};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=97,{value,sharedSound:true});
level.portals.sort((a,b)=>a.t-b.t||Number(a.type==='teleport')-Number(b.type==='teleport'));
cuts.sort((a,b)=>a.time-b.time);
const schedule=Array.from({length:Math.ceil(duration)+2},(_,s)=>cuts.filter(a=>a.warn<s+1&&a.q+.6>=s));
function spark(name,x,y,c,i=0){
 burst(x,y,c,name==='warn'?5:14,165);
 if(name==='counter'||name==='bridge')rings.push({x,y,r:13,life:.32,max:.32,color:c});
 sfx.zero(name,i)
}
sfx.zero=(name,i)=>{
 if(!AC||!soundOn)return;
 const t=AC.currentTime,f=[262,330,494,659,784][i];
 if(name==='warn')tone(f,t,.28,['triangle','sine','square','triangle','sine'][i],i===2?.08:.16,f*[1.48,.5,1.12,2,.72][i]);
 if(name==='attack'){noise(t,.15,.11,'bandpass',f*2);tone(f/2,t,.19,'sawtooth',.054,53)}
 if(name==='bridge')tone(740,t,.19,'sine',.15,1320);
 if(name==='counter')tone(392,t,.37,'triangle',.24,1568);
 if(name==='hurt'){noise(t,.34,.24,'lowpass',1270);tone(172,t,.35,'square',.09,41)}
 if(name==='break'){noise(t,.55,.32,'lowpass',2300);for(const n of [50,57,62,66,76])tone(midiHz(n),t,1.45,'triangle',.14)}
};
level.interact=(t,jumped)=>{
 if(player.damage===4){
  // Ignore stray taps during the three-second release. The failure
  // path still meets the interlock if the fourth seal was missed.
  player.vy=0;player.grounded=true;
  player.y=19+(t<149.1?276-86*Math.max(0,t-148.375)/.725:190)
 }
 // A spider changes surfaces instantly. Do not draw a streak across the danger line.
 if(player.mode==='spider'&&player.lastFace!==player.gdir){trail.length=0;player.lastFace=player.gdir}
 if(at(128.6875,t))player.lane=player.y>222?1:2;

 if(player.dual){
  const b=player.twin;
  const targetY=600-player.y;
  if(t<54)b.y=targetY;
  else b.y+=(targetY-b.y)*(1-Math.exp(-dt*16));
  b.rot=-player.rot;
  for(const l of relays){
   if(l.empty){if(t>=l.q-.13&&t<l.q+.1&&Math.abs((l.upper?b.y:player.y)-l.y)<64)player.miss='空鎖別翻面';continue}
   if(!at(l.q,t))continue;
   if(Math.abs((l.upper?b.y:player.y)-l.y)<=53){
    player.locks|=l.bit;
    spark('bridge',X(l.q),l.y,l.upper?pink:blue);
    burst(X(l.door.a),(l.door.y+l.door.z)/2,blue,12,148)
   }else player.miss='沒接到亮鎖'
  }
 }
 for(const a of schedule[t|0]){
  const {o,type,q,y}=a;
  if(at(a.warn,t))spark('warn',X(q),y,brass,type);
  if(at(a.time,t))spark('attack',X(q),y,'#ffca74',type)
 }
 for(const s of strikes){
  if(at(s.q,t)&&player.damage===s.id-1&&player.mode===s.mode&&Math.abs(player.y-s.y)<47&&(s.id!==2||player.gdir===1)){
   player.damage=s.id;player.struck=s.q;spark('counter',player.x,player.y,brass)
  }
  if(at(s.q,t)&&player.damage<s.id){player.miss='錯過金靶，重試';die();return}
  if(at(s.q+.125,t)&&player.damage===s.id)spark(s.id===4?'break':'hurt',player.x,player.y,'#fffbd2')
 }
};
// Pickups follow the two playable arcs, including the split at 128.5 s.
for(const [t,y,lane] of [
 [1.385,227],[2.01,293],[2.635,342],[3.76,251],[5.01,361],[5.76,267],[6.385,319],[7.135,339],
 [8.635,228],[9.51,318],[10.135,314],[11.76,332],[12.385,324],[13.26,419],[13.885,378],[15.51,207],
 [16.0725,245],[16.635,276],[17.1975,326],[18.385,296],[19.01,322],[19.635,295],[22.6375,342],[23.7333,278],
 [24.8875,296],[25.6083,453],[26.8417,407],[27.9833,382],[28.9667,518],[29.6583,626],[31.1708,324],[32.1875,397],
 [33.2333,342],[34.0125,417],[35.4208,462],[36.3583,514],[37.3875,521],[38.78,381],[39.0925,385],[39.655,139],
 [40.405,324],[40.8425,354],[41.4675,105],[41.78,128],[42.0925,430],[42.655,174],[42.9675,187],[43.53,308],
 [43.78,286],[44.0925,106],[44.655,355],[44.905,389],[46.75,95],[48.375,95],[50.375,210],[52.25,227],
 [53.625,95],[54.625,160],[55.25,227],[55.875,97],[56.375,95],[57.25,227],[57.75,227],[58.375,95],
 [58.875,95],[59.875,227],[60.375,162],[61,95],[62,227],[63.75,112],[65.625,95],[67.25,210],
 [69,112],[70.625,95],[72.7833,129],[73.4083,236],[73.9083,109],[74.2833,217],[74.7208,207],[75.5333,68],
 [76.1583,226],[76.6583,121],[77.2833,203],[77.6583,248],[78.0333,88],[78.4708,97],[79.6583,182],[80.2833,248],
 [80.9083,79],[82.1583,129],[82.7833,209],[83.4083,226],[84.0333,155],[84.6583,264],[85.3425,135],[85.78,305],
 [86.155,307],[86.7175,143],[87.28,272],[88.03,123],[88.28,118],[88.78,278],[89.03,273],[90.03,307],
 [90.405,297],[90.9988,107],[91.28,102],[92.5958,212],[93.2208,240],[93.9708,266],[94.7833,192],[95.5958,238],
 [96.2833,272],[98.4188,429],[98.8263,388],[99.7638,359],[100.685,340],[101.9025,283],[102.935,259],[104.0763,182],
 [105.4475,212],[106.0725,205],[106.885,293],[108.3225,372],[108.9475,336],[110.385,405],[111.01,372],[112.4813,239],
 [112.8888,301],[113.81,220],[114.6225,239],[115.3888,306],[115.965,253],[117.0138,326],[118.2775,392],[119.4188,303],
 [120.2475,225],[121.1225,290],[122.0763,277],[123.0138,320],[123.8563,294],[124.7638,261],[126.6583,221],[127.4708,308],
 [128.4083,194],[128.7833,277,1],[129.1583,281,2],[129.7833,380,1],[129.9083,333,2],[130.6583,429,1],[130.6583,256,2],[131.655,368],
 [131.8738,385],[132.0925,383],[132.3113,355],[132.53,329],[132.7488,301],[133.1863,276],[133.4988,287],[134.03,145],
 [134.4675,327],[134.6863,339],[134.905,350],[135.1238,364],[135.3425,379],[136.0613,142],[136.28,134],[136.4988,127],
 [136.7175,119],[138.2833,234],[138.5333,201],[138.7833,118],[139.0333,115],[139.2833,225],[139.875,198],[141.0958,247],
 [141.3458,236],[141.5958,168],[141.8458,108],[142.51,209],[142.9475,170],[143.3225,256],[143.8225,301],[144.635,282],
 [145.135,296],[145.5725,373],[146.6583,250],[147.0333,375],[147.9083,408],
])level.coins.push({t,x:X(t),y,lane});
// One in-run pickup per pair, whichever route collected it. A retry
// before the fork cannot cash in its counterpart a second time.
const sharedCoins=level.coins.filter(c=>c.lane===1);
level.coins.filter(c=>c.lane===2).forEach((c,i)=>{
 const other=sharedCoins[i];
 Object.defineProperty(c,'banked',{get:()=>other.banked,set:value=>{other.banked=value}})
});
level.coinMax=level.coins.length-sharedCoins.length;

// Six skies share a design scale, independent of the scrolling track.
const skies=[
 ['#101941','#563d8d','#ff9856','#ffd482'],
 ['#041339','#005099','#14e2df','#71fdff'],
 ['#1e104f','#792794','#f85bb2','#ffd2ee'],
 ['#080c32','#253cd6','#9853ff','#9daaff'],
 ['#04172c','#124b68','#348786','#ffcf77'],
 ['#102456','#1a6db1','#8beafa','#fff1b9']
];
const stroke=(p,c,w=2)=>poly(p,null,c,w);
function plate(i){
 const c=document.createElement('canvas'),g=c.getContext('2d',{alpha:false,willReadFrequently:true});
 c.width=W;c.height=H;
 const [far,mid,near,lit]=skies[i],r=Math.min(H,W*.8);
 const grad=g.createLinearGradient(0,0,0,H);
 grad.addColorStop(0,far);grad.addColorStop(.65,mid);grad.addColorStop(1,near);
 g.fillStyle=grad;g.fillRect(0,0,W,H);
 // Recessed armour inside the six chambers, far behind the playfield.
 g.save();g.translate(W*.55,H*.45);g.rotate([-.32,.48,0,-.12,.79,0][i]);
 for(let side of [-1,1]){
  g.save();g.scale(side,1);
  for(let j=0;j<=i+2;j++){
   const x=r*(.23+j*.18),h=r*(.16+.27*Math.sin(i+j*.73));
   g.beginPath();g.moveTo(x,-H);g.lineTo(x,h-r*.21);g.lineTo(x+r*.17,h);
   g.lineTo(x+r*.09,H);g.lineTo(W*2,H);g.lineTo(W*2,-H);
   g.fillStyle=j%2?mid+'44':far+'72';g.fill()
  }
  g.restore()
 }
 g.restore();
 // Phase-specific silhouette of the actuator behind the mask.
 g.save();g.translate(W*[.64,.38,.54,.75,.42,.56][i],H*[.4,.58,.5,.39,.46,.63][i]);
 g.scale(r,r);g.globalAlpha=.38;
 for(let d of [-1,1]){
  g.save();g.scale(d,1);
  const profiles=[
   [0,-.8,.28,-.58,.21,-.28,.49,.2,.15,.46,0,.18],
   [.14,-1,.6,-1,.42,-.24,.26,.05,.29,.44,.08,.15],
   [.19,-.85,.48,-.6,.33,-.26,.49,.2,.24,.68,.14,.3],
   [0,-1,.65,-1,.43,-.23,.1,.21,0,.32],
   [.12,-.3,.61,-.83,.53,-.07,.77,.12,.11,.52],
   [.01,-.62,.34,-.36,.72,-.51,.42,.12,0,.82]
  ];
  const hull=profiles[i];g.beginPath();
  for(let j=0;j<hull.length;j+=2)g.lineTo(hull[j],hull[j+1]);
  g.fillStyle=far;g.fill();g.restore()
 }
 g.restore();
 const glow=g.createRadialGradient(W*.58,H*.38,0,W*.58,H*.38,r);
 glow.addColorStop(0,lit+'58');glow.addColorStop(1,far+'00');
 g.fillStyle=glow;g.fillRect(0,0,W,H);g.fillStyle='#07102f88';g.fillRect(0,0,W,H);
 return c
}
function backdrop(t){
 const i=sceneIndex(t),a=scenes[i][0],mix=i?smooth21(a,a+.54,t):1;
 if(!views[i])views[i]=plate(i);
 ctx.save();
 if(mix<1){if(!views[i-1])views[i-1]=plate(i-1);ctx.drawImage(views[i-1],0,0)}
 ctx.globalAlpha=mix;ctx.drawImage(views[i],0,0);ctx.globalAlpha=1;
 ctx.restore()
}
function target(a){
 let y=a.y;
 return [Math.max(20,Math.min(W-20,player.mirror?W-SX(X(a.q)):SX(X(a.q)))),Math.max(80,Math.min(H-24,SY(y)))]
}
// Both runners share the same camera column. Reserve the full rotating
// silhouette (including the twin ring) plus 1.5 more widths on the attack side.
function runnerWidth(){
 const size=player.size*SCALE;
 return Math.max(24,Math.min(size*1.4,Math.max(size,24)))*1.8
}
function boundary(){
 return SX(player.x)+2*runnerWidth()+5
}
function beyond(x,r){
 return (player.mirror?W-x:x)-r>boundary()
}
function position(t){
 const vertical=W<H,u=Math.min(W/375,H/390);
 const i=sceneIndex(t),beat=calm.matches?0:t;
 const sweep=(1-Math.cos(beat*1.48))*.5;
 const climb=smooth21(126,148,t),end=smooth21(148.25,149.85,t);

 const side=player.gdir<0?-1:1;
 const trackSide=Math.sin(beat*3.2);
 const [a,b,r]=[
  [.39+.39*smooth21(0,7,t)+.115*Math.sin(beat*.97),.32+.075*sweep,1.08-.54*smooth21(0,5,t)+.19*sweep],
  [.66+.13*Math.cos(beat*.82),.47+.16*Math.sin(beat*1.13),.82+.18*sweep],
  [.54+.09*Math.sin(beat*.76),.50,1.22+.20*sweep],
  [.58+.22*Math.cos(beat*1.02),.51+.115*trackSide,.71+.23*sweep],
  [t<119?.74+.09*Math.sin(beat):.49+.06*sweep,t<119?.45+.14*Math.sin(beat*.88):.34+.09*sweep,t<119?.74+.16*sweep:1+.18*sweep],
  [.82-.32*climb,.32+.125*climb,.51+1.13*climb]
 ][i];
 let x=W*a,y=H*b,z=u*r;
 if(vertical){
  const roof=Math.max(110,Math.min(H*.16,170)),floor=H*.43;
  const gap=i===2?SY(566)-34:floor;
  x=W*[.32+.4*smooth21(0,15,t)+.09*Math.sin(beat),.34+.3*sweep,.5,.5+.28*Math.sin(beat*1.4),.5+.21*Math.cos(beat*.8),.67-.17*climb][i];
  y=roof+Math.max(46,(gap-roof)*(.48+(i===1||i===3?.105*trackSide:0)));
  z=Math.min(u*r,(gap-roof)/228,W/375*(i===5?.49+.52*climb:.85));
  z=i===2?Math.max(.34,z*.79):Math.max(.36,z);
  if(i===5){z=(.42+.68*climb)*u;y=roof+z*91}
  if(i===3)y+=side*16;
 }else if(i===2){
  // Set the pupil between the two outer rails.
  y=SY(t<54?300:t<63?445:273);
  const shift=smooth21(51,52.5,t)-smooth21(62.9,63.6,t);
  x+=(W*.72-x)*shift;z+=(u*.82-z)*shift
 }else if(i===3&&t>=92)y=H*.31;
 if(i===5&&t<142&&!vertical)y=u*(79+7*Math.sin(beat*.84));
 if(i===5&&t>=142&&!vertical)y=H*(.33+.08*smooth21(145,148,t));
 if(i===5){y+=(H*.46-y)*end;x+=(W*.5-x)*end}
 // The pursuing eye stays behind spent ribs. During a portal approach
 // lift the pupil into the clear band above the rings.
 if(!vertical){
  if(i===0&&t>18)x=W*(.72-.38*smooth21(18,21,t));
  if(i===3&&t>95.5)x=W*(.55-.45*smooth21(95.5,97.55,t));
  if(i===3&&t<92){
   // Follow the locked surface, staying on the far side of the press.
   x=W*(player.mirror?.32:.68)+W*.14*Math.sin(beat*.93);
   const sample=t-.23;
   const rails=track.beds.filter(o=>o.a<=sample&&o.e>=sample);
   const lo=rails.find(o=>!o.top),hi=rails.find(o=>o.top);
   const base=lo?height(lo,sample):85,high=hi?height(hi,sample):t<85?288:395;
   y=SY((base+high)/2-side*21);
   z=u*(.86+.22*sweep)
  }
  if(i===5&&t>=141.75){
   const up=smooth21(141.75,142.4,t)-smooth21(146,147,t);
   y=y*(1-up)+83*u*up;
   x+=W*.21*up
  }
  if(i!==1&&i!==4&&t<148.25){
   let dodge=0;
   for(const g of level.portals){
    if(g.type!=='teleport'||g.t<t-.07||g.t>t+4)continue;
    const gx=player.mirror?W-SX(g.x):SX(g.x);
    dodge=Math.max(dodge,1-smooth21(64*z+22,64*z+130,Math.abs(x-gx)))
   }
   y+=(80*u-y)*dodge
  }
 }else if(i===4){y=111+66*u;z=(t<119?.53:.76)*u;x=W*(t<119?.7+.1*trackSide:.51)}
 // Approach the strike from the runner's side of the final shutter.
 if(t>=146.25){
  const close=smooth21(146.25,147.72,t)*(1-smooth21(148.25,149.55,t));
  x+=(W*(vertical?.26:.207)-x)*close;
  y+=((vertical?H*.25:H*.36)-y)*close
 }
 // Keep the entire mask ahead of the player, including after a mirror gate.
 const edge=boundary();
 z=Math.max(.1,Math.min(z,(W-edge)/226));
 const near=161-8*smooth21(145,147,t);
 if(i===5&&!vertical)z*=1-.12*smooth21(145,147,t)*(1-end);
 const centre=Math.max(edge+near*z,Math.min(W-65*z,player.mirror?W-x:x));
 return [player.mirror?W-centre:centre,y,z]
}
// Hinged links behind the playable plane, with an explicit wrist at
// the warning target. The claws converge before the attack beat.
function reachArm(x,y,u,v,k,color,flip){
 const dx=u-x,dy=v-y,l=Math.hypot(dx,dy);
 if(l<20)return;
 const m=Math.min(1.35,Math.min(W,H)/420),bend=flip*(1.24-k*.8)*Math.min(l*.38,96);
 const ex=(x+u)/2-dy/l*bend,ey=(y+v)/2+dx/l*bend;
 ctx.save();ctx.lineJoin='round';
 const path=[x,y,ex,ey,u,v];
 stroke(path,'#091734',21*m);stroke(path,'#345474',13*m);stroke(path,'#142847',7*m);
 circle(ex,ey,13*m,steel,'#426482',3*m);
 if(!beyond(u,54*m)){ctx.restore();return}
 circle(u,v,14*m,steel,'#77acbe',2*m);circle(u,v,7*m,'#4191ac');
 ctx.translate(u,v);ctx.rotate(Math.atan2(v-ey,u-ex));ctx.scale(m,m);
 for(const d of [-1,1]){
  ctx.save();ctx.scale(1,d);ctx.rotate(.58*(1-k));
  poly([0,8,12,23,34,21,46,5,30,12,19,11,8,2],'#79a7c5',steel,3);ctx.restore()
 }
 ctx.restore()
}
// Round off the turbine on the approach side, outside the runner corridor.
function turbineEdge(){
 const x=boundary(),r=Math.min(H*.42,(W-x)*.55);
 ctx.beginPath();ctx.moveTo(x+r,0);ctx.lineTo(W,0);ctx.lineTo(W,H);ctx.lineTo(x+r,H);
 ctx.bezierCurveTo(x-r*.32,H,x-r*.32,0,x+r,0);ctx.closePath();ctx.clip()
}
const light=['#ffcc61','#6af8ff','#ff87f3','#b09bff','#91fff4','#84ffff'];
// The armour changes only on a hit. Cache the bevels, vents and broken
// crown separately so the pupil, eyelid and talons can move independently.
const masks=new Map();
function maskPlate(i,n){
 const key=i*4+n;
 if(masks.has(key))return masks.get(key);
 const c=document.createElement('canvas');c.width=608;c.height=464;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.translate(304,232);g.scale(2,2);g.lineJoin='round';
 const dark='#091638',rim=i===2?'#594879':'#36567c',bone=i===2?'#574472':i===5?'#395676':'#7496b3';
 function shape(p,f,e){
  g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
  g.closePath();g.fillStyle=f;g.fill();
  if(e){g.strokeStyle=e;g.lineWidth=4;g.stroke()}
 }
 for(const [r,f,e] of [[89,dark,rim],[78,rim,dark],[69,dark,bone]]){
  g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=f;g.fill();
  if(r===69)g.setLineDash([9,8]);
  g.strokeStyle=e;g.lineWidth=4;g.stroke()
 }
 g.setLineDash([]);
 for(const d of [-1,1]){
  g.save();g.scale(d,1);
  if(n>=3){g.translate(27,0);g.rotate(.29)}
  shape([1,-62,14,-104,38,-78,95,-92,78,-36,53,-13],bone,dark);
  shape([17,-61,37,-74,86,-85,59,-52,51,-26],rim);
  shape([10,-61,31,-53,63,-57,43,-43],dark);
  if(n<2||d===1){
   shape([18,68,72,19,92,29,69,72,21,105],bone,dark);
   shape([28,86,80,34,62,72],rim)
  }
  if(n>=1&&d<0||n>=2)shape([47,-79,47,-64,60,-67,46,-45,66,-54],dark);
  g.restore()
 }
 masks.set(key,c);return c
}
function sentinel(t,warn,x,y,z){
 const phase=sceneIndex(t),s=calm.matches?0:t;
 const hit=t-(player.struck??-10),stun=calm.matches?0:Math.max(0,1-Math.abs(hit-.26)/.21);
 const n=player.damage-(hit<.125?1:0),kind=warn?.type;
 const ready=warn?smooth21(warn.warn,warn.time-.14,t):0;
 const open=n===4?smooth21(148.375,150.27,t):0;
 if(open===1)return;
 const lit=light[phase],dark='#081336',bone='#7695b6',shade=['#7672b1','#337ea9','#784783','#6258ae','#227b88','#277897'][phase];
 const rim=phase===2?'#463970':phase===5?'#324c72':'#53759b';
 ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.lineJoin='round';
 ctx.translate(stun*17,-stun*21);
 const disk=(a,b,r,f,e,w)=>circle(a,b,r,f,e,w);
 // Retract the near gauntlet before the runner reaches its sweep.
 for(let j=0;j<4;j++){
  if(j<n||n>=3)continue;
  const side=j%2?1:-1,up=j<2?1:-1;
  const reach=kind===0&&j===0?ready*48:kind===1?ready*27:0;
  if(!beyond(x+side*145*z,183*z))continue;
  ctx.save();ctx.globalAlpha=.27;ctx.scale(side,up);
  ctx.rotate(.065*Math.sin(s*3+j)+(kind===2?.31*ready:0));
  ctx.translate(79+reach*.48,27+14*Math.sin(s*2+j));
  poly([-20,-13,29,-18,68,10,55,27,2,14],dark,rim,3);
  disk(7,0,14,dark,shade,5);
  ctx.translate(61,19);ctx.rotate(.39+.21*Math.sin(s*2+j)+(kind===1?-.68*ready:kind===3?.44*ready:0));
  disk(0,0,20,dark,rim,3);
  ctx.translate(reach*.46,0);
  poly([13,-20,49,-28,78,-12,63,18,22,22,5,8],bone,dark,4);
  poly([13,6,51,-3,71,-11,60,14,23,19],shade);
  for(const d of [-1,1]){
   ctx.save();ctx.translate(60,d*11);ctx.scale(1,d);ctx.rotate(.08+.17*Math.sin(s*3+j)-ready*.39);
   poly([-7,2,12,15,42,9,55,-6,36,0,18,-7],dark,rim,2.6);ctx.restore()
  }
  ctx.restore()
 }
 ctx.globalAlpha=(1-open)*(t<148.25?.77:1);
 ctx.save();ctx.rotate(s*.16);
 const extent=105+open*750+(kind===4?ready*36:0);
 for(let j=0;j<12;j++){
  ctx.rotate(Math.PI/6);
  if(n===3&&j%3!==1)continue;
  const a=x+z*(stun*17+Math.cos(s*.16+(j+1)*Math.PI/6)*(extent+25));
  if(!beyond(a,z*34))continue;
  poly([extent,0,extent+21,-17,extent+51,-11,extent+36,5,extent+8,12],dark,rim,2)
 }
 ctx.restore();
 const mask=maskPlate(phase,Math.min(n,3));
 if(open){
  for(const d of [-1,1]){
   const dx=d*open*210;
   if(d<0&&!beyond(x+(dx-152)*z,0))continue;
   ctx.drawImage(mask,d<0?0:304,0,304,464,dx+(d<0?-152:0),-116-open*92,152,232)
  }
 }else ctx.drawImage(mask,-152,-116,304,232);
 disk(0,0,58,dark,stun>.45?brass:rim,3);
 ctx.save();ctx.scale(1,Math.max(.04,1-.32*ready-.78*stun-.2*(n===2)-open));
 const eye=ctx.createRadialGradient(0,0,12,0,0,53);
 eye.addColorStop(0,'#fff');eye.addColorStop(.6,lit);eye.addColorStop(1,shade);
 disk(0,0,53,eye,bone,3);
 const [tx,ty]=warn?target(warn):[player.mirror?W-SX(player.x):SX(player.x),SY(player.y)];
 const ang=Math.atan2(ty-y,tx-x);ctx.translate(Math.cos(ang)*12,Math.sin(ang)*12);
 disk(0,0,31,'#db641f',brass,2);disk(0,0,24,dark,lit,3);
 if(kind===3)stroke([-16,0,0,-14,16,0,0,14,-16,0],lit,3);
 else if(kind===2)stroke([-14,-7,0,5,14,-7],lit,5);
 else disk(0,0,ready*9+4,lit);
 disk(-10,-13,6,'white');ctx.restore();
 ctx.restore()
}


// Carry the broken limb down to its exact support points, then send
// the second one tumbling away. The armour hinges split on strike three.
function rupture(t,x,y,z){
 const h=t-player.struck;
 if(!(h>=0&&h<.82))return;
 const id=player.damage;
 if(id===4||!beyond(x-118*z,24*z))return;
 const k=calm.matches?1:smooth21(0,id===1?.11:.65,h);
 ctx.save();
 if(id===1){
  if(k>=1){ctx.restore();return}
  const l=SX(X(20.86)),r=SX(X(22)),b=SY(267),q=SY(418);
  if(!beyond(x-118*z+(l-x+118*z)*k,8)){ctx.restore();return}
  ctx.translate(x-118*z+(l-x+118*z)*k,y+46*z+(b-y-46*z)*k);
  ctx.rotate(Math.atan2(q-b,r-l)*k);
  ctx.scale((.39+.61*k)*Math.hypot(r-l,q-b)/300,.8)
 }else{
  if(!beyond(x+108*z+k*W*.15,z*(id===3?86:216))){ctx.restore();return}
  ctx.translate(x+108*z+k*W*.15,y+59*z+H*k*k);
  ctx.rotate(k*3.7);ctx.scale(z*.7,z*.7);ctx.globalAlpha=1-k
 }
 if(id===3){
  poly([-52,-12,26,-52,107,37,35,4,11,25],steel,brass,4);
  poly([-43,-9,23,-42,47,-9,12,6],'white')
 }else{
  poly([0,0,300,0,280,43,64,52,9,33],steel,brass,4);
  for(let j=28;j<300;j+=71)circle(j,22,14,steel,brass,4)
 }
 ctx.restore()
}
function releaseSky(t,x,y){
 if(t<126)return;
 const k=player.damage===4?smooth21(148.25,150.78,t):0;
 const r=Math.hypot(W,H);
 ctx.save();turbineEdge();ctx.translate(x,y);
 ctx.rotate(calm.matches?0:t*.07);
 for(let i=0;i<12;i++){
  ctx.rotate(Math.PI/6);
  const d=Math.min(W,H)*(.45+.075*Math.sin(i*9))+r*k;
  if(d>r*.86)continue;
  poly([d,-d*.22,d*1.4,-d*.23,r,-r*.24,r,r*.26,d*1.7,d*.18,d,d*.22],'#0a134995','#f4ce8a99',1.5);
  stroke([d+12,0,d+37,-4,d+74,-4],brass,2)
 }
 ctx.restore()
}
// The arm is scenery. Its tip follows the nearest threatening surface.
let nova;
function drawFight(t){
 const warn=schedule[t|0].filter(a=>t>=a.warn&&t<a.time);
 const [x,y,z]=position(t);
 ctx.save();
 ctx.globalAlpha=t>=148.25?1:.16;
 releaseSky(t,x,y);
 for(const a of warn.slice(0,2)){
  const [u,v]=target(a);
  reachArm(x,y,u,v,smooth21(a.warn,a.time,t),blue,u>x?-1:1)
 }
 ctx.restore();
 sentinel(t,warn[0],x,y,z);
 rupture(t,x,y,z);
 if(player.struck){
  const h=t-player.struck,final=player.damage===4;
  if(h>=0&&h<.23){
   const k=Math.min(1,h*8),px=SX(player.x),py=SY(player.y);
   stroke([px,py,x,y],brass,6);stroke([px,py,x,y],'white',2);
   circle(px+(x-px)*k,py+(y-py)*k,7,'white')
  }
  if(h>.125&&h<(final?3.1:.8)){
   const k=(h-.125)/(final?2.975:.675),r=final?Math.hypot(W,H)*.68:142;
   ctx.save();ctx.globalAlpha=1-k;
   if(final&&!calm.matches){
    if(!nova){
     nova=document.createElement('canvas');nova.width=nova.height=320;
     const g=nova.getContext('2d',{willReadFrequently:true}),flash=g.createRadialGradient(160,160,0,160,160,160);
     flash.addColorStop(0,'#fffffa');flash.addColorStop(.18,'#ffdc68db');flash.addColorStop(.47,'#79f3ff75');flash.addColorStop(1,'#ffffff00');
     g.fillStyle=flash;g.fillRect(0,0,320,320)
    }
    const radius=162+k*160;
    ctx.drawImage(nova,x-radius,y-radius,radius*2,radius*2);
    for(const d of [-1,1]){
     ctx.save();ctx.translate(x,y);ctx.scale(d,1);
     for(let j=0;j<7;j++){
      const w=(.52+k)*Math.min(300,W*.37)*(1-j*.064);
      ctx.rotate(.165);
      poly([0,0,w*.65,-w*.35,w,-w*.63,w*.82,-w*.34,w*.49,-w*.2],j%2?'#fff4bb':'#eeffff',brass,1.5)
     }
     ctx.restore()
    }
   }
   if(!calm.matches){
    circle(x,y,k*r,null,'#fffbd5',5);circle(x,y,k*r*.79,null,blue,2);
    for(let j=0;j<(final?46:21);j++){
     const ang=j*2.399963,d=(.23+j*.61803%1)*k*r;
     const b=x+Math.cos(ang)*d,c=y+Math.sin(ang)*d;
     if(!beyond(b,26))continue;
     poly([b,c,b-10*Math.cos(ang-.65),c-10*Math.sin(ang-.65),b-24*Math.cos(ang),c-24*Math.sin(ang)],j%2?'#fff8d9':brass)
    }
   }
   ctx.restore()
  }
 }
}
level.underlay=t=>{blades.length=0;ctx.save();if(player.mirror){ctx.translate(W,0);ctx.scale(-1,1)}drawFight(t);ctx.restore()};
function panel(o,t){
 if(o.e<t-2||o.a>t+5||o.lane&&player.lane&&o.lane!==player.lane)return;
 const a=SX(X(o.a)),b=SX(X(o.e));if(a>W+80||b< -80)return;
 const twin=o.a>=46&&o.a<72,top=o.top;
 function slab(l,r,y,h,up,col,lit,kind){
  const w=r-l;if(w<1)return;
  ctx.save();ctx.translate(l,y);ctx.transform(1,(h-y)/w,0,up?-1:1,0,0);
  if(!lit){
   ctx.setLineDash([6,6]);stroke([0,0,w,0],col,2);ctx.restore();return
  }
  const d=Math.min(w*.35,kind==='arm'?51:kind==='pair'?13:26);
  if(o.a>=126&&o.a<148.25){
   const h=Math.min(47,w*.59);
   poly([0,0,w,0,w*.84,h*.7,w*.27,h,0,h*.36],steel,brass,2);
   poly([2,4,w-4,4,w*.63,h*.57,w*.25,h*.77],'#69bde4');
   if(w>24)circle(w*.31,h*.43,Math.min(7,h*.24),steel,brass,2)
  }else if(kind==='arm'){
   poly([0,0,w,0,w-23,42,62,53,8,33],steel,brass,3);
   for(let j=28;j<w;j+=71)circle(j,22,14,steel,brass,4)
  }else if(kind==='scale'||kind==='shell'){
   poly([0,0,w,0,w*.82,d,w*.38,d*1.75,12,d],steel,brass,2);
   poly([3,4,w-8,4,w*.39,d*1.36],'#4fc3e6');
   stroke([w*.16,10,w*.37,d,w*.68,10],brass)
  }else{
   poly([0,0,w,0,w-d*.52,d,d*.45,d],steel,'#060e28',3);
   poly([0,3,w,3,w-d,d*.5,d*.4,d*.5],col+'55');
   if(kind==='bot'||kind==='rip')poly([5,d,w-8,d,w*.65,d*2.5,w*.23,d*1.9],'#18214b',col+'88');
   for(let j=15;j<w-10;j+=32)stroke([j,d*.78,j+9,d*.52],brass,2)
  }
  stroke([0,0,w,0],col,4);stroke([0,-2,w,-2],'white',1.25);ctx.restore()
 }
 const col=o.build||o.style==='shell'||o.style==='scale'?'#77fff4':o.need?brass:blue;
 const clear=active(o,t);
 if(o.style==='arm'&&clear&&t<20.86)return;
 if(o.build&&!clear){
  const y=SY(o.y),h=SY(o.z);
  ctx.save();ctx.setLineDash([6,5]);
  stroke([a,y,b,h,b-6,h+13,a+6,y+13,a,y],'#89cbe0',1.6);
  ctx.setLineDash([]);
  for(const [x,v,d] of [[a,y,1],[b,h,-1]])
   stroke([x,v+7,x,v-4,x+7*d,v-4],'#a2deff',2);
  ctx.restore();return
 }
 if(o.pull){
  const k=smooth21(o.pull-.02,o.pull+.32,t);if(k>=1)return;
  ctx.save();ctx.globalAlpha=.78*(1-k);
  slab(a+(b-a)*k,b,SY(o.y)-k*122,SY(o.z)-k*122,false,'#ffb07e',true,'pull');ctx.restore();return
 }
 slab(a,b,SY(o.y),SY(o.z),top,col,clear,o.style);
 if(twin)slab(a,b,SY(600-o.y),SY(600-o.z),!top,pink,true,o.style)
}
// Shared drawHazard owns the red collision silhouette and serrations.
// All silver hardware behind it is non-lethal.
const blades=[];
level.obstacleBack=(o,t,g,scale,l,r,w)=>{
 if(t>o.e+.055)return;
 const [lo,hi]=bounds(o,o.a),d=(hi-lo)*scale;
 const i=sceneIndex(o.a),dir=o.down?-1:1;
 const y=SY(o.down?lo:hi);
 if(!Number.isFinite(y))return;
 g.save();g.globalAlpha=.35;g.translate((l+r)/2,y-o.grade*w/2);
 g.transform(1,-o.grade,0,dir,0,0);
 const m=Math.max(7,Math.min(22,w*.49,d*.46));
 if(o.art==='rib'&&o.a>=119){
  g.restore();
  if(Math.min(w,d)<25){
   const inset=Math.min(4,w*.22);
   g.fillStyle='#ff1036';g.fillRect(l+inset,SY(hi)+2,w-inset*2,d-4)
  }else blades.push(o);
  return
 }
 if(Math.abs((l+r)/2-SX(player.x))<2*runnerWidth()+w/2+2*m+14){g.restore();return}
 if(o.art==='jaw'||o.art==='rib'){
  const jaw=o.art==='jaw',k=calm.matches?1:smooth21(o.a-1.22,o.a-.14,t);
  const h=jaw?m*2.5:d*.55;
  g.translate(0,(1-k)*38);
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1);
   const a=w/2;
   if(jaw){
    stroke([a+4,h,a+4,Math.min(d,h+100)],steel,9);
    stroke([a+4,h,a+4,Math.min(d,h+100)],brass,3)
   }
   poly([a-3,3,a+m*1.36,h*.55,a+m*1.05,h,a-4,h+m,a-6,8],jaw?'#679bbc':'#397896',steel,2);
   circle(a+7,h,7,steel,brass,1.6);circle(a+7,h,3,blue);g.restore()
  }
 }else if(!o.need&&d<200){
  g.translate(0,d);
  if(i===0){
   stroke([-w/2-4,-m,-w/2-4,4,w/2+4,4,w/2+4,-m],steel,7);
   stroke([-w/2-4,-m,-w/2-4,4,w/2+4,4,w/2+4,-m],brass,2)
  }else if(i===2){
   poly([-w/2-6,-4,0,-m,w/2+6,-4,0,8],steel,pink,2)
  }else if(i===3){
   for(const x of [-w/2,w/2])stroke([x,-d*.75,x,3],brass,6)
  }else if(i===5)circle(0,0,m,steel,brass,2)
 }
 g.restore()
};
// Render a short, evenly sampled glow instead of blurring 25–41 individual
// physics steps. Restore the original effects before the next simulation tick.
let fullTrail,fullDust;
// Steeper, shorter valleys leave a visible red core on the small wave
// blades. Keep the engine's exact tip coordinates and the dark outer keyline.
function bladeFace(o,t){
 const ring=sawProfile(hazardShape(o,t)),n=ring.length;
 const cx=SX((X(o.a)+X(o.e))/2),cy=SY((o.y+o.z)/2);
 for(let j=1;j<n;j+=2){
  const [a,b]=ring[j-1],[c,d]=ring[(j+1)%n];
  ring[j]=[(a+c)*.31+cx*.38,(b+d)*.34+cy*.32]
 }
 poly(ring.flat(),'#ff1235','#210e2c',1.35);
 ctx.beginPath();
 for(let j=0;j<n;j+=2){
  const [x,y]=ring[j];ctx.moveTo(x,y);
  for(const i of [-1,1]){
   const [a,b]=ring[(j+i+n)%n];ctx.lineTo(x+(a-x)*.91,y+(b-y)*.91)
  }
  ctx.closePath()
 }
 ctx.fillStyle='#fffef2';ctx.fill()
}
function routeArt(t){
 for(const o of blades)bladeFace(o,t);
 if(state!=='dead'){
  if(trail.length>7){
   fullTrail=trail;
   trail=Array.from({length:7},(_,j)=>fullTrail[Math.round(j*(fullTrail.length-1)/6)])
  }
  if(particles.length>80){
   fullDust=particles;
   particles=fullDust.filter(p=>p.shape==='rect'||p.color!==accent2||p.life>2)
  }
 }
 if(player.mode==='robot'){
  const r=runnerWidth()*.4;
  circle(SX(player.x),SY(player.y),r,'#061232','#fff18c',2)
 }
 for(const l of relays){
  if(t<l.q-2.4||t>l.q+.23)continue;
  const x=SX(X(l.q)),y=SY(l.y),c=l.upper?pink:blue,on=player.locks&l.bit;
  const a=SX(X(l.door.a)),b=SY((l.door.y+l.door.z)/2);
  if(!l.empty&&!on){
   stroke([x,y,a,b],l.upper?'#ffaad866':'#7efaff66',2)
  }
  const size=l.empty?14:16;
  poly([x-size,y,x,y-size,x+size,y,x,y+size,x-size,y],l.empty?'#132343':on?c:steel,'#11152b',6);
  stroke([x-size,y,x,y-size,x+size,y,x,y+size,x-size,y],l.empty?'#c5cae5':c,3);
  if(!l.empty)circle(x,y,on?4:7,on?steel:c)
 }
 for(const s of strikes){
  if(t<s.q-2.7||t>s.q+.12||player.damage>=s.id)continue;
  const x=SX(X(s.q)),y=SY(s.y);
  if(s.id===2)stroke([x,SY(378),x,y],'#ffdd66',4);
  circle(x,y,23,steel,brass,4);circle(x,y,15,'#e58519','white',2);
  poly([x-8,y,x,y-12,x+8,y,x,y+12],'white')
 }
}
function obstacleArt(){}
level.drawTwin=()=>{
 poly([-21,-9,-11,-19,12,-19,22,-5,13,16,-10,17],'#d149a3','#fff',3);
 circle(0,0,12,'#431e64',pink,3);circle(3,-2,6,'white')
};
level.cue=t=>{
 if(fullTrail){trail=fullTrail;fullTrail=null}
 if(fullDust){particles=fullDust;fullDust=null}
 ctx.save();if(player.mirror){ctx.translate(W,0);ctx.scale(-1,1)}
 const y=H-21,x=W/2;
 const i=sceneIndex(t),next=strikes[player.damage],prompt=next&&next.q-t<2.4;
 const latchHint=t<54?'接實心鎖':t<63?'先看哪邊亮':'空心不翻面';
 const label=player.miss||(prompt?['引到固定架','換面切斷電線','跳開壓碎護甲','踩中核心'][player.damage]:
 player.damage===4?'天空展開！':['躲開抓鉤','巨臂合攏',latchHint,'重力拘束','躲開內甲',t>=131&&t<137?'看紅掌選面':'登上核心'][i]);
 roundRect(x-147,y-15,294,30,15);ctx.fillStyle='#091332';ctx.fill();
 for(let j=0;j<4;j++)circle(x-130+j*17,y,5.5,j<player.damage?steel:brass,brass,1.6);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px sans-serif';
 ctx.fillStyle='white';ctx.fillText(scenes[i][1],x-28,y);
 stroke([x+17,y-9,x+17,y+9],'#889bc1',1);
 ctx.fillStyle=prompt?brass:blue;ctx.fillText(label,x+79,y);
 ctx.restore()
};
// A four-note call answers the thrusts and returns in major at release.
// Preserve the distinct booster accents of the two routes.
const beatMap=seq=>new Map(seq.map(([t],i)=>[Math.floor(t*8),[t,i]]));
const beats=beatMap(keys),lowBeats=beatMap(lower);
function scheduleStep(i,when){
 const t=i/8,phase=sceneIndex(t),j=i%16,bar=i>>4;
 const root=[38,33,41,35,37,38][phase]+[0,0,3,-2,0,-5,5,-2][bar%8];
 const lead=[0,7,3,2,0,10,7,5,0,7,3,2,12,10,7,2];
 if(t>=148.25)return;
 if(j%8===0||phase>=1&&j===11||phase>=4&&j%4===0)tone(145,when,.18,'sine',.38,39);
 if(j===4||j===12)noise(when,.09,.115,'bandpass',phase===2?3840:1800);
 if(phase>1&&j%4===2||phase===5&&j%2)noise(when,.036,.056,'highpass',5600);
 if(j%4===0)tone(midiHz(root+(j===12?7:0)),when,.39,'triangle',.19);
 if(j%2===0){
  const n=lead[(i>>1)%16],f=midiHz(root+24+n);
  tone(f,when,.21,phase===3?'sine':'triangle',.119);
  if(phase===2||phase>=4)tone(f*1.5,when+.077,.17,'sine',.056)
 }
 const b=(player.lane===2||auto&&sequence===lower?lowBeats:beats).get(i);
 if(t>=46&&t<72){
  const key=relays.find(l=>l.q===t&&!l.empty);
  if(key)tone(key.upper?988:659,when,.11,'triangle',.09)
 }
 if(b)tone(midiHz(root+36+lead[b[1]%16]),when+wallTime(b[0])-wallTime(t),.092,'sine',.083)
}

