
// Local clearance: start, end, vertical relief, inset per side (seconds).
level.clearance=[
 [6,7.4,21,0.04],
 [8,15,30,0.045],
 [19,20,49,0.035],
 [21,26,10,0.03],
 [31,37,40,0.035],
 [43,44,21,0.04],
 [50,56,30,0.04]
];
﻿'use strict';
const duration=79,victory='三道光合在一起了！',intro='飛碟碰高低稜鏡，等光橋接住你再點飛。小方塊看光橋消失再落下！';
const tempo=[[0,1.1],[8,.85],[15,1.25],[24,1],[31,.85],[37,1.3],[43,1],[50,1.25],[56,1.1],[62,.85],[69,1.3],[75,1]];
const scenes=[[0,'採光穹頂'],[8,'雙焦岔口'],[15,'切光機'],[21,'配線陣列'],[26,'折返暗房'],[31,'氣泡槽'],[37,'倒影水庭'],[43,'鍍金爐'],[50,'光纖落井'],[56,'鏡中海'],[62,'光圈琴鍵'],[69,'日輪升降臺'],[75,'合光出海']];
level.offset=t=>t>58.625?132:0;
const spawn={mode:'robot',speedF:1.1,y:139,lit:0,lane:0};
level.landingFX=true;
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const span=o=>o.off&&totalTime>=o.off?-Infinity:o.ready&&totalTime<o.ready?-Infinity:o.circuit&&!(player.lit&o.circuit)||o.lane&&player.lane!==o.lane?-Infinity:o.e;
const prisms=[];
function lens(t,y,r=65,lane=0){
 const bit=1<<prisms.length;
 prisms.push({t,y,r,lane,bit,x:X(t)});
 return bit
}
function ray(circuit,a,e,y,z=y,up=false,lane=0){
 bed(a,e,y,z,up?'vault':'root25',1);
 Object.assign(track.beds[track.beds.length-1],{circuit,lane})
}
level.interact=t=>{
 for(const b of timedBeams){
  if(!(player.lit&b.circuit))continue;
  const q=b.off??b.ready;
  if(Math.abs(t-q)<dt/2){burst(X(b.off?q:b.a),b.y,glow,14,165);sfx.orb('blue')}
 }
 for(const o of prisms){
  if(t<o.t||t>=o.t+dt||player.lit&o.bit||Math.abs(player.y-o.y)>o.r)continue;
  player.lit|=o.bit;
  if(o.lane)player.lane=o.lane;
  burst(o.x,o.y,'#a6fff2',22,300);sfx.orb('blue');
  rings.push({x:o.x,y:o.y,r:16,life:.45,max:.45,color:'#bafffb'})
 }
};
function bounds(o,t){
 const d=o.travel?o.travel*Math.sin((t-o.at)*3):0;
 if(o.round){
  // The nearest horizontal point of the avatar determines the ellipse chord.
  const r=(X(o.e)-X(o.a))/2,half=(o.z-o.y)/2,cy=o.y+d+half;
  const dx=Math.max(0,Math.abs(player.x-X(o.at))-Math.min(14,player.size/2-2));
  const chord=half*Math.sqrt(Math.max(0,1-(dx/r)**2));
  return [cy-chord,cy+chord]
 }
 return [o.y+d,o.z+d]
}
function trap(at,w,y,z,art,travel=0,lane=0){hit(at-w/2,at+w/2,y,z,{at,art,travel,lane,round:art==='bubble'||art==='saw'})}
function pad(t,y,power){level.pads.push({x:X(t)+17,y,dir:1,power,type:'yellow',cool:0})}
// Collectors. Hold for the floating glass, skim under the shutters.
bed(-1,1.17,120);
tap([1,.375],[2.125,.125],[3,.375],[4.25,.25]);
ray(lens(1.375,282),1.49,2.27,215);
trap(1.29,.17,60,147,'burn');
bed(2.49,3.16,186);
trap(2.39,.36,395,493,'press',32);
ray(lens(3.375,346),3.52,4.39,304);
trap(3.29,.21,135,210,'saw');
bed(4.57,5.4,290);teeth(4.51,304,40);
gate(5,'cube',310);tap(5.25,5.625,6.875);
orb(5.625,425);ray(lens(5.875,568),6.04,7,450);
trap(5.85,.58,120,348,'coil');
bed(7.23,8.29,350);teeth(7.12,450,53);
// Fork. Falling off the sill selects the low lens. Jumping reaches the high one.
const high=lens(8.5,493,64,1),low=lens(8.5,306,68,2);
ray(high,8.56,9.39,417,417,false,1);
ray(low,8.63,9.84,146,146,false,2);
tap(8.125,9.25,10,10.375,11.75,12.625,13.625);
ray(high,9.62,10.15,480,480,false,1);
trap(9.625,.145,330,447,'saw',0,1);
orb(10.375,612);level.orbs[level.orbs.length-1].lane=1;
ray(high,10.83,11.9,585,585,false,1);
trap(10.62,.46,345,515,'coil',0,1);
ray(high,12.09,12.78,521,521,false,1);
ray(high,13,13.78,457,457,false,1);
trap(12.02,.15,470,626,'press',24,1);
trap(12.89,.2,384,565,'burn',0,1);
trap(13.91,.24,324,490,'saw',0,1);
ray(low,10.11,10.73,215,215,false,2);
ray(low,10.73,11.49,215,67,false,2);
ray(low,11.49,12.03,67,67,false,2);
ray(low,12.24,13.17,137,137,false,2);
ray(low,13.4,14,205,205,false,2);
trap(9.95,.19,50,149,'burn',0,2);
trap(10.83,.19,160,222,'saw',0,2);
trap(12.12,.19,0,107,'saw',0,2);
trap(13.26,.19,0,176,'burn',0,2);
trap(14.1,.14,0,238,'burn',0,2);
bed(14.25,15,244);gate(15,'wave',263);gate(15.125,'mini',236);
tap([15.25,.875],[16.625,.375],[17.5,.625],[19,.875],[20.25,.25]);
for(const [t,y,z,w] of [[15.36,349,560,.31],[16,0,302,.29],[16.6,401,560,.2],[17,0,274,.27],[17.5,382,657,.26],[18.125,0,323,.21],[19,323,540,.29],[19.875,0,327,.25],[20.25,472,655,.2]])
 trap(t,w,y,z,'cut',28);
