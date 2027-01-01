'use strict'
function islandCollection(scene){
  // LK_TIER palette. Geometry and artwork are shared across matching displays.
  const colors=['#74c0fc','#b197fc','#f783ac','#f59f00','#7243bf','#921632']
  const fallback='img/ui/rw-star.webp',plane=new T.PlaneGeometry(1,1),box=new T.BoxGeometry(1,1,1)
  const materials=new Map(),icons=new Map(),models=new Map(),titles=new Map()
  // Regroup only when the server changes the display table, never per frame.
  const batches=[]
  function clearBatches(){
    for(const mesh of batches){scene.remove(mesh);mesh.dispose()}
    batches.length=0
  }
  function batch(){
    clearBatches()
    const byMaterial=new Map()
    for(const group of models.values()){
      group.updateMatrixWorld()
      for(const part of group.children){
        if(!byMaterial.has(part.material))byMaterial.set(part.material,[])
        byMaterial.get(part.material).push(part)
      }
    }
    for(const [mat,parts] of byMaterial){
      const mesh=new T.InstancedMesh(parts[0].geometry,mat,parts.length)
      parts.forEach((part,i)=>mesh.setMatrixAt(i,part.matrixWorld))
      batches.push(mesh);scene.add(mesh)
    }
  }
  let rows,school,active,fishing=false,aquarium,generation=0
  const fishes=new Map(),targets=new Map()
  // Terrain has no opaque fish cubes. Raycast their cell boxes separately,
  // keeping world-axis normals for placement against any rotated side.
  const targetMaterial=new T.MeshBasicMaterial({side:T.DoubleSide})
  function target(i,d){
    targets.delete(i)
    if(!d)return
    const e=world.read(d.x,d.y,d.z)
    if(!list[e.type]?.fish)return
    const group=[]
    for(const [dx,dy,dz] of IslandBlocks.variants[IslandBlocks.codeOf(list[e.type],e.rot)].offsets){
      const cell={x:e.x+dx,y:e.y+dy,z:e.z+dz}
      const [x,y,z,X,Y,Z]=world.part(world.raw(cell.x,cell.y,cell.z)).model[0]
      const mesh=new T.Mesh(box,targetMaterial)
      mesh.scale.set((X-x)/16,(Y-y)/16,(Z-z)/16)
      mesh.position.set(cell.x+(x+X)/32,cell.y+(y+Y)/32,cell.z+(z+Z)/32)
      mesh.position.add(new T.Vector3(...world.shift(e)))
      mesh.userData.cell=cell
      mesh.updateMatrixWorld();group.push(mesh)
    }
    targets.set(i,group)
  }
  function pick(ray,hit){
    for(const group of targets.values()){
      const candidate=ray.intersectObjects(group,false)[0]
      if(candidate&&(!hit||candidate.distance<hit.distance))hit=candidate
    }
    return hit
  }
  function catalogFish(){
    const data=school.fish?.()||{},trial=school.trial(),caught=data.best||{}
    const season=data.season||Object.keys(caught).some(id=>id.startsWith('w-xmas-')&&caught[id]>0)
    fishes.clear()
    for(const [id,f] of IslandBlocks.fish){
      const limited=f.category==='限定',best=caught[id]
      const cm=Number.isInteger(best)&&best>=f.min&&best<=f.max?best:trial?f.max:null
      const earned=trial||!!cm||data.opened?.includes(id)
      const hidden=!earned&&(limited||f.tier===4)
      const icon=limited&&hidden?'img/fish/xmas-fish-'+id.slice(7)+'-shadow.webp':hidden?'img/look/ach-egg-lock.webp':(limited?'img/fish/xmas-fish-'+id.slice(7):f.min?'img/fish/wild-'+id:'img/aqua/fish-'+id)+'.webp'
      const rank=limited?'限定・稀有':f.tier===4&&!f.min?'隱藏':['普通','稀有','史詩','傳說','神話'][f.tier]
      fishes.set(id,{id,icon,cm,rank,earned,hidden,category:f.category,tier:f.tier,
        skip:limited&&!season&&!earned,name:hidden?'未知的魚':f.name})
    }
  }
  // Only request the renderer after joining a room that actually has fish furniture.
  async function rebuildFish(){
    const version=++generation
    const entries=[]
    if(fishing)for(const d of Object.values(rows)){
      const {x,y,z}=d,{type,rot}=world.read(x,y,z),def=list[type]
      if(def?.fish)entries.push({...d,offset:world.shift(world.read(x,y,z)),rot,def,label:owner(d)+(trial(d)?' 試放':'')})
    }
    if(!entries.length){aquarium?.dispose();aquarium=null;return}
    try{
      const {createAquarium}=await import('./aquarium.js')
      if(version!==generation)return
      const next=await createAquarium(scene,entries,new Map(fishes),world)
      if(version!==generation){next.dispose();return}
      aquarium?.dispose();aquarium=next
    }catch(err){if(version===generation){console.error(err);say('魚缸載入失敗，請重新進島。')}}
  }
  let pets=false,walkers,revision=0
  const showing=()=>!preference('hidePets')
  const isNest=d=>list[world.get(d.x,d.y,d.z)]?.nest
  async function rebuildPets(){
    const ticket=++revision
    const entries=pets&&showing()?Object.entries(rows).filter(([,d])=>isNest(d)&&d.ids[0]):[]
    if(!entries.length){walkers?.dispose();walkers=null;return}
    try{
      const {createWalkers}=await import('./petwalk.js')
      if(ticket!==revision)return
      if(!walkers)walkers=createWalkers(scene,world)
      walkers.sync(entries)
    }catch(err){
      if(ticket===revision){console.error(err);say('寵物載入失敗，請重新進島。')}
    }
  }
  function catalogPets(){
    const owned=new Map()
    for(const [id,k,n,x] of school.pets?.()||[]){
      const spec=IslandBlocks.pets.get(id)
      if(spec)owned.set(id,[id,Math.min(k,spec.forms.length-1),IslandBlocks.petNames[n]?n:null,x>=0&&x<=4?x:0])
    }
    if(school.trial())for(const [id,s] of IslandBlocks.pets)if(!owned.has(id))owned.set(id,[id,s.forms.length-1,null,0])
    return owned
  }
  function refreshPets(only){
    if(!pets||school.readonly()||room.visiting)return
    const owned=catalogPets()
    for(const [i,d] of Object.entries(rows)){
      if(only!=null&&+i!==only||d.seat!==school.seat()||!isNest(d)||!d.ids[0])continue
      const old=d.ids[0],v=owned.get(old[0])
      if(!v)continue
      v[1]=Math.max(old[1],v[1])
      if(v.some((x,j)=>x!==old[j])){
        const update=[+i,d.stamp,[v]]
        if(only==null)room.grow(update)
        else room.display(update)
      }
      if(only!=null)return v
    }
  }
  function petPanel(i,d,mine,choose=false){
    const current=(!choose&&mine&&refreshPets(i))||d.ids[0]
    const picking=mine&&(choose||!current),owned=catalogPets()
    const title=owner(d)+'的寵物'+(trial(d)?' · 試放':'')
    const name=v=>IslandBlocks.petNames[v[2]]||IslandBlocks.pets.get(v[0]).name
    const icon=v=>{
      const img=image('img/pet/'+v[0]+'-'+v[1]+'.webp')
      if(v[3])img.style.filter=['','hue-rotate(-28deg) saturate(1.25)','hue-rotate(80deg) saturate(1.05)','hue-rotate(205deg) saturate(.95) brightness(.96)','sepia(.6) saturate(2.2) hue-rotate(-12deg) brightness(1.08)'][v[3]]
      return img
    }
    let selectedPet=null
    function save(v){
      if(rows?.[i]?.stamp!==d.stamp){closePanel();say('這個窩剛剛變了，請再點一次。');return}
      if(v&&current?.[0]===v[0])v[1]=Math.max(current[1],v[1])
      if(room.display([i,d.stamp,[v]]))closePanel()
    }
    panel(picking?'選擇寵物'+(trial(d)?' · 試放':''):title,'',picking?
      [['取消',closePanel],['住進來',()=>selectedPet?save(selectedPet):say('請先選一隻寵物。'),'primary']]:
      [['回小島',closePanel],...(mine?[['收起',()=>save(null)],['換寵物',()=>{
        if(rows?.[i]?.stamp!==d.stamp){closePanel();return}
        petPanel(i,rows[i],true,true)
      },'primary']]:[])])
    overlay.className='awards fishAwards petAwards'
    active=performance.now()
    const message=$('message')
    message.className=picking?'':'fishInfo'
    function add(parent,tag,text){
      const el=document.createElement(tag)
      el.textContent=text||'';parent.append(el);return el
    }
    if(!picking){
      if(!current){message.textContent='還沒有寵物住進來。';return}
      const article=add(message,'article')
      article.append(icon(current));add(article,'strong',name(current))
      add(article,'span',IslandBlocks.pets.get(current[0]).forms[current[1]])
      return
    }
    const used=new Set(Object.entries(rows).filter(([j,r])=>+j!==i&&r.seat===d.seat&&isNest(r)).map(([,r])=>r.ids[0]?.[0]))
    const hint=add(message,'div',owned.size?'選一隻住進來，牠也會留在寵物屋。':'等寵物孵出來，就可以住進來了！')
    const grid=add(message,'div');grid.className='awardGrid'
    for(const id of new Set([...owned.keys(),...IslandBlocks.pets.keys()])){
      const v=owned.get(id),b=add(grid,'button')
      b.style.setProperty('--tier','#a4d9cd')
      b.append(icon(v||[id,0]))
      if(!v)b.append(image('img/ui/ic-lock-closed.webp'))
      add(b,'span',v?name(v):'？？？')
      if(v)add(b,'small',used.has(id)?'已入住':IslandBlocks.pets.get(id).forms[v[1]])
      b.disabled=!v
      b.onclick=()=>{
        if(used.has(id)){say('牠已經住在另一個窩了。');return}
        selectedPet=v;hint.textContent='選好了：'+name(v)
        for(const el of grid.children)el.setAttribute('aria-pressed',el===b)
      }
    }
  }
  function reset(data,account,version,petVersion){
    revision++;walkers?.dispose();walkers=null;pets=!!data&&petVersion===418
    generation++;aquarium?.dispose();aquarium=null;fishes.clear();targets.clear()
    fishing=!!data&&version===416
    if(fishing){school=account;catalogFish()}
    clearBatches()
    for(const m of materials.values()){m.map?.dispose();m.dispose()}
    models.clear();materials.clear();titles.clear();active=null
    rows=data;school=account
    if(!rows)return
    const catalog=school.titles()||[]
    for(const t of catalog.length?catalog:IslandTitles)titles.set(t.id,t)
  }
  function material(key,make){
    if(!materials.has(key))materials.set(key,make())
    return materials.get(key)
  }
  function image(src){
    const img=new Image()
    img.alt='';img.draggable=false
    img.onerror=()=>{img.onerror=null;img.src=fallback}
    img.src=src
    return img
  }
  function painted(key,draw,height=256){
    return material(key,()=>{
      const canvas=document.createElement('canvas')
      canvas.width=256;canvas.height=height
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      draw(canvas.getContext('2d'),map)
      const m=new T.MeshBasicMaterial({map,alphaTest:.45});islandNight.tint(m);return m
    })
  }
  function badge(t,certificate,cup=false){
    return painted('badge'+certificate+cup+t.id,(g,map)=>{
      const tier=t.tier
      if(cup){
        // Stepped cup silhouette. The central artwork occupies 200 px of 256.
        g.beginPath()
        for(const [x,y] of [[0,0],[256,0],[256,168],[244,168],[244,204],[222,204],[222,232],[192,232],[192,256],[64,256],[64,232],[34,232],[34,204],[12,204],[12,168],[0,168]])g.lineTo(x,y)
        g.clip()
      }
      g.fillStyle=colors[tier];g.fillRect(0,0,256,256)
      if(tier>=4){
        const shine=g.createLinearGradient(0,80,256,176)
        shine.addColorStop(0,'#fff0');shine.addColorStop(.36,'#fff5');shine.addColorStop(.62,'#fff0')
        g.fillStyle=shine;g.fillRect(0,0,256,256)
      }
      const trim=tier>=3?'#ffdc79':'#ffffff'
      g.strokeStyle=trim;g.lineWidth=4
      if(tier)g.strokeRect(9,9,238,238)
      g.fillStyle='#fff9e5'
      g.beginPath()
      const cut=certificate?6*tier:39
      for(const [x,y] of [[16+cut,16],[240-cut,16],[240,16+cut],[240,240-cut],[240-cut,240],[16+cut,240],[16,240-cut],[16,16+cut]])g.lineTo(x,y)
      g.fill()
      g.fillStyle=trim
      if(tier>=2)for(const x of [19,237])for(const y of [19,237]){
        g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillRect(-7,-7,14,14);g.restore()
      }
      if(tier>=3)for(let j=3-tier;j<=tier-3;j++)g.fillRect(123+20*j,3,10,10)
      if(certificate){
        // Raised borders leave a dedicated band for the seat label.
        if(tier>=3){
          g.strokeStyle=tier===4?'#472388':'#aa5111';g.lineWidth=3
          g.strokeRect(11,11,234,234)
        }
        const metal=tier>=3?'#ffd35b':'#fff'
        g.fillStyle=metal
        for(const x of [0,256]){
          g.save();g.translate(x,0);if(x)g.scale(-1,1)
          if(tier>=1)g.fillRect(5,5,5,246)
          if(tier>=2)for(const y of [0,256]){
            g.save();g.translate(0,y);if(y)g.scale(1,-1)
            g.fillRect(0,0,46,9);g.fillRect(0,0,9,46)
            g.fillRect(8,8,19,19);g.fillStyle=colors[tier];g.fillRect(13,13,9,9);g.restore()
          }
          if(tier>=3)for(const y of [78,128,178]){
            g.save();g.translate(12,y);g.rotate(Math.PI/4)
            g.fillRect(-10,-10,20,20);g.fillStyle=tier===4?'#48efec':colors[tier];g.fillRect(-6,-6,12,12);g.restore()
          }
          if(tier>=4){g.fillRect(5,7,66,6);g.fillRect(24,13,29,7);g.fillRect(5,7,6,58)}
          g.restore()
        }
        if(tier===5){
          g.fillRect(91,0,74,24);g.fillStyle='#951837'
          for(const x of [103,117,131,145])g.fillRect(x,0,8,12)
          g.fillRect(123,12,10,9)
          for(const x of [36,220]){
            g.fillStyle='#ab2638';g.fillRect(x-9,1,18,56)
            g.fillStyle='#ffdc79';g.fillRect(x-5,4,10,45)
          }
        }
        g.fillStyle='#fff9e5';g.fillRect(24,165,208,72)
        g.fillStyle='#34223d';g.textAlign='center';g.font='bold 27px sans-serif'
        g.fillText(t.name,128,193,194)
      }
      if(cup){
        g.strokeStyle=tier>=3?'#c37715':colors[tier];g.lineWidth=6
        g.stroke()
        g.fillStyle=tier>=3?'#ffc841':colors[tier]
        g.fillRect(0,0,256,17);g.fillRect(0,228,256,28)
        g.fillStyle=tier>=3?'#fff296':'#ffffff'
        g.fillRect(0,5,256,5);g.fillRect(0,233,256,5)
      }
      if(!icons.has(t.icon))icons.set(t.icon,image(t.icon))
      const icon=icons.get(t.icon),size=certificate?144:200
      function paint(){
        if(!icon.naturalWidth)return
        const scale=size/Math.max(icon.naturalWidth,icon.naturalHeight)
        const w=icon.naturalWidth*scale,h=icon.naturalHeight*scale
        g.drawImage(icon,128-w/2,(certificate?93:126)-h/2,w,h);map.needsUpdate=true
      }
      if(icon.naturalWidth)paint()
      else icon.addEventListener('load',paint,{once:true})
    })
  }
  const owner=d=>d.seat===0?'老師':d.seat+' 號'
  const trial=d=>d.seat===0||d.seat===98||d.seat===99
  function model(i,d){
    target(i,d)
    models.delete(i)
    if(!d){delete rows[i];return}
    rows[i]=d
    const {x,y,z}=d,{type,rot}=world.read(x,y,z)
    if(!list[type]?.slots||list[type].nest||list[type].fish)return
    const group=new T.Group()
    group.position.set(x+.5,y,z+.5).add(new T.Vector3(...world.shift(world.read(x,y,z))));group.rotation.y=rot*Math.PI/2
    models.set(i,group)
    function part(mat,x,y,z,w,h,depth=0,back=false){
      const o=new T.Mesh(depth?box:plane,mat)
      o.position.set(x/16,y/16,z/16);o.scale.set(w/16,h/16,(depth||16)/16)
      if(back)o.rotation.y=Math.PI
      group.add(o)
    }
    const frame=type===240,cabinet=type===241
    const solid=(color,gloss=false)=>material(color,()=>new T.MeshStandardMaterial({color,roughness:gloss ? .36 : .75}))
    const gold=solid('#ffc344',true),light=solid('#fff1a4'),ruby=solid('#cb1735',true),gem=solid('#41e4ed',true)
    function jewel(x,y,z,size,mat){
      part(mat,x,y,z,size,size,.55)
      group.children[group.children.length-1].rotation.z=Math.PI/4
    }
    d.ids.forEach((id,j)=>{
      const t=titles.get(id)
      const a=cabinet?8+(j-1)*9.8:0,tier=t?t.tier:-1
      const tint=solid(colors[tier]||'#daa54a',tier>=4),rim=tier>=3?gold:tint
      if(frame){
        if(t)part(badge(t,true),0,8,-5.94,15.9,15.9)
        return
      }
      if(cabinet){
        if(t){
          part(badge(t,false),a,10,6.08,9,9)
          part(tint,a,10,5.4,8.6,8.7,1.25)
          part(tint,a,4.8,3,9.1,1.6,5.96)
          for(let k=0;k<=tier;k++)part(tier>=3?light:gold,a+(k-tier/2)*1.2,4.78,5.99,.78,.88,.2)
        }
        return
      }
      // All trim stays between the two faces, including the handles.
      const y=tier>=3?8.35:9.35
      if(t)for(const side of [-1,1])part(badge(t,false,true),0,y,side*1.52,10.4,10.4,0,side<0)
      part(tint,0,1.05,0,12.2,2.1,2.97)
      if(tier>=3){
        for(const face of [-1,1]){
          part(light,0,1.99,face*1.495,12.15,.15,.02)
          part(gold,0,.13,face*1.495,12.15,.2,.02)
        }
      }
      if(tier>=1)part(tint,0,2.65,0,9.6,.9,2.88)
      if(tier>=4){
        part(gold,0,3.28,0,8,.4,2.8)
        part(tint,0,3.65,0,5.4,.35,2.68)
      }
      part(rim,0,y+4.95,0,10.9,.54,2.9)
      part(tint,0,y+1.62,0,10.28,6.7,2.7)
      part(tint,0,y-2.34,0,9.22,1.66,2.7)
      part(tint,0,y-3.58,0,7.5,1.22,2.7)
      part(rim,0,y-4.68,0,5.2,1.1,2.7)
      if(tier<4)part(rim,0,3.1,0,3,1.87,2.35)
      if(tier<0){
        part(light,0,y,0,7.1,6.1,2.8)
        part(gold,0,y+4.41,0,10.3,.62,2.87)
      }
      if(tier>=2||tier<0)for(const side of [-1,1]){
        const handle=tier>=3||tier<0?gold:tint
        part(handle,side*6.25,y+3,0,2.65,.95,1.8)
        part(handle,side*7.17,y+1,0,.9,3.8,1.8)
        part(handle,side*6.58,y-1.15,0,1.2,1,1.8)
        part(handle,side*5.62,y-1.96,0,1.52,.82,1.8)
        if(tier>=3)for(const face of [-1,1]){
          part(light,side*7.17,y+1,face*.93,.33,3.35,.09)
          part(light,side*6.32,y+3,face*.93,2.25,.27,.09)
        }
        if(tier>=4){
          part(gold,side*6.18,y+3.9,0,1.8,.9,1.6)
          part(light,side*7.1,y+2.95,0,1.6,1.6,1.91)
          if(tier===5){
            part(gold,side*6.66,y+4.9,0,1.05,1.3,1.2)
            jewel(side*6.66,y+5.8,0,1.27,ruby)
          }
          for(const face of [-1,1])jewel(side*7.1,y+2.9,face*.99,1.02,tier===5?ruby:gem)
        }
      }
      if(tier===3){
        // Five-point pixel star, with the two lower points split apart.
        for(const [j,row] of ['00000100000','00001110000','00001110000','11111111111','01111111110','00111111100','00011111000','00111011100','00110001100','00100000100'].entries()){
          for(const run of row.matchAll(/1+/g)){
            const w=run[0].length
            part(j===3?light:gold,(run.index+w/2-5.5)*.36,15.84-j*.26,0,w*.36,.27,1)
          }
        }
      }
      if(tier===4){
        for(const sign of [-1,1]){
          part(gold,sign*2.9,13.83,0,3,.6,1.1)
          jewel(sign*3.4,14.44,0,1.44,gem)
        }
        jewel(0,14.64,0,1.88,gold)
        for(const face of [-1,1])jewel(0,14.64,face*.55,1.43,gem)
      }
      if(tier===5){
        part(gold,0,13.86,0,9,.8,2)
        part(ruby,0,14.51,0,7.8,.65,1.25)
        for(let k=-2;k<=2;k++){
          const h=k%2 ? .48 : k ? 1.25 : 1.69
          part(gold,k*2,14.25+h/2,0,1.13,h,1.5)
          for(const face of [-1,1])jewel(k*2,13.99,face*1.12,.73,ruby)
        }
        for(const side of [-1,1])for(const face of [-1,1])jewel(side*5,1.08,face*1.2,1.23,gold)
      }
    })
    const text=owner(d)+(trial(d)?' 試放':'')
    const tag=painted(text,g=>{
      g.fillStyle='#34223d';g.fillRect(0,0,256,256)
      g.fillStyle='#fff4c6';g.font='bold 47px sans-serif';g.textAlign='center';g.fillText(text,128,49,246)
    },64)
    part(tag,cabinet?8:0,frame?2.45:1.09,frame?-5.89:cabinet?6.1:1.51,frame?7:8,frame?1.62:1.8)
    if(type===239)part(tag,0,1.09,-1.51,8,1.8,0,true)
  }
  function open(e){
    const i=world.index(e.x,e.y,e.z),d=rows[i]
    if(!d)return
    const mine=!room.visiting&&!school.readonly()&&d.seat===school.seat()
    if(pets&&isNest(d))return petPanel(i,d,mine)
    const kind=list[e.type||world.read(e.x,e.y,e.z).type]?.fish,print=kind==='print'
    if(kind)catalogFish()
    const source=kind?fishes:titles
    const ids=d.ids.map(v=>print&&v?v[0]:v)
    const save=()=>{
      if(rows?.[i]?.stamp!==d.stamp){closePanel();say('這件收藏已經換了，請再點一次。');return}
      if(kind&&ids.some(id=>id&&!(print?source.get(id)?.cm:source.get(id)?.earned))){
        say('請選自己已經收集的魚，或清空這一格。');return
      }
      const values=ids.map(id=>id&&print?[id,source.get(id)?.cm]:id)
      if(room.display([i,d.stamp,values]))closePanel()
    }
    const mark=trial(d)?' · 試放':''
    const heading=kind?(mine?(print?'選擇魚拓':'選擇魚'):owner(d)+'的魚')+mark:
      mine?'選擇稱號'+mark:owner(d)+(trial(d)?'試放':'得到的')
    panel(heading,'',mine?
      [['取消',closePanel],['擺好了',save,'primary']]:[['回小島',closePanel,'primary']])
    overlay.className=kind?'awards fishAwards':'awards'
    active=performance.now()
    const message=$('message')
    message.classList.remove('fishInfo')
    function add(parent,tag,text,fn){
      const el=document.createElement(tag)
      if(text)el.textContent=text
      if(fn)el.onclick=fn
      parent.append(el);return el
    }
    if(!mine){
      if(kind)message.className='fishInfo'
      for(const id of ids){
        const t=source.get(id)
        if(!t)continue
        const row=add(message,'article')
        if(kind){
          row.append(image(t.icon));add(row,'strong',t.name)
          add(row,'span',t.rank+(print?' · '+d.ids[0][1]+' 公分 · 個人最大紀錄':''))
          continue
        }
        if(!t.how){
          add(row,'strong',t.name).style.gridColumn='1 / -1'
          continue
        }
        row.append(image(t.icon));add(row,'strong',t.name)
        add(row,'span',t.how)
      }
      if(!message.children.length)message.textContent=kind?'還沒放魚':'還沒放稱號'
      return
    }
    const bar=add(message,'div'),filter=add(message,'select'),grid=add(message,'div')
    bar.className='awardSlots';grid.className='awardGrid'
    filter.setAttribute('aria-label',kind?'魚的分類':'稱號分類')
    const owned=t=>print?!!t.cm:!!t.earned
    const options=[...source.values()].filter(t=>!kind||!t.skip&&(!print||IslandBlocks.fish.get(t.id).min))
      .sort((a,b)=>Number(owned(b))-Number(owned(a)))
    for(const cat of new Set(['全部分類',...(kind?['水族箱','溪流','埤塘','漁港','限定'].filter(c=>options.some(t=>t.category===c)):options.map(t=>t.category))]))add(filter,'option',cat)
    let slot=0
    function slots(){
      bar.replaceChildren()
      ids.forEach((id,n)=>{
        const b=add(bar,'button',id?source.get(id).name+(print?' · '+(source.get(id).cm||d.ids[0][1])+' 公分':''):'空位 '+(n+1),()=>{slot=n;slots()})
        b.setAttribute('aria-pressed',slot===n)
      })
      add(bar,'button','清空此格',()=>{ids[slot]=null;slots()})
    }
    function draw(){
      grid.replaceChildren();grid.scrollTop=0
      for(const t of options){
        if(filter.selectedIndex&&filter.value!==t.category)continue
        const locked=!school.trial()&&!owned(t)
        const b=add(grid,'button','',()=>{ids[slot]=t.id;slot=(slot+1)%ids.length;slots()})
        b.style.setProperty('--tier',colors[t.tier]);b.disabled=locked
        b.append(image(locked&&!kind&&!t.how?'img/look/ach-egg-lock.webp':t.icon))
        if(locked)b.append(image('img/ui/ic-lock-closed.webp'))
        add(b,'span',locked&&(kind||!t.how)?'？？？':t.name)
        if(print&&!locked)add(b,'span',t.cm+' 公分').style.whiteSpace='nowrap'
      }
    }
    filter.onchange=draw;slots();draw();active=performance.now()
  }
  for(const event of ['pointerdown','click','touchstart','mousedown'])$('overlay').addEventListener(event,e=>{
    if(active!==null&&$('overlay').classList.contains('awards')&&performance.now()-active<500){
      e.preventDefault();e.stopImmediatePropagation()
    }
  },{capture:true,passive:false})
  function refit(cells){
    if(!rows)return
    let fish=false,awards=false
    for(const {x,y,z} of cells){
      const type=world.get(x,y,z)
      if(!list[type]?.fit||!list[type].slots)continue
      const i=world.index(x,y,z),d=rows[i]
      if(!d)continue
      if(list[type].fish){target(i,d);fish=true}
      else {model(i,d);awards=true}
    }
    if(awards)batch()
    if(fish)rebuildFish()
  }
  return {refit,reset,open,pick,get fishing(){return fishing},get pets(){return pets},refreshPets,showing,
    togglePets(){rememberView('hidePets',showing());rebuildPets()},
    petHit:(ray,chunks)=>walkers?.hit(ray,pick(ray,ray.intersectObjects(chunks,false)[0])?.distance??Infinity),
    supports:d=>d.nest?pets:d.fish?fishing:!!rows,
    tick(camera){aquarium?.tick(camera);walkers?.tick(camera)},
    change(i,d){
      const before=targets.has(i)
      model(i,d);batch();if(pets)rebuildPets()
      if(fishing&&(targets.has(i)||before))rebuildFish()
    },
    build(){if(rows)for(const [i,d] of Object.entries(rows))model(+i,d);batch();rebuildFish();rebuildPets()},
    get enabled(){return !!rows}}
}
