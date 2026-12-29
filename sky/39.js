'use strict';
const duration=85,victory='穿過白晝！你落在太陽照不到的背面了！';
const intro='金箭頭會告訴你風從哪裡吹來。光圈合起時，跟緊遮光板，留在藍影裡！';
const scenes=[[0,'迎日帆'],[8,'磁力梳'],[14,'日珥島'],[20,'重力索'],[26,'冷卻鰓'],[32,'百葉梯'],[38,'雙層日蝕'],[44,'火雨'],[50,'日核井'],[56,'逆流脊'],[62,'倒掛船塢'],[68,'快門'],[73,'白晝海'],[81,'背光岸']];
const tempo=scenes.map(([t],i)=>[t,[1.15,1.35,.8,1.25,1,1.2,.95,1.15,1.4,1.1,.85,1.25,1.35,.8][i]]);
const spawn={mode:'ship',y:345,speedF:1.15,lane:0,grounded:false};
const span=o=>o.lane&&o.lane!==player.lane?-Infinity:o.e;
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
level.customHazards=level.landingFX=true;
level.finishFX=()=>burst(player.x,player.y,'#92fff6',45,345);
level.coast=(p,on,h)=>p.vy+((on?395:-342)*p.gdir-p.vy)*(1-Math.exp(-h*14));
function enter(t,mode,y,flip=false){
 gate(t,mode,330);warp(t,520,y);level.portals.at(-2).flip=flip
}
function blade(t,w,y,z,lane=0){
 hit(t-w/2,t+w/2,Math.min(y,z),Math.max(y,z),{art:1+scenes.findLastIndex(([a])=>a<=t),down:y>z,lane})
}
tap([0.5,0.625],[1.5,0.25],[2,0.375],[2.875,0.125],[3.25,0.75],[4.625,0.375],[5.125,0.125],[5.75,0.625],[6.875,0.25],[7.5,0.25]);
enter(8,'wave',355);
tap([8.3125,0.4375],[8.875,0.25],[9.375,0.5625],[10.375,0.25],[10.875,0.125],[11.25,0.5625],[12.5,0.25],[13,0.5],[13.625,0.125]);
enter(14,'cube',129);
bed(14,14.625,110);bed(14.92,15.375,187);bed(15.72,16.25,104);bed(16.875,17.375,319);
bed(17.7,18.125,388);bed(18.52,19.125,296);bed(19.67,19.999,492);
tap(14.5,15.25,16.125,16.5,17.25,18,19,19.375);
orb(16.5,248);orb(19.375,439);
enter(20,'swing',391);
tap(20.375,21.0625,21.375,[21.8125,0.25],22.625,23.125,23.5,[24.375,0.1875],[24.6875,0.125],25.25,25.75);
warp(23,296,541);
enter(26,'ship',237);gate(26,'mini',160,{center:true});
tap([26.25,0.625],[27.25,0.25],[27.625,0.5],[28.375,0.125],[28.75,0.3125],[29.375,0.375],[30,0.125],[30.25,0.1875],[30.875,0.5],[31.625,0.25]);
warp(29,272,514);level.portals.at(-2).flip=true;
gate(32,'big',136,{center:true});enter(32,'spider',124);
bed(32,35,105,220);roof(32,35,572,419);bed(35,37.999,220,77);roof(35,37.999,419,538);
const shutters=[32.125,32.625,33,33.9375,34.5,34.75,34.9375,35.1875,35.375,35.875,36.25,36.4375,36.625,36.8125,37,37.5625,37.75];
tap(...shutters);
enter(38,'spider',104);
bed(38,38.85,85);roof(38,38.85,615);
const upper=[38.5,39.25,39.6875,40.1875,40.5,41,41.5,41.75,42.25,42.8125,43.125,43.4375];
const bottom=[39,39.5,39.875,40.625,41.125,41.375,41.875,42.375,42.875,43.25,43.625];
tap(...upper.map((t,i)=>[t,[0.1875,0.3125,0.25,0.1875,0.3125,0.1875,0.075,0.125,0.125,0.075,0.1875,0.1875][i]]));

