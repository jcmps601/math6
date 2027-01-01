'use strict';
function createControls(){
  const key='island-trial401-controls-v1';
  const $=id=>document.getElementById(id);
  const modeIds=[...$('modes').querySelectorAll('button[id]')].map(b=>b.id);
  const ids=['stick','jump',...modeIds,'dock','perspective','collapse','descend'];
  const names={stick:'搖桿',jump:'跳',dock:'攜帶列與背包',perspective:'視角',collapse:'收合工具列'};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const valid=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
  const empty=()=>({portrait:null,landscape:null});
  const defaults=()=>({preset:'normal',speed:100,items:Object.fromEntries(ids.map(id=>[id,{scale:100,alpha:100,x:null,y:null}]))});
  function validate(v){
    if(v===null)return true;
    return v&&['normal','mirror','larger'].includes(v.preset)&&valid(v.speed,50,180)&&v.items&&ids.every(id=>{
      const c=v.items[id];
      return c&&valid(c.scale,75,160)&&valid(c.alpha,35,100)&&
        (c.x===null&&c.y===null||valid(c.x,0,1)&&valid(c.y,0,1));
    });
  }
  function load(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      for(const v of [data?.portrait,data?.landscape])if(v?.items){
        for(const id of ['hand','perspective','collapse','descend'])if(!v.items[id])v.items[id]=defaults().items[id]
      }
      if(data&&validate(data.portrait)&&validate(data.landscape))return data;
      if(data!==null)localStorage.removeItem(key);
    }catch{try{localStorage.removeItem(key)}catch{}}
    return empty();
  }
  let saved=load(),draft=null,orientation,area,base,rects={},active='stick',grab=null;
  const handles={};
  const current=()=> (draft||saved)[orientation];
  const label=id=>names[id]||$(id).textContent.trim();
  const sliders=[$('scaleBtn'),$('alphaBtn'),$('sense')];
  const intersects=(a,b)=>a.x<b.x+b.w-.1&&b.x<a.x+a.w-.1&&a.y<b.y+b.h-.1&&b.y<a.y+a.h-.1;
  function measure(){
    document.body.classList.remove('placed');document.body.classList.add('measuring');
    const header=document.querySelector('header').getBoundingClientRect();
    const bottom=parseFloat(getComputedStyle($('dock')).bottom);
    area={x:Math.ceil(header.left),y:Math.ceil(header.bottom)+10,
      w:Math.floor(header.width),h:Math.floor(innerHeight-bottom-Math.ceil(header.bottom)-10)};
    base={};
    for(const id of ids){
      const r=$(id).getBoundingClientRect();
      base[id]=id==='descend'?{w:64,h:64,x:base.jump.x,y:base.jump.y-74}:{x:r.left,y:r.top,w:r.width,h:r.height};
    }
    document.body.classList.remove('measuring');
  }
  function sizes(id,scale){
    const b=base[id],s=scale/100;
    const r={w:clamp(Math.round(b.w*s),44,area.w),h:clamp(Math.round(b.h*s),44,area.h)};
    if(id==='dock'){
      const cols=base.dock.h>=94?5:10
      r.w=Math.max(r.w,cols*46+52)
      r.h=Math.max(r.h,cols===5?94:48)
      r.pic=Math.min(46,Math.floor((r.w-54)/cols)-8,Math.floor((r.h-4)*cols/10)-6)
    }
    return r;
  }
  function arrange(profile){
    const out={};
    const large=profile.preset==='larger',mirror=profile.preset==='mirror';
    for(const id of ids){
      const item=profile.items[id],r=out[id]=sizes(id,item.scale),b=base[id];
      r.x=b.x+(b.w-r.w)/2;r.y=b.y+b.h-r.h;
      if(mirror)r.x=innerWidth-r.x-r.w;
      if(id==='dock'&&innerWidth>=660)r.x=(innerWidth-r.w)/2;
    }
    const row=modeIds.reduce((n,id)=>n+out[id].w+5,-5);
    if(large){
      const short=area.h<360;
      let left=area.x+(area.w-row)/2;
      const rowHeight=Math.max(...modeIds.map(id=>out[id].h));
      const top=short?area.y+4:out.dock.y-rowHeight-13;
      for(const id of modeIds){
        const r=out[id];r.x=left;r.y=top;left+=r.w+5;
      }
      for(const id of ['stick','jump']){
        const r=out[id];r.x=area.x+(id==='stick'?0:area.w-r.w);
        r.y=(short?out.dock.y:top)-r.h-14;
      }
    }
    for(const id of ids){
      const c=profile.items[id],r=out[id];
      if(id==='descend'&&c.x===null){
        r.x=out.jump.x+(out.jump.w-r.w)/2;r.y=out.jump.y-r.h-10;
      }
      // Fractions of available travel keep edge-aligned controls on the edge.
      if(c.x!==null){
        r.x=area.x+c.x*(area.w-r.w);r.y=area.y+c.y*(area.h-r.h);
      }
      r.x=clamp(Math.round(r.x),area.x,area.x+area.w-r.w);
      r.y=clamp(Math.round(r.y),area.y,area.y+area.h-r.h);
    }
    return out;
  }
  function conflicts(){
    const bad=new Set();
    ids.forEach((a,i)=>ids.slice(i+1).forEach(b=>{
      if(intersects(rects[a],rects[b])){bad.add(a);bad.add(b)}
    }));
    if(draft){
      for(const id of ids)handles[id].classList.toggle('conflict',bad.has(id));
      $('collision').textContent=bad.size?'紅框重疊了，請移開再完成':'';
      $('finish').disabled=!!bad.size;
    }
    return bad.size;
  }
  function paint(id){
    const r=rects[id],c=(current()||defaults()).items[id],s=c.scale/100;
    const el=$(id),style=el.style;
    const font=clamp(Math.floor((id==='jump'?21:17)*s),14,Math.min(26,Math.floor(r.w/2.6)));
    const icon=clamp(r.w-font-7,16,Math.round(24*s));
    for(const [k,n] of Object.entries({...r,font,icon}))style.setProperty('--'+k,n+'px');
    style.setProperty('--alpha',c.alpha/100);
    if(draft)Object.assign(handles[id].style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
  }
  // For a narrower window, search the edges of already placed controls
  // before falling back to the standard layout. Never rewrite saved anchors.
  function fitWindow(onlyDown=false){
    const placed=[{x:area.x,y:area.y,w:Math.min(250,area.w-64),h:48}];
    const order=ids.slice(0,-1).sort((a,b)=>rects[b].w*rects[b].h-rects[a].w*rects[a].h);
    order.push('descend');
    for(const id of order){
      const r=rects[id];
      if((!onlyDown||id==="descend")&&placed.some(p=>intersects(p,r))){
        const xs=[r.x,area.x,area.x+area.w-r.w],ys=[r.y,area.y,area.y+area.h-r.h];
        for(const p of placed){
          xs.push(p.x+p.w+4,p.x-r.w-4);
          ys.push(p.y+p.h+4,p.y-r.h-4);
        }
        let best=Infinity,spot;
        for(const x of xs)for(const y of ys){
          if(x<area.x||x+r.w>area.x+area.w||y<area.y||y+r.h>area.y+area.h)continue;
          const d=(x-r.x)**2+(y-r.y)**2;
          if(d<best&&!placed.some(p=>intersects(p,{...r,x,y}))){best=d;spot={x,y}}
        }
        if(!spot)return false;
        Object.assign(r,spot);
      }
      placed.push(r);
    }
    return true;
  }
  function standard(){
    document.body.classList.remove('placed');
    for(const id of ids)if(id!=='descend')rects[id]={...base[id]};
    if(!fitWindow(true)){
      rects.descend={...base.descend,w:44,h:44};
      fitWindow(true);
    }
    paint('descend');
  }
  function render(){
    const profile=current()||defaults();
    rects=arrange(profile);
    if(!draft&&profile.preset==='normal'&&ids.slice(0,-1).every(id=>{
      const c=profile.items[id];return c.x===null&&c.scale===100&&c.alpha===100;
    })){
      return standard();
    }
    if(!draft&&!fitWindow()){
      // A valid layout may no longer fit a smaller split-screen window.
      // Keep the saved coordinates for when the original window returns.
      return standard();
    }
    document.body.classList.add('placed');ids.forEach(paint);
  }
  function select(id){
    active=id;$('which').value=id;
    for(const k of ids)handles[k].classList.toggle('chosen',id===k);
    $('tune').textContent='調整'+label(id);
    const c=current().items[id];
    [c.scale,c.alpha,current().speed].forEach((v,i)=>{
      sliders[i].value=v;sliders[i].nextElementSibling.value=v+'%';
    });
  }
  function positionTools(){
    const r=rects[active],right=area.w>=680&&r.x+r.w/2<innerWidth/2;
    $('tools').classList.toggle('rightSide',right);
    $('tools').classList.toggle('low',area.w<680&&area.h>=490&&r.y+r.h/2<innerHeight/2);
  }
  function fold(hide){
    if(!hide)positionTools();
    $('tools').hidden=hide;$('tune').setAttribute('aria-expanded',!hide);
  }
  function resize(){
    grab=null;
    orientation=innerWidth>innerHeight?'landscape':'portrait';
    if(draft&&!draft[orientation])draft[orientation]=defaults();
    measure();render();if(draft){select(active);positionTools()}
  }
  function open(){
    const hide=!room.flightSupported();
    handles.descend.hidden=hide;
    $('which').querySelector('[value="descend"]').hidden=hide;
    $('descend').hidden=hide;
    clearInput();draft=JSON.parse(JSON.stringify(saved));
    $('adjust').hidden=false;document.body.classList.add('arranging');
    resize();
    if(conflicts()){
      if(!fitWindow()){draft[orientation]=defaults();render()}
      else{ids.forEach(paint);conflicts()}
    }
    select('stick');fold(false);$('tune').focus();
  }
  function exit(commit,forced=false){
    if(!draft)return;
    if(commit){
      if(conflicts())return;
      saved=draft;
      try{localStorage.setItem(key,JSON.stringify(saved))}
      catch{say('這次調整只會保留到關閉網頁。')}
    }
    $('descend').hidden=false;draft=null;grab=null;$('adjust').hidden=true;document.body.classList.remove('arranging');
    resize();clearInput();if(!forced)closePanel();dirty=true;
  }
  function place(id,x,y){
    const r=rects[id],c=current().items[id];
    const w=area.w-r.w,h=area.h-r.h;
    c.x=w?clamp((x-area.x)/w,0,1):.5;
    c.y=h?clamp((y-area.y)/h,0,1):.5;
    r.x=area.x+Math.round(c.x*w);r.y=area.y+Math.round(c.y*h);
    paint(id);conflicts();
  }
  for(const id of ids){
    $(id).dataset.layout=id;
    $('which').add(new Option(label(id),id));
    const h=handles[id]=document.createElement('div');h.dataset.for=id;
    $('handles').append(h);
    h.onpointerdown=e=>{
      if(grab||e.button!==0)return;
      select(id);fold(true);h.setPointerCapture(e.pointerId);
      grab={id:e.pointerId,x:e.clientX-rects[id].x,y:e.clientY-rects[id].y};
    };
    h.onpointermove=e=>{
      if(grab?.id===e.pointerId)place(id,e.clientX-grab.x,e.clientY-grab.y);
    };
    h.onpointerup=h.onpointercancel=h.onlostpointercapture=e=>{
      if(grab?.id===e.pointerId)grab=null;
    };
  }
  $('which').onchange=()=>{select($('which').value);positionTools()};
  // After a drag a browser may suppress its next synthetic click. Handle
  // complete touch taps directly, leaving keyboard and mouse clicks native.
  function toolbar(id,action){
    const b=$(id);
    // Leave the button in place until the browser dispatches click so the
    // tap cannot reach the game underneath. Fall back if click is suppressed.
    let finger=null,timer;
    b.onpointerdown=e=>{finger=e.pointerType==='touch'?e.pointerId:null};
    b.onpointercancel=()=>{finger=null};
    b.onpointerup=e=>{
      if(e.pointerId!==finger)return;
      finger=null;
      const r=b.getBoundingClientRect();
      if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom&&!b.disabled){
        timer=setTimeout(()=>{if(draft&&!b.disabled)action()},90);
      }
    };
    b.onclick=()=>{clearTimeout(timer);if(draft)action()};
  }
  toolbar('tune',()=>fold(!$('tools').hidden));
  $('fold').onclick=()=>fold(true);
  $('handles').onclick=e=>{if(e.target===$('handles'))fold(true)};
  for(const input of sliders)input.oninput=()=>{
    const c=current().items[active],old=rects[active];
    if(input===$('sense'))current().speed=+input.value;
    else if(input===$('alphaBtn'))c.alpha=+input.value;
    else{
      c.scale=+input.value;
      const r=rects[active]=sizes(active,c.scale);
      place(active,old.x+(old.w-r.w)/2,old.y+(old.h-r.h)/2);
    }
    paint(active);select(active);
  };
  function preset(name){
    const p=defaults();p.preset=name;p.speed=current().speed;
    if(name==='larger'){
      for(const id of ids)p.items[id].scale=modeIds.includes(id)?
        clamp(Math.floor((area.w-5*(modeIds.length-1))/modeIds.length/base[id].w*100),75,130):130;
    }
    draft[orientation]=p;render();if(conflicts()&&fitWindow()){ids.forEach(paint);conflicts()}select(active);fold(true);
  }
  for(const name of ['normal','mirror','larger'])$(name).onclick=()=>preset(name);
  $('restore').onclick=()=>{draft=empty();resize();select('stick');fold(true)};
  toolbar('discard',()=>exit(false));toolbar('finish',()=>exit(true));
  addEventListener('keydown',e=>{if(draft&&e.key==='Escape')exit(false)});
  return {open,resize,cancel:()=>exit(false,true),get editing(){return !!draft},get sensitivity(){return (current()?.speed??100)/100}};
}