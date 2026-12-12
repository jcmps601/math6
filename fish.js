/* 601 釣魚 v253。單人遊戲／純模型與介面分開，未來房間可沿用 Engine。 */
(function(root){
'use strict';
const FISH_CFG=Object.freeze({
 duration:300, tick:1/30,maxDPR:2, minTouch:56, tip:27/512, keepMax:3, marketMax:40, pity:80, maxCatch:120,
 spots:{
 stream:{name:'山間溪流',water:[[0,.38],[.14,.34],[.30,.36],[.75,.35],[1,.37],[1,.83],[.83,.83],[.75,.95],[.25,.96],[.08,.85],[0,.75]],bank:.355},
 pond:{name:'埤塘湖泊',water:[[0,.35],[.17,.33],[.55,.33],[1,.34],[1,.78],[.86,.88],[.65,.95],[.24,.94],[.08,.86],[0,.70]],bank:.333},
 sea:{name:'漁港堤防',water:[[0,.36],[.23,.35],[.52,.33],[.77,.34],[1,.35],[1,.76],[.90,.90],[.76,.94],[.23,.94],[.09,.86],[0,.75]],bank:.34}},
 cast:[.60,.90],landSec:.70,revealMin:1.2,trashSec:1.5,reel:{
 tap:[.082,.064,.055,.054],rodMult:{bamboo:1,carbon:1.15,ocean:1.25,star:1.35},
 retreat:[.017,.019,.021,.023],safeFirst:[1.10,.98,.90,.82],safe:[2.4,2.1,1.98,1.92],
 struggle:[1.00,1.12,1.27,1.43],limit:[1.12,1.04,.98,.94],
 redTap:.24,cool:.34,holdRate:2.7,minTapGap:.065,graceTapsPerSec:5
 },
 anchors:{
 bamboo:{joint:[82,86],socket:[183,334],butt:[436,427],crankScale:.55,colors:['#cc8d36','#fff0af','#8c5323']},
 carbon:{joint:[77,87],socket:[184,338],butt:[433,428],crankScale:.55,colors:['#242d37','#7ae4ff','#138bd3']},
 ocean:{joint:[83,83],socket:[178,339],butt:[436,424],crankScale:.47,colors:['#14598d','#a7eaff','#e8b957']},
 star:{joint:[79,84],socket:[173,340],butt:[435,431],crankScale:.43,colors:['#5539aa','#c2a7ff','#ffcc54']}},

 odds:[[.12,.68,.17,.03,0],[.08,.58,.27,.065,.005],[.06,.46,.34,.12,.02]], weekBoost:1.5, rarityCap:2.2, legendCap:3, commonMin:.20, assistCap:.20,
 chargeCycle:1.6, near:.40,mid:.75,wait:[2,8],nibbles:3,nibbleSec:.22,nibbleGap:[.55,1.05],
 bite:[.8,.7,.6,.55],green:[.34,.28,.22,.18],red:.88,snap:1.2,
 stamina:[3.2,4.5,6,7.5],struggle:[.08,.13,.19,.25],reelUp:.39,reelDown:.49,resultSec:1.65, score:[10,25,60,150],price:[2,5,12,30],junkScore:5,
 rods:{bamboo:{n:'新手竹竿',r:0,p:0,g:0,s:0,t:0,d:0,l:1},carbon:{n:'碳纖競技竿',r:1,p:800,g:.06,s:.10,t:.2,d:.10,l:1},ocean:{n:'海神三叉竿',r:2,p:2000,g:.10,s:.15,t:.35,d:.15,l:1},star:{n:'星辰傳說竿',r:3,p:4500,g:.14,s:.20,t:.5,d:.20,l:1.05}},
 bait:{worm:{n:'蚯蚓',r:0,p:0,w:1,m:1,l:1},dough:{n:'麵糰餌',r:1,p:10,w:.75,m:1,l:1},shrimp:{n:'鮮蝦餌',r:2,p:30,w:1,m:1.2,l:1},gold:{n:'金光餌',r:3,p:80,w:1,m:1.4,l:1.5}},
 guard:{0:{name:'眼明手快',type:'bite',n:.10},1:{name:'穩穩收線',type:'green',n:.10},2:{name:'大魚雷達',type:'odds',n:.15},3:{name:'守護之水',type:'water',n:1}},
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
 ['w-legend-sea','星海旗魚王','sea',3,90,200,1.15,'遊戲虛構魚種：帆鰭上的星光像夜空一樣閃爍。']
 ]});
const CFG=FISH_CFG,RODS=CFG.rods,BAIT=CFG.bait,RAR=['普通','稀有','史詩','傳說'],RICON=['basic','advanced','epic','legendary'],SPOTS=Object.keys(CFG.spots);
const FISH=Object.fromEntries(CFG.fish.map(([id,n,spot,r,min,max,size,fact])=>[id,{id,n,spot,r,min,max,size,fact,cat:'wild'}]));
const JUNK=['junk-boot','junk-bottle','junk-can'],JNAME={'junk-boot':'舊靴子','junk-bottle':'空寶特瓶','junk-can':'空鐵罐'};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),rnd=(lo,hi,r=Math.random)=>lo+(hi-lo)*r();
const taipei=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'});
const date=(t=Date.now())=>taipei.format(new Date(t));
function week(t=Date.now()){const d=new Date(date(t)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)}
function weekSpot(w=week()){const n=Math.floor((Date.parse(w+'T00:00:00Z')-Date.UTC(2026,0,5))/604800000);return SPOTS[((n%3)+3)%3]}
function position(f,z){const x=FISH[f];return x?clamp((+z-x.min)/(x.max-x.min),0,1):0}
function compareFish(a,b){return position(a?.f,a?.zr)-position(b?.f,b?.zr)||(+a?.zr||0)-(+b?.zr||0)||String(a?.f||'').localeCompare(String(b?.f||''))}
function betterFish(a,b){if(!FISH[a?.f])return b||null;if(!FISH[b?.f])return a;return compareFish(a,b)>=0?a:b}
function weights(spot,depth,bait='worm',guard=null,w=week()){
 const a=CFG.odds[depth].slice(),base=a.slice(),b=BAIT[bait]||BAIT.worm;const g=guard?.type==='odds'?Math.min(.50,CFG.guard[2].n*(+guard.factor||1)):0;
 const m=(spot===weekSpot(w)?CFG.weekBoost:1)*b.m*(1+g),m1=Math.min(CFG.rarityCap,m),ml=Math.min(CFG.legendCap,m*b.l);
 if(guard?.type==='water'){a[1]+=a[0];a[0]=0}
 const bonus=[base[2]*(m1-1),base[3]*(m1-1),base[4]*(ml-1)],need=bonus.reduce((s,n)=>s+n,0),scale=need?Math.min(1,Math.max(0,a[1]-CFG.commonMin)/need):1;
 for(let i=0;i<3;i++){a[i+2]+=bonus[i]*scale;a[1]-=bonus[i]*scale}
 return a
}
function roll(spot,depth,bait,guard,miss,rod,w,r=Math.random){
 const rr=RODS[rod]||RODS.bamboo;let rank=-1;
 if(depth===2&&miss>=CFG.pity-1)rank=3;else{let q=r();const a=weights(spot,depth,bait,guard,w);for(let i=0;i<a.length;i++){if(q<a[i]||i===a.length-1){rank=i-1;break}q-=a[i]}}
 if(rank<0)return {f:JUNK[Math.floor(r()*JUNK.length)],junk:true,score:CFG.junkScore};
 const list=Object.values(FISH).filter(f=>f.spot===spot&&f.r===rank),f=list[Math.floor(r()*list.length)];const p=(r()+r())/2,frac=guard?.type==='water'?.5+.5*p:p,zr=Math.round(f.min+(f.max-f.min)*frac),z=Math.round(zr*rr.l);
 return {f:f.id,zr,z,r:rod,rarity:f.r,score:Math.round(CFG.score[f.r]*(.8+.4*position(f.id,z)))}
}
function value(x){const f=FISH[x?.f];return f?Math.round(CFG.price[f.r]*(.8+.4*position(x.f,x.zr))):0}
function validateCatch(x,spot,rod){
 if(JUNK.includes(x?.f))return {f:x.f,junk:true,score:CFG.junkScore};
 const f=FISH[x?.f],r=RODS[rod];if(!f||!r||f.spot!==spot||!Number.isInteger(x.zr)||x.zr<f.min||x.zr>f.max)return null;
 const z=Math.round(x.zr*r.l);return {f:x.f,zr:x.zr,z,r:rod,rarity:f.r,score:Math.round(CFG.score[f.r]*(.8+.4*position(x.f,z)))}
}
function assists(rod,guard,rank){const r=RODS[rod]||RODS.bamboo,g=(type)=>guard?.type===type?Math.min(.5,CFG.guard[type==='bite'?0:1].n*(+guard.factor||1)):0;return {bite:CFG.bite[rank]*(1+Math.min(CFG.assistCap,g('bite'))),green:CFG.green[rank]+Math.min(CFG.assistCap,r.g+g('green')),snap:CFG.snap+r.t,speed:1+r.s}}
function reelStats(rod,guard,rank,x){const r=RODS[rod]||RODS.bamboo,c=CFG.reel,p=position(x?.f,x?.zr),bonus=assists(rod,guard,rank).green-CFG.green[rank];
 return {tap:c.tap[rank]*c.rodMult[rod]*(1-.16*p),retreat:c.retreat[rank]*(.85+.3*p),first:c.safeFirst[rank],safe:c.safe[rank]*(1-.08*p),red:c.struggle[rank]*(.95+.10*p),limit:c.limit[rank]*(1+bonus)+Math.round(r.t*c.graceTapsPerSec)*c.redTap}}
