'use strict';
// Local clearance: start, end, vertical relief, inset per side (seconds).
level.clearance=[
 [0,14,62,0.033],
 [14,20,32,0.04],
 [20,26,74,0.04],
 [26,32,54,0.03],
 [32,44,0,0.051],
 [49,56,32,0.025],
 [62,68,23,0.031],
 [73,81,56,0.035]
];

const duration=85,victory='穿過白晝！你落在太陽照不到的背面了！';
const intro='太陽風暴來了！躲進藍色框裡，跑出去就會重來。雙波浪時，按住讓金波升、粉波降。';
const scenes=[[0,'迎日帆'],[8,'磁力梳'],[14,'日珥島'],[20,'重力索'],[26,'冷卻鰓'],[32,'百葉梯'],[38,'雙層日蝕'],[44,'火雨'],[50,'日核井'],[56,'逆流脊'],[62,'倒掛船塢'],[68,'快門'],[73,'白晝海'],[81,'背光岸']];
const tempo=scenes.map(([t],i)=>[t,[1.15,1.35,.8,1.25,1,1.2,.95,1.15,1.4,1.1,.85,1.25,1.35,.8][i]]);
const spawn={mode:'ship',y:345,speedF:1.15,lane:0,grounded:false};
const span=o=>o.lane&&o.lane!==player.lane?-Infinity:o.e;
const height=(o,t)=>o.y+(o.z-o.y)*(t-o.a)/(o.e-o.a);
level.customHazards=level.landingFX=true;
level.finishFX=()=>burst(player.x,player.y,'#92fff6',45,345);

function enter(t,mode,y,flip=false){
 gate(t,mode,330);warp(t,520,y);level.portals[level.portals.length-2].flip=flip
}
function blade(t,w,y,z,lane=0){
 // Move both edges together so the visible blade retains its thickness.
 const clearance=t<8?32:t>=26&&t<32?48:t>=73&&t<81?39:0;
 const offset=Math.sign(y-z)*clearance;
 y+=offset;z+=offset;
 let art=scenes.length;
 while(art&&scenes[art-1][0]>t)art--;
 hit(t-w/2,t+w/2,Math.min(y,z),Math.max(y,z),{art,down:y>z,lane})
}
tap([0.5,0.720833],[1.5,0.25],[2,0.420833],[2.875,0.2375],[3.25,0.833333],[4.625,0.3125],[5.125,0.225],[5.75,0.679167],[6.875,0.325],[7.5,0.270833]);
enter(8,'wave',355);
tap([8.3125,0.4375],[8.875,0.25],[9.375,0.5625],[10.375,0.25],[10.875,0.125],[11.25,0.5625],[12.5,0.25],[13,0.5],[13.625,0.125]);
enter(14,'cube',129);
bed(14,14.625,110);bed(14.92,15.375,187);bed(15.72,16.25,104);bed(16.875,17.375,319);
bed(17.65,18.125,388);bed(18.52,19.125,296);bed(19.67,19.999,492);
tap(14.5,15.25,16.125,16.5,17.25,18,19,19.375);
orb(16.5,248);orb(19.375,439);
enter(20,'swing',391);
tap(20.375,21.0625,21.375,[21.8125,0.25],22.625,23.125,23.5,[24.375,0.1875],[24.6875,0.125],25.25,25.75);
warp(23,296,541);
enter(26,'ship',237);gate(26,'mini',160,{center:true});
tap([26.25,0.7],[27.25,0.275],[27.625,0.5125],[28.375,0.1125],[28.75,0.3375],[29.375,0.3875],[30,0.1375],[30.25,0.2625],[30.875,0.5125],[31.625,0.295833]);
warp(29,272,514);level.portals[level.portals.length-2].flip=true;
gate(32,'big',136,{center:true});enter(32,'spider',124);
bed(32,35,105,220);roof(32,35,572,419);bed(35,37.999,220,77);roof(35,37.999,419,538);
const shutters=[32.125,32.625,33,33.9375,34.5,35.125,35.875,36.375,36.875,37.625];
tap(...shutters);
enter(38,'spider',104);
bed(38,38.85,85);roof(38,38.85,615);
const upper=[38.5,39.25,39.6875,40.1875,40.5,41,41.4375,41.8125,42.25,42.8125,43.125,43.4375];
const bottom=[39,39.5,39.875,40.625,41.0625,41.4375,41.875,42.375,42.875,43.25,43.625];
tap(...upper.map((t,i)=>[t,[0.1875,0.3125,0.25,0.1875,0.3125,0.1875,0.075,0.125,0.125,0.075,0.1875,0.1875][i]]));

