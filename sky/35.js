'use strict';
const duration=90,victory='飛出鏡筒了！整座望遠鏡就在你身後。',intro='機器人短跳進近焦，長按進遠焦。波浪先滑過第一面鏡，再往上飛！';
const tempo=[[0,0.9],[10,1],[20,1.05],[30,0.91],[40,0.97],[50,1.07],[60,0.94],[70,1.02],[80,1.04]];
level.practice={height:780,center:320};
const scenes=[[0,'鍍金主鏡'],[7,'尋星架'],[13,'倒像室'],[19,'快門排'],[23.625,'焦平面'],[29,'雙星分岔'],[36,'懸空光柵'],[41,'紅外暗房'],[47,'狹縫光譜'],[53,'校準臺'],[59,'彗尾追蹤'],[65,'鏡筒桁架'],[71,'曝光隧道'],[77,'第一道星光']];
const spawn={mode:'robot',y:159,speedF:0.9,lane:0};
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const span=o=>o.lane&&player.lane!==o.lane?-Infinity:o.e;
const bounds=o=>[o.y,o.z];
level.landingFX=true;
level.fixedTeeth=true;
level.exitTime=89.125;
const optics=[];
function lens(t,axis,out,mini,power=.5,focus=false){
 optics.push({t,axis,out,mini,power,focus,x:X(t)})
}
sfx.focus=small=>{if(AC&&soundOn)tone(small?1480:370,AC.currentTime,.17,'triangle',.18,small?370:1480)};
level.finishFX=()=>burst(player.x,player.y,'#ffdf84',40,390);
level.interact=t=>{
 if(Math.abs(t-35)<dt/2)player.lane=0;

 for(const l of optics)if(Math.abs(t-l.t)<dt/2){
  const y=player.y,small=l.focus?y<l.axis:l.mini;
  const power=l.focus?(small?.65:1.08):l.power;
  player.mini=small;player.size=playerSize();
  player.y=l.out+(y-l.axis)*power;
  player.vy=l.t===level.exitTime?495:player.vy*Math.min(1,power);
  const color=small?'#6cffff':'#ffe47a';
  burst(l.x,y,color,12,240);burst(l.x,player.y,color,14,210);sfx.focus(small)
 }
 if(Math.abs(t-31.875)<dt/2)player.lane=player.mini?2:1;
};
for(const a of [0,5,60,65,70]){
 if(a)landing(a,'robot',159);
 bed(a,a+4.999,140);
 const long=a===5||a===65;
 chargeKey(a+1.375,140,long);
 lens(a+1.875,300,300,!long,.72,true);
 if(!long)gate(a+2.875,'big',310);
 if(long){
  chargeKey(a+2.875,140,false);chargeKey(a+4.125,140,false)
 }else chargeKey(a+3.375,140,true);
 if(a>=60&&long)hit(a+1.94,a+2.055,long?140:306,long?279:408,{down:!long})
}
level.coast=(p,on,h)=>p.vy+(((on?210:-260)*p.gdir)-p.vy)*(1-Math.exp(-18*h));
for(const a of [10,15,25]){
 const inv=a===15;
 if(inv)gate(a,'mirror',230);
 if(a===25)gate(a,'mini',465);
 landing(a,'ship',inv?451:139,inv);
 (inv?roof:bed)(a,a+4.999,inv?470:120);
 for(const q of [a+1.25,a+3.25])airKey(q,q===a+1.25?.75:1,inv?470:120,inv?-1:1)
}
gate(20,'mirrorOff',521);gate(20,'mini',336);landing(20,'spider',132);
bed(20,24.999,120);roof(20,24.999,456);
tap(21.25,22.75,24);teeth(21.875,120,160,.5);teeth(23.375,456,-146,.51);teeth(24.5,120,160,.32);
gate(30,'big',427);landing(30,'robot',159);
bed(30,31.874,140);
lens(31.875,333,333,false,.72,true);
tap([31.375,.5],[33.25,.5]);
teeth(31.81,140,43);
for(const [lane,y,q,h] of [[1,251,33.875,137],[2,78,34.15,31]]){
 bed(31.875,34.999,y);Object.assign(track.beds.at(-1),{lane,fold:1});
 teeth(q,y,h,.13);track.haz.at(-1).lane=lane
}

