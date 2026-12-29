'use strict';
const duration=80,victory='衝出水球，整片星海都在下雨！',intro='船入水按住下潛。鞦韆過水線會反向，等漂到金幣再換向！';
const tempo=[[0,0.88],[10,0.97],[20,0.9],[30,1.04],[40,0.94],[50,0.99],[60,1.05],[70,0.92]];
level.practice={height:780,center:320};
const scenes=[[0,'潮汐搖籃'],[8,'衛星群'],[14,'倒轉船塢'],[19,'雙泡海峽'],[26,'分流礁'],[33,'月面潮池'],[40,'流星雨'],[46,'倒懸冰架'],[51,'珊瑚裂谷'],[57,'水母燈海'],[63,'貝殼梯田'],[69,'星河接力'],[75,'海洋之心']];
const spawn={mode:'ship',y:139,speedF:0.88,lane:0};
const height=(o,t)=>o.y;
const span=o=>o.lane&&player.lane!==o.lane?-Infinity:o.e;
const drift=o=>o.cy;
function bounds(o){
 if(!o.round)return [o.y,o.z];
 const dx=Math.max(0,Math.abs(player.x-o.x)-14);
 const h=o.b*Math.sqrt(Math.max(0,1-(dx/o.aX)**2));
 return [o.cy-h,o.cy+h]
}
level.landingFX=true;
const pop=79.625,seas=[7.5,22.5,42.5,72.5,77.5].map(at=>({at,x:X(at),y:300,r:X(at+2.5)-X(at)}));
function surface(o){return [o.x,o.y,o.r,388]}
level.coast=(p,on,h)=>p.vy+((on?Math.min(215,(394-p.y)*10):-270)-p.vy)*(1-Math.exp(-h*17));
level.dive=(p,on,h)=>p.vy+((on?-212:263)-p.vy)*(1-Math.exp(-h*18));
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

