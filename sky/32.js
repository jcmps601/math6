'use strict';
level.landingFX=true;
const duration=80,victory='飛出環城！',intro='沿著金幣點一下換軌。雙城交會時，可以選上路或下路。';
const tempo=[[0,.9],[8.5,1.15],[17,1],[28,1.25],[39,.8],[51,1.1],[60,.9],[68,1.15],[77,.8]];
const scenes=[[0,'外環晨港'],[8.5,'雲端水都'],[17,'輻條深井'],[22,'內環渦心'],[28,'碎環帶'],[34,'鏡面稜堡'],[39,'雙城交會'],[45,'翻天大橋'],[51,'軸心真空'],[59.75,'倒懸車站'],[68,'極光冰峽'],[74,'彈射船塢']];
const span=o=>o.e;
function height(o,t){
 const f=(t-o.a)/(o.e-o.a);
 if(o.radius){
  const dx=X(t)-o.cx;
  return o.y+o.sign*(o.radius-Math.sqrt(Math.max(0,o.radius**2-dx*dx)))
 }
 return o.y+(o.z-o.y)*f
}
function surface(a,e,y,up,style,z=y,radius=0){
 track.beds.push({a,e,y,z,kind:up?'vault':'root25',style,rim:!!radius,radius,cx:(X(a)+X(e))/2,sign:up?-1:1})
}
// Motion is evaluated in score time, including after a checkpoint restart.
function bounds(o,t,paint=false){
 if(o.grade&&!paint){
  const dy=o.grade*(X(Math.min(o.e,Math.max(o.a,t)))-X(o.a));
  return [o.y+dy,o.z+dy]
 }
 const s=o.at-t;
 if(o.art==='lift'){const dy=72*Math.sin(3*s);return [o.y+dy,o.z+dy]}
 if(o.art==='shard'){const dy=Math.min(638-o.z,165*Math.max(-.45,Math.min(1.3,s)));return [o.y+dy,o.z+dy]}
 if(o.art==='iris')return [o.y,o.z-112*Math.sin(s*2.8)**2];
 if(o.art==='fan'){const dy=42*Math.sin(4*s);return [o.y+dy,o.z+dy]}
 return [o.y,o.z]
}
function dangerAt(at,art,y,z,w){hit(at-w/2,at+w/2,y,z,{art,at})}
const launch=[1,2.375,3.25,4.5,5.25,6.25,7.25,8];
const shores=[88,552,123,537,189,477,84,408,126];
launch.forEach((t,i)=>{
 const up=i%2;
 surface(i?launch[i-1]+.12:-.75,t+.18,shores[i],up,'port',0,1040);
 const base=shores[i];
 if(i===1||i===3)dangerAt(t-.09,'lift',base-262,base-147,.26);
 dangerAt(t+.33,'buoy',base-32,base+32,.14)
});
surface(8.12,8.5,126,false,'port',0,1040);
const spawn={mode:'ball',roll:0,speedF:.9,y:height(track.beds[0],0)+19};
tap(...launch);
gate(8.875,'cube',171);
const floor=126;
bed(8.5,9.52,floor);bed(9.75,10.4,floor+79);bed(10.62,11.52,floor+144);
bed(11.52,12.25,floor+144,floor+36);bed(12.25,12.62,floor+36);
bed(13.1,14.25,floor+185);bed(14.49,15.35,floor+246);
bed(15.35,16.25,floor+246,145);bed(16.25,17.25,145);
tap(9.375,10.25,11.125,12.5,12.875,14.125,15,16.25);
teeth(9.62,floor,48);teeth(10.51,floor+79,58);
dangerAt(11.4,'tank',270,345,.18);
orb(12.875,floor+178);teeth(12.8,floor+36,65);teeth(14.38,floor+185,44);
dangerAt(15.26,'tank',372,436,.18);teeth(16.5,145,54);
gate(17.25,'swing',175);warp(17.375,164,829);
// Drop past the counterweight and rotor before reversing at the first cage.
tap(18.875,19.75,20.5,21.5);
dangerAt(18.125,'lift',167,274,.42);
dangerAt(18.75,'fan',277,393,.28);
dangerAt(19.75,'iris',0,291,.22);
dangerAt(20.5,'shard',312,456,.21);
dangerAt(21.5,'lift',72,190,.45);
for(const [a,e,y,up] of [[18.45,19,98,0],[19.23,19.9,432,1],[20.12,20.64,158,0],[21,21.65,537,1]])
 surface(a,e,y,up,'cage');