gate(34.875,'big',396);
for(const a of [35,40,45]){
 if(a===40)gate(a,'mini',290);
 landing(a,a===35?'cube':'ufo',a===35?461:468,true);
 railRun(a,a+5,480,[[a+1.25,64],[a+2.625,56],[a+3.875,67]],true)
}
gate(50,'big',459);
for(const a of [50,55,75,80]){
 const inv=a>=75;
 landing(a,'wave',inv?465:135,inv);
 (inv?roof:bed)(a,a+4.999,inv?480:120);
 lens(a+.875,inv?465:135,inv?391:209,true,.62);
 lens(a+1.75,inv?444:156,inv?444:156,false,.9);
 for(const q of [a+1.375,a+3.375]){
  tap([q,.875]);teeth(q+.735,inv?480:120,inv?-45:45,.14);
  if(inv)hit(q+1.14,q+1.35,110,q===a+1.375?316:334);
  else hit(q+1.14,q+1.35,q===a+1.375?285:266,485,{down:true})
 }
}
landing(85,'cube',159);railRun(85,90,140,[[86.375,66],[88.375,57]]);
lens(89.125,260,290,false);
keys.sort((a,b)=>a[0]-b[0]);
level.portals.sort((a,b)=>a.t-b.t);
const lower=[...keys.filter(k=>k[0]<30),[31.375,.0625],[33.75,.0625],...keys.filter(k=>k[0]>=35)];
level.restartRates=Array(duration/5).fill(1);
const gems=level.gems=savePoints([
 [1200,2000,159,0,"robot",0.9,{rot:-10.99559043,lastGround:4.99583333,lane:0}],
 [2400,3890,139,0,"ship",1,{rot:-26.61413124,lastGround:9.99583333,lane:0}],
 [3600,5990,451,0,"ship",1,{rot:-26.61413124,lastGround:13.25,gdir:-1,lane:0,mirror:true}],
 [4800,8090,132,0,"spider",1.05,{rot:-26.70623651,lastGround:18.25,size:24,mini:true,lane:0}],
 [6000,10295,139,0,"ship",1.05,{rot:-26.80294703,lastGround:24.99583333,size:24,mini:true,lane:0}],
 [7200,12500,159,0,"robot",0.91,{rot:-26.7938345,lastGround:28.25,lane:0}],
 [8400,14411,461,0,"cube",0.91,{rot:-39.26990907,lastGround:34.99583333,gdir:-1,lane:0}],
 [9600,16322,468,0,"ufo",0.97,{rot:-25.12907682,lastGround:39.99583333,gdir:-1,size:24,mini:true,lane:0}],
 [10800,18359,468,0,"ufo",0.97,{rot:-25.12907682,lastGround:44.99583333,gdir:-1,size:24,mini:true,lane:0}],
 [12000,20396,135,0,"wave",1.07,{rot:-25.12907682,lastGround:49.99583333,size:30,lane:0}],
 [13200,22643,135,0,"wave",1.07,{rot:-25.12907682,lastGround:53.375,size:30,lane:0}],
 [14400,24890,159,0,"robot",0.94,{rot:-25.12941272,lastGround:58.375,lane:0}],
 [15600,26864,159,0,"robot",0.94,{rot:-36.12833166,lastGround:64.99583333,lane:0}],
 [16800,28838,159,0,"robot",1.02,{rot:-51.75506805,lastGround:69.99583333,lane:0}],
 [18000,30980,465,0,"wave",1.02,{rot:-62.83187084,lastGround:74.99583333,gdir:-1,size:30,lane:0}],
 [19200,33122,465,0,"wave",1.04,{rot:-62.83187084,lastGround:78.375,gdir:-1,size:30,lane:0}],
 [20400,35306,159,0,"cube",1.04,{rot:-62.83186922,lastGround:83.375,lane:0}]
],[190,244,224,366,217,224,204,376,383,383,220,220,244,244,244,380,380,244]);
for(const [t,y] of [[1.75,289],[3.75,346],[6.75,346],[8.25,289],[9.5,289],[11.625,207],[13.625,207],[16.625,383],[18.625,383],[21.625,444],[23.125,132],[24.375,444],[26.625,200],[28.625,200],[36.625,303],[38,303],[39.25,303],[41.625,322],[43,322],[44.25,322],[46.625,322],[48,322],[49.25,322],[51.75,189],[53.75,184],[56.75,189],[58.75,184],[61.75,289],[63.75,346],[66.75,346],[68.25,289],[69.5,289],[71.75,289],[73.75,346],[76.75,411],[78.75,416],[81.75,411],[83.75,416],[86.75,317],[88.75,317]])level.coins.push({t,x:X(t),y});
level.paths=[
 [1.375,159,1.5,225,1.625,269,1.75,289,1.875,291,2,269,2.125,223,2.25,154,2.375,152,2.5,152,2.625,152,2.75,152,2.875,159,3,159],
 [3.375,159,3.5,227,3.625,289,3.75,346,3.875,385,4,401,4.125,393,4.25,361,4.375,305,4.5,226,4.625,159,4.75,159,4.875,159],
 [6.375,159,6.5,227,6.625,289,6.75,346,6.875,392,7,407,7.125,399,7.25,367,7.375,312,7.5,232,7.625,159,7.75,159,7.875,159,8,225],
 [7.875,159,8,225,8.125,269,8.25,289,8.375,286,8.5,259,8.625,208,8.75,159,8.875,159,9,159,9.125,159,9.25,225,9.375,269,9.5,289],
 [9.125,159,9.25,225,9.375,269,9.5,289,9.625,286,9.75,259,9.875,208],
 [11.25,139,11.375,155,11.5,180,11.625,207,11.75,233,11.875,259,12,285,12.125,275,12.25,245,12.375,213,12.5,180,12.625,148,12.75,139,12.875,139],
 [13.25,139,13.375,155,13.5,180,13.625,207,13.75,233,13.875,259,14,285,14.125,312,14.25,338,14.375,328,14.5,298,14.625,265,14.75,233,14.875,200],
 [16.25,451,16.375,435,16.5,410,16.625,383,16.75,357,16.875,331,17,305,17.125,315,17.25,345,17.375,377,17.5,410,17.625,442,17.75,451,17.875,451],
 [18.25,451,18.375,435,18.5,410,18.625,383,18.75,357,18.875,331,19,305,19.125,278,19.25,252,19.375,262,19.5,292,19.625,325,19.75,357,19.875,390],
 [21.25,132,21.375,444,21.5,444,21.625,444,21.75,444,21.875,444,22,444,22.125,444,22.25,444,22.375,444,22.5,444,22.625,444,22.75,444,22.875,132],
 [22.75,444,22.875,132,23,132,23.125,132,23.25,132,23.375,132,23.5,132,23.625,132,23.75,132,23.875,132,24,132,24.125,444,24.25,444,24.375,444],
 [24,132,24.125,444,24.25,444,24.375,444,24.5,444,24.625,444,24.75,444,24.875,444],
 [26.25,132,26.375,148,26.5,173,26.625,200,26.75,226,26.875,252,27,278,27.125,268,27.25,238,27.375,206,27.5,173,27.625,141,27.75,132,27.875,132],
 [28.25,132,28.375,148,28.5,173,28.625,200,28.75,226,28.875,252,29,278,29.125,305,29.25,331,29.375,321,29.5,291,29.625,258,29.75,226,29.875,193],
 Object.assign([31.375,159,31.5,227,31.625,289,31.75,346,31.875,389,32,405,32.125,397,32.25,365,32.375,309,32.5,270,32.625,270,32.75,270,32.875,270,33,270],{lane:1}),
 Object.assign([33.25,270,33.375,338,33.5,400,33.625,457,33.75,496,33.875,512,34,504,34.125,472,34.25,416,34.375,337,34.5,270,34.625,270,34.75,270,34.875,270],{lane:1}),
 Object.assign([31.375,159,31.5,225,31.625,269,31.75,289,31.875,302,32,281,32.125,235,32.25,165,32.375,90,32.5,90,32.625,90,32.75,90,32.875,90,33,90],{lane:2}),
 Object.assign([33.75,90,33.875,149,34,186,34.125,199,34.25,188,34.375,154,34.5,96,34.625,90,34.75,90,34.875,97],{lane:2}),
 [36.25,461,36.375,385,36.5,332,36.625,303,36.75,298,36.875,316,37,358,37.125,424,37.25,461,37.375,461,37.5,461,37.625,461,37.75,385,37.875,332],
 [37.625,461,37.75,385,37.875,332,38,303,38.125,298,38.25,316,38.375,358,38.5,424,38.625,461,38.75,461,38.875,461,39,385,39.125,332,39.25,303],
 [38.875,461,39,385,39.125,332,39.25,303,39.375,298,39.5,316,39.625,358,39.75,424,39.875,461],
 [41.25,468,41.375,398,41.5,349,41.625,322,41.75,316,41.875,331,42,368,42.125,426,42.25,468,42.375,468,42.5,468,42.625,468,42.75,398,42.875,349],
 [42.625,468,42.75,398,42.875,349,43,322,43.125,316,43.25,331,43.375,368,43.5,426,43.625,468,43.75,468,43.875,468,44,398,44.125,349,44.25,322],
 [43.875,468,44,398,44.125,349,44.25,322,44.375,316,44.5,331,44.625,368,44.75,426,44.875,468],
 [46.25,468,46.375,398,46.5,349,46.625,322,46.75,316,46.875,331,47,368,47.125,426,47.25,468,47.375,468,47.5,468,47.625,468,47.75,398,47.875,349],
 [47.625,468,47.75,398,47.875,349,48,322,48.125,316,48.25,331,48.375,368,48.5,426,48.625,468,48.75,468,48.875,468,49,398,49.125,349,49.25,322],
 [48.875,468,49,398,49.125,349,49.25,322,49.375,316,49.5,331,49.625,368,49.75,426,49.875,468],
 [51.375,144,51.5,160,51.625,176,51.75,189,51.875,205,52,221,52.125,238,52.25,254,52.375,238,52.5,221,52.625,205,52.75,189,52.875,172,53,156],
 [53.375,135,53.5,151,53.625,168,53.75,184,53.875,200,54,216,54.125,233,54.25,249,54.375,233,54.5,216,54.625,200,54.75,184,54.875,168],
 [56.375,144,56.5,160,56.625,176,56.75,189,56.875,205,57,221,57.125,238,57.25,254,57.375,238,57.5,221,57.625,205,57.75,189,57.875,172,58,156],
 [58.375,135,58.5,151,58.625,168,58.75,184,58.875,200,59,216,59.125,233,59.25,249,59.375,233,59.5,216,59.625,200,59.75,184,59.875,168],
 [61.375,159,61.5,225,61.625,269,61.75,289,61.875,291,62,269,62.125,223,62.25,154,62.375,152,62.5,152,62.625,152,62.75,152,62.875,159,63,159],
 [63.375,159,63.5,227,63.625,289,63.75,346,63.875,385,64,401,64.125,393,64.25,361,64.375,305,64.5,226,64.625,159,64.75,159,64.875,159],
 [66.375,159,66.5,227,66.625,289,66.75,346,66.875,392,67,407,67.125,399,67.25,367,67.375,312,67.5,232,67.625,159,67.75,159,67.875,159,68,225],
 [67.875,159,68,225,68.125,269,68.25,289,68.375,286,68.5,259,68.625,208,68.75,159,68.875,159,69,159,69.125,159,69.25,225,69.375,269,69.5,289],
 [69.125,159,69.25,225,69.375,269,69.5,289,69.625,286,69.75,259,69.875,208],
 [71.375,159,71.5,225,71.625,269,71.75,289,71.875,291,72,269,72.125,223,72.25,154,72.375,152,72.5,152,72.625,152,72.75,152,72.875,159,73,159],
 [73.375,159,73.5,227,73.625,289,73.75,346,73.875,385,74,401,74.125,393,74.25,361,74.375,305,74.5,226,74.625,159,74.75,159,74.875,159],
 [76.375,456,76.5,440,76.625,424,76.75,411,76.875,395,77,379,77.125,362,77.25,346,77.375,362,77.5,379,77.625,395,77.75,411,77.875,428,78,444],
 [78.375,465,78.5,449,78.625,432,78.75,416,78.875,400,79,384,79.125,367,79.25,351,79.375,367,79.5,384,79.625,400,79.75,416,79.875,432],
 [81.375,456,81.5,440,81.625,424,81.75,411,81.875,395,82,379,82.125,362,82.25,346,82.375,362,82.5,379,82.625,395,82.75,411,82.875,428,83,444],
 [83.375,465,83.5,449,83.625,432,83.75,416,83.875,400,84,384,84.125,367,84.25,351,84.375,367,84.5,384,84.625,400,84.75,416,84.875,432],
 [86.375,159,86.5,235,86.625,288,86.75,317,86.875,322,87,304,87.125,262,87.25,196,87.375,159,87.5,159,87.625,159,87.75,159,87.875,159,88,159],
 [88.375,159,88.5,235,88.625,288,88.75,317,88.875,322,89,304,89.125,291,89.25,340,89.375,366,89.5,368,89.625,347,89.75,301,89.875,232]
];
const gemY=gems.map(g=>g.cy);
// Astronomical plates are rendered once at a fixed aspect ratio.
const spectrum=['#ff9316','#427bff','#04e0bd','#9961ff','#ae71ff','#2264ff','#0fdcd4','#f8a239','#572bff','#ffae30','#00aaff','#b175ff','#45efbc','#ff7725'];
function backdrop(t){
 horizon(t,i=>["#130e32",spectrum[i],"#ffe68f"]);
}
// A cutaway of the same tube the player exits. The objective stays fixed at the last lens.
function telescope(){
 const x=X(89.125);
 ctx.save();ctx.translate(x,434);
 const length=Math.min(viewW()*.46,viewH()*1.04);
 const r=Math.min(435,length*.28);
 ctx.scale(length/2200,r/500);
 const hull=ctx.createLinearGradient(0,-500,0,500);
 ['#080d23','#6e92bd','#f9f9da','#517eab','#283959','#091336','#6882a7'].forEach((c,i)=>hull.addColorStop(i/6,c));
 const barrel=(x,w,h)=>{
  ctx.fillStyle=hull;ctx.fillRect(x,-h,w,2*h);
  for(const a of [x+8,x+w-31]){
   ctx.fillStyle='#181934';ctx.fillRect(a,-h,26,h*2);
   ctx.fillStyle='#ffbc5e';ctx.fillRect(a+6,-h,10,h*2)
  }
 };
 barrel(-2200,215,182);barrel(-2010,435,322);
 for(const d of [-1,1]){
  for(let i=0;i<2;i++){
   const x=-1720+i*390;
   poly([x,205*d,x+340,205*d,x+244,702*d,x-116,702*d],'#19225c','#fbc769',11);
   for(let j=1;j<7;j++)poly([x-j*16,205*d+j*70*d,x+340-j*14,205*d+j*70*d],null,'#78a8fa',5)
  }
 }
 barrel(-1590,795,388);
 for(let k=0;k<5;k++){
  const x=-1540+k*142;
  ctx.fillStyle='#16223b';ctx.fillRect(x,141,111,75);
  ctx.fillStyle='#61fbff';ctx.fillRect(x+9,154,60,9);
  for(let j=0;j<4;j++)circle(x+17+j*24,192,6,'#ffdb77')
 }
 for(const x of [-1490,-960]){
  ctx.fillStyle='#19203d';ctx.fillRect(x,-244,96,272);
  for(let j=0;j<9;j++){ctx.fillStyle='#7491ad';ctx.fillRect(x+7,-231+28*j,82,8)}
 }
 for(let i=0;i<7;i++){
  const x=-805+i*97;
  for(const d of [-1,1]){
   poly([x,369*d,x+97,381*d,x,245*d,x+97,269*d],null,'#142340',30);
   poly([x,369*d,x+97,381*d,x,245*d,x+97,269*d],null,'#fdcd79',12)
  }
 }
 barrel(-182,192,486);
 ctx.beginPath();ctx.ellipse(0,0,88,474,0,0,7);
 const glass=ctx.createLinearGradient(-88,-280,88,356);
 ['#61faff','#0b488c','#143078','#1bbce5','#bcfdff'].forEach((v,i)=>glass.addColorStop(i/4,v));
 ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle='#fcf7d9';ctx.lineWidth=16;ctx.stroke();
 ctx.beginPath();ctx.ellipse(0,0,61,406,0,.22,1.63);ctx.strokeStyle='#c8fdff';ctx.lineWidth=8;ctx.stroke();
 ctx.restore()
}
// Feather the glass under nearby teeth once, in lens coordinates.
function lensPlate(l,col,r){
 const c=document.createElement('canvas');c.width=108;c.height=456;
 const ctx=c.getContext('2d');ctx.translate(54,228);
  const g=ctx.createLinearGradient(-43,0,43,0);
  g.addColorStop(0,'#fcffff');g.addColorStop(.35,col+'33');g.addColorStop(.8,col+'a6');g.addColorStop(1,col);
  ctx.beginPath();ctx.moveTo(0,-r);ctx.bezierCurveTo(58,-r*.74,58,r*.74,0,r);
  ctx.bezierCurveTo(-58,r*.74,-58,-r*.74,0,-r);ctx.fillStyle=g;ctx.fill();
  ctx.lineWidth=5;ctx.strokeStyle=col;ctx.stroke();
  for(const d of [-1,1]){
   ctx.fillStyle='#0b1632';ctx.fillRect(-34,d*r-13,68,26);
   ctx.fillStyle=col;ctx.fillRect(-29,d*r-6,58,12)
  }
 ctx.globalCompositeOperation='destination-out';
 for(const o of track.haz){
  if(o.leftX>l.x+74||o.rightX<l.x-74)continue;
  const y=o.y-l.axis-56,h=o.z-o.y+112;
  const mask=ctx.createLinearGradient(0,y,0,y+h);
  mask.addColorStop(0,'transparent');mask.addColorStop(45/h,'#000e');
  mask.addColorStop(1-45/h,'#000e');mask.addColorStop(1,'transparent');
  ctx.fillStyle=mask;ctx.fillRect(-54,y,108,h)
 }
 return c
}
level.underlay=(t,world)=>{
 ctx.save();ctx.setTransform(world);
 if(t>=level.exitTime){
  // After launch, reveal the objective, truss, instrument bay and photovoltaic wings.
  ctx.globalAlpha=calm.matches?1:smooth21(89.125,89.46,t);
  telescope();ctx.restore();return
 }
 for(const [y,d] of [[-12,-1],[1050,1]]){
  ctx.fillStyle='#810c3855';ctx.fillRect(camX,y,viewW(),viewH()*d);
  ctx.fillStyle='#ff4266';ctx.fillRect(camX,y,viewW(),d*6)
 }
 for(const l of optics){
  if(l.x<camX-230||l.x>camX+viewW()+230)continue;
  const col=l.mini?'#42faff':'#ffba39',r=l.mini?158:207;
  ctx.save();ctx.translate(l.x,l.axis);
  ctx.globalAlpha=.68;
  ctx.drawImage(l.glass??=lensPlate(l,col,r),-54,-228);
  for(let j=-1;j<=1;j++){
   const h=j*(l.power>2?45:86),z=l.out-l.axis;
   poly([-167,h,0,h,0,z+h*l.power,176,z+h*l.power],null,col+'68',2);
   poly([-167,h,0,h,0,z+h*l.power,176,z+h*l.power],null,'#eeffff32',1)
  }
  // A live image of the approach height on the far side of the glass.
  if(player.x<l.x&&l.x-player.x<550){
   const v=l.out-l.axis+(player.y-l.axis)*l.power;
   circle(70,v,16,'#0a1039',col,5);
   circle(70,v,6,'#ffffff')
  }
  ctx.restore()
 }
 ctx.restore()
};
const deckPlates=new Map();
function panel(o,t,world){
 if(t>=level.exitTime)return;
 const x=o.leftX,w=o.rightX-x;
 if(x+w<camX||x>camX+viewW()||o.lane&&player.lane&&player.lane!==o.lane)return;
 const s=sceneIndex(o.a),d=s===3?151:s===11?88:s===9?263:s===0?107:52;
 ctx.save();ctx.setTransform(world);ctx.translate(x,o.y);ctx.scale(1,o.kind==='vault'?1:-1);
 const c=o.lane===2?'#ff90ed':'#60f6ff';
 const key=[Math.round(w*100),d,c].join(':');
 let plate=deckPlates.get(key);
 if(!plate){
  plate=document.createElement('canvas');
  plate.width=Math.ceil(w)+6;plate.height=d+6;
  const ink=plate.getContext('2d');ink.translate(3,3);ink.lineJoin='round';
  const g=ink.createLinearGradient(0,0,0,d);
  g.addColorStop(0,c);g.addColorStop(.14,'#13416e');g.addColorStop(1,'#070c26');
  poly([0,0,w,0,w,d*.52,w-18,d,18,d,0,d*.52],g,'#718fc6',3,ink);
  ink.fillStyle='#efffff';ink.fillRect(0,0,w,7);
  for(let i=16;i<w-7;i+=43){
   ink.beginPath();ink.arc(i,21,6,0,7);ink.fillStyle='#0c1027';ink.fill();
   ink.strokeStyle=c;ink.lineWidth=2;ink.stroke();
   if(d>55)poly([i,36,Math.min(i+25,w-12),d-12],null,s===3?'#9882ff':'#e2ab55',8,ink)
  }
  deckPlates.set(key,plate)
 }
 ctx.drawImage(plate,-3,-3);
 ctx.restore()
}
function obstacleArt(){}
level.hazardInk=(o,t)=>{
  if(!o.art)return;
  const x=X(o.a),w=X(o.e)-x,h=o.z-o.y;
  if(x>camX+viewW()||x+w<camX)return;
  ctx.save();ctx.translate(x,o.y);
  // Machine the contact edges right out to the bounds. Dark bevels sit inside.
  const hot='#ff335d',paper='#ffe1bc',dark='#260d32',brass='#ff952b';
  if(o.z>900){ctx.translate(0,h);ctx.scale(1,-1)}
  const shape=(points,fill,edge=hot,d=5)=>poly(points,fill,edge,d);
  const rail=(x,y,u,v,color,d)=>poly([x,y,u,v],null,color,d);
  const body=points=>{shape(points,dark);ctx.clip()};
  const m=w/2;
  if(o.art==='vane'){ // flared guide scope
   body([0,0,w,0,w,35,w-9,48,w-9,h-42,w,h-32,w,h,0,h,0,h-32,9,h-42,9,48,0,35,0,0]);
   for(const y of [8,32,h-32,h-8])rail(0,y,w,y,brass,10);
   circle(m,h/2,m-6,'#952558',paper,4);circle(m,h/2,m*.6,'#113367',hot,6);circle(m-6,h/2+7,8,'#fff')
  }else if(o.art==='cell'){ // scalloped lens cradle
   const r=m-3;
   ctx.fillStyle='#5f194d';ctx.fillRect(4,2,w-8,h-4);
   const count=Math.ceil(h/(2*r));
   for(let k=0;k<count;k++){
    const y=count===1?h/2:r+k*(h-2*r)/(count-1);
    circle(m,Math.min(y,h-r),r,'#53165c',hot,7);
    circle(m,Math.min(y,h-r),r*.76,'#283784',paper,3);
    circle(m-r*.3,Math.min(y,h-r)+r*.31,r*.25,'#76ffff')
   }
   for(const x of [0,w-12])for(const y of [0,h-29]){ctx.fillStyle=hot;ctx.fillRect(x,y,12,29)}
  }else if(o.art==='shutter'){ // stacked light baffles
   ctx.fillStyle='#501045';ctx.fillRect(4,0,w-8,h);
   for(let y=h;y>0;y-=48)shape([0,y,w,y,w-5,y-26,5,y-43,0,y],y===h?hot:'#8e1950',y===h?paper:hot,4)
  }else if(o.art==='film'||o.art==='drum'&&o.a<47){ // ceramic sensor with copper leads
   ctx.fillStyle=dark;ctx.fillRect(2,6,w-4,h-12);
   for(let x=4;x<w;x+=17)rail(x,0,x,h,brass,9);
   ctx.fillStyle='#ad1046';ctx.fillRect(0,10,w,h-20);
   for(let x=11;x<w-9;x+=19)for(let y=23;y<h-14;y+=20){ctx.fillStyle=y<40?paper:'#ff7043';ctx.fillRect(x,y,12,12)}
  }else if(o.art==='grating'){ // broad cut prisms
   body([0,0,w,0,w,h-18,w*.73,h,w*.12,h,0,h-15,0,0]);
   shape([0,0,w*.7,h,0,h],'#aa1e55');
   shape([w,0,w*.76,h,w,h-20],'#ff643f');
   rail(0,h-12,w,h-12,paper,6);rail(w*.45,0,w*.63,h,'#f04b6b',4)
  }else if(o.art==='jaw'){ // telescoping split forks
   ctx.fillStyle='#43132c';ctx.fillRect(3,0,w-6,h-5);
   const head=Math.min(h*.48,87);
   for(let j=0;j<2;j++){
    ctx.save();if(j){ctx.translate(w,0);ctx.scale(-1,1)}
    const y=h-head;
    rail(m*.54,0,m*.54,y,brass,m*.58);
    rail(m*.54,0,m*.54,y,ink,m*.21);
    for(let k=y;k>0;k-=51)rail(0,k,m,k,hot,12);
    shape([0,y,m*.8,y+9,m,y+head*.53,m*.76,h-8,0,h,0,y],'#b02046',hot,5);
    rail(0,h,m*.76,h-8,paper,5);
    circle(m*.41,y+head*.45,m*.23,ink,brass,4);ctx.restore()
   }
  }else{ // fractured comet ice
   if(Math.floor(o.a*10)%2){ctx.translate(w,0);ctx.scale(-1,1)}
   body([0,13,18,0,w*.76,0,w,15,w-2,h*.55,w,h-19,w*.6,h,9,h-8,0,h*.62,0,13]);
   shape([0,9,m,h*.44,0,h*.85],'#ef4181');
   shape([9,h-8,m,h*.44,w,h-19],'#ffb8cc',paper,3);
   shape([w,12,m,h*.44,w*.81,h*.86],'#9958ff');
   rail(12,5,m,h*.44,paper,4);shape([m,h*.44,w*.6,h,9,h-8],'#a3eaff',paper,2)
  }
  ctx.restore()
 };
function routeArt(){}
// Original sixteenth-note score. The bass walks in fifths under a two-voice celesta.
const pulses=new Set([...keys,...lower,...tempo,...optics.map(l=>[l.t])].map(([t])=>8*t));
function scheduleStep(i,when){
 const bar=Math.floor(i/16),b=i%16,k=[38,45,40,47,43,42,35,40][bar%8];
 if(b===0||b===10)tone(145,when,.185,'sine',.26,38);
 if(b===4||b===12)noise(when,.105,.084,'highpass',3350);
 if(b===0||b===7||b===12)tone(midiHz(k+(b===7?7:0)),when,.32,'triangle',.16);
 if(b===2||b===6||b===11||b===15)tone(midiHz(k+[19,24,26,31][(i+bar)%4]),when,.27,'sine',.07);
 if(pulses.has(i)){
  const n=k+[28,31,33,36,38,31,26,35,28,24][(i+bar*3)%10];
  tone(midiHz(n),when,.14,'triangle',.096);tone(midiHz(n+12),when,.095,'sine',.05)
 }
}
