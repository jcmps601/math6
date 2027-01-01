// All GPU resources belong to one display snapshot. No texture survives room reset.
export async function createAquarium(scene,entries,catalog,world){
  const root=new T.Group(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  root.name='aquarium'
  const sin=Math.sin,cos=Math.cos,images={},schools=[],solids=[],faces=[],shells=new Map()
  let seed=17
  function rand(){return (seed=seed*16807%2147483647)/2147483647}
  function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
  function label(g,str,x,y,size,color='#fff0be',font='PingFang TC'){
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.font='bold '+size+'px "'+font+'",sans-serif';g.fillText(str,x,y,g.canvas.width-86)
  }
  function tex(c){let m=new T.CanvasTexture(c);m.generateMipmaps=false;m.minFilter=T.LinearFilter;m.colorSpace=T.SRGBColorSpace;return m}
  function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
  function crop(id,im){
    let w=im.width,h=im.height,g=canvas(w,h);g.drawImage(im,0,0)
    let a=g.getImageData(0,0,w,h).data,l=w,r=0,t=h,b=0
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>30){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
    let f=canvas(r-l+1,b-t+1);f.drawImage(im,-l,-t)
    images[id]={c:f.canvas,aspect:f.canvas.height/f.canvas.width,width:(r-l+1)/w}
  }

  // The same small paper grain repeats under the ink of every print.
  let grain
  function paperGrain(){
    if(!grain){
      const g=canvas(256,256)
      g.fillStyle='#f9efcf';g.fillRect(0,0,256,256)
      for(let k=0;k<3200;k++){
        g.fillStyle=k%2?'#a8793920':'#fffffa6b'
        g.fillRect(rand()*256,rand()*256,rand()*9,rand()*2)
      }
      grain=g.canvas
    }
    return grain
  }
  const ids=new Set()
  for(const d of entries)for(const value of d.ids)if(value)ids.add(Array.isArray(value)?value[0]:value)
  await Promise.all([...ids].map(async id=>{
    const im=new Image()
    im.src=catalog.get(id).icon
    try{await im.decode();crop(id,im)}
    catch{const g=canvas(128,128);label(g,'？',64,64,60);images[id]={c:g.canvas,width:.8,aspect:1}}
  }))
  const tile=160,atlasItems=new Map(),bubbles=canvas(64,64)
  bubbles.strokeStyle='#c2ffff';bubbles.lineWidth=5;bubbles.beginPath();bubbles.arc(32,32,26,0,7);bubbles.stroke()
  bubbles.fillStyle='white';bubbles.fillRect(14,15,12,10)
  function sprite(key,image){
    if(!atlasItems.has(key))atlasItems.set(key,{image,index:atlasItems.size})
    const face={tile:atlasItems.get(key),index:faces.length}
    faces.push(face);return face
  }
  function blocks(p){
    function b(x,y,z,w,h,d,c){
      const matrix=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z).premultiply(p.matrix)
      solids.push({matrix,c,detail:w<.2&&h<.3&&d<.22})
    }
    return b
  }
  function mount(d,height,depth){
    const p=new T.Object3D(),angle=d.rot*Math.PI/2
    p.rotation.y=angle
    p.position.set(d.x+.5,d.y,d.z+.5)
    if(d.offset)p.position.add(new T.Vector3(...d.offset))
    p.translateX((d.def.width-1)/2)
    p.scale.set(.994,height,depth);p.updateMatrix()
    return p
  }
  function shell(p,key,shape,material,x,y,z,w,h,d,order){
    if(!shells.has(key))shells.set(key,{shape,material,order,matrices:[]})
    const m=new T.Matrix4().makeScale(w,h,d)
    if(key==='surface'||key==='lid')m.premultiply(new T.Matrix4().makeRotationX(-Math.PI/2))
    shells.get(key).matrices.push(m.setPosition(x,y,z).premultiply(p.matrix))
  }
  // Glass maps are already painted in display colors. Blend after opaque
  // cutouts and the island liquids, leaving their depth buffer untouched.
  function glassMaterial(canvas,side=T.FrontSide){
    const map=tex(canvas)
    map.colorSpace=T.NoColorSpace
    const m=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side,uniforms:{skyTint:islandNight.sky,sheet:{value:map}},
      vertexShader:`varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
      fragmentShader:`uniform vec3 skyTint;
uniform sampler2D sheet;varying vec2 coord;
      void main(){gl_FragColor=texture2D(sheet,coord);gl_FragColor.rgb*=skyTint;}`
    })
    m.map=map
    return m
  }
  let glassMaps
  function glass(p,w,h,d,y){
    if(!glassMaps){
      glassMaps=[]
      for(let back of [true,false]){
        let g=canvas(384,256),grad=g.createLinearGradient(0,0,0,512)
        g.scale(.5,.5)
        let stops=back?['#83f6ef99','#23c4d899','#107bb099','#143e7999']:['#defaff48','#83fff919','#00cfff0a','#0f629724']
        stops.forEach((c,i)=>grad.addColorStop([0,.18,.59,1][i],c))
        g.fillStyle=grad;g.fillRect(0,0,768,512)
        if(back){
          for(let i=0;i<5;i++){g.fillStyle='#e1ffff14';g.beginPath();let x=i*190;g.moveTo(x,0);g.lineTo(x+72,0);g.lineTo(x-100,420);g.lineTo(x-205,420);g.fill()}
          for(let i=0;i<140;i++){g.fillStyle='#c4fffe65';g.fillRect(rand()*768,rand()*490,2,3)}
        }else{
          g.fillStyle='#edffffa9';g.fillRect(0,8,768,5);g.fillRect(7,24,3,118)
          for(let i=0;i<45;i++){g.fillStyle='#eeffff55';g.fillRect(rand()*768,rand()*23,rand()*48,4)}
          for(let x of [35,53,684]){g.fillStyle='#faffff22';for(let j=0;j<8;j++)g.fillRect(x-j*5,42+j*9,9,9)}
        }

        glassMaps.push(glassMaterial(g.canvas,back?T.BackSide:T.FrontSide))
      }
      let top=canvas(512,256);top.fillStyle='#0aaac53b';top.fillRect(0,0,512,256)
      for(let j=0;j<70;j++){top.fillStyle='#cbffff45';top.fillRect(rand()*512,rand()*256,4+rand()*22,2)}

      glassMaps.push(glassMaterial(top.canvas))
    }
    shell(p,'back',cube,glassMaps[0],0,y,0,w,h,d,3)
    shell(p,'front',cube,glassMaps[1],0,y,0,w,h,d,4)
    shell(p,'surface',plane,glassMaps[2],0,y+h/2+.002,0,w,d,1,5)
  }
  function tank(d){
    const n=d.def.width,seat=d.label
    seed=n*291
    const H=n===4?1.68:n===2?1.48:1.29,D=n===4?.64:.465,W=n/2
    const p=mount(d,.99/(H+.03),.49/(D+.02)),b=blocks(p)
    let wood=n===4?'#24435d':'#87442b',dark=n===4?'#152841':'#49293a',gold='#f9b64d',lit='#fff4ac'
    function slab(y,h,c,inset=0){b(0,y,0,n-inset,h,D*2-inset,c)}
    slab(.042,.084,dark,.06);slab(.095,.035,gold,.035);slab(.176,.136,wood,.02);slab(.256,.04,dark);slab(.282,.018,gold)
    slab(.316,.05,'#bd7545',.072);slab(.348,.022,'#edb361',.072);slab(.378,.039,'#ffe6a1',.074)
    for(let side of [-1,1]){
      let Z=side*(D-.04)
      for(let k of [-1,1]){
        let X=(W-.043)*k
        b(X,H/2+.1,Z,.064,H-.22,.064,wood)
        for(let a of [.33,H-.12]){b(X,a,Z,.084,.095,.084,gold);b(X,a+.016,Z,.086,.021,.086,lit)}
      }
      for(let [a,h,c] of [[H-.07,.03,gold],[H-.024,.065,wood],[H+.018,.02,dark],[H-.101,.026,'#adffff']]){
        b(0,a,Z,n,h,.079,c);b(side*(W-.04),a,0,.08,h,2*D-.16,c)
      }
      for(let k=0;k<n;k++){
        let X=k+.5-W
        b(X,H-.108,Z,.68,.028,.086,'#f4ffff')
        if(n===4&&k>0&&k<n-1)continue
        for(let f of [-1,1]){
          b(X+.36*f,.17,side*(D-.005),.048,.05,.025,gold)
          b(X+.36*f,.174,side*D,.021,.022,.028,lit)
        }
      }
      b(0,.158,side*D,.57,.174,.035,gold)
      let g=canvas(400,100);g.fillStyle='#34223d';g.fillRect(0,0,400,100);label(g,seat,200,50,seat.length>4?57:79)
      const face=sprite(seat,g.canvas)
      face.fixed=new T.Matrix4().makeScale(.539,.145,1).premultiply(new T.Matrix4().makeRotationY(side===1?0:Math.PI)).setPosition(0,.158,side*(D+.019)).premultiply(p.matrix)
    }
    for(let i=0;i<n*3;i++){
      let a=rand()*(n-.19)-W+.095
      b(a,.4,rand()*(2*D-.2)-D+.1,.04+rand()*.052,.01+rand()*.026,.05,i%3?'#edc481':'#fffaaf')
    }
    for(let k=0;k<=n;k++){
      let X=(k/n-.5)*(n-.41)+(n===4&&k===2?.51:0),Z=-D+.19+(k%2)*.1
      for(let i=0;i<3;i++)b(X+(i-1)*.087,.43,Z+.09,.11,.07+rand()*.115,.14,['#406680','#6d98a1','#37536f'][i])
      for(let j=-1;j<=1;j++){
        let count=2+Math.floor(rand()*4)+(j===0?2:0)
        for(let i=0;i<count;i+=2)b(X+j*(.06+i*.011)+.025*sin(i*1.4),.446+i*.055,Z,.057,.111,.052,(k===1&&n===4?['#bc4968','#ff7366','#ffbb84']:['#0b826c','#34c980','#b7ec52'])[Math.floor(i/count*3)])
      }
    }
    if(n===4){
      for(let j of [-1,1]){b(j*.18,.506,-.39,.14,.228,.18,'#547c91');b(j*.18,.632,-.39,.18,.052,.21,gold);b(j*.18,.684,-.39,.13,.085,.15,'#1fb9bf')}
      b(0,.56,-.39,.39,.066,.13,'#688a9b');b(0,.619,-.39,.098,.09,.14,gold)
    }
    // Brass inlay and low coral beds
    for(let sign of [-1,1]){
      for(let j=0;j<n;j++){
        let x=j+.5-W
        for(let k=0;k<1;k++)b(x+(rand()-.5)*.79,.12+rand()*.104,sign*(D-.009),.045+rand()*.11,.013,.004,n===4?'#355873':'#a35934')
      }
      if(n===4){
        for(let j of [-1,1]){
          for(let k=-2;k<=2;k++)b(j*1.01+k*.036,.175,sign*(D-.002),.034,.112-.038*Math.abs(k),.023,k?'#efac45':'#68fff4')
          for(let k=0;k<5;k++){
            let X=j*(1.49+.065*k)
            b(X,.446,.23,.08,.09,.13,'#287e89')
            b(X,.49+.018*(k%3),.23,.044,.07+.036*(k%3),.052,k%2?'#fa7967':'#ffb14f')
          }
        }
      }
    }
    for(let k=0;k<n;k++)b((rand()-.5)*(n-.19),.373,D-.037,.04+rand()*.037,.016,.009,k%2?'#e4ad5c':'#fff1b4')

    glass(p,n-.078,H-.48,2*D-.078,(H+.28)/2)
    // A clear cover at the rim supports small objects above a one-cell tank.
    if(n===1)shell(p,'lid',plane,glassMaps[2],0,H+.028,0,n-.078,2*D-.078,1,5)
    const school={p,n,W,D,H,extent:d.rot%2?[.5,.5,W]:[W,.5,.5],fish:[],air:[],sphere:new T.Sphere(p.position.clone().add(new T.Vector3(0,.5,0)),Math.hypot(W,.71))}
    schools.push(school)
    for(let i=0;i<n*5;i++)school.air.push(sprite('air',bubbles.canvas))
    d.ids.forEach((id,i)=>{
      if(!id)return
      const f=images[id]
      const w=Math.min((n===4?[1,.72,.93,.68,.85,.66]:n===2?[.74,.63,.6]:[.62])[i]*f.width/.85,(n===4?.437:n===2?.31:.46)/f.aspect)
      school.fish.push({i,w,aspect:f.aspect,face:sprite(id,f.c)})
    })
  }
  function print(d){
    const [id,len]=d.ids[0]||[],f=catalog.get(id),wide=d.def.width
    const name=f?.name||'魚拓',tier=f?.category==='限定'?5:f?.tier||0
    let W=wide*720,c=canvas(W,720),accent=['#896543','#176d63','#613698','#ac611b','#27235d','#a12c33'][tier],gold='#f2bf5b',ink='#252c30'
    seed=912
    c.fillStyle=c.createPattern(paperGrain(),'repeat');c.fillRect(0,0,W,720)
    for(let k=0;k<3;k++){
      c.strokeStyle=k===1?gold:accent;c.lineWidth=k===0?14:3
      let m=10+k*10;c.strokeRect(m,m,W-2*m,720-2*m)
    }
    for(let a of [1,-1])for(let b of [1,-1]){
      c.save();c.translate(a===1?0:W,b===1?0:720);c.scale(a,b)
      c.fillStyle=accent;c.fillRect(24,24,68,12);c.fillRect(24,24,12,68);c.fillRect(46,46,24,24)
      if(tier>=3){c.fillStyle=gold;c.fillRect(50,50,16,16);c.fillRect(36,36,75,6);c.fillRect(36,36,6,75)}
      c.restore()
    }
    if(wide===2){
      for(let sign of [-1,1]){
        c.save();c.translate(sign===1?0:W,0);c.scale(sign,1)
        for(let k=0;k<3;k++){
          c.strokeStyle=['#ce8c31','#e6b259','#cc8530'][k];c.lineWidth=5
          for(let j=0;j<4;j++)for(let r=0;r<3;r++){
            c.beginPath();c.arc(79+j*53,337+k*48,10+r*7,Math.PI,Math.PI*2);c.stroke()
          }
        }
        c.fillStyle=accent;c.translate(158,250);c.rotate(Math.PI/4);c.fillRect(-22,-22,44,44);c.fillStyle=gold;c.fillRect(-14,-14,28,28)
        c.restore()
      }
    }
    let tag=f?.rank||'空白'
    let tw=tag.length*35+56;c.fillStyle=accent;c.fillRect((W-tw)/2,26,tw,66)
    label(c,tag,W/2,58,35,'#fff0bc')
    label(c,name,W/2,150,name.length>6?62:76,ink)
    if(id){
      let im=images[id].c,k=Math.min((W-136)/im.width,(wide===2?358:318)/im.height)
      let w=Math.round(im.width*k),h=Math.round(im.height*k),g=canvas(w,h);g.drawImage(im,0,0,w,h)
      let data=g.getImageData(0,0,w,h),a=data.data
      for(let j=0;j<a.length;j+=4){
        let lum=(a[j]*.28+a[j+1]*.57+a[j+2]*.15)/255
        let f=Math.max(0,Math.min(1,(lum-.18)*1.27))
        let dust=rand()
        a[j]=18+f*65;a[j+1]=26+f*57;a[j+2]=30+f*53
        a[j+3]*=(1-.59*f)*(dust<.055?.23:.81+.23*rand())
      }
      g.putImageData(data,0,0);c.drawImage(g.canvas,(W-w)/2,374-h/2)
      c.fillStyle='#be3629';c.fillRect(W-140,486,79,79)
      label(c,'魚',W-101,507,35,'#fff2d3');label(c,'拓',W-101,543,35,'#fff2d3')
      label(c,len+' 公分',W/2,578,51,accent)
    }
    label(c,d.label,W/2,643,42,ink)

    const p=mount(d,1,1);p.position.y+=.5;p.translateZ(-.4655);p.updateMatrix()
    const b=blocks(p)
    b(0,0,0,wide,.995,.069,'#4e3028')
    const paper=canvas(wide*512,512)
    paper.drawImage(c.canvas,0,0,wide*512,512)
    shell(p,'paper'+d.x+','+d.y+','+d.z,plane,new T.MeshBasicMaterial({map:tex(paper.canvas)}),0,0,.036,wide-.07,.919,1,0)
    for(let sign of [-1,1]){
      b(0,sign*.473,.025,wide,.054,.077,accent)
      b(sign*(wide/2-.022),0,.024,.043,.92,.073,accent)
      if(tier>=2)b(0,sign*.488,.07,wide,.011,.016,gold)
      for(let j of [-1,1])b(j*(wide/2-.041),sign*.464,.068,.075,.044,.02,tier>=3?gold:'#c99658')
    }

  }
  for(const d of entries)if(d.def.fish==='tank')tank(d);else print(d)
  for(const {shape,material,matrices,order} of shells.values()){
    const mesh=add(root,new T.InstancedMesh(shape,material,matrices.length))
    mesh.renderOrder=order
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
  }
  solids.sort((a,b)=>Number(a.detail)-Number(b.detail))
  // Bake the static box corners and flat lighting once. A single indexed
  // draw also avoids the per-instance cost of hundreds of tiny gravel cubes.
  const vertices=solids.length*24,positions=new Float32Array(vertices*3),colors=new Uint8Array(vertices*3)
  const indices=vertices>65535?new Uint32Array(solids.length*36):new Uint16Array(solids.length*36)
  const vertex=new T.Vector3(),normal=new T.Vector3(),light=new T.Vector3(-.47,.78,.4),color=new T.Color()
  solids.forEach(({matrix,c},i)=>{
    color.set(c).convertLinearToSRGB()
    for(let j=0;j<24;j++){
      const k=(24*i+j)*3
      vertex.fromBufferAttribute(cube.attributes.position,j).applyMatrix4(matrix).toArray(positions,k)
      normal.fromBufferAttribute(cube.attributes.normal,j).transformDirection(matrix)
      const brightness=255*(.82+.25*Math.max(0,normal.dot(light)))
      colors[k]=Math.min(255,color.r*brightness)
      colors[k+1]=Math.min(255,color.g*brightness)
      colors[k+2]=Math.min(255,color.b*brightness)
    }
    for(let j=0;j<36;j++)indices[i*36+j]=i*24+cube.index.array[j]
  })
  const wood=new T.ShaderMaterial({uniforms:{skyTint:islandNight.sky},
    vertexShader:`attribute vec3 shade;varying vec3 tint;
    void main(){tint=shade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 skyTint;
varying vec3 tint;
    void main(){gl_FragColor=vec4(tint*skyTint,1.);}`
  })
  const frame=new T.BufferGeometry()
  frame.setAttribute('position',new T.BufferAttribute(positions,3))
  frame.setAttribute('shade',new T.BufferAttribute(colors,3,true))
  frame.setIndex(new T.BufferAttribute(indices,1))
  // Write opaque depth before the terrain behind the tank.
  add(root,new T.Mesh(frame,wood)).renderOrder=-2
  const simple=solids.filter(b=>!b.detail).length
  solids.length=0

  // One alpha-tested atlas for labels, bubbles and swimming fish.
  const coords=new T.BufferAttribute(new Float32Array(faces.length*12),3)
  const corners=[[-.5,.5],[.5,.5],[-.5,-.5],[.5,-.5]]
  function quad(face,m){
    const a=m.elements
    for(let j=0;j<4;j++){
      const [x,y]=corners[j]
      coords.setXYZ(face.index*4+j,x*a[0]+y*a[4]+a[12],x*a[1]+y*a[5]+a[13],x*a[2]+y*a[6]+a[14])
    }
  }
  if(faces.length){
    const cols=Math.ceil(Math.sqrt(atlasItems.size)),rows=Math.ceil(atlasItems.size/cols)
    const atlas=canvas(tile*cols,tile*rows),uv=[],indices=[]
    for(const item of atlasItems.values()){
      const x=item.index%cols*tile+2,y=Math.floor(item.index/cols)*tile+2
      atlas.drawImage(item.image,x,y,tile-4,tile-4)
      item.u=x/atlas.canvas.width;item.v=1-y/atlas.canvas.height;item.image=null
    }
    for(const face of faces){
      const k=face.index*4
      indices.push(k,k+2,k+1,k+2,k+3,k+1)
      for(const [x,y] of corners)uv.push(face.tile.u+(x+.5)*(tile-4)/atlas.canvas.width,face.tile.v+(y-.5)*(tile-4)/atlas.canvas.height)
      if(face.fixed)quad(face,face.fixed)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',coords);geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices)
    const map=tex(atlas.canvas)
    map.colorSpace=T.NoColorSpace
    const cutouts=new T.ShaderMaterial({
      side:T.DoubleSide,uniforms:{skyTint:islandNight.sky,sheet:{value:map}},
      vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform vec3 skyTint;
uniform sampler2D sheet;varying vec2 coord;
      void main(){
        vec4 ink=texture2D(sheet,coord);
        if(ink.a<.38)discard;
        gl_FragColor=vec4(ink.rgb*skyTint,1.);
      }`
    })
    cutouts.map=map
    const mesh=add(root,new T.Mesh(geometry,cutouts))
    mesh.renderOrder=-1;mesh.frustumCulled=false
  }
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),pos=new T.Vector3(),size=new T.Vector3(),rotation=new T.Quaternion()
  // Cull only if a complete cross-section between the camera and the
  // tank consists of solid opaque cells. Windows and gaps remain visible.
  function blocked(cam,school){
    if(!world||cam.isOrthographicCamera)return false
    const center=school.sphere.center,e=school.extent
    const v=pos.subVectors(cam.position,center)
    const axis=Math.abs(v.x)>Math.abs(v.z)?0:2
    const k=Math.abs(v.y)>Math.abs(v.getComponent(axis))?1:axis
    const i=(k+1)%3,j=(k+2)%3
    const delta=v.getComponent(k),distance=Math.abs(delta),step=Math.sign(delta)
    const cell=[0,0,0]
    for(let h=e[k]+.5;h<distance;h++){
      const u=(h-e[k])/(distance-e[k]),t=(h+e[k])/(distance+e[k])
      cell[k]=Math.floor(center.getComponent(k)+h*step)
      const lo=a=>Math.floor(center.getComponent(a)+Math.min(u*v.getComponent(a),t*v.getComponent(a))-e[a]*(1-u))
      const hi=a=>Math.floor(center.getComponent(a)+Math.max(u*v.getComponent(a),t*v.getComponent(a))+e[a]*(1-u))
      let solid=true
      for(let x=lo(i);solid&&x<=hi(i);x++)for(let z=lo(j);z<=hi(j);z++){
        cell[i]=x;cell[j]=z
        const id=world.get(...cell)
        if(!IslandBlocks.list[id]?.solid||id===8||id===14){solid=false;break}
      }
      if(solid)return true
    }
    return false
  }
  function tick(cam){
    if(!schools.length||document.hidden)return
    cam.updateMatrixWorld()
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    const now=performance.now()*.001
    let near=false,changed=false
    for(const school of schools){
      const {sphere,p,n,W,H,D}=school
      if(!frustum.intersectsSphere(sphere))continue
      const far=cam.position.distanceToSquared(sphere.center)>324
      if(!far&&blocked(cam,school))continue
      if(!far)near=true
      if(far&&school.far)continue
      school.far=far;changed=true
      const t=far?0:now
      rotation.copy(p.quaternion).invert().multiply(cam.quaternion)
      pos.set(0,0,1).applyQuaternion(rotation)
      const a=Math.atan2(pos.x,pos.z),e=Math.asin(Math.min(1,Math.abs(pos.y)))
      for(let i=0;i<school.air.length;i++){
        const u=(i*.382+t*.18)%1
        pos.set((i%n+.23)-W+.05*sin(i+u*7),.44+u*(H-.59),-.11+.08*sin(i))
        quad(school.air[i],matrix.compose(pos,rotation,size.setScalar(far?0:.019+.032*(i%5)/4)).premultiply(p.matrix))
      }
      for(const {i,w,aspect,face} of school.fish){
        const col=i%3,row=Math.floor(i/3),side=n===4?col-1:0
        let u=t*(.77+i*.068)+[.15,2.6,4.19,3.9,5.7,1.2][i],v=cos(u),q=Math.abs(sin(a)),top=sin(e)
        let X=n===4?side*1.134+(.666-w/2)*sin(u):n===2?(i===0?.33*sin(u):(i===1?-.44:.44)+.14*sin(u)):.13*sin(u)
        let Y=n===4?1.27-row*.491:n===2?(i===0?1.137:.739):.81
        let Z=n===4?-side*.328*Math.sign(sin(a)*cos(a)||1)+(row-.5)*.036:n===2?(i-1)*.207:0
        // Narrow the school at grazing angles to keep three distinct columns.
        let scale=1-(n===4?.59:n===2?.46:.12)*q**3
        let width=w*scale*(.78+.22*q),height=w*scale*aspect
        // Limit the entire oriented rectangle to the inside of the glass.
        const axes=matrix.makeRotationFromQuaternion(rotation).elements
        let ex=(Math.abs(axes[0])*width+Math.abs(axes[4])*height)/2
        let ez=(Math.abs(axes[2])*width+Math.abs(axes[6])*height)/2
        const fit=Math.min(1,(W-.088)/ex,(D-.074)/ez)
        width*=fit;height*=fit;ex*=fit;ez*=fit
        let limit=(v,max)=>Math.max(-max,Math.min(max,v))
        X=limit(X,W-.088-ex)
        let depthSwing=n===4?-.051*Math.sign(sin(a)*cos(a)||1)*q:.015
        if(n===2)Z=(i===0?0:i===1?.17:-.17)*Math.sign(sin(a)*cos(a)||1)
        let overhead=n===2?(i===0?-.16:.16):n===1?0:(row-.5)*.47
        Z=limit(Z*(1-top)+overhead*top+depthSwing*sin(u),D-.074-ez)
        Y-=Math.min(.114,top*.46)*(n===4&&row===0?1:0)

        const turn=(v<0?-1:1)*(.55+.45*Math.min(1,Math.abs(v)*5))
        size.set(width*turn*(cos(a)>=0?1:-1),height,1)
        pos.set(X,Math.min(H-.147-height/2,Y+.039*sin(u*1.83+i)),Z)
        quad(face,matrix.compose(pos,rotation,size).premultiply(p.matrix))
      }
    }
    frame.setDrawRange(0,near?indices.length:simple*36)
    if(changed)coords.needsUpdate=true
  }
  scene.add(root)
  return {tick,dispose(){
      scene.remove(root)
      for(const m of root.children){
        m.dispose?.();m.material.map?.dispose();m.material.dispose()
        if(m.geometry!==cube&&m.geometry!==plane)m.geometry.dispose()
      }
      cube.dispose();plane.dispose()
    }}
}
