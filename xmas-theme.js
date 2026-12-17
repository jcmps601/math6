/* v279: seasonal presentation only. No save fields, game rules or Firebase operations. */
(function(root){
"use strict";
const D=document, cache=new Map(), UI='img/ui/', ns='http://www.w3.org/2000/svg';
const farmFiles={
 'img/farm/bg.webp':'original',
 'img/farm/farm100-farm-bg-harvest-estate.webp':'harvest-estate',
 'img/farm/farm100-farm-bg-century-estate.webp':'century-estate',
 'img/farm/farm100-farm-bg-backyard.webp':'backyard',
 'img/farm/farm100-farm-bg-greenhouse.webp':'greenhouse'
};
let state={active:false,screen:'',view:'',motion:false,snow:false,viewer:false},parkPage=null,canvas=null,raf=0,frames=0,refreshQueued=false,last=0,dots=[],prev=0,suspended=false,aquaLayer=null;
const mobile=()=>innerWidth<=700;
const styled=()=>getComputedStyle(D.documentElement).getPropertyValue('--xm-theme-ready').trim()==='1';
const imagePath=id=>UI+id+'.webp';
function image(id){
 if(!id)return null;
 let e=cache.get(id);if(!e){const im=new Image();e={im,ready:false,failed:false};cache.set(id,e);
  im.onload=()=>{e.ready=!!im.naturalWidth;queueRefresh();if(id.startsWith('xmas-bg-aqua-')&&activeFor('aqua')&&!state.motion)try{root.AQUA?.onSync()}catch(_){}};
  im.onerror=()=>{e.failed=true};im.src=imagePath(id)}
 return e.ready?e.im:null
}
function queueRefresh(){if(refreshQueued)return;refreshQueued=true;Promise.resolve().then(()=>{refreshQueued=false;try{refresh()}catch(_){}})}
const cssURL=id=>image(id)?'url("'+imagePath(id)+'")':'none';
function activeFor(v){return state.active&&state.screen==='home'&&state.view===v&&!state.viewer}
const maySnow=()=>state.active&&state.snow&&state.motion&&!D.hidden&&!suspended;
function svgNode(tag,attrs){const e=D.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e}
function artNode(id,x,y,w,h,cls){
 if(!image(id))return null;return svgNode('image',{class:cls,href:imagePath(id),x,y,width:w,height:h,preserveAspectRatio:'none','pointer-events':'none','aria-hidden':'true'})
}
function farm(svg){
 if(!svg)return;const bg=svg.querySelector('image'),scene=farmFiles[bg?.getAttribute('href')],key=scene==='original'?(mobile()?'mobile':'wide'):scene;
 const snow=maySnow()&&activeFor('farm'),enabled=activeFor('farm');
 const vb=svg.getAttribute('viewBox')||'',capScene=scene==='harvest-estate'||scene==='century-estate';
 const layer=enabled&&key&&image('xmas-bg-farm-'+key),cap=enabled&&capScene&&image('xmas-bg-farm-barn-cap');
 const fallback=enabled&&!key&&image('xmas-prop-wreath-corner');
 const signature=[enabled,key,!!layer,!!cap,!!fallback,snow,vb].join('|');
 if(svg.dataset.xmSignature===signature)return;
 svg.dataset.xmSignature=signature;svg.querySelectorAll('.xm-farm-art,.xm-farm-snow').forEach(x=>x.remove());if(!enabled||!bg)return;
 let pos=bg.nextElementSibling?.tagName.toLowerCase()==='rect'?bg.nextElementSibling:bg;
 if(layer){const e=artNode('xmas-bg-farm-'+key,0,0,1536,1024,'xm-farm-art');if(e){pos.after(e);pos=e}}
 else if(fallback){const [x,y,w,h]=vb.split(/\s+/).map(Number);const e=artNode('xmas-prop-wreath-corner',x+8,y+8,Math.min(w,h)*.14,Math.min(w,h)*.14,'xm-farm-art');if(e){pos.after(e);pos=e}}
 if(cap){const barn=[...svg.querySelectorAll('image.fdeco')].find(n=>n.getAttribute('href')==='img/farm/fd-barn.webp'&&+n.getAttribute('x')===1160);
  const e=artNode('xmas-bg-farm-barn-cap',0,0,1536,1024,'xm-farm-art');if(barn&&e)barn.after(e)}
 if(snow){const [x,y,w,h]=vb.split(/\s+/).map(Number),g=svgNode('g',{class:'xm-farm-snow','pointer-events':'none','aria-hidden':'true'});
  const layers=[0,1,2].map(k=>{const l=svgNode('g',{class:'xm-flake-layer xm-flake-'+k});g.append(l);return l});
  for(let i=0;i<24;i++){const green=scene==='greenhouse',sx=green?245+(i*197+19)%1020:x+(i*127.3+33)%w,sy=green?105+(i*21)%114:y+(i*83.7+29)%h;
   layers[i%3].append(svgNode('circle',{cx:sx,cy:sy,r:green?2.6:i%3===0?5.2:i%3===1?3.6:2.4,fill:'#fff',opacity:i%3===0?.86:i%3===1?.72:.5}))}
  if(scene==='greenhouse')g.classList.add('xm-window-snow');pos.after(g)
 }
}
function pet(){
 const host=D.querySelector('#pstage'),room=host?.querySelector('.proom');if(!room)return;
 const on=activeFor('pet')&&!!host.dataset.xmRoom,base=host.dataset.xmRoom==='home',id='xmas-bg-pet-'+(mobile()?'mobile':'wide'),prop=base?'xmas-prop-snowman':'xmas-prop-stocking';
 const bg=on&&base&&image(id),decor=on&&image(prop),sig=[on,base,id,!!bg,!!decor].join('|');
 if(room.dataset.xmSignature===sig)return;room.dataset.xmSignature=sig;room.querySelectorAll('.xm-pet-bg,.xm-pet-prop').forEach(x=>x.remove());
 if(!on)return;if(bg&&room.tagName.toLowerCase()==='div'){const b=D.createElement('div');b.className='xm-pet-bg';b.style.backgroundImage=cssURL(id);b.setAttribute('aria-hidden','true');room.prepend(b)}
 if(bg&&room.tagName.toLowerCase()==='svg'&&host.classList.contains('egg')){
  const winter=artNode(id,0,0,400,260,'xm-pet-bg');
  if(winter){winter.setAttribute('preserveAspectRatio','xMidYMid slice');room.append(winter)}
 }
 // The room's existing furniture and actual pet stay above these noninteractive decorations.
 if(decor&&room.tagName.toLowerCase()==='div'){const e=D.createElement('img');e.className='xm-pet-prop '+(base?'xm-snowman':'xm-stocking');e.src=imagePath(prop);e.alt='';e.setAttribute('aria-hidden','true');const night=room.querySelector('.pnight');room.insertBefore(e,night||null)}
 else if(decor&&room.tagName.toLowerCase()==='svg'){const e=artNode(prop,base?12:342,base?202:82,base?48:42,base?48:42,'xm-pet-prop');if(e)room.append(e)}
}
function aqua(c,w,h){
 if(!c.canvas.classList.contains('aq-canvas'))return;
 const id='xmas-bg-aqua-'+(mobile()?'mobile':'wide'),im=activeFor('aqua')&&image(id);
 if(im){
  const cw=c.canvas.width,ch=c.canvas.height,key=id+'|'+cw+'x'+ch;
  // Rasterize the tint and transparent lamps once for the actual canvas size.
  if(!aquaLayer||aquaLayer.key!==key){const layer=D.createElement('canvas');layer.width=cw;layer.height=ch;const g=layer.getContext('2d');if(!g)return;g.fillStyle='rgba(22,58,103,.10)';g.fillRect(0,0,cw,ch);g.drawImage(im,0,0,cw,ch);aquaLayer={key,layer}}
  c.drawImage(aquaLayer.layer,0,0,w,h);if(c.canvas.dataset.xmArt!==id)c.canvas.dataset.xmArt=id
 }else if(c.canvas.dataset.xmArt)delete c.canvas.dataset.xmArt
}
function stopSnow(){if(raf)cancelAnimationFrame(raf);raf=0;canvas?.remove();canvas=null;dots=[];last=prev=0}
function startSnow(){
 if(canvas?.isConnected)return;
 canvas=D.createElement('canvas');canvas.className='xm-season-snow';canvas.setAttribute('aria-hidden','true');D.body.append(canvas);const ctx=canvas.getContext('2d');if(!ctx){stopSnow();return}
 dots=Array.from({length:24},(_,i)=>({x:(i*.6180339)%1,y:(i*.38197+.1)%1,r:i%3===0?3.3:i%3===1?2.3:1.4,v:.018+(i%3)*.01,phase:i*.7}));
 function step(t){if(!canvas||!canvas.isConnected||D.hidden||!maySnow()){stopSnow();return}raf=requestAnimationFrame(step);if(last&&t-last<1000/30)return;const dt=prev?Math.min(.12,(t-prev)/1000):0;prev=t;last=last?t-(t-last)%(1000/30):t;const w=innerWidth,h=innerHeight,cw=Math.ceil(w*.75),ch=Math.ceil(h*.75);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}ctx.setTransform(cw/w,0,0,ch/h,0,0);ctx.clearRect(0,0,w,h);for(const p of dots){p.y=(p.y+dt*p.v)%1;p.x=(p.x+dt*.004+1)%1;const x=p.x*w+Math.sin(t*.0007+p.phase)*6,y=p.y*h;ctx.fillStyle=p.r>3?'rgba(255,255,255,.89)':'rgba(255,255,255,.65)';ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill()}frames++}
 raf=requestAnimationFrame(step)
}
function options(){return {active:state.active,snow:state.snow,motion:state.motion}}
function park(id){
 parkPage=id;let opt={active:false};try{if(root.parent!==root)opt=root.parent.XMAS_THEME?.options()||opt}catch(_){}
 state={...state,...opt,active:!!opt.active&&styled(),screen:id==='home'?'home':'game',view:'park',viewer:false};
 refresh()
}
function applyPark(){
 const enabled=state.active&&parkPage==='home',host=D.getElementById('home');
 D.body.classList.toggle('xm-season',enabled);D.body.classList.toggle('xm-park-season',enabled);
 if(!host)return;const id='xmas-bg-park-'+(mobile()?'mobile':'wide');
 if(enabled){host.style.setProperty('--xm-park-bg',cssURL(id));host.style.setProperty('--xm-wreath',cssURL('xmas-prop-wreath-corner'));host.style.setProperty('--xm-candy',cssURL('xmas-prop-candycane'));host.classList.toggle('xm-park-art',!!image(id))}
 else{host.classList.remove('xm-park-art');for(const p of ['--xm-park-bg','--xm-wreath','--xm-candy'])host.style.removeProperty(p)}
 if(enabled&&maySnow())startSnow();else stopSnow()
}
function refresh(){
 if(parkPage!==null){applyPark();return}
 D.body.classList.toggle('xm-season',state.active);D.body.classList.toggle('xm-practice',state.active&&state.screen==='prac');
 pet();for(const e of D.querySelectorAll('#fsvg svg,#fvsvg svg'))farm(e);
 if(activeFor('aqua'))image('xmas-bg-aqua-'+(mobile()?'mobile':'wide'));
 if(state.active&&state.screen==='prac'){image('xmas-snow');image('xmas-fx-sparkle');image('xmas-gift-icon')}
 if(maySnow()&&state.screen==='home'&&!state.viewer&&['home','pet','aqua','game'].includes(state.view))startSnow();else stopSnow();
}
function sync(opt){const next={...opt,active:!!opt.active&&styled()},redraw=state.screen==='home'&&state.view==='aqua'&&next.screen==='home'&&next.view==='aqua'&&(state.active!==next.active||state.motion!==next.motion);state=next;if(!activeFor('aqua'))aquaLayer=null;refresh();if(redraw)Promise.resolve().then(()=>{try{root.AQUA?.onSync()}catch(_){}});try{const f=D.getElementById('vframe');if(state.viewer&&f?.contentWindow?.XMAS_THEME)f.contentWindow.XMAS_THEME.parentChanged()}catch(_){}}
function effect(e,kind,i){
 if(!state.active||state.screen!=='prac')return false;
 // Fixed rotating particles must never extend the document width on narrow screens.
 if(kind==='confetti'){const x=parseFloat(e.style.left)*(e.style.left.endsWith('vw')?innerWidth/100:1);e.style.left=Math.max(17,Math.min(innerWidth-37,x))+'px'}
 else{const x=parseFloat(e.style.left),dx=parseFloat(e.style.getPropertyValue('--dx'));if(Number.isFinite(x)&&Number.isFinite(dx))e.style.setProperty('--dx',Math.min(innerWidth-x-13,Math.max(13-x,dx))+'px')}
 if(!state.motion)return false;
 if(root.XMAS_POLISH?.particle(e,kind,i))return true;
 const id=kind==='burst'?i%2?'xmas-fx-sparkle':'xmas-snow':i%3===0?'xmas-gift-icon':i%3===1?'xmas-snow':'xmas-fx-sparkle';
 if(!image(id))return false;
 e.classList.add('xm-festive-particle');e.style.backgroundImage=cssURL(id);e.style.setProperty('--xm-particle',id);return true
}
const visibility=()=>{if(parkPage!==null)park(parkPage);else refresh()};
D.addEventListener('visibilitychange',visibility);root.addEventListener('resize',queueRefresh);root.addEventListener('pagehide',()=>{suspended=true;stopSnow();for(const e of D.querySelectorAll('.xm-farm-snow')){delete e.parentNode.dataset.xmSignature;e.remove()}});root.addEventListener('pageshow',()=>{suspended=false;visibility()});
root.XMAS_THEME={sync,farm,aqua,park,parentChanged:()=>{if(parkPage!==null)park(parkPage)},options,effect,stats:()=>({frames,particles:dots.length,active:!!canvas,raf:!!raf,farmParticles:D.querySelectorAll('.xm-farm-snow circle').length})};
})(window);