const coils=[22.375,23,23.75,24.5,25.125,26,26.625,27.5];
tap(...coils);
[237,438,175,395,211,492,270,464,155].forEach((y,i)=>{
 const a=i?coils[i-1]+.105:21.74,e=coils[i]?coils[i]+.09:28.25;
 surface(a,e,y,i%2,'curl',0,209);
 if(i<5)hit(coils[i]-.13,coils[i]+.02,i%2?y-173:y+112,i%2?y-112:y+173,{crystal:true});
 if(i<8)dangerAt(coils[i]+.25,'buoy',y-22,y+22,.115)
});
gate(28.25,'spider',211);
const leaps=[28.75,29.125,29.875,30.375,31.125,31.5,32.125,32.625,33,33.75,34.25,34.875,35.25,36,36.5,37.125,37.5,38.375];
tap(...leaps);
const piers=[190,498,295,564,124,337,82,478,208,567,139,425,120,456,86,542,145,425,102];
piers.forEach((y,i)=>{
 const a=i?leaps[i-1]-.14:28.25,e=leaps[i]?leaps[i]+.13:39;
 // The broken islands close into two continuous sawtooth walls.
 if(i>=10&&i<18){
  const next=i===17?39:leaps[i+1]-.14, tip=y+(i%2?-103:94);
  surface(a,e,y,i%2,'wedge',tip);
  surface(e,next,tip,i%2,'wedge',piers[i+2]??540);
  const slope=track.beds.at(-1);
  teeth(e+.05,tip,i%2?-42:42,.1);
  track.haz.at(-1).grade=(slope.z-tip)/(X(next)-X(e));
  return
 }
 surface(a,e,y,i%2,i<10?'rock':'wedge');
 if(i<10)dangerAt(leaps[i]+.21,'shard',y-54,y+46,.135)
});
gate(31.875,'mirror',196);gate(35.875,'mirrorOff',325);
gate(39.25,'ball',155);
// Opposite shores split at the nose of a two-sided crystal reef.
surface(39,42.55,102,0,'bridge',0,2100);
surface(39.92,41.65,558,1,'bridge',0,1040);
tap(39.75,41.5);
hit(40.32,40.96,225,395,{crystal:true});
dangerAt(40.875,'lift',423,474,.33);
dangerAt(41.4,'iris',0,191,.24);
dangerAt(42.14,'fan',395,499,.31);
const exchanges=[42.375,43.25,44,44.875,45.625,46.5,47.25,48.125,49,49.75];
const banks=[502,182,530,94,496,143,553,96,430,170];
exchanges.forEach((t,i)=>{
 const up=i%2,y=banks[i];
 if([0,4,8].includes(i))gate(t,'flip',i?banks[i-1]+45:206,{center:true});
 else tap(t);
 const end=(exchanges[i+1]||51.14)+.11;
 if(i<3)surface(t+.12,end,y,!up,'bridge',0,810);
 else surface(t+.12,end,y,!up,'fin',y+(up?93:-95));
 dangerAt(t+.32,up?'shard':'iris',up?banks[i-1]-62:-10,up?banks[i-1]+53:(banks[i-1]||155)+50,.14)
});
gate(51.25,'ship',267);
tap([51.5,1.125],[53.25,.625],[54.75,1.25],[56.5,.5],[57.75,1.625]);
for(const [a,e,y,up] of [[51.25,51.72,82,0],[52.27,52.8,540,1],[53.01,53.43,228,0],[54.35,54.93,103,0],[55.56,56.17,545,1],[57.35,57.98,107,0],[58.48,59.53,554,1]])
 surface(a,e,y,up,'magnet');
// Isolated satellites leave room to coast. The last two form a slanted exit.
for(const [t,y,z,w] of [[52.38,145,289,.5],[53.32,431,579,.32],[53.97,64,215,.3],[54.71,348,512,.36],[55.94,67,248,.39],[56.62,547,686,.32],[57.13,82,231,.35],[57.9,411,570,.36],[59.18,162,368,.46]])
 dangerAt(t,'sat',y,z,w);
