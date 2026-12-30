'use strict';
// Local clearance: start, end, vertical relief, inset per side (seconds).
level.clearance=[
 [0,6.7,0,0.049],
 [12,14,24,0.04],
 [21,27,22,0.042],
 [31,32.25,0,0.04],
 [33,37,26,0.03],
 [37,44,28,0.03],
 [49.5,51.8,36,0.026],
 [52,62,67,0.033],
 [66,67,24,0.044],
 [71,79,79,0.035]
];

const duration=86,victory='你踩著自己的腳印，跳出了印刷廠！';
const intro='鏡像蜘蛛最後留在上面就印出高路，翻到下面就走低路。反重力波沿空白處滑行！';
const scenes=[[0,'試印室'],[7,'活字溪谷'],[14,'滾筒架'],[21,'翻版槽'],[27,'負片廊'],[33,'雙色分版'],[40,'裁紙風洞'],[47,'穿孔紙帶'],[53,'墨滴星港'],[60,'顛倒字模'],[66,'摺頁機'],[72,'噴墨瀑布'],[79,'最後一頁']];
const tempo=[[0,1],[7,1.2],[14,.8],[21,1.15],[27,1.3],[33,1.1],[40,1.25],[47,.85],[53,1.2],[60,.8],[66,1.15],[72,1.3],[79,1.1]];
const spawn={mode:'spider',y:129,lane:0,prints:0,high:0};
level.customHazards=level.landingFX=true;
level.finishFX=()=>burst(player.x,player.y,'#fff4be',54,440);
const scans=[];
function scan(t,y){
 const bit=1<<scans.length;
 scans.push({t,y,bit,dye:['#5dffff','#fff55c','#ff99fb','#a8ff4b'][scans.length%4]});return bit
}
sfx.stamp=()=>{if(soundOn&&AC){noise(AC.currentTime,.058,.093,'bandpass',2680);tone(960,AC.currentTime,.12,'triangle',.19,380)}};
level.interact=t=>{
 for(const s of scans){
  if(Math.abs(s.t-t)>dt/2)continue;
  player.prints|=s.bit;
  if(player.y>s.y)player.high|=s.bit;
  if(s.bit===split)player.lane=player.high&split?1:2;
  const x=X(s.t),y=player.y;
  burst(x,y,'#ffef80',15,260);rings.push({x,y,r:21,life:.32,max:.32,color:'#fff492'});sfx.stamp()
 }
};
const span=o=>o.bit&&!(player.prints&o.bit)||o.lane&&player.lane!==o.lane?-Infinity:o.e;
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a)+(player.high&o.bit?o.lift:0);
function plate(a,e,y,bit=0,lift=0,ceiling=false,lane=0,z=y){
 (ceiling?roof:bed)(a,e,y,z);
 Object.assign(track.beds[track.beds.length-1],{bit,lift,fold:1,lane})
}
function enter(t,mode,y,flip=false){
 gate(t,mode,315);warp(t,490,y);level.portals[level.portals.length-2].flip=flip
}
function block(t,y,z,w=.14,bit=0,shift=0,lane=0){
 let art=scenes.length-1;
 while(art>=0&&scenes[art][0]>t)art--;
 hit(t-w/2,t+w/2,Math.min(y,z),Math.max(y,z),{art:art+1,bit,shift,lane,down:y>z})
}
// A recorded side can become solid ink, or the open half of a stencil.
function stencil(t,bit,invert=false,w=.22){
 const a=invert?295:45;
 block(t,a,a+220,w,bit,invert?-250:250)
}
bed(-1,6.999,110);roof(0,6.999,450);
tap(0.75,1.3125,1.625,1.9375,2.25,3,3.875,4.5,[5.5625,0.125],5.875,6.5);
const proof=[scan(1,280),scan(2,280),scan(2.625,280)];
block(1.47,480,330,.045);block(1.78,110,250,.05);block(1,110,216,.29);block(2.09375,450,330,.07);block(2.625,110,230,.36);
stencil(3.375,proof[0]);stencil(4.125,proof[1]);stencil(5,proof[2],false,.54);
block(5.71875,110,234,.09);block(6.18,450,318,.29);block(6.75,110,235,.2);

