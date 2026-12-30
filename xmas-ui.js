(function(root){
"use strict";
let currentSnow=null,refreshTree=null;
function dateOf(seat,preview){const m=root.XMAS_MODEL,d=m.taipeiDay();if(seat!==98&&seat!==99)return d;if(preview==='actual')return d;if(typeof preview==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(preview))return preview;return d<m.XMAS_CFG.start?m.XMAS_CFG.start:d}
// Coordinates are independently keyed per original 512×640 tree, expressed as percentages.
const points=ps=>ps.map(([x,y])=>[x/512*100,y/640*100]);
const lights=points([[194.6, 212], [203.7, 219], [213.6, 225], [224.1, 229.1], [234.5, 233.4], [245.3, 235.6], [255.9, 236.3], [266.7, 235.6], [277.3, 233], [287.6, 229.1], [298.4, 225.3], [308.2, 219.1], [317.4, 211.7], [150.1, 308.4], [165.9, 318.7], [183, 327.7], [201, 333.7], [219, 340.2], [237.6, 343.4], [255.8, 344.5], [274.5, 343.4], [292.8, 339.6], [310.5, 333.7], [329, 328.2], [346, 318.9], [361.8, 308], [111.4, 415.4], [132.9, 428.3], [156.2, 439.5], [180.9, 447], [205.4, 455], [230.8, 459.1], [255.7, 460.4], [281.2, 459.1], [306.2, 454.2], [330.4, 447], [355.8, 440.1], [379, 428.5], [400.5, 414.9]]);
const ornaments=points([[207, 296.3], [298, 304], [164, 359.4], [232, 381.9], [289, 358.6], [350, 364.3], [237, 462.8], [305, 462.2], [383, 472.3], [126, 464], [185, 480], [269, 472.6], [338, 479.6]]);
const bands=[[[207, 242], [224, 246], [253, 248], [276, 242], [309, 230], [319, 230], [319, 240], [282, 253], [254, 257], [226, 256], [207, 250]], [[148, 321], [168, 329], [197, 342], [232, 347], [273, 346], [313, 338], [344, 325], [359, 324], [359, 337], [339, 350], [309, 360], [274, 367], [228, 369], [194, 362], [166, 348], [148, 343]], [[114, 439], [140, 447], [170, 452], [215, 452], [275, 440], [338, 423], [381, 414], [400, 417], [400, 433], [374, 439], [336, 442], [279, 456], [216, 468], [170, 473], [140, 467], [114, 459]]].map(points);
const FX=Array.from({length:6},(_,level)=>({
  lights:level>=1?lights:[],balls:level>=2?ornaments:[],ribbon:level>=3?bands:[]
}));
// The inline ring is static. Only the expanded view owns an animation loop.
let endCircle=null,expandedCircle=false;
function starLight(host){
 const fx=node('div','xc-light');fx.setAttribute('aria-hidden','true');
 const rays=node('i','xc-rays');fx.append(rays);
 for(let i=0;i<6;i++){
  const s=node('i','xc-glint');
  function locate(){
   const side=i%2?1:-1,y=i<2?9+Math.random()*13:28+(i-2)*11+Math.random()*9;
   s.style.left=(50+side*(i<2?17+Math.random()*12:(y*.43)*(Math.random()*.9+.1)))+'%';
   s.style.top=y+'%'
  }
  locate();s.style.animationDelay=(-i*.31)+'s';s.onanimationiteration=locate;fx.append(s)
 }
 host.append(fx)
}
function celebrate(scene,opt,level){
 let ended=false,close=null,obs=null;
 const tree=scene.querySelector('.xm-treebox');
 const rear=node('canvas','xc-band xc-back'),front=node('canvas','xc-band xc-near');
 const open=button('看大家一起慶祝',expand);open.classList.add('xc-open');open.hidden=true;
 scene.after(open);scene.insertBefore(rear,tree);scene.append(front);
 endCircle=()=>{ended=true;scene.removeEventListener("xe-roster",refreshPets);close?.();obs?.disconnect();scene.classList.remove('xc-on');rear.remove();front.remove();open.remove();endCircle=null};
 const pets=[],tau=2*Math.PI,still=opt.reduced||opt.lite;
 const glow=document.createElement('canvas');glow.width=glow.height=128;
 const g=glow.getContext('2d'),grad=g.createRadialGradient(64,64,9,64,64,64);
 grad.addColorStop(0,'#fff8bc');grad.addColorStop(.58,'#ffce42bc');grad.addColorStop(1,'#ffd53700');g.fillStyle=grad;g.fillRect(0,0,128,128);
 function prepare(c,w,h){
  const ratio=Math.min(1.5,devicePixelRatio||1);
  c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
  const ctx=c.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);return ctx
 }
 function ring(bg,fg,w,h,cx,cy,rx,ry,size,spread=0,portrait=false){
  const back=prepare(bg,w,h),near=prepare(fg,w,h),rows=pets.map(p=>({p,a:p.a-spread*Math.sin(2*p.a)}));

  if(bg===rear){
   // Keep the pets on the snow. Fill the front arc first, then matching side rows.
   const n=rows.length,frontCount=Math.min(n,8);
   const me=rows.findIndex(r=>r.p.mine);
   if(me>=0)rows.splice(Math.floor(frontCount/2),0,rows.splice(me,1)[0]);
   const slim=w/h<1.65;
   rows.forEach((r,i)=>{
    if(i<frontCount){
     const step=Math.min(w*.56/frontCount,h*.165),x=(i-(frontCount-1)/2)*step;
     r.spot=[cx+x,h*(.837-.032*(x/(.26*w))**2),Math.min(step*.96,h*(n<=3 ? .158:.119)),1];
    }else{
     const j=i-frontCount,sign=j%2?1:-1,k=j>>1;
     const line=k<3?0:k<7?1:2,col=k-[0,3,7][line];
     const start=(slim?[.197,.183,.18]:[.161,.148,.144])[line],end=(slim?[.333,.356,.305]:[.323,.349,.304])[line];
     const offset=start+(end-start)*col/(line===1?3:2);
     const y=[.71,.614,.521][line]-.019*col/3;
     r.spot=[cx+sign*offset*w,h*y,Math.min(w*.059,h*(.098-line*.009)),-1];
    }
   })
  }
  // Measure visible artwork only in portrait full screen. Ignore the transparent sprite padding.
  if(portrait)for(const r of rows){
   r.fill=r.p.fill;r.shift=r.p.shift;
   r.inner=portrait==='phone'&&pets.length>16&&Math.round(r.a*pets.length/tau)%2!==0;

  }
  return angle=>{
   const top=portrait?0:Math.floor(cy-ry-size*1.3);back.clearRect(0,top,w,h-top);near.clearRect(0,top,w,h-top);
   for(const r of rows){
    if(r.spot){[r.x,r.y,r.s,r.z]=r.spot;continue}
    const a=r.a+angle,z=r.z=Math.cos(a);
    if(portrait){
     const phone=portrait==='phone',depth=(1+z)/2;
     r.x=cx+rx*Math.sin(a)*(r.inner ? .67:1);
     r.y=cy+ry*z-(r.inner?h*(.13+.065*z):0);
     const fraction=phone ? .54+(r.inner ? .25:.46)*depth**3 : .45+.55*depth**3;
     r.s=size*fraction/r.fill;
     r.x+=r.shift*r.s;
     continue
    }
    r.x=cx+rx*Math.sin(a);r.y=cy+ry*z;r.s=size*(.74+.26*z);
   }
   rows.sort((a,b)=>portrait?a.y-b.y:a.z-b.z);
   for(const {x,y,s,z,p,fill} of rows){
    const c=z<0?back:near;
    c.fillStyle='rgba(17,48,85,.25)';c.beginPath();c.ellipse(x,y,s*.31,s*.061,0,0,tau);c.fill();
    if(p.solved){
     const d=portrait?s*fill:s;
     c.save();c.strokeStyle='#ffb312';c.lineWidth=Math.max(2,d*.065);
     c.beginPath();c.ellipse(x,y,d*.43,d*.105,0,0,tau);c.stroke();
     c.strokeStyle='#fff5a5';c.lineWidth=Math.max(1,d*.03);c.stroke();c.restore()
    }
    if(p.mine){
     const d=portrait?s*fill:s;
     c.drawImage(glow,x-d*.70,y-d*1.16,d*1.4,d*1.4)
    }
    c.drawImage(p.icon,x-s/2,y-s*p.foot,s,s)
   }
   return rows
  }
 }
 function inline(){
  if(ended||!scene.isConnected||!pets.length)return;
  const w=scene.clientWidth,h=scene.clientHeight,cx=tree.offsetLeft;
  ring(rear,front,w,h,cx,0,0,0,0)(0)
 }
 const assets=new Map();
 // Decode concurrently. Serialize the expensive part and give input/paint a turn between pets.
 let pendingSprite=Promise.resolve();
 function waitForPaint(){
  return new Promise(done=>{
   if(ended||!scene.isConnected)return done();
   if(window.requestIdleCallback)window.requestIdleCallback(()=>done(),{timeout:48});
   else requestAnimationFrame(()=>setTimeout(done,0))
  })
 }
 async function sprite(p){
  // Flatten the same ordered layers as the class pet gallery once per visit.
  const holder=document.createElement('template');holder.innerHTML=p.art;
  const layers=[...holder.content.querySelectorAll('svg')];
  await Promise.all([...holder.content.querySelectorAll('image')].map(async el=>{
   const url=el.getAttribute('href');
   if(!url||!/^img\/pet\/[a-z0-9_-]+[.]webp$/i.test(url)){el.remove();return}
   if(!assets.has(url))assets.set(url,fetch(url).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(blob=>new Promise((ok,fail)=>{
    const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=fail;reader.readAsDataURL(blob)
   })));
   try{el.setAttribute('href',await assets.get(url))}catch{if(el.closest('.pab,.psvg'))throw Error();el.remove()}
  }));
  // Let adjusted accessories extend beyond their own SVG. Fit all layers together once.
  const padded=layers.some(el=>el.classList.contains('pal'));
  const pad=padded?300:0, side=200+2*pad;
  for(const el of layers){
   el.setAttribute('width','200');el.setAttribute('height','200');
   el.style.overflow='visible';
  }
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="${-pad} ${-pad} ${side} ${side}">`+layers.map(s=>s.outerHTML).join('')+'</svg>';
  const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  try{await im.decode()}catch{if(!im.naturalWidth)return null}
  const job=pendingSprite.then(async()=>{
   if(ended||!scene.isConnected)return null;
   await waitForPaint();
   if(ended||!scene.isConnected)return null;
   return flatten()
  });
  pendingSprite=job.catch(()=>null);
  return job;
  function flatten(){
  const icon=document.createElement('canvas');icon.width=icon.height=144;
  const c=icon.getContext('2d');
  let left=pad,top=pad,right=pad+200,bottomEdge=pad+200;
  if(padded){
   const tmp=document.createElement('canvas');tmp.width=tmp.height=side;
   const ctx=tmp.getContext('2d');ctx.drawImage(im,0,0);
   const rgba=ctx.getImageData(0,0,side,side).data;
   for(let i=3;i<rgba.length;i+=4)if(rgba[i]){
    const x=(i>>2)%side,y=Math.floor((i>>2)/side);
    left=Math.min(left,x-3);right=Math.max(right,x+4);
    top=Math.min(top,y-3);bottomEdge=Math.max(bottomEdge,y+4)
   }
   tmp.width=tmp.height=0;
  }
  const w=right-left,h=bottomEdge-top,k=144/Math.max(w,h);
  c.drawImage(im,left,top,w,h,(144-w*k)/2,144-h*k,w*k,h*k);
  const pixels=c.getImageData(0,0,144,144).data;
  let bottom=143;while(bottom>0&&!pixels.subarray(bottom*576,(bottom+1)*576).some((v,i)=>i%4===3&&v>48))bottom--;
  let l=144,u=-1;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>48){const x=(i>>2)%144;l=Math.min(l,x);u=Math.max(u,x)}
  return {...p,icon,foot:(bottom+1)/144,fill:Math.max(.4,(u-l+1)/144),shift:(143-l-u)/288}
  }
 }
 const icons=new Map();
 let roster='',request=0,source=null;
 async function refreshPets(){
  const eligible=new Set(root.XMAS_EGG?.detectives?.()||[]);
  const next=level+'-'+[...eligible].sort().join(',');
  if(ended||roster===next||(level<5&&!eligible.size))return;
  const id=++request;roster=next;
  try{
   source ||= Promise.resolve().then(()=>opt.petCircle());
   const all=await source;
   if(ended||id!==request||!scene.isConnected)return;
   const list=await Promise.all(all.filter(p=>level===5||eligible.has(p.seat)).map(p=>{
    if(!icons.has(p.seat))icons.set(p.seat,sprite(p).catch(()=>null));
    return icons.get(p.seat)
   }));
   if(ended||id!==request||!scene.isConnected)return;
   pets.length=0;
   for(const p of list)if(p){p.solved=eligible.has(p.seat);pets.push(p)}
   if(!pets.length){source=null;roster='';return}
   const me=pets.findIndex(p=>p.mine);
   pets.forEach((p,i)=>p.a=tau*(i-Math.max(0,me))/pets.length);
   scene.classList.add('xc-on');if(currentSnow?.scene===scene)currentSnow.geom=null;
   open.hidden=false;inline();if(!obs){obs=new ResizeObserver(inline);obs.observe(scene)}
  }catch(e){source=null;roster=''}
 }
 scene.addEventListener('xe-roster',refreshPets);refreshPets();
 function expand(){
  if(ended||close||!pets.length)return;
  const panel=node('div','xc-full');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','看大家一起慶祝');
  const stage=node('div','xc-stage'),bg=node('canvas','xc-band xc-back'),fg=node('canvas','xc-band xc-near');
  const fir=tree.querySelector('.xm-tree').cloneNode();fir.className='xc-fir';
  const label=node('div','xc-caption','左右拖曳轉動，點一下認識寵物');label.setAttribute('aria-live','polite');
  const exit=button('關閉',()=>close?.());exit.classList.add('xc-close');
  const title=node('b','xc-title','一起點亮聖誕樹');
  const frame=node('div','xc-frame');frame.append(fir);if(level===5&&!still)starLight(frame);
  stage.append(bg,frame,fg);panel.append(stage,title,exit,label);document.body.append(panel);
  expandedCircle=true;scene.classList.add("xc-paused");const prev=document.body.style.overflow;document.body.style.overflow='hidden';exit.focus();
  let angle=0,raf=0,last=0,autostart=0,drag=null,paint,rows=[],radius;
  function resize(){
   const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
   const upright=matchMedia('(orientation:portrait)').matches;
   if(upright&&w<=540){
    const th=Math.min(h*.48,w*.91);
    const size=Math.min(86,w*.235);
    radius=w/2-size*.41;
    frame.style.height=th+'px';frame.style.bottom=(h*.49)+'px';
    paint=ring(bg,fg,w,h,w/2,h*.68,radius,h*.275,size,0,'phone');
    rows=paint(angle);return
   }
   radius=Math.min(w*.424,h*.665);
   const size=Math.min(radius*.269,h*.151),ry=Math.min(h*.208,radius*.45);
   const feet=h*.94,cy=feet-ry,th=Math.min(h*.76,radius*2.16,feet-size*.96);
   frame.style.height=th+'px';frame.style.bottom=(h-feet+size*.98)+'px';
   // Keep the tablet's original tree and orbit. Only compensate for padding at the front.
   const tablet=upright&&w<=820;
   paint=ring(bg,fg,w,h,w/2,cy,radius,ry,tablet?Math.min(104,w*.18):size,0,tablet?'tablet':false);rows=paint(angle)
  }
  const ro=new ResizeObserver(resize);resize();ro.observe(stage);
  function stop(){cancelAnimationFrame(raf);raf=0;last=0}
  function run(t){
   if(!panel.isConnected||!scene.isConnected){close?.();return}
   if(document.hidden||still||drag)return;
   raf=requestAnimationFrame(run);
   if(last&&t-last<32)return;
   const dt=last?Math.min(100,t-last):0;last=t;
   if(t<autostart)return;
   angle=(angle+dt*tau/36000*Math.min(1,(t-autostart)/650))%tau;
   if(paint)rows=paint(angle)
  }
  function resume(){stop();if(!document.hidden&&!still&&!drag)raf=requestAnimationFrame(run)}
  function visibility(){panel.classList.toggle("xc-paused",document.hidden);drag=null;resume()}
  function key(e){if(e.key==='Escape'){e.preventDefault();close?.()}else if(e.key==='Tab'){e.preventDefault();exit.focus()}}
  stage.onpointerdown=e=>{
   if(drag||e.button!==0)return;
   stop();stage.setPointerCapture(e.pointerId);drag={id:e.pointerId,start:e.clientX,y:e.clientY,angle,moved:false}
  };
  stage.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.start;
   if(Math.hypot(dx,e.clientY-drag.y)>5)drag.moved=true;
   if(!drag.moved)return;
   angle=drag.angle+dx/radius*1.7;rows=paint(angle)
  };
  function up(e){
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.moved&&e.type==='pointerup'){
    const b=stage.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
    const tr=fir.getBoundingClientRect();
    const hit=rows.slice().reverse().find(r=>Math.abs(x-r.x)<=Math.max(13,r.s*(r.fill||1)*.48)&&Math.abs(y-r.y+r.s*(r.p.foot-.5))<=Math.max(14,r.s*(r.fill||1)*.52)&&!(r.z<0&&Math.abs(x-b.width/2)<tr.width*.38&&y+b.top<tr.bottom));
    if(hit)label.textContent=hit.p.seat+' 號・'+hit.p.name
   }
   drag=null;autostart=performance.now()+1100;resume()
  }
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=up;
  document.addEventListener('visibilitychange',visibility);document.addEventListener('keydown',key);
  if(currentSnow?.scene===scene)cancelAnimationFrame(currentSnow.raf);
  close=()=>{stop();ro.disconnect();document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',key);expandedCircle=false;scene.classList.remove("xc-paused");panel.remove();document.body.style.overflow=prev;close=null;
   if(!ended){open.focus({preventScroll:true});if(currentSnow?.scene===scene&&!document.hidden){cancelAnimationFrame(currentSnow.raf);currentSnow.visibility()}}
  };
  resume()
 }
}


function stopSnow(){endCircle?.();if(currentSnow){currentSnow.observer?.disconnect();cancelAnimationFrame(currentSnow.raf);currentSnow.canvas?.remove();currentSnow.scene?.classList.remove('xm-anim');currentSnow.banner?.remove();document.removeEventListener('visibilitychange',currentSnow.visibility);currentSnow=null}}
function snow(box,opt,level=0){
 stopSnow();if(!box||box.hidden)return;
 const tree=box.querySelector('.xm-treebox'),img=tree.querySelector('.xm-tree');
 box.classList.remove('xc-paused');tree.dataset.level=String(level);img.src='img/ui/xmas-tree-'+level+(level===5?'-v2':'')+'.webp';
 const star=tree.querySelector('.xm-star-fx'),rib=tree.querySelector('.xm-ribbon-fx'),gifts=tree.querySelector('.xm-gift-fx');
 star.hidden=level!==5;rib.hidden=level<3;gifts.hidden=level<4;
 rib.style.setProperty('--tree-mask',"url('"+img.src+"')");
 for(const extra of tree.querySelectorAll('.xm-extra-band'))extra.remove();
 FX[level].ribbon.forEach((polygon,i)=>{
   const strip=i?rib.cloneNode(false):rib;
   strip.style.clipPath='polygon('+polygon.map(([x,y])=>x+'% '+y+'%').join(',')+')';
   if(i){strip.classList.add('xm-extra-band');tree.append(strip)}
 });
 gifts.src=img.src;
 tree.querySelector('.xc-light')?.remove();
 if(level===5){
  if(!opt.reduced&&!opt.lite)starLight(tree);
 }
 if(opt.petCircle)celebrate(box,opt,level)
 const moving=!opt.reduced&&!opt.lite;box.classList.toggle('xm-anim',moving);box.classList.toggle('xm-static',!moving);
 let newlyLit=false;try{const key='learn601_xmas_seen_lv_'+opt.seat,seen=+localStorage.getItem(key)||0;if(level>seen){localStorage.setItem(key,String(level));newlyLit=true}}catch(e){}
 if(!moving)return;
 const canvas=document.createElement('canvas');canvas.className='xm-snow';canvas.setAttribute('aria-hidden','true');box.append(canvas);const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();return}
 const load=n=>{const i=new Image();i.src='img/ui/'+n+'.webp';return i},flakes=['xmas-snow-far','xmas-snow','xmas-snow-near'].map(load),spark=load('xmas-fx-sparkle'),bulb=load('xmas-fx-bulb'),colors=['#ffd78a','#ff5552','#ffd44c','#65b9ff','#6af08c'];
 const tint=colors.map(c=>{const p=document.createElement('canvas');p.width=p.height=64;return {p,c,ready:false}});
 const W={canvas,scene:box,raf:0,last:0,frames:0,start:null,paused:0,particles:opt.snow?Array.from({length:51},(_,i)=>{const l=i<22?0:i<40?1:2;return{x:Math.random(),y:Math.random(),l,s:[5,10,17][l]*(.7+Math.random()*.6),v:[.015,.030,.055][l]*(.7+Math.random()*.6)}}):[],level,newlyLit,banner:null};currentSnow=W;
 if(newlyLit){W.banner=node('div','xm-level-up','第 '+level+' 層點亮了！');box.append(W.banner)}
 const draw=(im,x,y,size,alpha)=>{if(im&&((im.complete&&im.naturalWidth)||im instanceof HTMLCanvasElement)){ctx.globalAlpha=alpha;ctx.drawImage(im,x-size/2,y-size/2,size,size)}};
 function tick(t){if(currentSnow!==W||!box.isConnected||box.hidden){if(currentSnow===W)stopSnow();return}if(document.hidden||expandedCircle||W.out)return;W.raf=requestAnimationFrame(tick);if(W.last&&t-W.last<1000/30)return;const dt=W.rendered?Math.min(.1,(t-W.rendered)/1000):0;W.rendered=t;W.last=W.last?t-(t-W.last)%(1000/30):t;W.frames++;if(W.start===null)W.start=t;const age=(t-W.start-W.paused)/1000;
  const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}ctx.clearRect(0,0,w,h);
  if(!W.geom||W.geom.w!==w||W.geom.h!==h){const T=tree.getBoundingClientRect(),B=box.getBoundingClientRect();W.geom={w,h,tw:T.width,th:T.height,tx:T.left-B.left,ty:T.top-B.top}}const {tw,th,tx,ty}=W.geom,pt=([x,y])=>[tx+tw*x/100,ty+th*y/100];const cfg=FX[level];
  if(bulb.complete&&bulb.naturalWidth)for(const o of tint)if(!o.ready){const c=o.p.getContext('2d');c.fillStyle=o.c;c.fillRect(0,0,64,64);c.globalCompositeOperation='destination-in';c.drawImage(bulb,0,0,64,64);o.ready=true}
  cfg.balls.forEach((q,i)=>{if(W.newlyLit&&age<2*(1-q[1]/100))return;const [x,y]=pt(q),period=2+(i*1.618%2),a=(age+i*.789)%period;draw(spark,x,y,Math.max(12,tw*.045),Math.max(0,1-a/.52))});
  cfg.lights.forEach((q,i)=>{const [x,y]=pt(q),phase=age*2.2+i*.63,fade=.22+.69*(1+Math.sin(phase))/2,lit=!W.newlyLit||age>=2*(1-q[1]/100),col=level>=4?(i+Math.floor(age*1.2))%5:(i%2?0:(i%4)+1);if(lit&&tint[col].ready)draw(tint[col].p,x,y,Math.max(10,tw*.045),fade)});
  if(level===5){for(let i=0;i<7;i++){const a=(age*.25+i/7)%1;draw(spark,tx+tw*(.25+.5*((i*13%7)/7)),ty+th*(.8-.72*a),tw*.03,Math.sin(a*Math.PI)*.7)}
   if(newlyLit&&age<3)for(let i=0;i<18;i++){const z=age/3,an=i*Math.PI/9;draw(spark,tx+tw*255/512+Math.cos(an)*tw*.68*z,ty+th*100/640+Math.sin(an)*th*.28*z,tw*.04,(1-z)*.9)}
  }
  if(W.banner&&age>=2){W.banner.remove();W.banner=null}
  const numbered=level===5&&tree.querySelector('.xe-seat-number');
  for(const p of W.particles){
   p.y=(p.y+p.v*dt)%1;p.x=(p.x+(.012+p.l*.004)*dt)%1;
   const x=p.x*w,y=p.y*h;
   const fade=numbered?Math.max(0,Math.min(1,(Math.hypot(x-tx-tw*255/512,y-ty-th*100/640)-tw*.075-p.s/2)/10)):1;
   draw(flakes[p.l],x,y,p.s,[.22,.40,.65][p.l]*fade)
  }ctx.globalAlpha=1;
 }
 let hiddenAt=null;
 W.visibility=()=>{
  if(currentSnow!==W)return;
  cancelAnimationFrame(W.raf);W.raf=0;
  const paused=document.hidden||expandedCircle||W.out;
  box.classList.toggle('xc-paused',!!paused);
  if(paused){
   if(hiddenAt===null)hiddenAt=performance.now();
   box.classList.remove('xm-anim');box.classList.add('xm-static');return
  }
  if(hiddenAt!==null&&W.start!==null)W.paused+=performance.now()-hiddenAt;
  hiddenAt=null;W.last=W.rendered=0;
  box.classList.remove('xm-static');box.classList.add('xm-anim');W.raf=requestAnimationFrame(tick)
 };
 document.addEventListener('visibilitychange',W.visibility);
 if(window.IntersectionObserver){
  W.out=true;
  W.observer=new IntersectionObserver(entries=>{
   if(currentSnow!==W)return;
   W.out=!entries[entries.length-1].isIntersecting;W.visibility()
  });
  W.observer.observe(tree)
 }else W.visibility();
}
// 共用平台依帳號、日期隔離的讀取快取，活動頁直接取最新統計。
async function fetchTree(read){try{const v=await read();return v?root.XMAS_MODEL.treeState(v):null}catch(_){return null}}
const art=id=>id.startsWith('acc-')?'img/pet/'+(id==='acc-xmashat'?'acc-xmashat-v2':id)+(['acc-snowpal','acc-giftpile'].includes(id)?'-shop':'')+'.webp':id==='fm-xmastree'?'img/pet/'+id+'.webp':id==='deco-xmaslights'?'img/aqua/'+id+'.webp':id==='honor'?'img/ui/xmas-reward-honor-free.webp':(id==='coin'||id==='coin300')?'img/ui/xmas-reward-coinbag.webp':id==='water'?'img/ui/ic-water-drop.webp':id==='fert'?'img/ui/ic-fertilizer-bag.webp':'img/look/'+id+'.webp';
const node=(tag,c,t)=>{const e=document.createElement(tag);if(c)e.className=c;if(t!=null)e.textContent=t;return e};
function picture(src,alt=''){const e=node('img');e.src=src;e.alt=alt;return e}
function button(text,action,disabled=false){const b=node('button','go',text);b.type='button';b.disabled=disabled;b.onclick=action;return b}
const head=(text,img)=>{const h=node('h3');h.append(picture('img/ui/'+img+'.webp'),document.createTextNode(text));return h};
function modal(title){document.querySelector('.xm-modal')?.remove();const m=node('div','xm-modal'),box=node('article');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.append(node('h2','',title));m.append(box);document.body.append(m);return {m,box}}
function giftOdds(){const {m,box}=modal('禮物盒機率');const C=root.XMAS_MODEL.XMAS_CFG;for(const text of ['一般 50%：其中金幣 '+C.coin+'（60%）、水 '+C.water+'（20%）、肥料 '+C.fert+'（20%）。','限定物品 30%：從尚未擁有的四件抽一件；全收集後改成 '+C.fallbackCoin+' 金幣。','榮譽卡 20%：免費抽獎 1 次，老師會補發；整個活動含第 5 層最多 '+C.honorCap+' 次，額滿改成 '+C.fallbackCoin+' 金幣。','連續 2 盒沒有限定且仍有未收集物品，第 3 盒必定是限定。'])box.append(node('p','',text));box.append(button('知道了',()=>m.remove()))}
function giftReveal(result,opt){const {m,box}=modal('聖誕禮物盒');const image=picture('img/ui/xmas-box-closed.webp');const stage=node('div','xm-unbox'),rare=root.XMAS_MODEL.XMAS_CFG.gifts.includes(result.id);
 const lid=picture('img/ui/xmas-box-lid.webp'),base=picture('img/ui/xmas-box-open-body.webp');
 stage.classList.toggle('rare',rare);stage.append(image,base,lid);box.append(stage);let shown=false,timer;
 const skip=()=>show(false);base.onerror=lid.onerror=skip;
 for(let i=0;i<(rare?32:16);i++){const flake=node('i'),a=i*2.4;
 flake.style.cssText='--x:'+Math.round(Math.sin(a)*(rare?118:92))+'px;--y:'+Math.round(Math.cos(a)*75-15)+'px;background:'+['#d62a46','#ffcf41','#22b98e','#ff9529'][i%4];stage.append(flake)}
 const show=(flip)=>{if(shown)return;shown=true;clearTimeout(timer);stage.replaceWith(image);if(flip)image.classList.add('xm-card-turn');m.onclick=null;image.src=art(result.id);image.alt=result.name;box.querySelector('h2').textContent='打開禮物了！';box.append(node('p','xm-total','獲得 '+result.name+(result.id==='honor'?'！老師會幫你發到榮譽卡。':'')));box.append(button('收下禮物',()=>{m.remove();opt.refresh?.()}));try{opt.sound?.()}catch(e){}};
 if(opt.reduced||opt.lite){skip();return}
 m.onclick=skip;timer=setTimeout(()=>show(true),1370);
}
function tasks(parent,data){const p=data.mission,section=node('section','xm-panel');section.classList.add('xm-taskpanel');section.append(head('聖誕任務卡','xmas-mission'),node('p','xm-total','目前 '+p.total+' / 10 點'),node('p','','活動結束後由老師登錄到榮譽卡'));
 const rows=[['聖誕小幫手','完成今日任務，6 天得 1 點、8 天再 1 點',p.done,8,2],['認真答題','5 天各認真答對至少 20 題',p.focus,5,1],['錯題大掃除','練會 15 題，或完成今日任務且錯題本清空',p.cleaned?1:0,1,1],['期末衝刺','同一科也可以！每個期末單元練滿 2 回，其中一回首次答對率達 80% 就得 1 點。重練不扣點，最多 4 點。',p.fin.count,4,4],['點亮聖誕樹','第 3 層且自己貢獻 60 題；第 5 層且自己貢獻 100 題',p.points[4],2,2]];
 rows.forEach(([n,desc,v,max,points],i)=>{const row=node('div','xm-task');row.append(node('b','',n+' · '+p.points[i]+' / '+points+' 點'),node('small','',desc));const bar=node('div','xm-progress'),fill=node('i');fill.style.width=Math.min(100,v/max*100)+'%';bar.append(fill);row.append(bar,node('small','',(i===0||i===3?Math.min(v,max):v)+' / '+max+(i===3?' 個單元 ・ '+p.fin.subjects+' 科':'')));section.append(row)});
 parent.append(section)
}
function giftPanel(parent,data,opt){const section=node('section','xm-panel');section.append(head('每日聖誕禮物盒','xmas-gift-icon'),node('p','','榮譽卡免費抽：已獲得 '+data.honor+' / 3 次（老師補發）'));const row=node('div','xm-boxrow'),opened=data.bx[data.day],TP=data.progress||{},done=data.done===true;
 row.append(picture('img/ui/xmas-box-'+(opened?'done':'closed')+'.webp'));const c=node('div');c.append(node('b','',opened?'今天已開過：'+data.names[opened]:'完成今日任務三格即可開禮物'),node('p','',(done?'今日任務已完成':'數學 '+Math.min(TP.m||0,4)+'/4 ・ 弱點 '+Math.min(TP.k||0,3)+'/3 ・ 自選 '+Math.min(TP.f||0,3)+'/3')+' ・ 限定已收集 '+data.owned.filter(id=>root.XMAS_MODEL.XMAS_CFG.gifts.includes(id)).length+' / 4'));
 if(!opened&&data.pity>=2)c.append(node('small','','下次有未收集物品時保底限定'));
 const btns=node('div','xm-btnrow');const b=button(opened?'已開過':'打開禮物',async()=>{b.disabled=true;let res;try{res=await opt.gift?.()}catch(_){res=null}if(res?.ok)giftReveal(res,opt);else{c.append(node('p','',res?.error||'暫時無法開啟'));b.disabled=false}},!!opened||!done);btns.append(b,button('看機率',giftOdds));c.append(btns);row.append(c);section.append(row);parent.append(section)}
function rewardsPanel(parent,data,tree,opt){const section=node('section','xm-panel');section.append(head('聖誕樹限定獎勵','xmas-gift-icon'),node('p','','榮譽卡免費抽：已獲得 '+data.honor+' / 3 次（老師補發）'),node('p','','個人活動貢獻至少 30 題才可領取。第 5 層另須 20 位同學各貢獻 100 題；聖誕之星稱號需個人貢獻 100 題。'));
 const bar=node('div','xm-rewards'),C=root.XMAS_MODEL.XMAS_CFG;for(const [i,id] of C.rewards.entries()){const card=node('div','xm-reward'),owned=!!data.tr?.[i],eligible=tree&&!owned&&root.XMAS_MODEL.eligible(opt.day,data.mission.credit,tree.level,i);card.append(picture(art(id)),node('b','',data.names[id]),node('small','','第 '+(i+1)+' 層・'+C.tree[i].toLocaleString()+' 題'),node('small','','另送 '+C.treeCoins[i]+' 金幣'+(i===4?'＋免費抽（額滿改 300 金幣）':'')));const b=button(owned?'已領取':eligible?'領取':tree?(tree.level>i&&data.mission.credit<30?'還差 '+(30-data.mission.credit)+' 題':'尚未解鎖'):tree===null?'暫時無法讀取':'讀取中',async()=>{b.disabled=true;let r;try{r=await opt.claim?.(i)}catch(_){r=null}if(r?.ok){const q=modal('領取成功');q.box.append(picture(art(r.id),r.name),node('p','xm-total',r.name+' 已永久收藏；另送 '+r.coins+' 金幣'+(r.extra==='honor'?'，榮譽卡免費抽 1 次（老師補發）':r.extra==='coin300'?'，再送 300 金幣':'')),button('知道了',()=>{q.m.remove();opt.refresh?.()}))}else{section.append(node('p','',r?.error||'暫時無法領取'));b.disabled=false}},!eligible);card.append(b);bar.append(card)}
 section.append(bar);parent.append(section)}
function resolveTree(opt,fn){if(opt.previewTree&&[98,99].includes(+opt.seat))fn(opt.previewTree);else if(opt.read)fetchTree(opt.read).then(fn)}
function deadline368(day){
 const end=root.XMAS_MODEL.XMAS_CFG.claimEnd;
 const left=Math.round((Date.parse(end)-Date.parse(day))/86400000)+1;
 return left===1?'今天是領獎最後一天！':'含今天還有 '+left+' 天可以領獎';
}
function mountEntry(parent,opt){
 const model=root.XMAS_MODEL,phase=model?.phase(opt.day);if(!model||!['active','claim'].includes(phase))return;
 const section=node('section','xm-entry'),body=node('div','xm-entry-copy');body.append(node('h2','','601 聖誕樂園'),node('p','',phase==='claim'?deadline368(opt.day)+'（1/10 截止）':'12/20～1/3 ・全班一起點亮聖誕樹'));
 const info=node('p','xm-entry-progress','讀取全班進度中…'),today=opt.data;
 body.append(info);
 const actions=node('div','xm-actions368');
 const shortcut=(key,icon,text)=>{
  const b=node('button','xm-short368');b.type='button';b.dataset.xmAction=key;
  b.append(picture('img/ui/'+icon+'.webp'),node('span','',text));
  b.onclick=()=>opt.open?.(key);actions.append(b);return b;
 };
 const giftReady=phase==='active'&&today?.done&&!today.bx?.[opt.day];
 if(giftReady)shortcut('gift','xmas-tab-gift','今天的聖誕禮物還沒開！');
 const reward=shortcut('reward','xmas-tab-reward','限定獎勵');reward.hidden=true;
 if(phase==='active')shortcut('mail','xmas-egg-wish-mailbox','字卡集滿了，快去許願信箱看看！').hidden=!opt.mailReady?.();
 if(phase==='active'&&today&&!giftReady){const note=node('span','xm-entry-notice');note.append(picture('img/ui/xmas-tab-gift.webp'),document.createTextNode(today?.bx?.[opt.day]?'今日禮物已領取':'完成今日任務即可開禮物'));body.append(note)}
 const open=button(phase==='claim'?'查看限定獎勵':'進入聖誕樂園',()=>opt.open?.());open.classList.add('xm-entry-open');body.append(open);section.append(body,actions);parent.append(section);
 resolveTree(opt,tree=>{if(!section.isConnected)return;if(!tree){info.textContent='暫時無法讀取全班進度';return}opt.onTree?.(tree);info.textContent='全班聖誕樹：已點亮 '+tree.level+' / 5 層';
  const data=opt.readData?.()||today;if(!data?.mission)return;
  const available=model.XMAS_CFG.rewards.map((_,i)=>i).filter(i=>model.eligible(opt.day,data.mission.credit,tree.level,i));
  const waiting=available.filter(i=>!data.tr?.[i]).length;
  if(waiting){
   reward.querySelector('span').textContent='聖誕樹還有 '+waiting+' 份獎勵待領';
   reward.hidden=false;
   if(phase==='claim')open.hidden=true;
  }else if(phase==='claim'&&available.length)open.textContent='已領完所有可領獎勵';
 });
}
function mount(parent,opt){
 const model=root.XMAS_MODEL;if(!model||!parent)return;const phase=model.phase(opt.day);if(phase==='before'||phase==='closed')return;
 if(phase==='active'){
  const guide=node('details','xm-how'),summary=node('summary');
  summary.append(picture('img/ui/xmas-gift-icon.webp'),node('strong','','聖誕樂園怎麼玩？'),node('span','','活動說明'));
  guide.append(summary);
  for(const [icon,title,copy] of [
   ['gift','每天開一盒','先回首頁完成數學、今日弱點、自選三格，再到「每日禮物盒」開禮物。記得當天開！'],
   ['tree','一起點亮聖誕樹','每做一題就能幫全班點燈，每人每天最多算 200 題。自己累積 30 題，就能到「限定獎勵」領取全班已點亮的每一層獎勵。'],
   ['task','幫榮譽卡加點','到「聖誕任務」查看進度，最多拿 10 點。活動結束後，老師會幫你加到榮譽卡。'],
   ['reward','當聖誕小偵探','點「彩蛋圖鑑與提示」找線索，每天多一則，12/27 全部公開。每找到一個彩蛋就有 30 金幣和一張字卡。集滿 10 張，到「許願信箱」排成一句話，再拿 100 金幣和限定稱號！']
  ]){
   const row=node('div'),text=node('p');text.append(node('b','',title),document.createTextNode(copy));row.append(picture('img/ui/xmas-tab-'+icon+'.webp'),text);guide.append(row);
  }
  guide.append(node('p','','12/20～1/3 做任務、開禮物、找彩蛋。1/4～1/10 只能補領聖誕樹獎勵。'));
  parent.append(guide);
 }
 const credit=model.contribution(opt.days,opt.day),section=node('section',phase==='claim'?'xm-summary':'xm-hero xm-plaza');
 if(phase==='claim')section.innerHTML='<b>聖誕活動已結束，謝謝大家！</b><p>'+deadline368(opt.day)+'（1/10 截止）</p><p class="xm-class">讀取全班進度中…</p>';
 else section.innerHTML='<div class="xm-plaza-scene"><div class="xm-plaza-label"><b>全班共同的聖誕樹</b><small>12/20～1/3</small></div><div class="xm-treebox" data-level="0"><img class="xm-star-fx" src="img/ui/xmas-fx-starglow.webp" hidden alt=""><img class="xm-tree" src="img/ui/xmas-tree-0.webp" alt="全班聖誕樹"><i class="xm-ribbon-fx" hidden></i><img class="xm-gift-fx" hidden alt=""></div></div><div class="xm-plaza-stats"><p class="xm-class">讀取全班進度中…</p><p class="xm-credit"></p><div class="xm-progress"><i></i></div></div>';
 if(phase==='active')section.querySelector('.xm-credit').textContent='我的貢獻：'+credit+' 題';parent.append(section);
 const panels=node('div','xm-panels');parent.append(panels);let tab='tree';try{tab=localStorage.getItem('learn601_xmas_tab_'+opt.seat)||'tree'}catch(e){}if(!['tree','gift','reward','task'].includes(tab))tab='tree';
 const renderPanels=tree=>{const data=opt.readData?.()||opt.data;if(!data){panels.textContent='';panels.append(node('p','xm-panel','活動資料暫時無法載入，請重新整理。'));return}panels.textContent='';parent.querySelector(':scope > .xm-tabs')?.remove();
  if(phase==='claim'){rewardsPanel(panels,data,tree,opt);return}
  // The large plaza belongs to the tree tab; other tabs keep only the compact shared status.
  const scene=section.querySelector('.xm-plaza-scene');scene.hidden=tab!=='tree';
  stopSnow();if(tab==='tree')snow(scene,opt,tree?.level||0);
  const nav=node('div','xm-tabs');nav.setAttribute('role','tablist');
  for(const [id,label] of [['tree','全班聖誕樹'],['gift','每日禮物盒'],['task','聖誕任務 '+data.mission.total+'/10'],['reward','限定獎勵']]){const b=button('',()=>{tab=id;try{localStorage.setItem('learn601_xmas_tab_'+opt.seat,id)}catch(e){}renderPanels(tree)});b.append(picture('img/ui/xmas-tab-'+id+'.webp'),node('span','',label));b.classList.toggle('selected',id===tab);b.setAttribute('role','tab');b.setAttribute('aria-selected',String(id===tab));b.dataset.xmTab=id;nav.append(b)}
  section.before(nav);if(tab==='gift')giftPanel(panels,data,opt);else if(tab==='reward')rewardsPanel(panels,data,tree,opt);else if(tab==='task')tasks(panels,data);else{const p=node('section','xm-panel');p.append(head('全班共同目標','xmas-tab-tree'));if(tree){const goal=model.XMAS_CFG.tree[tree.level];p.append(node('p','',tree.level===5?'太棒了！全班已點亮全部五層。':tree.level===4&&tree.total>=goal?'最後一層還需要 20 位同學各貢獻至少 100 題。':'距離下一層還差 '+Math.max(0,goal-tree.total).toLocaleString()+' 題！'));p.append(node('small','','已有 '+tree.people+' 位同學各貢獻至少 100 題。'))}else p.append(node('p','',tree===null?'暫時無法讀取全班進度':'正在讀取全班進度…'));panels.append(p)}
 };renderPanels();
 const showTree=tree=>{if(!section.isConnected)return;const label=section.querySelector('.xm-class'),bar=section.querySelector('.xm-progress i');if(!tree){opt.onTree?.(null);label.textContent='暫時無法讀取全班進度';if(bar)bar.style.width='0%';renderPanels(null);return}opt.onTree?.(tree);label.textContent='全班 '+tree.total.toLocaleString()+' 題・已點亮 '+tree.level+' / 5 層';if(bar)bar.style.width=Math.min(100,tree.total/model.XMAS_CFG.tree[model.XMAS_CFG.tree.length-1]*100)+'%';renderPanels(tree)};
 let revision=0,lastTree=null;
 const update=()=>{if(!section.isConnected){if(refreshTree===update)refreshTree=null;return}
   const id=++revision;resolveTree(opt,v=>{if(id!==revision||!section.isConnected||(!v&&lastTree))return;if(v&&lastTree&&v.total===lastTree.total&&v.people===lastTree.people&&v.level===lastTree.level)return;lastTree=v;showTree(v)})};
 refreshTree=update;update();
}
root.XMAS_VIEW={refreshTree:()=>refreshTree?.(),dateOf,mount,mountEntry,stopSnow,fxTable:FX,snowStats:()=>currentSnow?{frames:currentSnow.frames,particles:currentSnow.particles.length,level:currentSnow.level}:null};
})(window);