gate(59.75,'cube',446,{flip:true});
const station=[60.5,61.25,62.375,63.25,64.625,65.5,66.25,67.375];
tap(...station);
let edge=59.74;
for(const [i,t] of station.entries()){
 const y=[538,488,558,460,527,471,410,507][i];
 surface(edge,t+.15,y,1,'station');edge=t+.42;
 if(i%2)teeth(t+.255,y,-55);
 else dangerAt(t+.28,'train',y-52,y+4,.215)
}
surface(edge,68.16,482,1,'station');
gate(68,'swing',440);
tap(68.875,69.625,70.625,71.375,72.25,73.125);
for(const [a,e,y,up] of [[68.38,69,146,0],[69.21,69.75,401,1],[70.09,70.76,60,0],[71.02,71.49,313,1],[71.72,72.38,95,0],[72.77,73.25,412,1]])
 surface(a,e,y,up,'ice');
for(const [t,y,z] of [[68.91,368,660],[69.66,0,203],[70.58,225,634],[71.38,0,154],[72.25,259,652],[73.1,0,217],[73.84,293,599]])
 dangerAt(t,'ice',y,z,.37);
surface(73.47,74.8,82,0,'dock');
gate(74,'cube',132);
for(const [a,e,y] of [[75,75.8,169],[76,76.88,214],[77.5,79.03,313],[79.4,81,360]])surface(a,e,y,0,'dock');
tap(74.625,75.625,76.75,77.125,78.25);
teeth(74.89,82);teeth(75.88,169);orb(77.125,356);teeth(78.5,313,58);
level.pads.push({x:X(78.875)+17,y:313,dir:1,power:1100,type:'yellow',cool:0});
const speedY={8.5:290,17:330,28:300,39:280,51:335,60:285,68:195,77:225};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t],{value});
level.portals.sort((a,b)=>a.t-b.t);
const lower=keys.map(k=>k[0]===39.75?[40.875,.075]:k);
// Only the first beat after a restart can run slower.
level.restartRates=[1,1,1,1,1,1,1,1,0.875,0.875,1,1];
const gems=level.gems=[0,8.8125,17.1875,21.85,27.9,34.325,39.1875,45.375,52.625,59.6875,68.0625,73.9375].map((t,i)=>({t,x:X(t)-.0001,cy:[0,355,425,360,365,300,349,312,222,190,342,300][i]}));
const gemY=gems.map(g=>g.cy);
function camera(snap){
 const roll=player.gdir<0?Math.PI:0;
 if(snap)player.roll=roll;
 else player.roll+=(roll-player.roll)*dt*7;
 const drop=smooth21(15.8,17.25,totalTime)-smooth21(17.625,19.1,totalTime);
 SCALE=Math.min(H/(835+315*drop),W/(W<H?846:1040))*(1-.26*smooth21(76,80,totalTime));
 camX=player.x-viewW()*((W<H?.185:.255)+.29*smooth21(76,80,totalTime));
 camY=325+123*drop-viewH()*.43
}
// Sampled flight paths, including both sides of the reef.
for(const [t,y] of [
[0.25,107],[0.5,113],[0.75,127],[1.25,239],[1.5,496],[1.75,532],[2.25,521],[2.5,491],
[2.75,317],[3.25,148],[3.5,234],[3.75,491],[4.25,515],[4.5,502],[4.75,415],[5.25,211],
[5.5,298],[5.75,456],[6.25,450],[6.5,363],[6.75,106],[7.25,111],[7.5,198],[7.75,389],
[8.25,299],[8.5,147],[8.75,145],[9.25,145],[9.5,230],[9.75,268],[10.25,224],[10.5,350],
[10.75,301],[11.25,374],[11.5,412],[11.75,276],[12.25,181],[12.5,181],[12.75,307],[13.25,475],
[13.5,370],[13.75,330],[14.25,415],[14.5,453],[14.75,391],[15.25,517],[15.5,468],[15.75,290],
[16.25,164],[16.5,290],[16.75,241],[17,164],[17.25,164],[17.5,812],[17.75,699],[18,569],
[18.25,439],[18.5,309],[18.75,179],[19,134],[19.25,247],[19.5,377],[19.75,413],[20,348],
[20.25,218],[20.5,177],[20.75,242],[21,372],[21.25,502],[21.5,518],[21.75,453],[22,323],
[22.25,265],[22.5,329],[22.75,418],[23,398],[23.25,319],[23.5,194],[23.75,230],[24,318],
[24.25,376],[24.5,340],[24.75,252],[25,233],[25.25,281],[25.5,395],[25.75,470],[26,417],
[26.25,314],[26.5,292],[26.75,340],[27,434],[27.25,442],[27.5,389],[27.75,286],[28,175],
[28.25,236],[28.5,209],[28.75,209],[29.25,314],[29.5,314],[29.75,314],[30.25,545],[30.5,143],
[30.75,143],[31.25,318],[31.5,318],[31.75,101],[32.25,459],[32.5,459],[32.75,227],[33.25,548],
[33.5,548],[33.75,548],[34.25,236],[34.5,361],[34.75,332],[35.25,214],[35.5,398],[35.75,372],
[36.25,153],[36.5,183],[36.75,478],[37.25,203],[37.5,239],[37.75,371],[38.25,326],[38.5,121],
[38.75,121],[39.25,184],[39.5,165],[39.75,149],[40.25,493],[40.25,128],[40.5,535],[40.5,123],
[40.75,539],[40.75,121],[41.25,527],[41.25,316],[41.5,511],[41.75,423],
[42.25,180],[42.5,215],[42.75,391],[43.25,476],[43.5,389],[43.75,201],[44.25,292],[44.5,511],
[44.75,508],[45.25,309],[45.5,176],[45.75,215],[46.25,422],[46.5,394],[46.75,308],[47.25,241],
[47.5,328],[47.75,492],[48.25,429],[48.5,256],[48.75,169],[49.25,285],[49.5,362],[49.75,330],
[50.25,215],[50.5,231],[50.75,248],[51,265],[51.25,282],[51.5,240],[51.75,237],[52,325],
[52.25,418],[52.5,510],[52.75,511],[53,423],[53.25,310],[53.5,302],[53.75,389],[54,452],
[54.25,382],[54.5,269],[54.75,157],[55,148],[55.25,235],[55.5,327],[55.75,420],[56,512],
[56.25,495],[56.5,385],[56.75,376],[57,463],[57.25,461],[57.5,353],[57.75,241],[58,232],
[58.25,319],[58.5,412],[58.75,504],[59,535],[59.25,535],[59.5,525],[59.75,437],[60.25,519],
[60.5,519],[60.75,393],[61.25,469],[61.5,343],[61.75,392],[62.25,539],[62.5,454],[62.75,416],
[63.25,441],[63.5,315],[63.75,364],[64.25,508],[64.5,508],[64.75,423],[65.25,452],[65.5,452],
[65.75,326],[66.25,391],[66.5,265],[66.75,314],[67.25,488],[67.5,403],[67.75,365],[68.25,398],
[68.5,268],[68.75,165],[69.25,295],[69.5,382],[69.75,365],[70.25,122],[70.5,79],[70.75,96],
[71.25,294],[71.5,277],[71.75,164],[72.25,114],[72.5,179],[72.75,309],[73.25,376],[73.5,263],
[73.75,133],[74.25,101],[74.5,101],[74.75,186],[75.25,188],[75.5,188],[75.75,273],[76.25,233],
[76.5,233],[76.75,233],[77.25,457],[77.5,527],[77.75,422],[78.25,332],[78.5,458],[78.75,409],
[79.25,545],[79.5,469],[79.75,379]
])level.coins.push({t,y,x:X(t)});
// A skyline pivots through the playfield with each transfer. Keep the target
// ledges in world space so their positions never change during the roll.
const colors=[
 ['#271433','#cf5959','#ffcf78'],['#112752','#268ba6','#ffdda4'],['#080e25','#352b55','#ff995a'],
 ['#230f43','#942d62','#ffc067'],['#121334','#524074','#bcb6ff'],['#081830','#286586','#76fbfa'],
 ['#221744','#b44060','#ffc579'],['#270a35','#91274b','#ffc574'],['#090f2a','#214066','#65ffe5'],
 ['#221637','#8c4a62','#ffcd75'],['#10173c','#26497f','#6afcda'],['#150c31','#583563','#ffce82']
];
function skyline(g,x,y,r,count,light,body,arc=Math.PI*2){
 g.save();g.translate(x,y);
 g.beginPath();g.arc(0,0,r,Math.PI/2-arc/2,Math.PI/2+arc/2);
 g.strokeStyle=body;g.lineWidth=33;g.stroke();g.strokeStyle=light;g.lineWidth=3;g.stroke();
 g.rotate(-arc/2);
 const w=r*arc/count*.85;
 for(let j=0;j<count;j++){
  g.rotate(arc/count);
  const h=(j*67%83+26)*(r<370?.64:1);
  g.fillStyle=body;g.fillRect(-w/2,r-h,w,h);
  if(j%6===3){g.fillRect(-w*.32,r-h-15,w*.64,16);g.fillRect(-2,r-h-35,4,24)}
  g.fillStyle=light;g.fillRect(-w/2,r-h,w,3);
  for(let k=8;k<h-5;k+=11)g.fillRect(-w*.3,r-h+k,w*.36,4)
 }
 g.restore()
}
function scenery(id){
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
 c.width=1200;c.height=660;
 const [dark,mid,light]=colors[id],ink='#17132f';
 const grad=g.createLinearGradient(0,0,0,660);
 grad.addColorStop(0,dark);grad.addColorStop(.66,mid);grad.addColorStop(1,id===8?dark:light);
 g.fillStyle=grad;g.fillRect(0,0,1200,660);
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function disk(x,y,r,col){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=col;g.fill()}
 for(let j=0;j<320;j++)rect(j*137%1200,j*j*17%659,j%3+1,2,'#fffbe48c');
 switch(id){
 case 0:
  for(let i=4;i>=0;i--)disk(875,303,121+i*19,i?'#ffcc721b':light);
  for(let j=0;j<9;j++)rect(690,315+j*12,380,3+j*.74,mid);
  skyline(g,515,-680,1270,70,'#ffd89188','#663253',1.6);break;
 case 1:
  for(let j=0;j<37;j++)disk(j*43,510-j*79%173,77,'#8ae7f23b');
  for(let j=0;j<16;j++){
   const y=160+j*139%270,x=j*87;
   rect(x,y,53,530,'#164263');disk(x+26,y,26,'#236487');
   rect(x-4,y,61,9,light);rect(x+7,y+15,10,510,'#45e5df80');
  }break;
 case 2:
  for(let x=0;x<1300;x+=172){
   rect(x,0,64,660,ink);rect(x+8,0,6,660,mid);
   rect(x+66,0,2,660,light);
   for(let j=0;j<8;j++)rect(x+24,j*96,22,49,'#905065')
  }break;
 case 3:
  g.translate(921,299);
  for(let i=0;i<24;i++){
   g.rotate(Math.PI/12);rect(0,60,12,850,'#22133990');rect(0,60,2,850,light+'77')
  }
  skyline(g,0,0,242,64,light,ink);disk(0,0,99,light);disk(-29,-15,96,dark);break;
 case 4:
  disk(178,539,354,'#ad94c1');disk(150,567,364,'#38315a');
  for(let j=0;j<36;j++){
   g.save();g.translate(j*137%1200,j*319%660);g.rotate(j*21);
   rect(-38,-15,76,32,ink);rect(-38,-15,76,4,light);rect(-25,-6,18,12,mid);g.restore()
  }break;
 case 5:
  for(let j=0;j<11;j++){
   const f=1.32**(-j);g.save();g.translate(790,310);g.scale(f,f);g.rotate(.785);
   g.strokeStyle=j%2?'#5ba1b4':ink;g.lineWidth=47;g.strokeRect(-705,-705,1410,1410);g.restore()
  }break;
 case 6:
  skyline(g,210,544,390,101,'#ffcb97',ink);skyline(g,1042,50,480,106,'#82ffff','#1b3756');
  disk(668,299,62,'#fff3bc');break;
 case 7:
  for(let j=0;j<27;j++){
   const h=18+(j*57)%180;
   rect(j*48,0,39,h,ink);rect(j*48,h,40,5,light);
   rect(j*48,660-h*.7,35,h,ink)
  }
  break;
 case 8:
  const haze=g.createRadialGradient(908,324,37,908,324,304);
  haze.addColorStop(0,light);haze.addColorStop(.5,'#28bfb550');haze.addColorStop(1,'#56eaff00');
  disk(908,324,305,haze);disk(908,324,84,dark);
  g.translate(908,324);g.rotate(-.34);g.beginPath();g.ellipse(0,0,479,53,0,0,7);
  g.strokeStyle='#6de9e2ad';g.lineWidth=8;g.stroke();break;
 case 9:
  for(let j=0;j<8;j++){
   const x=172*j;
   g.beginPath();g.arc(x+74,371,81,Math.PI,Math.PI*2);g.strokeStyle=ink;g.lineWidth=22;g.stroke();
   rect(x-18,370,27,300,ink);rect(x+2,370,3,300,light)
  }
  for(let y of [120,150,238,530,570])rect(0,y,1200,13,ink);
  for(let j=0;j<25;j++)rect(j*51,547,39,13,light);break;
 case 10:
  for(let j=0;j<3;j++){
   g.beginPath();
   for(let x=-5;x<=1206;x+=2)g.lineTo(x,205+98*Math.sin(x*.009+j*.18)+45*Math.cos(x*.022)+j*9);
   g.strokeStyle=light+(j?'38':'99');g.lineWidth=j?16:5;g.stroke();
   g.lineTo(1210,0);g.lineTo(-5,0);g.fillStyle=light+'0a';g.fill()
  }
  for(let j=0;j<26;j++){
   const x=j*53,y=341+j*137%245;
   g.beginPath();g.roundRect(x-65,y,155,410,48);g.fillStyle=j%2?ink:'#243559';g.fill()
  }break;
 case 11:
  views[20]=document.createElement('canvas');
  views[20].width=c.width;views[20].height=c.height;
  views[20].getContext('2d').drawImage(c,0,0);g.clearRect(0,0,c.width,c.height);
  skyline(g,600,300,246,87,light,ink);
  for(let j=0;j<6;j++){g.save();g.translate(600,300);g.rotate(j*Math.PI/3);rect(-6,42,12,191,ink);g.restore()}
  disk(600,300,54,ink);disk(600,300,35,light)
 }
 return c
}
function backdrop(t){
 const id=sceneIndex(t),[dark,,light]=colors[id],r=Math.min(W,H),z=smooth21(76,80,t);
 const f=id&&!calm.matches?smooth21(scenes[id][0],scenes[id][0]+.38,t):1;
 for(let i=f<1?id-1:id;i<=id;i++){
  ctx.save();ctx.globalAlpha=i===id?f:1;
  const c=views[i]??=scenery(i);
  if(i===11){
   coverImage(views[20]);
   const u=Math.max(W/1200,H/660)*(1-z)+r/690*z;
   ctx.drawImage(c,W*(.68-.27*z)-600*u,H*.46-300*u,1200*u,660*u)
  }else coverImage(c);
  ctx.restore()
 }
 if(id===0||id===7){
  const slot=12+id;
  if(!views[slot]){
   const c=views[slot]=document.createElement('canvas');c.width=1360;c.height=460;
   skyline(c.getContext('2d',{willReadFrequently:true}),680,-407,805,52,light,'#24112e',1.95)
  }
  ctx.save();ctx.translate(W*.5,H*.51);ctx.rotate(calm.matches?(player.gdir<0?Math.PI:0):player.roll);
  const scale=Math.max(W/1200,r/715);ctx.scale(scale,scale);ctx.drawImage(views[slot],-680,-60);ctx.restore()
 }
 if(id===2||id===9||id===8){
  ctx.fillStyle=light+'64';
  for(let j=0;j<19;j++){
   const d=calm.matches?0:t;
   if(id===2)ctx.fillRect(W*(j*.211%1),H*((50+j*.39-d*1.19)%1),3,H*.15);
   else ctx.fillRect(W*((70+j*.227-d*.6)%1),id===9?H*.34:H*(j*.179%1),r*.13,3)
  }
 }
 ctx.fillStyle='#100c2b42';ctx.fillRect(0,0,W,H)
}