enter(7,'cube',109);bed(7,7.65,90);
function pad(t,y,power,dir=1){level.pads.push({x:X(t)+16,y,power,dir,cool:0})}
pad(8.25,159,860);pad(11.25,465,860);
tap(7.5,9,9.375,10.5,12,12.375,13.5);
const type1=scan(7.75,170),type2=scan(8.875,265);
bed(7.85,8.38,159);plate(8.68,9.25,70,type1,148);
orb(9.375,356);plate(9.84,10.63,421,type2,-120);
plate(10.91,11.4,367,type1,98);plate(11.65,12.25,350,type2,125);
orb(12.375,490,'pink');plate(12.91,13.65,259,type1,131);
for(const [t,y] of [[7.75,135],[8.55,233],[9.75,406],[10.75,469],[11.55,510],[12.655,510],[13.75,453]])block(t,y-93,y);

enter(14,'robot',129);
const dieA=scan(14.75,227),dieB=scan(15.875,340);
for(const [k,d,y,b=0,l=0] of [[14.375,.375,110],[15.375,.125,234],[16,.375,43,dieA,144],[17,.25,292,dieB,-90],[17.875,.125,220,dieA,103],[18.625,.375,240],[19.625,.125,343],[20.5,.25,287]]){
 if(k===17)pad(k,292,850);else tap([k,d]);plate(Math.max(14,k-.49),k+.12,y,b,l);block(k+.24,y+l+33-104,y+l+33,.13);
 if(d===.125)block(k+.25,y+l+320,y+l+158,.25)
}
enter(21,'ball',129);// Only the receiving half of each roller remains solid.
for(const [i,t] of [21,21.25,22,23.375,24.125,25.625,26.375].entries()){
 const end=[21.37,22.13,23.5,24.25,25.75,26.5,26.99][i];
 (i%2?roof:bed)(t+(i?.19:0),end,i%2?450:110)
}
tap(21.25,22,23.375,24.125,25.625,26.375);
const rollA=scan(21.875,280),rollB=scan(22.5,280);
for(const [i,t] of [21.25,22,23.375,24.125,25.625,26.375].entries()){
 if(i<2)block(t+.485,i?450:110,i?320:230,.18);
 else stencil(t+.5,i%2?rollB:rollA,true,.125)
}
stencil(22.94,rollB,true,.39);stencil(25.125,rollB,true,.54);
enter(27,'spider',129);bed(27,30,110,177);roof(27,30,450,387);
bed(30,32.99,177,62);roof(30,32.99,387,541);
const negative=[scan(27.625,280),scan(28.5,280),scan(29.125,280),scan(29.5,280)];
tap(27.25,27.75,29,29.375,29.75,30.25,30.875,31.625,32.25);
for(const [i,t] of [27.5,28.375,29.1875,29.5625].entries())block(t,i%2?450:110,i%2?326:224,i===1?.87:.097);
gate(29.875,'mirror',280);
for(const [i,t] of [30,30.5,31.25,32].entries())stencil(t,negative[3-i],false,i>1?.31:.18);
block(32.44,110,230,.095);

enter(33,'cube',249);bed(33,33.69,230);
const split=scan(32.9875,292);gate(33,'mirrorOff',306);
block(33.43,440,390,.08,0,0,1);
tap(33.5,33.875,[35.0625,0.375],[35.75,0.125],[36.5,0.25],[36.875,0.125],[38,0.25],[38.875,0.25]);
for(const [t,y] of [[35.125,450],[39.625,546]]){
 level.pads.push({x:X(t)+16,get y(){return player.lane===1?y:-5000},power:860,dir:1,cool:0})
}
const low=[34.125,34.875,35.625,36.5,37.25,38.125,39,39.8125];
for(const [lane,steps] of [[1,[[34.25,35.24,450],[35.49,35.88,509],[36.16,36.63,412],[37.27,38.13,583],[38.43,39,488],[39.24,39.76,546]]],[2,[[33.84,34.25,82],[34.5,35,153],[35.3,35.75,97],[36.02,36.63,168],[36.9,37.38,101],[37.72,38.25,53],[38.55,39.13,121],[39.41,39.88,70]]]]){
 for(const [a,e,y] of steps){plate(a,e,y,split,0,false,lane);block(e+.13,y-50,y+53,.14,0,0,lane)}
}
for(const [t,y] of [[33.875,375],[36.875,545]]){orb(t,y);level.orbs[level.orbs.length-1].lane=1}


