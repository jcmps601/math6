'use strict';
const duration=78, victory='展翼成功！', spawn={y:139}, intro='沿著太陽帆，衝向地球的另一端。';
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
bed(16.65,21,54);bed(21,21.5,54,0);bed(21.5,22.6,0);
gate(21.5,'cube',38);gate(21.5,'mini',38);gate(21.5,'dual',38);
roof(21.5,23.56,396);gate(23.56,'dualOff',56);
tap(21.875,22.625,23.5,24.25,25.625,26.375);
teeth(22.11,0,42);hit(22.83,22.99,342,396,{twin:true,down:true});
bed(22.6,22.86,0);bed(22.98,23.72,45);bed(23.87,24.94,70);
teeth(23.75,45,36);teeth(24.49,70,51);hit(23.06,23.34,120,190,{down:true});
warp(24.9375,82,352);bed(24.9375,25.48,340,196);bed(25.48,25.87,196);bed(26,26.59,160);bed(26.73,27.89,80);
teeth(25.86,196,36);teeth(26.65,160,34);
gate(26.985,'big',108);gate(27,'ball',108);tap(27.5,28.375,29.625,30.375);
roof(27.1,28.83,420,420,27.34);bed(28.57,30.02,80);roof(29.12,30.8,350,350,29.43);
bed(30.62,32.37,150);
hit(27.96,28.28,70,220);hit(28.84,29.35,236,420,{down:true});hit(30.04,30.29,80,181);hit(30.78,31.14,269,402,{down:true});
gate(31.5,'cube',169);tap(32.125,32.875,34,34.5,[36,.1],[37.375,.4]);
bed(32.48,33.1,233);bed(33.24,34.22,313);orb(34.5,389);
bed(34.94,36.15,459);bed(36.15,36.65,459,425);bed(36.65,37.64,425);
gate(35.42,'robot',483);bed(37.76,38.1,541);bed(38.1,39,541,665);gate(38.5,'cube',634);
teeth(32.36,150,62);teeth(33.14,233,50);hit(34.29,34.83,90,325);teeth(37.66,425,52);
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
low(41.53,41.68,174);high(41.96,42.08,280);low(42.32,42.41,192);high(42.79,42.95,226);
low(43.36,43.56,192);high(43.95,44.08,290);low(44.54,44.75,225);
high(45.86,46.17,566);low(45.46,46.16,9);
hit(45.7,46.15,236,316,{crystal:true});
low(46.87,47.09,225);high(47.51,47.76,356);low(47.92,48.07,199);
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
const gems=level.gems=[0,7.25,15.9375,19.5,33.375,36.875,44.625,57.9375,64.875].map(t=>({t,x:X(t)-.0001}));
// Sampled from the upper route in the engine. The lower arc is a guide only.
for(const [t,y] of [[1.125,145],[1.875,221],[2.75,300],[3.625,269],[4.25,268],[5,293],[6,376],[6.75,377],[8,704],[8.5,790],[9.75,800],[10.5,555],[11.625,707],[12.375,581],[13.25,505],[14.5,414],[15.25,456],[16.25,449],[16.5,337],[16.75,224],[17,145],[17.25,200],[17.5,293],[17.75,356],[18,285],[18.25,276],[18.5,334],[18.75,264],[19,185],[19.25,240],[19.5,303],[19.75,232],[20,120],[20.25,111],[20.5,169],[20.75,99],[21,83],[21.25,128],[22.125,112],[22.875,112],[23.75,157],[24.5,182],[25.875,308],[26.625,272],[27.75,185],[28.625,315],[29.875,185],[30.625,245],[32.375,295],[33.125,378],[34.25,458],[34.75,566],[36.25,562],[37.625,553],[39.25,595],[39.75,182],[40,98],[40.25,98],[40.5,182],[40.75,267],[41,182],[41.25,182],[41.5,267],[41.75,267],[42,182],[42.25,267],[42.5,267],[42.75,182],[43,182],[43.25,267],[43.5,352],[43.75,267],[44,182],[44.25,267],[44.5,352],[44.75,352],[45,267],[45.25,267],[45.5,332],[45.75,397],[46,462],[46.25,397],[46.5,332],[46.75,332],[47,397],[47.25,332],[47.5,267],[47.75,267],[48,332],[48.5,154],[48.75,49],[49,137],[49.25,188],[49.5,202],[49.75,290],[50,231],[50.25,319],[50.5,260],[50.75,207],[51,295],[51.25,236],[51.5,324],[51.75,265],[52,238],[52.25,300],[52.5,315],[52.75,403],[53,343],[53.25,178],[53.5,116],[53.75,178],[54,193],[54.25,281],[54.5,332],[54.75,346],[55.875,375],[59,688],[59.75,347],[60.875,576],[61.875,450],[63.125,367],[64,300],[65.25,461],[65.5,382],[65.75,437],[66,530],[66.25,622],[66.5,715],[66.75,712],[67,605],[67.25,492],[67.5,380],[67.75,371],[68,458],[68.25,551],[68.5,614],[68.75,543],[69,431],[69.25,318],[69.5,206],[69.75,197],[70,284],[70.25,377],[70.5,469],[70.75,562],[71,559],[71.25,452],[71.5,339],[71.75,261],[72,315],[72.25,408],[72.5,500],[72.75,498],[74,240],[75.125,300],[75.625,408],[76.5,432]])level.coins.push({x:X(t),y,t});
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
function sail(x,y,angle,len,width,k){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(len/500,width/120);
 const tone=ctx.createLinearGradient(0,-60,0,64);
 tone.addColorStop(0,'#fffdf4');tone.addColorStop(.45,'#e3f8ff');tone.addColorStop(1,'#74b5ed');
 poly([0,0,102,-48,464,-66,500,-42,412,32,92,51],tone,'#fffbea',4);
 poly([0,0,500,-42,92,51],'#679cdf66');
 for(let n=1;n<8;n++){
  let u=52*n;poly([u,-16-u*.112,u+33,45-u*.043],null,'#81a6da',1.7)
 }
 poly([0,0,500,-42,99,14],'#1462ad','#fbce76',3);
 poly([20,1,480,-39],null,k?'#fff9a7':'#54eaff',5);
 circle(16,0,14,navy,sun,4);circle(16,0,6,ice);ctx.restore()
}
const scenes=[[0,'雲海晨光'],[7.25,'機翼骨架'],[21.5,'翼背晴空'],[38.875,'翼下深谷'],[49,'外翼星海'],[65,'展翼日出']];
// Bake the distant layers at load/resize. Only two opaque plates are needed during a dissolve.