gate(20.75,'big',229);gate(21,'spider',243);
const loom=[21.5,21.875,22.375,22.75,23.375,23.75,24.25,24.875,25.25,25.75,
 26.5,27,27.375,27.875,28.25,28.875,29.25,29.625,30.125,30.625];
tap(...loom.slice(0,10),26.5,27,27.875,28.375,29.25,29.75,30.125,30.625);
const rods=[125,550,292,434,89,387,209,598,311,516,144,460,165,551,114,436,260,589,193,482,123];
for(let i=0;i<rods.length;i++){
 if(i>10&&i<18)continue;
 const a=i?loom[i-1]-.135:21,e=loom[i]?loom[i]+.15:31.55,y=rods[i],up=i%2;
 if(i<10){
  ray(i?lens(loom[i-1]-.25,rods[i-1]+(up?19:-19),48):0,a,e,y,y,up);
 }else{
  const slope=(up?-1:1)*(i%3===0?80:37);
  bed(a,i===10?25.995:e,y,y+slope,up?'vault':'root25')
 }
 if(i<20&&i!==10)trap(loom[i]+.25,.1,y-49,y+55,i<10?'fuse':'saw',i<10?0:27)
}
gate(26,'ufo',188);warp(26,188,170);
bed(26,26.85,151);
const beamA=lens(26.75,263,52),beamB=lens(28.125,293,55);
const lowA=lens(26.75,158,51),lowB=lens(28.125,179,56);
ray(lowA,27.3,28.27,122);ray(lowB,28.69,29.86,149);
ray(beamA,27.3,28.27,186);ray(beamB,28.69,29.86,215);
trap(27.74,.16,312,580,'fuse');trap(28.77,.08,383,600,'fuse');
trap(27.17,.07,0,132,'fuse');trap(28.45,.08,0,151,'fuse');
trap(29.53,.12,0,180,'fuse');
for(const o of track.beds)if([beamA,lowA,beamB,lowB].includes(o.circuit))o.ready=Math.round((o.a-.16)/dt)*dt;
gate(30,'spider',240);warp(30,304,264);
gate(31,'ufo',179);
tap(31.375,31.75,32.125,32.625,33.375,33.75,34.125,34.5,35.25,35.625,36,36.375);
bed(32.9,33.51,237);bed(34.85,35.36,334);
for(const [t,y,z,w] of [[31.91,70,208,.22],[32.36,126,271,.37],[32.73,524,718,.46],[33.375,480,640,.34],[33.85,78,272,.43],[34.26,130,381,.24],[34.75,670,790,.47],[35.8,180,379,.32],[36.44,265,464,.49]])
 trap(t,w,y,z,'bubble',24);
