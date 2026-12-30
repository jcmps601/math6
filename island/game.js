'use strict';
const $=id=>document.getElementById(id), view=$('view'),overlay=$('overlay');
let noticeTimer,warning='';
function say(text='',ms=1900){
  clearTimeout(noticeTimer);$('notice').textContent=text||warning;
  if(text)noticeTimer=setTimeout(()=>say(),ms);
}
const p=new T.Vector3(),scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.035,140);
const visual=new T.Vector3();
const world=createIsland(p,(ids,range)=>{terrain.build(ids,range);queueSave()},visual);
const controls=createControls();
const N=world.size,center=N/2;
let writable=true,color=0,first=true,saveTimer;
try{
  first=localStorage.getItem('island-trial401')===null;
  color=world.load(localStorage);
}catch{writable=false;warning='讀不到存檔，先保留原作品。這次的變化不會儲存。';say()}
function save(){
  clearTimeout(saveTimer);saveTimer=null;
  if(!writable||room.active)return;
  try{world.save(localStorage,color)}
  catch{warning='存檔空間不足或無法使用，這次的變化可能會消失。';say()}
}
function queueSave(){if(room.active)return;clearTimeout(saveTimer);saveTimer=setTimeout(save,300)}
const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:devicePixelRatio<1.75});
const terrain=createTerrain(scene,world), avatar=createAvatar({color});
scene.add(avatar.root,new T.HemisphereLight(0xfffaf1,0xffe4db,1.95));
const sun=new T.DirectionalLight(0xfff5dc,2.05);sun.position.set(-6,10,5);scene.add(sun);
scene.fog=new T.Fog(0xd4f7ff,18,42);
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
sea.rotation.x=-Math.PI/2;sea.position.set(center,2.32,center);scene.add(sea);
const clouds=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffffff,fog:false}),42);
for(let i=0;i<42;i++){
  const a=Math.floor(i/3)*.449,h=4+i%3*1.4;
  clouds.setMatrixAt(i,new T.Matrix4().makeScale(5,h*.45,3).setPosition(center+46*Math.sin(a)+i%3*3,19+Math.sin(a*5)*2+(i%3===1?1:0),center+46*Math.cos(a)));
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
const placement=createPlacement(scene,terrain);
const keys=new Set(),joy=new T.Vector2(),ray=new T.Raycaster(),aim=new T.Vector2(),target=new T.Vector3();
let yaw=.22,pitch=.32,vy=0,ground=true,phase=0,walk=0,land=0,wave=0,drift=null;
let stickId=null,extraTap=null,drag=null,lost=false,selected=1,removeMode=false;
const audioFX=islandSound($('sound'),()=>({p,yaw})),fx=audioFX.play;
let climb=null,foot=0,run=0,held=0,lastDX=0,lastDZ=0,camY=0,peakY=0;
const smooth=t=>t*t*(3-2*t);
function support(x,y,z,centerOnly=false){
  // Find actual contact, including a stair tread under only one edge of a shoe.
  let floor=0,type=1;
  for(const dx of [0,-.33,.33])for(const dz of [0,-.33,.33]){
    if(centerOnly&&(dx||dz))continue;
    const a=x+dx,b=z+dz,i=Math.floor(a),k=Math.floor(b);
    for(let j=Math.min(world.height-1,Math.floor(y));j>=Math.floor(floor);j--){
      const c=world.raw(i,j,k);if(!c)continue;
      for(const r of world.part(c).hit){
        const top=j+r[4]/16;
        if(top>floor&&top<=y+.001&&a>=i+r[0]/16&&a<=i+r[3]/16&&b>=k+r[2]/16&&b<=k+r[5]/16){
          floor=top;type=world.get(i,j,k);
        }
      }
    }
    if(floor>=y-.001)return {floor,type};
  }
  return {floor,type};
}
function tread(volume=1){
  const tile=world.get(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z));
  const t=tile===53?tile:support(p.x,p.y,p.z).type;
  foot=1-foot;fx('step',t,null,volume,foot?1:-1);
}
const home=world.home;
function spawn(){
  const [x,z]=home();
  p.set(x+.5,world.top(x,z),z+.5);
  visual.copy(p);camY=peakY=p.y;climb=null;held=run=walk=land=0;
  drift=null;vy=0;ground=true;yaw=.22;pitch=.32;avatar.root.rotation.y=yaw;
}
spawn();
const blocked=world.blocked;
function move(axis,amount){
  const base=p.y,edge=p[axis];
  if(!amount||!world.move(p,axis,amount,ground))return;
  const height=p.y-visual.y;
  if(height<=0)return;
  if(climb&&height>1.15){p.y=base;p[axis]=edge;return}
  const duration=(height>.65?.234:.14)*Math.min(1,.66+height*.48)-.041*run;
  climb={axis,edge,sign:Math.sign(amount),height,base:visual.y,remaining:height,
    duration,elapsed:0,u:0,foot:1-foot,contact:false,travel:0};
  if(p.y-base>.65)fx('climb',support(p.x,p.y,p.z).type);
}
function stridePose(dt){
  if(!climb){
    const delta=p.y-visual.y;
    visual.copy(p);
    camY+=delta+(visual.y-camY-delta)*(1-Math.exp(-dt*28));
    return;
  }
  const c=climb;
  c.elapsed+=dt;
  const t=c.u=Math.min(1,c.elapsed/c.duration);
  // Ease into the push and soften the final weight transfer. Limit the
  // vertical velocity even if two risers meet at a diagonal corner.
  const progress=.32*t+.68*smooth(t);
  const desired=ground?Math.min(p.y,c.base+c.height*progress):p.y;
  visual.y=Math.min(visual.y+(5.66+.86*run)*dt,desired);
  c.remaining=Math.max(0,c.height+c.base-visual.y);
  const axis=c.axis,other=axis==='x'?'z':'x';
  visual[other]=p[other];
  const past=(p[axis]-c.edge)*c.sign;
  const advance=smooth(Math.max(0,Math.min(1,1-c.remaining/.46)));
  visual[axis]=past>0?c.edge+c.sign*past*advance:p[axis];
  c.travel=Math.max(0,(visual[axis]-c.edge)*c.sign);
  if(ground&&!c.contact&&t>=.55){c.contact=true;tread(.9)}
  camY+=(visual.y-camY)*(1-Math.exp(-dt*24));
  if((t===1||!ground)&&visual.y>=p.y-.00001){
    visual.copy(p);climb=null;
  }
  dirty=true;
}
function jump(){
  if(ground&&!drift&&!lost&&overlay.hidden){vy=7.5;ground=false;fx("jump")}
}
function returnToLand(){
  let best=Infinity;
  for(let x=0;x<N;x++)for(let z=0;z<N;z++){
    const h=world.top(x,z),d=Math.hypot(x+.5-p.x,z+.5-p.z)+.5*(h-3);
    if(h>=3&&d<best){drift=new T.Vector3(x+.5,h,z+.5);best=d}
  }
  if(drift){climb=null;fx('splash');clearInput();say('海浪把你送回岸上囉！')}
  else {p.y=2.32;vy=0}
}
function step(dt){
  if(drift){
    p.y=Math.min(drift.y,p.y+dt*5);
    if(p.y>=drift.y){
      const d=p.distanceTo(drift);p.lerp(drift,Math.min(1,dt*5/d));
    }
    if(p.distanceTo(drift)<.09||blocked(p.x,p.y,p.z)){p.copy(drift);drift=null;vy=0;ground=true;fx('shore')}
    visual.copy(p);camY=peakY=p.y;
    return;
  }
  const down=(a,b)=>+(keys.has(a)||keys.has(b));
  let x=joy.x+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
      z=joy.y+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  const len=Math.hypot(x,z),dx0=x*Math.cos(yaw)+z*Math.sin(yaw),dz0=z*Math.cos(yaw)-x*Math.sin(yaw);
  const sharp=len>0&&(dx0*lastDX+dz0*lastDZ)<.55*len&&(lastDX||lastDZ);
  if(len){lastDX=dx0/len;lastDZ=dz0/len}
  if(sharp)held=-.2;
  else if(joy.length()>.96&&len)held+=dt;
  else held=Math.min(0,held+dt);
  const sprint=len&&!sharp&&(held>=1||held>=0&&down('ShiftLeft','ShiftRight'));
  run=T.MathUtils.clamp(run+dt*(sprint?3.8:-6),0,1);
  const speed=4.4*(1+.4*run*Math.min(1,len))*dt/Math.max(1,len),oldX=p.x,oldZ=p.z;
  move('x',(x*Math.cos(yaw)+z*Math.sin(yaw))*speed);
  move('z',(z*Math.cos(yaw)-x*Math.sin(yaw))*speed);
  const dx=p.x-oldX,dz=p.z-oldZ,d=Math.hypot(dx,dz);
  walk=Math.min(1,d/(dt*2));
  if(d>.00001){
    const before=Math.floor(phase/Math.PI+.5);
    phase+=d*Math.PI/(.52+.13*run);
    if(ground&&!climb&&before!==Math.floor(phase/Math.PI+.5))tread(.75+.2*run);
    const delta=Math.atan2(dx,dz)-avatar.root.rotation.y;
    avatar.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*19);
  }
  vy-=21*dt;
  const y=p.y+vy*dt;
  if(blocked(p.x,y,p.z)){
    if(vy<0){
      p.y=world.surface(p.x,y,p.z);
      if(!ground){land=peakY-p.y<1.05?.65:1;fx('land',support(p.x,p.y,p.z).type,null,Math.min(1,.28+.25*(peakY-p.y)))}
      ground=true;
    }
    vy=0;
  }else{p.y=y;ground=false}
  peakY=ground?p.y:Math.max(peakY,p.y);
  stridePose(dt);
  if(p.y<2.05)returnToLand();
  land=Math.max(0,land-dt*5);wave=Math.max(0,wave-dt*3.6);
}
function follow(){
  target.copy(visual);target.y=camY+1.67;
  const dir=camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  let distance=innerHeight<480?6.45:6.05;
  // Sweep a small volume along the camera arm, including the near plane.
  for(let d=.04;d<distance;d+=.055){
    const x=target.x+d*dir.x,y=target.y+d*dir.y,z=target.z+d*dir.z;
    let hit=false;
    for(const a of [-.09,.09])for(const b of [-.09,.09])for(const c of [-.09,.09])
      {
        const i=Math.floor(x+a),j=Math.floor(y+b),k=Math.floor(z+c),code=world.raw(i,j,k);
        if(code&&world.part(code).hit.some(r=>x+a>=i+r[0]/16&&x+a<=i+r[3]/16&&y+b>=j+r[1]/16&&y+b<=j+r[4]/16&&z+c>=k+r[2]/16&&z+c<=k+r[5]/16))hit=true;
      }
    if(hit||y<2.43){distance=d;break}
  }
  avatar.root.visible=distance>1.65;
  if(avatar.gear)for(const item of avatar.gear)if(item)item.visible=distance>2.65;
  camera.position.multiplyScalar(distance).add(target);
  camera.lookAt(target);camera.updateMatrixWorld();
}
let copying=false,turn=0,dirty=true;
const {list,groups,door}=IslandBlocks;
function rotation(){
  return list[selected].dir?(Math.round(yaw/(Math.PI/2))+turn & 3):0;
}
function pick(){
  ray.setFromCamera(aim,camera);
  const hit=ray.intersectObjects(terrain.chunks,false)[0];
  if(!hit||hit.point.y<2.31||hit.point.distanceTo(p)>8)return null;
  const normal=hit.face.normal;
  const cell=hit.point.addScaledVector(normal,-.0001).floor();
  const old=world.read(cell.x,cell.y,cell.z);
  if(room.visiting)return old.type===door?{...old,state:1-old.state}:null
  if(copying)return old.type?{...old,...cell}:null;
  let e;
  if(removeMode)e={...cell,type:0,rot:0,state:0};
  else if(old.type===door)e={...old,state:1-old.state};
  else{
    cell.add(normal).round();
    e={...cell,type:selected,rot:rotation(),state:0};
  }
  return e;
}
function defaultAim(){aim.set(Math.min(.66,.31*innerHeight/innerWidth),-.045)}
function preview(){
  if(room.visiting){placement.hide();outline.visible=false;dirty=false;const e=pick();return e&&room.can(e)?e:null}
  const e=pick(),placing=!removeMode&&!copying;
  const valid=!!e&&(copying||room.can(e));
  if(placing&&e)placement.show(e,valid);else placement.hide();
  outline.visible=!placing&&valid;
  if(outline.visible){
    outline.position.set(e.x+.5,e.y+.5,e.z+.5);
    // Keep the target readable even when the avatar stands in front of it.
    const screen=outline.position.clone().project(camera);
    stroke.depthTest=!(Math.abs(screen.x*camera.aspect)<.32&&screen.y<.25&&screen.y>-.8);
    outline.children.forEach(line=>line.renderOrder=2);
  }
  dirty=false;return valid?e:null;
}
function point(e){aim.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);dirty=true}
function releaseStick(){
  stickId=null;joy.set(0,0);$('stick').firstElementChild.style.transform='';
}
function clearInput(){run=held=lastDX=lastDZ=0;releaseStick();drag=extraTap=null;keys.clear()}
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
  if(e.button!==0)return;
  placement.settle();placement.hideCard();
  if(drag){
    if(drag.moved&&!extraTap&&e.pointerType==='touch'){
      view.setPointerCapture(e.pointerId);
      extraTap={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};point(e);
    }
    return;
  }
  view.setPointerCapture(e.pointerId);point(e);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
};
view.onpointermove=e=>{
  if(extraTap?.id===e.pointerId){
    if(Math.hypot(e.clientX-extraTap.x,e.clientY-extraTap.y)>8)extraTap.moved=true;
    return;
  }
  if(!drag){if(e.pointerType==='mouse')point(e);return}
  if(e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>8)drag.moved=true;
  if(drag.moved){
    const sensitivity=e.pointerType==='mouse'?1:controls.sensitivity;
    yaw=drag.yaw-dx*.008*sensitivity;pitch=T.MathUtils.clamp(drag.pitch+dy*.006*sensitivity,-.19,1.26);
    defaultAim();dirty=true;
  }
};
view.onpointerup=e=>{
  const pointer=extraTap?.id===e.pointerId?extraTap:drag;
  if(!pointer||pointer.id!==e.pointerId)return;
  if(pointer===extraTap)extraTap=null;else drag=null;
  if(!pointer.moved&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<=8&&!drift&&!lost&&overlay.hidden){
    point(e.pointerType==='touch'?{clientX:pointer.x,clientY:pointer.y}:e);follow();
    const edit=preview(),prior=edit&&world.get(edit.x,edit.y,edit.z);
    if(edit&&copying&&!room.visiting){select(edit.type,true);fx('copy');say('拿到'+list[edit.type].name+'了！')}
    else if(edit&&room.apply(edit)){
      const t=edit.type||prior;
      fx(edit.type===door&&prior===door?(edit.state?'doorOpen':'doorClose'):edit.type?'put':'cut',t);
      if(t===63)fx('fountain');else if(list[t].glow)fx('lamp');
      wave=1;dirty=true;
    }else{fx('deny');say(room.deny(pick()))}
  }
};
function cancel(e){
  if(extraTap?.id===e.pointerId)extraTap=null;
  if(stickId===e.pointerId)releaseStick();
  if(drag?.id===e.pointerId)drag=null;
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])addEventListener(event,cancel);
for(const event of ['blur','orientationchange'])addEventListener(event,clearInput);
for(const event of ['contextmenu','dblclick','gesturestart','selectstart'])addEventListener(event,e=>e.preventDefault(),{passive:false});
document.onvisibilitychange=onpagehide=()=>{clearInput();if(saveTimer)save()};

