'use strict'
const islandNight=(()=>{
  const sky={value:new THREE.Vector3(1,1,1)},power={value:0},outdoor={value:0}
  const choices=['自動','一直白天','一直黑夜']
  let mode=0,offset=0,bright=false,sleep=false,previous='',supported=true,stars
  const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
  function save(k,v){try{localStorage.setItem(k,String(v))}catch{}}
  function local(){
    mode=Number(read('island-trial401-time'))||0
    bright=read('island-bright')==='1'
    supported=true;offset=0
  }
  local()
  function receive(m){
    if(m.kind==='start')supported=m.night===422
    if(m.kind==='start'||m.kind==='rules')mode=m.dayMode||0
    if(Number.isFinite(m.serverNow))offset=m.serverNow-Date.now()
  }
  function brightness(box,button){
    const label=()=> '夜晚亮一點：'+(bright?'開':'關')
    const b=button(box,label(),()=>{bright=!bright;save('island-bright',+bright);b.textContent=label()})
  }
  function settings(){
    panel('島上時間','自動時，十分鐘過一天。夜晚也很安全！',[
      ...choices.map((s,i)=>[(mode===i?'目前：':'')+s,()=>{mode=i;save('island-trial401-time',i);settings()}]),
      ['回小島',closePanel,'primary']])
    brightness($('actions'),(box,label,fn)=>{
      const b=document.createElement('button');b.textContent=label;b.onclick=fn;box.prepend(b);return b
    })
  }
  const day=[1,1,1,0,0,0x5ac1ff,0xd1f6ff,0xe6fcff,0xd4f7ff]
  const dusk=[.98,.84,.78,.32,0,0x695e9b,0xf4a486,0xffe4ac,0xf4bd98]
  const night=[.305,.42,.69,1,1,0x071439,0x264881,0x6389a6,0x294679]
  const dawn=[.93,.83,.91,.36,0,0x726db1,0xffbdad,0xffedc9,0xf8cbbe]
  function update(scene,view,now=Date.now()+offset){
    const t=mode===1?0:mode===2?450:now%600000/1000
    sleep=t>=405&&t<578
    const key=Math.floor(t<=360?0:t>=420&&t<=570?4200:t*10)+':'+bright
    if(previous===key)return
    previous=key
    let [a,b,u]=t<360?[day,day,0]:t<390?[day,dusk,(t-360)/30]:t<420?[dusk,night,(t-390)/30]:
      t<570?[night,night,0]:t<585?[night,dawn,(t-570)/15]:[dawn,day,(t-585)/15]
    u=u*u*(3-2*u)
    const mix=i=>a[i]+(b[i]-a[i])*u
    const lift=bright?.19*mix(4):0
    sky.value.set(mix(0)+lift,mix(1)+lift,mix(2)+lift*.75)
    power.value=mix(3);outdoor.value=mix(4)
    const color=i=>new THREE.Color(a[i]).lerp(new THREE.Color(b[i]),u)
    scene.fog.color.copy(color(8))
    if(!stars&&mix(4)>0){
      const c=document.createElement('canvas');c.width=1600;c.height=1000
      const g=c.getContext('2d')
      for(let i=1;i<220;i++){
        g.fillStyle='rgba(224,247,255,'+(.35+.55*(i%7)/6)+')'
        g.fillRect(i*631%1600,i*i*29%440,1+i%3,1+i%3)
      }
      const glow=g.createRadialGradient(1232,89,32,1232,89,138)
      glow.addColorStop(0,'#acdfff66');glow.addColorStop(1,'#acdfff00')
      g.fillStyle=glow;g.fillRect(1090,0,290,240)
      g.fillStyle='#e4faff';g.beginPath();g.arc(1232,89,36,0,Math.PI*2);g.fill()
      stars='url('+c.toDataURL()+')'
    }
    const css=i=>'#'+color(i).getHexString()
    const veil=Math.round(255*(1-mix(4))).toString(16).padStart(2,'0')
    const gradient=alpha=>'linear-gradient('+css(5)+alpha+','+css(6)+alpha+' 28%,'+css(7)+alpha+')'
    view.style.background=power.value===0?'':(mix(4)?gradient(veil)+','+stars+' 77% top / auto max(100%,63vw) no-repeat,':'')+gradient('')
  }
  function tint(m,uniform=sky){
    const base=m.onBeforeCompile
    m.onBeforeCompile=function(s,r){
      base.call(this,s,r)
      s.uniforms.skyTint=uniform
      s.fragmentShader='uniform vec3 skyTint;\n'+s.fragmentShader.replace('#include <colorspace_fragment>',
        '#include <colorspace_fragment>\ngl_FragColor.rgb*=skyTint;')
    }
  }
  function terrain(m){
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{skyTint:sky,nightPower:power,outdoor})
      s.vertexShader='attribute vec4 lamp; varying vec4 lit;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nlit=lamp;')
      s.fragmentShader='varying vec4 lit; uniform vec3 skyTint; uniform float nightPower,outdoor;\n'+
        s.fragmentShader.replace('#include <colorspace_fragment>',`
        #include <colorspace_fragment>
        float underground=lit.w;
        float strength=max(lit.x,lit.y*outdoor);
        float amount=smoothstep(0.,1.,strength)*max(nightPower,underground);
        vec3 ambient=mix(skyTint,vec3(1.),underground);
        // Interpolate through neutral light instead of taking independent RGB maxima.
        vec3 warm=vec3(1.42,1.13,.82);
        vec3 light=mix(ambient,warm,amount);
        light=max(light,ambient);
        float self=lit.z>.8?outdoor:lit.z>.1?max(nightPower,underground):0.;
        gl_FragColor.rgb=mix(gl_FragColor.rgb*light,gl_FragColor.rgb*1.13+vec3(.08,.045,.012),self);
        `)
    }
  }
  return {sky,power,outdoor,update,tint,terrain,receive,local,brightness,settings,choices,
    get mode(){return mode},get supported(){return supported},get sleep(){return sleep},now:()=>Date.now()+offset}
})()