bed(38.85,43.999,374,374,'root25',1);track.beds.at(-1).lane=1;
roof(38.85,43.999,303,303,1);track.beds.at(-1).lane=2;
bed(38.85,43.999,85);roof(38.85,43.999,615);
enter(44,'ufo',363);
tap([44.375,0.1875],44.875,[45.375,0.1875],[45.75,0.1875],[46.125,0.1875],[46.875,0.125],[47.125,0.1875],[47.75,0.1875],[48.125,0.125],48.5625,[49.375,0.125],[49.625,0.1875]);
gate(46.5,'mirror',250);gate(49.75,'mirrorOff',350);
enter(50,'ship',562,true);
tap([50.0625,0.75],[51,0.25],[51.375,0.375],[52.25,0.125],[52.625,0.25],[53,0.4375],[53.8125,0.5],[54.6875,0.1875],[55,0.625],[55.75,0.125]);
warp(53.5,272,145);
enter(56,'wave',535,true);
tap([56.25,0.875],[57.25,0.25],[57.75,0.125],[58.25,0.375],[59,0.25],[59.375,0.625],[60.75,0.25],[61.25,0.125],[61.5,0.375]);
enter(62,'cube',581,true);
roof(62,62.5,600);roof(62.8,63.375,540);roof(63.72,64.125,610);
roof(64.76,65.375,410);roof(65.67,66.125,346);roof(66.51,66.92,425);roof(67.21,67.999,367);
tap(62.375,63.25,64,64.375,65.25,66,67.375);orb(64.375,466);
level.pads.push({x:X(66.75)+16,y:425,power:860,dir:-1,cool:0});
enter(68,'spider',139);gate(68.125,'mirror',278);gate(72.625,'mirrorOff',280);
const iris=[68.375,68.875,69.125,69.8125,70.0625,70.6875,70.9375,71.4375,71.75,72.125,72.5];
tap(...iris.map((t,i)=>[t,[0.1875,0.125,0.1875,0.125,0.1875,0.125,0.075,0.075,0.125,0.1875,0.1875][i]]));
for(let i=-1;i<iris.length;i++){
 const a=iris[i]??68,b=iris[i+1]??73;
 (i%2===0?roof:bed)(Math.max(68,a-.1),Math.min(72.999,b+.1),i%2===0?502+i*13:127+i*7)
}
enter(73,'ship',226);
tap([73.25,0.625],[74.25,0.25],[74.625,0.375],[75.25,0.125],[75.625,0.25],[76.25,0.75],[77.25,0.25],[77.75,0.125],[78.125,0.25],[78.625,0.375],[79.5,0.625],[80.375,0.125],[80.625,0.25]);
enter(81,'cube',459);bed(81,81.5,440);bed(81.9,82.375,312);bed(82.8,83.25,220);bed(83.6,84,148);bed(84.4,86,83);
tap(81.375,82.25,83.125,83.875);
level.flagY=83;
const lower=[...keys.filter(k=>k[0]<38),...bottom.map(t=>[t,.075]),...keys.filter(k=>k[0]>=44)];
// Only the first beat after a restart can run slower.
level.restartRates=[1,1,1,0.875,0.8,0.8,0.875,0.875,0.875,0.75,1,1,0.875,0.75];
const gems=level.gems=[0,6.375,13.825,20.45,25.825,33.075,37.9375,43.875,48.7375,55.875,60.025,66.7375,72.75,80.875].map((t)=>({t,x:X(t)-.0001,cy:651}));
const gemY=gems.map(g=>g.cy),speedY={};
for(const [t,value] of tempo.slice(1))gate(t,'speed',speedY[t]=130,{value,sharedSound:true});
level.portals.sort((a,b)=>a.t-b.t||Number(a.type==='teleport')-Number(b.type==='teleport'));

// Reserve room at the trailing edge for the rear vane on portrait screens.
level.anchor=()=>.18;
function camera(snap){
 SCALE=Math.min(H/758,W/938);camX=player.x-viewW()*.18;
 const y=player.y*.64+126-viewH()*.45;
 camY=snap?y:camY+(y-camY)*dt*7
}
// A vane slides ahead of (or behind) the ship. Its shadow, warning
// and hit test all follow the same piecewise linear motion in world space.
function shield(a,e,side,r,path,lane=0){
 storms.push({a,e,side,r,path,lane})
}
function centre(s,t){
 const u=Math.max(0,Math.min(s.path.length-1,(t-s.a)/(s.e-s.a)*(s.path.length-1)));
 const j=Math.min(s.path.length-2,Math.floor(u));
 return s.path[j]+(s.path[j+1]-s.path[j])*(u-j)
}
const offset=(s,t)=>s.side*(s.side>0?146+46*Math.cos((t-s.a)*2):40+3*Math.sin((t-s.a)*3));
sfx.sun=()=>{if(AC&&soundOn){
 const now=AC.currentTime;
 tone(195,now,.35,'triangle',.23,48);noise(now,.29,.11,'bandpass',965)
}};
// In the last burst the rising sail carries the ship with its wake.
function wake(t){return 156*Math.sin(Math.PI*(t-77)/3.75)**2}
level.interact=t=>{
 if(t>=38.75&&t-dt<38.75)player.lane=player.y>350?1:2;
 for(const s of storms){
  if(t<s.a||t>s.e||s.lane&&player.lane!==s.lane)continue;
  if(s.a===77)player.y+=wake(t)-wake(Math.max(s.a,t-dt));
  const y=centre(s,t);
  if(t-dt<s.a){
   const x=player.x+offset(s,t);
   burst(x,y,'#ffefa0',23,270);rings.push({x,y,r:32,max:.36,life:.36,color:'#ffffce'});sfx.sun()
  }
  if(Math.abs(player.y-y)+Math.min(15,player.size/2)>s.r){die();return}
 }
};
const storms=[];
function visibleVane(s,t){
 if(t<s.a-1.25||t>s.e||s.lane&&s.lane!==player.lane)return false;
 return !storms.some(q=>q.e<s.a&&t<=q.e&&t>=q.a-1.25&&(!q.lane||q.lane===player.lane))
}