warp(36.875,620,451);gate(37,'cube',422,{flip:true});
roof(37,37.77,610);
tap(37.625,38.5,39,40.25,41,42.125);
orb(39,385,'pink');
roof(38,38.65,526);ray(lens(39.125,363,94),39.38,40.4,422,386,true);
roof(40.55,41.16,358);roof(41.38,42.25,444);roof(42.5,43,390);
teeth(37.88,610,-53);teeth(38.81,526,-72);teeth(40.5,422,-46);
trap(41.28,.18,396,572,'coil');teeth(42.4,444,-62);
gate(43,'robot',367);bed(43,43.77,92);
tap([43.625,.375],[44.75,.125],[45.5,.25],[46.5,.375],[47.625,.125],[48.5,.375]);
bed(44.04,44.9,208);bed(45.07,45.65,179);
bed(45.86,46.64,236);bed(46.95,47.76,327);
bed(47.97,48.65,270);bed(48.93,49.3,361);bed(49.3,50,361,236);
for(const [t,y] of [[43.94,170],[45.01,237],[45.78,222],[46.8,295],[47.88,351],[48.81,326]])trap(t,.14,y-136,y,'press',20);
roof(44.57,45.49,411,365);roof(47.48,48.27,542,484);
gate(50,'cube',250);gate(50.125,'mini',255);
bed(50,50.97,236);tap(50.8125,51.625,52,53.75,54.5,55.375);
bed(51.13,51.77,298);teeth(51.09,236,42);orb(52,406);
ray(lens(52.25,535,108),52.45,53.25,485);track.beds[track.beds.length-1].off=52.875;
trap(52.34,.56,180,340,'coil');

bed(53.31,53.89,68);bed(54.03,54.62,148);bed(54.82,55.53,204);
teeth(54,68,44);teeth(54.73,148,47);teeth(55.61,204,54);
bed(55.75,56,260);
gate(56,'big',272);gate(56,'wave',272);gate(56.25,'mirror',194);
tap([56.375,1.125],[58,.3125],[58.875,.75],[60.125,.375],[61.25,.5]);
gate(58.625,'teleport',310,{destX:X(58.625)+132,destY:215});
gate(58.625,'teleportExit',215,{x:X(58.625)+132});
ray(lens(56.625,235,84),56.81,57.62,174,330);
ray(lens(58.875,159,77),59.01,59.74,116,237);
ray(lens(60.375,281,91),60.65,61.49,218,160);track.beds[track.beds.length-1].off=61.1875;
// Thread diagonal gaps, then ride the returning image of the beam.
for(const [t,y,z,w] of [[56.53,358,459,.38],[57.17,63,240,.61],[57.97,473,639,.38],[58.25,49,274,.4],[59,370,615,.42],[59.62,30,173,.53],[60.12,402,553,.49],[60.5,0,159,.42],[61.17,328,439,.37],[61.75,0,117,.33]])
 trap(t,w,y,z,'mirror',17);
