/* 601 釣魚 v254。單人遊戲／純模型與介面分開，未來房間可沿用 Engine。 */
(function(root){
'use strict';
const FISH_CFG=Object.freeze({
 duration:300, tick:1/30,maxDPR:2, minTouch:56, tip:27/512, keepMax:3, marketMax:300, pity:200, maxCatch:120,
 spots:{
 stream:{name:'山間溪流',water:[[0,.38],[.14,.34],[.30,.36],[.75,.35],[1,.37],[1,.83],[.83,.83],[.75,.95],[.25,.96],[.08,.85],[0,.75]],bank:.355},
 pond:{name:'埤塘湖泊',water:[[0,.35],[.17,.33],[.55,.33],[1,.34],[1,.78],[.86,.88],[.65,.95],[.24,.94],[.08,.86],[0,.70]],bank:.333},
 sea:{name:'漁港堤防',water:[[0,.36],[.23,.35],[.52,.33],[.77,.34],[1,.35],[1,.76],[.90,.90],[.76,.94],[.23,.94],[.09,.86],[0,.75]],bank:.34}},
 cast:[.60,.90],landSec:.70,revealMin:1.2,trashSec:1.5,reel:{
 tap:[.082,.064,.055,.054,.054],rodMult:{bamboo:1,carbon:1.15,ocean:1.25,star:1.35},
 retreat:[.017,.019,.021,.023,.023],safeFirst:[1.10,.98,.90,.82,.82],safe:[2.4,2.1,1.98,1.92,1.92],
 struggle:[1.00,1.12,1.27,1.43,1.43],limit:[1.12,1.04,.98,.94,.94],
 redTap:.24,cool:.34,holdRate:2.7,minTapGap:.065,graceTapsPerSec:5
 },
 pull:{taps:{bamboo:4,carbon:4,ocean:3,star:3},challengeTaps:2,duration:4,rareExtra:2,rareDuration:5,struggleTap:3,struggleSec:.5,minTapGap:.10,largeAt:.85,surgeSec:.8,baseProgress:.30,smallCardSec:.5,flashSec:.2},
 rhythm:{need:[3,4,5,6,7],sweep:[1.15,1.10,1.05,1.00,1.00],zone:[.34,.30,.24,.19,.19],perfect:[.35,.35,.33,.30,.30],miss:[3,3,3,4,4],drift:[0,0,.02,.03,.03],minTapGap:.12,speedStep:.03,speedCap:.10,zoneCap:.40,rodMiss:{bamboo:0,carbon:0,ocean:1,star:2},ease:.85,tutorialSpeed:.5,tutorialZone:.40,tutorialHits:2,shrinkGrace:.25,shrinkSeconds:3,shrinkFloor:[.80,.77,.73,.70,.67]},
 anchors:{
 bamboo:{joint:[82,86],socket:[183,334],butt:[436,427],crankScale:.55,colors:['#cc8d36','#fff0af','#8c5323']},
 carbon:{joint:[77,87],socket:[184,338],butt:[433,428],crankScale:.55,colors:['#242d37','#7ae4ff','#138bd3']},
 ocean:{joint:[83,83],socket:[178,339],butt:[436,424],crankScale:.47,colors:['#14598d','#a7eaff','#e8b957']},
 star:{joint:[79,84],socket:[173,340],butt:[435,431],crankScale:.43,colors:['#5539aa','#c2a7ff','#ffcc54']}},

 odds:[[.12,.74,.12,.02,0],[.08,.66,.20,.055,.005],[.06,.56,.27,.095,.015]], weekBoost:1.3, mythic:{base:0.002,cap:0.004,week:1.3,bait:{worm:1,dough:1,shrimp:1.25,gold:1.5}}, commonMin:.20, assistCap:.20,
 chargeCycle:1.6, near:.40,mid:.75,wait:[2,8],nibbles:3,nibbleSec:.22,nibbleGap:[.55,1.05],
 bite:[.8,.7,.6,.55,.55],green:[.34,.28,.22,.18,.18],red:.88,snap:1.2,
 stamina:[3.2,4.5,6,7.5,7.5],struggle:[.08,.13,.19,.25,.25],reelUp:.39,reelDown:.49,resultSec:1.65, score:[10,25,60,150,250],price:[2,5,12,30,50],junkScore:5,
 rods:{bamboo:{n:'新手竹竿',r:0,p:0,g:0,s:0,t:0,d:0,l:1},carbon:{n:'碳纖競技竿',r:1,p:800,g:.06,s:.10,t:.2,d:.10,l:1},ocean:{n:'海神三叉竿',r:2,p:2000,g:.10,s:.15,t:.35,d:.15,l:1},star:{n:'星辰傳說竿',r:3,p:4500,g:.14,s:.20,t:.5,d:.20,l:1.05}},
 bait:{worm:{n:'蚯蚓',r:0,p:0,w:1,k:[1,1,1]},dough:{n:'麵糰餌',r:1,p:5,w:.75,k:[1,1,1]},shrimp:{n:'鮮蝦餌',r:2,p:15,w:1,k:[1.3,1.3,1.5]},gold:{n:'金光餌',r:3,p:35,w:1,k:[1.6,1.6,2.5]}},
 guard:{0:{name:'眼明手快',type:'bite',n:.10},1:{name:'穩穩收線',type:'green',n:.10},2:{name:'大魚雷達',type:'odds',n:.15},3:{name:'守護之水',type:'water',n:1},4:{name:'守護之水',type:'water',n:1}},
 // [id,name,spot,rarity,min,max,display scale,original educational fact]; length intervals are game estimates around common fish sizes, not biological maxima.
 fish:[
 ['w-zacco','溪哥','stream',0,6,16,.48,'成熟雄魚的身側呈現藍綠色的條帶，繁殖期特別明顯。'],
 ['w-acrossocheilus','臺灣石𩼧','stream',0,7,20,.50,'幼魚的深色條帶較明顯，喜歡乾淨、水流較快的溪流。'],
 ['w-kuhua','苦花（臺灣鏟頜魚）','stream',1,12,30,.62,'下頜像小鏟子，可以刮取石頭表面的藻類。'],
 ['w-ayu','香魚','stream',1,12,25,.60,'背鰭後有小脂鰭，胸鰭後方常帶有黃色斑塊。'],
 ['w-formosania','臺灣纓口鰍','stream',2,5,15,.48,'身體扁平，胸鰭和腹鰭寬闊，能在溪底活動。'],
 ['w-spinibarbus','何氏棘魞','stream',2,20,50,.83,'這是台灣的溪流魚類，體型較大，身上有醒目的大鱗片。'],
 ['w-legend-stream','翡翠溪龍','stream',3,35,85,1.03,'遊戲虛構魚種：傳說牠能讓山間溪水染上翡翠光芒。'],
 ['w-tilapia','吳郭魚','pond',0,15,40,.72,'外來種，原產非洲；某些吳郭魚會在口中保護幼魚，不可任意放流。'],
 ['w-carp','鯉魚','pond',0,25,60,.82,'嘴邊有鬚，可在水底尋找食物。'],
 ['w-grasscarp','草魚','pond',1,30,85,.86,'外來種，主要吃水生植物，不能放流到野外。'],
 ['w-snakehead','斑鱧','pond',1,10,35,.78,'頭部像蛇，可以到水面呼吸空氣。'],
 ['w-koi','錦鯉','pond',2,20,70,.86,'錦鯉是鯉魚經人工選育的觀賞品系，花色有許多變化。'],
 ['w-bighead','大頭鰱','pond',2,35,90,.95,'外來種，眼睛位置低，利用鰓耙濾食浮游生物。'],
 ['w-legend-pond','月光錦鯉王','pond',3,40,100,1.07,'遊戲虛構魚種：銀白的鱗片會閃出月光般的光澤。'],
 ['w-jack','竹莢魚','sea',0,15,35,.62,'側線上的硬質稜鱗是辨識牠的特徵。'],
 ['w-hairtail','白帶魚','sea',0,40,120,.95,'身體像銀色緞帶，尾巴愈接近末端愈細。'],
 ['w-blackbream','黑鯛','sea',1,18,40,.70,'身體側扁，常活動在沿岸或河口的水域。'],
 ['w-grouper','石斑','sea',1,25,55,.82,'點帶石斑的身上有橘褐色斑點，幼魚常出現在淺水域。'],
 ['w-mahimahi','鬼頭刀','sea',2,50,125,1.00,'成年雄魚的額頭隆起，外型近方形，游泳能力很強。'],
 ['w-sunfish','翻車魚','sea',2,60,200,.86,'身體短而高，後方的舵鰭取代一般魚類的尾鰭。'],
 ['w-legend-sea','星海旗魚王','sea',3,90,200,1.15,'遊戲虛構魚種：帆鰭上的星光像夜空一樣閃爍。'],
 ["w-mythic-stream","蒼雷龍鱘","stream",4,70,160,1.22,"遊戲虛構魚種：雷雨之後，翡翠鱗甲能映出金色雷光。"],
 ["w-mythic-pond","焰凰金鯉","pond",4,80,180,1.22,"遊戲虛構魚種：火紅長鰭彷彿湖面升起的朝陽。"],
 ["w-mythic-sea","星淵晶甲魚","sea",4,150,320,1.32,"遊戲虛構魚種：深海晶鱗上浮現星座般的藍紫光紋。"],
 ["w-xmas-snowtrout","雪花鱒","stream",1,24,53,0.74,"遊戲虛構魚種：雪白鱗片在溪水裡閃著淡藍微光。"],
 ["w-xmas-hollykoi","聖誕紅鯉","pond",1,24,65,0.8,"遊戲虛構魚種：紅白相間的鱗片像一張聖誕賀卡。"],
 ["w-xmas-antlershrimp","麋鹿角蝦","sea",1,9,22,0.58,"遊戲虛構魚種：頭上的長鬚像小麋鹿的鹿角。"]
 ]});
const CFG=FISH_CFG,RODS=CFG.rods,BAIT=CFG.bait,RAR=['普通','稀有','史詩','傳說','神話'],RICON=['basic','advanced','epic','legendary','secret'],SPOTS=Object.keys(CFG.spots);
const FISH=Object.fromEntries(CFG.fish.map(([id,n,spot,r,min,max,size,fact])=>[id,{id,n,spot,r,min,max,size,fact,cat:'wild'}]));
const isSeasonFish=id=>String(id).startsWith("w-xmas-");
const WINTER_RATE=.08;
const WINTER_FISH=Object.fromEntries(Object.values(FISH).filter(f=>isSeasonFish(f.id)).map(f=>[f.spot,f]));
const FISH_POOL=Object.fromEntries(SPOTS.map(spot=>[spot,Array.from({length:5},(_,rank)=>Object.values(FISH).filter(f=>f.spot===spot&&f.r===rank&&!isSeasonFish(f.id)))]));
const JUNK=['junk-boot','junk-bottle','junk-can'],JNAME={'junk-boot':'舊靴子','junk-bottle':'空寶特瓶','junk-can':'空鐵罐'};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),rnd=(lo,hi,r=Math.random)=>lo+(hi-lo)*r();
const taipei=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'});
const date=(t=Date.now())=>taipei.format(new Date(t));
function week(t=Date.now()){const d=new Date(date(t)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)}
function weekSpot(w=week()){const n=Math.floor((Date.parse(w+'T00:00:00Z')-Date.UTC(2026,0,5))/604800000);return SPOTS[((n%3)+3)%3]}
// Same skill coefficients as the fishing engine. Show effects at the selected growth factor.
function guardInfo(rank,factor=1){
 const g=CFG.guard[rank];if(!g)return null;
 const pct=n=>Math.round(n*100)+'%';
 const f=Math.max(1,Number(factor)||1);
 const details={
  bite:'咬鉤反應時間延長 '+pct(Math.min(CFG.assistCap,g.n*f))+'，更容易抓住上鉤時機。',
  green:'收線亮色判定區加寬 '+pct(g.n*f)+'（最寬為整條的 40%）。',
  odds:'稀有以上魚（不含神話）的出現機率加成 '+pct(Math.min(.50,g.n*f))+'（普通魚達下限時優先保留史詩與傳說加成）。',
  water:'不會釣到垃圾，釣到的魚長度落在該魚種較大的區間。'
 };
 return {name:g.name,text:details[g.type]}
}
function position(f,z){const x=FISH[f];return x?clamp((+z-x.min)/(x.max-x.min),0,1):0}
function compareFish(a,b){return position(a?.f,a?.zr)-position(b?.f,b?.zr)||(+a?.zr||0)-(+b?.zr||0)||String(a?.f||'').localeCompare(String(b?.f||''))}
function betterFish(a,b){if(!FISH[a?.f])return b||null;if(!FISH[b?.f])return a;return compareFish(a,b)>=0?a:b}
function waterGuard(guard){return guard?.type==='water'||guard?.water===true}
function weights(spot,depth,bait='worm',guard=null,w=week()){
 const base=CFG.odds[depth],a=base.slice(),b=BAIT[bait]||BAIT.worm;
 const growth=Number.isFinite(+guard?.factor)?Math.max(0,+guard.factor):1;
 const radar=guard?.type==='odds'?Math.min(.50,CFG.guard[2].n*growth):0;
 const mult=(spot===weekSpot(w)?CFG.weekBoost:1)*(1+radar);
 if(waterGuard(guard))a[0]=0;
 for(let i=2;i<=4;i++)a[i]=base[i]*b.k[i-2]*mult;
 a[5]=depth===2?Math.min(CFG.mythic.cap,CFG.mythic.base*(CFG.mythic.bait[bait]||1)*(spot===weekSpot(w)?CFG.mythic.week:1)):0;
 a[1]=1-a[0]-a[2]-a[3]-a[4]-a[5];
 // Reclaim bonus only, in rarity order: preserve legendary and epic odds first.
 let missing=Math.max(0,CFG.commonMin-a[1]);
 for(let i=2;i<=4&&missing>0;i++){
  const reclaim=Math.min(missing,Math.max(0,a[i]-base[i]));
  a[i]-=reclaim;a[1]+=reclaim;missing-=reclaim;
 }
 return a
}
function sampleRank(a,q){let last=-1;for(let i=0;i<a.length;i++){if(a[i]<=0)continue;last=i-1;if(q<a[i])return last;q-=a[i]}return last}
function roll(spot,depth,bait,guard,miss,rod,w,r=Math.random,winter=false){
 const rr=RODS[rod]||RODS.bamboo;let rank=-1;
 if(depth===2&&miss>=CFG.pity)rank=4;else rank=sampleRank(weights(spot,depth,bait,guard,w),r());
 if(rank<0)return {f:JUNK[Math.floor(r()*JUNK.length)],junk:true,score:CFG.junkScore};
 const list=FISH_POOL[spot][rank],f=winter&&rank<=1&&r()<WINTER_RATE?WINTER_FISH[spot]:list[Math.floor(r()*list.length)];const p=(r()+r())/2,frac=waterGuard(guard)?.5+.5*p:p,zr=Math.round(f.min+(f.max-f.min)*frac),z=Math.round(zr*rr.l);
 return {f:f.id,zr,z,r:rod,rarity:f.r,score:Math.round(CFG.score[f.r]*(.8+.4*position(f.id,z)))}
}
function value(x){const f=FISH[x?.f];return f?Math.round(CFG.price[f.r]*(.8+.4*position(x.f,x.zr))):0}
function validateCatch(x,spot,rod,winter=false){
 if(JUNK.includes(x?.f))return {f:x.f,junk:true,score:CFG.junkScore};
 const f=FISH[x?.f],r=RODS[rod];if(!f||!r||(!winter&&isSeasonFish(f.id))||f.spot!==spot||!Number.isInteger(x.zr)||x.zr<f.min||x.zr>f.max)return null;
 const z=Math.round(x.zr*r.l);return {f:x.f,zr:x.zr,z,r:rod,rarity:f.r,score:Math.round(CFG.score[f.r]*(.8+.4*position(x.f,z)))}
}
// Strict achievement is separate from the existing 'no misses' visual marker.
// Auto-exit only: prefer each undiscovered species once, then rarity and length.
function autoKeep(catches,best={},left=CFG.keepMax){
 const seen=new Set(Object.keys(best||{}).filter(k=>+best[k]>0));
 const pool=catches.map((x,i)=>({x,i})).filter(({x})=>!x?.junk&&FISH[x?.f]&&FISH[x.f].r!==4);   // 神話魚一定帶回、不占額度（2026-12-17）
 const kept=[];
 while(pool.length&&kept.length<Math.min(CFG.keepMax,Math.max(0,Math.floor(+left||0)))){
  pool.sort((a,b)=>Number(!seen.has(b.x.f))-Number(!seen.has(a.x.f))||FISH[b.x.f].r-FISH[a.x.f].r||b.x.z-a.x.z||a.i-b.i);
  const {x,i}=pool.shift();kept.push(i);seen.add(x.f);
 }
 return kept
}
function eggFlags(valid,raw){return {fishperfect:valid.some((x,i)=>!x.junk&&x.rarity>=2&&x.rarity<4&&raw[i]?.rhythmPerfect===true),fish601:valid.reduce((n,x)=>n+x.score,0)>=601}}
function assists(rod,guard,rank){const r=RODS[rod]||RODS.bamboo,g=(type)=>guard?.type===type?Math.min(.5,CFG.guard[type==='bite'?0:1].n*(+guard.factor||1)):0;return {bite:CFG.bite[rank]*(1+Math.min(CFG.assistCap,g('bite'))),green:CFG.green[rank]+Math.min(CFG.assistCap,r.g+g('green')),snap:CFG.snap+r.t,speed:1+r.s}}
function reelStats(rod,guard,rank){const r=RODS[rod]||RODS.bamboo,c=CFG.rhythm,g=guard?.type==='green'?CFG.guard[1].n*(+guard.factor||1):0;return {need:c.need[rank],sweep:c.sweep[rank],zone:Math.min(c.zoneCap,c.zone[rank]*(1+r.g)*(1+g)),perfect:c.perfect[rank],miss:c.miss[rank]+c.rodMiss[rod],drift:c.drift[rank],mult:CFG.reel.rodMult[rod]}}
function pointerAt(travel){const u=((travel%2)+2)%2,v=u<=1?u:2-u,e=CFG.rhythm.ease;return (1-e)*v+e*(1-Math.cos(Math.PI*v))/2}
function driftAt(center,dir,dt,lo,hi,speed){if(!speed||hi-lo<1e-8)return {center,dir};const span=hi-lo,x=(center-lo)+(dir<0?-1:1)*speed*dt,p=((x%(2*span))+2*span)%(2*span);return {center:lo+(p<=span?p:2*span-p),dir:p<=span?dir:-dir}}
function largeCommon(x){return !!(x&&!x.junk&&x.rarity===0&&FISH[x.f]&&position(x.f,x.zr)>=CFG.pull.largeAt-1e-9)}
function needsRhythm(x,best={}){return !!(x&&!x.junk&&(x.rarity>=2||(x.rarity===1&&!(best[x.f]>0))||largeCommon(x)))}
function extendedRare(x,best={}){return !!(x&&!x.junk&&x.rarity===1&&best[x.f]>0)}
const surgeText=rank=>['大魚！','新朋友！是大傢伙！','是大傢伙！','傳說級的力道！','神秘的強大力量！'][rank]||'是大傢伙！';
class Engine{
 constructor({spot='stream',rod='bamboo',bait='worm',guard=null,fp=0,week:w=week(),duration=CFG.duration,winter=false,random=Math.random,tutorial=false,best={},onCheckpoint=null}={}){Object.assign(this,{spot,rod,bait,guard,fp,winter,week:w,remaining:Math.min(CFG.duration,duration),random,onCheckpoint,phase:'idle',elapsed:0,age:0,charge:0,held:false,catches:[],fmiss:0,score:0,basket:0,progress:0,tension:0,crank:0,pulls:0,notice:'按住蓄力，放開拋竿',paused:false,pityReset:false,red:false,tutorialLeft:tutorial?CFG.rhythm.tutorialHits:0,judgment:null,judgeSerial:0,best:{...best},tugSerial:0,tugAt:-Infinity,struggleAt:-Infinity})}
 setPhase(p,n){this.phase=p;this.elapsed=0;this.notice=n}
 press(){if(this.paused||this.held||this.phase==='done')return;
  if(this.phase==='idle'){this.held=true;this.charge=0;this.perfectReel=false;this.judgment=null;this.tugAt=-Infinity;this.struggleAt=-Infinity;this.challenge=false;this.longPull=false;this.cardBig=false;this.progress=0;this.setPhase('charge','放開拋竿');return}
  if(this.phase==='wait'||this.phase==='nibble'){if(this.phase==='nibble')this.fail('太早了，等浮標整個沉下去！');return}
  if(this.phase==='bite'){if(this.elapsed<=assists(this.rod,this.guard,this.rank).bite){this.perfectReel=false;this.judgment=null;this.challenge=needsRhythm(this.hooked,this.best);this.longPull=extendedRare(this.hooked,this.best);this.struggleAt=-Infinity;this.progress=0;this.tugCount=0;this.tugNeed=this.challenge?CFG.pull.challengeTaps:CFG.pull.taps[this.rod]+(this.longPull?CFG.pull.rareExtra:0);this.pullLimit=this.longPull?CFG.pull.rareDuration:CFG.pull.duration;this.lastTug=-Infinity;this.setPhase('pull','用力拉！');this.held=true;this.tug()}else this.fail('太慢了，魚跑掉了');return}
  if(this.phase==='pull'){this.held=true;this.tug();return}
  if(this.phase==='reel'){this.held=true;this.pull()}
  else if(this.phase==='result'){this.lastCatch=null;this.setPhase('idle','再拋一次！')}
 }
 tug(){if(this.phase!=='pull'||this.elapsed>this.pullLimit||this.elapsed-this.lastTug<CFG.pull.minTapGap-1e-8)return false;this.lastTug=this.elapsed;this.tugCount++;this.tugAt=this.age;this.tugSerial++;if(this.longPull&&this.tugCount===CFG.pull.struggleTap)this.struggleAt=this.age;this.crank+=Math.PI;this.splashAt=this.age;this.progress=this.tugCount/this.tugNeed*(this.challenge?CFG.pull.baseProgress:1);if(this.tugCount>=this.tugNeed){if(this.challenge){this.setPhase('surge',surgeText(this.rank));this.splashAt=this.age}else this.catch()}return true}
 beginRhythm(){this.reel=reelStats(this.rod,this.guard,this.rank);this.progress=CFG.pull.baseProgress;this.reelPoints=0;this.misses=0;this.hadMistake=false;this.allPerfect=true;this.hits=0;this.streak=0;this.travel=0;this.pointer=0;this.pulls=0;this.lastTap=-Infinity;this.judgment=null;this.setPhase('reel',this.tutorialLeft?'浮標進到黃色區時按！':'黃色區會慢慢縮小・把握時機！');this.zoneCenter=null;this.zoneAt=this.elapsed;this.newTarget()}
 get revealLock(){return this.cardBig?CFG.revealMin:CFG.pull.smallCardSec}
 get zoneWidth(){const base=this.reel?.zone||0;if(this.tutorialLeft>0)return Math.max(CFG.rhythm.tutorialZone,base);const cfg=CFG.rhythm,t=clamp((this.elapsed-(this.zoneAt??this.elapsed)-cfg.shrinkGrace)/cfg.shrinkSeconds,0,1),floor=cfg.shrinkFloor[this.rank]??cfg.shrinkFloor[0];return base*(1-(1-floor)*t)}
 get speed(){return (this.tutorialLeft>0?CFG.rhythm.tutorialSpeed:1)*(1+Math.min(CFG.rhythm.speedCap,CFG.rhythm.speedStep*(this.hits||0)))}
 newTarget(old=this.zoneCenter,oldWidth=this.zoneWidth){this.zoneAt=this.elapsed;const w=this.zoneWidth,h=w/2,lo=h,hi=1-h,rand=this.random,gap=Math.max(w,(oldWidth+w)/2),valid=w>1/3?[[lo,hi-w],[lo+w,hi]]:[[lo,hi]],cut=old==null?[[lo,hi]]:[[lo,Math.min(hi,old-gap)],[Math.max(lo,old+gap),hi]],ranges=valid.flatMap(([a,b])=>cut.map(([c,d])=>[Math.max(a,c),Math.min(b,d)])).filter(([a,b])=>b>=a-1e-8);if(!ranges.length)throw Error('No legal rhythm zone')
  const size=ranges.reduce((n,[a,b])=>n+Math.max(0,b-a),0);let z=rand()*size,v;for(const a of ranges){if(z<=a[1]-a[0]){v=a[0]+z;break}z-=a[1]-a[0]}v??=ranges[ranges.length-1][1];const r=valid.find(([a,b])=>v>=a-1e-8&&v<=b+1e-8)||[lo,hi];
  this.zoneCenter=v;this.zoneLo=r[0];this.zoneHi=r[1];this.zoneDir=rand()<.5?-1:1;
 }
 rhythmAt(dt){const d=driftAt(this.zoneCenter,this.zoneDir,dt,this.zoneLo,this.zoneHi,this.reel.drift);return {pointer:pointerAt(this.travel+dt*this.speed/this.reel.sweep),center:d.center,dir:d.dir}}
 pull(){if(this.phase!=='reel'||this.elapsed-this.lastTap<CFG.rhythm.minTapGap-1e-8)return false;this.lastTap=this.elapsed;const w=this.zoneWidth,dist=Math.abs(this.pointer-this.zoneCenter),p=this.reel.perfect;let kind='失誤',gain=0;
  if(dist<=w/2+1e-8){if(dist<=w*p/2){kind='完美！';gain=1.5}else if(dist<=w*(p+(1-p)/2)/2){kind='很棒！';gain=1.2}else{kind='不錯！';gain=1}}
  if(kind!=='完美！')this.allPerfect=false;const old=this.zoneCenter,teaching=this.tutorialLeft>0;if(gain){this.hits++;this.streak++;this.pulls++;this.crank+=Math.PI*2;this.reelPoints+=gain*this.reel.mult;if(teaching)this.tutorialLeft--;this.splashAt=this.age;if(this.reelPoints<this.reel.need)this.newTarget(old,w)}else{this.hadMistake=true;this.streak=0;if(!teaching){this.misses++;this.reelPoints=Math.max(0,this.reelPoints-.5)}}
  this.progress=CFG.pull.baseProgress+(1-CFG.pull.baseProgress)*clamp(this.reelPoints/this.reel.need,0,1);this.judgment={kind,gain,streak:this.streak,at:this.age,serial:++this.judgeSerial};
  if(this.misses>this.reel.miss){this.fail('魚跑掉了！');return false}if(this.reelPoints>=this.reel.need){this.perfectReel=!this.hadMistake;this.catch()}return !!gain
 }
 release(){if(this.paused)return;this.held=false;if(this.phase==='charge'){const r=RODS[this.rod];this.distance=clamp(this.charge*(1+r.d),0,1);this.depth=this.distance<CFG.near?0:this.distance<CFG.mid?1:2;this.hooked=roll(this.spot,this.depth,this.bait,this.guard,this.fp,this.rod,this.week,this.random,this.winter);this.rank=this.hooked.junk?0:this.hooked.rarity;this.nibbles=Math.floor(this.random()*(CFG.nibbles+1));this.wait=rnd(...CFG.wait,this.random)*BAIT[this.bait].w;this.castSec=CFG.cast[0]+(CFG.cast[1]-CFG.cast[0])*this.distance;this.setPhase('cast','浮標飛出去！')}}
 fail(n){if(this.rank===4&&['bite','pull','reel'].includes(this.phase)){if(['pull','reel'].includes(this.phase)){this.fmiss++;try{this.onCheckpoint?.(this)}catch(e){}}n='神話魚掙脫了……牠還在這片水域'}this.setPhase('result',n);this.lastCatch=null;this.held=false;this.red=false}
 catch(){if(this.catches.length>=CFG.maxCatch){this.finish();return}const x=this.hooked;x.caughtAt=Date.now();if(this.phase==='reel'&&this.hits>0&&this.allPerfect===true&&!x.junk&&x.rarity>=2&&x.rarity<4)x.rhythmPerfect=true;this.catches.push(x);this.score+=x.score;if(!x.junk){if(x.rarity===4){this.fp=0;this.pityReset=true;this.resetAt=Date.now()}else this.fp=Math.min(CFG.pity,this.fp+1)}this.lastCatch=x;this.progress=1;this.cardBig=!x.junk&&(x.rarity>=1||largeCommon(x)||!(this.best[x.f]>0)||x.z>this.best[x.f]);if(!x.junk)this.best[x.f]=Math.max(this.best[x.f]||0,x.z);this.held=false;this.red=false;this.setPhase('land','釣上來了！');try{this.onCheckpoint?.(this)}catch(e){}}
 confirmCatch(){if(this.phase!=='reveal'||this.elapsed<this.revealLock)return false;this.basket++;this.lastCatch=null;if(this.remaining<=0)this.finish();else this.setPhase('idle','再拋一次！');return true}
 finish(){this.setPhase('done','本場結束');this.held=false;this.remaining=0}
 pause(){this.paused=true;this.held=false}
 resume(){this.paused=false;this.held=false}
 advance(dt){if(this.paused||this.phase==='done')return;let left=Math.max(0,dt);while(left>1e-7&&this.phase!=='done'){const s=Math.min(CFG.tick,left);this.step(s);left-=s}}
 step(dt){this.age+=dt;const phase=this.phase;if(phase!=='reveal')this.remaining=Math.max(0,this.remaining-dt);this.elapsed+=dt;
  if(phase==='charge'){const f=(this.elapsed/CFG.chargeCycle)%2;this.charge=f<=1?f:2-f}
  else if(phase==='cast'&&this.elapsed>=this.castSec){this.setPhase('wait','等浮標沉下去再拉！');this.splashAt=this.age}
  else if(phase==='wait'&&this.elapsed>=this.wait){const p=this.nibbles?'nibble':'bite';if(this.nibbles)this.nibbles--;this.setPhase(p,p==='bite'?'上鉤了！用力拉！':'輕啄！先等等');this.splashAt=this.age}
  else if(phase==='nibble'&&this.elapsed>=CFG.nibbleSec){this.wait=rnd(...CFG.nibbleGap,this.random);this.setPhase('wait','等真正咬鉤')}
  else if(phase==='bite'&&this.elapsed>assists(this.rod,this.guard,this.rank).bite)this.fail('太慢了，魚跑掉了')
  else if(phase==='pull'&&this.elapsed>=this.pullLimit-1e-8)this.fail('魚溜走了！')
  else if(phase==='surge'&&this.elapsed>=CFG.pull.surgeSec-1e-8)this.beginRhythm()
  else if(phase==='reel'){const q=this.rhythmAt(dt);this.travel+=dt*this.speed/this.reel.sweep;this.pointer=q.pointer;this.zoneCenter=q.center;this.zoneDir=q.dir}
  else if(phase==='land'&&this.elapsed>=CFG.landSec){this.setPhase(this.lastCatch?.junk?'trash':'reveal',this.lastCatch?.junk?'撿到'+JNAME[this.lastCatch.f]+'，水變乾淨了！＋5 分':'釣到了！')}
  else if((phase==='trash'&&this.elapsed>=CFG.trashSec)||(phase==='result'&&this.elapsed>=CFG.resultSec)){this.lastCatch=null;this.setPhase('idle','再拋一次！')}
  if(this.remaining<=1e-6&&!['land','reveal','trash'].includes(this.phase))this.finish()
 }
}
function pityStatus(fp){const target=CFG.pity,progress=clamp(Math.floor(Number(fp)||0),0,target),left=target-progress;return {progress,target,left,ready:left===0}}
const api={pityStatus,FISH_CFG,FISH,RODS,BAIT,SPOTS,RAR,RICON,JUNK,JNAME,date,week,weekSpot,guardInfo,position,compareFish,betterFish,weights,sampleRank,roll,value,validateCatch,autoKeep,eggFlags,assists,reelStats,pointerAt,driftAt,largeCommon,needsRhythm,extendedRare,surgeText,Engine};
if(typeof module==='object'&&module.exports)module.exports=api;
root.FISH251=api;
if(typeof document==='undefined'||!document.getElementById('fishApp'))return;
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(id,cls='')=>'<img class="icon '+cls+'" src="img/ui/'+id+'.webp" alt="">',art=(id,cls='')=>'<img class="'+cls+'" src="img/fish/'+id+'.webp" alt="">';
const fishArt=f=>art(fishKey(f));
let P=null;try{P=parent!==window&&parent.__learn601}catch(e){}
let info=null,spot='stream',bait='worm',session=null,E=null,raf=0,last=0,lastDraw=0,busy=false,keep=new Set(),screen='menu',best={},frames=0,settled=false,exitSellAll=false;
const call=(name,...args)=>{try{return P?.[name]?.(...args)}catch(e){return null}},sound=id=>call('fishSound',id);
const I={},loading={},loadURL=(key,url)=>{if(I[key])return Promise.resolve(I[key]);return loading[key] ||= new Promise(ok=>{const im=new Image();im.onload=()=>{I[key]=im;ok(im)};im.onerror=()=>ok(null);im.src=url})},load=k=>loadURL(k,'img/fish/'+k+'.webp');
let peers=[],classRecords=[],scoreTarget=0,shownScore=0,scoreFrom=0,scoreAt=0,peerReaction={},peerIdleReaction={},peerIdleAt=Infinity,lastTugSerial=0,lastJudgment=0,tutorialWasDone=false,petPath='img/pet/egg-0.webp',sceneReady=false,sceneKey=0,rm=false;
const silhouettes={};
// All 21 existing wild fish artworks face right. Track their actual horizontal motion,
// not a separate timer: attraction, line pull and struggle can reverse their route.
const shadowTrack=new Map();
function shadowFacing(key,x,initial=1){let p=shadowTrack.get(key);if(!p){p={x,dir:initial<0?-1:1};shadowTrack.set(key,p)}else{const dx=x-p.x;if(Math.abs(dx)>.12){p.dir=dx<0?-1:1;p.x=x}}return p.dir}
function swimShadow(im,key,x,y,size,alpha,initial=1){const direction=shadowFacing(key,x,initial);ctx.save();ctx.translate(x,y);ctx.scale(direction,1);ctx.globalAlpha=alpha;ctx.drawImage(im,-size/2,-size/2,size,size);ctx.restore()}

function fishKey(f){return isSeasonFish(f)?'xmas-fish-'+f.slice(7):FISH[f]?'wild-'+f:f}
async function prime(s,rod){const keys=['spot-'+s,...(E.winter?['xmas-spot-'+s,fishKey(WINTER_FISH[s].id)+'-shadow']:[]),'handle-'+rod,'crank-'+rod,'shaft-'+rod,'float','splash','emote-q','emote-ex','emote-happy','emote-sad','emote-sweat',...Object.values(FISH).filter(x=>x.spot===s&&(!isSeasonFish(x.id)||E.winter)).map(x=>fishKey(x.id)),...JUNK];await Promise.all([...keys.map(load),loadURL('caustic','img/aqua/caustic.webp'),loadURL('myPet',petPath),...(E.winter?['garland','bow'].map(k=>loadURL('xm-'+k,'img/ui/xmas-modal-'+k+'.webp')):[])]);for(const id of Object.values(FISH).filter(x=>x.spot===s&&(!isSeasonFish(x.id)||E.winter)).map(x=>x.id)){const shadow=I[fishKey(id)+"-shadow"];if(shadow){silhouettes[id]=shadow;continue}const img=I[fishKey(id)];if(!img||silhouettes[id])continue;const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.drawImage(img,0,0,128,128);g.globalCompositeOperation='source-in';g.fillStyle='#093c58';g.fillRect(0,0,128,128);silhouettes[id]=c}}
let audioCtx=null;
function effect(k,combo=0){if(call('snd')===false)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx ||= new AC();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const a=audioCtx,now=a.currentTime,pitch=k==='pull'?1+Math.min(.5,combo*.045):1;const tones={cast:[[440,950,.15,.045,'triangle']],splash:[[210,90,.18,.07,'sine']],nibble:[[650,480,.10,.045,'sine']],bite:[[125,70,.17,.10,'triangle'],[780,530,.12,.045,'sine']],pull:[[550,290,.048,.035,'triangle']],tug:[[210,115,.14,.08,'triangle'],[450,270,.07,.035,'sine']],snap:[[220,50,.12,.10,'sawtooth']],land:[[350,120,.22,.075,'sine']],win0:[[523,523,.12,.08,'sine'],[659,659,.13,.07,'sine'],[784,784,.18,.07,'triangle']],win1:[[523,523,.12,.07,'sine'],[659,659,.12,.07,'sine'],[880,880,.22,.07,'triangle']],win2:[[587,587,.12,.07,'sine'],[740,740,.14,.07,'sine'],[880,880,.14,.07,'sine'],[1175,1175,.25,.07,'triangle']],win3:[[523,523,.12,.07,'sine'],[659,659,.12,.07,'sine'],[784,784,.15,.07,'sine'],[1047,1047,.15,.07,'triangle'],[1319,1319,.32,.08,'triangle']]};let t=now;for(const [f,to,len,vol,type] of tones[k]||[]){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f*pitch,t);o.frequency.exponentialRampToValueAtTime(to*pitch,t+len);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+len+.01);if(k.startsWith('win'))t+=len*.75}}catch(e){}}
// Presentation only: no Engine configuration, elapsed time or random stream is changed.
const HAPTIC=Object.freeze({
 bite:{v:[60,40,90],iphone:false,px:6,ms:180,bass:[55,120,.045]},
 pull:{v:25,iphone:true,px:3,ms:80,bass:[70,40,.026]},
 struggle:{v:[30,30,30,30,60],iphone:false,px:6,ms:500,bass:[55,80,.034]},
 perfect:{v:[20,30,35],iphone:true,px:3,ms:80,zoom:100,bass:[90,50,.032]},
 great:{v:20,iphone:true,px:3,ms:80,bass:[80,40,.022]},
 good:{v:12,iphone:true,px:0,ms:0,bass:[80,30,.015]},
 miss:{v:45,iphone:true,px:3,ms:80,horizontal:true,bass:[45,60,.025]},
 land:{v:70,iphone:false,px:10,ms:250,bounce:true,bass:[55,120,.05]},
 celebrate:{v:[40,60,40,60,120],iphone:false,px:0,ms:0,bass:[65,65,.026]},
 escape:{v:[100,50,40],iphone:false,px:6,ms:180,bass:[45,90,.032]}
});
const HAPTIC_GAP=60,settingKeys={v:'learn601_fish_haptic',s:'learn601_fish_shake'},readSetting=k=>{try{return localStorage.getItem(settingKeys[k])!=='0'}catch(e){return true}};
let hapticOn=readSetting('v'),shakeOn=readSetting('s'),lastHardwareAt=-Infinity,hardwareUntil=-Infinity,shakeEffect=null,zoomAt=-Infinity,shakeFrame={x:0,y:0,scale:1},hapticSerial=0,lastHaptic=null;const bassNodes=new Set();
function haptic(kind,fromPointer=false){const now=performance.now();if(kind==='cancel'||kind==='hardwareStop'){if(now<hardwareUntil&&typeof navigator.vibrate==='function')try{navigator.vibrate(0)}catch(e){}hardwareUntil=-Infinity;if(kind==='hardwareStop')return;shakeEffect=null;zoomAt=-Infinity;shakeFrame={x:0,y:0,scale:1};for(const o of bassNodes)try{o.stop()}catch(e){}bassNodes.clear();return}
 const h=HAPTIC[kind];if(!h||screen!=='play'||!E||E.paused||document.hidden||(E.phase==='reveal'&&kind!=='celebrate'))return;
 if(kind==='celebrate'){shakeEffect=null;zoomAt=-Infinity;shakeFrame={x:0,y:0,scale:1};if(now<hardwareUntil&&typeof navigator.vibrate==='function')try{navigator.vibrate(0)}catch(e){}hardwareUntil=-Infinity}
 let hardware=null;const hasVib=typeof navigator.vibrate==='function',iphone=!hasVib&&/iPhone/i.test(navigator.userAgent||'');
 if(hapticOn&&now-lastHardwareAt>=HAPTIC_GAP){if(hasVib){try{navigator.vibrate(h.v);lastHardwareAt=now;hardwareUntil=now+(Array.isArray(h.v)?h.v.reduce((a,b)=>a+b,0):h.v);hardware='vibrate'}catch(e){}}else if(iphone&&fromPointer&&h.iphone){try{const el=$('hapticTap'),prior=document.activeElement;el.click();if(document.activeElement===el.querySelector('input')){el.querySelector('input').blur();prior?.focus?.({preventScroll:true})}lastHardwareAt=now;hardware='iphone-switch'}catch(e){}}}
 if(shakeOn&&!rm&&!call('gameReducedMotion')&&h.px){if(h.zoom)zoomAt=now;const end=shakeEffect?shakeEffect.at+Math.max(shakeEffect.h.ms,shakeEffect.h.zoom||0):0;if(now>=end||h.px>=shakeEffect.h.px){shakeEffect={kind,h,at:now,seed:(++hapticSerial)*47}}}
 let bass=false;if(call('snd')!==false){try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){audioCtx ||= new AC();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const a=audioCtx,t=a.currentTime,[freq,ms,volume]=h.bass,osc=a.createOscillator(),g=a.createGain();osc.type='sine';osc.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.005);g.gain.exponentialRampToValueAtTime(.001,t+ms/1000);osc.connect(g);g.connect(a.destination);bassNodes.add(osc);osc.onended=()=>{bassNodes.delete(osc);try{osc.disconnect();g.disconnect()}catch(e){}};osc.start(t);osc.stop(t+ms/1000+.004);bass=true}}catch(e){}}
 lastHaptic={kind,at:now,hardware,bass,fromPointer};
}
function sampleShake(){if(!shakeOn||rm||call('gameReducedMotion')||document.hidden||E?.paused||E?.phase==='reveal'){shakeEffect=null;zoomAt=-Infinity;return shakeFrame={x:0,y:0,scale:1}}const now=performance.now(),scale=1+.03*Math.max(0,1-(now-zoomAt)/100);if(!shakeEffect)return shakeFrame={x:0,y:0,scale};const {h,at,seed}=shakeEffect,t=Math.max(0,now-at);if(t>=h.ms){shakeEffect=null;return shakeFrame={x:0,y:0,scale}}const remain=Math.max(0,1-t/h.ms),noise=k=>Math.sin((Math.floor(t/16)+seed+k*137)*12.9898)*43758.5453%1,amp=h.px*remain;let x=noise(1)*amp,y=h.horizontal?0:noise(2)*amp;if(h.bounce)y=Math.max(-amp,Math.min(amp,y*.4-Math.sin(Math.PI*t/h.ms)*amp));return shakeFrame={x,y,scale}}
function syncHapticSettings(){$('hapticSetting').checked=hapticOn;$('shakeSetting').checked=shakeOn}
function saveHapticSetting(k,v){if(k==='v'){hapticOn=v;if(!v){const now=performance.now();if(now<hardwareUntil)haptic('hardwareStop')}}else{shakeOn=v;if(!v){shakeEffect=null;zoomAt=-Infinity;shakeFrame={x:0,y:0,scale:1}}}try{localStorage.setItem(settingKeys[k],v?'1':'0')}catch(e){}}
const node=$('fishApp'),getInfo=()=>call('fishInfo')||{error:'請由 601 挑戰樂園進入釣魚'};
const winterMusic=window.XMAS_GAMES?.music(()=>screen==="play"&&!!E?.winter,()=>E?.paused||E?.phase==="reveal");
function show(k){if(k!=='play')$('xe-fish-chest')?.remove();if(k!=='shop')closeRodConfirm();screen=k;for(const el of node.querySelectorAll('[data-screen]'))el.hidden=el.dataset.screen!==k;if(k!=='play'){stop();winterMusic?.stop()}else winterMusic?.start()}
function notice(t){$('menuNotice').textContent=t||''}
function paintPity(id,fp){const el=$(id),p=pityStatus(fp);el.hidden=false;el.classList.toggle('ready',p.ready);el.innerHTML='<div><b>'+ic('rarity-secret')+' 神話保底</b><strong>'+(p.ready?'已就緒・遠拋深水':'還差 '+p.left+' 條魚就緒')+'</strong></div><div class="pityTrack"><i style="width:'+Math.round(p.progress/p.target*100)+'%"></i></div><small>累計 '+p.progress+' / '+p.target+' 條非神話魚。保底就緒後，下一次遠拋深水必遇到該釣點的神話魚；垃圾不算，失敗不扣，成功釣到神話才歸零。</small>'}
function menu(){info=getInfo();show('menu');if(info.error){$('pityMenu').hidden=true;$('menuNotice').textContent=info.error;$('spotGrid').innerHTML='';$('menuSummary').textContent='';return}
 bait=info.stock?.[bait]>0||bait==='worm'?bait:'worm';notice('');paintPity('pityMenu',info.fp);$('menuSummary').innerHTML=ic('nav-aqua')+' 今日還能帶回 <b>'+info.keep+'</b> 條　'+ic('fish-market')+' '+info.market+'/'+CFG.marketMax+' 金幣　'+ic('rw-ticket')+' '+info.tickets+' 張';
 $('equipment').innerHTML=art('rod-'+info.rod)+' <b>'+esc(RODS[info.rod]?.n)+'</b>　'+art('bait-'+bait)+' '+esc(BAIT[bait].n);
 $('spotGrid').innerHTML=SPOTS.map(k=>{const fs=Object.values(FISH).filter(x=>x.spot===k&&x.r<4&&!isSeasonFish(x.id)),myth=FISH['w-mythic-'+k],seen=!!info.fb?.[myth.id];return '<button class="spot" data-spot="'+k+'">'+(info.winter?'<img src="img/fish/xmas-spot-'+k+'.webp" alt="" onerror="this.onerror=null;this.src=&quot;img/fish/spot-'+k+'.webp&quot;">':art('spot-'+k))+'<div><b>'+CFG.spots[k].name+'</b> '+(info.weekSpot===k?ic('fish-week')+' 本週魚況':'')+'<small>圖鑑 '+fs.filter(f=>info.fb?.[f.id]).length+'/7</small><div class="fishmini">'+fs.map(f=>fishArt(f.id)).join('')+(seen?fishArt(myth.id):ic('rarity-secret'))+'</div><small>神話 '+(seen?'已發現':'未知的魚')+'・掙脫 '+(info.fmiss?.[k]||0)+' 次</small></div></button>'}).join('');
 $('spotGrid').querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>{if(busy)return;spot=b.dataset.spot;choose()});
 $('guardian').textContent=(info.guardText||'尚未設定守護魚')+(info.record?.fs?'｜本週個人最高 '+info.record.fs+' 分':'');
}
function choose(){info=getInfo();show('choose');paintPity('pityChoose',info.fp);$('chooseTitle').textContent=CFG.spots[spot].name;const scene=$('chooseScene'),normal='img/fish/spot-'+spot+'.webp';scene.onerror=()=>{scene.onerror=null;scene.src=normal};scene.src=info.winter?'img/fish/xmas-spot-'+spot+'.webp':normal;
 $('baitList').innerHTML=Object.entries(BAIT).map(([id,x])=>'<button class="baitpick '+(bait===id?'selected':'')+'" data-id="'+id+'" '+(id!=='worm'&&!(info.stock?.[id]>0)?'disabled':'')+'>'+art('bait-'+id)+'<b>'+x.n+'</b><small>'+(id==='worm'?'無限使用':'剩 '+Math.max(0,info.stock?.[id]||0)+' 份')+'</small></button>').join('');$('baitList').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(busy)return;bait=b.dataset.id;choose()});$('start').disabled=!info.canStart;$('start').textContent=info.canStart?'使用遊戲券・開始 5 分鐘':'遊戲券不足';$('chooseNotice').textContent=''
}
let shopMode='all';
function rodText(x){const k=Object.keys(RODS).find(k=>RODS[k]===x);return '目標區 +'+Math.round(x.g*100)+'%｜成功進度 ×'+CFG.reel.rodMult[k]+'｜可失誤 +'+CFG.rhythm.rodMiss[k]+' 次｜拋竿最遠 +'+Math.round(x.d*100)+'%'+(x.l>1?'｜顯示長度 +5%':'')}
function diffRod(x,current){const a=RODS[current],k=Object.keys(RODS).find(k=>RODS[k]===x),sg=n=>n>=0?'+'+n:String(n);return '和現在相比：目標區 '+sg(Math.round((x.g-a.g)*100))+'%、進度 '+sg(Math.round((CFG.reel.rodMult[k]-CFG.reel.rodMult[current])*100))+'%、失誤容許 '+sg(CFG.rhythm.rodMiss[k]-CFG.rhythm.rodMiss[current])+' 次、拋竿 '+sg(Math.round((x.d-a.d)*100))+'%、顯示長度 '+sg(Math.round((x.l-a.l)*100))+'%'}
function baitText(id){return {worm:'沒有加成，無限使用',dough:'等魚時間縮短 25%',shrimp:'稀有、史詩 ×1.3，傳說 ×1.5、神話 ×1.25',gold:'稀有、史詩 ×1.6，傳說 ×2.5、神話 ×1.5'}[id]}
let oddsWeekly=false;
function renderOdds(){
 const w=info.week||week(),special=weekSpot(w),normal=SPOTS.find(k=>k!==special),s=oddsWeekly?special:normal;
 const useGuard=$('oddsGuard').checked,g=useGuard?info.guard:null;
 $('oddsMode').querySelectorAll('button').forEach(b=>{const on=(b.dataset.week==='1')===oddsWeekly;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
 const fmt=(n,i)=>+(n*100).toFixed(i===5?3:1)+'%';
 $('oddsContext').textContent='目前選擇：'+CFG.spots[spot].name+'｜'+(spot===special?'本週釣點':'一般釣點')+'；本週加成釣點：'+CFG.spots[special].name;
 $('oddsGuard').disabled=!info.guard||!['odds','water'].includes(info.guard.type);
 $('oddsTables').innerHTML=['近距離','中距離','遠距離'].map((n,d)=>'<article class="oddsGroup"><h3>'+n+'</h3><table><thead><tr><th scope="col">魚餌</th><th scope="col">垃圾</th><th scope="col">普通</th><th scope="col">稀有</th><th scope="col">史詩</th><th scope="col">傳說</th><th scope="col">神話</th></tr></thead><tbody>'+['worm','dough','shrimp','gold'].map(k=>'<tr><th scope="row">'+BAIT[k].n+'</th>'+weights(s,d,k,g,w).map((p,i)=>'<td class="odds-r'+i+'">'+fmt(p,i)+'</td>').join('')+'</tr>').join('')+'</tbody></table></article>').join('')+(info.winter?'<p>聖誕期間，抽中普通或稀有魚時有 8% 機會換成此釣點的聖誕限定魚。</p>':'');
}
function showOdds(){
 info=getInfo();if(info.error){menu();return}
 oddsWeekly=spot===weekSpot(info.week||week());
 $('oddsGuard').checked=!!info.guard&&['odds','water'].includes(info.guard.type);
 $('oddsGuardLabel').textContent=info.guard&&['odds','water'].includes(info.guard.type)?'套用目前守護魚・'+info.guard.name:'目前守護魚沒有機率加成';
 show('odds');renderOdds()
}
let pendingRod=null,rodSubmitting=false;
function closeRodConfirm(){pendingRod=null;const el=$('rodConfirm');if(el)el.hidden=true}
function askRodConfirm(k){const r=RODS[k],latest=getInfo();if(!r||latest.error||latest.own?.[k]||latest.coins<r.p){shop(shopMode);return}pendingRod=k;const el=$('rodConfirm');$('rodConfirmArt').src='img/fish/rod-'+k+'.webp';$('rodConfirmName').textContent=r.n;$('rodConfirmPrice').textContent='花費 '+r.p+' 金幣';$('rodConfirmBalance').textContent='購買後剩下 '+(latest.coins-r.p)+' 金幣';$('rodConfirmYes').disabled=false;el.hidden=false;$('rodConfirmNo').focus()}
async function buyConfirmedRod(){const k=pendingRod;if(!k||rodSubmitting||screen!=='shop')return;rodSubmitting=true;$('rodConfirmYes').disabled=true;closeRodConfirm();try{const latest=getInfo(),r=RODS[k];let result;if(latest.error||!r)result={ok:false,error:'目前無法購買'};else if(latest.own?.[k])result=call('fishEquip','rod',k,1);else if(latest.coins<r.p)result={ok:false,error:'金幣不足'};else result=await call('fishBuy','rod',k,1);shop(shopMode);$('shopNotice').textContent=result?.ok?'購買／裝備完成！':result?.error||'目前無法購買'}finally{rodSubmitting=false}}
function shop(mode='all'){shopMode=mode;info=getInfo();if(info.error){menu();return}show('shop');$('shopTitle').textContent=mode==='all'?'釣具店':'我的釣具';$('shopCoins').innerHTML=ic('rw-coin')+' '+info.coins;
 $('rodList').innerHTML=Object.entries(RODS).filter(([k])=>mode==='all'||info.own?.[k]).map(([k,r])=>'<article>'+art('rod-'+k)+'<div><b>'+ic('rarity-'+RICON[r.r])+' '+r.n+'</b><p>'+rodText(r)+'</p><small>'+diffRod(r,info.rod)+'</small></div><button data-rod="'+k+'" '+((info.rod===k||(!info.own?.[k]&&info.coins<r.p))?'disabled':'')+'>'+(info.rod===k?'裝備中':info.own?.[k]?'裝備':info.coins<r.p?'還差 '+(r.p-info.coins):'購買 '+r.p)+'</button></article>').join('');
 $('baitShop').innerHTML=Object.entries(BAIT).map(([k,b])=>'<article>'+art('bait-'+k)+'<div><b>'+ic('rarity-'+RICON[b.r])+' '+b.n+'</b><p>'+baitText(k)+'</p><small>'+(k==='worm'?'無限使用':'庫存 '+Math.max(0,info.stock?.[k]||0)+' 份')+'</small></div>'+(k==='worm'||mode!=='all'?'':'<select data-qty="'+k+'" aria-label="購買數量">'+[1,3,5,10].map(n=>'<option value="'+n+'">'+n+' 份</option>').join('')+'</select><button data-bait="'+k+'" '+(info.coins<b.p?'disabled':'')+'>'+(info.coins<b.p?'還差 '+(b.p-info.coins):'購買 '+b.p)+'</button>')+'</article>').join('');
 $('rodList').querySelectorAll('[data-rod]').forEach(b=>b.onclick=()=>{const k=b.dataset.rod;if(!info.own?.[k]){askRodConfirm(k);return}const r=call('fishEquip','rod',k,1);shop(shopMode);$('shopNotice').textContent=r?.ok?'裝備完成！':r?.error||'目前無法裝備'});
 $('baitShop').querySelectorAll('[data-bait]').forEach(b=>{const k=b.dataset.bait,sel=$('baitShop').querySelector('[data-qty="'+k+'"]'),refresh=()=>{const price=BAIT[k].p*+sel.value;b.disabled=info.coins<price;b.textContent=b.disabled?'還差 '+(price-info.coins)+' 金幣':'購買 '+price+' 金幣'};sel.onchange=refresh;refresh();b.onclick=async()=>{if(b.disabled)return;b.disabled=true;const n=+sel.value,r=await call('fishBuy','bait',k,n);$('shopNotice').textContent=r?.ok?'已購買 '+n+' 份':r?.error||'購買失敗';shop(shopMode)}})
}
const tutorialKey=()=> 'learn601_fish_rhythm_v254_'+(call('seat')||'local');
function rawFish(e){return e.catches.map(x=>({f:x.f,zr:x.zr,z:x.z,rhythmPerfect:x.rhythmPerfect===true,caughtAt:x.caughtAt}))}
function reportCheckpoint(e=E,sellAll=false){if(!session||!e)return false;const r=call('fishRecord',session.id,rawFish(e),e.fmiss,window,sellAll);const ok=!!r?.ok&&Number.isInteger(r.n)&&r.n>=e.catches.length;if(ok&&Number.isSafeInteger(r.fp)&&r.fp>=0)e.fp=clamp(r.fp,0,CFG.pity);e.checkpointWarn=!ok;e.checkpointError=ok?'':r?.error||'漁獲尚未確認存檔，請稍後重試';return ok}
function tutorialDone(){try{return localStorage.getItem(tutorialKey())==='1'}catch(e){return false}}
function markTutorial(){if(!tutorialWasDone&&E&&E.tutorialLeft===0){tutorialWasDone=true;try{localStorage.setItem(tutorialKey(),'1')}catch(e){}}}
function updateGoal(){const next=peers.filter(p=>Number.isFinite(+p.fs)&&+p.fs>scoreTarget).sort((a,b)=>a.fs-b.fs||a.seat-b.seat)[0];setText('chaseGoal',next?'下一個目標：'+next.seat+' 號 '+next.fs+' 分':peers.length?'本週追分：已超越目前同伴！':'本週尚無同伴紀錄')}
function advanceScore(){if(!E||E.score<=scoreTarget)return;const old=scoreTarget;scoreFrom=shownScore;scoreTarget=E.score;scoreAt=E.age;const passed=peers.filter(p=>Number.isFinite(+p.fs)&&old<=+p.fs&&scoreTarget>+p.fs);if(passed.length){passed.forEach(p=>peerReaction[p.seat]=E.age+1.5);setText('peerToast','超過 '+passed.map(p=>p.seat+' 號').join('、')+' 了！');$('peerToast').hidden=false;$('peerToast').dataset.until=String(E.age+1.8)}updateGoal()}
async function start(){if(busy)return;busy=true;const chosen={bait,spot};$('chooseBack').disabled=$('start').disabled=true;$('baitList').inert=true;try{const current=getInfo();if(current.pityRule!=='myth200'){setText('chooseNotice','釣魚版本尚未同步，請回平台更新後再進入（不扣遊戲券）');return}const r=await call('fishStart',chosen.bait,chosen.spot,window,'myth200');if(!r?.ok){$('chooseNotice').textContent=r?.error||'無法開始';return}session=r;exitSellAll=false;info=r.info;best={...info.fb};shadowTrack.clear();E=new Engine({...chosen,rod:r.rod,guard:r.guard,fp:r.fp,week:r.week,duration:r.seconds,winter:info.winter===true,tutorial:!tutorialDone(),best,onCheckpoint:reportCheckpoint});scoreTarget=shownScore=scoreFrom=0;scoreAt=0;peerReaction={};peerIdleReaction={};peerIdleAt=Infinity;lastTugSerial=0;classRecords=[];lastJudgment=0;tutorialWasDone=tutorialDone();setText('chaseGoal','本週追分目標：載入中');$('peerToast').hidden=true;$('peerDetail').hidden=true;settled=false;lastPhase='';lastPull=0;lastCrank=0;revealed=null;eventAt=9;event=null;peers=[];delete I.myPet;delete loading.myPet;petPath=call('fishPet')||'img/pet/egg-0.webp';rm=!!call('gameReducedMotion');node.classList.toggle('reduced',rm);$('reveal').hidden=true;$('catchNote').hidden=true;$('pauseVeil').hidden=true;sceneReady=false;const sk=++sceneKey;await prime(spot,r.rod);if(sk!==sceneKey)return;show('play');$('playBait').innerHTML=art('bait-'+bait)+' '+BAIT[bait].n;$('playName').textContent=CFG.spots[spot].name;resize();sound('ticket');update();startLoop();Promise.resolve(call('fishPeers')).then(async list=>{if(sk!==sceneKey||screen!=='play')return;const data=Array.isArray(list)?{peers:list,records:list}:list||{peers:[],records:[]};peers=(data.peers||[]).slice(0,3);classRecords=data.records||peers;updateGoal();await Promise.all(peers.map(p=>loadURL('peer-'+p.seat+'-'+p.art,p.art)));if(sk===sceneKey&&screen==='play'){sceneReady=false;draw()}}).catch(()=>{})}finally{busy=false;$('chooseBack').disabled=$('start').disabled=false;$('baitList').inert=false}}
const canvas=$('pondCanvas'),ctx=canvas.getContext('2d'),cache=document.createElement('canvas'),cg=cache.getContext('2d'),lightLayer=document.createElement('canvas'),lg=lightLayer.getContext('2d');
let waterPattern=null,W=1,H=1,D=1,bgRect=null,lastPhase='',lastPull=0,lastCrank=0,revealed=null,eventAt=9,event=null,crankVisual=0;
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(screen==='play')resize()}).observe(canvas.parentElement);
function resize(){if(screen!=='play')return;const r=canvas.getBoundingClientRect(),d=Math.min(CFG.maxDPR,devicePixelRatio||1),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));if(W!==w||H!==h||D!==d||!sceneReady){shadowTrack.clear();W=w;H=h;D=d;canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);cache.width=canvas.width;cache.height=canvas.height;sceneReady=false}draw()}
const xy=(u,v)=>[bgRect.x+bgRect.w*u,bgRect.y+bgRect.h*v];
function waterPath(g){g.beginPath();CFG.spots[spot].water.forEach(([x,y],i)=>{const p=xy(x,y);i?g.lineTo(...p):g.moveTo(...p)});g.closePath()}
function buildScene(){cg.setTransform(D,0,0,D,0,0);cg.clearRect(0,0,W,H);const bg=E?.winter&&I['xmas-spot-'+spot]||I['spot-'+spot];if(bg){const sc=Math.max(W/bg.width,H/bg.height),w=bg.width*sc,h=bg.height*sc;bgRect={x:(W-w)/2,y:(H-h)/2,w,h};cg.drawImage(bg,bgRect.x,bgRect.y,w,h)}else{bgRect={x:0,y:0,w:W,h:H};cg.fillStyle='#2b819c';cg.fillRect(0,0,W,H)}
 peerLayout=placePeers();for(const row of peerLayout){const im=I['peer-'+row.peer.seat+'-'+row.peer.art];if(im&&!row.petHit)cg.drawImage(im,row.pet.x,row.pet.y,row.pet.w,row.pet.h)}
 if(I.caustic){const tile=Math.max(128,Math.round(W*.45));lightLayer.width=lightLayer.height=tile;lg.drawImage(I.caustic,0,0,tile,tile);waterPattern=ctx.createPattern(lightLayer,'repeat')}sceneReady=true}
