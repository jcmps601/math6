/* ═════════════ 雲階競速（2026-11-28）═════════════
   2～4 台平板連線，大家爬「同一張」雲階地圖（地圖本來就是固定的），5 分鐘後爬最高的人贏。
   ・跟方塊對戰一樣：每台平板只跑自己的寵物，操作完全不用等網路；連線只傳「我在哪裡、爬到幾公尺」（每 0.25 秒一次），
     同學的寵物是半透明的「影子」，畫的時候慢慢追上去，網路慢一點也不會一直瞬移，而且影子碰不到自己。
   ・房間：rooms/房號（跟其他對戰同一個 Firebase），meta.game='sr'。
     state={phase:wait|play|end, g:第幾局, order:'p0,p2', seats, pets, start:開跑時間（伺服器時間）, dead:{位置:{at,n,g,quit}}, fin:{位置:{m,k}}, rank, winner}
     players/位置={id,seat,name,tk:有沒有券,p:寵物圖,rdy:準備好第幾局,off:斷線時間}　pos/位置={g,x,y,f,a,m,k,n}
   ・開跑前倒數 4 秒；掉下去回到最近踩過的休息平台（不會出局）。時間到：每台平板寫 fin/位置={m 最高公尺, k 爬到的時間}，
     大家都寫好（或多等 6 秒）就結束。名次：最高公尺 → 先爬到的人 → 中途離開的排最後。
   ・一張券一局：每一局打完都先回房間，大家按「我準備好了」，房主才能按開始；只有第一名不用遊戲券，其他人各用 1 張（中途離開算輸）。
   ・兩種競速都記對戰紀錄。只有經典賽記無盡雲階排行榜。 */
const SR_SLOTS=['p0','p1','p2','p3'],SR_MS=300000,SR_CD=4000,SR_FIN_WAIT=6000,SR_SILENT=20000,SR_CONFIRM=3000,SR_REJOIN=60000,SR_STALE=3*60*60*1000,SR_VER=3;
const SR_FB={apiKey:"AIzaSyD-frW7ISsXAHsv1DSZpGzvn_ok9t1NJ4U",authDomain:"quiz601.firebaseapp.com",databaseURL:"https://quiz601-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"quiz601",storageBucket:"quiz601.firebasestorage.app",messagingSenderId:"994429474121",appId:"1:994429474121:web:dc20be249385db6a60b698"};
const srQ=new URLSearchParams(location.search);
const srId=(()=>{let v=null;try{v=sessionStorage.getItem('sr_id')}catch(e){}if(!v){v=Math.random().toString(36).slice(2,10);try{sessionStorage.setItem('sr_id',v)}catch(e){}}return v})();
const srTimeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]);

