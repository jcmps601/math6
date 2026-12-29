'use strict';
// Local clearance: start, end, vertical relief, inset per side (seconds).
level.clearance=[
 [0,15,22,0.033],
 [16,25,55,0.03],
 [37,43,48,0.04],
 [45,55,46,0.04],
 [56,64,27,0.04],
 [65,73,65,0.04],
 [73,77,29,0.045]
];

const duration=78, victory='展翼成功！', spawn={y:139}, intro='雙船一起飛！上船會被風吹高，看好上方紅齒，提早放手。';
const tempo=[[0,1],[3.75,1.2],[11.75,1],[16,1.1],[20,.75],[23.5,.9],[25.5,1],[27,1.1],[31.5,1.2],[39,1.3],[45,1],[52,1.1],[58,1.2],[65,1.3],[73,.85]];
// Vertical wall pitches out on its sliding hinge. Only the projected span is solid.
function opening(o,t){return o.fold?smooth21(o.fold-1.15,o.fold,t):1}
function span(o,t){return o.a+(o.e-o.a)*(.16+.84*opening(o,t))}
function height(o,q,t){
 let h=o.y+(o.z-o.y)*(q-o.a)/(span(o,t)-o.a);
 if(o.fold){
  const k=opening(o,t);
  h+=(1-k)*(X(q)-X(o.a))*1.25/(.16+.84*k);
  if(o.a===9||o.a===58.17)h-=(1-k)*(o.y-(o.a===9?536:456))
 }
 if(o.a===38.1)h-=Math.min(900,1400*Math.max(0,t-39)**2);
 if(o.a===76.5)h-=165*(1-smooth21(75,76.33,t));
 return h
}
function bounds(o,t){
 const shift=o.open?o.open*160*(1-smooth21(o.a-1.18,o.exit?o.e:o.a-.32,t)):0;
 return [o.y+shift,o.z+shift]
}
// Launch along the fold. Short robot taps fit under the braces.
bed(-2,0,120);bed(0,.65,120,0);bed(.65,1.14,0);bed(1.24,1.88,76);bed(1.985,2.68,155);
bed(2.98,3.55,124);bed(3.74,4.98,165);teeth(1.13,0,46);teeth(1.9,76,62);teeth(3.63,124);
tap(.875,1.625,2.5,3.375);
gate(3.75,'robot',202);
tap([4,.1],[4.75,.4],[5.75,.1],[6.5,.4]);
for(const [t,y] of [[4,165],[5.75,273],[36,459]]){
 teeth(t+.21,y,23,.09);hit(t+.08,t+.36,y+158,y+225,{down:true})
}
bed(5.11,5.95,273);bed(5.95,6.34,273,249);bed(6.34,6.73,249);bed(6.86,7.48,359);
teeth(5.02,165,46);teeth(6.78,249,45);
gate(7.125,'cube',393);
level.pads.push({x:X(7.28)+17,y:359,dir:1,power:1020,type:'yellow',cool:0});
orb(7.75,548);orb(8.25,655,'pink');tap(7.75,8.25);
bed(8.66,10.6,536);roof(9,10.48,819,819,8.98);bed(10.6,11.65,536,434);
roof(10.48,11.55,819,726,10.43);roof(11.55,12.29,726,726,11.5);
gate(9,'spider',568);tap(9.5,10.25,11.375);
hit(9.72,10.05,536,682);hit(10.56,11.09,640,811,{down:true});hit(11.53,11.74,398,578);
gate(11.75,'cube',706,{flip:true});tap(12.125,13,14.25,15);
roof(12.47,13.19,650);roof(13.38,14.48,559);roof(14.63,15.2,601);roof(15.37,16,510);
teeth(12.4,726,-57);teeth(13.28,650,-74);teeth(14.53,559,-40);teeth(15.27,601,-61);
gate(16,'normal',490);gate(16,'ship',490);
tap([16.875,.75],[18,.375],[18.875,.5],[20,.375],[20.875,.25]);
bed(16.65,21,54);bed(21,21.5,54,0);
gate(21.5,'mini',105);gate(21.5,'dual',162);warp(21.5,106,78);
level.linked=true;
level.coast=(p,on,h)=>p.dual?p.vy+((on?230:-184)-p.vy)*(1-Math.exp(-h*15)):glide31(p,on,h);
level.interact=t=>{
 if(!player.dual)return;
 if(Math.abs(t-21.9375)<dt/2||Math.abs(t-23.75)<dt/2){
  burst(player.x,player.twin.y,'#a6edff',12,165);sfx.pad()
 }
 const wind=55*(smooth21(21.9375,22.35,t)-smooth21(22.55,22.9,t))+68*(smooth21(23.75,24.15,t)-smooth21(24.25,24.6,t));
 player.twin.y=player.y+176+wind;
 player.twin.rot=-player.vy/900;
};
level.drawTwin=()=>{
 poly([-21,20,24,20,13,4,-12,4],'#e2e8f0','#0f172a',3);
 ctx.fillStyle='#ff85cd';ctx.fillRect(-21,15,45,5);drawCubeFace(0,-9,27,0)
};
bed(21.5,25.35,0);roof(21.5,25.35,440);
tap([21.75,.5],[22.75,.375],[23.6875,.5],[24.625,.4375],25.625,26.375);
teeth(22.18,0,43);hit(22.41,22.55,395,820,{twin:true,down:true});
teeth(23.16,0,37);hit(23.2,23.32,361,820,{twin:true,down:true});
teeth(24.14,0,39);hit(24.35,24.46,448,820,{twin:true,down:true});
teeth(25.03,0,52);hit(25.14,25.26,399,820,{twin:true,down:true});
gate(25.375,'dualOff',101);gate(25.375,'cube',98);warp(25.375,98,208);
bed(25.375,25.87,196);bed(26,26.59,160);bed(26.73,27.89,80);
teeth(25.86,196,36);teeth(26.65,160,34);
gate(26.985,'big',108);gate(27,'ball',108);tap(27.5,28.375,29.625,30.375);
roof(27.1,28.83,420,420,27.34);bed(28.57,30.02,80);roof(29.12,30.8,350,350,29.43);
bed(30.62,32.37,150);
hit(27.96,28.28,70,220);hit(28.89,29.35,259,420,{down:true});hit(30.04,30.29,80,181);hit(30.78,31.14,269,402,{down:true});
gate(31.5,'cube',169);tap(32.125,32.875,34,34.5,[36,.1],[37.375,.4]);
bed(32.48,33.1,233);bed(33.24,34.22,313);orb(34.5,389);
bed(34.94,36.15,459);bed(36.15,36.65,459,425);bed(36.65,37.64,425);
gate(35.42,'robot',483);bed(37.76,38.1,541);bed(38.1,39,541,665);gate(38.5,'cube',634);
teeth(32.39,150,48);teeth(33.14,233,50);hit(34.29,34.83,90,325);teeth(37.66,425,52);
// Drop and wave. Split around a suspended red crystal.
gate(39.575,'wave',190);
tap([40.125,.625],[41.125,.5],[42,.375],[42.875,.625],[44,.625],
 [45.125,.875],[46.625,.375],[47.625,.375]);
