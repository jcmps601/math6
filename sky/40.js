'use strict';
const duration=90,victory='過關！你跳進核心了。零號睜開了眼睛……';
const intro='天空要收起來了！白金路會退走，往藍色虛線跳。亮起白邊就能踩！';
const scenes=[[0,'拆雲碼頭'],[8,'磁浮吊車'],[14,'蝶翼桁架'],[20,'收帆港'],[26,'對摺雙城'],[32,'倒流瀑布'],[38,'雲頂岔站'],[45,'稜彩切面'],[51,'迴旋吊索'],[57,'氣泡倉'],[63,'鏡中琴鍵'],[69,'倒懸船塢'],[75,'環城歸位'],[81,'星圖裂口'],[85,'最後一片天']];
const tempo=scenes.map(([t],i)=>[t,[1,1.24,1.3,1.1,.92,1.18,1,.96,1.23,1.09,1.14,1.29,1.32,1.05,.98][i]]);
const spawn={mode:'cube',y:109,lane:0};
level.linked=level.landingFX=level.customHazards=true;
level.twinCeiling=570;
level.finishFX=()=>burst(player.x,player.y,'#fff2a1',46,365);
level.coast=(p,on,h)=>p.vy+((on?420:-365)*p.gdir-p.vy)*(1-Math.exp(-h*12));
function camera(snap){
 SCALE=Math.min(H/745,W/970);camX=player.x-viewW()*(W<500?.1:.235);
 const y=(player.dual?360:player.y*.52+166)-viewH()*.43;
 camY=snap?y:camY+(y-camY)*dt*8
}
function change(t,mode,y,flip=false){
 gate(t,mode,330);warp(t,515,y);level.portals.at(-2).flip=flip
}
// Each bay carries its own docking and withdrawal times. The preview is
// non-solid. A latch belongs to the player so a checkpoint restores it too.
const bays=[];
function dock(a,e,y,at=0,top=false,z=y,lane=0){
 (top?roof:bed)(a,e,y,z);
 const o=track.beds.at(-1);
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
 if(t>=38.875&&t-dt<38.875)player.lane=player.y>300?1:2;
 if(player.mode==='ball'&&!player.grounded)player.vy-=player.gdir*(t<14?4700:1750)*dt;
 if(player.dual){player.twin.y=720-player.y;player.twin.rot=-player.rot}
 for(const o of bays){
  if(t<o.at||t-dt>=o.at-1e-7||o.lane&&o.lane!==player.lane)continue;
  player.arrivals=[...(player.arrivals||[]),o.id];
  const x=X(o.a),y=o.y;
  burst(x,y,'#bcffff',12,175);rings.push({x,y,r:21,max:.27,life:.27,color:'#fff5ae'});sfx.dock(o.kind==='vault')
 }
};
function block(t,w,base,extent,lane=0,twin=false){
 const art=1+scenes.findLastIndex(([a])=>a<=t);
 hit(t-w/2,t+w/2,Math.min(base,base+extent),Math.max(base,base+extent),{down:extent<0,art,lane,twin})
}
// Long white spans physically withdraw before their far edge is reached.
function retract(a,off,y){
 const o=dock(a,off+.24,y);o.off=off
}
// Opening: leave each gold span as it retracts. Catch a roof garden twice.
retract(0,1,90);dock(1.27,1.9,157,.875);dock(2.17,2.72,82,1.625);
dock(3.26,3.9,281,2.875);dock(4.2,4.75,356,3.875);
dock(5.05,5.725,271,4.75);dock(6.21,6.87,465,5.875);
dock(7.25,7.999,345,6.875);
tap([0.875,0.1875],[1.75,0.1875],[2.625,0.125],[2.875,0.1875],[3.75,0.1875],[4.625,0.1875],[5.625,0.125],[5.875,0.1875],[6.75,0.1875],[7.625,0.125]);
orb(2.875,222);orb(5.875,410,'pink');
// Magnetic rail: the braking magnet pulls the ball onto each alternating shoe.
change(8,'ball',169);
const magnet=[8.375,9,9.5,10.25,10.8125,11.375,12.25,12.75,13.4375];
tap([8.375,0.25],[9,0.1875],[9.5,0.375],[10.25,0.125],[10.8125,0.1875],[11.375,0.3125],[12.25,0.125],[12.75,0.25],[13.4375,0.1875]);
function shoes(start,end,notes,ys){
 for(let i=0;i<ys.length;i++){
  const a=i?notes[i-1]+.19:start,b=notes[i]??end-.126;
  dock(a,b+.125,ys[i],i?notes[i-1]-.125:0,!!(i%2));
  if(i)block(a+.135,.065,ys[i-1],i%2?60:-60)
 }
}
shoes(8,14,magnet,[150,460,204,497,230,536,168,428,133,486]);
function web(a,e,notes,ys,shape){
 tap(...notes);
 for(let i=0;i<=notes.length;i++){
  const t=notes[i-1]?.[0]??a,u=notes[i]?.[0]??e,top=!!(i%2),v=ys[i];
  dock(i?t-.082:a,i===notes.length?e-.001:u+.082,v,i&&shape(i)?t-.375:0,top);
  if(i&&u-t>=.18)block((t+u)/2,Math.max(.033,u-t-.208),ys[i-1],top?99:-99)
 }
}
change(14,'spider',127);
web(14,20,[[14.375,0.075],[14.6875,0.075],[15.1875,0.075],[15.5,0.075],[16,0.075],[16.25,0.075],[16.8125,0.075],[17,0.075],[17.625,0.075],[18.0625,0.075],[18.5,0.075],[18.6875,0.075],[19.3125,0.075],[19.625,0.075],[19.875,0.075]],
 [108,536,175,480,230,442,185,532,115,620,86,563,152,516,220,458],i=>i%3===1);
