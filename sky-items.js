/* 雲階競速道具只影響自己這台的物理。連線只交換效果圖示和最近一次干擾。 */
const SKY_ITEM_NAMES={rk:'火箭雲',sp:'彈簧鞋',fe:'羽毛披風',sh:'泡泡護盾',sf:'安全雲',th:'雷雲',fg:'迷霧'};
const SKY_ITEM_ODDS={
  first:{rk:0,sp:35,fe:30,sh:25,sf:10,th:0,fg:0},
  middle:{rk:10,sp:20,fe:15,sh:10,sf:15,th:20,fg:10},
  last:{rk:30,sp:15,fe:0,sh:0,sf:20,th:25,fg:10}
};
const SKY_ITEM_CELL={box:0,empty:1,rk:2,sp:3,fe:4,sh:5,sf:6,th:7,fg:8,warn:9,bubble:10,fog:11};
const itemSheetPath='img/sky/items.webp';
let itemSheet=null;
const itemButton=el('itemButton'),itemButtonIcon=el('itemButtonIcon'),itemStatus=el('itemStatus');

function itemIcon(node,id){
  const cell=SKY_ITEM_CELL[id];
  node.style.backgroundPosition=(cell%4)*100/3+'% '+Math.floor(cell/4)*50+'%';
}
function itemSprite(id,cx,cy,w,h=w){
  const cell=SKY_ITEM_CELL[id];
  if(cell==null||!itemSheet?.naturalWidth)return;
  ctx.drawImage(itemSheet,(cell%4)*256,Math.floor(cell/4)*256,256,256,cx-w/2,cy-h/2,w,h);
}
function itemLive(){
  return mode==='play'&&RACE?.items&&!RACE.itemError&&!(G.slot in deadMap())?RACE.items:null;
}
function itemControls(active){
  ctlBox.classList.toggle('with-item',active);
  itemButton.hidden=!active;
  delete itemButton.dataset.icon;
  el('itemKeyHint').hidden=!active;
  if(active){itemSheet||=loadImage(itemSheetPath);itemIcon(itemButtonIcon,'empty');}
  if(!active){itemStatus.hidden=true;itemStatus.replaceChildren();}
  kApply();
}
function itemRead(key){
  try{const data=JSON.parse(sessionStorage.getItem('skyItemRound'));return data?.key===key?data:null;}catch(e){return null;}
}
function itemSave(s){
  try{sessionStorage.setItem('skyItemRound',JSON.stringify({
    key:s.key,boxes:[...s.boxes],held:s.held,used:s.used,out:s.out,seen:s.seen
  }))}catch(e){}
}
function itemCreate(key){
  const old=itemRead(key);
  return {key,boxes:new Set(old?.boxes),held:old?.held||'',used:old?.used||0,out:old?.out||null,
    seen:old?.seen||{},fx:{},lock:0,readyAt:0,featherJump:false,lastDeck:path[0],tempCloud:null,fullNote:0,hud:'',joinBaseline:raceNow()>RACE.start+1000};
}
function itemLastDeck(p){
  const it=itemLive();
  if(it&&p.type!=='itemCloud'){it.lastDeck=p;it.lastX=clamp(x,center(p,clock)-p.w/2+10,center(p,clock)+p.w/2-10);}
}
function itemRunning(it,id){return !!it&&it.fx[id]?.end>clock;}
function itemShield(it){return itemRunning(it,'sh')||itemRunning(it,'rk');}
function itemGravity(it){
  if(itemRunning(it,'rk'))return 0;
  return vy<=0&&(itemRunning(it,'fe')||itemRunning(it,'glide')) ? .45 : 1;
}
function itemJumpVelocity(it,speed,ground){
  if(!it)return speed;
  const shoes=it.fx.sp;
  if(ground&&itemRunning(it,'sp')&&shoes.charges>0){
    speed=Math.max(speed,665);
    if(--shoes.charges===0)delete it.fx.sp;
  }
  return it.fx.th?.start<=clock&&itemRunning(it,'th')?speed*.75:speed;
}
function itemExtraJump(it){return itemRunning(it,'fe')&&it.featherJump;}
function itemBox(p){return p.i>=2&&p.type!=='save'&&p.type!=='p601'&&(p.i%8===2||p.i%8===5);}
function itemBoxY(p){return deck(p,clock)+40;}
function itemCollect(it){
  for(const p of nearby){
    if(!itemBox(p)||it.boxes.has(p.i)||!exists(p,clock)||Math.abs(x-center(p,clock))>24||Math.abs(y+22-itemBoxY(p))>29)continue;
    if(it.held){
      if(clock>=it.fullNote){it.fullNote=clock+2.5;tell('道具滿了，先用掉');}
      return;
    }
    const ranks=places().filter(p=>!p.left&&!(p.k in finMap()));
    const index=ranks.findIndex(p=>p.k===G.slot);
    const odds=SKY_ITEM_ODDS[index<=0?'first':index===ranks.length-1?'last':'middle'];
    let roll=Math.random()*100;
    it.held=Object.keys(odds).find(k=>(roll-=odds[k])<0);
    it.boxes.add(p.i);itemSave(it);
    tell('拿到'+SKY_ITEM_NAMES[it.held]+'！');
    return;
  }
}
function itemActivate(){
  const it=itemLive();if(!it||!it.held||clock<it.readyAt)return false;
  const id=it.held;
  if(id==='th'||id==='fg'){
    const my=scoreOf(G.slot).m;
    const players=places().filter(p=>!p.left&&!(p.k in finMap()));
    const me=players.findIndex(p=>p.k===G.slot);
    const next=id==='th'&&players[me-1];
    const to=id==='th'?next?.k:players.some(p=>p.m>my)?'up':null;
    if(!to){tell('目前沒有在前面的同學');return false;}
    it.out={k:id,to,n:(it.out?.n||0)+1};
  }else{
    const seconds={rk:.8,sp:20,fe:6,sh:8,sf:15};
    it.fx[id]={start:clock,end:clock+seconds[id]};
    if(id==='rk'){standing=null;vy=500;queued=grace=0;delete it.fx.glide;}
    if(id==='sp')it.fx.sp.charges=3;
    if(id==='fe')it.featherJump=true;
  }
  it.used++;it.held='';it.readyAt=clock+1;itemSave(it);
  tell('使用'+SKY_ITEM_NAMES[id]+'！');
  return true;
}
function itemReceive(it){
  let changed=false;
  for(const k of aliveSlots()){
    if(k===G.slot)continue;
    const pos=G.pos[k],u=pos?.u;
    if(pos?.g!==RACE.g||!u||!Number.isSafeInteger(u.n)||u.n<1||u.n<=(it.seen[k]||0))continue;
    it.seen[k]=u.n;changed=true;
    const valid=u.k==='th'?u.to===G.slot:u.k==='fg'&&u.to==='up'&&scoreOf(G.slot).m>scoreOf(k).m;
    if(!valid||it.joinBaseline)continue;
    if(itemRunning(it,'sh')){tell('泡泡護盾擋住了'+SKY_ITEM_NAMES[u.k]);continue;}
    if(clock<it.lock)continue;
    const delay=u.k==='th'?1.2:0;
    it.fx[u.k]={start:clock+delay,end:clock+delay+3};
    it.lock=clock+6;
    const seat=seatsOf()[order().indexOf(k)];
    tell((seat?srSeatName(seat):'同學')+'對你放了'+SKY_ITEM_NAMES[u.k]);
  }
  if(it.joinBaseline&&aliveSlots().some(k=>k!==G.slot&&G.pos[k]?.g===RACE.g))it.joinBaseline=false;
  if(changed)itemSave(it);
}
function itemTick(it){
  itemReceive(it);
  if(itemRunning(it,'sh')){
    for(const id of ['th','fg'])if(itemRunning(it,id)){
      delete it.fx[id];tell('泡泡護盾擋住了'+SKY_ITEM_NAMES[id]);
    }
  }
  const rocket=it.fx.rk;
  if(rocket&&rocket.end<=clock){delete it.fx.rk;it.fx.glide={start:clock,end:clock+1.5};vy=Math.min(vy,100);}
  if(it.tempCloud&&it.tempCloud.until<=clock){
    if(standing===it.tempCloud){standing=null;grace=0;}
    it.tempCloud=null;
  }
}
function itemRespawn(it){
  if(!itemRunning(it,'sf')||!it.lastDeck)return false;
  delete it.fx.sf;
  let p=nearby.find(p=>p.i===it.lastDeck.i)||it.lastDeck;
  const at=Number.isFinite(it.lastX)?it.lastX:center(p,clock);
  if(!exists(p,clock)){
    p={x:at,y:deck(p,clock),w:100,type:'itemCloud',i:-1,born:null,until:clock+3};
    it.tempCloud=p;
  }
  standing=p;x=clamp(at,center(p,clock)-p.w/2+10,center(p,clock)+p.w/2-10);
  y=deck(p,clock);vx=vy=queued=grace=airTime=0;doubleReady=true;departY=y;
  camera=Math.max(0,y-look());cameraX=clamp(x-W/2,0,WORLD-W);
  cloudTrail.length=0;nextCloud=clock;
  tell('安全雲接住你了！');
  return true;
}
function itemEffect(it){
  for(const id of ['rk','sh','sp','fe','sf','th','fg']){
    if(itemRunning(it,id))return id==='th'&&clock<it.fx.th.start?'warn':id;
  }
  return itemRunning(it,'glide')?'fe':'';
}
function itemHUD(){
  const it=itemLive();
  if(!it){if(!itemStatus.hidden)itemStatus.hidden=true;return;}
  const heldId=it.held||'empty';
  if(itemButton.dataset.icon!==heldId){
    itemIcon(itemButtonIcon,heldId);
    itemButton.dataset.icon=heldId;
    itemButton.setAttribute('aria-label',it.held?'使用'+SKY_ITEM_NAMES[it.held]:'道具格目前是空的');
  }
  itemButton.dataset.full=String(!!it.held&&clock>=it.readyAt);
  const active=Object.entries(it.fx).filter(([,v])=>v.end>clock);
  const signature=active.map(([id,v])=>id+(id==='th'&&clock<v.start?'w':'')+(v.charges||'')).join(',');
  if(it.hud!==signature||itemStatus.hidden&&active.length){
    it.hud=signature;itemStatus.replaceChildren();
    for(const [id,v] of active){
      const display=id==='glide'?'fe':id==='th'&&clock<v.start?'warn':id;
      const icon=document.createElement('i'),ring=document.createElement('span');
      icon.className='itemIcon';itemIcon(icon,display);ring.dataset.timer=id;
      ring.title=SKY_ITEM_NAMES[id]||'羽毛慢落';ring.append(icon);
      if(v.charges){const count=document.createElement('b');count.textContent=v.charges;ring.append(count);}
      itemStatus.append(ring);
    }
    itemStatus.hidden=!active.length;
  }
  for(const ring of itemStatus.children){
    const v=it.fx[ring.dataset.timer];if(!v)continue;
    const warning=clock<v.start;
    ring.style.setProperty('--time',clamp(warning?(v.start-clock)/1.2:(v.end-clock)/(v.end-v.start),0,1));
  }
}
function itemDrawWorld(it){
  for(const p of nearby){
    const bx=center(p,clock),by=py(itemBoxY(p));
    if(!itemBox(p)||it.boxes.has(p.i)||!exists(p,clock)||bx<cameraX-32||bx>cameraX+W+32||by<-40||by>h+40)continue;
    itemSprite('box',bx,by+Math.sin(clock*3+p.i)*3,56);
  }
  const p=it.tempCloud;
  if(p)itemSprite('sf',p.x,py(p.y)+7,125,91);
}
function itemDrawPlayer(it){
  if(itemRunning(it,'rk'))itemSprite('rk',x,py(y)+19,48);
  if(itemRunning(it,'sh'))itemSprite('bubble',x,py(y)-29,99);
  if(it.fx.th?.start>clock)itemSprite('warn',x,py(y)-75,61);
}
function itemDrawScreen(it){
  if(!itemRunning(it,'fg'))return;
  ctx.save();ctx.globalAlpha=.6;ctx.translate(cameraX,0);
  const still=P?.gameReducedMotion?.();
  const drift=still?0:Math.sin(clock*1.8)*W*.10;
  const upper=Math.min(h*.47,Math.max(0,py(y)-84));
  if(upper>50){
    ctx.beginPath();ctx.rect(0,0,W,upper);ctx.clip();
    itemSprite('fog',W*.5+drift,upper*.52,W*1.42,upper*2.5);
  }
  ctx.restore();
}
