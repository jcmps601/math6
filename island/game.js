'use strict';
const $=id=>document.getElementById(id), view=$('view'),overlay=$('overlay');
let noticeTimer,warning='';
function say(text='',ms=1900){
  clearTimeout(noticeTimer);$('notice').textContent=text||warning;
  if(text)noticeTimer=setTimeout(()=>say(),ms);
}
const p=new T.Vector3(),scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.035,140);
const world=createIsland(p,ids=>{terrain.build(ids);queueSave()});
let color=0,first=true,saveTimer;
try{
  first=localStorage.getItem('island-trial401')===null;
  color=world.load(localStorage);
}catch{warning='讀不到存檔，先從新島開始。';say()}
function save(){
  clearTimeout(saveTimer);saveTimer=null;
  try{world.save(localStorage,color)}
  catch{warning='存檔空間不足或無法使用，這次的變化可能會消失。';say()}
}
function queueSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,300)}
const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:devicePixelRatio<1.75});
const terrain=createTerrain(scene,world), avatar=createAvatar({color});
scene.add(avatar.root,new T.HemisphereLight(0xfffaf1,0xffe4db,1.95));
const sun=new T.DirectionalLight(0xfff5dc,2.05);sun.position.set(-6,10,5);scene.add(sun);
scene.fog=new T.Fog(0xd4f7ff,21,62);
const sea=new T.Mesh(new T.PlaneGeometry(210,210),new T.ShaderMaterial({
  uniforms:{clock:{value:0}},
  vertexShader:`varying vec3 w;
  void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec3 w; uniform float clock;
  void main(){
    float d=distance(cameraPosition,w);
    vec3 c=mix(vec3(.14,.85,.82),vec3(.12,.62,.91),smoothstep(6.,38.,d));
    vec2 q=floor(w.xz*vec2(1.4,7.)+vec2(clock*.5,0.));
    float a=fract(sin(dot(q,vec2(13.,73.)))*4213.);
    c+=smoothstep(.95,1.,a)*.24*(1.-smoothstep(10.,34.,d));
    gl_FragColor=vec4(mix(c,vec3(.85,.97,1.),smoothstep(32.,80.,d)),1.);
  }`
}));
sea.rotation.x=-Math.PI/2;sea.position.set(24,2.32,24);scene.add(sea);
const clouds=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffffff,fog:false}),42);
for(let i=0;i<42;i++){
  const a=Math.floor(i/3)*.449,h=4+i%3*1.4;
  clouds.setMatrixAt(i,new T.Matrix4().makeScale(5,h*.45,3).setPosition(24+46*Math.sin(a)+i%3*3,9+Math.sin(a*5)*2+(i%3===1?1:0),24+46*Math.cos(a)));
}
scene.add(clouds);
const shadow=new T.Mesh(new T.CircleGeometry(.44,24),new T.MeshBasicMaterial({color:0x233a49,transparent:true,opacity:.21,depthWrite:false}));
shadow.rotation.x=-Math.PI/2;scene.add(shadow);
const outline=new T.Group(),edge=new T.BoxGeometry(1.024,1.024,1.024);
const tint=new T.MeshBasicMaterial({transparent:true,opacity:.15,depthWrite:false});
outline.add(new T.Mesh(edge,tint));
const stroke=new T.MeshBasicMaterial();
for(let axis=0;axis<3;axis++)for(const u of [-.507,.507])for(const v of [-.507,.507]){
  const line=new T.Mesh(new T.BoxGeometry(.037,.037,.037),stroke);
  line.scale.setComponent(axis,28);line.position.setComponent((axis+1)%3,u).setComponent((axis+2)%3,v);outline.add(line);
}
scene.add(outline);
const keys=new Set(),joy=new T.Vector2(),ray=new T.Raycaster(),aim=new T.Vector2(),target=new T.Vector3();
let yaw=.22,pitch=.32,vy=0,ground=true,phase=0,walk=0,land=0,wave=0,drift=null;
let stickId=null,drag=null,lost=false,selected=1,removeMode=false;
function spawn(){
  p.set(24.5,world.top(24,29),29.5);
  if(p.y<3){
    for(let i=0;i<2304;i++)if(world.top(i%48,Math.floor(i/48))>=3){
      p.set(i%48+.5,world.top(i%48,Math.floor(i/48)),Math.floor(i/48)+.5);break;
    }
  }
  drift=null;vy=0;ground=true;yaw=.22;pitch=.32;avatar.root.rotation.y=yaw;
}
spawn();
function blocked(x,y,z){
  for(let i=Math.floor(x-.3399);i<=x+.3399;i++)for(let k=Math.floor(z-.3399);k<=z+.3399;k++)
    for(let j=Math.floor(y);j<y+1.7799;j++)if(world.get(i,j,k))return true;
  return false;
}
function move(axis,amount){
  if(!amount)return;
  const prev=p[axis];p[axis]=T.MathUtils.clamp(prev+amount,.35,47.65);
  if(!blocked(p.x,p.y,p.z))return;
  const step=Math.floor(p.y)+1;
  if(ground&&!blocked(p.x,step,p.z)&&!blocked(axis==='x'?prev:p.x,step,axis==='z'?prev:p.z)){
    p.y=step;land=.55;
  }else p[axis]=prev;
}
function jump(){
  if(ground&&!drift&&!lost&&overlay.hidden){vy=7.5;ground=false}
}
function returnToLand(){
  let best=Infinity;
  for(let x=0;x<48;x++)for(let z=0;z<48;z++){
    const h=world.top(x,z),d=Math.hypot(x+.5-p.x,z+.5-p.z)+.5*(h-3);
    if(h>=3&&d<best){drift=new T.Vector3(x+.5,h,z+.5);best=d}
  }
  if(drift){clearInput();say('海浪把你送回岸上囉！')}
  else {p.y=2.32;vy=0}
}
function step(dt){
  if(drift){
    p.y=Math.min(drift.y,p.y+dt*5);
    if(p.y>=drift.y){
      const d=p.distanceTo(drift);p.lerp(drift,Math.min(1,dt*5/d));
      if(d<.09){p.copy(drift);drift=null;vy=0;ground=true}
    }
    return;
  }
  const down=(a,b)=>+(keys.has(a)||keys.has(b));
  let x=joy.x+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
      z=joy.y+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  const speed=4.4*dt/Math.max(1,Math.hypot(x,z)),oldX=p.x,oldZ=p.z;
  move('x',(x*Math.cos(yaw)+z*Math.sin(yaw))*speed);
  move('z',(z*Math.cos(yaw)-x*Math.sin(yaw))*speed);
  const dx=p.x-oldX,dz=p.z-oldZ,d=Math.hypot(dx,dz);
  walk=Math.min(1,d/(dt*2));
  if(d>.00001){
    phase+=d*Math.PI/.52;
    const delta=Math.atan2(dx,dz)-avatar.root.rotation.y;
    avatar.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*19);
  }
  vy-=21*dt;
  const y=p.y+vy*dt;
  if(blocked(p.x,y,p.z)){
    if(vy<0){if(!ground)land=1;p.y=Math.floor(y)+1;ground=true}
    vy=0;
  }else{p.y=y;ground=false}
  if(p.y<2.05)returnToLand();
  land=Math.max(0,land-dt*5);wave=Math.max(0,wave-dt*3.6);
}
function follow(){
  target.copy(p);target.y+=1.67;
  const dir=camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  let distance=innerHeight<480?6.45:6.05;
  // Sweep a small volume along the camera arm, including the near plane.
  for(let d=.04;d<distance;d+=.055){
    const x=target.x+d*dir.x,y=target.y+d*dir.y,z=target.z+d*dir.z;
    let hit=false;
    for(const a of [-.09,.09])for(const b of [-.09,.09])for(const c of [-.09,.09])
      if(world.get(Math.floor(x+a),Math.floor(y+b),Math.floor(z+c)))hit=true;
    if(hit||y<2.43){distance=d;break}
  }
  avatar.root.visible=distance>1.65;
  camera.position.multiplyScalar(distance).add(target);
  camera.lookAt(target);camera.updateMatrixWorld();
}
function pick(){
  ray.setFromCamera(aim,camera);
  const hit=ray.intersectObjects(terrain.chunks,false)[0];
  if(!hit||hit.point.y<2.31||hit.point.distanceTo(p)>8)return null;
  const cell=hit.point.addScaledVector(hit.face.normal,removeMode?-.5:.5).floor();
  const {x,y,z}=cell;
  if(x<0||x>=48||z<0||z>=48||y<1||y>=24||
    (!removeMode&&(world.get(x,y,z)||world.overlaps(x,y,z))))return null;
  return {x,y,z,type:removeMode?0:selected};
}
let dirty=true;
function defaultAim(){aim.set(Math.min(.66,.31*innerHeight/innerWidth),-.045)}
function preview(){
  const e=pick();outline.visible=!!e;
  if(e){
    outline.position.set(e.x+.5,e.y+.5,e.z+.5);
    // Keep the target readable even when the avatar stands in front of it.
    const screen=outline.position.clone().project(camera);
    stroke.depthTest=!(Math.abs(screen.x*camera.aspect)<.32&&screen.y<.25&&screen.y>-.8);
    outline.children.forEach(line=>line.renderOrder=2);
  }
  dirty=false;return e;
}
function point(e){aim.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);dirty=true}
function releaseStick(){
  stickId=null;joy.set(0,0);$('stick').firstElementChild.style.transform='';
}
function clearInput(){releaseStick();drag=null;keys.clear()}
$('stick').onpointerdown=e=>{
  if(stickId!==null)return;
  stickId=e.pointerId;$('stick').setPointerCapture(stickId);stickMove(e);
};
function stickMove(e){
  if(e.pointerId!==stickId)return;
  const r=$('stick').getBoundingClientRect(),radius=r.width*.35;
  joy.set(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2).divideScalar(radius).clampLength(0,1);
  $('stick').firstElementChild.style.transform='translate('+joy.x*radius+'px,'+joy.y*radius+'px)';
}
$('stick').onpointermove=stickMove;
$('jump').onpointerdown=jump;
view.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  view.setPointerCapture(e.pointerId);point(e);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
};
view.onpointermove=e=>{
  if(!drag){if(e.pointerType==='mouse')point(e);return}
  if(e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>8)drag.moved=true;
  if(drag.moved){
    yaw=drag.yaw-dx*.008;pitch=T.MathUtils.clamp(drag.pitch+dy*.006,-.19,1.26);
    defaultAim();dirty=true;
  }
};
view.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=8&&!drift&&!lost){
    point(e);follow();
    const edit=preview();
    if(edit&&world.applyEdit(edit)){wave=1;dirty=true}
    else say('靠近一點，選一格空位或換個角度試試。');
  }
  drag=null;
};
function cancel(e){
  if(stickId===e.pointerId)releaseStick();
  if(drag?.id===e.pointerId)drag=null;
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])addEventListener(event,cancel);
for(const event of ['blur','orientationchange'])addEventListener(event,clearInput);
for(const event of ['contextmenu','dblclick','gesturestart','selectstart'])addEventListener(event,e=>e.preventDefault(),{passive:false});
document.onvisibilitychange=onpagehide=()=>{clearInput();if(saveTimer)save()};

