/* 601 雙跑酷。僅在平台頁執行。老師可在這裡指定科目 quick（預設國語記憶＋數學觀念）或 math/zh/en/sci/soc，
   unit 填目前範圍的 key（如 zh2 或 u6），null 表示該科目前範圍。每局券數用 cost。 */
window.Run296=(()=>{
 const cfg={subject:'quick',unit:null,grade:6,cost:1};
 const num=(x,max=1e9)=>Number.isFinite(+x)?Math.max(0,Math.min(max,Math.floor(+x))):0;
 const fields={stars:3,bestPct:100,unlockPct:100,cleared:1,bestCoins:9999};
 function merge(a={},b={}){
  const r={};
  for(const [key,max] of Object.entries(fields))r[key]=Array.from({length:10},(_,i)=>{
   const n=Math.max(num(a[key]?.[i],max),num(b[key]?.[i],max));return key==='cleared'?!!n:n
  });
  for(const key of ['distance','bestEndless'])r[key]=Math.max(num(a[key]),num(b[key]));
  r.coins={};
  for(const v of [a,b])for(const [id,n] of Object.entries(v.coins||{}))if(/^d[a-z0-9]+$/.test(id))r.coins[id]=Math.max(num(r.coins[id]),num(n));
  const skin=(+a.ts||0)>(+b.ts||0)?a:b;
  r.skinIdx=num(skin.skinIdx,100);r.ts=num(skin.ts,1e14);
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
 function release(){current=null}
 function submit(id,key,result){
  if(!current||current.id!==id||current.key!==key)return null;
  return current.finish(result)
 }
 function attach(w,id){
  const owner=user,frame=document.getElementById('vframe'),pk=id==='paoku';
  const valid=()=>owner&&owner===user&&sum&&vt?.id===id&&frame.isConnected&&frame.contentWindow===w&&w.document===doc;
  const doc=w.document;
  if(!valid())return;
  let active=null,next=null,bank=total(merge(sum.run296));
  const used=new Set(),test=isTest(owner.seat);
  const status=()=>({cost:cfg.cost,tickets:valid()?(test?'∞':num(sum.tk)):0,...(test?{message:'測試帳號免扣券'}:{})});
  function check(ctx){
   if(current?.key!==key||!valid()||unitCommitting||verForce||next)return {ok:false,message:'請回平台重新進入'};
   if(!test&&num(sum.tk)<cfg.cost)return {ok:false,message:'還差 '+(cfg.cost-num(sum.tk))+' 張遊戲券，去練習每 10 題答對 8 題就能拿 1 張！'};
   const run={rid:uid(),ctx};
   if(!test){tkUse(cfg.cost);saveSum(true);logPush({k:'g',game:id,diff:ctx.level||0},run.rid+'_start')}
   if(pk){active=run;used.clear()}else next=run;
   return {ok:true,...status()}
  }
  function finish(v){
   if(!valid()||!active||!v||v.game!==(pk?'shenmiao-runner':'jie-zou-tiao-yue'))return;
   const run=active;if(!pk&&(v.mode!==run.ctx.mode||v.level!==run.ctx.level))return;
   active=null;
   const r=merge(sum.run296),log={k:'gs',game:id,score:num(v.score),distance:num(v.distance),coins:num(v.coins)};
   if(pk){
    r.distance=Math.max(r.distance,log.distance);Object.assign(log,{revivesUsed:num(v.revivesUsed),questionsCorrect:num(v.questionsCorrect),questionsAnswered:num(v.questionsAnswered)});
    sum.run296=r
   }else{
    const snap=v.snapshot||{};
    r.coins[DEV]=(r.coins[DEV]||0)+Math.max(0,num(snap.totalCoins)-bank);bank=num(snap.totalCoins);
    sum.run296=merge(r,{...Object.fromEntries(Object.keys(fields).map(k=>[k,snap[k]])),bestEndless:snap.bestEndless,skinIdx:snap.skinIdx,ts:Date.now()});
    Object.assign(log,{mode:v.mode,level:num(v.level,10),progress:num(v.progress,100),stars:num(v.stars,3),attempts:num(v.attempts),lives:num(v.lives,3),practice:!!v.practice,cleared:!!v.cleared,score:v.mode==='endless'?log.distance:num(v.progress,100)})
   }
   saveSum(true);logPush(log,run.rid+'_end');statPush();
   return {message:'個人最遠 '+r.distance+' 公尺'}
  }
  const key=uid();current={id,key,finish};const submit=v=>window.__learn601.score(id,key,v);
  if(pk)Object.assign(w,{ShenMiaoConfig:{...cfg},ShenMiaoQuestionProvider:o=>valid()&&active?question(o,used):null,ShenMiaoTicketCheck:check,ShenMiaoTicketStatus:status,ShenMiaoOnGameEnd:submit});
  else Object.assign(w,{JieZouTicketCheck:check,JieZouTicketStatus:status,JieZouOnGameEnd:submit,
   JieZouBegin296:()=>{active=next;next=null},
   JieZouLoadProgress:()=>{if(valid()){const r=merge(sum.run296);return {...r,totalCoins:total(r)}}}})
 }
 async function board(id){
  const owner=user,m=el('div','pmod'),c=el('div','pmc'),list=el('div'),done=el('button','go','關閉');
  c.style.cssText='max-height:85vh;overflow:auto;width:min(92vw,480px)';m.id='run296board';
  c.append(el('h2','',id==='paoku'?'跑酷排行榜':'節奏跳躍排行榜'),list,done);m.append(c);document.body.append(m);tap(done,()=>m.remove());
  list.textContent='讀取中…';
  let data={};try{if(!await fbOnline())throw Error();data=await window.__learn601.board(id);await lkLoad()}
  catch{list.textContent='目前無法讀取全班紀錄，連線後再試。';return}
  if(owner!==user||!m.isConnected){m.remove();return}
  data[owner.seat]=stat(data[owner.seat],mine());list.replaceChildren();
  for(const [k,title,unit] of id==='paoku'?[['r296','最遠距離','公尺']]:[['j296','闖關星星','顆'],['e296','無盡距離','公尺']]){
   list.append(el('h3','',title));const a=SEATS.flat().filter(s=>num(data[s]?.[k])).sort((a,b)=>data[b][k]-data[a][k]||a-b);
   if(!a.length)list.append(el('p','','還沒有紀錄'));
   let rank=0;
   a.forEach((seat,i)=>{
    const score=num(data[seat][k]);if(!i||score!==num(data[a[i-1]][k]))rank=i+1;
    const row=el('div'),tt=lkOf(seat).tt;
    row.style.cssText='display:flex;justify-content:space-between;gap:.5em;padding:.55em 0;border-bottom:1px solid #ddd';
    row.append(document.createTextNode(rank+'. '+seat+' 號・'+(LK[tt]?.n||'小玩家')),el('b','',score+' '+unit));list.append(row)
   })
  }
 }
 function cards(P){
  const r=merge(sum.run296);
  for(const [id,n,desc,record] of [['paoku','601 跑酷','閃開障礙，答對題目再出發！','最遠 '+r.distance+' 公尺'],['jiezou','601 節奏跳躍','跟著節奏闖十關，挑戰無盡模式！','星星 '+stars(r)+'/30 ・ 最遠 '+r.bestEndless+' 公尺']]){
   const c=el('section','cd'),a=el('div'),b=el('button','go','開始遊戲'),rank=el('button','go','排行榜');
   c.id=id+'296';c.style.cssText='display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;margin-top:.8rem;border-left:.6rem solid '+(id==='paoku'?'#e77a2e':'#795bca');
   a.style.cssText='flex:1 1 12rem;text-align:left';
   a.append(el('b','',n),el('div','',desc),el('small','',record+'<br>每局用 '+cfg.cost+' 張遊戲券'));
   rank.style.background='#376495';const img=el('img');img.alt='';img.width=64;img.height=64;img.src='img/ui/'+(id==='paoku'?'game-flappy':'ic-music-on')+'.webp';c.append(img,a,rank,b);P.append(c);
   tap(rank,()=>board(id));tap(b,()=>openTool({id,n,k:'遊戲',f:id+'.html'}))
  }
 }
 async function standings(){
  const all=(await timeout(db.ref(ROOT+'/stat').get(),8000)).val()||{};
  return Object.fromEntries(SEATS.flat().map(s=>[s,stat(all[s])]))
 }
 return {attach,merge,stat,mine,cards,standings,submit,release}
})();