class Engine{
 constructor({spot='stream',rod='bamboo',bait='worm',guard=null,fp=0,week:w=week(),duration=CFG.duration,random=Math.random}={}){Object.assign(this,{spot,rod,bait,guard,fp,week:w,remaining:Math.min(CFG.duration,duration),random,phase:'idle',elapsed:0,age:0,charge:0,held:false,catches:[],score:0,basket:0,progress:0,tension:0,crank:0,pulls:0,notice:'按住蓄力，放開拋竿',paused:false,pityReset:false,red:false})}
 setPhase(p,n){this.phase=p;this.elapsed=0;this.notice=n}
 press(){if(this.paused||this.held||this.phase==='done')return;
  if(this.phase==='idle'){this.held=true;this.charge=0;this.setPhase('charge','放開拋竿');return}
  if(this.phase==='wait'||this.phase==='nibble'){if(this.phase==='nibble')this.fail('太早了，等浮標整個沉下去！');return}
  if(this.phase==='bite'){if(this.elapsed<=assists(this.rod,this.guard,this.rank).bite){this.reel=reelStats(this.rod,this.guard,this.rank,this.hooked);this.progress=0;this.tension=0;this.red=false;this.redLeft=this.reel.first;this.cycle=0;this.pulls=0;this.lastTap=-Infinity;this.holdNext=0;this.setPhase('reel','連點收線・紅色時停手');this.held=true;this.pull();this.holdNext=this.elapsed+1/CFG.reel.holdRate}else this.fail('太慢了，魚跑掉了');return}
  if(this.phase==='reel'){this.held=true;this.pull();this.holdNext=this.elapsed+1/CFG.reel.holdRate}
  else if(this.phase==='result'){this.lastCatch=null;this.setPhase('idle','再拋一次！')}
 }
 pull(){if(this.phase!=='reel'||this.elapsed-this.lastTap<CFG.reel.minTapGap)return false;this.lastTap=this.elapsed;
  if(this.red){this.tension+=CFG.reel.redTap;if(this.tension>=this.reel.limit)this.fail('線斷掉了！紅色時要停手');return false}
  this.progress=clamp(this.progress+this.reel.tap,0,1);this.crank+=.86;this.pulls++;if(this.progress>=1)this.catch();return true
 }
 release(){if(this.paused)return;this.held=false;if(this.phase==='charge'){const r=RODS[this.rod];this.distance=clamp(this.charge*(1+r.d),0,1);this.depth=this.distance<CFG.near?0:this.distance<CFG.mid?1:2;this.hooked=roll(this.spot,this.depth,this.bait,this.guard,this.fp,this.rod,this.week,this.random);this.rank=this.hooked.junk?0:this.hooked.rarity;this.nibbles=Math.floor(this.random()*(CFG.nibbles+1));this.wait=rnd(...CFG.wait,this.random)*BAIT[this.bait].w;this.castSec=CFG.cast[0]+(CFG.cast[1]-CFG.cast[0])*this.distance;this.setPhase('cast','浮標飛出去！')}}
 fail(n){this.setPhase('result',n);this.lastCatch=null;this.held=false;this.red=false}
 catch(){if(this.catches.length>=CFG.maxCatch){this.finish();return}const x=this.hooked;this.catches.push(x);this.score+=x.score;if(!x.junk){if(x.rarity===3){this.fp=0;this.pityReset=true;this.resetAt=Date.now()}else this.fp=Math.min(CFG.pity,this.fp+1)}this.lastCatch=x;this.held=false;this.red=false;this.setPhase('land','釣上來了！')}
 confirmCatch(){if(this.phase!=='reveal'||this.elapsed<CFG.revealMin)return false;this.basket++;this.lastCatch=null;if(this.remaining<=0)this.finish();else this.setPhase('idle','再拋一次！');return true}
 finish(){this.setPhase('done','本場結束');this.held=false;this.remaining=0}
 pause(){this.paused=true;this.held=false}
 resume(){this.paused=false;this.held=false}
 advance(dt){if(this.paused||this.phase==='done')return;let left=Math.max(0,dt);while(left>1e-7&&this.phase!=='done'){const s=Math.min(CFG.tick,left);this.step(s);left-=s}}
 step(dt){this.age+=dt;const phase=this.phase;if(phase!=='reveal')this.remaining=Math.max(0,this.remaining-dt);this.elapsed+=dt;
  if(phase==='charge'){const f=(this.elapsed/CFG.chargeCycle)%2;this.charge=f<=1?f:2-f}
  else if(phase==='cast'&&this.elapsed>=this.castSec){this.setPhase('wait','等浮標沉下去再拉！');this.splashAt=this.age}
  else if(phase==='wait'&&this.elapsed>=this.wait){const p=this.nibbles?'nibble':'bite';if(this.nibbles)this.nibbles--;this.setPhase(p,p==='bite'?'上鉤了！快拉！':'輕啄！先等等');this.splashAt=this.age}
  else if(phase==='nibble'&&this.elapsed>=CFG.nibbleSec){this.wait=rnd(...CFG.nibbleGap,this.random);this.setPhase('wait','等真正咬鉤')}
  else if(phase==='bite'&&this.elapsed>assists(this.rod,this.guard,this.rank).bite)this.fail('太慢了，魚跑掉了')
  else if(phase==='reel'){this.progress=clamp(this.progress-this.reel.retreat*dt*(this.red?1.45:1),0,1);this.redLeft-=dt;if(this.redLeft<=0){this.red=!this.red;if(this.red){this.cycle++;this.redLeft+=this.reel.red;this.notice='危險！紅色時停手'}else{this.redLeft+=this.reel.safe;this.notice='連點收線・紅色時停手'}}if(!this.red)this.tension=Math.max(0,this.tension-CFG.reel.cool*dt);if(this.held&&this.elapsed>=this.holdNext){this.holdNext+=1/CFG.reel.holdRate;this.pull()}}
  else if(phase==='land'&&this.elapsed>=CFG.landSec){this.setPhase(this.lastCatch?.junk?'trash':'reveal',this.lastCatch?.junk?'撿到'+JNAME[this.lastCatch.f]+'，水變乾淨了！＋5 分':'釣到了！')}
  else if((phase==='trash'&&this.elapsed>=CFG.trashSec)||(phase==='result'&&this.elapsed>=CFG.resultSec)){this.lastCatch=null;this.setPhase('idle','再拋一次！')}
  if(this.remaining<=1e-6&&!['land','reveal','trash'].includes(this.phase))this.finish()
 }
}
const api={FISH_CFG,FISH,RODS,BAIT,SPOTS,RAR,RICON,JUNK,JNAME,date,week,weekSpot,position,compareFish,betterFish,weights,roll,value,validateCatch,assists,reelStats,Engine};
if(typeof module==='object'&&module.exports)module.exports=api;
root.FISH251=api;
if(typeof document==='undefined'||!document.getElementById('fishApp'))return;
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(id,cls='')=>'<img class="icon '+cls+'" src="img/ui/'+id+'.webp" alt="">',art=(id,cls='')=>'<img class="'+cls+'" src="img/fish/'+id+'.webp" alt="">';
const fishArt=f=>art(FISH[f]?'wild-'+f:f);
let P=null;try{P=parent!==window&&parent.__learn601}catch(e){}
let info=null,spot='stream',bait='worm',session=null,E=null,raf=0,last=0,lastDraw=0,busy=false,keep=new Set(),screen='menu',best={},frames=0,settled=false;
const call=(name,...args)=>{try{return P?.[name]?.(...args)}catch(e){return null}},sound=id=>call('fishSound',id);
const I={},loading={},loadURL=(key,url)=>{if(I[key])return Promise.resolve(I[key]);return loading[key] ||= new Promise(ok=>{const im=new Image();im.onload=()=>{I[key]=im;ok(im)};im.onerror=()=>ok(null);im.src=url})},load=k=>loadURL(k,'img/fish/'+k+'.webp');
let peers=[],petPath='img/pet/egg-0.webp',sceneReady=false,sceneKey=0,rm=false;
const silhouettes={};
function fishKey(f){return FISH[f]?'wild-'+f:f}
async function prime(s,rod){const keys=['spot-'+s,'handle-'+rod,'crank-'+rod,'float','splash','emote-q','emote-ex','emote-happy','emote-sad','emote-sweat',...Object.values(FISH).filter(x=>x.spot===s).map(x=>fishKey(x.id)),...JUNK];await Promise.all([...keys.map(load),loadURL('caustic','img/aqua/caustic.webp'),loadURL('myPet',petPath)]);for(const id of Object.values(FISH).filter(x=>x.spot===s).map(x=>x.id)){const img=I[fishKey(id)];if(!img||silhouettes[id])continue;const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.drawImage(img,0,0,128,128);g.globalCompositeOperation='source-in';g.fillStyle='#093c58';g.fillRect(0,0,128,128);silhouettes[id]=c}}
let audioCtx=null;
function effect(k){if(call('snd')===false)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx ||= new AC();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const a=audioCtx,now=a.currentTime;const tones={cast:[[440,950,.15,.045,'triangle']],splash:[[210,90,.18,.07,'sine']],nibble:[[650,480,.10,.045,'sine']],bite:[[125,70,.17,.10,'triangle'],[780,530,.12,.045,'sine']],pull:[[550,290,.048,.035,'triangle']],snap:[[220,50,.12,.10,'sawtooth']],land:[[350,120,.22,.075,'sine']],win0:[[523,523,.12,.08,'sine'],[659,659,.13,.07,'sine'],[784,784,.18,.07,'triangle']],win1:[[523,523,.12,.07,'sine'],[659,659,.12,.07,'sine'],[880,880,.22,.07,'triangle']],win2:[[587,587,.12,.07,'sine'],[740,740,.14,.07,'sine'],[880,880,.14,.07,'sine'],[1175,1175,.25,.07,'triangle']],win3:[[523,523,.12,.07,'sine'],[659,659,.12,.07,'sine'],[784,784,.15,.07,'sine'],[1047,1047,.15,.07,'triangle'],[1319,1319,.32,.08,'triangle']]};let t=now;for(const [f,to,len,vol,type] of tones[k]||[]){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+len+.01);if(k.startsWith('win'))t+=len*.75}}catch(e){}}
const node=$('fishApp'),getInfo=()=>call('fishInfo')||{error:'請由 601 挑戰樂園進入釣魚'};
function show(k){screen=k;for(const el of node.querySelectorAll('[data-screen]'))el.hidden=el.dataset.screen!==k;if(k!=='play')stop()}
function notice(t){$('menuNotice').textContent=t||''}
function menu(){info=getInfo();show('menu');if(info.error){$('menuNotice').textContent=info.error;$('spotGrid').innerHTML='';$('menuSummary').textContent='';return}
 bait=info.stock?.[bait]>0||bait==='worm'?bait:'worm';notice('');$('menuSummary').innerHTML=ic('nav-aqua')+' 今日還能帶回 <b>'+info.keep+'</b> 條　'+ic('fish-market')+' '+info.market+'/'+CFG.marketMax+' 金幣　'+ic('rw-ticket')+' '+info.tickets+' 張';
 $('equipment').innerHTML=art('rod-'+info.rod)+' <b>'+esc(RODS[info.rod]?.n)+'</b>　'+art('bait-'+bait)+' '+esc(BAIT[bait].n);
 $('spotGrid').innerHTML=SPOTS.map(k=>{const fs=Object.values(FISH).filter(x=>x.spot===k);return '<button class="spot" data-spot="'+k+'">'+art('spot-'+k)+'<div><b>'+CFG.spots[k].name+'</b> '+(info.weekSpot===k?ic('fish-week')+' 本週魚況':'')+'<small>圖鑑 '+fs.filter(f=>info.fb?.[f.id]).length+'/7</small><div class="fishmini">'+fs.map(f=>fishArt(f.id)).join('')+'</div></div></button>'}).join('');
 $('spotGrid').querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>{spot=b.dataset.spot;choose()});
 $('guardian').textContent=(info.guardText||'尚未設定守護魚')+(info.record?.fs?'｜本週個人最高 '+info.record.fs+' 分':'');
}
function choose(){info=getInfo();show('choose');$('chooseTitle').textContent=CFG.spots[spot].name;$('chooseScene').src='img/fish/spot-'+spot+'.webp';
 $('baitList').innerHTML=Object.entries(BAIT).map(([id,x])=>'<button class="baitpick '+(bait===id?'selected':'')+'" data-id="'+id+'" '+(id!=='worm'&&!(info.stock?.[id]>0)?'disabled':'')+'>'+art('bait-'+id)+'<b>'+x.n+'</b><small>'+(id==='worm'?'無限使用':'剩 '+Math.max(0,info.stock?.[id]||0)+' 份')+'</small></button>').join('');$('baitList').querySelectorAll('button').forEach(b=>b.onclick=()=>{bait=b.dataset.id;choose()});$('start').disabled=!info.canStart;$('start').textContent=info.canStart?'使用遊戲券・開始 5 分鐘':'遊戲券不足';$('chooseNotice').textContent=''
}
let shopMode='all';
function rodText(x){const k=Object.keys(RODS).find(k=>RODS[k]===x);return '釣線耐力 +'+Math.round(x.g*100)+'%｜收線 ×'+CFG.reel.rodMult[k]+'｜掙扎時多容許 '+Math.round(x.t*CFG.reel.graceTapsPerSec)+' 下｜拋竿最遠 +'+Math.round(x.d*100)+'%'+(x.l>1?'｜顯示長度 +5%':'')}
function diffRod(x,current){const a=RODS[current],k=Object.keys(RODS).find(k=>RODS[k]===x),sg=n=>n>=0?'+'+n:String(n);return '和現在相比：耐力 '+sg(Math.round((x.g-a.g)*100))+'%、收線 '+sg(Math.round((CFG.reel.rodMult[k]-CFG.reel.rodMult[current])*100))+'%、容許 '+sg(Math.round(x.t*CFG.reel.graceTapsPerSec)-Math.round(a.t*CFG.reel.graceTapsPerSec))+' 下、拋竿 '+sg(Math.round((x.d-a.d)*100))+'%、顯示長度 '+sg(Math.round((x.l-a.l)*100))+'%'}
function baitText(id){return {worm:'沒有加成，無限使用',dough:'等魚時間縮短 25%',shrimp:'稀有以上機率 ×1.2',gold:'稀有以上 ×1.4；傳說再 ×1.5'}[id]}
function shop(mode='all'){shopMode=mode;info=getInfo();if(info.error){menu();return}show('shop');$('shopTitle').textContent=mode==='all'?'釣具店':'我的釣具';$('shopCoins').innerHTML=ic('rw-coin')+' '+info.coins;
 $('rodList').innerHTML=Object.entries(RODS).filter(([k])=>mode==='all'||info.own?.[k]).map(([k,r])=>'<article>'+art('rod-'+k)+'<div><b>'+ic('rarity-'+RICON[r.r])+' '+r.n+'</b><p>'+rodText(r)+'</p><small>'+diffRod(r,info.rod)+'</small></div><button data-rod="'+k+'" '+((info.rod===k||(!info.own?.[k]&&info.coins<r.p))?'disabled':'')+'>'+(info.rod===k?'裝備中':info.own?.[k]?'裝備':info.coins<r.p?'還差 '+(r.p-info.coins):'購買 '+r.p)+'</button></article>').join('');
 $('baitShop').innerHTML=Object.entries(BAIT).map(([k,b])=>'<article>'+art('bait-'+k)+'<div><b>'+ic('rarity-'+RICON[b.r])+' '+b.n+'</b><p>'+baitText(k)+'</p><small>'+(k==='worm'?'無限使用':'庫存 '+Math.max(0,info.stock?.[k]||0)+' 份')+'</small></div>'+(k==='worm'||mode!=='all'?'':'<select data-qty="'+k+'" aria-label="購買數量">'+[1,3,5,10].map(n=>'<option value="'+n+'">'+n+' 份</option>').join('')+'</select><button data-bait="'+k+'" '+(info.coins<b.p?'disabled':'')+'>'+(info.coins<b.p?'還差 '+(b.p-info.coins):'購買 '+b.p)+'</button>')+'</article>').join('');
 $('rodList').querySelectorAll('[data-rod]').forEach(b=>b.onclick=()=>{const k=b.dataset.rod,r=call(info.own?.[k]?'fishEquip':'fishBuy','rod',k,1);$('shopNotice').textContent=r?.ok?'完成！':r?.error||'目前無法購買';shop(shopMode)});
 $('baitShop').querySelectorAll('[data-bait]').forEach(b=>{const k=b.dataset.bait,sel=$('baitShop').querySelector('[data-qty="'+k+'"]'),refresh=()=>{const price=BAIT[k].p*+sel.value;b.disabled=info.coins<price;b.textContent=b.disabled?'還差 '+(price-info.coins)+' 金幣':'購買 '+price+' 金幣'};sel.onchange=refresh;refresh();b.onclick=()=>{const n=+sel.value,r=call('fishBuy','bait',k,n);$('shopNotice').textContent=r?.ok?'已購買 '+n+' 份':r?.error||'購買失敗';shop(shopMode)}})
}
async function start(){if(busy)return;busy=true;$('start').disabled=true;try{const r=await call('fishStart',bait,spot,window);if(!r?.ok){$('chooseNotice').textContent=r?.error||'無法開始';return}session=r;info=r.info;best={...info.fb};E=new Engine({spot,rod:r.rod,bait,guard:r.guard,fp:r.fp,week:r.week,duration:r.seconds});settled=false;lastPhase='';lastPull=0;lastCrank=0;revealed=null;eventAt=9;event=null;peers=[];delete I.myPet;delete loading.myPet;petPath=call('fishPet')||'img/pet/egg-0.webp';rm=!!call('gameReducedMotion');node.classList.toggle('reduced',rm);$('reveal').hidden=true;$('catchNote').hidden=true;$('pauseVeil').hidden=true;sceneReady=false;const sk=++sceneKey;await prime(spot,r.rod);if(sk!==sceneKey)return;show('play');$('playBait').innerHTML=art('bait-'+bait)+' '+BAIT[bait].n;$('playName').textContent=CFG.spots[spot].name;resize();sound('ticket');update();startLoop();Promise.resolve(call('fishPeers')).then(async list=>{if(sk!==sceneKey||!Array.isArray(list)||screen!=='play')return;peers=list.slice(0,3);await Promise.all(peers.map(p=>loadURL('peer-'+p.seat+'-'+p.art,p.art)));if(sk===sceneKey&&screen==='play'){sceneReady=false;draw()}}).catch(()=>{})}finally{busy=false;$('start').disabled=false}}
const canvas=$('pondCanvas'),ctx=canvas.getContext('2d'),cache=document.createElement('canvas'),cg=cache.getContext('2d'),lightLayer=document.createElement('canvas'),lg=lightLayer.getContext('2d');
let waterPattern=null,W=1,H=1,D=1,bgRect=null,lastPhase='',lastPull=0,lastCrank=0,revealed=null,eventAt=9,event=null,crankVisual=0;
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(screen==='play')resize()}).observe(canvas.parentElement);
function resize(){if(screen!=='play')return;const r=canvas.getBoundingClientRect(),d=Math.min(CFG.maxDPR,devicePixelRatio||1),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));if(W!==w||H!==h||D!==d||!sceneReady){W=w;H=h;D=d;canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);cache.width=canvas.width;cache.height=canvas.height;sceneReady=false}draw()}
const xy=(u,v)=>[bgRect.x+bgRect.w*u,bgRect.y+bgRect.h*v];
function waterPath(g){g.beginPath();CFG.spots[spot].water.forEach(([x,y],i)=>{const p=xy(x,y);i?g.lineTo(...p):g.moveTo(...p)});g.closePath()}
function buildScene(){cg.setTransform(D,0,0,D,0,0);cg.clearRect(0,0,W,H);const bg=I['spot-'+spot];if(bg){const sc=Math.max(W/bg.width,H/bg.height),w=bg.width*sc,h=bg.height*sc;bgRect={x:(W-w)/2,y:(H-h)/2,w,h};cg.drawImage(bg,bgRect.x,bgRect.y,w,h)}else{bgRect={x:0,y:0,w:W,h:H};cg.fillStyle='#2b819c';cg.fillRect(0,0,W,H)}
 peerLayout=placePeers();for(const row of peerLayout){const im=I['peer-'+row.peer.seat+'-'+row.peer.art];if(im&&!row.petHit)cg.drawImage(im,row.pet.x,row.pet.y,row.pet.w,row.pet.h)}
 if(I.caustic){const tile=Math.max(128,Math.round(W*.45));lightLayer.width=lightLayer.height=tile;lg.drawImage(I.caustic,0,0,tile,tile);waterPattern=ctx.createPattern(lightLayer,'repeat')}sceneReady=true}
