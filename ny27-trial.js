/* New Year celebration. Only test seats may simulate progress. */
(()=>{
'use strict';
const D='img/ny27/',pic=(id,alt='')=>'<img alt="'+alt+'" src="'+D+id+'.webp">',num=v=>Math.max(0,Math.floor(+v||0)),fmt=v=>num(v).toLocaleString('en-US');
const gifts=[['frame','璀璨煙火','頭像框'],['plate','星光新歲','名牌'],['hat','派對小帽','寵物配件'],['rocket','星願煙火台','農場裝飾'],['reef','流星之夜','水族箱裝飾']];
const badges=[['comet','迎向 2027','打開新年禮盒','gift'],['wish','星願收藏家','領禮、看完回顧、完成元旦任務','collector'],['wing','神秘的第 27 顆星','煙火升起時，找找會振翅的星星','star'],['wizard','煙火魔法師','全班答對 2,027 題，自己答對 60 題後試領','mage']];
const button=(id,title,cl='')=>'<button type="button" data-act="'+id+'" class="'+cl+'">'+title+'</button>';
function recap(S){
 const days=Object.entries(S.days||{}).filter(([d,n])=>/^2026-\d\d-\d\d$/.test(d)&&num(n)>0).sort(([a],[b])=>a.localeCompare(b));
 const months=Array(12).fill(0);let peak=0,best='',streak=0,prev=0,longest=0;
 for(let [d,n] of days){n=num(n);months[+d.slice(5,7)-1]+=n;if(n>peak){peak=n;best=+d.slice(5,7)+' 月 '+ +d.slice(8)+' 日'}
 let t=Date.parse(d);streak=t-prev===86400000?streak+1:1;longest=Math.max(longest,streak);prev=t}
 const total=months.reduce((a,b)=>a+b,0),titles=LK_TT.filter(([id])=>S.look?.ach?.[id]).length;
 const fixed=num(S.pet?.ach?.wb),fish=S.demoFish??lkAq('fishDex'),stars=Object.values(window.Run296?.merge?.({stars:S.run296?.stars}).stars||S.run296?.stars||{}).reduce((n,v)=>n+Math.min(3,num(v)),0);
 const records=[['答題',num(S.total),'題'],['第一次就答對',Math.min(num(S.first),num(S.total)),'題'],['錯題訂正',fixed,'次'],['解鎖稱號',titles,'個'],['農場等級',S.farm?FARM.lvOf(S.farm.xp||0).lv:0,'級'],['釣魚圖鑑',fish,'種'],['節奏跳躍',stars,'顆星'],['跑酷最遠',num(S.run296?.distance),'公尺']];
 const note=longest>=5?['持之以恆的旅人','連續 '+longest+' 天回來練習，這份耐心就是你的超能力。']:fixed?['勇敢的解題家','每一次回頭訂正，你都把曾經的難題變成自己的本領。']:total?['好奇的探險家','你留下了 '+fmt(total)+' 次嘗試。下一道難題，說不定就是下一個驚喜。']:['準備出發的小星星','從第一題開始，為新的一年留下一道光。'];
 return {days:days.length,total,months,best,peak,longest,records,note}
}
window.openNY27=function(owner){
 const trial=dragonAccess316();
 if((!trial&&(!nyStudent371()||nyPhase371()==='closed'))||user!==owner||!sum||document.getElementById('ny27'))return;
 const seat=+owner.seat,actual=recap(sum),key='learn601_ny27_trial_'+seat;
 const valid=()=>user===owner&&(trial?dragonAccess316():nyStudent371())&&+user.seat===seat;
 let R=actual;
 const example=()=>recap({days:Object.fromEntries(Array.from({length:76},(_,j)=>[new Date(Date.UTC(2026,8,1+j*1.6+(j%4===1?.4:0))).toISOString().slice(0,10),7+(j*13)%61])),total:3582,first:2965,pet:{ach:{wb:186}},farm:{xp:6500},look:{ach:Object.fromEntries(LK_TT.slice(0,32).map(([id])=>[id,1]))},demoFish:24,run296:{distance:18652,stars:Array(24).fill(3)}});
 let state={};if(trial)try{state=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 let saved=true;
 let busy=false,rows=null,reading=false,problem='',phase=trial?'':nyPhase371();
 function refreshState(){
  if(trial)return;
  const a=sum.ny27||{},own=nyMine371(),score=Math.max(nyN371(a.top),rows?nyClass371(rows,seat,own):own);
  state={...a,task:tdDoneOf(sum,'2027-01-01')||a.task,collector:nyEligible371(sum,'collector'),mine:own,others:score-own}
 }
 function signal(message){
  if(closing||!valid())return;
  const n=document.createElement('div');n.className='shine';n.setAttribute('role','status');n.textContent=message;
  m.querySelector('.shine')?.remove();m.append(n);clearTimeout(notice);notice=setTimeout(()=>n.remove(),3200)
 }
 async function teamRead(){
  if(reading||trial||!valid()||closing)return;
  reading=true;problem='';team();
  try{
   if(!studyConnected())throw Error('offline');
   const result=await readStats329(owner,true);
   if(!valid()||closing)return;
   rows=result;
   const count=nyClass371(rows,seat,nyMine371()),prev=nyN371(sum.ny27?.top);
   if(!economyPaused&&!unitCommitting&&!verForce&&!qVerHold&&count>prev){
    (sum.ny27||={}).top=count;saveSum(true)
   }
   if(nyMine371()>nyN371(rows[seat]?.ny27)){
    problem='我的貢獻 '+nyMine371()+' 題 · 等待同步';
    if(!Q.some(it=>it.p===ROOT+'/stat/'+seat)){statPush.k='';statPush()}
   }
  }catch{problem='連線後按更新，確認全班進度'}
  finally{
   reading=false;
   if(valid()&&!closing&&tab===4&&$('.team')){
    const before=total(),y=m.scrollTop;refreshState();team();m.scrollTop=y;
    const level=highest();
    if(rows)autoConcert(level);
    if(level>=0&&before<gates[level])celebrate('',names[level],'全班突破 '+fmt(gates[level])+' 題')
   }
  }
 }
 async function collect(k){
  if(busy||state[k])return;
  busy=true;const y=m.scrollTop;
  try{
   signal('正在確認獎勵…');
   if(!await nyClaim371(k,owner)){signal('尚未確認領取，請連線後再試');return}
   if(!valid()||closing)return;
   draw(tab);if(tab===4)m.scrollTop=y;
   celebrate(k==='mage'?'wizard':k==='gift'?'gift':'observatory',k==='mage'?'煙火魔法師':k==='gift'?'新年禮物':'星河天文臺','已收入收藏')
  }catch{signal('請連線後再確認獎勵')}finally{busy=false}
 }
 function liveClick(a){
  if(a==='reset'||a==='sample'||a==='task'||a==='skip'||a==='one'||a==='sixty'||a==='advance')return true;
  if(nyPhase371()!==phase){rollover();if(tab!==2||phase!=='active')return true}
  if(phase==='claim'&&['tab0','tab2','book','star','again'].includes(a))return true;
  if(phase==='eve'&&!['tab0','tab2','next','prev','book'].includes(a))return true;
  if(a==='unwrap'||a==='mage'||a==='dome'){collect(a==='unwrap'?'gift':a);return true}
  if(a==='refresh'){teamRead();return true}
  if(a==='star'&&phase!=='active')return true;
  if(phase==='eve'&&a==='next'&&view===2){draw(0);return true}
  if(/^burst[0-3]$/.test(a)&&total()>=gates[+a[5]]){skyConcert(+a[5],true);return true}
  return false
 }
 function rollover(initial=false){
  const next=nyPhase371();
  if(!initial&&phase===next)return;
  phase=next;
  if(phase==='closed'){exit();return}
  if(phase==='active'&&tab===2){
   // Keep the current review page and its scroll position across midnight.
   note();root.querySelectorAll('nav button').forEach(b=>b.disabled=false);
   if(view===2)$('[data-act=next]').textContent='查看新年稱號';
   return
  }
  if(dlg.open)draw(phase==='claim'?4:0)
 }
 function mark(flag){if(!valid())return;if(!trial){nyFlag371(flag);refreshState();return}state[flag]=true;if(state.gift&&state.review&&state.task)state.collector=true;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{saved=false}}
 let art='';try{let p=sum.pet;art=p?.st==='pet'?PET.petArt(PET.look(p,{mood:'happy'})):PET.eggSVG(0)}catch{}
 if(!art)art=pic('comet');
 const pet='<div class="pet">'+art+'</div>';
 const host=document.createElement('div');host.id='ny27';
 // The platform defers news while a modal exists. Its check cannot see inside a shadow root.
 const marker=document.createElement('span');marker.hidden=true;marker.className='pmod';host.append(marker);const root=host.attachShadow({mode:'open'});
 root.innerHTML='<link rel="stylesheet" href="ny27-trial.css"><dialog aria-label="跨年盛典試玩"><div class="shell"><header><b>601　跨年試玩</b><select aria-label="預覽時段"><option value="eve">12/31 倒數</option><option value="new" selected>1/1 元旦</option><option value="last">1/7 最後一天</option><option value="end">1/8 結束</option></select>'+button('exit','關閉')+'</header><main></main><nav>'+['煙火秀','新年禮物','年度回顧','我的稱號','全班點亮'].map((l,i)=>button('tab'+i,l)).join('')+'</nav><footer><span></span>'+button('reset','重設試玩')+'</footer></div></dialog>';
 const $=s=>root.querySelector(s),dlg=$('dialog'),m=$('main'),sel=$('select'),style=$('link');
 let tab=0,view=0,chosen=0,frame=0,clock=0,closing=false,paused=document.hidden,restart=null,ro=null;
 if(!trial){
  sel.remove();$('[data-act=reset]').remove();$('header b').textContent='601　新年盛典';
  dlg.setAttribute('aria-label','六年一班新年盛典')
 }
 const reduced=()=>cfgRM();
 // Local effects share the platform audio switch, never its background music.
 let noise,output,mute=false;
 function arm(){
  if(!sndOn||mute||document.hidden||closing)return;
  try{
   AC=AC||new (window.AudioContext||window.webkitAudioContext)();
   if(AC.state==='suspended'||AC.state==='interrupted')AC.resume().catch(()=>{});
   if(!noise){noise=AC.createBuffer(1,Math.ceil(AC.sampleRate*1.6),AC.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}
  }catch{}
 }
 function hush(){if(output){output.disconnect();output=null}}
 function fire(kind,weight=1){
  if(!sndOn||mute||paused||document.hidden||!noise||AC?.state!=='running')return;
  try{
   if(!output){output=AC.createGain();output.gain.value=.48;output.connect(AC.destination)}
   const at=AC.currentTime;
   function sound(noisy,hz,to,life,volume,attack,delay=0){
    const t=at+delay,s=noisy?AC.createBufferSource():AC.createOscillator(),g=AC.createGain();
    let pitch;
    if(noisy){const f=AC.createBiquadFilter();f.type='lowpass';s.buffer=noise;s.connect(f);f.connect(g);pitch=f.frequency}
    else{s.connect(g);pitch=s.frequency}
    pitch.setValueAtTime(hz,t);pitch.exponentialRampToValueAtTime(to,t+life);
    g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(volume*weight,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+life);
    g.connect(output);s.start(t);s.stop(t+life)
   }
   if(kind==='up'){sound(true,480,2800,.66,.09,.34);sound(false,490,1250,.65,.034,.4)}
   else if(kind==='boom'){sound(true,2100,115,1.35,.73,.008);sound(false,143,48,.65,.26,.008);
    for(let i=0;i<9;i++)sound(true,6200,800,.085,.11,.003,.10+i*.086+Math.random()*.07)}
   else{sound(false,1340,1750,.52,.075,.01);sound(false,2290,2330,.66,.05,.02,.09)}
  }catch{hush()}
 }
 function cues(list,delay){
  const events=list.flatMap(([t,r])=>[[t,'up',r],[t+delay,'boom',r]]).sort((a,b)=>a[0]-b[0]);
  let i=0;return t=>{while(i<events.length&&events[i][0]<=t){const [,kind,r]=events[i++];fire(kind,r)}}
 }
 function celebrate(id,title,kind){
  const el=document.createElement('div');el.className='shine '+(reduced()?'':'rise');el.role='status';
  el.innerHTML=(id?pic(id):'')+'<div><small>'+kind+'</small><b>'+title+'</b></div>';
  m.querySelector('.shine')?.remove();m.append(el);fire('shine');
  clearTimeout(notice);notice=setTimeout(()=>el.remove(),2300)
 }
 let notice;
 const soundControl=()=>button('audioNY',!sndOn?'平台靜音':mute?'開音效':'靜音','audioNY');
 function stop(){hush();clearTimeout(notice);cancelAnimationFrame(frame);clearInterval(clock);restart=null;ro?.disconnect();ro=null}
 function exit(){if(closing)return;closing=true;stop();clearInterval(guard);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',exit);if(dlg.open)dlg.close();host.remove();
  if(!trial&&valid()){const b=document.querySelector('#ny27-live');if(nyPhase371()==='closed')b?.remove();else if(b)b.querySelector('.ny-intro').textContent=nyIntro371(nyPhase371())}
 }
 function visibility(){paused=document.hidden;if(paused){hush();cancelAnimationFrame(frame)}else if(valid())restart?.();else exit()}
 const guard=setInterval(()=>{if(!sndOn)hush();if(!valid()||!host.isConnected)exit();else if(!trial&&phase!==nyPhase371())rollover()},600);
 document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',exit);dlg.onclose=exit;
 const note=()=>{$('footer span').textContent=!trial?(phase==='eve'?'臺灣時間 1/1 零時開幕':phase==='claim'?'答題已截止，1/10 前記得領獎':'1/1～1/7 累積答對題數，1/10 前領獎'):saved?'僅供試玩，獎勵不入正式帳號':'本次試玩無法儲存'};
 function draw(i,manual=false){
  if(!valid())return exit();const entering=i!==tab;stop();refreshState();tab=i;note();m.scrollTop=0;
  root.querySelectorAll('nav button').forEach((b,n)=>{b.setAttribute('aria-pressed',n===i);b.disabled=trial?(sel.value==='end'||(sel.value==='eve'&&n!==0)):(phase==='claim'?n===0||n===2:phase==='eve'&&n!==0&&n!==2)});
  if(!trial&&phase==='eve'&&i!==2){countdown();return}
  if(trial&&sel.value==='end'){m.innerHTML='<div class="center">'+pic('wing')+'<h1>新年快樂！</h1><p>1 月 7 日活動已結束。<br>已獲得的收藏會保留。</p></div>';return}
  if(trial&&sel.value==='eve'){countdown();return}
  if(i===0)show(manual);if(i===1)gift();if(i===2)book();if(i===3)collection();if(i===4){
   team();
   if(trial||(entering&&rows&&!reading))autoConcert(highest());
   else if(!rows&&!reading&&!problem)teamRead()
  }
 }
 function countdown(){
  m.innerHTML='<div class="center"><small>12 月 31 日　跨年倒數</small><h1>一起迎接 2027</h1><strong id="count"></strong>'+pic('gift')+'<p>午夜打開禮物，明天再來也不遲。</p>'+(trial?button('skip','直接看元旦','gold'):button('book','翻開 2026 回顧','gold'))+'</div>';
  const end=trial?Date.now()+10000:Date.parse('2027-01-01T00:00:00+08:00');const tick=()=>{let s=Math.ceil((end-(trial?Date.now():srvNow()))/1000);if(!trial){if(s<=0)return rollover();$('#count').textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(' : ');return}if(s<=0){sel.value='new';draw(0,!reduced())}else $('#count').textContent='00 : 00 : '+String(s).padStart(2,'0')};clock=setInterval(tick,200);tick()
 }
 function show(manual){
  const lite=liteOn(),still=reduced()&&!manual,replay=state.seen&&!manual;
  m.innerHTML='<section class="stage"><canvas aria-hidden="true"></canvas><div class="intro"><small>六年一班　·　新年夜</small><h1>你好，<em>2027</em></h1></div><div class="greet">'+pet+'<h2>'+seat+' 號，新年快樂！</h2><p>願每一次勇敢的嘗試，都變成照亮你的星光。</p><div>'+button('again',still?'播放動態煙火':'再看一次')+button('present',state.gift?'看我的禮物':'拆新年禮物','gold')+'</div></div>'+button('star',pic('wing','第 27 顆星'),'secret')+button('finish','略過','skip')+soundControl()+'<div role="status"></div></section>';
  const cv=$('canvas'),ctx=cv.getContext('2d'),stage=$('.stage');let w,h,elapsed=0,prev=0,finished=false;
  stage.classList.toggle('motion',!still);function size(){const d=lite?1:Math.min(devicePixelRatio||1,1.5);w=stage.clientWidth;h=stage.clientHeight;cv.width=w*d;cv.height=h*d;ctx.setTransform(d,0,0,d,0,0);if(finished)paint(9450)}
  function end(){if(finished)return;finished=true;cancelAnimationFrame(frame);restart=null;stage.classList.add('end');$('.skip').hidden=true;mark('seen');note();paint(9450)}
  const bursts=[[0,.25,.3,0],[400,.74,.22,1],[1040,.49,.32,2],[1900,.18,.18,1],[2120,.82,.34,3],[2980,.55,.24,0],[3750,.26,.34,2],[4120,.78,.17,1],[5250,.17,.25,3],[5380,.87,.26,0],[6080,.55,.16,2],[7000,.32,.27,1],[7340,.75,.24,3],[8070,.18,.17,0],[8200,.81,.2,2],[8550,.51,.12,1]];
  const opening=cues(bursts.map(([t])=>[t/1000,.82]),.68);
  const colors=['#ffcf64','#fa86ca','#62efff','#bda0ff'],tau=2*Math.PI;
  function paint(t){
   ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
   const unit=Math.min(w,h*1.1);
   for(let [at,x,y,c] of bursts){
    let a=(t-at)/1000;if(a<0||a>2.76)continue;let X=x*w,Y=y*h;
    if(a<.68){let f=a/.68;for(let j=0;j<16;j+=lite?2:1){let z=Math.max(0,f-j*.012);ctx.fillStyle=j?'#ffb645':'#fff7bc';ctx.globalAlpha=1-j/16;ctx.beginPath();ctx.arc(X+Math.sin(z*6)*6,h*.82+(Y-h*.82)*(2*z-z*z),2.6-j*.14,0,tau);ctx.fill()}continue}
    let q=a-.68,b=1-Math.exp(-2.9*q),r=unit*(.17+.024*c),fade=Math.min(1,(2.08-q)*.78);
    const halo=ctx.createRadialGradient(X,Y,0,X,Y,r);halo.addColorStop(0,colors[c]);halo.addColorStop(1,'transparent');ctx.fillStyle=halo;ctx.globalAlpha=.36*Math.exp(-q*3);ctx.fillRect(X-r,Y-r,2*r,2*r);
    for(let j=0;j<96;j+=lite?2:1){
     let ang=tau*j/96+at,rad=r*(j%3===0?.54:1)*(.86+.16*Math.sin(j*52)),dx=rad*Math.cos(ang),dy=rad*Math.sin(ang),fall=q*q*unit*(c===0?.062:.033);
     if(c===1){ang=tau*j/96;dx=r*Math.sin(ang)**3;dy=-r*(13*Math.cos(ang)-5*Math.cos(2*ang)-2*Math.cos(3*ang)-Math.cos(4*ang))/16}
     if(c===3){const scallop=.74+.26*Math.cos(5*ang);dx*=scallop;dy*=scallop}
     let px=X+dx*b,py=Y+dy*b+fall;ctx.globalAlpha=fade*(.77+.23*Math.cos(j+q*14));ctx.strokeStyle=j%3?colors[c]:'#fff6c2';ctx.lineWidth=j%4?1.15:2;
     ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-dx*(.09+.4*(1-b)),py-dy*(.09+.4*(1-b))-fall*.16);ctx.stroke();
     ctx.fillStyle='#fffbd5';ctx.fillRect(px-1,py-1,2,2);
     if(j%3===0){ctx.globalAlpha*=.38;ctx.strokeStyle=colors[c];ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(px-dx*.32,py-dy*.32-fall*.6,X+dx*b*.24,Y+dy*b*.24);ctx.stroke()}
     if(j%7===0){ctx.fillStyle=colors[c];ctx.globalAlpha=fade*.18;ctx.fillRect(px-3,py-3,6,6)}
    }
   }
   ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  }
  size();ro=new ResizeObserver(size);ro.observe(stage);$('.secret').hidden=!!state.star||(!trial&&phase!=='active');
  if(still||replay){end();return}
  function loop(t){if(closing||paused||finished)return;if(!manual&&reduced())return end();if(t-prev<(lite?48:25)){frame=requestAnimationFrame(loop);return}
   if(prev)elapsed+=Math.min(80,t-prev);prev=t;opening(elapsed/1000);paint(elapsed);
   if(elapsed>2400)stage.classList.add('lit');if(elapsed>6000)stage.classList.add('wish');if(elapsed>=10000)return end();frame=requestAnimationFrame(loop)}
  restart=()=>{cancelAnimationFrame(frame);prev=0;if(!paused)frame=requestAnimationFrame(loop)};restart();
 }
 // Match the frame's 51.3%, 51.5% centre and 190% image width.
 const frameFx='<ny-fire aria-hidden="true" style="position:absolute;pointer-events:none;width:52.632%;aspect-ratio:1;left:24.984%;top:18.91%"></ny-fire>'
 function gift(){
  if(!state.gift){m.innerHTML='<div class="center"><small>1/1 — 1/10　限定贈禮</small><h1>你的第一份新年禮物</h1>'+button('unwrap',pic('gift','打開金色禮盒'),'box')+'<p>送給一直努力的你。<br>五件限定收藏，一次收齊。</p>'+button('unwrap','打開禮盒','gold')+'</div>';return}
  const g=gifts[chosen];m.innerHTML='<section class="content"><small>2027　·　'+(trial?'試領成功':'領取成功')+'</small><h1>星光收藏室</h1><div class="loot"><b>2,027 金幣</b><b>10 張券</b><b>27 滴水</b><b>7 份肥料</b></div><div class="exhibit g'+chosen+'">'+pic(g[0],g[1])+(chosen?'':frameFx)+(chosen<2?'<strong>'+seat+(chosen?' 號':'')+'</strong>':'')+'</div><h2>'+g[1]+' <small>'+g[2]+'</small></h2><div class="shelf">'+gifts.map(([id,n,t],j)=>button('pick'+j,(j?pic(id):'<span class="ny-thumb"><span>'+pic(id)+frameFx+'</span></span>')+'<span>'+t.replace('裝飾','<span>裝飾</span>')+'</span>',j===chosen?'picked':'')).join('')+'</div><p>點選收藏預覽外觀，不會更改裝備。</p>'+(phase==='claim'?button('tab4','查看合作獎勵','gold'):button('book','翻開 2026 回顧','gold'))+'</section>'
 }
 function book(){
  const pages=['我的足跡','冒險收藏','寫給你的話'],months=R.months,top=Math.max(1,...months);
  const page=view===0?'<small>2026 年度回顧　·　'+seat+' 號</small><h1>每一題，都在發光</h1><div class="journal"><small>2026 年有紀錄的答題數</small><div class="big">'+fmt(R.total)+' <small>題</small></div><div class="bars">'+months.map((v,i)=>'<div title="'+(i+1)+' 月 '+fmt(v)+' 題"><i style="height:'+(v?Math.max(3,Math.round(v/top*88)):0)+'%"></i>'+(i+1)+'</div>').join('')+'</div><div class="pair"><div>有練習的日子<b>'+R.days+' 天</b></div><div>最長連續練習<b>'+R.longest+' 天</b></div></div></div><p>'+(R.peak?'最投入的一天是 '+R.best+'，完成了 '+fmt(R.peak)+' 題。':'還沒有 2026 年的答題紀錄。')+'</p>':view===1?'<small>目前累積　·　不限年份</small><h1>一路收集的寶藏</h1><div class="records">'+R.records.map(([label,v,unit])=>'<div>'+label+'<b>'+fmt(v)+' <small>'+unit+'</small></b></div>').join('')+'</div><p>這些是目前的個人紀錄，包含其他年份。</p>':'<small>2027　·　給 '+seat+' 號的信</small><h1>'+R.note[0]+'</h1><div class="letter">'+pet+'<p>'+R.note[1]+'</p><p>不用和別人比。願你帶著好奇心，慢慢走出自己的路。</p><b>六年一班　留念</b></div>';
  if(view===2&&R===actual){mark('review');note()}
  m.innerHTML='<section class="content"><div class="sample">'+(trial?button('sample',R===actual?'看範例紀錄':'範例資料 · 切回本人'):'')+'</div><div class="steps">'+pages.map((l,i)=>'<span class="'+(i===view?'here':'')+'">'+l+'</span>').join('')+'</div>'+page+'<div class="controls">'+(view?button('prev','上一頁'):'')+button('next',view===2?(phase==='eve'?'回到倒數':'查看新年稱號'):'下一頁','gold')+'</div></section>'
 }
 const gates=[500,1000,1500,2027],names=['黃金瀑布','七彩星環','心願花火','星空大合奏'];
 const total=()=>num(state.mine)+num(state.others);
 const highest=()=>gates.filter(x=>x<=total()).length-1;
 // A jump skips earlier shows. Keep the same watermark if storage is unavailable.
 const showKey='learn601_ny27_show_'+seat;
 let watched=0;
 try{watched=num(localStorage.getItem(showKey))}catch{}
 function autoConcert(level){
  if(level>=0&&gates[level]>watched)skyConcert(level,!reduced())
 }
 function team(){
  const n=total(),own=num(state.mine),next=gates.find(x=>x>n),ready=n>=2027;
  m.innerHTML='<section class="team"><small>'+(trial?'1/1 — 1/7　·　28 人模擬班級':phase==='claim'?'答題已截止 · 1/10 前領獎':'1/1～1/7 · 練習第一次答對 1 題點亮 1 點')+'</small><h1>全班一起點亮 2027</h1><div class="score"><b>'+fmt(n)+'</b> / 2,027 題</div><div class="rail"><div style="width:'+Math.min(100,n*100/2027)+'%"></div></div><p>'+(next&&!trial&&phase==='claim'?'已點亮 '+gates.filter(x=>x<=n).length+' 場煙火':next?'全班再答對 '+fmt(next-n)+' 題，點亮「'+names[gates.indexOf(next)]+'」':'四場煙火全數點亮，謝謝每一位同學！')+'</p><div class="bursts">'+gates.map((g,i)=>'<button data-act="burst'+i+'" '+(g>n?'disabled':'')+'><b>'+fmt(g)+'</b>'+names[i]+'<span>'+(g>n?'未點亮':'播放')+'</span></button>').join('')+'</div><div class="prizes">'+
   [['observatory','星河天文臺','限定農場裝飾',ready,'全班完成 2,027 題','dome'],['wizard','煙火魔法師','傳說稱號',ready&&own>=60,own>=60?'個人已達標，等全班點亮':'全班達標＋再 '+(60-own)+' 題','mage']].map(([id,name,type,can,hint,flag])=>'<article>'+pic(id,name)+'<small>'+type+'</small><b>'+name+'</b>'+(state[flag]?'<strong>已收藏</strong>':can?button(flag,trial?'試領獎勵':'領取獎勵','gold'):'<span>'+hint+'</span>')+'</article>').join('')+'</div><div class="lab">'+(!trial?(reading?'讀取中…':problem||'我的貢獻 '+fmt(own)+' 題')+'<div>'+button('refresh','更新全班進度')+'</div>':'模擬答題　·　我的貢獻 '+fmt(own)+' 題<div>'+button('one','答對 1 題')+(own<60?button('sixty','補到 60 題'):'')+(next?button('advance','全班到 '+fmt(next)):'')+'</div>')+'</div></section>'
 }
// Time-based paths keep the choreography stable on slower tablets. No assets per frame.
 function skyConcert(level,play){
  if(total()<gates[level])return;
  if(gates[level]>watched){
   watched=gates[level];
   try{localStorage.setItem(showKey,String(watched))}catch{}
  }
  stop();m.scrollTop=0;
  const final=level===3,quiet=liteOn()||reduced(),duration=final?14500:6500;
  m.innerHTML='<section class="concert"><canvas aria-label="'+names[level]+'"></canvas><div class="cTop">'+button('tab4','回進度')+'<span>'+names[level]+'</span><div>'+soundControl()+button('pauseNY','暫停')+'</div>'+'</div><div class="cBottom"><strong></strong><div>'+button('replayNY','重播')+button('tab4',final?'查看獎勵':'回到任務','gold')+'</div></div></section>';
  const box=$('.concert'),cv=$('canvas'),g=cv.getContext('2d'),pause=$('[data-act=pauseNY]'),msg=$('.cBottom strong');
  let w,h,U,d,elapsed=0,prev=null,hold=false,done=false,beats=[],pix=[];
  const colors=['#ffbc39','#4de4ff','#ff64a8','#a985ff','#58ffd3','#ffe99b'],tau=2*Math.PI;
  function glyph(str){
   const c=document.createElement('canvas');c.width=176;c.height=61;const a=c.getContext('2d');
   a.font='900 58px Arial,sans-serif';a.textAlign='center';a.fillStyle='#fff';a.fillText(str,88,52);
   const bytes=a.getImageData(0,0,176,61).data,points=[];
   for(let y=1;y<61;y+=3)for(let x=1;x<176;x+=3)if(bytes[(y*176+x)*4+3]>126)points.push([(x-88)/180,(y-31)/180]);
   return points
  }
  const words=final?[glyph('601'),glyph('2027')]:[];
  function burst(t,x,y,k,r=1){
   const trails=[],heart=k===2,N=quiet?42:80;
   for(let j=0;j<N;j++){
    let a=tau*j/N,l=j%4===0?.61:.90+.1*Math.cos(j*24.53),vx=Math.cos(a)*l,vy=Math.sin(a)*l;
    if(heart){vx=Math.sin(a)**3*l;vy=-(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(a*3)-Math.cos(a*4))*l/16}
    trails.push([vx,vy,k===1?colors[Math.floor(j*6/N)]:colors[k],(j*17%19)/19])
   }
   beats.push({t,x,y,k,r,trails})
  }
  function sequence(k,t){
   burst(t,.5,.33,k,1.18);burst(t+.57,.19,.45,k,.73);burst(t+.78,.81,.4,k,.78)
  }
  if(final){
   sequence(0,0);sequence(1,2.05);sequence(2,4.15);
   for(let i=0;i<3;i++)for(let side of [-1,1])burst(6.3+i*1.02,.5+side*(.28+i*.048),.29+.16*(i%2),[4,3,0][i],.62);
   burst(9.55,.5,.26,0,1.32);burst(10.4,.22,.36,1,.76);burst(10.6,.78,.36,1,.76);
   burst(11.6,.15,.32,0,.75);burst(11.72,.85,.32,0,.75);burst(12.2,.5,.23,2,.61)
  }else{sequence(level,0);burst(2,.34,.33,level,.89);burst(2.22,.68,.38,level,.84);burst(3.73,.5,.34,level,1.35)}
  const score=cues(beats.map(b=>[b.t,b.r]),.84);
  function resize(){
   w=box.clientWidth;h=box.clientHeight;U=Math.min(w,h*1.22);d=Math.min(devicePixelRatio||1,quiet?1:1.5);
   cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);paint(done?(final?13.48:5.05):elapsed/1000)
  }
  function dot(x,y,r,color,opacity){
   g.globalAlpha=opacity;g.fillStyle=color;g.fillRect(x-r,y-r,r*2,r*2)
  }
  function paint(t){
   g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';g.lineCap='round';
   const horizon=h*.77,unit=U*.195;
   // The 28 lights launch from the waterfront and gather into the class number.
   if(final&&t>6&&t<8.4)for(let i=0;i<28;i++){
    const q=Math.min(1,Math.max(0,(t-6-i%7*.07)/1.6)),x=w*(.08+.84*i/27),y=horizon-q*(horizon-h*.40);
    dot(x+(w*.5-x)*q*q,y,2,colors[i%6],Math.sin(q*Math.PI))
   }
   for(const b of beats){
    const age=t-b.t;if(age<0||age>3.25)continue;
    const x=w*b.x,y=h*b.y;
    if(age<.84){
     for(let i=0;i<22;i+=quiet?2:1){const p=Math.max(0,age/.84-i*.009);dot(w*.5+(x-w*.5)*p+Math.sin(p*7)*3,horizon+(y-horizon)*p*(2-p),i?1.4:2.6,i?'#ffb242':'#fffedf',1-i/22)}
     continue
    }
    const a=age-.84,life=Math.min(1,(2.41-a)*.82),R=unit*b.r,z=1-Math.exp(-2.7*a),drop=U*(b.k===0?.072:.024);
    const glow=g.createRadialGradient(x,y,0,x,y,R);glow.addColorStop(0,colors[b.k]);glow.addColorStop(1,'transparent');
    g.globalAlpha=.52*Math.exp(-a*3);g.fillStyle=glow;g.fillRect(x-R,y-R,2*R,2*R);
    for(const [vx,vy,color,seed] of b.trails){
     const dx=R*vx,dy=R*vy,gravity=drop*(.52+seed*.6),px=x+dx*z,py=y+dy*z+gravity*a*a;
     const shimmer=.74+.26*Math.sin(16*a+seed*33);
     g.strokeStyle=color;g.lineWidth=seed>.55?1.6:1;
     for(let j=0;j<3;j++){
      const l=Math.max(0,a-j*.095),p=Math.max(0,l-.095),l1=1-Math.exp(-2.7*l),l0=1-Math.exp(-2.7*p);
      g.globalAlpha=life*(.89-j*.32)*shimmer;g.beginPath();g.moveTo(x+dx*l1,y+dy*l1+gravity*l*l);g.lineTo(x+dx*l0,y+dy*l0+gravity*p*p);g.stroke()
     }
     dot(px,py,seed>.6?1.5:1,'#fff6ce',life*shimmer);
     if(seed>.76){dot(px,py,3,color,life*.17);dot(px,horizon+(horizon-py)*.27+Math.sin(seed*53+t*4)*4,1.4,color,.32*life)}
    }
   }
   if(final&&t>=11.5){
    for(let i=0;i<88;i+=quiet?2:1){
     const a=t-11.5-(i*37%88)/68;if(a<0)continue;
     const x=w*(.04+.92*i/87),p=(a%1.55)/1.55,y=h*(.565+.225*p*p);
     g.globalAlpha=.76*Math.sin(p*Math.PI);g.strokeStyle=i%4?'#ffad33':'#fff5a0';
     g.lineWidth=i%3?1:2;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h*.055*p);g.stroke();
     dot(x,y,1.25,'#ffefaa',Math.sin(p*Math.PI))
    }
   }
   if(final&&t>=7.35){
    const index=t<10.65?0:1,a=t-(index?10.65:7.35),opacity=Math.min(1,a*1.65,index?1:(10.65-t)*2);
    let j=0;for(let [dx,dy] of words[index]){
     const p=Math.min(1,a/(.63+(j%9)*.05)),spread=(1-p)**3;
     const x=w*.5+U*(dx+spread*.51*Math.cos(j*17)),y=h*.435+U*(dy+spread*.42*Math.sin(j*17));
     const color=index?'#ffc855':'#75deff',size=Math.max(1.5,U*.0046);
     dot(x,y,size*1.8,color,.17*opacity);dot(x,y,size,j%5?color:'#fff9cb',opacity*(.91+.09*Math.sin(8*t+j)));j++
    }
   }
   g.globalAlpha=1;g.globalCompositeOperation='source-over'
  }
  function end(){
   done=true;cancelAnimationFrame(frame);restart=null;paint(final?13.48:5.05);box.classList.add('arrived');
   pause.hidden=true;msg.textContent=final?'六年一班，這片星空是我們一起點亮的！':names[level]+'　已點亮';
   $('[data-act=replayNY]').textContent=play?'再看一次':'播放動態煙火'
  }
  function tick(t){
   if(hold||paused||done||closing)return;
   if(prev===null||t-prev>=(quiet?48:31)){elapsed+=prev===null?0:Math.min(90,t-prev);prev=t;
    score(elapsed/1000);
    if(elapsed>=duration)return end();paint(elapsed/1000)
   }
   frame=requestAnimationFrame(tick)
  }
  restart=()=>{cancelAnimationFrame(frame);prev=null;if(!hold&&!paused&&!done)frame=requestAnimationFrame(tick)};
  pause.onclick=()=>{hold=!hold;if(hold)hush();pause.textContent=hold?'繼續':'暫停';restart()};
  $('[data-act=replayNY]').onclick=()=>skyConcert(level,true);
  ro=new ResizeObserver(resize);ro.observe(box);resize();
  if(play)restart();else end()
 }

 function collection(){
  m.innerHTML='<section class="content"><small>2027　·　限定收藏</small><h1>我的新年稱號</h1><div class="medals">'+badges.map(([id,n,h,k])=>'<div class="'+(state[k]?'got':'')+'">'+pic(id)+'<div><b>'+n+'</b><span>'+(trial?h:h.replace('試領','領取'))+'</span></div><small>'+(state[k]?'已取得':'待解鎖')+'</small></div>').join('')+'</div><p>原有的「新年第一題」仍需在 1/1 完成今日任務。<br>這裡只模擬完成，不會改動正式成就。</p>'+button('task',state.task?'已模擬元旦任務':'模擬完成元旦任務','gold')+'</section>';
  if(!trial){
   $('.content p').textContent=state.task?'元旦任務已完成。':'「新年第一題」需在 1/1 完成今日任務。';
   $('[data-act=task]').remove()
  }else if(state.task)$('[data-act=task]').disabled=true
 }
 dlg.addEventListener('click',arm,true);
 arm();
 dlg.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled||!valid())return;let a=b.dataset.act;
  if(a==='audioNY'){
   if(!sndOn){celebrate('','請先在平台設定開啟音效','目前為靜音');return}
   mute=!mute;if(mute)hush();else{arm();fire('shine')}b.textContent=mute?'開音效':'靜音';return
  }
  if(a==='exit')return exit();
  if(!trial&&liveClick(a))return;
  if(trial&&tab===4 && ['new','last'].includes(sel.value)){
   const before=total(),next=gates.find(x=>x>before);
   if(/^burst[0-3]$/.test(a)&&before>=gates[+a[5]])return skyConcert(+a[5],true);
   if(a==='one'||a==='sixty'||(a==='advance'&&next)){
    if(a==='advance')state.others=num(state.others)+next-before;
    else state.mine=a==='one'?num(state.mine)+1:Math.max(60,num(state.mine));
    mark('demo');const y=m.scrollTop;draw(4);m.scrollTop=y;
    if(next&&total()>=next){const i=gates.indexOf(next);celebrate('',names[i],'全班突破 '+fmt(next)+' 題')}
    return
   }
   if(before>=2027&&(a==='dome'||(a==='mage'&&num(state.mine)>=60))&&!state[a]){const y=m.scrollTop;mark(a);draw(4);m.scrollTop=y;celebrate(a==='mage'?'wizard':'observatory',a==='mage'?'煙火魔法師':'星河天文臺','試領成功 · 已收藏');return}
  }
  if(a==='reset'){watched=0;try{localStorage.removeItem(showKey)}catch{}state={};saved=true;chosen=view=0;R=actual;try{localStorage.removeItem(key)}catch{}sel.value='eve';draw(0);return}
  if(a==='skip'){sel.value='new';return draw(0,!reduced())}
  if(a==='finish'){mark('seen');return draw(0)}
  if(a==='star'){mark('star');note();b.hidden=true;$('[role=status]').textContent='找到第 27 顆星！';return}
  if(a==='again')return draw(0,true);
  if(a==='present')return draw(1);
  if(a==='book'){R=actual;view=0;return draw(2)}
  if(a.startsWith('tab')){R=actual;view=0;return draw(+a.slice(3))}
  if(a==='unwrap'&&!state.gift){mark('gift');return draw(1)}
  if(a.startsWith('pick')){chosen=+a.slice(4);return draw(1)}
  if(a==='sample'){R=R===actual?example():actual;view=0;return draw(2)}
  if(a==='prev'||a==='next'){if(a==='next'&&view===2)return draw(3);view+=a==='prev'?-1:1;return draw(2)}
  if(a==='task'){mark('task');draw(3)}
 };
 sel.onchange=()=>draw(0,!reduced());
 style.onload=()=>{if(!valid()||closing)return exit();dlg.showModal();if(trial)draw(0);else rollover(true)};
 style.onerror=()=>{exit();toast('預覽載入失敗，請再試一次')};document.body.append(host)
}
})();