function ripple(x,y,age,scale=1){if(age<0||age>1.1)return;for(let i=0;i<3;i++){const p=age-i*.13;if(p<0||p>1)return;ctx.beginPath();ctx.ellipse(x,y,scale*(7+p*38),scale*(2+p*10),0,0,Math.PI*2);ctx.strokeStyle='rgba(220,255,253,'+(.65*(1-p))+')';ctx.lineWidth=1.3;ctx.stroke()}}
function splash(x,y,t,size){if(!I.splash||t<0||t>.48)return;const im=I.splash,n=im.width/im.height>=3.5?4:1,fw=im.width/n,frame=rm?1:Math.min(n-1,Math.floor(t/.48*n));ctx.drawImage(im,Math.min(n-1,frame)*fw,0,fw,im.height,x-size/2,y-size*.86,size,size)}
function waterEffects(age){ctx.save();waterPath(ctx);ctx.clip();if(I.caustic){const tile=lightLayer.width,off=rm?0:age*3%tile;ctx.globalAlpha=.07;ctx.save();ctx.translate(off,0);ctx.fillStyle=waterPattern;ctx.fillRect(-tile,0,W+tile,H);ctx.restore();ctx.globalAlpha=1}
 for(let i=0;i<7;i++){const y=H*(.39+i*.071),x=W*(.12+i*.11)+(rm?0:Math.sin(age*.7+i)*W*.045);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+W*.075,y);ctx.strokeStyle='#efffff39';ctx.lineWidth=1.2;ctx.stroke()}
 const ids=Object.values(FISH).filter(f=>f.spot===spot&&!isSeasonFish(f.id)).map(f=>f.id);if(E?.winter)ids[2]=WINTER_FISH[spot].id;for(let i=0;i<3;i++){const id=ids[i],im=silhouettes[id];if(!im)continue;const t=rm?i:age*.13+i*2.1;let x=W*(.5+.37*Math.sin(t)),y=H*(.55+.10*i+.02*Math.sin(t*2));if(!rm&&i===0&&['wait','nibble'].includes(E.phase)){const f=E.phase==='nibble'?.85:clamp(E.elapsed/Math.max(.1,E.wait),0,1)*.60;x+=(W*(.47-.13*(E.distance??.5))-x)*f;y+=(H*(.74-.23*(E.distance??.5))-y)*f}const s=clamp(W*.19,45,110);swimShadow(im,'ambient-'+i,x,y,s,.20,Math.cos(t)>0?1:-1)}
 ctx.restore();if(!rm&&age>=eventAt){event={type:Math.floor(Math.random()*3),t:age,x:W*(.26+Math.random()*.46),y:H*.46};eventAt=age+8+Math.random()*12}
 if(event&&!rm){const t=age-event.t;if(t<2.2){if(event.type===0&&t<1.2){const img=silhouettes[ids[1]],s=clamp(W*.12,25,60);if(img){ctx.save();ctx.globalAlpha=.65;ctx.drawImage(img,event.x+(t-.6)*W*.12-s/2,event.y-Math.sin(Math.PI*t/1.2)*H*.12-s/2,s,s);ctx.restore()}splash(event.x,event.y,Math.max(0,t-.8),s*1.4)}else if(event.type===1){ctx.strokeStyle='#173b4c';ctx.lineWidth=2;for(let i=0;i<2;i++){const x=-W*.1+t*W*.53-i*22,y=H*.13+i*12;ctx.beginPath();ctx.moveTo(x-8,y+Math.sin(t*10)*3);ctx.quadraticCurveTo(x-4,y-6,x,y);ctx.quadraticCurveTo(x+4,y-6,x+8,y+Math.sin(t*10)*3);ctx.stroke()}}else if(event.type===2){for(let i=0;i<4;i++){const y=H*.66-t*H*.06+i*5;ctx.beginPath();ctx.arc(event.x+i*8,y,3+i,0,Math.PI*2);ctx.strokeStyle='#ddffffa0';ctx.stroke()}}}}
}
function rodGeometry(S=E){const a=CFG.anchors[S.rod],phase=S.phase,sz=Math.min(W*.37,H*.55),base=[W*(W>H?(W<650?.55:.71):.92),H*.95],j=[(a.joint[0]-a.butt[0])/512*sz,(a.joint[1]-a.butt[1])/512*sz];const jAge=S.judgment?S.age-S.judgment.at:9,pulse=phase==='reel'&&jAge<.42?Math.sin(Math.PI*clamp(jAge/.42,0,1)):0,miss=S.judgment?.gain===0,tugAge=S.age-(S.tugAt??-Infinity),tugPulse=tugAge<.34?Math.sin(Math.PI*clamp(tugAge/.34,0,1)):0,surge=phase==='surge'?Math.sin(Math.PI*clamp(S.elapsed/CFG.pull.surgeSec,0,1)):0,struggleAge=S.age-(S.struggleAt??-Infinity),fight=phase==='pull'&&struggleAge>=0&&struggleAge<CFG.pull.struggleSec?Math.sin(Math.PI*struggleAge/CFG.pull.struggleSec):0;let ang=phase==='charge'?.70*S.charge:phase==='cast'?-.30*Math.sin(Math.PI*clamp(S.elapsed/S.castSec,0,1))*Math.exp(-S.elapsed*1.1):phase==='reel'?(miss?-.18*pulse:.12*pulse):phase==='pull'?.38*tugPulse-.26*fight:phase==='surge'?-.28*surge:0;if(phase==='land')ang=.52*Math.exp(-5*S.elapsed)*Math.cos(S.elapsed*8);if(rm)ang*=.35;
 const rot=(x,y)=>[base[0]+x*Math.cos(ang)-y*Math.sin(ang),base[1]+x*Math.sin(ang)+y*Math.cos(ang)],joint=rot(...j);
 const len=Math.min(W*.63,H*.62),dx=-len*.91,dy=-len*.72,force=phase==='reel'?(miss?.15+.1*pulse:.23+.20*(1-S.progress)+.40*pulse):phase==='pull'?.20+.42*tugPulse+.32*fight:phase==='surge'?.15+.45*surge:phase==='bite'?.35:phase==='cast'?.28*Math.sin(Math.PI*S.elapsed/S.castSec):0,tip=rot(j[0]+dx,j[1]+dy+force*len*.62),c1=rot(j[0]+j[0]/Math.hypot(...j)*len*.43,j[1]+j[1]/Math.hypot(...j)*len*.43),c2=rot(j[0]+dx*.73,j[1]+dy*.84+force*len*.04);
 const tipPad=RODS[S.rod].r>=2?clamp(len*.085,12,32):clamp(len*.045,6,20);tip[0]=clamp(tip[0],Math.max(W*.025,tipPad),Math.min(W*.98,W-tipPad));tip[1]=clamp(tip[1],Math.max(H*.04,tipPad),Math.min(H*.98,H-tipPad));return {a,sz,base,ang,joint,c1,c2,tip}}
