/* v282 seasonal UI. The host supplies display state only. */
(function (root) {
  'use strict';
  const doc = root.document;
  const scope = doc.documentElement.dataset.xmpScope || 'learn';
  const ui = 'img/ui/';
  const iconMap = Object.freeze({
    'subj-math':'xmas-subj-math','subj-zh':'xmas-subj-zh','subj-en':'xmas-subj-en',
    'subj-sci':'xmas-subj-sci','subj-soc':'xmas-subj-soc','nav-wb':'xmas-nav-wb',
    'wk-chest':'xmas-wk-chest','wk-chest-open':'xmas-wk-chest-open','wk-badge':'xmas-wk-badge',
    'ic-sync-done':'xmas-ic-sync-done','ic-sync-pending':'xmas-ic-sync-pending',
    'ic-sync-fail':'xmas-ic-sync-fail','st-offline':'xmas-st-offline',
    'nav-fs':'xmas-nav-fs','ic-fullscreen-exit':'xmas-ic-fullscreen-exit',
    'ic-lock-closed':'xmas-ic-lock-closed','nav-out':'xmas-nav-out',
    'nav-snd':'xmas-more-settings','ic-sound-off':'xmas-ic-sound-off','ic-energy-bolt':'xmas-ic-energy-bolt',
    'st-perfect':'xmas-st-perfect','st-done':'xmas-st-done',
    ...Object.fromEntries(Array.from({length:8},(_,i)=>['boss-b'+i,'xmas-boss-b'+i]))
  });
  const copy = Object.freeze({
    cheer:['聖誕節快到了，先練 10 題暖暖身吧！','每天練一點，聖誕樹就會更亮喔！','錯了沒關係，看提示和解說就會懂','今天的你，像樹頂的星星一樣亮！','期末考加油！聖誕老人也在幫你打氣','完成今日任務，就能打開聖誕禮物盒喔！'],
    done:['太厲害了，任務完成！快去打開禮物盒吧！','聖誕樹又因為你更亮了一點','繼續練，還能拿更多遊戲券','記得去錯題本複習，把錯題變成禮物'],
    praise:['答對了！','叮叮噹，答對了！','太棒了！','好厲害！','完全正確！','像星星一樣閃亮！'],
    result:['滿分！聖誕老人要送你一顆星星！','太棒了！你的聖誕禮物袋又更滿了！','完成了！再練一次，聖誕樹會更亮！','完成了！看看解說，下一回一定更好！'],
    login:'點自己的座號，一起來過聖誕節！', loading:'雪橇送貨中…',
    synced:'進度已經裝進聖誕襪了', pending:'雪橇正在送進度…', offline:'暴風雪來了，進度先存在這台',
    secret:'發現聖誕驚喜！', weekly:'本週聖誕禮物', helper:'聖誕小幫手來囉！',
    pet:['外面下雪了，我們待在家裡練習好不好？','我想要一頂聖誕帽……聽說聖誕樹上有喔！','聖誕老人會不會也送我點心呢？','今天的我，是不是很有聖誕氣氛？','你練習的時候，我在幫你看著聖誕樹！','叮叮噹～叮叮噹～我學會唱聖誕歌了！'],
    empty:'錯題本空空的，像剛下過雪一樣乾淨！'
  });
  const selectors = {
    learn:'.pmod>.pmc,.lkbox,.gbox,.aq-modal>.aq-dialog,.xm-modal>article,#end>.box,dialog,[role="dialog"]:not(.pmod):not(.aq-modal):not(.xm-modal)',
    fish:'[role="dialog"].overlaybox,#pauseVeil>.overlaybox',
    game:'#prep>.pcard,#result>.rcard,#tkMsg>.bx,dialog,[role="dialog"]'
  };
  const particles = ['snow-1','snow-2','snow-3','ball-red','ball-gold','ball-green','gift','star'];
  const cache = new Map(), tracked = new Set(), original = new WeakMap(), blocked = new WeakMap();
  let on=false, motion=false, awaiting=false, observed=false;
  const stylesheet = () => getComputedStyle(doc.documentElement).getPropertyValue('--xmp-ready').trim()==='1';
  const uri = name => ui+name+'.webp';
  const bg = src => 'url("'+src+'")';
  const pick = list => list[Math.floor(Math.random()*list.length)];
  function prepare(name) {
    if(!name)return null;
    let record=cache.get(name);
    if(!record){
      record={ready:false,bad:false};
      cache.set(name,record);
      const image=new Image();
      image.onload=()=>{
        record.ready=image.naturalWidth>0;
        if(record.ready){
          const cssNames={ 'xmas-modal-garland':'garland','xmas-modal-snowcap':'snowcap','xmas-modal-bow':'bow','xmas-modal-paper':'paper','xmas-prop-wreath-corner':'corner','xmas-egg-plaque':'plaque','xmas-bubble-holly':'holly','xmas-result-fish':'fish-result','xmas-result-game':'game-result','xmas-am-sunrise':'sun' };
          if(cssNames[name])doc.documentElement.style.setProperty('--xmp-'+cssNames[name],bg(uri(name)));
          if(name==='xmas-result-'+scope)doc.body?.classList.add('xmp-result-art');
          if(name==='xmas-am-sunrise')doc.body?.classList.add('xmp-sun-ready');
          if(name==='xmas-loading-sleigh-1')doc.body?.classList.add('xmp-sleigh-ready');
          if(/^xmas-loading-sleigh-[1-4]$/.test(name))doc.documentElement.style.setProperty('--xmp-sleigh-'+name.slice(-1),bg(uri(name)));
        }
        if(on)queueRefresh();
      };
      image.onerror=()=>{record.bad=true};
      image.src=uri(name);
    }
    return record.ready&&!record.bad?uri(name):null;
  }
  function iconFor(name, target) {
    if(!on)return null;
    if(target==='backpack')return prepare('xmas-more-backpack');
    return prepare(iconMap[name]);
  }
  function displayImage(img) {
    if(scope!=='learn'||!on||img.tagName!=='IMG')return;
    const src=img.getAttribute('src')||'';
    const old=original.get(img);
    if(old&&src===old.alt)return;
    if(old)tracked.delete(img);
    const m=src.match(/^img\/ui\/([\w-]+)\.webp$/);
    const role=img.dataset.xmpRole;
    const name=img.dataset.xmpImage || (role==='backpack'?'xmas-more-backpack':
      role==='reward'?'xmas-more-rewards':role==='news'?'xmas-more-news':m?iconMap[m[1]]:null);
    if(!name||blocked.get(img)===name)return;
    if(!inView.has(img)){seen.observe(img);return}
    const alt=prepare(name);
    if(alt&&alt!==src){
      original.set(img,{src,alt,name});
      tracked.add(img);
      img.src=alt;
    }
  }
  function applyCopy(el) {
    if(el.dataset.xmpKey){
      let next=copy[el.dataset.xmpKey];
      if(Array.isArray(next))next=next[Number(el.dataset.xmpIndex)||0];
      const value=on&&next?next:el.dataset.xmpDefault;
      if(value!==undefined&&el.textContent!==value)el.textContent=value;
    }
  }
  function textNode(el,key,fallback,index) {
    if(!el)return;
    el.dataset.xmpKey=key;el.dataset.xmpDefault=fallback;
    if(index!=null)el.dataset.xmpIndex=index;
    applyCopy(el);
  }
  function setArt(node) {
    if(!node.matches(selectors[scope]||selectors.learn))return;
    if(node.closest('#setup,.pmod.evo,.pmod.hatch,.pmod.eggh'))return;
    if(node.dataset.xmpFramed)return;
    node.dataset.xmpFramed='1';
    const deco=doc.createElement('div');
    deco.className='xmp-frame';
    deco.setAttribute('aria-hidden','true');
    node.prepend(deco);
  }
  function elements(rootNode,sel,visit){
    if(rootNode.matches?.(sel))visit(rootNode);
    for(const node of rootNode.querySelectorAll?.(sel)||[])visit(node);
  }
  const inView=new WeakSet();
  const seen=new IntersectionObserver(entries=>{
    for(const {target:n,isIntersecting} of entries)if(isIntersecting&&on){
      seen.unobserve(n);
      inView.add(n);
      if(n.matches('img'))displayImage(n);
      if(n.matches('.xmp-frame'))for(const k of ['modal-garland','modal-snowcap','modal-bow','modal-paper','prop-wreath-corner'])prepare('xmas-'+k);
      if(n.matches('.xmp-plaque'))prepare('xmas-egg-plaque');
      if(n.matches('.xmp-sun'))prepare('xmas-am-sunrise');
      if(n.matches('.bubble'))prepare('xmas-bubble-holly');
      if(n.matches('#vload'))for(let i=1;i<=4;i++)prepare('xmas-loading-sleigh-'+i);
    }
  });
  function refresh(rootNode=doc) {
    if(!on)return;
    elements(rootNode,selectors[scope]||selectors.learn,setArt);
    elements(rootNode,'.xmp-frame,.xmp-plaque,.xmp-sun,.bubble,#vload',n=>{if(!inView.has(n))seen.observe(n)});
    if(scope==='learn'){
      elements(rootNode,'img.ico,img.wkmi,img[data-xmp-image],#endm,#xmp-end-owl',displayImage);
      elements(rootNode,'[data-xmp-key]',applyCopy);
    }
  }
  function queueRefresh(){
    if(awaiting)return;
    awaiting=true;
    queueMicrotask(()=>{awaiting=false;refresh();for(const img of tracked)if(!img.isConnected)tracked.delete(img)});
  }
  const observer=new MutationObserver(records=>{
    if(!on)return;
    if(records.length>10){queueRefresh();return}
    for(const rec of records){
      if(rec.type==='attributes'){displayImage(rec.target);continue}
      for(const n of rec.addedNodes)if(n.nodeType===1&&n.isConnected)refresh(n);
      if(rec.removedNodes.length)for(const img of tracked)if(!img.isConnected)tracked.delete(img);
    }
  });
  doc.addEventListener('error',e=>{
    const img=e.target, old=original.get(img);
    if(!old||img.getAttribute('src')!==old.alt)return;
    blocked.set(img,old.name);
    tracked.delete(img);original.delete(img);
    img.src=old.src;
  },true);
  function sync(active,allowMotion=false) {
    if(!doc.body)return;
    const enabled=!!active&&(on||stylesheet());
    const changed=on!==enabled;
    on=enabled;motion=!!allowMotion;
    doc.body.classList.toggle('xmp-season',on);
    doc.body.classList.toggle('xmp-motion',on&&motion);
    if(on){
      if(!observed){
        observer.observe(doc.body,{childList:true,subtree:true,attributes:scope==='learn',attributeFilter:scope==='learn'?['src']:undefined});
        observed=true;
      }
      if(changed){
        if(scope!=='learn')prepare('xmas-result-'+scope);
        refresh();
      }
    } else if(changed){
      observer.disconnect();seen.disconnect();observed=false;
      for(const img of tracked){
        const old=original.get(img);
        if(old&&img.getAttribute('src')===old.alt)img.src=old.src;
        original.delete(img);
      }
      tracked.clear();
      if(scope==='learn')elements(doc,'[data-xmp-key]',applyCopy);
      for(const n of doc.querySelectorAll('[data-xmp-framed]')){
        n.querySelector(':scope > .xmp-frame')?.remove();
        delete n.dataset.xmpFramed;
      }
    }
  }
  function parentSync(active,animate){
    sync(active,animate);
    const frame=doc.getElementById('vframe');
    if(!frame?.contentWindow)return;
    frame.contentWindow.postMessage({type:'601-xmas-state',active:on,motion},root.location.origin);
  }
  function receive(e){
    if(e.origin!==root.location.origin)return;
    if(scope==='learn'){
      const f=doc.getElementById('vframe');
      if(e.data?.type==='601-xmas-state-request'&&e.source===f?.contentWindow){
        parentSync(on,motion);
      }
    } else if(e.source===root.parent&&e.data?.type==='601-xmas-state'){
      sync(e.data.active,e.data.motion);
    }
  }
  root.addEventListener('message',receive);
  if(scope!=='learn'&&root.parent!==root)doc.addEventListener('DOMContentLoaded',()=>{
    root.parent.postMessage({type:'601-xmas-state-request'},root.location.origin);
  },{once:true});
  function particle(el,kind,i) {
    if(!on||!motion)return false;
    const id=kind==='burst'?i%2?'xmas-confetti-star':'xmas-confetti-snow-1':'xmas-confetti-'+particles[i%particles.length];
    const src=prepare(id);
    if(!src)return false;
    el.classList.add('xm-festive-particle');el.style.backgroundImage=bg(src);el.style.setProperty('--xm-particle',id);
    return true;
  }
  function iconSource(name,element) {
    const src=iconFor(name);
    if(src&&element)displayImage(element);
    return src||uri(name);
  }
  root.XMAS_ICO=iconMap;
  root.XMAS_POLISH={copy,textNode,prepare,sync,parentSync,particle,iconSource,markIcon:(n)=>on&&iconMap[n]?' data-xmp-image="'+iconMap[n]+'"':'',active:()=>on, text:(key,fallback)=>on?copy[key]||fallback:fallback,
    choice:(key,fallback)=>on&&Array.isArray(copy[key])?pick(copy[key]):fallback,
    petLine:()=>on&&Math.random()<.5?pick(copy.pet):null};
})(window);
