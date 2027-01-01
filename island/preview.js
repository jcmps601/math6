'use strict';
// Draw-only objects. Never registered with the terrain raycaster or the world.
function createPlacement(scene,terrain){
  const {list,variants}=IslandBlocks,cache=new Map(),root=new T.Group();
  const surface=new T.MeshBasicMaterial({map:terrain.map,vertexColors:true,
    transparent:true,opacity:.64,alphaTest:.15,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const borders=[0xffffff,0xff3939].map(color=>new T.MeshBasicMaterial({
    color,transparent:true,depthTest:false,depthWrite:false,opacity:.94
  }));
  const bar=new T.BoxGeometry(),matrix=new T.Matrix4();
  function frame(size,bad){
    const pieces=bad?7:1;
    const mesh=new T.InstancedMesh(bar,borders[+bad],12*pieces);
    let i=0;
    for(let axis=0;axis<3;axis++)for(const a of [-1,1])for(const b of [-1,1]){
      const u=(axis+1)%3,v=(axis+2)%3;
      for(let j=0;j<pieces;j++){
        const scale=[.028,.028,.028],point=[0,0,0];
        scale[axis]=(size[axis]+.02)/pieces*(bad ? .61 : 1);
        point[axis]=size[axis]*((j+.5)/pieces-.5);
        point[u]=a*size[u]/2;point[v]=b*size[v]/2;
        mesh.setMatrixAt(i++,matrix.makeScale(...scale).setPosition(...point));
      }
    }
    mesh.renderOrder=4;return mesh;
  }
  function model(code){
    if(cache.has(code))return cache.get(code);
    const variant=variants[code],positions=[],uv=[],colors=[],indices=[];
    const group=new T.Group(),off=variant.offsets.reduce((a,v)=>v.map((n,j)=>n||a[j]),[0,0,0]);
    for(let i=0;i<variant.parts.length;i++){
      const pos=variant.offsets[i];
      for(const {verts,pigment} of terrain.quads(code|(i<<12))){
        const n=positions.length/3;
        for(let j=0;j<24;j+=6){
          positions.push(verts[j]+pos[0]-.5,verts[j+1]+pos[1],verts[j+2]+pos[2]-.5);
          uv.push(verts[j+3],verts[j+4]);
          const light=verts[j+5];if(pigment)colors.push(light*pigment.r,light*pigment.g,light*pigment.b);else colors.push(light,light,light);
        }
        indices.push(n,n+1,n+2,n,n+2,n+3);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);
    geo.computeBoundingBox();
    const mesh=new T.Mesh(geo,surface);mesh.renderOrder=3;
    group.add(mesh);
    const frames=[false,true].map(bad=>{
      const edges=frame(off.map(n=>1+Math.abs(n)),bad);
      edges.position.set(off[0]/2,.5+off[1]/2,off[2]/2);
      group.add(edges);return edges;
    });
    const item={group,mesh,frames,code,top:geo.boundingBox.max.y};
    cache.set(code,item);return item;
  }
  // A camera-facing arrow stays readable even when looking along the ground.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const g=canvas.getContext('2d');
  g.fillStyle='#17314f';g.beginPath();g.arc(64,64,59,0,Math.PI*2);g.fill();
  g.strokeStyle='white';g.lineWidth=6;g.stroke();
  g.fillStyle='#ffdb49';g.beginPath();g.moveTo(64,16);g.lineTo(108,68);g.lineTo(80,68);
  g.lineTo(80,103);g.lineTo(48,103);g.lineTo(48,68);g.lineTo(20,68);g.closePath();g.fill();
  const arrowMap=new T.CanvasTexture(canvas);arrowMap.colorSpace=T.SRGBColorSpace;
  const arrow=new T.Sprite(new T.SpriteMaterial({map:arrowMap,depthWrite:false,depthTest:false,transparent:true}));
  arrow.renderOrder=5;root.add(arrow);root.visible=false;scene.add(root);
  const card=document.getElementById('rotationCard');
  let active=null,animation=null,edit=null,timer;
  function hideCard(){clearTimeout(timer);card.hidden=true}
  function showCard(type,rot){
    hideCard();
    const occupied=[...document.querySelectorAll('header,#stick,#jump,#dock,#modes button,#perspective,#collapse,#roomStatus')].map(el=>el.getBoundingClientRect());
    const header=occupied[0];
    for(const side of [164,144,120,100,80]){
      const h=side+20;
      let best=Infinity,spot;
      for(let y=Math.ceil(header.bottom)+6;y+h<=innerHeight-10;y+=6){
        for(let x=Math.ceil(header.left);x+side<=header.right;x+=6){
          if(occupied.some(b=>x<b.right+5&&x+side>b.left-5&&y<b.bottom+5&&y+h>b.top-5))continue;
          const score=Math.abs(x+side/2-innerWidth/2)+Math.abs(y+h/2-innerHeight*.36);
          if(score<best){best=score;spot={x,y}}
        }
      }
      if(!spot)continue;
      const icon=cubeIcon(type,rot),ctx=icon.getContext('2d');
      ctx.setTransform(1,0,0,1,0,0);ctx.translate(117,116);
      ctx.rotate([4.085,1.95,.944,-1.19][rot%4]);
      ctx.drawImage(canvas,-24,-24,48,48);
      card.textContent='';card.append(icon,list[type].name);
      Object.assign(card.style,{width:side+'px',height:h+'px',left:spot.x+'px',top:spot.y+'px',fontSize:side<100?'14px':'17px'});
      void card.offsetWidth;
      card.hidden=false;timer=setTimeout(hideCard,1200);return;
    }
  }
  function hide(){
    root.visible=false;root.rotation.y=0;animation=null;edit=null;
  }
  function show(e,valid){
    const d=list[e.type],next=model(IslandBlocks.codeOf(d,e.rot,e.state));
    if(active!==next){
      if(active)root.remove(active.group);
      root.add(next.group);active=next;
    }
    if(edit&&(e.type!==edit.type||edit.rot!==e.rot||edit.state!==e.state)){
      animation=null;root.rotation.y=0;
    }
    edit=e;root.visible=true;root.position.set(e.x+.5,e.y,e.z+.5).add(new T.Vector3(...world.shift(e)));
    surface.color.set(valid?0xffffff:0xff5252);surface.depthTest=valid;
    active.frames[0].visible=valid;active.frames[1].visible=!valid;
    arrow.visible=!!d.dir;

  }
  function settle(){animation=null;root.rotation.y=0}
  function spin(from){
    animation={start:performance.now(),angle:from-Math.PI/2};
    root.rotation.y=animation.angle;
  }
  // A rejected edit leaves only a brief, non-interactive silhouette.
  let ghost
  function cancelFade(){
    if(!ghost)return
    scene.remove(ghost);ghost.material.dispose();ghost=null
  }
  function fade(e){
    cancelFade()
    const mesh=model(IslandBlocks.codeOf(list[e.type],e.rot,e.state)).mesh
    ghost=new T.Mesh(mesh.geometry,surface.clone())
    ghost.material.color.set(0xff7979);ghost.material.depthTest=false
    ghost.position.set(e.x+.5,e.y,e.z+.5).add(new T.Vector3(...world.shift(e)));ghost.renderOrder=4
    ghost.start=performance.now();scene.add(ghost)
  }
  function update(now,yaw,camera){
    if(ghost){
      const u=Math.max(0,(now-ghost.start)/200)
      if(u>=1)cancelFade()
      else {ghost.material.opacity=.7*(1-u);ghost.scale.setScalar(1-.18*u)}
    }
    if(!root.visible)return;
    if(animation){
      const t=Math.max(0,Math.min(1,(now-animation.start)/120));
      root.rotation.y=animation.angle*(1-t)**2;
      if(t===1)animation=null;
    }
    if(arrow.visible){
      arrow.material.rotation=Math.PI+edit.rot*Math.PI/2+root.rotation.y-yaw;
      const scale=camera.position.distanceTo(root.position)*Math.max(.047,34/innerHeight);
      arrow.position.y=Math.max(active.top,1)+scale*.76;
      arrow.scale.setScalar(scale);
    }
  }
  function dispose(){
    cancelFade();hide();hideCard();
    for(const item of cache.values()){
      item.mesh.geometry.dispose();item.frames.forEach(f=>f.dispose());
    }
    cache.clear();if(active)root.remove(active.group);active=null;
  }
  return {root,show,hide,fade,cancelFade,spin,settle,update,showCard,hideCard,dispose,get active(){return active},get edit(){return edit}};
}