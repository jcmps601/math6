/* 601：換裝只在本機，房間資料和關卡座標不參與。 */
(() => {
  const platform=()=>{try{return parent.__learn601}catch{return null}};
  function active(){try{return platform()?.xmasOn?.()===true}catch{return false}}
  const files={
    'bk/bk-bg':'sky/aurora','sky/sky':'sky/aurora','sky/platforms':'sky/platforms','sky/items':'sky/items',
    'ps/ps-arena-meadow':'ps/meadow','ps/ps2-arena-gaps':'ps/gaps',
    'ps/ps-objects-rock':'ps/snowman','ps/ps-objects-bumper':'ps/bauble',
    'co/gem-front':'co/parcel','co/gem-turn':'co/parcel'
  };
  for(const color of 'pink orange yellow green teal blue purple junk'.split(' '))files['bk/bk-cell-'+color]='bk/'+color;
  for(let i=1;i<=4;i++)files['co/bg-'+i]='co/alpine';
  for(const world of ['meadow','forest','snow','sky'])for(const kind of ['platform','ground','fill'])files['co/'+world+'-'+kind]='co/'+kind;
  const url=key=>'img/'+key.replace('/','/xmas-v290-')+'.webp';
  const images=new Map(), changes=new Set();
  let season;
  function paint(im,src){
    const key=files[src.slice(4,-5)];
    if(!key){im.src=src;return}
    images.set(im,src);
    im.onerror=()=>{im.onerror=null;im.src=src};
    im.src=season?url(key):src;
  }
  function refresh(){
    const on=active();
    if(season===on)return;
    season=on;
    document.documentElement.classList.toggle('winter290',on);
    for(const [im,src] of images)paint(im,src);
    for(const cb of changes)cb(on);
  }
  function watch(cb){changes.add(cb);cb(season)}
  function carols(playing,context){
    const music=window.XMAS_CAROLS?.music({platform,playing,context});
    if(!music)return;
    watch(on=>{if(!on)music.stop()});
    if(!context){
      const sync=()=>active()&&playing()?music.start():music.stop();
      const observer=new MutationObserver(sync);
      for(const el of document.querySelectorAll('#game,#over'))observer.observe(el,{attributes:true,attributeFilter:['class']});
      watch(sync);
    }
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active())music.start()});
    return music;
  }
  refresh();
  addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);
  document.addEventListener('pointerdown',refresh,true);
  let timer;
  function nextDay(){
    clearTimeout(timer);refresh();
    if(!document.hidden)timer=setTimeout(nextDay,86400000-(Date.now()+28800000)%86400000+120);
  }
  document.addEventListener('visibilitychange',nextDay);
  nextDay();
  window.WINTER290={active,paint,watch,carols,refresh};
})();