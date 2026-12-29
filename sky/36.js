'use strict';
const duration=84,victory='雙星合體！你把兩座衛星接起來了！';
const intro='一按，兩邊一起動！碰亮星印，幫另一邊打開路。';
const scenes=[[0,'兩極初鳴'],[8,'斷弦梯'],[14,'雙子琴鍵'],[21,'引力瀑布'],[27,'兩道星河'],[34,'錯拍鐘樓'],[41,'極光港'],[47,'袖珍星鏈'],[54,'逆讀樂譜'],[61,'萬花星陣'],[68,'對飛島'],[75,'合奏橋'],[81,'雙星合體']];
const tempo=[[0,1],[8,.85],[14,1.2],[21,1],[27,1.1],[34,.9],[41,1.25],[47,1],[54,1.2],[61,1.3],[68,.85],[75,1.25],[81,1]];
const spawn={mode:'cube',y:89,speedF:1,lane:0,lit:-1};
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
const span=o=>o.lane&&o.lane!==player.lane?-Infinity:o.e;
const bounds=o=>o.lock!=null&&player.lit>=o.lock?[Infinity,Infinity]:[o.y,o.z];
level.linked=level.landingFX=true;
level.twinCeiling=630;
level.finishFX=()=>burst(player.x,player.y,'#ffe794',48,420);
const links=[];
function link(t,y,upper,at,lo,hi){
 const id=links.length;
 links.push({id,t,y,upper,at,lo,hi});
 hit(at,at+.09,lo,hi,{twin:!upper,lock:id,art:'lock'})
}
sfx.chime=high=>{if(AC&&soundOn)tone(high?880:554,AC.currentTime,.21,'sine',.2,high?1320:830)};
const mixed=t=>t>=34&&t<41;
level.interact=(t,jumped)=>{
 if(t>=27.75&&t-dt<27.75)player.lane=player.y>244?1:2;
 if(!player.dual)return;
 const b=player.twin;
 if(mixed(t)){
  if(jumped){b.inner=!b.inner;burst(player.x,b.y,'#ff90e1',10,145)}
  b.y=b.inner?426:626;b.rot=0
 }else{
  b.y=(player.mini?650:700)-player.y;b.rot=-player.rot;
  if(player.mode==='spider'&&player.gdir!==b.face){
   b.face=player.gdir;burst(player.x,b.y,'#ff90e1',9,165)
  }
 }
 for(const l of links){
  if(t<l.t||t-dt>=l.t-1e-7||Math.abs((l.upper?b.y:player.y)-l.y)>42)continue;
  player.lit=l.id;
  const color=l.upper?'#ff86df':'#76ffff';
  burst(X(l.t),l.y,color,14,220);burst(X(l.at),(l.lo+l.hi)/2,color,18,240);
  rings.push({x:X(l.t),y:l.y,r:22,life:.32,max:.32,color});sfx.chime(l.upper)
 }
};
function change(t,mode,y){
 gate(t,mode,298);warp(t,462,y)
}
function obstacle(t,w,y,h,art,twin=false,lane=0){
 hit(t-w/2,t+w/2,Math.min(y,y+h),Math.max(y,y+h),{down:h<0,art,twin,lane})
}
function island(a,e,y,z=y,lane=0){
 bed(a,e,y,z);if(lane)Object.assign(track.beds.at(-1),{fold:1,lane})
}
// The first two notes teach opposite switches before the split steps.
gate(.375,'dual',398);
bed(-1,2.32,70);
tap(1,2.125,3,4,4.875,5.625,6.75,7.5);
for(const [i,[k,y]] of [[1,70],[2.125,70],[3,116],[4,52],[4.875,109],[5.625,82],[6.75,146],[7.5,66]].entries()){
 if(i>1)bed(k-(i===6?.735:.39),k+.145,y);
 const up=i%2===0;
 link(k+.25,up?555-y:y+145,up,k+.4375,up?24:389,up?311:676);
 if(i>0)obstacle(k+.25,.15,up?700-y:y,up?-59:59,'bell',up)
}
gate(8,'dualOff',600);change(8,'spider',109);
// A spider has to leave each key before its trailing hammer arrives.
function score(a,e,notes,faces,art,pair=false){
 tap(...notes);
 faces.forEach((y,i)=>{
  const k=notes[i]??e,start=i?notes[i-1]-.083:a;
  const slope=art==='bow'&&i&&i<notes.length?(i%2?-68:68):0;
  bed(start,k+(i===notes.length?-.005:.082),y-slope,y,i%2?'vault':'root25');
  if(i===notes.length)return;
  const dir=i%2?-1:1;
  obstacle(k+.135,.059,y,dir*49,art);
  if(pair&&i%3===0){
   const up=i%2===0,v=faces[i+1]-dir*19;
   link(k+.0625,up?700-v:v,up,k+.145,up?18:376,up?324:682)
  }
 })
}
score(8,14,[8.375,8.625,9,9.25,9.625,10.375,11.125,11.875,12.125,12.625,12.875,13.375,13.625,13.875],
 [90,592,150,473,262,536,344,633,220,504,113,419,187,516,122],'hook');