function panel(o,t,world){
 const l=X(o.a),r=X(o.e);if(r<camX||l>camX+viewW())return;
 const up=o.kind==='vault',s=up?1:-1,c=up?'#ffb962':'#68ffe4',k=o.style;
 ctx.save();ctx.setTransform(world);
 const pts=[];
 for(let i=0,n=o.radius?32:1;i<=n;i++){
  const a=o.a+(o.e-o.a)*i/n;pts.push(X(a),height(o,a))
 }
 const y=pts[1],z=pts.at(-1),mid=(l+r)/2,ink='#14142f';
 function box(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
 if(!k||k==='station'||k==='wedge'||k==='ice'){
  const end=up?1200:-440;
  poly([...pts,r,end,l,end],ink);
  for(let x=l+12;x<r-12;x+=38){
   const h=y+(z-y)*(x-l)/(r-l);
   if(!k||k==='station'){
    box(x,h+47*s,24,570*s,'#2a3152');
    for(let j=0;j<9;j++)box(x+4,h+(60+42*j)*s,14,19*s,j%3?c+'9a':'#41506a')
   }else{
    const w=Math.min(30,r-x),dy=(z-y)*w/(r-l);
    for(let j=0;j<4;j++){
     const b=h+s*(52+j*49);
     poly([x,b,x+w,b+dy,x+w,b+dy+s*41,x,b+s*41],j%2?'#263b61':'#39588a')
    }
   }
  }
  if(k==='station'){
   box(l,y+42,r-l,46,'#984465');box(l+15,y+58,r-l-30,11,'#ffe0a4')
  }
 }else if(k==='port'||k==='bridge'){
  for(let i=2;i<pts.length-4;i+=4){
   const x=pts[i],h=pts[i+1],depth=80+i*29%117;
   box(x,h+30*s,(r-l)/17,s*depth,ink);box(x+2,h+s*depth,6,36*s,c);
   for(let j=55;j<depth;j+=21)box(x+3,h+j*s,6,7*s,'#ffd981')
  }
 }else if(k==='rock'||k==='fin'){
  const d=s*(k==='fin'?175:86);
  poly([l,y,r,z,r,z+d,l,y+d],ink,c,3);
  poly([l+8,y+d*.4,r-8,z+d*.4,r-8,z+d*.91,l+8,y+d*.91],up?'#714365':'#35637b')
 }else if(k==='cage'||k==='dock'){
  for(const x of [l+12,r-12]){
   box(x-5,y,10,s*920,ink);box(x-2,y,4,s*920,c+'77')
  }
  poly([l,y,l+45,y+s*96,r-45,y+s*96,r,z],ink,c,3)
 }else if(k==='curl'){
  const cy=o.y+o.sign*o.radius;
  for(let i=0;i<pts.length;i+=8)poly([pts[i],pts[i+1],o.cx,cy],null,c+'69',4);
  circle(o.cx,cy,12,ink,c,3)
 }
 const band=(off,w,color)=>poly(pts.map((v,i)=>i%2?v+off*s:v),null,color,w);
 band(20,40,ink);band(20,24,up?'#81375b':'#225978');band(36,3,c);
 band(4,8,c);band(2,3,'#fff');
 for(let i=1,n=Math.ceil((r-l)/43);i<n;i++){
  const a=o.a+(o.e-o.a)*i/n;
  circle(X(a),height(o,a)+s*21,4,i%3?c:'#fffbd3')
 }
 ctx.restore()
}
// The shared painter draws the warning outline and teeth first. Fit each
// machine to the same moving rectangle, leaving ordinary spikes untouched.
function obstacleArt(){}
level.hazardInk=(o,t)=>{
  if(!o.art)return;
  const l=X(o.a),r=X(o.e);if(r<camX||l>camX+viewW())return;
  const [lo,hi]=bounds(o,t),w=r-l,h=hi-lo,a=w/2,b=h/2,k=o.art;
  ctx.save();ctx.translate(l+a,lo+b);
  const hot='#ff4161',white='#fff3c8',dark='#420e35',orange='#ff8768';
  const box=(x,y,u,v,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,u,v)};
  const line=(pts,color=white,width=4)=>poly(pts,null,color,width);
  box(-a,-b,w,h,'#b51b49');
  if(k==='fan'||k==='buoy'){
   const d=Math.min(a,b);
   circle(0,0,d,dark,hot,6);ctx.rotate(calm.matches?0:t*3);
   for(let j=0;j<6;j++){
    ctx.rotate(Math.PI/3);poly([0,0,d*.45,d*.33,d,0,d*.81,-d*.29],hot,orange,2)
   }
   circle(0,0,d*.29,white)
  }else if(k==='shard'||k==='ice'){
   if(k==='shard'||lo>0)ctx.scale(1,-1);
   poly([-a,-b,-a,b*.43,0,b,a,b*.59,a,-b],hot,orange,4);
   poly([-a,-b,0,b,a,-b],dark,white,3);
   line([0,b,0,-b],orange,4);
   if(k==='shard')line([-a*.62,6,0,-12,a*.62,6])
  }else if(k==='sat'){
   for(const dir of [-1,1]){
    box(dir*a,-b,-dir*a*.58,h,hot);
    for(let j=-b+5;j<b-8;j+=19)box(dir*(a-4),j,-dir*a*.46,13,dark)
   }
   circle(0,0,Math.min(a,b)*.76,dark,orange,6);circle(0,0,23,hot,white,3);
   line([-11,-11,11,11]);line([-11,11,11,-11])
  }else if(k==='train'){
   poly([-a,-b+14,-a+16,-b,a,-b,a,b,-a+8,b],hot,white,3);
   box(-a+7,-10,w-7,22,dark);
   for(let j=-a+13;j<a-5;j+=21)box(j,-6,13,14,white);
   circle(-a+7,-b+8,6,white)
  }else if(k==='tank'){
   for(let i of [-1,1])box(i*a*.71-4,-b,8,h,orange);
   poly([-a,-7,-a,b-13,0,b,a,b-13,a,-7,0,-b+15],hot,white,4);
   box(-a,2,w,10,dark)
  }else if(k==='lift'){
   box(-a,-b,w,10,hot);box(-a,b-10,w,10,hot);
   for(let x=-a+9;x<a-12;x+=23)line([x,-b+4,x+14,b-4],orange,7)
  }else{
   for(let j=-b;j<b-13;j+=24)line([-a,j,0,j+10,a,j],hot,8);
   box(-a,b-9,w,9,white)
  }
  ctx.restore();
  ctx.strokeStyle='#ff5473';ctx.lineWidth=5;ctx.strokeRect(l,lo,w,h);
  ctx.strokeStyle='#ffedc6';ctx.lineWidth=2;ctx.strokeRect(l,lo,w,h)
 };
