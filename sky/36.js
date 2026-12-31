
// Local clearance: start, end, vertical relief, inset per side (seconds).
level.clearance=[
 [41,47,65,0.031]
];
﻿'use strict';
const duration=84,victory='雙星合體！你把兩座衛星接起來了！';
const intro='等粉球到站再翻。雙機器人看高低洞決定長短跳，單機器人落地才會讓粉球換軌！';
const scenes=[[0,'兩極初鳴'],[8,'斷弦梯'],[14,'雙子琴鍵'],[21,'引力瀑布'],[27,'兩道星河'],[34,'錯拍鐘樓'],[41,'極光港'],[47,'袖珍星鏈'],[54,'逆讀樂譜'],[61,'萬花星陣'],[68,'對飛島'],[75,'合奏橋'],[81,'雙星合體']];
const tempo=[[0,1],[8,.85],[14,1.2],[21,1],[27,1.1],[34,.9],[41,1.25],[47,1],[54,1.2],[61,1.3],[68,.85],[75,1.25],[81,1]];
const spawn={mode:'cube',y:89,speedF:1,lane:0,lit:-1};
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
 hit(at,at+.09,lo,hi,{twin:!upper&&!(t>=54&&t<61),lock:id,art:'lock'})
}
sfx.chime=high=>{if(AC&&soundOn)tone(high?880:554,AC.currentTime,.21,'sine',.2,high?1320:830)};
const mixed=t=>t>=34&&t<41;
level.interact=(t,jumped)=>{
 if(t>=27.75&&t-dt<27.75)player.lane=player.y>244?1:2;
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
  const limit=(t>=68?420:510)*dt;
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
 bed(a,e,y,z);if(lane)Object.assign(track.beds[track.beds.length-1],{fold:1,lane})
}
// The first two notes teach opposite switches before the split steps.
function orbit(a,e,notes,mini=false){
 bed(a,e-.001,70);roof(a,e-.001,300);
 let target=601;
 for(const [i,q] of notes.entries()){
  tap(q);
  if(!mini||i%2===0)target=1020-target;
  const high=i%2===0;
  const upper=mini?high:i%3!==1;
  link(q+.5,upper?target:high?281:89,upper,q+.6,upper?15:371,upper?330:670);
  obstacle(q+.423,.055,high?70:300,high?71:-71,'bell');
  if(mini&&i>0)obstacle(q-.195,.065,high?300:70,high?-71:71,'pearl');
  if(!mini||high)obstacle(q+.465,.055,target===419?636:384,target===419?-72:72,'pearl',true)
 }
}
gate(.375,'ball',140);gate(.375,'dual',398);
orbit(-1,8,[1,2,3.125,4,4.875,5.625,6.75,7.375]);
gate(8,'dualOff',600);change(8,'spider',109);
// A spider has to leave each key before its trailing hammer arrives.
function score(a,e,notes,faces,art,pair=false){
 tap(...notes);
 faces.forEach((y,i)=>{
  const k=notes[i]??e,start=i?notes[i-1]-.144:a;
  const slope=art==='bow'&&i&&i<notes.length?(i%2?-68:68):0;
  bed(start,k+(i===notes.length?-.005:.145),y-slope,y,i%2?'vault':'root25');
  if(i===notes.length)return;
  const dir=i%2?-1:1;
  obstacle(k+.198,.034,y,dir*49,art);
  if(pair&&i%3===0){
   const up=i%2===0,v=faces[i+1]-dir*19;
   link(k+.0625,up?700-v:v,up,k+.145,up?18:376,up?324:682)
  }
 })
}
score(8,14,[8.375,8.75,9.125,9.5,10,10.5,11,11.5,11.875,12.25,12.625,13,13.375,13.875],
 [90,592,150,473,262,536,344,633,220,504,113,419,187,516,122],'hook');
