'use strict'
const $=id=>document.getElementById(id)
const scene=new T.Scene(), cam=new T.PerspectiveCamera(53,1,.1,85),renderer=new T.WebGLRenderer({canvas:$('world'),antialias:false})
const hero=createAvatar(),sky=new T.HemisphereLight(0xe5efff,0xccab89,2),sun=new T.DirectionalLight(0xffebc4,2),fire=new T.PointLight(0xffaa39,40,13,1.45)
hero.hood.material.emissive.set(0x831c1e);hero.paint.emissive.set(0x681519)
const rim=new T.DirectionalLight(0xa2d9ff,1.15)
rim.position.set(3,4,-9);scene.add(rim)
scene.add(hero.root,sky,sun,fire)
sun.position.set(-6,10,5);fire.position.set(0,2,0)
scene.background=new T.Color();scene.fog=new T.Fog(0x234668,17,47)
const hud=$('hud'),g=hud.getContext('2d'),v=new T.Vector3(),dummy=new T.Object3D(),color=new T.Color()
let W,H,quality=1,shake=0,freeze=0
function size(){
 W=innerWidth;H=innerHeight;cam.aspect=W/H;cam.fov=W<H?68:53;cam.updateProjectionMatrix()
 let r=Math.min(1.45,devicePixelRatio)
 renderer.setPixelRatio(r*quality);renderer.setSize(W,H,false)
 hud.width=W*r;hud.height=H*r;g.setTransform(r,0,0,r,0,0)
}
onresize=size;size()
for(let x of [-5,5]){
 let l=new T.PointLight(0xffac45,13,6,1.6);l.position.set(x,1.6,-4);scene.add(l)
}
function batch(mat,geo=new T.BoxGeometry(),n=2100){
 let b=new T.InstancedMesh(geo,mat,n);b.count=0;b.frustumCulled=false;scene.add(b);return b
}
function grain(){
 let c=document.createElement('canvas');c.width=c.height=16
 let ctx=c.getContext('2d')
 for(let x=0;x<16;x++)for(let y=0;y<16;y++){
 let f=220+Math.floor(Math.random()*36);ctx.fillStyle='rgb('+f+','+f+','+f+')';ctx.fillRect(x,y,1,1)
 }
 let map=new T.CanvasTexture(c);map.magFilter=T.NearestFilter;return map
}
const solid=batch(new T.MeshLambertMaterial({map:grain()})),light=batch(new T.MeshBasicMaterial({fog:false})),ghost=batch(new T.MeshBasicMaterial({transparent:true,opacity:.085,depthWrite:false})),spike=batch(new T.MeshLambertMaterial(),new T.ConeGeometry(.65,1,4)),shadow=batch(new T.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false}),new T.CylinderGeometry(.5,.5,1,10))
// A shared depth pass prevents multiple translucent bodies from accumulating.
const veil=batch(new T.MeshLambertMaterial({transparent:true,depthWrite:false,depthFunc:T.EqualDepth}))
const silhouette=batch(new T.MeshBasicMaterial({colorWrite:false}))
silhouette.instanceMatrix=veil.instanceMatrix
silhouette.renderOrder=5
const alpha=new T.InstancedBufferAttribute(new Float32Array(2100),1)
veil.geometry.setAttribute('coverageAlpha',alpha)
veil.material.onBeforeCompile=shader=>{
 shader.vertexShader='attribute float coverageAlpha; varying float visibility;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n visibility=coverageAlpha;')
 shader.fragmentShader='varying float visibility;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=visibility;\n#include <opaque_fragment>')
}
let sight,fadeObject=false,visibility=1
const fades=new WeakMap(),wounds=new WeakMap()
const muzzlePoint=new T.Vector3()
let impact=null,contact=null
const paletteCache=new Map()
function box(x,y,z,width,height,depth,tint,yaw=0,batchMesh=solid,tilt=0){
 if(fadeObject){batchMesh=veil;alpha.array[veil.count]=visibility}
 const index=batchMesh.count++,offset=index*16,matrix=batchMesh.instanceMatrix.array
 const c=yaw?Math.cos(yaw):1,s=yaw?Math.sin(yaw):0,roll=tilt?Math.cos(tilt):1,lean=tilt?Math.sin(tilt):0
 // Column major Y rotation followed by local Z tilt, then scale.
 matrix[offset]=c*roll*width;matrix[offset+1]=lean*width;matrix[offset+2]=-s*roll*width
 matrix[offset+4]=-c*lean*height;matrix[offset+5]=roll*height;matrix[offset+6]=s*lean*height
 matrix[offset+8]=s*depth;matrix[offset+9]=0;matrix[offset+10]=c*depth
 matrix[offset+12]=x;matrix[offset+13]=y;matrix[offset+14]=z
 let paint=paletteCache.get(tint)
 if(!paint){paint=new T.Color(tint);paletteCache.set(tint,paint)}
 const colors=batchMesh.instanceColor?.array
 if(colors){colors[index*3]=paint.r;colors[index*3+1]=paint.g;colors[index*3+2]=paint.b}
 else batchMesh.setColorAt(index,paint)
}
let canvas=document.createElement('canvas');canvas.width=canvas.height=256
let ctx=canvas.getContext('2d')
for(let i=0;i<256;i++)for(let j=0;j<256;j++){
 let f=Math.random()*19+7*Math.sin(i*.21+j*.26)+5*Math.cos(i*.14-j*.32)
 ctx.fillStyle='rgb('+(91+f)+','+(156+f)+','+(68+f)+')';ctx.fillRect(i,j,1,1)
}
let tex=new T.CanvasTexture(canvas);tex.magFilter=T.NearestFilter;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,4)
let ground=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshLambertMaterial({map:tex}));ground.rotation.x=-Math.PI/2;scene.add(ground)
function screen(x,y,z){v.set(x,y,z).project(cam);return [(1+v.x)*W/2,(1-v.y)*H/2]}
function point(x,y){v.set(x/W*2-1,1-y/H*2,.5).unproject(cam).sub(cam.position);return v.multiplyScalar(-cam.position.y/v.y).add(cam.position)}
function Yvisible(x,z){return W>=H||screen(x,1,z)[1]<H*.79}
function text(str,x,y,c='#fff',size=16){
 g.font='900 '+size+'px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#11243abb';g.strokeText(str,x,y);g.fillStyle=c;g.fillText(str,x,y)
}
function glow(x,y,z,r,c){
 let [a,b]=screen(x,y,z)
 if(a<-r||a>W+r||b<-r||b>H+r)return
 let f=g.createRadialGradient(a,b,0,a,b,r);f.addColorStop(0,c);f.addColorStop(1,'#ff880000');g.fillStyle=f;g.fillRect(a-r,b-r,2*r,2*r)
}
function circle(o,r,c,fill=false){
 g.beginPath()
 for(let j=0;j<=32;j++)g.lineTo(...screen(o.x+Math.cos(j*Math.PI/16)*r,.04,o.z+Math.sin(j*Math.PI/16)*r))
 g.strokeStyle=c;g.lineWidth=2;g.stroke();if(fill){g.fillStyle=c+'33';g.fill()}
}
function tree(x,z,h,p){
 if(z>p.z+7||Math.abs(x-p.x)>(cam.position.z-z+5)*W/H*.73+3)return
 let b=coverage(sight,x,z,2.5,h+1.5).fade?ghost:solid
 box(x,h*.36,z,.85,h*.72,.85,0x77462c,0,b)
 box(x,h*.82,z,3.4,2.85,3.2,0x318b75,0,b)
 box(x+.85,h*.92,z-.55,2.45,2.58,2.25,0x56a792,0,b)
 box(x-1.14,h*.72,z+.72,1.88,1.65,2.1,0x38a388,0,b)
}
function lamp(x,z,y){
 box(x,y,z,.43,.56,.43,0xfff7aa,0,light)
 for(let j of [-1,1])box(x,y+j*.3,z,.54,.1,.54,0x57382a)
 box(x,y+.43,z,.17,.2,.15,0xcc8132)
 glow(x,y,z,H*.077,'#ffb32577')
}
function building(o,buildings){
 let {x,z,k,a=0}=o
 if(!k){
 let connected=buildings.find(other=>!other.k&&other!==o&&NW.dist(o,other)===2)
 let r=(connected?x===connected.x:Math.abs(x)>Math.abs(z))?Math.PI/2:0
 x+=o.shake?.12*Math.sin(o.shake*2):0
 for(let j=0;j<(o.hp<100?3:5);j++)box(x,.16+j*.29,z,2.02,.28,.63,j%2?0xb56832:0xdf9042,r)
 for(let i of [-.77,.77]){
 let X=x+i*Math.cos(r),Z=z-i*Math.sin(r)
 box(X,.74,Z,.23,1.54,.73,0x414355,r)
 for(let y of [.23,1])box(X,y,Z,.12,.12,.79,0xaaa8a4,r)
 }
 lamp(x,z,1.85)
 }else if(k===1){
 box(x,.09,z,1.75,.18,1.75,0x9d5927)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)box(x+i*.54,.45,z+j*.54,.54,.69,.54,0xc1d9eb,.7,spike)
 }else{
 box(x,.45,z,1.24,.9,1.24,0xba6433);box(x,1,z,1.35,.2,1.35,0x343854)
 for(let j of [-1,1]){
 box(x+j*.49,.48,z,.14,.94,1.29,0x666986)
 box(x,.48,z+j*.62,1.18,.085,.06,0xca7a41)
 }
 let recoil=Math.max(0,o.cd-22)*.047
 x-=Math.sin(a)*recoil;z-=Math.cos(a)*recoil
 box(x,1.4,z,.49,.4,1.74,0x414c67,a)
 box(x,1.62,z,.13,.13,2,0x69ffff,a,light)
 for(let sign of [-1,1]){
   box(x+sign*.57*Math.cos(a),1.47,z-sign*.57*Math.sin(a),1.28,.2,.21,0xffb239,a+sign*.44)
   box(x+sign*.55*Math.cos(a)-.47*Math.sin(a),1.49,z-sign*.55*Math.sin(a)-.47*Math.cos(a),1.25,.055,.055,0x78edff,a-sign*.4,light)
 }
 }
}
function monster(enemy,tick){
 let {x,z,k:kind,a:yaw,elite,flash,ice,lift=0,pounce=0,roar=0}=enemy
 const boss=kind===2,heavy=kind===1||boss,burrow=kind===4
 const bounds=monsterBounds(sight,enemy),scale=bounds.scale
 const goal=bounds.fade?.4:1
 const prior=fades.get(enemy)
 const step=prior?Math.min(.6,(tick-prior.tick)*.6/4.5):0
 visibility=prior?prior.value+T.MathUtils.clamp(goal-prior.value,-step,step):goal
 fades.set(enemy,{tick,value:visibility})
 fadeObject=visibility<1
 const elapsed=tick-(wounds.get(enemy)??-100)
 const red=elapsed<4.5
 const hop=boss||elapsed>6?0:Math.sin(elapsed*Math.PI/6)
 x-=Math.sin(yaw)*hop*.23;z-=Math.cos(yaw)*hop*.23
 const pace=tick*(heavy?.18:.38)+enemy.id
 const windup=lift?Math.min(1,(34-lift)/16,lift/5):0
 const leap=Math.sin(Math.PI*pounce/10)
 const jump=burrow?-.43:heavy?.08*Math.abs(Math.sin(pace))+(boss&&enemy.cast%2===0?windup*.64:0):.28*Math.abs(Math.sin(pace))+leap*.5
 const distant=!heavy&&z<sight.playerZ-(quality<.8?5:9)
 const squash=flash?(boss?.035:.18):lift?.09:0
 const sine=Math.sin(yaw),cosine=Math.cos(yaw)
 const hide=flash===2?(boss?0x905b76:0xfffafa):ice&&!boss?0x55bdff:0x49396a
 const armor=flash===2?hide:elite?0x883044:0x5d497e
 const ember=enemy.summon?0xff245b:kind===3?0xcf64ff:0xff8c18
 function part(side,height,front,width,tall,depth,paint=hide,material=solid,tilt=0){
   front+=height*(leap*.27-windup*.19)
   box(x+scale*(side*cosine+front*sine),jump+hop*.26+height*scale*(1-squash),z+scale*(front*cosine-side*sine),width*scale*(1+squash),tall*scale*(1-squash),depth*scale,red?(material===light?0xffb2a5:0xff2929):paint,yaw,material,tilt)
 }
 box(x,.018,z,scale*1.42,.02,scale,0x0c0c27,0,shadow)
 const head=heavy?1.52:1.02
 part(0,heavy?.83:.53,0,heavy?1.27:.76,heavy?.97:.59,.68,armor)
 part(0,head,.13,heavy?.91:1.01,.73,.86)
 for(let sign of [-1,1]){
   const stride=sign*Math.sin(pace)
   part(sign*.26,.21+Math.max(0,stride)*.16,stride*.19,.33,.4,.48)
   if(!distant)part(sign*.47,head+.367,.18,.16,.024,.68,0xff9630,light)
   part(sign*.225,head,.572,.27,.13,.036,ember,light,sign*.39)
   if(!distant)part(sign*.18,head,.596,.12,.07,.025,0xffec77,light,sign*.39)
   if(!heavy){
     part(sign*.36,1.53,.02,.45,.75,.56,hide,spike,-sign*.37)
     if(!distant)part(sign*.38,1.56,.22,.13,.32,.07,armor,solid,-sign*.37)
     part(sign*.53,.56,-stride*.25+.13,.24,.39,.33,armor,solid,sign*.15)
     if(kind===3)part(sign*.72,1.13,0,.39,.74,.26,0xa359ff,light,sign*.52)
   }else{
     part(sign*.74,1.16,0,.72,.62,.89,armor,solid,sign*.24)
     for(let j=0;j<2;j++)part(sign*(.65+j*.31),1.61-j*.11,-.22,.43,.84,.54,elite?ember:armor,elite?light:spike,-sign*.4)
     const raised=windup*(boss&&enemy.cast%2===0?.38:1)+roar/46
     part(sign*1.12,.71+raised*1.57,.33,.79,.84,.89,hide,solid,sign*(.24+raised))
     part(sign*1.12,.7+raised*1.57,.79,.52,.11,.04,elite?ember:armor,elite?light:solid,sign*.23)
     if(boss){
       if(enemy.summon)part(sign*.79,1.76,0,.16,.83,.17,0xff1855,light,sign*.32)
       part(sign*.94,2.16,0,1.36,.025,.2,0xff9728,light,sign*.26)
       part(sign*.94,2.06,0,1.36,.2,.18,hide,solid,sign*.26)
       for(let j=0;j<3;j++){
         let h=.4+j*.11
         part(sign*(.56+.45*j),2.12+j*.14,0,.17,h,.17)
         part(sign*(.56+.45*j),2.12+j*.14+h/2,0,.16,.09,.18,ember,light)
       }
     }
   }
 }
 if(fadeObject&&visibility<.8){
   // Retain eye glints even when the creature turns away from the camera.
   const [cx,cy]=screen(x,head*scale+jump,z)
   const radius=Math.min(H*.043,Math.abs(screen(x+.5*scale,head*scale+jump,z)[0]-cx))
   g.fillStyle='#ffae3e'
   for(let sign of [-1,1])g.fillRect(cx+(sign*.43-.18)*radius,cy,.36*radius,.14*radius)
 }
 fadeObject=false
 if(!enemy.id){
   glow(x,head*scale,z,42,'#ff671688')
   for(let sign of [-1,1]){
     let [eyeX,eyeY]=screen(x+sign*.22*scale,head*scale,z+.58*scale)
     g.fillStyle='#ffd041';g.beginPath();g.moveTo(eyeX-sign*H*.008,eyeY);g.lineTo(eyeX+sign*H*.008,eyeY-H*.006);g.lineTo(eyeX+sign*H*.005,eyeY+H*.006);g.fill()
   }
 }
 if((boss||elite)&&!bounds.fade){
   part(0,.82,.4,.61,.61,.15,0xff6114,light,.785)
   part(0,.82,.5,.4,.4,.05,0xffed72,light,.785)
   glow(x,.9*scale,z,Math.min(H,W)*.066,'#ff9e3680')
 }
 if(elite)text('精英',...screen(x,4.4,z),'#ffca70')
}
const nightSky=document.createElement('canvas')
function paintSky(){
 if(nightSky.width!==W||nightSky.height!==Math.ceil(H*.24)){
   nightSky.width=W;nightSky.height=Math.ceil(H*.24)
   const g=nightSky.getContext('2d')
   const moonX=W*.705,moonY=H*.092,radius=Math.min(W,H)*.037
   g.save()
   let gradient=g.createLinearGradient(0,0,0,H*.24)
   gradient.addColorStop(0,'#03082ba6');gradient.addColorStop(1,'#364fd100')
   g.fillStyle=gradient;g.fillRect(0,0,W,H*.24)
   for(let star=1;star<78;star++){
     g.fillStyle=star%3?'#ffffff88':'#a9e8ff'
     g.fillRect(W*((star*.61803)%1),H*.118*((star*star*.3721)%1),star%3?1:2,1.6)
   }
   g.fillStyle='#4265ae66'
   for(let cloud=0;cloud<4;cloud++){
     let left=W*(cloud*.27+.06),top=H*(.09+.04*Math.sin(cloud*7))
     g.fillRect(left,top,W*.09,H*.009);g.fillRect(left+W*.03,top-H*.009,W*.035,H*.01)
   }
   g.fillStyle='#fffee7';g.shadowColor='#b9dcff';g.shadowBlur=22
   g.beginPath();g.arc(moonX,moonY,radius,0,Math.PI*2);g.fill();g.restore()

 }
 g.drawImage(nightSky,0,0)
}
function landscape(state){
 const {wave,time,chest}=state
 if(wave){
   paintSky()
   for(let j=0;j<12;j++)box((j%6-3)*9,4+j%3*.7,-33+j%2,5+j%4,.68,2,0x415f9b,0,light)
 }
 for(let j=0;j<82;j++){
   const a=j*2.4,r=8+j%10,x=Math.sin(a)*r,z=Math.cos(a)*r
   if(z>state.p.z+7||Math.abs(x-state.p.x)>(cam.position.z-z+4)*W/H*.67)continue
   box(x,.14,z,.45,.32,.41,0x529b3a,a)
   box(x+.22,.24,z,.25,.52,.22,0x85b840,a,solid,.3)
   if(j%4===0)box(x*2,.42,z*2,4,1+j%3,4,0x378449)
 }
 for(let sign of [-1,1]){
   let offset=wave===4?Math.min(1,time/65):0
   tree(sign*(4.4+offset*7),-15,5,state.p)
   for(let j=0;j<2;j++){
     let x=sign*(9+j),z=1+j
     const crate=coverage(sight,x,z,.77,1.45).fade?ghost:solid
     box(x,.55,z,1.1,1.1,1.1,0xae6332,0,crate)
     for(let offset of [-.48,.48])box(x+offset,.55,z,.11,1.13,1.14,0x573429,0,crate)
     box(x,.55,z+.56,.16,1.4,.1,0xffbb6b,0,crate,.78)
   }
 }
 if(chest&&!wave){
   box(chest.x,.4,chest.z,1.27,.81,.86,0xa04a22)
   box(chest.x,.72,chest.z,1.31,.16,.91,0xffd332,0,light)
   box(chest.x,.51,chest.z+.46,.24,.32,.12,0xffd332,0,light)
   text('寶箱',...screen(chest.x,1.42,chest.z),'#ffe77b')
 }
}
let pool=Array.from({length:180},()=>({life:0})),index=0
let kingDamage=0,kingCritical=false
function effects(s){
 if(s.wave!==4){kingDamage=0;kingCritical=false}
 if(!s.t||s.wave){impact=null;contact=null}
 const events=s.fx.slice()
 if(impact&&impact.state===s&&s.t>=impact.at){
   contact=impact;events.push(impact.event);impact=null
 }
 for(let f of events){
 let k=f.type
 if((k==='mine'||k==='perfect')&&contact?.event!==f){
   impact={state:s,event:f,at:s.t+3};continue
 }
 if(k==='hit'||k==='crit'){
   const enemy=s.m.find(m=>m.id===f.target)
   if(enemy&&s.t-(wounds.get(enemy)??-100)>=7)wounds.set(enemy,s.t)
 }
 if(k==='mine'&&navigator.vibrate)navigator.vibrate(18)
 if(k==='boss'||k==='slam'||k==='mine'||k==='ouch'||k==='blast')shake=k==='boss'?1:.32
 if(f.kind===2&&(k==='hit'||k==='crit')){kingDamage+=f.n;kingCritical||=k==='crit'}
 if(k==='hit'||k==='crit')freeze=k==='crit'?24:8
 sound(k,s.combo)
 if(f.kind===2&&(k==="hit"||k==="crit")){Object.assign(pool[index++%180],f,{type:"spark",life:1});continue}
 let old=(k==='hit'||k==='crit')&&pool.find(item=>item.life>.38&&item.target===f.target&&(item.type==='hit'||item.type==='crit'))
 if(old){old.n+=f.n;old.life=1;old.x=f.x;old.z=f.z;if(k==='crit')old.type=k}
 else Object.assign(pool[index++%180],{aimId:null,bucket:null,origin:null},f,{life:1})
 }
 if(kingDamage&&(s.time%30===0||s.end)){
   const king=s.m.find(m=>m.k===2)
   if(king)Object.assign(pool[index++%180],{type:'total',x:king.x,z:king.z,n:kingDamage,life:1,critical:kingCritical})
   kingDamage=0;kingCritical=false
 }
}
function arrow(a,hurt){
 g.save();g.translate(W/2+Math.sin(a)*(hurt?55:W/2-14),H*.5+Math.cos(a)*(hurt?55:H*.355));g.rotate(-a)
 g.fillStyle=hurt?'#ff5436':'#ffb64a';g.strokeStyle='#56243a';g.lineWidth=2;g.beginPath();g.moveTo(0,10);g.lineTo(-8,-7);g.lineTo(8,-7);g.closePath();g.stroke();g.fill();g.restore()
}
function paint(s,preview,walking,phase=0){
 if(s.m.length>=30&&quality>.76){quality=.76;size()}
 let {t,p,wave}=s,night=wave?Math.min(1,(wave>1?90:s.time)/70):0
 g.clearRect(0,0,W,H)
 for(let b of [solid,light,ghost,spike,shadow,veil])b.count=0
 sky.intensity=2.35-night*.83;sun.intensity=1.75-night*1.08
 sky.color.set(0xf0faff).lerp(color.set(0x99baff),night)
 sun.color.set(0xffefdb).lerp(color.set(0x819cff),night)
 fire.intensity=13+night*42+Math.sin(t)*5
 scene.background.set(0x94dfff).lerp(color.set(0x244e99),night)
 const king=s.m.find(unit=>unit.k===2)
 if(king?.summon)scene.background.set(0x722147)
 scene.fog.color.copy(scene.background)
 if(wave){

 if(wave===4&&s.time<76){
 g.fillStyle='rgba(13,6,42,'+(.42*(76-s.time)/76)+')';g.fillRect(0,0,W,H)
 text('鹿 角 影 王',W/2,H*.39,'#ffc357',Math.min(W/13,45))
 }
 for(let j=0;j<17;j++){
 let h=(t*.017+j*.41)%1
 box(Math.sin(j*13+h)*(.4+h),1.1+h*2,Math.sin(j*35)*.55,.064,.077,.06,0xffd83c,0,light)
 }
 }
 let d=(W<H?1.57:1)*(wave===4?1.21+.22*Math.sin(Math.min(1,s.time/76)*Math.PI):1)
 cam.position.set(p.x+(Math.random()-.5)*shake,(W<H?9:7.4)*d+shake*.3,p.z+10*d)
 cam.lookAt(p.x,wave===4?2.4:wave?1.14:0,p.z-(W<H?3:5.5));cam.updateMatrixWorld();shake*=.84
 sight=cameraMetrics(cam.position.x,cam.position.y,cam.position.z,wave===4?2.4:wave?1.14:0,p.z-(W<H?3:5.5),W/H,cam.fov,p.z)
 landscape(s)
 for(let j=0;j<58;j++){
 let a=j*2.4,r=17+j%9*1.43
 if(!wave||Math.abs(Math.sin(a)*r)>7||Math.cos(a)>0)tree(Math.sin(a)*r,Math.cos(a)*r,(wave?4:5)+j%4,p)
 }
 for(let n of s.nodes)if(!wave){
 const hit=contact?.state===s&&contact.event.x===n.x&&contact.event.z===n.z?s.t-contact.at:99
 if(!n.hp&&!(impact?.state===s&&impact.event.x===n.x&&impact.event.z===n.z))continue
 const offset=hit<6?.14*Math.cos(hit*2)*(1-hit/6):0
 const nx=n.x+offset
 if(n.k){
 box(nx,.57,n.z,1.8,1.14,1.6,0x89939f,.24);box(nx-.3,1.19,n.z,1.1,.45,1,0xbcc8d1)
 }else tree(nx,n.z,4.3,p)
 if(NW.dist(n,p)<3.6)circle(n,1.15+(24-t%24)*.034,t%24<7?'#58ffae':'#ffed70')
 }
 if(wave&&wave<4)monster({x:0,z:-29+wave*3,k:2,a:0,id:0},t)
 for(let b of s.build)building(b,s.build)
 for(let i of [-1,1])for(let j of [-1,1]){
 box(i*5,.56,j*4,.35,1.12,.35,0x86451e);lamp(i*5,j*4,1.45)
 }
 for(let j=0;j<10;j++){
 let a=j*.628
 box(Math.sin(a),.22,Math.cos(a),.57,.44,.42,0x817370,a)
 let f=(t*.035+j*.31)%1
 box(Math.sin(a)*.4,.4+f*1.65,Math.cos(a)*.4,.61-f*.56,.76-f*.57,.52-f*.42,j%2?0xff8c19:0xffed5b,a,light)
 }
 glow(0,1,0,H*.14,'#ffae2999')
 if(preview){
 let ok=NW.valid(s,preview),c=ok?'#44ffac':'#ff5248'
 box(preview.x,.05,preview.z,1.96,.1,1.96,c,0,light)
 circle(preview,1.44,c)
 text(ok?'可建造':'無法放置',...screen(preview.x,.6,preview.z),c,14)
 }
 for(let z of s.zones){if(z.beam){
 const [a,b]=screen(z.x,.12,z.z),[endX,endY]=screen(z.x+Math.sin(z.aim)*23,.12,z.z+Math.cos(z.aim)*23)
 g.beginPath();g.moveTo(a,b);g.lineTo(endX,endY);g.lineWidth=Math.min(120,H*.12);g.strokeStyle='#ff296b66';g.stroke();g.lineWidth=3;g.strokeStyle='#fff482';g.stroke();continue
 }
 if(z.ring){circle(z,9,'#ff9761');circle(z,z.t>0?9*z.t/33:-z.t*.42,'#ff3456',z.t>0);continue}
 if(z.orb)box(z.fromX*z.t/33,1,z.fromZ*z.t/33,.65,.65,.65,0xec63ff,t*.2,light);circle(z,z.r,z.fire?'#ff9e16':'#ff4848',true);if(!z.fire)circle(z,z.r*(1-z.t/33),'#ffdf9d')}
 if(king&&(king.lift||king.roar))text(['','三連落雷','躍地震環','蓄力光束','雙拳震地','召喚影群'][king.cast],W/2,H*.23,'#ffdc73',18)
 let sectors=new Uint8Array(8)
 for(let e of s.m){
 if(e.delay)continue
 let [X,Y]=screen(e.x,1,e.z)
 if(X>-H*.25&&X<W+H*.25&&Y<H*1.43&&!(W<H&&Y>H*.77&&Math.abs(X-W/2)>W*.15))monster(e,t+phase)
 if(X<0||X>W||Y<0||Y>H||W<H&&Math.abs(X-W/2)>W*.15&&Y>H*.77)sectors[(Math.round(NW.angle(p,e)*4/Math.PI)+8)%8]++
 }
 sectors.forEach((count,sector)=>{
 if(!count)return
 let direction=sector*Math.PI/4
 arrow(direction,false)
 if(count>1)text(count,W/2+Math.sin(direction)*(W/2-33),H/2+Math.cos(direction)*(H*.355-16),'#ffd75a',13)
 })
 hero.root.scale.setScalar(1.44)
 hero.root.visible=!p.dead;hero.root.position.set(p.x,walking?.09*Math.abs(Math.sin(t*.35)):0,p.z)
 hero.root.rotation.y=p.a
 const age=p.cd?(wave?6-s.ups[6]:9)-p.cd+phase:9
 if(!wave&&!p.dead&&age>0&&age<6){
   // Sample the head's own arc, keeping only the preceding 100 ms.
   g.save();g.lineCap='round';g.lineJoin='round'
   const from=Math.max(0,age-3),to=Math.min(age,3)
   for(let j=0;j<=10;j++){
     hero.poseTool(false,from+(to-from)*j/10,walking,t)
     hero.hammer.localToWorld(v.set(0,-.614,0))
     const [x,y]=screen(v.x,v.y,v.z)
     if(j){g.strokeStyle='rgba(244,252,255,'+(.68*(to-from)/3*j/10)+')';g.lineWidth=H*.021*j/10;g.lineTo(x,y);g.stroke()}
     g.beginPath();g.moveTo(x,y)
   }
   g.restore()
 }
 hero.poseTool(!!wave,age,walking,t,contact?.state===s&&t-contact.at<2)
 if(wave)hero.muzzle.getWorldPosition(muzzlePoint)
 if(!p.dead){
 if(s.ups[7])circle(p,5,'#ffac3c')
 if(!wave&&p.cd>4)circle(p,1.8-p.cd*.09,'#fff3aa')
 box(p.x,.02,p.z,1.4,.02,1,0x101b2b,0,shadow)
 if(p.guard||p.inv)circle(p,1.15,'#62ffff',true)
 if(s.ups[8]){box(p.x+1,1.6,p.z,.48,.48,.48,0x70ffff,t*.1,light);box(p.x+1,1.6,p.z,1,.12,.16,0xffbb29)}
 }
 for(let f of pool)if(f.life>0){
 let {type:k,x,z,n,life:l}=f,u=1-l
 f.life-=k==='beam'||k==='zap'?.13:.037
 if(k==='beam'||k==='zap'){
 const lightning=k==='zap'
 const direction=f.facing??Math.atan2(f.X-x,f.Z-z)
 if(n===1&&!f.origin)f.origin=muzzlePoint.clone()
 const reach=n===2?.91:0
 const start=n===1?screen(f.origin.x,f.origin.y,f.origin.z):screen(x+Math.sin(direction)*reach,1.58,z+Math.cos(direction)*reach)
 const aimed=f.aimId&&s.m.find(enemy=>enemy.id===f.aimId)
 let endX=aimed?.x??f.X,endZ=aimed?.z??f.Z,endY=1.4
 if(n===1){
   const origin=f.origin
   if(Math.hypot(endX-x,endZ-z)>17.99){
     endX+=origin.x-x;endZ+=origin.z-z;endY=origin.y
   }
   // Clip in front of the near plane before projection. Shots toward the
   // viewer would otherwise reverse when their endpoint passes the camera.
   const matrix=cam.matrixWorldInverse.elements
   const depth=(x,y,z)=>-(matrix[2]*x+matrix[6]*y+matrix[10]*z+matrix[14])
   const far=depth(endX,endY,endZ)
   if(far<1){
     const near=depth(origin.x,origin.y,origin.z),ratio=(near-1)/(near-far)
     endX=origin.x+(endX-origin.x)*ratio
     endY=origin.y+(endY-origin.y)*ratio
     endZ=origin.z+(endZ-origin.z)*ratio
   }
 }
 const end=screen(endX,endY,endZ)
 const progress=lightning?1:Math.min(1,.32+u*1.26)
 const tail=lightning?0:Math.max(0,progress-(s.ups[1]?.66:.44))
 const travel=(fraction,jitter=0)=>[start[0]+(end[0]-start[0])*fraction+jitter,start[1]+(end[1]-start[1])*fraction]
 g.beginPath();g.moveTo(...travel(tail))
 if(lightning)for(let j=1;j<6;j++)g.lineTo(...travel(j/6,j%2?9:-9))
 g.lineTo(...travel(progress))
 let tint=lightning?'#e299ff':s.ups[2]?'#75c1ff':s.ups[1]?'#55ffce':'#1eefff'
 g.globalAlpha=Math.min(1,l*2)
 for(let width of [10,4,2]){
   g.lineWidth=width;g.strokeStyle=width===2?'#fff':width===10?tint+'55':tint;g.stroke()
 }
 g.globalAlpha=1;g.fillStyle=tint;g.beginPath();g.arc(...travel(progress),4,0,7);g.fill()
 if(progress>.77&&l>.22)glow(f.X,1.4,f.Z,24,"#87faffab")
 if(s.ups[2])for(let j=0;j<3;j++)g.fillRect(...travel(tail+(progress-tail)*j/3,4),4,4)
 }else if(k==='ring'||k==='blast'||k==='slam'||k==='nova'){
 circle(f,u*(n||(k==='nova'?28:k==='ring'?5:2.7)),'#ffae29',true)
 if(k==='blast'||k==='nova')glow(x,1,z,100*l,'#ff813dcc')
 }else if(k==='loot')text((n?'石':'木')+(k==='loot'?' +8':' +5！'),...screen(x,2+u,z),'#ffeb73',22)
 else if(k==='total')text('秒傷 '+n,...screen(x,3.8+u,z),f.critical?'#ffda42':'white',19)
 else if(['perfect','spark','mine','pop','hit','crit','build','ouch','camp','chip'].includes(k)){
 for(let j=0;j<(k==='pop'?14:5);j++){
 let a=j*2.4,r=u*(k==='pop'?2:1)
 box(x+Math.sin(a)*r,.8+3*u-4*u*u,z+Math.cos(a)*r,.19*l,.19*l,.19*l,k==='mine'||k==='perfect'?(n?(j%2?0xb7cbe1:0x78889c):(j%2?0xad5722:0xffbc62)):k==='chip'?0xb66828:k==='pop'&&j%2?0x322039:j%2?0xffbb47:0xffffff,a,light)
 }
 if(k==='ouch')arrow(Math.atan2(f.X-x,f.Z-z),true)
 if(k==='pop')box(x+(p.x-x)*u,1+Math.sin(u*3),z+(p.z-z)*u,.2,.2,.2,0x38ffff,t*.2,light)
 else if(k!=='spark'&&Yvisible(x,z))text(k==='perfect'?(n?'石 +5！':'木 +5！'):k==='mine'?(n?'石 +2':'木 +2'):k==='build'?'完成':n,...screen(x+((f.target||1)%3-1)*.68,1.9+u*1.7+(f.target||0)%4*.32,z),k==='crit'?'#ffda42':k==='ouch'||k==='camp'?'#ff8875':'white',k==='crit'?25+Math.sin(u*6)*6:15)
 }else if(k==='dash'||k==='guard')circle(f,1+u,'#7affff')
 }
 for(let b of [solid,light,ghost,spike,shadow,veil]){b.instanceMatrix.needsUpdate=true;if(b.count){b.instanceMatrix.clearUpdateRanges();b.instanceMatrix.addUpdateRange(0,b.count*16)}if(b.instanceColor&&b.count){b.instanceColor.clearUpdateRanges();b.instanceColor.addUpdateRange(0,b.count*3);b.instanceColor.needsUpdate=true}}
 silhouette.count=veil.count;alpha.needsUpdate=true
 renderer.render(scene,cam)
}