/* ---- 連線：Firebase；網址加 ?local 是同一台電腦分頁之間的本機模式（測試用） ---- */
function srLocalNet(){
  const KEY='sr601_localdb',read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
  const getP=(o,p)=>p.split('/').filter(Boolean).reduce((x,k)=>x==null?undefined:x[k],o);
  const setP=(o,p,v)=>{const ks=p.split('/').filter(Boolean);for(let i=0;i<ks.length-1;i++){if(typeof o[ks[i]]!=='object'||!o[ks[i]])o[ks[i]]={};o=o[ks[i]]}const l=ks[ks.length-1];if(v==null)delete o[l];else o[l]=JSON.parse(JSON.stringify(v))};
  const L=new Set(),fire=()=>{const d=read();L.forEach(l=>{const s=JSON.stringify(getP(d,l.p)??null);if(s!==l.last){l.last=s;l.cb(JSON.parse(s))}})};
  addEventListener('storage',e=>{if(e.key===KEY)fire()});
  const write=f=>{const d=read();f(d);localStorage.setItem(KEY,JSON.stringify(d));fire()};
  return {mode:'local',off:0,TS:()=>Date.now(),get:async p=>getP(read(),p)??null,set:async(p,v)=>write(d=>setP(d,p,v)),
    update:async(p,v)=>write(d=>{for(const k in v)setP(d,p+'/'+k,v[k])}),remove:async p=>write(d=>setP(d,p,null)),
    tx:async(p,fn)=>{let ok=false;write(d=>{const r=fn(JSON.parse(JSON.stringify(getP(d,p)??null)));if(r!==undefined){setP(d,p,r);ok=true}});return ok},
    on:(p,cb)=>{const l={p,cb,last:undefined};L.add(l);setTimeout(()=>{const s=JSON.stringify(getP(read(),p)??null);l.last=s;cb(JSON.parse(s))});return ()=>L.delete(l)},
    onDisc:()=>{},onDiscRm:()=>{},cancelDisc:()=>{},conn:cb=>{cb(true);return ()=>{}}};
}
let SN=null,srNetP=null;
function srNet(){if(srNetP)return srNetP;srNetP=(async()=>{
  if(srQ.has('local'))return SN=srLocalNet();
  const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
  try{
    if(!window.firebase||!firebase.database){await srTimeout(load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js'),10000);await srTimeout(load('https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js'),10000)}
    const app=firebase.apps.find(a=>a.name==='sr')||firebase.initializeApp(SR_FB,'sr'),db=app.database();
    const N={mode:'firebase',off:0,TS:()=>firebase.database.ServerValue.TIMESTAMP,tx:async(p,fn)=>{
        const ref=db.ref(p),whole=/^rooms\/\d{4}$/.test(p),keep=()=>{};
        // 房間只訂閱了部分子節點，交易前先等完整快照，避免把尚未載入的欄位當成空值。
        try{
          if(whole){ref.on('value',keep);await srTimeout(ref.once('value'),8000)}
          return (await ref.transaction(fn,undefined,false)).committed
        }finally{if(whole)ref.off('value',keep)}
      },
      get:async p=>(await srTimeout(db.ref(p).get(),8000)).val(),set:(p,v)=>db.ref(p).set(v),update:(p,v)=>db.ref(p).update(v),remove:p=>db.ref(p).remove(),
      on:(p,cb)=>{const r=db.ref(p),h=s=>cb(s.val());r.on('value',h);return ()=>r.off('value',h)},
      onDisc:p=>{try{db.ref(p).onDisconnect().set({'.sv':'timestamp'})}catch(e){}},onDiscRm:p=>{try{db.ref(p).onDisconnect().remove()}catch(e){}},cancelDisc:p=>{try{db.ref(p).onDisconnect().cancel()}catch(e){}},
      conn:cb=>{const r=db.ref('.info/connected'),h=s=>cb(!!s.val());r.on('value',h);return ()=>r.off('value',h)}};
    db.ref('.info/serverTimeOffset').on('value',s=>{N.off=+s.val()||0});   // 大家用伺服器的時間一起開跑、一起結束
    return SN=N;
  }catch(e){SN=null;srNetP=null;throw e}})();return srNetP}
/* 伺服器時間（每台平板的時鐘可能差好幾秒，開跑、結束都用這個） */
const raceNow=()=>Date.now()+(SN?SN.off:0);

/* ---- 我是誰（平台給的） ---- */
const srIn=()=>{try{return !!(P&&P.seat&&P.seat())}catch(e){return false}};
const srSeat=()=>srIn()?P.seat():0;
const srTest=()=>{try{return srIn()&&((P.isTest&&P.isTest())||P.seat()===99)}catch(e){return false}};
const srHasTk=()=>srTest()||tickets()>0;
const srSeatName=s=>{try{return P.seatName(s)}catch(e){return s+' 號'}};
const srPetId=()=>{try{const m=P.myPet();return m?m.sp+'-'+Math.min(2,m.st):''}catch(e){return ''}};
const srPetOk=p=>typeof p==='string'&&/^[a-z]+-[0-2]$/.test(p)?p:'';
const NO_TK='要有 1 張遊戲券才能玩（只有第一名不用，其他人各用 1 張）。去練習 10 題答對 8 題就能拿到！';

const G={pin:'',slot:'',ver:SR_VER,modeBusy:false,st:null,players:{},pos:{},created:0,un:[],unConn:null,arm:'',rec:'',endSent:'',ovHide:'',inv:new Set(),lastSeen:{},posSeen:{},leaving:false,starting:0};
const raceMode=st=>st?.mode==='item'?'item':'classic';
const raceWriteDenied=e=>/permission.denied|permission denied/i.test(String(e?.code||e?.message||e));
const raceWriteMessage=e=>raceWriteDenied(e)?'Firebase 拒絕寫入，請將錯誤回報老師：'+(e.code||e.message):'連線失敗，請再按一次';
const gameKey=()=>`sr${G.pin}_${G.created}_${(G.st&&G.st.g)||0}`;
const order=()=>String((G.st&&G.st.order)||'').split(',').filter(Boolean);
const myIdx=()=>{const i=order().indexOf(G.slot);
  return i>=0&&srIn()&&+String(G.st.seats||'').split(',')[i]!==+srSeat()?-1:i};
const deadMap=()=>(G.st&&G.st.dead)||{};
const deadAt=d=>typeof d==='object'&&d?+d.at||0:+d||0;
const deadTemporary=(d,g)=>!!(d&&typeof d==='object'&&!d.quit&&d.g===g);
const deadGrace=(d,g,now)=>deadTemporary(d,g)&&now-deadAt(d)<=SR_REJOIN;
const seqOf=(p,g)=>p&&p.g===g?+p.n||0:0;
const recoveryKey=()=>{try{return sessionStorage.getItem('sr_recovered')}catch(e){return ''}};
const recoveredRound=()=>!!RACE&&(RACE.recovered||recoveryKey()===gameKey())&&!(G.slot in deadMap());
const finMap=()=>(G.st&&G.st.fin)||{};
const aliveSlots=()=>{const D=deadMap();return order().filter(k=>!(k in D))};
const nextG=()=>((G.st&&G.st.g)||0)+1;
const isRdy=k=>{const p=G.players[k];return !!p&&!p.off&&p.tk!==false&&p.rdy===nextG()};
const hostSlot=()=>SR_SLOTS.find(k=>G.players[k]&&!G.players[k].off)||SR_SLOTS.find(k=>G.players[k])||'';
const isHost=()=>hostSlot()===G.slot;
const plName=p=>p?(p.seat?srSeatName(p.seat):(p.name||'同學')):'同學';
const seatsOf=()=>String((G.st&&G.st.seats)||'').split(',').map(Number);
const petsOf=()=>String((G.st&&G.st.pets)||'').split('|');
/* 這一局的成績：自己的用這台平板的；同學的用他寫的 fin，沒寫就用最後一次傳的位置 */
function scoreOf(k){const f=finMap()[k];if(f)return {m:+f.m||0,t:+f.k||0};if(k===G.slot&&RACE)return {m:meters(peak),t:RACE.pkT||0};
  const v=G.pos[k];return v&&v.g===(G.st&&G.st.g)?{m:+v.m||0,t:+v.k||0}:{m:0,t:0}}
function places(){const ord=order(),D=deadMap(),al=ord.filter(k=>!(k in D)),out=ord.filter(k=>k in D);
  const sc=al.map(k=>({k,i:ord.indexOf(k),...scoreOf(k)})).sort((a,b)=>b.m-a.m||(a.t||9e15)-(b.t||9e15)||a.i-b.i);
  let pl=0,prev=null;sc.forEach((r,j)=>{if(!prev||r.m!==prev.m||(r.t||0)!==(prev.t||0))pl=j+1;r.place=pl;prev=r});
  out.sort((a,b)=>deadAt(D[b])-deadAt(D[a])).forEach(k=>sc.push({k,i:ord.indexOf(k),...scoreOf(k),place:sc.length+1,left:1}));
  /* 成績一樣（同一公尺、同時間）的極少數情況也要分出唯一第一名：照位置順序 */
  sc.forEach((r,j)=>r.place=r.left?r.place:j+1);return sc}

/* ═════════════ 畫面 ═════════════ */
const $l=id=>document.getElementById(id);
function lView(v){for(const id of ['lHome','lRoom','lPick','lRes'])$l(id).hidden=id!==v;$l('lobby').hidden=!v;}
const lmsg=t=>{$l('lMsg').textContent=t||''};
const rmsg=t=>{$l('lMsg2').textContent=t||''};
const MPI=n=>`<img class="mpi" src="img/ui/mp-${n}.webp" alt="" draggable="false">`;
const petImg=p=>srPetOk(p)?`<img class="lpet" src="img/pet/${p}.webp" alt="" draggable="false">`:'<span class="lpet"></span>';
function paintHome(){$l('lme').innerHTML=srIn()?`我是 <b>${srSeatName(srSeat())}</b>　<img class="lti" src="img/ui/rw-ticket.webp" alt="">遊戲券 ${srTest()?'（測試帳號不用券）':tickets()+' 張'}`:'請從學習平台進入';
  $l('lInv').disabled=!srIn();$l('lJoin').disabled=!srIn()}
function openRace(){if(!srIn())return;if(mode==='play')pause();el('veil').hidden=true;lmsg('');paintHome();lView('lHome');srNet().catch(()=>lmsg('連不上網路，請檢查網路後再試一次'))}
function closeRace(){lView('');openCover('ready','601 挑戰樂園','你能爬多高？','一張遊戲券玩 5 分鐘，時間到就結算。5 分鐘內掉下去，可以馬上再挑戰。',startText('開始'));}
$l('raceBtn').onclick=openRace;$l('lBack').onclick=closeRace;
if(!P)$l('raceBtn').hidden=true;

function lobbyLine(why){const st=G.st||{},host=isHost(),mr=isRdy(G.slot),n=SR_SLOTS.filter(k=>G.players[k]).length;
  if(st.phase==='play')return MPI('waiting')+'<span>這一局已經開始了，等下一局再一起玩</span>';
  if(!srHasTk())return '<span>遊戲券不足，先完成練習才能準備。</span>';
  if(!why)return MPI('ready')+`<span>${host?'大家都準備好了，按「開始！」':`大家都準備好了，等房主（${plName(G.players[hostSlot()])}）開始。`}</span>`;
  if(/至少/.test(why))return MPI('waiting')+`<span>目前 ${n} 人，${why}，可以邀請同學。</span>`;
  if(!mr)return MPI('waiting')+`<span>${host?'按「我準備好了」，大家都準備好就可以開始':'按「我準備好了」，等房主按開始'}</span>`;
  return MPI(host?'waiting':'ready')+`<span>${host?why:'你準備好了。'+why}</span>`}
function startBlock(){const pl=G.players;if(G.st&&G.st.phase==='play')return '這一局還在比';
  const on=SR_SLOTS.filter(k=>pl[k]&&!pl[k].off&&pl[k].tk!==false),rd=on.filter(isRdy);
  if(on.length<2)return '至少要 2 個人（有遊戲券、在線上）才能開始';
  if(rd.length<on.length)return `等 ${on.filter(k=>!isRdy(k)).map(k=>plName(pl[k])).join('、')} 按「我準備好了」…`;return ''}
function paintRoom(){const pl=G.players,hs=hostSlot(),n=SR_SLOTS.filter(k=>pl[k]).length;
  $l('lPinBig').textContent=G.pin;
  $l('lSlots').innerHTML=SR_SLOTS.map((k,i)=>{const p=pl[k];if(!p)return '<div class="slot empty">等同學加入…</div>';const rd=isRdy(k);
    return `<div class="slot${k===G.slot?' me':''}${p.off?' off':''}${rd?' ok':''}">${petImg(p.p)}<div><b>${plName(p)}${k===G.slot?'（我）':''}${k===hs?'<em>房主</em>':''}</b><small>${p.off?MPI('reconnecting')+'重新連線中':p.tk===false?'沒有遊戲券':rd?MPI('ready')+'準備好了':MPI('waiting')+'還沒準備'}</small></div></div>`}).join('');
  const why=startBlock(),mr=isRdy(G.slot),st=G.st||{};
  $l('lStart').hidden=!isHost();$l('lStart').disabled=!!why||G.modeBusy||!!G.starting;
  $l('lReady').textContent=mr?'取消準備':'我準備好了';$l('lReady').disabled=!mr&&(!srHasTk()||st.phase==='play');
  $l('lWait').innerHTML=lobbyLine(why);
  const choice=raceMode(st),editable=isHost()&&G.ver>=2&&st.phase!=='play'&&!G.starting&&!G.modeBusy;
  for(const b of $l('lMode').querySelectorAll('button')){
    b.disabled=!editable;b.setAttribute('aria-pressed',String(b.dataset.raceMode===choice));
  }
  $l('lModeNote').textContent=choice==='item'?'路上有道具箱。這局有對戰紀錄，成績與無盡雲階榜分開。':'照原本的方式比高度，成績可記進無盡雲階榜。';
  $l('lInv2').hidden=!(srIn()&&P.invite)||n>=4;
  if(!srHasTk())rmsg('你的遊戲券用完了，不能按準備。去練習 10 題答對 8 題就能拿到！')}

/* ═════════════ 建立、加入房間 ═════════════ */
async function sweepRooms(){if(!SN||SN.mode!=='firebase'||sweepRooms.done)return;sweepRooms.done=1;
  try{const all=await SN.get('rooms')||{},now=Date.now();
    for(const [p,r] of Object.entries(all)){if(!r||!r.meta||r.meta.game!=='sr')continue;
      const t=Math.max(+(r.state&&r.state.t)||0,+r.meta.created||0),empty=!r.players;
      if(t&&(now-t>SR_STALE||(empty&&now-t>10*60*1000)))await SN.remove(`rooms/${p}`).catch(()=>{})}}catch(e){}}
const meRow=()=>({id:srId,seat:srSeat(),name:srSeatName(srSeat()),tk:srHasTk(),p:srPetId()});
async function create(){if(!srHasTk()){lmsg(NO_TK);return false}lmsg('建立中…');
  try{await srNet()}catch(e){lmsg('連不上網路，請檢查網路後再試一次');return false}await sweepRooms();
  try{let pin='';for(let i=0;i<30&&!pin;i++){const p=String(1000+Math.random()*9000|0);if(!(await SN.get(`rooms/${p}/meta`)))pin=p}
    if(!pin){lmsg('房間滿了，等一下再試');return false}
    const created=Date.now();
    await SN.set(`rooms/${pin}`,{meta:{game:'sr',created,ver:SR_VER},state:{phase:'wait',g:0,t:created,mode:'item'},players:{p0:meRow()}});
    Object.assign(G,{pin,slot:'p0',ver:SR_VER,st:null,players:{},pos:{},created,arm:'',rec:'',ovHide:''});lmsg('');listen();armLobby();return true
  }catch(e){lmsg(raceWriteMessage(e));return false}}
async function join(pin){if(!/^\d{4}$/.test(pin))return lmsg('房號是 4 個數字');if(!srHasTk())return lmsg(NO_TK);
  lmsg('加入中…');try{await srNet()}catch(e){return lmsg('連不上網路，請再試一次')}
  try{for(let tries=0;tries<4;tries++){
      const room=await SN.get(`rooms/${pin}`);
      if(!room||!room.meta)return lmsg('找不到這個房間，看看房號對不對');
      if(room.meta.game!=='sr')return lmsg('這個房號是別的遊戲，請到那個遊戲加入');
      if(room.meta.ver>SR_VER)return lmsg('這個房間是新版開的：請關掉平台重新打開，再加入');
      if((room.meta.ver||1)<SR_VER)return lmsg('這是舊版房間，請請房主重新整理平台並開新房間。');
      const pl=room.players||{},playing=room.state?.phase==='play';
      const used=playing?String(room.state.order||'').split(','):[];
      const mine=srSeat()?used[String(room.state?.seats||'').split(',').map(Number).indexOf(+srSeat())]:null;
      let slot=SR_SLOTS.find(k=>pl[k]?.id===srId&&(!srSeat()||+pl[k].seat===+srSeat()));
      if(!slot){
        slot=mine&&(!pl[mine]||pl[mine].off&&+pl[mine].seat===+srSeat())?mine:SR_SLOTS.find(k=>!pl[k]&&!used.includes(k));
        if(!slot)return lmsg(playing?'這一局已經開始了，等下一局再加入':'這個房間已經有 4 個人了');
        const row=meRow();
        if(!await SN.tx(`rooms/${pin}/players/${slot}`,cur=>{
          if(!cur)return row;
          if(slot===mine&&cur.off&&+cur.seat===+row.seat)return {...cur,...row,off:null}
        }))continue}
      Object.assign(G,{pin,slot,ver:room.meta.ver||1,st:room.state,players:{...pl,[slot]:meRow()},pos:room.pos||{},created:room.meta.created||0,arm:'',rec:'',ovHide:room.state&&room.state.phase==='end'?`sr${pin}_${room.meta.created||0}_${room.state.g||0}`:''});
      lmsg('');listen();onState();return}
    lmsg('人太多了，請再試一次')}catch(e){lmsg('連不上網路，請再試一次')}}
function listen(){G.un.forEach(f=>f());G.un=[
  SN.on(`rooms/${G.pin}/state`,v=>{if(!v){if(G.pin&&!G.leaving){const was=G.pin;srReset();if(was){closeRace();openRace();lmsg('房間關掉了')}}return}
    const was=G.st&&G.st.phase;G.st=v;if(was!=='play'&&v.phase==='play')G.ovHide='';onState()}),
  SN.on(`rooms/${G.pin}/pos`,v=>{G.pos=v||{};const now=Date.now();for(const [k,b] of Object.entries(G.pos))if(b&&b.g===G.st?.g&&(+b.n||0)>(G.posSeen[k]??-1)){G.posSeen[k]=+b.n||0;G.lastSeen[k]=now}}),
  SN.on(`rooms/${G.pin}/players`,v=>{const before=SR_SLOTS.filter(k=>G.players[k]).length;G.players=v||{};const after=SR_SLOTS.filter(k=>G.players[k]).length;
    if(after>before&&before)SFX.stage();if(!$l('lRes').hidden)paintNext();onState()}),
  SN.on(`rooms/${G.pin}/dec`,v=>{if(!v||!srIn()||Date.now()-(v.t||0)>60000)return;G.inv.delete(v.s);try{rmsg(P.decText(v))}catch(e){}})];
  if(!G.unConn)G.unConn=SN.conn(on=>{if(!on||!G.pin)return;
    if(G.arm&&G.arm!=='lobby'){const p=`rooms/${G.pin}/players/${G.slot}`;SN.set(p+'/off',null).catch(()=>{});SN.onDisc(p+'/off')}
    else if(G.arm==='lobby')SN.onDiscRm(`rooms/${G.pin}/players/${G.slot}`);
    rejoinSelf()})}
async function rejoinSelf(){if(rejoinSelf.busy||!G.pin||G.leaving)return;rejoinSelf.busy=1;
  try{const cur=await SN.get(`rooms/${G.pin}/players/${G.slot}`);if(!cur){await SN.set(`rooms/${G.pin}/players/${G.slot}`,meRow());G.arm=''}}catch(e){}rejoinSelf.busy=0}
function armLobby(){if(!G.pin||G.arm==='lobby')return;G.arm='lobby';const p=`rooms/${G.pin}/players/${G.slot}`;SN.cancelDisc(p);SN.onDiscRm(p);
  if(G.players[G.slot]&&G.players[G.slot].off)SN.set(p+'/off',null).catch(()=>{})}
function armPlay(){const k=gameKey();if(myIdx()<0){armLobby();return}if(G.arm===k)return;G.arm=k;
  const p=`rooms/${G.pin}/players/${G.slot}`;SN.cancelDisc(p);SN.set(p+'/off',null).catch(()=>{});SN.onDisc(p+'/off');sendTk();
  try{if(P.xqPending)P.xqPending({k,pin:G.pin,me:G.slot,o:seatsOf().find((s,i)=>i!==myIdx()&&s)||0,g:'sr',item:raceMode(G.st)==='item',t:Date.now()})}catch(e){}}
function sendTk(){if(!G.pin||!G.slot)return;const t=srHasTk();if(G.tkSent===G.pin+G.slot+t)return;G.tkSent=G.pin+G.slot+t;
  SN.update(`rooms/${G.pin}/players/${G.slot}`,{tk:t}).catch(()=>{G.tkSent=''})}

/* ═════════════ 房間 ═════════════ */
function onState(){const st=G.st;if(!st||!G.pin)return;
  if(G.keys&&st.phase!=='play')return;   // 正在按鍵設定：設定完再回房間
  if(!G.players[G.slot]&&!G.leaving)rejoinSelf();
  if(st.phase==='wait'||!st.order||myIdx()<0||(st.phase==='end'&&G.ovHide===gameKey())){
    if(RACE&&!(st.phase==='play'&&RACE.g===st.g))raceStop();armLobby();paintRoom();if($l('lPick').hidden||!G.pick)lView('lRoom');return}
  if(st.phase==='play'){armPlay();if(!RACE||RACE.g!==st.g)raceBegin(st);checkEnd();return}
  /* 結束：自己的重連交易尚未回應時，先等它完成再記券。 */
  if(RACE?.recovering)return;
  armLobby();if(RACE&&RACE.g===st.g&&mode!=='end'){mode='end';clearInput();itemControls(false);musicSync()}raceRecord();
  setTimeout(paintResult,RACE&&RACE.g===st.g?900:300)}
$l('lReady').onclick=async()=>{if(!G.players[G.slot])return;const on=!isRdy(G.slot);if(on&&!srHasTk())return rmsg(NO_TK);
  try{await SN.update(`rooms/${G.pin}/players/${G.slot}`,{rdy:on?nextG():0,tk:srHasTk(),p:srPetId()})}catch(e){rmsg('連線失敗，請再按一次')}};
for(const b of $l('lMode').querySelectorAll('button'))b.onclick=async()=>{
  if(!isHost()||G.ver<2||G.modeBusy||G.starting||!G.st||G.st.phase==='play')return;
  const pin=G.pin,g=G.st.g,choice=b.dataset.raceMode;
  G.modeBusy=true;paintRoom();
  try{
    await SN.tx(`rooms/${pin}/state`,cur=>{
      if(!cur||cur.g!==g||cur.phase==='play')return;
      return {...cur,mode:choice};
    });
  }catch(e){if(G.pin===pin)rmsg(raceWriteMessage(e));}
  finally{if(G.pin===pin){G.modeBusy=false;paintRoom();}}
};
$l('lStart').onclick=async()=>{
  if(!isHost()||G.starting||G.modeBusy)return;
  const pin=G.pin;
  G.starting=1;paintRoom();
  try{
    const [pl,st]=await Promise.all([SN.get(`rooms/${pin}/players`),SN.get(`rooms/${pin}/state`)]);
    if(!st||G.pin!==pin)return;
    G.st=st;G.players=pl||{};
    if(!isHost()||startBlock())return;
    const ks=SR_SLOTS.filter(isRdy),g0=st.g||0;
    const upd={phase:'play',order:ks.join(','),seats:ks.map(k=>+pl[k].seat||0).join(','),pets:ks.map(k=>srPetOk(pl[k].p)).join('|'),
      start:raceNow()+SR_CD,dead:null,fin:null,rank:null,winner:null,g:g0+1,t:Date.now()};
    const ok=await SN.tx(`rooms/${pin}/state`,cur=>{
      if(!cur||cur.phase==='play'||(cur.g||0)!==g0)return;
      if(G.pin!==pin||G.leaving)return;
      const n={...cur,...upd};for(const k in n)if(n[k]===null)delete n[k];
      return n;
    });
    if(!ok&&G.pin===pin)rmsg('這一局已經開始了');
  }catch(e){if(G.pin===pin)rmsg(raceWriteMessage(e));}
  finally{if(G.pin===pin){G.starting=0;paintRoom();}}
};
$l('lInv').onclick=async()=>{if(await create()){onState();openPick()}};
$l('lJoin').onclick=()=>join($l('lPin').value.trim());
$l('lPin').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$l('lJoin').onclick()});
$l('lLeave').onclick=()=>leave();
$l('lKeys').onclick=()=>{lView('');G.keys=1;itemControls(raceMode(G.st)==='item');kOpen()};
function raceAfterKeys(){if(G.keys){G.keys=0;itemControls(false);el('veil').hidden=true;onState()}}

