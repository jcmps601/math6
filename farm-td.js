// Logic uses 30 ticks per second. No DOM or wall time inside the simulation.
const slots=[[170,115],[345,88],[470,279],[700,107],[252,350],[170,585],[345,612],[470,421],[700,593],[670,350]]
function road(x,lane){
  const u=Math.max(0,Math.min(1,(x-650)/190))
  const y=(150-44*Math.sin(x/105))*(1-u*u*(3-2*u))
  return 350+(lane?y:-y)
}
function randomFor(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
const range=[232,255,222,0], cost=[36,26,42]
class Round{
  constructor(seed){
    const rand=randomFor(seed)
    this.queue=[]
    // Each pair of packs has a fixed budget and mirrored lane pressure.
    for(let i=0;i<10;i++){
      const lane=rand()<.5?1:0
      const pack=i<2?[0,0,0,0,0,0]:i<5?[0,0,1,0,2,0,0,0]:i<8?[1,0,2,0,0,1,0,2,0,0]:[1,1,0,0,2,2,0,0,0,0,0,0,0,0]
      for(let j=0;j<pack.length;j++){
        const k=j+Math.floor(rand()*(pack.length-j))
        ;[pack[k],pack[j]]=[pack[j],pack[k]]
        this.queue.push({at:1+i*186+j*(i<8?14:10),lane:lane^(j%4===3||j%4===1?1:0),kind:pack[j]})
      }
    }
    this.t=0;this.hp=10;this.sun=0;this.kills=0;this.combos=0;this.next=0
    this.towers=Array(10).fill(null);this.enemies=[];this.shots=[];this.events=[]
    this.streak=0;this.last=-99;this.best=0
  }
  buy(i,kind){
    const a=this.towers[i],price=this.t?cost[a?a.lv:0]:0
    if(a?.lv===3||this.sun<price||(!this.t&&(a||this.towers.filter(Boolean).length>=3)))return false
    this.sun-=price
    if(a)a.lv++
    else this.towers[i]={kind,lv:1,x:slots[i][0],y:slots[i][1],cd:kind===3?110:0}
    return true
  }
  step(){
    if(this.done)return
    const t=++this.t,ev=this.events
    ev.length=0
    if(t%30===0)this.sun+=2
    const q=this.queue[this.next]
    if(q&&q.at===t){
      const max=[52,220,42][q.kind]
      this.enemies.push({...q,id:this.next++,max,hp:max,x:18,y:road(18,q.lane),ice:0,slow:0,frozen:0})
    }
    for(const e of this.enemies){
      if(e.slow<t)e.ice=0
      if(e.frozen<t)e.x+=[3.45,2.25,3.9][e.kind]*(e.slow>=t?.56:1)
      e.y=road(e.x,e.lane)
      if(e.x>=858){e.hp=0;this.hp=Math.max(0,this.hp-(e.kind===1?2:1));ev.push({type:'hurt',e})}
    }
    for(const a of this.towers){
      if(!a||--a.cd>0)continue
      const k=a.kind,l=a.lv-1
      if(k===3){this.sun+=10+5*l;a.cd=130;ev.push({type:'sun',a});continue}
      let target=null
      for(const e of this.enemies){
        if(e.hp<=0||k===1&&e.kind===2||(e.x-a.x)**2+(e.y-a.y)**2>range[k]**2)continue
        if(!target||e.x>target.x)target=e
      }
      if(!target)continue
      a.cd=[11,43,17][k]-l*[2,6,3][k]
      a.fire=t
      const time=[6,14,7][k]
      this.shots.push({a,target,k,time,end:t+time,dmg:[16,49,7][k]*(1+l*.38)})
      ev.push({type:'fire',a})
    }
    for(let j=this.shots.length-1;j>=0;j--){
      const s=this.shots[j]
      if(t<s.end)continue
      this.shots.splice(j,1)
      const {target,k,dmg}=s
      if(k===1)ev.push({type:'boom',e:target})
      for(const e of this.enemies){
        if(e.hp<=0||(k===1?e.kind===2||(e.x-target.x)**2+(e.y-target.y)**2>128**2:e!==target))continue
        if(k===2){
          e.slow=t+55
          if(++e.ice>=2&&e.frozen<t){
            e.frozen=t+34;e.ice=0;ev.push({type:'freeze',e})
          }
        }
        const combo=k===1&&e.frozen>=t
        if(combo){this.combos++;ev.push({type:'combo',e})}
        e.hp-=dmg*(combo?2:k===0&&e.kind===1 ? .14 : 1)
        e.hit=t
        ev.push({type:'hit',e,k})
        if(e.hp<=0){
          this.sun++;this.kills++
          this.streak=t-this.last<34?this.streak+1:1;this.last=t
          this.best=Math.max(this.streak,this.best)
          ev.push({type:'out',e,n:this.streak})
        }
      }
    }
    this.enemies=this.enemies.filter(e=>e.hp>0)
    this.done=!this.hp||this.next===this.queue.length&&!this.enemies.length
  }
}
if(typeof module!=='undefined')module.exports={Round,randomFor}
if(typeof document!=='undefined'){
const $=s=>document.querySelector(s),map=$('#map'),canvas=$('canvas'),ctx=canvas.getContext('2d')
const dock=$('#dock'),panel=$('#panel'),dialog=$('dialog')
const names=['玉米砲','南瓜投石','冰霜藍莓','向日葵'],tips=['快射對空','範圍砸地','減速凍結','生產陽光']
const assets={},motion=matchMedia('(prefers-reduced-motion: reduce)')
for(const id of ['barn','sun','m0','m1','m2',...names.flatMap((_,i)=>[0,1,2].map(j=>'t'+i+j))]){
 const img=assets[id]=new Image()
 img.src='img/td/'+id+'.webp'
}
let game,phase,selected,prize,paused=false,muted=false,ac,lastTime=0,lag=0
let sx,sy,size,fx=[],message='',until=0,damage=0
const tag=(id)=>'<img alt="" src="img/td/'+id+'.webp">'
const icon=(k,l=1)=>tag('t'+k+(l-1))
const label=k=>icon(k)+names[k]+'<small>'+tips[k]+'</small>'
const pads=slots.map(([x,y],i)=>{
 const el=document.createElement('button')
 el.style.left=x/10+'%';el.style.top=y/7+'%'
 el.onclick=()=>choose(selected===i?-1:i)
 $('#pads').append(el)
 return el
})
function resize(){
 const {width:w,height:h}=$('main').getBoundingClientRect()
 const width=Math.min(w*.99,h*1.94,1300),height=Math.min(h*.96,w*1.08,880)
 map.classList.toggle('tall',height>width*.86)
 map.style.width=width+'px';map.style.height=height+'px'
 sx=width/1000;sy=height/700;size=Math.min(sx,sy)*116
 const d=Math.min(devicePixelRatio,2)
 canvas.width=Math.round(width*d);canvas.height=Math.round(height*d)
 ctx.scale(d,d)
 for(const p of pads)p.style.width=p.style.height=Math.max(44,size*.95)+'px'
 draw()
}
new ResizeObserver(resize).observe($('main'))
// Short synthesized sound effects. Each transient has its own volume envelope.
document.addEventListener('click',()=>{
 if(muted||!window.AudioContext)return
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume()
},true)
function tone(from,to,length=.09,wave='sine',vol=.045,delay=0){
 if(muted||!ac||document.hidden)return
 const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+delay
 o.type=wave;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+length)
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+.006)
 gain.gain.exponentialRampToValueAtTime(.0001,t+length)
 o.connect(gain);gain.connect(ac.destination);o.start(t);o.stop(t+length)
}
$('#sound').onclick=()=>{
 muted=!muted
 $('#sound').ariaLabel=muted?'開啟音效':'靜音'
 $('#speaker').setAttribute('d',muted?'M21 12L29 20M29 12L21 20':'M21 11Q26 16 21 21 M25 6Q34 16 25 26')
 if(muted)ac?.suspend()
 else {ac?.resume();tone(440,880)}
}
function btn(where,text,fn,css=''){
 const b=document.createElement('button')
 b.innerHTML=text;b.onclick=fn;b.className=css;where.append(b)
 return b
}
function popup(title,body){
 panel.innerHTML='<h1>'+icon(0)+title+tag('m1')+'</h1>'+body
 if(!dialog.open)dialog.showModal()
}
dialog.oncancel=e=>e.preventDefault()
function reset(){
 game=new Round(crypto.getRandomValues(new Uint32Array(1))[0])
 phase='quiz';selected=-1;prize=null;fx=[];damage=until=0;dock.textContent=''
 hud();draw()
 const questions=(window.M6||[]).filter(q=>q.type==='mc'&&!q.img&&q.opts?.includes(q.a)&&q.exp?.length&&q.opts.length>=3&&q.q.length<110&&q.opts.every(s=>s.length<=6)&&q.exp.join('').length<=60&&!/[圖/]/.test(q.q.replace(/<[^>]*>/g,'')+q.exp.join('')))
 if(!questions.length){prize=0;prepare();return}
 const q=questions[Math.floor(Math.random()*questions.length)]
 popup('守護農場','<small>答對就能挑一座塔！</small><p>'+q.q+'</p><div class="answers"></div>')
 for(const opt of q.opts)btn($('.answers'),opt,()=>{
   if(opt===q.a){
     tone(480,1240,.21)
     popup('答對了！','<p>挑一座塔，另外兩座自由選</p><div class="options"></div>')
     const picks=[0,1,2,3];picks.splice(Math.floor(Math.random()*4),1)
     for(const k of picks)btn($('.options'),label(k),()=>{prize=k;prepare()})
   }else{
     tone(320,180,.18)
     popup('再想想','<p>答案是 <em>'+q.a+'</em></p>'+q.exp.join('<br>'))
     btn(panel,'領取玉米砲',()=>{prize=0;prepare()},'primary')
   }
 })
}
function prepare(){phase='ready';dialog.close();choose(-1);draw()}
function hud(){
 $('#hp').textContent=game.hp
 $('#sun').textContent=game.sun
 $('#bar').style.width=100*game.next/game.queue.length+'%'
 const b=$('#pay')
 if(b){
   const price=Number(b.dataset.cost)
   b.disabled=game.sun<price
   b.textContent=b.disabled?'還差 '+(price-game.sun)+' 陽光':'升級 · '+price
 }
 if(dock.classList.contains('pick'))for(const b of dock.children)b.disabled=phase==='play'&&game.sun<cost[0]
}
function choose(i){
 selected=i
 dock.textContent='';dock.className=''
 const count=game.towers.filter(Boolean).length,ready=phase==='ready'
 if(i>=0)tone(390,590,.055,'sine',.025)
 pads.forEach((p,j)=>{
   const a=game.towers[j]
   p.ariaLabel=(a?names[a.kind]+' '+a.lv+' 級':'空塔位')+' '+(j+1)
   p.disabled=ready&&count===3&&!a
 })
 const a=game.towers[i]
 if(i<0){
   if(ready&&count===3){
     dock.innerHTML='<div>點塔可重選</div>'
     btn(dock,'開始守護',()=>{phase='play';lag=0;choose(-1);tone(200,690,.3)},'primary')
   }else if(ready){
     dock.innerHTML=(count?'<div>還能免費蓋 <em>'+(3-count)+'</em> 座</div>':'<div class="row">'+icon(prize)+'先放'+names[prize]+'</div>')+'<div>點 ＋ 選塔位</div>'
   }else dock.innerHTML='<div>點塔升級<span class="line">蓋塔需 36 陽光</span></div><small id="hint"></small>'
 }else if(a){
   dock.innerHTML='<div class="row">'+icon(a.kind,a.lv)+names[a.kind]+'　'+a.lv+' 級</div>'
   if(ready)btn(dock,'收回',()=>{if(a.gift)prize=a.kind;game.towers[i]=null;choose(-1)})
   else if(a.lv<3){
     const b=btn(dock,'升級 · '+cost[a.lv],()=>place(i,a.kind),'primary')
     b.id='pay';b.dataset.cost=cost[a.lv];b.setAttribute('aria-label','升級需要 '+cost[a.lv]+' 陽光')
   }else dock.insertAdjacentHTML('beforeend','<em>滿級！</em>')
 }else if(ready&&prize!==null){
   dock.innerHTML='<div class="row">'+icon(prize)+names[prize]+'</div>'
   btn(dock,'放在這裡',()=>place(i,prize),'primary')
 }else{
   dock.className='pick'
   for(let k=0;k<4;k++)btn(dock,label(k),()=>place(i,k))
 }
 hud();draw()
}
function place(i,k){
 if(!['ready','play'].includes(phase)||!game.buy(i,k))return
 const a=game.towers[i]
 if(prize!==null){a.gift=true;prize=null}
 tone(160,570,.15,'triangle',.12);tone(540,890,.12,'sine',.05,.07)
 a.built=performance.now()
 burst(a,'#ffe536',10)
 choose(-1)
}
$('#pause').onclick=()=>{
 if(phase!=='ready'&&phase!=='play')return
 paused=true
 popup('休息一下','<p>藍莓凍住怪獸，南瓜砸出雙倍傷害！</p>鐵鍋豬怕南瓜，烏鴉交給玉米砲。')
 btn(panel,'繼續',()=>{paused=false;lastTime=0;dialog.close()},'primary')
}
document.addEventListener('visibilitychange',()=>{
 lastTime=0
 if(document.hidden){ac?.suspend();if(phase==='play'&&!paused)$('#pause').click()}
 else if(!muted)ac?.resume()
})
function finish(){
 phase='end';dock.textContent=''
 const won=game.hp>0
 tone(won?320:280,won?1180:65,.55,'triangle',.13)
 popup(won?'守住了！':'穀倉失守','<p>'+(won?'穀倉還有 '+game.hp+' 點生命':'試試讓南瓜和藍莓一起守路口！')+'</p><div class="stats">'+['打倒怪獸','最高連擊','冰爆組合'].map((s,i)=>'<div><b>'+[game.kills,game.best,game.combos][i]+'</b>'+s+'</div>').join('')+'</div>')
 btn(panel,'再玩一次',reset,'primary')
}
const colors=['#ffda28','#ff8126','#6decff']
function burst(e,color,n){
 if(motion.matches)return
 for(let i=0;i<n;i++){
   const angle=i*6.28/n,r=32+Math.random()*60
   fx.push({x:e.x,y:e.y,t:performance.now(),color:i%3?color:'#fffbd2',dx:Math.cos(angle)*r,dy:Math.sin(angle)*r-64})
 }
}
function notice(s){
 message=s;until=game.t+37
}
function effects(){
 const t=game.t
 for(const {type,e,a,k,n} of game.events){
   switch(type){
    case 'fire':tone([410,190,800][a.kind],[190,80,1200][a.kind],.08,'triangle',.028);break
    case 'sun':burst(a,'#fff65b',10);tone(810,1220,.2);fx.push({x:a.x,y:a.y,t:performance.now(),text:'+'+(10+5*(a.lv-1))});break
    case 'hurt':damage=t+9;tone(165,40,.34,'sawtooth',.065);break
    case 'hit':burst(e,colors[k],4);tone(210,70,.075,'triangle',.065);break
    case 'boom':burst(e,colors[1],14);tone(146,32,.26,'triangle',.23);fx.push({x:e.x,y:e.y,t:performance.now(),ring:true});break
    case 'freeze':tone(1050,1900,.25);tone(1550,2330,.16,'sine',.04,.05);burst(e,colors[2],9);break
    case 'combo':notice('冰爆！傷害 × 2');tone(100,54,.32,'sawtooth',.06);tone(1850,520,.35);burst(e,colors[2],18);break
    case 'out':
      tone(290+Math.min(n,9)*68,820+n*70,.17,'sine',.065)
      fx.push({x:e.x,y:e.y,t:performance.now(),id:'m'+e.kind})
      if(n>=3&&(!message.startsWith('冰爆')||until<t))notice(n+' 連擊！')
   }
 }
 if(t===1488){notice('最後衝刺！');tone(230,520,.48,'triangle',.14)}
 if(game.events.length||t%30===0)hud()
 const hint=$('#hint')
 if(hint)hint.textContent=t<450?'南瓜砸鐵鍋豬，玉米打烏鴉':t<1488?'藍莓凍住後，南瓜傷害加倍！':'盯緊兩條路的交會處！'
}
function ellipse(x,y,w,h,f,b,line=2){
 ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2)
 if(f){ctx.fillStyle=f;ctx.fill()}
 if(b){ctx.strokeStyle=b;ctx.lineWidth=line;ctx.stroke()}
}
function sprite(id,x,y,w,h=w){
 const img=assets[id]
 if(img?.naturalWidth)ctx.drawImage(img,x-w/2,y-h/2,w,h)
}
function words(str,x,y,color){
 ctx.font='900 '+Math.max(15,size*.33)+'px "Microsoft JhengHei", sans-serif'
 ctx.textAlign='center';ctx.lineWidth=4;ctx.lineJoin='round'
 ctx.strokeStyle='#683a21';ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y)
}
function draw(now=performance.now()){
 if(!game||!sx)return
 const t=game.t,m=!motion.matches,S=size
 ctx.clearRect(0,0,sx*1000,sy*700)
 sprite('barn',903*sx,331*sy+(m&&damage>t?Math.sin(t*2)*5:0),S*1.78)
 if(damage>t)words('！',910*sx,270*sy,'#ff6c52')
 for(let i=0;i<slots.length;i++){
   const a=game.towers[i],x=slots[i][0]*sx,y=slots[i][1]*sy,r=S*.39
   if(i===selected){
     const d=a?range[a.kind]:220
     if(d)ellipse(x,y,d*sx,d*sy,'#fff8b323','#fffad688',2)
     ellipse(x,y,r*1.26,r*1.26,'#ffff7788','#fff',3)
   }
   if(!a){
     ellipse(x,y+r*.16,r,r*.83,'#805029')
     ellipse(x,y,r,r*.83,'#ffe697','#96552b',S*.038)
     ellipse(x,y,r*.83,r*.68,i===selected?'#73b841':'#bf854c')
     ctx.beginPath();ctx.lineWidth=r*.27;ctx.lineCap='round';ctx.strokeStyle='#fffbd5'
     ctx.moveTo(x-r*.37,y);ctx.lineTo(x+r*.37,y);ctx.moveTo(x,y-r*.37);ctx.lineTo(x,y+r*.37);ctx.stroke()
   }else{
     const kick=m?Math.max(0,1-(t-(a.fire??-10))/6)*.16:0
     const scale=1+(m?Math.max(0,1-(now-a.built)/280)*.25||0:0)
     ellipse(x,y+r*.62,r*.96,r*.34,'#4c552945')
     sprite('t'+a.kind+(a.lv-1),x,y-r*.18,S*scale*(1+kick),S*scale*(1-kick))
     if(a.lv>1)words(a.lv,x+r*.8,y+r,'#ffed77')
   }
 }
 const bars=[]
 for(const e of game.enemies){
   const fly=e.kind===2,x=e.x*sx,w=S*[.86,1.06,.89][e.kind],ice=e.frozen>=t
   const y=e.y*sy+((e.id>>1)%2?.062:-.062)*w-(fly?S*.17:0)-(m&&!ice?Math.abs(Math.sin(t*.32+e.id))*w*.07:0)
   const hit=m?Math.max(0,1-(t-(e.hit??-9))/6):0
   ellipse(x,e.y*sy+w*.32,w*.32,w*.095,'#7544254d')
   sprite('m'+e.kind,x-w*.13*hit,y+w*.12*hit,w*(1+.26*hit),w*(1-.33*hit))
   if(ice){
     ctx.beginPath()
     for(let i=0;i<6;i++)ctx.lineTo(x+Math.sin(i*Math.PI/3)*w*.53,y+Math.cos(i*Math.PI/3)*w*.49)
     ctx.closePath();ctx.fillStyle='#39d9ff88';ctx.fill();ctx.strokeStyle='#ecffff';ctx.lineWidth=2;ctx.stroke()
     ctx.fillStyle='white';ctx.fillRect(x-w*.3,y-w*.18,w*.08,w*.18)
   }
   if(e.hp<e.max){
     const left=Math.max(1,x-w*.27)
     let top=y-w*.53
     while(bars.some(b=>left<b.right+1&&left+w*.54>b.left-1&&Math.abs(b.top-top)<6))top-=6
     bars.push({left,top,right:left+w*.54,e})
   }
 }
 for(const {left,top,right,e} of bars){
   ctx.fillStyle='#633128';ctx.fillRect(left,top,right-left,5)
   ctx.fillStyle=e.slow>=t?'#74faff':'#aff755';ctx.fillRect(left+1,top+1,(right-left-2)*e.hp/e.max,3)
 }
 for(const {target:e,a,k,end,time} of game.shots){
   const u=1-(end-t)/time
   for(let i=3;i>=0;i--){
     const f=Math.max(0,u-.068*i),x=(a.x+(e.x-a.x)*f)*sx
     const y=(a.y+(e.y-a.y)*f)*sy-S*(k===1?.92:.22)*Math.sin(Math.PI*f)
     const r=S*(k===1?.16:.096)*(1-i*.18)
     if(i){if(m)ellipse(x,y,r,r,colors[k]+'99');continue}
     ellipse(x,y,r,r,colors[k],k===2?'#2868aa':'#a74718',1.5)
     ellipse(x-r*.28,y-r*.34,r*.37,r*.31,'#fffac4')
     if(k===1)ellipse(x,y-r,r*.33,r*.32,'#598139')
   }
 }
 fx=fx.filter(o=>now-o.t<415)
 for(const o of fx){
   const f=Math.max(0,(now-o.t)/415),x=o.x*sx,y=o.y*sy
   ctx.globalAlpha=1-f*f
   if(o.text)words(o.text,x,y-S*(.4+f*.55),'#fff871')
   else if(m){
     if(o.ring)ellipse(x,y,S*f*1.16,S*f*.87,'#ffa43034','#fff8b4',S*.05*(1-f))
     else if(o.id){
       ctx.save();ctx.translate(x+S*f*.5,y-S*Math.sin(f*3.14)*.77);ctx.rotate(f*3)
       sprite(o.id,0,0,S*(1-f),S*(1-f)*(.5+f));ctx.restore()
     }else ellipse(x+o.dx*f*sx,y+(o.dy*f+88*f*f)*sy,S*.05,S*.033,o.color)
   }
   ctx.globalAlpha=1
 }
 if(until>t&&phase==='play')words(message,510*sx,sy*51,'#fff6a0')
}
function frame(now){
 if(!document.hidden&&!paused&&(phase==='play'||phase==='ready')){
   if(phase==='play'){
     lag+=lastTime?Math.min(now-lastTime,250):0
     while(lag>=1000/30&&!game.done){
       game.step();effects();lag-=1000/30
     }
   }
   draw(now)
   if(game.done)finish()
 }
 lastTime=now
 animation=requestAnimationFrame(frame)
}
let animation
function release(){
 if(animation==null)return
 cancelAnimationFrame(animation)
 animation=null
 ac?.close()
}
document.addEventListener('game-release331',release)
window.addEventListener('pagehide',e=>{
 if(!e.persisted)return release()
 lastTime=0
 ac?.suspend?.().catch(()=>{})
})
window.addEventListener('pageshow',e=>{
 if(!e.persisted||animation==null)return
 lastTime=0
 ac?.resume?.().catch(()=>{})
})
reset();resize();animation=requestAnimationFrame(frame)
}
