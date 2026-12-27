// Loaded only inside the two teacher preview frames. Sample the existing score, never the game loop.
window.startChase367=({sky,valid,read})=>{
 if(!valid()||document.getElementById('chase367'))return;
 const anchor=document.getElementById(sky?'best':'chip-level');
 if(!anchor)return;
 const badge=document.createElement('span'),style=document.createElement('style');
 badge.id='chase367';badge.hidden=true;
 const art=sky?
 '<path fill="#b1ecff" stroke="#528db4" d="M6 23a5 5 0 010-10 7 7 0 0113-2 6 6 0 016 12Z"/><path fill="white" d="M2 18q4-5 8-2 1-7 10-4-6-6-11-1L6 14Z"/><path stroke="#603d25" stroke-width="2" d="M13 18V2"/><path fill="#ffbe45" stroke="#a55423" d="M14 2h13l-4 4 4 4H14Z"/><path fill="white" d="m8 1 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>':
 '<path stroke="#ec75ff" stroke-width="2" d="M1 10h8M4 15h6M0 20h8"/><g transform="rotate(-12 17 12)"><rect x="9" y="4" width="16" height="16" rx="4" fill="#633fd1" stroke="#68ffff" stroke-width="2"/><path stroke="white" stroke-width="2" d="M13 9v3m8-3v3m-7 2q3 4 6 0" fill="none"/></g>';
 badge.innerHTML='<svg viewBox="0 0 28 25" aria-hidden="true">'+art+'</svg><b></b><span></span><i></i>';
 const rank=badge.children[1],label=badge.children[2],fx=badge.lastChild;
 style.textContent=`
 #chase367{pointer-events:none;position:relative;display:inline-flex;align-items:center;justify-content:center;gap:4px;vertical-align:middle;overflow:hidden;white-space:nowrap;font:800 clamp(12px,1.55vw,16px)/1.15 system-ui;font-variant-numeric:tabular-nums;box-sizing:border-box;color:white;padding:2px 6px;border:1px solid #75f8ff;border-radius:7px;background:linear-gradient(110deg,#211949,#32225a);text-shadow:0 1px 2px #10132a}
 #chase367[hidden]{display:none}#chase367 svg{width:1.65em;height:1.45em}#chase367 b{color:#78fff3}
 #chase367.cloud{border-radius:24px;background:linear-gradient(#195472,#143655);border-color:#c2f4ff}#chase367.cloud b{color:#ffda77}
 #chase367.win{border-color:#ffdc80;color:#ffebad}
 #chase367::after{content:"";position:absolute;inset:auto 0 0;height:2px;transform:scaleX(var(--near,0));transform-origin:left;background:linear-gradient(90deg,#8756fa,#69ffff)}
 #chase367.cloud::after{background:linear-gradient(90deg,#ffc343,#fff6cc)}
 #chase367 i{position:absolute;inset:0;opacity:0;background:linear-gradient(115deg,transparent 26%,#7dfaff66 36%,transparent 38%,#eb85ff88 41%,transparent 50%)}
 #chase367.cloud i{background:radial-gradient(circle at 22% 40%,#ffe084 1px,transparent 2px),radial-gradient(circle at 78% 60%,white 1px,transparent 2px),radial-gradient(ellipse at 50% 125%,#c1faff88,transparent 65%);background-size:23px 18px,35px 22px,100% 100%}
 @media(max-height:440px){#chase367{font-size:11px;padding:1px 4px}}
 .top #chase367.cloud{position:absolute;right:0;top:calc(100% + 4px);width:max-content}
 @media(max-width:480px) and (orientation:portrait){
  .top:has(#chase367:not([hidden])) .rt{width:110px;flex:none}
  .top:has(#chase367:not([hidden])) .chips .chip{padding:3px 4px;white-space:nowrap}
  .top:has(#chase367:not([hidden])) .where{padding:3px 5px;font-size:12px}
  body:has(#chase367:not([hidden])) .message{top:calc(max(8px,env(safe-area-inset-top)) + 124px)}
 }
 .top #chase367.cloud{font-size:clamp(14px,1.7vw,16px);gap:5px;padding:2px 7px}
 @media(max-width:480px){.top #chase367.cloud{gap:3px;padding:2px 4px}}
 @media(max-width:375px){.top:has(#chase367:not([hidden])) .where{font-size:11px;padding:3px}}
 `;
 document.head.append(style);
 if(sky)badge.className='cloud';
 if(sky){
  document.querySelector('.top .rt').append(badge);
  // Keep trial heights inside this iframe. Never replace the platform's shared API.
  const personal={...myBest()};
  P=Object.assign(Object.create(P),{skyRec:m=>{
   personal.a=Math.max(personal.a||0,m);personal.ws=Math.max(personal.ws||0,m);return {...personal}
  },skyBest:()=>({...personal})})
 }else anchor.after(badge);
 let rows=[],key=null,top=0,index=0,last=-1,stopAt=0,count=0,first=0,timer;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Monitor only while a target is visible, without changing the game's renderer.
 let raf=0,begin=0,frames=0,light=false,steady=0;
 function cadence(ts){
  raf=requestAnimationFrame(cadence);
  if(!begin){begin=ts;return}
  frames++;
  const elapsed=ts-begin;
  if(elapsed<750)return;
  const fps=1000*frames/elapsed;
  begin=ts;frames=0;
  if(fps<50){
   if(!light)badge.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
   light=true;steady=0
  }else if(light){
   steady=fps>=55?steady+1:0;
   if(steady>=3)light=false
  }
 }
 function flash(){
  if(light||reduced.matches||parent.__learn601.gameReducedMotion?.()||!fx.animate)return;
  fx.animate([{opacity:0,transform:sky?'translateY(55%)':'translateX(-60%)'},{opacity:1,offset:.35},{opacity:0,transform:sky?'translateY(-50%)':'translateX(85%)'}],{duration:610,easing:'ease-out'});
  badge.firstChild.animate({transform:sky?['translateY(4px)','translateY(-3px)','none']:['translateX(-9px) rotate(-35deg)','translateX(2px)','none']},460)
 }
 function hide(){
  if(raf)cancelAnimationFrame(raf);
  raf=begin=frames=steady=0;
  if(!badge.hidden){badge.hidden=true;anchor.style.display=''}
 }
 function stop(){clearInterval(timer);hide()}
 function sample(){
  if(!valid()){stop();return}
  if(document.hidden||(sky?mode!=='play'||RACE:!endless||state!=='playing')){hide();return}
  const run=sky?runBest:level;
  const pos=sky?meters(peak):Math.floor(player.x/T);
  if(run!==key){
   key=run;top=index=count=stopAt=0;last=-1;
   // No retroactive fireworks if the board arrives mid-run.
   while(index<rows.length&&rows[index].d<pos-2)index++
  }
  const now=performance.now();
  if(badge.hidden){badge.hidden=false;if(!sky)anchor.style.display='none';raf=requestAnimationFrame(cadence)}
  if(pos===last&&(!stopAt||now<stopAt))return;
  last=pos;top=Math.max(top,pos,sky?0:far296);
  const start=index;
  while(index<rows.length&&rows[index].d<top)index++;
  const next=rows[index];
  let higher=index;
  while(higher<rows.length&&rows[higher].d===top)higher++;
  const placeText='第'+(rows.length-higher+1)+'名';
  if(rank.textContent!==placeText)rank.textContent=placeText;
  const near=next?Math.max(0,1-(next.d-pos)/(sky?20:40)):1;
  if(near||badge.style.getPropertyValue('--near'))badge.style.setProperty('--near',near||'');
  if(index>start){
   if(now>=stopAt){count=0;first=rows[start].seat;stopAt=now+1150;flash()}
   count+=index-start;
   label.textContent='超越'+(count===1?first+'號':count+'人');
   badge.classList.add('win')
  }else if(now>=stopAt){
   stopAt=0;badge.classList.remove('win');
   const text=next?next.seat+'號 '+(next.d===pos?'追平':'差'+(next.d-pos)+'m'):'全班領先';
   if(label.textContent!==text)label.textContent=text
  }
 }
 function tick(){try{sample()}catch{stop()}}
 window.addEventListener('pagehide',stop,{once:true});
 read().then(data=>{
  if(!data.length||!valid())return;
  rows=data;timer=setInterval(tick,100);tick()
 }).catch(()=>{})
};