/* ═════════════ 比賽 ═════════════ */
function raceBegin(st){
  RACE={g:st.g,start:+st.start||raceNow(),end:(+st.start||raceNow())+SR_MS,pkT:0,fin:false,ghost:{},lastPush:0,n:0,lastSec:-1,warned:false,suspect:{},marking:{},recovering:false,recovered:false};
  if(G.keys){G.keys=0;kClose()}G.pick=0;clearTimeout(pickT);
  lView('');el('veil').hidden=true;el('board').hidden=true;document.body.classList.add('racing');
  RACE.items=raceMode(st)==='item'?itemCreate(gameKey()):null;
  if(G.pos[G.slot]?.g===st.g)RACE.n=Number(G.pos[G.slot].n)||0;
  if(deadTemporary(deadMap()[G.slot],st.g))RACE.n=Math.max(RACE.n,+deadMap()[G.slot].n||0);
  RACE.recovered=recoveryKey()===gameKey(); G.lastSeen={};G.posSeen={}; for(const [k,v] of Object.entries(G.pos))if(v?.g===st.g){G.lastSeen[k]=Date.now();G.posSeen[k]=+v.n||0;}
  el('raceError').hidden=true;itemControls(!!RACE.items);
  clock=peak=falls=walk=camera=cameraX=tagStage=shockLock=0;recDone=false;warned=false;lastTick=0;facing=1;runBest=myBest();recM=0;recAt=0;
  checkpoint=path[0];segmentCache.clear();chunkWindow='';refreshSegments(0);for(const p of path)p.born=null;
  const last=G.pos[G.slot];
  if(last?.g===st.g&&last.m>0){
    peak=last.m*10;RACE.pkT=+last.k||0;refreshSegments(peak);
    for(const p of nearby)if(p.y<=peak&&p.y>checkpoint.y&&['save','beacon','p601'].includes(p.type))checkpoint=p;
  }
  place();mode='count';clearInput();updateHud();musicSync();
  /* 開跑時間已經過了（例如重新整理後回來）：直接開始 */
  raceTick();
}
function raceStop(){RACE=null;itemControls(false);el('raceError').hidden=true;document.body.classList.remove('racing');el('count').hidden=true;el('rlive').innerHTML='';mode='ready';clearInput();musicSync()}
function countShow(t){const c=el('count');if(c.textContent!==t)c.textContent=t;c.hidden=!t}
function raceTick(){if(!RACE)return;const now=raceNow();
  if(mode==='count'){const left=RACE.start-now;
    if(left>0){const s=Math.ceil(left/1000);countShow(String(s));if(s!==RACE.lastSec){RACE.lastSec=s;SFX.tick()}}
    else{mode='play';el('veil').hidden=true;acGet();SFX.go();musicSync();countShow('出發！');setTimeout(()=>{if(RACE&&el('count').textContent==='出發！')countShow('')},900);tell('第 1 段 · '+stageInfo(0).hint)}}
  const left=Math.max(0,RACE.end-Math.max(now,RACE.start)),sec=Math.ceil(left/1000);
  const timer=format(sec);if(el('clock').textContent!==timer)el('clock').textContent=timer;
  el('clockBox').classList.toggle('warn',mode==='play'&&left<=30000);
  if(mode==='play'){if(left<=30000&&!RACE.warned){RACE.warned=true;SFX.warn()}if(sec<=5&&sec!==lastTick){lastTick=sec;SFX.tick()}
    if(left<=0)raceTimeUp()}
  pushPos(false);paintLive();checkEnd();watchSilent()}
