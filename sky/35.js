'use strict';
const duration=83,victory='飛出鏡筒了！整座望遠鏡就在你身後。',intro='藍鏡縮小，金鏡放大。沿光線找出口，跳得越高，出來的位置也越高！';
const tempo=[[0,.9],[7,1.25],[13,.7],[16,1.15],[19,1.35],[23.625,1.15],[29,.9],[36,1.25],[41,1],[47,1.35],[53,.9],[59,1.15],[65,1.25],[71,.7],[74,1.35],[77,1]];
const scenes=[[0,'鍍金主鏡'],[7,'尋星架'],[13,'倒像室'],[19,'快門排'],[23.625,'焦平面'],[29,'雙星分岔'],[36,'懸空光柵'],[41,'紅外暗房'],[47,'狹縫光譜'],[53,'校準臺'],[59,'彗尾追蹤'],[65,'鏡筒桁架'],[71,'曝光隧道'],[77,'第一道星光']];
const spawn={mode:'robot',y:159,speedF:.9,lane:0};
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const span=o=>o.lane&&player.lane!==o.lane?-Infinity:o.e;
const bounds=o=>[o.y,o.z];
level.landingFX=true;
level.exitTime=82.125;
const optics=[];
function lens(t,axis,out,mini,power=.42){
 optics.push({t,axis,out,mini,power,x:X(t)})
}
sfx.focus=small=>{
 if(AC&&soundOn)tone(small?1480:370,AC.currentTime,.17,'triangle',.18,small?370:1480)
};
level.finishFX=()=>burst(player.x,player.y,'#ffdf84',40,390);
level.interact=t=>{
 for(const l of optics){
  if(t<l.t||t-dt>=l.t-1e-7)continue;
  if(l.t===29.875)player.lane=player.y>370?1:2;
  const y=player.y;
  player.mini=l.mini;player.size=playerSize();
  player.y=l.out+(y-l.axis)*l.power;
  player.vy*=Math.min(1,l.power);
  if(l.t===82.125)player.vy=1130;
  player.grounded=false;
  const color=l.mini?'#6cffff':'#ffe47a';
  burst(l.x,y,color,12,240);burst(l.x,player.y,color,14,210);
  rings.push({x:l.x,y:player.y,r:18,life:.35,max:.35,color});sfx.focus(l.mini)
 }
};
// Primary mirror. Carry the height of a charged jump through the coating.
bed(-1,1.09,140);
tap([.875,.375],[1.875,.125],[2.5,.25],[3.375,.375],[4.375,.25],[5.25,.125],[6,.375]);
lens(1.25,300,545,true);
bed(1.38,2,455);bed(2.18,2.61,404);bed(2.9,3.5,349);
lens(3.75,460,285,false,1.28);
bed(3.95,4.5,151);bed(4.71,5.39,200);bed(5.63,6.15,160);
bed(6.49,7,254);
gate(7,'ship',296);warp(7.125,265,370);
tap([7.375,.625],[8.375,.375],[9,.5],[10.125,.75],[11.25,.375],[12,.625]);
lens(9.75,390,510,true);
gate(13,'flip',330);gate(13.25,'mirror',460);
tap([13.25,.5],[14.125,.5],[15,.75],[16.125,.375],[17.375,.5],[18,.375]);
lens(15.875,365,255,false,.6);
gate(18.625,'mirrorOff',360);
gate(19,'spider',300);warp(19.125,260,130);
// Opposed shutters. Each landing face opens before the corresponding tap.
function shutters(start,stop,beats,faces){
 tap(...beats);
 faces.forEach((y,i)=>{
  const a=i?beats[i-1]-.09:start,b=beats[i]??(stop-.01);
  bed(a,b+(i<beats.length?.11:0),y,y,i%2?'vault':'root25');
  if(i<beats.length)teeth(b+.146,y,i%2?-47:47,.073)
 })
}
shutters(19,23.625,[19.375,19.875,20.375,20.875,21.125,21.375,21.875,22.125,22.375,22.875,23.125,23.375],
 [108,570,194,509,257,421,145,534,80,640,170,546,248]);