function mode(cut,copy=false){
  placement.hideCard();if(cut||copy)placement.hide();
  copying=copy;removeMode=cut;
  $('copy').setAttribute('aria-pressed',copy);
  $('put').setAttribute('aria-pressed',!cut&&!copy);$('cut').setAttribute('aria-pressed',cut);
  stroke.color.set(cut?0xff3838:0xffffff);tint.color.set(cut?0xff3030:0xffef75);dirty=true;
}
const recentKey='island-trial401-recent';
let recent=[1,5,7,8,37,45,47,12],shownRot;
try{
  const a=JSON.parse(localStorage.getItem(recentKey));
  if(Array.isArray(a)&&a.length===8&&new Set(a).size===8&&a.every(i=>Number.isInteger(i)&&list[i]))recent=a;
}catch{}
function select(type,quiet=false){
  if(!quiet)fx('select');
  selected=type;turn=0;mode(false);
  recent=[type,...recent.filter(t=>t!==type)].slice(0,8);
  try{localStorage.setItem(recentKey,JSON.stringify(recent))}catch{}
  $('rotate').disabled=!list[type].dir;
  shownRot=rotation();
  $('tray').replaceChildren(...recent.map((t,i)=>{
    const btn=document.createElement('button');btn.append(cubeIcon(t,i?0:shownRot),list[t].name);
    btn.setAttribute('aria-pressed',!i);btn.onclick=()=>select(t);return btn;
  }));
  $('tray').scrollLeft=0;
}
select(recent[0]);
$('copy').onclick=()=>{mode(false,!copying);if(copying)say('點一下，拿到同款方塊！')};
// A touch after dragging the camera may not synthesize a click.
let rotateTouch=null;
$('rotate').onpointerdown=e=>{
  rotateTouch=e.pointerType==='touch'?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
};
$('rotate').onpointercancel=()=>{rotateTouch=null};
$('rotate').onpointerup=e=>{
  if(rotateTouch?.id===e.pointerId&&Math.hypot(e.clientX-rotateTouch.x,e.clientY-rotateTouch.y)<=8)rotatePreview();
};
$('rotate').onclick=e=>{if(!rotateTouch||!e.detail)rotatePreview()};
function rotatePreview(){
  if($('rotate').disabled)return;
  const from=placement.root.rotation.y;
  fx('rotate');turn=(turn+1)%4;mode(false);
  const e=preview();
  const targetEdit=placement.edit;
  const placing=targetEdit&&!world.get(targetEdit.x,targetEdit.y,targetEdit.z);
  if(placing)placement.spin(from);
  if(!e||!placing)placement.showCard(selected,rotation());
}
function menu(group){
  panel('想蓋什麼？','',[['回小島',closePanel,'primary']]);
  overlay.className='catalog';
  const tabs=document.createElement('div'),grid=document.createElement('div');
  tabs.className='tabs';grid.className='grid';
  groups.forEach((name,i)=>{
    const b=document.createElement('button');b.textContent=name;
    b.setAttribute('aria-pressed',i===group);b.onclick=()=>menu(i);tabs.append(b);
  });
  for(const d of list.slice(1))if(d.group===group){
    const b=document.createElement('button');b.append(cubeIcon(d.type),d.name);
    b.onclick=()=>{select(d.type);closePanel()};grid.append(b);
  }
  $('message').append(tabs,grid);
}
$('more').onclick=()=>menu(list[selected].group);
const ideas=['幫小狗蓋一間有小院子的家','蓋一座能走過去的彩虹橋','蓋一間會發光的夜市攤位','用冰和雪蓋一座有高塔的城堡','在海邊蓋一間看得到珊瑚的旅館','幫太空人蓋一座看星星的太空站','用氣球和旗子布置遊樂園入口','在樹上蓋一間秘密圖書館','開一間只賣甜甜圈的商店','蓋一座有噴泉的花園迷宮','幫小龍蓋一座有岩漿的山洞','在雲朵上蓋一間會飛的教室'];
let lastIdea=-1;
function islandMap(scale=6){
  const c=document.createElement('canvas');c.width=c.height=N*scale;
  const g=c.getContext('2d');
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    const h=world.top(x,z),t=world.get(x,h-1,z);
    g.fillStyle=h<3?'#55c4df':t===6?'#1b8055':t===1?'hsl('+ (95-h*1.4)+' 53% '+(51+h*2)+'%)':paints[t-1];
    g.fillRect(x*scale,z*scale,scale,scale);
    if(h>=3&&z&&world.top(x,z-1)>h){g.fillStyle='#18364c30';g.fillRect(x*scale,z*scale,scale,scale)}
  }
  return c;
}
$('mapBtn').onclick=()=>{
  panel('小島地圖 · 上方是北邊','橘色箭頭是你的視線，紫圈是出生點。',[
    ['收起地圖',closePanel],['回到出生點',()=>{spawn();defaultAim();dirty=true;closePanel()},'primary']]);
  overlay.className='map';
  const c=islandMap(),g=c.getContext('2d');
  g.lineWidth=6;g.strokeStyle='#7224bc';g.beginPath();const [x,z]=home();g.arc((x+.5)*6,(z+.5)*6,26,0,Math.PI*2);g.stroke();
  g.translate(p.x*6,p.z*6);g.rotate(-yaw);g.beginPath();g.moveTo(0,-21);g.lineTo(15,15);
  g.lineTo(0,9);g.lineTo(-15,15);g.closePath();g.strokeStyle='white';g.stroke();g.fillStyle='#fa531b';g.fill();
  $('message').prepend(c);
};
function inspire(){
  fx('idea');
  let i=Math.floor(Math.random()*(ideas.length-(lastIdea>=0)));
  if(lastIdea>=0&&i>=lastIdea)i++;
  lastIdea=i;
  panel('靈感卡',ideas[i],[['換一張',inspire],['開始蓋',closePanel,'primary']]);
  const icons=document.createElement('div');
  icons.style.width='100%';
  for(const t of [[39,44],[60,24],[54,56],[14,38],[19,46],[65,64],[61,57],[6,50],[67,54],[63,16],[15,21],[24,49]][i]){
    const c=cubeIcon(t);c.style.width='72px';icons.append(c);
  }
  $('message').prepend(icons);
}
$('idea').onclick=inspire;
$('put').onclick=()=>mode(false);$('cut').onclick=()=>mode(true);
$('undo').onclick=()=>{
  if(!drift&&room.active)return room.undo();
  if(!drift&&world.undo()){fx('undo');wave=1;dirty=true}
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
function closePanel(){fx('close');overlay.hidden=true;if(first)save();first=false}
function panel(title,msg,actions){
  if(overlay.hidden&&title!=='靈感卡')fx('open');
  placement.hideCard();clearInput();overlay.className='';overlay.hidden=false;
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
  if(room.trial()){
    const tryOn=document.createElement('button')
    tryOn.textContent='造型試穿';tryOn.onclick=wardrobe.open;$('actions').prepend(tryOn)
  }
  colors.forEach((value,i)=>{
    const btn=document.createElement('button');btn.style.background=value;
    btn.setAttribute('aria-label','橘黃綠藍紫粉'[i]+'色');
    btn.onclick=()=>{color=i;suit();if(room.active)room.color(i);else save();closePanel()};$('message').append(btn);
  });
};
function restart(confirming=false){
  panel(confirming?'最後一次確認':'重新開始？',confirming?'確定清掉你蓋的所有方塊嗎？清掉後就不能復原了。':'小島會變回一開始的樣子。',[
    ['取消',closePanel],[confirming?'確定清掉':'繼續',()=>{
      if(!confirming)return restart(true);
      writable=true;world.reset();terrain.all();spawn();select(1);save();closePanel();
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
$('info').onclick=()=>panel('601 方塊島 · 更新說明','選「一起玩」就能和同學共蓋！點房號看規則或離開。島主和夥伴都可以挖原來的草地和樹。夥伴只能拆自己蓋的，除非島主開放互相拆。參觀時也可以點門開關。放之前可以看到半透明的樣子！黃箭頭指正面，按「旋轉」就能轉向。紅色虛線表示這裡放不下。按「調整按鈕」就能拖動按鈕、改大小和轉頭速度。直拿和橫拿可以分開調！搖桿推到底一秒就能小跑，電腦按住 Shift 也可以。右上角的小喇叭能開關聲音。按「地圖」能回到出生點。按「更多」就有 67 種方塊！滑動下方看常用格。按「吸取」再點方塊，就能拿同款。「旋轉」能轉方向，放的時候點門就能開關。想不到要蓋什麼？試試「靈感」！自己玩的作品存在這台裝置，多人作品會自動存好。',[
  ['調整按鈕',controls.open],['玩法',()=>guide()],room.active?['房間',room.panelRoom]:['重新開始',()=>restart()],...(!room.active?[['一起玩',()=>room.lobby()]]:[]),['回小島',closePanel,'primary']]);
const wardrobe=createWardrobe();
const room=islandRoom();room.title();
function resize(){
  placement.hideCard();clearInput();controls.resize();
  const w=innerWidth,h=innerHeight,light=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4&&navigator.maxTouchPoints>0;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt((light?1450000:1800000)/(w*h)))));
  renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();defaultAim();dirty=true;
  if(controls.editing&&!lost){
    follow();terrain.update(camera);renderer.render(scene,camera);
  }
}
onresize=resize;resize();
view.addEventListener('webglcontextlost',e=>{
  e.preventDefault();placement.dispose();lost=true;clearInput();say('正在恢復畫面，請稍等…',60000);
  // Release the old renderer bindings before Three.js creates the next context.
  scene.traverse(obj=>obj.geometry?.dispose());
});
view.addEventListener('webglcontextrestored',()=>{lost=false;resize();say('可以繼續玩了！')});
function pose(t){
  avatar.root.position.copy(visual);
  avatar.animate(t,phase,walk,!ground,land,Math.sin(wave*Math.PI),run,climb);
  const {floor}=support(visual.x,visual.y,visual.z,true);
  shadow.position.set(visual.x,floor+.012,visual.z);shadow.visible=floor>=3;
}
let prev=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  let dt=Math.min(.08,(now-prev)/1000);prev=now;
  if(lost||document.hidden||controls.editing)return;
  room.tick(now,dt);
  if(overlay.hidden)while(dt>0){const d=Math.min(dt,1/90);step(d);dt-=d}
  const t=now*.001;
  pose(t);audioFX.update(world,p);
  follow();room.labels();terrain.update(camera);
  if(shownRot!==rotation()){
    shownRot=rotation();$('tray').firstChild.firstChild.replaceWith(cubeIcon(selected,shownRot));
  }
  if(dirty||walk||!ground||drift||land>0)preview();
  placement.update(now,yaw,camera);
  sea.material.uniforms.clock.value=t;
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);