const tides=[[17.5,-1],[37.5,-1]];
level.interact=t=>{
 chooseRoad(t,25);
 for(const [q] of tides)if(Math.abs(t-q)<dt/2){
  player.gdir*=-1;player.vy=0;sfx.splash(true);burst(player.x,player.y,'#65ffee',16,190)
 }
 if(t>=53&&t<53.625)player.y-=dt*85;
 const wet=player.mode==='ship'&&t<pop&&seas.some(o=>((player.x-o.x)/o.r)**2+((player.y-o.y)/388)**2<1);
 if(!!player.sub!==wet){
  player.sub=wet;player.splash={x:player.x,y:player.y,t};
  burst(player.x,player.y,'#8dffff',22,280);sfx.splash(wet)
 }
};
for(const a of [0,5,20,40,70,75]){
 const wet=a>0,y=wet?460:120;
 if(a)landing(a,'ship',y-19);
 bed(a,a+4.999,wet?90:y);if(wet)roof(a,a+4.999,y);
 for(const q of [a+1.25,a+3.25])airKey(q,q===a+1.25?1:.75,y,wet?-1:1)
}
for(const a of [10]){
 landing(a,'ufo',129);gate(a+.125,'mini',320);
 railRun(a,a+5,110,[[a+1.25,70],[a+2.625,68],[a+3.875,62]]);
 gate(a+5,'big',508)
}
landing(45,'ball',139);bed(45,49.999,120);roof(45,49.999,455);
for(const [i,q] of [46.25,47.625,48.875].entries()){
 tap(q);
 const at=q+.74,cy=i===1?389:186;
 hit(at-.116,at+.116,cy-66,cy+66,{at,x:X(at),cy,aX:X(at+.116)-X(at),b:66,swing:0,round:true,art:'urchin'})
}
for(const a of [15,35]){
 landing(a,'swing',129);bed(a,a+4.999,110);roof(a,a+4.999,445);
 tap(a+1.375,a+3.5);
 teeth(a+2.125,110,125,.18);teeth(a+3.13,445,-103,.17);teeth(a+4.25,110,117,.18)
}
forkRoad(25,190,61);
landing(30,'cube',450,true);
railRun(30,35,469,[[31.25,68],[32.625,69],[33.875,60]],true);
for(const a of [50,55]){
 landing(a,'wave',450,true);roof(a,a+4.999,465);
 for(const q of [a+1.25,a+3.25]){
  tap([q,.875]);teeth(q+.7,465,-45,.14);
  hit(q+1.18,q+1.35,135,302)
 }
}
landing(60,'spider',139);bed(60,64.999,120);roof(60,64.999,476);
tap(61.375,62.75,64);teeth(62,120,163,.52);teeth(63.375,476,-154,.5);teeth(64.5,120,180,.32);
landing(65,'robot',149);bed(65,69.999,130);
chargeKey(66.375,130,false);chargeKey(68.25,130,true);
keys.sort((a,b)=>a[0]-b[0]);
level.portals.sort((a,b)=>a.t-b.t);
const lower=roadScore(25);
level.restartRates=Array(duration/5).fill(1);
const gems=level.gems=savePoints([
 [1200,1958,441,0,"ship",0.88,{rot:0,lastGround:4.99583333,grounded:false,lane:0}],
 [2400,3806,129,0,"ufo",0.97,{rot:0,lastGround:4.99583333,lane:0,sub:false}],
 [3600,5843,129,0,"swing",0.97,{rot:0,lastGround:14.99583333,lane:0,sub:false}],
 [4800,7880,441,0,"ship",0.9,{rot:0,lastGround:19.99583333,grounded:false,lane:0,sub:false}],
 [6000,9770,119,0,"cube",0.9,{rot:0,lastGround:19.99583333,lane:0,sub:false}],
 [7200,11660,450,0,"cube",1.04,{rot:-9.42477796,lastGround:29.99583333,gdir:-1,lane:0,sub:false}],
 [8400,13844,129,0,"swing",1.04,{rot:4.71605339,lastGround:34.99583333,lane:0,sub:false}],
 [9600,16028,441,0,"ship",0.94,{rot:4.71605339,lastGround:39.99583333,grounded:false,lane:0,sub:false}],
 [10800,18002,139,0,"ball",0.94,{rot:4.62947444,lastGround:39.99583333,lane:0,sub:false}],
 [12000,19976,450,0,"wave",0.99,{rot:4.5428955,lastGround:49.99583333,gdir:-1,size:30,lane:0,sub:false}],
 [13200,22055,450,0,"wave",0.99,{rot:4.5428955,lastGround:53.25,gdir:-1,size:30,lane:0,sub:false}],
 [14400,24134,139,0,"spider",1.05,{rot:4.45171129,lastGround:58.25,lane:0,sub:false}],
 [15600,26339,149,0,"robot",1.05,{rot:-1.45892099,lastGround:64.99583333,lane:0,sub:false}],
 [16800,28544,441,0,"ship",0.92,{rot:-12.56637161,lastGround:69.99583333,grounded:false,lane:0,sub:false}],
 [18000,30476,441,0,"ship",0.92,{rot:-12.56637161,lastGround:69.99583333,grounded:false,lane:0,sub:false}]
],[190,356,214,214,356,204,365,214,356,224,365,365,224,234,356,356]);
for(const [t,y] of [[1.625,207],[3.625,207],[6.625,373],[8.625,373],[11.625,268],[13,268],[14.25,268],[16.75,259],[18.875,259],[21.625,373],[23.625,373],[31.625,292],[33,292],[34.25,292],[36.75,259],[38.875,259],[41.625,373],[43.625,373],[46.625,334],[48,241],[49.25,334],[51.625,401],[53.625,370],[56.625,401],[58.625,401],[61.75,457],[63.125,139],[64.375,457],[66.75,279],[68.625,336],[71.625,373],[73.625,373],[76.625,373],[78.625,373]])level.coins.push({t,x:X(t),y});
level.paths=[
 [1.25,139,1.375,155,1.5,181,1.625,207,1.75,234,1.875,261,2,288,2.125,315,2.25,342,2.375,332,2.5,301,2.625,268,2.75,234,2.875,201],
 [3.25,139,3.375,155,3.5,181,3.625,207,3.75,234,3.875,261,4,288,4.125,279,4.25,248,4.375,214,4.5,181,4.625,147,4.75,139,4.875,139],
 [6.25,441,6.375,425,6.5,399,6.625,373,6.75,346,6.875,320,7,293,7.125,267,7.25,240,7.375,250,7.5,281,7.625,314,7.75,346,7.875,379],
 [8.25,441,8.375,425,8.5,399,8.625,373,8.75,346,8.875,320,9,293,9.125,303,9.25,334,9.375,367,9.5,399,9.625,432,9.75,441,9.875,437],
 [11.25,122,11.375,192,11.5,241,11.625,268,11.75,274,11.875,259,12,222,12.125,164,12.25,122,12.375,122,12.5,122,12.625,122,12.75,192,12.875,241],
 [12.625,122,12.75,192,12.875,241,13,268,13.125,274,13.25,259,13.375,222,13.5,164,13.625,122,13.75,122,13.875,122,14,192,14.125,241,14.25,268],
 [13.875,122,14,192,14.125,241,14.25,268,14.375,274,14.5,259,14.625,222,14.75,164,14.875,122],
 [16.375,129,16.5,146,16.625,194,16.75,259,16.875,324,17,389,17.125,426,17.25,426,17.375,426,17.5,426,17.625,409,17.75,361,17.875,296,18,231],
 [18.5,129,18.625,146,18.75,194,18.875,259,19,324,19.125,389,19.25,426,19.375,426,19.5,426,19.625,426,19.75,426,19.875,426],
 [21.25,441,21.375,425,21.5,399,21.625,373,21.75,346,21.875,320,22,293,22.125,267,22.25,240,22.375,250,22.5,281,22.625,314,22.75,346,22.875,379],
 [23.25,441,23.375,425,23.5,399,23.625,373,23.75,346,23.875,320,24,293,24.125,303,24.25,334,24.375,367,24.5,399,24.625,432,24.75,441,24.875,437],
 Object.assign([26.375,119,26.5,195,26.625,248,26.75,277,26.875,282,27,264,27.125,222,27.25,209,27.375,209,27.5,209,27.625,209,27.75,209,27.875,209,28,209],{lane:1}),
 Object.assign([28.25,209,28.375,285,28.5,338,28.625,367,28.75,372,28.875,354,29,312,29.125,246,29.25,209,29.375,209,29.5,209,29.625,209,29.75,209,29.875,209],{lane:1}),
 Object.assign([27.875,80,28,157,28.125,210,28.25,239,28.375,245,28.5,227,28.625,185,28.75,119,28.875,80],{lane:2}),
 [31.25,450,31.375,374,31.5,321,31.625,292,31.75,287,31.875,305,32,347,32.125,413,32.25,450,32.375,450,32.5,450,32.625,450,32.75,374,32.875,321],
 [32.625,450,32.75,374,32.875,321,33,292,33.125,287,33.25,305,33.375,347,33.5,413,33.625,450,33.75,450,33.875,450,34,374,34.125,321,34.25,292],
 [33.875,450,34,374,34.125,321,34.25,292,34.375,287,34.5,305,34.625,347,34.75,413,34.875,450],
 [36.375,129,36.5,146,36.625,194,36.75,259,36.875,324,37,389,37.125,426,37.25,426,37.375,426,37.5,426,37.625,409,37.75,361,37.875,296,38,231],
 [38.5,129,38.625,146,38.75,194,38.875,259,39,324,39.125,389,39.25,426,39.375,426,39.5,426,39.625,426,39.75,426,39.875,426],
 [41.25,441,41.375,425,41.5,399,41.625,373,41.75,346,41.875,320,42,293,42.125,267,42.25,240,42.375,250,42.5,281,42.625,314,42.75,346,42.875,379],
 [43.25,441,43.375,425,43.5,399,43.625,373,43.75,346,43.875,320,44,293,44.125,303,44.25,334,44.375,367,44.5,399,44.625,432,44.75,441,44.875,437],
 [46.25,139,46.375,160,46.5,225,46.625,334,46.75,436,46.875,436,47,436,47.125,436,47.25,436,47.375,436,47.5,436,47.625,436,47.75,415,47.875,350],
 [47.625,436,47.75,415,47.875,350,48,241,48.125,139,48.25,139,48.375,139,48.5,139,48.625,139,48.75,139,48.875,139,49,160,49.125,225,49.25,334],
 [48.875,139,49,160,49.125,225,49.25,334,49.375,436,49.5,436,49.625,436,49.75,436,49.875,436],
 [51.25,450,51.375,434,51.5,417,51.625,401,51.75,385,51.875,369,52,352,52.125,336,52.25,352,52.375,369,52.5,385,52.625,401,52.75,417,52.875,434],
 [53.25,450,53.375,423,53.5,396,53.625,370,53.75,353,53.875,337,54,321,54.125,305,54.25,321,54.375,337,54.5,353,54.625,370,54.75,386,54.875,402],
 [56.25,450,56.375,434,56.5,417,56.625,401,56.75,385,56.875,369,57,352,57.125,336,57.25,352,57.375,369,57.5,385,57.625,401,57.75,417,57.875,434],
 [58.25,450,58.375,434,58.5,417,58.625,401,58.75,385,58.875,369,59,352,59.125,336,59.25,352,59.375,369,59.5,385,59.625,401,59.75,417,59.875,434],
 [61.375,139,61.5,457,61.625,457,61.75,457,61.875,457,62,457,62.125,457,62.25,457,62.375,457,62.5,457,62.625,457,62.75,457,62.875,139,63,139],
 [62.75,457,62.875,139,63,139,63.125,139,63.25,139,63.375,139,63.5,139,63.625,139,63.75,139,63.875,139,64,139,64.125,457,64.25,457,64.375,457],
 [64,139,64.125,457,64.25,457,64.375,457,64.5,457,64.625,457,64.75,457,64.875,457],
 [66.375,149,66.5,215,66.625,259,66.75,279,66.875,276,67,249,67.125,198,67.25,149,67.375,149,67.5,149,67.625,149,67.75,149,67.875,149,68,149],
 [68.25,149,68.375,217,68.5,279,68.625,336,68.75,375,68.875,391,69,383,69.125,351,69.25,295,69.375,216,69.5,149,69.625,149,69.75,149,69.875,149],
 [71.25,441,71.375,425,71.5,399,71.625,373,71.75,346,71.875,320,72,293,72.125,267,72.25,240,72.375,250,72.5,281,72.625,314,72.75,346,72.875,379],
 [73.25,441,73.375,425,73.5,399,73.625,373,73.75,346,73.875,320,74,293,74.125,303,74.25,334,74.375,367,74.5,399,74.625,432,74.75,441,74.875,437],
 [76.25,441,76.375,425,76.5,399,76.625,373,76.75,346,76.875,320,77,293,77.125,267,77.25,240,77.375,250,77.5,281,77.625,314,77.75,346,77.875,379],
 [78.25,441,78.375,425,78.5,399,78.625,373,78.75,346,78.875,320,79,293,79.125,303,79.25,334,79.375,367,79.5,399,79.625,432,79.75,425,79.875,395]
];
const gemY=gems.map(g=>g.cy);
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
  if(x+a<camX||x-a>camX+viewW()||t>=pop&&o.at===77.5)continue;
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
 // The shared warning edge marks both limits.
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
 for(const [q,dir] of tides){
  if(t<q-3||t>q+.4)continue;
  const x=X(q);
  const g=ctx.createLinearGradient(x-60,0,x+60,0);
  g.addColorStop(0,'#4bffff00');g.addColorStop(.5,'#4bffff65');g.addColorStop(1,'#4bffff00');
  ctx.fillStyle=g;ctx.fillRect(x-60,92,120,533);
  for(const y of [205,435])poly([x-19,y,x,y+dir*25,x+19,y],null,'#bfffff',8)
 }
 if(t>=49&&t<54.6)for(let j=0;j<3;j++){
  const x=X(53+j*.1875);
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
