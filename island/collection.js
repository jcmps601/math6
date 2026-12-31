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
  let rows,school,active
  function reset(data,account){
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
      return new T.MeshBasicMaterial({map,alphaTest:.45})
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
    models.delete(i)
    if(!d){delete rows[i];return}
    rows[i]=d
    const {x,y,z}=d,{type,rot}=world.read(x,y,z)
    if(!list[type]?.slots)return
    const group=new T.Group()
    group.position.set(x+.5,y,z+.5);group.rotation.y=rot*Math.PI/2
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
    const ids=d.ids.slice()
    const save=()=>{
      if(rows?.[i]?.stamp!==d.stamp){closePanel();say('這件收藏已經換了，請再點一次。');return}
      if(room.display([i,d.stamp,ids]))closePanel()
    }
    panel(mine?'選擇稱號'+(trial(d)?' · 試放':''):owner(d)+(trial(d)?'試放':'得到的'),'',mine?
      [['取消',closePanel],['擺好了',save,'primary']]:[['回小島',closePanel,'primary']])
    overlay.className='awards'
    active=performance.now()
    const message=$('message')
    function add(parent,tag,text,fn){
      const el=document.createElement(tag)
      if(text)el.textContent=text
      if(fn)el.onclick=fn
      parent.append(el);return el
    }
    if(!mine){
      for(const id of ids){
        const t=titles.get(id)
        if(!t)continue
        const row=add(message,'article')
        if(!t.how){
          add(row,'strong',t.name).style.gridColumn='1 / -1'
          continue
        }
        row.append(image(t.icon));add(row,'strong',t.name)
        add(row,'span',t.how)
      }
      if(!message.children.length)message.textContent='還沒放稱號'
      return
    }
    const bar=add(message,'div'),filter=add(message,'select'),grid=add(message,'div')
    bar.className='awardSlots';grid.className='awardGrid'
    filter.setAttribute('aria-label','稱號分類')
    const options=[...titles.values()].sort((a,b)=>Number(!!b.earned)-Number(!!a.earned))
    for(const cat of new Set(['全部分類',...options.map(t=>t.category)]))add(filter,'option',cat)
    let slot=0
    function slots(){
      bar.replaceChildren()
      ids.forEach((id,n)=>{
        const b=add(bar,'button',titles.get(id)?.name||'空位 '+(n+1),()=>{slot=n;slots()})
        b.setAttribute('aria-pressed',slot===n)
      })
      add(bar,'button','清空此格',()=>{ids[slot]=null;slots()})
    }
    function draw(){
      grid.replaceChildren();grid.scrollTop=0
      for(const t of options){
        if(filter.selectedIndex&&filter.value!==t.category)continue
        const locked=!school.trial()&&!t.earned
        const b=add(grid,'button','',()=>{ids[slot]=t.id;slot=(slot+1)%ids.length;slots()})
        b.style.setProperty('--tier',colors[t.tier]);b.disabled=locked
        b.append(image(locked&&!t.how?'img/look/ach-egg-lock.webp':t.icon))
        if(locked)b.append(image('img/ui/ic-lock-closed.webp'))
        add(b,'span',locked&&!t.how?'？？？':t.name)
      }
    }
    filter.onchange=draw;slots();draw();active=performance.now()
  }
  for(const event of ['pointerdown','click','touchstart','mousedown'])$('overlay').addEventListener(event,e=>{
    if(active!==null&&$('overlay').classList.contains('awards')&&performance.now()-active<500){
      e.preventDefault();e.stopImmediatePropagation()
    }
  },{capture:true,passive:false})
  return {reset,open,change(i,d){model(i,d);batch()},
    build(){if(rows)for(const [i,d] of Object.entries(rows))model(+i,d);batch()},
    get enabled(){return !!rows}}
}
