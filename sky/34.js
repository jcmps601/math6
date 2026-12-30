'use strict';
// Local clearance: start, end, vertical relief, inset per side (seconds).
level.clearance=[
 [0,8,20,0.03],
 [19,26,25,0.03],
 [27,32,24,0.03],
 [57,63,40,0.036],
 [63,68,32,0.04],
 [69,80,12,0.028],[80,82,42,0.028]
];

const duration=82,victory='衝出水球，整片星海都在下雨！',intro='按住往上飛，放開往下飛。進水球會變慢，方向不變。鞦韆過藍線會自己反向。';
const tempo=[[0,1],[8,1.2],[14,.85],[19,.8],[26,1.2],[33,1],[40,1.3],[46,.85],[51,1.2],[57,1],[63,1.15],[69,.8],[75,1]];
const scenes=[[0,'潮汐搖籃'],[8,'衛星群'],[14,'倒轉船塢'],[19,'雙泡海峽'],[26,'分流礁'],[33,'月面潮池'],[40,'流星雨'],[46,'倒懸冰架'],[51,'珊瑚裂谷'],[57,'水母燈海'],[63,'貝殼梯田'],[69,'星河接力'],[75,'海洋之心']];
const spawn={mode:'ship',y:400,vy:-135,grounded:false,sub:false};
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const span=o=>o.lane&&player.lane!==o.lane?-Infinity:o.e;
level.landingFX=true;
level.currents=[];
const seas=[[2,390,386],[5.875,405,506],[20.875,400,351],[24,400,370],[41.5,390,433],[44.5,400,412],[70.5,390,376],[73.375,422,344],[77.75,420,901]].map(([at,y,r])=>({at,x:X(at),y,r}));
const pop=79.625;
function surface(o,t){
 const q=t*2.8+o.at;
 return [o.x+14*Math.cos(q*.6),o.y+21*Math.sin(q*.7),o.r*(1+.037*Math.sin(q)),o.r*1.35*(1-.052*Math.sin(q))]
}
level.water=true;
level.wetShip=()=>player.mode==='ship'&&player.sub;
level.modeLabel=()=>level.wetShip()?'飛行船・水中':'';
level.waterWake=()=>{
 ctx.save();
 const time=calm.matches?0:elapsed;
 const light=ctx.createRadialGradient(0,0,10,0,0,36);
 light.addColorStop(0,'#75ffff70');light.addColorStop(1,'#40dcff00');
 ctx.fillStyle=light;ctx.fillRect(-36,-36,72,72);
 ctx.lineWidth=2;
 for(let i=0;i<6;i++){
  const u=(time*.72+i/6)%1;
  const x=-21-u*46,y=7-u*27+Math.sin(i*5+u*6)*8;
  ctx.globalAlpha=1-u*.75;
  circle(x,y,2.7+(i%3),'#37dffb66','#dfffff',1.6);
 }
 ctx.restore()
};
let bus,water;
level.filter=()=>{
 if(!AC)return;
 if(bus!==master){
  water?.disconnect();
  bus=master;water=AC.createBiquadFilter();water.type='lowpass';
  master.disconnect();master.connect(water);water.connect(compressor)
 }
 water.frequency.setValueAtTime(player.sub?680:19900,AC.currentTime)
};
sfx.splash=wet=>{
 level.filter();
 if(!AC||!soundOn)return;
 const t=AC.currentTime;
 noise(t,wet?.23:.35,.22,'bandpass',wet?510:2300);
 tone(wet?530:183,t,.24,'sine',.27,wet?107:960)
};
level.interact=t=>{
 if(t===19||t===40)player.gdir=1;
 if(player.mode==='swing'&&(Math.abs(t-16)<dt/2||Math.abs(t-18.375)<dt/2)){
  player.gdir*=-1;player.vy*=.2;sfx.splash(true);burst(player.x,player.y,'#65ffee',16,190)
 }
 if(Math.abs(t-53.875)<dt/2){
  burst(player.x,player.y,'#65ffee',14,190);sfx.splash(true)
 }
 if(t>=53.875&&t<54.375)player.y-=dt*160;
 if(t>=27&&t<27+dt)player.lane=player.y>350?1:2;
 let wet=false;
 if(player.mode==='ship'&&t<pop)for(const o of seas){
  if(Math.abs(o.x-player.x)>o.r*1.1+20)continue;
  const [x,y,a,b]=surface(o,t);
  if(((player.x-x)/a)**2+((player.y-y)/b)**2<=1){wet=true;break}
 }
 if(wet===player.sub)return;
 player.sub=wet;
 player.splash={x:player.x,y:player.y,t};
 burst(player.x,player.y,'#8dffff',t>=pop?48:17,360);
 rings.push({x:player.x,y:player.y,r:12,color:'#b4ffff',life:.4,max:.4});
 sfx.splash(wet)
};
tap([.5,0.575],[1.5,0.8],[2.5,0.333333],[3.375,0.45],[4.625,0.55],[5.25,0.9875],[6.625,0.491667],[7.375,0.1625]);
warp(8-2/240,430,249);gate(8,'ufo',230);
tap(8.25,8.5,8.75,9.5,9.75,10,10.75,11,11.25,12,12.25,12.5,13.25,13.5);
warp(10.625,350,275);warp(13.75,440,238);gate(10.5,'mini',560,{center:true});gate(13.875,'big',560,{center:true});
gate(14,'swing',260);warp(14.0625,260,420);
bed(14,19,92);roof(14,19,625);
tap(14.625,15.5,16.875,17.875,18.625);
teeth(15.4,92,205);teeth(16.12,625,-82);teeth(16.84,92,237);teeth(17.79,625,-155);teeth(18.53,92,94);
gate(19,'ship',481);warp(19.125,490,423);
tap([19.375,.625],[20.5,.625],[21.625,.625],[22.75,.625],[23.875,.625],[25,.5]);
warp(26-2/240,410,389);gate(26,'cube',370);
bed(26,26.9,300);
tap(26.75,27.875,28.25,29.25,30.125,31,31.375,32.375);
bed(27.1,28.01,398);orb(28.25,541);
bed(28.78,29.39,501);bed(29.62,30.24,570);bed(30.52,31.14,493);
orb(31.375,636);bed(32.09,32.63,388);
warp(32.875,419,220);gate(33,'ball',198);
const tide=[33.375,34.5,35.125,35.75,36.375,37.125,38.25,38.875,39.625];
tap(...tide);
[150,460,215,586,173,490,90,540,260,528].forEach((y,i)=>{
 const a=i?tide[i-1]+.12:33;
 bed(a,tide[i]?tide[i]+.12:40,y,y,i%2?'vault':'root25');
 if(i<9)teeth(tide[i]+.334,y,i%2?-35:35,.1)
});
gate(40,'ship',510);warp(40.125,480,380);
tap([40.5,.625],[41.625,.625],[42.75,.625],[43.875,.625],[45,.5]);
warp(46-2/240,400,259);gate(46,'cube',240,{flip:true});roof(46,46.74,465);
tap(46.625,47.5,47.875,49.125,50);
roof(47,47.62,370);orb(47.875,228,'pink');roof(48.36,49.26,316);
roof(49.5,50.12,388);roof(50.36,51,305);
gate(51,'wave',280);
tap([51.375,.375],[52.25,.75],[53.625,.375],[54.5,.5],[55.875,.625]);

