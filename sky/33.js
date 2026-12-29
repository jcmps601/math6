'use strict';
const duration=80,victory='三道光合在一起了！',intro='飛碟碰高低稜鏡，等光橋接住你再點飛。小方塊看光橋消失再落下！';
const tempo=[[0,0.86],[10,0.92],[20,1],[30,0.88],[40,0.96],[50,1.03],[60,0.9],[70,1.01]];
level.practice={height:780,center:320};
const scenes=[[0,'採光穹頂'],[8,'雙焦岔口'],[15,'切光機'],[21,'配線陣列'],[26,'折返暗房'],[31,'氣泡槽'],[37,'倒影水庭'],[43,'鍍金爐'],[50,'光纖落井'],[56,'鏡中海'],[62,'光圈琴鍵'],[69,'日輪升降臺'],[75,'合光出海']];
const spawn={mode:'robot',speedF:0.86,y:139,lit:0,lane:0};
level.landingFX=true;
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const span=o=>o.off&&totalTime>=o.off||o.ready&&totalTime<o.ready||o.circuit&&!(player.lit&o.circuit)||o.lane&&player.lane!==o.lane?-Infinity:o.e;
const bounds=o=>[o.y,o.z];
const prisms=[];
function beam(q,y,z,end,delay=0){
 const bit=1<<prisms.length;
 prisms.push({t:q+.5,x:X(q+.5),y,bit});
 bed(q+.56,end,z,z,'root25',1);
 Object.assign(track.beds.at(-1),{circuit:bit,ready:q+.5+delay})
}
level.interact=t=>{
 chooseRoad(t,10);
 for(const p of prisms)if(Math.abs(t-p.t)<dt/2&&Math.abs(player.y-p.y)<83){
  player.lit|=p.bit;burst(p.x,p.y,glow,16,220);sfx.orb('blue')
 }
};
bed(-1,4.999,120);
chargeKey(1.375,120,false);chargeKey(3.25,120,true);
landing(5,'cube',139);
bed(5,6.95,120);tap(6.375,8.25);
beam(6.375,301,160,8.82);beam(8.25,342,210,9.999);
forkRoad(10,181,55);
for(const road of track.beds.filter(o=>o.lane)){
 const bit=1<<prisms.length;
 prisms.push({t:11.825,x:X(11.825),y:road.lane===1?275:119,bit,lane:road.lane});
 road.circuit=bit
}
landing(15,'cube',132);gate(15.125,'mini',320);gate(15.25,'mirror',492);
railRun(15,20,113,[[16.375,34],[17.75,30],[19,35]]);
gate(20,'mirrorOff',544);gate(20,'big',325);landing(20,'spider',139);
bed(20,24.999,120);roof(20,24.999,490);
tap(21.25,22.75,23.875);teeth(21.875,120,179,.55);teeth(23.25,490,-155,.32);teeth(24.5,120,191,.4);
// Alternate the input prism and the landing height. Dotted bridges fill on the next beat.
for(const a of [25,30]){
 const y=a===25?95:184,z=a===25?165:140;
 landing(a,'ufo',y+19);bed(a,a+1.94,y);
 tap(a+1.375,a+3.25);
 beam(a+1.375,y+163,z,a+3.82,.125);beam(a+3.25,z+163,y,a+4.999,.125)
}
landing(35,'cube',450,true);railRun(35,40,469,[[36.375,69],[37.625,58],[39,66]],true);
landing(40,'robot',139);bed(40,44.999,120);
chargeKey(41.375,120,true);chargeKey(42.875,120,false);chargeKey(44.125,120,false);
landing(45,'ball',139);bed(45,49.999,120);roof(45,49.999,450);
for(const [i,q] of [46.375,47.625,48.875].entries()){
 tap(q);teeth(q+.735,i===1?450:120,i===1?-145:145,.23)
}
landing(50,'cube',219);gate(50.125,'mini',395);
bed(50,51.94,200);hit(50.38,50.75,285,413,{down:true});tap(51.375,53.5);
beam(51.375,338,219,53.15);track.beds.at(-1).off=52.875;
bed(52.75,54.999,80);teeth(53.91,80,37,.1);
gate(55,'big',333);gate(55,'mirror',518);
for(const a of [55,60,75]){
 if(a===60)gate(a,'mirrorOff',524);
 const y=a===60?205:105;
 landing(a,'wave',y+15);bed(a,a+4.999,y);
 for(const q of [a+1.375,a+3.375]){
  tap([q,.875]);hit(q+.64,q+.79,y-10,y+45,{art:'saw'});
  hit(q+1.12,q+1.4,y+152,y+530,{down:true})
 }
}
landing(65,'ball',139);bed(65,69.999,120);roof(65,69.999,498);
tap(66.375,68.25);teeth(67.125,120,145,.24);teeth(69,498,-145,.24);
landing(70,'cube',119);bed(70,71.95,100);tap(71.375,73.375);
beam(71.375,280,151,73.95);beam(73.375,330,197,74.999);
hit(71.75,71.94,100,156);hit(73.75,73.94,151,210);
for(const b of track.beds.filter(o=>o.off))b.e=b.off;
keys.sort((a,b)=>a[0]-b[0]);
const lower=roadScore(10);
level.restartRates=Array(duration/5).fill(1);
const gems=level.gems=savePoints([
 [1200,1916,139,0,"cube",0.86,{rot:-10.99557519,lastGround:4.99583333,lit:0,lane:0,sub:false}],
 [2400,3722,119,0,"cube",0.92,{rot:-20.42035225,lastGround:9.99583333,lit:3,lane:0,sub:false}],
 [3600,5654,132,0,"cube",0.92,{rot:-29.84513021,lastGround:14.99583333,lit:7,lane:0,sub:false}],
 [4800,7586,139,0,"spider",1,{rot:-44.0621908,lastGround:19.99583333,lit:7,lane:0,sub:false}],
 [6000,9686,114,0,"ufo",1,{rot:-38.62798028,lastGround:24.99583333,lit:7,lane:0,sub:false}],
 [7200,11786,203,0,"ufo",0.88,{rot:-38.62798028,lastGround:29.99583333,lit:55,lane:0,sub:false}],
 [8400,13634,450,0,"cube",0.88,{rot:-38.68682367,lastGround:34.99583333,gdir:-1,lit:247,lane:0,sub:false}],
 [9600,15482,139,0,"robot",0.96,{rot:-25.0732241,lastGround:39.99583333,lit:247,lane:0,sub:false}],
 [10800,17498,139,0,"ball",0.96,{rot:-40.83971923,lastGround:44.99583333,lit:247,lane:0,sub:false}],
 [12000,19514,219,0,"cube",1.03,{rot:-46.1710417,lastGround:49.99583333,lit:247,lane:0,sub:false}],
 [13200,21677,120,0,"wave",1.03,{rot:-56.54866772,lastGround:54.99583333,size:30,lit:503,lane:0,mirror:true,sub:false}],
 [14400,23840,220,0,"wave",0.9,{rot:-56.54866772,lastGround:58.375,size:30,lit:503,lane:0,sub:false}],
 [15600,25730,139,0,"ball",0.9,{rot:-56.63156246,lastGround:63.375,lit:503,lane:0,sub:false}],
 [16800,27620,119,0,"cube",1.01,{rot:-81.44131812,lastGround:69.99583333,lit:503,lane:0,sub:false}],
 [18000,29741,120,0,"wave",1.01,{rot:-91.10618695,lastGround:74.99583333,size:30,lit:2039,lane:0,sub:false}]
],[190,224,204,217,224,199,288,365,224,224,304,205,305,224,204,205]);
for(const [t,y] of [[1.75,269],[3.625,326],[6.75,297],[8.625,337],[16.75,251],[18.125,251],[19.375,251],[21.625,471],[23.125,139],[24.25,471],[26.75,260],[28.625,330],[31.75,349],[33.625,305],[36.75,292],[38,292],[39.375,292],[41.75,326],[43.25,269],[44.5,269],[46.75,334],[48,236],[49.25,334],[51.75,338],[53.875,218],[56.75,169],[58.75,169],[61.75,269],[63.75,269],[66.75,334],[68.625,284],[71.75,277],[73.75,328],[76.75,169],[78.75,169]])level.coins.push({t,x:X(t),y});
level.paths=[
 [1.375,139,1.5,205,1.625,249,1.75,269,1.875,266,2,239,2.125,188,2.25,139,2.375,139,2.5,139,2.625,139,2.75,139,2.875,139,3,139],
 [3.25,139,3.375,207,3.5,269,3.625,326,3.75,365,3.875,381,4,373,4.125,341,4.25,285,4.375,206,4.5,139,4.625,139,4.75,139,4.875,139],
 [6.375,139,6.5,215,6.625,268,6.75,297,6.875,302,7,284,7.125,242,7.25,179,7.375,179,7.5,179,7.625,179,7.75,179,7.875,179,8,179],
 [8.25,179,8.375,255,8.5,308,8.625,337,8.75,342,8.875,324,9,282,9.125,229,9.25,229,9.375,229,9.5,229,9.625,229,9.75,229,9.875,229],
 Object.assign([11.375,119,11.5,195,11.625,248,11.75,277,11.875,282,12,264,12.125,222,12.25,200,12.375,200,12.5,200,12.625,200,12.75,200,12.875,200,13,200],{lane:1}),
 Object.assign([13.25,200,13.375,276,13.5,329,13.625,358,13.75,363,13.875,345,14,303,14.125,237,14.25,200,14.375,200,14.5,200,14.625,200,14.75,200,14.875,200],{lane:1}),
 Object.assign([12.875,74,13,151,13.125,204,13.25,233,13.375,239,13.5,221,13.625,179,13.75,113,13.875,74],{lane:2}),
 [16.375,125,16.5,191,16.625,233,16.75,251,16.875,246,17,217,17.125,164,17.25,125,17.375,125,17.5,125,17.625,125,17.75,125,17.875,191,18,233],
 [17.75,125,17.875,191,18,233,18.125,251,18.25,246,18.375,217,18.5,164,18.625,125,18.75,125,18.875,125,19,125,19.125,191,19.25,233,19.375,251],
 [19,125,19.125,191,19.25,233,19.375,251,19.5,246,19.625,217,19.75,164,19.875,125],
 [21.25,139,21.375,471,21.5,471,21.625,471,21.75,471,21.875,471,22,471,22.125,471,22.25,471,22.375,471,22.5,471,22.625,471,22.75,471,22.875,139],
 [22.75,471,22.875,139,23,139,23.125,139,23.25,139,23.375,139,23.5,139,23.625,139,23.75,139,23.875,139,24,471,24.125,471,24.25,471,24.375,471],
 [23.875,139,24,471,24.125,471,24.25,471,24.375,471,24.5,471,24.625,471,24.75,471,24.875,471],
 [26.375,114,26.5,184,26.625,233,26.75,260,26.875,266,27,251,27.125,214,27.25,184,27.375,184,27.5,184,27.625,184,27.75,184,27.875,184,28,184],
 [28.25,184,28.375,254,28.5,303,28.625,330,28.75,336,28.875,321,29,284,29.125,226,29.25,147,29.375,114,29.5,114,29.625,114,29.75,114,29.875,114],
 [31.375,203,31.5,273,31.625,322,31.75,349,31.875,355,32,340,32.125,303,32.25,245,32.375,166,32.5,159,32.625,159,32.75,159,32.875,159,33,159],
 [33.25,159,33.375,229,33.5,278,33.625,305,33.75,311,33.875,296,34,259,34.125,203,34.25,203,34.375,203,34.5,203,34.625,203,34.75,203,34.875,203],
 [36.375,450,36.5,374,36.625,321,36.75,292,36.875,287,37,305,37.125,347,37.25,413,37.375,450,37.5,450,37.625,450,37.75,374,37.875,321,38,292],
 [37.625,450,37.75,374,37.875,321,38,292,38.125,287,38.25,305,38.375,347,38.5,413,38.625,450,38.75,450,38.875,450,39,450,39.125,374,39.25,321],
 [39,450,39.125,374,39.25,321,39.375,292,39.5,287,39.625,305,39.75,347,39.875,413],
 [41.375,139,41.5,207,41.625,269,41.75,326,41.875,365,42,381,42.125,373,42.25,341,42.375,285,42.5,206,42.625,139,42.75,139,42.875,139,43,205],
 [42.875,139,43,205,43.125,249,43.25,269,43.375,266,43.5,239,43.625,188,43.75,139,43.875,139,44,139,44.125,139,44.25,205,44.375,249,44.5,269],
 [44.125,139,44.25,205,44.375,249,44.5,269,44.625,266,44.75,239,44.875,188],
 [46.375,139,46.5,160,46.625,225,46.75,334,46.875,431,47,431,47.125,431,47.25,431,47.375,431,47.5,431,47.625,431,47.75,410,47.875,345,48,236],
 [47.625,431,47.75,410,47.875,345,48,236,48.125,139,48.25,139,48.375,139,48.5,139,48.625,139,48.75,139,48.875,139,49,160,49.125,225,49.25,334],
 [48.875,139,49,160,49.125,225,49.25,334,49.375,431,49.5,431,49.625,431,49.75,431,49.875,431],
 [51.375,212,51.5,278,51.625,320,51.75,338,51.875,333,52,304,52.125,251,52.25,231,52.375,231,52.5,231,52.625,231,52.75,231,52.875,231,53,219],
 [53.5,92,53.625,158,53.75,200,53.875,218,54,213,54.125,184,54.25,131,54.375,92,54.5,92,54.625,92,54.75,92,54.875,92],
 [56.375,120,56.5,136,56.625,153,56.75,169,56.875,185,57,201,57.125,218,57.25,234,57.375,218,57.5,201,57.625,185,57.75,169,57.875,153,58,136],
 [58.375,120,58.5,136,58.625,153,58.75,169,58.875,185,59,201,59.125,218,59.25,234,59.375,218,59.5,201,59.625,185,59.75,169,59.875,153],
 [61.375,220,61.5,236,61.625,253,61.75,269,61.875,285,62,301,62.125,318,62.25,334,62.375,318,62.5,301,62.625,285,62.75,269,62.875,253,63,236],
 [63.375,220,63.5,236,63.625,253,63.75,269,63.875,285,64,301,64.125,318,64.25,334,64.375,318,64.5,301,64.625,285,64.75,269,64.875,253],
 [66.375,139,66.5,160,66.625,225,66.75,334,66.875,479,67,479,67.125,479,67.25,479,67.375,479,67.5,479,67.625,479,67.75,479,67.875,479,68,479],
 [68.25,479,68.375,458,68.5,393,68.625,284,68.75,139,68.875,139,69,139,69.125,139,69.25,139,69.375,139,69.5,139,69.625,139,69.75,139,69.875,139],
 [71.375,119,71.5,195,71.625,248,71.75,277,71.875,282,72,264,72.125,222,72.25,170,72.375,170,72.5,170,72.625,170,72.75,170,72.875,170,73,170],
 [73.375,170,73.5,246,73.625,299,73.75,328,73.875,333,74,315,74.125,273,74.25,216,74.375,216,74.5,216,74.625,216,74.75,216,74.875,216],
 [76.375,120,76.5,136,76.625,153,76.75,169,76.875,185,77,201,77.125,218,77.25,234,77.375,218,77.5,201,77.625,185,77.75,169,77.875,153,78,136],
 [78.375,120,78.5,136,78.625,153,78.75,169,78.875,185,79,201,79.125,218,79.25,234,79.375,218,79.5,201,79.625,185,79.75,169,79.875,153]
];
const gemY=gems.map(g=>g.cy);
// Etched plates are cached. Moving optics use the score clock.
const jade='#100e36',glow='#12fffe',ivory='#fff9d6',brass='#ffda74';
 const sea=['#120958','#39005a','#021847','#07144e','#210538','#001953','#141354','#430939','#090638','#001446','#21065e','#35105d','#130438'];
 const fog=['#235eff','#fb32bd','#00b2cb','#803aff','#df48ff','#03daa2','#f559aa','#ff7611','#305aff','#00cddf','#b842ff','#ff9524','#009eff'];