gate(23.625,'ship',541);lens(23.625,267,410,true);
tap([23.75,.25],[24.125,.25],[25.125,.25],[25.625,.25],[26,.25],[26.5,.125],[26.75,.25],[27.25,.25],[27.625,.25],[28,.25],[28.375,.25],[28.75,.25]);
lens(25.75,410,362,false);lens(27.625,400,340,true);
warp(28.625,430,363);
gate(29,'cube',336);
bed(29,29.815,314);
lens(29.875,359,358,false,3.7);
tap(29.625,30.375,31.25,32.25,33.125,33.875,34.25,35.125);
function bridge(lane,a,e,y,z=y){bed(a,e,y,z);Object.assign(track.beds.at(-1),{lane,fold:1})}
bridge(1,30,30.51,448);bridge(1,30.7,31.52,478);bridge(1,31.7,32.5,432);
bridge(1,32.61,33.24,486);bridge(1,33.5,34.12,399);
orb(34.25,519);level.orbs.at(-1).lane=1;bridge(1,34.75,35.24,539);
bridge(2,30,30.49,122);bridge(2,30.83,31.49,173);bridge(2,31.72,32.6,95,95);
bridge(2,32.87,33.46,211);bridge(2,33.82,34.47,143);bridge(2,34.8,35.36,182);
warp(35.875,302,388);gate(36,'cube',410,{flip:true});
roof(36,36.74,488);tap(36.625,37,37.875,38.75,39.625,40,40.75);
orb(37,365,'pink');roof(37.36,37.99,347);roof(38.26,38.87,429);roof(39.08,39.87,354);
orb(40,237,'pink');roof(40.43,40.88,304);
gate(41,'ufo',372);warp(41.125,415,530);level.portals.at(-2).flip=true;
tap(41.375,41.75,42.25,43,43.375,44.125,44.625,45.25,45.5,46.375);
lens(43.875,460,248,true);
gate(47,'wave',430);warp(47.125,390,365);
tap([47.375,.5],[48.25,.75],[49.5,.375],[50.375,.625],[51.375,.5],[52.375,.375]);
gate(49,'mirror',490);gate(52.625,'mirrorOff',390);
lens(50.125,360,220,false,1.25);
gate(53,'robot',315);warp(53.125,270,170);
bed(53.125,53.75,151);tap([53.625,.375],[54.625,.25],[56.25,.125],[57,.375],[58.125,.25]);
bed(54.06,54.75,239);bed(55.03,55.75,207);
level.pads.push({x:X(55.5),y:207,dir:1,power:1190,cool:0});
bed(56,56.37,340);bed(56.62,57.13,283);bed(57.5,58.25,360);
gate(59,'ufo',320);warp(59.125,295,248);
tap(59.25,59.625,60.125,60.75,61.125,61.625,62.375,62.75,63.25,63.75,64.375);
lens(62.125,362,480,true);
gate(65,'spider',400);warp(65.125,380,110);
gate(65.375,'mirror',510);gate(70.5,'mirrorOff',320);
shutters(65.125,71,[65.625,65.875,66.125,66.375,67.375,68.25,68.5,68.75,69,70,70.5,70.75],
 [95,387,124,563,271,615,325,496,184,388,86,517,230]);