gate(61.625,'mirrorOff',293);
gate(62,'ball',215);
const notes=[62.5,63.375,64.125,64.875,65.75,66.5,67.375,68.25];
tap(...notes);
[100,533,258,600,180,438,87,381,164].forEach((y,i)=>{
 const a=i?notes[i-1]+.116:62,e=i===8?69:notes[i]+.13;
 bed(a,e,y,y,i%2?'vault':'root25');
 if(i<8)trap(notes[i]+.395,.125,y-37,y+37,'fuse',30)
});
gate(69,'cube',183);bed(69,69.49,164);
tap(69.375,69.75,70.125,71.5,72.25,72.625,74.125);
orb(69.75,308);orb(70.125,479,'pink');
ray(lens(70.375,581),70.49,71.66,487);teeth(71.76,487,47);
bed(71.87,72.39,458);orb(72.625,602);trap(72.67,.35,320,519,'burn');
bed(73.21,74.14,394);pad(73.75,394,928);orb(74.125,559,'pink');
bed(74.59,75,258);trap(74.22,.47,100,480,'coil');
gate(75,'wave',277);tap([75.25,.625],[76.375,.5],[77.625,.875]);
// Recombine the colours over the water.
ray(lens(75.625,303,77),75.8,76.29,190,215);
ray(lens(76.75,339,78),77,77.49,513,408,true);
ray(lens(78,273,88),78.25,79.6,176,235);
trap(75.3,.27,366,644,'burn');trap(75.96,.25,0,247,'coil');
trap(76.41,.23,370,575,'saw');trap(76.84,.27,0,231,'burn');
trap(77.61,.3,298,443,'press');trap(78.52,.35,0,248,'burn');
const lower=[...keys.filter(k=>k[0]<8),...[9.75,10.625,11.875,13,13.875].map(t=>[t,.075]),...keys.filter(k=>k[0]>=15)];
// Only the first beat after a restart can run slower.
level.restartRates=[1,1,1,1,1,1,1,0.8,0.8,0.875,1,1,1];
// tick, x, y, vy, mode, speed, restart overrides
const gems=level.gems=savePoints([
 [1800,3575,455.979166667,-890,"cube",1.1,{grounded:false,rot:-22.224555094,lit:7,lane:0,usedOrbs:[0]}],
 [4335,7912.8125,436.59375,325.5,"wave",1.25,{size:19,grounded:false,rot:-45.553092731,lastGround:15,mini:true,lit:15,lane:1,usedOrbs:[0,1]}],
 [4980,9323.75,340.375,-325.5,"wave",1.25,{size:30,grounded:false,rot:-45.553092731,lastGround:15,lit:15,lane:1,usedOrbs:[0,1]}],
 [6184,11772,175.65321806,0,"spider",1,{rot:-55.707697994,lastGround:25.7625,lit:16367,lane:1,usedOrbs:[0,1],sub:false,flux:false,web21:false}],
 [7380,13865,150.1781889,0,"spider",1,{grounded:true,rot:-55.339276941,lastGround:30.745833333,lit:65519,lane:1,usedOrbs:[0,1]}],
 [8850,16067.375,451,0,"ufo",0.85,{grounded:true,rot:-60.773487467,lastGround:35.25,lit:65519,lane:1,usedOrbs:[0,1]}],
 [10305,19353.875000002,371,0,"cube",1.3,{gdir:-1,grounded:true,rot:-40.841123963,lastGround:42.933333333,lit:327663,lane:1,usedOrbs:[0,1,2]}],
 [11985,22301.750000002,266.160714286,0,"robot",1,{grounded:true,rot:-61.261056758,lastGround:49.933333333,lit:327663,lane:1,usedOrbs:[0,1,2]}],
 [13380,25346.750000002,300.7375,-293.2,"cube",1.25,{size:24,grounded:false,rot:-77.423186963,lastGround:-9,mini:true,lit:851951,lane:1,usedOrbs:[0,1,2,3]}],
 [14850,28324.249999999,285.399404762,-286.44,"wave",1.1,{size:30,grounded:false,rot:-78.5268722,lastGround:61.1875,lit:8191983,lane:1,usedOrbs:[0,1,2,3]}],
 [16500,30791.749999998,183,0,"ball",0.85,{grounded:true,rot:-83.325556411,lastGround:68.745833333,lit:8191983,lane:1,usedOrbs:[0,1,2,3]}],
 [17610,33269.75,547.3125,-1115,"cube",1.3,{grounded:false,rot:-103.490926046,lastGround:-9,lit:16580591,lane:1,usedOrbs:[0,1,2,3,4,5,6]}]
],[0,520,475,400,383,365,355,485,435,430,384,360,407]);
const gemY=gems.map(g=>g.cy);
// Size symbols are drawn above adjacent form gates. Keep their effects there too.
for(const p of level.portals)if(p.type==='mini'||p.type==='big'){p.cy+=116;p.center=true}
const timedBeams=track.beds.filter(o=>o.off||o.ready);
const speedY={};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=[8,37,43].includes(t)?190:540,{value,sharedSound:level.portals.some(p=>p.t===t)});
level.portals.sort((a,b)=>a.t-b.t);
function camera(){
 const wide=smooth21(74,79,totalTime);
 SCALE=Math.min(H/958,W/(W<H?867:1100))*(1-.22*wide);
 camX=player.x-viewW()*(.205+.17*wide);
 const lift=92*(smooth21(34,35,totalTime)-smooth21(36.75,37.5,totalTime))+(smooth21(8.5,10,totalTime)-smooth21(13.4,15,totalTime))*(player.lane===1?167:0)
    +155*(smooth21(68.8,70,totalTime)-smooth21(74,75,totalTime));
 camY=330+lift-viewH()*.43
}

