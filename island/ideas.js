'use strict'
// Use the live terrain atlas and baked faces. No writes to the player's world.
function ideaModel(card){
  const cells=new Map(),xyz=[],uv=[],rgb=[],index=[]
  const key=(x,y,z)=>x+64*(z+64*y)
  for(const {x,y,z,type,rot} of card.blocks){
    const code=IslandBlocks.codeOf(IslandBlocks.list[type],rot),v=IslandBlocks.variants[code]
    v.parts.forEach((_,i)=>{
      const [a,b,c]=v.offsets[i],X=x+a,Y=y+b,Z=z+c
      cells.set(key(X,Y,Z),{x:X,y:Y,z:Z,type,code:code|i<<12})
    })
  }
  for(const {x,y,z,type,code} of cells.values()){
    for(const {a,outer,verts,top,pigment} of terrain.quads(code)){
      const neighbor=cells.get(key(x+a[0],y+a[1],z+a[2]))
      if(outer&&neighbor&&IslandBlocks.list[neighbor.type].solid&&(neighbor.type!==8||type===8))continue
      const n=xyz.length/3
      index.push(n,n+1,n+2,n,n+2,n+3)
      for(let k=0;k<24;k+=6){
        xyz.push(x+verts[k],y+(IslandBlocks.list[type].food?-.175:0)+verts[k+1],z+verts[k+2])
        uv.push(verts[k+3],verts[k+4])
        const dim=top&&(cells.has(key(x+(k===6||k===12?1:-1),y+1,z))||cells.has(key(x,y+1,z+(k>=12?-1:1))))
        const light=verts[k+5]*(dim?.77:1)
        pigment?rgb.push(light*pigment.r,light*pigment.g,light*pigment.b):rgb.push(light,light,light)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(index)
  for(const [name,data,size] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.center()
  const material=new T.MeshBasicMaterial({map:terrain.map,vertexColors:true,alphaTest:.45,side:T.DoubleSide})
  const model=new T.Mesh(g,material),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,150)
  scene.add(model)
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const width=720,height=540,target=new T.WebGLRenderTarget(width,height,{samples:2})
  target.texture.colorSpace=T.SRGBColorSpace
  canvas.width=width;canvas.height=height
  const pixels=new Uint8Array(width*height*4),frame=ctx.createImageData(width,height)
  const v=new T.Vector3(),positions=g.attributes.position
  function draw(angle){
    cam.position.set(50*Math.sin(angle),card.name.includes('迷宮')?104:32,50*Math.cos(angle))
    cam.lookAt(0,0,0);cam.updateMatrixWorld()
    let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
    for(let i=0;i<positions.count;i++){
      v.fromBufferAttribute(positions,i).applyMatrix4(cam.matrixWorldInverse)
      l=Math.min(l,v.x);r=Math.max(r,v.x);b=Math.min(b,v.y);t=Math.max(t,v.y)
    }
    const h=Math.max(t-b,(r-l)*height/width)*.55,w=h*width/height
    cam.left=(r+l)/2-w;cam.right=(r+l)/2+w;cam.top=(b+t)/2+h;cam.bottom=(b+t)/2-h
    cam.updateProjectionMatrix()
    const prior=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(target);renderer.render(scene,cam)
      renderer.readRenderTargetPixels(target,0,0,width,height,pixels)
    }finally{renderer.setRenderTarget(prior)}
    for(let j=0;j<height;j++)frame.data.set(pixels.subarray(j*width*4,(j+1)*width*4),(height-1-j)*width*4)
    ctx.putImageData(frame,0,0)
  }
  return {canvas,draw,dispose(){g.dispose();material.dispose();target.dispose()}}
}
function ideaBook(){
  const cards=islandDesigns(),levels=['全部','簡單','中等','挑戰']
  let filter=0,last=-1,model,raf,mini,scroll=0,listing
  function release(){
    cancelAnimationFrame(raf)
    if(model){model.canvas.remove();model.dispose();model=null}
  }
  function element(parent,tag,text,click){
    const el=document.createElement(tag)
    if(text)el.textContent=text
    if(click)el.onclick=click
    parent.append(el);return el
  }
  function thumb(parent,i){
    const img=element(parent,'img')
    if(i>=25){const preview=ideaModel(cards[i]);preview.draw(.55);img.src=preview.canvas.toDataURL();preview.dispose();img.alt=cards[i].name;return}
    img.alt=cards[i].name;img.loading='lazy';img.src='island/ideas/'+i+'.webp'
  }
  function gallery(){
    if(modernItems&&cards.length===25){
      const blocks=[];
      for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++)blocks.push({x,y:0,z,type:20,rot:0});
      for(const [x,z,name,rot=0] of [[-3,-2,'冰箱'],[-2,-2,'水槽'],[-1,-2,'瓦斯爐'],[0,-2,'流理臺'],[2,-2,'落地燈'],[2,0,'粉沙發',3],[0,1,'圓餐桌'],[-1,1,'餐椅',1],[0,2,'餐椅',2],[1,1,'條紋地毯']])
        blocks.push({x,y:1,z,type:list.find(d=>d?.name===name).type,rot});
      cards.push({name:'小島早餐店',hint:'轉動餐椅，讓大家面對圓桌。空手點水槽試試看！',level:1,blocks});listing=null;
    }
    const showNew=world.localPlay||world.g431
    if(!modernItems&&cards.length>25){cards.length=25;listing=null}
    else if(!showNew&&cards.length>26){cards.length=26;listing=null}
    else if(showNew&&cards.length===26){
      for(const card of islandNewIdeas())cards.push(card)
      listing=null
    }

    panel('靈感圖鑑','',[])
    overlay.className='ideaBook'
    const msg=$('message')
    element(overlay.querySelector('h2'),'button','關閉',closePanel)
    if(listing?.filter===filter){
      msg.append(listing.nav,listing.grid)
      listing.grid.scrollTop=scroll
      return
    }
    const nav=element(msg,'nav'),grid=element(msg,'div')
    listing={filter,nav,grid}
    grid.className='ideasGrid'
    const available=cards.map((_,i)=>i).filter(i=>!filter||cards[i].level===filter)
    function go(i){scroll=grid.scrollTop;detail(i)}
    levels.forEach((name,j)=>element(nav,'button',name,()=>{filter=j;scroll=0;gallery()}).setAttribute('aria-pressed',filter===j))
    element(nav,'button','隨機一張',()=>{
      const choices=available.filter(i=>i!==last)
      go(choices[Math.floor(Math.random()*choices.length)])
    })
    for(const i of available){
      const card=cards[i],btn=element(grid,'button','',()=>go(i))
      thumb(btn,i);element(btn,'strong',card.name);element(btn,'small',levels[card.level]+' · '+card.blocks.length+' 塊')
    }
    grid.scrollTop=scroll
  }
  function detail(i){
    last=i
    const card=cards[i]
    panel(card.name,'',[['看別的',gallery],['開始蓋',()=>{closePanel();pin(i)},'primary']])
    overlay.className='ideaBook detail'
    element(overlay.querySelector('h2'),'button','關閉',closePanel)
    const msg=$('message'),stage=element(msg,'div'),info=element(msg,'div')
    stage.className='ideaView';info.className='ideaInfo'
    model=ideaModel(card)
    const canvas=model.canvas
    stage.append(canvas)
    let angle=.55,x
    model.draw(angle)
    canvas.onpointerdown=e=>{x=e.clientX;canvas.setPointerCapture(e.pointerId)}
    canvas.onpointermove=e=>{
      if(!canvas.hasPointerCapture(e.pointerId))return
      angle+=(e.clientX-x)*.018;x=e.clientX
      cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>model?.draw(angle))
    }
    element(stage,'small','左右拖動轉一圈')
    element(info,'strong',levels[card.level]+' · 共 '+card.blocks.length+' 塊')
    element(info,'p',card.hint)
    const counts=new Map()
    for(const b of card.blocks)counts.set(b.type,(counts.get(b.type)||0)+1)
    const parts=element(info,'div')
    for(const [type,n] of [...counts].sort((a,b)=>b[1]-a[1])){
      const row=element(parts,'span')
      row.append(cubeIcon(type),IslandBlocks.list[type].name+' × '+n)
    }
  }
  function position(){
    if(!mini||!overlay.hidden)return
    const boxes=[...document.querySelectorAll('header,#roomStatus,#stick,#jump,#modes button,#dock,#perspective,#collapse')].map(el=>el.getBoundingClientRect())
    mini.hidden=false
    for(const width of [Math.min(164,Math.round(innerWidth*.29)),98,76]){
      mini.style.width=width+'px'
      const height=mini.offsetHeight
      for(let y=70;y+height<innerHeight;y+=8)for(const x of [innerWidth-width-14,14]){
        if(boxes.some(b=>b.width&&x+width+5>b.left&&x-5<b.right&&y+height+5>b.top&&y-5<b.bottom))continue
        mini.style.left=x+'px';mini.style.top=y+'px';return
      }
    }
    mini.hidden=true
  }
  function pin(i){
    mini?.remove()
    mini=element(document.body,'div');mini.id='ideaMini'
    const btn=element(mini,'button','',()=>detail(i))
    thumb(btn,i)
    element(mini,'button','×',()=>{mini.remove();mini=null}).setAttribute('aria-label','關閉參考圖')
    position()
  }
  window.addEventListener('resize',()=>requestAnimationFrame(position))
  return {gallery,release,position,cards}
}
