'use strict';
// Local clearance: start, end, vertical relief, inset per side (seconds).
level.clearance=[
 [2,7,19,0.03],
 [8,10,19,0.037],
 [12,20,0,0.042],
 [20,23,9,0.012],
 [26,31,22,0.031],
 [36,45,28,0.022],
 [45,50,21,0.018],
 [52,57,39,0.019],
 [58,63,34,0.026],
 [63,69,31,0.023],
 [72,74,44,0.037],
 [78,81,0,0.05],
 [81,84,38,0.023]
];

const duration=90,victory='過關！你跳進核心了。零號睜開了眼睛……';
const intro='雙飛碟起跳高度不同，看下一站是哪一艙。鏡像機器人要趁金色路面收起前，短跳或長按！';
const scenes=[[0,'拆雲碼頭'],[8,'磁浮吊車'],[14,'蝶翼桁架'],[20,'收帆港'],[26,'對摺雙城'],[32,'倒流瀑布'],[38,'雲頂岔站'],[45,'稜彩切面'],[51,'迴旋吊索'],[57,'氣泡倉'],[63,'鏡中琴鍵'],[69,'倒懸船塢'],[75,'環城歸位'],[81,'星圖裂口'],[85,'最後一片天']];
const tempo=scenes.map(([t],i)=>[t,[1,1.24,1.3,1.1,.92,1.18,1,.96,1.23,1.09,1.14,1.29,1.32,1.05,.98][i]]);
const spawn={mode:'cube',y:109,lane:0};
level.linked=level.landingFX=level.customHazards=true;
level.twinCeiling=570;
level.finishFX=()=>burst(player.x,player.y,'#fff2a1',46,365);

function camera(snap){
 SCALE=Math.min(H/745,W/970);camX=player.x-viewW()*(W<500?.1:.235);
 const y=(player.dual?360:player.y*.52+166)-viewH()*.43;
 camY=snap?y:camY+(y-camY)*dt*8
}
function change(t,mode,y,flip=false){
 gate(t,mode,330);warp(t,515,y);level.portals[level.portals.length-2].flip=flip
}
// Each bay carries its own docking and withdrawal times. The preview is
// non-solid. A latch belongs to the player so a checkpoint restores it too.
const bays=[];
function dock(a,e,y,at=0,top=false,z=y,lane=0){
 (top?roof:bed)(a,e,y,z);
 const o=track.beds[track.beds.length-1];
 Object.assign(o,{fold:1,lane,at,id:bays.length,off:e+.08});
 if(at)bays.push(o);
 return o
}
const solid=(o,t)=>t<=o.off&&(!o.at||player.arrivals?.includes(o.id));
const span=(o,t)=>o.lane&&o.lane!==player.lane||!solid(o,t)?-Infinity:Math.min(o.off,o.e);
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
sfx.dock=top=>{if(AC&&soundOn){
 const a=AC.currentTime; tone(top?740:494,a,.15,'sine',.14,top?988:659);noise(a,.06,.05,'bandpass',2100)
}};
level.interact=t=>{
 if(t>=38.875&&t-dt<38.875)player.lane=level.orbs[2].used?1:2;

 if(player.dual){
  const p=player.twin;
  if(Math.abs(t-26)<dt/2){p.y=486;p.vy=0}
  if(player.vy>640)p.vy=740;
  p.vy=Math.max(-790,p.vy-2180*dt);
  p.y+=p.vy*dt;
  if(p.y<486){p.y=486;p.vy=0}
  p.rot=-p.vy*.0004
 }
 if(t>=63&&t<69)for(const o of track.beds){
  if(o.a>=63&&Math.abs(o.off-t)<dt/2){burst(X(o.e),o.y,'#ffde70',10,180);sfx.dock(false)}
 }
 for(const o of bays){
  if(t<o.at||t-dt>=o.at-1e-7||o.lane&&o.lane!==player.lane)continue;
  player.arrivals=[...(player.arrivals||[]),o.id];
  const x=X(o.a),y=o.y;
  burst(x,y,'#bcffff',12,175);rings.push({x,y,r:21,max:.27,life:.27,color:'#fff5ae'});sfx.dock(o.kind==='vault')
 }
};
function block(t,w,base,extent,lane=0,twin=false){
 let art=scenes.length;
 while(art&&scenes[art-1][0]>t)art--;
 hit(t-w/2,t+w/2,Math.min(base,base+extent),Math.max(base,base+extent),{down:extent<0,art,lane,twin})
}
// Long white spans physically withdraw before their far edge is reached.
function retract(a,off,y){
 const o=dock(a,off+.24,y);o.off=off
}
// Opening: leave each gold span as it retracts. Catch a roof garden twice.
retract(0,1,90);dock(1.27,1.9,157,.875);dock(2.17,2.72,82,1.625);
dock(3.26,3.9,281,2.875);dock(4.15,4.75,356,3.875);
dock(5.05,5.725,271,4.75);dock(6.16,6.87,465,5.875);
dock(7.25,7.999,345,6.875);
tap([0.875,0.1875],[1.75,0.1875],[2.625,0.125],[2.875,0.1875],[3.75,0.1875],[4.625,0.1875],[5.625,0.125],[5.875,0.1875],[6.75,0.1875],[7.625,0.125]);
orb(2.875,222);orb(5.875,410,'pink');
// Magnetic rail: the ball crosses between shoes under standard gravity.
change(8,'ball',169);
const magnet=[8.375,9,9.5,10.25,10.8125,11.375,12.25,12.75,13.4375];
tap([8.375,0.25],[9,0.1875],[9.5,0.375],[10.25,0.125],[10.8125,0.1875],[11.375,0.3125],[12.25,0.125],[12.75,0.25],[13.4375,0.1875]);
function shoes(start,end,notes,ys){
 for(let i=0;i<ys.length;i++){
  const a=i?notes[i-1]+.155:start,b=notes[i]??end-.126;
  dock(a,b+.125,ys[i],i?notes[i-1]-.125:0,!!(i%2));
  if(i)block(a+.225,.053,ys[i-1],i%2?60:-60)
 }
}
shoes(8,14,magnet,[150,460,204,497,230,536,168,428,133,486]);
function web(a,e,notes,ys,shape){
 tap(...notes);
 for(let i=0;i<=notes.length;i++){
  const t=notes[i-1]?.[0]??a,u=notes[i]?.[0]??e,top=!!(i%2),v=ys[i];
  const overlap=a===78?.154:.139;
  dock(i?t-overlap:a,i===notes.length?e-.001:u+overlap,v,i&&shape(i)?t-.375:0,top);
  if(i&&u-t>=.18)block((t+u)/2,Math.max(.021,u-t-.29),ys[i-1],top?99:-99)
 }
}
change(14,'spider',127);
web(14,20,[[14.375,0.075],[14.6875,0.075],[15.1875,0.075],[15.5,0.075],[16,0.075],[16.25,0.075],[16.6875,0.075],[17,0.075],[17.625,0.075],[18.0625,0.075],[18.375,0.075],[18.6875,0.075],[19.3125,0.075],[19.625,0.075],[19.875,0.075]],
 [108,536,175,480,230,442,185,532,115,620,86,563,152,516,220,458],i=>i%3===1);