function raceTimeUp(){if(!RACE||RACE.fin)return;RACE.fin=true;mode='fin';clearInput();itemControls(false);SFX.whistle();record(true);countShow('時間到！');musicSync();
  const m=meters(peak);if(G.st&&G.st.phase==='play'){
    submitFinish(RACE,m)
  }pushPos(true)}
async function submitFinish(round,m){
  const {pin,slot,created}=G,{g,pkT}=round,base='rooms/'+pin;
  const active=()=>RACE===round&&!G.leaving&&G.pin===pin&&G.created===created&&G.slot===slot&&G.st?.phase==='play'&&G.st.g===g;
  while(active()){
    try{
      const [meta,p]=await Promise.all([SN.get(base+'/meta'),SN.get(base+'/players/'+slot)]);
      if(!meta||!p)throw Error('等待房間與座位');
      if(meta.game!=='sr'||meta.created!==created||p.id!==srId)return;
      let done=false;
      const ok=await SN.tx(base+'/state',s=>{
        if(!s){done=false;return}
        const i=String(s?.order||'').split(',').indexOf(slot);
        done=!active()||s?.phase!=='play'||s.g!==g||i<0||(+p.seat||0)!==(+String(s.seats||'').split(',')[i]||0)||!!s.fin?.[slot];
        if(done)return;
        return {...s,fin:{...s.fin,[slot]:{m,k:pkT||0}}}
      });
      if(ok||done)return
    }catch(e){/* 連線恢復後仍送同一份成績 */}
    await new Promise(resolve=>setTimeout(resolve,500))
  }
}
function petFrame(st,vx0,vy0,wk){return st?(Math.abs(vx0)>9?Math.floor(wk/58*4):0):vy0>26?4:5}
function pushPos(force){if(!RACE||RACE.itemError||G.leaving||!G.pin||myIdx()<0)return;const now=Date.now();if(!force&&now-RACE.lastPush<250)return;RACE.lastPush=now;RACE.n++;
  const round=RACE,pos={g:round.g,x:Math.round(x),y:Math.round(y),f:facing,a:petFrame(standing,vx,vy,walk),m:meters(peak),k:round.pkT||0,n:round.n};
  if(round.items){
    const e=mode==='play'&&itemEffect(round.items);
    if(e)pos.e=e;
    if(round.items.out)pos.u=round.items.out;
  }
  SN.set(`rooms/${G.pin}/pos/${G.slot}`,pos).then(()=>recoverSilent(round,pos)).catch(error=>{
    if(RACE===round&&round.items&&raceWriteDenied(error)){
      round.itemError=true;itemControls(false);
      el('raceError').textContent=raceWriteMessage(error);el('raceError').hidden=false;
    }
  })}

