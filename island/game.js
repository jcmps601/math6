'use strict';
const $=id=>document.getElementById(id), view=$('view'),overlay=$('overlay');
let noticeTimer,warning='';
function say(text='',ms=1900){
  $('notice').classList.remove('aboveBag');clearTimeout(noticeTimer);$('notice').textContent=text||warning;
  if(!text&&warning.startsWith('另一頁')&&!room.active){
    const btn=document.createElement('button');btn.textContent='改存這一頁';btn.style.pointerEvents='auto';
    btn.onclick=()=>save(true);$('notice').append(btn);
  }
  if(text)noticeTimer=setTimeout(()=>say(),ms);
}
const p=new T.Vector3(),scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.035,140);
const visual=new T.Vector3();
let terrainRevision=0
const terrainChanged=(ids,range)=>{terrainRevision++;if(!range.source)terrain.build(ids,range);queueSave()}
const world=createIsland(p,terrainChanged,visual);
const controls=createControls();
const flowHints={sea:'海裡不能倒，換到岸上試試！',waterFull:'島上已經有 64 個水源，先拆掉一個吧！',lavaFull:'島上已經有 32 個岩漿源，先拆掉一個吧！'};
let buckets=true,swimming=false,lastDry=null,coolUntil=0,jumpUntil=0;
const smoke=new T.Group();
const puff=new T.BoxGeometry(.14,.14,.14),ash=new T.MeshBasicMaterial({color:0x888798});
for(let i=0;i<5;i++)smoke.add(new T.Mesh(puff,ash));
scene.add(smoke);smoke.visible=false;
function steam(){
  coolUntil=performance.now()+1000;smoke.position.copy(p);smoke.visible=true;
  fx('splash',5,null,.32);say('好燙！已經跳到安全的地方了。',1300);
  clearInput();land=0;wave=1;
}
const N=world.size,center=N/2;
let outdated=false,writable=true,color=0,first=true,saveTimer;
try{
  first=localStorage.getItem('island-trial401')===null;
  color=world.load(localStorage);
}catch(err){writable=false;outdated=err.message.includes('請更新');warning=outdated?err.message:'讀不到存檔，先保留原作品。這次的變化不會儲存。';say()}
function save(replace=false){
  clearTimeout(saveTimer);saveTimer=null;
  if(!writable||room.active)return;
  try{
    if(world.save(localStorage,color,replace===true)===false){warning='另一頁的作品已保留，這一頁還沒存好。';say()}
    else if(warning.startsWith('另一頁')){warning='';say()}
  }
  catch{warning='存檔空間不足或無法使用，這次的變化可能會消失。';say()}
}
function queueSave(){if(room.active)return;clearTimeout(saveTimer);saveTimer=setTimeout(save,300)}
const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:devicePixelRatio<1.75});
world.localPlay=true
const terrain=createTerrain(scene,world), avatar=createAvatar({color});
const collection=islandCollection(scene);
terrainChanged.lighting=terrain.lighting.edit
terrainChanged.attachments=collection.refit
const liquids=liquidView(scene,world,terrain.halo,terrain.lighting);
avatar.root.userData.islandActor=true;
scene.add(avatar.root,new T.HemisphereLight(0xfffaf1,0xffe4db,1.95));
const sun=new T.DirectionalLight(0xfff5dc,2.05);sun.position.set(-6,10,5);scene.add(sun);
scene.fog=new T.Fog(0xd4f7ff,18,42);
const waterMask=new T.DataTexture(world.water,N,N,T.RedFormat);
let maskVersion=-1;
const sea=new T.Mesh(new T.PlaneGeometry(380,380),new T.ShaderMaterial({
  uniforms:{skyTint:islandNight.sky,mask:{value:waterMask},clock:{value:0}},
  vertexShader:`varying vec3 w;
  void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`uniform vec3 skyTint; varying vec3 w; uniform float clock; uniform sampler2D mask;
  void main(){
    vec2 uv=w.xz/${N}.0;
    if(all(greaterThanEqual(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))&&texture2D(mask,uv).r<.5)discard;
    float d=distance(cameraPosition,w);
    vec3 c=mix(vec3(.14,.85,.82),vec3(.12,.62,.91),smoothstep(6.,38.,d));
    vec2 q=floor(w.xz*vec2(1.4,7.)+vec2(clock*.5,0.));
    float a=fract(sin(dot(q,vec2(13.,73.)))*4213.);
    c+=smoothstep(.95,1.,a)*.24*(1.-smoothstep(10.,34.,d));
    gl_FragColor=vec4(skyTint*mix(c,vec3(.85,.97,1.),smoothstep(32.,80.,d)),1.);
  }`
}));
sea.rotation.x=-Math.PI/2;sea.position.set(center,2.32,center);scene.add(sea);
const clouds=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffffff,fog:false}),42);
for(let i=0;i<42;i++){
  const a=Math.floor(i/3)*.449,h=4+i%3*1.4;
  clouds.setMatrixAt(i,new T.Matrix4().makeScale(5,h*.45,3).setPosition(center+46*Math.sin(a)+i%3*3,19+Math.sin(a*5)*2+(i%3===1?1:0),center+46*Math.cos(a)));
}
scene.add(clouds);islandNight.tint(clouds.material)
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
let resetAim=true;
let yaw=.22,pitch=.32,vy=0,ground=true,phase=0,walk=0,land=0,wave=0,drift=null;
const extraTaps=new Map();
let stickId=null,drag=null,lost=false,selected=1,removeMode=false;
const audioFX=islandSound($('sound'),()=>({p,yaw})),fx=audioFX.play;
let climb=null,foot=0,run=0,held=0,lastDX=0,lastDZ=0,camY=0,peakY=0;
const smooth=t=>t*t*(3-2*t);
function support(x,y,z,centerOnly=false){
  // Find actual contact, including a stair tread under only one edge of a shoe.
  let floor=world.minY,type=1;
  for(const dx of [0,-.33,.33])for(const dz of [0,-.33,.33]){
    if(centerOnly&&(dx||dz))continue;
    const a=x+dx,b=z+dz,i=Math.floor(a),k=Math.floor(b);
    for(let j=Math.min(world.height-1,Math.floor(y));j>=Math.floor(floor);j--){
      if(world.flow.counts[2]&&j+1<=y+.001&&world.flow.at(i,j,k)?.k===3){floor=j+1;type=3;break}
      const c=world.raw(i,j,k);
      for(const r of world.hits(i,j,k,c)){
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
function tread(volume=1,side=1-foot){
  const tile=world.get(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z));
  const t=tile===53?tile:support(p.x,p.y,p.z).type;
  foot=side;fx('step',t,null,volume,foot?1:-1);
}
const home=world.home;
let flying=false,gliding=false,lastJump=-Infinity,launchY=0;
const velocity=new T.Vector3();
function flight(on=false,glide=false){
  flying=on;gliding=glide;lastJump=-Infinity;
  velocity.set(0,0,0);vy=held=run=walk=0;climb=null;land=0;
  document.body.classList.toggle('flying',on);
  keys.delete('descend');
  if(on||glide){ground=false;visual.copy(p);camY=peakY=p.y}
}
function spawn(){
  flight();
  resetAim=true;
  const [x,z]=home();
  p.set(x+.5,world.top(x,z),z+.5);
  visual.copy(p);camY=peakY=p.y;climb=null;held=run=walk=land=0;
  drift=null;vy=0;ground=true;yaw=.22;pitch=.32;avatar.root.rotation.y=yaw;
}
spawn();
const blocked=world.blocked;
function move(axis,amount){
  const base=p.y,edge=p[axis];
  if(!amount||!world.move(p,axis,amount,ground||swimming))return;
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
  // Keep the trailing shoe behind the lip until its upward swing.
  const advance=smooth(Math.max(0,Math.min(1,1-c.remaining/Math.min(.36,c.height*.48))));
  visual[axis]=past>0?c.edge+c.sign*past*advance:p[axis];
  c.travel=Math.max(0,(visual[axis]-c.edge)*c.sign);
  if(ground&&!c.contact&&t>=.55){c.contact=true;tread(.9,c.foot)}
  camY+=(visual.y-camY)*(1-Math.exp(-dt*24));
  if((t===1||!ground)&&visual.y>=p.y-.00001){
    visual.copy(p);climb=null;
  }
  dirty=true;
}
let resting=null,climbing=false,modernItems=true,unlocked=new Set(),recent=[],escapeLadder=0;
function stand(){
  if(!resting)return;
  resting=null;dirty=true;
  room.motion(['stand']);
}
// Repeated attempts to clear a step shouldn't become a takeoff.
function jumpingStep(){
  const x=joy.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
  const z=joy.y+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
  const len=Math.hypot(x,z);
  if(len<.2)return false;
  for(const d of [0,.45,.9]){
    const a=p.x+d*(x*Math.cos(yaw)+z*Math.sin(yaw))/len;
    const b=p.z+d*(z*Math.cos(yaw)-x*Math.sin(yaw))/len;
    const h=world.surface(a,launchY,b);
    if(h>launchY&&h<=launchY+1.5)return true;
  }
  return false;
}
function jump(){
  const now=performance.now(),gap=now-lastJump;
  if(lost||!overlay.hidden||drift)return;
  if(flying||gliding){
    if(gap<=300){
      if(flying&&world.overWater(p.x,p.y,p.z))room.land();
      else if(flying||room.canFly())flight(!flying,flying);
    }else lastJump=now;
    return;
  }
  if(room.canFly()&&!ground&&!climbing&&!resting&&!swimming&&gap<=300&&
    vy>0&&p.y>launchY+.08&&!blocked(p.x,p.y-.03,p.z)&&room.flightPath()&&!jumpingStep()){
    flight(true);fx("jump");return;
  }
  lastJump=ground&&!swimming&&!resting&&!climbing?now:-Infinity;
  launchY=p.y;
  jumpUntil=now+180;
  stand();
  if(climbing){escapeLadder=performance.now()+400;ground=true}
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
function flyStep(dt,x,z,len,vertical){
  const rate=dt*64,scale=(flying?6.6:4.4)/Math.max(1,len);
  for(const axis of ['x','z','y']){
    const goal=axis==='y'?(flying?vertical*5:-4):(axis==='x'?x:z)*scale;
    velocity[axis]+=T.MathUtils.clamp(goal-velocity[axis],-rate,rate);
    const delta=velocity[axis]*dt;
    if(!delta)continue;
    if(axis!=='y'){
      const prev=p[axis];
      world.move(p,axis,delta,false);
      if(!room.flightPath()||p.y>=1&&p.y<3&&world.wet(p.x,p.z))p[axis]=prev;
      if(p[axis]===prev)velocity[axis]=0;
    }else{
      // Hover above the shoreline until the player explicitly stops.
      const minimum=p.y>=3&&world.wet(p.x,p.z)?3:world.minY;
      if(gliding&&minimum===3&&p.y+delta<=3&&!blocked(p.x,3,p.z)){room.land();return}
      const y=T.MathUtils.clamp(p.y+delta,minimum,world.height+8);
      if(!blocked(p.x,y,p.z))p.y=y;
      else if(delta<0){
        p.y=world.surface(p.x,y,p.z);flight();ground=true;land=.35;
      }else velocity.y=0;
    }
  }
  const speed=Math.hypot(velocity.x,velocity.z);
  walk+=T.MathUtils.clamp(Math.min(1,speed/6.6)-walk,-dt*8,dt*8);
  if(speed){
    const angle=Math.atan2(velocity.x,velocity.z)-avatar.root.rotation.y;
    avatar.root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*19);
  }
  visual.copy(p);camY=peakY=p.y;wave=Math.max(0,wave-dt*3.6);
  if(flying&&blocked(p.x,p.y-.001,p.z)&&velocity.y<=0){
    p.y=world.surface(p.x,p.y-.001,p.z);flight();ground=true;
  }
  if((flying||gliding)&&world.flow.touch(p.x,p.y,p.z,1,.24,.64,true)){room.land();return}
  if(gliding&&p.y<3&&p.y>=1&&world.wet(p.x,p.z))room.land();
}
function step(dt){
  const flow=world.flow;
  if((flying||gliding)&&blocked(p.x,p.y,p.z)){room.land();return}
  if(!room.active&&flow.counts[2]&&blocked(p.x,p.y,p.z)){
    p.set(...world.safe(p.x,p.y,p.z));visual.copy(p);camY=peakY=p.y;vy=0;climb=null;
  }
  if(!room.active&&flow.counts[2]&&performance.now()>=coolUntil&&world.hot(p.x,p.y,p.z,null,false,true)){
    const point=world.refuge(p.x,p.y,p.z,lastDry?.toArray())||world.landing(p.x,p.y,p.z);
    if(point){
      flight();p.set(...point);visual.copy(p);climb=drift=null;camY=peakY=p.y;ground=true;vy=0;steam();
    }
  }
  if(!room.active&&ground&&(!lastDry||p.distanceToSquared(lastDry)>.016)&&world.foothold(p.x,p.y,p.z))lastDry=p.clone();
  const water=flow.touch(p.x,p.y,p.z,1,.24,.64,true);
  if(water&&!swimming){fx('splash',5,null,.28);land=0}
  swimming=!!water;
  if(water&&(flying||gliding)){room.land();return}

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
  if(resting){
    if(!len){walk=run=0;return}
    stand();
  }
  if(flying||gliding){
    flyStep(dt,dx0,dz0,len,down('Space','jumpTouch')-Math.max(down('ShiftLeft','ShiftRight'),+keys.has('descend')));
    return;
  }
  const grip=modernItems&&performance.now()>escapeLadder&&(world.ladder(p.x,p.y,p.z)||z>0&&world.ladder(p.x,p.y-.15,p.z))&&Math.abs(x)<.55;
  if(grip&&(climbing||Math.abs(z)>.1||!ground)){
    if(!climbing){climbing=true;room.motion(['ladder',1])}
    const h=p.y-z*dt*3.2;
    if(!blocked(p.x,h,p.z))p.y=h;
    else if(z>0){escapeLadder=performance.now()+400}
    if(!world.ladder(p.x,p.y,p.z)&&z<0){
      vy=3.5;escapeLadder=performance.now()+350;
    }else vy=0;
    ground=false;walk=Math.abs(z);phase+=dt*7*walk;
    avatar.root.rotation.y=yaw+Math.PI;
    visual.copy(p);climb=null;camY=peakY=p.y;dirty=true;return;
  }
  if(climbing){climbing=false;room.motion(['ladder',0])}
  const sharp=len>0&&(dx0*lastDX+dz0*lastDZ)<.55*len&&(lastDX||lastDZ);
  if(len){lastDX=dx0/len;lastDZ=dz0/len}
  if(sharp)held=-.2;
  else if(joy.length()>.96&&len)held+=dt;
  else held=Math.min(0,held+dt);
  const sprint=len&&!sharp&&(held>=1||held>=0&&down('ShiftLeft','ShiftRight'));
  run=T.MathUtils.clamp(run+dt*(sprint?3.8:-6),0,1);
  const speed=(swimming?2.65:4.4)*(1+.4*run*Math.min(1,len))*dt/Math.max(1,len),oldX=p.x,oldZ=p.z;
  move('x',(x*Math.cos(yaw)+z*Math.sin(yaw))*speed+(water?.dx||0)*dt*.62);
  move('z',(z*Math.cos(yaw)-x*Math.sin(yaw))*speed+(water?.dz||0)*dt*.62);
  const dx=p.x-oldX,dz=p.z-oldZ,d=Math.hypot(dx,dz);
  // Ease the stride even at a hard stop. Only actual travel advances the beat.
  const facing=len&&d?Math.max(0,(dx*Math.sin(avatar.root.rotation.y)+dz*Math.cos(avatar.root.rotation.y))/d):1;
  const weight=Math.min(1,d/(dt*2))*(.35+.65*facing);
  walk+=T.MathUtils.clamp(weight-walk,-dt*8,dt*8);
  if(d>.00001){
    const before=Math.floor(phase/Math.PI+.5);
    phase+=d*Math.PI/(1+.025*run);
    if(!swimming&&ground&&!climb&&before!==Math.floor(phase/Math.PI+.5))tread(.75+.2*run,before%2);
    const delta=Math.atan2(dx,dz)-avatar.root.rotation.y;
    avatar.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*19);
  }
  const immersed=flow.touch(p.x,p.y,p.z,1,.24,.64,true);
  if(immersed){
    peakY=p.y;land=0;
    vy=keys.has('Space')||keys.has('jumpTouch')||performance.now()<jumpUntil?3.9:-1.05;
    if(vy>0&&len&&p.y>immersed.y+immersed.h-.26)vy=6.6;
  }else vy-=21*dt;
  const y=p.y+vy*dt;
  if(blocked(p.x,y,p.z)){
    if(vy<0){
      p.y=world.surface(p.x,y,p.z);
      if(!ground&&!immersed&&!flow.touch(p.x,p.y,p.z,1,.339,1.77,true)){land=peakY-p.y<1.05?.65:1;fx('land',support(p.x,p.y,p.z).type,null,Math.min(1,.28+.25*(peakY-p.y)))}
      ground=true;
    }
    vy=0;
  }else{p.y=y;ground=false}
  peakY=ground?p.y:Math.max(peakY,p.y);
  stridePose(dt);
  if(p.y<2.05&&p.y>=1&&world.wet(p.x,p.z))returnToLand();
  land=Math.max(0,land-dt*5);wave=Math.max(0,wave-dt*3.6);
}
let firstPerson=false;
const zoom=[1,1];
let scaleView=1,pinch=null;
function setZoom(value,i=+firstPerson){
  zoom[i]=T.MathUtils.clamp(value,i?0.6:0.55,i?1.55:2.2);
  try{localStorage.setItem('island-zoom-'+i,zoom[i])}catch{}
}
for(let i=0;i<2;i++)try{
  const saved=Number(localStorage.getItem('island-zoom-'+i));
  if(Number.isFinite(saved)&&saved>0)setZoom(saved,i);
}catch{}
function zoomBy(delta){setZoom(zoom[+firstPerson]*Math.exp(delta))}
function resetZoom(){setZoom(1,0);setZoom(1,1);closePanel()}
function preference(key){
  try{return localStorage.getItem('island-'+key)==='1'}catch{return false}
}
function rememberView(key,on){
  try{localStorage.setItem('island-'+key,on?'1':'0')}catch{}
}
function perspective(on){
  firstPerson=on;scaleView=zoom[+on];avatar.root.visible=!on
  $('crosshair').hidden=!on
  $('perspective').setAttribute('aria-pressed',on)
  pitch=T.MathUtils.clamp(pitch,on?-1.48:-.19,on?1.48:1.55)
  defaultAim();dirty=true
}
$('perspective').onclick=()=>{
  perspective(!firstPerson);rememberView('eyes',firstPerson)
  say(firstPerson?'第一人稱':'第三人稱')
}
function follow(){
  const desired=zoom[+firstPerson];
  if(scaleView!==desired){
    scaleView=Math.abs(desired-scaleView)<.001?desired:scaleView+.27*(desired-scaleView);
    dirty=true;
  }
  const wide=T.MathUtils.clamp((p.y-12)/20,0,1)*Math.max(0,(1-scaleView)/.45)*T.MathUtils.clamp((pitch-.65)/.7,0,1);
  const fov=firstPerson?55/scaleView:55+wide*49;
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  if(firstPerson){
    // Stay inside the collision-tested body, including while climbing.
    const eye=climb&&!blocked(visual.x,visual.y,visual.z)?visual:p
    camera.position.copy(eye);camera.position.y+=1.55;
    if(resting)restEye(camera.position,resting)
    target.copy(camera.position)
    camera.rotation.set(-pitch,yaw,0,'YXZ')
    camera.updateMatrixWorld();avatar.root.visible=false;return
  }
  target.copy(visual);target.y=camY+(innerHeight<480?.78:innerWidth<580?1.03:1.32);
  if(resting)restEye(target,resting);
  const dir=camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  let distance=innerHeight<480?6.45:camera.aspect<.52?7:6.05;
  distance/=scaleView;
  // Sweep a small volume along the camera arm, including the near plane.
  for(let d=.04;d<distance;d+=.055){
    const x=target.x+d*dir.x,y=target.y+d*dir.y,z=target.z+d*dir.z;
    let hit=false;
    for(const a of [-.09,.09])for(const b of [-.09,.09])for(const c of [-.09,.09])
      {
        const i=Math.floor(x+a),j=Math.floor(y+b),k=Math.floor(z+c),code=world.raw(i,j,k);
        if(world.flow.counts[2]&&world.flow.at(i,j,k)?.k===3)hit=true;
        if(world.hits(i,j,k,code).some(r=>x+a>=i+r[0]/16&&x+a<=i+r[3]/16&&y+b>=j+r[1]/16&&y+b<=j+r[4]/16&&z+c>=k+r[2]/16&&z+c<=k+r[5]/16))hit=true;
      }
    const seaBarrier=world.wet(x,z)&&(target.y>=2.32?y<2.43:y>2.21);
    if(hit||seaBarrier||y<2.43&&(x<0||z<0||x>=N||z>=N)){distance=Math.max(.01,d-.055);break}
  }
  // Keep a readable third-person figure when a narrow shaft shortens the arm.
  avatar.root.visible=true;
  const scale=Math.min(1,distance/2.8);
  avatar.root.scale.setScalar(scale);
  avatar.root.position.copy(target).lerp(visual,scale);
  if(resting)restPose(avatar,resting);
  if(avatar.gear)for(const item of avatar.gear)if(item){item.visible=distance>2.65;if(item.mate)item.mate.visible=item.visible};
  camera.position.multiplyScalar(distance).add(target);
  camera.lookAt(target);camera.updateMatrixWorld();
  if(resetAim){
    // Keep the whole preview beside the avatar even on narrow portrait screens.
    const side=camera.aspect<1?1.4:2
    const ahead=1.7
    const spot=new T.Vector3(p.x+side*Math.cos(yaw)-ahead*Math.sin(yaw),p.y,p.z-side*Math.sin(yaw)-ahead*Math.cos(yaw)).project(camera)
    aim.set(T.MathUtils.clamp(spot.x,-.82,.82),spot.y)
    resetAim=false
  }
}
let copying=false,turn=0,dirty=true;
const {list,groups,door}=IslandBlocks;
function rotation(){
  return selected&&list[selected].dir&&(modernItems||!list[selected].extra)?(Math.round(yaw/(Math.PI/2))+turn & 3):0;
}
const oreLabel=document.createElement('div');
oreLabel.id='oreLabel';document.body.append(oreLabel);
// Keep the unscaled dish and food bounds for touch selection.
const foodBox=new T.Box3(),foodPoint=new T.Vector3()
function foodTarget(limit){
  let target
  const seen=new Set()
  for(let r=0;r<=limit+.25;r+=.25){
    ray.ray.at(r,foodPoint)
    const x=Math.floor(foodPoint.x),y=Math.floor(foodPoint.y),z=Math.floor(foodPoint.z)
    for(let j=y-1;j<=y+1;j++){
      const code=world.raw(x,j,z)
      if(!code||!list[IslandBlocks.variants[code&4095].type].food)continue
      const key=world.index(x,j,z)
      if(seen.has(key))continue
      seen.add(key)
      const h=j+world.fit(code,x,j,z)[1]
      for(const b of world.part(code).model){
        foodBox.min.set(x+b[0]/16,h+b[1]/16,z+b[2]/16)
        foodBox.max.set(x+b[3]/16,h+b[4]/16,z+b[5]/16)
        if(ray.ray.intersectBox(foodBox,foodPoint)&&foodPoint.distanceTo(p)<=8&&foodPoint.distanceTo(camera.position)<limit){
          limit=foodPoint.distanceTo(camera.position);target=world.read(x,j,z)
        }
      }
    }
  }
  return target
}
function pick(){
  oreLabel.hidden=true;
  ray.setFromCamera(aim,camera);
  const hit=collection.pick(ray,ray.intersectObjects(terrain.chunks,false)[0]);
  if(!room.visiting&&removeMode&&liquids.shown.size){
    const c=liquids.pick(ray,hit?.distance??Infinity);
    if(c&&Math.hypot(c.x+.5-p.x,c.y+.5-p.y,c.z+.5-p.z)<=8){
      return {x:c.x,y:c.y,z:c.z,type:0,rot:0,state:0,stream:!world.flow.sources.has(c.i)};
    }
  }
  if((world.localPlay||world.g431)&&(!selected||copying||removeMode)){
    const food=foodTarget(Math.min(hit?.distance??24,24))
    if(food)return copying?food:removeMode?{...food,type:0,rot:0,state:0}:{...food,state:1-food.state}
  }
  if(camera.position.y>2.32&&ray.ray.direction.y<0&&(!hit||hit.point.y<2.32)){
    const cross=ray.ray.at((2.32-camera.position.y)/ray.ray.direction.y,new T.Vector3());
    if(world.wet(cross.x,cross.z)){
      if(!room.visiting&&!removeMode&&!copying&&(list[selected]?.liquid||list[selected]?.lily)&&cross.distanceTo(p)<=8)
        return {x:Math.floor(cross.x),y:2,z:Math.floor(cross.z),type:selected,rot:0,state:0};
      return null;
    }
  }
  if(!hit||hit.point.distanceTo(p)>8)return null;
  const normal=hit.face.normal;
  const cell=hit.point.clone().addScaledVector(normal,-.0001).floor();
  const swatch=hit.uv?.x*count
  if(terrain.chunks.includes(hit.object)&&(Math.floor(swatch)===count-1||Math.max(Math.abs(normal.x),Math.abs(normal.y),Math.abs(normal.z))<.999)){
    const axis=['x','y','z'].sort((a,b)=>Math.abs(normal[b])-Math.abs(normal[a]))[0]
    const sign=Math.sign(normal[axis]);normal.set(0,0,0);normal[axis]=sign
  }
  const owner=hit.object.geometry.userData.owners?.[hit.faceIndex>>1]-1
  if(owner>=0)cell.set(owner&127,(owner>>14)+islandSize.minY,(owner>>7)&127)
  else if(hit.object.userData.cell)cell.copy(hit.object.userData.cell)
  const old=world.read(cell.x,cell.y,cell.z)
  if((list[old.type]?.art||list[old.type]?.fixture)&&Math.abs(normal.y)>.4)normal.set(0,Math.sign(normal.y),0)
  const mineral=old.type===3&&world.visibleOre?.(cell.x,cell.y,cell.z);
  if(mineral&&overlay.hidden){
    oreLabel.textContent=list[mineral].name+(available(mineral)?'':' · 可挖，解鎖後才能蓋');
    oreLabel.hidden=false;
  }
  const d=list[old.type];
  if(d?.slots&&collection.supports(d)&&(room.visiting||room.shop()?.readonly()||!selected&&!copying&&!removeMode))return {...old,display:true};
  if(modernItems&&(room.visiting||!selected&&!copying&&!removeMode)&&(d?.sit||d?.lie))return {...old,rest:[cell.x,cell.y,cell.z]};
  if(room.visiting)return d?.food||old.type>=287&&old.type<=291||old.type===door||modernItems&&['柵欄門','活板門'].includes(d?.name)?{...old,state:1-old.state}:null
  if(!selected&&!copying&&!removeMode&&(world.localPlay||world.g431)&&(d?.note!=null||d?.firework))return {...old,action:true}
  if(copying)return old.type?{...old,...cell,type:mineral||old.type}:null;
  let e;
  if(removeMode)e={...cell,type:0,rot:0,state:0};
  else if(old.type===door||modernItems&&!selected&&d?.toggle)e={...old,state:1-old.state};
  else{
    if(!selected||!available(selected))return null
    cell.add(normal).round();
    // Keep existing straight stair cells unchanged. Newly built stairs can join.
    const type=modernItems&&selected===37?213:modernItems&&selected===41?216:selected;
    e={...cell,type,rot:rotation(),state:+!!(list[selected].flip&&turn>=4)};
    if(list[type].mounts){
      e.state=normal.y>0?0:normal.y<0?2:1
      if(e.state===1)e.rot=IslandBlocks.dirs.findIndex(([x,z])=>x===-normal.x&&z===-normal.z)
    }
  }
  return e;
}
function defaultAim(){resetAim=!firstPerson;aim.set(0,0)}
function preview(){
  if((!room.active&&outdated)||room.shop()?.readonly()){placement.hide();outline.visible=false;dirty=false;return null}
  if(room.visiting){placement.hide();outline.visible=false;dirty=false;const e=pick();return e&&(e.display||e.rest||room.can(e))?e:null}
  const e=pick(),placing=!!selected&&!removeMode&&!copying;
  const valid=!!e&&(e.display||e.rest||e.action||copying||room.can(e));
  if(placing&&e)placement.show(e,valid);else placement.hide();
  outline.visible=!resting&&!placing&&valid;
  if(outline.visible){
    const [a,b,c]=world.fit(world.raw(e.x,e.y,e.z),e.x,e.y,e.z)
    outline.position.set(e.x+.5+a,e.y+.5+b,e.z+.5+c);
    // Keep the target readable even when the avatar stands in front of it.
    const screen=outline.position.clone().project(camera);
    stroke.depthTest=!(Math.abs(screen.x*camera.aspect)<.32&&screen.y<.25&&screen.y>-.8);
    outline.children.forEach(line=>line.renderOrder=2);
  }
  dirty=false;return valid?e:null;
}
function point(e){resetAim=false;aim.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);dirty=true}
function releaseStick(){
  stickId=null;joy.set(0,0);$('stick').firstElementChild.style.transform='';
}
function clearInput(){lastJump=-Infinity;velocity.set(0,0,0);run=held=lastDX=lastDZ=0;releaseStick();pinch=drag=null;extraTaps.clear();keys.clear()}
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
$('descend').onpointerdown=e=>{$('descend').setPointerCapture(e.pointerId);keys.add('descend')};
$('descend').onpointerup=$('descend').onpointercancel=$('descend').onlostpointercapture=()=>keys.delete('descend');
$('jump').onpointerdown=e=>{if(keys.has('jumpTouch'))return;$('jump').setPointerCapture(e.pointerId);keys.add('jumpTouch');jump()};
$('jump').onpointerup=$('jump').onpointercancel=$('jump').onlostpointercapture=()=>keys.delete('jumpTouch');
function separation(a,b){return Math.hypot(a.cx-b.cx,a.cy-b.cy)}
function endPinch(id){
  if(!pinch||id!==pinch.a.id&&id!==pinch.b.id)return;
  const {a,active}=pinch;
  if(a.id!==id&&active)Object.assign(a,{x:a.cx,y:a.cy,yaw,pitch,moved:true});
  pinch=null;
}
view.onpointerdown=e=>{
  if(e.button!==0)return;
  placement.settle();placement.hideCard();
  if(drag){
    if(e.pointerType==='touch'){
      view.setPointerCapture(e.pointerId);
      const b={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,moved:!!pinch?.active};
      extraTaps.set(b.id,b);
      if(!pinch&&drag.touch)pinch={a:drag,b,start:separation(drag,b),initial:zoom[+firstPerson],yaw,pitch};
    }
    return;
  }
  view.setPointerCapture(e.pointerId);point(e);
  drag={id:e.pointerId,touch:e.pointerType==='touch',cx:e.clientX,cy:e.clientY,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
};
view.onpointermove=e=>{
  const extraTap=extraTaps.get(e.pointerId);
  const finger=extraTap||drag;
  if(finger?.id===e.pointerId){
    finger.cx=e.clientX;finger.cy=e.clientY;
    if(pinch&&(finger===pinch.a||finger===pinch.b)){
      const {a,b,start,initial}=pinch,d=separation(a,b);
      // Preserve an established one-finger pan while another finger taps.
      if(!pinch.active&&Math.abs(d-start)>12&&(!a.moved||Math.hypot(b.cx-b.x,b.cy-b.y)>8)){
        pinch.active=a.moved=b.moved=true;
        yaw=pinch.yaw;pitch=pinch.pitch;defaultAim();dirty=true;
        for(const tap of extraTaps.values())tap.moved=true;
      }
      if(pinch.active){setZoom(initial*d/Math.max(1,start));return}
      if(!a.moved){
        if(finger===b&&Math.hypot(b.cx-b.x,b.cy-b.y)>8)b.moved=true;
        return;
      }
    }
  }
  if(extraTap){
    if(Math.hypot(e.clientX-extraTap.x,e.clientY-extraTap.y)>8)extraTap.moved=true;
    return;
  }
  if(!drag){if(e.pointerType==='mouse'&&!firstPerson)point(e);return}
  if(e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>8)drag.moved=true;
  if(drag.moved){
    const sensitivity=e.pointerType==='mouse'?1:controls.sensitivity;
    yaw=drag.yaw-dx*.008*sensitivity;pitch=T.MathUtils.clamp(drag.pitch+dy*.006*sensitivity,firstPerson?-1.48:-.19,firstPerson?1.48:1.55);
    defaultAim();dirty=true;
  }
};
view.onpointerup=e=>{
  const pointer=extraTaps.get(e.pointerId)||drag;
  if(!pointer||pointer.id!==e.pointerId)return;
  endPinch(e.pointerId);
  if(pointer===drag)drag=null;else extraTaps.delete(e.pointerId);
  if(!pointer.moved&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<=8&&!drift&&!lost&&overlay.hidden){
    point(e.pointerType==='touch'?{clientX:pointer.x,clientY:pointer.y}:e);follow();
    if(collection.pets&&(room.visiting||room.shop()?.readonly()||!selected&&!removeMode&&!copying)){
      ray.setFromCamera(aim,camera)
      const nest=collection.petHit(ray,terrain.chunks)
      if(nest){collection.open(nest);return}
    }
    const edit=room.shop()?.readonly()?pick():preview();
    if(edit?.action){
      if(room.active){if(!room.shop()?.readonly()&&(!eco||!list[edit.type].firework))room.motion(['fx',edit.x,edit.y,edit.z])}
      else useProp(edit)
      return
    }
    if(edit?.display){collection.open(edit);return}
    if(room.shop()?.readonly())return;
    const prior=edit&&world.get(edit.x,edit.y,edit.z);
    if(!edit&&!room.visiting){
      const e=pick(),kind=list[e?.type]?.liquid;
      const hint=e?.stream?'沿著水或岩漿找源頭，再按拆！':kind&&flowHints[world.flow.issue(e.x,e.y,e.z,kind)];
      if(hint){say(hint);return}
    }
    if(edit?.rest){
      room.land()
      if(room.active)room.motion(['rest',edit.rest])
      else resting={...edit,facing:edit.type===334?(edit.rot+2)%4:edit.rot}
      return
    }
    if(edit&&copying&&!available(edit.type)){say('還沒解鎖');return}
    if(edit&&copying&&!room.visiting){select(edit.type,true);fx('copy');showItem()}
    else if(edit&&room.apply(edit)){
      if(!room.active&&!edit.type&&edit.y<0)soloFind(edit)
      const t=edit.type||prior;
      if(edit.type&&!prior)rememberItem(t);
      if(prior&&edit.type&&(list[t].food||list[t].note!=null||list[t].firework))useProp(edit)
      else if(list[t].liquid)fx('splash',5,null,.3);
      else fx(edit.type===door&&prior===door?(edit.state?'doorOpen':'doorClose'):edit.type?'put':'cut',t);
      if(t===63)fx('fountain');else if(list[t].glow||list[t].fixture||prior&&(t===305||t===352))fx('lamp');
      wave=1;dirty=true;
    }else if(selected||copying||removeMode||edit){fx('deny');say(room.deny(pick()))}
    if(firstPerson){defaultAim();dirty=true}
  }
};
function cancel(e){
  endPinch(e.pointerId);
  extraTaps.delete(e.pointerId);
  if(stickId===e.pointerId)releaseStick();
  if(drag?.id===e.pointerId)drag=null;
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])addEventListener(event,cancel);
for(const event of ['blur','orientationchange'])addEventListener(event,clearInput);
for(const event of ['contextmenu','dblclick','gesturestart','selectstart'])addEventListener(event,e=>e.preventDefault(),{passive:false});
document.onvisibilitychange=onpagehide=()=>{room.land();clearInput();if(saveTimer)save()};

function mode(cut,copy=false){
  placement.hideCard();if(cut||copy||!selected)placement.hide();
  copying=copy;removeMode=cut;displayTool();
  $('copy').setAttribute('aria-pressed',copy);
  $('hand').setAttribute('aria-pressed',!selected&&!cut&&!copy);
  $('put').setAttribute('aria-pressed',!!selected&&!cut&&!copy);$('cut').setAttribute('aria-pressed',cut);
  stroke.color.set(cut?0xff3838:0xffffff);tint.color.set(cut?0xff3030:0xffef75);dirty=true;
}
const lampKey='island-trial401-lamps'
let lampBook={own:[],dug:[]}
try{lampBook=JSON.parse(localStorage.getItem(lampKey))||lampBook}catch{}
function soloFind(e){
  const day=Math.floor((Date.now()+28800000)/86400000)
  if(day!==lampBook.day)Object.assign(lampBook,{day,count:0,dug:[]})
  const cell=world.index(e.x,e.y,e.z),choices=[255,256,257].filter(t=>!lampBook.own.includes(t))
  if(!choices.length||lampBook.count>=2||lampBook.dug.includes(cell))return
  lampBook.dug.push(cell)
  if(lampBook.dug.length>=90||Math.random()<.012-e.y*.0002){
    const t=choices[Math.floor(Math.random()*choices.length)]
    lampBook.own.push(t);lampBook.count++;lampBook.dug=[];say('發現了'+list[t].name+'！')
  }
  try{localStorage.setItem(lampKey,JSON.stringify(lampBook))}catch{}
}
const beltDefaults=[1,5,7,8,37,45,47,12,2,3]
const trialProps=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('trialProps')
let belt,beltKey,slot=0,shownRot
function loadBelt(seat){
  beltKey='island-belt-'+seat
  belt=beltDefaults.slice()
  recent=[]
  try{recent=JSON.parse(localStorage.getItem(beltKey+'-recent')||'[]').filter(t=>available(t)||modernItems&&t===236)}catch{}
  try{
    const stored=localStorage.getItem(beltKey)
    const a=JSON.parse(stored??localStorage.getItem('island-trial401-recent'))
    const valid=t=>Number.isInteger(t)&&t>0&&!!list[t]
    if(Array.isArray(a)&&a.length===(stored===null?8:10)&&
       a.every(t=>valid(t)||stored!==null&&t===0)&&new Set(a.filter(Boolean)).size===a.filter(Boolean).length){
      belt=a.map(t=>available(t)?t:0).concat([2,3,...beltDefaults.filter(t=>t!==2&&t!==3)].filter(t=>!a.includes(t))).slice(0,10)
    }
  }catch{}
  choose(Math.max(0,belt.findIndex(Boolean)),true)
}
function saveBelt(){
  try{localStorage.setItem(beltKey,JSON.stringify(belt))}catch{}
}
function slots(box,active,click){
  box.textContent=''
  belt.forEach((t,i)=>{
    const b=document.createElement('button')
    b.title=(i+1)+'　'+(t?list[t].name:'空格')
    b.setAttribute('aria-label',b.title)
    b.setAttribute('aria-pressed',i===active)
    if(t)b.append(cubeIcon(t,box===$('tray')&&active===i?shownRot:0))
    else b.textContent='空'
    b.onclick=()=>click(i);box.append(b)
  })
}
function choose(i,quiet=false){
  if(!quiet)fx('select')
  if(i>=0)slot=i
  selected=i<0?0:belt[slot];turn=0;mode(false)
  $('rotate').disabled=!selected||(!list[selected].dir&&!(modernItems&&list[selected].flip))||!modernItems&&!!list[selected].extra
  shownRot=rotation()
  slots($('tray'),i,j=>choose(j===slot&&selected&&!copying&&!removeMode?-1:j))
  if(!quiet&&overlay.hidden)showItem()
}
const itemLabel=document.createElement('div')
itemLabel.id='itemLabel';itemLabel.hidden=true;document.body.append(itemLabel)
let itemTimer
function showItem(){
  clearTimeout(itemTimer)
  const folded=document.body.classList.contains('compact')
  const anchor=$(folded?'collapse':'dock').getBoundingClientRect()
  const obstacles=[...document.querySelectorAll('header,#roomStatus,#stick,#jump,#descend,#dock,#collapse,#perspective,#modes button')].map(el=>el.getBoundingClientRect()).filter(r=>r.width)
  itemLabel.textContent=selected?list[selected].name:'空手'
  itemLabel.hidden=false
  const {width,height}=itemLabel.getBoundingClientRect()
  const x=Math.max(6,Math.min(innerWidth-width-6,anchor.left+(anchor.width-width)/2))
  const candidates=[anchor.top,...obstacles.map(r=>r.top)].sort((a,b)=>b-a)
  for(const top of candidates){
    const y=top-height-7
    if(top>anchor.top||y<5||obstacles.some(r=>x<r.right&&x+width>r.left&&y<r.bottom&&y+height>r.top))continue
    itemLabel.style.left=x+'px';itemLabel.style.top=y+'px'
    itemTimer=setTimeout(()=>itemLabel.hidden=true,1500)
    return
  }
  itemLabel.hidden=true
}
function displayTool(){
  const b=$('collapse')
  const folded=document.body.classList.contains('compact')
  const name=removeMode?'拆':copying?'吸取':selected?list[selected].name:'空手'
  b.classList.toggle('cutting',folded&&removeMode)
  b.textContent=folded?'':'收起'
  if(folded){
    if(removeMode)b.append($('cut').querySelector('svg').cloneNode(true))
    b.append(!removeMode&&!copying&&selected?cubeIcon(selected):name)
  }
  b.title=name+' · '+(folded?'展開':'收起')+'工具列'
  b.setAttribute('aria-label',b.title)
}
function select(type,quiet=false){
  let i=belt.indexOf(type)
  if(i<0){
    i=!selected&&belt.includes(0)?belt.indexOf(0):slot
    belt[i]=type;saveBelt()
  }
  choose(i,quiet)
}
function compact(on){
  document.body.classList.toggle('compact',on)
  $('collapse').setAttribute('aria-expanded',!on)
  itemLabel.hidden=true
}
compact(preference('compact'));perspective(preference('eyes'));loadBelt('solo')
$('collapse').onclick=()=>{
  const on=!document.body.classList.contains('compact')
  compact(on);rememberView('compact',on)
  displayTool();book.position()
}
$('hand').onclick=()=>choose(-1)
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
  fx('rotate');turn=list[selected].flip&&list[selected].flipCode?4-turn:(turn+1)%(list[selected].flip?8:4);mode(false);
  if(list[selected].flip)say(list[selected].name.endsWith('圓柱')?(turn>=4?'橫放':'直放'):((turn>=4)!==!!list[selected].upper?'上半':'下半'));
  const e=preview();
  const targetEdit=placement.edit;
  const placing=targetEdit&&!world.get(targetEdit.x,targetEdit.y,targetEdit.z);
  if(placing)placement.spin(from);
  if(!e||!placing)placement.showCard(selected,rotation()+(turn>=4?4:0));
}
const lockedHint='挖地或蓋東西時有機會發現';
function available(t){
  if(world.localPlay&&list[t]?.slots)return true
  if(world.localPlay&&list[t]?.units&&trialProps)return true
  if(t>=258&&!world.localPlay&&!world.g431)return false
  if(world.localPlay&&list[t]?.fixture)return islandNight.supported&&(!list[t].rare||lampBook.own.includes(t))
  if(list[t]?.fixture)return islandNight.supported&&(!list[t].rare||(modernItems?unlocked.has(t):lampBook.own.includes(t)))
  return !!list[t]&&(list[t].slots?collection.supports(list[t]):list[t].liquid?buckets:t<=67||modernItems&&(!list[t].rare||unlocked.has(t)));
}
function rememberItem(t){
  recent=[t,...recent.filter(i=>i!==t)].slice(0,18);
  try{localStorage.setItem(beltKey+'-recent',JSON.stringify(recent))}catch{}
}
function discovery(t){wardrobe.hint(t,true)}
let thumbnails;
function menu(group,index=slot){
  // Swapping preserves the other nine slots, including intentional gaps.
  function assign(t){
    const old=belt.indexOf(t)
    if(t&&old>=0)belt[old]=belt[index]
    belt[index]=t;saveBelt();choose(index);drawSlots()
  }
  panel('背包 · 先選格子，再選物品','',[['清空這格',()=>assign(0)],['回小島',closePanel,'primary']])
  const bar=document.createElement('div');bar.className='bagSlots'
  function drawSlots(){
    slots(bar,index,i=>{index=i;drawSlots()})
  }
  drawSlots();$('message').append(bar)
  const searchable=modernItems||!room.active
  overlay.className=searchable?'catalog searchable':'catalog';
  const tabs=document.createElement('div'),grid=document.createElement('div');
  tabs.className='tabs';grid.className='grid';
  if(searchable){
    const categories=document.createElement('div'),search=document.createElement('input')
    search.type='search';search.placeholder='找物品';search.setAttribute('aria-label','搜尋背包')
    categories.className='categories';categories.setAttribute('aria-label','分類')
    const key=beltKey+'-favorites',prefs=beltKey+'-colors'
    let stars=[],colors={}
    try{
      const saved=JSON.parse(localStorage.getItem(key))
      if(Array.isArray(saved))stars=saved.filter(t=>list[t])
      colors=JSON.parse(localStorage.getItem(prefs))||{}
    }catch{}
    function store(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{say('這次選擇只保留到關閉背包')}}
    function button(parent,label,action,cls=''){
      const b=document.createElement('button')
      b.className=cls;b.textContent=label;b.onclick=action;parent.append(b);return b
    }
    IslandBlocks.tabs.forEach((name,i)=>{
      const b=button(categories,name,()=>{group=i;search.value='';draw()})
      b.dataset.group=i
      if(i===0||i===2){
        const symbol=document.createElement('span')
        symbol.textContent=i===0?'⭐':'🪑';symbol.setAttribute('aria-hidden','true');b.prepend(symbol)
      }else b.prepend(cubeIcon([0,45,0,261,319,249,348,239][i]))
    })
    tabs.className='itemSearch';tabs.append(search,categories)
    $('message').append(tabs,grid)
    thumbnails?.disconnect()
    thumbnails=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries)if(isIntersecting&&target.isConnected){
        target.replaceWith(cubeIcon(+target.dataset.t));thumbnails.unobserve(target)
      }
    },{root:grid,rootMargin:'80px'})
    const items=list.slice(1).filter(d=>!(room.active&&(d.slots&&!collection.supports(d)))&&
      (!d.fixture||islandNight.supported)&&(!d.liquid||buckets)&&(modernItems||d.type<=67||d.fixture||d.liquid))
    function tile(parent,d,variants){
      const t=d.type,locked=!available(t),wrap=document.createElement('div')
      wrap.className='packTile';parent.append(wrap)
      function pick(){
        if(locked){
          say(t>=258&&room.active&&!world.g431?'小島更新中，稍後再進島':room.active?'還沒解鎖，'+lockedHint:'驚喜款還沒解鎖');$('notice').classList.add('aboveBag');return
        }
        if(d.bundle){colors[d.bundle]=t;store(prefs,colors)}
        assign(t)
        if(parent.classList.contains('choices'))draw(true)
      }
      const label=variants?d.bundle:d.name
      const b=button(wrap,label,pick,locked?'undiscovered':'')
      b.title=d.name;b.dataset.item=t
      const icon=document.createElement('canvas');icon.dataset.t=t;b.prepend(icon);thumbnails.observe(icon)
      if(locked){const tag=document.createElement('span');tag.textContent=t>=258&&room.active&&!world.g431?'更新中':'未解鎖';b.append(tag)}
      else{
        const star=button(wrap,stars.includes(t)?'★':'☆',()=>{
          stars=stars.includes(t)?stars.filter(i=>i!==t):[t,...stars]
          store(key,stars);draw(true)
        },'pin')
        star.setAttribute('aria-label','釘選'+d.name);star.setAttribute('aria-pressed',stars.includes(t))
      }
      if(variants){
        const sw=button(wrap,'',()=>{
          const old=grid.querySelector('.choices'),same=old?.dataset.key===d.bundle
          old?.remove()
          if(same)return
          const row=document.createElement('div')
          row.className='choices';row.dataset.key=d.bundle;wrap.after(row)
          for(const v of variants)tile(row,v)
          row.scrollIntoView({block:'nearest'})
        },'colors')
        sw.setAttribute('aria-label','選擇'+label+'款式');sw.title='選擇款式'
        const color=list.find(c=>c?.group===2&&c.type<36&&d.name.startsWith(c.name))
        sw.style.setProperty('--swatch',color?.paint||(d.paint==='#ffffff'?paints[d.model[0][6]-1]:d.paint))
      }
    }
    function draw(keep=false){
      const top=keep?grid.scrollTop:0
      thumbnails.disconnect();grid.replaceChildren()
      const q=search.value.trim().toLowerCase()
      for(const b of categories.children)b.setAttribute('aria-pressed',!q&&+b.dataset.group===group)
      const sections=new Map()
      function add(name,d){
        if(!sections.has(name))sections.set(name,[])
        sections.get(name).push(d)
      }
      if(!q&&!group){
        for(const t of stars)if(items.includes(list[t]))add('我的釘選',list[t])
        for(const t of recent)if(!stars.includes(t)&&items.includes(list[t]))add('最近用過',list[t])
      }else for(const d of items){
        const keywords=[d.name,d.bundle,d.section,IslandBlocks.tabs[d.tab],d.tab===3?'吃的 好吃':'' ].join(' ').toLowerCase()
        if(q?keywords.includes(q):d.tab===group)add(d.section,d)
      }
      for(const [name,defs] of sections){
        const section=document.createElement('div'),title=document.createElement('strong')
        section.className='packSection';title.textContent=name;section.append(title);grid.append(section)
        const seen=new Set()
        for(const d of defs.sort((a,b)=>Number(available(b.type))-Number(available(a.type)))){
          if(d.bundle&&!q&&group){
            if(seen.has(d.bundle))continue
            seen.add(d.bundle)
            const vs=defs.filter(v=>v.bundle===d.bundle)
            tile(section,vs.find(v=>v.type===colors[d.bundle]&&available(v.type))||d,vs)
          }else tile(section,d)
        }
      }
      if(!sections.size)grid.textContent=q?'找不到，換個字試試看。':'點物品左上角的 ☆ 釘選，蓋過的物品也會放在這裡。'
      grid.scrollTop=top
    }
    search.oninput=()=>draw();draw();return
  }
  groups.slice(0,6).forEach((name,i)=>{
    const b=document.createElement('button');b.textContent=name;
    b.setAttribute('aria-pressed',i===group);b.onclick=()=>{if(i!==group)menu(i,index)};tabs.append(b);
  });
  for(const d of list.slice(1))if((d.type<=67||d.liquid&&buckets)&&d.group===group){
    const b=document.createElement('button');b.append(cubeIcon(d.type),d.name);
    b.onclick=()=>assign(d.type);grid.append(b);
  }
  $('message').append(tabs,grid);
}
$('more').onclick=()=>menu((modernItems||!room.active?list[selected]?.tab:list[selected]?.group)??0);
function islandMap(scale=6){
  const c=document.createElement('canvas');c.width=c.height=N*scale;
  const g=c.getContext('2d');
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    const h=world.top(x,z),t=world.get(x,h-1,z);
    g.fillStyle=h<3&&world.wet(x,z)?'#55c4df':t===6?'#1b8055':t===1?'hsl('+ (95-h*1.4)+' 53% '+Math.max(25,51+h*2)+'%)':paints[t-1];
    g.fillRect(x*scale,z*scale,scale,scale);
    if(h>=3&&z&&world.top(x,z-1)>h){g.fillStyle='#18364c30';g.fillRect(x*scale,z*scale,scale,scale)}
  }
  return c;
}
$('mapBtn').onclick=()=>{
  panel('小島地圖 · 上方是北邊','橘色箭頭是你的視線，紫圈是出生點。',[
    ...(!room.active?[['島上時間',islandNight.settings]]:[]),['收起地圖',closePanel],['恢復預設遠近',resetZoom],['回到出生點',()=>{spawn();defaultAim();dirty=true;closePanel()},'primary']]);
  overlay.className='map';
  const c=islandMap(),g=c.getContext('2d');
  g.lineWidth=6;g.strokeStyle='#7224bc';g.beginPath();const [x,z]=home();g.arc((x+.5)*6,(z+.5)*6,26,0,Math.PI*2);g.stroke();
  g.translate(p.x*6,p.z*6);g.rotate(-yaw);g.beginPath();g.moveTo(0,-21);g.lineTo(15,15);
  g.lineTo(0,9);g.lineTo(-15,15);g.closePath();g.strokeStyle='white';g.stroke();g.fillStyle='#fa531b';g.fill();
  $('message').prepend(c);
};
$('idea').onclick=()=>{fx('idea');book.gallery()};
$('put').onclick=()=>selected?mode(false):choose(slot);$('cut').onclick=()=>mode(true);
$('undo').onclick=()=>{
  if(!drift&&room.active)return room.undo();
  if(!drift&&world.undo()){fx('undo');wave=1;dirty=true}
  else say(world.history.length?'先走開一點再復原。':'還沒有可以復原的方塊。');
};
function typing(e,zoomKey=false){
  return (!zoomKey&&e.ctrlKey)||e.metaKey||e.altKey||e.isComposing||e.target.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||controls.editing||document.querySelector('dialog[open]')
}
onkeydown=e=>{
  const k=e.code
  const zoomKey=['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(k)||e.key==='+'||e.key==='-'
  if(typing(e,zoomKey))return
  if(!overlay.hidden){
    if(k==='KeyE'&&!e.repeat&&overlay.classList.contains('catalog'))closePanel()
    return
  }
  if(zoomKey){
    e.preventDefault();zoomBy(k==='Minus'||k==='NumpadSubtract'||e.key==='-'?-.13:.13);return
  }
  if(k==='Space'){e.preventDefault();keys.add(k);if(!e.repeat)jump()}
  else if(k==='KeyV'&&!e.repeat)$('perspective').click()
  else if(k==='KeyE'&&!e.repeat&&!room.visiting)$('more').click()
  else if(/^Digit[0-9]$/.test(k)&&!room.visiting&&!e.repeat)choose((+k[5]+9)%10)
  else keys.add(k)
}
let wheelAt=-Infinity
addEventListener('wheel',e=>{
  if(!overlay.hidden||typing(e,true)||!e.deltaY)return
  if(e.ctrlKey){e.preventDefault();zoomBy(T.MathUtils.clamp(-e.deltaY*.002,-.3,.3));return}
  if(room.visiting)return
  e.preventDefault()
  if(performance.now()-wheelAt<90)return
  wheelAt=performance.now();choose((slot+Math.sign(e.deltaY)+10)%10)
},{passive:false})
onkeyup=e=>keys.delete(e.code);
function closePanel(){thumbnails?.disconnect();dirty=true;document.body.classList.remove('inPanel');book.release();fx('close');overlay.hidden=true;book.position();if(first)save();first=false}
function panel(title,msg,actions){
  book.release();
  if(overlay.hidden&&title!=='靈感卡')fx('open');
  oreLabel.hidden=itemLabel.hidden=true;document.body.classList.add('inPanel')
  placement.hideCard();clearInput();overlay.className='';overlay.hidden=false;
  document.querySelector('h2').textContent=title;
  $('message').textContent=msg;$('actions').textContent='';
  for(const [label,fn,cls=''] of actions){
    const btn=document.createElement('button');btn.textContent=label;btn.className=cls;
    btn.onclick=fn;$('actions').append(btn);
  }
}
function suit(){
  avatar.setColor(color);$('look').style.setProperty('--suit',colors[color]);
}
suit();
$('look').onclick=()=>wardrobe.open();
function restart(confirming=false){
  if(outdated)return say(warning)
  panel(confirming?'最後一次確認':'重新開始？',confirming?'確定清掉你蓋的所有方塊嗎？清掉後就不能復原了。':'小島會變回一開始的樣子。',[
    ['取消',closePanel],[confirming?'確定清掉':'繼續',()=>{
      if(!confirming)return restart(true);
      writable=true;world.reset();terrain.all();spawn();select(1);save();closePanel();
    },'danger']]);
}
const flightGuide='快按兩下「跳」或空白鍵起飛。按住就上升，放手停在空中。按「下降」或 Shift 往下飛。再快按兩下「跳」就會慢慢落地，在湖面或海面上會回到岸邊。島主可以在設定裡關掉飛行。跳樓梯時若想起飛，先放開方向鍵。';
const waterGuide='背包的「自然」有水桶和岩漿桶。水流 7 格，岩漿流 3 格，遇到方塊就繞路。兩種碰在一起會變石頭。找有小方框的源頭，按「拆」再點它，水就會退。推搖桿游泳，按住跳能爬上岸、逆游瀑布，放開慢慢下沉。碰到岩漿會冒煙彈開，東西都還在！原本的岩漿方塊不燙。';
function guide(i=0){
  const steps=[
    ...(modernItems?[['布置小島','背包能找名字、顏色和最近用過的東西。按旋轉換方向，圓柱和半磚轉一圈還能換擺法。空手點家具就能坐、躺或開關，走路或跳起來就能站起來。靠近梯子往前爬、往後下，放手就停。挖地和合作蓋房子，每天最多發現兩款！']]:[]),
    ['走走看','左手推搖桿走路，右手按「跳」。搖桿推到底一秒就能小跑。電腦用方向鍵或 WASD 走路，按住 Shift 小跑，按空白鍵跳。'],
    ...(room.canFly()?[['飛上天空',flightGuide]]:[]),
    ...(buckets?[['做一座瀑布',waterGuide]]:[]),
    ['看看四周','右手在空白處滑動，就能轉頭。兩指張開看近，合起來看遠。電腦用滑鼠拖曳轉頭，按 ＋、－ 或 Ctrl 加滾輪調遠近。按「地圖」可以回到出生點，按小喇叭能開關聲音。點右上角的笑臉打開衣櫃，在「配色」選「原色」就能換回原來的顏色。'],
    ['換視角和工具','按「視角」或 V，切換第一人稱和第三人稱。按「收起」藏起工具，再點手上的東西展開。按背包或 E，先選格子再選物品。可以連續換好 10 格，再按「回小島」或 E。按 1 到 9、0 或滾輪換格。再點一次選好的格子就能空手開門，按「拆」才會拆。'],
    ...(world.minY<0?[['往下挖','新挖的地道不會進水。帶盞燈，往下看，跳起來在腳下放方塊，就可以爬回地面。也可以打開地圖回到出生點。']]:[]),
    ['蓋一座小島','選下面的方塊，點一下地面就能蓋。按「拆」再點方塊就能拆掉。按錯了可以按「復原」！黃箭頭指正面，按「旋轉」換方向。紅色虛線代表放不下。按「吸取」再點方塊，就能拿已經解鎖的款式。想看範例，按「靈感」選作品，再按「開始蓋」。']
  ];
  if(islandNight.supported)steps.push(['點亮小島','十分鐘過一天，晚上也很安全！背包「燈光」裡有火把和提燈，點牆壁就能掛上去。路燈、地燈和串燈會在天黑時亮起來。'+(room.active?'小島選單能開啟「夜晚亮一點」，島主還能到設定選時間。':'點地圖，再選「島上時間」，就能調時間和亮度。')])
  if(collection.pets)steps.push(['寵物窩','在背包「收藏」放下寵物窩，選一隻自己的寵物。牠會在附近散步、回窩睡覺。空手點牠或窩能看介紹，自己的還能換寵物或收起。每人最多 2 個窩，每島最多 6 個，空窩也算。小島選單可以開關這台裝置的「顯示寵物」。'])
  if(collection.fishing)steps.push(['展示魚和魚拓','背包「收藏」有小、中、大魚缸，能放 1、3、6 條養過或釣過的魚。同一種可以放好幾次！每座島最多 24 條，空位也算。魚拓只能選釣過的魚，大小合計最多 20 張。破紀錄後空手點自己的魚拓，按「擺好了」就能更新。展示不會搬走魚，也不用餵。'])
  if(collection.enabled)steps.push(['展示稱號','打開背包的「收藏」，放下獎盃座、獎狀框或展示櫃。選自己得到的稱號，也可以先留空。空手點自己的就能更換，點同學的能看介紹。稱號留在平台，不花金幣。每座島最多放 30 個，展示櫃算 3 個，空位也算。'])
  if(room.shop())steps.push(['邀同學一起玩','每人能建一座島，已有兩座都會保留。新島只有你和夥伴能進。想讓大家來參觀，到「島主設定」打開「開放參觀」，再把「小島選單」裡的 4 碼房號告訴同學。'])
  const last=i===steps.length-1
  panel('第 '+(i+1)+' 步　'+steps[i][0],steps[i][1],[
    ...(last?[]:[['略過',closePanel]]),[last?'開始玩':'下一步',last?closePanel:()=>guide(i+1),'primary']]);
}
$('info').onclick=()=>panel('方塊島 · 更新說明',(room.canFly()?flightGuide:'')+(buckets?waterGuide:'')+(world.minY===0?'這座島還在用舊版地基，現在只能挖三層。':'可以往下多挖 24 層！新挖的地道是乾的，帶盞燈照亮路。往下看，跳起來在腳下放方塊，就能一層一層爬回來。')+'兩指張開或合起來調遠近，電腦用 Ctrl 加滾輪或 ＋、－。在地圖可恢復預設遠近。'+(room.shop()?
  '每人能建一座島，已有兩座都保留。新島只讓你和夥伴進入。想讓同學用 4 碼房號來玩，先開放參觀。按視角或 V 換視角，按收起藏工具。背包（E）可換 10 格物品，再點選好的格子就能空手開門。進島用 1 張券玩 15 分鐘，離開後剩下的時間可以下次用。點左上角「小島選單」離開。參觀時可以看、開關門'+(modernItems?'、吃東西、坐下和躺下':'')+'。夥伴只能拆自己蓋的作品，除非島主開放互相拆。打開「靈感」看成品，或點笑臉進衣櫃換裝、配色。大廳逛衣櫃不計時，進島後會繼續計時。':
  '打開「靈感」看成品，按「開始蓋」就能邊看小圖邊蓋。點笑臉進衣櫃換裝、配色。自己玩的作品存在這台裝置，舊房號房間只能試穿。'),[
  [eco?'關閉省電模式':'開啟省電模式',()=>{eco=!eco;rememberView('eco',eco);closePanel()}],['調整按鈕',controls.open],['怎麼玩',()=>guide()],room.active?['房間',room.panelRoom]:['重新開始',()=>restart()],...(!room.active?[['一起玩',()=>room.lobby()]]:[]),['回小島',closePanel,'primary']]);
const book=ideaBook();
const wardrobe=createWardrobe();
const room=islandRoom();room.title();
function centerCategory(){
  const b=document.querySelector('.categories [aria-pressed="true"]');
  if(!b)return;
  const rail=b.parentElement;
  rail.scrollLeft=b.offsetLeft-(rail.clientWidth-b.offsetWidth)/2;
}
function resize(){
  centerCategory();
  itemLabel.hidden=true;
  placement.hideCard();clearInput();controls.resize();
  const w=innerWidth,h=innerHeight,light=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4&&navigator.maxTouchPoints>0;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt((light?1450000:1800000)/(w*h)))));
  renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();defaultAim();dirty=true;
  if(controls.editing&&!lost){
    follow();terrain.update(camera);skyView();collection.tick(camera);renderer.render(scene,camera);
  }
}
onresize=resize;resize();
view.addEventListener('webglcontextlost',e=>{
  e.preventDefault();placement.dispose();lost=true;clearInput();say('正在恢復畫面，請稍等…',60000);
  // Release the old renderer bindings before Three.js creates the next context.
  scene.traverse(obj=>obj.geometry?.dispose());
});
view.addEventListener('webglcontextrestored',()=>{lost=false;resize();say('可以繼續玩了！')});
function restEye(v,e){
  const d=list[e.type],a=(e.facing??e.rot)*Math.PI/2,k=d.lie?-.8:.15;
  v.set((e.sx??e.x)+.5+k*Math.sin(a),(e.sy??e.y)+(d.lie?(e.height??d.lie)/16+.63:d.sit/16+1.09),(e.sz??e.z)+.5+k*Math.cos(a));
}
function restPose(f,e){
  const d=list[e.type],a=(e.facing??e.rot)*Math.PI/2,k=d.lie?.45:.12;
  f.root.rotation.set(0,a,0,'YXZ');
  f.root.scale.setScalar(d.lie?.9:e.type===116?.7:.82);
  f.root.position.set((e.sx??e.x)+.5+k*Math.sin(a),(e.sy??e.y)+(d.lie?(e.height??d.lie)/16+.53:d.sit/16-.18),(e.sz??e.z)+.5+k*Math.cos(a));
  if(d.lie)f.root.rotation.x=-Math.PI/2;
}
// Probe with the same footprint as movement. Only search for the edge
// when a wall or a drop is within one stride of the character.
function treadLimits(x,y,z,angle){
  const dx=Math.sin(angle),dz=Math.cos(angle);
  const hit=(d,h)=>blocked(x+d*dx,h,z+d*dz);
  const wall=hit(.36,y);
  if(!wall&&hit(.75,y-.02))return null;
  let lo=0,hi=wall?.36:.75;
  for(let i=0;i<5;i++){
    const mid=(lo+hi)/2;
    if(hit(mid,wall?y:y-.02)===wall)hi=mid;
    else lo=mid;
  }
  return wall?{toe:.07+lo}:{drop:1-lo/.75};
}
function pose(t){
  avatar.root.rotation.x=0;
  avatar.root.position.copy(visual);
  const limits=ground&&walk&&!climb&&!resting&&!swimming&&treadLimits(visual.x,visual.y,visual.z,avatar.root.rotation.y);
  avatar.animate(t,phase,walk,!ground,land,Math.sin(wave*Math.PI),run,climb,resting,climbing,swimming,flying,limits);
  const {floor}=support(visual.x,visual.y,visual.z,true);
  shadow.position.set(visual.x,floor+.012,visual.z);shadow.visible=!resting&&(floor>=3||floor<1||!world.wet(visual.x,visual.z));
}
// Extend the draw distance only. Leave the terrain picking list untouched.
const skyFrustum=new T.Frustum(),skyMatrix=new T.Matrix4();
function skyView(){
  const lift=T.MathUtils.clamp((camera.position.y-11)/25,0,1);
  scene.fog.near=18+lift*42;scene.fog.far=42+lift*64;
  if(!lift)return;
  skyFrustum.setFromProjectionMatrix(skyMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const mesh of scene.children)if(!mesh.visible&&mesh.material?.map===terrain.map&&mesh.geometry?.boundingBox){
    const box=mesh.geometry.boundingBox;
    mesh.visible=box.distanceToPoint(camera.position)<scene.fog.far&&skyFrustum.intersectsBox(box);
  }
}
// One shared particle batch. Smoke sources are indexed on edit/load.
const sparks=new T.InstancedMesh(puff,new T.MeshBasicMaterial(),48)
sparks.frustumCulled=false;sparks.count=0;scene.add(sparks)
const dotMatrix=new T.Matrix4(),dotColor=new T.Color()
let burst=null,lastRocket=-Infinity,eco=preference('eco')||navigator.connection?.saveData
function useProp(e){
  const d=list[e.type],now=performance.now()
  if(d.note!=null){fx('note'+d.note);if(!eco)burst={x:e.x+.5,y:e.y+1.02,z:e.z+.5,time:now,note:true};return}
  if(d.firework){
    if(eco){say('省電模式已關閉煙火');return}
    if(now-lastRocket<1500)return
    lastRocket=now;fx('rocket')
  }else if(d.food&&e.state)fx('bite')
  else if(d.food)return fx('put')
  else return
  burst={x:e.x+.5,y:e.y+world.shift(e)[1]+.55,z:e.z+.5,time:now,rocket:d.firework}
}
function particles(now){
  let n=0
  function dot(x,y,z,s,c){
    dotMatrix.makeScale(s,s,s);dotMatrix.setPosition(x,y,z)
    sparks.setMatrixAt(n,dotMatrix);sparks.setColorAt(n++,dotColor.set(c))
  }
  if(burst){
    const {x,y,z,time,rocket}=burst,u=(now-time)/(rocket?1100:420)
    if(u>=1||rocket&&eco)burst=null
    else for(let i=0;i<(rocket?24:7);i++){
      const f=rocket?Math.max(0,u-.25)*2:u*.5
      dot(x+Math.cos(i*2.4)*f,y+(rocket?Math.min(2,u*8)+Math.sin(i*4)*f-f*f*.45:u*(1.8-2*u)),z+Math.sin(i*2.4)*f,(1-u)*(rocket?1:.55),burst.note?0x42e4ff:rocket?[0xff3366,0xffcf22,0x44fff2,0xffffff][i%4]:0xffc45c)
    }
  }
  if(!eco)for(const {x,y,z} of world.chimneys.values()){
    if(n>=46)break
    for(let i=0;i<3;i++){
      const u=(now/1800+i/3)%1
      dot(x+.5+.34*u,y+1+1.45*u,z+.5,1.8*(1-u),0xc2c9ce)
    }
  }
  sparks.count=n
  if(n)sparks.instanceMatrix.needsUpdate=sparks.instanceColor.needsUpdate=true
}
let prev=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  let dt=Math.min(.08,(now-prev)/1000);prev=now;
  if(lost||document.hidden)return;
  room.tick(now,dt);islandNight.update(scene,view)
  if(smoke.visible){
    const age=1-(coolUntil-now)/1000;
    smoke.visible=age<.68;
    smoke.children.forEach((m,i)=>{
      m.position.set(Math.cos(i*5)*age,.55+age*(2+i*.28),Math.sin(i*5)*age);
      m.scale.setScalar(Math.max(0,1.8-age*2.5));
    });
  }
  // Only a forced descent after flight permission is revoked overrides menus.
  const forced=gliding&&!room.canFly();
  if(controls.editing&&!forced)return;
  if(forced||overlay.hidden&&!wardrobe.showing)while(dt>0){const d=Math.min(dt,1/90);step(d);dt-=d}
  const t=now*.001;
  particles(now);pose(t);audioFX.update(world,p);
  follow();room.labels();terrain.update(camera);skyView();
  if(liquids.update(now,p,camera))dirty=true;
  if(shownRot!==rotation()+(turn>=4?4:0)){
    shownRot=rotation()+(turn>=4?4:0);$('tray').children[slot].firstChild.replaceWith(cubeIcon(selected,shownRot));
  }
  if(dirty||walk||!ground&&!flying||velocity.y||drift||land>0)preview();
  placement.update(now,yaw,camera);
  if(maskVersion!==world.waterVersion){maskVersion=world.waterVersion;waterMask.needsUpdate=true}
  sea.material.uniforms.clock.value=t;
  collection.tick(camera);renderer.render(scene,camera);
}
requestAnimationFrame(frame);