function backdrop(t){
 horizon(t,i=>[sea[i],fog[i],"#ffebad"]);
}
function panel(o,t,world){
 const l=X(o.a),r=X(o.e);
 if(r<camX||l>camX+viewW()||o.lane&&player.lane&&player.lane!==o.lane)return;
 const up=o.kind==='vault',s=up?1:-1,w=r-l;
 ctx.save();ctx.setTransform(world);ctx.translate(l,o.y);ctx.transform(1,(o.z-o.y)/w,0,s,0,0);
 if(o.off&&t>=o.off){ctx.restore();return}
 if(o.off&&t>o.off-2){
  poly([w-32,-5,w-18,-19,w-4,-5],null,'#ffb342',6)
 }
 if(span(o)<0){
  ctx.setLineDash([11,16]);poly([0,0,w,0],null,'#84bdff',4);ctx.restore();return
 }
 const box=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b)};
 if(o.circuit){
  box(0,-21,w,85,'#13efff1f');box(0,-10,w,62,'#00eaff40');
  box(0,0,w,37,'#1148ef');box(0,0,w,23,glow);
  box(0,23,w,6,'#9174ff');box(0,29,w,4,'#ff8bfc');
  const age=t-(o.ready??prisms.find(p=>p.bit===o.circuit).t);
  if(!calm.matches&&age<.32)box(0,0,w,31,'#ffffffbb');
  for(let i=0;i<w/65;i++)box((i*59+(calm.matches?0:t*125))%w,-7-19*Math.sin(i*8)**2,5,5,ivory);
  box(0,5,w,9,'white');box(0,34,w,3,glow);
  for(let x=16;x<w-12;x+=48)box(x,18,17,4,jade)
 }else{
  const well=o.a>=26&&o.a<31||o.a>=62&&o.a<69;
  const h=well?510:o.a>=43&&o.a<50?172:70;
  box(0,0,w,h,jade);
  if(o.a>=62&&o.a<69){
   box(7,26,w-14,h-33,'#754dce');
   box(14,29,w-28,h-45,'#25196a');
   for(let i=0;i<7;i++)box(22,55+53*i,w-44,38,i%2?'#4829ae':'#351980');
   const r=Math.min(31,w/4);circle(w/2,88,r,jade,brass,5);
   circle(w/2,88,r*.51,glow)
  }else if(well){
   for(let x=13;x<w-11;x+=84){
    box(x,35,26,h,'#442584');box(x+4,37,4,h,'#8867d9')
   }
   for(let i=0;i<3;i++)box(0,77+i*140,w,9,'#0b333f')
  }else if(h>80){
   box(11,32,w-22,h-44,'#872646');
   for(let x=20;x<w-32;x+=62)box(x,62,13,72,'#fbd47d')
  }else{
   box(12,29,w-24,28,'#27706d');
   for(let x=28;x<w-17;x+=85)box(x,39,9,9,ivory)
  }
  box(0,0,w,18,'#124451');box(0,1,w,9,ivory);box(0,16,w,5,brass)
 }
 ctx.restore()
}
function obstacleArt(){}
level.hazardInk=(o,t)=>{
  if(!o.art||o.lane&&o.lane!==player.lane)return;
  const x=X(o.a),w=X(o.e)-x;
  if(x+w<camX||x>camX+viewW())return;
  const [lo,hi]=o.round?bounds({...o,round:false},t):bounds(o,t),h=hi-lo,a=w*.5,b=h*.5,d=Math.min(a,b)*.8;
  const red='#ff3856',wine='#80133a',milk='#fff2ca';
  ctx.save();ctx.translate(x+a,lo+b);
  if(o.round){
   ctx.scale(a,b);ctx.beginPath();ctx.arc(0,0,1,0,7);ctx.fillStyle=wine;ctx.fill();
   ctx.clip();ctx.lineWidth=.095;ctx.strokeStyle=red;ctx.stroke();ctx.lineWidth=.032;ctx.strokeStyle=milk;ctx.stroke();
   ctx.scale(1/a,1/b)
  }else{
  ctx.beginPath();ctx.rect(-a,-b,w,h);ctx.clip();
  const steel=ctx.createLinearGradient(-a,0,a,0);
  ['#ff3856','#90143e','#3c1037','#9e1441','#fa3759'].forEach((c,i)=>steel.addColorStop(i/4,c));
  ctx.fillStyle=steel;ctx.fillRect(-a,-b,w,h);
  ctx.lineWidth=6;ctx.strokeStyle=red;ctx.strokeRect(-a,-b,w,h);
  ctx.lineWidth=2;ctx.strokeStyle=milk;ctx.strokeRect(-a,-b,w,h);
  }
  const line=(pts,col=red,u=6)=>poly(pts,null,col,u);
  switch(o.art){
  case 'bubble':
   circle(0,0,d,red,milk,4);circle(-d*.25,d*.34,d*.24,milk);
   for(let i=0;i<2;i++)circle(0,(i?1:-1)*b*.76,d*.28,red);break;
  case 'press':
   for(let j=-b+9;j<b;j+=25)line([-a,j,0,j-13,a,j]);line([-a,b-7,a,b-7],milk);break;
  case 'mirror':
   // A pair of clamp rails holds a rotating mirror on a luminous axle.
   for(const s of [-1,1]){
    line([-a,s*(b-10),a,s*(b-10)],red,16);
    line([s*(a-13),-b,s*(a-13),b],milk,4);
    for(const u of [-1,1])circle(s*(a-14),u*(b-13),7,wine,milk,3)
   }
   line([-a,0,a,0],red,15);line([-a,0,a,0],milk,4);
   circle(0,0,d,wine,red,6);circle(0,0,d*.72,red,milk,3);
   ctx.rotate(calm.matches?0:t*2);line([-d*.65,0,d*.65,0],milk,7);break;
  case 'fuse':
   for(const y of [-b+13,b-13])line([-a,y,a,y],red,17);
   line([-4,18,7,1,-6,1,5,-18],milk,4);break;
  case 'saw':
   ctx.rotate(calm.matches?0:t*3);
   for(let j=0;j<9;j++){ctx.rotate(2*Math.PI/9);poly([0,0,d*.39,d*.62,0,d*1.2,-d*.35,d*.61],red)}
   circle(0,0,d*.47,wine,milk,3);break;
  case 'coil':
   for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse((i-2)*w*.18,0,w*.11,b*.91,-.17,0,7);ctx.strokeStyle=red;ctx.lineWidth=6;ctx.stroke()}
   line([-a,0,a,0],milk,4);break;
  case 'cut':
   for(const s of [-1,1]){
    line([s*(a-7),-b,s*(a-7),b],red,12);
    for(let y=-b;y<b;y+=29)poly([0,y,s*a*.63,y+14,0,y+29],milk)
   }break;
  default:
   for(let x=-a;x<a;x+=26)for(const s of [-1,1])poly([x,s*b,x+13,s*(b-26),x+26,s*b],red,milk,2);
   line([-a,0,a,0],red,17);line([-a,0,a,0],milk,4)
  }
  ctx.restore()
 };