function skyPlate(id){
 // These opaque layers are drawn once and read back into the game every frame.
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true,alpha:false});
 const h=Math.min(720,H),w=Math.ceil(h*W/H*1.08);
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
 function line(x,y,X,Y,color,size){
  g.strokeStyle=color;g.lineWidth=size;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function ring(x,y,r,color,size){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=color;g.lineWidth=size;g.stroke()
 }
 if(id===0||id===2||id===5){
  if(sky.naturalWidth){
   const s=Math.max(w/sky.naturalWidth,h/sky.naturalHeight)*(id===2?1.46:1.08);
   g.globalAlpha=id===2?.79:.48;
   g.drawImage(sky,(w-s*sky.naturalWidth)*.64,(h-s*sky.naturalHeight)*(id===2?.98:.4),sky.naturalWidth*s,sky.naturalHeight*s);
   g.globalAlpha=1
  }
  if(id!==2){
   const x=w*(id===5?.71:.29),y=h*(id===5?.4:.67),r=h*(id===5?.138:.062);
   glow(x,y,h*.75,'#ff753ddb');glow(x,y,r*2,'#ffcf77ff');
   for(let j=0;j<20;j++){
    g.save();g.translate(x,y);g.rotate(j*2.4);g.fillStyle='#ffedac18';
    g.beginPath();g.moveTo(0,0);g.lineTo(h,-j*2);g.lineTo(h,j*2);g.fill();g.restore()
   }
   ring(x,y,r*.5,'#fff6cb',r);ring(x,y,r*1.18,'#ffe29a99',2);
   g.save();g.translate(x,y);g.scale(1,.026);glow(0,0,w*.52,'#fff9cdff');g.restore()
  }
 }
 let seed=42+id;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<(id===4?430:95);j++){
  const x=random()*w,y=random()*h,r=random()*1.65;
  g.fillStyle='#d4faff99';g.fillRect(x,y,r,r);
  if(j%17===0){glow(x,y,16,'#5edfffbb');line(x,y-4,x,y+4,'#ffffffaa',1);line(x-3,y,x+3,y,'#ffffffaa',1)}
 }
 if(id===4){
  const x=.76*w,y=.29*h,r=.19*h;
  glow(x,y,r*2,'#8371ffff');
  const p=g.createRadialGradient(x-r*.43,y+r*.38,r*.32,x,y,r);
  p.addColorStop(0,'#101336');p.addColorStop(.87,'#24205a');p.addColorStop(1,'#7b84de');
  g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=p;g.fill();
  g.translate(x,y);g.rotate(-.32);g.scale(1,.21);
  for(let j=0;j<5;j++){g.beginPath();g.arc(0,0,r*(1.4+j*.09),-.95,4.14);g.strokeStyle=j===1?'#ffdfb8ad':'#bfaffba6';g.lineWidth=j===1?10:3;g.stroke()}
  g.resetTransform()
 }
 if(id===1||id===3){
  const deep=id===3,light=deep?'#df92ff':'#70ffff';
  for(let j=0;j<7;j++){
   const x=(j+.5)*w/7;
   glow(x,deep?h*.89:h*.29,h*.38,deep?'#9d47ef88':'#48ceffaa');
   line(x,0,x,h,light+'26',h*.043)
  }
  // Ribbed bulkheads with illuminated bearings, viewed from above or below the spar.
  for(let x=-h*.4;x<w+h*.6;x+=h*(deep?.48:.69)){
   g.save();g.translate(x,deep?h*.74:h*.26);g.rotate(deep?-.37:.47);
   for(const side of [-1,1]){
    const a=side*h*.072;
    line(a,-h,a,h,'#091939',h*.042);line(a,-h,a,h,light+'80',2);
    for(let j=-6;j<7;j++)line(a,j*h*.15,0,(j+.5)*h*.15,'#101c40',h*.019)
   }
   line(0,-h,0,h,'#101532',h*.065);line(0,-h,0,h,light+'8c',3);
   ring(0,0,h*.095,'#101735',h*.05);ring(0,0,h*.094,light,2);
   glow(0,0,h*.16,light+'aa');ring(0,0,h*.027,light,h*.024);g.restore()
  }
  for(const y of [0,h]){line(0,y,w,y,'#070e26',h*.22);line(0,y?y-h*.1:h*.1,w,y?y-h*.1:h*.1,light+'88',3)}
 }
 g.fillStyle='rgba(9,16,58,.30)';g.fillRect(0,0,w,h);return c
}
function backdrop(t){
 if(!views.length)views=scenes.map((_,i)=>skyPlate(i));
 const i=sceneIndex(t+.8),mix=i?smooth21(scenes[i][0]-.8,scenes[i][0]+.8,t):1;
 const x=Math.round(-.04*W*(1+(calm.matches?0:Math.sin(t*.157)))),w=Math.ceil(W*1.08);
 if(mix<1)ctx.drawImage(views[i-1],x,0,w,H);
 ctx.globalAlpha=mix;ctx.drawImage(views[i],x,0,w,H);ctx.globalAlpha=1;
 const unfold=smooth21(6.6,9.6,t)-smooth21(13,16,t)+smooth21(56,59,t)-smooth21(61,64,t),end=smooth21(72,78,t);
 ctx.save();ctx.globalAlpha=.15+.24*(smooth21(21,23,t)-smooth21(36,38,t))+.62*smooth21(72,77,t)+.21*unfold;
 const l=Math.min(W,H*1.45);
 for(let i=0;i<6;i++){
  const phase=(i+t*(calm.matches?.08:.26))%6;
  const k=smooth21(64+i*1.45,66+i*1.45,t);
  const x=(1-end)*(1-phase*.26)*W+end*W*.19,y=H*(.98+.07*Math.sin(phase)-.33*end);
  const ang=(-1.38+phase*.13+unfold*.58+k*.52+.96*(smooth21(16,20,t)-smooth21(26,30,t))+1.56*(smooth21(40,44,t)-smooth21(51,55,t)))*(1-end)+end*(-1.37+i*.33);
  sail(x,y,ang,l*(.49+.13*Math.cos(phase)+.2*end),l*.12,k);
  const light=smooth21(75.15+.33*i,76.19+.33*i,t);
  if(light){
   const s=light*l*.62;ctx.save();ctx.translate(x,y);ctx.rotate(ang-.08);
   ctx.shadowColor='#ffdd65';ctx.shadowBlur=18;poly([0,0,s,0],null,'#fff6ba',5);circle(s,0,6,'white');ctx.restore()
  }
 }
 ctx.restore();
 if(end){
  ctx.save();ctx.globalAlpha=end;ctx.translate(.77*W,.24*H);ctx.rotate(-.24);ctx.scale(1,.22);
  for(let i=0;i<3;i++)circle(0,0,l*(.116+i*.018),null,i===1?sun:'white',4);
  for(let i=0;i<32;i++){ctx.rotate(Math.PI/16);ctx.fillStyle=i%2?ice:'#fff';ctx.fillRect(l*.118,-3,l*.033,6)}
  ctx.restore()
 }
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
 const h=up?52:43;
 if(up&&o.fold)sail(0,18,.42,len*.81,90,true);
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
 if(Math.abs(h)>107*u){
   const flip=o.down?-1:1,release=smooth21(o.a-1.32,o.exit?o.e:o.a-.25,t);
   g.save();g.translate((l+r)/2,bottom-(h-42*u*d)*.42);g.scale(u*flip,-u*flip);
   if(o.open){
     const angle=-1.5+release*1.32;
     sail(0,0,angle,655,157,release>.8);
     sail(0,0,angle-.44,532,119,release>.8)
   }else sail(0,0,-1.2+release*.94,260+w*.6/u,68,release>.8);
   g.restore()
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