bed(38.85,43.999,374,374,'root25',1);track.beds[track.beds.length-1].lane=1;
roof(38.85,43.999,303,303,1);track.beds[track.beds.length-1].lane=2;
bed(38.85,43.999,85);roof(38.85,43.999,615);
enter(44,'ufo',363);
tap([44.375,0.1875],44.875,[45.375,0.1875],[45.75,0.1875],[46.125,0.1875],[46.875,0.125],[47.125,0.1875],[47.75,0.1875],[48.125,0.125],48.5625,[49.375,0.125],[49.625,0.1875]);
gate(46.5,'mirror',250);gate(49.75,'mirrorOff',350);
enter(50,'ship',562,true);
tap([50.0625,0.75],[51,0.275],[51.375,0.375],[52.25,0.25],[52.625,0.25],[53,0.5875],[53.8125,0.525],[54.6875,0.225],[55,0.625],[55.75,0.129167]);
warp(53.5,272,145);
enter(56,'wave',444);
tap([56.375,.625],[57.375,.375],[58.25,.75],[59.625,.5],[60.625,.75],[61.625,.25]);
enter(62,'cube',581,true);
roof(62,62.5,600);roof(62.8,63.375,540);roof(63.72,64.125,610);
roof(64.76,65.375,410);roof(65.67,66.125,346);roof(66.51,66.92,425);roof(67.21,67.999,367);
tap(62.375,63.25,64,64.375,65.25,66,67.375);orb(64.375,466);
level.pads.push({x:X(66.75)+16,y:425,power:860,dir:-1,cool:0});
enter(68,'wave',252);gate(68,'dual',289);
tap([68.25,.5],[69.25,.375],[70,.625],[71.125,.5],[72.25,.5]);
gate(73,'dualOff',320);
level.linked=true;
level.drawTwin=()=>poly([-19,-14,19,0,-19,14,-10,0],'#ff70b8','#fff',3);
enter(73,'ship',226);
tap([73.25,0.65],[74.25,0.295833],[74.625,0.420833],[75.25,0.125],[75.625,0.391667],[76.25,0.691667],[77.25,0.25],[77.75,0.170833],[78.125,0.2625],[78.625,0.458333],[79.5,0.645833],[80.375,0.158333],[80.625,0.270833]);
enter(81,'cube',459);bed(81,81.5,440);bed(81.9,82.375,312);bed(82.8,83.25,220);bed(83.6,84,148);bed(84.4,86,83);
tap(81.375,82.25,83.125,83.875);
level.flagY=83;
const lower=[...keys.filter(k=>k[0]<38),...bottom.map(t=>[t,.075]),...keys.filter(k=>k[0]>=44)];
// Only the first beat after a restart can run slower.
level.restartRates=[1,1,1,0.875,0.8,0.8,0.875,1,0.875,0.875,0.75,1,1,0.875,0.75];
// tick, x, y, vy, mode, speed, restart overrides
const gems=level.gems=savePoints([
 [1865,3863.3125,416.748512509,274.105896255,"ship",1.15,{grounded:false,lane:0,glideDown:true,glideAge:0.270833333,glideTrim:0,glideOn:0.325}],
 [3285,7198.8125,464.85625,351.54,"wave",1.35,{size:30,grounded:false,rot:0,lastGround:8,lane:0,usedOrbs:[]}],
 [4324,8725.6,420.847222222,813.333333333,"cube",0.8,{grounded:false,rot:-14.225655958,lane:0,usedOrbs:[0],flux:false,web21:false}],
 [5644,11238.25,641.17125,80.233333333,"swing",1.25,{grounded:false,rot:-22.503301096,lastGround:23,lane:0,usedOrbs:[0,1],flux:false,web21:false}],
 [7938,15603.8,498.175,0,"spider",1.2,{size:38,gdir:-1,grounded:true,rot:-20.605932675,lastGround:33.070833333,lane:0,usedOrbs:[0,1]}],
 [9090,18022.999999999,101.912637546,0,"spider",1.2,{size:38,grounded:true,rot:-2.700669517,lastGround:37.870833333,lane:0,usedOrbs:[0,1]}],
 [10485,20355.312499998,393,0,"spider",0.95,{rot:-4.70395899,lastGround:43.683333333,lane:1,flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null,usedOrbs:[0,1]}],
 [11074,21514.425,426.360243056,610.833333333,"ufo",1.15,{grounded:false,rot:-11.17895899,lastGround:44,lane:1,usedOrbs:[0,1],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}],
 [11659,22691.737500001,460.396701389,610.833333333,"ufo",1.15,{grounded:false,rot:-11.17895899,lastGround:44,mirror:true,lane:1,usedOrbs:[0,1],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}],
 [12861,25487.45,152.619791667,166.25,"ship",1.4,{grounded:false,rot:-5.92895899,lastGround:53.5,lane:1,glideDown:true,glideAge:0.5875,glideTrim:0,glideOn:0.25,sub:false,flux:false,web21:false,usedOrbs:[0,1]}],
 [14974,29817.825,567.152777778,-813.333333333,"cube",0.85,{gdir:-1,grounded:false,rot:-10.905603373,lane:1,usedOrbs:[0,1],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}],
 [15975,31306.812499999,289.5,715,"cube",0.85,{size:38,gdir:-1,grounded:false,rot:6.177437503,lastGround:-9,lane:1,usedOrbs:[0,1,2]}],
 [17430,34248.125,292.6875,325.5,"wave",1.25,{size:30,grounded:false,rot:12.666289231,lastGround:68,twin:{y:555.3125,vy:0,grounded:true,rot:0.554995727},lane:1,usedOrbs:[0,1,2],dual:true}],
 [19534,39112.6,472.847222222,813.333333333,"cube",0.8,{grounded:false,rot:12.476386462,twin:{y:594.64375,vy:0,grounded:true,rot:-0.554995727},lane:1,usedOrbs:[0,1,2],flux:false,web21:false,glideTrim:0,glideOn:0,glideAge:0,glideDown:null}]
],651);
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
 storms.push({a,e,side,r:r+(a<32||a>=73?82:35),path,lane})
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
 if(t>=58.25&&t<58.875)player.y+=dt*116;
 if(Math.abs(t-58.25)<dt/2){burst(player.x,player.y,'#ffcd67',14,210);sfx.sun()}
 if(player.dual){
  player.twin.y=848-player.y;
  player.twin.rot=Math.atan2(player.vy,525)
 }
 if(t>=38.75&&t-dt<38.75)player.lane=player.y>350?1:2;
 for(const s of storms){
  if(t<s.a||t>s.e||s.lane&&player.lane!==s.lane)continue;
  if(s.a===77)player.y+=wake(t)-wake(Math.max(s.a,t-dt));
  const y=centre(s,t);
  if(t-dt<s.a){
   const x=player.x+offset(s,t);
   burst(x,y,'#ffefa0',23,270);rings.push({x,y,r:32,max:.36,life:.36,color:'#ffffce'});sfx.sun()
  }
  if(Math.abs((s.twin?player.twin.y:player.y)-y)+Math.min(15,player.size/2)>s.r){die();return}
 }
};
const storms=[];
function visibleVane(s,t){
 if(t<s.a-1.25||t>s.e||s.lane&&s.lane!==player.lane)return false;
 return !storms.some(q=>q.e<s.a&&t<=q.e&&t>=q.a-1.25&&(!q.lane||q.lane===player.lane))
}