function mode(cut){
  removeMode=cut;
  $('put').setAttribute('aria-pressed',!cut);$('cut').setAttribute('aria-pressed',cut);
  stroke.color.set(cut?0xff3838:0xffffff);tint.color.set(cut?0xff3030:0xffef75);dirty=true;
}
function select(type){
  selected=type;mode(false);
  [...$('tray').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',i+1===type));
  $('tray').children[type-1].scrollIntoView({inline:'nearest',block:'nearest'});
}
'草 土 石 沙 木頭 樹葉 磚 玻璃 紅 黃 藍 燈'.split(' ').forEach((name,i)=>{
  const btn=document.createElement('button');btn.append(cubeIcon(i+1),name);
  btn.title=(i<9?i+1:['0','-','='][i-9])+' '+name;
  btn.onclick=()=>select(i+1);$('tray').append(btn);
});
select(1);
$('put').onclick=()=>mode(false);$('cut').onclick=()=>mode(true);
$('undo').onclick=()=>{
  if(world.undo()){wave=1;dirty=true}
  else say(world.history.length?'先走開一點再復原。':'還沒有可以復原的方塊。');
};
onkeydown=e=>{
  if(!overlay.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  if(k==='Space'){e.preventDefault();if(!e.repeat)jump()}
  else if(/^Digit/.test(k)||k==='Minus'||k==='Equal')select(k==='Minus'?11:k==='Equal'?12:+k[5]||10);
  else keys.add(k);
};
onkeyup=e=>keys.delete(e.code);
function closePanel(){overlay.hidden=true;if(first)save();first=false}
function panel(title,msg,actions){
  clearInput();overlay.hidden=false;
  document.querySelector('h2').textContent=title;
  $('message').textContent=msg;$('actions').replaceChildren();
  for(const [label,fn,cls=''] of actions){
    const btn=document.createElement('button');btn.textContent=label;btn.className=cls;
    btn.onclick=fn;$('actions').append(btn);
  }
}
function suit(){
  avatar.setColor(color);$('look').style.setProperty('--suit',colors[color]);
}
suit();
$('look').onclick=()=>{
  panel('選一個你喜歡的顏色','',[['回小島',closePanel,'primary']]);
  colors.forEach((value,i)=>{
    const btn=document.createElement('button');btn.style.background=value;
    btn.setAttribute('aria-label','橘黃綠藍紫粉'[i]+'色');
    btn.onclick=()=>{color=i;suit();save();closePanel()};$('message').append(btn);
  });
};
function restart(confirming=false){
  panel(confirming?'最後一次確認':'重新開始？',confirming?'確定清掉你蓋的所有方塊嗎？清掉後就不能復原了。':'小島會變回一開始的樣子。',[
    ['取消',closePanel],[confirming?'確定清掉':'繼續',()=>{
      if(!confirming)return restart(true);
      world.reset();terrain.all();spawn();select(1);save();closePanel();
    },'danger']]);
}
function guide(i=0){
  const steps=[
    ['走走看','左手推搖桿走路，右手按「跳」。用電腦可以按方向鍵或 WASD 走路，按空白鍵跳。'],
    ['看看四周','右手在空白處滑動，就能轉頭。也可以按住滑鼠拖曳。'],
    ['蓋一座小島','選下面的方塊，點一下地面就能蓋。按「拆」再點方塊就能拆掉。按錯了可以按「復原」！']
  ];
  panel((i+1)+' / 3　'+steps[i][0],steps[i][1],[
    ...(i<2?[['略過',closePanel]]:[]),[i===2?'開始玩':'下一步',i===2?closePanel:()=>guide(i+1),'primary']]);
}
$('info').onclick=()=>panel('601 方塊島 · 更新說明','現在可以自己逛小島，用 12 種方塊蓋房子！小島會存在這台裝置上。',[
  ['玩法',()=>guide()],['重新開始',()=>restart()],['回小島',closePanel,'primary']]);
if(first)guide();
function resize(){
  clearInput();
  const w=innerWidth,h=innerHeight,light=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4&&navigator.maxTouchPoints>0;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt((light?1450000:1800000)/(w*h)))));
  renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();defaultAim();dirty=true;
}
onresize=resize;resize();
view.addEventListener('webglcontextlost',e=>{
  e.preventDefault();lost=true;clearInput();say('正在恢復畫面，請稍等…',60000);
  // Release the old renderer bindings before Three.js creates the next context.
  scene.traverse(obj=>obj.geometry?.dispose());
});
view.addEventListener('webglcontextrestored',()=>{lost=false;resize();say('可以繼續玩了！')});
let prev=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  let dt=Math.min(.08,(now-prev)/1000);prev=now;
  if(lost||document.hidden)return;
  if(overlay.hidden)while(dt>0){const d=Math.min(dt,1/90);step(d);dt-=d}
  const t=now*.001;
  avatar.root.position.copy(p);
  avatar.animate(t,phase,walk,!ground,land,Math.sin(wave*Math.PI));
  let floor=Math.floor(p.y);
  while(floor>0&&!world.get(Math.floor(p.x),floor-1,Math.floor(p.z)))floor--;
  shadow.position.set(p.x,floor+.012,p.z);shadow.visible=floor>=3;
  follow();
  if(dirty||walk||!ground||drift||land>0)preview();
  sea.material.uniforms.clock.value=t;
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);