// Etched plates are cached. Moving optics use the score clock.
const jade='#100e36',glow='#12fffe',ivory='#fff9d6',brass='#ffda74';
 const sea=['#120958','#39005a','#021847','#07144e','#210538','#001953','#141354','#430939','#090638','#001446','#21065e','#35105d','#130438'];
 const fog=['#235eff','#fb32bd','#00b2cb','#803aff','#df48ff','#03daa2','#f559aa','#ff7611','#305aff','#00cddf','#b842ff','#ff9524','#009eff'];
function backdrop(t){
 horizon(t,i=>[sea[i],fog[i],"#ffebad"]);
}
function panel(o,t,world){
 const l=X(o.a),r=X(o.e);
 if(r<camX||l>camX+viewW()||o.lane&&player.lane&&player.lane!==o.lane)return;
 const up=o.kind==='vault',s=up?1:-1,w=r-l;
 ctx.save();ctx.setTransform(world);ctx.translate(l,o.y);ctx.transform(1,(o.z-o.y)/w,0,s,0,0);
 if(o.off&&t>=o.off){ctx.restore();return}
 if(span(o)<0){
  ctx.setLineDash([11,16]);poly([0,0,w,0],null,'#84bdff',4);ctx.restore();return
 }
 const box=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b)};
 if(o.circuit){
  box(0,-21,w,85,'#13efff1f');box(0,-10,w,62,'#00eaff40');
  box(0,0,w,37,'#1148ef');box(0,0,w,23,glow);
  box(0,23,w,6,'#9174ff');box(0,29,w,4,'#ff8bfc');
  const age=t-(o.ready??prisms.find(p=>p.bit===o.circuit).t);
  if(!calm.matches&&age<.32)box(0,0,w,31,'#ffffffbb');
  for(let i=0;i<w/29;i++)box((i*59+(calm.matches?0:t*125))%w,-7-19*Math.sin(i*8)**2,5,5,ivory);
  box(0,5,w,9,'white');box(0,34,w,3,glow);
  for(let x=16;x<w-12;x+=48)box(x,18,17,4,jade)
 }else{
  const well=o.a>=26&&o.a<31||o.a>=62&&o.a<69;
  const h=well?510:o.a>=43&&o.a<50?172:70;
  box(0,0,w,h,jade);
  if(o.a>=62&&o.a<69){
   box(7,26,w-14,h-33,'#754dce');
   box(14,29,w-28,h-45,'#25196a');
   for(let i=0;i<7;i++)box(22,55+53*i,w-44,38,i%2?'#4829ae':'#351980');
   const r=Math.min(31,w/4);circle(w/2,88,r,jade,brass,5);
   circle(w/2,88,r*.51,glow)
  }else if(well){
   for(let x=13;x<w-11;x+=42){
    box(x,35,26,h,'#442584');box(x+4,37,4,h,'#8867d9')
   }
   for(let i=0;i<3;i++)box(0,77+i*140,w,9,'#0b333f')
  }else if(h>80){
   box(11,32,w-22,h-44,'#872646');
   for(let x=20;x<w-32;x+=31)box(x,62,13,72,'#fbd47d')
  }else{
   box(12,29,w-24,28,'#27706d');
   for(let x=28;x<w-17;x+=52)circle(x,43,6,ivory,jade,3)
  }
  box(0,0,w,18,'#124451');box(0,1,w,9,ivory);box(0,16,w,5,brass)
 }
 ctx.restore()
}
function obstacleArt(){}
level.hazardInk=(o,t)=>{
  if(!o.art||o.lane&&o.lane!==player.lane)return;
  const x=X(o.a),w=X(o.e)-x;
  if(x+w<camX||x>camX+viewW())return;
  const [lo,hi]=o.round?bounds({...o,round:false},t):bounds(o,t),h=hi-lo,a=w*.5,b=h*.5,d=Math.min(a,b)*.8;
  const red='#ff3856',wine='#80133a',milk='#fff2ca';
  ctx.save();ctx.translate(x+a,lo+b);
  if(o.round){
   ctx.scale(a,b);ctx.beginPath();ctx.arc(0,0,1,0,7);ctx.fillStyle=wine;ctx.fill();
   ctx.clip();ctx.lineWidth=.095;ctx.strokeStyle=red;ctx.stroke();ctx.lineWidth=.032;ctx.strokeStyle=milk;ctx.stroke();
   ctx.scale(1/a,1/b)
  }else{
  ctx.beginPath();ctx.rect(-a,-b,w,h);ctx.clip();
  const steel=ctx.createLinearGradient(-a,0,a,0);
  ['#ff3856','#90143e','#3c1037','#9e1441','#fa3759'].forEach((c,i)=>steel.addColorStop(i/4,c));
  ctx.fillStyle=steel;ctx.fillRect(-a,-b,w,h);
  ctx.lineWidth=6;ctx.strokeStyle=red;ctx.strokeRect(-a,-b,w,h);
  ctx.lineWidth=2;ctx.strokeStyle=milk;ctx.strokeRect(-a,-b,w,h);
  }
  const line=(pts,col=red,u=6)=>poly(pts,null,col,u);
  switch(o.art){
  case 'bubble':
   circle(0,0,d,red,milk,4);circle(-d*.25,d*.34,d*.24,milk);
   for(let i=0;i<2;i++)circle(0,(i?1:-1)*b*.76,d*.28,red);break;
  case 'press':
   for(let j=-b+9;j<b;j+=25)line([-a,j,0,j-13,a,j]);line([-a,b-7,a,b-7],milk);break;
  case 'mirror':
   // A pair of clamp rails holds a rotating mirror on a luminous axle.
   for(const s of [-1,1]){
    line([-a,s*(b-10),a,s*(b-10)],red,16);
    line([s*(a-13),-b,s*(a-13),b],milk,4);
    for(const u of [-1,1])circle(s*(a-14),u*(b-13),7,wine,milk,3)
   }
   line([-a,0,a,0],red,15);line([-a,0,a,0],milk,4);
   circle(0,0,d,wine,red,6);circle(0,0,d*.72,red,milk,3);
   ctx.rotate(calm.matches?0:t*2);line([-d*.65,0,d*.65,0],milk,7);break;
  case 'fuse':
   for(const y of [-b+13,b-13])line([-a,y,a,y],red,17);
   line([-4,18,7,1,-6,1,5,-18],milk,4);break;
  case 'saw':
   ctx.rotate(calm.matches?0:t*3);
   for(let j=0;j<9;j++){ctx.rotate(2*Math.PI/9);poly([0,0,d*.39,d*.62,0,d*1.2,-d*.35,d*.61],red)}
   circle(0,0,d*.47,wine,milk,3);break;
  case 'coil':
   for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse((i-2)*w*.18,0,w*.11,b*.91,-.17,0,7);ctx.strokeStyle=red;ctx.lineWidth=6;ctx.stroke()}
   line([-a,0,a,0],milk,4);break;
  case 'cut':
   for(const s of [-1,1]){
    line([s*(a-7),-b,s*(a-7),b],red,12);
    for(let y=-b;y<b;y+=29)poly([0,y,s*a*.63,y+14,0,y+29],milk)
   }break;
  default:
   for(let x=-a;x<a;x+=26)for(const s of [-1,1])poly([x,s*b,x+13,s*(b-26),x+26,s*b],red,milk,2);
   line([-a,0,a,0],red,17);line([-a,0,a,0],milk,4)
  }
  ctx.restore()
 };