shield(56.625,57.875,1,102,[408,444,480,516,480,444,408,444,480,516,480]);
shield(58.25,59.125,1,102,[373,423,473,524,574,624,660,624]);
shield(59.75,61.625,1,102,[517,552,588,624,588,552,517,481,517,552,588,624,660,696,660,624]);
shield(68.5,69.125,1,102,[252,293,333,293,252,211]);
shield(69.5,70.125,-1,102,[596,555,596,637,677,637]);storms[storms.length-1].twin=true;
shield(70.625,71.125,1,102,[374,333,293,252,211]);
shield(71.5,72.25,-1,102,[515,474,515,555,596,637,677]);storms[storms.length-1].twin=true;
blade(56.375,0.1,0,227);blade(56.375,0.1,1020,447);
blade(57,0.1,0,406);blade(57,0.1,1020,626);
blade(57.5,0.1,0,334);blade(57.5,0.1,1020,554);
blade(58.25,0.1,0,263);blade(58.25,0.1,1020,483);
blade(59,0.1,0,550);blade(59,0.1,1020,770);
blade(59.625,0.1,0,371);blade(59.625,0.1,1020,591);
blade(60.25,0.1,0,478);blade(60.25,0.1,1020,698);
blade(61.375,0.1,0,586);blade(61.375,0.1,1020,806);
blade(61.75,0.1,0,550);blade(61.75,0.1,1020,770);
blade(68.25,0.1,0,61);blade(68.25,.1,848,787);track.haz[track.haz.length-1].twin=true;blade(68.25,.1,430,281);
blade(68.75,0.1,0,223);blade(68.75,.1,848,625);track.haz[track.haz.length-1].twin=true;
blade(69.25,0.1,0,61);blade(69.25,.1,848,787);track.haz[track.haz.length-1].twin=true;blade(69.25,.1,430,281);
blade(70,0.1,0,61);blade(70,0.1,430,281);
blade(70.625,0.1,0,264);blade(70.625,.1,848,584);track.haz[track.haz.length-1].twin=true;
blade(71.125,0.1,0,101);blade(71.125,.1,848,747);track.haz[track.haz.length-1].twin=true;blade(71.125,.1,430,321);
blade(71.625,0.1,0,264);blade(71.625,.1,848,584);track.haz[track.haz.length-1].twin=true;
blade(72.25,0.1,0,61);blade(72.25,.1,848,787);track.haz[track.haz.length-1].twin=true;blade(72.25,.1,430,281);
shield(2,3.25,1,122,[328,336,379,427,426,391,349,307,314,306,269]);
shield(5.25,7,-1,158,[464,457,421,379,337,344,386,434,483,533,532,497,455,413,420]);
shield(9.25,11,1,145,[399,355,399,443,487,531,531,487,443,399,443,487,443,399,443]);
shield(12,13.5,-1,90,[487,443,399,355,311,355,399,355,311,355,399,443,487]);
shield(15.375,16.875,1,118,[291,332,329,283,193,123,123,208,249,246,347,404,417]);
shield(18.625,19.75,-1,115,[394,315,315,315,400,441,438,539,596,609]);
shield(21.25,22.75,-1,129,[506,456,458,492,554,589,571,521,456,391,326,261,263]);
shield(23.75,25.625,1,210,[603,541,476,411,346,281,284,318,350,332,281,216,151,154,188,250]);
shield(27,28.75,1,131,[370,335,294,301,343,341,355,399,447,496,496,460,469,461,424]);
shield(29.5,31.625,-1,155,[565,523,475,476,511,503,511,497,471,497,537,579,572,530,482,432,433,468]);
shield(33.125,33.75,1,105,[496,489,483,477,470,464]);
shield(35.5,35.75,-1,92,[215,210,205]);