bed(48.28,49.13,30);bed(49.38,50.15,143);bed(50.32,51.47,188);bed(51.67,52.92,219);bed(53.09,54,97);bed(54.28,55.88,230);bed(56.02,57.14,290);
gate(48.25,'ufo',175);
tap(48.75,49.125,49.5,50,50.75,51.25,52.125,52.5,53.625,54,54.375);
gate(55,'cube',308);tap(55.625,56.875);warp(57.175,429,475);
bed(57.175,59.12,456);gate(58,'spider',475);
tap(58.75,59.5,60.625,61.625,62.875,63.75);
roof(58.17,59.78,707,707,58.14);bed(59.25,60.87,352,275);roof(60.09,61.83,595,595,60.54);
hit(58.96,59.32,416,551);hit(59.79,60.34,498,688,{down:true});hit(60.83,61.21,205,392);
gate(61.125,'cube',576,{flip:true});
roof(62,63.05,512);roof(63.23,63.98,445);roof(64.15,65,522);
teeth(61.88,595,-63);teeth(63.14,512,-64);teeth(64,445,-42);
gate(65,'normal',503);gate(65,'ship',503);
tap([65.375,1.125],[67.5,.875],[69.5,1.25],[71.625,.875]);
bed(72.6,73.96,95);bed(74.13,75.1,155);bed(75.8,76.45,287);bed(76.5,81,360);
gate(73,'cube',205);
orb(75.375,250);
teeth(73.99,95,56);teeth(75.13,155,60);teeth(76.49,287,52);
tap(73.75,74.875,75.375,76.25);
// Staggered blade tips; red edges move with their collision bounds.
const high=(a,e,y,opt={})=>hit(a,e,y,y+300,{down:true,...opt});
const low=(a,e,y,opt={})=>hit(a,e,Math.max(0,y-410),y,opt);
high(16.83,17.19,285);low(17.57,17.89,238);high(18,18.17,390);low(18.4,18.59,220);
high(18.84,19.17,317);low(19.34,19.55,186);high(19.98,20.23,211);low(20.36,20.53,69);high(20.76,21,200);low(21.18,21.28,49);
high(39.98,40.26,165);low(40.66,40.84,143);high(41.05,41.17,232);
low(41.53,41.68,174);high(41.96,42.08,280);low(42.32,42.41,192);high(42.79,42.95,253);
low(43.36,43.56,192);high(43.95,44.08,290);low(44.54,44.75,225);
high(45.86,46.17,566);low(45.46,46.16,9);
hit(45.7,46.15,236,316,{crystal:true});
low(46.87,47.09,225);high(47.51,47.76,356);low(47.92,48.07,199);
level.lowerCue=t=>t>=45.25&&t<46.125&&player.y<255;
const lower=keys.map(([t,d])=>t===45.125?[45.625,.175]:t===46.625?[46,1.075]:[t,d]);
teeth(49,30,39);teeth(49.86,143,49);teeth(51.51,188,46);
teeth(52.76,219,82);high(53.34,53.65,249);teeth(53.89,97,38);teeth(54.62,230,37);
teeth(55.89,230,53);teeth(57.135,290,74);
low(66.14,66.85,452,{open:1});high(67.36,67.86,555,{open:-1});
low(68.22,68.62,395);high(69.31,69.92,386,{open:-1});
low(70.52,71,352,{open:1,exit:true});high(71.52,72.04,448);low(72.38,72.7,317);
for(const [t,value] of tempo.slice(1))gate(t,'speed',0,{value});
level.portals.sort((a,b)=>a.t-b.t);
// Only the first beat after a restart can run slower.
level.restartRates=[1,1,0.75,1,1,1,1,1,0.875];
// tick, x, y, vy, mode, speed, restart overrides
const gems=level.gems=savePoints([
 [1710,3386,389.950520833,-450.625,"cube",1.2,{grounded:false,rot:-25.364385831,lastGround:6.5}],
 [3825,7475.75,491,0,"cube",1,{gdir:-1,rot:-36.128327232,lastGround:15.933333333,usedOrbs:[0,1]}],
 [4651,9063.175,287.405322943,348.873595772,"ship",1.1,{grounded:false,rot:-36.128318565,lastGround:15.995833333,glideTrim:0,glideOn:0.5,glideAge:0.004166667,glideDown:false,usedOrbs:[0,1]}],
 [7995,14831,357.729166667,-365,"cube",1.2,{grounded:false,rot:-90.32590238,usedOrbs:[0,1]}],
 [8790,16500.5,445.7,0,"robot",1.2,{rot:-100.499302155,lastGround:36.620833333,usedOrbs:[0,1,2]}],
 [10680,20700.5,436.315666667,-338.52,"wave",1.3,{size:30,grounded:false,rot:-106.755057569,lastGround:39,usedOrbs:[0,1,2]}],
 [13905,26656.625,475,0,"cube",1.1,{rot:-111.526539203,lastGround:57.933333333,usedOrbs:[0,1,2]}],
 [15540,30087.5,503,0,"cube",1.2,{gdir:-1,rot:-119.380099246,lastGround:64.745833333,usedOrbs:[0,1,2]}]
]);
// Sampled from the upper route in the engine. The lower arc is a guide only.
for(const [t,y] of [[1.125,145],[1.875,221],[2.75,300],[3.625,269],[4.25,268],[5,293],[6,376],[6.75,377],[8,704],[8.5,790],[9.75,800],[10.5,555],[11.625,707],[12.375,581],[13.25,505],[14.5,414],[15.25,456],[16.25,449],[16.5,337],[16.75,224],[17,145],[17.25,200],[17.5,293],[17.75,356],[18,285],[18.25,276],[18.5,334],[18.75,264],[19,185],[19.25,240],[19.5,303],[19.75,232],[20,120],[20.25,111],[20.5,169],[20.75,99],[21,83],[21.25,128],[22.125,103],[22.875,73],[23.75,48],[24.5,107],[25.875,308],[26.625,272],[27.75,185],[28.625,315],[29.875,185],[30.625,245],[32.375,295],[33.125,378],[34.25,458],[34.75,566],[36.25,562],[37.625,553],[39.25,595],[39.75,182],[40,98],[40.25,98],[40.5,182],[40.75,267],[41,182],[41.25,182],[41.5,267],[41.75,267],[42,182],[42.25,267],[42.5,267],[42.75,182],[43,182],[43.25,267],[43.5,352],[43.75,267],[44,182],[44.25,267],[44.5,352],[44.75,352],[45,267],[45.25,267],[45.5,332],[45.75,397],[46,462],[46.25,397],[46.5,332],[46.75,332],[47,397],[47.25,332],[47.5,267],[47.75,267],[48,332],[48.5,154],[48.75,49],[49,137],[49.25,188],[49.5,202],[49.75,290],[50,231],[50.25,319],[50.5,260],[50.75,207],[51,295],[51.25,236],[51.5,324],[51.75,265],[52,238],[52.25,300],[52.5,315],[52.75,403],[53,343],[53.25,178],[53.5,116],[53.75,178],[54,193],[54.25,281],[54.5,332],[54.75,346],[55.875,375],[59,688],[59.75,347],[60.875,576],[61.875,450],[63.125,367],[64,300],[65.25,461],[65.5,382],[65.75,437],[66,530],[66.25,622],[66.5,715],[66.75,712],[67,605],[67.25,492],[67.5,380],[67.75,371],[68,458],[68.25,551],[68.5,614],[68.75,543],[69,431],[69.25,318],[69.5,206],[69.75,197],[70,284],[70.25,377],[70.5,469],[70.75,562],[71,559],[71.25,452],[71.5,339],[71.75,261],[72,315],[72.25,408],[72.5,500],[72.75,498],[74,240],[75.125,300],[75.625,408],[76.5,432]])level.coins.push({x:X(t),y,t});
sky.src='img/game/jz401-sky.webp';
const points=[[0,147],[1,148],[3,239],[4.75,302],[6.6,414],[7.3,530],[8.3,678],[10,666],[11.5,586],[12.6,571],[15,430],[15.7,329],[16,328],[17,240],[18.6,265],[20,160],[21.5,200],[23.6,202],[24.7,211],[26.6,209],[28,240],[32,240],[33.4,410],[35,513],[37,543],[38.6,405],[39.25,390],[40.1,191],[43,223],[44.56,324],[45.6,313],[47.5,265],[48.7,172],[51,279],[52.5,254],[53.5,232],[55.4,323],[57,486],[58.6,554],[60.4,458],[62,459],[64,412],[65,511],[66.3,550],[67.7,471],[68.4,421],[69.5,339],[70.7,437],[72,379],[73.4,243],[75,303],[77,412],[80,412]];
function camera(snap){
 const t=totalTime,band=(a,b)=>smooth21(a-1,a,t)-smooth21(b,b+1,t);
 const zoom=1-.16*(band(8,11.8)+band(57.9,61.5))-.28*band(38.3,39.66)-.11*band(15.4,16.25)-.19*band(44.35,46.5)-.12*band(21.25,23.56)-.12*band(65,72.4)-.24*smooth21(76,78,t);
 SCALE=Math.min(H/650,W/(W<H?790:940))*zoom;
 const i=points.findIndex(p=>p[0]>t),[a,b]=points[i-1],[c,d]=points[i];
 const targetY=b+(d-b)*smooth21(a,c,t)-viewH()*.49;
 const targetX=player.x-viewW()*((W<H?.185:.255)+.29*smooth21(76.5,78,t));
 camX=snap?targetX:camX+(targetX-camX)*14*dt;
 camY=snap?targetY:camY+(targetY-camY)*5.5*dt
}
const navy='#082958',ice='#9efaff',sun='#ffca52';
const scenes=[[0,'雲海晨光'],[7.25,'機翼骨架'],[21.5,'翼背晴空'],[38.875,'翼下深谷'],[49,'外翼星海'],[65,'展翼日出']];
// Bake the distant layers at load/resize. Only two opaque plates are needed during a dissolve.