function routeArt(t,world){
 ctx.save();ctx.setTransform(world);
 for(const p of prisms){
  if(p.x<camX-80||p.x>camX+viewW()+80||p.lane&&player.lane&&p.lane!==player.lane)continue;
  const sz=p.lane?52:36;
  const out=track.beds.find(o=>o.circuit===p.bit);
  const on=(player.lit&p.bit)&&!(out?.off&&t>=out.off);
  const age=t-p.t,flare=on&&!calm.matches?Math.max(0,1-age/.46):0;
  if(out){
   const a=[p.x,p.y,X(out.a),out.y];
   if(!on)ctx.setLineDash([6,10]);
   poly(a,null,'#8ffdff',on?16:4);if(on)poly(a,null,'white',7);ctx.setLineDash([])
  }
  ctx.save();ctx.translate(p.x,p.y);
  circle(0,0,sz*2.1,'#467fff48');circle(0,0,sz*1.6,'#2feaff54');
  for(let j=-2;j<=2;j++)poly([-sz-104,j*10,-sz,j*3],null,['#ff6ae1',brass,ivory,glow,'#8983ff'][j+2],6);
  if(flare){
   ctx.globalAlpha=flare;
   circle(0,0,sz+144*(1-flare),null,'#fff',6);
   for(let i=0;i<9;i++){ctx.rotate(Math.PI*2/9);poly([0,0,185*flare,0],null,i%2?glow:ivory,7)}
   ctx.globalAlpha=1
  }
  circle(0,0,sz+9,'#073d48b0',on?glow:ivory,4);
  ctx.rotate(on?.27:0);
  for(let j=0;j<3;j++){
   ctx.rotate(Math.PI*2/3);
   poly([0,0,0,sz,-.866*sz,-sz/2],[glow,'#a376ff','#fff985'][j],'white',3)
  }
  circle(0,0,6,'white');ctx.restore()
 }
 ctx.restore()
}
// Original syncopated glass mallets, muted low strings and a brushed backbeat.
const accents=new Set([...keys,...lower].map(([t])=>8*t).concat(prisms.map(p=>p.t*8),level.portals.map(p=>p.t*8)));
function scheduleStep(i,when){
 const s=i%16,bar=Math.floor(i/16),section=sceneIndex(i/8);
 const base=[50,55,52,57,47,54,55,52][bar%8];
 const play=(n,d,v,type='sine')=>tone(midiHz(n),when,d,type,v);
 if(s===0||s===7||s===12)play(base-12,.31,.19,'triangle');
 if(s===4||s===14)noise(when,.065,.052,'highpass',3300);
 if(s%8===0)tone(158,when,.12,'sine',.19,52);
 if(s===3||s===11)for(const n of [7,14,21])play(base+n,.29,.042);
 if(accents.has(i)||s%4===2){
  const pitch=base+[12,19,21,26,16,24,19,14][(i+bar*3+section)%8];
  play(pitch,.32,.15);play(pitch+19,.12,.042,'triangle')
 }
}