change(14,'spider',81);gate(14.125,'dual',406);
score(14,21,[14.75,15,15.25,15.75,16,16.25,16.5,17,17.25,18.125,18.375,19,19.375,19.75,20,20.375,20.625,20.875],
 [62,303,95,260,129,289,49,224,78,301,101,219,52,247,106,308,134,255,111],'key',true);
gate(21,'dualOff',586);change(21,'ball',109);
tap(22,22.625,23.25,23.875,24.5,25.125,25.75,26.375);
for(const [i,y] of [90,435,172,533,221,596,140,452,100].entries()){
 const k=keys[keys.length-8+i]?.[0]??27;
 const a=i?keys[keys.length-9+i][0]+.14:21;
 bed(a,k+.08,y,y,i%2?'vault':'root25');
 if(i<8)obstacle(k+.355,.106,y,i%2?-41:41,'fall')
}
obstacle(22.75,.064,278,33,'fall');
change(27,'cube',179);
bed(27,27.88,160);
tap(27.5,28.375,29.25,30,31,31.75,32.5,32.875,33.75);
const lowNotes=[28.5,29.375,30.375,31.125,32,33,33.75];
for(const lane of [1,2]){
 const ns=lane===1?[28.375,29.25,30,31,31.75,32.5,33.75]:lowNotes;
 const ys=lane===1?[254,318,271,350,295,361,506]:[113,53,126,88,154,100,155];
 ns.forEach((k,i)=>{
  island(i?ns[i-1]+(i===6&&lane===1?.87:.43):27.89,k+.14,ys[i],ys[i],lane);
  obstacle(k+.21,.11,ys[i],48,'shell',false,lane)
 })
}
orb(32.875,501);level.orbs.at(-1).lane=1;
change(34,'cube',96);gate(34.125,'dual',393);
const counter=[34.5,35.25,36.125,37,37.75,38.5,39.25,40.375];
tap(...counter);
counter.forEach((k,i)=>{
 const y=[77,126,69,146,91,132,80,115][i];
 bed(i?counter[i-1]+.42:34,k+.115,y);
 const up=i%2===0;
 link(k+.1875,up?426:y+131,up,k+.375,up?16:392,up?321:674);
 obstacle(k+.21,.16,up?645:407,up?-69:69,'fork',true)
});
gate(41,'dualOff',605);change(41,'ship',276);
tap([41.25,.625],[42.125,.25],[43,.625],[44,.375],[44.625,.625],[45.75,.375],[46.375,.375]);
for(const [t,lo,hi] of [[41.5,189,319],[42,319,433],[42.5,308,432],[43,114,299],[43.5,174,368],[44,246,368],[44.5,278,377],[45,278,455],[45.5,304,522],[46,204,319],[46.5,223,328]]){
 obstacle(t,.139,lo-48,-105,'harp');obstacle(t,.139,hi+48,105,'harp')
}
warp(43.625,465,385);warp(45.5,411,320);
change(47,'cube',148);gate(47.125,'mini',262,{center:true});gate(47.25,'dual',382);
const small=[47.5,48.125,49.125,49.75,50.875,51.625,52.25,52.875,53.5];
tap(...small);
small.forEach((k,i)=>{
 const y=[129,147,135,162,194,140,170,205,135][i];
 bed(i?small[i-1]+.36:47,k+.12,y);
 const up=i%3!==0;
 link(k+.25,up?538-y:y+112,up,k+.40625,up?18:322,up?320:616);
 obstacle(k+.2,.105,up?650-y:y,up?-38:38,'pearl',up)
});
gate(54,'dualOff',580);gate(54,'big',39);change(54,'spider',148);gate(54.25,'mirror',510);
score(54,61,[54.5,54.75,55,55.25,55.5,56,56.875,57.125,57.375,58.25,58.5,58.75,59.25,59.5,59.75,60],
[129,379,211,543,309,587,187,425,70,339,166,493,302,606,241,506,57],'bow');
gate(60.75,'mirrorOff',422);change(61,'spider',94);gate(61.125,'dual',388);
score(61,68,[61.375,61.625,61.875,62.75,63,63.25,63.75,64,64.25,64.5,65,65.25,66.125,66.375,66.625,67.625],
[75,278,58,244,118,304,147,269,90,203,49,274,121,305,103,261,88],'thorn',true);
change(68,'cube',104);
const islands=[68.625,69.5,70.375,71.125,72.125,73,73.75,74.5];
tap(...islands);
islands.forEach((k,i)=>{
 const y=[85,151,108,56,119,72,138,93][i];
 bed(i?islands[i-1]+.395:68,k+.115,i?y-26:y,y);
 const up=i%2===1;
 link(k+.25,up?555-y:y+145,up,k+.4375,up?8:380,up?320:692);
 obstacle(k+.29,.17,up?700-y:y,up?-72:72,'kite',up)
});
change(75,'cube',106);
bed(75,75.78,87);tap(75.625,76,76.875,77.625,78.375,78.75,80,80.75);
orb(76,222,'pink');bed(76.47,77.01,175);bed(77.28,77.76,106);
bed(78.02,78.52,51);orb(78.75,192);bed(79.34,80.12,194);bed(80.43,80.89,157);
for(const [t,y] of [[75.9,87],[77.125,175],[77.875,106],[78.625,51],[80.25,194]])obstacle(t,.154,y,66,'reed');
gate(81,'dualOff',427);
bed(81.15,84.6,255,355);
level.pads.push({x:X(81.75),y:273,dir:1,power:922,cool:0});
const lower=[...keys.filter(k=>k[0]<27),...lowNotes.map(t=>[t,.075]),...keys.filter(k=>k[0]>=34)];
// Keep coins clear of the two-way switch beams and of the fork.
for(const [t,y] of [
 [0.25,89],[0.75,89],[1.75,89],[2.25,174],[3.75,71],[4.75,128],[5.75,186],[6.75,165],
 [8.25,109],[8.75,169],[9.25,454],[9.75,517],[10.25,517],[10.75,363],[11.25,614],[11.75,614],
 [12.25,485],[12.75,132],[13.25,400],[13.75,497],[14.25,81],[15.25,114],[16.25,270],[17.25,97],
 [17.75,282],[18.75,200],[19.25,71],[19.75,228],[20.25,289],[20.75,236],[21.25,109],[21.75,109],
 [22.25,195],[22.75,395],[23.25,191],[23.75,514],[24.25,319],[24.75,326],[25.25,556],[25.75,159],
 [26.25,433],[26.75,238],[34.25,96],[35.25,145],[36.25,173],[36.75,165],[37.75,110],[39.25,99],
 [40.25,134],[41.25,234],[41.75,319],[42.25,352],[42.75,305],[43.25,184],[43.75,375],[44.25,278],
 [44.75,306],[45.25,461],[45.75,250],[46.25,298],[46.75,331],[48.25,231],[49.25,219],[50.75,206],
 [51.75,224],[54.75,373],[55.25,537],[55.75,602],[56.25,160],[56.75,192],[57.25,55],[57.75,358],
 [58.25,325],[58.75,487],[59.25,313],[59.75,247],[60.25,76],[61.25,94],[62.25,225],[63.25,285],
 [64.25,109],[65.25,255],[65.75,140],[66.75,242],[67.25,242],[68.25,104],[68.75,189],[70.25,117],
 [71.25,154],[72.25,219],[73.75,151],[75.25,106],[75.75,191],[76.25,333],[76.75,194],[77.25,317],
 [77.75,210],[78.25,112],[79.25,333],[79.75,213],[80.25,339],[80.75,176],[81.25,277],[81.75,323],
 [82.25,378],[82.75,320],[83.25,335],[83.75,349]
])level.coins.push({t,x:X(t),y});
// Only the first beat after a restart can run slower.
level.restartRates=[1,0.8,0.7,0.875,0.8,0.875,1,0.8,0.875,0.7,0.875,1,0.75];
const gems=level.gems=[0,6.25,14.0625,21.0625,26.9375,34.0625,39.875,46.9375,54.0625,60.875,67.9375,75.0625,79.5].map((t)=>({t,x:X(t)-.0001,cy:352}));
const gemY=gems.map(g=>g.cy),speedY={};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=168,{value,sharedSound:true});
level.portals.sort((a,b)=>a.t-b.t||Number(a.type==='teleport')-Number(b.type==='teleport'));
function camera(){
 SCALE=Math.min(H/890,W/(W<H?795:1190));
 camX=player.x-viewW()*.19;
 camY=(player.mini?325:350)-viewH()*.418
}
// The mint and rose moons meet at the last unison.
const palettes=[
 ['#14093d','#721568','#09aec7'],['#051342','#124ca8','#cf61ed'],['#210630','#a41159','#ff9348'],
 ['#001534','#007c90','#49f8cc'],['#160d57','#4520b0','#ff65ca'],['#2d0824','#93331e','#ffba43'],
 ['#001238','#006491','#19ed97'],['#18054c','#6814ae','#31c6ff'],['#31082d','#a70b4e','#ff7147'],
 ['#0a103d','#2427a3','#ed57ff'],['#022940','#087c80','#d9e944'],['#1e073a','#93104c','#1cbeff'],
 ['#351349','#ef6068','#ffcf6f']
];
function skyPlate(i){
 const c=document.createElement('canvas');c.width=1280;c.height=760;
 const g=c.getContext('2d'),[night,mid,light]=palettes[i];
 const sky=g.createLinearGradient(90,0,470,760);sky.addColorStop(0,night);sky.addColorStop(.55,mid);sky.addColorStop(1,night);
 g.fillStyle=sky;g.fillRect(0,0,1280,760);
 function line(x,y,u,v,w,c){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function halo(x,y,r,color){
  const glow=g.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00');
  g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2)
 }
 halo(840,250,525,light+'94');
 for(let k=0;k<490;k++){
  const x=(k*523+i*281)%1280,y=(k*k*67+k*37)%761;
  g.fillStyle=k%3?'#fff9':'#fdf5';g.fillRect(x,y,k%3+1,k%3+1);
  if(k%29===0)halo(x,y,13,'#fffee7bf')
 }
 if(i===1||i===8){ // broken strings and curved staves
  for(let j=0;j<17;j++){
   g.beginPath();g.moveTo(0,j*48);g.bezierCurveTo(447,i===1?810:0,740,j*70-290,1280,710-j*34);
   g.strokeStyle=light+(j%5?'59':'a8');g.lineWidth=j%5?3:12;g.stroke()
  }
 }else if(i===2||i===5){
  g.save();g.translate(840,380);g.rotate(i===2?-.35:.17);
  for(let d of [-1,1])for(let j=-18;j<=10;j++){
   let x=j*66,l=100+119*Math.cos(j*1.3);
   g.fillStyle=night+'b0';g.fillRect(x,d*(216-l*.5),57,d*580);
   line(x,d*(216-l*.5),x+57,d*(216-l*.5),6,light);
   for(let k=0;k<10;k++)line(x+10,d*(240-l*.5+k*23),x+42,d*(240-l*.5+k*23),6,light+'64')
  }
  if(i===5)for(let r of [135,144,212,244,273]){g.beginPath();g.arc(0,0,r,0,7);g.strokeStyle=light+'88';g.lineWidth=8;g.stroke()}
  g.restore()
 }else if(i===3||i===6){
  for(let k=0;k<175;k++){
   let x=k*8,y=344+130*Math.sin(x*.009)+54*Math.cos(x*.021);
   const gl=g.createLinearGradient(0,y-295,0,y+75);gl.addColorStop(0,light+'00');gl.addColorStop(.8,light+'77');gl.addColorStop(1,light+'00');
   line(x,y-295,x+(i===6?-153:0),y+75,8,gl);
   if(i===3&&k%7===0)line(x,y,x,760,10,light+'48')
  }
 }else if(i===7||i===9){
  g.save();g.translate(i===7?490:820,375);
  for(let j=0;j<24;j++){
   g.rotate(Math.PI/12);line(70,0,835,216,4,light+'59');
   for(let x=120;x<=750;x+=96){
    g.fillStyle=(j%2?night:light)+'58';g.beginPath();g.moveTo(x,0);g.lineTo(x+64,45);g.lineTo(x+90,0);g.lineTo(x+61,-27);g.fill()
   }
  }g.restore()
 }else{
  for(let k=0;k<96;k++){
   let x=k*19-260,y=k*117%800;
   line(x,y,x+314,y+(i===4?-114:64),k%6,light+'32')
  }
  if(i===4||i===10)for(let d of [-1,1])for(let j=0;j<21;j++){
   let x=73*j,y=380+d*(178+80*Math.cos(j*.59));
   g.fillStyle=night+'a0';g.beginPath();g.moveTo(x,y);g.lineTo(x+87,y);g.lineTo(x+80,y+105*d);g.lineTo(x+18,y+105*d);g.fill();
   line(x,y,x+87,y,4,light)
  }
 }
 return c
}
function moon(x,y,r,dir,g=ctx){
 const plate=views[16+dir]??=makeMoon(dir);
 g.drawImage(plate,x-1.6*r,y-1.6*r,3.2*r,3.2*r)
}
function makeMoon(dir){
 const plate=document.createElement('canvas');plate.width=plate.height=640;
 const ctx=plate.getContext('2d');
 ctx.translate(320,320);ctx.scale(2,2);ctx.rotate(dir*.28);
 const hue=dir>0?'#ff5dbd':'#3bfbe9';
 const fill=ctx.createRadialGradient(-45,-51,4,0,0,112);
 fill.addColorStop(0,'#fffeda');fill.addColorStop(.29,hue);fill.addColorStop(.8,dir>0?'#8e1254':'#045ea6');fill.addColorStop(1,'#140730');
 ctx.beginPath();ctx.arc(0,0,100,0,7);ctx.fillStyle=fill;ctx.fill();
 ctx.lineWidth=3;ctx.strokeStyle=hue;ctx.stroke();
 ctx.save();ctx.clip();
 for(let j=-3;j<=3;j++){
  ctx.beginPath();ctx.ellipse(0,52*j,125,30,0,0,7);ctx.strokeStyle='#fff5';ctx.lineWidth=1.4;ctx.stroke()
 }
 ctx.restore();
 for(let j=0;j<48;j++){
  ctx.rotate(Math.PI/24);ctx.fillStyle='#100e3a';ctx.fillRect(-5,91,10,10+7*Math.cos(j*7)+j%5*3);
  ctx.fillStyle=hue;ctx.fillRect(-4,97,6,2)
 }
 ctx.beginPath();ctx.ellipse(0,0,148,29,0,-.74,Math.PI+.74);ctx.strokeStyle=hue;ctx.lineWidth=7;ctx.stroke();
 ctx.strokeStyle='#fffbc9';ctx.lineWidth=1.3;ctx.stroke();return plate
}
// Rasterize to the actual viewport once per scene. Keep the moving moons separate.
function skyLayer(i){
 if(views[i])return views[i];
 const c=document.createElement('canvas');
 c.width=canvas.width;c.height=canvas.height;
 const g=c.getContext('2d',{alpha:false,willReadFrequently:true}),plate=skyPlate(i);
 const u=Math.max(c.width/plate.width,c.height/plate.height);
 g.drawImage(plate,(c.width-plate.width*u)/2,(c.height-plate.height*u)/2,plate.width*u,plate.height*u);
 g.scale(c.width/W,c.height/H);g.globalAlpha=.8;
 const r=Math.min(W,H);
 if(i===0)for(const d of [-1,1])moon(W*(.62+d*.135),H*(.506-d*.248),r*.148,d,g);
 if(i===4||i===10||i===5)moon(W*(i===5?.66:.84),H*(i===4?.28:.68),r*(i===5?.16:.3),i===4?1:-1,g);
 // Avoid re-sampling the full sky every frame on software canvas.
 return views[i]={c,pixels:c.width*c.height<=1500000?g.getImageData(0,0,c.width,c.height):null}
}
function backdrop(t){
 const i=sceneIndex(t),start=scenes[i][0];
 for(let j=0;j<scenes.length;j++)if(j<i-1||j>i)views[j]=null;
 const f=calm.matches||!i?1:smooth21(start,start+.32,t);
 const base=skyLayer(f<1?i-1:i);
 if(base.pixels)ctx.putImageData(base.pixels,0,0);
 else ctx.drawImage(base.c,0,0,W,H);
 if(f<1){ctx.globalAlpha=f;ctx.drawImage(skyLayer(i).c,0,0,W,H);ctx.globalAlpha=1}
 const r=Math.min(W,H),motion=calm.matches?0:Math.sin(t*.95),join=smooth21(75,81,t);
 ctx.globalAlpha=.8;
 if(i>=11){
  for(const d of [-1,1])moon(W*(.62+d*(1-join)*.135),H*.506-d*(.248*H+motion*7)*(1-join),r*(.148+join*.12),d);
  if(join===1){
   const x=W*.62,y=H*.506;
   const sun=ctx.createRadialGradient(x,y,0,x,y,r*.44);
   sun.addColorStop(0,'#fff');sun.addColorStop(.49,'#ffed91');sun.addColorStop(1,'#ffd15500');
   circle(x,y,r*.44,sun);
   for(let j=0;j<22;j++){const a=j*Math.PI/11;poly([x,y,x+r*.65*Math.cos(a),y+r*.65*Math.sin(a)],null,'#fff5',2)}
  }
 }
 ctx.globalAlpha=1
}
const rose='#ff78d6',mint='#5dfbff';
function panel(o,t,world){
 const x=X(o.a),w=X(o.e)-x;
 if(x>camX+viewW()||x+w<camX||o.lane&&player.lane&&player.lane!==o.lane)return;
 const twin=o.a<8||o.a>=14&&o.a<21||o.a>=47&&o.a<54||o.a>=61&&o.a<81;
 function slab(y,z,d,c){
  ctx.save();ctx.setTransform(world);ctx.translate(x,y);ctx.transform(1,(z-y)/w,0,d,0,0);
  const h=o.a>=47&&o.a<54?16:27;
  poly([0,0,w,0,w-9,h,11,h],'#130928',c,2);
  poly([0,0,w,0],null,'#ffffff',6);poly([0,6,w,6],null,c,5);
  for(let j=12;j<w-9;j+=31)poly([j,12,j+9,h-3],null,c,3);
  ctx.restore()
 }
 const d=o.kind==='vault'?1:-1;
 slab(o.y,o.z,d,mint);
 if(twin){const axis=o.a>=47&&o.a<54?650:700;slab(axis-o.y,axis-o.z,-d,rose)}
 if(o.a>=34&&o.a<41){slab(645,645,1,rose);slab(407,407,-1,rose)}
}
level.modeLabel=()=>mixed(totalTime)&&player.dual?'方塊＋蛛':'';
level.cue=t=>{
 if(!player.dual)return;
 const next=links.find(l=>l.t>=t);
 if(!next||next.t>t+1.5)return;
 const y=next.upper?player.twin.y:player.y;
 const x=SX(player.x),v=SY(y),color=next.upper?rose:mint;
 circle(x,v,19,null,'#141234',5);circle(x,v,19,null,color,3);
 poly([x+19,v-7,x+26,v,x+19,v+7],color)
};
level.drawTwin=()=>{
 circle(0,0,23,null,rose,3);
 if(player.mode==='spider'||mixed(totalTime)){
  const down=mixed(totalTime)?!player.twin.inner:player.gdir===1;
  ctx.scale(1,down?-1:1);
  if(spiderWalk(ctx,elapsed,0))return;
  for(const d of [-1,1])for(let j=0;j<3;j++)poly([d*9,j*6-7,d*(17+j*3),j*7-11,d*(21+j*3),j*6+4],null,rose,4);
  circle(0,0,17,'#842682',rose,3);for(const a of [-7,7])circle(a,1,4,'white')
 }else{
  drawCubeFace(0,0,38,-1);
  if(!wear317&&!crown325)trialLook349.gear?.hat(ctx,-1)
 }
};
level.underlay=(t,world)=>{
 if(t<39||t>48)return;
 ctx.save();ctx.setTransform(world);
 const x=X(41),w=X(47)-x;
 for(const [y,d] of [[-12,-1],[1050,1]]){
  ctx.fillStyle='#9e123a77';ctx.fillRect(x,y,w,d*viewH());
  ctx.fillStyle='#ff4b71';ctx.fillRect(x,y,w,5*d)
 }
 ctx.restore()
};
level.hazardInk=(o,t)=>{
  if(o.lock!=null&&player.lit>=o.lock||o.lane&&player.lane&&o.lane!==player.lane)return;
  const x=X(o.a),w=X(o.e)-x,h=o.z-o.y,m=w/2;
  if(x>camX+viewW()||x+w<camX)return;
  ctx.save();ctx.translate(x,o.y);
  if(o.down){ctx.translate(0,h);ctx.scale(1,-1)}
  const red='#ff284f',sun='#ffae32',pale='#fff3bd',ink='#3c0929';
  const body=(points,c=red)=>poly(points,c,pale,3);
  switch(o.art){
   case 'lock':
    ctx.fillStyle='#861840';ctx.fillRect(2,0,w-4,h);
    for(let j=0;j<6;j++){
     const y=j*h/6;
     body([0,y,m,y+7,w,y,m,y+h/6+4,0,y],j%2?red:'#c62858')
    }
    circle(m,h/2,19,ink,sun,4);poly([m-8,h/2-8,m+8,h/2+8],null,pale,5);poly([m-8,h/2+8,m+8,h/2-8],null,pale,5);break;
   case 'bell':
    body([0,0,7,h*.7,m,h,w-7,h*.7,w,0,0,0]);circle(m,14,10,ink,sun,4);break;
   case 'hook':
    body([0,0,0,h,w,h,w,h-18,m,h-12,w,0,0,0]);break;
   case 'key':
    body([0,0,w,0,w,h-10,m,h,0,h-10,0,0]);circle(m,h*.6,m*.63,ink,sun,3);break;
   case 'fall':
    for(let j=0;j<3;j++)body([j*w/3,0,(j+.5)*w/3,h,(j+1)*w/3,0]);break;
   case 'shell':
    circle(m,h/2,m,red,pale,3);circle(m,h/2,m*.54,ink,sun,5);break;
   case 'fork':
    body([0,0,0,h,m-7,h,m,h*.44,m+7,h,w,h,w,0,0,0]);break;
   case 'harp':
    body([0,0,w,11,w,h-16,m,h,0,h-18,0,0],ink);
    for(let j=0;j<3;j++)poly([8+j*m*.65,8,8+j*m*.65,h-17],null,j===1?sun:red,9);break;
   case 'pearl':
    for(let j=0;j<2;j++)circle(w*(.26+.48*j),h/2,m*.64,red,pale,3);break;
   case 'bow':
    body([0,0,w,0,w,h*.4,0,h,w,h,0,h*.4,0,0]);break;
   case 'thorn':
    body([0,0,m,h*.28,w,0,w,h,m,h*.78,0,h,0,0]);break;
   case 'kite':
    body([0,0,m,9,w,0,w,h*.68,m,h,0,h*.68,0,0]);poly([m,10,m,h-9],null,sun,7);break;
   case 'reed':
    for(let j=0;j<4;j++){ctx.fillStyle=j%2?red:sun;ctx.fillRect(w*j/4,0,w/4,h-j*4)}
  }
  ctx.restore()
 };
