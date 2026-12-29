'use strict';
const duration=150,victory='零號停止回收！天空又展開了！';
const intro='躲開紅掌，碰金靶打破四道護鎖。雙擺只看下一把鎖，實心換面，空心不動！';
const scenes=[[0,'天穹回收'],[25,'巨臂封鎖'],[45,'雙星囚籠'],[75,'重力處刑'],[110,'最後的天空']];
const tempo=[[0,0.88],[10,0.95],[20,1.03],[30,1.12],[40,0.99],[50,0.9],[60,0.94],[70,0.97],[80,1.07],[90,1.02],[100,1.11],[110,0.96],[120,1.08],[130,1.01],[140,1.07]],spawn={y:129,speedF:0.88,damage:0,lane:0,locks:0};
level.practice={height:815,center:325};
const blue='#67ffff',pink='#ffa3ee',brass='#ffdc86',steel='#122044';
sky.src='img/game/jz401-sky.webp';
level.linked=level.landingFX=level.customHazards=true;
level.twinCeiling=610;
if(typeof document!=='undefined')for(const chip of document.querySelectorAll('#hud-info .chip'))chip.style.backgroundColor='#0b1433';
level.flagY=190;
level.finishFX=()=>burst(player.x,player.y,brass,36,248);
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const span=o=>o.e,bounds=o=>[o.y,o.z];
const relays=[],strikes=[
 {q:24.5,y:356},{q:44.625,y:427},{q:74.625,y:109},{q:146.75,y:290}
].map((s,i)=>({...s,id:i+1}));
level.coast=glideRoute;
level.modeLabel=()=>player.dual?'雙擺護鎖':'';
const at=(a,t)=>t>=a-1e-7&&t<a+dt-1e-7;

// 指節留在出手的位置。短掌跨過去，兩面夾擊時讀下一隻手。
function fingers(a,mode,ys,d=1){
 const beat=mode==='ufo'?[1.375,2.75,4]:[1.25,2.5,4];
 staircase(a,mode,ys,beat.map(n=>a+n),d);
 for(const finger of track.haz.slice(-3))finger.palm=true
}
function grasp(a,mode,low,high,notes){
 landing(a,mode,low+19);bed(a,a+4.999,low);roof(a,a+4.999,high);
 notes.forEach((n,i)=>{
  const q=a+n,from=i%2?high:low,to=i%2?low:high;
  tap(q);crossing(q,from,to,mode);
  track.haz.at(-1).palm=true
 })
}
function thrusters(a,mode,d,hold){
 skyFlight(a,mode,d>0?105:497,d,[[a+1.25,hold],[a+3.25,mode==='ship'?1:.875]])
}
function fist(a,longFirst){
 landing(a,'robot',139);bed(a,a+4.999,120);
 chargeKey(a+1.25,120,longFirst);
 chargeKey(a+2.625,120,!longFirst);
 chargeKey(a+4,120,false)
}
railRun(0,5,110,[[2,60],[3.5,85]]);
for(const finger of track.haz)finger.palm=true;
fingers(5,'cube',[105,161,221,143]);
fingers(10,'ufo',[102,166,235,310]);
fist(15,true);
fingers(20,'cube',[95,141,172,223]);
grasp(25,'ball',117,456,[1.375,2.75,4]);
grasp(30,'swing',105,451,[1.25,2.5,3.875]);
thrusters(35,'ship',1,.75);
grasp(40,'ball',115,446,[1.25,2.625,4]);

// 每一拍只檢查一個端點。上擺映射下擺，不需要第二個操作。
function links(a,order){
 landing(a,'swing',109);bed(a,a+4.999,90);roof(a,a+4.999,287);
 let raised=false;
 [...order].forEach((symbol,i)=>{
  const q=a+(order.length===2?[1.375,3.5]:[1.25,2.625,4])[i];
  const empty=symbol==='-',upper=symbol==='P';
  if(!empty){tap(q);raised=!raised}
  const y=raised?268:109;
  relays.push({q:q+.625,empty,upper,y:empty?377-y:upper?700-y:y,bit:1<<relays.length})
 })
}
gate(45.125,'dual',248);gate(74.875,'dualOff',480);
links(45,'GG');links(50,'PPP');
links(55,'PGP');links(60,'GPP');
links(65,'G-P');links(70,'-PG');

