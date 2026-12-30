// 房間選的是 variant，已開局的 roundMode 保留到下一局，避免換玩法重算戰績。
const DR_MODES_OPEN=true;
const bookCost='玩完一局每人用 1 張遊戲券';
const modeTester=()=>!!(inPlat()&&P.isTest?.());
const canModes=()=>DR_MODES_OPEN||modeTester();
const modeFlags=()=>canModes()?{modes:true,tester:modeTester()}:{};
const isBook=()=>G.st?.roundMode==='book';
const variantTips={
  '':'輪流畫，大家搶著猜，猜得快分數高！',
  fun:'每題抽一個怪規則，看誰還猜得出來！',
  book:'一起畫、傳給同學猜，最後翻開每本看變成什麼！'+bookCost+'。'
};
function paintVariants(st,host){
  $('#variants').hidden=!canModes();
  if(!canModes())return;
  for(const b of document.querySelectorAll('[data-v]')){
    b.disabled=!host||st.phase==='play'||!!G.starting;
    b.classList.toggle('on',b.dataset.v===(st.variant||''));
  }
  $('#variantTip').textContent=variantTips[st.variant||''];
}
for(const b of document.querySelectorAll('[data-v]'))b.onclick=async()=>{
  if(!isHost()||!canModes()||G.st.phase==='play'||G.starting)return;
  const v=b.dataset.v;
  if(v&&Object.values(G.players).some(p=>!p.modes))return lmsg('有同學還不能玩新玩法，先一起玩經典吧！');
  lmsg('');
  try{
    await Net.update('rooms/'+G.pin,{'meta/ver':v?VER+1:VER,'state/variant':v||null,'state/t':Date.now()});
  }catch{lmsg('換玩法失敗，請再試一次')}
};
function bookRules(){
  const box=$('#rulesBox .rules');
  bookRules.key=G.st?.variant==='book'?'dr_book_rule':'dr_rule';
  if(!bookRules.old)bookRules.old=box.innerHTML;
  box.innerHTML=G.st?.variant==='book'?
    '<li><b>'+bookCost+'。</b>中途離開算輸，人數不足中止時，留下的同學不用券。</li><li>大家同時玩！看字畫圖，看圖猜一猜。時間到會自動傳下去。</li><li>只能畫圖，不能寫字。猜的時候最多寫 12 個字，請說好聽的話。</li><li>看到亂畫或寫字可以檢舉，每局最多 2 次。其他人有一半以上（至少 2 人）檢舉，就遮住那頁，老師看得到紀錄。</li><li>一起翻完所有小冊子，選出最好笑的一本！</li>':bookRules.old;
}