// 先讀自己的位置與身分，交易只更新同局的離線記號。
async function recoverSilent(round,pos){
  const pin=G.pin,slot=G.slot,mark=deadMap()[slot];
  if(RACE!==round||G.leaving||round.recovering||!deadGrace(mark,round.g,raceNow())||pos.n<=(+mark.n||0))return;
  round.recovering=true;
  try{
    const base='rooms/'+pin;
    const [meta,player,p]=await Promise.all([SN.get(base+'/meta'),SN.get(base+'/players/'+slot),SN.get(base+'/pos/'+slot)]);
    if(meta?.created!==G.created||meta?.game!=='sr'||player?.id!==srId)return;
    const ok=await SN.tx(base+'/state',st=>{
      const d=st?.dead?.[slot];
      if(RACE!==round||G.leaving||G.pin!==pin||st?.phase!=='play'||st.g!==round.g||
        !deadGrace(d,round.g,raceNow())||seqOf(p,round.g)<pos.n||seqOf(p,round.g)<=(+d.n||0))return;
      const dead={...st.dead};delete dead[slot];
      return {...st,dead:Object.keys(dead).length?dead:null,t:Date.now()};
    });
    if(ok&&RACE===round&&!G.leaving){round.recovered=true;try{sessionStorage.setItem('sr_recovered',gameKey())}catch(e){}}
  }catch(e){}finally{round.recovering=false;if(RACE===round&&G.st?.phase==='end')onState()}
}
/* 同學的影子：半透明，慢慢追上同學真正的位置（太遠就直接跳過去） */
const ghostArt={};
function ghostPet(id){id=srPetOk(id)||'chick-0';if(!PET_ASSETS[id])id='chick-0';if(!ghostArt[id])ghostArt[id]={...PET_ASSETS[id],image:loadImage('img/sky/pet/'+id+'.webp')};return ghostArt[id]}
function raceDraw(dt){if(!RACE||!G.st)return;const ord=order(),pets=petsOf(),seats=seatsOf(),D=deadMap();
  ord.forEach((k,i)=>{if(k===G.slot||k in D)return;const v=G.pos[k];if(!v||v.g!==RACE.g)return;
    let g=RACE.ghost[k];if(!g||Math.hypot(v.x-g.x,v.y-g.y)>420)g=RACE.ghost[k]={x:v.x,y:v.y};
    const kf=Math.min(1,(dt||.016)*9);g.x+=(v.x-g.x)*kf;g.y+=(v.y-g.y)*kf;
    const pet=ghostPet(pets[i]),foot=py(g.y);
    if(foot<-80||foot>h+80||g.x<cameraX-60||g.x>cameraX+W+60)return;
    ctx.save();ctx.globalAlpha=.5;
    if(pet.image.complete&&pet.image.naturalWidth){const [sx,sy,sw,sh,ax,ay]=pet.f[clamp(+v.a||0,0,5)],s=pet.scale;
      ctx.translate(g.x,foot);ctx.scale((v.f||1)*pet.flip,1);ctx.drawImage(pet.image,sx,sy,sw,sh,-ax*s,-ay*s,sw*s,sh*s)}
    else ellipse(g.x,foot-18,13,16,'#ffffff88');
    ctx.restore();
    /* 頭上的座號牌 */
    const label=(seats[i]||'?')+' 號';ctx.save();ctx.font='800 12px "Microsoft JhengHei","PingFang TC",sans-serif';const tw=ctx.measureText(label).width+12;
    ctx.globalAlpha=.85;ctx.fillStyle='#122638';ctx.beginPath();ctx.roundRect?ctx.roundRect(g.x-tw/2,foot-64,tw,17,8):ctx.rect(g.x-tw/2,foot-64,tw,17);ctx.fill();
    ctx.fillStyle='#fff7df';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,g.x,foot-55.5);ctx.restore();
    if(RACE.items&&Object.prototype.hasOwnProperty.call(SKY_ITEM_CELL,v.e))itemSprite(v.e,g.x,foot-82,33);})}