function ripple(x,y,age,scale=1){if(age<0||age>1.1)return;for(let i=0;i<3;i++){const p=age-i*.13;if(p<0||p>1)return;ctx.beginPath();ctx.ellipse(x,y,scale*(7+p*38),scale*(2+p*10),0,0,Math.PI*2);ctx.strokeStyle='rgba(220,255,253,'+(.65*(1-p))+')';ctx.lineWidth=1.3;ctx.stroke()}}
function splash(x,y,t,size){if(!I.splash||t<0||t>.48)return;const im=I.splash,n=im.width/im.height>=3.5?4:1,fw=im.width/n,frame=rm?1:Math.min(n-1,Math.floor(t/.48*n));ctx.drawImage(im,Math.min(n-1,frame)*fw,0,fw,im.height,x-size/2,y-size*.86,size,size)}
function waterEffects(age){ctx.save();waterPath(ctx);ctx.clip();if(I.caustic){const tile=lightLayer.width,off=rm?0:age*3%tile;ctx.globalAlpha=.07;ctx.save();ctx.translate(off,0);ctx.fillStyle=waterPattern;ctx.fillRect(-tile,0,W+tile,H);ctx.restore();ctx.globalAlpha=1}
 for(let i=0;i<7;i++){const y=H*(.39+i*.071),x=W*(.12+i*.11)+(rm?0:Math.sin(age*.7+i)*W*.045);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+W*.075,y);ctx.strokeStyle='#efffff39';ctx.lineWidth=1.2;ctx.stroke()}
 const ids=Object.values(FISH).filter(f=>f.spot===spot).map(f=>f.id);for(let i=0;i<3;i++){const id=ids[i],im=silhouettes[id];if(!im)continue;const t=rm?i:age*.13+i*2.1;let x=W*(.5+.37*Math.sin(t)),y=H*(.55+.10*i+.02*Math.sin(t*2));if(!rm&&i===0&&['wait','nibble'].includes(E.phase)){const f=E.phase==='nibble'?.85:clamp(E.elapsed/Math.max(.1,E.wait),0,1)*.60;x+=(W*(.47-.13*(E.distance??.5))-x)*f;y+=(H*(.74-.23*(E.distance??.5))-y)*f}const s=clamp(W*.19,45,110);ctx.save();ctx.translate(x,y);ctx.scale(Math.cos(t)>0?1:-1,1);ctx.globalAlpha=.20;ctx.drawImage(im,-s/2,-s/2,s,s);ctx.restore()}
 ctx.restore();if(!rm&&age>=eventAt){event={type:Math.floor(Math.random()*3),t:age,x:W*(.26+Math.random()*.46),y:H*.46};eventAt=age+8+Math.random()*12}
 if(event&&!rm){const t=age-event.t;if(t<2.2){if(event.type===0&&t<1.2){const img=silhouettes[ids[1]],s=clamp(W*.12,25,60);if(img){ctx.save();ctx.globalAlpha=.65;ctx.drawImage(img,event.x+(t-.6)*W*.12-s/2,event.y-Math.sin(Math.PI*t/1.2)*H*.12-s/2,s,s);ctx.restore()}splash(event.x,event.y,Math.max(0,t-.8),s*1.4)}else if(event.type===1){ctx.strokeStyle='#173b4c';ctx.lineWidth=2;for(let i=0;i<2;i++){const x=-W*.1+t*W*.53-i*22,y=H*.13+i*12;ctx.beginPath();ctx.moveTo(x-8,y+Math.sin(t*10)*3);ctx.quadraticCurveTo(x-4,y-6,x,y);ctx.quadraticCurveTo(x+4,y-6,x+8,y+Math.sin(t*10)*3);ctx.stroke()}}else if(event.type===2){for(let i=0;i<4;i++){const y=H*.66-t*H*.06+i*5;ctx.beginPath();ctx.arc(event.x+i*8,y,3+i,0,Math.PI*2);ctx.strokeStyle='#ddffffa0';ctx.stroke()}}}}
}
function rodGeometry(S=E){const a=CFG.anchors[S.rod],phase=S.phase,sz=Math.min(W*.37,H*.55),base=[W*(W>H?(W<650?.55:.71):.92),H*.95],j=[(a.joint[0]-a.butt[0])/512*sz,(a.joint[1]-a.butt[1])/512*sz];let ang=phase==='charge'?.70*S.charge:phase==='cast'?-.30*Math.sin(Math.PI*clamp(S.elapsed/S.castSec,0,1))*Math.exp(-S.elapsed*1.1):phase==='reel'?(S.red?Math.sin(S.age*32)*.055:-.04*Math.sin(S.age*8)):0;if(phase==='land')ang=.24*Math.sin(S.elapsed*20)*Math.exp(-6*S.elapsed);if(rm)ang*=.35;
 const rot=(x,y)=>[base[0]+x*Math.cos(ang)-y*Math.sin(ang),base[1]+x*Math.sin(ang)+y*Math.cos(ang)],joint=rot(...j);
 const len=Math.min(W*.63,H*.62),dx=-len*.91,dy=-len*.72,force=phase==='reel'?(S.red?.58:.23+.20*(1-S.progress)):phase==='bite'?.35:phase==='cast'?.28*Math.sin(Math.PI*S.elapsed/S.castSec):0,tip=rot(j[0]+dx,j[1]+dy+force*len*.62),c1=rot(j[0]+dx*.34,j[1]+dy*.42-force*len*.10),c2=rot(j[0]+dx*.73,j[1]+dy*.84+force*len*.04);
 tip[0]=clamp(tip[0],W*.025,W*.98);tip[1]=clamp(tip[1],H*.04,H*.98);return {a,sz,base,ang,joint,c1,c2,tip}}