gate(71,'wave',325);gate(71.125,'flip',396);
tap([71.5,.625],[72.5,.375],[73.25,.75],[74.375,.5],[75.375,.375],[76.125,.625]);
lens(73.875,227,470,false,.52);
gate(77,'cube',350);warp(77.125,347,143);bed(77.125,77.75,124);
tap(77.625,78,78.875,79.75,80.5,80.875,81.75);
orb(78,245);bed(78.5,79,278);bed(79.22,79.87,350);bed(80.14,80.62,261);
orb(80.875,384);lens(81.25,550,427,true);
bed(81.36,81.88,316);lens(82.125,411,476,false,1.3);
const lower=[...keys.filter(k=>k[0]<29),...[30.375,31.375,32.5,33.375,34.375,35.25].map(t=>[t,.075]),...keys.filter(k=>k[0]>=36)];
// Insulating teeth block the gaps between the split rails.
for(const [t,y] of [[30.61,453],[31.49,480],[32.51,435],[33.38,477],[34.1,404],[35.38,544]]){
 teeth(t,y,54,.125);track.haz.at(-1).lane=1
}
teeth(36.86,488,-48);teeth(38.125,347,-48);teeth(39,429,-46);teeth(39.86,354,-45);teeth(40.97,304,-46);
teeth(2.12,413,53,.125);
teeth(82,285,60,.108);
hit(17.91,18.14,610,970,{art:'cell'});
hit(46.72,46.91,632,956,{art:'film'});
hit(28.49,28.59,256,363,{art:'shutter'});
hit(42.45,42.55,528,711,{art:'drum'});hit(43.7,43.8,581,994,{art:'drum'});
// Only the first beat after a restart can run slower.
level.recover=p=>{if(p.musicTime===29.125)Object.assign(p,{grounded:true,vy:0,y:314+p.size/2})};
level.restartRates=[1,0.75,0.875,1,0.875,1,0.7,0.875,0.875,1,0.75,1,1,1];
const gems=level.gems=[0,6.875,12.75,18.5625,24.375,29.125,37.525,42.325,45.875,52.9375,60.2,64.9,70.9375,76.9375].map((t)=>({t,x:X(t)-.0001,cy:620}));
const gemY=gems.map(g=>g.cy),speedY={};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=t===16?590:171,{value,sharedSound:level.portals.some(p=>p.t===t)});
level.portals.sort((a,b)=>a.t-b.t);
function camera(){
 const z=calm.matches?Number(totalTime>=level.exitTime):smooth21(level.exitTime,82.95,totalTime);
 SCALE=Math.min(H/980,W/(W<H?882:1170))*(1-.52*z);
 camX=player.x-viewW()*(.2+.56*z);
 camY=381-viewH()*.36;
 // Keep the boundary on screen during an off-course climb or fall.
 camY=Math.max(player.y-(H-101)/SCALE,Math.min(camY,player.y-27/SCALE))
}


