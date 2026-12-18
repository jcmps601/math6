(function(root){
"use strict";
let cache=null,pending=null,currentSnow=null;
function dateOf(seat,preview){const m=root.XMAS_MODEL,d=m.taipeiDay();if(seat!==98&&seat!==99)return d;if(preview==='actual')return d;if(typeof preview==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(preview))return preview;return d<m.XMAS_CFG.start?m.XMAS_CFG.start:d}
// Coordinates are independently keyed per original 512×640 tree, expressed as percentages.
const points=ps=>ps.map(([x,y])=>[x/512*100,y/640*100]);
const lights=points([[194.6, 212], [203.7, 219], [213.6, 225], [224.1, 229.1], [234.5, 233.4], [245.3, 235.6], [255.9, 236.3], [266.7, 235.6], [277.3, 233], [287.6, 229.1], [298.4, 225.3], [308.2, 219.1], [317.4, 211.7], [150.1, 308.4], [165.9, 318.7], [183, 327.7], [201, 333.7], [219, 340.2], [237.6, 343.4], [255.8, 344.5], [274.5, 343.4], [292.8, 339.6], [310.5, 333.7], [329, 328.2], [346, 318.9], [361.8, 308], [111.4, 415.4], [132.9, 428.3], [156.2, 439.5], [180.9, 447], [205.4, 455], [230.8, 459.1], [255.7, 460.4], [281.2, 459.1], [306.2, 454.2], [330.4, 447], [355.8, 440.1], [379, 428.5], [400.5, 414.9]]);
const ornaments=points([[207, 296.3], [298, 304], [164, 359.4], [232, 381.9], [289, 358.6], [350, 364.3], [237, 462.8], [305, 462.2], [383, 472.3], [126, 464], [185, 480], [269, 472.6], [338, 479.6]]);
const bands=[[[207, 242], [224, 246], [253, 248], [276, 242], [309, 230], [319, 230], [319, 240], [282, 253], [254, 257], [226, 256], [207, 250]], [[148, 321], [168, 329], [197, 342], [232, 347], [273, 346], [313, 338], [344, 325], [359, 324], [359, 337], [339, 350], [309, 360], [274, 367], [228, 369], [194, 362], [166, 348], [148, 343]], [[114, 439], [140, 447], [170, 452], [215, 452], [275, 440], [338, 423], [381, 414], [400, 417], [400, 433], [374, 439], [336, 442], [279, 456], [216, 468], [170, 473], [140, 467], [114, 459]]].map(points);
const FX=Array.from({length:6},(_,level)=>({
  lights:level>=1?lights:[],balls:level>=2?ornaments:[],ribbon:level>=3?bands:[]
}));
function stopSnow(){if(currentSnow){cancelAnimationFrame(currentSnow.raf);currentSnow.canvas?.remove();currentSnow.scene?.classList.remove('xm-anim');currentSnow.banner?.remove();document.removeEventListener('visibilitychange',currentSnow.visibility);currentSnow=null}}
function snow(box,opt,level=0){
 stopSnow();if(!box||box.hidden)return;
 const tree=box.querySelector('.xm-treebox'),img=tree.querySelector('.xm-tree');
 tree.dataset.level=String(level);img.src='img/ui/xmas-tree-'+level+'.webp';
 const star=tree.querySelector('.xm-star-fx'),rib=tree.querySelector('.xm-ribbon-fx'),gifts=tree.querySelector('.xm-gift-fx');
 star.hidden=level!==5;rib.hidden=level<3;gifts.hidden=level<4;
 rib.style.setProperty('--tree-mask',"url('img/ui/xmas-tree-"+level+".webp')");
 for(const extra of tree.querySelectorAll('.xm-extra-band'))extra.remove();
 FX[level].ribbon.forEach((polygon,i)=>{
   const strip=i?rib.cloneNode(false):rib;
   strip.style.clipPath='polygon('+polygon.map(([x,y])=>x+'% '+y+'%').join(',')+')';
   if(i){strip.classList.add('xm-extra-band');tree.append(strip)}
 });
 gifts.src=img.src;
 const moving=!opt.reduced&&!opt.lite;box.classList.toggle('xm-anim',moving);box.classList.toggle('xm-static',!moving);
 let newlyLit=false;try{const key='learn601_xmas_seen_lv_'+opt.seat,seen=+localStorage.getItem(key)||0;if(level>seen){localStorage.setItem(key,String(level));newlyLit=true}}catch(e){}
 if(!moving)return;
 const canvas=document.createElement('canvas');canvas.className='xm-snow';canvas.setAttribute('aria-hidden','true');box.append(canvas);const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();return}
 const load=n=>{const i=new Image();i.src='img/ui/'+n+'.webp';return i},flakes=['xmas-snow-far','xmas-snow','xmas-snow-near'].map(load),spark=load('xmas-fx-sparkle'),bulb=load('xmas-fx-bulb'),colors=['#ffd78a','#ff5552','#ffd44c','#65b9ff','#6af08c'];
 const tint=colors.map(c=>{const p=document.createElement('canvas');p.width=p.height=64;return {p,c,ready:false}});
 const W={canvas,scene:box,raf:0,last:0,frames:0,start:null,paused:0,particles:opt.snow?Array.from({length:51},(_,i)=>{const l=i<22?0:i<40?1:2;return{x:Math.random(),y:Math.random(),l,s:[5,10,17][l]*(.7+Math.random()*.6),v:[.015,.030,.055][l]*(.7+Math.random()*.6)}}):[],level,newlyLit,banner:null};currentSnow=W;
 if(newlyLit){W.banner=node('div','xm-level-up','第 '+level+' 層點亮了！');box.append(W.banner)}
 const draw=(im,x,y,size,alpha)=>{if(im&&((im.complete&&im.naturalWidth)||im instanceof HTMLCanvasElement)){ctx.globalAlpha=alpha;ctx.drawImage(im,x-size/2,y-size/2,size,size)}};
 function tick(t){if(currentSnow!==W||!box.isConnected||box.hidden){if(currentSnow===W)stopSnow();return}if(document.hidden)return;W.raf=requestAnimationFrame(tick);if(W.last&&t-W.last<1000/30)return;const dt=W.rendered?Math.min(.1,(t-W.rendered)/1000):0;W.rendered=t;W.last=W.last?t-(t-W.last)%(1000/30):t;W.frames++;if(W.start===null)W.start=t;const age=(t-W.start-W.paused)/1000;
  const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}ctx.clearRect(0,0,w,h);
  if(!W.geom||W.geom.w!==w||W.geom.h!==h){const T=tree.getBoundingClientRect(),B=box.getBoundingClientRect();W.geom={w,h,tw:T.width,th:T.height,tx:T.left-B.left,ty:T.top-B.top}}const {tw,th,tx,ty}=W.geom,pt=([x,y])=>[tx+tw*x/100,ty+th*y/100];const cfg=FX[level];
  if(bulb.complete&&bulb.naturalWidth)for(const o of tint)if(!o.ready){const c=o.p.getContext('2d');c.fillStyle=o.c;c.fillRect(0,0,64,64);c.globalCompositeOperation='destination-in';c.drawImage(bulb,0,0,64,64);o.ready=true}
  cfg.balls.forEach((q,i)=>{if(W.newlyLit&&age<2*(1-q[1]/100))return;const [x,y]=pt(q),period=2+(i*1.618%2),a=(age+i*.789)%period;draw(spark,x,y,Math.max(12,tw*.045),Math.max(0,1-a/.52))});
  cfg.lights.forEach((q,i)=>{const [x,y]=pt(q),phase=age*2.2+i*.63,fade=.22+.69*(1+Math.sin(phase))/2,lit=!W.newlyLit||age>=2*(1-q[1]/100),col=level>=4?(i+Math.floor(age*1.2))%5:(i%2?0:(i%4)+1);if(lit&&tint[col].ready)draw(tint[col].p,x,y,Math.max(10,tw*.045),fade)});
  if(level===5){for(let i=0;i<7;i++){const a=(age*.25+i/7)%1;draw(spark,tx+tw*(.25+.5*((i*13%7)/7)),ty+th*(.8-.72*a),tw*.03,Math.sin(a*Math.PI)*.7)}
   if(newlyLit&&age<3)for(let i=0;i<18;i++){const z=age/3,an=i*Math.PI/9;draw(spark,tx+tw*.5+Math.cos(an)*tw*.68*z,ty+th*.12+Math.sin(an)*th*.28*z,tw*.04,(1-z)*.9)}
  }
  if(W.banner&&age>=2){W.banner.remove();W.banner=null}
  for(const p of W.particles){p.y=(p.y+p.v*dt)%1;p.x=(p.x+(.012+p.l*.004)*dt)%1;draw(flakes[p.l],p.x*w,p.y*h,p.s,[.22,.40,.65][p.l])}ctx.globalAlpha=1;
 }
 let hiddenAt=0;W.visibility=()=>{if(document.hidden){cancelAnimationFrame(W.raf);hiddenAt=performance.now();box.classList.remove('xm-anim');box.classList.add('xm-static')}else if(currentSnow===W){if(hiddenAt&&W.start!==null)W.paused+=performance.now()-hiddenAt;W.last=0;W.rendered=0;box.classList.remove('xm-static');box.classList.add('xm-anim');W.raf=requestAnimationFrame(tick)}};document.addEventListener('visibilitychange',W.visibility);
 if(!document.hidden)W.raf=requestAnimationFrame(tick);else W.visibility();
}
async function fetchTree(read){if(cache&&Date.now()-cache.at<300000)return cache.tree;if(pending)return pending;pending=Promise.resolve().then(read).then(v=>{if(v){const tree=root.XMAS_MODEL.treeState(v);cache={at:Date.now(),tree};return tree}cache=null;return null}).catch(()=>{cache=null;return null}).finally(()=>{pending=null});return pending}
const art=id=>id.startsWith('acc-')?'img/pet/'+id+(['acc-snowpal','acc-giftpile'].includes(id)?'-shop':'')+'.webp':id==='fm-xmastree'?'img/pet/'+id+'.webp':id==='deco-xmaslights'?'img/aqua/'+id+'.webp':id==='honor'?'img/ui/xmas-reward-honor-free.webp':(id==='coin'||id==='coin300')?'img/ui/xmas-reward-coinbag.webp':id==='water'?'img/ui/ic-water-drop.webp':id==='fert'?'img/ui/ic-fertilizer-bag.webp':'img/look/'+id+'.webp';
const node=(tag,c,t)=>{const e=document.createElement(tag);if(c)e.className=c;if(t!=null)e.textContent=t;return e};
function picture(src,alt=''){const e=node('img');e.src=src;e.alt=alt;return e}
function button(text,action,disabled=false){const b=node('button','go',text);b.type='button';b.disabled=disabled;b.onclick=action;return b}
const head=(text,img)=>{const h=node('h3');h.append(picture('img/ui/'+img+'.webp'),document.createTextNode(text));return h};
function modal(title){document.querySelector('.xm-modal')?.remove();const m=node('div','xm-modal'),box=node('article');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.append(node('h2','',title));m.append(box);document.body.append(m);return {m,box}}
function giftOdds(){const {m,box}=modal('禮物盒機率');const C=root.XMAS_MODEL.XMAS_CFG;for(const text of ['一般 50%：其中金幣 '+C.coin+'（60%）、水 '+C.water+'（20%）、肥料 '+C.fert+'（20%）。','限定物品 30%：從尚未擁有的四件抽一件；全收集後改成 '+C.fallbackCoin+' 金幣。','榮譽卡 20%：免費抽獎 1 次，老師會補發；整個活動含第 5 層最多 '+C.honorCap+' 次，額滿改成 '+C.fallbackCoin+' 金幣。','連續 2 盒沒有限定且仍有未收集物品，第 3 盒必定是限定。'])box.append(node('p','',text));box.append(button('知道了',()=>m.remove()))}
function giftReveal(result,opt){const {m,box}=modal('聖誕禮物盒');const image=picture('img/ui/xmas-box-closed.webp');const stage=node('div','xm-unbox'),rare=root.XMAS_MODEL.XMAS_CFG.gifts.includes(result.id);
 const lid=picture('img/ui/xmas-box-lid.webp'),base=picture('img/ui/xmas-box-open-body.webp');
 stage.classList.toggle('rare',rare);stage.append(image,base,lid);box.append(stage);let shown=false,timer;
 const skip=()=>show(false);base.onerror=lid.onerror=skip;
 for(let i=0;i<(rare?32:16);i++){const flake=node('i'),a=i*2.4;
 flake.style.cssText='--x:'+Math.round(Math.sin(a)*(rare?118:92))+'px;--y:'+Math.round(Math.cos(a)*75-15)+'px;background:'+['#d62a46','#ffcf41','#22b98e','#ff9529'][i%4];stage.append(flake)}
 const show=(flip)=>{if(shown)return;shown=true;clearTimeout(timer);stage.replaceWith(image);if(flip)image.classList.add('xm-card-turn');m.onclick=null;image.src=art(result.id);image.alt=result.name;box.querySelector('h2').textContent='打開禮物了！';box.append(node('p','xm-total','獲得 '+result.name+(result.id==='honor'?'！老師會幫你發到榮譽卡。':'')));box.append(button('收下禮物',()=>{m.remove();opt.refresh?.()}));try{opt.sound?.()}catch(e){}};
 if(opt.reduced||opt.lite){skip();return}
 m.onclick=skip;timer=setTimeout(()=>show(true),1370);
}
function tasks(parent,data){const p=data.mission,section=node('section','xm-panel');section.classList.add('xm-taskpanel');section.append(head('聖誕任務卡','xmas-mission'),node('p','xm-total','目前 '+p.total+' / 10 點'),node('p','','活動結束後由老師登錄到榮譽卡'));
 const rows=[['聖誕小幫手','完成今日任務，6 天得 1 點、8 天再 1 點',p.done,8,2],['認真答題','5 天各認真答對至少 20 題',p.focus,5,1],['錯題大掃除','練會 15 題，或完成今日任務且錯題本清空',p.cleaned?1:0,1,1],['期末衝刺','4 個期末單元，至少兩科；各練兩回，最後一回 80% 以上',p.fin.count,4,4],['點亮聖誕樹','第 3 層且自己貢獻 60 題；第 5 層且自己貢獻 100 題',p.points[4],2,2]];
 rows.forEach(([n,desc,v,max,points],i)=>{const row=node('div','xm-task');row.append(node('b','',n+' · '+p.points[i]+' / '+points+' 點'),node('small','',desc));const bar=node('div','xm-progress'),fill=node('i');fill.style.width=Math.min(100,v/max*100)+'%';bar.append(fill);row.append(bar,node('small','',(i===0?Math.min(v,max):v)+' / '+max+(i===3?' 個單元 ・ '+p.fin.subjects+' 科':'')));section.append(row)});
 parent.append(section)
}
function giftPanel(parent,data,opt){const section=node('section','xm-panel');section.append(head('每日聖誕禮物盒','xmas-gift-icon'),node('p','','榮譽卡免費抽：已獲得 '+data.honor+' / 3 次（老師補發）'));const row=node('div','xm-boxrow'),opened=data.bx[data.day],TP=data.progress||{},done=data.done===true;
 row.append(picture('img/ui/xmas-box-'+(opened?'done':'closed')+'.webp'));const c=node('div');c.append(node('b','',opened?'今天已開過：'+data.names[opened]:'完成今日任務三格即可開禮物'),node('p','',(done?'今日任務已完成':'數學 '+Math.min(TP.m||0,4)+'/4 ・ 弱點 '+Math.min(TP.k||0,3)+'/3 ・ 自選 '+Math.min(TP.f||0,3)+'/3')+' ・ 限定已收集 '+data.owned.filter(id=>root.XMAS_MODEL.XMAS_CFG.gifts.includes(id)).length+' / 4'));
 if(!opened&&data.pity>=2)c.append(node('small','','下次有未收集物品時保底限定'));
 const btns=node('div','xm-btnrow');const b=button(opened?'已開過':'打開禮物',async()=>{b.disabled=true;const res=await opt.gift?.();if(res?.ok)giftReveal(res,opt);else{c.append(node('p','',res?.error||'暫時無法開啟'));b.disabled=false}},!!opened||!done);btns.append(b,button('看機率',giftOdds));c.append(btns);row.append(c);section.append(row);parent.append(section)}
