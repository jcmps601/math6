(function(root){
"use strict";
let cache=null,pending=null,currentSnow=null;
function dateOf(seat,preview){const m=root.XMAS_MODEL,d=m.taipeiDay();if(seat!==98&&seat!==99)return d;if(preview==='actual')return d;if(typeof preview==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(preview))return preview;return d<m.XMAS_CFG.start?m.XMAS_CFG.start:d}
function stopSnow(){if(currentSnow){cancelAnimationFrame(currentSnow.raf);currentSnow.canvas?.remove();currentSnow=null}}
function snow(box,opt){
 stopSnow();if(!opt.snow||opt.reduced||opt.lite)return;
 const canvas=document.createElement('canvas');canvas.className='xm-snow';canvas.setAttribute('aria-hidden','true');box.append(canvas);const ctx=canvas.getContext('2d');if(!ctx)return;
 const img=new Image();img.src='img/ui/xmas-snow.webp';const W={canvas,raf:0,last:0,frames:0,particles:Array.from({length:36},()=>({x:Math.random(),y:Math.random(),s:8+Math.random()*12,v:.006+Math.random()*.016}))};currentSnow=W;
 function tick(t){if(currentSnow!==W||!box.isConnected){if(currentSnow===W)stopSnow();return}W.raf=requestAnimationFrame(tick);if(document.hidden||t-W.last<1000/30)return;W.last=t;W.frames++;
  const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}ctx.clearRect(0,0,w,h);if(!img.complete||!img.naturalWidth)return;
  for(const p of W.particles){p.y=(p.y+p.v/8)%1;p.x=(p.x+.0007+1)%1;ctx.globalAlpha=.4;ctx.drawImage(img,p.x*w,p.y*h,p.s,p.s)}
 }W.raf=requestAnimationFrame(tick)
}
async function fetchTree(read){if(cache&&Date.now()-cache.at<300000)return cache.tree;if(pending)return pending;pending=Promise.resolve().then(read).then(v=>{if(v){const tree=root.XMAS_MODEL.treeState(v);cache={at:Date.now(),tree};return tree}const tree=cache?.tree||null;cache={at:Date.now(),tree};return tree}).catch(()=>{const tree=cache?.tree||null;cache={at:Date.now(),tree};return tree}).finally(()=>{pending=null});return pending}
const art=id=>id.startsWith('acc-')?'img/pet/'+id+(['acc-snowpal','acc-giftpile'].includes(id)?'-shop':'')+'.webp':id==='fm-xmastree'?'img/pet/'+id+'.webp':id==='deco-xmaslights'?'img/aqua/'+id+'.webp':id==='coin'?'img/ui/rw-coin.webp':id==='water'?'img/ui/ic-water-drop.webp':id==='fert'?'img/ui/ic-fertilizer-bag.webp':'img/look/'+id+'.webp';
const node=(tag,c,t)=>{const e=document.createElement(tag);if(c)e.className=c;if(t!=null)e.textContent=t;return e};
function picture(src,alt=''){const e=node('img');e.src=src;e.alt=alt;return e}
function button(text,action,disabled=false){const b=node('button','go',text);b.type='button';b.disabled=disabled;b.onclick=action;return b}
const head=(text,img)=>{const h=node('h3');h.append(picture('img/ui/'+img+'.webp'),document.createTextNode(text));return h};
function modal(title){document.querySelector('.xm-modal')?.remove();const m=node('div','xm-modal'),box=node('article');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.append(node('h2','',title));m.append(box);document.body.append(m);return {m,box}}
function giftOdds(){const {m,box}=modal('禮物盒機率');for(const text of ['限定物品 40%：從尚未擁有的麋鹿角、雪人小夥伴、禮物堆、花圈框抽一件。','小獎勵 60%：30 金幣占全部 30%，5 滴水占 15%，1 份肥料占 15%。','連續 2 盒沒有限定物品，第 3 盒必定獲得尚未擁有的限定物品。','四件都收集到後，只會抽小獎勵：金幣 50%、水滴與肥料各 25%。'])box.append(node('p','',text));box.append(button('知道了',()=>m.remove()))}
function giftReveal(result,opt){const {m,box}=modal('聖誕禮物盒');const image=picture('img/ui/xmas-box-closed.webp');box.append(image);box.classList.add('xm-opening');let shown=false,timer;
 const show=()=>{if(shown)return;shown=true;clearTimeout(timer);box.classList.remove('xm-opening');m.onclick=null;image.src=art(result.id);image.alt=result.name;box.querySelector('h2').textContent='打開禮物了！';box.append(node('p','xm-total','獲得 '+result.name));box.append(button('收下禮物',()=>{m.remove();opt.refresh?.()}));try{opt.sound?.()}catch(e){}};
 m.onclick=show;timer=setTimeout(()=>{image.src='img/ui/xmas-box-open.webp';timer=setTimeout(show,opt.reduced?0:650)},opt.reduced?0:850)
}
function tasks(parent,data){const p=data.mission,section=node('section','xm-panel');section.classList.add('xm-taskpanel');section.append(head('聖誕任務卡','xmas-mission'),node('p','xm-total','目前 '+p.total+' / 10 點'),node('p','','活動結束後由老師登錄到榮譽卡'));
 const rows=[['聖誕小幫手','完成今日任務，7 天得 1 點、12 天再 1 點',p.done,12,2],['認真答題','5 天各認真答對至少 20 題',p.focus,5,1],['錯題大掃除','練會 15 題，或完成今日任務且錯題本清空',p.cleaned?1:0,1,1],['期末衝刺','4 個期末單元，至少兩科；各練兩回，最後一回 80% 以上',p.fin.count,4,4],['點亮聖誕樹','第 3 層且自己貢獻 60 題；第 5 層且自己貢獻 100 題',p.points[4],2,2]];
 rows.forEach(([n,desc,v,max,points],i)=>{const row=node('div','xm-task');row.append(node('b','',n+' · '+p.points[i]+' / '+points+' 點'),node('small','',desc));const bar=node('div','xm-progress'),fill=node('i');fill.style.width=Math.min(100,v/max*100)+'%';bar.append(fill);row.append(bar,node('small','',v+' / '+max+(i===3?' 個單元 ・ '+p.fin.subjects+' 科':'')));section.append(row)});
 parent.append(section)
}
function giftPanel(parent,data,opt){const section=node('section','xm-panel');section.append(head('每日聖誕禮物盒','xmas-gift-icon'));const row=node('div','xm-boxrow'),opened=data.bx[data.day],TP=data.progress||{},done=data.done===true;
 row.append(picture('img/ui/xmas-box-'+(opened?'done':'closed')+'.webp'));const c=node('div');c.append(node('b','',opened?'今天已開過：'+data.names[opened]:'完成今日任務三格即可開禮物'),node('p','',(done?'今日任務已完成':'數學 '+Math.min(TP.m||0,4)+'/4 ・ 弱點 '+Math.min(TP.k||0,3)+'/3 ・ 自選 '+Math.min(TP.f||0,3)+'/3')+' ・ 限定已收集 '+data.owned.filter(id=>root.XMAS_MODEL.XMAS_CFG.gifts.includes(id)).length+' / 4'));
 if(!opened&&data.pity>=2)c.append(node('small','','下次有未收集物品時保底限定'));
 const btns=node('div','xm-btnrow');const b=button(opened?'已開過':'打開禮物',()=>{b.disabled=true;const res=opt.gift?.();if(res?.ok)giftReveal(res,opt);else{c.append(node('p','',res?.error||'暫時無法開啟'));b.disabled=false}},!!opened||!done);btns.append(b,button('看機率',giftOdds));c.append(btns);row.append(c);section.append(row);parent.append(section)}
function rewardsPanel(parent,data,tree,opt){const section=node('section','xm-panel');section.append(head('聖誕樹限定獎勵','xmas-gift-icon'),node('p','','個人活動貢獻至少 30 題才可領取。第 5 層另須 20 位同學各貢獻 100 題；聖誕之星稱號需個人貢獻 100 題。'));
 const bar=node('div','xm-rewards'),C=root.XMAS_MODEL.XMAS_CFG;for(const [i,id] of C.rewards.entries()){const card=node('div','xm-reward'),owned=data.owned.includes(id),eligible=tree&&!owned&&root.XMAS_MODEL.eligible(opt.day,data.mission.credit,tree.level,i);card.append(picture(art(id)),node('b','',data.names[id]),node('small','','第 '+(i+1)+' 層・'+C.tree[i].toLocaleString()+' 題'));const b=button(owned?'已領取':eligible?'領取':tree?(tree.level>i&&data.mission.credit<30?'還差 '+(30-data.mission.credit)+' 題':'尚未解鎖'):'讀取中',()=>{b.disabled=true;const r=opt.claim?.(i);if(r?.ok){const q=modal('領取成功');q.box.append(picture(art(r.id),r.name),node('p','xm-total',r.name+' 已永久收藏'),button('知道了',()=>{q.m.remove();opt.refresh?.()}))}else{section.append(node('p','',r?.error||'暫時無法領取'));b.disabled=false}},!eligible);card.append(b);bar.append(card)}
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
 else section.innerHTML='<div class="xm-plaza-scene"><div class="xm-plaza-label"><b>全班共同的聖誕樹</b><small>12/20～1/3</small></div><img class="xm-tree" src="img/ui/xmas-tree-0.webp" alt="全班聖誕樹"></div><div class="xm-plaza-stats"><p class="xm-class">讀取全班進度中…</p><p class="xm-credit"></p><div class="xm-progress"><i></i></div></div>';
 if(phase==='active')section.querySelector('.xm-credit').textContent='我的貢獻：'+credit+' 題';parent.append(section);
 const panels=node('div','xm-panels');parent.append(panels);let tab='tree';try{tab=localStorage.getItem('learn601_xmas_tab_'+opt.seat)||'tree'}catch(e){}if(!['tree','gift','reward','task'].includes(tab))tab='tree';
 const renderPanels=tree=>{const data=opt.readData?.()||opt.data;if(!data){panels.replaceChildren(node('p','xm-panel','活動資料暫時無法載入，請重新整理。'));return}panels.replaceChildren();
  if(phase==='claim'){rewardsPanel(panels,data,tree,opt);return}
  // The large plaza belongs to the tree tab; other tabs keep only the compact shared status.
  const scene=section.querySelector('.xm-plaza-scene');scene.hidden=tab!=='tree';
  stopSnow();if(tab==='tree')snow(scene,opt);
  const nav=node('div','xm-tabs');nav.setAttribute('role','tablist');
  for(const [id,label] of [['tree','全班聖誕樹'],['gift','每日禮物盒'],['task','聖誕任務 '+data.mission.total+'/10'],['reward','限定獎勵']]){const b=button('',()=>{tab=id;try{localStorage.setItem('learn601_xmas_tab_'+opt.seat,id)}catch(e){}renderPanels(tree)});b.append(picture('img/ui/xmas-tab-'+id+'.webp'),node('span','',label));b.classList.toggle('selected',id===tab);b.setAttribute('role','tab');b.setAttribute('aria-selected',String(id===tab));b.dataset.xmTab=id;nav.append(b)}
  panels.append(nav);if(tab==='gift')giftPanel(panels,data,opt);else if(tab==='reward')rewardsPanel(panels,data,tree,opt);else if(tab==='task')tasks(panels,data);else{const p=node('section','xm-panel');p.append(head('全班共同目標','xmas-tab-tree'));if(tree){const goal=model.XMAS_CFG.tree[tree.level];p.append(node('p','',tree.level===5?'太棒了！全班已點亮全部五層。':tree.level===4&&tree.total>=goal?'最後一層還需要 20 位同學各貢獻至少 100 題。':'距離下一層還差 '+Math.max(0,goal-tree.total).toLocaleString()+' 題！'));p.append(node('small','','已有 '+tree.people+' 位同學各貢獻至少 100 題。'))}else p.append(node('p','','正在讀取全班進度…'));panels.append(p)}
 };renderPanels(null);
 const showTree=tree=>{if(!section.isConnected)return;const label=section.querySelector('.xm-class');if(!tree){label.textContent='暫時無法讀取全班進度';return}opt.onTree?.(tree);label.textContent='全班 '+tree.total.toLocaleString()+' 題・已點亮 '+tree.level+' / 5 層';const img=section.querySelector('.xm-tree');if(img){img.src='img/ui/xmas-tree-'+tree.level+'.webp';section.querySelector('.xm-progress i').style.width=Math.min(100,tree.total/25000*100)+'%';try{const key='learn601_xmas_seen_'+opt.seat,seen=+localStorage.getItem(key)||0;if(tree.level>seen){localStorage.setItem(key,String(tree.level));if(!opt.reduced&&!opt.lite)img.classList.add('xm-glow')}}catch(e){}}renderPanels(tree)};
 resolveTree(opt,showTree);
}
root.XMAS_VIEW={dateOf,mount,mountEntry,stopSnow,snowStats:()=>currentSnow?{frames:currentSnow.frames,particles:currentSnow.particles.length}:null};
})(window);
