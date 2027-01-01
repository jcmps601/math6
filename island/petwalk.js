import {E3} from './petmodels.js'

// Every outing is at most four edges, followed by the same edges in reverse.
// Work is bounded even if all four exits are blocked. No network clock ticks.
function floorAt(w,x,z,base){
  for(let j=Math.floor(base);j>=Math.floor(base)-2;j--){
    const type=w.get(x,j,z),d=IslandBlocks.list[type]
    if(!d)continue
    if(type===15||d.liquid||d.fence&&!d.toggle||d.nest)return null
    if(!d.solid&&!d.flip&&!/半磚|樓梯|轉角梯/.test(d.name)){
      if(!d.pass&&!d.toggle)return null
      continue
    }
    const c=w.raw(x,j,z),boxes=w.part(w.shape(c,x,j,z)).hit
    const h=j+Math.max(...boxes.map(b=>b[4]))/16
    if(Math.abs(h-base)>1||h>base+.51&&d.solid)return null
    return {x,z,h,steps:d.stair||d.name.includes('樓梯')?boxes:null,base:j}
  }
  return null
}
function clear(w,node,h,dx,dz,height=1){
  const {x,z}=node
  if(h<2.32&&h+height>1&&w.wet(x,z))return false
  for(let y=Math.floor(h);y<h+height;y++){
    if(w.flow.at(x,y,z))return false
    const c=w.raw(x,y,z)
    if(w.get(x,y,z)===15)return false
    for(const b of w.hits(x,y,z,c)){
      if(y+b[4]/16<=h||y+b[1]/16>=h+height)continue
      if(b[0]<14+2*dx&&b[3]>2+2*dx&&b[2]<14+2*dz&&b[5]>2+2*dz)return false
    }
  }
  return true
}
function edge(w,a,b,height){
  const dx=b.x-a.x,dz=b.z-a.z,h=Math.max(a.h,b.h)
  return clear(w,a,a.h,dx,dz,height)&&clear(w,b,b.h,-dx,-dz,height)&&
    (a.h===b.h||clear(w,a,h,dx,dz,height)&&clear(w,b,h,-dx,-dz,height))
}
export function outing(w,d,seed){
  const path=[{x:d.x,z:d.z,h:d.y+3/16}]
  const length=1+((seed>>>4)%4)
  path.wait=[]
  if(seed%7===0){path.watch=true;return path}
  for(let i=0;i<length;i++){
    const a=path[path.length-1]
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    let next
    for(let r=0;r<4;r++){
      const [dx,dz]=IslandBlocks.dirs[((seed>>>16)+r)&3],x=a.x+dx,z=a.z+dz
      if(path.some(p=>p.x===x&&p.z===z))continue
      const b=floorAt(w,x,z,i?a.h:d.y)
      if(b&&Math.abs(a.h-b.h)<=1&&edge(w,a,b,d.height)){next=b;break}
    }
    if(!next)break
    path.push(next)
  }
  for(let j=0,run=0;j<2*(path.length-1);j++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const stop=j===path.length-2||++run>=3||seed%3===0
    path.wait.push(stop?.68+(seed%125)/100:0)
    if(stop)run=0
  }
  return path
}
export function locate(w,d,path,t){
  const origin=path[0],n=path.length-1
  const home=()=>({x:d.x+.5,y:origin.h,z:d.z+.5,angle:d.rot*Math.PI/2,mode:'sleep'})
  if(path.watch&&t<7)return {...home(),mode:'idle',angle:d.rot*Math.PI/2+.26*Math.sin(t)}
  if(!n)return home()
  let elapsed=t,i=0
  for(;i<n*2;i++){
    const wait=path.wait?.[i]??.65
    if(elapsed<1.16+wait)break
    elapsed-=1.16+wait
  }
  if(i===2*n)return home()
  const back=i>=n,j=back?2*n-i-1:i
  const a=path[j],b=path[j+1]
  const start=a===origin?a:floorAt(w,a.x,a.z,a.h)
  const end=floorAt(w,b.x,b.z,a===origin?d.y:a.h)
  if(start?.h!==a.h||end?.h!==b.h||!edge(w,a,b,d.height))return null
  const u=Math.min(1,elapsed/1.16),f=back?1-u:u
  const dx=b.x-a.x,dz=b.z-a.z
  // A step starts when the leading edge reaches the riser.
  function height(q,t){
    if(Math.abs(t)>=.875)return -Infinity
    if(!q.steps)return q.h
    const x=8+16*t*dx,z=8+16*t*dz
    let top=0
    for(const box of q.steps)if(x+6>box[0]&&x-6<box[3]&&z+6>box[2]&&z-6<box[5])top=Math.max(top,box[4])
    return q.base+top/16
  }
  const y=Math.max(height(start,f),height(end,f-1))
  return {x:a.x+.5+dx*f,z:a.z+.5+dz*f,y,angle:Math.atan2(dx,dz)+(back?Math.PI:0),
    mode:u<1?'walk':i===n-1&&n>1&&path.wait?.[i]>1?'happy':'idle'}
}