function rewardsPanel(parent,data,tree,opt){const section=node('section','xm-panel');section.append(head('聖誕樹限定獎勵','xmas-gift-icon'),node('p','','榮譽卡免費抽：已獲得 '+data.honor+' / 3 次（老師補發）'),node('p','','個人活動貢獻至少 30 題才可領取。第 5 層另須 20 位同學各貢獻 100 題；聖誕之星稱號需個人貢獻 100 題。'));
 const bar=node('div','xm-rewards'),C=root.XMAS_MODEL.XMAS_CFG;for(const [i,id] of C.rewards.entries()){const card=node('div','xm-reward'),owned=!!data.tr?.[i],eligible=tree&&!owned&&root.XMAS_MODEL.eligible(opt.day,data.mission.credit,tree.level,i);card.append(picture(art(id)),node('b','',data.names[id]),node('small','','第 '+(i+1)+' 層・'+C.tree[i].toLocaleString()+' 題'),node('small','','另送 '+C.treeCoins[i]+' 金幣'+(i===4?'＋免費抽（額滿改 300 金幣）':'')));const b=button(owned?'已領取':eligible?'領取':tree?(tree.level>i&&data.mission.credit<30?'還差 '+(30-data.mission.credit)+' 題':'尚未解鎖'):'讀取中',async()=>{b.disabled=true;const r=await opt.claim?.(i);if(r?.ok){const q=modal('領取成功');q.box.append(picture(art(r.id),r.name),node('p','xm-total',r.name+' 已永久收藏；另送 '+r.coins+' 金幣'+(r.extra==='honor'?'，榮譽卡免費抽 1 次（老師補發）':r.extra==='coin300'?'，再送 300 金幣':'')),button('知道了',()=>{q.m.remove();opt.refresh?.()}))}else{section.append(node('p','',r?.error||'暫時無法領取'));b.disabled=false}},!eligible);card.append(b);bar.append(card)}
 section.append(bar);parent.append(section)}