shield(2,3.25,1,102,[328,336,379,427,426,391,349,307,314,306,269]);
shield(5.25,7,-1,88,[464,457,421,379,337,344,386,434,483,533,532,497,455,413,420]);
shield(9.25,11,1,83,[399,355,399,443,487,531,531,487,443,399,443,487,443,399,443]);
shield(12,13.5,-1,70,[487,443,399,355,311,355,399,355,311,355,399,443,487]);
shield(15.375,16.875,1,98,[291,332,329,283,193,123,123,208,249,246,347,404,417]);
shield(18.625,19.75,-1,95,[394,315,315,315,400,441,438,539,596,609]);
shield(21.25,22.75,-1,109,[506,456,458,492,554,589,571,521,456,391,326,261,263]);
shield(23.75,25.625,1,111,[603,541,476,411,346,281,284,318,350,332,281,216,151,154,188,250]);
shield(27,28.75,1,75,[370,335,294,301,343,341,355,399,447,496,496,460,469,461,424]);
shield(29.5,31.625,-1,81,[565,523,475,476,511,503,511,497,471,497,537,579,572,530,482,432,433,468]);
shield(33.125,33.75,1,85,[496,489,483,477,470,464]);
shield(35.5,35.75,-1,72,[420,425,430]);
shield(37.125,37.5,1,74,[484,489,494,499]);
shield(45.5,47,-1,116,[325,350,339,402,427,416,478,504,493,445,365,280,342]);
shield(48,49.625,1,117,[404,393,455,480,469,486,530,537,507,441,356,271,333,359]);
shield(51.375,53.25,1,87,[280,266,223,174,175,210,252,294,287,295,332,324,281,283,269,226]);
shield(53.875,55.75,-1,82,[57,88,135,184,217,192,152,126,158,154,168,211,260,309,358,358]);
shield(57,59.75,-1,68,[392,356,392,356,320,356,392,356,392,428,463,428,392,356,392,428,463,428,392,428,392,356,320]);
shield(60.25,61.875,1,68,[320,356,392,428,463,428,392,428,463,428,463,428,392,356]);
shield(63.125,64.75,1,104,[521,521,436,395,398,444,534,591,506,465,468,367,310,297]);
shield(66.375,67.625,-1,93,[204,250,340,406,321,280,283,329,348,263,222]);
shield(69.25,69.625,1,89,[509,509,509,509]);
shield(71.875,72,-1,77,[587,587]);
shield(74.5,76.5,-1,82,[332,330,344,388,436,435,400,408,401,364,372,414,413,377,336,343,385]);
shield(77,80.75,1,77,[581,582,552,568,622,633,612,637,645,624,648,703,712,684,698,742,788,783,739,687,631,623,649,681,715,749,735,689,689,677,688]);
shield(82.5,84.625,1,87,[457,454,408,318,239,239,324,365,362,316,226,167,252,293,290,244,154,102]);
shield(39.875,40.0625,1,72,[596,596,596],1);
shield(41.125,41.375,-1,75,[393,393,393],1);
shield(43.625,43.875,1,72,[393,393,393],1);
blade(32.375,0.31,107,236);
blade(32.8125,0.185,544,415);
blade(33.46875,0.7475,141,270);
blade(34.21875,0.3725,477,348);
blade(34.625,0.06,198,327);
blade(34.84375,0.02,435,306);
blade(35.0625,0.06,215,344);
blade(35.28125,0.02,424,295);
blade(35.625,0.31,205,334);
blade(36.0625,0.185,451,322);
blade(36.34375,0.02,164,293);
blade(36.53125,0.02,473,344);
blade(36.71875,0.02,146,275);
blade(36.90625,0.02,488,359);
blade(37.28125,0.3725,128,257);
blade(37.65625,0.02,518,389);
blade(37.875,0.06,92,221);
blade(38.875,0.532,374,478,1);
blade(39.46875,0.2195,615,511,1);
blade(39.9375,0.282,374,478,1);
blade(40.34375,0.0945,615,511,1);
blade(40.75,0.282,374,478,1);
blade(41.25,0.282,615,511,1);
blade(41.625,0.032,374,478,1);
blade(42,0.282,615,511,1);
blade(42.53125,0.3445,374,478,1);
blade(42.96875,0.0945,615,511,1);
blade(43.28125,0.0945,374,478,1);
blade(43.71875,0.3445,615,511,1);
blade(68.625,0.31,110,239);
blade(69,0.06,592,463);
blade(69.46875,0.4975,110,239);
blade(69.9375,0.06,592,463);
blade(70.375,0.435,110,239);
blade(70.8125,0.06,592,463);
blade(71.1875,0.31,110,239);
blade(71.59375,0.1225,592,463);
blade(71.9375,0.185,110,239);
blade(72.3125,0.185,592,463);
blade(72.75,0.31,110,239);
blade(14.75,0.135,50,160);
blade(15.5,0.135,117,227);
blade(16.375,0.135,51,161);
blade(16.75,0.135,183,293);
blade(17.5,0.135,256,366);
blade(18.25,0.135,320,430);
blade(19.25,0.135,237,347);
blade(19.625,0.135,373,483);
blade(62.625,0.135,662,552);
blade(63.5,0.135,612,502);
blade(64.25,0.135,670,560);
blade(64.625,0.135,538,428);
blade(65.5,0.135,470,360);
blade(66.25,0.135,417,307);
blade(67,0.135,458,348);
blade(67.625,0.135,437,327);
blade(81.625,0.135,338,448);
blade(82.5,0.135,217,327);
blade(83.375,0.135,127,237);
blade(84.125,0.135,67,177);
blade(0.5,0.125,0,95);
blade(1.125,0.125,611,496);
blade(1.5,0.125,534,419);
blade(1.5,0.125,98,213);
blade(1.75,0.125,584,469);
blade(2,0.125,110,225);
blade(2.375,0.125,645,530);
blade(2.875,0.125,525,410);
blade(2.875,0.125,89,204);
blade(3,0.125,532,417);
blade(3.25,0.125,51,166);
blade(4,0.125,734,619);
blade(4.625,0.125,571,456);
blade(4.625,0.125,135,250);
blade(5,0.125,668,553);
blade(5.125,0.125,232,347);
blade(5.25,0.125,682,567);
blade(5.75,0.125,555,440);
blade(5.75,0.125,119,234);
blade(6.375,0.125,751,636);
blade(6.875,0.125,195,310);
blade(7.125,0.125,680,565);
blade(7.5,0.125,601,486);
blade(7.5,0.125,165,280);
blade(7.75,0.125,650,535);
blade(8.3125,0.103,1050,334);
blade(8.3125,0.103,0,156);
blade(8.75,0.103,1050,488);
blade(8.75,0.103,0,310);
blade(8.875,0.103,1050,444);
blade(8.875,0.103,0,266);
blade(9.125,0.103,1050,532);
blade(9.125,0.103,0,354);
blade(9.375,0.103,1050,444);
blade(9.375,0.103,0,266);
blade(9.9375,0.103,1050,642);
blade(9.9375,0.103,0,464);
blade(10.375,0.103,1050,488);
blade(10.375,0.103,0,310);
blade(10.625,0.103,1050,576);
blade(10.625,0.103,0,398);
blade(10.875,0.103,1050,488);
blade(10.875,0.103,0,310);
blade(11,0.103,1050,532);
blade(11,0.103,0,354);
blade(11.25,0.103,1050,444);
blade(11.25,0.103,0,266);
blade(11.8125,0.103,1050,642);
blade(11.8125,0.103,0,464);
blade(12.5,0.103,1050,400);
blade(12.5,0.103,0,222);
blade(12.75,0.103,1050,488);
blade(12.75,0.103,0,310);
blade(13,0.103,1050,400);
blade(13,0.103,0,222);
blade(13.5,0.103,1050,576);
blade(13.5,0.103,0,398);
blade(13.625,0.103,1050,532);
blade(13.625,0.103,0,354);
blade(13.75,0.103,1050,576);
blade(13.75,0.103,0,398);
blade(20.375,0.125,0,120);
blade(20.625,0.125,580,438);
blade(21.0625,0.125,239,381);
blade(21.3125,0.125,768,626);
blade(21.375,0.125,173,315);
blade(21.625,0.125,775,633);
blade(21.8125,0.125,304,446);
blade(22.0625,0.125,833,691);
blade(22.625,0.125,0,120);
blade(22.875,0.125,580,438);
blade(23.125,0.125,241,383);
blade(23.375,0.125,858,716);
blade(23.5,0.125,357,499);
blade(23.75,0.125,886,744);
blade(24.375,0.125,0,140);
blade(24.625,0.125,601,459);
blade(24.6875,0.125,64,206);
blade(24.9375,0.125,594,452);
blade(25.25,0.125,0,10);
blade(25.5,0.125,471,329);
blade(25.75,0.125,32,174);
blade(26.25,0.125,0,75);
blade(26.875,0.125,564,471);
blade(26.875,0.125,178,271);
blade(27.25,0.125,101,194);
blade(27.5,0.125,536,443);
blade(27.5,0.125,150,243);
blade(27.625,0.125,148,241);
blade(28.125,0.125,689,596);
blade(28.125,0.125,303,396);
blade(28.375,0.125,267,360);
blade(28.5,0.125,662,569);
blade(28.5,0.125,276,369);
blade(28.75,0.125,231,324);
blade(29.375,0.125,766,673);
blade(29.375,0.125,380,473);
blade(29.75,0.125,282,375);
blade(30,0.125,704,611);
blade(30,0.125,318,411);
blade(30.125,0.125,310,403);
blade(30.25,0.125,704,611);
blade(30.25,0.125,318,411);
blade(30.4375,0.125,284,377);
blade(30.875,0.125,772,679);
blade(30.875,0.125,386,479);
blade(31.375,0.125,239,332);
blade(31.625,0.125,661,568);
blade(31.625,0.125,275,368);
blade(31.875,0.125,225,318);
blade(44.375,0.125,489,351);
blade(44.625,0.125,9,147);
blade(44.875,0.125,518,380);
blade(45.125,0.125,38,176);
blade(45.375,0.125,547,409);
blade(45.625,0.125,66,204);
blade(45.75,0.125,623,485);
blade(46,0.125,143,281);
blade(46.125,0.125,700,562);
blade(46.375,0.125,220,358);
blade(46.875,0.125,564,426);
blade(47.125,0.125,83,221);
blade(47.125,0.125,651,513);
blade(47.375,0.125,171,309);
blade(47.75,0.125,600,462);
blade(48,0.125,120,258);
blade(48.125,0.125,677,539);
blade(48.375,0.125,196,334);
blade(48.5625,0.125,734,596);
blade(48.8125,0.125,254,392);
blade(49.375,0.125,555,417);
blade(49.625,0.125,75,213);
blade(49.625,0.125,643,505);
blade(49.875,0.125,163,301);
blade(50.8125,0.125,1050,416);
blade(50.8125,0.125,0,214);
blade(51,0.125,542,432);
blade(51,0.125,120,230);
blade(51.25,0.125,1049,379);
blade(51.25,0.125,0,177);
blade(51.375,0.125,491,381);
blade(51.375,0.125,69,179);
blade(51.75,0.125,945,275);
blade(51.75,0.125,0,73);
blade(52.25,0.125,505,395);
blade(52.25,0.125,83,193);
blade(52.375,0.125,1050,388);
blade(52.375,0.125,0,186);
blade(52.625,0.125,543,433);
blade(52.625,0.125,121,231);
blade(52.875,0.125,1050,382);
blade(52.875,0.125,0,180);
blade(53,0.125,494,384);
blade(53,0.125,72,182);
blade(53.8125,0.125,833,163);
blade(54.3125,0.125,419,309);
blade(54.3125,0.125,0,107);
blade(54.6875,0.125,902,232);
blade(54.6875,0.125,0,30);
blade(54.875,0.125,369,259);
blade(54.875,0.125,0,57);
blade(55,0.125,925,255);
blade(55,0.125,0,53);
blade(55.625,0.125,569,459);
blade(55.625,0.125,147,257);
blade(55.75,0.125,1050,459);
blade(55.75,0.125,0,257);
blade(55.875,0.125,583,473);
blade(55.875,0.125,161,271);
blade(56.25,0.103,1050,692);
blade(57.125,0.103,0,271);
blade(57.25,0.103,1050,477);
blade(57.5,0.103,0,235);
blade(57.75,0.103,1050,477);
blade(57.875,0.103,0,271);
blade(58.25,0.103,1050,548);
blade(58.625,0.103,0,271);
blade(59,0.103,1050,548);
blade(59.25,0.103,0,307);
blade(59.375,0.103,1050,513);
blade(60,0.103,0,164);
blade(60.75,0.103,1050,548);
blade(61,0.103,0,307);
blade(61.25,0.103,1050,548);
blade(61.375,0.103,0,343);
blade(61.5,0.103,1050,548);
blade(61.875,0.103,0,271);
blade(73.25,0.125,0,65);
blade(73.875,0.125,568,459);
blade(74.25,0.125,75,184);
blade(74.5,0.125,540,431);
blade(74.625,0.125,122,231);
blade(75,0.125,644,535);
blade(75.25,0.125,192,301);
blade(75.375,0.125,616,507);
blade(75.625,0.125,156,265);
blade(75.875,0.125,622,513);
blade(76.25,0.125,128,237);
blade(77,0.125,789,680);
blade(77.25,0.125,344,453);
blade(77.5,0.125,830,721);
blade(77.75,0.125,404,513);
blade(77.875,0.125,845,736);
blade(78.125,0.125,416,525);
blade(78.375,0.125,911,802);
blade(78.625,0.125,476,585);
blade(79,0.125,996,887);
blade(79.5,0.125,423,532);
blade(80.125,0.125,957,848);
blade(80.375,0.125,481,590);
blade(80.5,0.125,897,788);
blade(80.625,0.125,469,578);
blade(80.875,0.125,939,830);
for(const [t,y] of [
 [0.25,283], [0.75,247], [1.25,393], [1.75,366], [2.25,379], [2.75,349],
 [3.25,269], [3.75,417], [4.25,480], [4.75,360], [5.25,464], [5.75,337],
 [6.25,483], [6.75,455], [7.25,460], [7.75,432], [8.25,267], [8.75,399],
 [9.25,399], [9.75,487], [10.25,443], [10.75,443], [11.25,355], [11.75,531],
 [12.25,399], [12.75,399], [13.25,399], [13.75,487], [14.25,129], [14.75,255],
 [15.25,206], [15.75,283], [17.25,338], [17.75,415],
 [18.25,533], [18.75,315], [19.75,609], [20.25,326], [20.75,359],
 [21.25,506], [21.75,554], [22.25,456], [22.75,263], [23.25,534], [23.75,603],
 [24.25,346], [24.75,350], [25.25,151], [25.75,315], [26.25,175], [26.75,322],
 [27.25,294], [27.75,355], [28.25,496], [28.75,424], [29.25,533], [29.75,475],
 [30.25,511], [30.75,537], [31.25,482], [31.75,460], [32.25,540], [32.75,153],
 [33.25,489], [33.75,464], [34.25,210], [34.75,413], [35.25,227], [35.75,430],
 [36.25,179], [36.75,469], [37.25,489], [37.75,108], [44.25,288], [44.75,282],
 [45.25,310], [45.75,339], [46.25,478], [46.75,365], [47.25,430], [47.75,316],
 [48.25,455], [48.75,530], [49.25,356], [49.75,421], [50.25,534], [50.75,339],
 [51.25,278], [51.75,174], [52.25,294], [52.75,324], [53.25,226], [53.75,83],
 [54.25,184], [54.75,126], [55.25,211], [55.75,358], [56.25,607], [56.75,463],
 [57.25,392], [57.75,392], [58.25,463], [58.75,392], [59.25,392], [59.75,320],
 [60.25,320], [60.75,463], [61.25,463], [61.75,392], [62.25,581], [62.75,458],
 [63.25,521], [63.75,444], [64.75,297], [65.25,391], [65.75,314],
 [66.25,201], [66.75,406], [67.25,329], [67.75,225], [68.25,139], [68.75,483],
 [69.25,509], [69.75,509], [70.25,535], [70.75,181], [71.25,561], [71.75,195],
 [72.25,209], [72.75,613], [73.25,164], [73.75,311], [74.25,283], [74.75,344],
 [75.25,400], [75.75,372], [76.25,336], [76.75,482], [77.25,552], [77.75,612],
 [78.25,648], [78.75,698], [79.25,739], [79.75,649], [80.25,735], [80.75,688],
 [81.25,459], [81.75,582], [82.25,331], [82.75,408], [83.25,324], [83.75,226],
 [84.25,290], [84.75,102],
])level.coins.push({t,x:X(t),y});
shield(39.625,39.75,1,75,[104,104],2);
shield(41.5,41.75,-1,71,[104,104,104],2);
shield(43.375,43.5,1,67,[104,104],2);
blade(39.25,0.282,85,189,2);
blade(39.6875,0.157,303,199,2);
blade(40.25,0.532,85,189,2);
blade(40.875,0.282,303,199,2);
blade(41.25,0.032,85,189,2);
blade(41.625,0.282,303,199,2);
blade(42.125,0.282,85,189,2);
blade(42.625,0.282,303,199,2);
blade(43.0625,0.157,85,189,2);
blade(43.4375,0.157,303,199,2);
blade(43.8125,0.157,85,189,2);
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
const rimShapes=[
 [18,0,0,18],[0,42,0,42,0],[37,11,1,0,1,11,37],[0,0,44,44,0,0],
 [45,0,45],[0,48,24,0],[42,0],[0,25,0,25,0,25,0],
 [51,14,0,14,51],[13,0,0,13],[0,56,0],[0,38,75],[60,0,47,0,60],[0,24,42,24,0]
];
for(const o of track.haz){
 const w=X(o.e)-X(o.a),h=o.z-o.y;
 o.edge=rimShapes[o.art-1].map(d=>Math.min(d,h*.44,w*.55));
 o.path=[0,0,w,0];
 for(let j=o.edge.length-1;j>=0;j--)o.path.push(j*w/(o.edge.length-1),h-o.edge[j]);
 o.path.push(0,0)
}
function bounds(o,t){

 const n=o.edge.length-1;
 const u=Math.max(0,Math.min(n,n*(t-o.a)/(o.e-o.a))),j=Math.min(n-1,Math.floor(u));
 const r=o.edge[j]+(o.edge[j+1]-o.edge[j])*(u-j);
 return o.down?[o.y+r,o.z]:[o.y,o.z-r]
}