// Bounded detour search only after an edit invalidates the current edge.
function detour(w,d,last){
  const queue=[[{x:d.x,z:d.z,h:d.y+.1875}]],seen=new Set()
  for(let i=0;i<queue.length&&i<48;i++){
    const route=queue[i],a=route[route.length-1]
    if(Math.hypot(a.x+.5-last.x,a.z+.5-last.z)<.72&&Math.abs(a.h-last.y)<=1){
      route.wait=Array(route.length*2).fill(0)
      return route
    }
    for(const [dx,dz] of IslandBlocks.dirs){
      const x=a.x+dx,z=a.z+dz,key=x*128+z
      if(seen.has(key)||Math.hypot(x-d.x,z-d.z)>4.1)continue
      const b=floorAt(w,x,z,i?a.h:d.y)
      if(!b||!edge(w,a,b,d.height))continue
      seen.add(key);queue.push([...route,b])
    }
  }
}
function recover(w,a,now){
  const {d,last}=a
  if(!a.rescue)a.rescue={start:now,from:last,route:detour(w,d,last)}
  const {start,from,route}=a.rescue,t=now-start
  const home={x:d.x+.5,y:d.y+.1875,z:d.z+.5,angle:d.rot*Math.PI/2,mode:'sleep'}
  if(!route){
    a.pet.fade=Math.min(1,Math.abs(t-.22)/.22)
    if(t>=.44)a.rescue=null
    return t<.22?from:home
  }
  const q=route[route.length-1]
  if(t<.33){
    const u=t/.33
    return {x:from.x+(q.x+.5-from.x)*u,z:from.z+(q.z+.5-from.z)*u,
      y:from.y+(q.h-from.y)*u+.2*Math.sin(Math.PI*u),mode:'walk',angle:from.angle}
  }
  const pos=locate(w,d,route,(route.length-1)*1.16+(t-.33)*2.2)
  if(!pos){a.rescue=null;return recover(w,a,now)}
  if(pos.mode==='sleep')a.rescue=null
  return pos
}
function turnTo(a,angle,dt){
  if(a.goal!==angle){
    a.startAngle=a.root.rotation.y
    const delta=angle-a.startAngle
    a.arc=Math.atan2(Math.sin(delta),Math.cos(delta))
    a.goal=angle;a.turnTime=a.started?0:.4
  }
  const u=Math.min(1,(a.turnTime+=dt)/.4)
  a.root.rotation.y=a.startAngle+a.arc*u*u*(3-2*u)
  return u===1
}
export function sizePet(pet,k){
  const height=[.82,1,1.26,1.46][k]
  const geo=pet.root.geometry
  geo.computeBoundingBox()
  const box=geo.boundingBox,s=height/box.max.y
  // Keep the full vertical silhouette, with a separate footprint for long species.
  pet.root.scale.set(Math.min(s,1.14/Math.max(box.max.x,-box.min.x)),s,
    Math.min(s,1.42/Math.max(box.max.z,-box.min.z)))
  return height
}

function constrain(w,a,pos){
  const limits=a.pet.limits
  limits.set(-200,-200,200,200)
  const x=Math.floor(pos.x),z=Math.floor(pos.z)
  for(const [dx,dz] of IslandBlocks.dirs){
    for(let j=Math.floor(pos.y);j<pos.y+a.d.height;j++){
      const type=w.get(x+dx,j,z+dz),def=IslandBlocks.list[type]
      if(!def||def.pass||def.toggle&&w.read(x+dx,j,z+dz).state)continue
      if(dx<0)limits.x=x
      if(dz<0)limits.y=z
      if(dx>0)limits.z=x+1
      if(dz>0)limits.w=z+1
      break
    }
  }
}