enter(40,'wave',463);
tap([40.25,0.25],[40.625,0.1875],[40.9375,0.125],[41.6875,0.25],[42.1875,0.125],[42.5625,0.125],[42.875,0.125],[43.125,0.125],[43.625,0.25],[44,0.125],[44.375,0.125],[45.375,0.125],[45.6875,0.125],[46.1875,0.25],[46.5625,0.125]);
const cut=scan(40.75,360),cutB=scan(41.75,400);
warp(43.5,450,667);
enter(47,'spider',123);gate(47.125,'mini',220,{center:true});
const strip=scan(47.5,260),stripB=scan(48,260);
const cuts=[47.25,47.75,48.25,48.625,48.875,49.375,50.5,51.125,52.625];
tap(...cuts);
for(let i=-1;i<cuts.length;i++){
 const k=cuts[i]??47,e=cuts[i+1]??53,up=i%2===0;
 const y=up?455+(i%3)*57:104+((i+1)%4)*24;
 plate(Math.max(47,k-(k===48.625?.115:.15)),Math.min(52.999,e+(e===48.875?.115:.15)),y,i<2||k===48.625?0:up?strip:stripB,up?55:-42,up);
 if(i>=0)block((k+e)/2,up?40:580,up?259:323,e-k-.29)
}
gate(53,'big',320,{center:true});
enter(53,'ship',260);

