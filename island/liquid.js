'use strict';
// Only changed liquid tiles and their shared corners need new vertices.
function liquidView(scene,w,halo){
  const f=w.flow,n=w.size,tiles=new Map(),shown=new Map(),dirty=new Set(),waiting=new Map();
  const tint=document.createElement('div');
  tint.style.cssText='position:fixed;inset:0;background:rgba(32,155,255,.16);pointer-events:none';
  tint.hidden=true;view.after(tint);
  const clock={value:0},materials=[null];
  let generation=-1,next=Infinity;
  for(let k=1;k<=3;k++)materials.push(new T.ShaderMaterial({
    transparent:k===1,depthWrite:k!==1,side:T.DoubleSide,uniforms:{clock},
    vertexShader:`varying vec3 v; varying float source; attribute float spring;
      void main(){source=spring;v=position;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
    fragmentShader:`varying vec3 v; varying float source; uniform float clock;
      void main(){
        vec2 uv=v.xz+vec2(0.37,1.)*v.y;
        vec2 q=floor(uv*vec2(6.,10.)+clock*vec2(-.8,2.)*${k===1?'1.6':k===2?'0.55':'0.'});
        float a=fract(sin(dot(mod(q,127.),vec2(13.13,73.77)))*4513.);
        vec3 c=${k===1?'vec3(.06,.53,.91)+a*.09+step(.96,a)*.22':k===2?'mix(vec3(.94,.19,.025),vec3(1.,.84,.13),a*a)':'vec3(.46,.50,.56)+.14*a'};
        vec2 edge=abs(fract(v.xz)-.5);
        if(source>.5&&max(edge.x,edge.y)<.19&&max(edge.x,edge.y)>.115)c+=.28;
        gl_FragColor=vec4(mix(c,vec3(.83,.97,1.),smoothstep(18.,42.,distance(cameraPosition,v))),${k===1?'.66':'1.'});
      }`
  }));
  const light=new T.PointLight(0xff7823,2.8,5);
  light.visible=false;scene.add(light);
  const distance=(id,p)=>Math.hypot((id%(n/8))*8+4-p.x,Math.floor(id/(n/8))*8+4-p.z);
  function release(t){
    for(const m of [...t.meshes,t.glow])if(m){scene.remove(m);m.geometry.dispose()}
  }
  const tile=(x,z)=>(x>>3)+(n/8)*(z>>3);
  function set(i,c){
    const {x,z}=c||shown.get(i),id=tile(x,z);
    if(!tiles.has(id))tiles.set(id,{items:new Map(),meshes:[]});
    const {items}=tiles.get(id);
    if(c){items.set(i,c);shown.set(i,c)}
    else{items.delete(i);shown.delete(i)}
    for(let a=x-1;a<=x+1;a++)for(let b=z-1;b<=z+1;b++)
      if(a>=0&&a<n&&b>=0&&b<n)dirty.add(tile(a,b));
  }
  const at=(x,y,z)=>x>=0&&x<n&&z>=0&&z<n&&y>=w.minY&&y<w.height?shown.get(w.index(x,y,z)):null;
  function corner(x,y,z,k){
    if(k===3)return 1;
    let sum=0,num=0;
    for(let a=x-1;a<=x;a++)for(let b=z-1;b<=z;b++){
      const c=at(a,y,b);
      if(c?.k!==k)continue;
      if(at(a,y+1,b)?.k===k)return 1;
      sum+=c.h;num++;
    }
    return sum/num;
  }
  function build(t){
    const glow=[],data=[null,[],[],[]],flags=[null,[],[],[]],faces=[null,[],[],[]];
    for(const c of t.items.values()){
      const {x,y,z,k,i}=c,src=+f.sources.has(i);
      if(k===2&&(src||(!at(x,y+1,z)&&(x+z)%3===0)))glow.push(x+.5,y+c.h-.15,z+.5);
      function quad(a,b,d,e){
        data[k].push(...a,...b,...d,...a,...d,...e);
        flags[k].push(src,src,src,src,src,src);faces[k].push(c,c);
      }
      const high=[],low=[],base=y===3&&w.wet(x,z)&&!w.raw(x,2,z)?2.31:y;
      for(const [u,v] of [[x,z],[x+1,z],[x+1,z+1],[x,z+1]]){
        low.push([u,base,v]);high.push([u,y+corner(u,y,v,k),v]);
      }
      if(at(x,y+1,z)?.k!==k)quad(high[0],high[3],high[2],high[1]);
      if(!at(x,y-1,z)&&!w.raw(x,y-1,z))quad(...low);
      for(let j=0;j<4;j++){
        const next=at(x+[0,1,0,-1][j],y,z+[ -1,0,1,0][j]);
        if(next&&(next.k===k||next.k===3))continue;
        const b=(j+1)%4;
        quad(low[j],high[j],high[b],low[b]);
      }
    }
    if(t.glow){scene.remove(t.glow);t.glow.geometry.dispose();t.glow=null}
    if(glow.length){
      const points=new T.BufferGeometry();
      points.setAttribute('position',new T.Float32BufferAttribute(glow,3));
      t.glow=new T.Points(points,halo);scene.add(t.glow);
    }
    for(let k=1;k<=3;k++){
      const old=t.meshes[k];
      if(old){scene.remove(old);old.geometry.dispose();t.meshes[k]=null}
      if(!data[k].length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(data[k],3));
      g.setAttribute('spring',new T.Float32BufferAttribute(flags[k],1));
      const mesh=t.meshes[k]=new T.Mesh(g,materials[k]);
      mesh.userData.faces=faces[k];scene.add(mesh);
    }
  }
  function update(now,p,camera){
    clock.value=now*.001;f.flush();
    const initial=generation!==f.resetId;
    if(initial){
      f.settle();generation=f.resetId;waiting.clear();next=Infinity;
      for(const t of tiles.values())release(t);
      tiles.clear();shown.clear();dirty.clear();
    }
    for(const i of f.changed){
      const c=f.cells.get(i),old=shown.get(i);
      waiting.delete(i);
      if(!c&&!old)continue;
      if(initial||c?.k===3||old&&c||w.raw((c||old).x,(c||old).y,(c||old).z)){
        set(i,c);continue;
      }
      const delay=c?f.delay(c):Math.min(18,old.t+1)*(old.k===2?92:48);
      waiting.set(i,now+delay);next=Math.min(next,now+delay);
    }
    f.changed.clear();
    if(now>=next){
      next=Infinity;
      for(const [i,due] of waiting){
        if(now>=due){set(i,f.cells.get(i));waiting.delete(i)}
        else next=Math.min(next,due);
      }
    }
    // Keep interaction range current. Spread distant geometry uploads over frames.
    let rebuilt=false;
    if(dirty.size){
      const until=performance.now()+3;
      const order=[...dirty].map(id=>[id,distance(id,p)]).sort((a,b)=>a[1]-b[1]);
      for(const [id,d] of order){
        if(d>14&&performance.now()>until)break;
        dirty.delete(id);
        const t=tiles.get(id);
        if(!t)continue;
        if(!t.items.size){release(t);tiles.delete(id)}
        else build(t);
        rebuilt=true;
      }
    }
    if(f.counts[2]&&(rebuilt||!light.userData.time||now-light.userData.time>250)){
      light.userData.time=now;let best=49;
      for(const c of shown.values())if(c.k===2){
        const d=(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2;
        if(d<best){best=d;light.position.set(c.x+.5,c.y+c.h+.25,c.z+.5)}
      }
      light.visible=best<49;
    }else if(!f.counts[2])light.visible=false;
    const q=camera.position,water=at(Math.floor(q.x),Math.floor(q.y),Math.floor(q.z));
    const blue=water?.k===1&&q.y<water.y+water.h;
    if(tint.hidden===!!blue)tint.hidden=!blue;
    return rebuilt;
  }
  function pick(ray,max){
    const meshes=[];
    for(const [id,t] of tiles)if(distance(id,ray.ray.origin)<26)for(const m of t.meshes)if(m)meshes.push(m);
    const hit=ray.intersectObjects(meshes,false)[0];
    if(hit&&hit.distance<max)return hit.object.userData.faces[hit.faceIndex];
  }
  return {update,pick,shown};
}