change(20,'ship',367);
tap([20.25,0.533333],[21,0.158333],[21.375,0.708333],[22.375,0.233333],[22.875,0.445833],[23.5,0.158333],[23.875,0.816667],[25,0.391667],[25.75,0.1875]);
warp(23.375,260,235);
level.drawTwin=()=>{
 circle(0,-5,15,'#ff89dc','#fff',2);
 poly([-24,-4,24,-4,14,9,-14,9],'#bd68dc','#fff',3)
};
// Two cities interleave. Every second obstacle belongs to the other runner.
change(26,'ufo',159);gate(26,'dual',438);
dock(26,31.999,140);dock(26,31.999,467,0,true).rim=false;
tap(26.25,27.25,28,28.75,29.5,30.375,31.125);
for(const [i,t] of [26.25,27.25,28,28.75,29.5,30.375,31.125].entries()){
 const high=i%2===1||i===6;
 block(t+(high?.32:.25),.09,high?467:140,high?107:77,0,high);
 if(i>1)block(t+.63,.055,high?760:357,high?-129:-106,0,high)
}
gate(32,'dualOff',652);change(32,'ball',116);
const falls=[32.25,33,33.75,34.125,35,35.625,36.5,37,37.5];
tap([32.25,0.3125],[33,0.125],[33.75,0.25],[34.125,0.1875],[35,0.375],[35.625,0.125],[36.5,0.1875],[37,0.3125],[37.5,0.125]);
shoes(32,38,falls,[97,565,231,498,85,406,61,532,175,482]);
// The upper cargo train is reached by an optional yellow orb.
change(38,'robot',119);dock(38,38.475,100);
tap([38.25,0.375],[38.75,0.075]);
orb(38.75,276);
const high=[[39.5,0.125],[40,0.375],[40.875,0.1875],[41.625,0.5],[42.625,0.125],[43.25,0.375],[44.25,0.1875]];
const low=[[39.125,.25],[39.875,.125],[40.5,.375],[41.5,.125],[42.125,.25],[43,.125],[43.625,.375],[44.625,.125]];
tap(...high);
function train(lane,notes,ys){
 for(const [i,[t,d]] of notes.entries()){
  dock(i?notes[i-1][0]+.29:lane===2?38.925:38.98,t+.12,ys[i],i?notes[i-1][0]:38.875,false,ys[i],lane);
  block(t+.284,.056,ys[i]-22,d>.2?77:52,lane)
 }
 dock(notes[notes.length-1][0]+.29,44.999,ys[ys.length-1],0,false,ys[ys.length-1],lane)
}
train(1,high,[324,356,437,426,508,500,580,559]);
train(2,low,[100,125,104,185,170,211,184,265,245]);
const lowerStart=[[38.25,.375],...low];
change(45,'wave',346);
tap([45.125,0.75],[46.075,0.1875],[46.625,0.375],[47.25,0.125],[47.625,0.25],[48.25,0.5625],[49,0.25],[49.625,0.125],[50,0.625]);
change(51,'swing',358);
tap([51.375,0.1875],[51.875,0.3125],[52.375,0.125],[53.125,0.25],[53.5,0.1875],[54.5,0.375],[55,0.125],[55.5,0.1875],[56.125,0.3125],[56.625,0.125]);
warp(54,414,411);
change(57,'ufo',356);
tap([57.5,0.125],[57.9375,0.125],[58.375,0.125],[58.9375,0.125],[59.1875,0.125],[59.5625,0.075],[60.0625,0.125],[60.4375,0.125],[61.1875,0.125],[61.4375,0.125],[62.125,0.125],[62.625,0.125]);
change(63,'robot',165);gate(63,'mirror',316);gate(68.875,'mirrorOff',333);
for(const [q,long] of [[63.5,false],[64.25,true],[65.375,false],[66.125,true],[67.25,true],[68.375,false]]){
 tap([q,long?.375:.125]);retract(q-(q===63.5?.5:.56),q+.155,146);
 block(q+.283,.079,146,long?46:33);
 if(long)block(q+.443,.06,146,91);
 else block(q+.413,.085,552,-265)
}
dock(68.8,68.999,146);
change(69,'ship',535,true);
tap([69.25,0.795833],[70.375,0.216667],[70.75,0.341667],[71.375,0.533333],[72,0.491667],[72.875,0.283333],[73.25,0.625],[74.125,0.283333],[74.625,0.275]);
warp(71.875,480,182);warp(73.125,284,539);level.portals[level.portals.length-2].flip=true;
change(75,'ball',126);
const roll=[75.375,75.875,76.375,77.125,77.75];
tap([75.375,0.125],[75.875,0.075],[76.375,0.3125],[77.125,0.125],[77.75,0.25]);shoes(75,78,roll,[107,428,194,544,119,487]);
change(78,'spider',101);
web(78,81,[[78.25,0.075],[78.625,0.075],[78.9375,0.075],[79.3125,0.075],[79.625,0.075],[79.9375,0.075],[80.25,0.075],[80.5625,0.075],[80.875,0.075]],[82,607,139,544,195,485,236,423,151,522],i=>i%2);
change(81,'wave',435,true);
tap([81.25,0.375],[81.75,0.1875],[82,0.5625],[82.875,0.125],[83.375,0.25],[83.875,0.125],[84.125,0.375],[84.625,0.25]);
change(85,'cube',142);
retract(85,85.5,123);dock(85.78,86.25,193,85.25);
dock(86.89,87.5,394,86.5);dock(87.83,88.375,303,87.25);
dock(88.67,89.125,359,88);dock(89.7,90.8,562,89.375);
level.pads.push({x:X(86.125)+16,y:193,power:860,dir:1,cool:0});
tap([85.375,0.1875],[86.5,0.1875],[87.375,0.125],[88.25,0.1875],[89,0.1875],[89.375,0.1875]);
orb(86.5,337);orb(89.375,503);
level.flagY=562;
const lower=[...keys.filter(k=>k[0]<38),...lowerStart,...keys.filter(k=>k[0]>=45)];
// Only the first beat after a restart can run slower.
level.restartRates=[1,0.875,0.875,1,1,0.875,0.75,1,0.8,1,0.7,1,0.875,1,1,0.875,0.75,1,1,1];
// tick, x, y, vy, mode, speed, restart overrides
const gems=level.gems=savePoints([
 [1470,2682.5,519.583333333,70,"cube",1,{grounded:false,rot:-19.979310865,lane:0,arrivals:[0,1,2,3,4,5],usedOrbs:[0,1]}],
 [2734,5236.38,516.708333333,-35,"ball",1.24,{grounded:false,rot:-12.432409126,lastGround:11.375,lane:0,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12],sub:false,flux:false,web21:false,usedOrbs:[0,1]}],
 [4095,8266.925,134,0,"spider",1.3,{rot:-45.665830178,lastGround:17.058333333,lane:0,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],flux:false,web21:false,usedOrbs:[0,1]}],
 [4791,9850.324999999,439,0,"spider",1.3,{gdir:-1,rot:-62.907935442,lastGround:19.958333333,lane:0,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],flux:false,web21:false,usedOrbs:[0,1]}],
 [5494,11206.749999999,530.426003853,-293.691854981,"ship",1.1,{grounded:false,rot:-61.950040705,lastGround:20,lane:0,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61],sub:false,flux:false,web21:false,glideTrim:0,glideOn:0.233333333,glideAge:0.016666667,glideDown:true,usedOrbs:[0,1]}],
 [6304,12745.84,169.425347222,610.833333333,"ufo",0.92,{grounded:false,rot:-61.950040705,lastGround:26.25,dual:true,twin:{y:497.954861111,vy:703.666666667,grounded:true,rot:-0.281466667},lane:0,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62],usedOrbs:[0,1],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}],
 [7590,14816.300000001,187.802083333,-525,"ufo",0.92,{grounded:false,rot:-61.950040705,lastGround:31.125,twin:{y:581.229166667,vy:-350,grounded:true,rot:0.14},lane:0,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62],usedOrbs:[0,1],dual:true}],
 [8610,16881.65,300.958333333,-688.333333333,"ball",1.18,{grounded:false,rot:-70.077409126,lastGround:35.625,twin:{y:486,vy:0,grounded:true,rot:0},lane:0,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26],sub:false,flux:false,web21:false,glideTrim:0,glideOn:0.1875,glideAge:0.0625,glideDown:false,usedOrbs:[0,1]}],
 [10740,20769.8,670.692708333,-476.875,"robot",1,{grounded:false,rot:-103.231488373,lastGround:44.25,twin:{y:486,vy:0,grounded:true,rot:0},lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null,usedOrbs:[0,1,2]}],
 [12060,22991.6,470.992,249.984,"wave",0.96,{size:30,grounded:false,rot:-103.6933602,lastGround:45,lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64],usedOrbs:[0,1,2]}],
 [12844,24594.11,421.319027778,-80.233333333,"swing",1.23,{gdir:-1,grounded:false,rot:-103.6933602,lastGround:51,twin:{y:486,vy:0,grounded:true,rot:0},lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64,65],usedOrbs:[0,1,2],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}],
 [13594,26208.485,279.319027778,-80.233333333,"swing",1.23,{gdir:-1,grounded:false,rot:-103.6933602,lastGround:54,twin:{y:486,vy:0,grounded:true,rot:0},lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64,65,66],usedOrbs:[0,1,2],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}],
 [14509,27974.917500001,499.151909722,610.833333333,"ufo",1.09,{grounded:false,rot:-103.6933602,lastGround:57,twin:{y:486,vy:0,grounded:true,rot:0},lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64,65,66,67,68],usedOrbs:[0,1,2],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}],
 [15075,29054.562500002,454.703125,209.375,"ufo",1.09,{grounded:false,rot:-103.6933602,lastGround:57,twin:{y:486,vy:0,grounded:true,rot:0},lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64,65,66,67,68],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null,usedOrbs:[0,1,2]}],
 [17062,33146.465,375.122138212,-370,"ship",1.29,{gdir:-1,grounded:false,rot:-124.057927369,lastGround:69,twin:{y:486,vy:0,grounded:true,rot:0},lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64,65,66,67,68,69],sub:false,flux:false,web21:false,glideTrim:0,glideOn:0.216666667,glideAge:0.341666667,glideDown:true,usedOrbs:[0,1,2]}],
 [17976,35209.82,329.929026743,-331.853271868,"ship",1.29,{gdir:-1,grounded:false,rot:-124.057927369,lastGround:73.125,twin:{y:486,vy:0,grounded:true,rot:0},lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64,65,66,67,68,69,70],sub:false,flux:false,web21:false,glideTrim:0,glideOn:0.283333333,glideAge:0.275,glideDown:true,usedOrbs:[0,1,2]}],
 [18514,36451.339999999,524.708333333,-35,"ball",1.32,{grounded:false,rot:-113.720953685,lastGround:77.125,twin:{y:486,vy:0,grounded:true,rot:0},lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64,65,66,67,68,69,70,45,46,47,48],sub:false,flux:false,web21:false,glideTrim:0,glideOn:0.275,glideAge:0.1,glideDown:false,usedOrbs:[0,1,2]}],
 [19431,38569.609999998,503,0,"spider",1.32,{gdir:-1,rot:-132.303072654,lastGround:80.958333333,twin:{y:486,vy:0,grounded:true,rot:0},lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64,65,66,67,68,69,70,45,46,47,48,49,50,51,52,53,54],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null,usedOrbs:[0,1,2]}],
 [20616,40724.839999999,212,0,"cube",0.98,{grounded:true,rot:-134.80805155,lastGround:85.895833333,lane:1,arrivals:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,60,61,62,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,63,64,65,66,67,68,69,70,45,46,47,48,49,50,51,52,53,54,71,72,55],usedOrbs:[0,1,2]}]
],675),gemY=gems.map(g=>g.cy),speedY={};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=126,{value,sharedSound:true});
level.portals.sort((a,b)=>a.t-b.t||Number(a.type==='teleport')-Number(b.type==='teleport'));
// Sloping flight decks slide in between the red heads.
for(const [at,a,e,y,top,z] of [
 [20.625,21.125,21.85,153,false,276],[22,22.625,23.25,750,true,812],
 [23.875,24.375,25.32,94,false,166],[45.625,46.25,47.125,694,true,635],
 [48,48.625,49.5,160,false,244],[51.375,52,52.75,48,false,65],
 [54.125,54.75,55.75,115,false,204],[57.75,58.375,59.25,714,true,748],
 [60.125,60.75,61.875,190,false,214],[69.5,70.125,71.25,725,true,678],
 [72.75,73.375,74.625,832,true,683],[81.625,82.25,83,85,false,48],
 [83.375,84,84.875,553,true,483]
])dock(a,e,y,at,top,z);
const profiles=[
 [35,0,0,35],[0,31,47,31,0],[0,21,5],[51,12,0,12,51],[18,0,35,0,18],
 [10,51,0],[29,0,0,0,29],[66,0,66],[0,38,38,0],[43,15,4,0,4,15,43],
 [0,40],[0,21,39,21,0],[0,29,0,29,0],[61,0,32],[25,4,0,4,25]
];
function bounds(o,t){
 const n=o.edge.length-1,u=Math.max(0,Math.min(n,(t-o.a)*n/(o.e-o.a))),i=Math.min(n-1,Math.floor(u));
 const trim=o.edge[i]+(o.edge[i+1]-o.edge[i])*(u-i);
 return o.down?[o.y+trim,o.z]:[o.y,o.z-trim]
}
block(20.3125,0.069,495,-126);
block(21.85,0.069,302,76);
block(23.675,0.069,409,-126);
block(23.975,0.069,387,-126);
block(32.1875,0.069,274,-126);
block(48.3375,0.069,592,-126);
block(49.9125,0.069,623,-126);
block(50.3375,0.069,301,126);
block(53.2375,0.069,790,-126);
block(56.975,0.069,576,-126);
block(57.3,0.069,445,-126);
block(58.95,0.069,466,-126);
block(59.1125,0.069,490,-126);
block(59.7625,0.069,257,126);
block(60.6375,0.069,362,126);
block(60.925,0.069,287,126);
block(61.0125,0.069,698,-126);
block(61.25,0.069,615,-126);
block(61.6375,0.069,314,126);
block(62.2375,0.069,615,-126);
block(73.4875,0.069,723,-126);
block(74.175,0.069,191,126);
block(81.225,0.069,313,126);
block(84.175,0.069,190,126);
block(3,.0375,103,126);
block(38.125,.088,293,-120);
block(39.5,.071,571,-115,1);
block(59.125,.0625,457,-99);
block(55.8625,.0375,128,126);
block(59.9,.0375,647,-126);
block(60.1125,.0375,228,126);
block(69.2875,.0375,370,126);
// 20
block(20.25,0.103,79,120);
block(20.75,0.103,677,-120);
block(21,0.103,196,120);
block(21.125,0.103,651,-120);
block(21.375,0.103,158,120);
block(22,0.103,809,-120);
block(22.375,0.103,285,120);
block(22.625,0.103,780,-120);
block(22.875,0.103,297,120);
block(23.25,0.103,844,-120);
block(23.5,0.103,0,107);
block(23.625,0.103,446,-120);
block(23.875,0.103,0,73);
block(24.625,0.103,657,-120);
block(25,0.103,133,120);
block(25.375,0.103,678,-120);
block(25.75,0.103,153,120);
// 45
block(45.125,0.16,0,241);
block(45.875,0.16,990,-414);
block(46.125,0.16,0,366);
block(46.3125,0.16,990,-429);
block(46.625,0.16,0,334);
block(47,0.16,990,-414);
block(47.25,0.16,0,366);
block(47.375,0.16,990,-445);
block(47.625,0.16,0,334);
block(47.875,0.16,990,-445);
block(48.25,0.16,0,303);
block(48.8125,0.16,990,-398);
block(49,0.16,0,397);
block(49.25,0.16,990,-383);
block(49.625,0.16,0,366);
block(49.75,0.16,990,-445);
block(50,0.16,0,334);
block(50.625,0.16,990,-351);
// 51
block(51.375,.103,-84,94);
block(51.625,.103,1040,-558);
block(51.875,.103,1040,-431);
block(52.125,.103,42,94);
block(52.375,.103,-84,94);
block(52.625,.103,1040,-558);
block(53.125,0.103,955,-301);
block(53.375,0.103,257,94);
block(53.5,0.103,196,94);
block(53.75,0.103,955,-363);
block(54.5,0.103,955,-606);
block(54.75,0.103,25,94);
block(55,0.103,152,94);
block(55.25,0.103,955,-480);
block(55.5,0.103,955,-606);
block(55.75,0.103,25,94);
block(56.125,0.103,217,94);
block(56.375,0.103,955,-415);
block(56.625,0.103,955,-541);
block(56.875,0.103,90,94);
// 57
block(57.75,0.116,471,-92);
block(57.9375,0.116,0,42);
block(58.1875,0.116,528,-92);
block(58.375,0.116,8,92);
block(58.625,0.116,585,-92);
block(58.9375,0.116,0,91);
block(59.1875,0.116,87,92);
block(59.4375,0.116,664,-92);
block(59.5625,0.116,163,92);
block(59.8125,0.116,741,-92);
block(60.0625,0.116,192,92);
block(60.3125,0.116,770,-92);
block(60.4375,0.116,269,92);
block(60.6875,0.116,847,-92);
block(61.1875,0.116,132,92);
block(61.4375,0.116,220,92);
block(61.6875,0.116,798,-92);
block(62.125,0.116,126,92);
block(62.375,0.116,704,-92);
block(62.625,0.116,155,92);
block(62.875,0.116,733,-92);
// 69
block(69.25,0.103,786,-135);
block(70,0.103,0,198);
block(70.375,0.103,603,-135);
block(70.5,0.103,0,269);
block(70.75,0.103,644,-135);
block(71.125,0.103,0,216);
block(71.375,0.103,578,-135);
block(71.625,0.103,0,200);
block(72,0.103,392,-135);
block(72.5,0.103,0,214);
block(72.875,0.103,507,-135);
block(73,0.103,0,144);
block(73.25,0.103,795,-135);
block(73.875,0.103,0,258);
block(74.125,0.103,620,-135);
block(74.375,0.103,0,241);
block(74.625,0.103,606,-135);
block(74.875,0.103,0,228);
// 81
block(81.25,0.128,990,-409);
block(81.625,0.128,0,323);
block(81.75,0.128,990,-477);
block(82,0.128,990,-511);
block(82.5625,0.128,0,169);
block(82.875,0.128,990,-580);
block(83,0.128,0,220);
block(83.375,0.128,990,-511);
block(83.625,0.128,0,254);
block(83.875,0.128,990,-511);
block(84,0.128,0,289);
block(84.125,0.128,990,-511);
block(84.5,0.128,0,220);
block(84.625,0.128,990,-580);
block(84.875,0.128,0,186);
for(const [t,y] of [
[0.25,109],[0.75,109],[1.25,232],[1.75,176],[2.25,253],[3.25,397],[3.75,300]
,[4.25,377],[4.75,460],[5.25,362],[6.25,506],[6.75,484],[7.25,561],[7.75,449]
,[8.25,169],[8.75,364],[9.25,355],[9.75,309],[10.25,478],[10.75,249],[11.25,514]
,[11.75,322],[12.25,187],[12.75,409],[13.25,152],[13.75,287],[14.25,127],[14.75,194]
,[15.25,461],[15.75,249],[16.25,423],[16.75,513],[17.25,134],[17.75,601],[18.25,105]
,[18.75,171],[19.25,171],[19.75,239],[20.25,325],[20.75,410],[21.25,428],[21.75,461]
,[22.25,599],[22.75,565],[23.25,577],[23.75,224],[24.25,258],[24.75,435],[25.25,392]
,[25.75,393],[26.25,159],[26.75,188],[27.25,159],[27.75,188],[28.25,247],[28.75,159]
,[29.25,188],[29.75,247],[30.25,159],[30.75,236],[31.25,221],[31.75,159],[32.25,116]
,[32.75,459],[33.25,460],[33.75,250],[34.25,468],[34.75,104],[35.25,190],[35.75,366]
,[36.25,80],[36.75,166],[37.25,471],[37.75,244],[38.25,119],[45.25,346],[45.75,471]
,[46.25,471],[46.75,440],[47.25,440],[47.75,440],[48.25,377],[48.75,502],[49.25,533]
,[49.75,471],[50.25,471],[50.75,533],[51.25,293],[51.75,326],[52.25,293],[52.75,326]
,[53.25,519],[53.75,459],[54.25,346],[54.75,252],[55.25,342],[55.75,252],[56.25,442]
,[56.75,283],[57.25,281],[57.75,201],[58.25,257],[58.75,304],[59.25,342],[59.75,463]
,[60.25,492],[60.75,576],[61.25,388],[61.75,527],[62.25,409],[62.75,437],[63.25,165]
,[63.75,257],[64.25,165],[64.75,322],[65.25,165],[65.75,245],[66.25,225],[66.75,287]
,[67.25,165],[67.75,322],[68.25,165],[68.75,245],[69.25,577],[69.75,492],[70.25,373]
,[70.75,433],[71.25,360],[71.75,346],[72.25,211],[72.75,295],[73.25,540],[73.75,418]
,[74.25,385],[74.75,359],[75.25,126],[75.75,321],[76.25,214],[76.75,408],[77.25,504]
,[77.75,138],[78.25,101],[78.75,158],[79.25,525],[79.75,466],[80.25,255],[80.75,170]
,[81.25,503],[81.75,435],[82.25,332],[82.75,298],[83.25,367],[83.75,367],[84.25,367]
,[84.75,298],[85.25,142],[85.75,265],[87.25,413],[87.75,536],[88.25,322],[88.75,399]
,[89.75,672]])level.coins.push({t,x:X(t),y});
for(const o of track.haz){
 const w=X(o.e)-X(o.a),h=o.z-o.y;
 o.edge=profiles[o.art-1].map(d=>Math.min(w*.67,d,h*.55));
 o.path=[0,0,w,0];
 for(let j=o.edge.length-1;j>=0;j--)o.path.push(w*j/(o.edge.length-1),h-o.edge[j]);
 o.path.push(0,0)
}