/* 右上角：現在的名次 */
function paintLive(){if(!RACE||!G.st)return;const seats=seatsOf(),pets=petsOf(),ord=order();
  const html=places().map(r=>{const i=ord.indexOf(r.k);return `<li class="${r.k===G.slot?'me':''}${r.left?' gone':''}"><em>${r.place}</em>${srPetOk(pets[i])?`<img src="img/pet/${pets[i]}.webp" alt="">`:'<i></i>'}<b>${seats[i]||'?'} 號</b><span>${r.left?'離開':r.m+' m'}</span></li>`}).join('');
  if(el('rlive').innerHTML!==html)el('rlive').innerHTML=html}
/* 結束（大家的平板都會檢查，誰先看到誰寫）：大家都寫好成績、時間到又多等 6 秒、只剩一個人沒離開 */
function checkEnd(){const st=G.st;if(!st||st.phase!=='play'||!RACE||RACE.g!==st.g)return;const ord=order(),al=aliveSlots(),fin=finMap(),now=raceNow();
  if(ord.length<2)return;
  // A temporarily disconnected player can rejoin for 60 seconds. Do not
  // prematurely end a 2-player room or finalize ranks while that grace exists.
  if(ord.some(k=>deadGrace(deadMap()[k],st.g,now)))return;
  const allFin=al.length>0&&al.every(k=>k in fin),alone=al.length<=1&&now>RACE.start,late=now>RACE.end+SR_FIN_WAIT;
  if(!allFin&&!alone&&!late)return;
  const key=gameKey();if(G.endSent===key)return;G.endSent=key;
  if(alone&&!RACE.fin&&al[0]===G.slot)raceTimeUp();
  const D=JSON.stringify(st.dead||{}),R=places().map(p=>p.k);
  SN.tx(`rooms/${G.pin}/state`,cur=>{if(!cur||cur.phase!=='play'||(cur.g||0)!==st.g||JSON.stringify(cur.dead||{})!==D||JSON.stringify(cur.fin||{})!==JSON.stringify(fin))return;return {...cur,phase:'end',winner:R[0],rank:R.join(','),t:Date.now()}}).then(ok=>{if(!ok&&G.endSent===key)G.endSent=''}).catch(()=>{G.endSent=''})}