// Machined apertures. The collision rectangles are also the outer red rims.
function baffles(art,width,list){
 for(const [t,y,z] of list)hit(t-width/2,t+width/2,y,z,{art})
}
baffles('vane',0.16,[
 [7.49,29,227],[8.1,516,714],[8.51,82,280],[9.1,482,680],
 [9.47,165,363],[10.23,467,665],[10.94,289,487],[11.39,592,790],
 [11.78,277,475],[12.23,601,799],[12.74,357,555]
]);
baffles('cell',0.26,[
 [13.51,318,466],[14.1,675,823],[14.6,251,399],[15.21,650,798],
 [15.61,141,289],[16.15,404,552],[16.63,55,203],[17.14,613,761],
 [17.69,276,424],[18.21,546,694],[18.55,154,302]
]);
baffles('shutter',0.13,[
 [24.31,-115,366],[24.31,546,1095],[24.74,-115,288],[24.74,530,1095],
 [25.13,-115,142],[25.13,366,1095],[25.5,-115,142],[25.5,318,1095],
 [26.05,-115,239],[26.05,371,1095],[26.49,-115,228],[26.49,413,1095],
 [26.91,-115,213],[26.91,415,1095],[27.35,-115,219],[27.35,404,1095],
 [28,-115,296],[28,430,1095],[28.44,-115,343],[28.44,499,1095],
 [28.69,-115,313],[28.69,518,1095]
]);
baffles('film',0.27,[
 [41.53,371,459],[41.96,573,661],[42.45,269,357],[43,700,788],
 [43.54,333,421],[44.25,468,556],[44.61,149,237],[45,426,514],
 [45.41,138,226],[45.96,468,556],[46.56,319,407]
]);
baffles('grating',0.249,[
 [47.5,-115,229],[47.5,445,1095],[47.75,-115,285],[47.75,519,1095],
 [48,-115,285],[48,519,1095],[48.25,-115,255],[48.25,445,1095],
 [48.5,-115,285],[48.5,533,1095],[48.75,-115,373],[48.75,621,1095],
 [49,-115,460],[49,650,1095],[49.25,-115,373],[49.25,621,1095],
 [49.5,-115,343],[49.5,533,1095],[49.75,-115,373],[49.75,606,1095],
 [50.5,-115,174],[50.5,425,1095],[50.75,-115,247],[50.75,513,1095],
 [51,-115,335],[51,542,1095],[51.25,-115,262],[51.25,513,1095],
 [51.5,-115,262],[51.5,513,1095],[51.75,-115,335],[51.75,586,1095],
 [52,-115,335],[52,586,1095],[52.25,-115,262],[52.25,513,1095],
 [52.5,-115,262],[52.5,513,1095]
]);
baffles('drum',0.21,[
 [59.46,79,189],[59.46,365,475],[59.83,156,266],[59.83,434,544],
 [60.33,170,280],[60.33,477,587],[60.94,109,219],[60.94,436,546],
 [61.44,241,351],[61.44,498,608],[61.84,229,339],[61.84,531,641],
 [62.54,203,313],[62.54,530,640],[62.96,307,417],[62.96,592,702],
 [63.57,362,472],[63.57,625,735],[64,371,481],[64,654,764],
 [64.34,286,396],[64.34,617,727],[64.79,286,396],[64.79,611,721]
]);
baffles('jaw',0.24,[
 [71.46,-115,216],[71.46,327,1095],[72.12,-115,125],[72.12,252,1095],
 [72.57,-115,150],[72.57,290,1095],[73.02,-115,125],[73.02,278,1095],
 [73.48,-115,122],[73.48,278,1095],[74.32,-115,386],[74.32,576,1095],
 [74.84,-115,286],[74.84,488,1095],[75.37,-115,403],[75.37,593,1095],
 [75.79,-115,330],[75.79,533,1095],[76.21,-115,374],[76.21,593,1095],
 [76.73,-115,242],[76.73,438,1095]
]);
for(const [t,y,lane=0] of [
 [0.25,159],[0.5,159],[0.75,159],[1.5,485],[1.75,467],[2.25,528],[2.5,416],
 [2.75,512],[3.25,361],[3.5,414],[4.25,170],[4.5,230],[4.75,301],[5.25,219],
 [5.5,311],[5.75,244],[6.25,288],[6.5,336],[6.75,273],[7.25,353],[7.5,280],
 [7.75,335],[8.25,425],[8.5,351],[8.75,406],[9.25,412],[9.5,502],[10.25,387],
 [10.5,441],[10.75,534],[11.25,527],[11.5,518],[11.75,576],[12.25,496],[12.5,584],
 [12.75,647],[13.25,606],[13.5,610],[13.75,522],[14.25,598],[14.5,544],[14.75,481],
 [15.25,560],[15.5,473],[15.75,380],[16.25,346],[16.5,291],[16.75,293],[17.25,513],
 [17.5,592],[17.75,537],[18.25,437],[18.5,374],[18.75,444],[19.25,127],[19.5,551],
 [19.75,551],[20.25,213],[20.5,490],[20.75,490],[21.25,402],[21.5,164],[21.75,164],
 [22.25,99],[22.5,621],[22.75,621],[23.25,527],[23.5,267],[23.75,398],[24.25,442],
 [24.5,484],[24.75,412],[25.25,221],[25.5,240],[26.25,331],[26.5,324],[26.75,305],
 [27.25,322],[27.5,329],[27.75,323],[28.25,402],[28.5,425],[28.75,353],[29.25,365],
 [29.5,326],[30.25,467,1],[30.25,141,2],[30.5,552,1],[30.5,226,2],[30.75,590,1],[30.75,264,2],
 [31.25,497,1],[31.25,192,2],[31.5,623,1],[31.5,277,2],[31.75,574,1],[31.75,315,2],[32.25,451,1],
 [32.25,114,2],[32.5,577,1],[32.5,114,2],[32.75,528,1],[32.75,240,2],[33.25,590,1],[33.25,230,2],
 [33.5,628,1],[33.5,315,2],[33.75,492,1],[33.75,353,2],[34.25,541,1],[34.25,162,2],[34.5,699,1],
 [34.5,247,2],[34.75,681,1],[34.75,285,2],[35.25,643,1],[35.25,201,2],[35.5,681,1],[35.5,327,2],
 [35.75,545,1],[35.75,278,2],[36.25,367],[36.5,469],[36.75,384],[37.25,242],[37.5,313],
 [37.75,328],[38.25,205],[38.5,341],[38.75,410],[39.25,333],[39.5,335],[39.75,250],
 [40.25,108],[40.5,179],[40.75,285],[41.25,549],[41.5,542],[41.75,528],[42.25,499],
 [42.5,411],[42.75,470],[43.25,548],[43.5,497],[43.75,482],[44.25,341],[44.5,327],
 [44.75,312],[45.25,426],[45.5,338],[45.75,250],[46.25,475],[46.5,497],[46.75,483],
 [47.25,321],[47.5,321],[47.75,409],[48.25,321],[48.5,409],[48.75,497],[49.25,497],
 [49.5,409],[49.75,497],[50.25,292],[50.5,292],[50.75,380],[51.25,380],[51.5,380],
 [51.75,468],[52.25,380],[52.5,380],[52.75,468],[53.25,170],[53.5,170],[53.75,230],
 [54.25,292],[54.5,258],[54.75,318],[55.25,302],[55.5,273],[55.75,452],[56.25,359],
 [56.5,451],[56.75,384],[57.25,411],[57.5,459],[57.75,379],[58.25,439],[58.5,510],
 [58.75,423],[59.25,229],[59.5,317],[59.75,368],[60.25,397],[60.5,411],[60.75,283],
 [61.25,422],[61.5,436],[61.75,451],[62.25,457],[62.5,440],[62.75,454],[63.25,483],
 [63.5,571],[63.75,512],[64.25,540],[64.5,522],[64.75,537],[65.25,107],[65.5,107],
 [65.75,375],[66.25,551],[66.5,283],[66.75,283],[67.25,283],[67.5,603],[67.75,603],
 [68.25,603],[68.5,337],[68.75,484],[69.25,376],[69.5,376],[69.75,376],[70.25,98],
 [70.5,98],[70.75,505],[71.25,242],[71.5,287],[71.75,242],[72.25,196],[72.5,242],
 [72.75,196],[73.25,242],[73.5,196],[73.75,151],[74.25,484],[74.5,484],[74.75,396],
 [75.25,484],[75.5,484],[75.75,396],[76.25,484],[76.5,396],[76.75,308],[77.25,143],
 [77.5,143],[77.75,228],[78.25,424],[78.5,406],[78.75,297],[79.25,420],[79.5,369],
 [79.75,369],[80.25,446],[80.5,280],[80.75,406],[81.5,341],[81.75,328]
])level.coins.push({t,x:X(t),y,lane});
const paired=new Map();
for(const c of level.coins)if(c.lane){
 const mate=paired.get(c.t);
 if(!mate)paired.set(c.t,c);
 else Object.defineProperty(c,'banked',{get:()=>mate.banked,set:v=>{mate.banked=v}})
}
level.coinMax=level.coins.length-paired.size;