// Trajectory samples on the quarter-second grid.
for(const [t,y,lane] of [
[0.25,139],[0.5,139],[0.75,139],[1,139],[1.25,248],[1.5,296],[1.75,234],[2,234],
[2.25,294],[2.5,314],[2.75,205],[3,205],[3.25,314],[3.5,362],[3.75,323],[4,323],
[4.25,323],[4.5,432],[4.75,433],[5.25,309],[5.5,435],[5.75,533],[6,603],[6.25,498],
[6.5,469],[6.75,469],[7,554],[7.25,592],[7.5,456],[7.75,369],[8.25,454],[8.5,492,1],
[8.5,305,2],[8.75,436,1],[8.75,165,2],[9,436,1],[9,165,2],[9.25,436,1],[9.25,165,2],[9.5,562,1],
[9.5,165,2],[9.75,513,1],[9.75,165,2],[10,499,1],[10,291,2],[10.75,793,1],[10.75,319,2],[11,688,1],
[11,357,2],[11.25,604,1],[11.25,221,2],[11.5,604,1],[11.5,86,2],[11.75,604,1],[11.75,86,2],[12,730,1],
[12,171,2],[12.25,681,1],[12.25,209,2],[12.5,540,1],[12.5,156,2],[12.75,625,1],[12.75,156,2],[13,663,1],
[13,156,2],[13.25,527,1],[13.25,282,2],[13.5,476,1],[13.5,233,2],[13.75,561,1],[13.75,224,2],[14,599,1],
[14,309,2],[14.25,463,1],[14.25,347,2],[14.5,263],[14.75,263],[15.5,254],[15.75,335],[16,416],
[16.25,416],[16.5,335],[16.75,335],[17,416],[17.25,335],[17.5,254],[17.75,335],[18,416],
[18.25,416],[18.5,335],[18.75,254],[19,172],[19.25,254],[19.5,335],[19.75,416],[20,416],
[20.25,335],[20.5,416],[21.25,144],[21.5,144],[21.75,531],[22,311],[22.25,311],[22.5,415],
[22.75,415],[23,108],[23.25,108],[23.5,368],[23.75,368],[24.25,228],[24.5,579],[24.75,579],
[25,330],[25.25,330],[25.5,497],[25.75,497],[26.25,170],[26.5,170],[26.75,258],[27,199],
[27.25,287],[27.5,228],[27.75,205],[28,267],[28.25,282],[28.5,296],[28.75,310],[29,234],
[29.25,234],[29.5,322],[29.75,263],[30.25,452],[30.5,439],[30.75,150],[31.25,168],[31.5,235],
[31.75,249],[32,337],[32.25,388],[32.5,403],[32.75,417],[33,432],[33.25,303],[33.5,318],
[33.75,333],[34,421],[34.25,472],[34.5,486],[34.75,574],[35,515],[35.25,353],[35.5,441],
[35.75,492],[36,506],[36.25,594],[36.5,645],[37.25,448],[37.5,591],[37.75,506],[38,468],
[38.25,507],[38.5,507],[38.75,381],[39.25,326],[39.5,398],[39.75,390],[40,381],[40.25,372],
[40.5,246],[40.75,295],[41,339],[41.25,213],[41.5,262],[41.75,425],[42,425],[42.25,340],
[42.5,302],[42.75,371],[43.25,282],[43.5,111],[43.75,171],[44,260],[44.25,233],[44.5,227],
[44.75,227],[45,319],[45.25,252],[45.5,198],[45.75,307],[46,308],[46.25,255],[46.5,255],
[46.75,364],[47,412],[47.25,346],[47.5,346],[47.75,406],[48,426],[48.25,289],[48.5,289],
[48.75,398],[49,446],[49.25,380],[49.5,344],[49.75,300],[50.75,248],[51,340],[51.25,310],
[51.5,310],[51.75,382],[52.25,552],[52.5,534],[52.75,497],[53,474],[53.25,298],[53.75,80],
[54,180],[54.25,160],[54.5,160],[54.75,260],[55,216],[55.25,216],[55.5,288],[55.75,301],
[56.5,203],[56.75,275],[57,347],[57.25,418],[57.5,490],[57.75,418],[58,347],[58.25,418],
[59,179],[59.25,251],[59.5,322],[59.75,322],[60,251],[60.25,251],[60.5,322],[60.75,251],
[61,209],[61.25,178],[62.25,119],[62.5,119],[62.75,205],[63,462],[63.25,514],[63.5,493],
[63.75,319],[64,277],[64.25,298],[64.5,472],[64.75,581],[65,560],[65.25,386],[65.5,199],
[65.75,199],[66,285],[66.25,419],[66.5,419],[66.75,333],[67,106],[67.25,106],[67.5,127],
[67.75,301],[68,362],[68.25,362],[68.5,276],[68.75,183],[69.25,183],[69.5,268],[70,464],
[70.25,550],[70.5,566],[70.75,506],[71,506],[71.25,506],[71.5,506],[71.75,632],[72,583],
[72.25,477],[72.5,603],[72.75,701],[73,771],[73.25,666],[73.5,413],[73.75,413],[74,555],
[74.25,636],[74.5,652],[74.75,493],[75.25,208],[75.5,273],[75.75,338],[76,338],[76.25,273],
[76.5,273],[76.75,338],[77,338],[77.25,273],[77.5,208],[77.75,208],[78,273],[78.25,338],
[78.5,403],[78.75,338]
])level.coins.push({t,y,lane,x:X(t)});