shield(45.5,47,-1,209,[325,350,339,402,427,416,478,504,493,445,365,280,342]);
shield(48,49.625,1,210,[404,393,455,480,469,486,530,537,507,441,356,271,333,359]);
shield(51.375,53.25,1,124,[280,266,223,174,175,210,252,294,287,295,332,324,281,283,269,226]);
shield(53.875,55.75,-1,128,[132,144,163,184,217,192,152,126,158,154,168,211,260,309,358,358]);


shield(63.125,64.75,1,124,[521,521,436,395,398,444,534,591,506,465,468,367,310,297]);
shield(66.375,67.625,-1,113,[204,250,340,406,321,280,283,329,348,263,222]);


shield(74.5,76.5,-1,147,[332,330,344,388,436,435,400,408,401,364,372,414,413,377,336,343,385]);
shield(77,80.75,1,128,[581,582,552,568,622,633,612,637,645,624,648,703,712,684,698,742,788,783,739,687,631,623,649,681,715,749,735,689,689,677,688]);
shield(82.5,84.625,1,107,[457,454,408,318,239,239,324,365,362,316,226,167,252,293,290,244,154,102]);
shield(39.875,39.98,1,92,[596,596,596],1);
shield(41.125,41.2875,-1,95,[393,393,393],1);
shield(43.625,43.875,1,92,[393,393,393],1);
blade(32.375,0.31,107,236);
blade(32.8125,0.185,544,415);
blade(33.46875,0.7475,141,270);














