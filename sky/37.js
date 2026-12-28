'use strict';
const duration=82,victory='穿過天環！你飛出大氣層了！';
const intro='沿金軌起飛，接寶珠飛更高。變成流星時，按住急降，放開上升。';
const scenes=[[0,'點火坡'],[7,'雲港'],[14,'配重塔'],[20,'燃料管'],[26,'擺錘谷'],[32,'雙層棧橋'],[39,'流星雨'],[45,'倒懸遺城'],[51,'電弧室'],[57,'解鎖齒'],[63,'彈射井'],[69,'逆風帶'],[75,'三級升空']];
const tempo=[[0,1.1],[7,1.35],[14,.75],[20,1.25],[26,1.4],[32,.9],[39,1.35],[45,1.1],[51,1.25],[57,1.4],[63,.75],[69,1.35],[75,.9]];
const spawn={mode:'robot',y:89,speedF:1.1,lane:0};
const span=o=>o.lane&&o.lane!==player.lane?-Infinity:o.e;

const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);

level.landingFX=level.customHazards=true;
level.anchor=t=>{
 const left=W<500?.10:.205;
 return left+(.38-left)*smooth21(77,80.5,t)
};
level.finishFX=()=>burst(player.x,player.y,'#fff4a4',52,480);
const rails=[];
function rail(t,y,rise,v,inverted=false){
 (inverted?roof:bed)(t-.5,t,y-rise,y);
 const o=track.beds.at(-1);o.rim=true;o.launch=v;if(v<0&&!inverted)o.e-=.00001;
 rails.push({t,y,v,dir:inverted?-1:1})
}
sfx.launch=()=>{if(soundOn&&AC){tone(74,AC.currentTime,.31,'triangle',.28,484);noise(AC.currentTime,.18,.12,'highpass',1900)}};
level.interact=t=>{
 if(t>=32.75&&t-dt<32.75)player.lane=player.y>235?1:2;
 for(const r of rails){
  if(Math.abs(t-r.t)>dt/2||Math.abs(player.y-r.dir*player.size/2-r.y)>26)continue;
  player.robotHold=0;player.vy=r.v;player.grounded=false;player.lastGround=-9;
  const x=X(r.t),y=r.y;
  burst(x,y,'#ffdb44',26,370);rings.push({x,y,r:25,max:.45,life:.45,color:'#fff6a2'});sfx.launch()
 }
};
const meteor=t=>t>=39.875&&t<45;
level.modeLabel=()=>meteor(totalTime)?'流星':'';
level.coast=(p,held,h)=>{
 const dive=meteor(totalTime),target=dive?(held?-550:360):(held?370:-310);
 return p.vy+(target-p.vy)*(1-Math.exp(-h*(dive?19:10)))
};
function enter(t,mode,y){gate(t,mode,310);warp(t,474,y)}
bed(-1,1,70);tap(.375,1.875,2.625,3.25,4.875,5.5,6.125);
rail(1.5,155,85,1210);orb(1.875,423);
gate(2.25,'ufo',560);bed(3.55,4,150);gate(3.75,'cube',250);
rail(4.5,202,52,1060);orb(4.875,410,'pink');gate(5.25,'ufo',490);
bed(6.5,7,80);
enter(7,'ufo',405);gate(9.125,'mini',335,{center:true});gate(13.625,'big',315,{center:true});
tap(7.25,7.5,7.75,8.625,9,9.25,10.125,10.375,11.625,11.875,12.25,12.625,13.5);
warp(11.25,330,605);
enter(14,'robot',109);
rail(14.5,153,63,1120);
const lifts=[[15.375,.125,211],[16.125,.375,155],[17.125,.075,254],[17.875,.375,171],[18.875,.25,240]];
for(const [k,d,y] of lifts){bed(k-.46,k+.115,y);tap([k,d])}
bed(19.28,20,126);
enter(20,'ship',251);
tap([20.125,.625],[21,.125],[21.25,.375],[22.375,.375],[23,.625],[24,.25],[24.375,.5],[25.25,.25]);
warp(23,345,205);
enter(26,'cube',561);level.portals.at(-2).flip=true;
rail(26.5,508,-72,-1120,true);
roof(27.12,27.9,411);tap(27.75,28.125);orb(28.125,264,'pink');
gate(28.5,'swing',180);
tap(29.375,30.125,30.5,31.5);
warp(29,375,410);
enter(32,'cube',169);bed(32,32.65,150);
tap(32.5,32.875,34.25,35,35.75,36.125,37.125,37.875,38.25);
for(const [t,y] of [[32.875,295],[36.125,530],[38.25,530]]){orb(t,y);level.orbs.at(-1).lane=1}
const low=[33.25,34.125,34.875,35.625,36.375,37.25,38,38.75];
for(const [lane,steps] of [[1,[[33.25,34.38,365],[34.62,35.13,405],[35.4,35.88,384],[36.51,37.26,444],[37.48,38.01,388],[38.65,39,485]]],[2,[[32.77,33.4,55],[33.65,34.25,99],[34.53,35,72],[35.23,35.75,126],[36.05,36.5,88],[36.76,37.38,146],[37.6,38.13,79],[38.39,39,117]]]]){
 for(const [a,e,y] of steps){bed(a,e,y);Object.assign(track.beds.at(-1),{fold:1,lane})}
}
enter(39,'cube',659);rail(39.5,640,0,-810);
gate(39.875,'ship',165);
tap([40.625,.625],[41.625,.5],[42.5,.25],[43.125,.625],[44.375,.375]);
warp(42,280,540);
enter(45,'ufo',320);gate(45.125,'flip',211);
tap(45.25,45.625,45.875,46.75,47,47.25,48.375,48.875,49.125,50.375,50.625,50.875);
gate(47.875,'mirror',290);gate(50.875,'mirrorOff',258);
enter(51,'robot',99);bed(51,51.5,80);gate(51.125,'mini',180,{center:true});
tap([51.125,.375]);rail(52,164,84,1190);gate(52.375,'big',255,{center:true});gate(52.375,'wave',423);
tap([52.625,.375],[53.75,.25],[54.25,.25],[54.75,.375],[55.5,.625],[56.5,.25]);
warp(53.5,300,341);
enter(57,'spider',99);bed(57,63,80);roof(57,63,480);
tap(57.25,57.5,58.875,59.125,59.5,60.875,61.25,61.625,62.5);
gate(59.75,'mirror',302);gate(62.75,'mirrorOff',285);
enter(63,'robot',99);bed(63,63.875,80);level.pads.push({x:X(63.625),y:80,dir:1,power:1120,cool:0});
tap(64, [65,.375],[66,.125],[67.75,.375]);
orb(64,315);bed(64.45,65.15,264);bed(65.57,66.14,356);rail(66.875,312,59,1000);bed(67.45,67.9,363);bed(68.22,69,310);
enter(69,'wave',412);gate(69.125,'flip',205);
tap([69.25,.625],[70,.25],[70.5,.375],[71.625,.25],[72.25,.5],[73,.375],[73.875,.625],[74.75,.125]);
enter(75,'cube',79);bed(75,75.25,60);
rail(75.75,132,72,990);tap(76.125,78.125,80.25,80.625);
orb(76.125,322,'pink');bed(76.66,77.25,190);
rail(77.75,304,114,1120);orb(78.125,541);bed(78.85,79.375,436);
rail(79.875,489,53,1230);orb(80.25,766,'pink');orb(80.625,853,'pink');bed(81.11,82.8,707);
const lower=[...keys.filter(k=>k[0]<32),...low.map(t=>[t,.075]),...keys.filter(k=>k[0]>=39)];
const gems=level.gems=scenes.map(([t])=>({t,x:X(t)-.0001,cy:635}));
const gemY=gems.map(g=>g.cy),speedY={};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=132,{value,sharedSound:true});
level.portals.sort((a,b)=>a.t-b.t||Number(a.type==='teleport')-Number(b.type==='teleport'));
// Keep the stacked speed, form and teleport symbols clear of the HUD
// while climbing. The particle origin uses the very same layout.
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
function camera(snap){
 SCALE=Math.min(H/740,W/920);camX=player.x-viewW()*.205;
 const lift=smooth21(75,80,totalTime);
 const y=Math.max(245,player.y*.76+90+lift*86)-viewH()*.42;
 camY=snap?y:camY+(y-camY)*dt*8
}
// Hot edges face the flight path. Coordinates are in seconds and world units.
for(const [t,w,y,z,art,lane] of [
 [0.625,0.16,88,46,"vent",0],
 [1.875,0.16,356,131,"vent",0],
 [2.375,0.16,438,304,"vent",0],
 [2.875,0.16,399,265,"vent",0],
 [3.5,0.16,348,214,"vent",0],
 [4.875,0.16,366,232,"vent",0],
 [5.75,0.16,372,238,"vent",0],
 [6.375,0.16,320,186,"vent",0],
 [7.5,0.21,296,188,"mine",0],
 [7.5,0.21,545,653,"mine",0],
 [8,0.21,489,381,"mine",0],
 [8.375,0.21,283,175,"mine",0],
 [8.375,0.21,605,713,"mine",0],
 [8.875,0.21,248,140,"mine",0],
 [8.875,0.21,441,549,"mine",0],
 [9.5,0.21,424,316,"mine",0],
 [10.25,0.21,151,43,"mine",0],
 [10.25,0.21,387,495,"mine",0],
 [10.625,0.21,290,182,"mine",0],
 [10.625,0.21,461,569,"mine",0],
 [11.75,0.21,383,275,"mine",0],
 [12,0.21,459,351,"mine",0],
 [12,0.21,687,795,"mine",0],
 [12.625,0.21,619,511,"mine",0],
 [12.625,0.21,822,930,"mine",0],
 [13.25,0.21,465,357,"mine",0],
 [13.75,0.21,430,322,"mine",0],
 [13.75,0.21,626,734,"mine",0],

 [14.875,.16,290,65,"weight",0],
 [26.875,.18,350,580,"bob",0],
 [27.95,.13,357,532,"bob",0],
 [28.45,.15,219,384,"bob",0],
 [39.813,.15,510,810,"rock",0],
 [40.5,.18,270,58,"rock",0],
 [41.25,.18,412,700,"rock",0],
 [41.7,.13,185,12,"rock",0],
 [51.48,.115,105,21,"coil",0],
 [52.25,.15,310,66,"coil",0],
 [52.625,.15,418,596,"coil",0],
 [53,.15,392,200,"coil",0],
 [67.25,.18,423,174,"piston",0],
 [15.625,0.115,245,151,"weight",0],
 [15.625,0.27,369,537,"weight",0],
 [16.375,0.115,189,95,"weight",0],
 [17.375,0.115,282,188,"weight",0],
 [17.375,0.27,378,546,"weight",0],
 [18.125,0.115,205,111,"weight",0],
 [19.125,0.115,274,180,"weight",0],
 [20.375,0.23,387,1050,"nozzle",0],
 [20.375,0.23,191,-10,"nozzle",0],
 [20.75,0.23,479,1050,"nozzle",0],
 [20.75,0.23,289,-10,"nozzle",0],
 [21.25,0.23,466,1050,"nozzle",0],
 [21.25,0.23,328,-10,"nozzle",0],
 [21.625,0.23,548,1050,"nozzle",0],
 [21.625,0.23,363,-10,"nozzle",0],
 [22.125,0.23,495,1050,"nozzle",0],
 [22.125,0.23,279,-10,"nozzle",0],
 [22.625,0.23,451,1050,"nozzle",0],
 [22.625,0.23,244,-10,"nozzle",0],
 [23.375,0.23,392,1050,"nozzle",0],
 [23.375,0.23,197,-10,"nozzle",0],
 [23.75,0.23,456,1050,"nozzle",0],
 [23.75,0.23,315,-10,"nozzle",0],
 [24.375,0.23,466,1050,"nozzle",0],
 [24.375,0.23,311,-10,"nozzle",0],
 [24.875,0.23,594,1050,"nozzle",0],
 [24.875,0.23,405,-10,"nozzle",0],
 [25.375,0.23,571,1050,"nozzle",0],
 [25.375,0.23,405,-10,"nozzle",0],
 [25.75,0.23,572,1050,"nozzle",0],
 [25.75,0.23,378,-10,"nozzle",0],

 [29.375,0.093,350,515,"bob",0],
 [29.375,0.093,231,66,"bob",0],
 [29.75,0.093,498,663,"bob",0],
 [29.75,0.093,262,97,"bob",0],
 [30.125,0.093,648,813,"bob",0],
 [30.125,0.093,451,286,"bob",0],
 [30.5,0.093,596,761,"bob",0],
 [30.5,0.093,399,234,"bob",0],
 [31,0.093,758,923,"bob",0],
 [31,0.093,516,351,"bob",0],
 [31.5,0.093,973,1050,"bob",0],
 [31.5,0.093,776,611,"bob",0],
 [31.875,0.093,921,1050,"bob",0],
 [31.875,0.093,680,515,"bob",0],
 [33.125,0.15,315,239,"crate",1],
 [34.5,0.15,411,335,"crate",1],
 [35.25,0.15,451,375,"crate",1],
 [36,0.15,430,354,"crate",1],
 [36.375,0.15,549,473,"crate",1],
 [37.375,0.15,490,414,"crate",1],
 [38.125,0.15,434,358,"crate",1],
 [38.5,0.15,553,477,"crate",1],
 [33.5,0.15,101,25,"crate",2],
 [34.375,0.15,145,69,"crate",2],
 [35.125,0.15,118,42,"crate",2],
 [35.875,0.15,172,96,"crate",2],
 [36.625,0.15,134,58,"crate",2],
 [37.5,0.15,192,116,"crate",2],
 [38.25,0.15,125,49,"crate",2],

 [42.125,0.19,580,779,"rock",0],
 [42.58,0.15,448,276,"rock",0],
 [42.75,0.19,645,844,"rock",0],
 [43.205,0.15,446,274,"rock",0],
 [43.75,0.19,443,642,"rock",0],
 [44.455,0.15,327,155,"rock",0],
 [44.75,0.19,461,660,"rock",0],
 [45.5,0.14,294,1050,"crown",0],
 [45.5,0.15,171,51,"crown",0],
 [46,0.14,179,1050,"crown",0],
 [46,0.15,23,-10,"crown",0],
 [46.375,0.14,247,1050,"crown",0],
 [46.375,0.15,34,-10,"crown",0],
 [47,0.14,373,1050,"crown",0],
 [47,0.15,158,38,"crown",0],
 [47.5,0.14,183,1050,"crown",0],
 [47.5,0.15,43,-10,"crown",0],
 [47.875,0.14,378,1050,"crown",0],
 [47.875,0.15,102,-10,"crown",0],
 [48.25,0.14,633,1050,"crown",0],
 [48.25,0.15,352,232,"crown",0],
 [48.625,0.14,589,1050,"crown",0],
 [48.625,0.15,434,314,"crown",0],
 [49,0.14,607,1050,"crown",0],
 [49,0.15,406,286,"crown",0],
 [49.375,0.14,458,1050,"crown",0],
 [49.375,0.15,317,197,"crown",0],
 [49.875,0.14,737,1050,"crown",0],
 [49.875,0.15,457,337,"crown",0],
 [50.25,0.14,992,1050,"crown",0],
 [50.25,0.15,712,592,"crown",0],
 [50.625,0.14,948,1050,"crown",0],
 [50.625,0.15,734,614,"crown",0],
 [50.875,0.14,846,1050,"crown",0],
 [50.875,0.15,646,526,"crown",0],

 [53.75,0.154,357,479,"coil",0],
 [54,0.154,245,123,"coil",0],
 [54.25,0.154,357,479,"coil",0],
 [54.5,0.154,245,123,"coil",0],
 [54.75,0.154,357,479,"coil",0],
 [55.125,0.154,285,163,"coil",0],
 [55.5,0.154,357,479,"coil",0],
 [56.125,0.154,367,245,"coil",0],
 [56.5,0.154,438,560,"coil",0],
 [56.75,0.154,326,204,"coil",0],
 [69.25,0.154,311,-10,"fin",0],
 [69.875,0.154,295,1050,"fin",0],
 [70,0.154,134,-10,"fin",0],
 [70.25,0.154,251,1050,"fin",0],
 [70.5,0.154,134,-10,"fin",0],
 [70.875,0.154,207,1050,"fin",0],
 [71.625,0.154,265,-10,"fin",0],
 [71.875,0.154,383,1050,"fin",0],
 [72.25,0.154,309,-10,"fin",0],
 [72.75,0.154,339,1050,"fin",0],
 [73,0.154,222,-10,"fin",0],
 [73.375,0.154,295,1050,"fin",0],
 [73.875,0.154,265,-10,"fin",0],
 [74.5,0.154,251,1050,"fin",0],
 [57.375,0.078,80,265,"jaw",0],
 [58.1875,1.203,480,295,"jaw",0],
 [59,0.078,80,265,"jaw",0],
 [59.3125,0.203,480,295,"jaw",0],
 [60.1875,1.203,80,265,"jaw",0],
 [61.0625,0.203,480,295,"jaw",0],
 [61.4375,0.203,80,265,"jaw",0],
 [62.0625,0.703,480,295,"jaw",0],
 [62.705,0.238,80,265,"jaw",0],
 [63.938,0.13,261,108,"piston",0],
 [64.375,0.13,414,261,"piston",0],
 [65.375,0.13,349,196,"piston",0],

 [68,0.13,395,242,"piston",0],
 [68.75,0.13,300,147,"piston",0],

 [68,0.22,571,682,"piston",0],
 [76.375,0.2,322,74,"flare",0],
 [78.375,0.2,560,312,"flare",0],
 [80.5,0.2,781,533,"flare",0],
 [80.875,0.2,847,599,"flare",0]
])hit(t-w/2,t+w/2,Math.min(y,z),Math.max(y,z),{art,lane,down:z>y});
for(const [t,y] of [
 [0.25,89],[0.75,140],[1.25,132],[2.75,485],[3.25,372],[4.25,195],[5.75,483],
 [6.25,406],[6.75,293],[7.25,330],[7.75,506],[8.25,535],[8.75,347],[9.75,471],
 [10.25,283],[10.75,385],[11.75,509],[12.25,611],[12.75,750],[13.25,637],[14.25,141],
 [14.75,363],[15.25,230],[15.75,310],[16.25,234],[16.75,296],[17.25,330],[17.75,190],
 [18.25,339],[18.75,259],[19.25,390],[19.75,145],[20.25,239],[20.75,407],[21.25,390],
 [21.75,485],[22.25,349],[22.75,384],[23.25,264],[23.75,409],[24.25,382],[24.75,477],
 [25.25,471],[25.75,483],[26.25,525],[26.75,298],[27.25,392],[27.75,392],[28.25,195],
 [28.75,154],[29.25,345],[29.75,378],[30.25,571],[30.75,511],[31.25,768],[31.75,861],
 [39.25,659],[39.75,380],[40.25,331],[40.75,439],[41.25,168],[41.75,230],[42.25,502],
 [42.75,496],[43.25,559],[43.75,288],[44.25,422],[44.75,307],[45.75,166],[46.25,64],
 [46.75,362],[47.25,187],[48.25,493],[48.75,501],[49.25,399],[49.75,513],[50.25,853],
 [51.25,145],[51.75,178],[52.25,385],[52.75,383],[53.75,260],[54.25,260],
 [54.75,260],[55.25,341],[55.75,341],[56.25,423],[56.75,423],[57.25,99],[57.75,99],
 [58.25,99],[58.75,99],[59.25,99],[60.25,461],[60.75,461],[61.25,99],[61.75,99],
 [62.25,99],[63.25,99],[63.75,251],[64.25,477],[64.75,283],[65.25,392],[65.75,375],
 [66.25,467],[66.75,316],[67.25,507],[67.75,382],[68.25,539],[68.75,329],[69.75,236],
 [70.25,148],[70.75,148],[71.25,236],[71.75,324],[72.25,412],[72.75,236],[73.25,236],
 [73.75,324],[74.25,236],[74.75,236],[75.25,79],[75.75,151],[76.75,254],[77.25,209],
 [77.75,323],[78.75,609],[79.25,455],[79.75,495],[81.25,791],[81.75,726]
])level.coins.push({t,x:X(t),y});
level.flagY=707;
// Distance recessed from the hot edge, in world units, from left to right.
// The same piecewise-linear boundary clips both the artwork and contact.
const contours={
 vent:[28,0,34,6,40,0,22],mine:[43,18,6,0,6,18,43],
 weight:[10,0,0,10],nozzle:[0,0,19,19,0,0],bob:[54,0,54],
 crate:[14,0,0,0,14],rock:[32,8,19,0,12,37],crown:[0,43,0,43,0],
 coil:[37,8,0,8,37],jaw:[0,12,0],piston:[9,0,0,0,9],fin:[0,47],
 flare:[60,0,79,24,65,0,40]
};
for(const o of track.haz){
 const rim=contours[o.art],h=o.z-o.y,w=X(o.e)-X(o.a);
 o.rim=rim.map(v=>Math.min(v,h*.58));
 o.outline=[0,0,w,0];
 for(let i=rim.length-1;i>=0;i--)o.outline.push(w*i/(rim.length-1),h-o.rim[i]);
 o.outline.push(0,0)
}
function bounds(o,t){
 const n=o.rim.length-1,u=Math.min(n,Math.max(0,n*(t-o.a)/(o.e-o.a)));
 const i=Math.min(n-1,Math.floor(u)),d=o.rim[i]+(o.rim[i+1]-o.rim[i])*(u-i);
 return o.down?[o.y+d,o.z]:[o.y,o.z-d]
}
// Sunset launch site, then the thin blue limb of the atmosphere.
const climates=[
 ['#341044','#ef4924','#ffbf50'],['#112880','#008ed0','#91ffff'],['#421355','#ad265b','#ffa76b'],
 ['#061e43','#00616d','#65f6c8'],['#241152','#6932ba','#ffa1f3'],['#7a1637','#df5219','#ffce58'],
 ['#100f39','#442486','#ed689a'],['#1e1663','#135ac2','#71deff'],['#370c39','#a31253','#ff7d44'],
 ['#031f38','#116773','#c3ee71'],['#1b1741','#544598','#ffa0cf'],['#001640','#0963be','#41edff'],
 ['#050928','#311a63','#fe6423']
];
const dark='#130f32',ice='#72ffef',gold='#ffc133';
function wheel(x,y,r,a,c){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 circle(0,0,r,null,dark,r*.19);circle(0,0,r*.89,null,c,r*.022);
 for(let j=0;j<16;j++){
  ctx.rotate(Math.PI/8);
  poly([-.07*r,r*.57,.04*r,r*.51,.13*r,r*1.05,-.05*r,r*1.07],dark,c,r*.008);
  poly([0,r*.94,.073*r,r*.94],null,c,r*.026)
 }
 circle(0,0,r*.54,null,dark,.08*r);ctx.restore()
}
function backdrop(t){
 const i=sceneIndex(t),[top,mid,light]=climates[i],a=calm.matches?0:t;
 const g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,top);g.addColorStop(.69,mid);g.addColorStop(1,light);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();
 const r=Math.min(W,H),cx=W*.67,cy=H*.36;
 for(let j=1;j<86;j++){
  const x=W*((j*.61803)%1),y=H*((j*j*.0721)%1);
  ctx.fillStyle=j%4?'#ffffff57':'#fff6daaa';ctx.fillRect(x,y,j%3+1,1.6);
  if(i===6||i===11){
   const dy=(y+a*64*(j%3+1))%(H+90)-45;
   poly([x,dy,x+(i===6?24:-50),dy+42],null,light+'47',1+j%3)
  }
 }
 if(i===0||i===12){
  // Layered streamers along the solar limb.
  for(let j=0;j<12;j++){
   const y=H*(.56+.038*j),x=W*(.54+.33*Math.sin(j*.94));
   ctx.beginPath();ctx.moveTo(0,y);ctx.quadraticCurveTo(x,y-r*(.23+.09*Math.cos(j+a*.21)),W,y-r*.11);
   ctx.strokeStyle=j%3?'#ffb75233':'#ffd76d47';ctx.lineWidth=j%3?2:6;ctx.stroke()
  }
 }
 if([0,2,5,7,12].includes(i)){
  const z=i===12?.12:i===5?.34:.21,x=i===7?W*.24:cx,y=i===12?H*.23:cy;
  const sun=ctx.createRadialGradient(x,y,0,x,y,r*z*2.2);
  sun.addColorStop(0,'#fffad5');sun.addColorStop(.45,light);sun.addColorStop(.46,light+'95');sun.addColorStop(1,light+'00');
  circle(x,y,r*z*2.2,sun);circle(x,y,r*z,null,'#fff4c5',2);
  if(i===0||i===12){
   ctx.save();ctx.translate(x,y);
   for(let j=0;j<48;j++){
    ctx.rotate(Math.PI/24);
    const length=r*z*(1.14+.18*Math.cos(j*7+a*.6));
    poly([0,r*z*1.04,0,length],null,'#ffdf9355',j%3?1:3)
   }
   ctx.restore()
  }
  if(i===2)circle(x-r*.05,y-r*.04,r*z*.94,top)
 }
 ctx.globalAlpha=.59;
 if(i===3){
  for(let j=0;j<6;j++){
   const y=H*(.1+.17*j),k=W*(.18+.11*j);
   for(const [c,b] of [[dark,32],[mid,22],[light,3]])
    poly([0,y,k,y,k+r*.25,y+r*.25,W,y+r*.25],null,c,b);
   for(let n=0;n<4;n++)circle(k+(n+.5)*r*.0625,y+(n+.5)*r*.0625,5,light)
  }
 }else if(i===9){
  for(let j=0;j<10;j++){
   const x=W*j/10,b=j%2?H:0,d=j%2?-1:1,y=b+d*H*(.25+.22*Math.cos(j*3.8+a*.45));
   poly([x,b,x,y,x+W*.067,y,x+W*.067,b],dark,light,2);
   for(let k=0;k<4;k++)poly([x,y-d*(9+10*k),x+W*.067,y-d*(9+10*k)],null,mid,5)
  }
 }else if(i===0){
  wheel(W*.15,H*.46,r*.49,a*.17,light);
  for(let j=0;j<5;j++){
   const y=H*(.95-j*.047);
   poly([0,y,W,y-H*.23],null,dark,j===2?13:4)
  }
 }else if(i===1||i===5||i===7){
  for(let j=0;j<19;j++){
   let x=W*((j*.377)%1),dir=i===7?-1:1,y=dir===1?H:0,h=H*(.12+.47*((j*.713)%1)),w=r*(.04+(j%4)*.014);
   ctx.save();ctx.translate(x,y);ctx.scale(1,-dir);
   poly([-w,0,-w,h*.66,-w*.55,h*.71,-w*.55,h,w*.55,h,w*.55,h*.71,w,h*.66,w,0],top,light,1);
   for(let n=0;n<4;n++){ctx.fillStyle=light;ctx.fillRect(-w*.35,h*.77+h*.054*n,w*.7,2)}
   ctx.restore()
  }
  for(let j=0;j<14;j++)circle(j*W/12,H*(.98-.07*Math.sin(j)),r*(.13+.04*Math.cos(j)),light+'82')
 }else if(i===2||i===4){
  for(let j=0;j<7;j++){
   const x=W*(j+.5)/7,y=H*(.24+.18*Math.sin(j*2)+.07*Math.sin(a+j)),w=r*(j%2?.075:.038);
   poly([x,0,x,y],null,dark,4);circle(x,y,w,dark,light,2);circle(x,y,w*.53,null,light,3);
   if(i===4)poly([x,y+w,x+W*.12,H],null,light,2)
  }
 }else if(i===10){
  for(let j=0;j<13;j++){
   const u=(j/13+.025*a)%1,x=W*.33,y=H*.26;
   poly([x*(1-u),y*(1-u),x+(W-x)*u,y*(1-u),x+(W-x)*u,y+(H-y)*u,x*(1-u),y+(H-y)*u,x*(1-u),y*(1-u)],null,j%3?dark:light,2+u*6)
  }
 }else if(i===8){
  for(let j=0;j<9;j++){
   let x=W*(j+.5)/9;
   poly([x-r*.19,0,x+r*.12,H*.47,x-r*.14,H],null,dark,13);poly([x-r*.19,0,x+r*.12,H*.47,x-r*.14,H],null,light,2)
  }
 }else{
  const R=Math.max(W,H)*1.6,y=R+H*(i===12?.42+.43*smooth21(75,81,t):.72);
  circle(W*.47,y,R,'#10235f',light,15);circle(W*.47,y,R+11,null,'#ddffff',3);
  for(let j=0;j<4;j++)circle(W*.47,y,R-12-j*13,null,'#4096bd',4);
  if(i===12)wheel(W*.25,y-R+r*.22,r*.17,a*.4,light)
 }
 ctx.restore()
}
function panel(o,t,world){
 const x=X(o.a),w=X(o.e)-x;
 if(x>camX+viewW()||x+w<camX||o.lane&&player.lane&&player.lane!==o.lane)return;
 const c=o.launch?gold:o.lane===1?'#ffbdfc':ice,h=o.launch?61:31;
 ctx.save();ctx.setTransform(world);ctx.translate(x,o.y);ctx.transform(1,(o.z-o.y)/w,0,o.kind==='vault'?1:-1,0,0);
 poly([0,0,w,0,w-6,h*.68,w-26,h,15,h,0,h*.65],dark,c,3);
 poly([0,0,w,0],null,'white',7);poly([0,7,w,7],null,c,6);
 for(let j=17;j<w-15;j+=o.launch?35:51){
  if(o.launch)poly([j-6,15,j+6,31,j-6,48],null,gold,8);
  else poly([j,15,j+12,24,j+24,15],null,'#5485aa',4)
 }
 if(o.launch){
  circle(w-5,28,31,dark,gold,6);circle(w-5,28,15,gold,'white',4);
  ctx.translate(w,0);if(o.launch<0&&o.kind!=='vault'){ctx.translate(0,56);ctx.scale(1,-1)}ctx.translate(-w,0);
  poly([w-16,2,w+16,-32,w+16,-13,w+35,-13,w+35,-58,w-10,-58,w-10,-40,w+6,-40,w-25,-7],gold,dark,3)
 }
 ctx.restore()
}
level.underlay=(t,world)=>{
 ctx.save();ctx.setTransform(world);
 const w=viewW();
 for(const y of [0,1050]){
  const d=y?1:-1;
  ctx.fillStyle='#6b112fbb';ctx.fillRect(camX,y,w,viewH()*d);
  poly([camX,y,camX+w,y],null,'#ff4666',6);
  for(let j=0;j<w;j+=42)poly([camX+j,y+6*d,camX+j+15,y+21*d],null,'#ff9568',5)
 }
 for(const r of rails){
  if(t<r.t-2.5||t>r.t+.45)continue;
  for(let j=1;j<=(r.t<7||r.t>=75?8:r.t===39.5?8:r.t===52?9:16);j++){
   let u=j*.042;
   circle(X(r.t+u),r.y+r.dir*(r.t===52?12:19)+r.v*u-r.dir*1400*u*u+(r.t===39.5?1400*Math.max(0,u-440/2800)**2:0),5,'#ffef89',dark,1)
  }
 }
 if(t>77){
  ctx.save();ctx.translate(X(80.875),904);
  const ignition=smooth21(79.875,80.875,t);
  const corona=ctx.createRadialGradient(0,0,15,0,0,335);
  corona.addColorStop(0,'#ffd46535');corona.addColorStop(.5,'#ff8a3588');corona.addColorStop(1,'#e9511600');
  circle(0,0,335,corona);
  ctx.scale(.62,1);
  for(let j=0;j<3;j++){
   const r=195+j*33;
   circle(0,0,r,null,j===1?'#ffb04a':'#ffdda499',j===1?7:3);
   for(let k=0;k<12;k++){
    const angle=k*Math.PI/6+(calm.matches?0:t*(j-1)*.8);
    circle(r*Math.cos(angle),r*Math.sin(angle),j===1?9:5,'#fff7bb')
   }
  }
  if(!calm.matches&&ignition>0){
   for(let k=0;k<32;k++){
    const a=k*Math.PI/16,r=240+ignition*60;
    poly([r*Math.cos(a),r*Math.sin(a),(r+110)*Math.cos(a),(r+110)*Math.sin(a)],null,'#ffdf9d77',4)
   }
  }
  wheel(0,0,175,calm.matches?0:t*1.2,gold);circle(0,0,154,null,'#fff5b8',10);ctx.restore()
 }
 ctx.restore()
};
function routeArt(t,world){
 ctx.save();ctx.setTransform(world);
 for(const o of track.haz){
  const x=X(o.a),w=X(o.e)-x,h=o.z-o.y,m=w/2;
  if(x>camX+viewW()||x+w<camX||o.lane&&player.lane&&o.lane!==player.lane)continue;
  ctx.save();ctx.translate(x,o.down?o.z:o.y);if(o.down)ctx.scale(1,-1);
  const hot='#ff254b',edge='#ffedde',ink='#500c31',amber='#ff923c';
  const hull=(a,c=hot)=>poly(a,c,edge,3);
  const line=(a,c=amber,b=5)=>poly(a,null,c,b);
  ctx.save();poly(o.outline,'#cc1238');ctx.clip();
  switch(o.art){
   case 'vent':
    for(let j=0;j<3;j++)hull([w*j/3,0,w*(j+.4)/3,h,w*(j+1)/3,h*.58,w*(j+1)/3,0],j===1?amber:hot);
    break;
   case 'mine':
    for(let j=0;j<4;j++){ctx.save();ctx.translate(m,h/2);ctx.rotate(j*Math.PI/2);line([0,0,m*.94,m*.94],ink,11);ctx.restore()}
    circle(m,h/2,m*.9,ink,edge,3);circle(m,h/2,m*.59,hot,amber,5);circle(m,h/2,m*.24,edge);break;
   case 'weight':
    hull([0,0,w,0,w,h*.22,m+5,h*.34,m+5,h*.75,w,h*.84,w,h,0,h,0,h*.84,m-5,h*.75,m-5,h*.34,0,h*.22],ink);
    line([3,h-8,w-3,h-8]);break;
   case 'nozzle':
    hull([0,0,w,0,w,h-46,w*.68,h-29,w,h,0,h,w*.32,h-29,0,h-46],ink);
    for(let j=0;j<3;j++)line([0,h-5-j*12,w,h-5-j*12],j===0?edge:hot,7);
    line([m,0,m,h-49],hot,13);break;
   case 'bob':
    hull([m,0,w,h*.54,m,h,0,h*.54],ink);circle(m,h*.54,m*.64,hot,edge,4);line([m,h*.38,m,h*.7],edge,6);break;
   case 'crate':
    hull([0,11,12,0,w-12,0,w,11,w,h-11,w-12,h,12,h,0,h-11],ink);
    line([8,12,w-8,h-12],hot,9);line([8,h-12,w-8,12],hot,9);break;
   case 'rock':
    hull([0,h*.27,m*.43,0,w,h*.08,w*.84,h*.32,w,h*.65,w*.74,h,m*.24,h*.9,0,h*.67],ink);
    line([w,h*.08,m*.58,h*.4,m*1.27,h*.54,m*.24,h*.9],amber,7);
    circle(m*.45,h*.24,9,hot);circle(w*.73,h*.7,12,hot);break;
   case 'crown':
    hull([0,0,w,0,w,h,m*1.45,h-53,m,h,m*.55,h-53,0,h],ink);
    line([m,0,m,h-64],hot,12);line([0,h-61,w,h-61]);break;
   case 'coil':
    for(let j=0;j<3;j++)circle(m,h*(j+.5)/3,h/6,ink,edge,3);
    line([m*1.5,0,m*.5,h*.43,m*1.5,h*.49,m*.5,h],'#ffec66',8);break;
   case 'jaw':
    for(let j=0,n=Math.ceil(w/48);j<n;j++)hull([w*j/n,0,w*(j+1)/n,0,w*(j+.5)/n,h],ink);
    break;
   case 'piston':
    line([m,0,m,h],ink,m);for(let j=0;j<4;j++)line([0,h-6-j*16,w,h-6-j*16],edge,7);break;
   case 'fin':
    hull([0,0,w,0,w,h-46,0,h],ink);
    for(let j=0;j<3;j++)line([0,h-14-j*17,w,h-60-j*17],j?hot:edge,6);break;
   case 'flare':
    hull([0,0,w,0,w,h*.92,m*1.4,h*.68,m,h,m*.54,h*.82,0,h],amber);line([m,0,m,h*.73],hot,m)
  }
  ctx.restore();poly(o.outline,null,edge,3);
  ctx.restore()
 }
 ctx.restore()
};
level.cue=t=>{
 if(!meteor(t))return;
 const x=SX(player.x),y=SY(player.y);
 ctx.save();ctx.translate(x,y);ctx.rotate(-Math.atan2(player.vy,560));
 poly([-11,-10,-57,0,-11,10],gold,'#ff7739',3);circle(0,0,18,null,'#fff098',2);ctx.restore()
};
// A broken bass ostinato and a rising brass-like response at each launch.
function scheduleStep(i,when){
 const j=i%16,bar=Math.floor(i/16),root=[38,38,41,36,43,39,34,36][bar%8];
 if([0,3,8,10,14].includes(j)){
  tone(138,when,.15,'sine',.23,39);tone(midiHz(root+(j===10?10:0)),when,.175,'sawtooth',.043)
 }
 if(j%4===2)noise(when,.038,.045,'highpass',6100);
 if(j===4||j===12)noise(when,.102,.066,'bandpass',1270);
 if(sequence.some(([t])=>t*8===i)||rails.some(r=>r.t*8===i)){
  const note=root+[12,22,19,15,26,24,19,17][(bar*3+j)%8];
  tone(midiHz(note),when,.23,'triangle',.15,midiHz(note+1));
  tone(midiHz(note+7),when,.108,'square',.029)
 }
}