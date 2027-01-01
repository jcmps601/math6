'use strict';
// Resonance, noise mix, damping time and noise smoothing by surface.
const islandMaterials={
  grass:[145,.78,.092,.28],sand:[110,.94,.128,.19],stone:[235,.35,.078,.39],
  wood:[319,.21,.105,.31],glass:[694,.09,.16,.32],cloth:[105,.58,.116,.09],metal:[479,.17,.147,.42]
};
function materialOf(t){
  if([1,2,6,16,17,18,19,28,55].includes(t))return 'grass';
  if(t===4)return 'sand';
  if([5,20,36,37,38,39,45,48,49,50,58].includes(t))return 'wood';
  if([8,14,46,66].includes(t))return 'glass';
  if([13,24,47,51,53,57,61].includes(t))return 'cloth';
  if([23,26,52,54,56,64,65].includes(t))return 'metal';
  return 'stone';
}
// Start and end frequency, seconds, air component, peak.
const islandCues={
  bite:[295,85,.165,.96,.22],rocket:[610,1280,.38,.48,.12],
  ...Object.fromEntries([262,294,330,349,392,440,494,523].map((f,i)=>['note'+i,[f,f,.65,0,.17]])),
  rotate:[380,542,.086,.17,.095],copy:[310,712,.13,.09,.102],
  undo:[520,222,.16,.14,.10],select:[414,345,.066,.12,.074],
  open:[240,410,.12,.11,.083],close:[330,180,.096,.17,.08],
  idea:[325,785,.215,.14,.105],deny:[178,115,.13,.23,.068],
  jump:[175,430,.175,.15,.1],climb:[136,235,.1,.42,.09],
  splash:[144,78,.43,.95,.16],shore:[213,392,.34,.75,.095],
  doorOpen:[190,340,.19,.3,.128],doorClose:[167,88,.136,.32,.156],
  fountain:[476,840,.19,.42,.094],lamp:[680,612,.21,.03,.086],
  bird:[1260,1840,.148,.018,.029]
};
function islandMixer(ctx){
  const master=ctx.createGain(),cache=new Map(),voices=new Set();
  master.gain.value=.75;master.connect(ctx.destination);
  let muted=false,bed,air;
  function synth(name,mat){
    const key=name+(islandCues[name]?'':mat);
    if(cache.has(key))return cache.get(key);
    const [f,n,d,filter]=islandMaterials[mat];
    const [start,end,len,noise,peak]=islandCues[name]||{
      step:[f*.82,f*.61,d,n,.076],land:[f*.77,f*.43,d*1.45,n,.16],
      put:[f*1.32,f*.83,d*1.26,n*.72,.174],cut:[f*.96,f*.36,d*1.52,.34+n*.6,.135]
    }[name];
    const sr=ctx.sampleRate,buf=ctx.createBuffer(1,Math.ceil(sr*len),sr),a=buf.getChannelData(0);
    let hiss=0,phase=0,max=.001;
    for(let i=0;i<a.length;i++){
      const u=i/a.length,t=i/sr;
      hiss+=(Math.random()*2-1-hiss)*(islandCues[name] ? .18 : filter);
      phase+=2*Math.PI*(start+(end-start)*u)/sr;
      const ring=Math.sin(phase)+.28*Math.sin(phase*(mat==='metal'?2.57:1.96));
      const env=Math.min(1,t/.004)*(1-u)**2*Math.exp(-1.45*u);
      const tap=name==='put'?Math.exp(-t*250)*Math.sin(phase*3):0;
      a[i]=env*((1-noise)*ring+noise*hiss*2+tap*.58);
      max=Math.max(max,Math.abs(a[i]));
    }
    for(let i=0;i<a.length;i++)a[i]*=peak/max;
    cache.set(key,buf);return buf;
  }
  function play(name,mat='wood',volume=1,pan=0,rate=1){
    const now=ctx.currentTime;
    for(const v of voices)if(v.end<=now)voices.delete(v);
    if(muted||voices.size>=8)return false;
    const src=ctx.createBufferSource(),gain=ctx.createGain();
    src.buffer=synth(name,mat);
    src.playbackRate.value=rate*(.97+Math.random()*.06);
    gain.gain.value=Math.min(1,volume)*(1-voices.size*.104);
    src.connect(gain);
    if(pan&&ctx.createStereoPanner){
      const node=ctx.createStereoPanner();node.pan.value=Math.max(-1,Math.min(1,pan));
      gain.connect(node);node.connect(master);
    }else gain.connect(master);
    const v={src,end:now+src.buffer.duration/src.playbackRate.value};
    voices.add(v);src.onended=()=>voices.delete(v);src.start();return true;
  }
  function ambience(near){
    if(muted)return;
    if(!air){
      const buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),a=buf.getChannelData(0);
      let wind=0,wash=0;
      for(let i=0;i<a.length;i++){
        const u=i/a.length,r=Math.random()*2-1;
        wind+=(r-wind)*.032;wash+=(r-wash)*.14;
        a[i]=(wind+wash*(.55+.42*Math.sin(2*Math.PI*u)))*Math.min(1,i/900,(a.length-i)/900);
      }
      air=ctx.createBufferSource();air.buffer=buf;air.loop=true;
      bed=ctx.createGain();bed.gain.value=0;air.connect(bed);bed.connect(master);air.start();
    }
    bed.gain.setTargetAtTime(.015+near*.028,ctx.currentTime,.36);
  }
  function mute(flag){
    muted=flag;master.gain.value=flag?0:.75;
    if(flag){for(const v of voices)v.src.stop();voices.clear()}
  }
  function prepare(){
    // Populate common sounds one at a time between frames. Avoid warming
    // decorative sounds and keep inactive tabs idle.
    const queue=['wood','grass','stone','sand','glass','metal','cloth'].flatMap(mat=>
      ['step','put','cut','land'].map(name=>[name,mat]));
    function fill(){
      if(muted||ctx.state!=='running')return;
      if(queue.length)synth(...queue.shift());
      if(queue.length)schedule();
    }
    function schedule(){
      if(window.requestIdleCallback)window.requestIdleCallback(fill);
      else setTimeout(fill,65);
    }
    schedule();
  }
  return {play,ambience,mute,prepare,get active(){return voices.size}};
}
function islandSound(button,listener){
  const key='island-trial401-sound';
  let enabled=true,ctx,mixer,away=document.hidden,nextBird=0,nextAir=0;
  try{enabled=localStorage.getItem(key)!=='off'}catch{}
  function label(){
    button.setAttribute('aria-pressed',enabled);
    button.setAttribute('aria-label','聲音'+(enabled?'開啟':'關閉'));
  }
  function resume(){
    if(away||!enabled||!ctx)return;
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
    mixer.mute(false);
  }
  function unlock(){
    if(!enabled||away)return;
    if(!ctx||ctx.state==='closed'){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      try{ctx=new Audio();mixer=islandMixer(ctx)}catch{return}
      ctx.onstatechange=()=>{if(ctx.state==='interrupted'){mixer.mute(true);resume()}};
      const silent=ctx.createBufferSource();silent.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
      silent.connect(ctx.destination);silent.start();
      nextBird=ctx.currentTime+9;mixer.prepare();
    }
    resume();
  }
  function pause(){
    away=true;mixer?.mute(true);ctx?.suspend().catch(()=>{});
  }
  function back(){away=document.hidden;if(!away)resume()}
  for(const name of ['pointerdown','touchend','keydown'])addEventListener(name,unlock,{capture:true,passive:true});
  addEventListener('pagehide',pause);addEventListener('pageshow',back);
  document.addEventListener('visibilitychange',()=>document.hidden?pause():back());
  addEventListener('focus',back);
  function play(name,type=5,pos=null,volume=1,side=0){
    if(!enabled||away||!mixer||ctx.state==='interrupted')return;
    let pan=side*.075;
    if(pos){
      const {p,yaw}=listener(),x=pos.x-p.x,z=pos.z-p.z,r=Math.hypot(x,z,pos.y-p.y);
      volume/=1+.045*r*r;pan=(x*Math.cos(yaw)-z*Math.sin(yaw))/Math.max(2,r);
    }
    mixer.play(name,materialOf(type),volume,pan,1+side*.032);
  }
  button.onclick=()=>{
    enabled=!enabled;label();
    try{localStorage.setItem(key,enabled?'on':'off')}catch{}
    if(enabled){unlock();play('select')}else{mixer?.mute(true);ctx?.suspend().catch(()=>{})}
  };
  label();
  function update(world,p){
    if(!enabled||away||!ctx||ctx.state!=='running'||ctx.currentTime<nextAir)return;
    nextAir=ctx.currentTime+.5;
    let near=0;
    for(let x=-5;x<=5;x+=2)for(let z=-5;z<=5;z+=2)
      if(p.y>=1&&world.wet(p.x+x,p.z+z)&&!world.get(Math.floor(p.x+x),2,Math.floor(p.z+z)))near=Math.max(near,1-Math.min(1,Math.hypot(x,z)/7));
    mixer.ambience(near);
    if(ctx.currentTime>=nextBird){play('bird');nextBird=ctx.currentTime+14+Math.random()*24}
  }
  return {play,update,get state(){return ctx?.state}};
}