function routeArt(t,world){
 ctx.save();ctx.setTransform(world);
 for(const l of links){
  const x=X(l.t),end=X(l.at),y=l.y,v=(l.lo+l.hi)/2;
  if(x>camX+viewW()+20||end<camX-90)continue;
  const on=player.lit===l.id,tint=l.upper?rose:mint;
  ctx.save();ctx.setLineDash(on?[]:[9,10]);poly([x,y,end,v],null,on?'#ffffc4':tint,on?6:3);ctx.restore();
  circle(x,y,32,'#231040',tint,5);
  const star=[];
  for(let i=0;i<10;i++){
   let a=i*Math.PI/5,r=i%2?11:24;
   star.push(x+Math.sin(a)*r,y+Math.cos(a)*r)
  }
  poly(star,on?'#fffdb2':tint,'white',2)
 }
 ctx.restore()
}
// Antiphonal mallets: the second voice replies a sixth above the bass.
const beats=new Set([...keys,...lower,...tempo].map(([t])=>t*8));
function scheduleStep(i,when){
 const j=i%16,bar=Math.floor(i/16),root=[41,44,48,39,46,43,37,39][bar%8];
 if(j===0||j===6||j===11){
  tone(114,when,.19,'sine',.25,42);
  tone(midiHz(root+(j===6?7:0)),when,.29,'triangle',.13)
 }
 if(j===4||j===13)noise(when,.07,.07,'highpass',4700);
 if(beats.has(i)||j===3||j===9){
  const note=root+[12,19,15,22,24,19,27,17][(bar+j)%8]+(j>=8?9:0);
  tone(midiHz(note),when,.19,'sine',.17);
  tone(midiHz(note+19),when,.064,'triangle',.042)
 }
}