// Astronomical plates are rendered once at a fixed aspect ratio.
const spectrum=['#ff9316','#427bff','#04e0bd','#9961ff','#ae71ff','#2264ff','#0fdcd4','#f8a239','#572bff','#ffae30','#00aaff','#b175ff','#45efbc','#ff7725'];
function plate(id){
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
 c.width=1280;c.height=720;
 let seed=412+id;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const hue=spectrum[id],dark='#080928';
 function path(v,fill,line,w=2){
  g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}
  if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}
 }
 function glow(x,y,r,col){
  const m=g.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,col);m.addColorStop(1,col.slice(0,7)+'00');
  g.fillStyle=m;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function star(x,y,s){
  glow(x,y,3*s,'#b7eaff8c');
  glow(x,y,s*.63,'#fffbee');
  g.save();g.translate(x,y);g.scale(s,s);
  g.fillStyle='#fff9e9cf';g.beginPath();g.moveTo(0,-1.4);
  for(let j=0;j<4;j++){g.quadraticCurveTo(.045,-.045,1.4,0);g.rotate(Math.PI/2)}
  g.fill();g.restore()
 }
 function beam(x,y,v,u,w){
  path([x,y,v,u],null,dark,w);path([x,y,v,u],null,'#506395',w*.48);path([x,y,v,u],null,'#161536',w*.34)
 }
 g.fillStyle='#070521';g.fillRect(0,0,1280,720);
 glow(840,200,896,hue+'ac');glow(140,635,640,spectrum[(id+3)%14]+'8d');
 for(let i=0;i<128;i++){
  const x=rand()*1540-120,y=(id%2?690-x*.45:x*.53)+rand()*235-120;
  glow(x,y,rand()*150+48,(i%3?hue:'#c088ff')+'20')
 }
 for(let i=0;i<1150;i++){
  const x=rand()*1280,y=rand()*720,r=rand()**4*2+.65;
  g.fillStyle=i%3?'#fffde5a6':'#a8efff';g.fillRect(x,y,r,r);
  if(i%83===0)star(x,y,r*7)
 }
 switch(id){
 case 0: // Segmented gold mirror with individually bevelled facets.
  g.translate(855,344);g.rotate(-.24);g.scale(.79,1);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   if(Math.abs(i+j)>2||!i&&!j)continue;
   const x=i*171,y=(j+i/2)*198,pts=[];
   for(let k=0;k<=6;k++)pts.push(x+111*Math.cos(k*Math.PI/3),y+111*Math.sin(k*Math.PI/3));
   const m=g.createLinearGradient(x-65,y-100,x+60,y+95);
   ['#ffde75','#974109','#f99815','#58200f'].forEach((v,i)=>m.addColorStop(i/3,v));
   path(pts,m,'#ffe6a4',4);path([x-54,y-92,x+52,y-92,x+105,y],null,'#fff2ac',5)
  }
  for(let i=0;i<3;i++){g.rotate(2*Math.PI/3);beam(0,0,670,0,24)}
  star(0,0,112);break;
 case 1:case 11:
  g.translate(620,295);g.rotate(id===1?-.44:.16);
  for(let i=-5;i<6;i++){
   const x=i*188;
   for(const d of [-1,1]){
    const h=id===1?225:138+Math.abs(i)*41;
    beam(x,d*h,x+188,d*(h+130),20);beam(x,d*(h+130),x+188,d*h,19);
    beam(x,d*h,x+188,d*h,30);g.fillStyle=hue;g.fillRect(x+6,d*h,71,6)
   }
   if(id===1&&i%2)beam(x,-242,x,242,16)
  }
  break;
 case 2:case 5:
  for(const side of [-1,1]){
   g.save();g.translate(640,360);g.scale(1,side);
   if(id===2){
    for(let i=0;i<25;i++){
     const x=i*58-686,h=90+188*rand();
     g.fillStyle=i%2?'#05283c':'#101739';g.fillRect(x,h,50,420);
     for(let j=0;j<8;j++){g.fillStyle=j%3?hue:'#d3fefd';g.fillRect(x+9,h+21*j,26,4)}
    }
   }else{
    const x=side*174;glow(x,177,288,side<0?'#ff52bd':'#08e3ff');star(x,177,114);
    for(let j=0;j<18;j++)path([-700,80+j*14,x,177,720,330-j*12],null,'#fff8fc66',2)
   }
   g.restore()
  }break;
 case 3:case 6:case 12:
  for(let i=0;i<20;i++){
   const z=(i/20)**2,w=88+z*1100,h=56+z*562,x=id===6?226:831;
   if(id===6)path([x-w,-10,x-w,h,x+w,h,x+w,-10],null,hue+'99',3+i*.31);
   else{
    let v=[x-w,316-h,x+w,316-h,x+w*.58,316+h,x-w*.58,316+h,x-w,316-h];
    path(v,null,dark,7+i);path(v,null,i%4?hue:'#fffafe',2+i*.14)
   }
  }
  if(id!==6)star(831,316,77);break;
 case 4:case 7:
  g.translate(600,330);g.rotate(id===4?-.29:.48);
  for(let i=-5;i<6;i++){
   const x=i*171,h=id===4?108:275;
   for(let j=-2;j<=2;j++){
    const y=j*(h+12);
    g.fillStyle='#0c0a2b99';g.fillRect(x,y,159,h);
    g.strokeStyle=hue;g.strokeRect(x,y,159,h);
    if(id===7)star(x+rand()*150,y+rand()*250,17+rand()*36);
    else for(let k=0;k<4;k++){g.fillStyle='#ffbfd55c';g.fillRect(x+15+34*k,y+9,17,4)}
   }
  }break;
 case 8:
  for(let j=0;j<72;j++){
   const y=j*14-121;
   path([-40,540-j*4,470,336,1390,y],null,'hsla('+j*4+',100%,65%,.53)',6)
  }
  glow(470,336,120,'#fdffff');break;
 case 9:
  for(let i=0;i<11;i++){
   const x=i*148-64,y=320+rand()*350;
   beam(x,y,x,840,44);
   path([x-99,y-82,x+88,y+42,x+21,y+56,x-40,y+16],dark,'#ffb365',5);
   path([x-60,y-58,x+39,-8],null,'#ffdf9077',4)
  }break;
 case 10:
  for(let i=0;i<153;i++){
   const x=348+rand()*935,y=rand()*604;
   path([x,y,x-440-rand()*700,y+rand()*210+40],null,'#48cdff58',rand()*5);
   if(i%7===0)star(x,y,18)
  }break;
 case 13:
  glow(990,315,675,'#ac34ff9a');
  for(let i=0;i<68;i++)path([0,rand()*900-50,854,328,1340,rand()*720],null,'#ffd78140',rand()*6);
  glow(854,328,252,'#ffc75a');star(854,328,164)
 }
 g.resetTransform();g.fillStyle=id===4||id===3||id===12?'#07063287':'#06052447';g.fillRect(0,0,1280,720);
 return c
}
function backdrop(t){
 const i=sceneIndex(t),f=i&&!calm.matches?smooth21(scenes[i][0],scenes[i][0]+.36,t):1;
 if(i>1)views[i-2]=null;
 for(let j=f<1?i-1:i;j<=i;j++){
  const c=views[j]??=plate(j),s=Math.max(W*1.07/1280,H/720);
  ctx.globalAlpha=j===i?f:1;
  ctx.drawImage(c,(W-s*1280)*.55+W*.03*Math.sin(calm.matches?0:t*.45),(H-s*720)*.5,1280*s,720*s)
 }
 ctx.globalAlpha=1
}