change(20,'ship',367);
tap([20.25,0.5],[21,0.125],[21.375,0.625],[22.375,0.25],[22.875,0.375],[23.5,0.125],[23.875,0.75],[25,0.375],[25.75,0.1875]);
warp(23.375,260,235);
// Two cities interleave. Every second obstacle belongs to the other runner.
change(26,'cube',169);gate(26,'dual',438);
const duet=[26.25,27.125,28,28.875,29.75,30.375,31.25];
tap([26.25,0.1875],[27.125,0.125],[28,0.1875],[28.875,0.1875],[29.75,0.1875],[30.375,0.125],[31.25,0.1875]);
for(const [i,y] of [150,173,148,167,150,182,152,178].entries()){
 const a=i?duet[i-1]+.385:26,e=i===7?31.999:duet[i]+.115;
 dock(a,e,y,i&&i%2?duet[i-1]-.125:0);
 dock(a,e,720-y,i&&!(i%2)?duet[i-1]-.125:0,true);
 if(i<7)block(duet[i]+.25,.115,i%2?720-y:y,i%2?-63:63,0,!!(i%2))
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
  dock(i?notes[i-1][0]+.29:38.89,t+.12,ys[i],i?notes[i-1][0]:38.875,false,ys[i],lane);
  block(t+.242,.075,ys[i]-22,d>.2?77:52,lane)
 }
 dock(notes.at(-1)[0]+.29,44.999,ys.at(-1),0,false,ys.at(-1),lane)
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
gate(63,'mini',140,{center:true});change(63,'spider',165);
gate(64.375,'mirror',316);gate(68.625,'mirrorOff',333);
web(63,69,[[63.25,0.075],[63.8125,0.075],[64.25,0.075],[64.4375,0.075],[65.3125,0.075],[65.5625,0.075],[65.75,0.075],[65.9375,0.075],[66.75,0.075],[67,0.075],[67.25,0.075],[67.5,0.075],[68.125,0.075],[68.3125,0.075],[68.5,0.075],[68.6875,0.075],[68.875,0.1875]],
 [153,429,88,494,156,561,218,630,264,578,192,519,126,447,57,392,125,463],i=>i%4===2);