let peerLayout=[],peerSweep=[];
const peerFont=()=>W>=650&&W>H?14:12;
const overlap=(a,b,p=0)=>a.x<b.x+b.w+p&&a.x+a.w>b.x-p&&a.y<b.y+b.h+p&&a.y+a.h>b.y-p;
function shaftPoints(g){return Array.from({length:31},(_,i)=>{const t=i/30,q=1-t;return [q*q*q*g.joint[0]+3*q*q*t*g.c1[0]+3*q*t*t*g.c2[0]+t*t*t*g.tip[0],q*q*q*g.joint[1]+3*q*q*t*g.c1[1]+3*q*t*t*g.c2[1]+t*t*t*g.tip[1]]})}
function pathsFor(S){const g=rodGeometry(S),paths=[{kind:'rod',pad:Math.max(8,g.sz*.023+4),points:shaftPoints(g)}];if(['wait','cast','bite','reel','land','nibble','result'].includes(S.phase)){const sx=S.distance??.55,t=S.elapsed,phase=S.phase;let fx=W*(.47-.13*sx),fy=H*(.71-.23*sx);if(phase==='cast'){const p=clamp(t/S.castSec,0,1);fx=g.tip[0]+(fx-g.tip[0])*p;fy=g.tip[1]+(fy-g.tip[1])*p-(rm?0:Math.sin(Math.PI*p)*H*.25)}else if(phase==='reel'){fx+=W*.19*S.progress+Math.sin(S.age*15)*W*(S.red?.044:.009);fy+=H*.20*S.progress+Math.sin(S.age*17)*H*.005}else if(phase==='land'){fx+=W*.19;fy+=H*.20}else if(phase==='bite')fy+=H*Math.min(.076,t*.4);else if(phase==='nibble')fy+=Math.sin(t*45)*H*.012;else fy+=Math.sin(S.age*4)*H*.003;
 const l=phase==='land'?clamp(t/CFG.landSec,0,1):0,x=fx+(W*.5-fx)*l,y=fy+(H*.4-fy)*l-(rm?0:Math.sin(Math.PI*l)*H*.21),mid=[(g.tip[0]+x)/2,(g.tip[1]+y)/2+(phase==='reel'?Math.sin(S.age*24)*(S.red?4:1):H*.07)];paths.push({kind:'line',pad:3,points:Array.from({length:21},(_,i)=>{const t=i/20,q=1-t;return [q*q*g.tip[0]+2*q*t*mid[0]+t*t*x,q*q*g.tip[1]+2*q*t*mid[1]+t*t*y]})})}return paths}
