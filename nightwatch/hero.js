const T=THREE,colors=[0xf24834,0x2596dc,0x19bb91,0x965adf]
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
    const hand=joint(s<0?'rightHand':'leftHand',body,s*.423,.25,0);
    hands.push(hand);toy(hand,0,-.19,0,.215,.46,.29,.105);
    palms.push(toy(hand,0,-.37,0,.218,.188,.285,.09,'#fff3d9'));
    const foot=joint(s<0?'rightFoot':'leftFoot',root,s*.19,0,0);
    feet.push(foot);foot.leg=toy(root,s*.19,.3,0,.26,.33,.295,.095,'#34436b');
    toy(foot,0,.105,.045,.307,.21,.425,.087,'#fff9e9');
  }
  const smile=new T.Mesh(new T.TorusGeometry(.078,.018,6,16,Math.PI),new T.MeshBasicMaterial({color:0x39263a}));
  smile.rotation.z=Math.PI;smile.position.set(0,-.069,.495);head.add(smile);
  const [right,left]=hands
  const grip=joint('grip',right,0,-.37,0)
  const hammer=joint('hammer',grip,0,0,0)
  const bow=joint('bow',grip,0,0,0)
  const muzzle=joint('muzzle',bow,0,.14,.74)
  function block(parent,x,y,z,w,h,d,color){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}))
    parent.add(mesh);mesh.position.set(x,y,z);return mesh
  }
  const brass=0xffb138,steel=0x354568,edge=0xa7c9e5
  hammer.rotation.x=-.29
  block(hammer,0,-.21,0,.087,.84,.087,0x83421f)
  block(hammer,0,.19,0,.123,.082,.123,brass)
  block(hammer,0,-.43,0,.14,.11,.14,brass)
  block(hammer,0,-.614,0,.25,.26,.44,steel)
  block(hammer,0,-.614,0,.268,.275,.105,brass)
  for(const sign of [-1,1])block(hammer,0,-.614,.235*sign,.28,.28,.085,edge)
  block(bow,0,0,0,.095,.35,.095,0x67321c)
  block(bow,0,.105,.27,.16,.135,.84,steel)
  block(bow,0,.14,.34,.078,.087,.82,0x47fff9)
  block(bow,0,.092,.54,1.15,.093,.12,brass)
  for(const sign of [-1,1]){
    block(bow,sign*.57,.1,.425,.089,.11,.34,steel).rotation.y=-sign*.54
    block(bow,sign*.325,.15,.18,.69,.035,.035,0x54ffff).rotation.y=-sign*.33
    block(bow,sign*.65,.1,.29,.092,.115,.1,0x63ffff)
  }
  // Merge the fixed tool parts once, preserving the hand and muzzle joints.
  function fuse(group,except=null){
    const vertices=[],colors=[]
    for(const child of [...group.children])if(child.isMesh&&child!==except){
      child.updateMatrix()
      const geometry=child.geometry.toNonIndexed().applyMatrix4(child.matrix)
      vertices.push(...geometry.attributes.position.array)
      for(let i=0;i<geometry.attributes.position.count;i++)colors.push(...child.material.color.toArray())
      child.removeFromParent();geometry.dispose();child.geometry.dispose();child.material.dispose()
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.computeVertexNormals()
    group.add(new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true})))
  }
  fuse(hammer);fuse(bow);fuse(head,hood);fuse(root)
  bow.children.find(o=>o.isMesh).material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','if(vColor.g>.85 && vColor.b>.85)totalEmissiveRadiance+=vec3(.12,.92,1.);')}
  const support=new T.Vector3(),down=new T.Vector3(0,-1,0)
  function poseTool(night,age,walking,t,hit=false){
    hammer.visible=!night;bow.visible=night
    // Open the swing and extend the bow when looking diagonally away.
    const facing=T.MathUtils.euclideanModulo(root.rotation.y,Math.PI*2)
    // Blend between a side brace and forward reach as the shoulder
    // crosses the head silhouette. Keep the grip at unit scale.
    const turn=T.MathUtils.smoothstep(facing,4.1,4.19)
    const aim=T.MathUtils.smoothstep(facing,3.66,3.75)
    const reach=turn*Math.max(0,Math.cos(facing-4.15))**6
    const farSide=(1-turn)*Math.max(0,Math.cos(facing-4.02))**10
    const brace=(1-aim)*Math.max(0,Math.cos(facing-3.63))**10
    const extend=aim*Math.max(0,Math.cos(facing-3.8))**6
    const stride=walking?Math.sin(t*.35):0
    feet.forEach((foot,j)=>foot.position.z=(j?1:-1)*.27*stride)
    left.position.set(night?.31:.423,.25,night?.15:0)
    left.scale.y=1;palms[1].scale.y=1
    right.scale.y=night?1+extend+brace*.93:1+.18*reach
    grip.scale.y=palms[0].scale.y=1/right.scale.y
    if(!night){
      let stroke=age<3?(.5-.5*Math.cos(age*Math.PI/3)):age<9?(.5+.5*Math.cos((age-3)*Math.PI/6)):0
      if(hit&&age>3&&age<5)stroke-=.095*Math.sin((age-3)*Math.PI/2)
      body.rotation.y=stroke*.16+.59*reach
      right.rotation.set(-2.34+1.68*stroke+.06*stride,-1.04+.17*stroke-farSide*.88+.61*reach,0,'YXZ')
      left.rotation.set(.55*stride+.21*stroke,0,.12)
    }else{
      const kick=Math.max(0,1-age/4)
      body.rotation.y=0
      right.rotation.set(-1.72-.13*kick-.37*extend,-.37+.77*extend-.68*brace,0,'YXZ')
      right.position.z=-.06*kick
      bow.rotation.set(-right.rotation.x,-right.rotation.y,0,'XYZ')
      support.set(.26,.014,.38).applyQuaternion(bow.quaternion).addScaledVector(grip.position,right.scale.y)
        .applyQuaternion(right.quaternion).add(right.position).sub(left.position)
      left.scale.y=support.length()/.37
      palms[1].scale.y=1/left.scale.y
      left.quaternion.setFromUnitVectors(down,support.normalize())
    }
    if(!night)right.position.z=0
  }
  return {root,hands,feet,hood,paint,body,grip,palms,muzzle,hammer,bow,poseTool}
}
