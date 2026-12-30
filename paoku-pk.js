// 由跑酷頁面在平台授權後載入。房間交易都核對建立時間和局號。
window.mountRunPK=function(B,game){
 if(!B.allowed())return;
 const {api:P,now,ids,alive,waiting}=B, seat=P.seat(),me='p'+seat;
 const name=i=>P.seatName(+i.slice(1)).replace('測試帳號 ','測試 '), test=P.isTest();
 const ticket=()=>test||P.tickets()>0;
 const $=id=>document.getElementById(id);
 const panel=document.createElement('div');
 panel.id='pkPanel';panel.className='overlay';
 panel.innerHTML=`<style>
 #pkPanel{z-index:60;background:#091533a8;padding:10px}
 #pkPanel .card{width:min(470px,100%);padding:clamp(12px,3vh,26px);max-height:100%;overflow:auto;touch-action:pan-y;color:#452b19}
 #pkPanel h2{font-size:clamp(23px,4vh,32px);margin:0 0 10px;color:#874509;line-height:1.2}
 #pkPanel p{font-size:16px;line-height:1.5;margin:8px 0}
 #pkPanel button,#pkPanel input,#pkLeave{font:inherit;font-weight:800;border-radius:14px;padding:10px 13px;border:1px solid #ffffff70;background:#334677;color:white;cursor:pointer;min-height:42px;white-space:nowrap}
 #pkPanel button.primary{background:linear-gradient(#ffe581,#ffaf36);color:#47210b;box-shadow:0 3px #bc631a}
 #pkPanel button:disabled{opacity:.55}
 #pkPanel input{background:white;color:#15264c;min-width:0;width:8em;text-align:center;user-select:text}
 #pkPanel .actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px}
 #pkResult{background:#ffdf86;border-radius:12px;padding:6px;font-size:18px;color:#663509;font-weight:900}
 #pkRows img{width:21px;height:21px;vertical-align:middle;margin-right:3px}
 #pkRows>div{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;margin:5px 0;background:#e8d3a866;border-radius:12px}
 #pkRows .mine,#pkStrip .mine{color:#ffe079;background:#71421fc9}
 #pkPanel #pkMsg{color:#166454;font-weight:bold}
 #pkPanel [hidden],#pkLive[hidden],#pkLive [hidden],.pkRun :is(#hud .hudBox,#pauseBtn,#reviveInfo,#speedTag,#pace366),.pkWatch :is(#touchBtns,#powerBar,#mechCue,#boulderBar){display:none!important}
 .pkRun #muteBtn{position:fixed;right:7px;top:calc(6px + env(safe-area-inset-top));width:44px;height:44px}
 body:has(#pkPanel.show) :is(#hud,#touchBtns,#reviveInfo,#powerBar,#toast){visibility:hidden}
 #pkStrip{position:fixed;top:calc(6px + env(safe-area-inset-top));left:6px;right:62px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:450px;gap:3px;z-index:12;pointer-events:none}
 #pkStrip b{display:flex;align-items:center;justify-content:space-between;background:#101f3adb;border-radius:9px;padding:5px 6px;color:white;font-size:clamp(13px,1.9vw,17px);white-space:nowrap;font-variant-numeric:tabular-nums}
 #pkStrip .out{color:#ffc7c1}
 #pkCount{position:fixed;left:50%;top:35%;transform:translate(-50%,-50%);font-size:clamp(50px,14vh,110px);color:#ffe07a;font-weight:1000;text-shadow:0 5px #833314,0 0 14px #210e09;z-index:15;pointer-events:none}
 #pkLeave{position:fixed;top:calc(72px + env(safe-area-inset-top));right:8px;z-index:16;background:#192d55e6;font-size:15px}
 .pkRun #powerBar{top:calc(72px + env(safe-area-inset-top))}
 @media(min-width:700px){
 #pkStrip{grid-template-columns:repeat(4,minmax(0,1fr));max-width:900px}
 #pkLeave{top:calc(53px + env(safe-area-inset-top))}
 .pkRun #powerBar{top:calc(48px + env(safe-area-inset-top))}
 }
 @media(max-height:480px){
 #pkPanel .card{width:min(640px,100%);padding:12px 18px}
 #pkRows{display:grid;grid-template-columns:1fr 1fr;gap:5px}
 #pkRows>div{margin:0;padding:6px}
 #pkPanel p{margin:6px 0}
 }
 #pkPanel .choosing{display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;gap:8px;height:min(710px,100%);padding:12px;overflow:hidden}
 #pkPanel .choosing :is(h2,.actions){margin:0}
 #pkPanel .choosing :is(#pkRows,#pkResult,#pkRule,#pkMsg){display:none}
 #pkPanel .choosing #pkRoom{display:contents}
 #pkPanel .choosing button{padding:6px 9px;font-size:16px}
 #pkPanel .choosing #pkFriends{display:grid;grid-template-rows:auto auto minmax(0,1fr);min-height:0;gap:4px}
 #pkPanel .choosing .actions{gap:5px}
 #pkPanel .choosing #pkFriends button{padding:3px 0}
 </style>
 <section class="card"><h2 id="pkTitle">同學 PK</h2>
 <div id="pkHome"><p>2～4 人一起跑，撐到最後就贏！<br>撞到就出局，復活羽毛可以救你。</p>
 <button id="pkCreate" class="primary">開房間</button>
 <div class="actions"><input id="pkPin" maxlength="4" inputmode="numeric" placeholder="4 位房號" aria-label="房號"><button id="pkJoin">加入</button></div></div>
 <div id="pkRoom" hidden><div id="pkResult" hidden></div><div id="pkRows"></div>
 <div class="actions"><button id="pkReady" class="primary"></button><button id="pkStart">開始</button><button id="pkInvite">邀同學</button></div>
 <div id="pkFriends" hidden></div></div>
 <p id="pkRule"></p><p id="pkMsg" role="status"></p><div class="actions"><button id="pkRefresh" hidden>重新整理</button><button id="pkBack">回跑酷</button></div></section>`;
 document.body.append(panel);
 const live=document.createElement('div');live.id='pkLive';live.hidden=true;
 live.innerHTML='<div id="pkStrip"></div><div id="pkCount"></div><button id="pkLeave">離開</button>';
 document.body.append(live);
 $('pkRule').textContent=test?'不扣券、不記戰績':'第 1 名免費，其他人各用 1 張券。';
 let room=null,s=null,pos={},listeners=[],timer,prepared=0,reported=0,shown='',active=false;
 let busy=false,offline=0,hidden=0,lastSend=0,loss=null,posting=false,settled=0,settling=false;
 let invited=new Set(),picker;
 const msg=t=>$('pkMsg').textContent=t;
 const fail=()=>{if(active)game.toast('連線不穩，正在重試');else msg('連線失敗，請再試一次')};
 const people=v=>Object.keys(v.players||{}).filter(i=>!v.players[i].left);
 const host=v=>people(v).filter(i=>!v.players[i].off).sort((a,b)=>v.players[a].joined-v.players[b].joined||a.localeCompare(b))[0];
 const ready=v=>people(v).length>=2&&people(v).every(i=>v.players[i].ready&&!v.players[i].off);
 const on=(ref,cb)=>{const h=x=>cb(x.val());ref.on('value',h,fail);listeners.push(()=>ref.off('value',h))};
 const tx=async fn=>{
   const ref=room.child('state'),{created,g}=s;
   return (await ref.transaction(v=>{
     if(v?.created!==created||v.g!==g)return;
     const next=fn(v);if(next)next.t=now();return next
   },undefined,false)).committed
 };
 function stop(){
   clearInterval(timer);listeners.splice(0).forEach(f=>f());
   if(room)room.child('state/players/'+me+'/off').onDisconnect().cancel().catch(()=>{});
   for(const i of invited)P.uninvite(i);
   invited=new Set();toggleFriends(false);game.reset();active=false;room=s=null;pos={};loss=null;
   prepared=reported=settled=offline=hidden=0;shown='';live.hidden=true;
   panel.classList.remove('show');$('pkFriends').hidden=true
 }
 function lobby(){
   panel.classList.add('show');$('pkHome').hidden=!!s;$('pkRoom').hidden=!s;
   $('pkBack').textContent=s?'離開房間':'回跑酷';
   $('pkTitle').textContent=s?'房號 '+room.key:'同學 PK';
   if(!s)return;
   const loading=s.phase==='load',end=s.phase==='end',mine=s.players?.[me];
   $('pkTitle').textContent+=(end?' ・ 第 '+s.g+' 局成績':'');
   const result=$('pkResult'),place=end&&s.rank[me];
   result.hidden=!place;
   if(place)result.textContent=place!==1?'你跑了 '+s.meters[me]+' 公尺，第 '+place+' 名！':
     s.winner.includes(',')?'你和同學並列第 1 名！':s.dead?.[me]?'你跑得最遠，第 1 名！':'你跑到最後，第 1 名！';
   $('pkRows').textContent='';
   const order=end?ids(s).sort((a,b)=>s.rank[a]-s.rank[b]):[];
   for(const i of new Set([...order,...people(s)])){
     const p=s.players?.[i],row=document.createElement('div');
     if(i===me)row.className='mine';
     const label=document.createElement('b'),status=document.createElement('span');
     label.textContent=(end&&s.rank[i]?'第 '+s.rank[i]+' 名 ':'')+name(i);
     status.textContent=(end&&s.rank[i]?s.meters[i]+' m ・ ':'')+
       (!p?'已離開':p.off?'斷線':loading?(p.loaded?'到齊':'載入中'):p.ready?'準備好':host(s)===i?'房主':'等待中');
     if(end&&s.rank[i]===1){
       const crown=document.createElement('img');crown.src='img/ui/ic-crown.webp';crown.alt='';
       label.prepend(crown)
     }
     row.append(label,status);$('pkRows').append(row)
   }
   $('pkReady').textContent=mine?.ready?'取消準備':!ticket()?'沒有券':'準備';
   $('pkReady').disabled=loading||!mine||!mine.ready&&(!ticket()||B.pending());
   $('pkStart').hidden=host(s)!==me||loading;
   $('pkStart').disabled=!ready(s);
   $('pkInvite').hidden=loading||people(s).length>=4;
   if($('pkInvite').hidden)toggleFriends(false);else picker?.draw();
   msg(loading?'大家到齊就倒數！':s.cancel?'有人沒載入，請重新準備':B.pending()?'正在確認上一局…':end?'想再跑一次？請重新準備。':'大家準備好，房主就能開始。')
 }
 function open(){
   if(!B.allowed()||room)return;
   B.recent?.();B.sweep().catch(()=>{});game.menu(false);lobby();msg('速度一樣快，不能暫停。離線 20 秒算出局。')
 }
 async function enter(create,pin){
   if(busy||room||!B.allowed())return;
   if(!B.connected())return fail();
   if(!create&&!/^\d{4}$/.test(pin))return msg('請輸入 4 位房號');
   busy=true;$('pkBack').disabled=true;msg('連線中…');
   try{
     const p={joined:now(),ready:false,look:game.look()};
     for(let n=0;n<(create?6:1);n++){
       const ref=B.room(create?String(1000+Math.floor(Math.random()*9000)):pin);
       const created=now(),state={created,g:0,phase:'wait',players:{[me]:p}};
       let hold,expected;
       if(!create){
         const meta=(await ref.child('meta').get()).val();
         if(meta?.game!=='pk'||!B.allowed())break;
         if(meta.ver!==2)return msg('跑酷版本不同，請大家更新平台後再開房間。');
         expected=meta.created;hold=()=>{};
         ref.child('state').on('value',hold);
         try{await ref.child('state').get()}catch(e){ref.child('state').off('value',hold);throw e}
       }
       const res=create?await ref.transaction(v=>v==null?{meta:{game:'pk',created,ver:2},state}:undefined,undefined,false):
         await ref.child('state').transaction(v=>{
           if(!v||v.created!==expected||!waiting(v)||people(v).length>=4||v.players?.[me]&&!v.players[me].off)return;
           (v.players??={})[me]=p;return v
         },undefined,false).finally(()=>ref.child('state').off('value',hold));
       if(!res.committed)continue;
       room=ref;s=create?res.snapshot.val().state:res.snapshot.val();
       if(s.phase==='end')settled=s.g;
       on(ref.child('state'),receive);
       on(ref.child('pos'),v=>pos=v||{});
       on(ref.child('dec'),v=>{if(v&&v.t>=p.joined)(picker?.note||msg)(P.decText(v))});
       arm();timer=setInterval(tick,100);lobby();return
     }
     msg('房間已滿、已開跑或房號不對')
   }catch{fail()}finally{busy=false;$('pkBack').disabled=false}
 }
 function arm(){
   room.child('state/players/'+me+'/off').onDisconnect().set(B.stamp()).catch(fail)
 }
 function receipt(v){
   return {k:'pk'+room.key+'_'+v.created+'_'+v.g,created:v.created,g:v.g,me,pin:room.key,
     start:v.start,o:+ids(v).find(i=>i!==me).slice(1),n:ids(v).length}
 }
 function receive(v){
   if(!room)return;
   if(!v||v.created!==s.created||!v.players?.[me]&&v.phase!=='end'){
     stop();game.menu(true);game.toast('已離開房間');return
   }
   s=v;
   if(waiting(s)){
     if(active||prepared){game.reset();game.menu(false);active=false;prepared=0;loss=null;live.hidden=true}
     if(s.phase==='end'&&reported===s.g)pay();
     if(!s.players?.[me]){stop();game.menu(true);game.toast('已離開房間');return}
     lobby();return
   }
   if(prepared!==s.g){
     prepared=s.g;shown='';loss=null;
     game.prepare(s,me);
     if(s.phase==='load'&&!document.hidden)loaded()
   }
   if(s.phase==='load'){lobby();return}
   if(reported!==s.g){
     reported=s.g;B.remember(receipt(s));active=true;
     panel.classList.remove('show');live.hidden=false
   }
   for(const i in s.dead)if(!shown.includes(i+',')){
     shown+=i+',';
     if(i===me&&!loss)game.watch();
     game.toast(name(i)+' 出局了！')
   }
   strip()
 }
 async function pay(){
   if(settling||settled===s.g||!s.rank?.[me])return;
   settling=true;const v=s;
   try{if(await B.settle(receipt(v),v.rank[me]))settled=v.g}
   finally{settling=false;if(s===v)lobby()}
 }
 const loaded=()=>tx(v=>{
   if(v.phase!=='load'||!v.players?.[me]||v.players[me].loaded||!ticket())return;
   v.players[me].loaded=true;return v
 }).catch(fail);
 function cancel(v){
   v.phase='wait';v.cancel=true;
   for(const p of Object.values(v.players||{}))p.ready=p.loaded=false;
   return v
 }
 function strip(){
   const rows=$('pkStrip'),order=ids(s).sort((a,b)=>meters(b)-meters(a));
   function meters(i){return s.dead?.[i]?.m??(i===me?game.position().m:pos[i]?.g===s.g?pos[i].m:0)}
   rows.textContent='';
   for(const i of order){
     const el=document.createElement('b'),m=document.createElement('span');
     el.className=s.dead?.[i]?'out':i===me?'mine':'';
     el.textContent=name(i);m.textContent=meters(i)+'m'+(s.dead?.[i]?' 出局':'');
     el.append(m);rows.append(el)
   }
   $('pkLeave').textContent=s.dead?.[me]?'觀戰中 ・ 離開':'離開'
 }
 function lose(at,m,quit=false){
   if(!active||loss||s.dead?.[me])return;
   if(quit)m=confirmed();

   loss={at,m,quit};game.watch();post()
 }
 function confirmed(){return pos[me]?.g===s.g?pos[me].m:0}
 function timedOut(at){
   if(!active||s.dead?.[me])return;
   loss=null;lose(at,confirmed(),true)
 }
 async function post(){
   if(posting||!loss||!B.connected())return;
   const {at,m,quit}=loss;
   posting=true;
   try{await tx(v=>B.out(v,me,at,m,quit,now()))}catch{fail()}finally{posting=false}
 }
 function tick(){
   if(!s)return;
   if(!B.allowed()){stop();return}
   const t=now();
   if(!B.connected()){
     if(!offline)offline=t;
     if(t-offline>=20000)timedOut(offline);
     return
   }
   if(offline){
     if(t-offline>=20000)timedOut(offline);
     offline=0;arm()
   }
   if(active&&!document.hidden&&!loss&&!s.dead?.[me]&&t-lastSend>=190){
     lastSend=t;
     const {tick,...point}=game.position();
     room.child('pos/'+me).set({...point,g:s.g,t:B.stamp()}).catch(fail)
   }
   if(active){
     if(loss&&!s.dead?.[me])post();
     if(t-lastStrip>=190){strip();lastStrip=t}
   }
   if(busy)return;
   const away=people(s).filter(i=>s.players[i].off&&t-s.players[i].off>=20000);
   if(waiting(s)){
     if(t-lastPay>3000){
       lastPay=t;
       if(s.phase==='end'&&reported===s.g&&settled!==s.g)pay();
       else if(B.pending())B.recover().then(()=>{if(s&&waiting(s))lobby()});
       else if($('pkReady').disabled&&ticket()&&s.players?.[me])lobby()
     }
     if(away.length)return change(v=>{
       if(!waiting(v))return;
       for(const i of away)if(v.players?.[i]?.off&&t-v.players[i].off>=20000)delete v.players[i];
       return v
     });
   }
   if(s.players?.[me]?.off&&!document.hidden)return change(v=>{
     if(!v.players?.[me]?.off)return;
     delete v.players[me].off;return v
   });
   if(s.phase==='load'){
     if(t>s.until||ids(s).every(i=>s.players[i]?.loaded&&!s.players[i].off))change(v=>{
       if(v.phase!=='load')return;
       if(t>v.until)return cancel(v);
       if(!ids(v).every(i=>v.players[i]?.loaded&&!v.players[i].off))return;
       v.phase='play';v.start=now()+3400;return v
     });
     return
   }
   if(!active)return;
   const gone=alive(s).some(i=>t-(s.players[i]?.off||Math.max(s.start,pos[i]?.g===s.g?pos[i].t:0))>=20000);
   if(gone)return change(v=>B.expire(v,t,pos));
   if(s.close&&t>=s.close){
     const live=alive(s);
     if(live.length&&(live[0]!==me||document.hidden||loss))return;
     change(v=>B.finish(v,t,pos,me,game.position()))
   }
 }
 let lastStrip=0,lastPay=0;
 async function change(fn){
   if(!s||busy||!B.connected())return;
   busy=true;
   try{await tx(fn)}catch{fail()}finally{busy=false}
 }
 async function leave(){
   if(!room){stop();game.menu(true);return}
   const ref=room,created=s.created,m=confirmed(),t=now();
   try{
     if(!B.connected()){fail();return}
     const left=await tx(v=>{
       if(!v.players?.[me])return;
       if(v.phase==='play'){
         B.out(v,me,loss?.at??t,loss?.m??m,loss?.quit??true,t);
         v.players[me].left=true
       }else{
         if(v.phase==='load')cancel(v);
         delete v.players[me]
       }
       return v
     }).catch(()=>false)
     if(!left){
       const current=(await ref.child('state').get()).val();
       if(room!==ref)return;
       if(!B.connected()){fail();return}
       if(current?.created===created&&current.players?.[me]&&!current.players[me].left){fail();return}
     }
   }catch{fail();return}
   if(room!==ref)return;
   stop();game.menu(true);B.recover();
   if(B.connected())await B.clean(ref,created,true).catch(()=>{})
 }
 $('pkCreate').onclick=()=>enter(true);
 $('pkJoin').onclick=()=>enter(false,$('pkPin').value.trim());
 $('pkReady').onclick=()=>change(v=>{
   const p=v.players?.[me];if(!waiting(v)||!p||!p.ready&&(!ticket()||B.pending()))return;
   v.cancel=false;p.ready=!p.ready;p.look=game.look();return v
 });
 $('pkStart').onclick=()=>change(v=>{
   if(!waiting(v)||host(v)!==me||!ready(v)||!ticket())return;
   for(const p of Object.values(v.players))p.loaded=false;
   return {created:v.created,g:v.g+1,players:v.players,results:v.results||{},order:people(v).join(','),
     phase:'load',until:now()+20000,seed:crypto.getRandomValues(new Uint32Array(1))[0]}
 });
 function toggleFriends(show){
   const list=$('pkFriends')
   panel.querySelector('.card').classList.toggle('choosing',show)
   list.hidden=$('pkRefresh').hidden=!show
   $('pkInvite').textContent=show?'收起':'邀同學'
   if(!show){picker=null;list.textContent='';return}
   const current=room
   picker=inviteList(list,P,{sent:invited,allowed:B.canInvite,
     inside:i=>!!s&&people(s).includes('p'+i),
     send:async i=>{
       if(room!==current||!B.connected()||!waiting(s))throw Error('offline')
       await P.invite(i,current.key,'pk')
     }})
 }
 $('pkInvite').onclick=()=>toggleFriends($('pkFriends').hidden)
 $('pkRefresh').onclick=()=>picker?.refresh()
 $('pkBack').onclick=$('pkLeave').onclick=leave;
 window.pkInRoom=()=>!!room;
 window.pkWaiting=()=>!!s&&waiting(s);
 window.__xqBusy=()=>!!room;
 window.pkRunning=()=>active&&!loss&&!s.dead?.[me];
 window.__xqQuit=leave;
 document.addEventListener('visibilitychange',()=>{
   if(!room)return;
   if(document.hidden){
     hidden=now();
     if(B.connected())room.child('state/players/'+me+'/off').set(B.stamp()).catch(fail)
   }else{
     if(hidden&&now()-hidden>=20000)timedOut(hidden);
     hidden=0;if(s.phase==='load')loaded();tick()
   }
 });
 document.addEventListener('game-release331',()=>{if(room)leave()});
 window.addEventListener('pagehide',()=>{if(room&&B.connected())room.child('state/players/'+me+'/off').set(B.stamp()).catch(()=>{})});
 game.bind({open,lose,frame(){
   if(!active)return null;
   const ms=Math.min(now(),s.cutoff??Infinity)-s.start;
   const count=ms<0&&!s.close?String(Math.min(3,Math.ceil(-ms/1000))):'';
   if($('pkCount').textContent!==count)$('pkCount').textContent=count;
   return {ms,pos,dead:s.dead||{},start:s.start,close:s.close}
 }});
 if(B.join){open();if(B.join!=='lobby')enter(false,B.join)}
};