/* 先讀伺服器位置，交易時再檢查監聽到的最新序號。 */
function watchSilent(){const st=G.st,round=RACE;if(!st||st.phase!=='play'||!round||round.g!==st.g||G.leaving)return;const now=Date.now(),rn=raceNow();if(rn<round.start+3000)return;
  const ord=order(),D=deadMap(),al=ord.filter(k=>!(k in D)),since=now-(rn-round.start);
  const fresh=k=>k===G.slot||now-(G.lastSeen[k]||since)<SR_SILENT,meAlive=al.includes(G.slot),watcher=meAlive&&al.filter(fresh)[0]===G.slot;
  for(const k of al){if(k===G.slot)continue;const quiet=now-(G.lastSeen[k]||since),n=seqOf(G.pos[k],st.g);
    if(quiet<SR_SILENT||!(watcher||(!meAlive&&quiet>SR_SILENT+8000))){delete round.suspect[k];continue}
    const first=round.suspect[k];if(!first||first.n!==n){round.suspect[k]={n,at:now};continue}
    if(now-first.at<SR_CONFIRM||round.marking[k])continue;round.marking[k]=true;
    const pin=G.pin,g=st.g;
    const base='rooms/'+pin;
    Promise.all([SN.get(base+'/meta'),SN.get(base+'/pos/'+k)]).then(([meta,pos])=>{
      if(meta?.created!==G.created||meta?.game!=='sr'||seqOf(pos,g)!==n)return;
      return SN.tx(base+'/state',state=>{
        if(RACE!==round||G.leaving||G.pin!==pin||state?.phase!=='play'||state.g!==g||state.dead?.[k]!=null||
          state.fin?.[k]||seqOf(G.pos[k],g)!==n)return;
        return {...state,dead:{...(state.dead||{}),[k]:{at:raceNow(),n,g}},t:Date.now()};
      })
    }).catch(()=>{}).finally(()=>{delete round.marking[k];delete round.suspect[k]});
  }}
/* ═════════════ 戰績、遊戲券 ═════════════ */
/* 這局有我、結束了就記一次：第一名算贏、不用券；其他人算輸、用 1 張 */
function raceRecord(force){const st=G.st,me=myIdx();if(!srIn()||me<0||!st)return;const k=gameKey();if(G.rec===k)return;
  let place0;const pl=places();
  if(force===0)place0=order().length;   // 中途離開：最後一名
  else{if(st.phase!=='end')return;const R=String(st.rank||'').split(',').filter(Boolean);place0=R.indexOf(G.slot)+1||((pl.find(x=>x.k===G.slot)||{}).place)||order().length}
  G.rec=k;const w=place0===1?1:0,seats=seatsOf(),ord=order(),R=String(st.rank||'').split(',').filter(Boolean),win=R[0]||(pl[0]&&pl[0].k);
  const oK=w?(R[1]||(pl[1]&&pl[1].k)):win,o=oK?seats[ord.indexOf(oK)]||0:0;
  G.myPlace=place0;G.myM=meters(peak);
  const hasItems=RACE?!!RACE.items:raceMode(st)==='item';
  const suffix=hasItems?'・道具賽':'';
  const label=force===0?'中途離開':`${ord.length}人${hasItems?'':'競速'}第${place0}名・${meters(peak)}m`;
  let fresh=true;try{fresh=P.xqResult({k,o,w,r:label.slice(0,20-suffix.length)+suffix,n:0,g:'sr'})!==false}catch(e){}
  if(fresh&&!w&&!srTest()&&!(force!==0&&recoveredRound())){
    if(P.chargeResult)P.chargeResult({k,g:'sr',charge:true}).then(()=>{if(G.rec===k&&!G.leaving)sendTk()});
    else{P.xqPending?.({k,g:'sr',charge:true});Promise.resolve(P.useTicket('sr',k)).then(ok=>{if(G.rec===k){if(ok)P.xqPending?.(null);if(!G.leaving)sendTk()}}).catch(()=>{})}
  }else if(fresh)P.xqPending?.(null);
  sendTk()}
function paintResult(){const st=G.st;if(!st||st.phase!=='end'||G.ovHide===gameKey()||!G.pin)return;
  const R=String(st.rank||'').split(',').filter(Boolean),ord=order(),seats=seatsOf(),pets=petsOf(),D=deadMap(),pl=places();
  const rows=(R.length?R:pl.map(p=>p.k)).map((k,j)=>{const i=ord.indexOf(k),f=finMap()[k],m=f?+f.m||0:scoreOf(k).m,left=k in D;
    const rk=j<3?`<img class="medal" src="img/ui/sky-${['gold','silver','bronze'][j]}.webp" alt="第${j+1}名">`:`<span class="rk">${j+1}</span>`;
    return `<li class="${k===G.slot?'me':''}">${rk}${srPetOk(pets[i])?`<img class="bpet" src="img/pet/${pets[i]}.webp" alt="">`:'<span class="bpet"></span>'}<b>${seats[i]||'?'} 號${k===G.slot?'（我）':''}</b><span class="bm">${left?'中途離開':m+' m'}</span></li>`}).join('');
  const me=R.indexOf(G.slot)+1||G.myPlace||0;
  $l('rTitle').textContent=me===1?'你是第一名！':me?`第 ${me} 名，再接再厲！`:'這一局結束了';
  $l('rTitle').classList.toggle('win',me===1);
  $l('rSub').textContent=`${ord.length} 人雲階競速・${(RACE?!!RACE.items:raceMode(st)==='item')?'道具賽':'經典賽'}・5 分鐘`;$l('rList').innerHTML=rows;
  const myItems=RACE?.items;
  $l('rItems').hidden=!myItems;
  $l('rItems').textContent=myItems?`拿到 ${myItems.boxes.size} 個道具・使用 ${myItems.used} 個`:'';
  $l('rTk').textContent=!me||srTest()?(srTest()?'測試帳號不用遊戲券':''):me===1?'第一名不用遊戲券':recoveredRound()?'網路恢復，本局免扣遊戲券':'用掉 1 張遊戲券';
  if($l('lRes').hidden){lView('lRes');countShow('');if(me===1)SFX.record();else SFX.end()}
  paintNext()}