// Stellar limb, magnetic field, prominence, suspension cables and the far side.
const grades=[
 ['#1c1348','#773157','#ffb23e'],['#071948','#12649d','#49ffff'],
 ['#481944','#b44335','#ffea88'],['#101641','#4639a9','#f9a0ff'],
 ['#06314a','#007880','#90fcca'],['#191143','#743494','#fc94cb'],
 ['#080d38','#264281','#e4b4ff'],['#341235','#aa365f','#ffbd65'],
 ['#170f46','#1360ac','#85dfff'],['#102951','#087b86','#8affdb'],
 ['#291339','#96325e','#ffd48a'],['#191044','#592bbb','#57d5ff'],
 ['#4a2155','#da663a','#ffed98'],['#050f31','#154679','#59f4ed']
];
// Re-light the sky itself. The solar limb at 77 keeps its original exposure.
const flare=[
 ['#884ab3','#ff9d00'],['#572aff','#00caff'],['#ff942e','#ffc000'],
 ['#5120fa','#d046ff'],['#005af6','#00f6bf'],['#9923ff','#ff41ba'],
 ['#3842f5','#b22fff'],['#da882d','#ff8300'],['#4a22fa','#00bfff'],
 ['#0049dc','#00ebcb'],['#a755bf','#ff7923'],['#4630ff','#b62eff'],
 ['#e99228','#ffb400'],['#1250cb','#00cdfb']
];
function force(s){
 return s.a<15?1:s.a<32?(s.side>0?1:2):s.a<50?2:s.a===82.5?1:3
}
function exposure(s,t){
 if(calm.matches)return 0;
 const end=s.a===82.5?84.25:s.e+.22;
 return smooth21(s.a-.22,s.a+.12,t)*(1-smooth21(end-(s.a===82.5?1.15:.32),end,t))
}
function mix(a,b,u){
 const rgb=[1,3,5].map(k=>Math.round(parseInt(a.slice(k,k+2),16)*(1-u)+parseInt(b.slice(k,k+2),16)*u));
 return 'rgb('+rgb+')'
}
function backdrop(t){
 const i=sceneIndex(t),[deep,mid,glow]=grades[i],a=calm.matches?0:t,r=Math.min(W,H);
 const g=ctx.createLinearGradient(0,0,W*.22,H);
 const s=storms.find(q=>t>=q.a-.22&&t<q.e+.22&&(!q.lane||q.lane===player.lane));
 const heat=s&&s.a!==77?exposure(s,t)*(.55+.15*force(s)):0;
 const skyTop=heat?mix(deep,flare[i][0],heat):deep;
 g.addColorStop(0,skyTop);g.addColorStop(heat ? .66 : .74,heat?mix(mid,flare[i][1],heat):mid);g.addColorStop(1,skyTop);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.save();
 for(let j=1;j<95;j++){
  const x=W*((j*.61803+7-a*.009)%1),y=H*(j*.38291%1);
  circle(x,y,j%9?.85:1.8,j%4?'#fff8c798':glow)
 }
 function sun(x,y,d,eclipse=false){
  const f=ctx.createRadialGradient(x,y,d*.57,x,y,d*1.65);
  f.addColorStop(0,'#ff7c24');f.addColorStop(.38,'#fffbc4');f.addColorStop(.45,glow);f.addColorStop(1,glow+'00');
  circle(x,y,d*1.65,f);
  ctx.save();ctx.translate(x,y);ctx.rotate(a*.034);
  for(let j=0;j<55;j++){
   ctx.rotate(Math.PI*2/55);const h=1.12+.3*(j*.618%1);
   poly([d*.94,0,d*h,d*.04,d*.97,d*.062],glow+'62')
  }
  circle(0,0,d,eclipse?deep:'#ff9632','#fff9b5',4);
  if(!eclipse){
   for(let j=1;j<40;j++){
    ctx.rotate(2.4);const u=d*Math.sqrt(j/41);
    ctx.beginPath();ctx.arc(0,0,u,.25,.5+(j*.44%1));ctx.strokeStyle=j%3?'#ffe35c':'#eb5b29';ctx.lineWidth=d*.046;ctx.stroke()
   }
  }
  ctx.restore()
 }
 function ribbon(p,w,c){
  ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.bezierCurveTo(...p.slice(2));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 switch(i){
 case 0:
  sun(W*.78,H*.43,r*.29);
  for(let j=0;j<7;j++){
   const x=W*(j*.19-.1),y=H*(.63+.13*Math.cos(j*.8+a*.34));
   poly([x,H,x+r*.13,y,x+r*.21,y,x+r*.32,H],deep,glow,2);
   poly([x+r*.13,y,x+r*.21,y,x+r*.3,H,x+r*.18,H],mid)
  }break;
 case 1:
  for(let j=0;j<20;j++)ribbon([0,H*(.4+j*.025),W*.42,-H*(j*.045),W*.65,H*1.7,W,H*(j*.053)],j%5?1.5:7,j%5?glow+'6c':deep);
  break;
 case 2:
  for(let j=0;j<11;j++){
   const v=r*(.02*j+.12),x=W*.4;
   ribbon([x-v,H,x-2*v,-H*.28+v,x+2*v,H*.12,x+v,H],j%2?6:3,j%2?glow:'#ff873c')
  }
  circle(W*.5,H+W*1.42,W*1.51,'#ff8523',glow,7);break;
 case 3:
  for(let j=0;j<9;j++){
   const x=W*(j+.36)/9,y=H*(.38+.25*Math.sin(j*.69+a*.45));
   poly([x-r*.18,0,x,y,x+r*.18,0],null,glow+'aa',2);
   circle(x,y,r*.058,deep,mid,6);circle(x,y,r*.027,glow)
  }break;
 case 4:
  for(let j=0;j<13;j++){
   const x=W*(j/10-.1),h=H*(.61+.22*Math.cos(j*.59));
   poly([x,H,x+r*.23,H-h,x+r*.27,H-h,x+r*.12,H],deep,mid,4);
   poly([x+r*.25,H-h,x+r*.16,H-h*.5],null,glow,3)
  }break;
 case 5:
  for(let j=0;j<17;j++){
   const x=W*.7+(j-8)*r*.075;
   poly([W*.7,H*.62,x+(j-8)*W*.09,j%2?0:H,x+(j-7.6)*W*.09,j%2?0:H],j%3?deep:glow+'77')
  }
  break;
 case 6:
  sun(W*.52,H*.5,r*.33,true);
  circle(W*.52+r*.22,H*.38,r*.19,'#100e34','#cabaff',2);
  poly([0,H*.78,W,H*.22],null,glow,2);break;
 case 7:
  for(let j=1;j<39;j++){
   const x=W*(j*.618%1),y=H*((j*.37+a*.12)%1);
   poly([x,y,x+r*.14,y-r*.39,x+r*.023,y-r*.013],j%3?glow+'50':glow);
   circle(x,y,j%3?3:7,'#fff3c1')
  }break;
 case 8:
  for(let j=0;j<10;j++){
   const u=r*(.1+(j*.13+a*.06)%1.3),x=W*.32,y=H*.6;
   poly([x-u,y,x,y-u*.66,x+u,y,x,y+u*.66,x-u,y],null,j%3?glow+'75':deep,3+j%3*3)
  }break;
 case 9:
  for(let j=0;j<16;j++){
   const x=W*(.058*j+.04);
   ribbon([x,0,x+r*.51,H*.35,x-r*.57,H*.62,x,H],j%3?3:11,j%3?glow+'7f':deep)
  }break;
 case 10:
  for(let j=0;j<11;j++){
   const x=W*j/10,h=H*(.15+.49*(j*.382%1));
   poly([x,0,x,h,x+W*.04,h+r*.055,x+W*.08,h,x+W*.08,0],deep,mid,4);
   poly([x+W*.022,h,x+W*.06,h],null,glow,5)
  }
  circle(W*.73,H*.84,r*.19,glow);break;
 case 11:
  ctx.translate(W*.66,H*.48);ctx.rotate(a*.12);
  for(let j=0;j<10;j++){
   ctx.rotate(Math.PI/5);poly([r*.2,0,r*.5,-W-H,W+H,0,r*.25,r*.15],j%2?deep:mid,glow+'8c',3)
  }break;
 case 12:{
  const u=calm.matches?0:smooth21(75.75,77.5,t)*(1-smooth21(80.25,81,t));
  sun(W*1.14,H*.55,r*(.67+.57*u));
  ctx.fillStyle=calm.matches?'#ffe69944':'rgba(255,252,219,'+u*.97+')';ctx.fillRect(0,0,W,H);
  for(let j=0;j<35;j++){
   const x=W*((j*.61+50-a*.46)%1),y=H*(j*.379%1);
   poly([x,y,x+W*.29,y+(y-H/2)*.1],null,'#fffceba0',1+j%5)
  }break}
 case 13:
  circle(W*.36,H+W*1.36,W*1.55,deep,glow,5);
  for(let j=0;j<8;j++)ribbon([0,H*.24,W*.5,H*(.85-j*.07),W*.6,0,W,H*(.2+j*.04)],5,glow+'45');
  for(let j=0;j<17;j++){
   const x=W*(.43+j*.029),h=H*(.13+.18*(j*.618%1));
   poly([x,H,x,H-h,x+W*.02,H-h,x+W*.02,H],deep,mid,2)
  }
 }
 ctx.restore()
}
function panel(o,t,world){
 const x=X(o.a),w=X(o.e)-x;
 if(x+w<camX||x>camX+viewW()||o.lane&&player.lane&&o.lane!==player.lane)return;
 ctx.save();ctx.setTransform(world);ctx.translate(x,o.y);ctx.transform(1,(o.z-o.y)/w,0,o.kind==='vault'?1:-1,0,0);
 poly([0,0,w,0,w,21,w-14,40,13,40,0,21,0,0],'#081936','#46efe6',3);
 poly([0,0,w,0],null,'#ffffdf',8);
 for(let j=15;j<w-16;j+=32)poly([j,12,j+14,12,j+6,28,j-6,28],j%3?'#217fa6':'#ffca41');
 ctx.restore()
}
level.hazardInk=(o,t)=>{
  const x=X(o.a),w=X(o.e)-x,h=o.z-o.y;
  if(x+w<camX||x>camX+viewW()||o.lane&&player.lane&&o.lane!==player.lane)return;
  ctx.save();ctx.translate(x,o.down?o.z:o.y);if(o.down)ctx.scale(1,-1);
  poly(o.path,'#eb1247','#270921',8);ctx.save();ctx.clip();
  poly([0,0,w*.29,0,w*.29,h,0,h],'#99113c');
  for(let y=6;y<h-21;y+=38){
   if(o.art%3===1)circle(w*.5,y+7,Math.min(10,w*.25),'#4a092c','#ffaf82',3);
   if(o.art%3===2)poly([0,y,w,y+16,w,y+24,0,y+8],'#680731');
   if(o.art%3===0)poly([0,y,w*.5,y+17,w,y],null,'#ffc189',5)
  }
  ctx.restore();poly(o.path,null,'#fff7d9',2.8);ctx.restore()
 };
function routeArt(){}

// The hot side has gold chevrons. A closing ring counts down
// the last 1.25 seconds. Only the shaded side protects the player.
level.stormEdges=t=>{
 for(const s of storms){
  if(t<s.a-1.25||t>s.e||s.lane&&player.lane&&s.lane!==player.lane)continue;
  const a=Math.max(t,s.a),e=Math.min(t+2,s.e);
  for(const side of [-1,1]){
   const pts=[];
   for(let i=0;i<=32;i++){
    const q=a+(e-a)*i/32;
    pts.push([SX(X(q)),SY(centre(s,q)+side*s.r)])
   }
   warningEdge(pts,-side)
  }
 }
};
level.underlay=(t,world)=>{
 ctx.save();ctx.setTransform(world);
 for(const y of [-12,1050]){
  const d=y>0?1:-1;
  ctx.fillStyle='#65062fd6';ctx.fillRect(camX,y,viewW(),viewH()*d);
  poly([camX,y,camX+viewW(),y],null,'#ff4366',7);
  for(let x=camX;x<camX+viewW();x+=46)poly([x,y,x+19,y+d*17],null,'#ffb495',4)
 }
 for(const s of storms){
  if(!visibleVane(s,t))continue;
  const active=t>=s.a,d=s.side,r=s.r,x=player.x+offset(s,t),y=centre(s,t);

  ctx.save();ctx.translate(x,y);ctx.scale(d,1);
  const w=viewW()*1.5;
  if(active&&s.a!==77){
   const f=force(s),hot=grades[sceneIndex(t)][2];
   ctx.save();
   ctx.globalAlpha=calm.matches?.42:exposure(s,t);
   // Fan out from the exposed face. Seed positions by row, never by frame.
   for(let j=0;j<10+f*6;j++){
    const sign=j%2?1:-1,v=sign*(r+9+(j*137%395));
    const p=w-((j*.618+(calm.matches?0:(t-s.a)*(.52+.12*f)))%1)*w*2;
    const len=85+f*48+j%5*21;
    poly([p,v,p+len,v-sign*(6+j%9),p+len,v+sign*5],j%3?hot+'aa':'#fffadf');
    circle(p,v,2+j%4,'#fffde5')
   }
   for(const sign of [-1,1]){
    const b=sign*r;
    poly([-w,b,0,b,0,b+sign*(10+f*5)],hot);
    poly([35,b,35,0],null,hot,10)
   }
   ctx.restore()
  }
  ctx.fillStyle=active?'#032450ee':'#043559aa';ctx.fillRect(-w,-r,w,2*r);
  for(const sign of [-1,1]){
   const b=sign*r;
   poly([-w,b,0,b],null,'#001838',9);
   poly([-w,b,0,b],null,active?'#84ffff':'#60d6ff',4);
   if(!active||s.a!==77)continue;
   for(let j=1;j<9;j++){
    const v=b+sign*j*37;
    const dx=calm.matches?0:((t-s.a)*800+j*171)%315;
    for(let p=-w-dx;p<w;p+=315)poly([p,v,p+172,v],null,'#fff7c5ad',4)
   }
  }
  ctx.restore()
  // Show where the moving shadow will be when the avatar reaches each dot.
  for(let b=Math.max(s.a,t+.125);b<=Math.min(t+1.25,s.e);b+=.125){
   const x=X(b),y=centre(s,b);
   for(const sign of [-1,1])circle(x,y+sign*r,5,'#62ffff','#072342',2)
  }
 }
 ctx.restore()
};
level.cue=t=>{
 for(const s of storms){
  if(!visibleVane(s,t))continue;
  const r=s.r,x=SX(player.x+offset(s,t)),y=SY(centre(s,t));
  ctx.save();ctx.translate(x,y);ctx.scale(s.side*SCALE,SCALE);
  if(s.a===82.5){
   const gap=level.finishX-player.x-offset(s,t);
   ctx.globalAlpha=smooth21(30,93,gap);
   ctx.scale(.7+.3*smooth21(80,178,gap),1)
  }
  poly([0,-r,22,-r,41,-r+24,41,r-24,22,r,0,r,0,-r],'#0d1a44','#fffada',5);
  poly([4,-r,4,r],null,'#2af7ff',9);
  for(let v=-r+15;v<r-9;v+=23)poly([28,v,15,v+7,28,v+12],null,'#ffda49',6);
  const compact=s.side<0&&W<620||s.a===82.5&&t>84;
  for(let j=0;j<(compact?1:3);j++){
   const p=compact?49:62+j*32+(calm.matches?0:10*Math.cos(5*t));
   const path=[p+(compact?12:18),-21,p,0,p+(compact?12:18),21];
   poly(path,null,'#572649',15);poly(path,null,'#ffdf52',8)
  }
  if(t<s.a){
   circle(21,0,24,'#091336','#24639a',4);
   ctx.beginPath();ctx.arc(21,0,23,-Math.PI/2,Math.PI*(1.5-1.6*(s.a-t)));
   ctx.strokeStyle='#ffe35f';ctx.lineWidth=7;ctx.stroke()
  }
  ctx.restore()
 }
};
// The bass follows the rotation of the vanes. Half-step pickups
// are scheduled from the same sixteenth-note clock as the main beat.
function scheduleStep(i,when){
 const b=Math.floor(i/16),j=i%16,root=[38,45,43,41,34,36,43,37][b%8];
 if(j===0||j===6||j===11)tone(midiHz(root),when,.32,'triangle',.19,midiHz(root-7));
 if(j===0||j===8)tone(142,when,.16,'sine',.23,42);
 if(j===4||j===12)noise(when,.08,.062,'bandpass',1560);
 if(j%4===2)tone(midiHz(root+19),when,.19,'sine',.08);
 for(const [t] of sequence){
  if(Math.floor(t*8)!==i)continue;
  const f=midiHz(root+24+[0,5,3,12,10,7,15,5][(b+j)%8]),on=when+t-i/8;
  tone(f,on,.17,'triangle',.11,f*1.008);tone(f/2,on,.24,'sine',.12)
 }
}
