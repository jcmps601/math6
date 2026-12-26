/* 考前學習卡。只在開啟學習卡或老師按讀取之後使用。 */
(()=>{
'use strict';

const md=s=>zyH(String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('&lt;br&gt;','<br>')
 .replace(/\{(\d+)\/(\d+)\}/g,'<span class="sc-fr"><span>$1</span><span>$2</span></span>')
 .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>'));
const count=(data,u)=>u.cards.filter(c=>data?.[c.id]?.k===1).length;
const all=(data,u)=>count(data,u)===u.cards.length;
const ready=u=>isTest(user.seat)||cardsDay()>=u.open;
function award(u){
 if(!ready(u)||!all(sum.cards,u)||isTest(user.seat)||!sum.pet||economyPaused||!window.PET?.coinOnce)return false;
 const id='card_'+u.id;
 if(sum.pet.cl?.e?.[id]>=100&&sum.tkg?.[id]!=null)return false;
 const paid=PET.coinOnce(PET.P(),id,100);
 tkL();const ticket=tkGift(id,1);
 return paid||ticket
}
function start(unit,key=Object.keys(cardsIndex359)[0]){
 const subject=window.STUDY_CARDS[key],units=()=>subject.units,unitName=subject.unitLabel||'單元',eachName=subject.unitLabel?'每一'+unitName:'每個單元',thisName=subject.unitLabel?'這一'+unitName:'這個單元';
 const owner=user,d=document.createElement('dialog');
 d.id='studyCards';d.setAttribute('aria-labelledby','scTitle');
 d.innerHTML='<div class="sc-head"><img src="img/ui/cards-entry.webp" alt=""><h2 id="scTitle">考前學習卡</h2><button type="button">關閉</button></div><div class="sc-body" tabindex="-1"></div>';
 document.body.append(d);
 const body=d.lastElementChild;
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>{d.remove();cardsRefresh359()};
 d.showModal();
 function active(){
  if(!d.open||!owner||owner!==user||!sum||!$('#home').classList.contains('on')){d.close();return false}
  if(verForce||qVerHold||!runSafe354(sum)||unitCommitting){
   body.innerHTML='<p>請先回首頁完成同步或更新。</p>';return false
  }
  return true
 }
 if(!active())return;
 const save=()=>{sum.kv=KV();saveSum(true);paintRes();cardsRefresh359()};
 let paid=new Set();
 function settle(){let changed=false;for(const u of units())if(award(u)){paid.add(u.id);changed=true}if(changed)save()}
 settle();
 function paint(html){
  body.innerHTML=html;body.scrollTop=0;body.focus({preventScroll:true});
  const back=body.querySelector('.sc-back');if(back)back.onclick=list
 }
 function list(){
  if(!active())return;
  settle();
  paint('<h3>'+md(subject.name)+' · 選擇'+unitName+'</h3><p>一張卡學一個重點，答對就收進「我會了」。</p><div class="sc-grid">'+units().map(u=>{
   const n=count(sum.cards,u),open=ready(u);
   return '<button data-unit="'+u.id+'" style="--unit:'+u.color+'" '+(open?'':'disabled')+'><span>第 '+u.no+' '+unitName+'</span><b>'+md(u.name)+'</b><span>會了 '+n+'／'+u.cards.length+'</span><progress max="'+u.cards.length+'" value="'+n+'"></progress>'+(open?'':'<span>老師教完後開放</span>')+'</button>'
  }).join('')+'</div><p class="sc-note">'+(isTest(user.seat)?'測試座號可預覽所有'+unitName+'，不發放獎勵。':eachName+'第一次全部會了，可獲得 100 金幣和 1 張遊戲券。')+'</p>');
  body.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>show(units().find(u=>u.id===b.dataset.unit)))
 }
 function show(u){
  if(!active())return;
  if(!u||!ready(u))return list();
  body.style.setProperty('--unit',u.color);
  const records=sum.cards||{},n=count(records,u);
  const top='<div class="sc-row"><button class="sc-back">選'+unitName+'</button><b>'+md(u.name)+'</b><span>會了 '+n+'／'+u.cards.length+'</span></div><progress max="'+u.cards.length+'" value="'+n+'"></progress>';
  if(all(records,u)){
   settle();
   const done=sum.tkg?.['card_'+u.id]&&sum.pet?.cl?.e?.['card_'+u.id]>=100;
   paint(top+'<div class="sc-done"><img src="img/ui/cards-entry.webp" alt=""><h3>'+thisName+'我都會了！</h3><p>'+(isTest(user.seat)?'測試座號不發放獎勵。':done?(paid.has(u.id)?'已獲得 100 金幣和 1 張遊戲券！':thisName+'的獎勵已領取。'):'獎勵待領取，寵物資料準備好後再打開學習卡就能領取。')+'</p><button class="sc-next">再看一輪</button></div>');
   const again=body.querySelector('.sc-next');
   again.disabled=!isTest(user.seat)&&!done;
   again.onclick=()=>{
    if(!active())return;if(!all(sum.cards,u))return show(u);
    for(const c of u.cards){const r=sum.cards[c.id];sum.cards[c.id]={...r,k:0,m:Math.max(srvNow(),r.m+1)}}
    paid.delete(u.id);save();show(u)
   };return
  }
  // 未答的卡先看，答錯的按時間排到最後，刷新或換機不需另存佇列。
  const c=u.cards.filter(x=>!records[x.id]?.k).sort((a,b)=>(records[a.id]?.m||0)-(records[b.id]?.m||0))[0];
  const old=records[c.id],v=old?.v===1?1:0,q=c.quiz[v];
  const options=q.opts.map((text,i)=>({text,i}));
  for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}
  paint(top+'<article data-card="'+c.id+'"><h3>'+md(c.title)+'</h3><div class="sc-in"><p class="sc-key">'+md(c.key)+'</p><div class="sc-pic">'+(c.svg||'')+'</div><p><strong>例子　</strong>'+md(c.example)+'</p><p class="sc-warn"><strong>小心　</strong>'+md(c.warn)+'</p><div class="sc-quiz"><p>'+md(q.q)+'</p><div class="sc-opts'+(q.opts.some(o=>o.length>8)?' sc-long':'')+'">'+options.map(o=>'<button>'+md(o.text)+'</button>').join('')+'</div><div role="status"></div></div></div></article>');
  const buttons=body.querySelectorAll('.sc-opts button');let answered=false;
  buttons.forEach((b,j)=>b.onclick=()=>{
   if(answered||!active())return;
   const current=sum.cards?.[c.id];
   if(!ready(u)||current?.m!==old?.m||current?.k!==old?.k)return show(u);
   answered=true;
   const ok=options[j].i===q.a,now=Math.max(srvNow(),...u.cards.map(x=>(sum.cards?.[x.id]?.m||0)+1));
   (sum.cards??={})[c.id]={k:+ok,v:1-v,f:old?.f??+!ok,ft:old?.ft||now,m:now};
   if(award(u))paid.add(u.id);save();
   buttons.forEach((x,i)=>{x.disabled=true;if(options[i].i===q.a)x.className='sc-ok';else if(x===b)x.className='sc-no'});
   body.querySelector('.sc-row span').textContent='會了 '+(n+Number(ok))+'／'+u.cards.length;
   body.querySelector('progress').value=n+Number(ok);
   const answer=body.querySelector('[role=status]');
   answer.innerHTML='<p class="'+(ok?'sc-right':'sc-wrong')+'">'+(ok?'答對了！收進「我會了」。':'正確答案是 '+md(q.opts[q.a])+'，稍後換一題再看一次。')+'</p><p>'+md(q.why)+'</p><button class="sc-next">'+(all(sum.cards,u)?'看成果':'下一張')+'</button>';
   const next=answer.querySelector('button');next.onclick=()=>show(u);next.focus({preventScroll:true});body.scrollTop=body.scrollHeight
  })
 }
 if(unit)show(units().find(u=>u.id===unit));else list()
}
async function report(out,valid){
 const btn=$('#scRead');if(btn.disabled||!valid())return;btn.disabled=true;
 try{
  const pins=LS.get('learn601_pins',null);
  if(!pins||!db){out.textContent=pins?'請連線後再讀取。':'請先載入班級帳號資料。';return}
  const seats=SEATS.flat().filter(s=>!isTest(s)),rows=[];
  for(let i=0;i<seats.length;i+=5){
   if(!valid())return;
   rows.push(...await Promise.all(seats.slice(i,i+5).map(async seat=>{
    if(!pins[seat])return {seat,error:true};
    try{const snap=await timeout(db.ref(ROOT+'/u/'+seat+'/'+pins[seat]+'/sum/cards').get(),10000);return {seat,data:snap.val()||{}}}
    catch{return {seat,error:true}}
   })))
  }
  if(!valid())return;
  const keys=Object.keys(cardsIndex359);
  const renderReport=key=>{
  const subject=STUDY_CARDS[key],units=()=>subject.units;
  const read=rows.filter(r=>!r.error),cards=units().flatMap(u=>u.cards.map(c=>({u,c,miss:read.filter(r=>r.data[c.id]?.ft&&r.data[c.id].f===1).map(r=>r.seat)}))).sort((a,b)=>b.miss.length-a.miss.length);
  out.innerHTML=(keys.length>1?'<div class="sc-switch">'+keys.map(k=>'<button data-subject="'+k+'" aria-pressed="'+(k===key)+'">'+md(STUDY_CARDS[k].name)+'</button>').join('')+'</div>':'')+'<p>已讀取 '+read.length+'／'+seats.length+' 人'+(read.length<seats.length?'，未讀取的學生不列入統計。':'')+'</p><div class="sc-cols"><div><h3>第一次就答錯</h3>'+cards.map(({u,c,miss})=>'<div class="sc-miss"><b>'+u.no+' · '+md(c.title)+'</b><span>'+miss.length+' 人</span><div>'+(miss.length?'座號 '+miss.join('、'):'')+'</div></div>').join('')+'</div><div><h3>學生進度</h3><div class="sc-seats"><b>座號</b>'+units().map(u=>'<b>'+(subject.unitLabel||'單元')+' '+u.no+'</b>').join('')+rows.map(r=>'<b>'+r.seat+'</b>'+units().map(u=>'<span>'+(r.error?'未讀取':u.cards.some(c=>r.data[c.id]?.ft)?count(r.data,u)+'／'+u.cards.length:'還沒看')+'</span>').join('')).join('')+'</div></div></div>'
  out.querySelector('.sc-seats').style.setProperty('--cols',units().length);
  out.querySelectorAll('button[data-subject]').forEach(b=>b.onclick=()=>renderReport(b.dataset.subject))
  };
  renderReport(keys[0])
 }finally{btn.disabled=false}
}
window.StudyCards={start,report}
})();