warp(56.875,341,380);gate(57,'ufo',215);
tap(57.25,57.5,57.75,58,58.875,59.125,59.375,59.75,60.5,60.75,61,61.25,62.125,62.375,62.625);
gate(63,'robot',335);bed(63,63.875,110);
tap([63.75,.25],[64.625,.375],[65.75,.125],[66.5,.375],[67.5,.25],[68.625,.125]);
bed(64.12,64.75,192);bed(65.05,65.88,310);bed(66.08,66.63,288);
bed(66.9,67.75,390);bed(67.91,68.76,320);
gate(69,'ship',400);warp(69.125,350,380);
tap([69.5,.625],[70.625,.625],[71.75,.625],[72.875,.625],[74,.625]);
warp(75.125,430,420);
tap([75.5,.75],[76.875,.75],[78.25,.75],[79.5,.416667]);
gate(80,'cube',380);bed(80,80.625,165);tap(80.5,80.875);
orb(80.875,318);bed(81.5,82.8,247);
for(const o of track.beds)if(o.a>=27&&o.a<32.8)Object.assign(o,{fold:1,lane:1});
for(const o of level.orbs)if(o.x>X(27)&&o.x<X(33))o.lane=1;
function reef(a,e,y,z=y){bed(a,e,y,z,'root25',1);track.beds[track.beds.length-1].lane=2}
reef(27.1,27.51,143);reef(27.79,28.32,211);reef(28.32,28.64,211,90);
reef(28.94,29.469,165);reef(29.79,30.235,219);reef(30.62,31.356,104);reef(31.63,32.211,168);reef(32.58,32.85,133);
const lower=[...keys.filter(k=>k[0]<26),...[27.375,28.5,29.375,30.125,31.25,32.125].map(t=>[t,.075]),...keys.filter(k=>k[0]>=33)];
// Only the first beat after a restart can run slower.
level.restartRates=[0.875,1,1,1,1,1,0.7,1,0.875,1,1,1,1,1,1];
// tick, x, y, vy, mode, speed, restart overrides
const gems=level.gems=savePoints([
 [960,1790,443.285420654,-115.456802204,"ship",1,{grounded:false,sub:false,glideDown:false,glideAge:0.175,glideTrim:0,glideOn:0.45,splash:{x:1333.25,y:509.58864623,t:2.9125}}],
 [2118,3885.8,386.770833333,473.75,"ufo",1.2,{grounded:false,lastGround:7.991666667,sub:false,glideDown:false,glideAge:0.4625,glideTrim:0,glideOn:0.1625,splash:{x:3079.75,y:439.070337054,t:7.070833333},flux:false,web21:false}],
 [3030,5801,533.255208333,356.25,"ufo",1.2,{size:24,grounded:false,lastGround:10.625,mini:true,splash:{x:3396.5,y:386.772482639,t:7.825}}],
 [4545,8256.6875,347.9448125,520,"swing",0.85,{gdir:-1,grounded:false,rot:0,lastGround:16.875,splash:{x:3396.5,y:386.772482639,t:7.825},usedOrbs:[]}],
 [5370,9413,506.298561114,-18.379103292,"ship",0.8,{grounded:false,lastGround:19.125,sub:false,glideDown:false,glideAge:0.125,glideTrim:0,glideOn:0.625,splash:{x:9278.6,y:396.823687418,t:21.975},flux:false,web21:false}],
 [6225,10609.999999999,373.220049971,-450,"ship",0.8,{grounded:false,lastGround:19.125,sub:false,glideDown:false,glideAge:0.4375,glideTrim:0,glideOn:0.5,splash:{x:10345.399999999,y:370.274650991,t:25.15},flux:false,web21:false}],
 [8118,14505.5,441,0,"ball",1,{gdir:-1,rot:-25.429208037,lastGround:33.820833333,sub:false,glideDown:false,glideAge:0.5,glideTrim:0,glideOn:0.5,splash:{x:10345.399999999,y:370.274650991,t:25.15},flux:false,web21:false,lane:1,usedOrbs:[0,1]}],
 [9615,17133.125,479.889634591,26.192261191,"ship",1.3,{grounded:false,rot:-27.179208037,lastGround:39.625,sub:false,glideDown:false,glideAge:0.0625,glideTrim:0,glideOn:0,splash:{x:10345.399999999,y:370.274650991,t:25.15},flux:false,web21:false,lane:1,usedOrbs:[0,1]}],
 [11038,20370.45,259,0,"ship",1.3,{rot:-27.179208037,lastGround:40.125,sub:false,glideDown:false,glideAge:0.491666667,glideTrim:0,glideOn:0.5,splash:{x:19935.925000002,y:182.041980158,t:45.195833333},flux:false,web21:false,lane:1,usedOrbs:[0,1]}],
 [12120,21981.5,286,0,"cube",0.85,{gdir:-1,rot:-20.421528759,lastGround:50.495833333,splash:{x:20092.900000002,y:442.5921875,t:45.483333333},lane:1,usedOrbs:[0,1,2]}],
 [13590,24994.999999997,327.18,312.48,"wave",1.2,{size:30,gdir:-1,grounded:false,rot:-10.995578334,lastGround:51,splash:{x:20092.900000002,y:442.5921875,t:45.483333333},lane:1,usedOrbs:[0,1,2]}],
 [14760,27074,736.804583333,62.5,"ufo",1,{grounded:false,rot:-20.420356295,lastGround:56.875,splash:{x:20092.900000002,y:442.5921875,t:45.483333333},lane:1,usedOrbs:[0,1,2]}],
 [16575,30623.000000001,406.91941573,-201.720868701,"ship",0.8,{grounded:false,rot:-33.418303563,lastGround:68.625,sub:false,glideDown:false,glideAge:0.0625,glideTrim:0,glideOn:0,splash:{x:19935.925000002,y:182.041980158,t:45.195833333},flux:false,web21:false,lane:1,usedOrbs:[0,1,2]}],
 [17985,32597.000000002,431.530534213,-438.151713821,"ship",0.8,{grounded:false,rot:-33.418303563,lastGround:69.125,sub:false,glideDown:false,glideAge:0.3125,glideTrim:0,glideOn:0.625,splash:{x:32413.600000002,y:376.037903317,t:74.391666667},flux:false,web21:false,lane:1,usedOrbs:[0,1,2]}]
],626);
const gemY=gems.map(g=>g.cy),speedY={};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=114,{value,sharedSound:level.portals.some(p=>p.t===t)});
level.portals.sort((a,b)=>a.t-b.t);
function camera(){
 const wide=calm.matches?0:smooth21(79.72,79.98,totalTime)-smooth21(79.98,80.42,totalTime);
 const close=smooth21(74.75,76,totalTime)-smooth21(79.72,80.4,totalTime);
 SCALE=Math.min(H/(1010-280*close),W/(W<H?790-135*close:1150))*(1-.52*wide);
 camX=player.x-viewW()*(.19+.285*wide);
 const rise=130*(smooth21(27,28,totalTime)-smooth21(31.875,33,totalTime))*(player.lane===1?1:0)+100*(smooth21(59,61,totalTime)-smooth21(62.6,63.6,totalTime));
 camY=398+rise+37*wide+74*(smooth21(74.65,75.65,totalTime)-smooth21(76.25,77.2,totalTime))-viewH()*(.43+.07*wide);
 // Keep the boundary on screen during an off-course climb or fall.
 camY=Math.max(player.y-(H-101)/SCALE,Math.min(camY,player.y-27/SCALE))
}
// Red reef organisms. Intersect the same moving ellipse as the rendered shell.
// Red reef organisms. Intersect the same moving ellipse as the rendered shell.
function bounds(o,t){
 if(!o.round)return [o.y,o.z];
 const dx=Math.max(0,Math.abs(player.x-o.x)-Math.min(14,player.size/2-2));
 const chord=o.b*Math.sqrt(Math.max(0,1-(dx/o.aX)**2)),y=drift(o,t);
 return [y-chord,y+chord]
}
function drift(o,t){return o.cy+o.swing*Math.sin(3*(t-o.at))}
for(const [at,r,y,z,art] of [
[0.875,0.13,31,143,"urchin"],
[1.4,0.155,455,599,"urchin"],
[1.82,0.18,155,251,"urchin"],
[2.59,0.13,205,382,"urchin"],
[3.38,0.155,516,628,"urchin"],
[4.1,0.18,525,669,"urchin"],
[4.88,0.13,-11,85,"urchin"],
[5.45,0.155,-1,176,"urchin"],
[6.125,0.18,537,649,"urchin"],
[6.94,0.13,182,326,"urchin"],
[7.5,0.155,527,869,"urchin"],
[8.42,0.13,375,487,"moon"],
[9,0.155,145,289,"moon"],
[9.625,0.085,392,660,"moon"],
[10.22,0.13,148,325,"moon"],
[10.84,0.155,424,536,"moon"],
[11.52,0.18,94,386,"moon"],
[12,0.13,490,586,"moon"],
[12.76,0.155,244,421,"moon"],
[13.32,0.18,523,635,"moon"],
[19.95,0.105,-163,312,"kelp"],
[20.58,0.105,523,913,"kelp"],
[21,0.105,32,337,"kelp"],
[21.35,0.105,543,922,"kelp"],
[21.79,0.105,-70,313,"kelp"],
[22.48,0.105,575,1024,"kelp"],
[23.05,0.105,-36,290,"kelp"],
[23.54,0.105,530,906,"kelp"],
[24.07,0.105,-112,300,"kelp"],
[24.6,0.105,530,918,"kelp"],
[25.08,0.105,76,301,"kelp"],
[25.49,0.105,540,1002,"kelp"],
[40.56,0.13,366,478,"meteor"],
[41.27,0.155,109,253,"meteor"],
[41.75,0.18,376,472,"meteor"],
[42.13,0.13,23,200,"meteor"],
[42.98,0.155,330,442,"meteor"],
[43.54,0.18,83,227,"meteor"],
[44.18,0.13,20,116,"meteor"],
[44.8,0.155,352,529,"meteor"],
[45.37,0.18,-8,104,"meteor"],
[51.45,0.15,454,904,"coral"],
[52.14,0.15,-40,272,"coral"],
[52.93,0.15,362,904,"coral"],
[53.58,0.15,-40,254,"coral"],
[54.12,0.15,381,904,"coral"],
[54.8,0.15,375,904,"coral"],
[55.79,0.15,-40,319,"coral"],
[56.43,0.15,440,904,"coral"],
[57.33,0.13,393,505,"jelly"],
[57.89,0.155,168,312,"jelly"],
[58.34,0.18,302,398,"jelly"],
[58.87,0.13,471,648,"jelly"],
[59.45,0.155,223,335,"jelly"],
[60.07,0.18,298,442,"jelly"],
[60.51,0.13,575,671,"jelly"],
[61.07,0.155,272,449,"jelly"],
[61.59,0.18,444,556,"jelly"],
[62.14,0.13,614,758,"jelly"],
[62.85,0.092,390,572,"jelly"],
[69.83,0.17,56,168,"eel"],
[70.54,0.17,410,554,"eel"],
[71.08,0.17,398,494,"eel"],
[71.79,0.17,-17,160,"eel"],
[72.32,0.17,491,603,"eel"],
[73.02,0.17,131,275,"eel"],
[73.6,0.17,523,619,"eel"],
[74.16,0.17,98,275,"eel"],
[74.69,0.17,552,664,"eel"],
[75.48,0.13,81,193,"pearl"],
[76.16,0.155,57,201,"pearl"],
[76.89,0.18,418,514,"pearl"],
[77.42,0.13,43,220,"pearl"],
[78.19,0.155,425,537,"pearl"],
[78.89,0.18,79,223,"pearl"],
[79.55,0.13,416,512,"pearl"]
]){
 const a=at-r,e=at+r;
 hit(a,e,y,z,{at,art,round:true,cy:(y+z)/2,b:(z-y)/2,x:(X(a)+X(e))/2,aX:(X(e)-X(a))/2,swing:['kelp','coral'].includes(art)?0:14})
}
for(const [t,y,h] of [[27.55,585,-89],[38.38,530,-145],[29.55,501,38],[30.44,485,54],[31.46,488,95],[46.92,465,-72],[47.77,370,-39],[49.43,316,-45],[50.28,388,-68],[64.04,110,60],[65,191,84],[66.01,310,43],[66.82,288,72],[67.82,365,40],[68.93,320,40],[80.81,165,83]])teeth(t,y,h);
for(const [t,y] of [[27.68,144],[28.79,92],[29.7,165],[30.44,150],[31.53,104],[32.42,168]]){
 teeth(t,y,40);track.haz[track.haz.length-1].lane=2
}
level.pads.push({x:X(81.75)+17,y:247,dir:1,power:810,type:'yellow',cool:0});
for(const [t,y,lane] of [
[0.25,343],[0.5,231],[0.75,222],[1,309],[1.25,374],[1.5,353],[1.75,332],[2,379],[2.25,434],
[2.5,461],[2.75,479],[3,510],[3.25,426],[3.5,347],[3.75,402],[4,443],[4.25,354],[4.5,241],[4.75,163],
[5,197],[5.25,248],[5.5,285],[5.75,340],[6,396],[6.25,451],[6.5,458],[6.75,407],[7,423],[7.25,463],
[7.5,426],[8.25,169],[8.5,257],[8.75,345],[9,433],[9.25,374],[9.5,209],[9.75,296],[10,384],
[10.25,472],[11,344],[11.25,432],[11.5,520],[11.75,461],[12,295],[12.25,383],[12.5,471],[12.75,559],
[13,500],[13.25,335],[13.5,422],[14.5,257],[14.75,195],[15,291],[15.25,421],[15.5,551],[15.75,514],
[16,387],[16.25,427],[16.5,554],[16.75,606],[17,589],[17.25,476],[17.5,346],[17.75,216],[18,153],
[18.25,249],[18.75,280],[19.5,333],[19.75,388],[20,457],[20.25,468],[20.5,407],[20.75,384],
[21,429],[21.25,473],[21.5,441],[21.75,385],[22,402],[22.25,490],[22.5,487],[22.75,380],[23,364],
[23.25,416],[23.5,460],[23.75,428],[24,372],[24.25,389],[24.5,444],[24.75,455],[25,394],[25.25,375],
[25.5,455],[26.25,319],[26.5,319],[26.75,319],[27,445,1],[27,304,2],[27.25,417,1],[27.25,162,2],
[27.5,417,1],[27.5,247,2],[27.75,417,1],[27.75,285,2],[28,502,1],[28,230,2],[28.5,698,1],[28.5,162,2],
[28.75,680,1],[28.75,288,2],[29,520,1],[29,239,2],[29.25,520,1],[29.25,184,2],[29.5,646,1],
[29.5,269,2],[29.75,597,1],[29.75,307,2],[30,589,1],[30,238,2],[30.25,674,1],[30.25,323,2],
[30.5,712,1],[30.5,361,2],[30.75,576,1],[30.75,225,2],[31,512,1],[31,123,2],[31.75,806,1],[31.75,200,2],
[32,701,1],[32,187,2],[32.25,429,1],[32.25,272,2],[32.5,492,1],[32.5,310,2],[33.25,169],[33.5,190],
[33.75,364],[34,441],[34.25,441],[34.5,441],[34.75,355],[35,234],[35.25,255],[35.5,429],[35.75,567],
[36,481],[36.25,224],[36.5,213],[36.75,387],[37,471],[37.25,450],[37.5,276],[37.75,109],[38,109],
[38.25,109],[38.5,195],[38.75,452],[39,500],[39.25,326],[39.5,279],[39.75,300],[40.5,256],[40.75,248],
[41,305],[41.25,349],[41.5,317],[41.75,261],[42,278],[42.25,333],[42.5,326],[42.75,219],[43,210],
[43.25,297],[43.5,360],[43.75,290],[44,205],[44.25,204],[44.5,257],[44.75,268],[45,207],[45.25,185],
[45.5,260],[46.25,343],[46.5,446],[46.75,361],[47,323],[47.25,351],[47.5,351],[48.25,138],[48.5,297],
[48.75,297],[49,297],[49.25,212],[49.5,174],[49.75,310],[50,369],[50.25,243],[50.5,286],[50.75,286],
[51.5,368],[51.75,290],[52,368],[52.25,446],[52.5,368],[52.75,290],[53.25,290],[53.5,368],[53.75,368],
[54,269],[54.25,307],[54.5,366],[54.75,288],[55,210],[55.25,288],[55.5,366],[55.75,444],[56,444],
[56.25,366],[57.25,227],[57.5,315],[57.75,403],[58,491],[58.25,579],[58.5,520],[58.75,354],
[59,332],[59.25,420],[59.5,507],[59.75,522],[60,610],[60.25,551],[60.5,385],[60.75,473],[61,561],
[61.25,649],[61.5,737],[61.75,678],[62,513],[62.25,490],[62.5,578],[62.75,666],[63.25,533],
[63.5,238],[63.75,129],[64,238],[64.25,239],[64.5,211],[64.75,271],[65,360],[65.25,333],[65.5,329],
[65.75,329],[66,421],[66.25,354],[66.5,307],[66.75,416],[67,464],[67.25,409],[67.5,409],[67.75,518],
[68,519],[68.25,344],[68.5,339],[68.75,399],[69.5,271],[69.75,248],[70,293],[70.25,337],[70.5,305],
[70.75,249],[71,265],[71.25,321],[71.5,332],[71.75,260],[72,252],[72.25,339],[72.5,415],[72.75,410],
[73,356],[73.25,372],[73.5,428],[73.75,439],[74,378],[74.25,355],[74.5,411],[74.75,474],[75.5,293],
[75.75,273],[76,322],[76.25,378],[76.5,389],[76.75,328],[77,272],[77.25,289],[77.5,344],[77.75,388],
[78,356],[78.25,289],[78.5,265],[78.75,311],[79,366],[79.25,377],[79.5,317],[79.75,300],[80.25,294],
[80.5,184],[81.25,478],[81.5,373]
])level.coins.push({t,y,lane,x:X(t)});
// Each pair of alternate coins represents a single pickup, even after switching routes on a retry.
const forkCoins=new Map();
for(const c of level.coins)if(c.lane){
 const pair=forkCoins.get(c.t);
 if(!pair)forkCoins.set(c.t,c);
 else Object.defineProperty(c,'banked',{get:()=>pair.banked,set:v=>{pair.banked=v}})
}
level.coinMax=level.coins.filter(c=>c.lane!==2).length;
// The sky is exposed once per scene. Render the moving water and its inhabitants in world space.
const hues=['#236eff','#dd41bc','#008fa7','#804bff','#00a876','#ff972c','#4254fe','#0aaece','#af36fc','#ed4992','#b27523','#008982','#5830ff'];
function backdrop(t){
 horizon(t,i=>["#0a153e",hues[i],"#a2ffef"]);
}
function panel(o,t,world){
 const l=X(o.a),w=X(o.e)-l;
 if(l+w<camX||l>camX+viewW()||o.lane&&player.lane&&o.lane!==player.lane)return;
 ctx.save();ctx.setTransform(world);ctx.translate(l,o.y);ctx.transform(1,(o.z-o.y)/w,0,o.kind==='vault'?1:-1,0,0);
 const d=o.a>=63&&o.a<69?220:o.a>=33&&o.a<40?95:54;
 const m=ctx.createLinearGradient(0,0,0,d);
 m.addColorStop(0,'#88fff3');m.addColorStop(.13,hues[sceneIndex(o.a)]);m.addColorStop(1,'#080c2e');
 ctx.fillStyle=m;ctx.beginPath();const rad=Math.min(25,w/2,d);ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.arcTo(w,d,0,d,rad);ctx.arcTo(0,d,0,0,rad);ctx.closePath();ctx.fill();
 ctx.fillStyle='#d7ffff';ctx.fillRect(0,0,w,6);
 for(let x=21;x<w-8;x+=39){
  circle(x,26,6,'#111840','#9fffea',2);
  if(d>65)poly([x,40,x,d-22],null,'#89dfff44',9)
 }
 ctx.restore()
}
function obstacleArt(){}
function bubble(x,y,r){
 circle(x,y,r,'#3bdfff4a','#70eaffb8',Math.min(3,r*.22));
 circle(x-r*.32,y+r*.42,r*.24,'#dbffff')
}
// Only the refraction gradient is static. Surface motion and collision share the same axes.
let refraction;
function waterFilm(){
 const c=document.createElement('canvas');
 c.width=c.height=768;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.translate(384,384);g.scale(384,384);
 const film=g.createRadialGradient(-.12,.21,.09,0,0,1);
 film.addColorStop(0,'#03359224');film.addColorStop(.55,'#0d5cf581');film.addColorStop(.86,'#009cf3a4');
 film.addColorStop(.955,'#00ecffc7');film.addColorStop(1,'#9bfafcce');
 g.fillStyle=film;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();
 return c
}
function ocean(t){
 const time=calm.matches?0:t;
 for(const o of seas){
  const [x,y,a,b]=surface(o,t);
  if(x+a<camX||x-a>camX+viewW()||t>=pop&&o.at===77.75)continue;
  ctx.save();ctx.translate(x,y);ctx.scale(a,b);
  ctx.drawImage(refraction??=waterFilm(),-1,-1,2,2);
  circle(0,0,1,null,'#baffff',3/a);
  for(let j=0;j<4;j++){
   const p=.94+j*1.61+.12*Math.sin(time+j);
   ctx.beginPath();ctx.arc(0,0,.92-j*.012,p,p+.38+.22*(j%2));
   ctx.strokeStyle=j%2?'#76eaff':'#f4ffff';ctx.lineWidth=j===0?.051:.019;ctx.lineCap='round';ctx.stroke()
  }

  ctx.restore()
 }
 if(t>=pop){
  const o=seas[seas.length-1],u=calm.matches?1:t-pop;
  if(u<.9){
   ctx.save();ctx.globalAlpha=1-u/.9;
   for(let j=0;j<32;j++){
    const a=j*Math.PI/16,r=955+u*(255+37*(j%6));
    ctx.beginPath();ctx.arc(o.x,o.y,r,a,a+.14);
    ctx.strokeStyle=j%2?'#a1ffff':'#19adff';ctx.lineWidth=23-j%4*4;ctx.stroke()
   }
   ctx.restore()
  }
  for(let j=0;j<85;j++){
   const p=j*2.4,r=250+j*9+u*(146+j%9*50);
   const x=o.x+Math.cos(p)*r+u*258,y=o.y+Math.sin(p)*r-92*u*u;
   if(x>camX-80&&x<camX+viewW()+80)bubble(x,y,9+j%7*6)
  }
 }
}
level.underlay=(t,world)=>{
 ctx.save();ctx.setTransform(world);
 ocean(t);
 // The lower and upper limits of open flight are marked by red ion bands.
 const left=camX-60;
 for(const [y,dir] of [[-12,-1],[1050,1]]){
  const depth=dir>0?camY+viewH()-y+60:y-camY+60;if(depth<=0)continue;
  ctx.fillStyle='#53002699';ctx.fillRect(left,y,viewW()+120,dir*depth);
  for(let x=Math.floor(left/70)*70;x<left+viewW()+160;x+=70){
   for(let h=0;h<depth;h+=70)poly([x,y+dir*h,x+23,y+dir*h,x+93,y+dir*(h+70),x+70,y+dir*(h+70)],'#ff386335')
  }
  const haze=ctx.createLinearGradient(0,y,0,y+dir*32);
  haze.addColorStop(0,'#ff346556');haze.addColorStop(1,'#be155000');
  ctx.fillStyle=haze;ctx.fillRect(left,y,viewW()+120,dir*32);
  ctx.fillStyle='#ff5886';ctx.fillRect(left,y,viewW()+120,dir*5)
 }
 ctx.restore()
};
// Paint the interior once per species. Movement uses the live ellipse and clock.
const shells={};
function shell(art){
  const c=document.createElement('canvas');
  c.width=c.height=384;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.translate(192,192);ctx.scale(192,192);
  function poly(points,fill,stroke,width){
   ctx.beginPath();
   for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function circle(x,y,r,fill,stroke,width){
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  const core='#480c39',rim='#ff295b',lite='#ffe7dc';
  const m=ctx.createLinearGradient(-1,0,1,0);
  m.addColorStop(0,rim);m.addColorStop(.46,core);m.addColorStop(.86,'#b10a4b');m.addColorStop(1,rim);
  circle(0,0,1,m);ctx.clip();circle(0,0,1,null,'#ff636e',.12);
  if(art==='kelp'||art==='coral'){
   for(let j=0;j<6;j++){
    const y=j*.32-.84;
    if(art==='coral')poly([-.9,y+.23,0,y,.9,y+.23],null,rim,.1);
    else {circle(.42*Math.sin(j*2),y,.17,rim);circle(.42*Math.sin(j*2),y,.084,lite)}
   }
  }else if(art==='moon'||art==='meteor'){
   for(let j=0;j<6;j++)circle(.65*Math.cos(j*2.4),.67*Math.sin(j*2.4),.17+j%3*.05,core,rim,.05);
   poly([-.24,-.24,.24,.24],null,lite,.095);poly([-.24,.24,.24,-.24],null,lite,.095)
  }else if(art==='jelly'||art==='eel'){
   for(let j=-2;j<=2;j++)poly([j*.33,.28,j*.33+.13,-.5,j*.33,-1],null,rim,.13);
   circle(0,.38,.64,rim);
   for(const x of [-.22,.22])circle(x,.35,.12,core,lite,.05)
  }else{

   for(let j=0;j<9;j++){ctx.rotate(2*Math.PI/9);poly([-.23,.42,0,.99,.23,.42],rim)}
   circle(0,0,.49,rim,lite,.05);circle(-.1,.12,.21,lite)
  }
  return c
}
level.hazardInk=(o,t)=>{
  if(!o.round||o.x+o.aX<camX||o.x-o.aX>camX+viewW())return;
  ctx.save();ctx.translate(o.x,drift(o,t));ctx.scale(o.aX,o.b);
  if(!calm.matches&&(o.art==='urchin'||o.art==='pearl'))ctx.rotate(t*1.9);
  ctx.drawImage(shells[o.art]??=shell(o.art),-1,-1,2,2);
  ctx.restore()
 };
function routeArt(t,world){
 ctx.save();ctx.setTransform(world);
 for(const [q,dir] of [[16,1],[18.375,-1]]){
  if(t<q-3||t>q+.4)continue;
  const x=X(q);
  const g=ctx.createLinearGradient(x-60,0,x+60,0);
  g.addColorStop(0,'#4bffff00');g.addColorStop(.5,'#4bffff65');g.addColorStop(1,'#4bffff00');
  ctx.fillStyle=g;ctx.fillRect(x-60,92,120,533);
  for(const y of [205,435])poly([x-19,y,x,y+dir*25,x+19,y],null,'#bfffff',8)
 }
 if(t>=51&&t<54.6)for(let j=0;j<3;j++){
  const x=X(53.9375+j*.1875);
  poly([x-20,420,x,394,x+20,420],null,'#89efff',8)
 }
 const wake=player.splash;
 if(!calm.matches&&wake&&t-wake.t<.46){
  const u=(t-wake.t)/.46;
  for(let i=0;i<10;i++){
   const angle=i*2.4,r=15+u*(85+i*11);
   bubble(wake.x+r*Math.cos(angle),wake.y+r*Math.sin(angle)+u*45,(1-u)*(6+i%4*3))
  }
 }
 ctx.restore()
}
// Original score for the chapter's sixteenth-note scheduler.
const accents=new Set([...keys,...lower,...tempo].map(([t])=>t*8));
function scheduleStep(i,when){
 const bar=Math.floor(i/16),s=i%16,root=[41,48,44,46,38,41,51,43][bar%8];
 const pluck=(n,v,d)=>tone(midiHz(n),when,d,'sine',v,midiHz(n-.18));
 if(s%8===0||s===11)tone(115,when,.17,'sine',.28,36);
 if(s===2||s===7||s===13)tone(midiHz(root),when,.23,'triangle',.13);
 if(s===6||s===14)noise(when,.107,.073,'bandpass',2450);
 if(s%4===0)pluck(root+19,.063,.48);
 if(accents.has(i)||s===9){
  const n=root+[24,31,29,34,36,27,38,31][(bar+3*i)%8];
  pluck(n,.17,.22);pluck(n+12,.045,.09)
 }
}
// Eighth-second flight guides in score time.
level.paths=[
 [14.125,416,14.25,383,14.375,322,14.5,257,14.625,192,14.75,195,14.875,229,15,291,15.125,356,15.25,421,15.375,486,15.5,551,15.625,548,15.75,514,15.875,452,16,387,16.125,391,16.25,427,16.375,489,16.5,554,16.625,606,16.75,606,16.875,606,17,589,17.125,541,17.25,476,17.375,411,17.5,346,17.625,281,17.75,216,17.875,151,18,153,18.125,187,18.25,249,18.375,314,18.5,310,18.625,275,18.75,280,18.875,318],
 [51,290,51.125,329,51.25,368,51.375,407,51.5,368,51.625,329,51.75,290,51.875,329,52,368,52.125,407,52.25,446,52.375,407,52.5,368,52.625,329,52.75,290,52.875,251,53,212,53.125,251,53.25,290,53.375,329,53.5,368,53.625,407,53.75,368,53.875,328,54,269,54.125,288,54.25,307,54.375,327,54.5,366,54.625,327,54.75,288,54.875,249,55,210,55.125,249,55.25,288,55.375,327,55.5,366,55.625,405,55.75,444,55.875,483,56,444,56.125,405,56.25,366,56.375,327,56.5,288,56.625,327,56.75,366]
];
