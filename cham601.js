/* 601 變色龍捉迷藏：平台介面；遊戲本身只處理畫面與小包。 */
window.Cham601=(()=>{
'use strict';
const allowed=()=>!!user&&(CH_OPEN||isTest(user.seat));
const num=(v,m=1e6)=>Math.min(m,Math.max(0,Math.floor(Number(v)||0)));
const keys=(a,b)=>[...new Set([...Object.keys(a||{}),...Object.keys(b||{})])].filter(k=>/^[\w-]{1,128}$/.test(k)&&!(k in Object.prototype));
const recent=(a,b)=>Object.fromEntries(keys(a,b).map(k=>[k,Math.max(+a?.[k]||0,+b?.[k]||0)]).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])).slice(0,30));
// 同一局重連會產生新的 rid；已結算的房間種子也要能辨認。
function receipts(a,b){
 const rows=keys(a,b).map(id=>{
  const x=[a?.[id],b?.[id]].filter(Boolean).sort((x,y)=>(y.t||y)-(x.t||x))[0];
  return [id,{t:num(x?.t||x,Number.MAX_SAFE_INTEGER),key:String(x?.key||id)}]
 });
 return Object.fromEntries(rows.sort((x,y)=>y[1].t-x[1].t||x[0].localeCompare(y[0])).slice(0,30))
}
function merge(a,b){
 const vec=(k,n,m)=>Array.from({length:n},(_,i)=>Math.max(num(a?.[k]?.[i],m),num(b?.[k]?.[i],m)));
 const countsByDevice={},ach={hide:{},surv:{}};
 for(const dev of keys(a?.countsByDevice,b?.countsByDevice)){
  const c=countsByDevice[dev]={};
  for(const k of ['plays','coinsEarned'])c[k]=Math.max(...[a,b].map(s=>num(s?.countsByDevice?.[dev]?.[k],k==='plays'?1e5:1e6)));
 }
 for(const k of ['hide','surv'])for(const d of keys(a?.ach?.[k],b?.ach?.[k]))ach[k][d]=Math.max(num(a?.ach?.[k]?.[d]),num(b?.ach?.[k]?.[d]));
 for(const [k,m] of Object.entries({camo:100,wh:120,ceil:1,allF:1,perfect:1}))ach[k]=Math.max(num(a?.ach?.[k],m),num(b?.ach?.[k],m));
 const owned=[...new Set([a,b].flatMap(s=>Object.values(s?.owned||{})).filter(x=>typeof x==='string'||Number.isInteger(x)))].sort();
 const choice=[a?.choice,b?.choice].filter(x=>x?.id!=null&&Number.isSafeInteger(x.at)).sort((x,y)=>y.at-x.at||String(x.id).localeCompare(String(y.id)))[0]||{id:'default',at:0};
 return {v:1,best:vec('best',3,10000),stars:vec('stars',9,3),owned,countsByDevice,choice:{...choice},ach,tk:recent(a?.tk,b?.tk),rids:receipts(a?.rids,b?.rids)};
}
function stat(k){const a=merge(sum?.cham601).ach;return ['hide','surv'].includes(k)?Object.values(a[k]).reduce((s,n)=>s+n,0):a[k]}
function modal(title){
 document.getElementById('chPicker')?.remove();
 const m=el('div','pmod'),p=el('div','pmc');m.id='chPicker';p.style.cssText='display:grid;gap:12px;max-width:min(92vw,430px);overflow:auto';
 p.append(el('strong','',title));m.append(p);document.body.append(m);
 function add(text,fn,cls='go'){const b=el('button',cls,text);b.style.minHeight='44px';if(cls==='gray')b.style.cssText='min-height:44px;border:0;border-radius:14px;font-size:18px;font-weight:800';tap(b,fn);p.append(b);return b}
 const close=()=>m.remove();return {add,close,p,end:()=>add('關閉',close,'gray')};
}
function open(pin=''){
 if(!allowed()||pin&&!/^\d{4}$/.test(pin))return;
 const t={...XQ_TOOL,n:'變色龍捉迷藏',f:'cham601.html'+(pin?'?join='+pin:'')};
 if(!vt)return openTool(t);
 vt=t;vtStart=Date.now();$('#vtitle').textContent=t.n;frameGo(t.f);
}
function button(){
 const b=el('button','go xparty','<img class="bi" src="img/cham601/cham-entry.webp" alt="">變色龍捉迷藏<small>2～8 人</small>');b.id='chEntry';
 tap(b,()=>{
  const m=modal('變色龍捉迷藏'),i=el('input');
  m.add('開新房間',()=>{m.close();open()});
  Object.assign(i,{placeholder:'4 位數房號',inputMode:'numeric',maxLength:4});
  i.style.cssText='width:100%;min-width:0;text-align:center;font-size:20px;padding:9px';
  m.p.append(i);m.add('輸入房號加入',()=>{if(!/^\d{4}$/.test(i.value))return toast('請輸入 4 位數房號');m.close();open(i.value)});m.end()
 });return b;
}
async function board(){
 let arr=[],msg='還沒有人上榜，快去對戰！';
 try{
  const v=(await timeout(db.ref(ROOT+'/lb/cham').get(),8000)).val()||{};
  arr=SEATS.flat().filter(s=>!isTest(s)&&v[s]?.s>0).map(seat=>({seat,s:v[seat].s,t:v[seat].t})).sort((x,y)=>y.s-x.s||x.t-y.t||x.seat-y.seat);
  arr.forEach((x,i)=>x.rank=i+1);
 }catch(e){msg='讀取失敗，等一下再試'}
 return bkCol('<img class="hi2" src="img/cham601/cham-entry.webp" alt="">變色龍捉迷藏','#16865e',arr,r=>r.s+' 分',msg)
}
let active;
function release(){active?.leave();active=null;document.getElementById('chPicker')?.remove()}
function attach(w,id){
 if(id!=='cham601'||!allowed()||$('#vframe').contentWindow!==w||!vt?.f.startsWith('cham601.html'))return;
 release();
 const owner=user,seat=user.seat,test=isTest(seat),me={seat,name:seatName(seat)},join=new URL(w.location.href).searchParams.get('join');
 const current=()=>owner===user&&allowed()&&active===room&&$('#vframe')?.contentWindow===w;
 const valid=()=>current()&&!verNew&&!verForce;
 const stamp=firebase.database.ServerValue.TIMESTAMP;
 async function bind(){if(!valid()||!await ensureBind()||!valid())throw Error('無法驗證連線')}
 let session=null,players=[],packets={},roundKey='',rid='',pin='',created=0;
 function showBar(s){
  const t=$('#vtitle');t.textContent='房號 '+pin;t.style.cssText='flex:1;font-size:clamp(14px,4vw,20px);text-align:center';
  const b=s.inv=el('button','go','邀請同學');b.id='chInvite';b.style.cssText='padding:6px 9px;white-space:nowrap;font-size:16px';
  $('#vbar').append(b);
  tap(b,async()=>{
   const m=modal('邀請同學'),on=await onlineSeats();
   if(!s.live())return m.close();
   const list=allSeats().filter(n=>n!==seat&&(CH_OPEN||isTest(n))&&on[n]&&!players.some(p=>p.seat===n));
   if(!list.length)m.p.append(el('span','','目前沒有可邀請的同學'));
   for(const n of list){
    const a=m.add(seatName(n),async()=>{if(!s.live())return;a.disabled=true;try{await sendInv(n,pin,'ch');a.textContent='已邀請'}catch(e){a.disabled=false;toast(e.cool?'請稍後再邀請':'邀請失敗')}})
   }m.end();
  });
 }
 function leave(){
  const s=session;if(!s)return;session=null;clearInterval(s.beat);s.listeners.forEach(fn=>fn());s.callbacks.clear();
  s.inv?.remove();$('#vtitle').style.cssText='';if(current())$('#vtitle').textContent='變色龍捉迷藏';
  document.getElementById('chPicker')?.remove();
  if(s.mine&&user===owner)Promise.resolve(s.departure).catch(()=>{}).then(()=>{
   if(user===owner)return ensureBind()
  }).then(async ok=>{
   if(!ok||user!==owner||session?.pin===s.pin||active&&active!==room&&active.roomId.startsWith('ch'+s.pin+'_'))return;
   await s.mine.remove();await s.disc?.cancel()
  }).catch(()=>{});
  players=[];packets={};pin='';created=0;
 }
 function fail(s,e){if(!s.live())return;console.warn('cham601',e.code||e.message);toast(e.message?.startsWith('房間')?e.message:'房間連線失敗，請回平台重試');leave()}
 // Firebase 的數字座號有時會回傳含 null 空位的陣列。
 const members=pl=>Object.entries(pl||{}).filter(([,p])=>p);
 const ttl=10800000;
 async function connect(s){
  await bind();
  for(let n=0;n<12&&s.live();n++){
   const code=join||String(1000+Math.floor(Math.random()*9000)),ref=db.ref('rooms/'+code);
   const existing=(await ref.get()).val();
   if(!s.live())return;
   const fresh=x=>srvNow()-Math.max(+x?.meta?.t||0,+x?.chAt||0,...Object.values(x?.pl||{}).map(p=>+p?.t||0))<ttl;
   if(join&&(!existing||existing.meta?.game!=='ch'||!fresh(existing)))throw Error('房間不存在或已過期');
   if(!join&&existing&&(existing.meta?.game!=='ch'||fresh(existing)||existing.pl))continue;
   await bind();if(!s.live())return;
   const tx=await ref.transaction(x=>{
    if(!s.live())return;
    if(!join){if(x&&(x.meta?.game!=='ch'||fresh(x)||x.pl))return;x={meta:{game:'ch',host:seat,t:stamp}}}
    else if(!x)x=existing;
    if(x.meta.game!=='ch'||join&&(!fresh(x)||x.meta.t!==existing.meta.t))return;
    if(!x.pl?.[seat]&&members(x.pl).length>=8)return;
    if(x.pk?.['setup~1']&&!x.pk['setup~1'].players.includes(seat))return;
    return {...x,pl:{...x.pl,[seat]:{n:me.name,t:stamp}}}
   },undefined,false);
   if(!tx.committed){if(join)throw Error('房間已滿或已經開始');continue}
   const mine=db.ref('rooms/'+code+'/pl/'+seat);
   if(!s.live()){if(user===owner&&await ensureBind()&&user===owner&&session?.pin!==code&&!active?.roomId.startsWith('ch'+code+'_'))await mine.remove();return}
   s.pin=pin=code;s.mine=mine;s.host=tx.snapshot.val().meta.host;created=tx.snapshot.val().meta.t;s.path='rooms/'+code+'/';
   async function presence(){
    await bind();if(!s.live())return;
    s.disc=mine.onDisconnect();await s.disc.remove();
    if(s.live())await mine.set({n:me.name,t:stamp})
   }
   await presence();if(!s.live())return;showBar(s);
   s.beat=setInterval(async()=>{try{if(!s.live()||!online)return;await bind();if(s.live())await mine.set({n:me.name,t:stamp})}catch(e){fail(s,e)}},60000);
   function listen(path,cb){const r=db.ref(path);s.listeners.push(()=>r.off('value',cb));r.on('value',cb,e=>fail(s,e))}
   let offline=false;
   listen('.info/connected',snap=>{if(!snap.val())offline=true;else if(offline){offline=false;presence().catch(e=>fail(s,e))}});
   listen(s.path+'pl',snap=>{if(s.live())players=members(snap.val()).map(([k,p])=>({seat:+k,name:p.n})).sort((a,b)=>a.seat-b.seat)});
   listen(s.path+'pk',snap=>{
    if(!s.live())return;
    s.got=true;packets=Object.fromEntries(Object.entries(snap.val()||{}).map(([k,v])=>[k.replaceAll('~','/'),v]));
    if(packets['setup/1'])promote(packets['setup/1'].seed);
    s.callbacks.forEach(cb=>cb(packets))
   });return
  }
  throw Error('房間建立失敗')
 }
 function start(){
  if(session)return session;
  const s=session={listeners:[],callbacks:new Set(),live:()=>session===s&&current()};
  s.ready=connect(s).catch(e=>fail(s,e));return s
 }
 const room=active={me,get roomId(){return pin?'ch'+pin+'_'+created:''},
  players:()=>players.slice(),host:()=>players.some(p=>p.seat===+session?.host)?+session.host:players[0]?.seat,
  serverNow:()=>srvNow(),leave,
  on(cb){const s=start();s.callbacks.add(cb);if(s.got)cb(packets);return ()=>s.callbacks.delete(cb)},
  async write(k,v){
   if(!/^[\w/-]+$/.test(k)||!valid())return false;
   const s=start();
   // Muse 送出離場通知後會同步呼叫 leave。只讓本人這一筆沿原房間路徑完成。
   if(s.path&&/^leave\/[1-9]\d*\/\d+$/.test(k)&&k.endsWith('/'+seat)&&v?.seat===seat){
    const path=s.path,deadline=Date.now()+3000;
    const send=async()=>{
     if(user!==owner||!await ensureBind()||user!==owner||verNew||verForce||Date.now()>deadline)throw Error('離場通知失敗');
     const tx=await db.ref(path+'pk/'+k.replaceAll('/','~')).transaction(x=>x==null?v:undefined,undefined,false);
     return tx.committed
    };
    const job=send();
    s.departure=typeof setTimeout==='function'?new Promise(resolve=>{
     const timer=setTimeout(resolve,3000);
     const done=()=>{clearTimeout(timer);resolve()};
     job.then(done,done)
    }):job;
    return job
   }
   await s.ready;if(!s.live())return false;
   try{
    await bind();if(!s.live())return false;
    const r=await db.ref(s.path+'pk/'+k.replaceAll('/','~')).transaction(x=>x==null?v:undefined,undefined,false);
    if(r.committed&&s.live())await db.ref(s.path+'chAt').set(stamp);
    return r.committed
   }catch(e){fail(s,e);return false}
  }
 };
 function promote(seed){
  const key=room.roomId+'_'+seed,old=room.roomId+'_start';
  if(!test&&valid()&&roundKey===old&&sum.cham601?.tk?.[old]){
   const p=sum.cham601;p.tk[key]=p.tk[old];delete p.tk[old];saveSum(true)
  }
  if(roundKey===old)roundKey=key;
 }
 function check(info,ok){
  if(!valid()||!info?.rid||info.mp&&(!room.roomId||info.roomId!==room.roomId))return false;
  if(info.mp&&info.seed!=null&&packets['setup/1']&&packets['setup/1'].seed!==info.seed&&!Object.entries(packets).some(([k,v])=>k.startsWith('setup/')&&v.seed===info.seed))return false;
  const key=info.mp?room.roomId+'_'+(packets['setup/1']?.seed??info.seed??'start'):info.rid;
  if(!/^[\w-]{1,128}$/.test(key))return false;
  if(!/^[\w-]{1,128}$/.test(info.rid)||info.rid in Object.prototype)return false;
  if(!test){
   const p=merge(sum.cham601);
   if(!p.tk[key]){
    if(tkN()<1)return false;
    tkUse(1);p.tk=recent(p.tk,{[key]:srvNow()});sum.cham601=p;saveSum(true)
   }
  }
  roundKey=key;rid=info.rid;ok?.({ok:true});return {ok:true}
 }
 function finish(o){
  if(!valid()||test||o?.test||!rid||rid!==o?.rid)return false;
  for(const [k,max] of Object.entries({score:10000,stars:3,coins:3000,found:20,level:3}))
   if(!Number.isInteger(o[k])||o[k]<(k==='level'?1:0)||o[k]>max)return false;
  const p=merge(sum.cham601),idx=o.level-1,mode=['normal','infect','rotate'].indexOf(o.mode);
  if(mode<0||!p.tk[roundKey]||p.rids[rid]||Object.values(p.rids).some(x=>x.key===roundKey))return false;
  p.rids=receipts(p.rids,{[rid]:{t:srvNow(),key:roundKey}});
  const d=p.countsByDevice[DEV]??={plays:0,coinsEarned:0};d.plays++;
  const high=o.score>Math.max(...p.best);
  if(!o.leftEarly){
   d.coinsEarned+=o.coins;p.best[idx]=Math.max(p.best[idx],o.score);
   p.stars[idx*3+mode]=Math.max(p.stars[idx*3+mode],o.stars);
   for(const k of ['hide','surv'])p.ach[k][DEV]=(p.ach[k][DEV]||0)+num(o.ach?.[k],3);
   for(const k of ['camo','wh','ceil','allF','perfect'])p.ach[k]=Math.max(p.ach[k],num(o.ach?.[k]));
  }
  sum.cham601=merge(p);saveSum(true);
  if(high&&!o.leftEarly)enqueue(ROOT+'/lb/cham/'+seat,{d:0,s:o.score,t:Date.now()},true);
  rid='';return true
 }
 Object.assign(w,{Cham601Config:{seat,test,sound:sndOn,petLook:null,xmas:xmasOn(),deviceId:DEV,name:me.name},
  Cham601LoadProgress:()=>current()?merge(sum.cham601):merge(),Cham601Room:()=>room,
  Cham601NextChallenge:()=>crypto.getRandomValues(new Uint32Array(1))[0]&0x7fffffff,
  Cham601TicketCheck:check,Cham601OnGameEnd:finish});
 w.addEventListener('pagehide',()=>{if(current())leave()});
 if(join)w.addEventListener('load',()=>{if(current())w.document.querySelector('[data-act="mpEnter"]')?.click()},{once:true});
}
return {attach,merge,stat,release,open,button,allowed,board}
})();
