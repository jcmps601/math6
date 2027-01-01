// Only the platform's explicit local entry uses the standalone world.
(()=>{
  if(new URLSearchParams(location.search).get('solo')!=='1'||parent===window)return;
  const owner=parent.__learn601?.soloIsland415(window);
  const store=window.localStorage;
  const key=k=>{
    if(!owner||parent.__learn601?.soloIsland415(window)!==owner)throw Error('island session ended');
    // 作品、穿搭與背包分開，操作、音效及視角沿用裝置設定。
    if(!/^(?:island-trial401(?:-recent|-time|-lamps)?$|island-(?:belt|fitting|seen)-)/.test(k))return k;
    return 'learn601_localIsland_'+owner+'_'+k
  };
  Object.defineProperty(window,'localStorage',{value:{
    getItem:k=>store.getItem(key(k)),
    setItem:(k,v)=>store.setItem(key(k),v),
    removeItem:k=>store.removeItem(key(k))
  }});
  window.classIsland=()=>null;
  // Keep local students out of the standalone invitation lobby.
  const update=()=>{
    for(const b of document.querySelectorAll('button')){
      if(b.textContent.trim()==='一起玩'){
        b.disabled=true;b.textContent='一起玩要有網路，請回平台選「跟同學玩」'
      }
    }
  };
  new MutationObserver(update).observe(document.documentElement,{subtree:true,childList:true});
  document.addEventListener('click',e=>{
    if(e.target.closest('button')?.textContent.trim()==='一起玩')e.stopImmediatePropagation()
  },true)
})();