function resolveTree(opt,fn){if(opt.previewTree&&[98,99].includes(+opt.seat))fn(opt.previewTree);else if(opt.read)fetchTree(opt.read).then(fn)}
function mountEntry(parent,opt){
 const model=root.XMAS_MODEL,phase=model?.phase(opt.day);if(!model||!['active','claim'].includes(phase))return;
 const section=node('section','xm-entry'),body=node('div','xm-entry-copy');body.append(node('h2','','601 聖誕樂園'),node('p','',phase==='claim'?'活動結束・限定獎勵領取至 1/10':'12/20～1/3 ・全班一起點亮聖誕樹'));
 const info=node('p','xm-entry-progress','讀取全班進度中…'),today=opt.data;
 body.append(info);
 if(phase==='active'){const note=node('span','xm-entry-notice'+(today?.done&&!today?.bx?.[opt.day]?' ready':''));note.append(picture('img/ui/xmas-tab-gift.webp'),document.createTextNode(today?.bx?.[opt.day]?'今日禮物已領取':today?.done?'今日禮物可以領取！':'完成今日任務即可開禮物'));body.append(note)}
 const open=button(phase==='claim'?'前往領取限定獎勵':'進入聖誕樂園',()=>opt.open?.());open.classList.add('xm-entry-open');body.append(open);section.append(body);parent.append(section);
 resolveTree(opt,tree=>{if(!section.isConnected)return;if(!tree){info.textContent='暫時無法讀取全班進度';return}opt.onTree?.(tree);info.textContent='全班聖誕樹：已點亮 '+tree.level+' / 5 層'});
}
function mount(parent,opt){
 const model=root.XMAS_MODEL;if(!model||!parent)return;const phase=model.phase(opt.day);if(phase==='before'||phase==='closed')return;
 const credit=model.contribution(opt.days,opt.day),section=node('section',phase==='claim'?'xm-summary':'xm-hero xm-plaza');
 if(phase==='claim')section.innerHTML='<b>聖誕活動已結束，謝謝大家！</b><p>全班聖誕樹獎勵領取期限：1/10</p><p class="xm-class">讀取全班進度中…</p>';
 else section.innerHTML='<div class="xm-plaza-scene"><div class="xm-plaza-label"><b>全班共同的聖誕樹</b><small>12/20～1/3</small></div><div class="xm-treebox" data-level="0"><img class="xm-star-fx" src="img/ui/xmas-fx-starglow.webp" hidden alt=""><img class="xm-tree" src="img/ui/xmas-tree-0.webp" alt="全班聖誕樹"><i class="xm-ribbon-fx" hidden></i><img class="xm-gift-fx" hidden alt=""></div></div><div class="xm-plaza-stats"><p class="xm-class">讀取全班進度中…</p><p class="xm-credit"></p><div class="xm-progress"><i></i></div></div>';
 if(phase==='active')section.querySelector('.xm-credit').textContent='我的貢獻：'+credit+' 題';parent.append(section);
 const panels=node('div','xm-panels');parent.append(panels);let tab='tree';try{tab=localStorage.getItem('learn601_xmas_tab_'+opt.seat)||'tree'}catch(e){}if(!['tree','gift','reward','task'].includes(tab))tab='tree';
 const renderPanels=tree=>{const data=opt.readData?.()||opt.data;if(!data){panels.replaceChildren(node('p','xm-panel','活動資料暫時無法載入，請重新整理。'));return}panels.replaceChildren();parent.querySelector(':scope > .xm-tabs')?.remove();
  if(phase==='claim'){rewardsPanel(panels,data,tree,opt);return}
  // The large plaza belongs to the tree tab; other tabs keep only the compact shared status.
  const scene=section.querySelector('.xm-plaza-scene');scene.hidden=tab!=='tree';
  stopSnow();if(tab==='tree')snow(scene,opt,tree?.level||0);
  const nav=node('div','xm-tabs');nav.setAttribute('role','tablist');
  for(const [id,label] of [['tree','全班聖誕樹'],['gift','每日禮物盒'],['task','聖誕任務 '+data.mission.total+'/10'],['reward','限定獎勵']]){const b=button('',()=>{tab=id;try{localStorage.setItem('learn601_xmas_tab_'+opt.seat,id)}catch(e){}renderPanels(tree)});b.append(picture('img/ui/xmas-tab-'+id+'.webp'),node('span','',label));b.classList.toggle('selected',id===tab);b.setAttribute('role','tab');b.setAttribute('aria-selected',String(id===tab));b.dataset.xmTab=id;nav.append(b)}
  section.before(nav);if(tab==='gift')giftPanel(panels,data,opt);else if(tab==='reward')rewardsPanel(panels,data,tree,opt);else if(tab==='task')tasks(panels,data);else{const p=node('section','xm-panel');p.append(head('全班共同目標','xmas-tab-tree'));if(tree){const goal=model.XMAS_CFG.tree[tree.level];p.append(node('p','',tree.level===5?'太棒了！全班已點亮全部五層。':tree.level===4&&tree.total>=goal?'最後一層還需要 20 位同學各貢獻至少 100 題。':'距離下一層還差 '+Math.max(0,goal-tree.total).toLocaleString()+' 題！'));p.append(node('small','','已有 '+tree.people+' 位同學各貢獻至少 100 題。'))}else p.append(node('p','','正在讀取全班進度…'));panels.append(p)}
 };renderPanels(null);
 const showTree=tree=>{if(!section.isConnected)return;const label=section.querySelector('.xm-class'),bar=section.querySelector('.xm-progress i');if(!tree){opt.onTree?.(null);label.textContent='暫時無法讀取全班進度';if(bar)bar.style.width='0%';renderPanels(null);return}opt.onTree?.(tree);label.textContent='全班 '+tree.total.toLocaleString()+' 題・已點亮 '+tree.level+' / 5 層';if(bar)bar.style.width=Math.min(100,tree.total/25000*100)+'%';renderPanels(tree)};
 resolveTree(opt,showTree);
}
root.XMAS_VIEW={dateOf,mount,mountEntry,stopSnow,fxTable:FX,snowStats:()=>currentSnow?{frames:currentSnow.frames,particles:currentSnow.particles.length,level:currentSnow.level}:null};
})(window);
