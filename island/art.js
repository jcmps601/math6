'use strict';
const T=THREE, paints=['#89ce59','#b77950','#99a5b6','#ffe099','#bb7740','#43b86a','#de6951','#9fe9fa','#ff5459','#ffca36','#4994ff','#fff48a'];
function tile(type,side){
  const c=document.createElement('canvas');c.width=c.height=32;
  const g=c.getContext('2d');
  function rect(color,...args){g.fillStyle=color;g.fillRect(...args)}
  rect(paints[type-1],0,0,32,32);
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
  rect('#ffffff38',0,0,32,1);rect('#ffffff25',0,0,1,32);
  rect('#37232118',31,0,1,32);rect('#37232118',0,31,32,1);
  return c;
}
function cubeIcon(type){
  const c=document.createElement('canvas');c.width=c.height=80;
  const g=c.getContext('2d');
  for(const [side,shade,...matrix] of [[0,0,1,.5,-1,.5,40,4],[1,.08,1,.5,0,1.15,8,20],[1,.24,1,-.5,0,1.15,40,36]]){
    g.setTransform(...matrix);g.drawImage(tile(type,side),0,0);
    g.fillStyle='rgba(26,35,70,'+shade+')';g.fillRect(0,0,32,32);
  }
  return c;
}
function createTerrain(scene,world){
  const atlas=document.createElement('canvas');atlas.width=384;atlas.height=96;
  for(let i=0;i<12;i++)for(let j=0;j<3;j++)atlas.getContext('2d').drawImage(tile(i+1,j),32*i,32*j);
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.NearestFilter;map.minFilter=T.LinearFilter;map.generateMipmaps=false;
  const material=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.45,side:T.DoubleSide});
  const chunks=[],lights=Array.from({length:9},()=>[]);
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
  // Normal, horizontal and vertical axes, lower left corner, brightness.
  const faces=[
    [0,1,0, 1,0,0, 0,0,-1, 0,1,1, 1],
    [0,-1,0, 1,0,0, 0,0,1, 0,0,0, .46],
    [1,0,0, 0,0,-1, 0,1,0, 1,0,1, .64],
    [-1,0,0, 0,0,1, 0,1,0, 0,0,0, .83],
    [0,0,1, 1,0,0, 0,1,0, 0,0,1, .83],
    [0,0,-1, -1,0,0, 0,1,0, 1,0,0, .61]
  ];
  const max=16*16*24*6*4,pos=new Float32Array(max*3),uv=new Float32Array(max*2),
    rgb=new Uint8Array(max*3),idx=new Uint32Array(max*1.5);
  for(let i=0;i<max;i+=4)idx.set([i,i+1,i+2,i,i+2,i+3],i*1.5);
  const get=world.get;
  function rebuild(id){
    const X=id%3*16,Z=Math.floor(id/3)*16;
    let n=0;lights[id].length=0;
    for(let z=Z;z<Z+16;z++)for(let x=X;x<X+16;x++)for(let y=0;y<24;y++){
      const type=get(x,y,z);if(!type)continue;
      if(type===12)lights[id].push(x+.5,y+.5,z+.5);
      const variation=1-((x*71+z*31+y*43)%11)*.009;
      for(let f=0;f<6;f++){
        const a=faces[f],bx=x+a[0],by=y+a[1],bz=z+a[2];
        const other=get(bx,by,bz);
        if(by<0||other&&(other!==8||type===8))continue;
        const row=f===0?0:f===1?2:1;
        for(let k=0;k<4;k++,n++){
          const u=+(k===1||k===2),v=+(k>=2);
          for(let j=0;j<3;j++)pos[n*3+j]=(j===0?x:j===1?y:z)+a[9+j]+a[3+j]*u+a[6+j]*v;
          uv[n*2]=(type-1+.02+.96*u)/12;uv[n*2+1]=1-(row+.98-.96*v)/3;
          let light=type===12?1.4:a[12]*variation;
          if(!row&&type!==12){
            const adj=get(x+2*u-1,y+1,z)||get(x,y+1,z+1-2*v);
            if(adj)light*=adj===12?1.35:.77;
            if(type===1)for(let dy=2;dy<=6;dy++)if(get(x,y+dy,z)===6){light*=.79;break}
          }else if(!v&&type!==12)light*=.84;
          rgb[3*n]=rgb[3*n+1]=rgb[3*n+2]=Math.min(255,light*255);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos.slice(0,n*3),3));
    g.setAttribute('color',new T.BufferAttribute(rgb.slice(0,n*3),3,true));
    g.setAttribute('uv',new T.BufferAttribute(uv.slice(0,n*2),2));
    g.setIndex(new T.BufferAttribute(n<65536?new Uint16Array(idx.subarray(0,n*1.5)):idx.slice(0,n*1.5),1));
    g.computeBoundingSphere();
    if(chunks[id]){chunks[id].geometry.dispose();chunks[id].geometry=g}
    else scene.add(chunks[id]=new T.Mesh(g,material));
  }
  function build(ids){
    ids.forEach(rebuild);
    const coords=lights.flat();
    halos.visible=coords.length>0;
    halos.geometry.dispose();
    halos.geometry=new T.BufferGeometry();
    halos.geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  }
  function all(){build([0,1,2,3,4,5,6,7,8])}
  all();return {chunks,build,all};
}
const colors=['#ff6846','#ffbd22','#24c999','#358aff','#9760ee','#ff70ac'];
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
  toy(head,0,0,0,1.04,.87,.92,.22);
  toy(head,0,-.03,.375,.89,.64,.23,.113,'#fff2cf');
  const eyes=[],hands=[],feet=[];
  for(const s of [-1,1]){
    eyes.push(toy(head,s*.185,0,.49,.09,.145,.05,.024,'#222b49'));
    toy(head,s*.28,-.11,.487,.105,.052,.024,.011,'#ff957e');
    const hand=joint(s<0?'leftHand':'rightHand',body,s*.423,.25,0);
    hands.push(hand);toy(hand,0,-.19,0,.215,.46,.29,.105);
    toy(hand,0,-.37,0,.218,.188,.285,.09,'#fff3d9');
    const foot=joint(s<0?'leftFoot':'rightFoot',root,s*.19,0,0);
    feet.push(foot);toy(foot,0,.3,0,.26,.33,.295,.095,'#34436b');
    toy(foot,0,.105,.045,.307,.21,.425,.087,'#fff9e9');
  }
  const smile=new T.Mesh(new T.TorusGeometry(.078,.018,6,16,Math.PI),new T.MeshBasicMaterial({color:0x39263a}));
  smile.rotation.z=Math.PI;smile.position.set(0,-.069,.495);head.add(smile);
  function animate(t,phase,walk,air,land,wave){
    body.position.y=.58+.017*Math.sin(t*3)+walk*.04*Math.abs(Math.cos(phase))-.115*land;
    head.rotation.z=.035*Math.sin(t*2);
    eyes.forEach(e=>e.scale.y=t%3.4<.13?.08:1);
    feet.forEach((f,i)=>{
      const a=phase+i*Math.PI;
      f.position.z=air?(i?.16:-.16):walk*.26*(2/Math.PI)*Math.asin(Math.sin(a));
      f.position.y=air?(i?.16:.04):walk*.15*Math.max(0,Math.cos(a));
      hands[i].rotation.x=air?-1.15:walk*.68*Math.sin(a);
      if(i)hands[i].rotation.x-=wave*1.95;
    });
  }
  return {root,joints,animate,setColor:i=>paint.color.set(colors[i])};
}