let peerLayout=[],peerSweep=[];
const peerFont=()=>W>=650&&W>H?14:12;
const overlap=(a,b,p=0)=>a.x<b.x+b.w+p&&a.x+a.w>b.x-p&&a.y<b.y+b.h+p&&a.y+a.h>b.y-p;
function shaftPoints(g){return Array.from({length:31},(_,i)=>{const t=i/30,q=1-t;return [q*q*q*g.joint[0]+3*q*q*t*g.c1[0]+3*q*t*t*g.c2[0]+t*t*t*g.tip[0],q*q*q*g.joint[1]+3*q*q*t*g.c1[1]+3*q*t*t*g.c2[1]+t*t*t*g.tip[1]]})}
function pathsFor(S){const g=rodGeometry(S),paths=shaftCollision(g,S.rod);if(['wait','cast','bite','pull','surge','reel','land','nibble','result'].includes(S.phase)){const sx=S.distance??.55,t=S.elapsed,phase=S.phase;let fx=W*(.47-.13*sx),fy=H*(.71-.23*sx);if(phase==='cast'){const p=clamp(t/S.castSec,0,1);fx=g.tip[0]+(fx-g.tip[0])*p;fy=g.tip[1]+(fy-g.tip[1])*p-(rm?0:Math.sin(Math.PI*p)*H*.25)}else if(phase==='pull'||phase==='surge'||phase==='reel'){fx+=W*.19*S.progress-(phase==='surge'?W*.07*Math.sin(Math.PI*clamp(t/CFG.pull.surgeSec,0,1)):0)-(phase==='pull'&&S.age>=S.struggleAt&&S.age-S.struggleAt<CFG.pull.struggleSec?W*.12*Math.sin(Math.PI*(S.age-S.struggleAt)/CFG.pull.struggleSec):0)+Math.sin(S.age*15)*W*(S.red?.044:.009);fy+=H*.20*S.progress+Math.sin(S.age*17)*H*.005}else if(phase==='land'){fx+=W*.19;fy+=H*.20}else if(phase==='bite')fy+=H*Math.min(.076,t*.4);else if(phase==='nibble')fy+=Math.sin(t*45)*H*.012;else fy+=Math.sin(S.age*4)*H*.003;
 const l=phase==='land'?clamp(t/CFG.landSec,0,1):0,x=fx+(W*.5-fx)*l,y=fy+(H*.4-fy)*l-(rm?0:Math.sin(Math.PI*l)*H*.21),mid=[(g.tip[0]+x)/2,(g.tip[1]+y)/2+(['pull','surge','reel'].includes(phase)?Math.sin(S.age*24)*(S.red?4:1):H*.07)];paths.push({kind:'line',pad:3,points:Array.from({length:21},(_,i)=>{const t=i/20,q=1-t;return [q*q*g.tip[0]+2*q*t*mid[0]+t*t*x,q*q*g.tip[1]+2*q*t*mid[1]+t*t*y]})})}return paths}
