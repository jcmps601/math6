'use strict';
// 天穹執行者・零號 — all attack times are in score seconds.
const duration=149.375,victory='零號停止回收！天空又展開了！';
const intro='跳開被抓的路，碰金色靶心反擊。雙人時碰亮菱形，幫同伴接橋！';
const scenes=[[0,'天穹回收'],[22,'巨臂封鎖'],[46,'雙星囚籠'],[72,'重力處刑'],[98,'核心暴走'],[126,'最後的天空']];
const tempo=[[0,1],[8,1.13],[15,.96],[22,1.12],[30,1.06],[38,1.15],[46,1],[54,1.14],[63,1.08],[72,1.16],[79,.91],[85,1.14],[92,1],[98,1.13],[105,.97],[112,1.12],[119,1],[126,1.09],[131,1.14],[137,1.12],[142,.94],[146,1.06]];
const spawn={y:99,damage:0,lane:0,power:0,locks:0};
const blue='#67ffff',pink='#ffa3ee',brass='#ffdc86',steel='#122044';
sky.src='img/game/jz401-sky.webp';
level.linked=level.landingFX=level.customHazards=true;
level.twinCeiling=536;
level.flagY=190;
level.finishFX=()=>burst(player.x,player.y,brass,36,248);
function camera(snap){
 level.minScale=W<500?.604:.48;
 const cage=smooth21(45,46,totalTime)-smooth21(72,73,totalTime);
 SCALE=Math.min(H/(640+192*cage),W/924);camX=player.x-viewW()*(W<500?.105:.225);
 const y=(player.dual?280:player.y*.57+132)-viewH()*.43;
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
 hit(a,e,Math.min(y,z),Math.max(y,z),{down:z<y,...opt});
 return track.haz.at(-1)
}
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const active=(o,t)=>(!o.pull||t<o.pull)&&(!o.need||player.damage>=o.need)&&(!o.link||player.power>=o.link)&&(!o.build||t>=o.build)&&(!o.lane||!player.lane||player.lane===o.lane);
const span=(o,t)=>active(o,t)?o.e-1e-6:-Infinity;
function bounds(o,t){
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
  else if(style!=='rip'||i%2)wall(edge+.02,land-.018,Math.min(y,z)-48,Math.min(y,z)+(style==='small'?19:39));
  start=land
 });
 deck(start,e,ys.at(-1),ys.at(-1),{style})
}
stones(-1,8,[1.375,2.125,3.25,4.125,5,5.75,6.5,7.25],[80,146,195,104,172,214,120,172,192],'rip');
change(8,'robot',114);
stones(8,15,[[8.375,.375],[9.5,.125],[10.125,.3125],[11.125,.125],[11.875,.125],[12.5,.375],[14,.25]],[95,206,181,258,220,191,307,343],'bot');
// UFO vaults up a staircase, then baits the claw high above the axle.
function saucer(a,e,y,notes,ys){
 change(a,'ufo',y+19);let left=a;
 for(let i=0;i<notes.length;i++){
  const q=notes[i];tap([q,a===142?(q===143.9375?.15625:q===142.875?.1875:.125):.1875]);
  deck(left,q+.115,y);wall(q+.177,q+.29,y-38,y+35);
  left=q+.31;y=ys[i]
 }
 deck(left,e,y)
}
saucer(15,20.64,100,[15.5,16.0625,16.875,17.5625,18.25,18.9375,20],[138,169,219,234,189,215,249]);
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
  if(t<a+.375||t>e-.25||!at(q+d-.125,t))continue;
  const w=mode==='wave'?.13:.105,m=v*.55,b=h-m*w/2,r=mode==='wave'?79:92;
  const jaw={slope:m,art:'jaw',focus:h};
  wall(t-w/2,t+w/2,b-r-890,b-r,jaw);
  wall(t-w/2,t+w/2,b+r+890,b+r,jaw);
  // The two wave runs use bent flumes and descending teeth. The
  // second ship flies underneath overhanging armour instead of claws.
  const lip=t+w/2;
  if(mode==='wave'||a===112){
   const high=a===112||a===30&&i%2===0;
   const sign=high?1:-1,len=a===30?.31:a===112?.235:.185;
   const tip=b+m*w+sign*r;
   const slope=high?(a===30?64:127):-407;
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
   if(mode==='swing'||a===137)notes.forEach((q,j)=>{
    if(Boolean(j%2)!==top)return;
    const l=Math.max(s,q+(a===137?.136:.225));
    const r=Math.min(s+len,(notes[j+1]??e)-(a===137?.018:.015));
    if(r<=l)return;
    if(l>left)deck(left,l,point(left),point(l),{style:'perch',top});
    const y=point(l),slope=(point(r)-y)/(r-l);
    wall(l,r,y+(top?1:-1)*42,y,{slope,art:'rotor'});
    left=r
   });
   if(left<s+len)deck(left,s+len,point(left),edge[i],{style:mode==='swing'?'perch':style,top})
  }
 }
 notes.forEach((q,i)=>{
  tap([q,q===141.8125?.3125:q>=131?.125:q===38.625||q===57.9375?.1875:q===38.9375||q===43.375?.21875:q===41.3125?.125:.15625]);
  const side=i%2?hi:lo,mid=q+(mode==='spider'?(a===131?.11:.13):a===137?.176:mode==='swing'?.425:.272);
  const j=Math.min(side.length-2,Math.floor((mid-a)/len)),m=(side[j+1]-side[j])/len;
  const w=a>=131?.044:mode==='spider'?.061:.068,b=side[j]+m*(mid-w/2-a-len*j);
  if(style==='bind'&&i%3===0){
   const lock=q-.16,bit=1<<cuts.filter(o=>o.type===2).length;
   const o=wall(mid-w/2,mid+w/2,0,0,{art:'press',gravity:true,lock,base:lo[j],high:hi[j],bit});
   attack(2,mid-.08,mid,b,{o})
  }else{
   wall(mid-w/2,Math.min(e-.04,mid+w/2),b,b+(i%2?-1:1)*(mode==='spider'?91:a===137?22:55),{slope:m,art:'fin'});
   if(style==='wire'&&i%3===1||style==='iris'&&i%4===2)attack(a<46?1:4,mid-.09,mid,b)
  }
 })
}
rails(38,46,'spider',[38.625,38.9375,39.5,39.75,40.25,40.6875,41,41.3125,41.625,42.5,42.8125,43.375,43.9375,44.25,44.625,45.25],[65,174,91,52,126,170,83,128,90],[355,413,315,384,456,374,285,422,353],'wire');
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
const twins=[54.5,55.125,55.5,56.25,56.625,57.125,57.9375,58.25,58.75,59.0625,59.75,60.5625,60.8125,61.125,61.875,62.375];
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
rails(85,92,'spider',[85.1875,85.625,86,86.6875,87.25,87.875,88.125,88.875,89.25,89.875,90.25,91.125,91.375],[95,195,112,145,58,148,88,44],[452,395,320,432,356,375,420,349],'bind');
gate(86,'mirror',290);gate(91,'mirrorOff',299);
gate(92,'mini',70,{center:true});change(92,'cube',112);
stones(92,96.625,[92.3125,92.9375,93.6875,94.5,95.3125,96],[100,128,163,80,126,160,105],'small');
tap(96.75);deck(96.625,98,105);
const breast=wall(96.94,97.075,104,159,{art:'press'});
attack(2,96.875,97,105,{o:breast});seal(97,217,'cube');
wall(97.5,98.125,0,750,{need:3,art:'gate'});
gate(98,'big',70,{center:true});
flight(98,105,444,'ship',[[98.25,.75],[99.625,.375],[100.5,.375],[101.625,.625],[102.625,.25],[103.625,.625],[104.625,.25]]);
change(105,'robot',119);
stones(105,112,[[105.5,.125],[106.125,.375],[107.125,.125],[107.875,.375],[109,.3125],[110.25,.125],[110.875,.3125]],[100,72,181,158,260,166,143,220],'shell');
flight(112,119,288,'ship',[[112.375,.5],[113.4375,.3125],[114.125,.625],[115.375,.625],[116.25,.25],[117,.375],[117.875,.5],[118.625,.25]]);
flight(119,126,323,'wave',[[119.25,.625],[120,.4375],[121.125,.875],[122.6875,.3125],[123.5,.375],[124.125,.75],[125,.375]]);
change(126,'cube',91);
stones(126,131,[126.375,[127.1875,.3125],128.125,128.875,129.625,130.375],[72,159,48,132,184,107,178],'scale');
rails(131,137,'spider',[131.5,131.71875,131.9375,132.15625,132.375,132.59375,133.875,134.09375,134.3125,134.53125,134.75,134.96875,135.1875,135.90625,136.125,136.34375,136.5625,136.78125],[62,172,76,128,42,125,90],[338,413,289,322,374,446,329],'iris');
rails(137,142,'ball',[138,138.25,138.5,138.75,139,139.59375,140.8125,141.0625,141.3125,141.5625,141.8125],[75,112,95,53,119,84],[255,263,282,222,292,249],'iris');
saucer(142,146,124,[142.25,142.875,143.9375,144.5,145.0625,145.625],[178,197,139,176,220,255]);
change(146,'cube',120);deck(146,146.55,101);
tap(146.375,146.75,147.625);orb(146.75,244);
deck(147.125,147.77,259,259,{style:'scale'});
wall(146.625,147.04,50,189);wall(147.828,147.975,184,317);
seal(148.25,295,'cube');attack(4,148.25,148.25,295);
deck(148.065,148.375,276);
deck(148.375,149.1,276,190,{need:4,style:'dawn'});
deck(149.1,151,190,190,{need:4,style:'dawn'});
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
const gems=level.gems=[0,8,15,22,30,38,46,54,63,72,85,92,98,112,126,131,142,146].map(t=>({t,x:X(t)-.0001,cy:350}));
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
  const g=c.getContext('2d');g.translate(96,144);g.scale(1.5,1.5);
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
 const top=W<500?285:150,step=Math.min(146*SCALE,(H-top-51)/Math.max(1,count-1));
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
  if(at(a.time,t))spark('attack',X(q),o?.gravity?(player.locks&o.bit?o.high:o.base):y,'#ff5068',type)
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
 [1.6583,229],[2.4083,295],[3.5333,344],[4.4083,253],[5.2833,321],[6.0333,363],[6.7833,269],[7.5333,321],
 [8.6583,235],[9.7833,318],[10.4083,321],[11.4083,370],[12.1583,332],[12.7833,331],[14.2833,446],[15.7833,207],
 [16.3458,245],[17.1583,276],[17.8458,326],[18.5333,341],[19.2208,296],[20.2833,322],[22.6375,378],[23.7333,346],
 [24.8875,334],[25.6083,430],[26.8417,448],[27.9833,433],[28.9667,537],[29.6583,624],[31.1708,323],[32.1875,397],
 [33.2333,340],[34.0125,417],[35.4208,461],[36.3583,513],[37.3875,521],[38.8333,384],[39.1458,181],[39.7083,325],
 [39.9583,113],[40.4583,328],[40.8958,75],[41.2083,380],[41.5208,110],[41.8333,425],[42.7083,176],[43.0208,353],
 [43.5833,138],[44.1458,286],[44.4583,123],[44.8333,380],[46.7833,219],[48.4083,216],[50.4083,206],[52.2208,197],
 [53.6583,204],[54.7083,220],[55.3333,78],[56.4583,91],[56.8333,240],[57.3333,76],[58.4583,58],[58.9583,221],
 [59.2708,73],[60.7708,104],[61.0208,201],[61.3333,91],[62.5833,64],[63.7833,219],[65.6583,187],[67.2833,192],
 [69.0333,213],[70.6583,203],[72.7833,274],[73.4083,107],[73.9083,257],[74.2833,99],[74.7208,246],[75.5333,68],
 [76.1583,255],[76.6583,86],[77.2833,286],[77.6583,92],[78.0333,268],[78.4708,83],[79.6583,180],[80.2833,196],
 [80.9083,163],[82.1583,199],[82.7833,206],[83.4083,228],[84.0333,211],[84.6583,211],[85.3958,410],[85.8333,197],
 [86.2083,360],[86.8958,140],[87.4583,352],[88.0833,157],[88.3333,388],[89.0833,84],[89.4583,346],[90.0833,162],
 [90.4583,377],[91.3333,92],[91.5833,360],[92.5958,212],[93.2208,240],[93.9708,275],[94.7833,192],[95.5958,238],
 [96.2833,272],[98.7167,343],[99.8583,318],[100.7333,318],[102.0125,336],[102.7833,277],[104.0125,321],[104.7833,262],
 [105.7833,212],[106.4083,212],[107.4083,293],[108.1583,298],[109.2833,400],[110.5333,278],[111.1583,283],[112.6875,255],
 [113.6333,212],[114.5125,274],[115.7625,300],[116.4083,370],[117.2333,321],[118.1875,323],[118.7833,373],[119.6375,359],
 [120.275,460],[121.6708,465],[122.8833,423],[123.7333,384],[124.5917,477],[125.2333,579],[126.6583,221],[127.4708,308],
 [128.4083,197],[128.7833,295,1],[129.1583,281,2],[129.7833,380,1],[129.9083,333,2],[130.6583,429,1],[130.6583,256,2],[131.7083,372],
 [131.925,183],[132.1458,376],[132.3625,156],[132.5833,322],[132.8,114],[134.0833,307],[134.3,121],[134.5208,330],
 [134.7375,84],[134.9583,353],[135.175,76],[135.3958,384],[136.1125,140],[136.3333,388],[136.55,125],[136.7708,337],
 [136.9875,109],[138.2833,244],[138.5333,127],[138.7833,254],[139.0333,119],[139.2833,246],[139.875,77],[141.0958,265],
 [141.3458,132],[141.5958,244],[141.8458,114],[142.0958,143],[142.5333,231],[143.1583,285],[144.2208,304],[144.7833,296],
 [145.3458,287],[145.9083,327],[146.6583,250],[147.0333,408],[147.9083,408],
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
 ['#30092f','#ba2040','#ffa120','#ffcf77'],
 ['#102456','#1a6db1','#8beafa','#fff1b9']
];
const stroke=(p,c,w=2)=>poly(p,null,c,w);
function plate(i){
 const c=document.createElement('canvas'),g=c.getContext('2d');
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
 return c
}
function backdrop(t){
 const i=sceneIndex(t),a=scenes[i][0],mix=i?smooth21(a,a+.54,t):1;
 if(!views[i])views[i]=plate(i);
 ctx.save();
 if(mix<1){if(!views[i-1])views[i-1]=plate(i-1);ctx.drawImage(views[i-1],0,0)}
 ctx.globalAlpha=mix;ctx.drawImage(views[i],0,0);ctx.globalAlpha=1;
 const s=calm.matches?0:t;
 for(let j=0;j<25;j++){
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
function position(t){
 const portrait=W<H,s=calm.matches?0:t;
 const scale=Math.min(W/520,H/548)*(portrait?.80:.91);
 const zoom=1+.14*smooth21(126,131,t)+.21*smooth21(145,148,t);
 const raised=smooth21(37,38,t)-smooth21(45,46,t)+smooth21(71,72,t)-smooth21(91,92,t)+smooth21(130,131,t)-smooth21(142,143,t);
 return [W*((portrait?.506:.738)+.039*Math.sin(s*1.52)),portrait?Math.min(H*.278,Math.max(180,H*.23)):H*(.337-.104*raised+.03*Math.cos(s*1.96)),scale*zoom*(portrait?1:1-.24*raised)]
}
const light=['#ffcc61','#6af8ff','#ff87f3','#b09bff','#ff855e','#84ffff'];
function sentinel(t,warn){
 const [x,y,z]=position(t),phase=sceneIndex(t),s=calm.matches?0:t;
 const hit=t-(player.struck??-10),stun=calm.matches?0:Math.max(0,1-Math.abs(hit-.26)/.21);
 const n=player.damage-(hit<.125?1:0),kind=warn?.type;
 const ready=warn?smooth21(warn.warn,warn.time-.14,t):0;
 const open=n===4?smooth21(148.375,149.32,t):0;
 const lit=light[phase],dark='#081336',bone=stun>.45?'#fff0a5':'#f3f4ff',shade=['#7672b1','#337ea9','#a557a7','#6258ae','#af4863','#277897'][phase];
 ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.lineJoin='round';
 if(t>=46&&t<72.6){
  // Each completed pair removes one arc of the prison shield.
  ctx.save();ctx.rotate(s*.38);
  for(let j=0;j<14;j++){
   ctx.rotate(Math.PI/7);
   if(j*2<player.power)continue;
   stroke([123,-24,128,0,123,24],j%2?pink:blue,5)
  }
  ctx.restore()
 }
 ctx.translate(stun*17,-stun*21);
 const disk=(a,b,r,f,e,w)=>circle(a,b,r,f,e,w);
 // Crown of twelve shutters inherited from the final iris of stage 40.
 ctx.save();ctx.rotate(s*.16);
 for(let j=0;j<12;j++){
  ctx.rotate(Math.PI/6);ctx.save();
  const d=92+open*750+smooth21(0,2,t)*13+(kind===4?ready*36:0);
  ctx.translate(d,0);
  if(n<3||j%3===1||n===4){
   poly([0,0,21,-17,51,-11,36,5,8,12],dark,brass,2);
   poly([6,0,24,-12,41,-10,22,-5],lit);
   if(t<2)poly([28,1,36,-11,920,-36,920,40,72,20],dark,brass+'88')
  }
  ctx.restore()
 }
 ctx.restore();
 // Shoulder, floating elbow, telescoping forearm and two opposed talons.
 for(let j=0;j<4;j++){
  if(j<n||n>=3&&j===3)continue;
  const side=j%2?1:-1,up=j<2?1:-1;
  ctx.save();ctx.scale(side,up);
  const reach=kind===0&&j===0?ready*48:kind===1?ready*27:0;
  ctx.rotate(.065*Math.sin(s*3+j)+(kind===2?.31*ready:0));
  ctx.translate(79+reach*.48,27+14*Math.sin(s*2+j));
  poly([-20,-13,29,-18,68,10,55,27,2,14],dark,brass,3);
  poly([2,-11,29,-14,57,6,31,3],bone);
  disk(7,0,17,dark,shade,5);disk(7,0,8,lit);
  ctx.translate(61,19);ctx.rotate(.39+.21*Math.sin(s*2+j)+(kind===1?-.68*ready:kind===3?.44*ready:0));
  disk(0,0,21,dark,brass,3);disk(0,0,11,shade,lit,3);
  ctx.translate(reach*.46,0);
  poly([13,-20,49,-28,78,-12,63,18,22,22,5,8],bone,dark,4);
  poly([13,6,51,-3,71,-11,60,14,23,19],shade);
  poly([26,-14,48,-21,63,-14,40,-9],dark);
  stroke([24,6,53,0],brass,4);
  for(let d of [-1,1]){
   ctx.save();ctx.translate(60,d*11);ctx.scale(1,d);ctx.rotate(.08+.17*Math.sin(s*3+j)-ready*.39);
   poly([-7,2,12,15,42,9,55,-6,36,0,18,-7],dark,brass,2.6);
   poly([0,1,14,11,34,8,13,5],bone);ctx.restore()
  }
  ctx.restore()
 }
 ctx.globalAlpha=1-open;
 disk(0,0,89,dark,brass,4);disk(0,0,78,shade,lit,3);
 ctx.save();ctx.rotate(-s*.46);
 ctx.setLineDash([9,8]);disk(0,0,70,null,brass,4);ctx.restore();
 for(const d of [-1,1]){
  ctx.save();ctx.scale(d,1);ctx.translate((n>=3?27:0)+open*210,open*-92);
  ctx.rotate(n>=3?.29:0);
  poly([1,-62,14,-104,38,-78,95,-92,78,-36,53,-13],bone,dark,4);
  poly([17,-61,37,-74,86,-85,59,-52,51,-26],shade);
  poly([10,-61,31,-53,63,-57,43,-43],brass);
  if(n<2||d===1){
   poly([18,68,72,19,92,29,69,72,21,105],bone,dark,4);
   poly([28,86,80,34,62,72],shade)
  }
  if(n>=1&&d<0||n>=2)stroke([47,-79,47,-64,60,-67,46,-45,66,-54],dark,5);
  ctx.restore()
 }
 disk(0,0,58,dark,brass,3);
 ctx.save();ctx.scale(1,Math.max(.04,1-.32*ready-.78*stun-.2*(n===2)-open));
 const eye=ctx.createRadialGradient(0,0,12,0,0,53);
 eye.addColorStop(0,'#fff');eye.addColorStop(.6,lit);eye.addColorStop(1,shade);
 disk(0,0,53,eye,bone,3);
 const [tx,ty]=warn?target(warn):[SX(player.x),SY(player.y)];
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
 if(id===4)return;
 const k=calm.matches?1:smooth21(0,id===1?.11:.65,h);
 ctx.save();
 if(id===1){
  if(k>=1){ctx.restore();return}
  const l=SX(X(20.86)),r=SX(X(22)),b=SY(267),q=SY(418);
  ctx.translate(x-118*z+(l-x+118*z)*k,y+46*z+(b-y-46*z)*k);
  ctx.rotate(Math.atan2(q-b,r-l)*k);
  ctx.scale((.39+.61*k)*Math.hypot(r-l,q-b)/300,.8)
 }else{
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
 const k=player.damage===4?smooth21(148.25,149.32,t):0;
 const r=Math.hypot(W,H);
 ctx.save();ctx.translate(x,y);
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

function drawFight(t){
 const warn=schedule[t|0].filter(a=>t>=a.warn&&t<a.time);
 const [x,y,z]=position(t);
 releaseSky(t,x,y);
 for(const a of warn){
  const [u,v]=target(a),k=smooth21(a.warn,a.time,t),c=a.o?.gravity&&t>=a.o.lock?'#ff4566':'#ffcf86';
  ctx.save();ctx.setLineDash([6,6]);stroke([x,y,u,v],c+'be',1.6);ctx.restore();
  telegraph(a,t,u,v,k);
  circle(u,v,13+(1-k)*15,null,c,2);
  if(a.jaw)for(let d of [-1,1]){
   const b=v+d*(47+25*(1-k));
   stroke([u-8,b,u,b-8*d,u+8,b],c,3)
  }
 }
 sentinel(t,warn[0]);
 rupture(t,x,y,z);
 if(player.struck){
  const h=t-player.struck,final=player.damage===4;
  if(h>=0&&h<.23){
   const k=Math.min(1,h*8),px=SX(player.x),py=SY(player.y);
   stroke([px,py,x,y],brass,6);stroke([px,py,x,y],'white',2);
   circle(px+(x-px)*k,py+(y-py)*k,7,'white')
  }
  if(h>.125&&h<(final?1.4:.8)){
   const k=(h-.125)/(final?1.255:.675),r=final?Math.hypot(W,H)*.68:142;
   ctx.save();ctx.globalAlpha=1-k;
   if(final&&!calm.matches){
    const flash=ctx.createRadialGradient(x,y,0,x,y,185+k*210);
    flash.addColorStop(0,'#fffffa');flash.addColorStop(.18,'#ffdc68db');flash.addColorStop(.47,'#79f3ff75');flash.addColorStop(1,'#ffffff00');
    ctx.fillStyle=flash;ctx.fillRect(0,0,W,H);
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
    for(let j=0;j<(final?76:21);j++){
     const ang=j*2.399963,d=(.23+j*.61803%1)*k*r;
     const b=x+Math.cos(ang)*d,c=y+Math.sin(ang)*d;
     poly([b,c,b-10*Math.cos(ang-.65),c-10*Math.sin(ang-.65),b-24*Math.cos(ang),c-24*Math.sin(ang)],j%2?'#fff8d9':brass)
    }
   }
   ctx.restore()
  }
 }
}
level.underlay=t=>{ctx.save();if(player.mirror){ctx.translate(W,0);ctx.scale(-1,1)}drawFight(t);ctx.restore()};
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
  if(kind==='arm'){
   poly([0,0,w,0,w-23,42,62,53,8,33],steel,brass,3);
   for(let j=28;j<w;j+=71)circle(j,22,14,steel,brass,4)
  }else if(kind==='scale'||kind==='shell'){
   poly([0,0,w,0,w*.82,d,w*.38,d*1.75,12,d],steel,brass,2);
   poly([3,4,w-8,4,w*.39,d*1.36],kind==='scale'?'#326798':'#944157');
   stroke([w*.16,10,w*.37,d,w*.68,10],brass)
  }else{
   poly([0,0,w,0,w-d*.52,d,d*.45,d],steel,'#060e28',3);
   poly([0,3,w,3,w-d,d*.5,d*.4,d*.5],col+'55');
   if(kind==='bot'||kind==='rip')poly([5,d,w-8,d,w*.65,d*2.5,w*.23,d*1.9],'#18214b',col+'88');
   for(let j=15;j<w-10;j+=32)stroke([j,d*.78,j+9,d*.52],brass,2)
  }
  stroke([0,0,w,0],col,4);stroke([0,-2,w,-2],'white',1.25);ctx.restore()
 }
 const col=o.need||o.style==='scale'?brass:blue;
 const clear=active(o,t);
 if(o.style==='arm'&&clear&&t<20.86)return;
 if(o.build&&!clear){
  if(t>o.build-1.125){
   const k=calm.matches?1:smooth21(o.build-1.125,o.build,t);
   const [x,y]=position(t);
   ctx.save();ctx.globalAlpha=.27+.62*k;
   ctx.translate((x-(a+b)/2)*(1-k),(y-SY(o.y))*(1-k));
   ctx.translate(a,SY(o.y));ctx.rotate((1-k)*1.36);ctx.translate(-a,-SY(o.y));
   slab(a,b,SY(o.y),SY(o.z),false,brass,true,o.style);
   ctx.restore()
  }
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
function routeArt(t){
 for(const o of track.haz){
  if(o.e<t-2||o.a>t+5||o.lane&&player.lane&&o.lane!==player.lane)continue;
  if(!o.art)continue;
  const x=SX(X(o.a)),w=SX(X(o.e))-x;
  if(x>W||x+w<0)continue;
  const [lo,hi]=bounds(o,o.gravity?t:o.a);
  if(!isFinite(lo)&&!o.gravity)continue;
  if(o.gravity&&t<o.lock)continue;
  const [b,h]=[lo,hi];
  if(!isFinite(b))continue;
  ctx.save();ctx.translate(x,SY(h));ctx.transform(1,-(o.slope||0)*(o.e-o.a)*SCALE/w,0,1,0,0);
  const d=(h-b)*SCALE;
  if(o.art==='jaw'||o.art==='bevel'){
   const lock=o.art==='bevel'?o.a-(o.a<112?.13:o.a<119?.105:.13):o.a;
   const k=smooth21(lock-.51,lock-.09,t);
   ctx.translate(0,(o.down?-1:1)*(1-k)*58)
  }
  const c=o.art==='gate'?'#a8235e':'#7b123e';
  poly([0,0,w,0,w,d,0,d],o.need?c+'75':c,'#ff6584',2);
  ctx.fillStyle=o.need?'#ff356252':'#ff3562';ctx.fillRect(3,3,w-6,d-6);
  const tip=o.down?d:0;
  for(let j=6;j<d-4;j+=o.need?34:14)stroke([2,j,w*.5,j+4,w-2,j],'#6b1044',3);
  stroke([0,tip,w,tip],'#fff9dc',3);
  if(o.art==='rotor'){
   for(let j=12;j<w-4;j+=27)circle(j,d/2,Math.min(d*.38,10),steel,brass,2)
  }
  if(o.art==='jaw'){
   ctx.save();ctx.translate(0,tip);ctx.scale(1,o.down?-1:1);
   const h=o.a<30?52:o.a<38?27:o.a<105?76:o.a<119?39:56;
   poly([0,1,w,1,w,h,0,h],'#581c49','#ff7390');
   if(o.a<30){
    circle(w/2,h/2,w*.41,'#340d40','#ffbeab',2);
    circle(w/2,h/2,w*.18,'#ff567a')
   }else if(o.a<38){
    poly([1,2,w/2,h-3,w-1,2],'#ff5a84','white')
   }else{
    for(let j=0;j<3;j++)poly([1,j*h/3+2,w-1,j*h/3+2,w/2,(j+1)*h/3],'#fd5d87',brass,1.5)
   }
   ctx.restore()
  }
  if(o.art==='gate')stroke([1,0,w-2,d,1,d,w-2,0],'#ffdeaa',2);
  ctx.restore()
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
 ctx.save();if(player.mirror){ctx.translate(W,0);ctx.scale(-1,1)}
 const y=H-21,x=W/2;
 const current=schedule[t|0].find(a=>t>=a.warn&&t<a.time);
 const next=strikes[player.damage],prompt=next&&next.q-t<2.4;
 const label=prompt?['引到固定架','換面切斷電線','跳開壓碎護甲','踩中核心'][player.damage]:
 player.damage===4?'天空展開！':current?['道路回收','巨臂合攏','重力拘束','替分身供電','核心重組'][current.type]:scenes[sceneIndex(t)][1];
 roundRect(x-105,y-15,210,30,15);ctx.fillStyle='#091332e8';ctx.fill();
 for(let j=0;j<4;j++)circle(x-87+j*18,y,6,j<player.damage?steel:brass,brass,1.6);
 ctx.fillStyle=prompt?brass:'white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px sans-serif';ctx.fillText(label,x+37,y);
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
 if(b)tone(midiHz(root+36+lead[b[1]%16]),when+b[0]-t,.092,'sine',.083)
}

