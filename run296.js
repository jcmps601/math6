/* 601 雙跑酷。僅在平台頁執行。老師可在這裡指定科目 quick（預設國語記憶＋數學觀念）或 math/zh/en/sci/soc，
   unit 填目前範圍的 key（如 zh2 或 u6），null 表示該科目前範圍。每局券數用 cost。 */
window.Run296=(()=>{
 const cfg={subject:'quick',unit:null,grade:6,cost:1,outfit:[0,300,600,1000,1500,2000,3000,4000,6000],fx:[0,20,40,60,90,120,160,220,300],draw:500,refund:150,rare:.05};
 const num=(x,max=1e9)=>Number.isFinite(+x)?Math.max(0,Math.min(max,Math.floor(+x))):0;
 const fields={stars:3,bestPct:100,unlockPct:100,cleared:1,bestCoins:9999};
 const stageCount=44,starCap=stageCount*fields.stars;
 const catalog={
  outfit:['叢林探險家','珊瑚海岸','薄荷森林','極地冰川','日落峽谷','月光忍者','熔岩騎士','星雲法師','黃金傳奇'],
  trail:['無拖尾','海浪','焰火','薄荷','蜜糖','櫻花','冰晶','紫電','極光','流螢','泡泡','彩虹流星','黃金星河'],
  fx:['原始光帶','冰晶碎片','噴射火焰','翡翠藤蔓','音符跳拍','幻影分身','櫻吹雪','彩虹緞帶','星座連線']
 };
 const counts=(a,b)=>{
  const map={};for(const v of [a,b])for(const [k,n] of Object.entries(v||{}))
   if(/^d[a-z0-9]+$/.test(k))map[k]=Math.max(num(map[k]),num(n));
  return map
 };
 function union(a,b,size){
  const m={};for(let i=1;i<size;i++)if(a?.[i]||b?.[i])m[i]=1;
  return m
 }
 function latest(a,b,owned){
  const read=x=>{const id=num(x?.id);return {id:owned[id]?id:0,ts:num(x?.ts,1e14)}};
  const x=read(a),y=read(b);return x.ts>y.ts||x.ts===y.ts&&x.id>y.id?x:y
 }
 const add=m=>Object.values(m).reduce((s,x)=>s+x,0);
 const spent=(o,prices)=>Object.keys(o).reduce((s,k)=>s+prices[k],0);
 const forgeSlots=["hat","hat","hat","hat","hat","hat","hat","hat","ship","ship","ufo","robot","spider","wave","ball","swing","ship","ship","ufo","ufo","ufo","robot","robot","robot","spider","spider","spider","wave","wave","wave","ball","ball","ball","swing","swing","swing","sub","sub","sub","sub","flux","flux","flux","flux","meteor","meteor","meteor","meteor"];
 const forgePrice=[60,90,120,180,240,300,480,900,210,540,240,420,420,360,270,540,270,420,270,420,540,210,270,540,210,270,540,210,270,540,210,420,540,210,270,420,210,270,420,540,210,270,420,540,210,270,420,540];
 function gearMerge(a={},b={}){
  const paid={},worn={};
  for(let i=0;i<forgePrice.length;i++){
   const price=Math.max(num(a.paid?.[i],100000),num(b.paid?.[i],100000));
   if(price)paid[i]=price
  }
  for(const slot of new Set(forgeSlots)){
   for(const v of [a.worn?.[slot],b.worn?.[slot]]){
    if(!v||!Number.isInteger(v.id)||!(v.id===-1||paid[v.id]&&forgeSlots[v.id]===slot))continue;
    const ts=num(v.ts,1e14),prior=worn[slot];
    if(!prior||ts>prior.ts||ts===prior.ts&&v.id>prior.id)worn[slot]={id:v.id,ts}
   }
  }
  return {paid,worn}
 }

 // Ownership is a union, spending is derived once per item, equipment merges per slot.
 const kitPrices=[[800,1100,1400,1800,2200,2600,3100,3600,4200,5000],[2000,2600,3400,4200,5000,6000,7200,8400,10000,12000],[1500,2000,2600,3200,4000,5000,6000],[3000,5000,8000],[15000,18000,22000,26000,30000]];
 function kitMerge(a,b){
  const paid={},wear={};
  kitPrices.forEach((prices,s)=>{
   prices.forEach((cost,j)=>{
    const key=s+'-'+(j+1);
    if(a?.paid?.[key]===cost||b?.paid?.[key]===cost)paid[key]=cost
   });
   for(const v of [a?.wear?.['s'+s],b?.wear?.['s'+s]]){
    if(!v||!Number.isInteger(v.id)||v.id<0||v.id&&!paid[s+'-'+v.id])continue;
    const ts=num(v.ts,1e14),old=wear['s'+s];
    if(!old||ts>old.ts||ts===old.ts&&v.id>old.id)wear['s'+s]={id:v.id,ts}
   }
  });
  return {paid,wear}
 }
 function kitWear(g,s,id,stamp){
  const k='s'+s;g.wear[k]={id,ts:Math.max(stamp,(g.wear[k]?.ts||0)+1)}
 }

function balance(r,pk){
  const p=r.pk;
  return pk?add(p.e)+cfg.refund*add(p.rf)-spent(p.o,cfg.outfit)-cfg.draw*add(p.g)-add(p.kit?.paid||{}):total(r)-spent(r.jz.o,cfg.fx)-add(r.jz.gear?.paid||{})
 }
 function lottery(u){
  if(u<cfg.rare)return 11;
  if(u<2*cfg.rare)return 12;
  return 1+Math.min(9,Math.floor(10*(u-2*cfg.rare)/(1-2*cfg.rare)))
 }
 function played(r={}){
  return [!!(r.distance||r.pk?.played||r.pk?.mc),!!(r.bestEndless||r.jz?.played||Object.keys(r.coins||{}).length||Object.keys(fields).some(k=>r[k]?.some?.(Boolean)))]
 }

 function merge(a={},b={}){
  a=a||{};b=b||{};
  const r={};
  for(const [key,max] of Object.entries(fields))r[key]=Array.from({length:stageCount},(_,i)=>{
   const n=Math.max(num(a[key]?.[i],max),num(b[key]?.[i],max));return key==='cleared'?!!n:n
  });
  for(const key of ['distance','bestEndless'])r[key]=Math.max(num(a[key]),num(b[key]));
  // One bit per chapter. Older star totals alone do not record respawns.
r.perfect334=num(a.perfect334,7)|num(b.perfect334,7);
  const crownBits=v=>Number.isInteger(v)&&v>0&&v<1073741824?v:0;
  r.crowns379=crownBits(a.crowns379)|crownBits(b.crowns379);
  const skyBits=v=>Number.isInteger(v)&&v>0&&v<2048?v:0;
  const skyCrowns=skyBits(a.skyCrowns391)|skyBits(b.skyCrowns391);
  if(skyCrowns)r.skyCrowns391=skyCrowns;
  r.coins={};
  for(const v of [a,b])for(const [id,n] of Object.entries(v.coins||{}))if(/^d[a-z0-9]+$/.test(id))r.coins[id]=Math.max(num(r.coins[id]),num(n));
  const skin=(+a.ts||0)>(+b.ts||0)?a:b;
  r.skinIdx=num(skin.skinIdx,100);r.ts=num(skin.ts,1e14);
  const p=a.pk||{},q=b.pk||{},j=a.jz||{},k=b.jz||{};
  const pk=r.pk={e:counts(p.e,q.e),g:counts(p.g,q.g),rf:counts(p.rf,q.rf),o:union(p.o,q.o,catalog.outfit.length),d:union(p.d,q.d,catalog.trail.length),mc:Math.max(num(p.mc,3000),num(q.mc,3000)),played:Math.max(num(p.played,1),num(q.played,1))};
  for(const d in pk.rf)pk.rf[d]=Math.min(pk.rf[d],pk.g[d]||0);
  if(p.kit||q.kit)pk.kit=kitMerge(p.kit,q.kit);
  pk.outfit=latest(p.outfit,q.outfit,pk.o);pk.trail=latest(p.trail,q.trail,pk.d);
  const jz=r.jz={o:union(j.o,k.o,catalog.fx.length),played:Math.max(num(j.played,1),num(k.played,1))};
  if(j.gear||k.gear)jz.gear=gearMerge(j.gear,k.gear);
  jz.fx=latest(j.fx,k.fx,jz.o);

  return typeof KV==='function'&&KV()<391?stored391(r):r
 }
 // Avoid making an otherwise v390-compatible local save require an update
 // just because merge padded the five arrays. Never trim actual progress.
 function stored391(r){
  if(r.skyCrowns391||Object.keys(fields).some(k=>r[k].slice(33).some(Boolean)))return r;
  for(const k of Object.keys(fields))r[k].length=33;
  return r
 }
 const total=r=>Object.values(r.coins).reduce((a,b)=>a+b,0);
 const stars=r=>r.stars.reduce((a,b)=>a+b,0);
 function stat(a={},b={}){
  const out={};for(const k of ['r296','j296','e296']){
   const n=Math.max(num(a?.[k]),num(b?.[k]));if(n)out[k]=n
  }return out
 }
 function mine(){
  if(!user||isTest(user.seat)||!sum?.run296)return {};
  const r=merge(sum.run296);return stat({r296:r.distance,j296:stars(r),e296:r.bestEndless})
 }
 // 只讀目前可練的單元。沿用題庫原有四個選項，不帶入練習流程。
 const pools=new WeakMap();
 function shortPool(u){
  if(pools.has(u))return pools.get(u);
  const result=[],math=u.s==='math',zh=u.s==='zh';
  const items=math?(u.key==='u5'?window.M5:u.key==='u6'?window.M6:[]):Object.values(u.g).flatMap(fn=>fn.sources||[]);
  for(const it of items||[]){
   if(!it||it.grp||it.img||it.html||it.au||it.audio||it.passage||it.reveal||it.opts?.length!==4||!it.opts.includes(it.a))continue;
   if(zh&&/哪一組|錯誤|不同|不相同|不一樣|不恰當|相同的是|其他三個|何者有誤/.test(it.q))continue;
   if(zh&&!['字音','部首','字形','字音與字義','成語意思與字形','詞語用法','課文填空'].includes(it.t))continue;
   const words=[it.q,it.big||'',...it.opts];
   if(words.some(v=>typeof v!=='string'||/<|>|[|]|如圖|圖中|下圖|看圖|聽力|畫線|底線|短文|根據文章|閱讀|選出錯誤|不正確|哪一個不是/.test(v)))continue;
   const text=it.big&&it.q.includes(it.big)?it.q:words.slice(0,2).join(' ').trim(),opts=it.opts.map(x=>x.trim());
   if(!text||text.length>36||opts.some(x=>!x||x.length>13)||new Set(opts).size!==4||opts.join('').length+text.length>66)continue;
   if(math){
    // 明確限定只需辨認比的前後項，或直接比較扇形性質。
    const ratio=u.key==='u5'&&it.t==='比的記法'&&/比是|比為/.test(text)&&opts.every(x=>/^\d{1,2}\s*：\s*\d{1,2}$/.test(x));
    const sector=u.key==='u6'&&/同一個圓|同一圓|扇形的定義|扇形是由/.test(text)&&/最大|最小|愈大|何者正確|弧長會變成原來的幾倍|何者是/.test(text);
    if(!(ratio||sector)||/[×÷＋＝]|3\.14|公分|公尺|平方|[0-9]\.[0-9]/.test(words.join('')))continue
   }
   const ans=it.a.trim(),sol=[].concat(it.exp||[]).join(' ');
   result.push({question:text,options:opts,answer:ans,explanation:sol&&!/[<>]/.test(sol)?sol.slice(0,100):'答案是「'+ans+'」。',subject:subjOf(u.s).n,unit:u.name})
  }
  pools.set(u,result);return result
 }
 function question(opts,used){
  const mix=opts.subject==='quick',items=UN.filter(u=>u.g&&u.types?.length&&live(u)&&!isMix(u)&&u!==AMU&&u!==WB&&(mix?['zh','math'].includes(u.s):u.s===opts.subject)&&(!opts.unit||u.key===opts.unit||u.name===opts.unit)).flatMap(shortPool).filter(q=>!used.has(q.question));
  if(!items.length)return null;
  // 一般復活優先用國語，約十分之一用不需筆算的數學觀念題。
  const preferred=mix?items.filter(q=>q.subject==='國語'):items;
  const group=mix&&Math.random()<.10?items.filter(q=>q.subject==='數學'):preferred;
  const q=pick(group.length?group:items),options=shuf(q.options.slice());
  used.add(q.question);
  return {question:q.question,options,answerIndex:options.indexOf(q.answer),explanation:q.explanation,subject:q.subject,unit:q.unit}
 }

 function pick(a){return a[Math.floor(Math.random()*a.length)]}
 // 每個 iframe 獨立保管該局。節奏重開會先驗券，原局交卷後才切到新局。
 let current=null;
 function release(){current?.leave351?.(true);current=null}
 function submit(id,key,result){
  if(!current||current.id!==id||current.key!==key)return null;
  return current.finish(result)
 }
 const passes317=new Map(), picked324=new Map();
 const canStudio324=()=>!!(typeof testEntrance!=='undefined'&&testEntrance&&user&&[98,99].includes(+user.seat)&&isTest(user.seat));
 const paceFile='paoku-trial366.html';
 const studioFile='jiezou-trial324.html';
 function attach(w,id){
  const owner=user,frame=document.getElementById('vframe'),pk=id==='paoku';
  const valid=()=>owner&&owner===user&&sum&&vt?.id===id&&frame.isConnected&&frame.contentWindow===w&&w.document===doc;
  const doc=w.document;
  if(!valid())return;
  if(pk&&vt.f==='paoku.html'&&typeof pkAllowed==='function'&&pkAllowed())w.RunPK=PK601.bind(valid,vt.pkJoin);
  const pace=pk&&w.location.pathname.endsWith('/'+paceFile);
  if(pace||pk&&vt.f==='paoku.html'){
   const allowed=()=>valid()&&(pace?canStudio324()&&vt.f===paceFile:vt.f==='paoku.html');
   if(!allowed())return;
   w.Pace366={allowed,best:num(sum.run296?.distance),read:async()=>{
    if(!allowed())return [];
    const rows=await window.__learn601.board('paoku');
    if(!allowed()||!rows)return [];
    return SEATS.flat().filter(s=>!isTest(s)&&+s!==+owner.seat&&num(rows[s]?.r296)).map(s=>{
     const {fr,tt}=lkOf(s);
     const d=num(rows[s].r296),rank=1+SEATS.flat().filter(k=>!isTest(k)&&num(rows[k]?.r296)>d).length;
     return {seat:+s,d,rank,title:LK[tt]?.n||'',fr}
    })
   }}
  }
  const studio=!pk&&w.location.pathname.endsWith('/'+studioFile);
  if(studio&&(!canStudio324()||vt.f!==studioFile))return;

  let active=null,next=null,bank=total(merge(sum.run296));
  const used=new Set(),test=isTest(owner.seat);if(test)bank=50000;
  const passKey='learn601_jz317_'+owner.seat+'_'+DEV;
  // 舊票維持正的到期時間。暫停用負的剩餘毫秒，沿用同一座號與裝置的儲存鍵。
  // 同一張闖關券回平台再進入，沿用尚未過關的金幣位置；不寫入雲端。
  const coinKey=passKey+'_picked324';
  const masks=()=>picked324.get(coinKey)||LS.get(coinKey,{})||{};
  function saveMasks(m){
   if(LS.set(coinKey,m))picked324.delete(coinKey);
   else{LS.del(coinKey);picked324.set(coinKey,m)}
  }
  function readPass(){
   if(pk||test||!valid())return 0;
   const v=LS.get(passKey,passes317.get(passKey)||0);
   if(!Number.isSafeInteger(v))return 0;
   const left=v<0?-v:v-Date.now();
   return left>0&&left<=300000?v:0
  }
  function writePass(v){
   if(LS.set(passKey,v))passes317.delete(passKey);
   else{LS.del(passKey);passes317.set(passKey,v)}
   return v
  }
  function resumePass(v){return v<0?writePass(Date.now()-v):v}
  function pauseClock(hold,expected){
   if(pk||test||!valid()||current?.key!==key||active?.ctx.mode!=='level')return 0;
   const v=readPass();
   if(!hold)return resumePass(v);
   if(v<=0||v!==expected)return v;
   return writePass(-Math.max(0,v-Date.now()))
  }
  const status=()=>{const v=readPass();return {levelUntil:Math.max(0,v),heldMs:Math.max(0,-v),cost:cfg.cost,tickets:valid()?(test?'∞':num(sum.tk)):0,...(test?{message:'測試帳號免扣券'}:{})}};
  let trial=test?merge({pk:{e:{demo:pk?300000:50000}},coins:{demo:50000}}):null;
  const blocked=()=>!valid()||current?.key!==key||unitCommitting||verForce||qVerHold||num(sum.kv)>KV();
  const read=()=>merge(test?trial:sum.run296);
  const storeRun=r=>{sum.run296=sum.kv>=391?r:stored391(r)};
  const write=r=>{if(test)trial=r;else{storeRun(r);saveSum(true)}};
  // 同一座號與裝置只由一個跑酷頁管理未結算的快照。
  const slot351='learn601_run351_'+owner.seat+'_'+DEV;
  let unlock351,closed351=false,restored351=0;
  function clear351(run){
   if(!test&&pk&&run&&LS.get(slot351,null)?.rid===run.rid)LS.del(slot351);
  }
  function leave351(discard){
   if(discard)clear351(active);
   closed351=true;unlock351?.();
  }
  function snap351(v){
   if(!pk||test||closed351||!active||blocked()||!v)return;
   const data={rid:active.rid,base:active.base351,ts:Date.now()};
   for(const k of ['distance','coins','score','revivesUsed','questionsCorrect','questionsAnswered'])data[k]=num(v[k]);
   if(Number.isSafeInteger(v.bonusScore)&&v.bonusScore>=0)data.bonusScore=num(v.bonusScore);
   if(data.distance>0)return LS.set(slot351,data)
  }
  function archiveResult(k,data){
   const saved=LS.get(k,null)
   if(saved?.rid===data.rid&&LS.set(k+'_archive_'+(data.rid||uid()),data))LS.del(k)
   if(active?.rid===data.rid)active=null
   if(k===resultKey)pendingResult=null
   return true
  }
  function replaySaved(k,data,value){
   const tries=(data.tries|0)+1
   try{if(tries<=3&&finish(value))return true}catch{}
   active=null
   data.tries=tries
   if(tries>=3)return archiveResult(k,data)
   if(LS.get(k,null)?.rid===data.rid)LS.set(k,data)
   return false
  }
  function restore351(){
   if(blocked()||closed351)return false;
   const v=LS.get(slot351,null);if(!v)return true;
   if(!/^[a-zA-Z0-9_-]{6,80}$/.test(v.rid||'')||!Number.isSafeInteger(v.ts)||!['distance','coins','score','base'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0&&v[k]<=1e9)||!v.distance)return archiveResult(slot351,v);
   const before=num(read().pk.e[DEV]);
   if(before<v.base)return archiveResult(slot351,v);

   active={rid:v.rid,ctx:{},base351:v.base};
   // Older snapshots include bonuses only in the final score.
   const score=Number.isSafeInteger(v.bonusScore)&&v.bonusScore>=0?num(v.distance+10*v.coins+v.bonusScore):v.score;
   const res=replaySaved(slot351,v,{...v,score,game:'shenmiao-runner'});
   if(res&&v.tries!==3)restored351=v.distance;
   return !!res
  }
  async function open351(){
   if(!pk||test)return true;
   if(!navigator.locks?.request){restore351();return true}
   return new Promise(resolve=>{
    navigator.locks.request(slot351,{ifAvailable:true},lock=>{
     if(!lock||closed351){resolve(false);return}
     const held=new Promise(done=>unlock351=done);
     restore351();resolve(true);return held
    }).catch(()=>resolve(false))
   })
  }


  function inventory(){
   if(blocked())return null;
   const r=read(),v=pk?r.pk:r.jz;
   return {money:Math.max(0,balance(r,pk)),trial:test,kitPrices:pk?kitPrices.map(a=>a.slice()):undefined,price:pk?cfg.outfit.slice():cfg.fx.slice(),
    draw:cfg.draw,refund:cfg.refund,names:catalog[pk?'outfit':'fx'].slice(),trails:catalog.trail.slice(),...v}
  }
  function shop(action,kind,id){
   if(test||action==='equip')return shopStep(action,kind,id);
   const roll=action==='draw'?Math.random():0;
   return pay330(()=>shopStep(action,kind,id,roll),()=>!blocked()&&!active&&!next)
    .then(result=>result||{ok:false,message:'餘額或商品已變更，請重新確認'})
  }
  function shopStep(action,kind,id,roll){if(typeof studyConnected==='function'&&!studyConnected())return {ok:false,message:'請連線後再玩'};
   if(blocked()||active||next)return {ok:false,message:'請回平台重新進入'};
   const r=read(),v=pk?r.pk:r.jz,cash=balance(r,pk);
   const fail=message=>({ok:false,message});
   let message;
   if(action==='draw'&&pk){
    if(cash<cfg.draw)return fail('跑酷金幣不足');
    id=lottery(roll??Math.random());v.g[DEV]=num(v.g[DEV])+1;
    if(v.d[id]){v.rf[DEV]=num(v.rf[DEV])+1;message='已經有了，退回 '+cfg.refund+' 枚'}
    else{v.d[id]=1;message='解鎖「'+catalog.trail[id]+'」'}
   }else{
    if(!(pk?['outfit','trail']:['fx']).includes(kind)||!Number.isInteger(id)||id<0||id>=catalog[kind].length)return fail('無效的選擇');
    const owned=kind==='trail'?v.d:v.o;
    if(action==='buy'&&kind!=='trail'){
     if(!id||owned[id])return fail('已經擁有了');
     if(cash<cfg[kind][id])return fail((pk?'跑酷':'節奏')+'金幣不足');
     owned[id]=1
    }else if(action!=='equip'||id&&!owned[id])return fail('尚未解鎖');
    if(pk&&kind==='outfit'&&v.kit?.wear?.s4?.id)kitWear(v.kit,4,0,Date.now());
    v[kind]={id,ts:Math.max(Date.now(),v[kind].ts+1)};
    message='已換上「'+catalog[kind][id]+'」'
   }
   if(!test&&action!=='equip')storeRun(merge(r));else write(merge(r));return {ok:true,id,message}
  }
  if(!pk&&(studio||!test&&vt.f==='jiezou.html'&&w.location.pathname.endsWith('/jiezou.html'))){
   const allowed=()=>!blocked()&&!active&&!next&&(studio?test&&canStudio324()&&vt.f===studioFile:!test&&vt.f==='jiezou.html');
   let pending=false;
   const bag=()=>{
    if(!allowed())return null;
    const r=read(),g=r.jz.gear||gearMerge(),worn={};
    for(const [k,v] of Object.entries(g.worn))if(v.id>=0)worn[k]=v.id;
    return {money:Math.max(0,balance(r,false)),owned:Object.keys(g.paid).map(Number),worn,costs:forgePrice.slice(),slots:forgeSlots.slice(),trial:test}
   };
   w.Studio324=(action='read',i)=>{
    if(!allowed())return null;
    if(action==='read')return bag();
    if(pending||!Number.isInteger(i)||!forgeSlots[i]||(i>=44&&KV()<383)||!studyConnected())return null;
    const slot=forgeSlots[i],ts=Date.now();
    function change(){
     if(!allowed()||!studyConnected())return false;
     const r=read(),g=r.jz.gear||=gearMerge();
     if(action==='buy'){
      if(g.paid[i]||balance(r,false)<forgePrice[i])return false;
      g.paid[i]=forgePrice[i]
     }else if(!g.paid[i]||!(action==='equip'||action==='off'&&g.worn[slot]?.id===i))return false;
     g.worn[slot]={id:action==='off'?-1:i,ts:Math.max(ts,(g.worn[slot]?.ts||0)+1)};
     if(test)trial=r;else storeRun(r);
     return {ok:true}
    }
    if(test)return change()?bag():null;
    pending=true;
    return pay330(change,allowed).then(result=>result&&allowed()?bag():null).finally(()=>pending=false)
   }
  }

  if(pk&&!pace&&vt.f==='paoku.html'&&w.location.pathname.endsWith('/paoku.html')){
   let pendingKit=false;
   const permitted=()=>!blocked()&&!active&&!next&&!economyPaused&&studyConnected()&&vt.f==='paoku.html'&&KV()>=369;
   w.RunAtelier369=async(action,s,id)=>{
    if(pendingKit||!permitted()||!Number.isInteger(s)||!kitPrices[s]||!Number.isInteger(id)||id<1||id>kitPrices[s].length)return false;
    const key=s+'-'+id,cost=kitPrices[s][id-1],stamp=srvNow();
    function change(){
     if(!permitted())return false;
     const r=read(),g=r.pk.kit||=kitMerge();
     if(action==='clear'){for(let j=0;j<5;j++)kitWear(g,j,0,stamp)}
     else{
      if(action==='buy'){
       if(g.paid[key]||balance(r,true)<cost)return false;
       g.paid[key]=cost
      }else if(!g.paid[key]||!(action==='equip'||action==='off'&&g.wear['s'+s]?.id===id))return false;
      kitWear(g,s,action==='off'?0:id,stamp);
      if(s===4&&action!=='off')for(let j=0;j<3;j++)kitWear(g,j,0,stamp)
     }
     if(test)trial=r;else storeRun(r);
     return {ok:true}
    }
    pendingKit=true;
    try{return !!(test?change():await pay330(change,permitted))&&permitted()}
    finally{pendingKit=false}
   }
  }
  w.RunShop298={inventory,buy:(k,i)=>shop('buy',k,i),equip:(k,i)=>shop('equip',k,i),draw:()=>shop('draw')};

  // Extend this run without resetting its identity, picked coins or attempt count.
 let renewing333=false;
 async function renew333(level,expired){
  const run=active;
  const validRun=()=>!pk&&!test&&!blocked()&&!next&&active===run&&run?.ctx.mode==='level'&&
   run.ctx.level===level&&run.ctx.playClock323&&Number.isSafeInteger(expired)&&expired>0&&expired<=Date.now()&&!readPass();
  if(renewing333||!validRun())return {ok:false,message:'無法接續這一局，請回平台確認。'};
  if(!studyConnected()&&run.order333)return {ok:false,message:'請先連線確認上一筆續玩。'};
  if(!run.order333&&num(sum.tk)<cfg.cost)return {ok:false,message:'遊戲券不足。練習 10 題答對 8 題就能拿 1 張！'};
  renewing333=true;
  // Reuse the payment receipt on a lost reply. No new game or score record.
  const order=studyConnected()?(run.order333 ||= 'jz-'+run.rid+'-'+uid()):'';
  try{
   if(!await soloTicket415(cfg.cost,validRun,order)||!validRun())
    return {ok:false,message:'續玩尚未確認，請檢查連線和遊戲券再試。'};
   writePass(-300000);run.order333=null;
   return {ok:true,...status()}
  }finally{renewing333=false}
 }
  // Stage the result before calling the platform. Replay from the original
  // device balance so a failure after save cannot credit the same coins twice.
  const resultKey=passKey+'_pending'
  let pendingResult=pk||test?null:LS.get(resultKey,null)
  function stageResult(v){
   if(pk||!active||!v||v.mode!==active.ctx.mode||v.level!==active.ctx.level)return
   const base=num(read().coins[DEV])
   active.coinBase=base
   pendingResult={rid:active.rid,base,v}
   if(!test)LS.set(resultKey,pendingResult)
  }
  function retryResult(){
   if(!pendingResult)return true
   const {rid,base,v}=pendingResult
   if(blocked())return false
   if(!rid||!v||v.game!=='jie-zou-tiao-yue'||!['level','endless'].includes(v.mode)||v.mode==='level'&&(!Number.isInteger(v.level)||v.level<1||v.level>stageCount)||!Number.isSafeInteger(base)||base<0||num(read().coins[DEV])<base)return archiveResult(resultKey,pendingResult)
   if(active&&active.rid!==rid)return archiveResult(resultKey,pendingResult)
   active={rid,coinBase:base,ctx:{mode:v.mode,level:v.level}}
   return replaySaved(resultKey,pendingResult,v)
  }
  const reserveKey=slot351+'_reserved'
  let unusedEndless=0
  function reserve(){
   if(!pk||test||blocked()||!active)return false
   if(!LS.set(reserveKey,Date.now()+300000))return false
   active=null
   return true
  }
 let checking415=false;
 async function check(ctx){
   if(checking415)return {ok:false,message:'正在確認這一局的遊戲券'};
   checking415=true;
   try{return await checkRun415(ctx)}finally{checking415=false}
 }
 async function checkRun415(ctx){
   if(!studyConnected()&&(!solo415(vt?.f)||w.pkInRoom?.()))return {ok:false,message:'請連線後再玩'};
   if(pk&&(!await ready351||closed351))return {ok:false,message:'請先關閉其他跑酷分頁，再回平台重新進入'};
   if(blocked()||next||renewing333)return {ok:false,message:'請回平台重新進入'};
   if((pk&&!test&&!restore351())||!retryResult())return {ok:false,message:'上一局還沒存好，請稍後再試。'}
   if(!pk&&ctx.mode==='level'&&ctx.level>22){
    const r=read(),i=ctx.level-1;
    const teacherAll=test&&canStudio324()&&w.unlockAll===true;
    if(!Number.isInteger(i)||i>=r.stars.length||!(teacherAll||r.cleared[i]||r.stars[i]||r.bestPct[i]||r.unlockPct[i]||r.cleared[i-1]||r.unlockPct[i-1]>=50))
     return {ok:false,message:'先把前一關跑到 50%！'}
   }
   const timed=!pk&&ctx.mode==='level'&&Number.isInteger(ctx.level)&&ctx.level>=1&&ctx.level<=stageCount;
   const remaining=pk&&!test?LS.get(reserveKey,0)-Date.now():0;
   const reserved=pk?remaining>0&&remaining<=300000:ctx.mode==='endless'&&unusedEndless>Date.now();
   const reuse=timed&&readPass();
   // 新畫面在角色可以操作時才開始計時。舊畫面仍取得絕對到期時間。
   if(reuse&&!ctx.playClock323)resumePass(reuse);
   if(!test&&!reuse&&!reserved&&num(sum.tk)<cfg.cost)return {ok:false,message:'還差 '+(cfg.cost-num(sum.tk))+' 張遊戲券，去練習每 10 題答對 8 題就能拿 1 張！'};
   const run={rid:uid(),ctx};
   if(!test&&!reuse&&!reserved){
    if(!await soloTicket415(cfg.cost,()=>!blocked()&&!next)||blocked())return {ok:false,message:'請確認遊戲券和連線'};
    if(timed){saveMasks({});writePass(ctx.playClock323?-300000:Date.now()+300000)}
    saveSum(true);logPush({k:'g',game:id,diff:ctx.level||0},run.rid+'_start')}
   if(pk&&reserved)LS.del(reserveKey);
   if(pk){clear351(active);run.base351=num(read().pk.e[DEV]);active=run;used.clear()}else next=run;
   return {ok:true,...status()}
  }
  function finish(v){
   if(blocked()||!active||!v||v.game!==(pk?'shenmiao-runner':'jie-zou-tiao-yue'))return;
   const run=active;if(!pk&&(v.mode!==run.ctx.mode||v.level!==run.ctx.level))return;
   active=null;
   let r=read();const log={k:'gs',game:id,score:num(v.score),distance:num(v.distance),coins:num(v.coins)};
   if(pk){
    r.distance=Math.max(r.distance,log.distance);Object.assign(log,{revivesUsed:num(v.revivesUsed),questionsCorrect:num(v.questionsCorrect),questionsAnswered:num(v.questionsAnswered)});
    r.pk.played=1;const earn=num(v.coins,3000);r.pk.e[DEV]=Math.max(num(r.pk.e[DEV]),num(run.base351+earn));r.pk.mc=Math.max(r.pk.mc,earn);
   }else{
    if(!test&&v.mode==='level'&&typeof v.picked324==='string'&&/^[01]{0,2048}$/.test(v.picked324)){
     const m=masks();
     if(v.cleared)delete m[v.level];
     else m[v.level]={bits:v.picked324,tries:num(v.attempts)};
     saveMasks(m);
    }
    const snap=v.snapshot||{};
    // 新頁面只回報本局淨拾取。舊頁面的總額差最多只認本局拾取數。
    const earned=Number.isSafeInteger(v.earned354)?num(v.earned354):Math.min(log.coins,Math.max(0,num(snap.totalCoins)-bank));
    r.coins[DEV]=Math.max(num(r.coins[DEV]),num((run.coinBase??num(r.coins[DEV]))+earned));bank=num(snap.totalCoins);
    r.jz.played=1;r=merge(r,{...Object.fromEntries(Object.keys(fields).map(k=>[k,snap[k]])),skyCrowns391:snap.skyCrowns391,crowns379:snap.crowns379,perfect334:snap.perfect334,bestEndless:v.mode==='endless'?Math.max(log.distance,num(snap.bestEndless)):snap.bestEndless,skinIdx:snap.skinIdx,ts:Date.now()});
    Object.assign(log,{mode:v.mode,level:num(v.level,stageCount),progress:num(v.progress,100),stars:num(v.stars,3),attempts:num(v.attempts),lives:num(v.lives,3),practice:!!v.practice,cleared:!!v.cleared,score:v.mode==='endless'?log.distance:num(v.progress,100)})
   }
   write(r);if(!test){
    clear351(run);
    logPush(log,run.rid+'_end');
    if(!pk&&v.mode==='level'&&v.cleared)lkAch();
    statPush()
   }
   if(pendingResult?.rid===run.rid){
    pendingResult=null
    if(!test&&LS.get(resultKey,null)?.rid===run.rid)LS.del(resultKey)
   }
   return {message:'個人最遠 '+r.distance+' 公尺'}
  }
  const key=uid();current?.leave351?.(false);current={id,key,finish,leave351:pk?leave351:null};
  retryResult();
  const ready351=open351();
  if(pk){
   w.addEventListener('pagehide',e=>{if(!e.persisted)leave351(false)});
   w.RunSave351={reserve,save:snap351,discard:()=>{if(!blocked()){clear351(active);active=null}},status:()=>ready351.then(ok=>ok?restored351:-1)};
  }
  const submit=v=>window.__learn601.score(id,key,v);
  if(pk)Object.assign(w,{ShenMiaoConfig:{...cfg},ShenMiaoQuestionProvider:o=>valid()&&active?question(o,used):null,ShenMiaoTicketCheck:check,ShenMiaoTicketStatus:status,ShenMiaoOnGameEnd:submit});
  else Object.assign(w,{JieZouTicketCheck:check,JieZouRenew333:renew333,JieZouPauseClock:pauseClock,JieZouTicketStatus:()=>({...status(),isTest:test&&!blocked()}),JieZouOnGameEnd:submit,
   JieZouPicked324:()=>{if(!test&&!blocked()&&active?.ctx.mode==='level')return masks()[active.ctx.level]||null},
   JieZouSkin341:id=>{
    if(blocked()||pk||active||next||!Number.isInteger(id)||id<0||id>=16)return false;
    const r=read();
    if(!test&&r.stars.reduce((a,b)=>a+b,0)<[0,3,6,10,14,18,23,28,32,36,40,45,50,55,60,66][id])return false;
    if(r.skinIdx!==id){r.skinIdx=id;r.ts=Date.now();write(r)}
    return true
  },
  JieZouArmor325:choice=>{
    if(blocked())return false;
    const k='learn601_jz_armor325_'+owner.seat;
    if(choice===undefined)return test?0:LS.get(k,0);
    if(active||next||![0,1,2,3,4].includes(choice))return false;
    const r=read(),idx=[null,10,21,32,43][choice];
    if(choice&&!(studio&&canStudio324())&&!r.cleared[idx]&&!r.stars[idx])return false;
    if(!test)LS.set(k,choice);
    return true
   },
   JieZouStage:stageResult,
   JieZouCancelStart:()=>{if(next?.ctx.mode==='endless')unusedEndless=Date.now()+300000;next=null},
   JieZouBegin296:()=>{if(next?.ctx.mode==='endless')unusedEndless=0;active=next;next=null},
   JieZouLoadProgress:()=>{if(!blocked()){const r=read();return {...r,totalCoins:total(r)}}}})
 }
 function chase367(t){
   if(!user||vt!==t||!['paoku','sky','jiezou'].includes(t.id)||t.f!==t.id+'.html')return;
   const owner=user,sky=t.id==='sky',fr=document.getElementById('vframe');
   // Keep late, informational dialogs intact for the return to the platform.
   const defer=document.createElement('style');
   defer.textContent='body.vw > :is(#newsm,#rwhelp,#lphelp){display:none!important}';
   document.head.append(defer);
   const release=new MutationObserver(()=>{
    if(fr.isConnected&&vt===t)return;
    release.disconnect();defer.remove()
   });
   release.observe(fr.parentNode,{childList:true});
   if(t.id==='paoku')return;
   fr.addEventListener('load',()=>{
    const w=fr.contentWindow,doc=fr.contentDocument;
    const valid=()=>vt===t&&user===owner&&fr.isConnected&&fr.contentDocument===doc;
    if(!valid()||!doc||!w.location.pathname.endsWith('/'+t.f))return;
    const script=doc.createElement('script');
    script.src='record-chase367.js';
    script.onerror=()=>{if(valid())toast('追逐提示載入失敗，請回平台再試')};
    script.onload=()=>{
     if(!valid())return;
     w.startChase367({sky,valid,read:async()=>{
      if(!valid())return [];
      const api=window.__learn601;
      const board=sky?await skyBoard(true):await api.board('jiezou');
      if(!valid()||!board)return [];
      const scores=sky?Object.fromEntries(board.all.map(r=>[r.seat,r.s])):null;
      return SEATS.flat().filter(s=>!isTest(s)&&+s!==+owner.seat).map(s=>({seat:+s,d:sky?scores[s]:board[s]?.e296}))
       .filter(r=>Number.isSafeInteger(r.d)&&r.d>0).sort((a,b)=>a.d-b.d||a.seat-b.seat)
     }})
    };
    doc.head.appendChild(script)
   },{once:true})
 }
 function cards(add){
  const r=merge(sum.run296),jump={id:'jiezou',n:'601 節奏跳躍',k:'遊戲',f:'jiezou.html'};
  add(jump,'jump-entry',jump.n,'闖關 1 張 5 分鐘・無盡 1 張 3 條命','星星 '+stars(r)+' / '+starCap+'・無盡最遠 '+r.bestEndless+' 公尺');
  add({id:'paoku',n:'601 跑酷',k:'遊戲',f:'paoku.html'},'run-entry','601 跑酷','每局 1 張券',r.distance?'我的最遠 '+r.distance+' 公尺':'閃開障礙，答對題目再出發！');
  if(canStudio324()){
   const trial={...jump,f:studioFile};
   add(trial,'jump-entry','節奏跳躍試玩版','限測試帳號','',()=>{if(canStudio324())openTool(trial)})
  }
 }
 async function rankings(P,selected){
  const owner=user,box=el('div','runRanks');
  P.append(box);
  box.append(el('div','ld','讀取中…'));
  try{
   if(!await fbOnline())throw Error();
   if(!box.isConnected||owner!==user)return;
   const data=await window.__learn601.board('paoku');if(!box.isConnected||owner!==user)return;await lkLoad();
   if(owner!==user||!box.isConnected)return;
   if(!isTest(owner.seat))data[owner.seat]=stat(data[owner.seat],mine());
   box.textContent='';
   for(const [key,title,unit,img,color] of [
    ['r296','跑酷最遠距離',' 公尺','run-entry','#e77a2e'],
    ['j296','節奏星星（滿分 '+starCap+'）',' 顆','jump-entry','#795bca'],
    ['e296','節奏無盡距離',' 公尺','jump-entry','#3973c7']]){
    if(key!==selected)continue;
    const col=el('div','bcol'),seats=SEATS.flat().filter(s=>!isTest(s)&&num(data[s]?.[key])).sort((a,b)=>data[b][key]-data[a][key]||a-b);
    col.style.setProperty('--dc',color);col.dataset.rank=key;
    const header=el('div','bh',ico(img,'hi2')+title);col.append(header);
    let rank=0,myRank=0;
    seats.forEach((seat,i)=>{
     const score=num(data[seat][key]),me=seat===owner.seat;
     if(!i||score!==num(data[seats[i-1]][key]))rank=i+1;
     if(me)myRank=rank;
     if(i>=5&&!me)return;
     col.append(el('div','br'+(me?' me':''),'<b>'+xgRank(rank)+'</b><span class="lkrow">'+lkRow(seat,seat+' 號',me?'<small>我</small>':'')+'</span><i>'+score+unit+'</i>'))
    });
    header.append(el('small','',seats.length+' 人上榜'+(myRank?'・我第 '+myRank+' 名':'')));
    if(!seats.length)col.append(el('div','ld','還沒有人上榜，快去玩！'));
    box.append(col)
   }
  }catch{box.textContent='';box.append(el('div','ld','讀取失敗，等一下再試'))}
 }
 async function standings(readBoard){
  const all=typeof readBoard==='function'?await readBoard():(await timeout(db.ref(ROOT+'/stat').get(),8000)).val()||{};
  return Object.fromEntries(SEATS.flat().map(s=>[s,stat(all[s])]))
 }
 return {sync391:true,sync383:true,sync369:true,sync354:true,chase367,attach,merge,stored391,stat,mine,cards,rankings,played,lottery,balance,standings,submit,release}
})();