function charge(a,e,notes){
 change(a,'robot',109);gate(a+.125,'dual',406);
 bed(a,e-.001,90);
 for(const [q,long] of notes){
  tap([q,long?.375:.125]);
  obstacle(q+.25,.065,90,30,'key');
  if(long)obstacle(q+.447,.065,610,-78,'thorn',true);
  else obstacle(q+.385,.065,370,93,'key',true)
 }
}
charge(14,21,[[14.875,0],[15.625,1],[16.75,0],[17.625,0],[18.5,1],[19.625,1]]);
gate(21,'dualOff',586);change(21,'ball',109);
tap(22,22.625,23.25,23.875,24.5,25.125,25.75,26.375);
for(const [i,y] of [90,435,172,533,221,596,140,452,100].entries()){
 const k=keys[keys.length-8+i]?.[0]??27;
 const a=i?keys[keys.length-9+i][0]+.105:21;
 bed(a,k+.15,y,y,i%2?'vault':'root25');
 if(i<8)obstacle(k+.36,.092,y,i%2?-41:41,'fall')
}
obstacle(22.705,.048,278,33,'fall');
change(27,'cube',179);
bed(27,27.88,160);
tap(27.5,28.375,29.25,30,31,31.75,32.5,32.875,33.75);
const lowNotes=[28.5,29.375,30.375,31.125,32,33,33.75];
for(const lane of [1,2]){
 const ns=lane===1?[28.375,29.25,30,31,31.75,32.5,33.75]:lowNotes;
 const ys=lane===1?[254,318,271,350,295,361,506]:[113,53,126,88,154,100,155];
 ns.forEach((k,i)=>{
  island(i?ns[i-1]+(i===6&&lane===1?.87:.39):27.89,k+.14,ys[i],ys[i],lane);
  obstacle(k+.242,.088,ys[i],38,'shell',false,lane)
 })
}
orb(32.875,501);level.orbs[level.orbs.length-1].lane=1;
change(34,'robot',109);gate(34.125,'dual',393);
bed(34,40.999,90);
for(const [i,q] of [34.5,35.25,36.375,37.25,38,39.25,40.375].entries()){
 tap([q,.125]);obstacle(q+.277,.079,90,28,'fork');
 if(i<6)obstacle(q+.88,.08,i%2?385:635,i%2?72:-72,'fork',true)
}
gate(41,'dualOff',605);change(41,'ship',276);
tap([41.25,.625],[42.125,.25],[43,.625],[44,.375],[44.625,.625],[45.75,.375],[46.375,.375]);
for(const [t,lo,hi] of [[41.5,189,319],[42,319,433],[42.5,308,432],[43,114,299],[43.5,174,368],[44,246,368],[44.5,278,377],[45,278,455],[45.5,304,522],[46,204,319],[46.5,223,328]]){
 obstacle(t,.139,lo-64,-105,'harp');obstacle(t,.139,hi+64,105,'harp')
}
warp(43.625,465,385);warp(45.5,411,320);
change(47,'ball',89);gate(47.125,'mini',262,{center:true});gate(47.25,'dual',382);
orbit(47,54,[47.625,48.375,49.0625,50.625,51.5,52.375,53.25],true);
gate(54,'dualOff',580);gate(54,'big',39);change(54,'ufo',139);
bed(54,60.999,120);
for(const q of [54.375,55.25,56.5,57.25,58.375,59.25,60.125]){
 tap(q);link(q+.25,226,false,q+.47,45,338);
 obstacle(q+.63,.06,376,-92,'bow')
}
charge(61,68,[[61.625,1],[62.875,0],[63.625,1],[64.875,1],[66,0],[66.875,0]]);
change(68,'ball',89);
orbit(68,81,[68.625,69.375,70.375,71.125,72.25,73,73.875,74.625,75.625,76.5,77.375,78.125,79.125,80]);
gate(81,'dualOff',427);change(81,'cube',274);bed(81,81.15,255);
bed(81.15,84.6,255,355);
level.pads.push({x:X(81.75),y:273,dir:1,power:922,cool:0});
const lower=[...keys.filter(k=>k[0]<27),...lowNotes.map(t=>[t,.075]),...keys.filter(k=>k[0]>=34)];
// Keep coins clear of the two-way switch beams and of the fork.
for(const [t,y] of [
 [0.25,89],[0.75,89],[1.75,281],[2.25,195],[3.75,281],[4.75,89],[5.75,260],[6.75,89],
 [8.25,109],[8.75,573],[9.25,454],[9.75,281],[10.25,517],[10.75,363],[11.25,614],[11.75,239],
 [12.25,485],[12.75,400],[13.25,206],[13.75,497],[14.25,109],[15.25,189],[16.25,231],[17.25,134],
 [17.75,169],[18.75,218],[19.25,152],[19.75,169],[20.25,231],[20.75,109],[21.25,109],[21.75,109],
 [22.25,195],[22.75,395],[23.25,191],[23.75,514],[24.25,319],[24.75,326],[25.25,556],[25.75,159],
 [26.25,433],[26.75,238],[34.25,109],[35.25,109],[36.25,109],[36.75,189],[37.75,134],[39.25,109],
 [40.25,109],[41.25,234],[41.75,319],[42.25,352],[42.75,305],[43.25,184],[43.75,375],[44.25,278],
 [44.75,306],[45.25,461],[45.75,250],[46.25,298],[46.75,331],[48.25,288],[49.25,130],[50.75,267],
 [51.75,168],[54.75,216],[55.25,139],[55.75,168],[56.25,139],[56.75,227],[57.25,139],[57.75,168],
 [58.25,139],[58.75,216],[59.25,139],[59.75,168],[60.25,201],[61.25,109],[62.25,231],[63.25,189],
 [64.25,231],[65.25,258],[65.75,109],[66.75,109],[67.25,189],[68.25,89],[68.75,110],[70.25,89],
 [71.25,260],[72.25,89],[73.75,89],[75.25,89],[75.75,110],[76.25,281],[76.75,195],[77.25,89],
 [77.75,281],[78.25,260],[79.25,110],[79.75,281],[80.25,195],[80.75,89],[81.25,277],[81.75,323],
 [82.25,378],[82.75,320],[83.25,335],[83.75,349]
])level.coins.push({t,x:X(t),y});
// Only the first beat after a restart can run slower.
level.restartRates=[1,0.8,0.7,0.875,0.8,0.875,1,0.8,0.875,0.7,0.875,1,0.75];
// tick, x, y, vy, mode, speed, restart overrides
const gems=level.gems=savePoints([
 [1425,2603.75,146.104166667,-863.333333333,"ball",1,{grounded:false,rot:-7,lastGround:5.625,twin:{y:578.375,vy:0,grounded:true,rot:6.907894737,target:601,face:1,air:true},lane:0,lit:4,usedOrbs:[],dual:true}],
 [3334,5573.325,141,0,"spider",0.85,{rot:-13.530263158,lastGround:13.8875,twin:{y:601,vy:0,grounded:true,rot:24.776315789,target:601,face:1,air:false},lane:0,lit:7,sub:false,flux:false,web21:false}],
 [5055,9166.25,109,0,"ball",1,{grounded:true,rot:-40.762012715,lastGround:21.058333333,lane:0,lit:7,usedOrbs:[]}],
 [6450,11607.5,119,0,"ball",1,{grounded:true,rot:-58.722539031,lastGround:26.870833333,lane:0,lit:7,usedOrbs:[]}],
 [8520,15461,200.9921875,88.75,"robot",0.9,{grounded:false,rot:-92.454412446,lastGround:35.25,twin:{y:419,vy:0,grounded:true,rot:92.431912446,target:419,face:1,air:true},lane:1,lit:7,usedOrbs:[0],dual:true}],
 [9495,16996.625000001,200.705729167,-86.25,"robot",0.9,{grounded:false,rot:-105.360057551,lastGround:39.25,twin:{y:419,vy:0,grounded:true,rot:105.337557551,target:419,face:1,air:true},lane:1,lit:7,usedOrbs:[0],dual:true}],
 [11205,20525.9375,308.168608904,370,"ship",1.25,{grounded:false,rot:-63.042760311,lastGround:45.5,lane:1,lit:21,glideTrim:0,glideOn:0.375,glideAge:0.3125,glideDown:true,usedOrbs:[0]}],
 [11941,21846.75,288,0,"ball",1,{size:24,gdir:-1,grounded:true,rot:-107.180659313,lastGround:49.75,mini:true,twin:{y:601,vy:0,grounded:true,rot:107.272764576,target:601,face:-1,air:false},lane:1,lit:10,usedOrbs:[0],dual:true}],
 [14520,26905.999999998,215.6796875,-231.25,"ufo",1.2,{grounded:false,rot:-90.785922471,lastGround:60.125,lane:1,lit:21,usedOrbs:[0]}],
 [16290,30911.750000002,109,0,"robot",1.3,{grounded:true,rot:-114.66812631,lastGround:67.870833333,twin:{y:591.048611111,vy:0,grounded:true,rot:114.66812575},lane:1,lit:21,usedOrbs:[0],dual:true}],
 [17970,33434.375,194.958333333,-688.333333333,"ball",0.85,{grounded:false,rot:-131.228657831,lastGround:74.625,twin:{y:524,vy:0,grounded:true,rot:131.150368357,target:601,face:1,air:true},lane:1,lit:28,usedOrbs:[0],dual:true}],
 [19020,35710.250000001,110.145833333,338.333333333,"ball",1.25,{gdir:-1,grounded:false,rot:-154.301026252,lastGround:79.125,twin:{y:548.5,vy:0,grounded:true,rot:154.416157831,target:419,face:-1,air:true},lane:1,lit:33,usedOrbs:[0],dual:true}]
],352);
const gemY=gems.map(g=>g.cy),speedY={};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=168,{value,sharedSound:true});
level.portals.sort((a,b)=>a.t-b.t||Number(a.type==='teleport')-Number(b.type==='teleport'));
function camera(){
 SCALE=Math.min(H/890,W/(W<H?795:1190));
 camX=player.x-viewW()*.19;
 camY=(player.mini?325:350)-viewH()*.418
}
// The mint and rose moons meet at the last unison.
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
const rose='#ff78d6',mint='#5dfbff';
function panel(o,t,world){
 const x=X(o.a),w=X(o.e)-x;
 if(x>camX+viewW()||x+w<camX||o.lane&&player.lane&&player.lane!==o.lane)return;
 const twin=o.a<8||o.a>=14&&o.a<21||o.a>=47&&o.a<54||o.a>=61&&o.a<81;
 function slab(y,z,d,c){
  ctx.save();ctx.setTransform(world);ctx.translate(x,y);ctx.transform(1,(z-y)/w,0,d,0,0);
  const h=o.a>=47&&o.a<54?16:27;
  poly([0,0,w,0,w-9,h,11,h],'#130928',c,2);
  poly([0,0,w,0],null,'#ffffff',6);poly([0,6,w,6],null,c,5);
  for(let j=12;j<w-9;j+=31)poly([j,12,j+9,h-3],null,c,3);
  ctx.restore()
 }
 const d=o.kind==='vault'?1:-1;
 slab(o.y,o.z,d,mint);
 if(twin){const axis=o.a>=47&&o.a<54?650:700;slab(axis-o.y,axis-o.z,-d,rose)}
 if(o.a>=34&&o.a<41){slab(645,645,1,rose);slab(407,407,-1,rose)}
}
level.modeLabel=()=>mixed(totalTime)&&player.dual?'機器人＋球':'';
level.cue=t=>{
 if(!player.dual&&player.mode!=='ufo')return;
 const next=links.find(l=>l.t>=t);
 if(!next||next.t>t+1.5)return;
 const y=next.upper?player.twin.y:player.y;
 const x=SX(player.x),v=SY(y),color=next.upper?rose:mint;
 circle(x,v,19,null,'#141234',5);circle(x,v,19,null,color,3);
 poly([x+19,v-7,x+26,v,x+19,v+7],color)
};
level.drawTwin=()=>{
 circle(0,0,23,null,rose,3);
 if(player.mode==='ball'||mixed(totalTime)){
  circle(0,0,18,rose,'#fff',3);poly([-14,1,0,-10,14,1,0,10],'#4b2452');
  if(trialLook349.armor===4)drawCubeFace(0,0,25,-1)
 }else{
  poly([-15,-9,-20,-23,-3,-23,0,-10,7,-23,24,-23,15,-8],rose,'#31153d',3);
  drawCubeFace(0,0,38,-1);
  if(!wear317&&!crown325)trialLook349.gear?.hat(ctx,-1)
 }
};
level.underlay=(t,world)=>{
 if(t<39||t>48)return;
 ctx.save();ctx.setTransform(world);
 const x=X(41),w=X(47)-x;
 for(const [y,d] of [[-12,-1],[1050,1]]){
  ctx.fillStyle='#9e123a77';ctx.fillRect(x,y,w,d*viewH());
  ctx.fillStyle='#ff4b71';ctx.fillRect(x,y,w,5*d)
 }
 ctx.restore()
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


// Eighth-second flight guides in score time.
level.paths=[
 [0.375,89,0.5,89,0.625,89,0.75,89,0.875,89,1,89,1.125,110,1.25,175,1.375,281,1.5,281,1.625,281,1.75,281,1.875,281,2,281,2.125,260,2.25,195,2.375,89,2.5,89,2.625,89,2.75,89,2.875,89,3,89,3.125,89,3.25,110,3.375,175,3.5,281,3.625,281,3.75,281,3.875,281,4,281,4.125,260,4.25,195,4.375,89,4.5,89,4.625,89,4.75,89,4.875,89,5,110,5.125,175,5.25,281,5.375,281,5.5,281,5.625,281,5.75,260,5.875,195,6,89,6.125,89,6.25,89,6.375,89,6.5,89,6.625,89,6.75,89,6.875,110,7,175,7.125,281,7.25,281,7.375,281,7.5,260,7.625,195,7.75,89,7.875,89],
 [14,109,14.125,109,14.25,109,14.375,109,14.5,109,14.625,109,14.75,109,14.875,109,15,169,15.125,201,15.25,189,15.375,134,15.5,109,15.625,109,15.75,169,15.875,218,16,258,16.125,266,16.25,231,16.375,152,16.5,109,16.625,109,16.75,109,16.875,169,17,201,17.125,189,17.25,134,17.375,109,17.5,109,17.625,109,17.75,169,17.875,201,18,189,18.125,134,18.25,109,18.375,109,18.5,109,18.625,169,18.75,218,18.875,258,19,266,19.125,231,19.25,152,19.375,109,19.5,109,19.625,109,19.75,169,19.875,218,20,258,20.125,266,20.25,231,20.375,152,20.5,109,20.625,109,20.75,109,20.875,109],
 [34,109,34.125,109,34.25,109,34.375,109,34.5,109,34.625,169,34.75,201,34.875,189,35,134,35.125,109,35.25,109,35.375,169,35.5,201,35.625,189,35.75,134,35.875,109,36,109,36.125,109,36.25,109,36.375,109,36.5,169,36.625,201,36.75,189,36.875,134,37,109,37.125,109,37.25,109,37.375,169,37.5,201,37.625,189,37.75,134,37.875,109,38,109,38.125,169,38.25,201,38.375,189,38.5,134,38.625,109,38.75,109,38.875,109,39,109,39.125,109,39.25,109,39.375,169,39.5,201,39.625,189,39.75,134,39.875,109,40,109,40.125,109,40.25,109,40.375,109,40.5,169,40.625,201,40.75,189,40.875,134],
 [47,89,47.125,82,47.25,82,47.375,82,47.5,82,47.625,82,47.75,103,47.875,168,48,277,48.125,288,48.25,288,48.375,288,48.5,267,48.625,202,48.75,93,48.875,82,49,82,49.125,87,49.25,130,49.375,217,49.5,288,49.625,288,49.75,288,49.875,288,50,288,50.125,288,50.25,288,50.375,288,50.5,288,50.625,288,50.75,267,50.875,202,51,93,51.125,82,51.25,82,51.375,82,51.5,82,51.625,103,51.75,168,51.875,277,52,288,52.125,288,52.25,288,52.375,288,52.5,267,52.625,202,52.75,93,52.875,82,53,82,53.125,82,53.25,82,53.375,103,53.5,168,53.625,277,53.75,288,53.875,288],
 [54,139,54.125,139,54.25,139,54.375,139,54.5,201,54.625,227,54.75,216,54.875,168,55,139,55.125,139,55.25,139,55.375,201,55.5,227,55.625,216,55.75,168,55.875,139,56,139,56.125,139,56.25,139,56.375,139,56.5,139,56.625,201,56.75,227,56.875,216,57,168,57.125,139,57.25,139,57.375,201,57.5,227,57.625,216,57.75,168,57.875,139,58,139,58.125,139,58.25,139,58.375,139,58.5,201,58.625,227,58.75,216,58.875,168,59,139,59.125,139,59.25,139,59.375,201,59.5,227,59.625,216,59.75,168,59.875,139,60,139,60.125,139,60.25,201,60.375,227,60.5,216,60.625,168,60.75,139,60.875,139],
 [61,109,61.125,109,61.25,109,61.375,109,61.5,109,61.625,109,61.75,169,61.875,218,62,258,62.125,266,62.25,231,62.375,152,62.5,109,62.625,109,62.75,109,62.875,109,63,169,63.125,201,63.25,189,63.375,134,63.5,109,63.625,109,63.75,169,63.875,218,64,258,64.125,266,64.25,231,64.375,152,64.5,109,64.625,109,64.75,109,64.875,109,65,169,65.125,218,65.25,258,65.375,266,65.5,231,65.625,152,65.75,109,65.875,109,66,109,66.125,169,66.25,201,66.375,189,66.5,134,66.625,109,66.75,109,66.875,109,67,169,67.125,201,67.25,189,67.375,134,67.5,109,67.625,109,67.75,109,67.875,109],
 [68,89,68.125,89,68.25,89,68.375,89,68.5,89,68.625,89,68.75,110,68.875,175,69,281,69.125,281,69.25,281,69.375,281,69.5,260,69.625,195,69.75,89,69.875,89,70,89,70.125,89,70.25,89,70.375,89,70.5,110,70.625,175,70.75,281,70.875,281,71,281,71.125,281,71.25,260,71.375,195,71.5,89,71.625,89,71.75,89,71.875,89,72,89,72.125,89,72.25,89,72.375,110,72.5,175,72.625,281,72.75,281,72.875,281,73,281,73.125,260,73.25,195,73.375,89,73.5,89,73.625,89,73.75,89,73.875,89,74,110,74.125,175,74.25,281,74.375,281,74.5,281,74.625,281,74.75,260,74.875,195,75,89,75.125,89,75.25,89,75.375,89,75.5,89,75.625,89,75.75,110,75.875,175,76,281,76.125,281,76.25,281,76.375,281,76.5,281,76.625,260,76.75,195,76.875,89,77,89,77.125,89,77.25,89,77.375,89,77.5,110,77.625,175,77.75,281,77.875,281,78,281,78.125,281,78.25,260,78.375,195,78.5,89,78.625,89,78.75,89,78.875,89,79,89,79.125,89,79.25,110,79.375,175,79.5,281,79.625,281,79.75,281,79.875,281,80,281,80.125,260,80.25,195,80.375,89,80.5,89,80.625,89,80.75,89,80.875,89]
];