const stacks=new Map();
level.portalY=p=>{
 if(!stacks.has(p)){
  const group=level.portals.filter(q=>q.type!=='teleportExit'&&Math.abs(q.x-p.x)<74)
   .sort((a,b)=>gateY.get(b)-gateY.get(a));
  stacks.set(p,[group.indexOf(p),group.length])
 }
 const [i,count]=stacks.get(p),top=W<500?114:101;
 const pitch=Math.min(145*SCALE,(H-top-24)/Math.max(1,count-1));
 const y=Math.max(top+i*pitch,Math.min(H-24-(count-1-i)*pitch,H-(gateY.get(p)-camY)*SCALE));
 return camY+(H-y)/SCALE
};

// A separate vanishing point for each warehouse. All radial scenery is in
// units of the shorter screen edge, even in portrait orientation.
const inks=[
 ['#113458','#0ea9ae','#ffda76'],['#180f42','#984486','#ffb65a'],
 ['#172263','#4b6bc4','#aef5ff'],['#072639','#02a58f','#a5ffd1'],
 ['#271352','#bf438a','#ffbc95'],['#0d225d','#1a86cc','#79f8ff'],
 ['#2a1648','#c35a43','#ffda84'],['#121841','#7041cf','#89f9ef'],
 ['#1b2141','#a77826','#fff59f'],['#231054','#1b81a9','#ffa9ff'],
 ['#2c1148','#9045b4','#ffb3ef'],['#0a193f','#116684','#93f4d2'],
 ['#341143','#ae3b56','#ffd485'],['#060c34','#3d48a4','#a6eaff'],
 ['#060b22','#76512c','#ffe398']
];
function backdrop(t){
 horizon(t,i=>inks[i]);
}
// Lit docking line and translucent incoming module share the same endpoints.
function panel(o,t,world){
 const x=X(o.a),w=X(o.e)-x;
 if(x+w<camX-100||x>camX+viewW()+80||o.lane&&player.lane&&player.lane!==o.lane)return;
 const up=o.kind==='vault',arriving=o.at&&t<o.at,leaving=t>o.off;
 const u=arriving?smooth21(o.at-.83,o.at,t):leaving?1-smooth21(o.off,o.off+.5,t):1;
 if(leaving&&(u===0||calm.matches))return;
 ctx.save();ctx.setTransform(world);
 ctx.translate(x,o.y);ctx.transform(1,(o.z-o.y)/w,0,up?1:-1,0,0);
 if(arriving){
  ctx.setLineDash([13,9]);
  poly([0,0,w,0],null,'#082147',10);poly([0,0,w,0],null,'#70ffff',5);ctx.setLineDash([])
 }
 if(arriving||leaving){
  const k=calm.matches ? .35 : 1-u;
  const drop=(o.id%2?1:-1)*155*k;
  if(arriving){
   poly([0,0,w*.32*k,drop,w*(1-.32*k),drop,w,0],'#54eaff20','#82f7ff7a',2);
   for(const x of [0,w])circle(x,0,7,'#09335a','#7bfeff',3)
  }
  ctx.translate(w*.32*k,drop);ctx.scale(1-k*.64,1-k*.64);
  ctx.globalAlpha=leaving ? .56*u : .48+u*.39
 }
 const accent=arriving?'#5eeeff':o.lane===2?'#8dfac6':'#ffce60';
 const d=Math.min(w*.18,22),h=29+(o.id%3)*9;
 // The machines stay attached when their decks reach the playfield.
 if(o.a<8||o.a>=26&&o.a<32||o.a>=85){
  for(let j=0;j<4;j++){
   const u=w*(.15+j*.18),v=h+14+((j+o.id)*37)%46;
   ctx.fillStyle='#102647';ctx.fillRect(u,h-8,w*.145,v-h+8);
   ctx.fillStyle=accent;ctx.fillRect(u+3,v-8,w*.09,4)
  }
 }else if(o.a<14||o.a>=75&&o.a<78){
  const r=Math.min(48,w*.25);
  circle(w*.5,h+6,r,'#102647',accent,4);circle(w*.5,h+6,r*.5,'#1d6088','#99eeff',4)
 }else if(o.a>=32&&o.a<38){
  for(let j=1;j<6;j++){
   const x=w*j/6;poly([x,h-6,x,h+38+15*(j%3)],null,'#68ebffa6',6)
  }
 }else if(o.lane){
  poly([d,h-8,d+12,h+27,w-d-12,h+27,w-d,h-8],'#072446',accent,3);
  for(let x=d+14;x<w-d-15;x+=20){ctx.fillStyle=accent;ctx.fillRect(x,h+5,12,9)}
 }
 poly([0,0,w,0,w,17,w-d,h,d,h,0,17,0,0],'#071a38',accent,3);
 poly([0,0,w,0],null,arriving?'#65d6ef':'#ffffed',8);
 poly([d,h-4,w-d,h-4,w*.63,13,w*.38,13],o.id%2?'#2863a1':'#167782');
 for(let j=14;j<w-9;j+=31)poly([j,13,j+9,13,j+5,22,j-4,22],accent);
 if(!arriving&&t>o.off-.375){
  const z=w*smooth21(o.off-.375,o.off,t);
  poly([0,6,z,6],null,'#ff9e28',7)
 }
 ctx.restore()
}
level.underlay=(t,world)=>{
 ctx.save();ctx.setTransform(world);
 for(const y of [-12,1050]){
  const d=y>0?1:-1;
  ctx.fillStyle='#430d35';ctx.fillRect(camX,y,viewW(),viewH()*d);
  poly([camX,y,camX+viewW(),y],null,'#ff3760',6);
  for(let x=camX;x<camX+viewW();x+=49)poly([x,y,x+16,y+15*d],null,'#ffae8b',4)
 }
 ctx.restore()
};
level.hazardInk=(o,t)=>{
  const x=X(o.a),w=o.path[2],h=o.z-o.y;
  if(x+w<camX||x>camX+viewW()||o.lane&&player.lane&&player.lane!==o.lane)return;
  ctx.save();ctx.translate(x,o.down?o.z:o.y);if(o.down)ctx.scale(1,-1);
  poly(o.path,'#f01544','#210a28',8);
  ctx.save();ctx.clip();
  ctx.fillStyle='#940938';ctx.fillRect(0,0,w*.26,h);
  for(let y=6;y<h-9;y+=41){
   switch(o.art%5){
   case 0:poly([0,y,w,y+16,w,y+27,0,y+11],'#520731');break;
   case 1:poly([0,y+20,w*.5,y,w,y+20],null,'#ffcb93',5);break;
   case 2:poly([w*.5,y,w,y+14,w*.5,y+28,0,y+14],'#720c44','#ff967a',2);break;
   case 3:ctx.fillStyle='#ffb094';ctx.fillRect(w*.27,y,w*.46,6);break;
   default:circle(w*.5,y+10,Math.min(w*.29,11),'#62082b','#ff9e7c',3)
   }
  }
  ctx.restore();poly(o.path,null,'#fff6e0',2.8);ctx.restore()
 };