function routeArt(t,world){
 ctx.save();ctx.setTransform(world);

 for(const p of level.portals){
  if(p.type!=='flip'||p.x<camX-240||p.x>camX+viewW())continue;
  const q=p.t+.54,x=X(q),o=track.beds.find(o=>o.kind==='vault'&&o.a<=q&&q<=o.e);
  const y=height(o,q);
  ctx.setLineDash([9,12]);poly([p.x,p.cy,x,y],null,'#fffac6',4);ctx.setLineDash([]);
  circle(x,y,18,'#452769','#fffad3',4);circle(x,y,8,'#ffbc66')
 }
 ctx.restore()
}

// Original 120 BPM score. Offbeat bass and a pair of bells trade places across the drum.
const cues=new Set([40.875*8,...keys.map(k=>k[0]*8),...level.portals.map(p=>p.t*8)]);
function scheduleStep(i,when){
 const district=sceneIndex(i/8),bar=i>>4,s=i%16;
 const root=[45,48,41,43,45,40,43,38][(bar+district)%8];
 const scale=[0,3,7,10,14,15,19],note=root+scale[(bar+s*3+district)%7];
 const voice=(n,d,v,type='sine')=>tone(midiHz(n),when,d,type,v);
 if([0,6,10].includes(s))tone(111,when,.19,'sine',.29,36);
 if(s===4||s===12)noise(when,.115,.085,'bandpass',1900);
 if(s%4===2)voice(root-12+(s===10?7:0),.28,.21,'triangle');
 if(district%3!==1&&s%2)noise(when,.046,.026,'highpass',5200);
 if(s===0||s===9)for(const n of [0,7,14])voice(root+n,.86,.074);
 if(cues.has(i)){voice(note+12,.53,.18,'triangle');voice(note+24,.34,.052)}
 else if([2,5,11,14].includes(s))voice(note,.24,.1)
}
