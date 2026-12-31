'use strict';
// Sources live in the world. This index and all derived surfaces are disposable.
function createFlow({index,coords,inside,raw,wet,dirs}){
  const sources=new Map(),cells=new Map(),paths=new Map(),overlap=new Map();
  const counts=[0,0,0],pending=new Set(),changed=new Set();
  let resetId=0,animate=false;
  // Arrival times are transient. Re-entry starts with the settled map.
  const arrival=new Map();
  const delay=c=>Math.min(25,c.t)*(c.k===1?62:145);
  function settle(){if(!animate){flush();arrival.clear();animate=true}}
  function reached(i){
    if(!arrival.has(i))return true;
    if(Date.now()<arrival.get(i))return false;
    arrival.delete(i);return true;
  }
  const sea=(x,y,z)=>y>=1&&y<=2&&wet(x,z);
  const issue=(x,y,z,k)=>sea(x,y,z)?'sea':counts[k]>=(k===1?64:32)?(k===1?'waterFull':'lavaFull'):'';
  function edit(i,kind){
    const old=sources.get(i);
    if(old){counts[old]--;sources.delete(i)}
    if(kind){counts[kind]++;sources.set(i,kind)}
    if(paths.size||kind)pending.add(i);
  }
  function clear(){
    arrival.clear();animate=false;
    sources.clear();counts.fill(0);pending.clear();changed.clear();cells.clear();paths.clear();overlap.clear();resetId++;
  }
  // A source watches only the cells tested by its own bounded flood. Overlap
  // never joins two lakes into a single rebuild. Water has fixed precedence,
  // then lava stops at its first wet face, so edit order is irrelevant.
  function flood(root,k){
    const watch=new Set(),fill=new Map(),queue=[],limit=k===1?256:128;
    function visit(x,y,z,d,t,dx,dz){
      if(!inside(x,y,z)||sea(x,y,z))return;
      const i=index(x,y,z);
      watch.add(i);
      if(i!==root&&(raw(x,y,z)||k===2&&cells.get(i)?.k===1))return;
      const prev=fill.get(i);
      if(prev?prev.d<=d:fill.size>=limit)return;
      const c={x,y,z,k,d,t,dx,dz,root,i,h:.92-d*(k===1?.108:.23)};
      fill.set(i,c);queue.push(c);
    }
    function water(x,y,z){
      if(!inside(x,y,z))return false;
      const i=index(x,y,z);watch.add(i);
      return cells.get(i)?.k===1;
    }
    const start=coords(root);
    visit(start.x,start.y,start.z,0,0,0,0);
    for(let j=0;j<queue.length;j++){
      const c=queue[j],{x,y,z,d,t,i}=c;
      if(fill.get(i)!==c)continue;
      if(k===2&&(water(x,y-1,z)||water(x,y+1,z)||water(x-1,y,z)||water(x+1,y,z)||water(x,y,z-1)||water(x,y,z+1))){
        c.k=3;c.h=1;continue;
      }
      if(sea(x,y-1,z))continue;
      if(inside(x,y-1,z))watch.add(index(x,y-1,z));
      if(inside(x,y-1,z)&&!raw(x,y-1,z)){
        visit(x,y-1,z,0,t+1,0,0);
      }else if(d<(k===1?7:3)){
        for(const [a,b] of dirs)visit(x+a,y,z+b,d+1,t+1,a,b);
      }
    }
    return {watch,fill,k};
  }
  function better(a,b){
    return !b||a.k===1&&b.k!==1||(a.k===b.k&&(a.d<b.d||a.d===b.d&&(a.t<b.t||a.t===b.t&&a.root<b.root)));
  }
  function rebuild(root,k,wetChanges){
    const prev=paths.get(root),next=sources.get(root)===k?flood(root,k):null;
    if(next)paths.set(root,next);else paths.delete(root);
    const touched=new Set();
    if(prev)for(const i of prev.fill.keys()){
      overlap.get(i).delete(root);touched.add(i);
    }
    if(next)for(const [i,c] of next.fill){
      if(!overlap.has(i))overlap.set(i,new Map());
      overlap.get(i).set(root,c);touched.add(i);
    }
    for(const i of touched){
      const candidates=overlap.get(i),before=cells.get(i);
      let best;
      for(const c of candidates.values())if(better(c,best))best=c;
      if(!best||before&&before.k!==best.k)arrival.delete(i);
      if(animate&&!before&&best&&best.t&&best.k!==3)arrival.set(i,Date.now()+delay(best));
      if(best)cells.set(i,best);
      else{cells.delete(i);overlap.delete(i)}
      if((before?.k===1)!==(best?.k===1))wetChanges.add(i);
      if(before?.root!==best?.root||before?.k!==best?.k||before?.h!==best?.h||
        before?.dx!==best?.dx||before?.dz!==best?.dz)changed.add(i);
    }
  }
  function flush(){
    if(!pending.size)return;
    const wetChanges=new Set(),dirty=new Set(pending);
    for(const [root,path] of paths){
      for(const i of pending)if(path.watch.has(i)){dirty.add(root);break}
    }
    // Remove changed source kinds before installing their replacements.
    for(const i of dirty){
      const k=paths.get(i)?.k;
      if(k&&sources.get(i)!==k)rebuild(i,k,wetChanges);
    }
    for(const i of dirty)if(sources.get(i)===1)rebuild(i,1,wetChanges);
    for(const [root,path] of paths)if(path.k===2){
      for(const i of path.watch)if(wetChanges.has(i)){dirty.add(root);break}
    }
    for(const i of dirty)if(sources.get(i)===2)rebuild(i,2,wetChanges);
    pending.clear();
  }
  function at(x,y,z){
    flush();
    return inside(x,y,z)?cells.get(index(x,y,z)):undefined;
  }
  function touch(x,y,z,kind,r=.339,height=1.77,live=false){
    if(!counts[kind])return;
    for(let a=Math.floor(x-r);a<=x+r;a++)for(let b=Math.floor(z-r);b<=z+r;b++)
      for(let h=Math.floor(y);h<y+height;h++){
        const c=at(a,h,b);
        if(c?.k===kind&&y<h+c.h&&(!live||reached(c.i)))return c;
      }
  }
  return {settle,delay,sources,cells,changed,counts,clear,edit,flush,at,issue,touch,get resetId(){return resetId}};
}
if(typeof module!=='undefined')module.exports=createFlow;