tap([53.125,0.533333],[53.75,0.25],[54.25,0.125],[54.625,0.170833],[54.875,0.458333],[55.75,0.279167],[56.25,0.308333],[56.75,0.283333],[57.125,0.4375],[57.75,0.195833],[58.375,0.325],[58.875,0.358333],[59.6875,0.233333]);
const port=scan(54,370),portB=scan(55.75,465);
warp(56.625,410,585);level.portals[level.portals.length-2].flip=true;
enter(60,'robot',580,true);
const slug=scan(60.75,470),slugB=scan(61.625,300);
for(const [k,d,y,b=0,l=0] of [[60.375,.375,599],[61.375,.125,473],[62.125,.25,534,slug,-110],[63,.375,600,slugB,-122],[64,.125,372],[64.875,.375,429],[65.75,.125,318]]){
 if(k===64)pad(k,372,723,-1);else tap([k,d]);plate(Math.max(60,k-.51),Math.min(k+.12,65.999),y,b,l,true);block(k+.23,y+68,y-35);
 if(d===.125&&k<65)block(k+.25,y-340,y-161,.29)
}
gate(62.375,'mirror',324);gate(65.5,'mirrorOff',382);
enter(66,'ball',129);bed(66,69,110);roof(66,69,450);
tap(66.25,67.125,68.25);
const foldA=scan(66.875,280),foldB=scan(67.625,280);
block(66.75,110,218,.25);block(67.625,450,340,.15);stencil(68,foldB,true,.22);stencil(68.875,foldA,true,.13);
enter(69,'spider',129);gate(69.125,'mini',394,{center:true});
plate(69,71.999,110,foldB,62);plate(69,71.999,525,foldA,-75,true);
tap(69.375,70.625,71.5);
for(const [i,t] of [70,71.0625,71.75].entries())stencil(t,i%2?foldB:foldA,true,[.85,.56,.21][i]);
gate(72,'big',306,{center:true});
enter(72,'ship',335);gate(72.125,'flip',214);
tap([72.25,0.170833],[72.5,0.2125],[72.9375,0.2625],[73.375,0.095833],[73.625,0.308333],[74.25,0.125],[74.5,0.408333],[75.3125,0.25],[75.75,0.375],[76.25,.3125],[77.125,.375],[78,.25],[78.625,.125]);
const jet=scan(73,364),jetB=scan(73.75,217);
warp(74.375,136,441);level.portals[level.portals.length-2].flip=true;
gate(75.625,'wave',285);
enter(79,'cube',109);bed(79,79.63,90);
tap(79.5,80.25,81.125,81.5,82.5,83.25,83.625,84.625,85);
const lastA=scan(79.75,165),lastB=scan(81,274),lastC=scan(81.875,310);
bed(79.9,80.38,153);bed(80.71,81.25,82);
orb(81.5,218);orb(83.625,459,'pink');orb(85,591);
plate(81.92,82.625,112,lastA,173);plate(82.9,83.38,345,lastB,-112);
plate(84.06,84.75,309,lastC,160);plate(85.42,87,410,lastA,244);
for(const [t,y] of [[79.75,145],[80.5,207],[81.37,139],[81.75,267],[82.75,331],[83.5,417],[83.87,494],[84.875,535],[85.25,645]])block(t,y-120,y);
block(79.46,269,178,.042);
level.flagY=654;
for(const [t,y] of [
 [0.25,129],[0.75,129],[1.25,431],[1.75,431],[2.25,129],[2.75,431],[3.25,129],
 [3.75,129],[4.25,431],[4.75,129],[5.25,129],[5.75,431],[6.25,129],[6.75,431],
 [7.25,109],[7.75,235],[8.75,255],[9.25,363],[9.75,531],[10.25,440],[10.75,566],
 [11.75,561],[12.25,495],[12.75,582],[13.25,409],[13.75,535],[14.25,129],[14.75,278],
 [15.25,253],[15.75,333],[16.25,315],[16.75,311],[17.75,342],[18.25,422],[18.75,319],
 [19.25,381],[19.75,422],[20.25,306],[20.75,415],[21.25,129],[21.75,431],[22.25,345],
 [22.75,129],[23.25,129],[23.75,324],[24.25,410],[24.75,129],[25.25,129],[25.75,150],
 [26.25,431],[26.75,236],[27.25,135],[27.75,415],[28.25,157],[28.75,168],[29.25,384],
 [30.25,381],[30.75,167],[31.25,432],[31.75,129],[32.25,109],[32.75,510],[40.25,382],
 [40.75,463],[41.25,422],[41.75,300],[42.25,300],[42.75,260],[43.25,260],[43.75,667],
 [44.25,667],[44.75,586],[45.25,423],[45.75,382],[46.25,301],[46.75,341],[47.75,443],
 [48.25,164],[48.75,116],[49.25,555],[49.75,164],[50.25,164],[50.75,498],[51.25,116],
 [51.75,116],[52.25,116],[52.75,612],[53.25,250],[53.75,395],[54.25,436],[54.75,369],
 [55.25,452],[55.75,410],[56.25,405],[57.25,541],[57.75,429],[58.25,461],[58.75,491],
 [59.25,419],[59.75,531],[60.25,580],[60.75,431],[61.25,454],[61.75,374],[62.75,459],
 [63.25,350],[63.75,353],[64.75,410],[65.25,261],[65.75,299],[66.25,129],[66.75,431],
 [67.25,410],[67.75,129],[68.25,129],[68.75,431],[69.75,438],[70.25,438],[70.75,122],
 [71.25,122],[71.75,438],[72.75,304],[73.25,292],[73.75,308],[74.75,427],[75.25,408],
 [76.75,353],[77.25,437],[77.75,437],[78.25,437],[79.25,109],[79.75,235],[80.25,172],
 [80.75,249],[81.25,186],[81.75,382],[82.25,304],[82.75,430],[83.25,364],[84.25,488],
 [84.75,573],[85.25,769],[85.75,673]
])level.coins.push({t,x:X(t),y});
const lower=[...keys.filter(k=>k[0]<33),[32.875,.075],...low.map(t=>[t,.075]),...keys.filter(k=>k[0]>=40)];
// Only the first beat after a restart can run slower.
level.restartRates=[0.7,1,0.875,0.875,1,1,0.7,0.8,1,1,1,1,1,1,0.875];
// tick, x, y, vy, mode, speed, restart overrides
const gems=level.gems=savePoints([
 [1620,2945,431,0,"spider",1,{gdir:-1,grounded:true,rot:-24.868421053,lastGround:6.745833333,lane:0,prints:7,high:5,usedOrbs:[]}],
 [3060,5948,582.125,-280,"cube",1.2,{grounded:false,rot:-40.571932013,lastGround:-9,lane:0,prints:31,high:13,usedOrbs:[0,1]}],
 [5394,9642.425,129,0,"ball",1.15,{rot:-69.660133819,lastGround:22.470833333,lane:0,prints:255,high:173,sub:false,flux:false,web21:false,usedOrbs:[0,1]}],
 [6678,12278.45,147.425,0,"spider",1.3,{grounded:true,rot:-103.398291714,lastGround:27.820833333,lane:0,prints:1023,high:685,usedOrbs:[0,1]}],
 [7744,14703.6,484.744704571,0,"spider",1.3,{gdir:-1,rot:-136.685133819,lastGround:32.2625,mirror:true,lane:0,prints:8191,high:2733,usedOrbs:[0,1],flux:false,web21:false}],
 [10680,20700.5,667,325.5,"wave",1.25,{size:30,grounded:false,rot:-141.824044375,lastGround:43.5,lane:1,prints:65535,high:27309,usedOrbs:[0,1,2,3]}],
 [11854,22866.825,164,0,"spider",0.85,{size:24,rot:-135.206281217,lastGround:49.3875,mini:true,lane:1,prints:262143,high:92845,usedOrbs:[0,1,2,3],flux:false,web21:false}],
 [12435,23731.062499999,116,0,"spider",0.85,{size:24,grounded:true,rot:-157.205623322,lastGround:51.808333333,mini:true,lane:1,prints:262143,high:92845,usedOrbs:[0,1,2,3]}],
 [13907,26647.7,418.904973663,-202.957983785,"ship",1.2,{gdir:-1,grounded:false,rot:-165.504307533,lastGround:56.625,lane:1,prints:1048575,high:354989,sub:false,flux:false,web21:false,glideTrim:0,glideOn:0.4375,glideAge:0.195833333,glideDown:true,usedOrbs:[0,1,2,3]}],
 [14940,28439.000000001,455.247395833,-438.75,"robot",0.8,{gdir:-1,grounded:false,rot:-157.969971733,lastGround:62.125,robotHold:0.235,lane:1,prints:4194303,high:2452141,usedOrbs:[0,1,2,3]}],
 [16224,30471.8,129,0,"ball",1.15,{rot:-141.015337034,lastGround:67.595833333,lane:1,prints:8388607,high:6646445,sub:false,flux:false,web21:false,glideTrim:0,glideOn:0.233333333,glideAge:0.079166667,glideDown:false,usedOrbs:[0,1,2,3]}],
 [16969,31971.1125,122,0,"spider",1.15,{size:24,grounded:true,rot:-118.454152824,lastGround:70.7,mini:true,lane:1,prints:16777215,high:6646445,usedOrbs:[0,1,2,3]}],
 [17978,34184.95,369.191905431,-370,"ship",1.3,{gdir:-1,grounded:false,rot:-126.080468613,lastGround:74.375,lane:1,prints:67108863,high:40200877,sub:false,flux:false,web21:false,glideTrim:0,glideOn:0.125,glideAge:0.408333333,glideDown:true,usedOrbs:[0,1,2,3]}],
 [18900,36282.500000002,521.973606871,-338.52,"wave",1.3,{size:30,gdir:-1,grounded:false,rot:-126.080468613,lastGround:74.375,lane:1,prints:67108863,high:40200877,usedOrbs:[0,1,2,3]}]
],635);
const gemY=gems.map(g=>g.cy),speedY={};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=132,{value,sharedSound:true});
level.portals.sort((a,b)=>a.t-b.t||Number(a.type==='teleport')-Number(b.type==='teleport'));
function camera(snap){
 SCALE=Math.min(H/780,W/980);camX=player.x-viewW()*.19;
 const y=Math.max(262,player.y*.71+97)-viewH()*.43;
 camY=snap?y:camY+(y-camY)*dt*7
}
// Short knife slots, isolated drops and a continuous doubled fan.
function slot(t,L,U,w,b,dy,style){
 const slack=t<43.5?42:t<47?92:t<56.625?79:t<60?58:75;
 L-=slack;U+=slack;
 const d=b===cut||b===port||b===jetB?dy:0;
 if(style!==1)block(t,style===2?L-112-d:-5,L-d,w,b,dy);
 if(style!==-1)block(t,style===2?U+112-d:1050,U-d,w,b,dy)
}
for(const [t,L,U,b=0,d=0] of [
 [40.14,376,427],[40.75,420,532],[41,424,532],[41.25,349,465],[41.75,257,378],[42.125,226,348,cut,175],[42.5,186,307,cut,-162],[43.25,181,298,cutB,185],
 [43.75,624,740,cutB,197],[44.125,634,742],[44.625,553,669],[44.875,471,588],[45.25,349,466],[45.5,349,457],[45.875,309,421],[46.25,262,374],[46.625,302,411]
])slot(t,L,U,.105,b,d,0);
for(const [t,L,U,b=0,d=0] of [
 [53.125,223,267],[53.94,367,474],[54.25,361,466],[54.56,348,453],[54.875,331,436],[55.31,439,544,port,190],[55.875,330,436,port,-210],
 [56.5,384,493],[56.93,529,628],[57.25,473,594,portB,85],[57.81,390,494],[58.375,491,618,portB,-115],[58.81,422,527],[59,427,533],[59.69,469,575]
])slot(t,L,U,.18,b,d,t===57.81?0:2);
for(const [t,L,U,b=0,d=0] of [
 [72.25,298,335],[72.94,248,359],[73.25,239,345],[73.56,272,382],[73.75,276,384],[74.18,204,318],[74.75,406,526,jet,188],[75,343,449,jet,-210],[75.56,415,527,jetB,178],
 [75.875,394,517,jetB,192],
])slot(t,L,U,.123,b,d,t===77.125?0:2);
// Negative space below the first stamp becomes the upper slot on the second.
for(const [t,y] of [[76.5,310],[77.125,480],[77.5,353],[78,522],[78.25,437],[78.625,564]]){
 const d=t===76.5||t===77.5?148:-148;
 block(t,0,y-100-d,.085,jetB,d);
 block(t,960,y+175-d,.085,jetB,d)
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
// Offset sheets, registration marks and the final pop-up skyline.
const paper='#fffbdc',plum='#240d42',mint='#51ffdc',lemon='#ffff62';
const palette=[
 ['#142c67','#039890','#a3ffa6'],['#64337d','#f25d84','#ffc451'],['#411376','#685df1','#81eaff'],
 ['#082161','#047ec0','#5af9ff'],['#5b104b','#cb287b','#ffb569'],['#10105e','#794ab4','#ff8ea8'],
 ['#072e54','#009878','#e9ed58'],['#8a2949','#e86932','#ffcf63'],['#140954','#2744b9','#e763ff'],
 ['#44106e','#b336c0','#8deaff'],['#103256','#008c9e','#98f1a3'],['#292073','#106dde','#37ffff'],
 ['#502281','#ff6381','#fff89a']
];
function backdrop(t){
 horizon(t,i=>palette[i]);
}
const rimShapes=[
 [18,0,0,18],[0,42,0,42,0],[37,11,1,0,1,11,37],[0,0,44,44,0,0],
 [45,0,45],[0,48,24,0],[42,0],[0,25,0,25,0,25,0],
 [51,14,0,14,51],[13,0,0,13],[0,56,0],[0,38,75],[60,0,47,0,60]
];
for(const o of track.haz){
 const w=X(o.e)-X(o.a),h=o.z-o.y;
 o.edge=rimShapes[o.art-1].map(d=>Math.min(d,h*.44,w*.55));
 o.path=[0,0,w,0];
 for(let j=o.edge.length-1;j>=0;j--)o.path.push(j*w/(o.edge.length-1),h-o.edge[j]);
 o.path.push(0,0)
}
function bounds(o,t){
 if(o.bit&&!(player.prints&o.bit))return [Infinity,Infinity];
 const d=player.high&o.bit?o.shift:0,n=o.edge.length-1;
 const u=Math.max(0,Math.min(n,n*(t-o.a)/(o.e-o.a))),j=Math.min(n-1,Math.floor(u));
 const r=o.edge[j]+(o.edge[j+1]-o.edge[j])*(u-j);
 return o.down?[o.y+d+r,o.z+d]:[o.y+d,o.z+d-r]
}
// Same registration stripes on the reader and its printed surface.
function register(x,y,s){
 const n=1+Math.log2(s.bit)%4;
 ctx.fillStyle=plum;ctx.fillRect(x-18,y-13,36,26);
 ctx.fillStyle=s.dye;
 for(let j=0;j<n;j++)ctx.fillRect(x+(j-(n-1)/2)*8-2.5,y-9,5,18)
}
function imprint(o,t,w,h){
 if(!o.bit)return;
 const s=scans[Math.log2(o.bit)];
 const u=calm.matches?1:smooth21(Math.max(s.t,o.a-1.28),Math.max(s.t+.18,o.a-.65),t);
 if(u<1){
  const x=w*u;
  poly([x,0,x,h],null,s.dye,7);
  poly([x-14,h+12,x,h,x+14,h+12],plum,s.dye,3)
 }
 register(Math.min(w/2,38),h*.51,s)
}
level.underlay=(t,world)=>{
 ctx.save();ctx.setTransform(world);
 for(const y of [-12,1050]){
  const d=y>0?1:-1;
  ctx.fillStyle='#740937ba';ctx.fillRect(camX,y,viewW(),viewH()*d);
  poly([camX,y,camX+viewW(),y],null,'#ff4263',6);
  for(let x=camX;x<camX+viewW();x+=40)poly([x,y,x+14,y+d*16],null,'#ffbd6d',4)
 }
 for(const s of scans){
  const x=X(s.t);if(x<camX-25||x>camX+viewW()+25)continue;
  poly([x,0,x,990],null,'#fffbbc87',4);
  for(const d of [-1,1]){
   const y=s.y+d*108;
   poly([x-23,y-18,x-23,y+18,x+23,y+18,x+23,y-18,x-23,y-18],plum,s.dye,3);
   register(x,y,s)
  }
 }
 ctx.restore()
};
function panel(o,t,world){
 const x=X(o.a),w=X(o.e)-x;
 if(x+w<camX||x>camX+viewW()||o.lane&&player.lane&&player.lane!==o.lane)return;
 const ready=t>=0&&span(o)>=o.a;
 ctx.save();ctx.setTransform(world);ctx.translate(x,height(o,o.a));
 ctx.transform(1,(o.z-o.y)/w,0,o.kind==='vault'?1:-1,0,0);
 if(!ready){
  ctx.setLineDash([11,10]);poly([0,0,w,0],null,lemon,4);
 }else{
  const c=o.bit?scans[Math.log2(o.bit)].dye:mint;
  poly([0,0,w,0,w,18,w-15,36,0,36],plum,c,3);
  poly([0,0,w,0],null,paper,8);poly([0,8,w,8],null,c,5);
  for(let j=13;j<w-20;j+=35){
   ctx.fillStyle=o.bit?lemon:'#5494bb';ctx.fillRect(j,17,12,11)
  }
  imprint(o,t,w,42)
 }
 ctx.restore()
}
level.hazardInk=(o,t)=>{
  const x=X(o.a),w=X(o.e)-x,h=o.z-o.y,m=w/2;
  if(x+w<camX||x>camX+viewW()||o.lane&&o.lane!==player.lane)return;
  const d=player.high&o.bit?o.shift:0;
  ctx.save();ctx.translate(x,(o.down?o.z:o.y)+d);if(o.down)ctx.scale(1,-1);
  if(o.bit&&!(player.prints&o.bit)){
   ctx.setLineDash([8,7]);poly(o.path,null,'#ffdf91',3);ctx.restore();return
  }
  const line=(p,c='#ffb94b',b=5)=>poly(p,null,c,b),dark='#61042f';
  ctx.save();poly(o.path,'#f31147');ctx.clip();
  switch(o.art){
   case 1:for(let j=6;j<w;j+=24)line([j,0,j-12,h-10],dark,12);break;
   case 2:line([0,0,m,h-44,w,0],dark,15);break;
   case 3:case 9:
    circle(m,h*.48,Math.min(m,h*.42),dark,paper,3);
    circle(m,h*.48,Math.min(m,h*.42)*.56,'#ff7840',paper,3);
    if(o.art===9)line([m,0,m,h*.42],paper,5);break;
   case 4:case 8:
    for(let j=8;j<w;j+=21)for(let k=12;k<h-15;k+=24)circle(j,k,6,dark);break;
   case 5:case 11:
    for(let j=0;j<3;j++)line([0,h*.25*j,m,h*.25*j+33,w,h*.25*j],dark,12);
    break;
   case 6:line([0,0,w,h],dark,15);line([w,0,0,h],paper,6);break;
   case 7:case 12:
    line([m,0,m,h-28],dark,w*.55);
    for(let j=0;j<3;j++)line([0,h-18-21*j,w,h-47-21*j],j?paper:lemon,6);break;
   case 10:for(let j=0;j<4;j++)line([0,h-17-20*j,w,h-17-20*j],dark,13);break;
   case 13:line([m,0,m,h-47],dark,19);circle(m,h*.4,9,paper)
  }
  ctx.restore();poly(o.path,null,'#fff2de',3);
  imprint(o,t,w,Math.min(91,h*.75));
  ctx.restore()
 };
function routeArt(){}
// Original 120 BPM score. A muted mallet run answers the scanner's click.
function scheduleStep(i,when){
 const j=i%16,b=Math.floor(i/16),root=[45,48,41,43,38,46,43,40][b%8];
 if(j%4===0)tone(107,when,.09,'sine',.17,44);
 if([0,5,7,12].includes(j))tone(midiHz(root-(j===5?5:0)),when,.21,'triangle',.18);
 if([2,6,9,14].includes(j))noise(when,.045,.056,'highpass',4800);
 const key=sequence.find(([t])=>Math.floor(t*8)===i);
 if(key||scans.some(s=>s.t*8===i)){
  if(key)when+=key[0]-i/8;
  const f=midiHz(root+12+[0,7,15,10,3,14,12,7][(b+j)%8]);
  tone(f,when,.136,'sine',.19);tone(f*3.01,when,.049,'sine',.041)
 }
}

// Eighth-second flight guides in score time.
level.paths=[
 [29.875,371,30,368,30.125,374,30.25,381,30.375,182,30.5,177,30.625,172,30.75,167,30.875,162,31,420,31.125,426,31.25,432,31.375,439,31.5,445,31.625,452,31.75,129,31.875,124,32,119,32.125,114,32.25,109,32.375,490,32.5,497,32.625,503,32.75,510,32.875,516],
 [33,249,33.125,249,33.25,249,33.375,249,33.5,249,33.625,334,33.75,375,33.875,372,34,473,34.125,530,34.25,543,34.375,512,34.5,469,34.625,469,34.75,469,34.875,469,35,469,35.125,517,35.25,580,35.375,599,35.5,575,35.625,528,35.75,528,35.875,613,36,654,36.125,651,36.25,605,36.375,515,36.5,431,36.625,516,36.75,557,36.875,554,37,655,37.125,712,37.25,725,37.375,694,37.5,620],
 [76,395,76.125,353,76.25,395,76.375,353,76.5,310,76.625,310,76.75,353,76.875,395,77,437,77.125,480,77.25,437,77.375,395,77.5,353,77.625,395,77.75,437,77.875,480,78,522,78.125,480,78.25,437,78.375,480,78.5,522,78.625,564,78.75,522,78.875,564]
];