blade(38.875,0.532,374,478,1);
blade(39.46875,0.130,615,511,1);
blade(39.9375,0.192,374,478,1);
blade(40.34375,0.040,615,511,1);
blade(40.75,0.192,374,478,1);
blade(41.21875,0.205,615,511,1);
blade(41.625,0.064,374,478,1);
blade(42.03125,0.205,615,511,1);
blade(42.53125,0.3445,374,478,1);
blade(42.96875,0.0945,615,511,1);
blade(43.28125,0.0945,374,478,1);
blade(43.71875,0.3445,615,511,1);











for(const [q,top] of [[34.25,1],[34.8125,0],[35.5,1],[36.125,0],[36.625,1],[37.25,0],[37.8125,1]]){
 const floor=q<35?105+(q-32)*115/3:220-(q-35)*143/3;
 const ceil=q<35?572-(q-32)*51:419+(q-35)*119/3;
 blade(q,.14,top?ceil:floor,top?ceil-93:floor+93)
}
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
blade(64.625,0.09,575,465);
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
blade(8.3125,0.103,1106,390);
blade(8.3125,0.103,-56,100);
blade(8.75,0.103,1106,544);
blade(8.75,0.103,-56,254);
blade(8.875,0.103,1106,500);
blade(8.875,0.103,-56,210);
blade(9.125,0.103,1106,588);
blade(9.125,0.103,-56,298);
blade(9.375,0.103,1106,500);
blade(9.375,0.103,-56,210);
blade(9.9375,0.103,1106,698);
blade(9.9375,0.103,-56,408);
blade(10.375,0.103,1106,544);
blade(10.375,0.103,-56,254);
blade(10.625,0.103,1106,632);
blade(10.625,0.103,-56,342);
blade(10.875,0.103,1106,544);
blade(10.875,0.103,-56,254);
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
blade(23.125,0.125,149,291);
blade(23.375,0.125,950,808);
blade(23.5,0.125,265,407);
blade(23.75,0.125,978,836);
blade(24.375,0.125,-92,48);
blade(24.625,0.125,693,551);
blade(24.6875,0.125,-28,114);
blade(24.9375,0.125,686,544);
blade(25.25,0.125,-92,-82);
blade(25.5,0.125,563,421);
blade(25.75,0.125,-60,82);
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
blade(44.375,0.125,574,436);
blade(44.625,0.125,-76,62);
blade(44.875,0.125,603,465);
blade(45.125,0.125,-47,91);
blade(45.375,0.125,632,494);
blade(45.625,0.125,-19,119);
blade(45.75,0.125,708,570);
blade(46,0.125,58,196);
blade(46.125,0.125,785,647);
blade(46.375,0.125,135,273);
blade(46.875,0.125,649,511);
blade(47.125,0.125,-2,136);
blade(47.125,0.125,736,598);
blade(47.375,0.125,86,224);
blade(47.75,0.125,685,547);
blade(48,0.125,35,173);
blade(48.125,0.125,762,624);
blade(48.375,0.125,111,249);
blade(48.5625,0.125,819,681);
blade(48.8125,0.125,169,307);
blade(49.375,0.125,640,502);
blade(49.625,0.125,-10,128);
blade(49.625,0.125,728,590);
blade(49.875,0.125,78,216);
blade(50.8125,0.125,1076,476);
blade(50.8125,0.125,-26,188);
blade(51,0.125,568,458);
blade(51,0.125,94,204);
blade(51.25,0.125,1075,405);
blade(51.25,0.125,-26,151);
blade(51.375,0.125,517,407);
blade(51.375,0.125,43,153);
blade(51.75,0.125,971,301);
blade(51.75,0.125,-26,47);
blade(52.25,0.125,531,421);
blade(52.25,0.125,57,167);
blade(52.375,0.125,1076,414);
blade(52.375,0.125,-26,160);
blade(52.625,0.125,569,459);
blade(52.625,0.125,95,205);
blade(52.875,0.125,1076,408);
blade(52.875,0.125,-26,154);
blade(53,0.125,520,410);
blade(53,0.125,46,156);
blade(53.8125,0.125,859,235);
blade(54.3125,0.125,445,335);
blade(54.3125,0.125,-26,81);
blade(54.6875,0.125,928,258);
blade(54.6875,0.125,-26,4);
blade(54.875,0.125,395,285);
blade(54.875,0.125,-26,31);
blade(55,0.125,951,281);
blade(55,0.125,-26,27);
blade(55.625,0.125,595,485);
blade(55.625,0.125,121,231);
blade(55.75,0.125,1076,485);
blade(55.75,0.125,-26,231);
blade(55.875,0.125,609,499);
blade(55.875,0.125,135,245);


















