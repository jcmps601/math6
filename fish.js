/* 601 釣魚 v251。單人遊戲／純模型與介面分開，未來房間可沿用 Engine。 */
(function(root){
'use strict';
const FISH_CFG=Object.freeze({
 duration:300, tick:1/30,maxDPR:2, minTouch:56, tip:27/512, keepMax:3, marketMax:40, pity:80, maxCatch:120,
 spots:{stream:'山間溪流',pond:'埤塘湖泊',sea:'漁港堤防'},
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
class Engine{
 constructor({spot='stream',rod='bamboo',bait='worm',guard=null,fp=0,week:w=week(),duration=CFG.duration,random=Math.random}={}){Object.assign(this,{spot,rod,bait,guard,fp,week:w,remaining:Math.min(CFG.duration,duration),random,phase:'idle',elapsed:0,charge:0,held:false,catches:[],score:0,needle:.5,stamina:0,red:0,notice:'按住蓄力，放開拋竿',paused:false,pityReset:false})}
 press(){if(this.paused||this.phase==='done')return;this.held=true;
  if(this.phase==='idle'){this.phase='charge';this.charge=0;this.elapsed=0;this.notice='放開拋竿'}
  else if(this.phase==='wait'||this.phase==='nibble'){this.fail('太早了，等浮標沉下去再拉！')}
  else if(this.phase==='bite'){const ar=assists(this.rod,this.guard,this.rank);if(this.elapsed<=ar.bite){this.phase='reel';this.elapsed=0;this.needle=.46;this.stamina=this.maxStamina=CFG.stamina[this.rank]*(.85+.3*position(this.hooked.f,this.hooked.z));this.red=0;this.notice='按住收線、放開放線，維持綠色區'}else this.fail('太慢了，魚跑掉了')}
  else if(this.phase==='result'){this.phase='idle';this.lastCatch=null;this.held=false;this.notice='再拋一次！'}
 }
 release(){if(this.paused)return;this.held=false;if(this.phase==='charge'){const r=RODS[this.rod];this.distance=clamp(this.charge*(1+r.d),0,1);this.depth=this.distance<CFG.near?0:this.distance<CFG.mid?1:2;this.hooked=roll(this.spot,this.depth,this.bait,this.guard,this.fp,this.rod,this.week,this.random);this.rank=this.hooked.junk?0:this.hooked.rarity;this.nibbles=Math.floor(this.random()*(CFG.nibbles+1));this.phase='wait';this.elapsed=0;this.wait=rnd(...CFG.wait,this.random)*BAIT[this.bait].w;this.notice='等浮標沉下去再拉！'}}
 fail(n){this.phase='result';this.notice=n;this.elapsed=0;this.lastCatch=null;this.held=false}
 catch(){if(this.catches.length>=CFG.maxCatch){this.finish();return}const x=this.hooked;this.catches.push(x);this.score+=x.score;if(!x.junk){if(x.rarity===3){this.fp=0;this.pityReset=true;this.resetAt=Date.now()}else this.fp=Math.min(CFG.pity,this.fp+1)}this.phase='result';this.lastCatch=x;this.elapsed=0;this.held=false;this.notice=x.junk?'撿到'+JNAME[x.f]+'，水變乾淨了！＋5 分':'釣到了！ '+FISH[x.f].n+' '+x.z+' 公分'}
 finish(){this.phase='done';this.held=false;this.remaining=0}
 pause(){this.paused=true;this.held=false}
 resume(){this.paused=false;this.held=false}
 advance(dt){if(this.paused||this.phase==='done')return;let left=Math.min(dt,this.remaining);while(left>1e-7&&this.phase!=='done'){const s=Math.min(CFG.tick,left);this.step(s);left-=s}if(this.remaining<=1e-6)this.finish()}
 step(dt){this.remaining=Math.max(0,this.remaining-dt);this.elapsed+=dt;const phase=this.phase;
  if(phase==='charge'){const f=(this.elapsed/CFG.chargeCycle)%2;this.charge=f<=1?f:2-f}
  else if(phase==='wait'&&this.elapsed>=this.wait){this.phase=this.nibbles?'nibble':'bite';this.elapsed=0;if(this.nibbles)this.nibbles--;this.notice=this.phase==='bite'?'浮標沉下去了！快拉！':'輕啄！先等等'}
  else if(phase==='nibble'&&this.elapsed>=CFG.nibbleSec){this.phase='wait';this.elapsed=0;this.wait=rnd(...CFG.nibbleGap,this.random);this.notice='等真正咬鉤'}
  else if(phase==='bite'&&this.elapsed>assists(this.rod,this.guard,this.rank).bite)this.fail('太慢了，魚跑掉了')
  else if(phase==='reel'){const a=assists(this.rod,this.guard,this.rank),p=position(this.hooked.f,this.hooked.z),surge=CFG.struggle[this.rank]*(.65+.45*p+.45*Math.max(0,Math.sin(this.elapsed*5.7)+Math.sin(this.elapsed*2.9)));this.needle=clamp(this.needle+dt*((this.held?CFG.reelUp*a.speed:-CFG.reelDown)+surge),0,1);const h=a.green/2;if(this.needle>=.5-h&&this.needle<=.5+h)this.stamina=Math.max(0,this.stamina-dt);if(this.needle>CFG.red)this.red+=dt;else this.red=0;if(this.red>a.snap)this.fail('線斷掉了！保持綠色區再試一次');else if(this.stamina<=0)this.catch()}
  else if(phase==='result'&&this.elapsed>=CFG.resultSec){this.phase='idle';this.elapsed=0;this.lastCatch=null;this.notice='再拋一次！'}
 }
}
const api={FISH_CFG,FISH,RODS,BAIT,SPOTS,RAR,RICON,JUNK,JNAME,date,week,weekSpot,position,compareFish,betterFish,weights,roll,value,validateCatch,assists,Engine};
if(typeof module==='object'&&module.exports)module.exports=api;
root.FISH251=api;
if(typeof document==='undefined'||!document.getElementById('fishApp'))return;
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(id,cls='')=>'<img class="icon '+cls+'" src="img/ui/'+id+'.webp" alt="">',art=(id,cls='')=>'<img class="'+cls+'" src="img/fish/'+id+'.webp" alt="">';
const fishArt=f=>art(FISH[f]?'wild-'+f:f);
let P=null;try{P=parent!==window&&parent.__learn601}catch(e){}
let info=null,spot='stream',bait='worm',session=null,E=null,raf=0,last=0,lastDraw=0,busy=false,keep=new Set(),screen='menu',best={},frames=0,settled=false;
const call=(name,...args)=>{try{return P?.[name]?.(...args)}catch(e){return null}},sound=id=>call('fishSound',id);
const I={},loading={},load=key=>{if(I[key])return Promise.resolve(I[key]);return loading[key] ||= new Promise(ok=>{const im=new Image();im.onload=()=>{I[key]=im;ok(im)};im.onerror=()=>ok(null);im.src='img/fish/'+key+'.webp'})};
async function prime(spot,rod){await Promise.all(['spot-'+spot,'rod-'+rod,'float','splash'].map(load))}
const node=$('fishApp'),getInfo=()=>call('fishInfo')||{error:'請由 601 挑戰樂園進入釣魚'};
function show(k){screen=k;for(const el of node.querySelectorAll('[data-screen]'))el.hidden=el.dataset.screen!==k;if(k!=='play')stop()}
function notice(t){$('menuNotice').textContent=t||''}
function menu(){info=getInfo();show('menu');if(info.error){$('menuNotice').textContent=info.error;$('spotGrid').innerHTML='';$('menuSummary').textContent='';return}
 bait=info.stock?.[bait]>0||bait==='worm'?bait:'worm';notice('');$('menuSummary').innerHTML=ic('nav-aqua')+' 今日還能帶回 <b>'+info.keep+'</b> 條　'+ic('fish-market')+' '+info.market+'/'+CFG.marketMax+' 金幣　'+ic('rw-ticket')+' '+info.tickets+' 張';
 $('equipment').innerHTML=art('rod-'+info.rod)+' <b>'+esc(RODS[info.rod]?.n)+'</b>　'+art('bait-'+bait)+' '+esc(BAIT[bait].n);
 $('spotGrid').innerHTML=SPOTS.map(k=>{const fs=Object.values(FISH).filter(x=>x.spot===k);return '<button class="spot" data-spot="'+k+'">'+art('spot-'+k)+'<div><b>'+CFG.spots[k]+'</b> '+(info.weekSpot===k?ic('fish-week')+' 本週魚況':'')+'<small>圖鑑 '+fs.filter(f=>info.fb?.[f.id]).length+'/7</small><div class="fishmini">'+fs.map(f=>fishArt(f.id)).join('')+'</div></div></button>'}).join('');
 $('spotGrid').querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>{spot=b.dataset.spot;choose()});
 $('guardian').textContent=(info.guardText||'尚未設定守護魚')+(info.record?.fs?'｜本週個人最高 '+info.record.fs+' 分':'');
}
function choose(){info=getInfo();show('choose');$('chooseTitle').textContent=CFG.spots[spot];$('chooseScene').src='img/fish/spot-'+spot+'.webp';
 $('baitList').innerHTML=Object.entries(BAIT).map(([id,x])=>'<button class="baitpick '+(bait===id?'selected':'')+'" data-id="'+id+'" '+(id!=='worm'&&!(info.stock?.[id]>0)?'disabled':'')+'>'+art('bait-'+id)+'<b>'+x.n+'</b><small>'+(id==='worm'?'無限使用':'剩 '+Math.max(0,info.stock?.[id]||0)+' 份')+'</small></button>').join('');$('baitList').querySelectorAll('button').forEach(b=>b.onclick=()=>{bait=b.dataset.id;choose()});$('start').disabled=!info.canStart;$('start').textContent=info.canStart?'使用遊戲券・開始 5 分鐘':'遊戲券不足';$('chooseNotice').textContent=''
}
let shopMode='all';
function rodText(x){return '綠色區 +'+Math.round(x.g*100)+' 個百分點｜收線 +'+Math.round(x.s*100)+'%｜紅區容忍 +'+x.t+' 秒｜拋竿最遠 +'+Math.round(x.d*100)+'%'+(x.l>1?'｜顯示長度 +5%':'')}
function diffRod(x,current){const a=RODS[current],sg=n=>n>=0?'+'+n:String(n);return '和現在相比：綠色區 '+sg(Math.round((x.g-a.g)*100))+' 個百分點、收線 '+sg(Math.round((x.s-a.s)*100))+'%、紅區 '+sg(Number((x.t-a.t).toFixed(2)))+' 秒、拋竿 '+sg(Math.round((x.d-a.d)*100))+'%、顯示長度 '+sg(Math.round((x.l-a.l)*100))+'%'}
function baitText(id){return {worm:'沒有加成，無限使用',dough:'等魚時間縮短 25%',shrimp:'稀有以上機率 ×1.2',gold:'稀有以上 ×1.4；傳說再 ×1.5'}[id]}
function shop(mode='all'){shopMode=mode;info=getInfo();if(info.error){menu();return}show('shop');$('shopTitle').textContent=mode==='all'?'釣具店':'我的釣具';$('shopCoins').innerHTML=ic('rw-coin')+' '+info.coins;
 $('rodList').innerHTML=Object.entries(RODS).filter(([k])=>mode==='all'||info.own?.[k]).map(([k,r])=>'<article>'+art('rod-'+k)+'<div><b>'+ic('rarity-'+RICON[r.r])+' '+r.n+'</b><p>'+rodText(r)+'</p><small>'+diffRod(r,info.rod)+'</small></div><button data-rod="'+k+'" '+((info.rod===k||(!info.own?.[k]&&info.coins<r.p))?'disabled':'')+'>'+(info.rod===k?'裝備中':info.own?.[k]?'裝備':info.coins<r.p?'還差 '+(r.p-info.coins):'購買 '+r.p)+'</button></article>').join('');
 $('baitShop').innerHTML=Object.entries(BAIT).map(([k,b])=>'<article>'+art('bait-'+k)+'<div><b>'+ic('rarity-'+RICON[b.r])+' '+b.n+'</b><p>'+baitText(k)+'</p><small>'+(k==='worm'?'無限使用':'庫存 '+Math.max(0,info.stock?.[k]||0)+' 份')+'</small></div>'+(k==='worm'||mode!=='all'?'':'<select data-qty="'+k+'" aria-label="購買數量">'+[1,3,5,10].map(n=>'<option value="'+n+'">'+n+' 份</option>').join('')+'</select><button data-bait="'+k+'" '+(info.coins<b.p?'disabled':'')+'>'+(info.coins<b.p?'還差 '+(b.p-info.coins):'購買 '+b.p)+'</button>')+'</article>').join('');
 $('rodList').querySelectorAll('[data-rod]').forEach(b=>b.onclick=()=>{const k=b.dataset.rod,r=call(info.own?.[k]?'fishEquip':'fishBuy','rod',k,1);$('shopNotice').textContent=r?.ok?'完成！':r?.error||'目前無法購買';shop(shopMode)});
 $('baitShop').querySelectorAll('[data-bait]').forEach(b=>{const k=b.dataset.bait,sel=$('baitShop').querySelector('[data-qty="'+k+'"]'),refresh=()=>{const price=BAIT[k].p*+sel.value;b.disabled=info.coins<price;b.textContent=b.disabled?'還差 '+(price-info.coins)+' 金幣':'購買 '+price+' 金幣'};sel.onchange=refresh;refresh();b.onclick=()=>{const n=+sel.value,r=call('fishBuy','bait',k,n);$('shopNotice').textContent=r?.ok?'已購買 '+n+' 份':r?.error||'購買失敗';shop(shopMode)}})
}
async function start(){if(busy)return;busy=true;$('start').disabled=true;try{const r=await call('fishStart',bait,spot,window);if(!r?.ok){$('chooseNotice').textContent=r?.error||'無法開始';return}session=r;info=r.info;best={...info.fb};E=new Engine({spot,rod:r.rod,bait,guard:r.guard,fp:r.fp,week:r.week,duration:r.seconds});settled=false;$('catchNote').dataset.key='';await prime(spot,r.rod);show('play');$('playBait').innerHTML=art('bait-'+bait)+' '+BAIT[bait].n;$('playName').textContent=CFG.spots[spot];resize();sound('ticket');startLoop()}finally{busy=false;$('start').disabled=false}}
const canvas=$('pondCanvas'),ctx=canvas.getContext('2d');
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(screen==='play')resize()}).observe(canvas.parentElement);
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(CFG.maxDPR,devicePixelRatio||1);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));draw()}
function draw(){if(!E||screen!=='play')return;const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);const bg=I['spot-'+spot];if(bg){const scale=Math.max(W/bg.width,H/bg.height),bw=bg.width*scale,bh=bg.height*scale;ctx.drawImage(bg,(W-bw)/2,(H-bh)/2,bw,bh)}else{ctx.fillStyle='#2a8ead';ctx.fillRect(0,0,W,H)}
 ctx.save();ctx.strokeStyle='#f8ffff24';ctx.lineWidth=Math.max(1,W/900);for(let i=0;i<4;i++){const y=H*(.45+i*.10),x=W*(.19+i*.16)+(call('gameReducedMotion')?0:Math.sin(E.elapsed+i)*W*.012);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+W*.06,y);ctx.stroke()}ctx.restore();
 const sx=E.distance??.55,z=.52+(.37*(1-sx)),x=.43-sx*.12,y=z,phase=E.phase,t=E.elapsed,rod=I['rod-'+E.rod],fl=I.float,sp=I.splash;
 const rodSize=Math.min(W*.58,H*.90),rx=W-rodSize*.96,ry=H-rodSize*.96,tx=rx+rodSize*CFG.tip,ty=ry+rodSize*CFG.tip;
 if(['wait','nibble','bite','reel'].includes(phase)){const fy=y*H+(phase==='bite'?H*.025:Math.sin(t*5)*H*.004+(phase==='nibble'?Math.sin(t*30)*H*.009:0)),fx=x*W+(phase==='reel'?Math.sin(t*13)*W*.007:0),fs=Math.max(16*devicePixelRatio,H*(.075-.035*sx));ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+fx)/2,(ty+fy)/2+(phase==='reel'?0:H*.09),fx,fy);ctx.strokeStyle='#f9f7dfdb';ctx.lineWidth=Math.max(1,W/700);ctx.stroke();if(fl){ctx.save();if(phase==='bite'){ctx.beginPath();ctx.rect(fx-fs/2,fy-fs*.6,fs,fs*.47);ctx.clip()}ctx.drawImage(fl,fx-fs/2,fy-fs*.6,fs,fs);ctx.restore()}if(sp&&phase==='bite'){const f=call('gameReducedMotion')?1:Math.min(3,Math.floor(t*9));const sd=H*(.22-.08*sx);ctx.drawImage(sp,f*256,0,256,256,fx-sd/2,fy-sd*.89,sd,sd)}}
 if(rod)ctx.drawImage(rod,rx,ry,rodSize,rodSize);
 if(E.phase==='result'&&E.lastCatch){const k=FISH[E.lastCatch.f]?'wild-'+E.lastCatch.f:E.lastCatch.f,im=I[k];if(im){const s=Math.min(W*.55,H*.8),p=Math.min(1,E.elapsed/.65),jump=call('gameReducedMotion')?0:Math.sin(Math.PI*p)*H*.12;ctx.drawImage(im,W*.5-s/2,H*.39-s/2-jump,s,s)}else load(k)}
}
function update(){const phase=E.phase;const t=Math.ceil(E.remaining);$('clock').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');$('score').textContent=E.score;$('phaseNote').textContent=E.notice;
 const reel=phase==='reel',charge=phase==='charge';$('chargebar').hidden=!charge;$('chargeFill').style.width=(E.charge*100)+'%';if(charge){const d=Math.min(1,E.charge*(1+RODS[E.rod].d));$('phaseNote').textContent='蓄力 '+Math.round(E.charge*100)+'%・'+(d<CFG.near?'淺水':d<CFG.mid?'中水':'深水')}$('tensionArea').hidden=!reel;if(reel){const a=assists(E.rod,E.guard,E.rank);$('green').style.left=(50-a.green*50)+'%';$('green').style.width=(a.green*100)+'%';$('needle').style.left=(E.needle*100)+'%';$('stamina').style.width=(100*E.stamina/E.maxStamina)+'%'}
 $('action').textContent=phase==='idle'||charge?'按住蓄力・放開拋竿':phase==='reel'?(E.held?'收線中・放開放線':'按住收線'):phase==='bite'?'現在拉！':phase==='result'?'繼續拋竿':'等浮標沉下去';
 if(E.lastCatch&&phase==='result'){const x=E.lastCatch;let text=x.junk?'清理水域 +5 分':RAR[x.rarity]+'・'+x.z+' 公分';if(!x._shown){x._shown=true;x._new=!best[x.f]&&!x.junk;x._best=!x.junk&&x.z>(best[x.f]||0);if(!x.junk)best[x.f]=Math.max(best[x.f]||0,x.z);sound('win')}if(x._new)text+='・NEW';else if(x._best)text+='・新紀錄！';if($('catchNote').dataset.key!==String(E.catches.length)){ $('catchNote').innerHTML=fishArt(x.f)+' <b>'+esc(x.junk?JNAME[x.f]:FISH[x.f].n)+'</b> '+esc(text);$('catchNote').dataset.key=String(E.catches.length)}$('catchNote').hidden=false}else $('catchNote').hidden=true;
 if(phase==='done'){settleScreen();return}
}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
function loop(t){raf=0;if(screen!=='play'||E.paused||document.hidden)return;if(!last)last=t;const dt=Math.max(0,(t-last)/1000);last=t;E.advance(dt);if(t-lastDraw>=1000/30){lastDraw=t;frames++;update();draw()}if(screen==='play'&&!E.paused)raf=requestAnimationFrame(loop)}
function startLoop(){stop();raf=requestAnimationFrame(loop)}
function pause(){if(screen!=='play'||!E||E.phase==='done')return;E.pause();stop();$('pauseVeil').hidden=false}
function resume(){if(!E||screen!=='play')return;$('pauseVeil').hidden=true;E.resume();startLoop()}
function settleScreen(){show('settle');$('pauseVeil').hidden=true;info=getInfo();keep=new Set();settled=false;$('settleNotice').textContent='';renderSettle()}
function renderSettle(){const limit=info.keep;const sold=E.catches.reduce((n,x,i)=>n+(!x.junk&&!keep.has(i)?value(x):0),0);$('settleTop').innerHTML=ic('nav-aqua')+' 選擇帶回 '+keep.size+'/'+limit+' 條；其餘賣給魚市場';
 const rows=[[],[],[]];E.catches.forEach((x,i)=>{const group=x.junk?2:keep.has(i)?0:1;rows[group].push('<label class="catchRow">'+fishArt(x.f)+'<span><b>'+esc(x.junk?JNAME[x.f]:FISH[x.f].n)+'</b><small>'+(!x.junk?RAR[x.rarity]+'・'+x.z+' 公分':'垃圾・只給分數')+'｜'+x.score+' 分</small></span>'+(!x.junk?'<input type="checkbox" aria-label="帶回 '+esc(FISH[x.f].n)+'" data-i="'+i+'" '+(keep.has(i)?'checked':keep.size>=limit?'disabled':'')+'><em>'+(keep.has(i)?'帶回':'出售 '+value(x))+'</em>':'')+'</label>')});
 $('catchList').innerHTML=['帶回水族箱','賣給魚市場','清理的垃圾'].map((n,i)=>'<h3>'+ic(['nav-aqua','fish-market','ic-water-drop'][i])+' '+n+'</h3>'+(rows[i].join('')||'<p class="hint">'+(i===0?'在下方勾選想帶回的魚。':'這一區沒有漁獲。')+'</p>')).join('');
 $('catchList').querySelectorAll('input').forEach(b=>b.onchange=()=>{const i=+b.dataset.i;if(b.checked&&keep.size<limit)keep.add(i);else keep.delete(i);renderSettle()});$('total').innerHTML='本場總分 <b>'+E.score+'</b>　'+ic('rw-coin')+' 預計賣魚 '+Math.min(Math.max(0,CFG.marketMax-info.market),sold)+' 金幣';$('fullMarket').textContent=info.market>=CFG.marketMax?'今天魚市場的收購金額已經滿了，明天再來':sold>CFG.marketMax-info.market?'超過今天上限的部分仍收購，不再給金幣':''
}
async function finish(){if(busy||settled)return;busy=true;$('finish').disabled=true;try{const r=await call('fishCatch',{id:session.id,catches:E.catches.map(x=>({f:x.f,zr:x.zr,z:x.z})),keep:[...keep]},window);if(!r?.ok){$('settleNotice').textContent=r?.error||'暫時無法結算，請再試一次';return}settled=true;$('settleNotice').textContent='已帶回 '+r.kept+' 條；'+(r.pending?'魚市場收入待連線後入帳（請在隔天結束前同步）':'賣魚得到 '+r.coins+' 金幣')+'。本場 '+r.score+' 分';if(!r.pending&&r.coins<r.sold)$('fullMarket').textContent='今天魚市場的收購金額已經滿了，明天再來';$('finish').hidden=true;$('doneBack').hidden=false;sound('win')}finally{busy=false;$('finish').disabled=false}}
async function board(){show('board');$('boards').textContent='讀取中…';const v=await call('fishBoard');if(screen!=='board')return;if(!v){$('boards').textContent='暫時無法讀取排行榜';return}const row=(x,i,fish)=>'<div class="boardRow"><b>'+String(1+(fish?v.big.filter(y=>position(y.fz.f,y.fz.zr)>position(x.fz.f,x.fz.zr)).length:v.score.filter(y=>y.fs>x.fs).length))+'</b><span>'+esc(x.seat)+' 號</span>'+art('rod-'+(fish?x.fz.r:x.fr))+(fish?fishArt(x.fz.f)+' '+esc(FISH[x.fz.f]?.n)+' '+x.fz.z+' 公分':'<strong>'+x.fs+' 分</strong>')+'</div>';$('boards').innerHTML='<h3>本週最高一場總分</h3>'+ (v.score.map((x,i)=>row(x,i,false)).join('')||'還沒有紀錄')+'<h3>本週最大的魚</h3>'+(v.big.map((x,i)=>row(x,i,true)).join('')||'還沒有紀錄')}
function help(){ $('help').hidden=false }
$('helpClose').onclick=()=>{$('help').hidden=true};$('helpBtn').onclick=help;$('shopsBtn').onclick=()=>shop();$('ownBtn').onclick=()=>shop('own');$('shopBack').onclick=menu;$('boardBtn').onclick=board;$('boardBack').onclick=menu;$('chooseBack').onclick=menu;$('start').onclick=start;$('pause').onclick=pause;$('resume').onclick=resume;$('finish').onclick=finish;$('doneBack').onclick=()=>{$('finish').hidden=false;$('doneBack').hidden=true;session=null;E=null;menu()};
const action=$('action');
action.onpointerdown=e=>{e.preventDefault();action.setPointerCapture?.(e.pointerId);E?.press();update()};
action.addEventListener('pointerup',e=>{e.preventDefault();E?.release();if(E&&screen==='play')update()});
for(const k of ['pointercancel','lostpointercapture'])action.addEventListener(k,()=>{if(!E)return;E.held=false;if(E.phase==='charge'){E.phase='idle';E.notice='按住蓄力，放開拋竿'}if(screen==='play')update()});
document.addEventListener('keydown',e=>{if(screen!=='play'||e.repeat||e.code!=='Space')return;e.preventDefault();E?.press();update()});document.addEventListener('keyup',e=>{if(screen!=='play'||e.code!=='Space')return;e.preventDefault();E?.release()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',()=>{stop();E?.pause()});window.addEventListener('resize',resize);
root.fishDebug=()=>({screen,phase:E?.phase,remaining:E?.remaining,frames,engine:E});
menu();if(P){const key='learn601_fishhelp_'+call('seat');try{if(!localStorage.getItem(key)){localStorage.setItem(key,'1');help()}}catch(e){}}
})(typeof window!=='undefined'?window:globalThis);