// Eighth-second flight guides in score time.
level.paths=[
 [26,170,26.125,170,26.25,170,26.375,170,26.5,170,26.625,232,26.75,258,26.875,247,27,199,27.125,261,27.25,287,27.375,275,27.5,228,27.625,205,27.75,205,27.875,205,28,267,28.125,293,28.25,282,28.375,234,28.5,296,28.625,322,28.75,310,28.875,263,29,234,29.125,234,29.25,234,29.375,296,29.5,322,29.625,311,29.75,263,29.875,325],
 [50.5,248,50.625,248,50.75,248,50.875,289,51,340,51.125,346,51.25,310,51.375,310,51.5,310,51.625,310,51.75,382,51.875,410,52,395,52.125,495,52.25,552,52.375,565,52.5,534,52.625,497,52.75,497,52.875,497,53,474,53.125,408,53.25,298,53.375,148,53.5,80],
 [56,275,56.125,239,56.25,203,56.375,168,56.5,203,56.625,239,56.75,275,56.875,311,57,347,57.125,382,57.25,418,57.375,454,57.5,490,57.625,454,57.75,418,57.875,382,58,347,58.125,382,58.25,418,58.375,418,58.5,382],
 [58.625,215,58.75,179,58.875,143,59,179,59.125,215,59.25,251,59.375,287,59.5,322,59.625,358,59.75,322,59.875,287,60,251,60.125,215,60.25,251,60.375,287,60.5,322,60.625,287,60.75,251,60.875,217,61,209,61.125,200,61.25,178,61.375,214,61.5,250,61.625,285,61.75,321,61.875,285,62,250]
];