function sweepPaths(){const paths=[],state={rod:E.rod,age:0,elapsed:0,charge:0,distance:.55,castSec:.75,progress:0,red:false};for(let i=0;i<=16;i++)paths.push(...pathsFor({...state,phase:'charge',charge:i/16}));for(const d of [0,.5,1]){paths.push(...pathsFor({...state,phase:'wait',distance:d}));for(let i=0;i<=16;i++){const castSec=CFG.cast[0]+(CFG.cast[1]-CFG.cast[0])*d;paths.push(...pathsFor({...state,phase:'cast',distance:d,castSec,elapsed:castSec*i/16}))}}for(const progress of [0,.5,1])for(const d of [0,1])for(const gain of [0,1.5])paths.push(...pathsFor({...state,phase:'reel',age:.21,elapsed:.21,distance:d,progress,judgment:{at:0,gain}}));for(const d of [0,1]){for(const progress of [.15,.30,.5,1])for(const t of [0,.085,.17,.255,.34])paths.push(...pathsFor({...state,phase:'pull',age:t,tugAt:0,distance:d,progress}));for(const t of [0,.125,.25,.375,.5])for(const progress of [.5,.65,.8,1])paths.push(...pathsFor({...state,phase:'pull',age:t,tugAt:0,struggleAt:0,elapsed:t,distance:d,progress}));for(const t of [0,.2,.4,.6,.8])paths.push(...pathsFor({...state,phase:'surge',elapsed:t,distance:d,progress:.3}));for(const t of [0,.07,.18,.35,.5,.7])paths.push(...pathsFor({...state,phase:'land',distance:d,elapsed:t}))}return paths}
function textLines(text,maxWidth,g){if(g.measureText(text).width<=maxWidth)return [text];const [seat,rest='']=text.split('・'),m=rest.match(/^(.*) (\d+ cm)$/),fish=m?.[1]||rest,len=m?.[2]||'',lines=[seat];const tail=fish+(len?' '+len:'');if(g.measureText(tail).width<=maxWidth){if(tail)lines.push(tail);return lines}let line='';for(const ch of fish){if(line&&g.measureText(line+ch).width>maxWidth){lines.push(line);line=ch}else line+=ch}if(line)lines.push(line);if(len)lines.push(len);return lines}
function placePeers(){if(!peers.length){peerSweep=[];return []}peerSweep=sweepPaths();const bank=clamp(xy(.5,CFG.spots[spot].bank)[1],H*.16,H*.46),landscape=W>H,sz=landscape?(W<650?18:clamp(W*.075,36,64)):clamp(W*.10,30,64),font=peerFont(),lh=font+(W<650?1:3),compact=W<650,gap=compact?2:5,canvasRect=canvas.getBoundingClientRect();cg.font='bold '+font+'px sans-serif';const blocked=[...document.querySelectorAll('.playTop,.controls')].map(el=>{const r=el.getBoundingClientRect(),extra=0;return {x:r.x-canvasRect.x,y:r.y-canvasRect.y-extra,w:r.width,h:r.height+extra,extra}});
 // Rasterize conservative segment bounding boxes in a 4px grid, then use a summed-area
 // table: candidate checks are O(1), and the sweep is calculated only at scene rebuild.
 const unit=4,nx=Math.ceil(W/unit),ny=Math.ceil(H/unit),stride=nx+1,mask=new Uint8Array(nx*ny);
 for(const path of peerSweep)for(let i=1;i<path.points.length;i++){const a=path.points[i-1],b=path.points[i],p=path.pad+1,x0=clamp(Math.floor((Math.min(a[0],b[0])-p)/unit),0,nx-1),x1=clamp(Math.floor((Math.max(a[0],b[0])+p)/unit),0,nx-1),y0=clamp(Math.floor((Math.min(a[1],b[1])-p)/unit),0,ny-1),y1=clamp(Math.floor((Math.max(a[1],b[1])+p)/unit),0,ny-1);for(let y=y0;y<=y1;y++)mask.fill(1,y*nx+x0,y*nx+x1+1)}
 const sat=new Uint32Array((nx+1)*(ny+1));for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)sat[(y+1)*stride+x+1]=mask[y*nx+x]+sat[y*stride+x+1]+sat[(y+1)*stride+x]-sat[y*stride+x];
 const intersectsPath=r=>{const x=clamp(Math.floor(r.x/unit),0,nx),y=clamp(Math.floor(r.y/unit),0,ny),u=clamp(Math.ceil((r.x+r.w)/unit),0,nx),v=clamp(Math.ceil((r.y+r.h)/unit),0,ny);return sat[v*stride+u]-sat[y*stride+u]-sat[v*stride+x]+sat[y*stride+x]>0};
 const visible=peers.filter(p=>I['peer-'+p.seat+'-'+p.art]),lists=visible.map((p,i)=>{const lines=[p.seat+' 號',Math.max(0,+p.fs||0)+' 分'],idealX=W*(landscape?(visible.length===1?.78:W<650?.58+i*.31/(visible.length-1):.72+i*.20/(visible.length-1)):(.23+i*.25)),maxWidth=landscape?Math.min(200,Math.max(90,W*.28)):Math.min(180,visible.length===1?W*.54:W*.25-2),bins=new Map();
 {const pad=compact?6:12,labelW=Math.ceil(Math.max(...lines.map(x=>cg.measureText(x).width)))+pad,labelH=lh*lines.length+(compact?4:6);
  for(let y=4;y<=Math.min(H-labelH-sz-8,bank+H*.16);y+=4)for(let x=4;x<=W-labelW-4;x+=4){const label={x,y,w:labelW,h:labelH},cx=x+labelW/2,pet={x:clamp(cx-sz/2,2,W-sz-2),y:landscape?y+labelH+4:Math.max(y+labelH+4,bank-sz+3),w:sz,h:sz};if(intersectsPath(label)||blocked.some(b=>overlap(label,b,gap)||overlap(pet,{...b,y:b.y+b.extra,h:b.h-b.extra},landscape&&W<650?1:gap)))continue;const petHit=intersectsPath(pet),score=Math.abs(cx-idealX)+Math.abs(pet.y+sz-bank)*2+Math.max(0,lines.length-1)*(W>=650&&landscape?45:13)+Math.max(0,pet.y-y-labelH-4)*.9+(petHit?W*.48:0)+(landscape&&cx<W*.43?(W*.43-cx)*2:0),whole={x:Math.min(x,pet.x),y,w:Math.max(x+labelW,pet.x+sz)-Math.min(x,pet.x),h:pet.y+sz-y},row={peer:p,lines,label,pet,whole,score,font,lh,petHit};
   const key=Math.floor(cx/16)+':'+Math.floor(y/12)+':'+labelH,prev=bins.get(key);if(!prev||score<prev.score)bins.set(key,row)
  }
 }return [...bins.values()].sort((a,b)=>a.score-b.score).slice(0,520)});
 // Select a joint arrangement rather than letting the first long label consume all the space.
 const order=lists.map((a,i)=>i).sort((a,b)=>lists[a].length-lists[b].length),chosen=[],out=[];let bestScore=Infinity,nodes=0;
 function search(k,score,strict){if(score>=bestScore||++nodes>120000)return;if(k===order.length){bestScore=score;out.splice(0,out.length,...chosen);return}for(const r of lists[order[k]]){if(score+r.score>=bestScore)break;if(chosen.some(x=>strict?overlap(r.whole,x.whole,gap):overlap(r.label,x.label,gap)||overlap(r.label,x.pet,2)||overlap(r.pet,x.label,2)||overlap(r.pet,x.pet,2)))continue;chosen.push(r);search(k+1,score+r.score,strict);chosen.pop()}}
 search(0,0,true);if(out.length!==visible.length){nodes=0;bestScore=Infinity;search(0,0,false)}return out.sort((a,b)=>visible.indexOf(a.peer)-visible.indexOf(b.peer))
}
function drawPeerFishing(){if(!peerLayout.length)return;ctx.save();for(const row of peerLayout){const p=row.pet,x=p.x+p.w*.70,y=p.y+p.h*.65,dx=p.w*.65,tx=x+dx,ty=y-p.h*.38,waterY=Math.min(H*.58,Math.max(ty+8,p.y+p.h+H*.045)),bob=rm?0:Math.sin(E.age*2.1+row.peer.seat)*1.25;ctx.strokeStyle='#c88b49';ctx.lineWidth=Math.max(1.3,p.w*.035);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.45,y-p.h*.5,tx,ty);ctx.stroke();ctx.strokeStyle='#fff4c5c8';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx,waterY+bob);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(tx,waterY+bob,2.1,3.4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ef5946';ctx.fillRect(tx-1.8,waterY+bob-3,3.6,2.8);const idle=peerIdleReaction[row.peer.seat],mood=(peerReaction[row.peer.seat]||0)>E.age?'ex':idle&&idle.until>E.age?idle.mood:null;if(mood&&I['emote-'+mood]){const s=clamp(p.w*.65,15,36);ctx.drawImage(I['emote-'+mood],p.x+p.w*.83,p.y+s*.02,s,s)}}ctx.restore()}
function drawPeerLabels(){if(!peerLayout.length)return;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';for(const row of peerLayout){if(row.petHit){const im=I['peer-'+row.peer.seat+'-'+row.peer.art];if(im)ctx.drawImage(im,row.pet.x,row.pet.y,row.pet.w,row.pet.h)}}for(const row of peerLayout){const {x,y,w,h}=row.label,r=6;ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();ctx.fillStyle='rgba(9,35,48,.82)';ctx.fill();ctx.fillStyle='#fff';ctx.font='bold '+row.font+'px sans-serif';row.lines.forEach((line,i)=>ctx.fillText(line,x+w/2,y+3+row.lh*(i+.5)))}ctx.restore()}
 // v266: match the four newly illustrated shop rods without changing joint, tip, physics, or reel pivots.
 // Generated front artwork is cropped into an isolated shaft; strips follow the exact animated Bézier curve.
 const SHAFT_ART={bamboo:{tip:[14,35],joint:[402,29],extent:[21,27,18,20,19,16]},carbon:{tip:[17,39],joint:[387,36],extent:[27,47,32,23,17,16]},ocean:{tip:[28,66],joint:[400,60],extent:[66,43,33,31,28,20]},star:{tip:[30,49],joint:[396,40],extent:[32,43,32,27,30,23]}};
 function shaftScale(g,k){const a=SHAFT_ART[k],len=Math.hypot(g.tip[0]-g.joint[0],g.tip[1]-g.joint[1]);return Math.min(g.sz*.0032,len/(a.joint[0]-a.tip[0])*.70)}
 function shaftCollision(g,k){const a=SHAFT_ART[k],P=shaftPoints(g),scale=shaftScale(g,k),pad=Math.max(8,g.sz*.023+4);return a.extent.map((v,i)=>({kind:'rod',pad:Math.max(pad,v*scale+3,i===0?jointFrame(g,k).w*.62+2:0),points:P.slice(i*5,i*5+6)}))}
 // The blank is unchanged during idle/wait/nibble/result. Keep a small offscreen copy of its exact curve.
 // Reuse it through casting/wait transitions; any changing geometry or viewport builds a new copy as needed.
 let SHAFT_CACHE=null;
 function drawShaftTexture(g,k){const img=I['shaft-'+k],a=SHAFT_ART[k];if(!img?.naturalWidth)return false;
  const {joint,c1,c2,tip}=g,range=a.joint[0]-a.tip[0],cross=shaftScale(g,k),chord=Math.hypot(tip[0]-joint[0],tip[1]-joint[1]);
  const curve=t=>{const q=1-t;return [q*q*q*joint[0]+3*q*q*t*c1[0]+3*q*t*t*c2[0]+t*t*t*tip[0],q*q*q*joint[1]+3*q*q*t*c1[1]+3*q*t*t*c2[1]+t*t*t*tip[1]]};
  function at(x){const t=(a.joint[0]-x)/range,u=clamp(t,0,1),P=curve(u);if(t===u)return P;const Q=curve(u===0?.02:.98),dx=(P[0]-Q[0])*(u===0?-1:1),dy=(P[1]-Q[1])*(u===0?-1:1),l=Math.hypot(dx,dy)||1;return [P[0]+dx/l*(t-u)*chord,P[1]+dy/l*(t-u)*chord]}
  function render(q){const iw=img.naturalWidth,ih=img.naturalHeight,n=26,points=Array.from({length:n+1},(_,i)=>at(iw*i/n));q.save();try{for(let i=0;i<n;i++){const x0=iw*i/n,x1=iw*(i+1)/n,mid=(x0+x1)/2,P=points[i],Q=points[i+1],mx=(P[0]+Q[0])/2,my=(P[1]+Q[1])/2,dx=Q[0]-P[0],dy=Q[1]-P[1],len=Math.hypot(dx,dy);if(len<.01)continue;const yy=a.tip[1]+(a.joint[1]-a.tip[1])*(mid-a.tip[0])/range;q.save();q.translate(mx,my);q.rotate(Math.atan2(dy,dx));q.drawImage(img,x0,0,x1-x0,ih,-len*.5-.20,-yy*cross,len+.40,ih*cross);q.restore()}}finally{q.restore()}}
  if(!['idle','wait','nibble','result','reveal','bite'].includes(E.phase)){render(ctx);return true}
  const ratio=Math.min(2,Math.max(1,D)),points=[joint,c1,c2,tip],key=[k,ratio,cross,...points.flat()].map(x=>typeof x==='number'?x.toFixed(3):x).join(':');
  if(SHAFT_CACHE?.key!==key){const pad=Math.ceil(Math.max(...a.extent)*cross+chord*.09+5),left=Math.floor(Math.min(...points.map(p=>p[0]))-pad),top=Math.floor(Math.min(...points.map(p=>p[1]))-pad),w=Math.ceil(Math.max(...points.map(p=>p[0]))+pad-left),h=Math.ceil(Math.max(...points.map(p=>p[1]))+pad-top),image=document.createElement('canvas');image.width=Math.ceil(w*ratio);image.height=Math.ceil(h*ratio);const q=image.getContext('2d');if(!q){render(ctx);return true}q.setTransform(ratio,0,0,ratio,-left*ratio,-top*ratio);render(q);SHAFT_CACHE={key,image,left,top,w:image.width/ratio,h:image.height/ratio}}
  const c=SHAFT_CACHE;ctx.drawImage(c.image,c.left,c.top,c.w,c.h);return true
 }
  const ROD_ART={
  bamboo:{edge:'#794719',body:['#92531c','#f8cb6b','#e0a74b','#ad6729'],light:'#fff2b0',dark:'#925522',metal:'#b98240',shine:'#fbe7a3',gem:'#74ad59'},
  carbon:{edge:'#111f30',body:['#111d2e','#607083','#263142','#131e2b'],light:'#65dfff',dark:'#1b334d',metal:'#0676c6',shine:'#cffbff',gem:'#29cdf5'},
  ocean:{edge:'#123c59',body:['#083a66','#267eaf','#0d577d','#123957'],light:'#75eced',dark:'#145d70',metal:'#c58a35',shine:'#fff0a4',gem:'#3ddce6'},
  star:{edge:'#251747',body:['#5734a8','#9358e4','#343c95','#091d55'],light:'#c8faff',dark:'#51247a',metal:'#d09a3a',shine:'#fff2a3',gem:'#de8cff'}
 };
 // v266 seam correction: the shaft and the handle share one axis even while the blank bends.
 // The short tapered ferrule masks the two illustrated cut edges; draw the handle first so its solid end cap cannot cover the shaft.
 const JOINT_ART={
  bamboo:{size:45,length:30,body:['#613513','#b67838','#f7d08a','#b27736','#583216'],rim:['#653511','#d5a060','#fff0bd','#b37737','#5d3214']},
  carbon:{size:46,length:31,body:['#122a42','#1f5985','#72c9ff','#164570','#091b30'],rim:['#0a3268','#158fdb','#b4f8ff','#1175b8','#082b59']},
  ocean:{size:46,length:33,body:['#0e3651','#1b6699','#75c5e4','#13517d','#0d2b45'],rim:['#80460c','#e9ab3b','#fff3a5','#c78623','#754311']},
  star:{size:46,length:33,body:['#2b1553','#6740a6','#c9a4ed','#6134a3','#28194d'],rim:['#75400e','#e3a23a','#fff3b1','#c9882b','#754414']}
 };
 function jointFrame(g,k){const a=JOINT_ART[k],u=g.sz/512,theta=Math.atan2(g.c1[1]-g.joint[1],g.c1[0]-g.joint[0]);return {theta,w:a.size*u,l:a.length*u,colors:a}}
 // Cache the short connector once per rod/viewport; only its rotation changes every frame.
 const JOINT_CACHE={};
 function drawJointFerrule(g,k){const {theta,w,l,colors:a}=jointFrame(g,k),ratio=2,key=Math.round(w*100)+':'+Math.round(l*100);let spr=JOINT_CACHE[k];
  if(!spr||spr.key!==key){const image=document.createElement('canvas');image.width=Math.ceil((l*1.6+4)*ratio);image.height=Math.ceil((w*1.3+4)*ratio);const q=image.getContext('2d');q.setTransform(ratio,0,0,ratio,image.width*.5,image.height*.5);q.lineJoin='round';
   const start=-l*.61,end=l*.68,back=w*.51,front=w*.37;
   const grad=stops=>{const G=q.createLinearGradient(0,-w*.55,0,w*.55);[0,.23,.43,.72,1].forEach((t,i)=>G.addColorStop(t,stops[i]));return G};
   function shape(x0,x1,r0,r1,fill,outline=true){q.beginPath();q.moveTo(x0,-r0);q.lineTo(x1,-r1);q.quadraticCurveTo(x1+l*.07,0,x1,r1);q.lineTo(x0,r0);q.quadraticCurveTo(x0-l*.045,0,x0,-r0);q.closePath();q.fillStyle=fill;q.fill();if(outline){q.strokeStyle=a.rim[0];q.lineWidth=Math.max(.45,w*.035);q.stroke()}}
   shape(start,end,back,front,grad(a.body));shape(start,start+l*.29,back*1.02,back*.96,grad(a.rim));shape(end-l*.28,end,front*1.15,front*1.03,grad(a.rim));
   spr=JOINT_CACHE[k]={key,image,width:image.width/ratio,height:image.height/ratio}
  }
  ctx.save();ctx.translate(...g.joint);ctx.rotate(theta);ctx.drawImage(spr.image,-spr.width/2,-spr.height/2,spr.width,spr.height);ctx.restore()
 }
  function drawRod(g){const {a,sz,base,ang,joint,c1,c2,tip}=g,art=ROD_ART[E.rod],rank=RODS[E.rod].r;
  const curve=t=>{const q=1-t;return [q*q*q*joint[0]+3*q*q*t*c1[0]+3*q*t*t*c2[0]+t*t*t*tip[0],q*q*q*joint[1]+3*q*q*t*c1[1]+3*q*t*t*c2[1]+t*t*t*tip[1]]};
  const unit=t=>{const p=curve(Math.max(0,t-.015)),q=curve(Math.min(1,t+.015)),x=q[0]-p[0],y=q[1]-p[1],n=Math.hypot(x,y)||1;return [x/n,y/n]};
  const width=t=>clamp(sz*(.048+rank*.006)*(1-t)+1.4,1.4,16);
  const pos=(t,offset=0,along=0)=>{const p=curve(t),[x,y]=unit(t);return [p[0]-y*offset+x*along,p[1]+x*offset+y*along]};
  const trace=(color,w,side=0,from=0,to=1)=>{ctx.beginPath();for(let i=0;i<=24;i++){const t=from+(to-from)*i/24,p=pos(t,width(t)*side);i?ctx.lineTo(...p):ctx.moveTo(...p)}ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()};
  const poly=()=>{ctx.beginPath();for(let i=0;i<=24;i++){const t=i/24,p=pos(t,width(t)*.5);i?ctx.lineTo(...p):ctx.moveTo(...p)}for(let i=24;i>=0;i--){const t=i/24;ctx.lineTo(...pos(t,-width(t)*.5))}ctx.closePath()};
  const im=I['handle-'+E.rod],c=I['crank-'+E.rod];ctx.save();ctx.translate(...base);ctx.rotate(ang);ctx.translate(-a.butt[0]*sz/512,-a.butt[1]*sz/512);if(im)ctx.drawImage(im,0,0,sz,sz);if(c){const w=sz*a.crankScale;ctx.save();ctx.translate(a.socket[0]*sz/512,a.socket[1]*sz/512);ctx.rotate(crankVisual);ctx.drawImage(c,-w/2,-w/2,w,w);ctx.restore()}ctx.restore()
  if(!drawShaftTexture(g,E.rod)){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';poly();const grad=ctx.createLinearGradient(joint[0],joint[1],tip[0],tip[1]);[0,.3,.73,1].forEach((t,i)=>grad.addColorStop(t,art.body[i]));ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle=art.edge;ctx.lineWidth=Math.max(.65,sz*.005);ctx.stroke();
  trace(art.dark,Math.max(.7,sz*.008),.27);trace(art.light,Math.max(.7,sz*.007),-.23);if(rank)trace(art.light,Math.max(.6,sz*.0045),.07,.03,.92);
  // Gold/titanium collars and double-metal guides hug the tangent at every point of the bending shaft.
  function collar(t){const w=width(t),p=curve(t),[x,y]=unit(t),length=Math.max(2,Math.min(6,w*.53));ctx.save();ctx.translate(...p);ctx.rotate(Math.atan2(y,x));ctx.fillStyle=art.edge;ctx.fillRect(-length*.63,-w*.65,length*1.26,w*1.3);ctx.fillStyle=art.metal;ctx.fillRect(-length*.5,-w*.60,length,w*1.2);ctx.fillStyle=art.shine;ctx.fillRect(-length*.4,-w*.60,Math.max(.7,length*.19),w*1.2);ctx.restore()}
  for(const t of [.08,.24,.40,.56,.72,.87]){collar(t);const p=curve(t),[x,y]=unit(t),w=width(t),v=clamp(sz*(.03+.002*rank)*(1-t)+1.8,1.6,7);
   ctx.save();ctx.translate(...p);ctx.rotate(Math.atan2(y,x));ctx.strokeStyle=art.edge;ctx.lineWidth=Math.max(1.2,v*.36);ctx.beginPath();ctx.moveTo(0,w*.35);ctx.lineTo(v*.34,w*.45+v*.32);ctx.ellipse(v*.34,w*.47+v*.54,v*.80,v*.63,0,-Math.PI*.5,Math.PI*1.5);ctx.stroke();ctx.strokeStyle=rank===0?'#d2b993':art.shine;ctx.lineWidth=Math.max(.65,v*.16);ctx.beginPath();ctx.ellipse(v*.34,w*.47+v*.54,v*.80,v*.63,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
  // Material inlays: bamboo nodes, carbon facets, sea-wave enamel, constellations.
  function diamond(t,r){const p=curve(t);ctx.save();ctx.translate(...p);ctx.rotate(Math.atan2(unit(t)[1],unit(t)[0]));ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(0,-r*.57);ctx.lineTo(-r,0);ctx.lineTo(0,r*.57);ctx.closePath();ctx.fillStyle=art.shine;ctx.fill();ctx.strokeStyle=art.edge;ctx.lineWidth=.6;ctx.stroke();ctx.restore()}
  if(rank===0){for(const t of [.16,.32,.48,.64,.80]){ctx.strokeStyle=art.dark;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(...pos(t,-width(t)*.45));ctx.lineTo(...pos(t,width(t)*.45));ctx.stroke()}}
  else if(rank===1){for(let i=0;i<8;i++){const t=.11+i*.09;ctx.strokeStyle='#8bb3bf';ctx.globalAlpha=.40;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(...pos(t,-width(t)*.34));ctx.lineTo(...pos(t+.018,width(t)*.34));ctx.stroke()}ctx.globalAlpha=1}
  else if(rank===2){for(const t of [.16,.32,.48,.64,.80]){const p=curve(t),[x,y]=unit(t),v=clamp(width(t)*.66,1.7,5);ctx.save();ctx.translate(...p);ctx.rotate(Math.atan2(y,x));ctx.beginPath();ctx.moveTo(-v*1.3,0);ctx.bezierCurveTo(-v*.5,-v,v*.5,v,v*1.3,0);ctx.strokeStyle=art.gem;ctx.lineWidth=1.2;ctx.stroke();ctx.restore();diamond(t+.045,v*.7)}}
  else {for(const t of [.15,.32,.48,.64,.80]){const p=curve(t),v=clamp(width(t)*.68,2,5.8);ctx.fillStyle=art.gem;starShape(p[0],p[1],v);ctx.fillStyle=art.shine;starShape(p[0],p[1],v*.64);diamond(t+.055,Math.max(1.7,v*.48))}}
  // Decorative tip is still the actual line guide; no offset to the fishing-line anchor.
  const rad=clamp(sz*.036+1.6,4,9),tt=unit(1);ctx.save();ctx.translate(...tip);ctx.rotate(Math.atan2(tt[1],tt[0]));ctx.strokeStyle=art.shine;ctx.fillStyle=art.gem;ctx.lineWidth=1.5;
  if(rank===3){ctx.save();ctx.shadowColor='#e1a8ff';ctx.shadowBlur=5;ctx.fillStyle='#b95fff';starShape(0,0,rad);ctx.shadowBlur=0;ctx.fillStyle='#ffd263';starShape(0,0,rad*.76);ctx.restore();ctx.fillStyle='#7444ce';ctx.beginPath();ctx.arc(0,0,rad*.27,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff7a8'}
  else if(rank===2){ctx.beginPath();ctx.moveTo(-rad*.5,-rad*.78);ctx.quadraticCurveTo(rad*.6,0,-rad*.5,rad*.78);ctx.stroke();ctx.beginPath();ctx.moveTo(-rad*.5,0);ctx.lineTo(rad*.63,0);ctx.stroke();ctx.fillStyle=art.gem;ctx.beginPath();ctx.arc(0,0,rad*.35,0,Math.PI*2);ctx.fill()}
  else if(rank===1){ctx.beginPath();ctx.ellipse(0,0,rad*.68,rad*.48,0,0,Math.PI*2);ctx.stroke()}
  else{ctx.beginPath();ctx.ellipse(0,0,rad*.55,rad*.43,0,0,Math.PI*2);ctx.stroke()}
  ctx.restore();ctx.restore();}
  drawJointFerrule(g,E.rod)}
function starShape(x,y,r){ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.43:r,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.fill()}
const JUDGE_STYLE={'完美！':{fs:46,top:'#fff69a',bottom:'#ff971b'},'很棒！':{fs:38,top:'#ff8aca',bottom:'#b253dd'},'不錯！':{fs:38,top:'#8deaff',bottom:'#258eea'},'失誤':{fs:30,top:'#ebeff4',bottom:'#8c98a8'}};
function drawJudgment(x,y){if(E.phase==='result'&&E.rank===4&&E.notice.includes('神話魚掙脫'))return;const j=E.judgment;if(!j||!['reel','land','result'].includes(E.phase))return;const t=E.age-j.at;if(t<0||t>.82)return;const perfect=j.kind==='完美！',good=j.gain>0,style=JUDGE_STYLE[j.kind],fs=style.fs,scale=rm?1:t<.12?1.5-.5*t/.12:1,fade=clamp((t-.47)/.35,0,1),dy=rm?0:20*fade,tx=clamp(x,Math.min(W*.5,fs*2),W-Math.min(W*.5,fs*2))+(good||rm?0:Math.sin(t*40)*4),ty=clamp(y-H*.08-dy,fs*.9,H*.75);ctx.save();ctx.translate(tx,ty);ctx.scale(scale,scale);ctx.globalAlpha=1-fade;ctx.font='900 '+fs+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';const grad=ctx.createLinearGradient(0,-fs*.55,0,fs*.55);grad.addColorStop(0,style.top);grad.addColorStop(1,style.bottom);const paint=(txt,x,y)=>{ctx.strokeStyle='#173143';ctx.lineWidth=10;ctx.strokeText(txt,x,y);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.strokeText(txt,x,y);ctx.fillStyle=grad;ctx.fillText(txt,x,y)};paint(j.kind,0,0);if(j.streak>1){const combo=24*Math.min(1.3,1+(j.streak-2)*.045);ctx.font='900 '+combo+'px sans-serif';paint('×'+j.streak,0,fs*.86)}if(perfect&&!rm){ctx.fillStyle='#ffe98c';for(let i=0;i<7;i++){const a=i*.898+t*1.5,r=fs*(1.25+t*.7);starShape(Math.cos(a)*r,Math.sin(a)*r*.6,7*(1-t*.45))}}ctx.restore()}
function winterTrim(){
 if(!E.winter)return;
 const h=Math.min(29,H*.052,W*.06);
 if(I['xm-garland'])ctx.drawImage(I['xm-garland'],0,0,W,h);
 if(I['xm-bow'])ctx.drawImage(I['xm-bow'],W*.5-h,0,2*h,h);
 if(rm||call('gamePowerSave'))return;
 ctx.save();ctx.fillStyle='rgba(255,255,255,.78)';
 for(let i=0;i<24;i++){
  const x=((i*.618)%1)*W+8*Math.sin(E.age+i),y=((i*.374+E.age*(.055+.008*(i%4)))%1)*H*.77;
  ctx.beginPath();ctx.arc(x,y,.8+i%3*.45,0,Math.PI*2);ctx.fill();
 }ctx.restore()
}
function draw(){if(!E||screen!=='play')return;if(!sceneReady)buildScene();ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);ctx.save();const sf=sampleShake();if(sf.x||sf.y||sf.scale!==1){ctx.translate(W/2+sf.x,H/2+sf.y);ctx.scale(sf.scale,sf.scale);ctx.translate(-W/2,-H/2)}ctx.drawImage(cache,0,0,W,H);winterTrim();waterEffects(E.age);drawPeerFishing();
 const phase=E.phase,t=E.elapsed,sx=E.distance??.55,rod=rodGeometry(),fsize=clamp(H*(.11-.048*sx),22,58);let fx=W*(.47-.13*sx),fy=H*(.71-.23*sx);
 if(phase==='cast'){const p=clamp(t/E.castSec,0,1);fx=rod.tip[0]+(fx-rod.tip[0])*p;fy=rod.tip[1]+(fy-rod.tip[1])*p-(rm?0:Math.sin(Math.PI*p)*H*.25)}
 else if(phase==='pull'||phase==='surge'||phase==='reel'){fx+=W*.19*E.progress-(phase==='surge'?W*.07*Math.sin(Math.PI*clamp(t/CFG.pull.surgeSec,0,1)):0)-(phase==='pull'&&E.age>=E.struggleAt&&E.age-E.struggleAt<CFG.pull.struggleSec?W*.12*Math.sin(Math.PI*(E.age-E.struggleAt)/CFG.pull.struggleSec):0)+Math.sin(E.age*15)*W*(E.judgment?.gain===0&&E.age-E.judgment.at<.3?.035:.009);fy+=H*.20*E.progress+Math.sin(E.age*17)*H*.005}
 else if(phase==='land'){fx+=W*.19;fy+=H*.20}else if(phase==='bite')fy+=H*Math.min(.076,t*.4);else if(phase==='nibble')fy+=Math.sin(t*45)*H*.012;else fy+=Math.sin(E.age*4)*H*.003;
 if(['cast','wait','nibble','bite','pull','surge','reel','land','result'].includes(phase)){const l=phase==='land'?clamp(t/CFG.landSec,0,1):0,lineX=fx+(W*.5-fx)*l,lineY=fy+(H*.4-fy)*l-(rm?0:Math.sin(Math.PI*l)*H*.21);ctx.beginPath();ctx.moveTo(...rod.tip);ctx.quadraticCurveTo((rod.tip[0]+lineX)/2,(rod.tip[1]+lineY)/2+(['pull','surge','reel'].includes(phase)?Math.sin(E.age*24)*(E.judgment?.gain===0&&E.age-E.judgment.at<.3?4:1):H*.07),lineX,lineY);ctx.strokeStyle=phase==='reel'&&E.judgment?.gain===0&&E.age-E.judgment.at<.3?'#fff2bd':'#fffbe4e8';ctx.lineWidth=1.5;ctx.stroke();
 if(I.float&&phase!=='land'){ctx.save();if(phase==='bite'){ctx.globalAlpha=Math.max(0,1-t*8);ctx.beginPath();ctx.rect(fx-fsize/2,fy-fsize*.65,fsize,fsize*.30);ctx.clip()}ctx.drawImage(I.float,fx-fsize/2,fy-fsize*.69,fsize,fsize);ctx.restore()}
 if(phase==='cast'){ctx.strokeStyle='#f2e8ce';ctx.beginPath();ctx.arc(fx,fy+fsize*.31,4,0,Math.PI*1.5);ctx.stroke()}
 if(['pull','surge','reel'].includes(phase)){const im=silhouettes[E.rank===4?'w-legend-'+spot:E.hooked?.f];if(im){const sz=clamp(W*.25,65,155);swimShadow(im,'hooked',fx,fy+sz*.13,sz,.70,1)}ripple(fx,fy,(E.age*1.7)%1,1.2);}
 if(phase==='result'&&E.hooked&&!E.hooked.junk&&E.rank!==4&&t<1.3){const im=silhouettes[E.hooked.f];if(im){const w=clamp(W*.20,45,110);ctx.save();ctx.translate(fx-t*W*.24,fy+w*.15+t*H*.07);ctx.scale(-1,1);ctx.globalAlpha=.5*(1-t/1.3);ctx.drawImage(im,-w/2,-w/2,w,w);ctx.restore()}}
 if(E.splashAt!=null){const e=E.age-E.splashAt;ripple(fx,fy,e,phase==='bite'?1.6:.9);splash(fx,fy,e,clamp(W*(phase==='bite'?.42:.23),48,200))}
 }
 if(E.phase==='land'&&E.lastCatch){const im=I[fishKey(E.lastCatch.f)],p=clamp(t/CFG.landSec,0,1),x=fx+(W*.5-fx)*p,y=fy+(H*.40-fy)*p-(rm?0:Math.sin(Math.PI*p)*H*.21),sz=clamp(W*(.13+.60*p),38,Math.min(360,H*.65));splash(fx,fy,t,clamp(W*.4,80,175));if(im){ctx.save();ctx.translate(x,y);ctx.rotate(rm?0:Math.sin(p*Math.PI)*.85*(1-p));ctx.drawImage(im,-sz/2,-sz/2,sz,sz);ctx.restore()}}
 const pet=I.myPet,petSize=clamp(Math.min(W*.30,H*.27),65,155),py=H-petSize*.98-(rm?0:Math.sin(E.age*2.4)*2),px=W*.025;if(pet)ctx.drawImage(pet,px,py,petSize,petSize);
 const mood=phase==='nibble'?'q':phase==='bite'?'ex':phase==='reel'&&E.judgment?.gain===0&&E.age-E.judgment.at<.6?'sweat':phase==='land'||phase==='reveal'||phase==='trash'?'happy':phase==='result'?E.notice.includes('太早')?'sweat':'sad':null,emo=mood&&I['emote-'+mood];if(emo)ctx.drawImage(emo,px+petSize*.60,py-petSize*.25,petSize*.47,petSize*.47);
 if(['pull','surge','reel','land'].includes(phase))crankVisual+=(E.crank-crankVisual)*.55;else if(phase!=='reel')crankVisual=E.crank;drawRod(rod);drawJudgment(fx,fy);ctx.restore();drawPeerLabels()}
canvas.addEventListener('click',ev=>{const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.x)*W/r.width,y=(ev.clientY-r.y)*H/r.height,row=peerLayout.find(p=>x>=p.label.x&&x<=p.label.x+p.label.w&&y>=p.label.y&&y<=p.label.y+p.label.h);if(!row)return;const f=FISH[row.peer.fz?.f];setText('peerDetail',row.peer.seat+' 號・本週最大魚：'+(f?f.n+' '+row.peer.fz.z+' 公分':'尚無紀錄'));$('peerDetail').hidden=false;clearTimeout(canvas.detailTimer);canvas.detailTimer=setTimeout(()=>$('peerDetail').hidden=true,3000)});
const setText=(id,v)=>{const el=$(id),s=String(v);if(el.textContent!==s)el.textContent=s},setHidden=(id,v)=>{const el=$(id);if(el.hidden!==v)el.hidden=v};
function update(fromPointer=false){if(!E||screen!=='play')return;const offered=$('xe-fish-chest');if(offered)offered.hidden=E.paused||!['idle','result'].includes(E.phase);const phase=E.phase,t=Math.ceil(E.remaining);setText('clock',Math.floor(t/60)+':'+String(t%60).padStart(2,'0'));$('timeRing').style.setProperty('--remaining',(E.remaining/CFG.duration*100)+'%');shownScore=rm?scoreTarget:Math.round(scoreFrom+(scoreTarget-scoreFrom)*clamp((E.age-scoreAt)/.48,0,1));setText('score',shownScore);setText('basketCount',E.basket);const pity=pityStatus(E.fp);setText('pityHUD',pity.ready?'保底就緒・遠拋深水':'神話保底 還差 '+pity.left+' 條');$('pityHUD').classList.toggle('ready',pity.ready);
 let mode='wait',label='等待上鉤',icon='wait',note=E.notice;if(phase==='idle'||phase==='charge'){mode='cast';icon='cast';label=phase==='charge'?'放開拋竿':'按住拋竿';if(phase==='charge'){const d=Math.min(1,E.charge*(1+RODS[E.rod].d));note='蓄力 '+Math.round(E.charge*100)+'%・'+(d<CFG.near?'淺水':d<CFG.mid?'中水':'深水')}}
 else if(phase==='bite'){mode='bite';label='拉！';icon='pull'}else if(phase==='pull'){mode='pull';label='拉！';icon='pull';note=E.age-E.struggleAt<CFG.pull.struggleSec?'力氣好大！繼續拉！':'用力拉！ '+E.tugCount+'／'+E.tugNeed}else if(phase==='surge'){mode='surge';label='撐住！';icon='pull'}else if(phase==='reel'){mode='reel';label='抓時機！';icon='pull'}else if(phase==='result'){label='再試一次';mode='cast';icon='cast'}
 if(E.checkpointWarn&&['idle','result'].includes(phase)){label='重試存檔';note='漁獲尚未確認存檔，請按重試存檔，不要關閉網頁。'}
 if($('action').dataset.mode!==mode)$('action').dataset.mode=mode;if($('action').getAttribute('aria-label')!==label)$('action').setAttribute('aria-label',label);const disabled=String(['wait','cast','surge','land','trash','reveal'].includes(phase));if($('action').getAttribute('aria-disabled')!==disabled)$('action').setAttribute('aria-disabled',disabled);if($('actionIcon').dataset.icon!==icon){$('actionIcon').src='img/fish/btn-'+icon+'.webp';$('actionIcon').dataset.icon=icon}setText('actionLabel',label);$('actionWrap').style.setProperty('--charge',(phase==='charge'?E.charge*100:0)+'%');setText('phaseNote',note);$('phaseNote').classList.toggle('urgent',phase==='bite'||phase==='pull'||phase==='surge');$('phaseNote').dataset.phase=phase;$('phaseNote').dataset.rank=E.rank??0;$('phaseNote').classList.toggle('rareStruggle',phase==='pull'&&E.age-E.struggleAt<CFG.pull.struggleSec);const banner=$('surgeBanner');const mythEsc=phase==='result'&&E.rank===4&&E.notice.includes('神話魚掙脫');setHidden('surgeBanner',phase!=='surge'&&!mythEsc);if(mythEsc){banner.dataset.rank=4;setText('surgeWords',E.notice)}if(phase==='surge'){banner.dataset.rank=E.rank;setText('surgeWords',surgeText(E.rank));setText('phaseNote','撐住！')}$('action').closest('.play').classList.toggle('landFlash',phase==='land'&&E.challenge&&E.elapsed>=CFG.landSec-CFG.pull.flashSec);
 setHidden('bitebar',phase!=='bite'&&phase!=='pull');if(phase==='bite'||phase==='pull')$('biteFill').style.width=100*clamp(1-E.elapsed/(phase==='bite'?assists(E.rod,E.guard,E.rank).bite:E.pullLimit),0,1)+'%';setHidden('rhythmArea',phase!=='reel');if(phase==='reel'){const w=E.zoneWidth,p=E.reel.perfect;$('targetZone').style.left=(E.zoneCenter-w/2)*100+'%';$('targetZone').style.width=w*100+'%';$('perfectZone').style.left=(E.zoneCenter-w*p/2)*100+'%';$('perfectZone').style.width=w*p*100+'%';$('rhythmPointer').style.left=E.pointer*100+'%';setText('missCount',E.tutorialLeft?'教學 '+(2-E.tutorialLeft)+'/2':'失誤 '+E.misses+'/'+E.reel.miss);setText('rhythmHint',E.tutorialLeft?'☞ 浮標進到黃色區時按！':'黃色區漸縮・中央最亮＝完美');$('reelWater').style.height=E.progress*100+'%';markTutorial()}else $('reelWater').style.height=['pull','surge','land','reveal'].includes(phase)?E.progress*100+'%':'0%';$('actionWrap').classList.toggle('judgeFull',phase==='land');if(!$('peerToast').hidden&&E.age>+($('peerToast').dataset.until||0))$('peerToast').hidden=true;

 if(phase!==lastPhase){if(phase==='cast'){shadowTrack.delete('hooked');effect('cast');peerIdleAt=Infinity}if(phase==='wait'&&lastPhase==='cast')effect('splash');if(phase==='wait'&&!Number.isFinite(peerIdleAt))peerIdleAt=E.age+4+Math.random()*4;if(phase==='reel'){peers.forEach(p=>peerReaction[p.seat]=E.age+1.5)}if(phase==='surge'){effect('tug');haptic('struggle');peers.forEach(p=>peerReaction[p.seat]=E.age+1.5)}if(phase==='nibble')effect('nibble');if(phase==='bite'){shadowTrack.delete('hooked');effect('bite');haptic('bite')}if(phase==='result'&&(E.notice.includes('魚跑掉')||E.notice.includes('魚溜走')||E.notice.includes('神話魚掙脫'))){effect('snap');haptic('escape')}if(phase==='land'){effect('land');haptic('land');if(E.lastCatch&&!E.lastCatch.junk&&E.lastCatch.rarity>=1)peers.forEach(p=>peerReaction[p.seat]=E.age+1.5)}if(phase==='trash')advanceScore();if(phase==='reveal'){effect('win'+Math.min(3,E.lastCatch.rarity));if(E.cardBig)haptic('celebrate');else haptic('cancel')}lastPhase=phase}
 if(phase==='wait'&&peers.length&&E.age>=peerIdleAt){const p=peers[Math.floor(Math.random()*peers.length)];peerIdleReaction[p.seat]={until:E.age+1.2,mood:Math.random()<.5?'q':'sweat'};peerIdleAt=E.age+4+Math.random()*4}
 if(E.tugSerial!==lastTugSerial){lastTugSerial=E.tugSerial;effect('tug');if(E.longPull&&E.tugCount===CFG.pull.struggleTap&&E.struggleAt===E.tugAt)haptic('struggle');haptic('pull',fromPointer);const wrap=$('actionWrap');wrap.classList.remove('waterRise','waterMiss','judgeFlash','judgePerfect');void wrap.offsetWidth;wrap.classList.add('waterRise','judgeFlash')}
 if(E.judgment&&E.judgeSerial!==lastJudgment){lastJudgment=E.judgeSerial;haptic({'完美！':'perfect','很棒！':'great','不錯！':'good','失誤':'miss'}[E.judgment.kind],fromPointer);if(E.judgment.gain){effect('pull',E.judgment.streak);const wrap=$('actionWrap'),play=$('action').closest('.play');wrap.classList.remove('judgeFlash','judgePerfect','waterRise','waterMiss');play.classList.remove('perfectEdge');void wrap.offsetWidth;wrap.classList.add('judgeFlash','waterRise');if(E.judgment.kind==='完美！'){wrap.classList.add('judgePerfect');play.classList.add('perfectEdge')}}else{effect('snap');const wrap=$('actionWrap');wrap.classList.remove('judgeFlash','judgePerfect','waterRise','waterMiss');void wrap.offsetWidth;wrap.classList.add('waterMiss')}}
 if(phase==='reveal'&&E.lastCatch){const x=E.lastCatch;if(revealed!==x){revealed=x;const old=best[x.f]||0,isNew=!old,record=!isNew&&x.z>old;best[x.f]=Math.max(old,x.z);$('catchCard').dataset.rank=x.rarity;$('catchCard').dataset.size=E.cardBig?'big':'small';setText('catchTitle',isSeasonFish(x.f)?'釣到聖誕限定魚！':x.rarity===4?'神話降臨！':E.cardBig?'釣到了！':'恭喜獲得');setText('confirmLabel',E.cardBig?'放進魚簍':'收下');$('confetti').innerHTML=E.cardBig&&!rm?Array.from({length:18},(_,i)=>'<i style="--x:'+(i*37%100)+'%;--delay:'+(i%6*.09)+'s;--color:'+['#f9d75c','#ff8ac2','#7cf2dc','#ab9dff'][i%4]+'"></i>').join(''):'';$('caughtArt').src='img/fish/'+fishKey(x.f)+'.webp';$('caughtArt').alt=FISH[x.f].n;$('caughtName').textContent=FISH[x.f].n;const skill=guardInfo(x.rarity);setText('caughtSkill',skill?'守護技能｜'+skill.name+'：'+skill.text:'');$('caughtStats').innerHTML=ic('rarity-'+RICON[x.rarity])+' '+(isSeasonFish(x.f)?'聖誕限定':RAR[x.rarity])+' <strong>'+x.z+' 公分</strong> <b>+'+x.score+' 分</b>';$('stamp').hidden=!isNew&&!record;$('stamp').classList.toggle('record',record);if(isNew||record){$('stampArt').src='img/fish/stamp-'+(isNew?'new':'record')+'.webp';$('stampText').textContent=isNew?'NEW':'新紀錄！'}setText('caughtExtra',E.checkpointWarn?'漁獲尚未確認存檔，請先不要關閉網頁。':isNew?'解鎖釣魚圖鑑':record?'刷新個人最大紀錄！':'');setText('catchBanner',record?'刷新個人紀錄！':isNew?'新魚種！':'');setHidden('catchBanner',!record&&!isNew);const same=classRecords.filter(p=>p.fz?.f===x.f&&x.rarity<4),beaten=same.filter(p=>+p.fz.z<x.z).length;setText('classCompare','這條魚比本週 '+beaten+' 位同學的最大魚還大！');setHidden('classCompare',!E.cardBig||!same.length);setHidden('perfectReelMark',!E.cardBig||!E.perfectReel||x.rarity===4)}
 setText('confirmLabel',E.checkpointWarn?'重試存檔':E.cardBig?'放進魚簍':'收下');setText('caughtExtra',E.checkpointWarn?'漁獲尚未確認存檔：'+E.checkpointError+'。請不要關閉網頁。':$('stamp').hidden?'漁獲已記錄':$('stampText').textContent==='NEW'?'已解鎖釣魚圖鑑':'已刷新個人最大紀錄！');
 setHidden('reveal',false);setHidden('basketConfirm',E.elapsed<E.revealLock)
 }else{setHidden('reveal',true);revealed=null}
 if(phase==='trash'&&E.lastCatch){if($('catchNote').dataset.key!==String(E.catches.length)){reportFishEggs();$('catchNote').innerHTML=fishArt(E.lastCatch.f)+'<b>'+esc(E.notice)+'</b>';$('catchNote').dataset.key=String(E.catches.length)}setHidden('catchNote',false)}else setHidden('catchNote',true);
 markTutorial();if(phase==='done')settleScreen()
}
function stop(){haptic('cancel');if(raf)cancelAnimationFrame(raf);raf=0;last=0;lastDraw=0}
function loop(t){raf=0;if(screen!=='play'||!E||E.paused||document.hidden)return;if(!last)last=t;if(t-lastDraw>=1000/30-1){const dt=Math.max(0,(t-last)/1000);last=t;lastDraw=t;if(!(E.checkpointWarn&&['idle','result'].includes(E.phase)))E.advance(dt);frames++;update();draw()}if(screen==='play'&&!E.paused)raf=requestAnimationFrame(loop)}
function startLoop(){stop();raf=requestAnimationFrame(loop)}
function pause(){if(screen!=='play'||!E||E.phase==='done')return;E.pause();const chest=$('xe-fish-chest');if(chest)chest.hidden=true;stop();syncHapticSettings();$('pauseVeil').hidden=false;if(!document.hidden)draw()}
function resume(){if(!E||screen!=='play')return;$('pauseVeil').hidden=true;E.resume();startLoop()}
const reportFishEggs=()=>{if(session&&E)call('fishEggs',session.id,E.catches.map(x=>({f:x.f,zr:x.zr,z:x.z,rhythmPerfect:x.rhythmPerfect===true})),window)};
$('basketConfirm').onclick=()=>{if(!E||E.phase!=='reveal'||E.elapsed<E.revealLock)return;const x=E.lastCatch,a=$('caughtArt').getBoundingClientRect(),b=$('basketHUD').getBoundingClientRect();if(!reportCheckpoint(E)){update();return}if(!E.confirmCatch())return;if(!x.junk&&x.rarity>=1)peers.forEach(p=>peerReaction[p.seat]=E.age+1.5);advanceScore();const basket=$('basketHUD');basket.classList.remove('confirmPop');void basket.offsetWidth;basket.classList.add('confirmPop');if(!rm){const f=document.createElement('img');f.src='img/fish/'+fishKey(x.f)+'.webp';f.className='flightIcon';f.style.left=(a.x+a.width/2-42)+'px';f.style.top=(a.y+a.height/2-42)+'px';node.append(f);requestAnimationFrame(()=>{f.style.transform='translate('+Math.round(b.x+b.width/2-a.x-a.width/2)+'px,'+Math.round(b.y+b.height/2-a.y-a.height/2)+'px) scale(.25)';f.style.opacity='0'});setTimeout(()=>f.remove(),500)}update();draw();reportFishEggs()};
$('exitPlay').onclick=()=>call('fishExit',window);
function settleScreen(){show('settle');$('settlePolicy').textContent=exitSellAll?'提前離開：全部漁獲出售，不使用今天的帶回額度（神話魚仍會帶回）。垃圾只計分。':'正常結束：返回平台也會自動結算；已勾選魚帶回，沒勾選時自動帶回最好的魚（新魚優先），其他出售。每天最多帶回 3 條魚；神話魚一定帶回，不占每日額度；垃圾只計分。真實世界的外來種不可隨意放流。';$('pauseVeil').hidden=true;info=getInfo();keep=new Set();settled=false;$('settleNotice').textContent='';renderSettle()}
function renderSettle(){const biggest=E.catches.filter(x=>!x.junk).reduce((a,b)=>!a||b.z>a.z?b:a,null);$('bigCatch').hidden=!biggest;if(biggest)$('bigCatch').innerHTML=fishArt(biggest.f)+'<div><small>本場最大的魚</small><br><b>'+esc(FISH[biggest.f].n)+'・'+biggest.z+' 公分</b></div>';const limit=exitSellAll?0:info.keep,myth=x=>!x.junk&&FISH[x.f]?.r===4;const sold=E.catches.reduce((n,x,i)=>n+(!x.junk&&!myth(x)&&!keep.has(i)?value(x):0),0);$('settleTop').innerHTML=exitSellAll?ic('fish-market')+' 提前離開：全部出售，不占用帶回額度':ic('nav-aqua')+' 選擇帶回 '+keep.size+'/'+limit+' 條；其餘賣給魚市場';
 const rows=[[],[],[]];E.catches.forEach((x,i)=>{const group=x.junk?2:keep.has(i)||myth(x)?0:1;rows[group].push('<label class="catchRow" data-rank="'+(x.rarity??0)+'">'+fishArt(x.f)+'<span><b>'+esc(x.junk?JNAME[x.f]:FISH[x.f].n)+'</b><small>'+(!x.junk?(isSeasonFish(x.f)?'聖誕限定':RAR[x.rarity])+'・'+x.z+' 公分':'垃圾・只給分數')+'｜'+x.score+' 分</small>'+(!x.junk?'<small class="fishSkillRow">'+esc(guardInfo(x.rarity).name+'：'+guardInfo(x.rarity).text)+'</small>':'')+'</span>'+(myth(x)?'<input type="checkbox" checked disabled aria-label="神話魚一定帶回"><em>帶回・不占額度</em>':!x.junk&&!exitSellAll?'<input type="checkbox" aria-label="帶回 '+esc(FISH[x.f].n)+'" data-i="'+i+'" '+(keep.has(i)?'checked':keep.size>=limit?'disabled':'')+'><em>'+(keep.has(i)?'帶回':'出售 '+value(x))+'</em>':!x.junk?'<em>出售 '+value(x)+'</em>':'')+'</label>')});
 $('catchList').innerHTML=['帶回水族箱','賣給魚市場','清理的垃圾'].map((n,i)=>exitSellAll&&i===0&&!rows[0].length?'':'<h3>'+ic(['nav-aqua','fish-market','ic-water-drop'][i])+' '+n+'</h3>'+(rows[i].join('')||'<p class="hint">'+(i===0?'在下方勾選想帶回的魚。':'這一區沒有漁獲。')+'</p>')).join('');
 $('catchList').querySelectorAll('input[data-i]').forEach(b=>b.onchange=()=>{if(exitSellAll)return;const i=+b.dataset.i;if(b.checked&&keep.size<limit)keep.add(i);else keep.delete(i);renderSettle()});$('total').innerHTML='本場總分 <b>'+E.score+'</b>　'+ic('rw-coin')+' 預計賣魚 '+Math.min(Math.max(0,CFG.marketMax-info.market),sold)+' 金幣';$('fullMarket').textContent=info.market>=CFG.marketMax?'今天魚市場的收購金額已經滿了，明天再來':sold>CFG.marketMax-info.market?'超過今天上限的部分仍收購，不再給金幣':''
}
let settleFlight=null;
function finish(automatic=false){
 if(settled)return Promise.resolve(true);
 if(settleFlight)return settleFlight;
 if(busy||!session||!E)return Promise.resolve(false);
 busy=true;$('finish').disabled=true;
 for(const input of $('catchList').querySelectorAll('input'))input.disabled=true;
 const result={id:session.id,catches:rawFish(E),fmiss:E.fmiss,keep:exitSellAll?[]:[...keep],autoExit:automatic===true,earlyExit:exitSellAll};
 settleFlight=(async()=>{
  try{
   const r=await call('fishCatch',result,window);
   if(!r?.ok){$('settleNotice').textContent=r?.error||'暫時無法結算，請再試一次';return false}
   settled=true;
   $('settleNotice').textContent='已帶回 '+r.kept+' 條；'+(r.pending?'魚市場收入待連線後入帳（請在隔天結束前同步）':'賣魚得到 '+r.coins+' 金幣')+'。本場 '+r.score+' 分';
   if(!r.pending&&r.coins<r.sold)$('fullMarket').textContent='今天魚市場的收購金額已經滿了，明天再來';
   $('finish').hidden=true;$('doneBack').hidden=false;sound('win');return true;
  }catch(e){$('settleNotice').textContent='暫時無法結算，請再試一次';return false}
  finally{busy=false;$('finish').disabled=false;settleFlight=null;if(!settled)renderSettle()}
 })();
 return settleFlight
}
// Every exit (the platform button, browser Back, or the in-game button) uses this same settlement.
root.fishBeforeClose=async function(){
 if(!session||settled)return true;
 if(settleFlight)return settleFlight;
 if(busy||!E)return false;
 if(screen!=='settle'){
  if(E.remaining>0){if(!confirm('提前離開會把這場釣到的魚全部賣給魚市場（依今日金幣上限），不會使用帶回水族箱的額度。確定離開嗎？'))return false;
   if(!reportCheckpoint(E,true)){ $('phaseNote').textContent='漁獲暫時無法存檔，請稍後再試。';return false }exitSellAll=true;}
  E.finish();settleScreen();
 }
 return finish(true)
};
async function board(){show('board');$('boards').textContent='讀取中…';const v=await call('fishBoard');if(screen!=='board')return;if(!v){$('boards').textContent='暫時無法讀取排行榜';return}const row=(x,i,fish)=>'<div class="boardRow"><b>'+String(1+(fish?v.big.filter(y=>position(y.fz.f,y.fz.zr)>position(x.fz.f,x.fz.zr)).length:v.score.filter(y=>y.fs>x.fs).length))+'</b><span>'+esc(x.seat)+' 號</span>'+art('rod-'+(fish?x.fz.r:x.fr))+(fish?fishArt(x.fz.f)+' '+esc(FISH[x.fz.f]?.n)+' '+x.fz.z+' 公分':'<strong>'+x.fs+' 分</strong>')+'</div>';$('boards').innerHTML='<h3>本週最高一場總分</h3>'+ (v.score.map((x,i)=>row(x,i,false)).join('')||'還沒有紀錄')+'<h3>本週最大的魚</h3>'+(v.big.filter(x=>FISH[x.fz?.f]?.r<4).map((x,i)=>row(x,i,true)).join('')||'還沒有紀錄')+'<h3>神話魚發現者</h3>'+((v.myth||[]).map(x=>'<div class="boardRow"><span>'+esc(x.seat)+' 號</span><strong>'+esc(FISH[x.f]?.n||'')+'</strong></div>').join('')||'還沒有人發現')}
function help(){ $('help').hidden=false }
$('oddsBtn').onclick=showOdds;$('oddsBack').onclick=()=>shop(shopMode);$('oddsGuard').onchange=renderOdds;$('oddsMode').querySelectorAll('button').forEach(b=>b.onclick=()=>{oddsWeekly=b.dataset.week==='1';renderOdds()});
$('rodConfirmNo').onclick=closeRodConfirm;$('rodConfirmYes').onclick=buyConfirmedRod;$('rodConfirm').onclick=e=>{if(e.target===$('rodConfirm'))closeRodConfirm()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('rodConfirm').hidden){e.preventDefault();closeRodConfirm()}});
$('helpClose').onclick=()=>{$('help').hidden=true};$('helpBtn').onclick=help;$('shopsBtn').onclick=()=>shop();$('ownBtn').onclick=()=>shop('own');$('shopBack').onclick=menu;$('boardBtn').onclick=board;$('boardBack').onclick=menu;$('chooseBack').onclick=menu;$('start').onclick=start;$('pause').onclick=pause;$('resume').onclick=resume;$('finish').onclick=finish;$('doneBack').onclick=()=>{$('finish').hidden=false;$('doneBack').hidden=true;session=null;E=null;menu()};
const action=$('action');syncHapticSettings();$('hapticSetting').onchange=e=>saveHapticSetting('v',e.target.checked);$('shakeSetting').onchange=e=>saveHapticSetting('s',e.target.checked);$('hapticTap').querySelector('input').addEventListener('focus',e=>e.target.blur());
action.onpointerdown=e=>{e.preventDefault();if(!e.isPrimary||screen!=='play'||!E)return;if(E.checkpointWarn&&['idle','result'].includes(E.phase)){reportCheckpoint(E);update(true);draw();return}try{action.setPointerCapture?.(e.pointerId)}catch(_){};E.press();update(true);draw()};
function releaseCast(e){e.preventDefault();if(E?.phase==='charge'){const latest=getInfo();if(Number.isSafeInteger(latest.fp)&&latest.fp>=0)E.fp=clamp(latest.fp,0,CFG.pity)}const casting=E?.phase==='charge';E?.release();if(casting&&E?.phase==='cast')xmasFishChest();if(E&&screen==='play'){update();draw()}}
action.addEventListener('pointerup',releaseCast);
for(const k of ['pointercancel','lostpointercapture'])action.addEventListener(k,()=>{if(!E)return;E.held=false;if(E.phase==='charge'){E.phase='idle';E.notice='按住蓄力，放開拋竿'}if(screen==='play')update()});
document.addEventListener('keydown',e=>{if(screen!=='play'||e.repeat||e.code!=='Space'||!$('reveal').hidden||document.activeElement!==action&&['BUTTON','INPUT'].includes(document.activeElement?.tagName))return;e.preventDefault();E?.press();update()});document.addEventListener('keyup',e=>{if(screen!=='play'||e.code!=='Space')return;releaseCast(e)});
document.addEventListener('study-pause',()=>{pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',()=>{stop();E?.pause()});window.addEventListener('resize',resize);
root.fishDebug=()=>({screen,phase:E?.phase,remaining:E?.remaining,frames,engine:E,peers:peers.map(x=>x.seat),sceneReady,crankVisual,peerLabels:peerLayout.map(r=>({seat:r.peer.seat,label:r.label,pet:r.pet,lines:r.lines,font:r.font})),peerPaths:peerSweep,peerReaction:{...peerReaction},peerIdleReaction:{...peerIdleReaction},peerIdleAt,scoreTarget,shownScore,classRecords:classRecords.length,judgeStyle:JUDGE_STYLE,shadowFacing:[...shadowTrack].map(([id,v])=>({id,...v})),haptic:{config:HAPTIC,enabled:hapticOn,shakeEnabled:shakeOn,last:lastHaptic,shake:shakeEffect?{kind:shakeEffect.kind,at:shakeEffect.at,px:shakeEffect.h.px,ms:shakeEffect.h.ms,zoom:shakeEffect.h.zoom||0}:null,frame:{...shakeFrame}}});
function xmasFishChest(){
 if(!session||$('xe-fish-chest')||!call('xmasFish',session.id,window))return;
 const b=document.createElement('button');b.id='xe-fish-chest';b.type='button';b.className='xe-target xe-fish-chest';b.hidden=true;b.setAttribute('aria-label','冰封寶箱');
 const icon=document.createElement('img');icon.src='img/ui/xmas-egg-ice-chest-closed.webp';icon.alt='';icon.onerror=()=>b.remove();b.append(icon);
 b.onclick=()=>{if(!E||E.paused||!['idle','result'].includes(E.phase))return;if(call('xmasFish',session.id,window,true))b.remove()};
 $('pondCanvas').parentElement.append(b);
}
const mythStyle=document.createElement('style');mythStyle.textContent=`.catchCard[data-rank="4"]{background:linear-gradient(155deg,#483070,#180f36)!important;border:3px solid #ffd369!important;box-shadow:0 0 32px #b98cffb0,inset 0 0 20px #c5995244!important}.catchCard[data-rank="4"] h2{color:#ffe6a0;text-shadow:0 2px 4px #291441}.catchCard[data-rank="4"] .rays{background:conic-gradient(from 12deg,transparent,#c98bff88,transparent,#ffd16b88,transparent,#c98bff88,transparent)}.catchRow[data-rank="4"]{border-color:#dfb76b;background:#3c29567a}.odds-r5{color:#e4bcff;font-weight:bold}.surgeBanner[data-rank="4"]{--surgeEdge:#ffd369;--surgeBg:#35204f;color:#ffe7b6;max-width:90%;font-size:clamp(18px,4vw,30px)}.oddsGroup table{min-width:0}.oddsGroup th,.oddsGroup td{padding-inline:3px;font-size:clamp(10px,2.7vw,14px)}`;document.head.append(mythStyle);
menu();if(P){const key='learn601_fishhelp_v254_'+call('seat');try{if(!localStorage.getItem(key)){localStorage.setItem(key,'1');help()}}catch(e){}}
})(typeof window!=='undefined'?window:globalThis);