blade(73.25,0.125,-61,4);
blade(73.875,0.125,629,520);
blade(74.25,0.125,14,123);
blade(74.5,0.125,601,492);
blade(74.625,0.125,61,170);
blade(75,0.125,705,596);
blade(75.25,0.125,131,240);
blade(75.375,0.125,677,568);
blade(75.625,0.125,95,204);
blade(75.875,0.125,683,574);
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
 [0.25,303], [0.75,182], [1.25,359], [1.75,340], [2.25,329], [2.75,356],
 [3.25,291], [3.75,413], [4.25,551], [4.75,385], [5.25,425], [5.75,364],
 [6.25,442], [6.75,479], [7.25,449], [7.75,411], [8.25,267], [8.75,399],
 [9.25,399], [9.75,487], [10.25,443], [10.75,443], [11.25,355], [11.75,531],
 [12.25,399], [12.75,399], [13.25,399], [13.75,487], [14.25,129], [14.75,255],
 [15.25,206], [15.75,283], [17.25,338], [17.75,415],
 [18.25,533], [18.75,315], [19.75,609], [20.25,326], [20.75,359],
 [21.25,506], [21.75,554], [22.25,456], [22.75,263], [23.25,534], [23.75,603],
 [24.25,346], [24.75,350], [25.25,151], [25.75,315], [26.25,195], [26.75,280],
 [27.25,334], [27.75,358], [28.25,500], [28.75,432], [29.25,509], [29.75,512],
 [30.25,517], [30.75,487], [31.25,504], [31.75,461], [32.25,540], [32.75,153],
 [33.25,489], [33.75,464], [34.25,210], [34.75,413], [35.25,227], [35.75,203],
 [36.25,450], [36.75,156], [37.25,489], [37.75,108], [44.25,288], [44.75,282],
 [45.25,310], [45.75,339], [46.25,478], [46.75,365], [47.25,430], [47.75,316],
 [48.25,455], [48.75,530], [49.25,356], [49.75,421], [50.25,552], [50.75,374],
 [51.25,315], [51.75,202], [52.25,312], [52.75,309], [53.25,232], [53.75,150],
 [54.25,212], [54.75,184], [55.25,229], [55.75,384], [56.25,372], [56.75,444],
 [57.25,444], [57.75,516], [58.25,373], [58.75,574], [59.25,588], [59.75,517],
 [60.25,588], [60.75,517], [61.25,660], [61.75,660], [62.25,581], [62.75,458],
 [63.25,521], [63.75,444], [64.75,297], [65.25,391], [65.75,314],
 [66.25,201], [66.75,406], [67.25,329], [67.75,225], [68.25,171], [68.75,333],
 [69.25,171], [69.75,252], [70.25,252], [70.75,333], [71.25,252], [71.75,333],
 [72.25,171], [72.75,333], [73.25,184], [73.75,269], [74.25,283], [74.75,313],
 [75.25,416], [75.75,362], [76.25,429], [76.75,532], [77.25,586], [77.75,610],
 [78.25,637], [78.75,682], [79.25,778], [79.75,627], [80.25,725], [80.75,687],
 [81.25,459], [81.75,582], [82.25,331], [82.75,408], [83.25,324], [83.75,226],
 [84.25,290], [84.75,102],
])level.coins.push({t,x:X(t),y});
shield(39.625,39.75,1,95,[104,104],2);
shield(41.5625,41.75,-1,91,[104,104,104],2);
shield(43.375,43.5,1,87,[104,104],2);
blade(39.25,0.192,85,189,2);
blade(39.6875,0.067,303,199,2);
blade(40.25,0.442,85,189,2);
blade(40.84375,0.13,303,199,2);
blade(41.25,0.072,85,189,2);
blade(41.65625,0.205,303,199,2);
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
function backdrop(t){
 horizon(t,i=>grades[i]);
 const i=sceneIndex(t);
 const s=storms.find(q=>t>=q.a-.22&&t<q.e+.22&&(!q.lane||q.lane===player.lane));
 if(!s||s.a===77||calm.matches)return;
 ctx.globalAlpha=exposure(s,t)*(.045+.025*force(s));
 ctx.fillStyle=flare[i][s.side>0?1:0];ctx.fillRect(0,0,W,H);ctx.globalAlpha=1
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
  if(t<s.a-1.25||t>s.e||s.lane&&s.lane!==player.lane)continue;
  // Keep the next opening dotted while the preceding solid vane is active.
  const active=t>=s.a,d=s.side,r=s.r,x=player.x+offset(s,t),y=centre(s,t);

  if(visibleVane(s,t)){
   ctx.save();ctx.translate(x,y);ctx.scale(d,1);
   const w=viewW()*1.5;
   ctx.fillStyle=active?'#032450ee':'#043559aa';ctx.fillRect(-w,-r,w,2*r);
   for(const sign of [-1,1]){
    const b=sign*r;
    poly([-w,b,0,b],null,'#001838',9);
    poly([-w,b,0,b],null,active?'#84ffff':'#60d6ff',4);

   }
   ctx.restore()
  }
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
  if(s.a===2&&t<3.1){
   // The opening has a clear strip at world height 254, behind the ship.
   const shipX=SX(player.x),rows=shipX<130?['躲進','藍框']:['躲進藍框'];
   const size=Math.max(19,Math.min(26,W*.023)),cx=(shipX-18)/2;
   const cy=Math.max(124,Math.min(H-54,SY(254)));
   ctx.save();
   ctx.globalAlpha=1-smooth21(2.8,3.1,t);
   ctx.font='900 '+size+'px system-ui,sans-serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
   ctx.strokeStyle='#001838';ctx.lineWidth=5;ctx.fillStyle='#fff';
   rows.forEach((line,i)=>{
    const py=cy+(i-(rows.length-1)/2)*(size+3);
    ctx.strokeText(line,cx,py);ctx.fillText(line,cx,py)
   });
   ctx.restore()
  }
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

// Eighth-second flight guides in score time.
level.paths=[
 [33,162,33.125,496,33.25,489,33.375,483,33.5,477,33.625,470,33.75,464,33.875,457,34,201,34.125,205,34.25,210,34.375,215,34.5,220,34.625,419,34.75,413,34.875,406,35,400,35.125,405,35.25,227,35.375,221,35.5,215,35.625,209,35.75,203,35.875,197,36,440,36.125,445,36.25,450,36.375,455,36.5,167,36.625,162,36.75,156,36.875,150,37,479,37.125,484,37.25,489,37.375,494,37.5,499,37.625,504,37.75,108,37.875,102],
 [56,444,56.125,408,56.25,372,56.375,337,56.5,372,56.625,408,56.75,444,56.875,480,57,516,57.125,480,57.25,444,57.375,408,57.5,444,57.625,480,57.75,516,57.875,480,58,444,58.125,408,58.25,373,58.375,423,58.5,473,58.625,524,58.75,574,58.875,624,59,660,59.125,624,59.25,588,59.375,552,59.5,517,59.625,481,59.75,517,59.875,552,60,588,60.125,624,60.25,588,60.375,552,60.5,517,60.625,481,60.75,517,60.875,552,61,588,61.125,624,61.25,660,61.375,696,61.5,660,61.625,624,61.75,660,61.875,696],
 [68,252,68.125,211,68.25,171,68.375,211,68.5,252,68.625,293,68.75,333,68.875,293,69,252,69.125,211,69.25,171,69.375,211,69.5,252,69.625,293,69.75,252,69.875,211,70,171,70.125,211,70.25,252,70.375,293,70.5,333,70.625,374,70.75,333,70.875,293,71,252,71.125,211,71.25,252,71.375,293,71.5,333,71.625,374,71.75,333,71.875,293,72,252,72.125,211,72.25,171,72.375,211,72.5,252,72.625,293,72.75,333,72.875,293]
];