// A padded cell border keeps all six neighbours addressable. Each bit blocks
// one face (+X,-X,+Z,-Z,+Y,-Y). The two fields share the same occlusion.
function islandLighting(world,chunks){
  const W=world.size+2,A=W*W,L=islandSize.minY,H=world.height,N=world.size
  const length=A*(H-L+2),steps=[1,-1,W,-W,A,-A]
  const index=(x,y,z)=>x+1+W*(z+1)+A*(y-L+1)
  const mask=new Uint8Array(length),source=new Uint8Array(length),lava=new Uint8Array(length)
  const fields=[new Uint8Array(length),new Uint8Array(length)],queue=new Int32Array(length)
  const {list,variants}=IslandBlocks,flags=[]
  function describe(c){
    const v=variants[c&4095],d=list[v.type]
    let block=0
    if(d.solid&&v.type!==8)block=63
    else if(!d.fence&&!d.fish&&!d.name.includes('玻璃')&&
      (d.flip||d.stair||/半磚|樓梯|門|薄牆|斜角|斜屋頂/.test(d.name))){
      // Only full panels block a face. Rails and the space above slabs transmit.
      for(const b of world.part(c).model){
        for(let j=0;j<6;j++){
          const a=[0,0,2,2,1,1][j],u=(a+1)%3,w=(a+2)%3
          if(b[u+3]-b[u]>=16&&b[w+3]-b[w]>=16&&
            (j%2?b[a]<=0:b[a+3]>=16))block|=1<<j
        }
      }
      if(d.name==='斜角'||d.stair||d.name.includes('樓梯')||d.name==='斜屋頂'){
        block|=1<<[3,1,2,0][v.rot]
        if(d.name==='斜角')block|=1<<[1,2,0,3][v.rot]
        else block|=32
      }
    }
    const lamp=d.auto?2:d.fixture?(v.type!==257||c>>12===2?1:0):d.glow||v.type===87||d.lamp&&v.state?1:0
    return flags[c]=block|(lamp<<6)
  }
  // Several lamps can share a voxel after fitting. Track both ends so
  // deleting the support also clears the old source across chunk borders.
  const emitters=new Map(),counts=[new Uint8Array(length),new Uint8Array(length)]
  function cell(x,y,z,touch){
    const i=index(x,y,z),c=world.raw(x,y,z)
    const f=c?flags[c]??describe(c):0
    const b=f&63,kind=f>>6,old=emitters.get(i)
    if(old){
      counts[old.kind-1][old.key]--
      emitters.delete(i)
      touch(old.key)
    }
    if(kind){
      const key=index(...world.light(c,x,y,z).map(Math.floor))
      counts[kind-1][key]++
      emitters.set(i,{kind,key})
      touch(key)
    }
    if(mask[i]!==b){mask[i]=b;touch(i)}
    if(lava[i]!== (source[i]&1)&&!counts[0][i])touch(i)
  }
  function refresh(i){
    source[i]=lava[i]|+(counts[0][i]>0)|(counts[1][i]>0?2:0)
  }
  function spread(field,bit,x0,x1,y0,y1,z0,z1,local){
    let end=0
    for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const i=index(x,y,z)
      field[i]=source[i]&bit?8:0
      if(field[i])queue[end++]=i
    }
    // Re-seed the unchanged outer shell after a removal, including light
    // arriving from outside the edited chunk.
    if(local)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      if(x>x0&&x<x1&&y>y0&&y<y1&&z>z0&&z<z1)continue
      const i=index(x,y,z)
      if(mask[i]===63||field[i])continue
      for(let j=0;j<6;j++){
        const n=i+steps[j]
        if(field[n]>field[i]+1&&!(mask[i]>>j&1)&&(!(mask[n]>>(j^1)&1)||source[n]&bit))field[i]=field[n]-1
      }
      if(field[i])queue[end++]=i
    }
    for(let h=0;h<end;h++){
      const i=queue[h],v=field[i]-1
      if(v<=0)continue
      for(let j=0;j<6;j++){
        const n=i+steps[j]
        if(field[n]>=v||(mask[n]>>(j^1)&1)||((mask[i]>>j&1)&&!(source[i]&bit)))continue
        field[n]=v;queue[end++]=n
      }
    }
  }
  function reset(){
    mask.fill(63);source.fill(0);lava.fill(0)
    emitters.clear();counts.forEach(a=>a.fill(0))
    for(let y=L;y<H;y++)for(let z=0;z<N;z++)for(let x=0;x<N;x++)cell(x,y,z,refresh)
    fields.forEach((f,i)=>spread(f,1<<i,0,N-1,L,H-1,0,N-1,false))
  }
  // Pack the face-side anchor and the two tangent neighbour directions.
  function anchor(x,y,z,a,b,k){
    let u=6,v=6
    for(let j=0;j<3;j++)if(!a[j]&&(b[k+j]===0||b[k+j]===1)){
      const dir=(j===0?0:j===1?4:2)+1-b[k+j]
      if(u===6)u=dir;else v=dir
    }
    return index(Math.floor(x+b[k]+.01*a[0]),Math.floor(y+b[k+1]+.01*a[1]),
      Math.floor(z+b[k+2]+.01*a[2]))|(u<<20)|(v<<23)
  }
  function open(i,j){return j!==6&&!(mask[i]>>j&1)&&!(mask[i+steps[j]]>>(j^1)&1)}
  function sample(key,out,k){
    const i=key&1048575,u=key>>20&7,v=key>>23
    const a=open(i,u)?i+steps[u]:i,b=open(i,v)?i+steps[v]:i
    const c=a!==i&&b!==i&&open(a,v)&&open(b,u)?a+steps[v]:i
    for(let j=0;j<2;j++){
      const f=fields[j]
      out[k+j]=Math.round((f[i]+f[a]+f[b]+f[c])*255/32)
    }
  }
  function edit(cells){
    let x0=N,y0=H,z0=N,x1=-1,y1=L,z1=-1
    function touch(key){
      refresh(key)
      const x=key%W-1,y=Math.floor(key/A)+L-1,z=Math.floor(key/W)%W-1
      x0=Math.min(x0,x-7);x1=Math.max(x1,x+7);y0=Math.min(y0,y-7)
      y1=Math.max(y1,y+7);z0=Math.min(z0,z-7);z1=Math.max(z1,z+7)
    }
    for(const {x,y,z} of cells)cell(x,y,z,touch)
    if(x1<0)return
    fields.forEach((f,i)=>spread(f,1<<i,Math.max(0,x0),Math.min(N-1,x1),
      Math.max(L,y0),Math.min(H-1,y1),Math.max(0,z0),Math.min(N-1,z1),true))
    for(const mesh of chunks)if(mesh){
      const g=mesh.geometry,{min,max}=g.boundingBox
      if(max.x<x0||min.x>x1+1||max.z<z0||min.z>z1+1||max.y<y0||min.y>y1+1)continue
      const l=g.attributes.lamp,p=g.attributes.position.array
      let start=Infinity,end=-1
      for(let j=0;j<g.drawRange.count/1.5;j++){
        if(p[3*j]<x0||p[3*j]>x1+1||p[3*j+1]<y0||p[3*j+1]>y1+1||p[3*j+2]<z0||p[3*j+2]>z1+1)continue
        const a=l.array[4*j],b=l.array[4*j+1]
        const key=g.userData.anchors[j]
        if(key>>20===54){
          const i=key&1048575
          const x=fields[0][i]*31,z=fields[1][i]*31
          let stop=j+1
          while(stop<g.drawRange.count/1.5&&g.userData.anchors[stop]===key)stop++
          if(a!==x||b!==z){
            start=Math.min(start,j);end=stop-1
            for(let k=j;k<stop;k++){l.array[4*k]=x;l.array[4*k+1]=z}
          }
          j=stop-1;continue
        }
        sample(key,l.array,4*j)
        if(a!==l.array[4*j]||b!==l.array[4*j+1]){start=Math.min(j,start);end=j}
      }
      if(end>=start){l.addUpdateRange(4*start,4*(end-start+1));l.needsUpdate=true}
    }
  }
  function liquid(cells){
    for(const {x,y,z,k} of cells)lava[index(x,y,z)]=+(k===2)
    edit(cells)
  }
  function actor(p,tint){
    const x=p.x-.5,y=p.y,z=p.z-.5
    let amount=0
    for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
      const i=index(Math.floor(x)+a,Math.floor(y)+b,Math.floor(z)+c)
      amount+=Math.max(fields[0][i]||0,(fields[1][i]||0)*islandNight.outdoor.value)*
        Math.abs(1-a-x+Math.floor(x))*Math.abs(1-b-y+Math.floor(y))*Math.abs(1-c-z+Math.floor(z))
    }
    tint.copy(islandNight.sky.value)
    if(y<1)tint.lerp(white,Math.min(1,1-y))
    tint.lerp(warm,islandNight.power.value*amount/8)
  }
  const white=new THREE.Vector3(1,1,1),warm=new THREE.Vector3(1.08,.96,.81)
  return {reset,edit,anchor,sample,liquid,actor,index,fields}
}