thrusters(75,'wave',1,.875);
fingers(80,'cube',[489,422,368,410],-1);
thrusters(85,'ship',-1,.75);
fingers(90,'ufo',[518,453,398,330],-1);
grasp(95,'spider',121,449,[1.25,2.75,4]);
fist(100,false);
grasp(105,'swing',139,493,[1.25,2.625,4]);

// 紅掌的空隙有兩條飛線，提早升空或從掌下鑽過再拉起。
landing(110,'ship',129);bed(110,114.999,110);
tap([111.25,1.125],[113.375,.75]);
hit(112.08,112.36,161,211,{palm:true});
teeth(114.04,110,60,.15);teeth(114.6,495,-165,.16);
fingers(115,'ufo',[120,194,264,220]);
thrusters(120,'wave',-1,.875);
grasp(125,'ball',138,464,[1.25,2.5,3.875]);
grasp(130,'spider',110,475,[1.375,2.625,4]);
// 連兩隻手從同一面伸出，停在對面等第二掌過去。
grasp(135,'swing',117,470,[1.25,3.75]);
hit(137.53,137.93,117,296,{palm:true});
fist(140,true);
landing(145,'cube',129);bed(145,150,110);tap(146.25);
teeth(146.705,110,81,.13);
const lower=keys.filter(([q])=>q!==111.25);
level.restartRates=Array(duration/5).fill(1);
const gems=level.gems=savePoints([
 [1200,1958,124,0,"cube",0.88,{rot:-9.42477854,lastGround:4.99583333,damage:0,locks:0,lane:0}],
 [2400,3806,121,0,"ufo",0.95,{rot:-24.22705588,lastGround:-9,damage:0,locks:0,lane:0}],
 [3600,5801,139,0,"robot",0.95,{rot:-24.16608737,lastGround:14.99583333,damage:0,locks:0,lane:0}],
 [4800,7796,114,0,"cube",1.03,{rot:-39.26536934,lastGround:19.99583333,damage:0,locks:0,lane:0}],
 [6000,9959,136,0,"ball",1.03,{rot:-53.49771367,lastGround:24.99583333,damage:1,locks:0,struck:24.5,lane:0}],
 [7200,12122,124,0,"swing",1.12,{rot:-59.28468736,lastGround:29.99583333,damage:1,locks:0,struck:24.5,lane:0}],
 [8400,14474,124,0,"ship",1.12,{rot:-59.28468736,lastGround:34.99583333,damage:1,locks:0,struck:24.5,lane:0}],
 [9600,16826,134,0,"ball",0.99,{rot:-59.38784525,lastGround:38.25,damage:1,locks:0,struck:24.5,lane:0}],
 [10800,18905,109,0,"swing",0.99,{rot:-64.95008209,lastGround:44.99583333,damage:2,locks:0,struck:44.625,lane:0}],
 [12000,20984,109,0,"swing",0.9,{rot:-64.95008209,lastGround:49.99583333,damage:2,locks:3,struck:44.625,dual:true,twin:{y:591,vy:0,grounded:true,rot:59.11337157},lane:0}],
 [13200,22874,109,0,"swing",0.9,{rot:-64.95008209,lastGround:54.99583333,damage:2,locks:31,struck:44.625,dual:true,twin:{y:591,vy:0,grounded:true,rot:59.11337157},lane:0}],
 [14400,24764,109,0,"swing",0.94,{rot:-64.95008209,lastGround:59.99583333,damage:2,locks:255,struck:44.625,dual:true,twin:{y:591,vy:0,grounded:true,rot:59.11337157},lane:0}],
 [15600,26738,109,0,"swing",0.94,{rot:-64.95008209,lastGround:64.99583333,damage:2,locks:2047,struck:44.625,dual:true,twin:{y:591,vy:0,grounded:true,rot:59.11337157},lane:0}],
 [16800,28712,109,0,"swing",0.97,{rot:-64.95008209,lastGround:69.99583333,damage:2,locks:12287,struck:44.625,dual:true,twin:{y:591,vy:0,grounded:true,rot:59.11337157},lane:0}],
 [18000,30749,120,0,"wave",0.97,{rot:-64.95008209,lastGround:74.99583333,damage:3,locks:110591,struck:74.625,size:30,lane:0}],
 [19200,32786,470,0,"cube",1.07,{rot:-64.89990076,lastGround:78.25,damage:3,locks:110591,struck:74.625,gdir:-1,lane:0}],
 [20400,35033,478,0,"ship",1.07,{rot:-49.81761003,lastGround:84.99583333,damage:3,locks:110591,struck:74.625,gdir:-1,lane:0}],
 [21600,37280,499,0,"ufo",1.02,{rot:-49.81761003,lastGround:88.25,damage:3,locks:110591,struck:74.625,gdir:-1,lane:0}],
 [22800,39422,140,0,"spider",1.02,{rot:-49.9115574,lastGround:94.99583333,damage:3,locks:110591,struck:74.625,lane:0}],
 [24000,41564,139,0,"robot",1.11,{rot:-50.02933606,lastGround:99.99583333,damage:3,locks:110591,struck:74.625,lane:0}],
 [25200,43895,158,0,"swing",1.11,{rot:-65.96857045,lastGround:104.99583333,damage:3,locks:110591,struck:74.625,lane:0}],
 [26400,46226,129,0,"ship",0.96,{rot:-65.96857045,lastGround:109.99583333,damage:3,locks:110591,struck:74.625,lane:0}],
 [27600,48242,139,0,"ufo",0.96,{rot:-65.96857045,lastGround:114.99583333,damage:3,locks:110591,struck:74.625,lane:0}],
 [28800,50258,482,0,"wave",1.08,{rot:-65.96857045,lastGround:119,damage:3,locks:110591,struck:74.625,gdir:-1,size:30,lane:0}],
 [30000,52526,157,0,"ball",1.08,{rot:-66.06804413,lastGround:123.25,damage:3,locks:110591,struck:74.625,lane:0}],
 [31200,54794,129,0,"spider",1.01,{rot:-72.23541255,lastGround:129.99583333,damage:3,locks:110591,struck:74.625,lane:0}],
 [32400,56915,136,0,"swing",1.01,{rot:-83.49159676,lastGround:134.99583333,damage:3,locks:110591,struck:74.625,lane:0}],
 [33600,59036,139,0,"robot",1.07,{rot:-83.46965255,lastGround:139.99583333,damage:3,locks:110591,struck:74.625,lane:0}],
 [34800,61283,129,0,"cube",1.07,{rot:-98.95562976,lastGround:144.99583333,damage:3,locks:110591,struck:74.625,lane:0}]
],[190,209,206,224,199,221,209,209,219,194,194,194,194,194,194,205,385,393,414,225,224,243,214,224,397,242,214,221,224,214]);
for(const [t,y] of [[2.375,287],[3.875,287],[6.625,282],[7.875,338],[9.375,398],[11.75,267],[13.125,331],[14.375,400],[16.625,326],[18,269],[19.375,269],[21.625,272],[22.875,318],[24.375,349],[26.75,331],[28.125,242],[29.375,331],[31.625,254],[32.875,302],[34.25,254],[36.625,193],[38.625,193],[41.625,329],[43,232],[44.375,329],[46.75,239],[48.875,138],[51.625,239],[53,138],[54.375,239],[56.625,239],[58,138],[59.375,239],[61.625,239],[63,138],[64.375,239],[66.625,239],[69.375,138],[73,239],[74.375,138],[76.625,169],[78.625,169],[81.625,312],[82.875,245],[84.375,191],[86.625,409],[88.625,409],[91.75,353],[93.125,288],[94.375,233],[96.625,430],[98.125,140],[99.375,430],[101.625,269],[103,326],[104.375,269],[106.625,288],[108,344],[109.375,288],[111.625,164],[113.75,198],[116.75,285],[118.125,359],[119.375,429],[121.625,433],[123.625,433],[126.625,352],[127.875,250],[129.25,352],[131.75,456],[133,129],[134.375,456],[136.625,266],[139.125,321],[141.625,326],[143,269],[144.375,269],[146.625,287]])level.coins.push({t,x:X(t),y});
level.paths=[
 [2,129,2.125,205,2.25,258,2.375,287,2.5,292,2.625,274,2.75,232,2.875,166,3,129,3.125,129,3.25,129,3.375,129,3.5,129,3.625,205],
 [3.5,129,3.625,205,3.75,258,3.875,287,4,292,4.125,274,4.25,232,4.375,166,4.5,129,4.625,129,4.75,129,4.875,129],
 [6.25,124,6.375,200,6.5,253,6.625,282,6.75,287,6.875,269,7,227,7.125,180,7.25,180,7.375,180,7.5,180,7.625,256,7.75,309,7.875,338],
 [7.5,180,7.625,256,7.75,309,7.875,338,8,343,8.125,325,8.25,283,8.375,240,8.5,240,8.625,240,8.75,240,8.875,240,9,240,9.125,316],
 [9,240,9.125,316,9.25,369,9.375,398,9.5,403,9.625,385,9.75,343,9.875,277],
 [11.375,121,11.5,191,11.625,240,11.75,267,11.875,273,12,258,12.125,221,12.25,185,12.375,185,12.5,185,12.625,185,12.75,185,12.875,255,13,304],
 [12.75,185,12.875,255,13,304,13.125,331,13.25,337,13.375,322,13.5,285,13.625,254,13.75,254,13.875,254,14,254,14.125,324,14.25,373,14.375,400],
 [14,254,14.125,324,14.25,373,14.375,400,14.5,406,14.625,391,14.75,354,14.875,329],
 [16.25,139,16.375,207,16.5,269,16.625,326,16.75,365,16.875,381,17,373,17.125,341,17.25,285,17.375,206,17.5,139,17.625,139,17.75,205,17.875,249],
 [17.625,139,17.75,205,17.875,249,18,269,18.125,266,18.25,239,18.375,188,18.5,139,18.625,139,18.75,139,18.875,139,19,139,19.125,205,19.25,249],
 [19,139,19.125,205,19.25,249,19.375,269,19.5,266,19.625,239,19.75,188,19.875,139],
 [21.25,114,21.375,190,21.5,243,21.625,272,21.75,277,21.875,259,22,217,22.125,160,22.25,160,22.375,160,22.5,160,22.625,236,22.75,289,22.875,318],
 [22.5,160,22.625,236,22.75,289,22.875,318,23,323,23.125,305,23.25,263,23.375,197,23.5,191,23.625,191,23.75,191,23.875,191,24,191,24.125,267],
 [24,191,24.125,267,24.25,320,24.375,349,24.5,354,24.625,336,24.75,294,24.875,242],
 [26.375,136,26.5,157,26.625,222,26.75,331,26.875,437,27,437,27.125,437,27.25,437,27.375,437,27.5,437,27.625,437,27.75,437,27.875,416,28,351],
 [27.75,437,27.875,416,28,351,28.125,242,28.25,136,28.375,136,28.5,136,28.625,136,28.75,136,28.875,136,29,136,29.125,157,29.25,222,29.375,331],
 [29,136,29.125,157,29.25,222,29.375,331,29.5,437,29.625,437,29.75,437,29.875,437],
 [31.25,124,31.375,141,31.5,189,31.625,254,31.75,319,31.875,384,32,432,32.125,432,32.25,432,32.375,432,32.5,432,32.625,415,32.75,367,32.875,302],
 [32.5,432,32.625,415,32.75,367,32.875,302,33,237,33.125,172,33.25,124,33.375,124,33.5,124,33.625,124,33.75,124,33.875,124,34,141,34.125,189],
 [33.875,124,34,141,34.125,189,34.25,254,34.375,319,34.5,384,34.625,432,34.75,432,34.875,432],
 [36.25,124,36.375,141,36.5,167,36.625,193,36.75,220,36.875,247,37,274,37.125,264,37.25,234,37.375,201,37.5,169,37.625,136,37.75,124,37.875,124],
 [38.25,124,38.375,141,38.5,167,38.625,193,38.75,220,38.875,247,39,274,39.125,301,39.25,328,39.375,318,39.5,288,39.625,255,39.75,223,39.875,190],
 [41.25,134,41.375,155,41.5,220,41.625,329,41.75,427,41.875,427,42,427,42.125,427,42.25,427,42.375,427,42.5,427,42.625,427,42.75,406,42.875,341],
 [42.625,427,42.75,406,42.875,341,43,232,43.125,134,43.25,134,43.375,134,43.5,134,43.625,134,43.75,134,43.875,134,44,134,44.125,155,44.25,220],
 [44,134,44.125,155,44.25,220,44.375,329,44.5,427,44.625,427,44.75,427,44.875,427],
 [46.375,109,46.5,126,46.625,174,46.75,239,46.875,268,47,268,47.125,268,47.25,268,47.375,268,47.5,268,47.625,268,47.75,268,47.875,268,48,268],
 [48.5,268,48.625,251,48.75,203,48.875,138,49,109,49.125,109,49.25,109,49.375,109,49.5,109,49.625,109,49.75,109,49.875,109],
 [51.25,109,51.375,126,51.5,174,51.625,239,51.75,268,51.875,268,52,268,52.125,268,52.25,268,52.375,268,52.5,268,52.625,268,52.75,251,52.875,203],
 [52.625,268,52.75,251,52.875,203,53,138,53.125,109,53.25,109,53.375,109,53.5,109,53.625,109,53.75,109,53.875,109,54,109,54.125,126,54.25,174],
 [54,109,54.125,126,54.25,174,54.375,239,54.5,268,54.625,268,54.75,268,54.875,268],
 [56.25,109,56.375,126,56.5,174,56.625,239,56.75,268,56.875,268,57,268,57.125,268,57.25,268,57.375,268,57.5,268,57.625,268,57.75,251,57.875,203],
 [57.625,268,57.75,251,57.875,203,58,138,58.125,109,58.25,109,58.375,109,58.5,109,58.625,109,58.75,109,58.875,109,59,109,59.125,126,59.25,174],
 [59,109,59.125,126,59.25,174,59.375,239,59.5,268,59.625,268,59.75,268,59.875,268],
 [61.25,109,61.375,126,61.5,174,61.625,239,61.75,268,61.875,268,62,268,62.125,268,62.25,268,62.375,268,62.5,268,62.625,268,62.75,251,62.875,203],
 [62.625,268,62.75,251,62.875,203,63,138,63.125,109,63.25,109,63.375,109,63.5,109,63.625,109,63.75,109,63.875,109,64,109,64.125,126,64.25,174],
 [64,109,64.125,126,64.25,174,64.375,239,64.5,268,64.625,268,64.75,268,64.875,268],
 [66.25,109,66.375,126,66.5,174,66.625,239,66.75,268,66.875,268,67,268,67.125,268,67.25,268,67.375,268,67.5,268,67.625,268,67.75,268,67.875,268],
 [69,268,69.125,251,69.25,203,69.375,138,69.5,109,69.625,109,69.75,109,69.875,109],
 [72.625,109,72.75,126,72.875,174,73,239,73.125,268,73.25,268,73.375,268,73.5,268,73.625,268,73.75,268,73.875,268,74,268,74.125,251,74.25,203],
 [74,268,74.125,251,74.25,203,74.375,138,74.5,109,74.625,109,74.75,109,74.875,109],
 [76.25,120,76.375,136,76.5,153,76.625,169,76.75,185,76.875,201,77,218,77.125,234,77.25,218,77.375,201,77.5,185,77.625,169,77.75,153,77.875,136],
 [78.25,120,78.375,136,78.5,153,78.625,169,78.75,185,78.875,201,79,218,79.125,234,79.25,218,79.375,201,79.5,185,79.625,169,79.75,153,79.875,136],
 [81.25,470,81.375,394,81.5,341,81.625,312,81.75,307,81.875,325,82,367,82.125,403,82.25,403,82.375,403,82.5,403,82.625,327,82.75,274,82.875,245],
 [82.5,403,82.625,327,82.75,274,82.875,245,83,240,83.125,258,83.25,300,83.375,349,83.5,349,83.625,349,83.75,349,83.875,349,84,349,84.125,273],
 [84,349,84.125,273,84.25,220,84.375,191,84.5,186,84.625,204,84.75,246,84.875,312],
 [86.25,478,86.375,461,86.5,435,86.625,409,86.75,382,86.875,355,87,328,87.125,338,87.25,368,87.375,401,87.5,433,87.625,466,87.75,478,87.875,478],
 [88.25,478,88.375,461,88.5,435,88.625,409,88.75,382,88.875,355,89,328,89.125,301,89.25,274,89.375,284,89.5,314,89.625,347,89.75,379,89.875,412],
 [91.375,499,91.5,429,91.625,380,91.75,353,91.875,347,92,362,92.125,399,92.25,434,92.375,434,92.5,434,92.625,434,92.75,434,92.875,364,93,315],
 [92.75,434,92.875,364,93,315,93.125,288,93.25,282,93.375,297,93.5,334,93.625,379,93.75,379,93.875,379,94,379,94.125,309,94.25,260,94.375,233],
 [94,379,94.125,309,94.25,260,94.375,233,94.5,227,94.625,242,94.75,279,94.875,311],
 [96.25,140,96.375,430,96.5,430,96.625,430,96.75,430,96.875,430,97,430,97.125,430,97.25,430,97.375,430,97.5,430,97.625,430,97.75,430,97.875,140],
 [97.75,430,97.875,140,98,140,98.125,140,98.25,140,98.375,140,98.5,140,98.625,140,98.75,140,98.875,140,99,140,99.125,430,99.25,430,99.375,430],
 [99,140,99.125,430,99.25,430,99.375,430,99.5,430,99.625,430,99.75,430,99.875,430],
 [101.25,139,101.375,205,101.5,249,101.625,269,101.75,266,101.875,239,102,188,102.125,139,102.25,139,102.375,139,102.5,139,102.625,139,102.75,207,102.875,269],
 [102.625,139,102.75,207,102.875,269,103,326,103.125,365,103.25,381,103.375,373,103.5,341,103.625,285,103.75,206,103.875,139,104,139,104.125,205,104.25,249],
 [104,139,104.125,205,104.25,249,104.375,269,104.5,266,104.625,239,104.75,188,104.875,139],
 [106.25,158,106.375,175,106.5,223,106.625,288,106.75,353,106.875,418,107,474,107.125,474,107.25,474,107.375,474,107.5,474,107.625,474,107.75,457,107.875,409],
 [107.625,474,107.75,457,107.875,409,108,344,108.125,279,108.25,214,108.375,158,108.5,158,108.625,158,108.75,158,108.875,158,109,158,109.125,175,109.25,223],
 [109,158,109.125,175,109.25,223,109.375,288,109.5,353,109.625,418,109.75,474,109.875,474],
 [111.25,129,112.875,129],
 [111.25,129,111.375,146,111.5,172,111.625,198,111.75,225,111.875,252,112,279,112.125,306,112.25,333,112.375,360,112.5,350,112.625,320,112.75,287,112.875,255],
 [113.375,129,113.5,146,113.625,172,113.75,198,113.875,225,114,252,114.125,279,114.25,269,114.375,239,114.5,206,114.625,174,114.75,141,114.875,129],
 [116.375,139,116.5,209,116.625,258,116.75,285,116.875,291,117,276,117.125,239,117.25,213,117.375,213,117.5,213,117.625,213,117.75,213,117.875,283,118,332],
 [117.75,213,117.875,283,118,332,118.125,359,118.25,365,118.375,350,118.5,313,118.625,283,118.75,283,118.875,283,119,283,119.125,353,119.25,402,119.375,429],
 [119,283,119.125,353,119.25,402,119.375,429,119.5,435,119.625,420,119.75,383,119.875,325],
 [121.25,482,121.375,466,121.5,449,121.625,433,121.75,417,121.875,401,122,384,122.125,368,122.25,384,122.375,401,122.5,417,122.625,433,122.75,449,122.875,466],
 [123.25,482,123.375,466,123.5,449,123.625,433,123.75,417,123.875,401,124,384,124.125,368,124.25,384,124.375,401,124.5,417,124.625,433,124.75,449,124.875,466],
 [126.25,157,126.375,178,126.5,243,126.625,352,126.75,445,126.875,445,127,445,127.125,445,127.25,445,127.375,445,127.5,445,127.625,424,127.75,359,127.875,250],
 [127.5,445,127.625,424,127.75,359,127.875,250,128,157,128.125,157,128.25,157,128.375,157,128.5,157,128.625,157,128.75,157,128.875,157,129,178,129.125,243],
 [128.875,157,129,178,129.125,243,129.25,352,129.375,445,129.5,445,129.625,445,129.75,445,129.875,445],
 [131.375,129,131.5,456,131.625,456,131.75,456,131.875,456,132,456,132.125,456,132.25,456,132.375,456,132.5,456,132.625,456,132.75,129,132.875,129,133,129],
 [132.625,456,132.75,129,132.875,129,133,129,133.125,129,133.25,129,133.375,129,133.5,129,133.625,129,133.75,129,133.875,129,134,129,134.125,456,134.25,456],
 [134,129,134.125,456,134.25,456,134.375,456,134.5,456,134.625,456,134.75,456,134.875,456],
 [136.25,136,136.375,153,136.5,201,136.625,266,136.75,331,136.875,396,137,451,137.125,451,137.25,451,137.375,451,137.5,451,137.625,451,137.75,451,137.875,451],
 [138.75,451,138.875,434,139,386,139.125,321,139.25,256,139.375,191,139.5,136,139.625,136,139.75,136,139.875,136],
 [141.25,139,141.375,207,141.5,269,141.625,326,141.75,365,141.875,381,142,373,142.125,341,142.25,285,142.375,206,142.5,139,142.625,139,142.75,205,142.875,249],
 [142.625,139,142.75,205,142.875,249,143,269,143.125,266,143.25,239,143.375,188,143.5,139,143.625,139,143.75,139,143.875,139,144,139,144.125,205,144.25,249],
 [144,139,144.125,205,144.25,249,144.375,269,144.5,266,144.625,239,144.75,188,144.875,139],
 [146.25,129,146.375,205,146.5,258,146.625,287,146.75,292,146.875,266,147,243,147.125,219,147.25,195,147.375,172,147.5,148,147.625,129,147.75,129,147.875,129]
];
const gemY=gems.map(g=>g.cy);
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
level.portals.sort((a,b)=>a.t-b.t||Number(a.type==='teleport')-Number(b.type==='teleport'));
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