function sweepPaths(){const paths=[],state={rod:E.rod,age:0,elapsed:0,charge:0,distance:.55,castSec:.75,progress:0,red:false};for(let i=0;i<=16;i++)paths.push(...pathsFor({...state,phase:'charge',charge:i/16}));for(const d of [0,.5,1]){paths.push(...pathsFor({...state,phase:'wait',distance:d}));for(let i=0;i<=16;i++){const castSec=CFG.cast[0]+(CFG.cast[1]-CFG.cast[0])*d;paths.push(...pathsFor({...state,phase:'cast',distance:d,castSec,elapsed:castSec*i/16}))}}return paths}
function textLines(text,maxWidth,g){if(g.measureText(text).width<=maxWidth)return [text];const [seat,rest='']=text.split('・'),m=rest.match(/^(.*) (\d+ cm)$/),fish=m?.[1]||rest,len=m?.[2]||'',lines=[seat];const tail=fish+(len?' '+len:'');if(g.measureText(tail).width<=maxWidth){if(tail)lines.push(tail);return lines}let line='';for(const ch of fish){if(line&&g.measureText(line+ch).width>maxWidth){lines.push(line);line=ch}else line+=ch}if(line)lines.push(line);if(len)lines.push(len);return lines}
function placePeers(){if(!peers.length){peerSweep=[];return []}peerSweep=sweepPaths();const bank=clamp(xy(.5,CFG.spots[spot].bank)[1],H*.16,H*.46),landscape=W>H,sz=landscape?(W<650?18:clamp(W*.075,36,64)):clamp(W*.13,32,64),font=peerFont(),lh=font+(landscape&&W<650?2:3),compact=landscape&&W<650,gap=compact?3:5,canvasRect=canvas.getBoundingClientRect();cg.font='bold '+font+'px sans-serif';const blocked=[...document.querySelectorAll('.playTop,.controls')].map(el=>{const r=el.getBoundingClientRect(),extra=landscape&&el.classList.contains('controls')?24:0;return {x:r.x-canvasRect.x,y:r.y-canvasRect.y-extra,w:r.width,h:r.height+extra,extra}});
 // Rasterize conservative segment bounding boxes in a 4px grid, then use a summed-area
 // table: candidate checks are O(1), and the sweep is calculated only at scene rebuild.
 const unit=4,nx=Math.ceil(W/unit),ny=Math.ceil(H/unit),stride=nx+1,mask=new Uint8Array(nx*ny);
 for(const path of peerSweep)for(let i=1;i<path.points.length;i++){const a=path.points[i-1],b=path.points[i],p=path.pad+1,x0=clamp(Math.floor((Math.min(a[0],b[0])-p)/unit),0,nx-1),x1=clamp(Math.floor((Math.max(a[0],b[0])+p)/unit),0,nx-1),y0=clamp(Math.floor((Math.min(a[1],b[1])-p)/unit),0,ny-1),y1=clamp(Math.floor((Math.max(a[1],b[1])+p)/unit),0,ny-1);for(let y=y0;y<=y1;y++)mask.fill(1,y*nx+x0,y*nx+x1+1)}
 const sat=new Uint32Array((nx+1)*(ny+1));for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)sat[(y+1)*stride+x+1]=mask[y*nx+x]+sat[y*stride+x+1]+sat[(y+1)*stride+x]-sat[y*stride+x];
 const intersectsPath=r=>{const x=clamp(Math.floor(r.x/unit),0,nx),y=clamp(Math.floor(r.y/unit),0,ny),u=clamp(Math.ceil((r.x+r.w)/unit),0,nx),v=clamp(Math.ceil((r.y+r.h)/unit),0,ny);return sat[v*stride+u]-sat[y*stride+u]-sat[v*stride+x]+sat[y*stride+x]>0};
 const visible=peers.filter(p=>I['peer-'+p.seat+'-'+p.art]),lists=visible.map((p,i)=>{const f=FISH[p.fz?.f],name=p.seat+' 號'+(f?'・'+f.n.replace(/（[^）]*）/g,'')+' '+p.fz.z+' cm':''),idealX=W*(landscape?(visible.length===1?.78:W<650?.58+i*.31/(visible.length-1):.72+i*.20/(visible.length-1)):(.23+i*.25)),maxWidth=landscape?Math.min(200,Math.max(90,W*.28)):Math.min(180,visible.length===1?W*.54:W*.25-2),bins=new Map();
 for(const mw of [...new Set([maxWidth,maxWidth*.85,maxWidth*.70,maxWidth*.55,46].map(x=>Math.max(46,Math.floor(x))))]){const pad=compact?6:12,lines=textLines(name,mw-pad,cg),labelW=Math.ceil(Math.max(...lines.map(x=>cg.measureText(x).width)))+pad,labelH=lh*lines.length+(landscape&&W<650?4:6);
  for(let y=4;y<=Math.min(H-labelH-sz-8,bank+H*.16);y+=4)for(let x=4;x<=W-labelW-4;x+=4){const label={x,y,w:labelW,h:labelH},cx=x+labelW/2,pet={x:clamp(cx-sz/2,2,W-sz-2),y:landscape?y+labelH+4:Math.max(y+labelH+4,bank-sz+3),w:sz,h:sz};if(intersectsPath(label)||blocked.some(b=>overlap(label,b,gap)||overlap(pet,{...b,y:b.y+b.extra,h:b.h-b.extra},landscape&&W<650?1:gap)))continue;const petHit=intersectsPath(pet),score=Math.abs(cx-idealX)+Math.abs(pet.y+sz-bank)*2+Math.max(0,lines.length-1)*(W>=650&&landscape?45:13)+Math.max(0,pet.y-y-labelH-4)*.9+(petHit?W*.48:0)+(landscape&&cx<W*.43?(W*.43-cx)*2:0),whole={x:Math.min(x,pet.x),y,w:Math.max(x+labelW,pet.x+sz)-Math.min(x,pet.x),h:pet.y+sz-y},row={peer:p,lines,label,pet,whole,score,font,lh,petHit};
   const key=Math.floor(cx/16)+':'+Math.floor(y/12)+':'+labelH,prev=bins.get(key);if(!prev||score<prev.score)bins.set(key,row)
  }
 }return [...bins.values()].sort((a,b)=>a.score-b.score).slice(0,320)});
 // Select a joint arrangement rather than letting the first long label consume all the space.
 const order=lists.map((a,i)=>i).sort((a,b)=>lists[a].length-lists[b].length),chosen=[],out=[];let bestScore=Infinity,nodes=0;
 function search(k,score,strict){if(score>=bestScore||++nodes>120000)return;if(k===order.length){bestScore=score;out.splice(0,out.length,...chosen);return}for(const r of lists[order[k]]){if(score+r.score>=bestScore)break;if(chosen.some(x=>strict?overlap(r.whole,x.whole,gap):overlap(r.label,x.label,gap)||overlap(r.label,x.pet,2)||overlap(r.pet,x.label,2)||overlap(r.pet,x.pet,2)))continue;chosen.push(r);search(k+1,score+r.score,strict);chosen.pop()}}
 search(0,0,true);if(out.length!==visible.length){nodes=0;bestScore=Infinity;search(0,0,false)}return out.sort((a,b)=>visible.indexOf(a.peer)-visible.indexOf(b.peer))
}
function drawPeerLabels(){if(!peerLayout.length)return;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';for(const row of peerLayout){if(row.petHit){const im=I['peer-'+row.peer.seat+'-'+row.peer.art];if(im)ctx.drawImage(im,row.pet.x,row.pet.y,row.pet.w,row.pet.h)}}for(const row of peerLayout){const {x,y,w,h}=row.label,r=6;ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();ctx.fillStyle='rgba(9,35,48,.82)';ctx.fill();ctx.fillStyle='#fff';ctx.font='bold '+row.font+'px sans-serif';row.lines.forEach((line,i)=>ctx.fillText(line,x+w/2,y+3+row.lh*(i+.5)))}ctx.restore()}
function drawRod(g){const {a,sz,base,ang,joint,c1,c2,tip}=g,curve=t=>{const q=1-t;return [q*q*q*joint[0]+3*q*q*t*c1[0]+3*q*t*t*c2[0]+t*t*t*tip[0],q*q*q*joint[1]+3*q*q*t*c1[1]+3*q*t*t*c2[1]+t*t*t*tip[1]]};
 ctx.lineCap='round';for(let i=0;i<10;i++){const t=i/10,u=(i+1)/10,p=curve(t),q=curve(u),w=clamp(sz*.045*(1-t)+1.2,1.2,14);ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.strokeStyle=a.colors[0];ctx.lineWidth=w;ctx.stroke()}ctx.beginPath();ctx.moveTo(joint[0],joint[1]-2);ctx.bezierCurveTo(c1[0],c1[1]-1,c2[0],c2[1]-1,tip[0],tip[1]);ctx.strokeStyle=a.colors[1];ctx.lineWidth=Math.max(.7,sz*.009);ctx.stroke()
 for(let i=1;i<=6;i++){const t=i/6,p=curve(t),size=clamp(sz*.024*(1-t)+1.6,1.5,6);ctx.beginPath();ctx.ellipse(p[0]-size*.32,p[1]+size*.75,size,size*.75,-.5,0,Math.PI*2);ctx.lineWidth=1.6;ctx.strokeStyle=a.colors[2];ctx.stroke()}
 const im=I['handle-'+E.rod],c=I['crank-'+E.rod];ctx.save();ctx.translate(...base);ctx.rotate(ang);ctx.translate(-a.butt[0]*sz/512,-a.butt[1]*sz/512);if(im)ctx.drawImage(im,0,0,sz,sz);if(c){const w=sz*a.crankScale;ctx.save();ctx.translate(a.socket[0]*sz/512,a.socket[1]*sz/512);ctx.rotate(crankVisual);ctx.drawImage(c,-w/2,-w/2,w,w);ctx.restore()}ctx.restore();ctx.lineCap='butt'}
function draw(){if(!E||screen!=='play')return;if(!sceneReady)buildScene();ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);ctx.save();if(E.phase==='bite'&&!rm&&E.elapsed<.3)ctx.translate(Math.sin(E.elapsed*90)*2.5,Math.cos(E.elapsed*77)*1.7);ctx.drawImage(cache,0,0,W,H);waterEffects(E.age);
 const phase=E.phase,t=E.elapsed,sx=E.distance??.55,rod=rodGeometry(),fsize=clamp(H*(.11-.048*sx),22,58);let fx=W*(.47-.13*sx),fy=H*(.71-.23*sx);
 if(phase==='cast'){const p=clamp(t/E.castSec,0,1);fx=rod.tip[0]+(fx-rod.tip[0])*p;fy=rod.tip[1]+(fy-rod.tip[1])*p-(rm?0:Math.sin(Math.PI*p)*H*.25)}
 else if(phase==='reel'){fx+=W*.19*E.progress+Math.sin(E.age*15)*W*(E.red?.044:.009);fy+=H*.20*E.progress+Math.sin(E.age*17)*H*.005}
 else if(phase==='land'){fx+=W*.19;fy+=H*.20}else if(phase==='bite')fy+=H*Math.min(.076,t*.4);else if(phase==='nibble')fy+=Math.sin(t*45)*H*.012;else fy+=Math.sin(E.age*4)*H*.003;
 if(['cast','wait','nibble','bite','reel','land','result'].includes(phase)){const l=phase==='land'?clamp(t/CFG.landSec,0,1):0,lineX=fx+(W*.5-fx)*l,lineY=fy+(H*.4-fy)*l-(rm?0:Math.sin(Math.PI*l)*H*.21);ctx.beginPath();ctx.moveTo(...rod.tip);ctx.quadraticCurveTo((rod.tip[0]+lineX)/2,(rod.tip[1]+lineY)/2+(phase==='reel'?Math.sin(E.age*24)*(E.red?4:1):H*.07),lineX,lineY);ctx.strokeStyle=phase==='reel'&&E.red?'#ff8276':'#fffbe4e8';ctx.lineWidth=1.5;ctx.stroke();
 if(I.float&&phase!=='land'&&phase!=='reel'){ctx.save();if(phase==='bite'){ctx.globalAlpha=Math.max(0,1-t*8);ctx.beginPath();ctx.rect(fx-fsize/2,fy-fsize*.65,fsize,fsize*.30);ctx.clip()}ctx.drawImage(I.float,fx-fsize/2,fy-fsize*.69,fsize,fsize);ctx.restore()}
 if(phase==='cast'){ctx.strokeStyle='#f2e8ce';ctx.beginPath();ctx.arc(fx,fy+fsize*.31,4,0,Math.PI*1.5);ctx.stroke()}
 if(phase==='reel'){const im=silhouettes[E.hooked?.f];if(im){const sz=clamp(W*.25,65,155);ctx.save();ctx.translate(fx,fy+sz*.13);ctx.scale(Math.sin(E.age*4)>0?1:-1,1);ctx.globalAlpha=.70;if(E.red){ctx.shadowColor='#ff573f';ctx.shadowBlur=14;ctx.filter='sepia(1) saturate(8) hue-rotate(310deg)'}ctx.drawImage(im,-sz/2,-sz/2,sz,sz);ctx.restore()}ripple(fx,fy,(E.age*1.7)%1,1.2);if(E.red)splash(fx,fy,(E.age*2)%1,clamp(W*.25,55,110))}
 if(phase==='result'&&E.hooked&&!E.hooked.junk&&t<1.3){const im=silhouettes[E.hooked.f];if(im){const w=clamp(W*.20,45,110);ctx.save();ctx.globalAlpha=.5*(1-t/1.3);ctx.drawImage(im,fx-w/2-t*W*.24,fy-w*.35+t*H*.07,w,w);ctx.restore()}}
 if(E.splashAt!=null){const e=E.age-E.splashAt;ripple(fx,fy,e,phase==='bite'?1.6:.9);splash(fx,fy,e,clamp(W*(phase==='bite'?.42:.23),48,200))}
 }
 if(E.phase==='land'&&E.lastCatch){const im=I[fishKey(E.lastCatch.f)],p=clamp(t/CFG.landSec,0,1),x=fx+(W*.5-fx)*p,y=fy+(H*.40-fy)*p-(rm?0:Math.sin(Math.PI*p)*H*.21),sz=clamp(W*(.13+.60*p),38,Math.min(360,H*.65));splash(fx,fy,t,clamp(W*.4,80,175));if(im){ctx.save();ctx.translate(x,y);ctx.rotate(rm?0:Math.sin(p*Math.PI)*.85*(1-p));ctx.drawImage(im,-sz/2,-sz/2,sz,sz);ctx.restore()}}
 const pet=I.myPet,petSize=clamp(Math.min(W*.30,H*.27),65,155),py=H-petSize*.98-(rm?0:Math.sin(E.age*2.4)*2),px=W*.025;if(pet)ctx.drawImage(pet,px,py,petSize,petSize);
 const mood=phase==='nibble'?'q':phase==='bite'?'ex':phase==='reel'&&E.red?'ex':phase==='land'||phase==='reveal'||phase==='trash'?'happy':phase==='result'?E.notice.includes('太早')?'sweat':'sad':null,emo=mood&&I['emote-'+mood];if(emo)ctx.drawImage(emo,px+petSize*.60,py-petSize*.25,petSize*.47,petSize*.47);
 if(phase==='reel'&&!E.red)crankVisual+=(E.crank-crankVisual)*.55;else if(phase!=='reel')crankVisual=E.crank;drawRod(rod);ctx.restore();drawPeerLabels()}