// 房間狀態只在加入、準備、載入、出局、結束時交易。位置另寫 pos，避免取消交易。
window.PK601=(()=>{
 const ids=s=>s.order.split(','), alive=s=>ids(s).filter(i=>!s.dead?.[i]);
 const waiting=s=>s.phase==='wait'||s.phase==='end';
 function out(s,i,at,m,quit,now){
   if(s.phase!=='play'||!alive(s).includes(i))return;
   (s.dead??={})[i]={at,m,quit};
   if(alive(s).length<=1){
     s.cutoff=Math.max(...Object.values(s.dead).map(d=>d.at));
     s.close??=now+800;
   }
   return s
 }
 // 20 秒是重連期限，不算跑步成績。只採同局最後一次定位。
 function expire(s,now,pos){
   if(s.phase!=='play')return;
   let changed=false;
   for(const i of alive(s)){
     const p=pos[i]?.g===s.g?pos[i]:null;
     const last=s.players?.[i]?.off||Math.max(s.start,p?.t||0);
     if(now-last>=20000){
       out(s,i,last,p?.m||0,true,now);changed=true
     }
   }
   return changed?s:undefined
 }
 // 有倖存者時，必須由本人補算至最後撞擊幀，再用本機距離送出交易。
 function finish(s,now,pos,me,final){
   if(s.phase!=='play'||!s.close||now<s.close)return;
   const live=alive(s),winner=live[0];
   if(live.length>1||winner&&(winner!==me||s.players[winner]?.off||!final||
     final.tick<Math.round((s.cutoff-s.start)*.06)))return;
   const rank={},meters={},frames={};
   for(const [i,d] of Object.entries(s.dead)){
     meters[i]=d.m;
     if(!d.quit){
       const frame=Math.round((d.at-s.start)*.06);
       frames[frame]=Math.max(frames[frame]||0,d.m)
     }
   }
   for(const [i,d] of Object.entries(s.dead))if(!d.quit)meters[i]=frames[Math.round((d.at-s.start)*.06)];
   if(winner)meters[winner]=Math.max(final.m,...Object.values(meters));
   for(const i of ids(s))rank[i]=i===winner?1:1+ids(s).filter(j=>j===winner||meters[j]>meters[i]).length;
   s.phase='end';s.rank=rank;s.meters=meters;
   s.winner=ids(s).filter(i=>rank[i]===1).join(',');
   // 即使其他人已開始下一局，斷線者仍能找回自己的結果。
   (s.results??={})['g'+s.g]=rank;
   for(const i in s.players){
     if(s.players[i].left||s.players[i].off)delete s.players[i];
     else s.players[i].ready=false
   }
   return s
 }
 const pending=()=> 'learn601_pk_pending_'+user.seat;
 const list=()=>LS.get(pending(),{});
 const paying=new Map();
 function remember(p){if(user&&!isTest(user.seat))LS.set(pending(),{...list(),[p.k]:p})}
 async function settle(p,rank){
   if(!user||isTest(user.seat)||!rank)return true;
   if(xqLocal().some(x=>x.k===p.k)){
     const q=list();delete q[p.k];LS.set(pending(),q);return true
   }
   if(paying.has(p.k))return paying.get(p.k);
   const owner=user;
   const work=(async()=>{
     remember({...p,rank});
     if(rank!==1&&!await window.__learn601.useTicket('xq',p.k))return false;
     if(user!==owner)return false;
     xqResult({g:'pk',k:p.k,o:p.o,w:rank===1?1:0,r:'跑酷第 '+rank+' 名',n:p.n});
     const q=list();delete q[p.k];LS.set(pending(),q);return true
   })().catch(()=>false);
   paying.set(p.k,work);
   try{return await work}finally{paying.delete(p.k)}
 }
 let resolving=false;
 async function recover(){
   const playing=()=>chessBusy()&&!chessWin()?.pkWaiting?.();
   if(resolving||!online||!user||isTest(user.seat)||playing())return;
   resolving=true;
   const owner=user;
   try{
     for(const p of Object.values(list())){
       if(user!==owner||playing())return;
       if(p.rank){await settle(p,p.rank);continue}
       const ref=db.ref('rooms/'+p.pin+'/state');
       const s=(await timeout(ref.get(),8000)).val();
       if(user!==owner||playing())return;
       const same=s?.created===p.created,rank=same&&s.results?.['g'+p.g]?.[p.me];
       if(rank){await settle(p,rank);continue}
       if(same&&s.g===p.g&&s.phase==='play'){
         const now=srvNow();
         const pos=(await db.ref('rooms/'+p.pin+'/pos').get()).val()||{};
         if(user!==owner||playing())return;
         const hold=()=>{};
         ref.on('value',hold);
         try{
           await ref.get();
           await ref.transaction(v=>{
             if(v?.created!==p.created||v.g!==p.g||v.phase!=='play')return;
             const changed=expire(v,now,pos);
             return finish(v,now,pos)||changed
           },undefined,false)
         }finally{ref.off('value',hold)}
         setTimeout(recover,2500);continue
       }
       // 房間已清除或房號重用，沒有已確認名次就不扣券。
       const q=list();delete q[p.k];LS.set(pending(),q)
     }
   }catch{}finally{resolving=false}
 }
 function stale(r,now){
   if(r?.meta?.game!=='pk')return false;
   const players=Object.values(r.state?.players||r.players||{});
   const t=Math.max(r.meta.created||0,r.state?.t||0,r.state?.start||0,
     ...players.map(p=>p.joined||0),...Object.values(r.pos||{}).map(p=>p.t||0));
   return t>0&&now-t>(players.some(p=>!p.left)?3*60:10)*60000
 }
 async function clean(ref,created,last=false){
   const hold=()=>{};
   ref.on('value',hold);
   try{
     await ref.get();
     await ref.transaction(r=>{
       if(r?.meta?.game!=='pk'||r.meta.created!==created)return;
       if(last?!Object.values(r.state?.players||{}).some(p=>!p.left):stale(r,srvNow()))return null
     },undefined,false)
   }finally{ref.off('value',hold)}
 }
 let swept=false;
 async function sweep(){
   if(swept||!pkAllowed())return;
   swept=true;
   const rooms=db.ref('rooms'),all=(await rooms.get()).val()||{};
   for(const [pin,r] of Object.entries(all))if(stale(r,srvNow()))
     await clean(rooms.child(pin),r.meta.created).catch(()=>{})
 }
 function bind(valid,join){
   const allowed=()=>valid()&&pkAllowed();
   const prank=typeof prankAllowed==='function'&&prankAllowed(user.seat);
   return {allowed,join,prank,recent:()=>{if(allowed()&&typeof recentGame395==='function')recentGame395('paoku.html?pk=1')},now:srvNow,api:window.__learn601,ids,alive,waiting,out,finish,expire,clean,sweep,
     canInvite:s=>allowed()&&(PK_OPEN||isTest(s))&&(typeof prankAllowed!=='function'||prankAllowed(s)===prank),
     room:pin=>allowed()&&/^\d{4}$/.test(pin)?db.ref('rooms/'+pin):null,
     connected:()=>allowed()&&studyConnected(),stamp:()=>firebase.database.ServerValue.TIMESTAMP,
     remember:p=>{if(allowed())remember(p)},settle:(p,r)=>allowed()?settle(p,r):Promise.resolve(false),
     pending:()=>allowed()&&!isTest(user.seat)&&Object.keys(list()).length>0,recover}
 }
 return {bind,recover}
})();