export function createWalkers(scene,w){
  const live=new Map(),view=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),1)
  let cursor=0,letters
  function showZ(a,time){
    if(!letters){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=96
      const g=canvas.getContext('2d')
      for(const [x,y,n] of [[12,57,26],[44,11,38]]){
        g.beginPath();g.moveTo(x,y);g.lineTo(x+n,y);g.lineTo(x,y+n*.9);g.lineTo(x+n,y+n*.9)
        g.lineJoin=g.lineCap='round'
        g.lineWidth=13;g.strokeStyle='#42457e';g.stroke()
        g.lineWidth=7;g.strokeStyle='#ffffff';g.stroke()
      }
      letters=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthWrite:false})
    }
    if(!a.z){a.z=new T.Sprite(letters);a.z.scale.setScalar(.41);scene.add(a.z)}
    a.z.visible=true
    a.z.position.copy(a.root.position);a.z.position.y+=a.height*.57+.22+.04*Math.sin(time*2)
  }
  // Beyond 18 blocks replace the rig with one two-triangle cutout.
  function distant(a){
    if(!a.icon){
      const [id,k]=a.d.ids[0]
      const map=new T.TextureLoader().load('img/pet/'+id+'-'+k+'.webp')
      map.colorSpace=T.SRGBColorSpace
      const icon=new T.Sprite(new T.SpriteMaterial({map,alphaTest:.4,transparent:false}))
      icon.center.set(.5,0);icon.scale.setScalar(.77)
      icon.position.set(a.d.x+.5,a.d.y+.1875,a.d.z+.5)
      scene.add(icon);a.icon=icon
    }
    a.icon.visible=!!a.icon.material.map.image
    return a.icon.visible
  }
  function sync(entries){
    const keep=new Set()
    for(const [i,d] of entries){
      const [sp,k,,color]=d.ids[0],key=[i,d.stamp,sp,k,color].join('/')
      keep.add(key)
      if(live.has(key))continue
      const pet=E3.create(sp,k,color),root=pet.root
      const height=sizePet(pet,k)
      root.visible=false;scene.add(root)
      live.set(key,{pet,root,sp,height,scaleY:root.scale.y,d:{...d,height:height*1.06+(sp==='whale'?.17:0),rot:w.read(d.x,d.y,d.z).rot},seed:Math.imul(+i+1,2654435761)>>>0})
    }
    for(const [key,a] of live)if(!keep.has(key)){
      if(a.icon){scene.remove(a.icon);a.icon.material.map.dispose();a.icon.material.dispose()}
      if(a.z)scene.remove(a.z)
      a.pet.dispose();live.delete(key)
    }
  }
  function tick(camera,now=islandNight.now()){
    if(document.hidden||!live.size)return
    const seconds=now/1000,night=islandNight.sleep
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    let index=0
    cursor=(cursor+1)%live.size
    for(const a of live.values()){
      const {pet,root,d,seed,sp}=a,turn=index++===cursor
      sphere.center.set(d.x+.5,d.y+.5,d.z+.5)
      if(a.icon)a.icon.visible=false
      if(a.z)a.z.visible=false
      pet.fade=1
      const dist=camera.position.distanceTo(sphere.center)
      // Freeze outside the camera frustum.
      if(a.started&&dist<18){sphere.center.copy(root.position);sphere.center.y+=.4}
      sphere.radius=1
      if(!view.intersectsSphere(sphere)){root.visible=false;continue}
      const period=night?112:29,clock=seconds+seed%period,t=clock%period,cycle=Math.floor(clock/period)
      const low=!clear(w,d,d.y+.1875,0,0,d.height)
      if(low||dist>=18){a.path=null;a.rescue=null}
      if(turn&&!low&&dist<18&&(cycle!==a.cycle||!a.path)&&!a.rescue){
        a.path=outing(w,d,seed^Math.imul(cycle,2654435761));a.cycle=cycle
      }
      let pos=a.path&&cycle===a.cycle?locate(w,d,a.path,t):null
      if(!low&&dist<18&&a.last&&(a.rescue||!pos&&a.path&&cycle===a.cycle)){
        a.path=null;a.cycle=cycle
        pos=recover(w,a,seconds)
        if(!a.rescue)a.path=[{x:d.x,z:d.z,h:d.y+.1875}]
      }
      if(!pos)pos={x:d.x+.5,y:d.y+.1875,z:d.z+.5,mode:'sleep',angle:d.rot*Math.PI/2}
      root.visible=w.get(d.x,d.y,d.z)===247
      if(!root.visible)continue
      if(dist>=18&&distant(a)){root.visible=false;a.started=false;continue}
      const time=seconds%3600+seed%17
      const facing=turnTo(a,pos.angle,Math.min(.08,seconds-(a.time||seconds)))
      const fadeStep=Math.min(.085,Math.max(0,seconds-(a.time??seconds))*4.4)
      a.time=seconds;a.last=pos
      const sleep=pos.mode==='sleep'&&(facing||low)
      root.scale.y=a.scaleY*(low?Math.min(1,.97/a.height):1)
      root.position.set(pos.x,pos.y+(sp==='whale'&&!sleep?.095+.035*Math.sin(time*2):0),pos.z)
      a.started=true
      pet.pose(sleep?'sleep':pos.mode==='sleep'?'idle':pos.mode,time,dist)
      constrain(w,a,pos)
      const center=sphere.center.copy(root.position)
      center.y+=a.height*.5
      const distance=center.distanceTo(camera.position)
      let opacity=.05+.95*T.MathUtils.smoothstep(distance,.5,1.5)
      for(const actor of scene.children){
        if(!actor.userData.islandActor||!actor.visible)continue
        const dx=center.x-actor.position.x,dz=center.z-actor.position.z
        if(dx*dx+dz*dz<1.44&&Math.abs(center.y-actor.position.y-.85)<1.5)
          opacity=Math.min(opacity,.4)
      }
      const previous=a.opacity??opacity
      a.opacity=previous+Math.max(-fadeStep,Math.min(fadeStep,opacity-previous))
      pet.fade*=a.opacity
      if(sleep&&!low&&dist<18)showZ(a,time)
    }
  }
  function hit(ray,limit){
    let result
    for(const {root,d} of live.values())if(root.visible){
      const h=ray.intersectObject(root,false)[0]
      if(h&&h.distance<limit&&h.point.distanceTo(p)<=8){result=d;limit=h.distance}
    }
    return result
  }
  return {sync,tick,hit,dispose(){sync([]);letters?.map.dispose();letters?.dispose()}}
}
