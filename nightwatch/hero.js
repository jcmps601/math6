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
    const hand=joint(s<0?'leftHand':'rightHand',body,s*.423,.25,0);
    hands.push(hand);toy(hand,0,-.19,0,.215,.46,.29,.105);
    palms.push(toy(hand,0,-.37,0,.218,.188,.285,.09,'#fff3d9'));
    const foot=joint(s<0?'leftFoot':'rightFoot',root,s*.19,0,0);
    feet.push(foot);foot.leg=toy(root,s*.19,.3,0,.26,.33,.295,.095,'#34436b');
    toy(foot,0,.105,.045,.307,.21,.425,.087,'#fff9e9');
  }
  const smile=new T.Mesh(new T.TorusGeometry(.078,.018,6,16,Math.PI),new T.MeshBasicMaterial({color:0x39263a}));
  smile.rotation.z=Math.PI;smile.position.set(0,-.069,.495);head.add(smile);
return {root,hands,feet,hood,paint,body}}