function routeArt(){}
level.modeLabel=()=>player.mode==='ball'&&totalTime<14?'磁軌球':null;
// Plucked notes against a 3+3+2 ostinato. The final bar leaves the latch audible.
function scheduleStep(i,when){
 const bar=Math.floor(i/16),j=i%16,root=[40,47,45,38,43,42,36,47][bar%8];
 if(i<696){
  if(j===0||j===6||j===12)tone(midiHz(root+(j===6?7:0)),when,.25,'triangle',.17);
  if(j===0||j===10)tone(116,when,.15,'sine',.22,38);
  if(j%4===2)noise(when,.047,.042,'highpass',2700);
  if(j===3||j===9||j===15)tone(midiHz(root+31),when,.12,'sine',.065)
 }else if(i===696)tone(165,when,1.8,'triangle',.18,55);
 for(const [t,d] of sequence){
  if(Math.floor(t*8)!==i)continue;
  const f=midiHz(root+24+[7,14,9,4,12,11,16,19][(bar*3+j)%8]),on=when+(t-i/8);
  tone(f,on,Math.min(.29,d+.07),'sine',.14);tone(2*f,on,.065,'triangle',.04)
 }
}


// Eighth-second flight guides in score time.
level.paths=[
 [14,127,14.125,127,14.25,127,14.375,127,14.5,517,14.625,517,14.75,194,14.875,194,15,194,15.125,194,15.25,461,15.375,461,15.5,461,15.625,249,15.75,249,15.875,249,16,249,16.125,423,16.25,423,16.375,204,16.5,204,16.625,204,16.75,513,16.875,513,17,513,17.125,134,17.25,134,17.375,134,17.5,134,17.625,134,17.75,601,17.875,601,18,601,18.125,105,18.25,105,18.375,105,18.5,544,18.625,544,18.75,171,18.875,171,19,171,19.125,171,19.25,171,19.375,497,19.5,497,19.625,497,19.75,239,19.875,239],
 [26,159,26.125,159,26.25,159,26.375,221,26.5,247,26.625,236,26.75,188,26.875,159,27,159,27.125,159,27.25,159,27.375,221,27.5,247,27.625,236,27.75,188,27.875,159,28,159,28.125,221,28.25,247,28.375,236,28.5,188,28.625,159,28.75,159,28.875,221,29,247,29.125,236,29.25,188,29.375,159,29.5,159,29.625,221,29.75,247,29.875,236,30,188,30.125,159,30.25,159,30.375,159,30.5,221,30.625,247,30.75,236,30.875,188,31,159,31.125,159,31.25,221,31.375,247,31.5,236,31.625,188,31.75,159,31.875,159],
 [63,165,63.125,165,63.25,165,63.375,165,63.5,165,63.625,225,63.75,257,63.875,245,64,190,64.125,165,64.25,165,64.375,225,64.5,274,64.625,314,64.75,322,64.875,287,65,208,65.125,165,65.25,165,65.375,165,65.5,225,65.625,257,65.75,245,65.875,190,66,165,66.125,165,66.25,225,66.375,274,66.5,314,66.625,322,66.75,287,66.875,208,67,165,67.125,165,67.25,165,67.375,225,67.5,274,67.625,314,67.75,322,67.875,287,68,208,68.125,165,68.25,165,68.375,165,68.5,225,68.625,257,68.75,245,68.875,190],
 [78,101,78.125,101,78.25,101,78.375,588,78.5,588,78.625,588,78.75,158,78.875,158,79,525,79.125,525,79.25,525,79.375,214,79.5,214,79.625,214,79.75,466,79.875,466,80,466,80.125,255,80.25,255,80.375,404,80.5,404,80.625,170,80.75,170,80.875,170]
];