gate(69,'big',141,{center:true});change(69,'ship',535,true);
tap([69.25,0.75],[70.375,0.125],[70.75,0.375],[71.375,0.25],[72,0.5],[72.875,0.125],[73.25,0.625],[74.125,0.25],[74.625,0.25]);
warp(71.875,480,182);warp(73.125,284,539);level.portals.at(-2).flip=true;
change(75,'ball',126);
const roll=[75.375,75.875,76.375,77.125,77.75];
tap([75.375,0.125],[75.875,0.075],[76.375,0.3125],[77.125,0.125],[77.75,0.25]);shoes(75,78,roll,[107,428,194,544,119,487]);
change(78,'spider',101);
web(78,81,[[78.25,0.075],[78.8125,0.075],[79,0.075],[79.1875,0.075],[79.6875,0.075],[80,0.075],[80.5,0.075],[80.6875,0.075],[80.875,0.075]],[82,607,139,544,195,485,236,423,151,522],i=>i%2);
change(81,'wave',435,true);
tap([81.25,0.375],[81.75,0.1875],[82,0.5625],[82.875,0.125],[83.375,0.25],[83.875,0.125],[84.125,0.375],[84.625,0.25]);
change(85,'cube',142);
retract(85,85.5,123);dock(85.83,86.25,193,85.25);
dock(86.89,87.5,394,86.5);dock(87.83,88.375,303,87.25);
dock(88.72,89.125,359,88);dock(89.7,90.8,562,89.375);
level.pads.push({x:X(86.125)+16,y:193,power:860,dir:1,cool:0});
tap([85.375,0.1875],[86.5,0.1875],[87.375,0.125],[88.25,0.1875],[89,0.1875],[89.375,0.1875]);
orb(86.5,337);orb(89.375,503);
level.flagY=562;
const lower=[...keys.filter(k=>k[0]<38),...lowerStart,...keys.filter(k=>k[0]>=45)];
// Only the first beat after a restart can run slower.
level.restartRates=[1,0.875,0.875,0.875,0.75,0.8,0.875,0.7,0.875,1,0.875,0.75,1,0.8,1];
const gems=level.gems=[0,6.3125,13.875,18.8125,25.375,31.8375,36.0125,46.275,52.5,56.8375,61.625,70,74.875,79.2625,85.9].map((t)=>({t,x:X(t)-.0001,cy:675})),gemY=gems.map(g=>g.cy),speedY={};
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
block(21.85,0.069,302,126);
block(23.675,0.069,409,-126);
block(23.975,0.069,387,-126);
block(32.1875,0.069,274,-126);
block(48.3375,0.069,592,-126);
block(49.9125,0.069,623,-126);
block(50.3375,0.069,301,126);
block(53.2375,0.069,723,-126);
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
block(51.375,0.103,1,94);
block(51.625,0.103,955,-558);
block(51.875,0.103,955,-431);
block(52.125,0.103,127,94);
block(52.375,0.103,1,94);
block(52.625,0.103,955,-558);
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
block(72.875,0.103,471,-135);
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
,[8.25,169],[8.75,441],[9.25,239],[9.75,425],[10.25,478],[10.75,249],[11.25,517]
,[11.75,187],[12.25,187],[12.75,409],[13.25,152],[13.75,433],[14.25,127],[14.75,194]
,[15.25,461],[15.75,249],[16.25,423],[16.75,204],[17.25,134],[17.75,601],[18.25,105]
,[18.75,171],[19.25,171],[19.75,239],[20.25,304],[20.75,452],[21.25,420],[21.75,480]
,[22.25,553],[22.75,557],[23.25,619],[23.75,215],[24.25,275],[24.75,435],[25.25,403]
,[25.75,378],[26.25,169],[26.75,246],[27.25,277],[27.75,179],[28.25,293],[28.75,186]
,[29.25,309],[29.75,169],[30.25,246],[30.75,324],[31.25,171],[31.75,248],[32.25,116]
,[32.75,546],[33.25,408],[33.75,250],[34.25,446],[34.75,104],[35.25,242],[35.75,354]
,[36.25,80],[36.75,218],[37.25,375],[37.75,332],[38.25,119],[45.25,346],[45.75,471]
,[46.25,471],[46.75,440],[47.25,440],[47.75,440],[48.25,377],[48.75,502],[49.25,533]
,[49.75,471],[50.25,471],[50.75,533],[51.25,293],[51.75,326],[52.25,293],[52.75,326]
,[53.25,519],[53.75,459],[54.25,346],[54.75,252],[55.25,342],[55.75,252],[56.25,442]
,[56.75,283],[57.25,281],[57.75,201],[58.25,257],[58.75,304],[59.25,342],[59.75,463]
,[60.25,492],[60.75,576],[61.25,388],[61.75,527],[62.25,409],[62.75,437],[63.25,165]
,[63.75,417],[64.25,100],[64.75,168],[65.25,168],[65.75,230],[66.25,276],[66.75,276]
,[67.25,204],[67.75,138],[68.25,435],[68.75,137],[69.25,553],[69.75,401],[70.25,327]
,[70.75,411],[71.25,310],[71.75,296],[72.25,210],[72.75,282],[73.25,562],[73.75,409]
,[74.25,381],[74.75,368],[75.25,126],[75.75,409],[76.25,213],[76.75,505],[77.25,492]
,[77.75,138],[78.25,101],[78.75,588],[79.25,214],[79.75,466],[80.25,255],[80.75,170]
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
 const i=sceneIndex(t),[ink,mid,lit]=inks[i],u=calm.matches?0:t,r=Math.min(W,H);
 const g=ctx.createLinearGradient(0,0,W*.15,H);
 g.addColorStop(0,ink);g.addColorStop(.64,mid);g.addColorStop(1,ink);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();
 for(let j=1;j<68;j++){
  const x=W*((j*.618+10-u*.013)%1),y=H*(j*.373%1);
  ctx.fillStyle=j%6?'#ffffff77':lit;ctx.fillRect(x,y,j%6?1.6:4,1.6)
 }
 function band(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function line(p,c,w=2){poly(p,null,c,w)}
 function arc(x,y,d,c,w,start=0,end=6.284){
  ctx.beginPath();ctx.arc(x,y,d,start,end);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 function skyline(up,base,dy){
  for(let j=0;j<31;j++){
   const x=W*((j/31+6-u*.019)%1),w=W/29,h=r*(.04+dy*(j*.369%1)),y=base+up*h;
   band(x,base,w,up*h,ink);band(x,y,w*.74,up*3,lit+'88');
   if(j%3)band(x+w*.34,y,w*.1,-up*h*.58,mid)
  }
 }
 function sail(x,y,d,dir){
  poly([x,y,x+d*.28,y-dir*d*.85,x+d,y-dir*d*.26,x+d*.44,y+dir*d*.05],lit+'8a',lit,1);
  poly([x,y,x+d*.28,y-dir*d*.85,x+d*.45,y-dir*d*.26],ink+'d0');
  poly([x+d*.28,y-dir*d*.85,x+d,y-dir*d*.26,x+d*.45,y-dir*d*.26],mid)
 }
 switch(i){
 case 0:
  circle(W*.74,H*.32,r*.219,lit);arc(W*.74,H*.32,r*.265,lit,2);
  for(let j=0;j<8;j++){
   const x=W*((j*.153+4-u*.025)%1),y=H*(.22+.095*j);
   band(x-r*.14,y,r*.27,4,'#fff6cf88');band(x,y-6,r*.053,6,'#fff6cf88')
  }
  skyline(-1,H,.26);
  for(let j=0;j<4;j++)sail(W*(.04+.26*j),H*.92,r*(.48-.075*j),1);
  break;
 case 1:
  for(let j=0;j<6;j++){
   const x=W*(j+.4)/6,y=r*(.17+.24*(j*.432%1));
   band(x,0,5,y,lit+'70');band(x-14,0,9,y,ink);
   arc(x,y,r*.086,ink,16,0,Math.PI);arc(x,y,r*.086,lit,2,0,Math.PI);
   for(let k=0;k<3;k++)arc(x,y,r*(.126+k*.04),lit+'55',2,.44,2.7)
  }
  skyline(-1,H,.23);break;
 case 2:
  for(const s of [-1,1])for(let j=0;j<5;j++){
   const x=W*.64,y=H*.47,v=s*(j+1)*r*.115;
   poly([x,y,x+v*2,0,x+v*1.52,y*.74,x+v*1.91,H,x+v*.55,y*1.19],j%2?ink:mid,lit+'68',2)
  }break;
 case 3:
  for(let j=0;j<8;j++){
   const x=W*(1-(j+u*.18)%8/7),d=r*(.13+j*.064);
   sail(x,H*(.33+.35*(j%2)),d,j%2?1:-1)
  }break;
 case 4:
  skyline(1,0,.31);skyline(-1,H,.33);
  for(let j=0;j<9;j++){
   const x=W*j/8;
   line([x,0,W*.61,H*.51,x,H],lit+'55',j%3?2:6)
  }
  break;
 case 5:
  for(let j=0;j<23;j++){
   const x=W*(j+.23)/23,w=W*.027,y=H*((j*.347+20-u*.18)%1);
   band(x,0,w,H,j%3?mid+'55':ink+'88');band(x,y,w*.28,r*.27,lit+'85');
   band(x,y,w,3,lit)
  }break;
 case 6:
  for(let j=0;j<4;j++){
   const x=W*(.22*j+.13),y=H*(.53+.18*Math.cos(j*4)),d=r*(.09+.033*j);
   arc(x,y,d,ink,14,Math.PI,2*Math.PI);arc(x,y,d,lit,2,Math.PI,2*Math.PI);
   band(x-d,y,d*2,12,ink);band(x-d*.72,y,d*.22,H-y,ink+'83')
  }break;
 case 7:
  for(let j=0;j<11;j++){
   const x=W*j/10,y=H*(.2+.55*(j*.391%1));
   poly([x-r*.33,0,x,y,x+r*.14,H,x+r*.075,y],j%2?ink:lit+'3c',lit+'66',1)
  }break;
 case 8:
  for(let j=1;j<9;j++){
   const x=W*(j/8),y=H*(.25+.15*Math.sin(j+u));
   ctx.beginPath();ctx.moveTo(x-W*.3,0);ctx.quadraticCurveTo(x-W*.2,y*2,x,y);ctx.strokeStyle=lit+'99';ctx.lineWidth=j%2?2:5;ctx.stroke();
   circle(x,y,r*.052,ink,lit,2);arc(x,y,r*.028,mid,4)
  }break;
 case 9:
  for(let j=1;j<22;j++){
   const x=W*(j*.615%1),y=H*((j*.43+12-u*.048)%1),d=r*(.035+.174*(j*.457%1));
   circle(x,y,d,ink+'44',lit+'88',1.6);arc(x,y,d*.85,lit+'99',4,3.52,4.36)
  }break;
 case 10:
  ctx.translate(W*.36,H*.46);ctx.rotate(-.32);
  for(let j=-15;j<16;j++){
   const x=j*r*.107,y=r*(.08+.12*Math.sin(j*.58));
   for(let s of [-1,1]){
    band(x,s*y,r*.093,s*(H+W),ink+'ac');band(x,s*y,r*.093,s*5,lit+'8c')
   }
  }break;
 case 11:
  for(let j=0;j<7;j++){
   const x=W*(j+.5)/7,y=H*(.24+.32*(j*.388%1)),d=r*.079;
   poly([x-d,0,x-d,y-d,x,y,x+d,y-d,x+d,0],ink,lit+'60',3);
   band(x-4,y-d*2,8,d*1.4,lit+'99')
  }
  arc(W*.65,H+r,r*1.25,lit,5);break;
 case 12:{
  // Whole districts wind up like tape into a tiny golden spindle.
  const fold=calm.matches ? .5 : smooth21(75,81,t);
  ctx.translate(W*(.64+.14*fold),H*.46);ctx.rotate(u*.37);
  for(let j=0;j<33;j++){
   ctx.rotate(.41);const d=r*(.095+j*.025*(1-.81*fold)),w=d*.37;
   band(d,-w*.5,5,w,lit);band(d+5,-w*.5,w*(.3+j*.47%1),w*.77,ink);
   band(d+9,-w*.29,w*.34,3,mid)
  }
  circle(0,0,r*.073,lit);break}
 case 13:
  for(let j=0;j<17;j++){
   const x=W*(j*.615%1),y=H*(j*.347%1);
   line([x,y,W*.7,H*.36],lit+'48');sail(x,y,r*(.08+.15*(j%3)),j%2?1:-1)
  }break;
 case 14:{
  const open=calm.matches?Number(t>=87):smooth21(87,89.7,t),d=r*.31;
  ctx.translate(W*.68,H*.4);
  for(let j=0;j<12;j++){
   ctx.rotate(Math.PI/6);
   poly([d,0,d*1.42,-d*.21,W+H,-d*.36,W+H,d*.36,d*1.65,d*.23],ink,lit+'9c',2);
   band(d*1.11,-3,d*.75,6,lit)
  }
  circle(0,0,d,ink,lit,6);arc(0,0,d*.86,lit,2);
  ctx.scale(1,.045+.955*open);circle(0,0,d*.7,lit);circle(0,0,d*.47,'#db641f');
  circle(0,0,d*.36,ink);circle(-d*.16,-d*.21,d*.084,'white');break}
 }
 ctx.restore()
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