function paintNext(){const st=G.st,e=$l('rNext'),b=$l('rAgain');if(!st||st.phase!=='end'||!G.players[G.slot]){e.textContent='';b.hidden=true;return}
  const pl=G.players,on=SR_SLOTS.filter(k=>pl[k]&&!pl[k].off),rd=on.filter(isRdy),wait=on.filter(k=>!isRdy(k)),mr=isRdy(G.slot),can=srHasTk();
  e.innerHTML=`下一局：已準備 ${rd.length}／${on.length} 人`+(wait.length?`（還沒準備：${wait.map(k=>plName(pl[k])+(pl[k].tk===false?'・沒有遊戲券':'')).join('、')}）`:'')
    +(on.length<2?'<br>現在不到 2 個人，可以等同學加入，或離開房間':'')+(!can&&!mr?'<br>你沒有遊戲券，不能準備下一局':'');
  b.hidden=false;b.disabled=mr||!can;b.textContent=mr?'已準備，等房主開始':'再玩一局'}
$l('rAgain').onclick=async()=>{if(!G.players[G.slot]||isRdy(G.slot)||!srHasTk())return paintNext();
  try{await SN.update(`rooms/${G.pin}/players/${G.slot}`,{rdy:nextG(),tk:true,p:srPetId()});G.ovHide=gameKey();raceStop();onState()}catch(e){$l('rNext').insertAdjacentHTML('beforeend','<br>連線失敗，請再按一次')}};
$l('rRoom').onclick=()=>{G.ovHide=gameKey();raceStop();onState()};   // 只有自己回房間，別人還可以看結果
$l('rOut').onclick=()=>leave();

/* ═════════════ 離開 ═════════════ */
/* 給平台用：正在比賽、要離開時先算輸 */
window.__xqBusy=()=>!!G.pin&&!!G.st&&G.st.phase==='play'&&myIdx()>=0&&!!RACE&&!G.leaving;
window.__xqQuit=()=>leave();
function srReset(){G.un.forEach(f=>f());G.un=[];raceStop();Object.assign(G,{pin:'',slot:'',ver:SR_VER,modeBusy:false,starting:0,st:null,players:{},pos:{},lastSeen:{},posSeen:{},arm:'',rec:'',leaving:false,ovHide:'',endSent:''});G.inv=new Set();closePick()}
async function leave(){if(window.__xqBusy()&&!confirm('現在離開算你輸（會用掉 1 張遊戲券），確定嗎？'))return;
  if(G.pin){G.leaving=true;const st=G.st,me=myIdx();
    if(st&&st.phase==='play'&&me>=0){if(RACE)record(true);raceRecord(0);try{await SN.tx(`rooms/${G.pin}/state`,cur=>{if(!cur||cur.phase!=='play'||(cur.g||0)!==st.g)return;return {...cur,dead:{...(cur.dead||{}),[G.slot]:{at:raceNow(),n:seqOf(G.pos[G.slot],st.g),g:st.g,quit:1}},t:Date.now()}})}catch(e){}}
    G.un.forEach(f=>f());G.un=[];const p=`rooms/${G.pin}/players/${G.slot}`;SN.cancelDisc(p);
    try{await SN.remove(p);await SN.remove(`rooms/${G.pin}/pos/${G.slot}`);const pl=await SN.get(`rooms/${G.pin}/players`);if(!pl||!Object.values(pl).some(x=>x&&!x.off))await SN.remove(`rooms/${G.pin}`)}catch(e){}}
  if(G.inv.size&&srIn()&&P.uninvite)G.inv.forEach(s=>{try{P.uninvite(s)}catch(e){}});
  srReset();closeRace()}

/* ═════════════ 邀請同學 ═════════════ */
let pickT=0;
async function openPick(again){clearTimeout(pickT);if(!srIn()||!P.seats||!G.pin)return;if(again&&$l('lPick').hidden)return;
  const L=$l('lPickList');if(!again){L.innerHTML='讀取中…';G.pick=1;lView('lPick')}
  let on={};try{on=await P.online()}catch(e){}
  if($l('lPick').hidden)return;
  const inRoom=new Set(Object.values(G.players||{}).map(p=>p&&p.seat).filter(Boolean));
  L.innerHTML='';P.seats().filter(s=>s!==P.seat()&&!inRoom.has(s)).forEach(s=>{const b=document.createElement('button');const live=!!on[s];
    b.className=G.inv.has(s)?'sent':live?'on':'';b.textContent=srSeatName(s);b.disabled=!live||G.inv.has(s);
    const cd=P.invCool?P.invCool(s):0;if(cd&&live&&!G.inv.has(s)){b.disabled=true;b.className='';b.dataset.cd=cd;b.textContent+='（等一下）'}
    b.onclick=async()=>{b.disabled=true;try{await P.invite(s,G.pin,'sr');G.inv.add(s);b.className='sent';$l('lPickMsg').textContent=`已經邀請 ${srSeatName(s)}，等他按「接受」…`}catch(e){b.disabled=false;$l('lPickMsg').textContent=P.invErr?P.invErr(e):'邀請送不出去'}};L.appendChild(b)});
  if(!L.children.length)L.textContent='現在沒有其他同學';pickT=setTimeout(()=>openPick(true),5000)}
function closePick(){clearTimeout(pickT);G.pick=0;if(!$l('lPick').hidden)lView(G.pin?'lRoom':'')}
$l('lInv2').onclick=()=>openPick();
$l('lPickX').onclick=()=>{closePick();if(G.pin)onState()};
window.addEventListener('pagehide',()=>{if(G.inv.size&&srIn()&&P.uninvite)G.inv.forEach(s=>{try{P.uninvite(s)}catch(e){}})});
/* 從平台的邀請進來（?join=房號） */
if(srQ.get('join')&&srIn()){openRace();$l('lPin').value=srQ.get('join');join(srQ.get('join'))}
window.__sr=G;
