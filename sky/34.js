'use strict';
const duration=82,victory='衝出水球，整片星海都在下雨！',intro='太空中按住上升，放開會滑行。水裡剛好相反，按住下潛，放開上浮！';
const tempo=[[0,1],[8,1.2],[14,.85],[19,.8],[26,1.2],[33,1],[40,1.3],[46,.85],[51,1.2],[57,1],[63,1.15],[69,.8],[75,1]];
const scenes=[[0,'潮汐搖籃'],[8,'衛星群'],[14,'倒轉船塢'],[19,'雙泡海峽'],[26,'分流礁'],[33,'月面潮池'],[40,'流星雨'],[46,'倒懸冰架'],[51,'珊瑚裂谷'],[57,'水母燈海'],[63,'貝殼梯田'],[69,'星河接力'],[75,'海洋之心']];
const spawn={mode:'ship',y:400,vy:-135,grounded:false,sub:false};
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const span=o=>o.lane&&player.lane!==o.lane?-Infinity:o.e;
level.landingFX=true;
level.currents=[];
const seas=[[2,390,402],[4.625,450,386],[7,400,354],[20.75,416,408],[23.25,450,368],[25,400,279],[41.5,380,445],[44.5,430,532],[70.375,380,346],[72.5,440,325],[74.125,435,266],[77.75,435,982]].map(([at,y,r])=>({at,x:X(at),y,r}));
const pop=79.625;
function surface(o,t){
 const q=t*2.8+o.at;
 return [o.x+14*Math.cos(q*.6),o.y+21*Math.sin(q*.7),o.r*(1+.037*Math.sin(q)),o.r*(1-.052*Math.sin(q))]
}
level.coast=(p,held,h)=>Math.min(392,Math.max(-430,p.vy+(held?910:-155)*h));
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
tap([.5,.25],[1.5,.375],[2.5,.625],[3.375,.625],[4.625,.25],[5.25,.75],[6.625,.375],[7.375,.375]);
warp(7.875,430,250);gate(8,'ufo',230);
tap(8.25,8.5,8.75,9.5,9.75,10,10.75,11,11.25,12,12.25,12.5,13.25,13.5);
warp(10.625,350,275);warp(13.75,440,238);gate(10.5,'mini',560,{center:true});gate(13.875,'big',560,{center:true});
gate(14,'spider',340);gate(14.25,'mirror',210);gate(18.5,'mirrorOff',380);
const hooks=[14.375,14.75,15.5,15.75,16.5,16.75,17,17.375,17.625,18.375,18.75,19];
tap(...hooks.slice(0,-1));
[96,535,175,622,300,487,92,416,209,616,314,520].forEach((y,i)=>{
 const a=i?hooks[i-1]-.1:14;
 bed(a,hooks[i]+.11,y,y,i%2?'vault':'root25');
 if(i<11)teeth(hooks[i]+.151,y,i%2?-52:52,.083)
});
gate(19,'ship',481);warp(19.125,490,423);
tap([19.875,.5],[20.75,.375],[21.625,.75],[23,.375],[23.875,.5],[24.75,.5]);
warp(25.875,410,390);gate(26,'cube',370);
bed(26,26.9,300);
tap(26.75,27.875,28.25,29.25,30.125,31,31.375,32.375);
bed(27.15,28.01,398);orb(28.25,541);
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
tap([41.125,.375],[41.875,.75],[42.875,.75],[43.875,.5],[45,.5]);
warp(45.875,400,260);gate(46,'cube',240,{flip:true});roof(46,46.74,465);
tap(46.625,47.5,47.875,49.125,50);
roof(47,47.62,370);orb(47.875,228,'pink');roof(48.36,49.26,316);
roof(49.5,50.12,388);roof(50.36,51,305);
gate(51,'wave',280);gate(51.25,'mini',512,{center:true});
tap([51.375,.375],[52.25,.75],[53.625,.5],[54.375,.5],[55.875,.625]);
gate(53,'mirror',380);gate(56.625,'mirrorOff',310);gate(56.75,'big',471,{center:true});
warp(56.875,341,380);gate(57,'ufo',215);
tap(57.25,57.5,57.75,58,58.875,59.125,59.375,59.75,60.5,60.75,61,61.25,62.125,62.375,62.625);
gate(63,'robot',335);bed(63,63.875,110);
tap([63.75,.25],[64.625,.375],[65.75,.125],[66.5,.375],[67.5,.25],[68.625,.125]);
bed(64.12,64.75,192);bed(65.05,65.88,310);bed(66.08,66.63,288);
bed(66.9,67.75,390);bed(67.91,68.76,320);
gate(69,'ship',400);warp(69.125,350,380);
tap([69.75,.5],[70.5,.375],[71.625,.625],[73,.5],[74,.5]);
warp(75.125,430,420);
tap([76,.75],[77.25,.75],[78.75,.625]);
gate(80,'cube',380);bed(80,80.625,165);tap(80.5,80.875);
orb(80.875,318);bed(81.5,82.8,247);
for(const o of track.beds)if(o.a>=27&&o.a<32.8)Object.assign(o,{fold:1,lane:1});
for(const o of level.orbs)if(o.x>X(27)&&o.x<X(33))o.lane=1;
function reef(a,e,y,z=y){bed(a,e,y,z,'root25',1);track.beds.at(-1).lane=2}
reef(27.1,27.51,143);reef(27.84,28.32,211);reef(28.32,28.64,211,90);
reef(28.94,29.469,165);reef(29.843,30.235,219);reef(30.62,31.356,104);reef(31.63,32.211,168);reef(32.58,32.85,133);
const lower=[...keys.filter(k=>k[0]<26),...[27.375,28.5,29.375,30.125,31.25,32.125].map(t=>[t,.075]),...keys.filter(k=>k[0]>=33)];
// Only the first beat after a restart can run slower.
level.restartRates=[0.875,1,1,1,0.7,1,0.875,1,1,1,1,1,1];
const gems=level.gems=[0,8.825,12.75,18.9375,25.9375,33.825,40.0625,45.9375,50.875,56.6875,61.625,69.0625,74.9375].map((t)=>({t,x:X(t)-.0001,cy:626}));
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
[0.875,0.13,107,219,"urchin"],
[1.4,0.155,566,710,"urchin"],
[1.82,0.18,186,282,"urchin"],
[2.59,0.13,226,403,"urchin"],
[3.38,0.155,555,667,"urchin"],
[4.1,0.18,438,582,"urchin"],
[4.88,0.13,139,235,"urchin"],
[5.45,0.155,81,258,"urchin"],
[6.125,0.18,532,644,"urchin"],
[6.94,0.13,130,274,"urchin"],
[7.5,0.155,678,1020,"urchin"],
[8.42,0.13,375,487,"moon"],
[9,0.155,145,289,"moon"],
[9.625,0.085,392,660,"moon"],
[10.22,0.13,148,325,"moon"],
[10.84,0.155,424,536,"moon"],
[11.52,0.18,94,386,"moon"],
[12,0.13,490,586,"moon"],
[12.76,0.155,244,421,"moon"],
[13.32,0.18,523,635,"moon"],
[19.95,0.105,-40,435,"kelp"],
[20.58,0.105,514,904,"kelp"],
[21,0.105,-40,265,"kelp"],
[21.35,0.105,525,904,"kelp"],
[21.79,0.105,-40,343,"kelp"],
[22.48,0.105,455,904,"kelp"],
[23.05,0.105,-40,286,"kelp"],
[23.54,0.105,528,904,"kelp"],
[24.07,0.105,-40,372,"kelp"],
[24.6,0.105,516,904,"kelp"],
[25.08,0.105,-40,185,"kelp"],
[25.49,0.105,442,904,"kelp"],
[40.56,0.13,409,521,"meteor"],
[41.27,0.155,232,376,"meteor"],
[41.75,0.18,599,695,"meteor"],
[42.13,0.13,96,273,"meteor"],
[42.98,0.155,414,526,"meteor"],
[43.54,0.18,-46,98,"meteor"],
[44.18,0.13,139,235,"meteor"],
[44.8,0.155,678,855,"meteor"],
[45.37,0.18,120,232,"meteor"],
[51.45,0.15,454,904,"coral"],
[52.14,0.15,-40,272,"coral"],
[52.93,0.15,362,904,"coral"],
[53.58,0.15,-40,254,"coral"],
[54.12,0.15,381,904,"coral"],
[54.8,0.15,324,904,"coral"],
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
[69.83,0.17,316,428,"eel"],
[70.54,0.17,515,659,"eel"],
[71.08,0.17,438,534,"eel"],
[71.79,0.17,151,328,"eel"],
[72.32,0.17,502,614,"eel"],
[73.02,0.17,153,297,"eel"],
[73.6,0.17,589,685,"eel"],
[74.16,0.17,167,344,"eel"],
[74.69,0.17,530,642,"eel"],
[75.48,0.13,267,379,"pearl"],
[76.16,0.155,401,545,"pearl"],
[76.89,0.18,584,680,"pearl"],
[77.42,0.13,237,414,"pearl"],
[78.19,0.155,410,522,"pearl"],
[78.89,0.18,213,357,"pearl"],
[79.55,0.13,446,542,"pearl"]
]){
 const a=at-r,e=at+r;
 hit(a,e,y,z,{at,art,round:true,cy:(y+z)/2,b:(z-y)/2,x:(X(a)+X(e))/2,aX:(X(e)-X(a))/2,swing:['kelp','coral'].includes(art)?0:14})
}
for(const [t,y,h] of [[27.55,585,-89],[38.38,530,-145],[29.55,501,38],[30.44,485,54],[31.46,488,95],[46.92,465,-72],[47.77,370,-39],[49.43,316,-45],[50.28,388,-68],[64.04,110,60],[65,191,84],[66.01,310,43],[66.82,288,72],[67.82,365,40],[68.93,320,40],[80.81,165,83]])teeth(t,y,h);
for(const [t,y] of [[27.68,144],[28.79,92],[29.7,165],[30.44,150],[31.53,104],[32.42,168]]){
 teeth(t,y,40);track.haz.at(-1).lane=2
}
level.pads.push({x:X(81.75)+17,y:247,dir:1,power:810,type:'yellow',cool:0});
for(const [t,y,lane] of [
[0.25,361],[0.5,313],[0.75,289],[1,288],[1.25,321],[1.5,441],[1.75,470],[2,381],[2.25,422],
[2.5,542],[2.75,571],[3,465],[3.25,388],[3.5,318],[3.75,295],[4,202],[4.25,163],[4.5,264],[4.75,361],
[5,345],[5.25,435],[5.5,465],[5.75,372],[6,325],[6.25,308],[6.5,396],[6.75,493],[7,435],[7.25,396],
[7.5,473],[8.25,169],[8.5,257],[8.75,345],[9,433],[9.25,374],[9.5,209],[9.75,296],[10,384],
[10.25,472],[11,344],[11.25,432],[11.5,520],[11.75,461],[12,295],[12.25,383],[12.5,471],[12.75,559],
[13,500],[13.25,335],[13.5,422],[14.5,516],[14.75,516],[15,194],[15.25,194],[15.5,194],[15.75,603],
[16,319],[16.25,319],[16.5,319],[16.75,468],[17,111],[17.25,397],[17.5,228],[17.75,597],[18,597],
[18.25,597],[18.75,333],[19.5,412],[19.75,450],[20,547],[20.25,490],[20.5,390],[20.75,431],
[21,459],[21.25,370],[21.5,411],[21.75,508],[22,450],[22.25,363],[22.5,267],[22.75,308],[23,428],
[23.25,458],[23.5,368],[23.75,409],[24,506],[24.25,449],[24.5,349],[24.75,390],[25,419],[25.25,309],
[25.5,270],[26.25,319],[26.5,319],[26.75,319],[27,445,1],[27,304,2],[27.25,417,1],[27.25,162,2],
[27.5,417,1],[27.5,247,2],[27.75,417,1],[27.75,285,2],[28,502,1],[28,230,2],[28.5,698,1],[28.5,162,2],
[28.75,680,1],[28.75,288,2],[29,520,1],[29,239,2],[29.25,520,1],[29.25,184,2],[29.5,646,1],
[29.5,269,2],[29.75,597,1],[29.75,307,2],[30,589,1],[30,238,2],[30.25,674,1],[30.25,323,2],
[30.5,712,1],[30.5,361,2],[30.75,576,1],[30.75,225,2],[31,512,1],[31,123,2],[31.75,806,1],[31.75,200,2],
[32,701,1],[32,187,2],[32.25,429,1],[32.25,272,2],[32.5,492,1],[32.5,310,2],[33.25,169],[33.5,190],
[33.75,364],[34,441],[34.25,441],[34.5,441],[34.75,355],[35,234],[35.25,255],[35.5,429],[35.75,567],
[36,481],[36.25,224],[36.5,213],[36.75,387],[37,471],[37.25,450],[37.5,276],[37.75,109],[38,109],
[38.25,109],[38.5,195],[38.75,452],[39,500],[39.25,326],[39.5,279],[39.75,300],[40.5,369],[40.75,350],
[41,413],[41.25,510],[41.5,453],[41.75,414],[42,491],[42.25,433],[42.5,337],[42.75,290],[43,251],
[43.25,260],[43.5,326],[43.75,414],[44,511],[44.25,454],[44.5,354],[44.75,395],[45,515],[45.25,544],
[45.5,436],[46.25,343],[46.5,446],[46.75,361],[47,323],[47.25,351],[47.5,351],[48.25,138],[48.5,297],
[48.75,297],[49,297],[49.25,212],[49.5,174],[49.75,310],[50,369],[50.25,243],[50.5,286],[50.75,286],
[51.5,363],[51.75,285],[52,363],[52.25,441],[52.5,363],[52.75,285],[53.25,285],[53.5,363],[53.75,363],
[54,285],[54.25,285],[54.5,285],[54.75,206],[55,206],[55.25,285],[55.5,363],[55.75,441],[56,441],
[56.25,363],[57.25,227],[57.5,315],[57.75,403],[58,491],[58.25,579],[58.5,520],[58.75,354],
[59,332],[59.25,420],[59.5,507],[59.75,522],[60,610],[60.25,551],[60.5,385],[60.75,473],[61,561],
[61.25,649],[61.5,737],[61.75,678],[62,513],[62.25,490],[62.5,578],[62.75,666],[63.25,533],
[63.5,238],[63.75,129],[64,238],[64.25,239],[64.5,211],[64.75,271],[65,360],[65.25,333],[65.5,329],
[65.75,329],[66,421],[66.25,354],[66.5,307],[66.75,416],[67,464],[67.25,409],[67.5,409],[67.75,518],
[68,519],[68.25,344],[68.5,339],[68.75,399],[69.5,411],[69.75,531],[70,560],[70.25,450],[70.5,411],
[70.75,361],[71,262],[71.25,303],[71.5,416],[71.75,505],[72,448],[72.25,328],[72.5,289],[72.75,389],
[73,509],[73.25,539],[73.5,429],[73.75,390],[74,490],[74.25,520],[74.5,410],[74.75,371],[75.5,423],
[75.75,530],[76,650],[76.25,679],[76.5,569],[76.75,449],[77,410],[77.25,511],[77.5,540],[77.75,430],
[78,310],[78.25,271],[78.5,372],[78.75,492],[79,521],[79.25,411],[79.5,312],[79.75,331],[80.25,296],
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
function skyPlate(id){
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
 c.width=1360;c.height=800;
 const col=hues[id],ink='#060824';
 let seed=94+id;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function ellipse(x,y,a,b,r,fill,stroke,w){
  g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
 }
 function aura(x,y,r,color){
  const m=g.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,color);m.addColorStop(1,color.slice(0,7)+'00');
  g.fillStyle=m;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function planet(x,y,r,tilt,ring){
  aura(x,y,1.6*r,col);
  const m=g.createRadialGradient(x-r*.26,y+r*.21,0,x,y,r);
  m.addColorStop(0,'#060522');m.addColorStop(.73,'#0b1238');m.addColorStop(.96,col);m.addColorStop(1,'#a7eeff');
  ellipse(x,y,r,r,0,m);
  g.save();g.clip();
  for(let i=0;i<26;i++)ellipse(x,y-r+i*r*.08,r*1.5,r*.11,tilt,null,i%3?'#c0eaff11':'#07073636',3+rand()*13);
  g.restore();
  if(ring)for(let j=0;j<9;j++)ellipse(x,y,r*(1.53+j*.08),r*(.31+j*.024),tilt,null,j%3?col+'9a':'#befdff8f',j%3?9:3)
 }
 g.fillStyle='#050320';g.fillRect(0,0,1360,800);
 aura(300+rand()*850,120+rand()*580,859,col+'b5');
 for(let i=0;i<45;i++){
  const x=rand()*1500;
  aura(x,120+x*(id%2?.36:.47)+rand()*173,90+rand()*223,col+'24')
 }
 for(let i=0;i<970;i++){
  const x=rand()*1360,y=rand()*800,r=.5+rand()*1.63;
  if(i%42===0)aura(x,y,18,'#a6ebff90');
  g.fillStyle=i%4?'#ffffff99':'#fff6bf';g.fillRect(x,y,r,r)
 }
 if(id===0){planet(1030,253,162,-.34,true);planet(151,780,311,-.16,false)}
 if(id===1)for(let i=0;i<10;i++)planet(i*164-40,360+270*Math.cos(i*1.5),40+rand()*86,.23,i%4===0);
 if(id===2||id===7){
  for(let k=0;k<11;k++){
   const x=k*150-90,h=185+rand()*300;
   g.save();g.translate(x,id===7?0:k%2?800:0);g.scale(1,id===7||k%2===0?1:-1);
   for(let j=0;j<5;j++){
    const y=h-j*133;
    g.fillStyle=j%2?'#103259':'#0c1746';g.fillRect(0,y-126,133,128);
    ellipse(66,y,66,19,0,ink,col,5);
    for(let n=0;n<6;n++){g.fillStyle=n%2?col:'#a6eeff';g.fillRect(12+n*19,y-57,10,5)}
   }
   g.restore()
  }
 }
 if(id===3||id===11){
  for(let j=0;j<46;j++){
   g.beginPath();g.moveTo(-10,230+j*7);
   if(id===3)g.bezierCurveTo(460,1180-j*10,910,-480+j*8,1400,460);
   else g.bezierCurveTo(240,820,890,1040-j*11,1410,10+j*5);
   g.strokeStyle=j%7?col+'55':'#92ffff75';g.lineWidth=j%7?9:2;g.stroke()
  }
  if(id===11)planet(357,167,135,.4,false)
 }
 if(id===4||id===10){
  for(let i=0;i<35;i++){
   const x=rand()*1360,y=350+440*rand();
   if(id===4){
    g.lineCap='round';
    for(let j=0;j<4;j++){
     g.beginPath();g.moveTo(x,850);g.bezierCurveTo(x,680,x+92-j*57,y+110,x+99-j*64,y+rand()*82);
     g.strokeStyle=i%2?'#063751':'#07446b';g.lineWidth=34;g.stroke();
     ellipse(x+99-j*64,y+62,11,22,0,col)
    }
   }else for(let j=0;j<8;j++)ellipse(x,y,92-j*10,98-j*10,-.6,'#391343',col+'ab',4)
  }
 }
 if(id===5){planet(725,930,727,.05,false);planet(243,145,74,.1,false)}
 if(id===6)for(let j=0;j<92;j++){
  const x=rand()*1700,y=rand()*950;
  const m=g.createLinearGradient(x,y,x+230,y-123);m.addColorStop(0,'#a8ebff');m.addColorStop(1,'#8afeff00');
  ellipse(x+115,y-61,130,1+rand()*3,-.49,m)
 }
 if(id===8)for(let j=0;j<14;j++)ellipse(990,240,868-j*62,530-j*37,-.36,null,j%3?col+'74':'#deaeff95',j%3?20:4);
 if(id===9)for(let j=0;j<15;j++){
  const x=rand()*1360,y=rand()*640,r=31+rand()*96;
  aura(x,y,r*1.75,col);
  for(let i=-2;i<=2;i++){
   g.beginPath();g.moveTo(x+i*r*.31,y);g.bezierCurveTo(x-110,y+170,x+120,y+110,x+i*r*.4,y+260);
   g.strokeStyle='#ffbcdd93';g.lineWidth=3;g.stroke()
  }
  ellipse(x,y,r,r*.73,0,'#922b89','#ffadf3',4);
  ellipse(x,y+18,r*.86,r*.48,0,'#36155d',col,6)
 }
 if(id===12){
  for(let j=0;j<1400;j++){
   const t=j*.04,r=j*.54,x=710+r*Math.cos(t),y=390+r*Math.sin(t);
   ellipse(x,y,rand()*15+1,1.8,t+1.57,'#85cbff88')
  }
  aura(710,390,380,'#e584ff')
 }
 g.fillStyle='#05042249';g.fillRect(0,0,1360,800);
 return c
}
function backdrop(t){
 const i=sceneIndex(t);if(i>=2)views[i-2]=null;
 const f=i&&!calm.matches?smooth21(scenes[i][0],scenes[i][0]+.4,t):1;
 ctx.save();
 for(let j=f<1?i-1:i;j<=i;j++){
  ctx.globalAlpha=i===j?f:1;
  const c=views[j]??=skyPlate(j),u=Math.max(W*1.1/c.width,H/c.height);
  ctx.drawImage(c,(W-c.width*u)/2-W*.045*Math.sin(calm.matches?0:t*.65),(H-c.height*u)/2,c.width*u,c.height*u)
 }
 ctx.restore()
}
function panel(o,t,world){
 const l=X(o.a),w=X(o.e)-l;
 if(l+w<camX||l>camX+viewW()||o.lane&&player.lane&&o.lane!==player.lane)return;
 ctx.save();ctx.setTransform(world);ctx.translate(l,o.y);ctx.transform(1,(o.z-o.y)/w,0,o.kind==='vault'?1:-1,0,0);
 const d=o.a>=63&&o.a<69?220:o.a>=33&&o.a<40?95:54;
 const m=ctx.createLinearGradient(0,0,0,d);
 m.addColorStop(0,'#88fff3');m.addColorStop(.13,hues[sceneIndex(o.a)]);m.addColorStop(1,'#080c2e');
 ctx.fillStyle=m;ctx.beginPath();ctx.roundRect(0,0,w,d,[0,0,25,25]);ctx.fill();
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
  for(let j=0;j<11;j++){
   const p=j*2.4+.14*time,r=.68+.19*Math.cos(j+time);
   bubble(r*Math.cos(p),r*Math.sin(p),.009+j%5*.005)
  }
  ctx.restore()
 }
 if(t>=pop){
  const o=seas.at(-1),u=calm.matches?1:t-pop;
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