const attackPhase=q=>q<25?0:q<45?1:q<110?3:4;
const cues=Array.from({length:duration+1},()=>[]);
for(const o of track.haz){
 o.leftX=X(o.a);o.rightX=X(o.e);
 if(!o.palm)continue;
 const q=(o.a+o.e)/2;
 for(const h of [q-2.375,q])cues[h|0].push({h,q,y:(o.y+o.z)/2})
}
for(const o of track.beds){o.leftX=X(o.a);o.rightX=X(o.e)}
level.interact=t=>{
 if(player.damage===4){player.y=129+161*Math.max(0,1-(t-146.75)/.85);player.grounded=true;player.vy=0}
 if(player.dual){
  player.twin.y=700-player.y;player.twin.rot=-player.rot;
  for(const l of relays)if(at(l.q,t)){
   const near=Math.abs((l.upper?player.twin.y:player.y)-l.y)<55;
   if(near===l.empty){player.miss=l.empty?'空心別換面':'碰亮鎖換面';die();return}
   if(!l.empty){player.locks|=l.bit;spark('bridge',player.x,l.y,l.upper?pink:blue)}
  }
 }
 for(const c of cues[t|0])if(at(c.h,t))spark(c.h===c.q?'attack':'warn',X(c.q),c.y,brass,attackPhase(c.q));
 for(const s of strikes){
  if(at(s.q,t)){
   if(Math.abs(player.y-s.y)>55||player.damage!==s.id-1){player.miss='碰金靶反擊';die();return}
   player.damage=s.id;player.struck=t;spark('counter',player.x,player.y,brass)
  }
  if(at(s.q+.125,t))spark(s.id===4?'break':'hurt',player.x,player.y,'#fffbd2')
 }
};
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
 return softenPlate(c,6)
}
function backdrop(t){
 const i=sceneIndex(t),a=scenes[i][0],mix=i?smooth21(a,a+.54,t):1;
 if(!views[i])views[i]=plate(i);
 ctx.save();
 if(mix<1){if(!views[i-1])views[i-1]=plate(i-1);ctx.drawImage(views[i-1],0,0)}
 ctx.globalAlpha=mix;ctx.drawImage(views[i],0,0);ctx.globalAlpha=1;
 ctx.restore()
}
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
 const open=n===4?smooth21(146.875,148.77,t):0;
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
 ctx.globalAlpha=(1-open)*(t<146.75?.77:1);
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
 const [tx,ty]=[player.mirror?W-SX(player.x):SX(player.x),SY(player.y)];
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
function releaseSky(t,x,y){
 if(t<126)return;
 const k=player.damage===4?smooth21(146.75,149.28,t):0;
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
 const x=W*.74,y=H*.24,z=Math.min(W/720,H/850);
 ctx.save();ctx.globalAlpha=t>=146.75?1:.14;releaseSky(t,x,y);ctx.restore();
 ctx.save();ctx.globalAlpha=.51;sentinel(t,null,x,y,z);ctx.restore();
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
level.underlay=drawFight;
function panel(o,t){
 if(o.rightX<camX||o.leftX>camX+viewW())return;
 const l=SX(o.leftX),r=SX(o.rightX),u=SY(o.y),v=SY(o.z),d=o.kind==='vault'?-1:1;
 poly([l,u,r,v,r-6,v+18*d,l+8,u+18*d],steel,'#467baa',2);
 stroke([l,u,r,v],brass,6);stroke([l,u,r,v],'#ffffed',2)
}
function routeArt(t){
 if(state==='dead'&&player.miss)level.cue(t);
 if(t>=42&&t<75){
  // 副擺的落點跟著同一次操作，只有下一把鎖有亮框。
  const l=Math.max(0,SX(X(45.125))),r=Math.min(W,SX(X(74.875)));
  if(r>l)for(const y of [413,610])stroke([l,SY(y),r,SY(y)],pink,2)
 }
 for(const o of track.haz)if(o.palm&&o.rightX>=camX&&o.leftX<camX+viewW()){
  const x=SX((o.leftX+o.rightX)/2),y=SY((o.y+o.z)/2);
  ctx.save();ctx.translate(x,y);ctx.scale(.78,o.down?-.78:.78);
  poly([-10,11,-15,-1,-14,-6,-9,-3,-9,-14,-5,-14,-4,-6,-3,-17,1,-17,2,-6,3,-14,7,-14,7,-5,9,-10,12,-9,12,3,7,11],'#ff334a','#fff',2);
  ctx.restore()
 }
 for(const l of relays){
  if(l.q===74.625||t<l.q-2.875||t>l.q+.1)continue;
  const x=SX(X(l.q)),y=SY(l.y),c=l.upper?pink:blue;
  if(l.empty){
   ctx.save();ctx.setLineDash([6,4]);circle(x,y,16,null,'#fff',3);ctx.restore()
  }else{
   const next=relays.find(r=>r.q>=t)===l;
   poly([x-17,y,x,y-18,x+17,y,x,y+18,x-17,y],c,steel,6);
   if(next)circle(x,y,19,null,'#fff',2);
   circle(x,y-2,5,steel);stroke([x,y,x,y+9],steel,5)
  }
 }
 for(const s of strikes){
  if(t<s.q-2.7||t>s.q+.12||player.damage>=s.id)continue;
  const x=SX(X(s.q)),y=SY(s.y);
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
 ctx.save();
 const y=H-21,x=W/2,i=sceneIndex(t),next=strikes[player.damage],prompt=next&&next.q-t<2.625;
 const latchHint=t<55?'翻面接亮鎖':t<65?'看亮框換面':'空心不翻面';
 const label=player.miss||(prompt?'碰金靶反擊':player.damage===4?'天空展開！':
 t>=110&&t<115?'穿掌上或下':t>=135&&t<138?'避開連兩掌':['跨過指節','躲開紅掌',latchHint,'看重力方向','看紅掌選面'][i]);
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
 const root=[38,33,41,35,37][phase]+[0,0,3,-2,0,-5,5,-2][bar%8];
 const lead=[0,7,3,2,0,10,7,5,0,7,3,2,12,10,7,2];
 if(t>=146.75)return;
 if(j%8===0||phase>=1&&j===11||phase>=4&&j%4===0)tone(145,when,.18,'sine',.38,39);
 if(j===4||j===12)noise(when,.09,.115,'bandpass',phase===2?3840:1800);
 if(phase>1&&j%4===2||phase===4&&j%2)noise(when,.036,.056,'highpass',5600);
 if(j%4===0)tone(midiHz(root+(j===12?7:0)),when,.39,'triangle',.19);
 if(j%2===0){
  const n=lead[(i>>1)%16],f=midiHz(root+24+n);
  tone(f,when,.21,phase===3?'sine':'triangle',.119);
  if(phase===2||phase>=4)tone(f*1.5,when+.077,.17,'sine',.056)
 }
 const b=(player.lane===2||auto&&sequence===lower?lowBeats:beats).get(i);
 if(t>=45&&t<75){
  const key=relays.find(l=>l.q===t&&!l.empty);
  if(key)tone(key.upper?988:659,when,.11,'triangle',.09)
 }
 if(b)tone(midiHz(root+36+lead[b[1]%16]),when+wallTime(b[0])-wallTime(t),.092,'sine',.083)
}