const setText=(id,v)=>{const el=$(id),s=String(v);if(el.textContent!==s)el.textContent=s},setHidden=(id,v)=>{const el=$(id);if(el.hidden!==v)el.hidden=v};
function update(){if(!E||screen!=='play')return;const phase=E.phase,t=Math.ceil(E.remaining);setText('clock',Math.floor(t/60)+':'+String(t%60).padStart(2,'0'));$('timeRing').style.setProperty('--remaining',(E.remaining/CFG.duration*100)+'%');setText('score',E.score);setText('basketCount',E.basket);
 let mode='wait',label='等待上鉤',icon='wait',note=E.notice;if(phase==='idle'||phase==='charge'){mode='cast';icon='cast';label=phase==='charge'?'放開拋竿':'按住拋竿';if(phase==='charge'){const d=Math.min(1,E.charge*(1+RODS[E.rod].d));note='蓄力 '+Math.round(E.charge*100)+'%・'+(d<CFG.near?'淺水':d<CFG.mid?'中水':'深水')}}
 else if(phase==='bite'){mode='bite';label='快拉！';icon='pull'}else if(phase==='reel'){mode=E.red?'red':'reel';label=E.red?'停手！':'連點收線';icon='pull'}else if(phase==='result'){label='再試一次';mode='cast';icon='cast'}
 if($('action').dataset.mode!==mode)$('action').dataset.mode=mode;if($('action').getAttribute('aria-label')!==label)$('action').setAttribute('aria-label',label);const disabled=String(['wait','cast','land','trash','reveal'].includes(phase));if($('action').getAttribute('aria-disabled')!==disabled)$('action').setAttribute('aria-disabled',disabled);if($('actionIcon').dataset.icon!==icon){$('actionIcon').src='img/fish/btn-'+icon+'.webp';$('actionIcon').dataset.icon=icon}setText('actionLabel',label);$('actionWrap').style.setProperty('--charge',(phase==='charge'?E.charge*100:0)+'%');setText('phaseNote',note);$('phaseNote').classList.toggle('urgent',phase==='bite'||phase==='reel'&&E.red);
 setHidden('bitebar',phase!=='bite');if(phase==='bite')$('biteFill').style.width=100*clamp(1-E.elapsed/assists(E.rod,E.guard,E.rank).bite,0,1)+'%';setHidden('tensionArea',phase!=='reel');if(phase==='reel'){$('distanceFill').style.width=E.progress*100+'%';$('tensionFill').style.width=clamp(E.tension/E.reel.limit,0,1)*100+'%'}
 if(phase!==lastPhase){if(phase==='cast')effect('cast');if(phase==='wait'&&lastPhase==='cast')effect('splash');if(phase==='nibble')effect('nibble');if(phase==='bite'){effect('bite');if(!rm)try{navigator.vibrate?.(80)}catch(e){}}if(phase==='result'&&E.notice.includes('線斷'))effect('snap');if(phase==='land')effect('land');if(phase==='reveal')effect('win'+E.lastCatch.rarity);lastPhase=phase}
 if(E.pulls!==lastPull){if(E.pulls>lastPull)effect('pull');lastPull=E.pulls}
 if(phase==='reveal'&&E.lastCatch){const x=E.lastCatch;if(revealed!==x){revealed=x;const old=best[x.f]||0,isNew=!old,record=!isNew&&x.z>old;best[x.f]=Math.max(old,x.z);$('catchCard').dataset.rank=x.rarity;$('confetti').innerHTML=x.rarity===3&&!rm?Array.from({length:18},(_,i)=>'<i style="--x:'+(i*37%100)+'%;--delay:'+(i%6*.09)+'s;--color:'+['#f9d75c','#ff8ac2','#7cf2dc','#ab9dff'][i%4]+'"></i>').join(''):'';$('caughtArt').src='img/fish/'+fishKey(x.f)+'.webp';$('caughtArt').alt=FISH[x.f].n;$('caughtName').textContent=FISH[x.f].n;$('caughtStats').innerHTML=ic('rarity-'+RICON[x.rarity])+' '+RAR[x.rarity]+' <strong>'+x.z+' 公分</strong> <b>+'+x.score+' 分</b>';$('stamp').hidden=!isNew&&!record;$('stamp').classList.toggle('record',record);if(isNew||record){$('stampArt').src='img/fish/stamp-'+(isNew?'new':'record')+'.webp';$('stampText').textContent=isNew?'NEW':'新紀錄！'}$('caughtExtra').textContent=isNew?'解鎖釣魚圖鑑':record?'刷新個人最大紀錄！':''}
 setHidden('reveal',false);setHidden('basketConfirm',E.elapsed<CFG.revealMin)
 }else{setHidden('reveal',true);revealed=null}
 if(phase==='trash'&&E.lastCatch){if($('catchNote').dataset.key!==String(E.catches.length)){$('catchNote').innerHTML=fishArt(E.lastCatch.f)+'<b>'+esc(E.notice)+'</b>';$('catchNote').dataset.key=String(E.catches.length)}setHidden('catchNote',false)}else setHidden('catchNote',true);
 if(phase==='done')settleScreen()
}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;lastDraw=0}
function loop(t){raf=0;if(screen!=='play'||!E||E.paused||document.hidden)return;if(!last)last=t;if(t-lastDraw>=1000/30-1){const dt=Math.max(0,(t-last)/1000);last=t;lastDraw=t;E.advance(dt);frames++;update();draw()}if(screen==='play'&&!E.paused)raf=requestAnimationFrame(loop)}
function startLoop(){stop();raf=requestAnimationFrame(loop)}
function pause(){if(screen!=='play'||!E||E.phase==='done')return;E.pause();stop();$('pauseVeil').hidden=false}
function resume(){if(!E||screen!=='play')return;$('pauseVeil').hidden=true;E.resume();startLoop()}
$('basketConfirm').onclick=()=>{if(!E||E.phase!=='reveal'||E.elapsed<CFG.revealMin)return;const x=E.lastCatch,a=$('caughtArt').getBoundingClientRect(),b=$('basketHUD').getBoundingClientRect();if(!E.confirmCatch())return;if(!rm){const f=document.createElement('img');f.src='img/fish/'+fishKey(x.f)+'.webp';f.className='flightIcon';f.style.left=(a.x+a.width/2-42)+'px';f.style.top=(a.y+a.height/2-42)+'px';node.append(f);requestAnimationFrame(()=>{f.style.transform='translate('+Math.round(b.x+b.width/2-a.x-a.width/2)+'px,'+Math.round(b.y+b.height/2-a.y-a.height/2)+'px) scale(.25)';f.style.opacity='0'});setTimeout(()=>f.remove(),500)}update();draw()};
$('exitPlay').onclick=()=>{if(confirm('離開後這張遊戲券就結束，確定返回平台？')){stop();E?.pause();call('fishExit',window)}};
function settleScreen(){show('settle');$('pauseVeil').hidden=true;info=getInfo();keep=new Set();settled=false;$('settleNotice').textContent='';renderSettle()}
function renderSettle(){const biggest=E.catches.filter(x=>!x.junk).reduce((a,b)=>!a||b.z>a.z?b:a,null);$('bigCatch').hidden=!biggest;if(biggest)$('bigCatch').innerHTML=fishArt(biggest.f)+'<div><small>本場最大的魚</small><br><b>'+esc(FISH[biggest.f].n)+'・'+biggest.z+' 公分</b></div>';const limit=info.keep;const sold=E.catches.reduce((n,x,i)=>n+(!x.junk&&!keep.has(i)?value(x):0),0);$('settleTop').innerHTML=ic('nav-aqua')+' 選擇帶回 '+keep.size+'/'+limit+' 條；其餘賣給魚市場';
 const rows=[[],[],[]];E.catches.forEach((x,i)=>{const group=x.junk?2:keep.has(i)?0:1;rows[group].push('<label class="catchRow" data-rank="'+(x.rarity??0)+'">'+fishArt(x.f)+'<span><b>'+esc(x.junk?JNAME[x.f]:FISH[x.f].n)+'</b><small>'+(!x.junk?RAR[x.rarity]+'・'+x.z+' 公分':'垃圾・只給分數')+'｜'+x.score+' 分</small></span>'+(!x.junk?'<input type="checkbox" aria-label="帶回 '+esc(FISH[x.f].n)+'" data-i="'+i+'" '+(keep.has(i)?'checked':keep.size>=limit?'disabled':'')+'><em>'+(keep.has(i)?'帶回':'出售 '+value(x))+'</em>':'')+'</label>')});
 $('catchList').innerHTML=['帶回水族箱','賣給魚市場','清理的垃圾'].map((n,i)=>'<h3>'+ic(['nav-aqua','fish-market','ic-water-drop'][i])+' '+n+'</h3>'+(rows[i].join('')||'<p class="hint">'+(i===0?'在下方勾選想帶回的魚。':'這一區沒有漁獲。')+'</p>')).join('');
 $('catchList').querySelectorAll('input').forEach(b=>b.onchange=()=>{const i=+b.dataset.i;if(b.checked&&keep.size<limit)keep.add(i);else keep.delete(i);renderSettle()});$('total').innerHTML='本場總分 <b>'+E.score+'</b>　'+ic('rw-coin')+' 預計賣魚 '+Math.min(Math.max(0,CFG.marketMax-info.market),sold)+' 金幣';$('fullMarket').textContent=info.market>=CFG.marketMax?'今天魚市場的收購金額已經滿了，明天再來':sold>CFG.marketMax-info.market?'超過今天上限的部分仍收購，不再給金幣':''
}
async function finish(){if(busy||settled)return;busy=true;$('finish').disabled=true;try{const r=await call('fishCatch',{id:session.id,catches:E.catches.map(x=>({f:x.f,zr:x.zr,z:x.z})),keep:[...keep]},window);if(!r?.ok){$('settleNotice').textContent=r?.error||'暫時無法結算，請再試一次';return}settled=true;$('settleNotice').textContent='已帶回 '+r.kept+' 條；'+(r.pending?'魚市場收入待連線後入帳（請在隔天結束前同步）':'賣魚得到 '+r.coins+' 金幣')+'。本場 '+r.score+' 分';if(!r.pending&&r.coins<r.sold)$('fullMarket').textContent='今天魚市場的收購金額已經滿了，明天再來';$('finish').hidden=true;$('doneBack').hidden=false;sound('win')}finally{busy=false;$('finish').disabled=false}}
async function board(){show('board');$('boards').textContent='讀取中…';const v=await call('fishBoard');if(screen!=='board')return;if(!v){$('boards').textContent='暫時無法讀取排行榜';return}const row=(x,i,fish)=>'<div class="boardRow"><b>'+String(1+(fish?v.big.filter(y=>position(y.fz.f,y.fz.zr)>position(x.fz.f,x.fz.zr)).length:v.score.filter(y=>y.fs>x.fs).length))+'</b><span>'+esc(x.seat)+' 號</span>'+art('rod-'+(fish?x.fz.r:x.fr))+(fish?fishArt(x.fz.f)+' '+esc(FISH[x.fz.f]?.n)+' '+x.fz.z+' 公分':'<strong>'+x.fs+' 分</strong>')+'</div>';$('boards').innerHTML='<h3>本週最高一場總分</h3>'+ (v.score.map((x,i)=>row(x,i,false)).join('')||'還沒有紀錄')+'<h3>本週最大的魚</h3>'+(v.big.map((x,i)=>row(x,i,true)).join('')||'還沒有紀錄')}
function help(){ $('help').hidden=false }
$('helpClose').onclick=()=>{$('help').hidden=true};$('helpBtn').onclick=help;$('shopsBtn').onclick=()=>shop();$('ownBtn').onclick=()=>shop('own');$('shopBack').onclick=menu;$('boardBtn').onclick=board;$('boardBack').onclick=menu;$('chooseBack').onclick=menu;$('start').onclick=start;$('pause').onclick=pause;$('resume').onclick=resume;$('finish').onclick=finish;$('doneBack').onclick=()=>{$('finish').hidden=false;$('doneBack').hidden=true;session=null;E=null;menu()};
const action=$('action');
action.onpointerdown=e=>{e.preventDefault();if(!e.isPrimary||screen!=='play'||!E)return;try{action.setPointerCapture?.(e.pointerId)}catch(_){};E.press();update();draw()};
action.addEventListener('pointerup',e=>{e.preventDefault();E?.release();if(E&&screen==='play'){update();draw()}});
for(const k of ['pointercancel','lostpointercapture'])action.addEventListener(k,()=>{if(!E)return;E.held=false;if(E.phase==='charge'){E.phase='idle';E.notice='按住蓄力，放開拋竿'}if(screen==='play')update()});
document.addEventListener('keydown',e=>{if(screen!=='play'||e.repeat||e.code!=='Space'||!$('reveal').hidden||document.activeElement!==action&&['BUTTON','INPUT'].includes(document.activeElement?.tagName))return;e.preventDefault();E?.press();update()});document.addEventListener('keyup',e=>{if(screen!=='play'||e.code!=='Space')return;e.preventDefault();E?.release()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',()=>{stop();E?.pause()});window.addEventListener('resize',resize);
root.fishDebug=()=>({screen,phase:E?.phase,remaining:E?.remaining,frames,engine:E,peers:peers.map(x=>x.seat),sceneReady,crankVisual,peerLabels:peerLayout.map(r=>({seat:r.peer.seat,label:r.label,pet:r.pet,lines:r.lines,font:r.font})),peerPaths:peerSweep});
menu();if(P){const key='learn601_fishhelp_v253_'+call('seat');try{if(!localStorage.getItem(key)){localStorage.setItem(key,'1');help()}}catch(e){}}
})(typeof window!=='undefined'?window:globalThis);
