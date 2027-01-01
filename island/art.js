'use strict';
const T=THREE, paints=IslandBlocks.list.slice(1,68).map(d=>d.paint);
for(const {t,ore,color} of IslandBlocks.textures)paints.push(color||paints[(ore?3:t)-1]);
function tile(type,side){
  const c=document.createElement('canvas');c.width=c.height=32;
  const g=c.getContext('2d');
  function rect(color,...args){g.fillStyle=color;g.fillRect(...args)}
  rect(paints[type-1],0,0,32,32);
  const design=IslandBlocks.textures[type-68]
  if(design?.color){
    const p=design.pattern,shadow='#35274547',shine='#ffffff70'
    if(!p)return c
    if(p==='葉'){
      let seed=type*937+side
      const next=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return seed>>>16}
      for(let j=0;j<56;j++)rect(j%2?'#fff4':'#80313538',next()%32,next()%32,2+next()%4,2+next()%4)
      return c
    }
    if(p==='音符'){
      if(side===1){
        rect('#fff',7,19,10,7);rect('#fff',15,6,3,17);rect('#fff',18,7,6,4);rect('#fff',22,10,3,4)
      }else if(!side){
        const bits=['010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111'][design.digit-1]
        for(let j=0;j<15;j++)if(bits[j]==='1')rect('#fff',10+j%3*4,6+Math.floor(j/3)*4,4,4)
      }
      return c
    }
    if(p.includes('木')){
      const step=p==='木地板'?4:8
      for(let y=0;y<32;y+=step){
        rect('#50341945',0,y,32,1)
        rect('#61360d24',(y*3+3)%22,y+2,9,1)
        if(y%3===0)rect('#583a222b',(y*5+6)%32,y,1,step)
        if(step===8)rect('#fff2',y%14,y+5,16,1)
      }
      return c
    }
    if(p==='磁磚'||p==='條紋壁紙'){
      for(let j=0;j<32;j+=16){
        rect('#ffffffaa',j,0,p==='磁磚'?1:8,32)
        if(p==='磁磚')rect('#fff',0,j,32,1)
      }
      return c
    }
    if(p==='竹牆'){
      for(let x=0;x<32;x+=8){
        rect('#275c2540',x,0,1,32);rect('#fff3',x+2,0,2,32)
        rect('#477925',x,x*3%32,8,2);rect('#ebff9966',x,x*3%32+2,8,1)
      }
      return c
    }
    for(let i=0;i<32;i+=8){
      if(p==='白磚'){
        rect(shadow,0,i,32,1);rect(shadow,i*3%32,i,1,8)
      }else if(p==='瓦'){
        rect(shadow,i,0,2,32);rect(shine,i+2,0,2,32)
        rect(shadow,i,i%16,8,2)
      }else if(p==='花壁紙'){
        for(let j=i%16;j<32;j+=16){rect('#fff',i,j+2,7,3);rect('#fff',i+2,j,3,7);rect('#fc3',i+2,j+2,3,3)}
      }else for(let j=0;j<8;j++){
        const x=i+j,k=p==='葉'?4:p==='混凝土'?1:2
        rect(j%2?shine:shadow,x,p==='大理石'?Math.floor(x*.75)+i%3:(x*x*7+5*x)%32,k,k)
      }
    }
    return c
  }
  if(type===1&&side)rect(paints[1],0,side===2?0:9,32,32);
  for(let i=0;i<35;i++){
    const x=(i*19+type*7)%32,y=(i*i*7+i*13+type)%31;
    rect(i%3?'#ffffff23':'#50220919',x,y,type===5?2:4,type===5?9:3);
  }
  if(type===1&&side===1)for(let i=0;i<8;i++)rect('#82c451',4*i,7,4,2+i*3%5);
  if(type===5&&side!==1)for(let i=2;i<16;i+=5){g.strokeStyle='#8e542e';g.lineWidth=2;g.strokeRect(i,i,32-2*i,32-2*i)}
  if(type===7)for(let i=0;i<4;i++){
    rect('#ffd6ae',0,i*8,32,2);
    for(let x=i%2*8;x<32;x+=16)rect('#ffd6ae',x,i*8,2,8);
  }
  if(type===8){
    g.clearRect(3,3,26,26);
    for(let i=0;i<10;i++)rect('#e3ffff',5+i,15-i,3,3);
    rect('#ffffff',19,22,6,2);
  }
  if(type===12){
    rect('#ffad36',0,0,32,32);rect('#fff486',3,3,26,26);
    rect('#fffde1',7,7,18,18);
  }
  if(type===13)for(let i=4;i<32;i+=12){rect('#cce6ff',i,7,2,8);rect('#cce6ff',i-3,10,8,2)}
  if(type===14)for(let i=0;i<32;i++){rect('#baffff',i,28-i,4,4);rect('#e4ffff',i,15-i,2,2)}
  if(type===15)for(let i=0;i<32;i++){rect('#ab3826',i,5+3*Math.sin(i/3),1,7);rect('#ffdc43',i,18+4*Math.cos(i/4),1,5)}
  if(type===20)for(let i=0;i<32;i+=8){rect('#995326',0,i,32,1);rect('#ae642f',i+2,i+3,2,2)}
  if(type===21)for(let i=0;i<32;i+=16){rect('#555d74',0,i,32,2);rect('#555d74',i+6,i,2,16)}
  if(type===22)for(let i=0;i<32;i+=8){rect('#285076',i,0,3,32);rect('#72afcc',i+3,0,2,32);rect('#23466d',0,i*2,32,2)}
  if(type===23)for(const i of [2,26])for(const j of [2,26]){rect('#536e86',i,j,4,4);rect('#ebffff',i,j,3,2)}
  if(type===24)for(const [x,y] of [[0,14],[7,9],[14,5],[20,13]])rect('#fff',x,y,12,11);
  if(type===25||type===26)for(let i=0;i<4;i++)for(let j=0;j<4;j++)rect(type===25?['#76eede','#2288a6','#fff7cf'][(i+2*j)%3]:'#5287ce',i*8,j*8,7,7);
  const texture=IslandBlocks.textures[type-68];
  if(texture?.pattern){
    const kind=texture.pattern,ink='#503344';
    const rainbow=['#ed4356','#ff902c','#ffdc44','#42c678','#3887ec','#9353d4'];
    const stamp=(x,y,rows,color)=>rows.forEach((row,j)=>[...row].forEach((v,i)=>{
      if(v==='1')rect(color,x+i,y+j,1,1);
    }));
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){
      const u=x%8,v=y%8;
      const color=kind==='彩虹'?rainbow[Math.floor((x+.5)*6/32)]:
        kind==='條紋'?['#ee5980','#fff1cc'][+(u>=2&&u<6)]:
        kind==='格子'?['#fff1c8','#fe9b8c','#bb4266'][+(u>=2&&u<6)+ +(v>=2&&v<6)]:
        kind==='圓點'?((u-3.5)**2+(v-3.5)**2<7?'#fff3b5':'#2fadaf'):
        kind==='星空'?'#302669':'#ffcc99';
      rect(color,x,y,1,1);
      if((x+y)%4===0)rect('#ffffff14',x,y,1,1);
    }
    if(kind==='寵物腳印')for(const [x,y] of [[2,2],[18,2],[10,18]]){
      for(const [i,j] of [[0,3],[3,0],[7,0],[10,3]])rect(ink,x+i,y+j,2,3);
      stamp(x+2,y+4,['00111100','01111110','01111110','11111111','11111111','01100110'],ink);
    }
    if(kind==='星空')for(const x of [0,16])for(const y of [0,16]){
      stamp(x+3,y+3,['0000110000','0000110000','0001111000','0001111000','1111111111','1111111111','0001111000','0001111000','0000110000','0000110000'],'#ffdc5a');
      for(const i of [1,13])for(const j of [1,13])rect('#bbdcff',x+i,y+j,2,2);
    }
    return c;
  }
  if(texture?.wool)for(let x=0;x<32;x+=4)for(let y=0;y<32;y+=4)
    rect((x+y)%8?'#ffffff35':'#49285126',x,y,3,2);
  if(texture?.glass){
    g.clearRect(3,3,26,26);
    for(let j=0;j<11;j++)rect(paints[type-1],6+j,17-j,2,2);
    rect('#ffffff',19,22,6,2);
  }
  if(texture?.ore)for(const [j,[x,y]] of [[4,6],[11,4],[19,11],[9,20],[22,23]].entries()){
    rect('#475669',x-1,y,7,7);
    rect(paints[(texture.rainbow?[9,27,10,28,29][j]:texture.t)-1],x,y,6,6);
    rect('#ffffff75',x,y,5,1);
  }
  if(type===60)[9,27,10,28,11,29].forEach((t,i)=>rect(paints[t-1],0,i*5.34,32,6));
  rect('#ffffff38',0,0,32,1);rect('#ffffff25',0,0,1,32);
  rect('#37232118',31,0,1,32);rect('#37232118',0,31,32,1);
  return c;
}
// Keep the original atlas dimensions and UVs. Fixtures use vertex RGB over
// the unused top row of the last solid nest swatch.
const atlas=document.createElement('canvas'),count=68+IslandBlocks.textures.length;
atlas.width=count*32;atlas.height=96;
for(let i=0;i<count;i++)for(let j=0;j<3;j++)atlas.getContext('2d').drawImage(tile(i+1,j),32*i,32*j);
const neutralTile=atlas.getContext('2d')
neutralTile.fillStyle='#fff';neutralTile.fillRect((count-1)*32,0,32,32)
// Visual pieces only. Keep the shared world hit boxes unchanged.
function displayPieces(v,model,thumbnail=false){
  const views=IslandBlocks.list[v.type].views
  const d=IslandBlocks.list[v.type]
  if(views||d.units||d.fixture||d.nest){
    const pieces=views?.[v.rot]||model
    // Recess only coincident, overlapping surfaces. Keep world contacts intact.
    const result=[]
    for(const source of pieces){
      const b=source.slice()
      for(const a of result){
        for(let k=0;k<6;k++){
          const u=(k+1)%3,w=(k+2)%3
          if(Math.abs(a[k]-b[k])<1e-6&&b[u]<a[u+3]&&a[u]<b[u+3]&&b[w]<a[w+3]&&a[w]<b[w+3])
            b[k]+=(k<3?1:-1)*.035
        }
      }
      result.push(b)
    }
    if(d.food&&!thumbnail)for(const b of result)for(let k=0;k<6;k++)b[k]=b[k]*.7+(k%3===1?0:2.4)
    return result
  }
  if(v.type===239){
    const pieces=[[2,0,6.55,14,2,9.45,32],[2,1.8,6.55,14,2.2,9.45,10],
      [6.6,2.2,7,9.4,5,9,10],[5,4,7,11,6,9,10],[4.5,6,7,11.5,13,9,10]]
    if(thumbnail)pieces.push([3,12,7,13,14,9,10],[1,11,7,15,12,9,10],
      [1,8,7,2,11,9,10],[14,8,7,15,11,9,10],[2,7,7,14,8,9,10],[5,6,6.8,11,12,9.2,13])
    return pieces.map(b=>{
      let [x,y,z,X,Y,Z,t]=b
      for(let j=0;j<v.rot;j++)[x,z,X,Z]=[z,16-X,Z,16-x]
      return [x,y,z,X,Y,Z,t]
    })
  }
  if(v.type===240||v.type===241){
    const wood=model.map(b=>[...b.slice(0,6),[34,5].includes(b[6])?20:b[6]])
    return wood
  }
  return model
}
function cubeIcon(type,rot=0){
  const c=document.createElement('canvas');c.width=c.height=144;
  const g=c.getContext('2d'),d=IslandBlocks.list[type],v=IslandBlocks.variants[IslandBlocks.codeOf(d,rot%4,rot>>2)];
  const parts=v.parts.flatMap(({model},i)=>displayPieces(v,model,true).map(b=>{
    const a=b.slice();for(let j=0;j<6;j++)a[j]+=16*v.offsets[i][j%3];return a;
  }));
  const project=(x,y,z)=>[x*.95-z*.69,x*.38+z*.5-y*1.14]
  const slopePoint=(x,y,z,h)=>{
    const u=v.rot%2?x:z
    if(d.ridge&&h&&y)return project(x,y-Math.abs((v.rot>=2?16-u:u)-8)*.875,z)
    return project(x,y-(h&&(!d.slope||y)?h*((v.rot>=2?16-u:u)-(d.slope?0:3))/(d.slope?16:13):0),z)
  }
  const points=parts.flatMap(([x,y,z,X,Y,Z,,,,,h])=>[x,X].flatMap(a=>[y,Y].flatMap(b=>[z,Z].map(c=>slopePoint(a,b,c,h)))))
  const bounds=[0,1].map(i=>[Math.min(...points.map(p=>p[i])),Math.max(...points.map(p=>p[i]))]);
  const k=130/Math.max(24,...bounds.map(([a,b])=>b-a));
  g.translate(...bounds.map(([a,b])=>72-k*(a+b)/2));g.scale(k,k);
  const depth=b=>b[0]+b[3]+b[1]+b[4]+1.35*(b[2]+b[5]);
  for(const [x,y,z,X,Y,Z,t,,tilt,,fall] of parts.sort((a,b)=>depth(a)-depth(b))){
    function face(row,shade,p,u,v){
      if(d.nest||d.fixture||tilt){
        g.save()
        if(tilt){
          const axis=rot%2?2:0,theta=tilt*([1,2].includes(rot%4)?-1:1)
          const center=project((x+X)/2,(y+Y)/2,(z+Z)/2)
          const axisX=axis===2?-.69:.95,axisY=axis===2?.5:.38
          g.translate(...center);g.transform(axisX,axisY,0,-1.14,0,0)
          g.rotate(theta);g.transform(1/axisX,axisY/(1.14*axisX),0,-1/1.14,0,0)
          g.translate(-center[0],-center[1])
        }
        const radius=.035
        g.beginPath()
        for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
          g.lineTo(p[0]+a*u[0]+b*v[0],p[1]+a*u[1]+b*v[1])
        }
        g.closePath();g.lineJoin='round';g.lineWidth=radius*2
        const color=new T.Color(paints[t-1]).multiplyScalar(1-shade*1.8)
        g.strokeStyle=g.fillStyle=color.getStyle();g.stroke();g.fill();g.restore();return
      }
      g.save();g.transform(...u,...v,...p);
      g.drawImage(atlas,(t-1)*32,row*32,32,32,0,0,1,1);
      g.fillStyle='rgba(20,32,65,'+shade+')';g.fillRect(0,0,1,1);g.restore();
    }
    if(fall){
      const poly=(shade,...points)=>{
        g.beginPath()
        for(const pt of points)g.lineTo(...slopePoint(...pt,fall))
        g.closePath();g.fillStyle=new T.Color(paints[t-1]).multiplyScalar(shade).getStyle();g.fill()
      }
      poly(.78,[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z])
      poly(.54,[X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z])
      poly(1,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z])
      continue
    }
    face(1,.09,project(x,Y,Z),project(X-x,0,0),project(0,y-Y,0));
    face(1,.28,project(X,Y,Z),project(0,0,z-Z),project(0,y-Y,0));
    face(0,0,project(x,Y,z),project(X-x,0,0),project(0,0,Z-z));
  }
  // Paint the inset details last so the isometric front cannot cover them.
  if(d.slots&&!d.nest&&rot===0){
    const front=(x,y,z,w,h,color)=>{
      g.save();g.transform(...project(w,0,0),...project(0,-h,0),...project(x,y,z))
      g.fillStyle=color;g.fillRect(0,0,1,1);g.restore()
    }
    if(d.fish){
      const w=d.width*16,print=d.fish==='print',z=print?2:15.5
      front(0,16,z,w,16,print?'#643921':'#243653')
      front(.8,15,z,w-1.6,print?14:11,print?'#fff0bd':'#28b7d6')
      if(print)front(w-4,5,z,2,2,'#c73c26')
      else {front(0,4,z,w,1,'#ffc057');front(1,15,z,w-2,1,'#bcffff')}
      for(let i=0;i<d.slots;i++){
        const x=w*(i+.5)/d.slots,c=print?'#313437':i%2?'#fff5ac':'#ff8c32'
        front(x-2,11,z,5,3,c);front(x-3.6,11,z,1.6,3,c);front(x+1,10.5,z,.75,.75,print?'white':'#242338')
      }
    }
    if(type===239)front(5.3,12,9.3,5.4,5.4,'#ffedb5')
    if(type===240){
      front(1,15,2,14,14,'#fff7d7');front(5,13,2,6,6,'#eab844')
      front(3,6,2,10,1.3,'#884e33');front(5,3.8,2,6,1.6,'#382640')
    }
    if(type===241)for(let j=0;j<3;j++){
      front(2+j*10,13.7,14,8,8,'#ffe7ab')
      front(2+j*10,5.7,14,8,1.6,['#74c0fc','#7243bf','#921632'][j])
    }
  }
  return c;
}
function createTerrain(scene,world){
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.NearestFilter;map.minFilter=T.LinearFilter;map.generateMipmaps=false;
  const material=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.45,side:T.DoubleSide});
  const {size,height,chunk:C}=world,R=size/C,bottom=islandSize.minY,depth=height-bottom;
  const chunks=[],lights=Array.from({length:R*R},()=>[]);
  const lighting=islandLighting(world,chunks)
  islandNight.terrain(material)
  // One batch for the soft halos, independent of the number of lamps.
  const halos=new T.Points(new T.BufferGeometry(),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`void main(){
      vec4 v=modelViewMatrix*vec4(position,1.);
      float d=length(v.xyz);
      v.xyz*=max(.03,1.-.9/d);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(1450./max(d,.1),1.,260.);
    }`,
    fragmentShader:`void main(){
      float r=length(gl_PointCoord-.5)*2.;
      gl_FragColor=vec4(1.,.68,.16,.58*pow(max(0.,1.-r),2.));
    }`
  }));
  scene.add(halos);
  // One batch for outdoor bulbs. Keep their geometry stable throughout the cycle.
  const autoLights=lights.map(()=>[])
  const bulbs=new T.Points(new T.BufferGeometry(),new T.ShaderMaterial({
    uniforms:{outdoor:islandNight.outdoor},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute float radius;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float d=max(.1,length(p.xyz));
        p.xyz*=max(.03,1.-radius*.3/d);
        gl_Position=projectionMatrix*p;
        gl_PointSize=min(220.,radius*1300./d);
      }`,
    fragmentShader:`uniform float outdoor;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(1.,.8,.43,outdoor*.51*pow(max(0.,1.-r),2.5));
      }`
  }))
  scene.add(bulbs)
  const {faces}=IslandBlocks
  // Bake local quads once. Skip covered full faces at chunk boundaries.
  const lampOffsets=[[0,0,0],...faces.map(f=>f.slice(0,3))];
  const templates=new Map();
  const luminous=c=>{
    const v=IslandBlocks.variants[c&4095],d=IslandBlocks.list[v.type];
    return d.glow||d.lamp&&v.state;
  };
  function bake(c){
    const d=IslandBlocks.list[IslandBlocks.variants[c&4095].type],quads=[];
    for(const b of displayPieces(IslandBlocks.variants[c&4095],world.part(c).model))for(let f=0;f<6;f++){
      const a=faces[f],row=f===0?0:f===1?2:1,verts=[];
      const axis=[1,1,0,0,2,2][f],outer=f%2?b[axis]===0:b[axis+3]===16;
      for(let k=0;k<4;k++){
        const u=+(k===1||k===2),v=+(k>=2);
        for(let j=0;j<3;j++)verts.push((a[9+j]+a[3+j]*u+a[6+j]*v?b[j+3]:b[j])/16);
        verts.push((b[6]-1+.02+.96*u)/count,1-(row+.98-.96*v)/3,luminous(c)?1:a[12]*(row&&!v?.84:1));
      }
      if(d.food&&b[1]===0&&Math.abs(b[3]-b[0]-9.8)<.01){
        // Split the plate into an octagonal top and base plus eight edge strips.
        if(f!==0)continue
        const ring=[[1,5],[5,1],[11,1],[15,5],[15,11],[11,15],[5,15],[1,11]]
        const vertex=(i,high)=>[(2.4+ring[i][0]*.7)/16,b[high?4:1]/16,(2.4+ring[i][1]*.7)/16]
        const emit=(points,shade)=>quads.push({a,outer:false,verts:points.flatMap(p=>[...p,verts[3],verts[4],shade])})
        for(let j=0;j<8;j++){
          const k=(j+1)%8
          emit([vertex(j,false),vertex(j,true),vertex(k,true),vertex(k,false)],.68+.13*Math.cos(j))
        }
        for(const ids of [[0,1,2,3],[0,3,4,7],[7,4,5,6]]){
          emit(ids.map(j=>vertex(j,true)).reverse(),1)
          emit(ids.map(j=>vertex(j,false)),.62)
        }
        continue
      }
      if(d.fixture||b[8]){
        const pigment=d.fixture?new T.Color(paints[b[6]-1]):null
        for(let k=0;k<24;k+=6){
          if(d.fixture){verts[k+3]=(count-.5)/count;verts[k+4]=.85}
          if(b[8]){
            const rot=IslandBlocks.variants[c&4095].rot,axis=rot%2?2:0
            const angle=b[8]*([1,2].includes(rot)?-1:1),cos=Math.cos(angle),sin=Math.sin(angle)
            const x=(b[axis]+b[axis+3])/32,y=(b[1]+b[4])/32,u=verts[k+axis]-x,v=verts[k+1]-y
            verts[k+axis]=x+cos*u-sin*v;verts[k+1]=y+sin*u+cos*v
          }
        }
        quads.push({a,outer:false,pigment,core:b[7],verts})
        continue
      }
      if(b[10]){
        const r=IslandBlocks.variants[c&4095].rot
        for(let k=0;k<24;k+=6){
          const z=verts[k+(r%2?0:2)]
          if((d.slope||d.ridge)&&verts[k+1]===0)continue
          verts[k+1]-=Math.max(0,-b[10])/16+b[10]/16*((r>=2?1-z:z)*16-(r>=2?16-b[r%2?3:5]:b[r%2?0:2]))/(b[r%2?3:5]-b[r%2?0:2])
        }
      }
      // For a repeated extrusion the neighbouring end cap is identical.
      // Keep decorative edges and asymmetric parts (doors, arms, handles).
      const cap=!b[10]&&outer&&!d.solid&&!d.fit&&b[axis]===0&&b[axis+3]===16
      const keys=[]
      for(let k=0;k<24;k+=6)keys[k]=lighting.anchor(0,0,0,a,verts,k)-lighting.index(0,0,0)
      quads.push({a,outer:outer&&!b[10],cap,keys,verts,top:!row&&d.solid&&!d.glow});
    }
    // Flatten the pixel faces once per variant. A dense street can
    // reuse the same UVs, pigment and light anchor thousands of times.
    if(d.fixture){
      const size=quads.length*4
      const xyz=new Float32Array(size*3),tex=new Float32Array(size*2)
      const colors=new Uint8Array(size*3),emission=new Uint8Array(size)
      let i=0
      for(const {verts:b,pigment,core} of quads)for(let k=0;k<24;k+=6,i++){
        xyz[i*3]=b[k];xyz[i*3+1]=b[k+1];xyz[i*3+2]=b[k+2]
        tex[i*2]=b[k+3];tex[i*2+1]=b[k+4]
        const gain=255*b[k+5]
        colors[3*i]=gain*pigment.r;colors[3*i+1]=gain*pigment.g;colors[3*i+2]=gain*pigment.b
        emission[i]=core?(d.auto?255:128):d.type===254?128:0
      }
      quads.fixture={xyz,tex,colors,emission,size}
    }
    templates.set(c,quads);return quads;
  }
  let max=0,pos,uv,rgb,idx,lamp,anchors,owners;
  function reserve(size){
    if(size<=max)return;
    max=Math.max(size,16384);
    owners=new Uint32Array(max/4);pos=new Float32Array(max*3);uv=new Float32Array(max*2);
    lamp=new Uint8Array(max*4);anchors=new Uint32Array(max);rgb=new Uint8Array(max*3);idx=new Uint32Array(max*1.5);
    for(let i=0;i<max;i+=4)idx.set([i,i+1,i+2,i,i+2,i+3],i*1.5);
  }
  const {get}=world,occupied=new Int16Array(C*C*depth*4);
  // scan() returns cells in ascending Y. Reuse the unchanged prefix/suffix
  // of the previous mesh, including when the edit creates an empty layer.
  const layers=[];
  function rebuild(id,range){
    const old=chunks[id]?.geometry;
    const cached=old&&range&&!pending.includes(id);
    const from=cached?range.from:bottom,to=cached?range.to:height;
    const offsets=layers[id]??=new Uint32Array(depth+1);
    const X=id%R*C,Z=Math.floor(id/R)*C,minY=world.minY,side=world.size,lit=world.lit[id];
    let n=0,size=0,high=0,pad=0;
    const length=world.scan(X,Z,occupied),previous=lights[id];
    const priorAuto=autoLights[id]
    autoLights[id]=[]
    lights[id]=[];
    for(let i=3;i<length;i+=4){
      let c=occupied[i]&65535;
      const d=IslandBlocks.list[IslandBlocks.variants[c&4095].type];
      if(d.link||d.stair)occupied[i]=c=world.shape(c,occupied[i-3],occupied[i-2],occupied[i-1]);
      size+=(templates.get(c)||bake(c)).length*4;
      high=Math.max(high,occupied[i-2]+1);
    }
    reserve(size);owners.fill(0,0,size/4)
    function copyVertices(start,end){
      if(end<=start)return;
      for(const [attribute,target] of [[old.attributes.position,pos],[old.attributes.lamp,lamp],[old.attributes.color,rgb],[old.attributes.uv,uv]]){
        const width=attribute.itemSize;
        target.set(attribute.array.subarray(start*width,end*width),n*width);
      }
      owners.set(old.userData.owners.subarray(start/4,end/4),n/4)
      anchors.set(old.userData.anchors.subarray(start,end),n);n+=end-start;
    }
    if(cached)copyVertices(0,offsets[from-bottom]);
    let layer=from;
    for(let i=0;i<length;i+=4){
      const x=occupied[i],y=occupied[i+1],z=occupied[i+2],c=occupied[i+3]&65535;
      const type=IslandBlocks.variants[c&4095].type;
      const def=IslandBlocks.list[type]
      const offset=def.fit?world.fit(c,x,y,z):null
      const X0=offset?x+offset[0]:x,Y0=offset?y+offset[1]:y,Z0=offset?z+offset[2]:z
      if(offset){high=Math.max(high,Y0+1);if(offset[0]||offset[2])pad=1}
      if(def.auto){
        if(type===253){
          const alongZ=IslandBlocks.variants[c&4095].rot%2
          for(let i=-1;i<=1;i++)autoLights[id].push(x+.5+(alongZ?0:i*.4),y+.4+.16*i*i,z+.5+(alongZ?i*.4:0),.48)
        }else autoLights[id].push(X0+.5,Y0+(type===97?.78:.18),Z0+.5,1)
      }
      const emitter=def.fixture||luminous(c)&&!def.auto||type===87?world.light(c,x,y,z):null
      if(emitter&&!def.auto&&(type!==257||c>>12===2))lights[id].push(...emitter)
      if(y<from||y>=to||IslandBlocks.list[type].fish&&!world.localPlay)continue;
      while(layer<=y)offsets[(layer++)-bottom]=n;
      const variation=1-((x*71+z*31+y*43)%11)*.009;
      // Substitute only the cached surface template, after layer culling.
      const mineral=c===3&&y<=-6&&world.visibleOre?.(x,y,z);
      const surfaceCode=mineral?IslandBlocks.list[mineral].code:c;
      const quads=templates.get(surfaceCode)||bake(surfaceCode)
      // A fitted face can be outside the saved voxel. Retain its owner
      // through partial layer copies so a ray always edits the saved cell.
      const start=n/4
      if(quads.fixture){
        owners.fill(1+x+128*z+16384*(y-bottom),start,start+quads.length)
        const {xyz,tex,colors,emission,size}=quads.fixture
        uv.set(tex,2*n);rgb.set(colors,3*n)
        const cell=lighting.index(Math.floor(emitter[0]),Math.floor(emitter[1]),Math.floor(emitter[2])),warm=lighting.fields[0][cell]*31,auto=lighting.fields[1][cell]*31
        anchors.fill(cell|(6<<20)|(6<<23),n,n+size)
        for(let j=0;j<size;j++,n++){
          pos[n*3]=X0+xyz[3*j];pos[n*3+1]=Y0+xyz[3*j+1];pos[n*3+2]=Z0+xyz[3*j+2]
          lamp[4*n]=warm;lamp[4*n+1]=auto;lamp[4*n+2]=emission[j];lamp[4*n+3]=y<0?255:0
        }
        continue
      }
      const origin=lighting.index(x,y,z),translated=X0!==x||Y0!==y||Z0!==z
      const self=def.auto?255:luminous(c)||type===87?128:0
      for(const q of quads){
        const a=q.a,b=q.verts;
        if(q.outer&&!offset){
          const other=get(x+a[0],y+a[1],z+a[2]);
          if(y+a[1]<minY||other&&IslandBlocks.list[other].solid&&(other!==8||type===8))continue;
          // Coloured glass is transparent and non-solid. Cull paired panes
          // explicitly so the two coplanar internal faces never compete.
          if(def.glass&&IslandBlocks.list[other]?.glass)continue
          if(q.cap&&other===type&&world.raw(x+a[0],y+a[1],z+a[2])===c)continue
          if(y<0&&(x+a[0]<0||z+a[2]<0||x+a[0]>=side||z+a[2]>=side))continue;
        }
        let shade=1;
        if(y<0&&!luminous(c)){
          shade=Math.max(.55,.95+.02*y);
          // Light the exposed face from lamps in the adjoining air cell or its neighbours.
          const u=x+a[0],v=y+a[1],w=z+a[2];
          if(lit)for(const [i,j,k] of lampOffsets){
            const code=world.raw(u+i,v+j,w+k);
            if(code&&luminous(code)){shade=1.28;break}
          }
        }
        for(let k=0;k<24;k+=6,n++){
          pos[n*3]=X0+b[k];pos[n*3+1]=Y0+b[k+1];pos[n*3+2]=Z0+b[k+2];
          uv[n*2]=b[k+3];uv[n*2+1]=b[k+4];
          if(def.pattern==='葉'){
            const seed=Math.imul(Math.imul(x+1,743)^Math.imul(y+3,137)^Math.imul(z+7,823),0x9e3779b1)>>>28
            const j=(k+6*(seed%4))%24
            uv[n*2]=b[j+3];uv[n*2+1]=b[j+4]
          }
          let light=b[k+5]*variation;
          if(q.top){
            const adj=get(x+(k===6||k===12?1:-1),y+1,z)||get(x,y+1,z+(k>=12?-1:1));
            if(adj)light*=adj===12?1.35:.77;
            if(type===1)for(let dy=2;dy<=6;dy++)if(get(x,y+dy,z)===6){light*=.79;break}
          }
          anchors[n]=translated||!q.keys?lighting.anchor(X0,Y0,Z0,a,b,k):origin+q.keys[k]
          lighting.sample(anchors[n],lamp,4*n)
          lamp[4*n+2]=self
          lamp[4*n+3]=y<0?255:0
          rgb[3*n]=rgb[3*n+1]=rgb[3*n+2]=Math.min(255,light*shade*255);
        }
      }
      if(offset||def.art||def.nest||def.units)owners.fill(1+x+128*z+16384*(y-bottom),start,n/4)
    }
    while(layer<to)offsets[(layer++)-bottom]=n;
    if(cached){
      const shift=n-offsets[to-bottom];
      copyVertices(offsets[to-bottom],offsets[depth]);
      for(let j=to;j<=height;j++)offsets[j-bottom]+=shift;
    }else offsets[depth]=n;
    // Reuse CPU/GPU buffers when editing an existing chunk. drawRange also
    // limits ray picking to live triangles after a deletion.
    let mesh=chunks[id],g=mesh?.geometry;
    if(!g||g.attributes.position.count<n){
      const capacity=n+128;
      g?.dispose();
      g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(new Float32Array(capacity*3),3));
      g.userData.owners=new Uint32Array(capacity/4)
      g.userData.anchors=new Uint32Array(capacity)
      g.setAttribute('lamp',new T.BufferAttribute(new Uint8Array(capacity*4),4,true))
      g.setAttribute('color',new T.BufferAttribute(new Uint8Array(capacity*3),3,true));
      g.setAttribute('uv',new T.BufferAttribute(new Float32Array(capacity*2),2));
      const indices=capacity<65536?new Uint16Array(capacity*1.5):new Uint32Array(capacity*1.5);
      indices.set(idx.subarray(0,indices.length));
      for(let j=max;j<capacity;j+=4)indices.set([j,j+1,j+2,j,j+2,j+3],j*1.5);
      g.setIndex(new T.BufferAttribute(indices,1));
      g.boundingBox=new T.Box3(new T.Vector3(),new T.Vector3());
      g.boundingSphere=new T.Sphere();
      if(mesh)mesh.geometry=g;
      else {chunks[id]=new T.Mesh(g,material);scene.add(chunks[id])}
    }
    g.setDrawRange(0,n*1.5);
    g.boundingBox.min.set(X-pad,length?Math.min(0,occupied[1]):0,Z-pad);g.boundingBox.max.set(X+C+pad,high,Z+C+pad);g.boundingBox.getBoundingSphere(g.boundingSphere);
    function upload(attr,data){
      attr.array.set(data.subarray(0,n*attr.itemSize));attr.needsUpdate=true;
    }
    g.userData.owners.set(owners.subarray(0,n/4))
    g.userData.anchors.set(anchors.subarray(0,n))
    g.attributes.lamp.clearUpdateRanges()
    if(n)g.attributes.lamp.addUpdateRange(0,4*n)
    upload(g.attributes.lamp,lamp);upload(g.attributes.position,pos);upload(g.attributes.color,rgb);upload(g.attributes.uv,uv);
    return priorAuto.length!==autoLights[id].length||priorAuto.some((v,j)=>v!==autoLights[id][j])||previous.length!==lights[id].length||previous.some((value,j)=>value!==lights[id][j]);
  }
  function build(ids,range){
    let changed=!ids.length;
    for(const id of ids)if(rebuild(id,range))changed=true;
    if(!changed)return;
    const outdoor=new T.InterleavedBuffer(new Float32Array(autoLights.flat()),4)
    bulbs.geometry.dispose()
    bulbs.geometry=new T.BufferGeometry()
    bulbs.geometry.setAttribute('position',new T.InterleavedBufferAttribute(outdoor,3,0))
    bulbs.geometry.setAttribute('radius',new T.InterleavedBufferAttribute(outdoor,1,3))
    const coords=lights.flat();
    halos.visible=coords.length>0;
    halos.geometry.dispose();
    halos.geometry=new T.BufferGeometry();
    halos.geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  }
  let pending=[];
  function all(){
    lighting.reset()
    pending=lights.map((_,i)=>i).sort((a,b)=>distance(a)-distance(b));
    function distance(i){return (i%R+.5-R/2)**2+(Math.floor(i/R)+.5-R/2-5/C)**2}
    batch();
  }
  function batch(){
    if(!pending.length)return;
    const until=performance.now()+5;
    do{rebuild(pending.shift())}while(pending.length&&performance.now()<until);
    if(!pending.length)build([]);
  }
  const frustum=new T.Frustum(),matrix=new T.Matrix4(),near=[];
  function update(camera){
    batch();near.length=0;
    bulbs.visible=islandNight.outdoor.value>0&&bulbs.geometry.attributes.position?.count>0
    for(const obj of scene.children)if(obj.userData.nightTint)lighting.actor(obj.position,obj.userData.nightTint.value)
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const mesh of chunks)if(mesh){
      const box=mesh.geometry.boundingBox,d=box.distanceToPoint(camera.position);
      mesh.visible=d<42&&frustum.intersectsBox(box);
      if(d<15)near.push(mesh);
    }
  }
  all();return {lighting,chunks:near,build,all,update,map,halo:halos.material,quads:code=>templates.get(code)||bake(code),get ready(){return !pending.length}};
}
const colors=['#ff6846','#ffbd22','#24c999','#358aff','#9760ee','#ff70ac'];
const reduceIslandMotion=matchMedia("(prefers-reduced-motion: reduce)")
function createAvatar(options={}){
  const root=new T.Group(), joints={},paint=new T.MeshStandardMaterial({color:colors[options.color||0]});
  function joint(name,parent,x,y,z){
    const obj=joints[name]=new T.Group();parent.add(obj);obj.position.set(x,y,z);return obj;
  }
  function toy(parent,x,y,z,w,h,d,r,color){
    const geo=new T.BoxGeometry(w,h,d,6,6,6), p=geo.attributes.position;
    const lo=new T.Vector3(r-w/2,r-h/2,r-d/2),hi=lo.clone().negate();
    for(let i=0;i<p.count;i++){
      const v=new T.Vector3().fromBufferAttribute(p,i),c=v.clone().clamp(lo,hi);
      v.sub(c).setLength(r).add(c);p.setXYZ(i,v.x,v.y,v.z);
    }
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,color?new T.MeshStandardMaterial({color}):paint);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const body=joint('body',root,0,.58,0),head=joint('head',body,0,.76,0);
  joint('crown',head,0,.44,0);
  toy(body,0,.1,0,.68,.59,.53,.16);
  const hood=toy(head,0,0,0,1.04,.87,.92,.22);
  hood.material=paint.clone();
  const face=toy(head,0,-.03,.375,.89,.64,.23,.113,'#fff2cf');
  const eyes=[],hands=[],feet=[],palms=[];
  for(const s of [-1,1]){
    eyes.push(toy(head,s*.185,0,.49,.09,.145,.05,.024,'#222b49'));
    toy(head,s*.28,-.11,.487,.105,.052,.024,.011,'#ff957e');
    const hand=joint(s<0?'leftHand':'rightHand',body,s*.423,.25,0);
    hands.push(hand);toy(hand,0,-.19,0,.215,.46,.29,.105);
    palms.push(toy(hand,0,-.37,0,.218,.188,.285,.09,'#fff3d9'));
    const foot=joint(s<0?'leftFoot':'rightFoot',root,s*.19,0,0);
    feet.push(foot);foot.leg=toy(root,s*.19,.3,0,.26,.33,.295,.095,'#34436b');
    toy(foot,0,.105,.045,.307,.21,.425,.087,'#fff9e9');
  }
  const smile=new T.Mesh(new T.TorusGeometry(.078,.018,6,16,Math.PI),new T.MeshBasicMaterial({color:0x39263a}));
  smile.rotation.z=Math.PI;smile.position.set(0,-.069,.495);head.add(smile);
  const cloud=new T.Group();root.add(cloud);cloud.visible=false;
  for(const [x,y,w] of [[-.28,-.07,.44],[.29,-.06,.48],[0,-.03,.53]]){
    const puff=new T.Mesh(new T.BoxGeometry(w,x ? .17 : .24,x ? .44 : .56),new T.MeshBasicMaterial({color:x?0xc5f3ff:0xffffff}));
    puff.position.set(x,y,0);cloud.add(puff);
  }
  let lastTime,backFoot;
  // The rounded sole has a .087 radius and extends farther at the toe.
  function soleFloor(angle){
    const s=Math.sin(angle);
    return .087*(1-Math.cos(angle))+.1255*Math.abs(s)+.045*s;
  }
  function animate(t,phase,walk,air,land,wave,stride=0,step=null,rest=null,ladder=false,swim=false,fly=false,limits=null){
    const dt=lastTime==null?1:Math.min(.08,Math.max(0,t-lastTime));
    lastTime=t;
    cloud.visible=fly;
    const bob=fly ? .045*Math.sin(t*3):0;
    cloud.position.y=bob;
    const u=step?.u||0,lift=step?Math.min(1,step.height):0;
    const lean=lift*Math.sin(u*Math.PI),dip=lift*Math.sin(Math.min(1,u*2.8)*Math.PI);
    body.rotation.x=.18*lean+.075*stride*walk;
    const asleep=!!(rest&&IslandBlocks.list[rest.type].lie);
    // Fold the new packs flat against the torso on beds and chair backs.
    if(this.outfit?.[2]>40){
      const pack=this.gear[2];
      pack.scale.z=asleep?.18:rest?.58:1;
      pack.position.z=pack.cloth?(rest?-.31:-.4):rest?-.26*(1-pack.scale.z):0
      if(pack.jets)for(const jet of pack.jets)jet.visible=fly
      const cloth=pack.cloth?pack:pack.tails
      if(cloth){
        const moving=rest||reduceIslandMotion.matches||eco?0:walk
        cloth.rotation.x=moving*(.33+.3*stride+.15*Math.sin(phase*2))
        cloth.rotation.z=moving*.1*Math.sin(phase)
        cloth.scale.y=rest?.44:1
      }
    }
    body.position.z=asleep?-.26:.04*lean;
    head.position.z=asleep?.26:0;
    body.position.y=.58+.017*Math.sin(t*3)+(step?-(.037-.029*stride)*dip:walk*.035*Math.abs(Math.cos(phase)))-.115*land;
    if(fly){body.rotation.x=.11+.21*walk;body.position.y=.67+bob}
    head.rotation.z=.035*Math.sin(t*2);
    eyes.forEach(e=>e.scale.y=asleep||t%3.4<.13?.08:1);
    const walking=!air&&!step&&!rest&&!swim&&!fly&&!ladder;
    const swing=Math.sin(phase),beat=Math.cos(phase);
    if(!limits?.drop)backFoot=null;
    else if(backFoot==null)backFoot=swing>0?1:0;
    feet.forEach((f,i)=>{
      const a=phase+i*Math.PI;
      const oldZ=f.position.z,oldY=f.position.y-soleFloor(f.rotation.x),oldPitch=f.rotation.x,oldArm=f.arm??0;
      const side=i?-1:1,drive=side*swing*walk;
      // Sweep from the hip. Roll the boot from heel to toe on the
      // supporting half of the cycle and lift it on the return arc.
      const angle=-(.77+.085*stride)*drive;
      const lift=Math.max(0,side*beat);
      f.rotation.x=walking?angle*(.4+.24*lift):0;
      f.position.z=air?(i?.16:-.16):walking?-.47*Math.sin(angle):0;
      f.position.y=air?(i?.16:.04):walking?walk*(.115+.035*stride)*lift*lift:0;
      hands[i].rotation.x=air?-1.15:(.68+.27*stride)*drive;
      if(step&&!air){
        const front=i===step.foot,reach=Math.min(1,u/.46);
        const transfer=Math.min(1,Math.max(0,(u-.46)/.28));
        const h=step.height,remaining=step.remaining;
        if(front){
          f.position.y=Math.max(0,remaining-h*(1-reach**1.48))+.04*Math.sin(reach*Math.PI);
          const plant=Math.min(1,Math.max(0,(u-.42)/.18));
          const planted=Math.max(-.22,.42-step.travel);
          f.position.z=.07*reach*(1-plant)+planted*plant;
          f.rotation.x=-.28*Math.sin(reach*Math.PI);
        }else{
          // Stay on the lower tread until the leading shoe takes the load.
          // Raise the trailing boot before its toe crosses the riser.
          const push=transfer;
          f.position.y=remaining-h*(1-push);
          f.position.z=-.28*lean-.1*Math.sin(push*Math.PI);
          f.rotation.x=.24*lean;
        }
        hands[i].rotation.x=(front?.83:-1.24)*lean;
      }
      if(swim&&!rest&&!ladder&&!step){
        const stroke=Math.sin(t*5+i*Math.PI);
        body.rotation.x=.17+.14*walk;
        f.position.y=.13+.09*stroke;f.position.z=-.16+.13*stroke;
        hands[i].rotation.x=-1.32+.66*stroke;
      }
      if(fly){
        f.position.y=.12+bob;f.position.z=-.09-.2*walk;
        hands[i].rotation.x=-.65-.4*walk;
      }
      if(asleep){f.position.z=-.33;f.position.y=0;hands[i].rotation.x=0}
      if(rest&&IslandBlocks.list[rest.type].sit){
        f.position.set(f.position.x,.09,.58);hands[i].rotation.x=-.6;
      }
      if(ladder){
        f.position.y=.18+.16*Math.sin(a);
        hands[i].rotation.x=-2.4+.5*Math.sin(a);
      }
      if(walking&&limits){
        if(limits.toe!=null)f.position.z=Math.min(f.position.z,limits.toe);
        if(i===backFoot){
          // Hold the last supporting foot on the lip until gravity takes over.
          const plant=T.MathUtils.smoothstep(limits.drop,0,.58);
          f.position.z+=(-.35-f.position.z)*plant;
          f.position.y*=1-plant;
          f.rotation.x*=1-plant;
        }
      }
      // Limit changes across mode boundaries, including blocked flight.
      if(!rest&&!f.resting){
        const limit=(step?7:7.6)*dt;
        f.position.z=oldZ+T.MathUtils.clamp(f.position.z-oldZ,-limit,limit);
        f.rotation.x=oldPitch+T.MathUtils.clamp(f.rotation.x-oldPitch,-12*dt,12*dt);
        if(!step){
          const y=oldY+T.MathUtils.clamp(f.position.y-oldY,-6*dt,6*dt);
          f.position.y=walking&&side*beat<=0?0:y;
        }
        hands[i].rotation.x=oldArm+T.MathUtils.clamp(hands[i].rotation.x-oldArm,-14*dt,14*dt);
      }
      f.resting=!!rest;
      f.position.y+=soleFloor(f.rotation.x);
      const ankle=f.position.y+.16*Math.cos(f.rotation.x),hip=body.position.y-.12;
      const ankleZ=f.position.z+.16*Math.sin(f.rotation.x);
      const dy=hip-ankle,dz=body.position.z-ankleZ;
      f.leg.position.set(f.position.x,(ankle+hip)/2,(ankleZ+body.position.z)/2);
      f.leg.rotation.x=Math.atan2(dz,dy);
      f.leg.scale.y=Math.max(.25,Math.hypot(dy,dz)+.055)/.33;
      f.arm=hands[i].rotation.x;
      const blade=this.gear?.[4]
      // Face points toward +Z, so the anatomical right is local -X.
      if(i===(blade?.scale.x<0?0:1)){
        if(this.outfit?.[4]>=127){
          hands[i].rotation.x=T.MathUtils.clamp(hands[i].rotation.x*.46-wave*.95,-1.38,.29)
          blade.rotation.x=-.58-hands[i].rotation.x*.53-body.rotation.x
        }else hands[i].rotation.x-=wave*1.95
      }
    });
  }
  let base=options.color||0,shirt,hair;
  function setColor(i){
    base=i;paint.color.set(shirt||colors[i]);hood.material.color.set(hair||colors[i]);
  }
  function tint(c,h,skin){
    shirt=c;hair=h;setColor(base);
    face.material.color.set(skin||'#fff2cf');
    for(const palm of palms)palm.material.color.set(skin||'#fff3d9');
  }
  const nightTint=root.userData.nightTint={value:new T.Vector3(1,1,1)}
  const materials=new Set()
  root.traverse(o=>{if(o.material)materials.add(o.material)})
  for(const m of materials)islandNight.tint(m,nightTint)
  return {root,joints,animate,setColor,tint};
}