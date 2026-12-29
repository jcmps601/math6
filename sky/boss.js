'use strict';
// 天穹執行者・零號 — all attack times are in score seconds.
const duration=151.25,victory='零號停止回收！天空又展開了！';
const intro='跳開被抓的路，碰金色靶心反擊。雙人時碰亮菱形，幫同伴接橋！';
const scenes=[[0,'天穹回收'],[22,'巨臂封鎖'],[46,'雙星囚籠'],[72,'重力處刑'],[98,'核心暴走'],[126,'最後的天空']];
const tempo=[[0,1],[8,1.13],[15,.96],[22,1.12],[30,1.06],[38,1.15],[46,1],[54,1.14],[63,1.08],[72,1.16],[79,.91],[85,1.14],[92,1],[98,1.13],[105,.97],[112,1.12],[119,1],[126,1.09],[131,1.14],[137,1.12],[142,.94],[146,1.06]];
const spawn={y:99,damage:0,lane:0,power:0,locks:0};
const blue='#67ffff',pink='#ffa3ee',brass='#ffdc86',steel='#122044';
sky.src='img/game/jz401-sky.webp';
level.linked=level.landingFX=level.customHazards=true;
level.twinCeiling=536;
if(typeof document!=='undefined')for(const chip of document.querySelectorAll('#hud-info .chip'))chip.style.backgroundColor='#0b1433';
level.flagY=190;
level.finishFX=()=>burst(player.x,player.y,brass,36,248);
function camera(snap){
 level.minScale=W<500?.604:.48;
 const cage=smooth21(45,46,totalTime)-smooth21(72,73,totalTime);
 SCALE=Math.min(H/(640+192*cage),W/924);camX=player.x-viewW()*(W<500?.105:.225);
 const y=(player.dual?280:player.y*.57+132)+(W<500?100*cage:0)-viewH()*.43;
 camY=snap?y:camY+(y-camY)*dt*9
}
const cuts=[],strikes=[],relays=[];
const at=(a,t)=>t>=a-1e-7&&t<a+dt-1e-7;
function attack(type,time,q,y,props={}){
 const a={type,time,q,y,warn:time-1.1875,...props};cuts.push(a);return a
}
function deck(a,e,y,z=y,opt={}){
 bed(a,e,y,z,opt.top?'vault':'root25',1);
 return Object.assign(track.beds.at(-1),opt)
}
function change(t,type,y){
 gate(t,type,226);warp(t,380,y)
}
function wall(a,e,y,z,opt={}){
 hit(a,e,Math.min(y,z),Math.max(y,z),{grade:(opt.slope||0)*(e-a)/(X(e)-X(a)),art:'shard',down:z<y,...opt});
 return track.haz.at(-1)
}
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const active=(o,t)=>(!o.pull||t<o.pull)&&(!o.need||player.damage>=o.need)&&(!o.link||player.power>=o.link)&&(!o.build||t>=o.build)&&(!o.lane||!player.lane||player.lane===o.lane);
const span=(o,t)=>active(o,t)?o.e-1e-6:-Infinity;
function bounds(o,t){
 if(totalTime>o.e+.064)return [Infinity,Infinity];
 if(o.need&&player.damage>=o.need||o.link&&player.power>=o.link)return [Infinity,Infinity];
 if(o.gravity){
  if(t<o.lock)return [Infinity,Infinity];
  return player.locks&o.bit?[o.high-65,o.high]:[o.base,o.base+65]
 }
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
  const edge=q+(short?.115:.15),land=q+(short?.262:.355);
  deck(start,edge,y,y,{style});
  if(style==='rip'||style==='bot'){
   const part=deck(edge,land,y,z,{pull:q+.09375});
   attack(0,part.pull,edge,y,{part})
  }else if(style==='scale'||style==='shell'){
   attack(4,land-.48,land,z,{end:notes[i+1]?.[0]||notes[i+1]||e});
  }
  if(short){
   wall(q+.08,q+.315,y+205,y+166);
   wall(q+.185,q+.235,y-36,y+12)
  }else if(z<y-69)wall(q+.207,q+.3,y-89,y+24);
  else if(style!=='rip'||i%2)wall(edge+(q===8.375?.065:.02),land-.018,Math.min(y,z)-48,Math.min(y,z)+(style==='small'?19:39));
  start=land
 });
 deck(start,e,ys.at(-1),ys.at(-1),{style})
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
   if(!i)deck(left,q+.115,y);
   wall(q+.16,q+.295,y-110,y+32);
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
level.modeLabel=()=>meteor(totalTime)?'流星':player.dual&&totalTime>=63?'方塊＋蜘蛛':'';
level.coast=(p,on,h)=>p.vy+((meteor(totalTime)?(on?-472:354):(on?382:-341))-p.vy)*(1-Math.exp(-h*15));
function flight(a,e,y,mode,notes){
 change(a,mode,y);
 for(const [q,d] of notes)tap([q,d]);
 // Each jaw pair is an actual inclined aperture. The tips use the
 // same endpoints in bounds() and in routeArt().
 let h=y,v=0,i=0;
 for(let k=0;k<(e-a)*240;k++){
  const t=a+k/240;
  if(notes[i+1]?.[0]<=t)i++;
  const [q,d]=notes[i],up=t>=q&&t<q+d;
  v=mode==='wave'?(up?1:-1)*.62*420*tempo.findLast(([s])=>s<=t)[1]:
    v+((meteor(t)?(up?-472:354):(up?382:-341))-v)*(1-Math.exp(-15/240));
  h+=v/240;
  if(a>=98){
   // The exposed rib at the end of each thrust alternates with a
   // counterweight on the return stroke. No full-height barriers.
   const dive=meteor(t),sign=dive?-1:1;
   const turn=at(q+d,t),drift=at(q,t)&&i>0;
   if(!turn&&(!drift||i%3!==1))continue;
   const face=(turn?-1:1)*sign,len=a===119?.103:turn?.102:.076;
   const edge=h+face*(a===119?78:dive?118:110);
   const slope=a===119?0:v*.67;
   const b=edge-slope*len/2;
   wall(t-len/2,t+len/2,b+face*(drift?54:a===98?118:a===112?97:69),b,{slope,art:'rib'});
   attack(4,t-.09,t,edge,{rib:true});
   continue
  }
  if(t<a+.375||t>e-.25||!at(q+d-.125,t))continue;
  const w=mode==='wave'?.13:.105,m=v*.55,b=h-m*w/2,r=mode==='wave'?93:q===29.5?92:113;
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
flight(22,30,340,'ship',[[22.25,.625],[23.5,.375],[24.5,.625],[25.375,.375],[26.375,.75],[27.75,.375],[28.5,.75],[29.5,.25]]);
flight(30,38,345,'wave',[[30.625,.875],[31.875,.5],[33,.375],[33.625,.625],[34.875,.875],[36.125,.375],[37,.625]]);
// Articulated rails. Different cambers on opposite sides keep the
// playable surface continuous at each joint.
function rails(a,e,mode,notes,lo,hi,style){
 change(a,mode,lo[0]+19);
 const len=(e-a)/(lo.length-1);
 for(let i=1;i<lo.length;i++){
  const s=a+len*(i-1);
  for(const top of [false,true]){
   const edge=top?hi:lo;
   const point=q=>edge[i-1]+(edge[i]-edge[i-1])*(q-s)/len;
   let left=s;
   // Swing between alternating perches. Inside the final iris, ball
   // landings are separated by exposed slices of the rotor.
   if(a===131||mode==='swing'||a===137)notes.forEach((q,j)=>{
    if(Boolean(j%2)!==top)return;
    const l=Math.max(s,q+(a===131?(j===0?.095:.068):a===137?(q===140.8125?.18:.136):.225));
    const r=Math.min(s+len,(notes[j+1]??e)-(a===131?.078:a===137?.018:.015));
    if(r<=l)return;
    if(l>left)deck(left,l,point(left),point(l),{style:'perch',top});
    const y=point(l),slope=(point(r)-y)/(r-l);
    if(a!==131)wall(l,r,y+(top?1:-1)*42,y,{slope,art:'rotor'});
    left=r
   });
   if(left<s+len)deck(left,s+len,point(left),edge[i],{style:mode==='swing'?'perch':style,top})
  }
 }
 notes.forEach((q,i)=>{
  tap([q,q===141.8125?.3125:q>=131?.125:q===38.625||q===57.9375?.1875:q===38.9375||q===43.375?.21875:q===41.3125?.125:.15625]);
  const side=i%2?hi:lo,mid=q+(i===0&&mode==="spider"?.145:a===72&&i===0?.31:mode==='spider'?(a===131?.11:a===54||a===85?.125:a===38?.108:.13):a===137?(q===140.8125?.224:.176):mode==='swing'?.425:.272);
  const j=Math.min(side.length-2,Math.floor((mid-a)/len)),m=(side[j+1]-side[j])/len;
  const w=a>=131||a===38||a===54||a===85?.044:mode==='spider'?.061:.068,b=side[j]+m*(mid-w/2-a-len*j);
  if(style==='bind'&&i%3===0){
   const lock=q-.16,bit=1<<cuts.filter(o=>o.type===2).length;
   const o=wall(mid-w/2,mid+w/2,lo[j],lo[j]+65,{shift:hi[j]-65-lo[j],art:'press',gravity:true,lock,base:lo[j],high:hi[j],bit});
   attack(2,mid-.08,mid,b,{o})
  }else{
   wall(mid-w/2,Math.min(e-.04,mid+w/2),b,b+(i%2?-1:1)*(mode==='spider'?91:a===137?22:55),{slope:m,art:'fin'});
   if(style==='wire'&&i%3===1||style==='iris'&&i%4===2)attack(a<46?1:4,mid-.09,mid,b)
  }
 })
}
rails(38,46,'spider',[38.625,38.9375,39.5,39.75,40.25,40.6875,41,41.3125,41.625,41.9375,42.25,42.5,42.8125,43.09375,43.375,43.625,43.9375,44.21875,44.5,44.75,45,45.25],[65,174,91,52,126,170,83,128,90],[355,413,315,384,456,374,285,422,353],'wire');
seal(45.3125,108,'spider');
wall(45.65,46.35,0,628,{need:2,art:'gate'});
// Twin relay. The upper route has its own contact checks and can fall
// when a bridge is missing. A pink plate powers blue and vice versa.
gate(46,'dual',244);
change(46,'cube',89);
const pairs=[46.5,47.375,48.125,49.25,50.125,50.875,51.9375,52.625,53.375];
function relay(q,y,upper,start,end,base,top=false){
 const link=relays.length+1;
 relays.push({q,y,upper,start,end,base,top,link});
 attack(3,q-.25,start,base,{link,upper});
 return link
}
function duet(a,e,notes,ys,mix){
 let s=a;
 notes.forEach((q,i)=>{
  const y=ys[i],z=ys[i+1],upper=i%2===0;
  tap(q);
  const link=relay(q+.25,mix&&upper?386:upper?600-y-146:y+146,upper,q+.405,notes[i+1]?notes[i+1]+.14:e,upper?z:mix?550:600-z);
  deck(s,q+.14,y,y,{link:i&&i%2?link-1:0,style:'pair'});
  wall(q+.175,q+.33,y-36,y+45);
  s=q+.405
 });
 deck(s,e,ys.at(-1),ys.at(-1),{link:notes.length%2?relays.length:0,style:'pair'})
}
duet(46,54,pairs,[70,126,67,100,57,95,48,78,55,85],false);
const twins=[54.5,55.125,55.5,55.75,56,56.25,56.625,57.125,57.375,57.65625,57.9375,58.25,58.75,59.0625,59.75,60,60.28125,60.5625,60.8125,61.125,61.875,62.375];
rails(54,63,'spider',twins,[36,75,38,85,36],[228,264,246,215,258],'cage');
for(let i=0;i<twins.length;i+=2){
 const q=twins[i],upper=i%4===0;
 const link=relay(q+.125,upper?378:201,upper,q+.25,q+.34,upper?225:394,true);
 wall(q+.25,q+.34,upper?22:329,upper?272:588,{twin:!upper,link,art:'gate'})
}
change(63,'cube',89);
duet(63,72,[63.5,64.25,65.375,66.125,67,68,68.75,69.625,70.375,71.3125],[70,114,38,76,43,109,64,106,54,96,47],true);
gate(72,'dualOff',511);
rails(72,79,'ball',[72.5,73.125,73.625,74,74.4375,75.25,75.875,76.375,77,77.375,77.75,78.1875],[65,94,48,77,59],[305,278,254,306,263],'bind');
rails(79,85,'swing',[79.375,80,80.625,81.875,82.5,83.125,83.75,84.375],[83,57,121,91],[318,277,331,304],'bind');
wall(81.73,81.886,82,209);
rails(85,92,'spider',[85.1875,85.625,86,86.3125,86.5625,87.125,87.5,87.875,88.125,88.375,88.625,88.875,89.25,89.875,90.25,90.5625,90.84375,91.125,91.375],[95,195,112,145,58,148,88,44],[452,395,320,432,356,375,420,349],'bind');
gate(86,'mirror',290);gate(91,'mirrorOff',299);
gate(92,'mini',70,{center:true});change(92,'cube',112);
stones(92,96.625,[92.3125,92.9375,93.6875,94.5,95.3125,96],[100,128,163,80,126,160,105],'small');
tap(96.75);deck(96.625,98,105);
const breast=wall(96.94,97.075,104,159,{art:'press'});
attack(2,96.875,97,105,{o:breast});seal(97,217,'cube');
wall(97.5,98.125,0,750,{need:3,art:'gate'});
gate(98,'big',70,{center:true});
flight(98,105,444,'ship',[[98.1875,.3125],[98.6875,.1875],[99.125,.25],[99.625,.1875],[100.0625,.1875],[100.5,.25],[101,.25],[101.625,.375],[102.1875,.1875],[102.75,.25],[103.375,.375],[103.9375,.1875],[104.5,.25]]);
change(105,'robot',119);
stones(105,112,[[105.1875,.125],[105.8125,.375],[106.625,.125],[107.25,.375],[108.0625,.125],[108.6875,.125],[109.3125,.3125],[110.125,.125],[110.75,.125],[111.375,.3125]],[100,72,181,158,260,224,195,293,260,228,312],'shell');
flight(112,119,288,'ship',[[112.25,.3125],[112.75,.1875],[113.1875,.25],[113.625,.25],[114.0625,.1875],[114.4375,.25],[114.875,.1875],[115.25,.1875],[115.6875,.375],[116.3125,.25],[116.875,.1875],[117.375,.3125],[118,.375],[118.5625,.25]]);
flight(119,126,323,'wave',[[119.1875,.3125],[119.6875,.1875],[120.0625,.25],[120.5,.1875],[120.9375,.25],[121.4375,.3125],[121.9375,.1875],[122.375,.25],[122.875,.1875],[123.25,.1875],[123.625,.3125],[124.125,.25],[124.625,.1875],[125.1875,.3125],[125.6875,.1875]]);
change(126,'cube',91);
stones(126,131,[126.375,[127.1875,.3125],128.125,128.875,129.625,130.375],[72,159,48,132,184,107,178],'scale');
rails(131,137,'spider',[131.5,131.75,131.96875,132.1875,132.40625,132.625,133.03125,133.34375,133.875,134.09375,134.3125,134.53125,134.75,134.96875,135.1875,135.90625,136.125,136.34375,136.5625,136.78125],[62,172,76,128,42,125,90],[338,413,289,322,374,446,329],'iris');
rails(137,142,'ball',[138,138.25,138.5,138.75,139,139.59375,140.8125,141.0625,141.3125,141.5625,141.8125],[75,112,95,53,119,84],[255,263,282,222,292,249],'iris');
saucer(142,146,124,[142.25,142.6875,143.0625,143.5625,144,144.375,144.875,145.3125,145.6875],[152,204,245,315,385,420,475,548,575]);
change(146,'cube',120);deck(146,146.55,101);
tap(146.375,146.75,147.625);orb(146.75,244);
deck(147.125,147.77,259,259,{style:'scale'});
wall(146.625,147.04,50,189);wall(147.828,147.975,184,317);
seal(148.25,295,'cube');attack(4,148.25,148.25,295);
deck(148.065,148.375,276);
deck(148.375,149.1,276,190,{need:4,style:'dawn'});
deck(149.1,152,190,190,{need:4,style:'dawn'});
wall(148.625,149.125,0,570,{need:4,art:'gate'});
// A high route over the detached breastplate, using a suspended booster.
const branch=[ [128.125,.075],[128.5,.075],[129.5,.075],[130.375,.075] ];
const lower=keys.map(k=>k.slice());
keys.splice(keys.findIndex(k=>k[0]===128.125),4,...branch);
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
const gems=level.gems=[0,8,14.5625,21.25,30,38,46,54,63,72,84.5625,91.75,97.5,111.7125,126,131,140.25,146].map(t=>({t,x:X(t)-.0001,cy:350}));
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
 if(at(128.7,t))player.lane=player.y>222?1:2;
 if(player.mode==='ball')player.vy-=player.gdir*(t<137?2750:9100)*dt;
 if(player.dual){
  const b=player.twin;
  if(t>=63){
   if(jumped){b.inner=!b.inner;burst(player.x,b.y,pink,10,145)}
   b.y=b.inner?386:550;b.rot=0
  }else{b.y=600-player.y;b.rot=player.mode==='spider'?0:-player.rot}
  for(const l of relays){
   if(t>l.end||t<l.q-dt)continue;
   if(at(l.q,t)&&Math.abs((l.upper?b.y:player.y)-l.y)<70){
    player.power=l.link;
    spark('bridge',X(l.q),l.y,l.upper?pink:blue);
    burst(X(l.start),l.base,blue,13,150)
   }
   if(!l.upper&&!l.top&&t>=l.start&&player.power<l.link){b.y+=880*(t-l.start);if(t>=l.start+.17)die()}
  }
 }
 for(const a of schedule[t|0]){
  const {o,type,q,y}=a;
  if(at(a.warn,t))spark('warn',X(q),y,brass,type);
  if(o?.gravity&&at(o.lock,t)&&player.gdir<0)player.locks|=o.bit;
  if(at(a.time,t))spark('attack',X(q),o?.gravity?(player.locks&o.bit?o.high:o.base):y,'#ffca74',type)
 }
 for(const s of strikes){
  if(at(s.q,t)&&player.damage===s.id-1&&player.mode===s.mode&&Math.abs(player.y-s.y)<47&&(s.id!==2||player.gdir===1)){
   player.damage=s.id;player.struck=s.q;spark('counter',player.x,player.y,brass)
  }
  if(at(s.q+.125,t)&&player.damage===s.id)spark(s.id===4?'break':'hurt',player.x,player.y,'#fffbd2')
 }
};
// Pickups follow the two playable arcs, including the split at 128.5 s.
for(const [t,y,lane] of [
 [1.385,226],[2.01,292],[2.635,341],[3.76,250],[5.01,360],[5.76,266],[6.385,318],[7.135,338],
 [8.635,226],[9.51,318],[10.135,312],[11.76,332],[12.385,322],[13.26,419],[13.885,378],[15.51,207],
 [16.0725,245],[16.635,276],[17.1975,326],[18.385,296],[19.01,322],[19.635,295],[22.6375,378],[23.7333,346],
 [24.8875,334],[25.6083,430],[26.8417,448],[27.9833,433],[28.9667,537],[29.6583,624],[31.1708,323],[32.1875,397],
 [33.2333,340],[34.0125,417],[35.4208,461],[36.3583,513],[37.3875,521],[38.78,381],[39.0925,185],[39.655,330],
 [40.405,324],[40.8425,77],[41.4675,106],[41.78,421],[42.0925,149],[42.655,174],[42.9675,358],[43.53,308],
 [43.78,121],[44.0925,279],[44.655,356],[44.905,143],[46.7833,219],[48.4083,216],[50.4083,206],[52.2208,197],
 [53.6583,204],[54.655,219],[55.28,77],[55.905,88],[56.405,91],[57.28,77],[57.8113,68],[58.405,59],
 [58.905,221],[59.905,208],[60.4363,200],[60.9675,200],[62.03,220],[63.7833,219],[65.6583,187],[67.2833,192],
 [69.0333,213],[70.6583,203],[72.7833,274],[73.4083,107],[73.9083,257],[74.2833,99],[74.7208,246],[75.5333,68],
 [76.1583,255],[76.6583,86],[77.2833,286],[77.6583,92],[78.0333,268],[78.4708,83],[79.6583,180],[80.2833,196],
 [80.9083,163],[82.1583,199],[82.7833,206],[83.4083,228],[84.0333,211],[84.6583,211],[85.3425,414],[85.78,192],
 [86.155,364],[86.7175,322],[87.28,140],[88.03,161],[88.28,392],[88.78,354],[89.03,80],[90.03,165],
 [90.405,374],[90.9988,401],[91.28,95],[92.5958,212],[93.2208,240],[93.9708,275],[94.7833,192],[95.5958,238],
 [96.2833,272],[98.4188,429],[98.8263,388],[99.7638,359],[100.685,340],[101.9025,283],[102.935,259],[104.0763,182],
 [105.4475,212],[106.0725,203],[106.885,293],[108.3225,372],[108.9475,336],[110.385,405],[111.01,372],[112.4813,269],
 [112.8888,292],[113.81,324],[114.6225,364],[115.3888,388],[115.965,424],[117.0138,422],[118.2775,448],[119.4188,335],
 [120.2475,354],[121.1225,354],[122.0763,375],[123.0138,359],[123.8563,384],[124.7638,391],[126.6583,221],[127.4708,308],
 [128.4083,197],[128.7833,295,1],[129.1583,281,2],[129.7833,380,1],[129.9083,333,2],[130.6583,429,1],[130.6583,256,2],[131.655,368],
 [131.8738,177],[132.0925,383],[132.3113,161],[132.53,328],[132.7488,119],[133.1863,276],[133.4988,121],[134.03,305],
 [134.4675,327],[134.6863,88],[134.905,350],[135.1238,71],[135.3425,380],[136.0613,142],[136.28,394],[136.4988,127],
 [136.7175,343],[138.2833,244],[138.5333,127],[138.7833,254],[139.0333,119],[139.2833,246],[139.875,77],[141.0958,265],
 [141.3458,132],[141.5958,244],[141.8458,114],[142.51,231],[142.9475,289],[143.3225,365],[143.8225,394],[144.635,528],
 [145.135,557],[145.5725,614],[146.6583,250],[147.0333,408],[147.9083,408],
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
 function ray(x,y,x2,y2,col,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 function disk(x,y,d,col,edge,w=1){
  g.beginPath();g.arc(x,y,d,0,7);if(col){g.fillStyle=col;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
 }
 for(let j=0;j<130;j++){
  const x=W*(j*.61803%1),y=H*(j*j*.3768%1);
  g.fillStyle=j%4?'#ffffff70':lit;g.fillRect(x,y,j%3+1,1.4)
 }
 if(i===0){
  disk(.28*W,.62*H,r*.231,'#ffe298');
  for(let j=0;j<30;j++){
   const x=(j*.618%1)*W,y=H*(.68+.25*Math.sin(j*4.25)),w=r*(.04+.03*(j%4));
   g.fillStyle=j%3?far+'99':mid;g.fillRect(x,y,w,H);
   g.fillRect(x+w*.3,y-w*.66,w*.35,w);
   ray(x,y,x+w,y,lit,1.5);
   for(let k=0;k<4;k++)ray(x+4,y+7+5*k,x+w*.5,y+7+5*k,lit+'66')
  }
 }else if(i===1){
  g.translate(.22*W,.31*H);g.rotate(-.45);
  for(let j=1;j<11;j++)disk(0,0,j*r*.17,null,j%3?lit+'44':far+'99',j%3?2:22);
  for(let j=0;j<16;j++){
   g.rotate(Math.PI/8);ray(r*.19,0,W+H,0,far+'ab',9);ray(r*.19,5,W+H,5,lit+'66',1)
  }
  disk(0,0,.19*r,far,lit+'99',3);disk(0,0,.11*r,mid);
 }else if(i===2){
  for(const d of [-1,1]){
   g.save();g.translate(W*.37,H*.5);g.rotate(-.48);
   disk(0,d*r*.27,r*.18,d<0?'#76dbff':'#ffacd1');
   disk(12,d*r*.27-18,r*.172,d<0?'#363480':'#9b2589');
   for(let j=0;j<6;j++){g.beginPath();g.ellipse(0,d*r*.27,r*(.3+j*.052),r*(.045+j*.018),.17,0,7);g.strokeStyle=lit+'77';g.stroke()}
   g.restore()
  }
  for(let j=1;j<18;j++)ray(j*W/17,0,j*W/17,H,far+'48',4)
 }else if(i===3){
  for(const d of [1,-1])for(let j=0;j<36;j++){
   const x=j*W/35,y=d===1?0:H,h=H*(.05+.37*(.5+.5*Math.cos(j*3.532+d)));
   ray(x,y,x,y+d*h,far+'bb',W/33);ray(x,y,x,y+d*h,lit+'55',1);
   ray(x-W/70,y+d*h,x+W/70,y+d*h,lit+'bb',2)
  }
  for(let j=0;j<10;j++)ray(0,H*(.5+(j-5)/80),W,H*(.5-(j-5)/80),lit+'44')
 }else if(i===4){
  g.translate(.75*W,.4*H);
  for(let j=0;j<24;j++){
   g.rotate(Math.PI/12);ray(0,0,W+H,0,far+'66',r*.061);
   ray(r*.26,0,r*(.5+.5*Math.sin(j*5)),0,lit+'99',2)
  }
  for(let j=0;j<8;j++)disk(0,0,r*(.32+j*.1),null,j%2?lit+'99':far+'bb',j%2?2:15)
 }else{
  if(sky.naturalWidth){
   const z=Math.max(W/sky.naturalWidth,H/sky.naturalHeight);
   g.globalAlpha=.64;g.drawImage(sky,(W-z*sky.naturalWidth)*.64,(H-z*sky.naturalHeight)*.43,z*sky.naturalWidth,z*sky.naturalHeight);g.globalAlpha=1
  }
  for(let j=0;j<5;j++)disk(.53*W,1.65*H,r*(.85+j*.14),null,lit+'77',2)
 }
 g.resetTransform();
 if(i>=1){
  g.fillStyle=['','#06193540','#0c103b91','#0c143570','#0516288c','#09163773'][i];
  g.fillRect(0,0,W,H)
 }
 return c
}
function backdrop(t){
 const i=sceneIndex(t),a=scenes[i][0],mix=i?smooth21(a,a+.54,t):1;
 if(!views[i])views[i]=plate(i);
 ctx.save();
 if(mix<1){if(!views[i-1])views[i-1]=plate(i-1);ctx.drawImage(views[i-1],0,0)}
 ctx.globalAlpha=mix;ctx.drawImage(views[i],0,0);ctx.globalAlpha=1;
 const s=calm.matches?0:t;
 for(let j=0;j<10;j++){
  const x=W*((j*.618+60-s*.071)%1),y=H*(j*j*.743%1);
  stroke([x,y,x+6+j%6*4,y+(i===3?32:0)],'#ebffff6b',1.45)
 }
 ctx.restore()
}
function target(a){
 let y=a.y;
 if(a.o?.gravity&&totalTime>=a.o.lock)y=player.locks&a.o.bit?a.o.high:a.o.base;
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
function chassis(t,x,y){
 const i=sceneIndex(t),s=calm.matches?0:t,m=Math.min(W,H);
 if(i===1){
  for(const d of [-1,1]){
   const h=d<0?0:H,k=24+16*Math.sin(s*3.4);
   stroke([x,y,x+33,h+d*-k,W,h+d*-k],steel,35);
   stroke([x,y,x+33,h+d*-k,W,h+d*-k],'#57cded',4);
   for(let j=0;j<6;j++)circle((j+.75)*W/6,h-d*k,12,steel,brass,3)
  }
 }
 if(i===2){
  for(let d of [-1,1]){
   const b=x+d*W*.34;
   stroke([x,y,b,y-H*.35,b+d*30,y,b,y+H*.35,x,y],'#130f45aa',12);
   stroke([x,y,b,y-H*.35,b+d*30,y,b,y+H*.35,x,y],d<0?blue:pink,2)
  }
 }
 if(i===3&&t<97){
  // The hanging press turns over with the runner. Its lit edge marks
  // the side that is under load even when the camera is mirrored.
  const d=player.gdir;
  ctx.save();ctx.translate(0,d===1?H:0);ctx.scale(1,-d);
  for(let j=0;j<7;j++){
   const a=W*j/7,w=W/7,b=m*(.07+.055*(1+Math.sin(s*4-j)));
   if(!beyond(a+w/2,w/2+3))continue;
   poly([a,0,a+w,0,a+w,b*.62,a+w*.5,b,a,b*.62],'#10103c','#9f8cff',2);
   stroke([a+w*.25,b*.42,a+w*.5,b*.68,a+w*.75,b*.42],brass,3)
  }
  ctx.restore()
 }
 if(t>=119&&t<126){
  // Switch from a radial maintenance tunnel to a linear induction chamber.
  const w=W/5;
  ctx.fillStyle='#0b1534';ctx.fillRect(0,0,W,H);
  for(let j=-1;j<=6;j++){
   const a=(j-(s*.61)%1)*w;
   for(const d of [-1,1]){
    const b=d>0?0:H;
    poly([a,b,a+w*.84,b,a+w*.64,b+d*H*.32,a+w*.21,b+d*H*.42],'#202950');
    stroke([a+w*.12,b,a+w*.3,b+d*H*.33,a+w*.58,b+d*H*.26],'#504f88',4)
   }
  }
 }else if(t>=97&&t<119){
  // Rush through the broken shutters into a receding maintenance shaft.
  const enter=smooth21(97,98.46,t),cx=W*.54,cy=H*.51;
  ctx.save();ctx.globalAlpha=enter*.29;
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,dx=W*Math.cos(a),dy=H*Math.sin(a);
   stroke([cx+.12*dx,cy+.12*dy,cx+dx,cy+dy],'#091c36',m*.056);
   stroke([cx+.12*dx,cy+.12*dy,cx+dx,cy+dy],'#599fad',2)
  }
  for(let j=0;j<3;j++){
   const p=(j/3+s*.23)%1,r=.065+.79*p*p;
   ctx.save();ctx.translate(cx,cy);ctx.scale(W*r,H*r);
   ctx.beginPath();
   for(let l=0;l<12;l++){const a=l*Math.PI/6+.13;ctx.lineTo(Math.cos(a),Math.sin(a))}
   ctx.closePath();ctx.restore();
   ctx.strokeStyle='#11203c';ctx.lineWidth=r*m*.119;ctx.stroke();
   ctx.strokeStyle='#87d9de';ctx.lineWidth=1+r*3;ctx.stroke()
  }
  for(let d of [-1,1]){
   ctx.save();ctx.translate(0,d>0?0:H);ctx.scale(1,d);
   for(let j=-1;j<=6;j++){
    const a=W/6,b=(j-(s*.85)%1)*a,h=m*(.14+.046*Math.sin(j*3.14+s));
    if(!beyond(b+a/2,a/2+3))continue;
    poly([b,0,b+a,0,b+a,h*.76,b+a*.68,h,b+a*.13,h*.83],'#09283a','#80d6dd',2);
    stroke([b+a*.19,h*.65,b+a*.63,h*.8,b+a*.85,h*.59],brass,3)
   }
   ctx.restore()
  }
  ctx.restore();
  if(enter<1)for(let d of [-1,1]){
   ctx.save();turbineEdge();
   const a=cx+d*enter*W*.65;
   poly([a,0,a+d*W,0,a+d*W,H,a,H,a+d*36,cy+77,a-d*17,cy-31,a+d*27,cy-95],steel,brass,5);ctx.restore()
  }
 }
 if(i===5&&player.damage<4){
  ctx.save();
  turbineEdge();
  ctx.translate(x,y);
  const r=m*(.51+.38*smooth21(126,148,t));
  ctx.rotate(s*.17);
  for(let j=0;j<12;j++){
   ctx.rotate(Math.PI/6);
   poly([r*.22,0,r*.88,-r*.18,r*1.25,-r*.1,r*.93,r*.13,r*.44,r*.08],'#102747','#f2cf8c',2);
   stroke([r*.48,0,r*.86,-r*.09,r*1.07,-r*.07],'#4bbbdc',4)
  }
  ctx.restore()
 }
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
 if(t>=46&&t<72.6){
  // Each completed pair removes one arc of the prison shield.
  ctx.save();ctx.globalAlpha=.46;ctx.rotate(s*.38);
  for(let j=0;j<14;j++){
   ctx.rotate(Math.PI/7);
   if(j*2<player.power)continue;
   stroke([123,-24,128,0,123,24],j%2?pink:blue,5)
  }
  ctx.restore()
 }
 ctx.translate(stun*17,-stun*21);
 const disk=(a,b,r,f,e,w)=>circle(a,b,r,f,e,w);
 // Retract the near gauntlet before the runner reaches its sweep.
 for(let j=0;j<4;j++){
  if(j<n||n>=3)continue;
  const side=j%2?1:-1,up=j<2?1:-1;
  const reach=kind===0&&j===0?ready*48:kind===1?ready*27:0;
  if(!beyond(x+side*145*z,183*z))continue;
  ctx.save();ctx.globalAlpha=phase===2?.52:1;ctx.scale(side,up);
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
 ctx.globalAlpha=1-open;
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
function telegraph(a,t,u,v,k){
 const w=SCALE*53;
 ctx.save();ctx.translate(u,v);
 ctx.lineWidth=2.5;ctx.strokeStyle='#fff2bd';
 if(a.o?.gravity&&t<a.o.lock){
  const z=SY(a.o.high)-v,b=SY(a.o.base)-v;
  ctx.setLineDash([4,4]);
  ctx.strokeRect(-11,z,22,65*SCALE);ctx.strokeRect(-11,b-65*SCALE,22,65*SCALE);
  ctx.setLineDash([])
 }
 if(a.type===0){
  // Two halves of the grapple close around the road being dismantled.
  for(let d of [-1,1]){
   const j=d*(w+21*(1-k));
   stroke([j*1.13,-54,j,-26,j,6,j*.67,10],steel,7);
   stroke([j*1.13,-54,j,-26,j,6,j*.67,10],brass,3)
  }
 }else if(a.type===2){
  const s=a.o.gravity&&(player.locks&a.o.bit)?-1:1;
  for(let j=0;j<3;j++){
   const r=s*(30+j*10-8*k);
   stroke([-8,-r,0,-r+5*s,8,-r],'#fff3b5',2.5)
  }
 }else if(a.type===3){
  stroke([-18,-16,18,16],pink,3);stroke([18,-16,-18,16],blue,3)
 }else if(a.type===4){
  ctx.rotate(k*Math.PI/2);
  for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);stroke([13,-26,26,-26,26,-13],brass,3)}
 }
 ctx.restore()
}

let nova;
function drawFight(t){
 const warn=schedule[t|0].filter(a=>(t>=a.warn||state==='countdown'&&t+.55>=a.warn)&&t<a.time);
 const [x,y,z]=position(t);
 ctx.save();
 ctx.globalAlpha=t>=148.25?1:t>=126?.36:.55;
 releaseSky(t,x,y);
 chassis(t,x,y);
 ctx.restore();
 if(t>=22&&t<38){
  for(const o of track.haz){
   if(o.art!=='jaw'||o.a<t-.12||o.a>t+1.38)continue;
   const u=SX(X((o.a+o.e)/2)),v=SY((o.down?o.y:o.z)+o.slope*(o.e-o.a)/2),d=o.down?-1:1;
   if(u>W+30)continue;
   const k=smooth21(o.a-1.22,o.a-.13,t);
   reachArm(x,y,u,v+d*(29+72*(1-k)),k,blue,d)
  }
 }
 for(const a of warn){
  const [u,v]=target(a),k=smooth21(a.warn,a.time,t),c=a.o?.gravity&&t>=a.o.lock?'#ffcf86':'#ffcf86';
  if(a.type===0||a.type===2||a.type===1&&!a.jaw){
   reachArm(x,y,u,v-(a.type===0?53:27)-44*(1-k),k,c,u>x?-1:1)
  }else if(a.type===4&&t<126){
   const top=v<H*.5;
   if(!a.rib||a===warn[0]||a===warn[1])reachArm(x,y,u,v+(top?-1:1)*(16+58*(1-k)),k,brass,top?-1:1)
  }else if(!a.jaw){
   ctx.save();ctx.setLineDash([6,6]);stroke([x,y,u,v],c+'be',1.6);ctx.restore()
  }
  telegraph(a,t,u,v,k);
  circle(u,v,13+(1-k)*15,null,c,2);
  if(a.jaw)for(let d of [-1,1]){
   const b=v+d*(47+25*(1-k));
   stroke([u-8,b,u,b-8*d,u+8,b],c,3)
  }
 }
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
 const twin=o.a>=46&&o.a<63,top=o.top;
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
 if(twin){
  const r=relays.find(v=>!v.upper&&!v.top&&v.start===o.a);
  slab(a,b,SY(600-o.y),SY(600-o.z),!top,pink,!r||player.power>=r.link,o.style)
 }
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
 g.save();g.translate((l+r)/2,y-o.grade*w/2);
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
 for(const r of relays){
  if(t<r.q-2.65||t>r.q+.4)continue;
  const x=SX(X(r.q)),y=SY(r.y),c=r.upper?pink:blue;
  const u=SX(X(r.start)),v=SY(r.base);
  ctx.save();ctx.setLineDash([3,5]);stroke([x,y,u,v],c,2);ctx.restore();
  poly([x-16,y,x,y-10,x+16,y,x,y+10],player.power>=r.link?c:steel,c,3);circle(x,y,4,'white')
 }
 if(t>60&&t<72.6){
  // Only the landing supplied by the lower cube gets a solid upper rail.
  for(const y of [366,570]){
   let left=SX(X(63));
   const line=(l,r,on)=>{
    if(l>W||r<0)return;
    ctx.save();if(!on)ctx.setLineDash([5,6]);
    stroke([Math.max(-5,l),SY(y),Math.min(W+5,r),SY(y)],pink,on?4:2);
    ctx.restore()
   };
   for(const l of relays){
    if(l.q<63||l.upper||y===366)continue;
    const a=SX(X(l.start)),b=SX(X(l.end));
    line(left,a,true);line(a,b,player.power>=l.link);left=b
   }
   line(left,SX(X(72)),true)
  }
 }
 for(const s of strikes){
  if(t<s.q-2.7||player.damage>=s.id)continue;
  const x=SX(X(s.q)),y=SY(s.y);
  if(s.id===2)stroke([x,SY(378),x,y],'#ffdd66',4);
  circle(x,y,23,steel,brass,4);circle(x,y,15,'#e58519','white',2);
  poly([x-8,y,x,y-12,x+8,y,x,y+12],'white')
 }
}
function obstacleArt(){}
level.drawTwin=()=>{
 circle(0,0,24,null,pink,3);
 if(player.mode==='spider'||totalTime>=63){
  ctx.scale(1,(totalTime>=63?!player.twin.inner:player.gdir===1)?-1:1);
  if(spiderWalk(ctx,elapsed,0))return;
  for(let d of [-1,1])for(let i=0;i<3;i++)stroke([d*8,0,d*(16+4*i),6*i-9,d*(20+4*i),6*i+4],pink,4);
  circle(0,0,16,'#842682',pink,3);for(const x of [-7,7])circle(x,1,4,'white')
 }else{
  drawCubeFace(0,0,38,-1);if(!wear317&&!crown325)trialLook349.gear?.hat(ctx,-1)
 }
};
level.cue=t=>{
 if(fullTrail){trail=fullTrail;fullTrail=null}
 if(fullDust){particles=fullDust;fullDust=null}
 ctx.save();if(player.mirror){ctx.translate(W,0);ctx.scale(-1,1)}
 const y=H-21,x=W/2;
 const i=sceneIndex(t),next=strikes[player.damage],prompt=next&&next.q-t<2.4;
 const label=prompt?['引到固定架','換面切斷電線','跳開壓碎護甲','踩中核心'][player.damage]:
 player.damage===4?'天空展開！':['躲開抓鉤','巨臂合攏','替分身供電','重力拘束','躲開內甲','登上核心'][i];
 roundRect(x-147,y-15,294,30,15);ctx.fillStyle='#091332';ctx.fill();
 for(let j=0;j<4;j++)circle(x-130+j*17,y,5.5,j<player.damage?steel:brass,brass,1.6);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px sans-serif';
 ctx.fillStyle='white';ctx.fillText(scenes[i][1],x-28,y);
 stroke([x+17,y-9,x+17,y+9],'#889bc1',1);
 ctx.fillStyle=prompt?brass:blue;ctx.fillText(label,x+79,y);
 ctx.restore()
};
// A four-note call answers the thrusts and returns in major at release.
const beats=new Map(keys.map(([t],i)=>[Math.floor(t*8),[t,i]]));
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
 const b=beats.get(i);
 if(b)tone(midiHz(root+36+lead[b[1]%16]),when+wallTime(b[0])-wallTime(t),.092,'sine',.083)
}