// A cutaway of the same tube the player exits. The objective stays fixed at the last lens.
function telescope(){
 const x=X(82.125);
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
level.underlay=(t,world)=>{
 ctx.save();ctx.setTransform(world);
 if(t>=level.exitTime){
  // After launch, reveal the objective, truss, instrument bay and photovoltaic wings.
  ctx.globalAlpha=calm.matches?1:smooth21(82.125,82.46,t);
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
  for(let j=-1;j<=1;j++){
   const h=j*(l.power>2?45:86),z=l.out-l.axis;
   poly([-167,h,0,h,0,z+h*l.power,176,z+h*l.power],null,col+'ad',8);
   poly([-167,h,0,h,0,z+h*l.power,176,z+h*l.power],null,'#eeffff',1.6)
  }
  // A live image of the approach height on the far side of the glass.
  if(player.x<l.x&&l.x-player.x<550){
   const v=l.out-l.axis+(player.y-l.axis)*l.power;
   circle(70,v,16,'#0a1039',col,5);
   circle(70,v,6,'#ffffff')
  }
  const g=ctx.createLinearGradient(-43,0,43,0);
  g.addColorStop(0,'#fcffff');g.addColorStop(.35,col+'33');g.addColorStop(.8,col+'a6');g.addColorStop(1,col);
  ctx.beginPath();ctx.moveTo(0,-r);ctx.bezierCurveTo(58,-r*.74,58,r*.74,0,r);
  ctx.bezierCurveTo(-58,r*.74,-58,-r*.74,0,-r);ctx.fillStyle=g;ctx.fill();
  ctx.lineWidth=5;ctx.strokeStyle=col;ctx.stroke();
  for(const d of [-1,1]){
   ctx.fillStyle='#0b1632';ctx.fillRect(-34,d*r-13,68,26);
   ctx.fillStyle=col;ctx.fillRect(-29,d*r-6,58,12)
  }
  ctx.restore()
 }
 ctx.restore()
};
function panel(o,t,world){
 if(t>=level.exitTime)return;
 const x=X(o.a),w=X(o.e)-x;
 if(x+w<camX||x>camX+viewW()||o.lane&&player.lane&&player.lane!==o.lane)return;
 const s=sceneIndex(o.a),d=s===3?151:s===11?88:s===9?263:s===0?107:52;
 ctx.save();ctx.setTransform(world);ctx.translate(x,o.y);ctx.scale(1,o.kind==='vault'?1:-1);
 const c=o.lane===2?'#ff90ed':'#60f6ff';
 const g=ctx.createLinearGradient(0,0,0,d);
 g.addColorStop(0,c);g.addColorStop(.14,'#13416e');g.addColorStop(1,'#070c26');
 poly([0,0,w,0,w,d*.52,w-18,d,18,d,0,d*.52],g,'#718fc6',3);
 ctx.fillStyle='#efffff';ctx.fillRect(0,0,w,7);
 for(let i=16;i<w-7;i+=43){
  circle(i,21,6,'#0c1027',c,2);
  if(d>55)poly([i,36,Math.min(i+25,w-12),d-12],null,s===3?'#9882ff':'#e2ab55',8)
 }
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
function routeArt(t,world){
 if(t>=level.exitTime)return;
 ctx.save();ctx.setTransform(world);
 ctx.restore()
}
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