const tricks={
  mono:['一色到底','只能用黑筆！'],
  five:['只能畫 5 筆','放手算一筆！不能擦、復原、清空或換題。'],
  fade:['快要不見了','每一筆畫完，約 6 秒就消失！'],
  mirror:['左右相反','手往右，線往左！'],
  thick:['超粗筆','只能用胖胖的筆！'],
  straight:['只能畫直線','按住再放開，兩點連成一條線！']
};
function trickAt(g,t){
  // 每六題洗一次，讓每台裝置抽到同一張卡。
  let seed=Math.imul(g,2654435761)+Math.floor(t/6);
  const a=Object.keys(tricks);
  for(let i=a.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=Math.floor(seed/4294967296*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a[t%a.length];
}
const challenge=()=>G.st?.roundMode==='fun'&&G.st.phase==='play'?trickAt(G.st.g,G.st.tn):'';
function funActive(){
  const elapsed=Net.now()-tlOf(G.st.tn)?.a;
  return elapsed>=0&&elapsed<TURN_MS;
}
function funCard(){
  const [title,tip]=tricks[challenge()];
  return '<b>'+title+'</b><small>'+tip+'</small>';
}
function resetTools(){
  if($('#game').dataset.trick||challenge()||isBook()){
    Object.assign(tool,{c:0,s:1,er:false});paintTools();
    clrT=0;$('#tClr').style.background='';
  }
  $('#game').dataset.trick='';
}
function paintChallenge(){
  const id=challenge();
  $('#game').dataset.trick=id;
  if(!id)return;
  const st=G.st;
  if(id==='fade')redraw();
  const used=amDrawer()?mine.length+Number(!!cur):Object.keys(G.dw[st.tn]||{}).length;
  const tip=id==='five'?'剩 '+Math.max(0,5-used)+' 筆':tricks[id][0];
  $('#tTurn').insertAdjacentHTML('beforeend','<strong>'+tip+'</strong>');
  if(st.tp==='draw'&&Net.now()<tlOf(st.tn).a){
    $('#tWord').textContent='搞怪挑戰';
    delete $('#tWord').dataset.h;
  }
}

// 搞怪挑戰只聽目前這一題的圖和猜測。計分、檢舉仍需要整局的紀錄。
function followChallenge(){
  const t=G.st.tn,key=challenge()?RP()+'/'+t:'';
  if(followChallenge.key===key)return;
  followChallenge.stop?.();
  followChallenge.key=key;
  if(!key)return;
  G.dw={};G.gs={};G.dwReady=false;
  const drawing=Net.on(RP()+'/dw/'+t,v=>{
    if(followChallenge.key!==key)return;
    G.dw[t]=v||{};G.dwReady=true;
    if(amDrawer())paintIf();else redraw();
  });
  const guesses=Net.on(RP()+'/gs/'+t,v=>{
    if(followChallenge.key!==key)return;
    G.gs[t]=v||{};paintIf();
  });
  followChallenge.stop=()=>{drawing();guesses();followChallenge.key='';followChallenge.stop=null};
}

// 接龍只把進度放在 state。題目、畫稿和猜測各自存放，交接和翻頁時才讀取。
const steps=n=>n===2?3:Math.min(6,n);
const spreadCount=n=>1+Math.ceil(steps(n)/2);
const pictureStep=(page,n)=>page%spreadCount(n)*2-2;
const paired=(page,n)=>pictureStep(page,n)>=0&&pictureStep(page,n)+1<steps(n);
const shown=s=>!!s.revealed||Net.now()>=s.until-4000;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const held=(i,t,n)=>(i-t+n*2)%n;
const author=(b,t,n)=>(b+t)%n;
const pageKey=(b,t)=>'b'+b+'s'+t;
const deckPath=()=>RP()+'/'+G.st.deck;
const pagePath=(b,t)=>deckPath()+'/'+pageKey(b,t);
const bookPath=()=>pagePath(B.book,G.st.tn);
const playingPage=s=>s.tp==='sketch'||s.tp==='guess';
const bookHost=()=>order().findIndex((k,i)=>online(i)&&!isOut(i))===myIdx()&&myIdx()>=0;
async function seedBooks(upd,n){
  const deck='books'+newKey(),data={};
  for(let b=0;b<n;b++){
    const w=parseW(upd.wl.split('\n')[b*2]);
    data['word'+b]=w.en?w.zh:w.d;
  }
  await Net.set('rooms/'+G.pin+'/r'+upd.g+'/'+deck,data);
  Object.assign(upd,{deck,wl:null,tl:null,tp:'sketch',until:Net.now()+60000});
}
let B=null;
function resetBook(){
  if(!B)return;
  clearTimeout(B.popTimer);
  if($('#offMsg').parentNode===$('#bookBar'))$('#game').append($('#offMsg'));
  $('#punch').hidden=$('#guessReport').hidden=true;
  $('#punch').replaceChildren();$('#punch').classList.remove('bounce');
  B=null;mine=[];cur=null;mineFor='';
  cv.style.visibility='';
  $('#game').classList.remove('book','reading');
  $('#bookBar').hidden=$('#bookPage').hidden=true;
  $('#caption').blur();$('#caption').value='';
  fitKeyboard();
  $('#bookPage').replaceChildren();
  $('#bMsg').dataset.h=$('#bMsg').innerHTML='';
  delete $('#tWord').dataset.h;
  resetTools();
}
function bookDrawing(){
  return !!(B?.ready&&G.st.tp==='sketch'&&canSubmit());
}
function canSubmit(){
  return myIdx()>=0&&!isOut(myIdx())&&!B.sending&&!G.st.done?.['i'+myIdx()]&&Net.now()<G.st.until;
}
const strokes=d=>Object.keys(d||{}).sort().map(k=>({...d[k],k})).filter(s=>s.p);
function bookStrokes(){
  if(!B)return [];
  if(G.st.tp==='sketch')return [...mine,...(cur?[cur]:[])];
  const lines=B.lines;
  if(G.st.tp!=='flip'||!lines.length||reduceMotion.matches||G.st.revealed)return lines;
  const progress=(Net.now()-G.st.until+6000)/1500;
  if(progress>=1)return lines;
  redraw();
  const pos=Math.max(0,progress)*lines.length,i=Math.floor(pos);
  const points=lines[i].p.split(',');
  return [...lines.slice(0,i),{...lines[i],p:points.slice(0,2*Math.ceil((pos-i)*points.length/2)).join(',')}];
}
function rememberBook(){
  if(!B)return;
  try{
    const lines=G.st.tp==='sketch'?[...mine,...(cur?[{...cur,k:curKey}]:[])]:[];
    sessionStorage.setItem('dr_draft',JSON.stringify({key:B.key,lines,text:$('#caption').value}));
  }catch{}
}
function saveBookStroke(force){
  if(!B||!cur)return;
  const now=Date.now();
  if(!force&&now-curT<350)return;
  curT=now;
  const {p,c,s}=cur;
  rememberBook();
  Net.set(bookPath()+'/'+curKey,{p,c,s}).catch(bookError);
}
function bookError(){
  if(B)$('#bookStatus').textContent='連線不穩，請再試一次';
}
function safeCaption(v){
  const text=String(v||'').slice(0,12).trim();
  return isBad(text)?'':text;
}
$('#caption').oninput=()=>{
  if(!B||G.st.tp!=='guess'||!canSubmit())return;
  const input=$('#caption');
  if(isBad(input.value)){input.value='';$('#bookStatus').textContent='請換個說法'}
  else $('#bookStatus').textContent='';
  rememberBook();
  Net.set(bookPath(),safeCaption(input.value)||null).catch(bookError);
};
$('#caption').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#bookGo').click()};
$('#bookExit').onclick=()=>$('#bLeave').click();
function bookState(st){
  $('#over').classList.remove('on');
  const n=order().length,me=myIdx(),key=[gameKey(),st.deck,st.tp,st.tn,st.page,me].join(':');
  if(B?.key!==key){
    if(B)try{sessionStorage.removeItem('dr_draft')}catch{}
    resetBook();resetTools();
    const showPage=st.tp==='flip',size=spreadCount(n);
    B={key,book:showPage?Math.floor(st.page/size):held(me,st.tn,n),
      prev:showPage?pictureStep(st.page,n):st.tn-1,lines:[],ready:false};
    mine=[];cur=null;nearMsg='';clearTimeout(feedSys.t);
    $('#bMsg').innerHTML='';delete $('#bMsg').dataset.h;
    $('#bookStatus').textContent='';$('#caption').value='';
    $('#game').classList.add('book');$('#bookBar').hidden=false;
    if(showPage||st.tp==='result')$('#bookBar').append($('#offMsg'));
    if(!$('#game').classList.contains('on'))show('game');
    if(st.tp==='sketch')$('#board').dataset.frame=P?.drawFrame?.()||'';
    loadBook(B,st);
  }
  armPlay();logBook(st);paintBook();
}
async function loadBook(view,st){
  const {book,prev}=view,base=deckPath(),read=playingPage(st);
  try{
    if(read&&(myIdx()<0||isOut(myIdx())))return;
    if(!read&&st.tp!=='flip'){
      const titles=await Promise.all(order().map((_,b)=>Net.get(base+'/word'+b)));
      if(B!==view)return;
      view.titles=titles;
      if(st.tp==='result'){
        const tally=bookTally(st),high=Math.max(...tally);
        view.winners=tally.flatMap((v,b)=>v&&v===high?[b]:[]).slice(0,2);
        view.recaps={};
        await Promise.all(view.winners.map(async b=>{
          view.recaps[b]=await Promise.all(Array.from({length:steps(tally.length)},async(_,t)=>{
            if(hiddenPage(st,pageKey(b,t)))return '已遮住';
            const data=await Net.get(base+'/'+pageKey(b,t));
            if(t%2)return safeCaption(data)||'沒寫';
            const lines=strokes(data);
            if(!lines.length)return '沒畫';
            const tile=document.createElement('canvas');
            tile.width=320;tile.height=240;
            const ctx=tile.getContext('2d');
            ctx.fillStyle='#fff';ctx.fillRect(0,0,320,240);
            lines.forEach(s=>renderStroke(s,ctx,320/CW));
            return tile;
          }));
        }));
        if(B!==view)return;
      }
    }else{
      const [page,draft,title,guess]=await Promise.all([
        hiddenPage(st,pageKey(book,prev))?null:Net.get(prev<0?base+'/word'+book:pagePath(book,prev)),
        read?Net.get(bookPath()):null,
        !read&&prev>=0?Net.get(base+'/word'+book):null,
        !read&&paired(st.page,order().length)&&!hiddenPage(st,pageKey(book,prev+1))?Net.get(pagePath(book,prev+1)):null
      ]);
      if(B!==view)return;
      view.title=title||(prev<0?page:'');
      view.guess=safeCaption(guess);
      if(prev>=0&&prev%2===0)view.lines=strokes(page);
      else view.text=safeCaption(page);
      if(read){
        let saved;
        try{saved=JSON.parse(sessionStorage.getItem('dr_draft'))}catch{}
        const local=saved?.key===view.key&&!st.done?.['i'+myIdx()];
        if(st.tp==='sketch')mine=local?saved.lines.map(s=>({...s,k:s.k||newKey()})):strokes(draft);
        else $('#caption').value=safeCaption(local?saved.text:draft);
      }
    }
    view.ready=true;paintBook();fitCv();
  }catch{
    if(B===view){bookError();view.retry=Net.now()+1500}
  }
}
// 用局號、步數和展示頁碼一起檢查，避免兩台接手時連翻兩頁。
function changeBook(edit){
  const s=G.st;
  return Net.tx('rooms/'+G.pin+'/state',r=>{
    if(!r||r.phase!=='play'||r.deck!==s.deck||r.tn!==s.tn||r.tp!==s.tp||r.page!==s.page)return;
    if(bookShort(r)){
      r.phase='end';r.winner='none';
    }else if(!edit(r))return;
    r.t=Net.now();return r;
  });
}
const bookShort=r=>r.order.split(',').filter((_,i)=>r.out?.['i'+i]==null).length<2;
function allIn(r){
  return r.order.split(',').every((_,i)=>r.out?.['i'+i]!=null||(r.tp==='vote'?r.votes:r.done)?.['i'+i]!=null);
}
function advanceBook(manual=false){
  const n=order().length,count=steps(n);
  return changeBook(r=>{
    const now=Net.now();
    if(now<r.until&&!(manual&&['flip','result'].includes(r.tp))&&!((playingPage(r)||r.tp==='vote')&&allIn(r)))return;
    if(playingPage(r)){
      delete r.done;
      if(r.tn+1<count){
        r.tn++;r.tp=r.tn%2?'guess':'sketch';r.until=now+(r.tn%2?25000:60000);
      }else{r.tp='flip';r.page=0;r.until=now+2500}
    }else if(r.tp==='flip'){
      if(manual&&paired(r.page,n)&&!shown(r)){r.revealed=true;return true}
      delete r.revealed;
      if(++r.page>=n*spreadCount(n)){r.tp='vote';r.until=now+25000}
      else r.until=(manual?now:Math.max(now-500,r.until))+(r.page%spreadCount(n)?6000:2500);
    }else if(r.tp==='vote'){r.tp='result';r.until=now+15000}
    else r.phase='end';
    return true;
  });
}
async function bookTick(st){
  if(!B)return;
  if(bookShort(st)){if(bookHost())await advanceBook().catch(bookError);return}
  if(B.retry&&Net.now()>=B.retry){B.retry=0;loadBook(B,st)}
  if(playingPage(st)&&Net.now()>=st.until&&cur)endStroke();
  paintBook();
  if(myIdx()<0||(!bookHost()&&Net.now()<st.until+3000))return;
  if(Net.now()<st.until&&!((playingPage(st)||st.tp==='vote')&&allIn(st)))return;
  busyTx=true;
  try{await advanceBook()}catch{bookError()}finally{busyTx=false}
}
function draftValue(){
  return G.st.tp==='guess'?safeCaption($('#caption').value)||null:
    Object.fromEntries(mine.map(({k,p,c,s})=>[k,{p,c,s}]));
}
$('#bookGo').onclick=async()=>{
  if(!B||!B.ready||B.sending)return;
  if(['flip','result'].includes(G.st.tp))return bookHost()&&advanceBook(true).catch(bookError);
  if(!playingPage(G.st)||!canSubmit())return;
  if(cur)endStroke();
  const view=B,i='i'+myIdx();
  view.sending=true;paintBook();
  try{
    await Net.set(bookPath(),draftValue());
    if(view===B)await changeBook(r=>{(r.done??={})[i]=true;return true});
  }catch{bookError()}finally{view.sending=false;if(view===B)paintBook()}
};
function voteBook(b){
  const me=myIdx(),i='i'+me,n=order().length;
  if(!B||G.st.tp!=='vote'||me<0||isOut(me)||b<0||b>=n||n>2&&me===b)return;
  return changeBook(r=>{
    if(r.votes?.[i]!=null||Net.now()>=r.until)return;
    (r.votes??={})[i]=b;return true;
  }).catch(bookError);
}
function reportsBy(r,i){
  return Object.values(r.reports||{}).filter(v=>v['i'+i]).length;
}
function hiddenPage(r,k){
  return Object.keys(r.reports?.[k]||{}).length>=Math.max(2,Math.ceil((order().length-1)/2));
}
$('#bookReport').onclick=()=>reportBook(0);
$('#guessReport').onclick=()=>reportBook(1);
function reportBook(offset){
  if(!B||B.prev<0||!(playingPage(G.st)||G.st.tp==='flip'))return;
  if(offset&&(G.st.tp!=='flip'||!paired(G.st.page,order().length)||!shown(G.st)))return;
  const i=myIdx(),k=pageKey(B.book,B.prev+offset);
  if(i<0||isOut(i)||author(B.book,B.prev+offset,order().length)===i)return;
  if(!confirm('這頁有亂畫或寫字嗎？每局只能檢舉 2 次。'))return;
  changeBook(r=>{
    if(reportsBy(r,i)>=2||hiddenPage(r,k))return;
    ((r.reports??={})[k]??={})['i'+i]=true;return true;
  }).catch(bookError);
};
function logBook(r){
  if(!inPlat()||!P.drLog)return;
  const seats=r.seats.split(',').map(Number),i=myIdx();
  for(const [k,reps] of Object.entries(r.reports||{})){
    const rk=gameKey()+'_'+k;
    if(G.logged.has(rk)||!hiddenPage(r,k))continue;
    const [,b,t]=k.match(/^b(\d+)s(\d+)$/),a=author(+b,+t,seats.length);
    if(a!==i&&!reps['i'+i])continue;
    G.logged.add(rk);
    P.drLog({rk,dr:seats[a],w:'接龍第'+(+b+1)+'本第'+(+t+1)+'頁',gn:seats.length-1,
      by:Object.keys(reps).map(j=>seats[+j.slice(1)]).join(','),me:a===i?'dr':'rp'});
  }
}
function bookTally(st){
  const tally=order().map(()=>0);
  for(const b of Object.values(st.votes||{}))tally[b]++;
  return tally;
}
function ballot(st,me){
  if(st.tp==='result'){
    const tally=bookTally(st),high=Math.max(...tally);
    const winners=B.winners.map(b=>'<div class="winner"><small>第 '+(b+1)+' 本 ・ '+high+' 票</small><div class="trail">'+[B.titles[b],...B.recaps[b]].map((x,j)=>typeof x==='string'?'<b>'+escN(x)+'</b>':'<i data-tile="'+b+','+(j-1)+'"></i>').join('<span>→</span>')+'</div></div>');
    return high?'<img class="bookIcon" src="img/ui/vs-dr.webp" alt="">'+winners.join(''):'這次沒有投票，一起為大家拍拍手！';
  }
  const voted=st.votes?.['i'+me];
  return '<div id="choices">'+B.titles.map((w,b)=>{
    const own=me===b&&B.titles.length>2;
    return '<button data-book="'+b+'" '+(own||me<0||isOut(me)||voted!=null?'disabled':'')+' class="'+(voted===b?'picked':'')+'"><small>第 '+(b+1)+' 本'+(own?'・你起頭':voted===b?'・已投':'')+'</small>'+escN(w)+'</button>';
  }).join('')+'</div>';
}
$('#bookPage').onclick=e=>{
  const b=e.target.closest('[data-book]');if(b)voteBook(+b.dataset.book);
};
function paintPunch(st,me,n,used){
  const box=$('#punch'),report=$('#guessReport'),t=B.prev+1;
  const key=pageKey(B.book,t),mask=hiddenPage(st,key),who=author(B.book,t,n);
  box.hidden=false;
  if(!shown(st)){
    box.textContent='猜成了…';
    if(!B.popTimer)B.popTimer=setTimeout(()=>{if(B){B.popTimer=0;paintBook()}},st.until-4000-Net.now()+5);
    return;
  }
  if(!B.popped){
    B.popped=true;
    if(st.revealed)redraw();
    if(st.revealed||Net.now()<st.until-3300){
      box.classList.add('bounce');
      tone(560,.08,'sine');tone(890,.12,'triangle',.065,.07);
    }
  }
  const html=mask?'這頁已遮住':'<small>'+escN(names()[who])+' 猜的</small> '+escN(B.guess||'沒寫');
  if(B.answer!==html){box.innerHTML=html;B.answer=html}
  report.hidden=mask||me===who||me<0||isOut(me);
  report.disabled=used>=2||!!st.reports?.[key]?.['i'+me];
  report.textContent=st.reports?.[key]?.['i'+me]?'已檢舉':'檢舉猜測';
}
function paintBook(){
  if(!B)return;
  const st=G.st,n=order().length,me=myIdx(),{book,prev,ready}=B;
  const read=playingPage(st),flip=st.tp==='flip',draw=st.tp==='sketch',key=pageKey(book,prev);
  const mask=prev>=0&&hiddenPage(st,key),watch=me<0||isOut(me),active=read&&ready&&canSubmit();
  const timer=Math.max(0,Math.ceil((st.until-Net.now())/1000));
  $('#game').classList.toggle('reading',!draw);
  $('#tTime span').textContent=timer;$('#tTime').classList.toggle('hurry',timer<=5);
  $('#tTurn').innerHTML=read?'第 '+(st.tn+1)+' 步<b>共 '+steps(n)+' 步</b>':flip?'第 '+(book+1)+' 本<b>'+(prev<0?'原題':'第 '+(prev/2+1)+' 張')+'</b>':'畫圖接龍';
  const title=read?(watch?'等下一局一起玩':draw?'照著畫！':'看圖猜一猜！'):
    flip?(prev<0?'一開始是…':'原題「'+escN(B.title||'')+'」'):(st.tp==='vote'?'選最好笑的書':'大家的笑聲獎');
  $('#tWord').innerHTML=title+(draw&&ready&&!watch?'<small>'+(mask||!B.text?'自由畫一樣東西':escN(B.text))+'</small>':'');
  const page=$('#bookPage');
  let html='';
  if(watch&&read)html='下一局再來玩！';
  else if(!ready)html='翻頁中…';
  else if(!read&&!flip)html=ballot(st,me);
  else if(!draw){
    if(mask)html='這一頁作廢了'+(read?'<small>換你想一個有趣的詞！</small>':'');
    else if(prev<0||prev%2)html='<img class="bookIcon" src="img/ui/'+(prev<0?'vs-dr':'pr-pen')+'.webp" alt=""><small>'+(prev<0?'原題':'猜成了…')+'</small>'+escN(B.text||'沒寫，下一位自由畫！');
    else if(!B.lines.length)html=read?'白紙一張！<small>換你想個有趣的詞。</small>':'這頁沒畫，下一位自由猜！';
  }
  if(B.html!==html){
    B.html=html;page.innerHTML=html;
    for(const el of page.querySelectorAll('[data-tile]')){
      const [b,t]=el.dataset.tile.split(',');
      el.replaceWith(B.recaps[b][t]);
    }
  }
  page.hidden=!html;cv.style.visibility=html?'hidden':'';
  $('#tools').hidden=!draw||!active;cv.classList.toggle('pen',draw&&active);
  $('#tUndo').disabled=$('#tClr').disabled=!mine.length;
  const go=$('#bookGo'),rep=$('#bookReport'),input=$('#caption');
  go.hidden=!(active||(flip||st.tp==='result')&&bookHost());go.textContent=flip?'下一頁':st.tp==='result'?'回房間':draw?'畫好了':'猜好了';
  go.disabled=!ready;
  input.hidden=st.tp!=='guess'||watch;input.disabled=!active;
  const used=reportsBy(st,me);
  rep.hidden=watch||prev<0||!(read||flip)||mask||author(book,prev,n)===me||!ready;
  rep.disabled=used>=2||!!st.reports?.[key]?.['i'+me];
  rep.textContent=st.reports?.[key]?.['i'+me]?'已檢舉':'檢舉這頁';
  if(read&&!active&&ready)$('#bookStatus').textContent='已交出，等大家一起傳！';
  if(flip&&ready){
    $('#bookStatus').textContent=prev<0?'一起看看變成什麼！':mask?'':names()[author(book,prev,n)]+' 畫的';
    if(!rep.disabled)rep.textContent='檢舉圖';
    if(paired(st.page,n))paintPunch(st,me,n,used);
  }
  if(st.tp==='vote')$('#bookStatus').textContent=st.votes?.['i'+me]!=null?'投好了！':n>2?'選一本別人起頭的書':'選一本你最喜歡的書';
  if(st.tp==='result')$('#bookStatus').textContent='等一下回房間，再按準備！';
}

// 平台用 iframe 開遊戲時，鍵盤高度要向外層的可視區域取得。
let viewport=window.visualViewport;
try{viewport=window.parent.visualViewport||viewport}catch{}
function fitKeyboard(){
  const game=$('#game'),input=document.activeElement;
  const typing=viewport&&(B&&input===$('#caption')||challenge()&&input===$('#gIn'));
  const h=typing?Math.min(innerHeight,viewport.height):innerHeight;
  game.classList.toggle('typing',!!typing);
  game.style.height=typing?h+'px':'';
  game.style.top=typing?Math.max(0,viewport.offsetTop)+'px':'';
}
viewport?.addEventListener('resize',fitKeyboard);
viewport?.addEventListener('scroll',fitKeyboard);
for(const el of [$('#caption'),$('#gIn')]){
  el.addEventListener('focus',fitKeyboard);
  el.addEventListener('blur',()=>requestAnimationFrame(fitKeyboard));
}
