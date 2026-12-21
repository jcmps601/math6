/* 601 聖誕彩蛋 v283 */
(function (root) {
'use strict';
const names=['登入雪人','首頁吉祥物帽子','聖誕樹星星','寵物窗外雪橇','農場雪人','收成金鈴鐺','水族箱燈串密碼','冰封寶箱','挑戰樂園鈴鐺','滿分雪橇','聖誕小偵探'];
const words=[...'六零一班全體聖誕快樂'];
const hints=[
  '進門前，角落有個怕冷的朋友，拍拍他五下，他會脫帽跟你打招呼。',
  '首頁的吉祥物戴了新帽子，摸摸帽子三下看看。',
  '全班聖誕樹的最頂端，藏著會許願的光，點它三下。',
  '待在寵物房間一下，看看窗外，有人駕著雪橇經過嗎？',
  '田邊的雪人有很多話想說，多跟他聊幾句。',
  '收成的時候仔細聽，土裡好像有叮噹聲……',
  '燈串上的燈泡有密碼，密碼藏在大海的寶箱裡。',
  '平安夜和聖誕節，海邊會漂來一個冰冰的寶箱。',
  '樂園大廳的標題上，有一個會唱歌的東西。',
  '一回合全部第一次就答對，天空會有驚喜！'
];
const snowmanLines=['好冷喔，可是我最喜歡冬天了！','你今天練習了嗎？','我的紅蘿蔔鼻子是小布丁送的！','聽說聖誕樹點亮五層會有大驚喜！','幫我拍拍雪，我會告訴你一個祕密……','被你發現了！我其實是一個彩蛋！'];
const cardMessage='聖誕快樂！水族箱的燈串密碼是：紅、綠、紅、金。';
const ids=['login','owl','star','sleigh','snowman','harvest','lights','chest','park','practice','final'];
const chance={sleigh:{rate:.30,pity:3},harvest:{rate:.20,pity:5},chest:{rate:.25,pity:4}};
const firstHint=Date.UTC(2026,11,20);
const hintCount=day=>Math.max(0,Math.min(10,3+Math.floor((Date.parse(day)-firstHint)/864e5)||0));
const fishingEligible=(day,spot)=>day>='2026-12-24'&&day<='2027-01-03'&&(day>='2026-12-26'?['stream','pond','sea'].includes(spot):spot==='sea');
const stamp=(seat,day,id,n)=>{let h=2166136261;for(const c of [seat,day,id,n].join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);
  h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296};
const roll=(seat,day,id,n)=>!!chance[id]&&(n>=chance[id].pity||stamp(seat,day,id,n)<chance[id].rate);
const digits=i=>String(i+1).padStart(2,'0');
const classSeats=s=>s>=1&&s<=15||s>=21&&s<=33;
const code=['red','green','red','gold'];
const nextLamp=(i,color)=>code[i]===color?i+1:0;
const reward=id=>!ids.includes(id)?0:id==='final'?100:30;
const found=(rows,id)=>Number.isSafeInteger(rows?.[id])&&rows[id]>0;
const order=rows=>ids.slice(0,10).filter(id=>found(rows,id)).sort((a,b)=>rows[a]-rows[b]||ids.indexOf(a)-ids.indexOf(b));
const match=seq=>seq.length===10&&seq.every((id,i)=>id===ids[i]);
const model={ids,words,hints,names,hintCount,fishingEligible,roll,nextLamp,reward,order,match};
if(typeof module==='object'&&module.exports)module.exports=model;
if(!root.document)return;
const D=root.document;
let options=null, scope='', actor=null, sceneDay='', taps={}, lamp=0, petTimer=0, petHost=null, pendingLogin='', lookup=0;
let classRows=[], classCounts={}, noticeOwner=null;
const art=name=>'img/ui/xmas-egg-'+name+'.webp';
const qs=(sel,host=D)=>host.querySelector(sel);
const state=()=>options?.read();
const ready=()=>{const s=state();return !!(s?.active&&s.canPlay&&s.seat)};
const mine=()=>state()?.rows||{};
const make=(tag,cls,text)=>{const e=D.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const img=(src,cls)=>{const e=make('img',cls);e.src=src;e.alt='';e.draggable=false;e.onerror=()=>{e.hidden=true};return e};
function button(label,action,cls='xe-btn'){
  const b=make('button',cls,label);b.type='button';b.addEventListener('click',action);return b;
}
function target(label,src,action,cls=''){
  const b=button('',action,'xe-target '+cls);b.setAttribute('aria-label',label);b.append(img(src));return b;
}
function multi(id,n,fn){
  const step=(taps[id]||0)+1;taps[id]=step>=n?0:step;if(step>=n)fn();
}
function modal(title,host=D){
  const previous=host.activeElement;
  qs('.xe-dialog',host)?.close();
  const node=host.createElement('dialog');node.className='xe-dialog';node.setAttribute('aria-label',title);
  const panel=host.createElement('section');panel.className='xe-panel';
  if(title){const h=host.createElement('h2');h.textContent=title;panel.append(h)}
  node.append(panel);host.body.append(node);
  node.addEventListener('close',()=>{node.remove();if(previous?.isConnected)previous.focus({preventScroll:true})},{once:true});
  node.showModal();return {node,panel};
}
function modalButton(panel,label,act){
  const b=panel.ownerDocument.createElement('button');b.type='button';b.className='xe-btn';b.textContent=label;b.onclick=act;panel.append(b);return b;
}
function reveal(id){
  const i=ids.indexOf(id),{node,panel}=modal(names[i]);
  panel.append(img(art(id==='chest'?'ice-chest-open':'card-'+digits(i)),'xe-reveal-art'),
    make('p','','獲得字卡『'+words[i]+'』'),make('p','xe-prize','+30 金幣'));
  if(id==='chest'){
    const note=make('div','xe-note');note.append(img(art('christmas-card')),make('p','',cardMessage));panel.append(note);
  }
  modalButton(panel,'收下',()=>node.close());
  if(state()?.sound)options.sound();
}
function earn(id){
  if(!ready()||found(mine(),id)||!options.earn(id))return false;
  if(id==='final')celebrate();else reveal(id);
  return true;
}
function tile(id,onTap){
  const i=ids.indexOf(id),b=button(words[i],onTap,'xe-tile');
  b.style.backgroundImage='url('+art('letter-'+digits(i))+')';
  b.dataset.letter=id;
  return b;
}
function gallery(showHints=false){
  const s=state(),rows=mine(),{node,panel}=modal('聖誕彩蛋圖鑑');
  const done=ids.filter(id=>found(rows,id)).length;
  panel.append(make('p','xe-count','已找到 '+done+'／11'));
  const grid=make('div','xe-grid');
  ids.forEach((id,i)=>{
    const known=found(rows,id),card=make('article','xe-card '+(known?'xe-found':''));
    card.append(img(art('card-'+digits(i)+(known?'':'-silhouette'))));
    if(!known)card.append(make('span','xe-question','？'));
    card.append(make('span','xe-card-name',known?names[i]:'未知的彩蛋'));grid.append(card);
  });
  panel.append(grid);
  const letters=order(rows);
  if(letters.length){
    panel.append(make('p','xe-count','我的字卡'));
    const list=make('div','xe-letters');
    letters.forEach(id=>{const t=tile(id,()=>{});t.disabled=true;list.append(t)});
    panel.append(list);
  }
  if(s?.active){
    const index=hintCount(s.day);
    const box=make('details','xe-hints'),title=make('summary','','彩蛋提示 '+index+'／10'),list=make('ol');
    hints.slice(0,index).forEach(h=>list.append(make('li','',h)));
    box.append(title,list);if(index===10)box.append(make('p','','把收集到的 10 個字排好，投進聖誕樂園的許願信箱。'));panel.querySelector('h2').after(box);box.open=showHints===true;
  }
  modalButton(panel,'關閉',()=>node.close());
}
function mailbox(){
  const collected=order(mine()),placed=[];
  const {node,panel}=modal('許願信箱');
  panel.append(img(art('wish-mailbox'),'xe-mail-art'),make('p','','把收集到的 10 個字排成一句話。'));
  if(found(mine(),'final')){panel.append(make('p','xe-prize','已成為聖誕小偵探'));modalButton(panel,'關閉',()=>node.close());return}
  const picked=make('div','xe-letters xe-picked'),available=make('div','xe-letters'),status=make('p','xe-count');
  status.setAttribute('role','status');
  panel.append(picked,available,status);
  const submit=modalButton(panel,'投進信箱',()=>{
    if(!match(placed)){status.textContent='再想想看';return}
    if(!ready()){status.textContent='活動已結束';return}
    if(earn('final'))node.close();else status.textContent='暫時無法存檔，請再試一次';
  });
  modalButton(panel,'關閉',()=>node.close());
  function paint(){
    picked.replaceChildren(...placed.map(id=>tile(id,()=>{placed.splice(placed.indexOf(id),1);paint()})));
    const open=collected.filter(id=>!placed.includes(id));
    available.replaceChildren(...open.map(id=>tile(id,()=>{placed.push(id);paint()})));
    status.textContent=collected.length<10?'已收集 '+collected.length+'／10 張字卡':'';
    submit.disabled=placed.length!==10;
  }
  paint();
}
function seatStar(seat,own){
  const star=make('span','xe-seat-star'+(own?' xe-mine':''));
  star.append(make('b','',String(seat)));
  star.title=seat+' 號聖誕小偵探';
  return star;
}
function topNumber(seat){
  const tag=seatStar(seat,true),label=tag.querySelector('b');
  // Use ink bounds, not font side bearings or line height, to center the digits.
  const cv=make('canvas','xe-seat-number'),ctx=cv.getContext('2d');
  if(!ctx)return tag;
  cv.width=192;cv.height=128;
  const value=String(seat);
  ctx.font='900 120px Arial,sans-serif';
  const m=ctx.measureText(value);
  const dx=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2;
  const dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  if(!Number.isFinite(dx+dy))return tag;
  ctx.fillStyle=ctx.strokeStyle='#642c00';ctx.lineWidth=2;ctx.lineJoin='round';
  ctx.strokeText(value,96+dx,64+dy);ctx.fillText(value,96+dx,64+dy);
  cv.setAttribute('aria-hidden','true');label.hidden=true;tag.append(cv);
  tag.setAttribute('aria-label',tag.title);
  return tag;
}
function skyShow(scene){
  const canvas=make('canvas','xe-sky'),ctx=canvas.getContext('2d');
  if(!ctx)return ()=>{};
  scene.prepend(canvas);
  const start=performance.now(),bursts=[[.18,.24,2.7,49,'#ffcf5c'],[.82,.19,3.1,51,'#ff92b6'],[.12,.46,3.7,44,'#81efff'],[.85,.41,4.1,58,'#ffdc77'],[.23,.16,4.8,62,'#ffb179'],[.77,.21,5.1,67,'#ffef98']];
  const snow=Array.from({length:48},()=>[Math.random(),Math.random(),.6+Math.random()*1.5]);
  let frame,last=-100;
  function draw(now){
    if(!scene.isConnected||now-start>6700)return;
    frame=requestAnimationFrame(draw);
    if(document.hidden||now-last<32)return;
    last=now;
    const w=scene.clientWidth,h=scene.clientHeight,t=(now-start)/1000;
    if(canvas.width!==w*2||canvas.height!==h*2){canvas.width=w*2;canvas.height=h*2}
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#fff';
    for(const [x,y,r] of snow){
      ctx.globalAlpha=.55+.32*Math.sin(t*3+x*53);ctx.beginPath();ctx.arc(x*w+6*Math.sin(t+y*8),(y*h+t*r*15)%h,r,0,Math.PI*2);ctx.fill();
    }
    ctx.lineCap='round';
    for(const [x,y,delay,r,color] of bursts){
      const age=t-delay;if(age<-.42||age>1.35)continue;
      const px=x*w,py=y*h;
      if(age<0){const ty=py-age*(h-py)/.42;ctx.globalAlpha=.9;ctx.strokeStyle='#fff4b9';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,ty);ctx.lineTo(px,ty+19);ctx.stroke();continue}
      for(let i=0;i<42;i++){
        const a=i*2.4,rad=r*(1-Math.exp(-3.6*age))*(.52+.48*(i%3)/2)*w/340;
        const dx=Math.cos(a)*rad,dy=Math.sin(a)*rad,fall=age*age*22;
        ctx.globalAlpha=Math.min(1,(1.35-age)*1.35);
        ctx.strokeStyle=i%3?color:'#fff6cf';ctx.lineWidth=i%2?1.6:2.3;
        ctx.beginPath();ctx.moveTo(px+dx*.8,py+dy*.8+fall*.72);ctx.lineTo(px+dx,py+dy+fall);ctx.stroke();
        ctx.fillStyle='#fff';ctx.fillRect(px+dx-1,py+dy+fall-1,2,2);
      }
    }
  }
  frame=requestAnimationFrame(draw);return ()=>cancelAnimationFrame(frame);
}
function celebrationCard(){
  const {node,panel}=modal('恭喜你找到全部的聖誕驚喜！');
  node.classList.add('xe-award');
  const artBox=make('div','xe-award-art');
  artBox.append(img(art('celebration'),'xe-hero'),seatStar(state().seat,true));
  const prizes=make('div','xe-rewards');
  prizes.append(make('p','xe-prize','稱號：聖誕小偵探'),make('p','xe-prize','+100 金幣'));
  const congrats=make('p','xe-congrats','你是 601 的聖誕小偵探！');
  congrats.append(make('br'),'全班的聖誕樹掛上了你的星星。');
  panel.append(artBox,congrats,prizes);
  modalButton(panel,'太棒了！',()=>{node.close();paintClass()});
}
function celebrate(){
  const s=state();if(s?.sound)options.sound();
  if(!s?.motion||matchMedia('(prefers-reduced-motion: reduce)').matches){celebrationCard();return}
  const {node,panel}=modal('聖誕樹上的字卡');
  node.classList.add('xe-finale');
  const scene=make('div','xe-finale-scene'),tree=make('div','xe-show-tree');
  tree.append(img('img/ui/xmas-tree-0.webp','xe-finale-tree'),img('img/ui/xmas-tree-5-v2.webp','xe-bright'));
  scene.append(tree);
  words.forEach((word,i)=>{
    const t=make('span','xe-flying-letter',word);t.style.backgroundImage='url('+art('letter-'+digits(i))+')';
    const k=i%5-2;
    t.style.setProperty('--i',i);t.style.setProperty('--x',50+k*(i<5?13:16)+'%');t.style.setProperty('--y',(i<5?38:55)-k*k*1.1+'%');t.style.setProperty('--angle',(-k*5)+'deg');tree.append(t);
  });
  tree.append(seatStar(s.seat,true));panel.append(scene);
  const stop=skyShow(scene),owner=s.owner;
  const light=setTimeout(()=>node.classList.add('xe-lit'),2850);
  const finish=()=>{stop();clearTimeout(light);clearTimeout(end);if(state()?.owner===owner&&state()?.canPlay)celebrationCard()};
  const end=setTimeout(()=>node.close(),6500);
  node.addEventListener('close',finish,{once:true});
  modalButton(panel,'略過動畫',()=>node.close());
}
function detectives(){
  const s=state();
  if(!s?.active)return [];
  const peers=noticeOwner===s.owner?classRows.filter(x=>x!==s.seat):[];
  if(found(s.rows,'final'))peers.push(s.seat);
  return peers;
}
function paintClass(){
  const tree=qs('.xm-treebox'),s=state();if(!tree||!s?.active)return;
  const progress=qs('.xe-class-progress');
  if(progress){
    const counts={...classCounts};
    if(classSeats(s.seat))counts[s.seat]=Math.max(counts[s.seat]||0,ids.filter(id=>found(s.rows,id)).length);
    progress.textContent='全班已找到 '+Object.values(counts).reduce((a,n)=>a+n,0)+' 個彩蛋';
  }
  const seats=detectives(),scene=tree.closest('.xm-plaza-scene');
  const sig=s.seat+'-'+seats.join(',');
  if(scene&&tree.dataset.xeStars!==sig){
    tree.dataset.xeStars=sig;qs('.xe-stars',tree)?.remove();qs('.xe-constellation',scene)?.remove();
    if(seats.includes(s.seat)){
      const stars=make('div','xe-stars');
      stars.append(topNumber(s.seat));tree.append(stars);
    }
    const sky=make('div','xe-constellation');
    sky.setAttribute('aria-hidden','true');
    // Alternate between the two sides. Keep the label and the treetop clear.
    seats.filter(n=>n!==s.seat).forEach((seat,i)=>{
      const j=i>>1,left=i%2,k=(j*5)%14,col=k%4,row=Math.floor(k/4);
      const dot=make('i','xe-sky-star');
      dot.style.left=(left?4+col*8+row%2*3:95-col*8-row%2*3)+'%';
      dot.style.top=((left?26:5)+row*(left?4.7:7)+[0,2,-1,1][col])+'%';
      dot.style.setProperty('--size',(i%3===0?9:i%3===1?5:7)+'px');
      sky.append(dot);
    });
    scene.append(sky);
    scene.dispatchEvent(new Event('xe-roster'));
  }
  const others=classRows.filter(seat=>seat!==s.seat);
  if(!others.length||!s.canPlay)return;
  const prior=options.seen();
  if(others.every(x=>prior.includes(x)))return;
  options.markSeen([...new Set([...prior,...others])]);
  const notice=make('p','xe-class-notice','有同學成為聖誕小偵探了！');notice.setAttribute('role','status');
  tree.closest('.xm-plaza-scene')?.after(notice);setTimeout(()=>notice.remove(),6500);
}
function receiveClass(rows,owner){
  const s=state();if(!s||s.owner!==owner)return;
  if(noticeOwner!==owner){classRows=[];classCounts={};noticeOwner=owner}
  for(const [k,v] of Object.entries(rows||{}))if(classSeats(+k)&&Number.isInteger(v?.xe)&&v.xe>0&&v.xe<=11)classCounts[k]=Math.max(classCounts[k]||0,v.xe);
  const eligible=Object.entries(rows||{}).filter(([k,v])=>classSeats(+k)&&v?.xe===11).map(([k])=>+k);
  if(classSeats(s.seat)&&found(mine(),'final'))eligible.push(s.seat);
  classRows=[...new Set([...classRows,...eligible])].sort((a,b)=>a-b);paintClass();
}
function avail(id){
  const s=state();return ready()&&!found(mine(),id)&&s;
}
function attempt(id){
  const s=avail(id);if(!s)return false;
  const r=options.attempt(id);
  return !!(r&&roll(s.seat,s.day,id,r));
}
function petVisit(host){
  if(!host||!avail('sleigh'))return;
  const s=state();
  if(petTimer&&host===petHost||host.querySelector('.xe-pet-sleigh'))return;
  clearTimeout(petTimer);petHost=host;
  petTimer=setTimeout(()=>{
    petTimer=0;
    if(!host.isConnected||scope!=='pet'||state()?.owner!==s.owner||!avail('sleigh')||!attempt('sleigh'))return;
    const b=target('窗外的聖誕雪橇',art('santa-sleigh'),()=>{if(earn('sleigh'))b.remove()},'xe-pet-sleigh');
    if(!s.motion)b.classList.add('xe-still');
    host.append(b);
  },12000);
}
function mountFarm(host){
  if(!host||host.querySelector('.xe-farm-snowman')||!avail('snowman'))return;
  const tip=make('span','xe-farm-line');tip.setAttribute('role','status');
  const talk=()=>{
    if(!avail('snowman'))return;
    const i=Math.min(taps.snowman||0,5);taps.snowman=i+1;
    if(i<5)tip.textContent=snowmanLines[i];
    else if(earn('snowman')){tip.textContent=snowmanLines[5];b.disabled=true;setTimeout(()=>{b.remove();tip.remove()},2500)}
  };
  const b=target('田邊的雪人',art('card-05'),e=>{if(!e.detail)talk()},'xe-farm-snowman');
  b.clickSnow=talk;host.append(b,tip);
}
// 同一段對話也可從雪景中畫好的雪人觸發，依 SVG 縮放換算座標。
function snowAt(e){
  const b=qs('#fbox .xe-farm-snowman'),svg=qs('#fsvg svg');
  const art=svg?.querySelector('image.xm-farm-art')?.getAttribute('href')||'';
  if(!b||!art.includes('xmas-bg-farm-')||art.includes('barn-cap'))return false;
  const [x,y]=art.includes('backyard')?[338,548]:[410,398];
  const m=svg.getScreenCTM();if(!m)return false;
  const p=new DOMPoint(x,y).matrixTransform(m);
  if(Math.abs(e.clientX-p.x)>Math.max(20,46*m.a)||Math.abs(e.clientY-p.y)>Math.max(22,59*m.d))return false;
  b.clickSnow();return true;
}
function mountAqua(host){
  if(!host||host.querySelector('.xe-aqua-lights')||!avail('lights'))return;
  const strand=make('div','xe-aqua-lights');
  ['red','green','gold','red','green','gold'].forEach((color,i)=>{
    const b=button('',()=>{
      if(!avail('lights'))return;
      lamp=nextLamp(lamp,color);b.classList.add('xe-flash');setTimeout(()=>b.classList.remove('xe-flash'),220);
      if(lamp===code.length){lamp=0;if(earn('lights'))strand.remove()}
    },'xe-lamp');
    b.dataset.color=color;b.setAttribute('aria-label',({red:'紅',green:'綠',gold:'金'})[color]+'色燈泡');b.style.setProperty('--drop',i%3*4+'px');strand.append(b);
  });
  host.append(strand);
}
function starTarget(tree){
  if(!tree||tree.querySelector('.xe-tree-target')||!avail('star'))return;
  const b=button('',()=>multi('star',3,()=>{if(earn('star'))b.remove()}),'xe-tree-target');
  b.setAttribute('aria-label','聖誕樹頂星星');b.append(img('img/ui/rw-star.webp'));tree.append(b);
}
function entry(host,inPark){
  if(!host||host.querySelector('.xe-entry'))return;
  const s=state();if(!s?.active&&!ids.some(id=>found(s?.rows,id)))return;
  const row=make('div','xe-entry');
  row.append(button('聖誕彩蛋圖鑑',gallery));
  if(s.active)row.append(button('彩蛋提示',()=>gallery(true),'xe-btn xe-show-hints'));
  if(inPark&&s.active){
    const b=target('許願信箱',art('wish-mailbox'),mailbox,'xe-mailbox-link');b.append(make('span','','許願信箱'));row.append(b);
    row.append(make('span','xe-class-progress','讀取全班彩蛋進度中…'));
    if(s.test&&avail('login'))row.append(button('預覽登入雪人',()=>showLoginPreview(), 'xe-btn xe-test'));
  }
  const tree=qs('.xm-plaza-scene',host);
  const anchor=tree||qs('.xm-entry',host)||qs('.hello',host);
  if(anchor)anchor.after(row);else if(inPark)host.append(row);
}
function showLoginPreview(){
  const {node,panel}=modal('登入雪人預覽');
  panel.append(target('登入畫面的雪人',art('card-01'),()=>multi('login',5,()=>{node.close();earn('login')}),'xe-preview-snowman'));
  modalButton(panel,'關閉',()=>node.close());
}
function mount(screen,section){
  const s=state(),key=screen==='home'?section:screen;
  if(actor!==s?.owner||key!==scope||s?.day!==sceneDay){clearTimeout(petTimer);petTimer=0;taps={};lamp=0;scope=key;actor=s?.owner;sceneDay=s?.day}
  if(screen==='login'){
    const host=qs('#login'),existing=qs('.xe-login',host);
    if(!s?.loginDay){existing?.remove();pendingLogin='';return}
    if(!existing){
      const b=target('登入畫面的雪人',art('card-01'),()=>multi('login',5,()=>{
        const current=state();if(!current?.loginDay)return;
        pendingLogin=current.loginDay;b.classList.add('xe-login-waved');b.setAttribute('aria-label','雪人打招呼，登入後收下彩蛋');
      }),'xe-login');host.append(b);
    } 
    return;
  }
  if(screen!=='home')return;
  if(pendingLogin&&s?.day===pendingLogin&&s.seat){pendingLogin='';if(avail('login'))earn('login')}
  if(section==='home'||section==='xmas')entry(qs('#pane'),section==='xmas');
  if(!ready())return;
  if(section==='home'){
    const owl=qs('.hello .mascot');if(owl&&!owl.querySelector('.xe-owl')&&avail('owl')){
      const b=button('',()=>multi('owl',3,()=>{if(earn('owl'))b.remove()}),'xe-owl');
      owl.classList.add('xe-owl-anchor');b.setAttribute('aria-label','吉祥物的聖誕帽');owl.append(b);
    }
  }
  if(section==='pet')petVisit(qs('#pstage'));
  if(section==='farm')mountFarm(qs('#fbox'));
  if(section==='aqua')mountAqua(qs('#pane .aq-canvaswrap'));
  if(section==='xmas'){
    starTarget(qs('.xm-treebox'));
    if(noticeOwner!==s.owner){noticeOwner=s.owner;classRows=[];classCounts={};lookup=0}
    if(classSeats(s.seat)&&found(s.rows,'final')&&!classRows.includes(s.seat))classRows=[...classRows,s.seat].sort((a,b)=>a-b);
    paintClass();
    if(Date.now()-lookup>30000){lookup=Date.now();options.readClass().then(rows=>receiveClass(rows,s.owner)).catch(()=>{})}
  }
}
function park(host,claim){
  if(!host)return;
  const prior=host.querySelector('.xe-park-bell');
  if(!avail('park')){prior?.remove();return}
  if(prior)return;
  const b=host.ownerDocument.createElement('button');
  b.className='xe-target xe-park-bell';b.type='button';b.setAttribute('aria-label','樂園的鈴鐺');
  const icon=host.ownerDocument.createElement('img');icon.src=art('bell');icon.alt='';icon.onerror=()=>b.remove();b.append(icon);
  let n=0;b.onclick=()=>{if(++n<3)return;n=0;if(claim())b.remove()};host.append(b);
}
function completed(){
  const host=qs('#endnote');if(!host||!avail('practice'))return;
  const b=target('滿分雪橇與流星',art('santa-sleigh'),()=>{if(earn('practice'))b.remove()},'xe-practice-egg');
  b.append(img(art('shooting-star'),'xe-shooting'));host.append(b);
}
root.XMAS_EGG={detectives,connect:o=>{options=o},mount,receiveClass,park,
  harvest:()=>{if(scope==='farm'&&attempt('harvest'))earn('harvest')},
  fishOffer:spot=>fishingEligible(state()?.day,spot)&&attempt('chest'),
  fishClaim:spot=>fishingEligible(state()?.day,spot)&&earn('chest'),
  snowAt,parkClaim:()=>earn('park'),completed,model};
})(typeof window==='undefined'?globalThis:window);