function skyPlate(id){
 // These opaque layers are drawn once and read back into the game every frame.
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true,alpha:false});
 const h=Math.min(220,H),w=Math.ceil(h*W/H*1.08);
 c.width=w;c.height=h;
 const colors=[
  ['#18286c','#8869ae','#ffa878'],['#050f35','#227ca5','#091534'],
  ['#041954','#147fcc','#85e6ff'],['#130e37','#573873','#090e2b'],
  ['#070724','#292167','#2361a4'],['#341654','#c75578','#ffbd60']
 ][id];
 const grad=g.createLinearGradient(0,0,0,h);
 colors.forEach((v,i)=>grad.addColorStop(i*.5,v));g.fillStyle=grad;g.fillRect(0,0,w,h);
 function glow(x,y,r,color){
  const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');
  g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
 }
 // Distant folded solar sails, above the curve of Earth.
 if(id>0&&id<5){
  g.save();g.translate(w*(id%2?.32:.66),h*(id===3?.31:.4));g.rotate(id*.51);
  for(let k=0;k<id+1;k++){
   const a=h*(.37+.08*Math.sin(k+id));
   g.rotate(6.28/(id+1));
   const light=g.createLinearGradient(0,0,a,0);
   light.addColorStop(0,'#fdcf8252');light.addColorStop(1,'#ffbe7000');
   g.fillStyle=light;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(a*.5,6,a,-a*.53);
   g.lineTo(a,a*.4);g.closePath();g.fill()
  }
  g.restore()
 }
 // The cloud texture is distant. The planet extends beyond the frame.
 if(sky.naturalWidth&&(id===0||id===2||id===5)){
  const s=Math.max(w/sky.naturalWidth,h/sky.naturalHeight)*1.2;
  g.globalAlpha=.35;
  g.drawImage(sky,(w-s*sky.naturalWidth)*.64,(h-s*sky.naturalHeight)*.65,sky.naturalWidth*s,sky.naturalHeight*s);
  g.globalAlpha=1
 }
 const dawn=id===0||id===5;
 glow(w*(id===5?.83:.15),h*.12,h*.88,dawn?'#ffb86aa3':'#4ec6ff75');
 const R=Math.max(h*1.4,w*1.1),x=w*(id%2?.8:.2),y=R+h*(id===4?.68:.81);
 const rim=g.createRadialGradient(x,y,0,x,y,R+h*.24);
 const edge=R/(R+h*.24);
 rim.addColorStop(0,'#081637');rim.addColorStop(edge-.08,'#183677');
 rim.addColorStop(edge-.012,dawn?'#ad717f':'#368fbc');
 rim.addColorStop(edge,dawn?'#ffc489':'#88e3f4');
 rim.addColorStop(edge+.018,dawn?'#ffad7660':'#46cdff50');
 rim.addColorStop(1,'#2488ff00');
 g.fillStyle=rim;g.fillRect(0,0,w,h);
 g.fillStyle='#080f3d60';g.fillRect(0,0,w,h);
 return c
}
function backdrop(t){
 if(!views.length)views=scenes.map((_,i)=>skyPlate(i));
 const i=sceneIndex(t+.8),mix=i?smooth21(scenes[i][0]-.8,scenes[i][0]+.8,t):1;
 const x=Math.round(-.04*W*(1+(calm.matches?0:Math.sin(t*.157)))),w=Math.ceil(W*1.08);
 if(mix<1)ctx.drawImage(views[i-1],x,0,w,H);
 ctx.globalAlpha=mix;ctx.drawImage(views[i],x,0,w,H);ctx.globalAlpha=1;
}
// Platform rail sits exactly on the contact edge. A dotted chord marks the resting angle.
function panel(o,t,world){
 const x=X(o.a),e=X(span(o,t));if(e<camX||x>camX+viewW())return;
 const a=height(o,o.a,t),b=height(o,span(o,t),t),up=o.kind==='vault',len=Math.hypot(e-x,b-a);
 ctx.save();ctx.setTransform(world);
 const hinged=o.fold&&t<o.fold;
 if(hinged||o.a===76.5&&t<76.33){
  ctx.setLineDash([12,9]);poly([x,o.y,X(o.e),o.z],null,'white',5);ctx.setLineDash([]);
  circle(X(o.e),o.z,9,ice,navy,3)
 }
 ctx.translate(x,a);ctx.rotate(Math.atan2(b-a,e-x));ctx.scale(1,up?1:-1);
 const wing=o.a>=8.66&&o.a<16||o.a>=57.17&&o.a<65;
 if(wing){
  // The same silver spar and radially striped pivot wrap round the two faces.
  const flip=smooth21(o.a-1.4,o.a-.14,t);
  ctx.save();ctx.translate(0,21);
  ctx.scale(1,.15+flip*.85);
  poly([0,0,len,0,len*.87,114,len*.26,163,0,66],'#d4f2ffe8','#fee0a1',4);
  poly([0,0,len*.89,105,len*.26,159],'#84b9e8');
  for(let i=1;i<=6;i++){
   const u=i/7;
   poly([len*u,0,len*(.25+u*.59),153-44*u],null,'#fff',4)
  }
  poly([0,13,len*.72,74,len*.26,125],'#155aa4',sun,4);
  poly([0,13,len*.54,69,len*.23,88],ice);
  ctx.restore();
  const hub=len*.26;
  ctx.save();ctx.translate(hub,70);ctx.rotate((1-opening(o,t))*Math.PI);
  circle(0,0,32,'#123e7c',sun,4);circle(0,0,22,null,'#fff',2);
  for(let i=0;i<4;i++){ctx.rotate(Math.PI*.5);poly([-6,3,0,26,6,3],i===0?sun:ice)}
  circle(0,0,8,'#fff',sun,3);ctx.restore()
 }
 ctx.restore();
 // dreamTile uses screen coordinates. Limit its depth to keep the folding sails visible.
 dreamTile(ctx,SX(x),SX(e),SY(a),SY(b),SCALE,o.kind)
}
// Display heights for speed triggers (their physics data has cy=0).
const speedY={3.75:325,11.75:580,16:373,20:219,23.5:193,25.5:288,27:340,31.5:330,39:790,45:353,52:335,58:635,65:386,73:345};
const gemY=[0,448,567,191,232,746,440,525,574];
function routeArt(t,world){
 if(t>=19&&t<24.6){
  ctx.save();ctx.setTransform(world);
  for(const q of [21.9375,22.125,22.3125,23.75,23.9375,24.125]){
   const x=X(q);poly([x-16,207,x,227,x+16,207],null,'#a6edff',6)
  }
  ctx.restore()
 }
 if(t>43&&t<47){
   ctx.save();ctx.setTransform(world);
   poly([X(45),267,X(45.625),100,X(45.8),145,X(46),94,X(47),354],null,'#a7faff',5);
   ctx.restore()
 }
}
level.obstacleBack=function obstacleBack(o,t,g,u,l,r,w,h,d,y,bottom,stroke){
 if(o.open&&t<(o.exit?o.e:o.a-.32)){
   const rest=SY(o.down?o.y:o.z);
   g.setLineDash([5,5]);stroke(l,rest,r,rest,'white',2);g.setLineDash([])
 }
}
function obstacleArt(o,t,g,u,l,r,w,h,d,y,bottom,stroke){
 if(Math.abs(h)>107*u){
  // Mirror the inset armour from the tooth edge. The outer rails stay on bounds().
  const H=Math.abs(h),m=w/2,b=Math.min(w*.19,24*u),tip=Math.min(H*.36,75*u);
  g.save();g.translate(l,y);g.scale(1,d);g.beginPath();g.rect(0,0,w,H);g.clip();
  poly([0,0,b,tip,b,H,0,H],'#93244e');
  poly([w,0,w-b,tip,w-b,H,w,H],'#5c214c');
  if(o.a>=39&&o.a<49){
   // Split ruby spires with a bright ridge and alternating cut faces.
   const p=m+(o.a%1>.5?1:-1)*w*.13;
   poly([0,tip,m,22*u,p,H*.55,0,H],'#b1345e');
   poly([m,22*u,w,tip,w,H*.68,p,H*.55],'#741839');
   poly([0,H,p,H*.55,w,H*.68,m,H],'#471235');
   poly([p,H*.55,w,tip,w,H*.68],'#951e4a');
   poly([0,H,m,H,p,H*.55],'#df4762');
   poly([0,tip,m,22*u,w,tip],null,'#ff8b94',2);
   poly([m,22*u,p,H*.55,0,H],null,'#ff738799',1.5)
  }else if(o.a>=65||o.a>=49&&o.a<55){
   // Two photovoltaic banks braced along a central spine.
   const rows=Math.max(2,Math.round((H-tip)/(48*u))),step=(H-tip)/rows;
   for(const side of [-1,1]){
    g.save();g.translate(m,0);g.scale(side,1);
    for(let j=0;j<rows;j++){
     const a=tip+j*step,k=m-b*.55;
     poly([3,a, k,a-b*.68,k,a+step-b*.68-2,3,a+step-2],j%2?'#382559':'#482965','#ea698b',1.5);
     for(let n=1;n<4;n++)stroke(k*n/4,a-b*.17*n,k*n/4,a+step-b*.17*n,'#bd81ce88',1)
    }
    poly([0,tip,m,tip-b,m,tip-b-10*u],null,'#ffae78',3*u);g.restore()
   }
   stroke(m,tip,m,H,'#ff754f',3*u)
  }else{
   // Hinged ladder truss.
   const step=56*u;
   for(let a=tip;a<H;a+=step){
    stroke(b,a,w-b,a,'#da5271',4*u);
    stroke(b,a,m,a+step,'#803250',7*u);stroke(w-b,a,m,a+step,'#bd4460',7*u)
   }
   for(const x of [b,w-b])stroke(x,tip,x,H,'#ff836e',3*u);
   const pivot=tip+b*1.45;
   circle(m,pivot,b*1.42,'#300e2b','#ff8164',3*u);
   circle(m,pivot,b*.89,'#e64455','#ffbc85',2*u);
   circle(m,pivot,b*.42,'#fff2b0')
  }
  poly([0,20*u,w,20*u,w,tip*.69,m,tip,0,tip*.69],'#a82646','#ff7884',1.5);
  g.restore()
 }
}
// 120 bpm. The lead doubles the route cues. Inversion answers the ascent.
const accents=new Set(keys.map(([t])=>t*8));
function scheduleStep(i,when){
 const t=i/8,back=t>=9&&t<16||t>=58&&t<65,final=t>=65,drop=t>=39&&t<40;
 const root=(final?[50,57,59,55,52,57,50]:t<8?[50,54,55,57]:back?[59,57,55,54]:[47,55,50,57])[Math.floor(t/2)%(final?7:4)];
 const chord=[0,root===59||root===47||root===54||root===52?3:4,7,14,19];
 const play=(n,d,v,type='triangle')=>tone(midiHz(n),when,d,type,v);
 if(drop){if(i===312){tone(690,when,.82,'sine',.23,72);noise(when,.69,.15,'lowpass',2400)}return}
 if(i%4===0){
  tone(138,when,.16,'sine',.22,38);play(root-12,.39,.19);
  if(i%8===4)noise(when,.14,.062,'highpass',2100)
 }
 if(i%2===1&&t<76)noise(when,.043,.026,'highpass',6900);
 if(i%16===0)for(const n of chord.slice(0,3))play(root+n,1.93,.063,'sine');
 if(i%2===0||final||t>=40&&t<48)play(root+chord[(back?15-i%16:i)%5]+(final?12:0),.24,.062);
 if(accents.has(i)){
  const note=root+12+chord[[2,0,3,1,2,3,4,2][Math.floor(i/3)%8]];
  play(note,.48,.145);play(note+12,.31,.05,'sine')
 }
}

// Eighth-second flight guides in score time.
level.paths=[
 [21.5,78,21.625,65,21.75,44,21.875,50,22,75,22.125,103,22.25,132,22.375,132,22.5,112,22.625,90,22.75,67,22.875,73,23,98,23.125,126,23.25,126,23.375,107,23.5,84,23.625,61,23.75,48,23.875,68,24,95,24.125,124,24.25,143,24.375,129,24.5,107,24.625,84,24.75,90,24.875,116,25,144,25.125,163,25.25,149]
];