const faces=new Map();
function prismFace(sz,on){
 const key=on?sz:-sz;
 if(faces.has(key))return faces.get(key);
 const c=document.createElement('canvas');c.width=c.height=140;
 const ctx=c.getContext('2d');ctx.translate(70,70);
 const disc=(x,y,r,fill,edge,w)=>circle(x,y,r,fill,edge,w,ctx);
 const facet=(a,fill,edge,w)=>poly(a,fill,edge,w,ctx);
  disc(0,0,sz+9,'#073d48b0',on?glow:ivory,4);
  ctx.rotate(on?.27:0);
  for(let j=0;j<3;j++){
   ctx.rotate(Math.PI*2/3);
   facet([0,0,0,sz,-.866*sz,-sz/2],[glow,'#a376ff','#fff985'][j],'white',3)
  }
  disc(0,0,6,'white');
 faces.set(key,c);return c
}
function routeArt(t,world){
 ctx.save();ctx.setTransform(world);
 for(const p of prisms){
  if(p.x<camX-80||p.x>camX+viewW()+80||p.lane&&player.lane&&p.lane!==player.lane)continue;
  const sz=p.lane?52:36;
  const out=track.beds.find(o=>o.circuit===p.bit);
  const on=(player.lit&p.bit)&&!(out?.off&&t>=out.off);
  const age=t-p.t,flare=on&&!calm.matches?Math.max(0,1-age/.46):0;
  if(out){
   const a=[p.x,p.y,X(out.a),out.y];
   if(!on)ctx.setLineDash([6,10]);
   poly(a,null,'#8ffdff',on?16:4);if(on)poly(a,null,'white',7);ctx.setLineDash([])
  }
  ctx.save();ctx.translate(p.x,p.y);
  circle(0,0,sz*2.1,'#467fff48');circle(0,0,sz*1.6,'#2feaff54');
  for(let j=-2;j<=2;j+=2)poly([-sz-104,j*10,-sz,j*3],null,['#ff6ae1',brass,ivory,glow,'#8983ff'][j+2],6);
  if(flare){
   ctx.globalAlpha=flare;
   circle(0,0,sz+144*(1-flare),null,'#fff',6);
   for(let i=0;i<9;i++){ctx.rotate(Math.PI*2/9);poly([0,0,185*flare,0],null,i%2?glow:ivory,7)}
   ctx.globalAlpha=1
  }
  ctx.drawImage(prismFace(sz,!!on),-70,-70);ctx.restore()
 }
 ctx.restore()
}
// Original syncopated glass mallets, muted low strings and a brushed backbeat.
const accents=new Set([...keys,...lower].map(([t])=>8*t).concat(prisms.map(p=>p.t*8),level.portals.map(p=>p.t*8)));
function scheduleStep(i,when){
 const s=i%16,bar=Math.floor(i/16),section=sceneIndex(i/8);
 const base=[50,55,52,57,47,54,55,52][bar%8];
 const play=(n,d,v,type='sine')=>tone(midiHz(n),when,d,type,v);
 if(s===0||s===7||s===12)play(base-12,.31,.19,'triangle');
 if(s===4||s===14)noise(when,.065,.052,'highpass',3300);
 if(s%8===0)tone(158,when,.12,'sine',.19,52);
 if(s===3||s===11)for(const n of [7,14,21])play(base+n,.29,.042);
 if(accents.has(i)||s%4===2){
  const pitch=base+[12,19,21,26,16,24,19,14][(i+bar*3+section)%8];
  play(pitch,.32,.15);play(pitch+19,.12,.042,'triangle')
 }
}
