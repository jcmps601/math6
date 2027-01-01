'use strict'
let s=NW.start(Date.now()>>>0),keys={},touch={},tap={},mode=-1,paused=false,muted=false,ac,mouse,skin=0,active=false
const aside=document.querySelector('aside'),footer=document.querySelector('footer'),builds=[...footer.children]
const paths={
 mute:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 silent:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
 pause:'M7 5h2v14H7z M15 5h2v14h-2z',
 guard:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6z',
 dash:'M2 8h6M1 13h5M8 20l5-7-3-4 5-3 3 5h4M13 13l5 2-1 6M18 3a1 1 0 1 0 .1 0',
 fire:'M12 4a8 8 0 1 0 .01 0M12 1v6m0 10v6M1 12h6m10 0h6M12 11v2',
 heart:'M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
}
const runes=['M12 21V3m-8 9L2 5l7 3m6 0 7-3-2 7M2 5l10 16L22 5','M2 22 21 3h-8m8 0v8M4 8l12 12M1 12l10 10','M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3','M14 2 4 14h7l-1 8 10-13h-7z','M2 3l8 4 4-5 1 7 7 1-5 5 3 7-8-4-7 3 1-7-4-2 5-3z',paths.heart+' M12 9v7m-3-4h6','M3 4l8 8-8 8m9-16 8 8-8 8','M12 2c0 7-9 7-8 13s14 11 16 0l-3-8-2 4z','M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',paths.dash]
function icon(path){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'}
for(let key of ['guard','dash','pause','mute']){
 $(key).setAttribute('aria-label',$(key).textContent);$(key).innerHTML=icon(paths[key])
}
$('hp').innerHTML=icon(paths.heart)+'<div><i><em id="life"></em></i><i><em id="energy"></em></i></div>'
$('clock').insertAdjacentHTML('afterend','<button id="level">普通</button>')
const levels=['普通','困難','惡夢']
$('level').onclick=()=>{tap.difficulty=(s.difficulty+1)%3}
const bestKey='nightwatch-best-v1-'+watchSeat
function finish(){
 try{localStorage.setItem(bestKey,Math.max(Number(localStorage.getItem(bestKey))||0,s.kills))}catch{}
 const won=s.end==='守住了！'
 function restart(level){
 s=NW.start(Date.now()>>>0,level);bank=0;for(let f of pool)f.life=0;mode=-1;active=false;mouse=null
 }
 let buttons=[['再玩一次',()=>restart(s.difficulty)]]
 if(won&&s.difficulty<2)buttons.unshift(['挑戰'+levels[s.difficulty+1]+'夜',()=>restart(s.difficulty+1)])
 const stars=won?1+(s.camp>120)+(s.best>=60):0
 menu(s.end,'<div class="stars">'+icon(paths.star).repeat(stars)+'</div><strong>'+(won?s.best>=100?'百連神射手':'營火守護者':'再戰森林')+'</strong><div class="stats">'+['擊倒','最高連擊','最痛一擊'].map(label=>'<span>'+label+'<b></b></span>').join('')+'</div>'+s.ups.map((n,j)=>n?NW.cards[j].split('｜')[0]+' ×'+n:'').filter(Boolean).join('、'),buttons)
 const panel=aside.firstChild;panel.className='result'
 const numbers=panel.querySelectorAll('b'),startTime=performance.now()
 const counter=setInterval(()=>{
 let progress=Math.min(1,(performance.now()-startTime)/650)
 numbers.forEach((b,j)=>b.textContent=Math.round([s.kills,s.best,s.hit][j]*progress))
 if(progress>=1||!panel.isConnected)clearInterval(counter)
 },30)
}
let lastBeat=0,lastWind=0
function tone(frequency,end,duration,volume,type='sine'){
 let oscillator=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime
 oscillator.type=type;oscillator.frequency.value=frequency;oscillator.frequency.exponentialRampToValueAtTime(end,now+duration)
 gain.gain.value=.0001;gain.gain.linearRampToValueAtTime(volume,now+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
 oscillator.connect(gain);gain.connect(ac.destination);oscillator.start();oscillator.stop(now+duration)
}
const recent={}
function sound(event,combo){
 if(!ac||muted||ac.currentTime-(recent[event]??-1)<.045)return
 recent[event]=ac.currentTime
 const pitch={beam:790,hit:220+Math.min(combo,40)*6,crit:680,pop:165,slam:81,boss:64,guard:410,mine:190,perfect:630,loot:550,dash:310,ouch:101,camp:84,build:155,warn:280,tier:320+combo*4,nova:93,blast:114,zap:880,chip:176}[event]
 if(!pitch)return
 const heavy=['boss','slam','nova','blast'].includes(event)
 const duration=event==='boss'?2.4:heavy?.48:event==='tier'?.7:.16
 tone(pitch*1.64,pitch,.052,.041,'triangle')
 tone(pitch,event==='tier'?pitch*1.52:pitch*.38,duration,heavy?.19:.071,'triangle')
 tone(heavy?95:145,heavy?33:68,duration*.9,heavy?.26:.055)
}
function ambience(){
 if(!ac||muted||!s.wave||!aside.hidden)return
 if(ac.currentTime>lastBeat){
 lastBeat=ac.currentTime+1.12-.155*s.wave;tone(111,40,.31,.096);tone(162,63,.06,.028)
 }
 if(ac.currentTime>lastWind){
 lastWind=ac.currentTime+2.1
 let noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()-.5
 let wind=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
 wind.buffer=noise;filter.frequency.value=490;gain.gain.value=0;gain.gain.linearRampToValueAtTime(.09,ac.currentTime+1);gain.gain.linearRampToValueAtTime(0,ac.currentTime+3)
 wind.connect(filter);filter.connect(gain);gain.connect(ac.destination);wind.start()
 }
}
function reset(){keys={};touch={};tap={};$('stick').firstChild.style.transform=''}
function menu(title,desc,list){
 reset();aside.hidden=false
 aside.innerHTML='<article><h2>'+title+'</h2>'+desc+'</article>'
 for(let [name,fn] of list){
 let b=document.createElement('button');b.innerHTML=name;b.onclick=()=>{aside.hidden=true;fn()};aside.firstChild.append(b)
 }
}
function pause(){
 ac?.suspend()
 if(!aside.hidden)return
 paused=true;menu('暫停守夜','', [['繼續',()=>{paused=false;if(!muted)ac?.resume()}]])
}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
onblur=pause
$('mute').onclick=()=>{muted=!muted;$('mute').innerHTML=icon(muted?paths.silent:paths.mute);if(ac)muted?ac.suspend():ac.resume()}
$('pause').onclick=pause
$('night').onclick=()=>{tap.night=true;mode=-1}
$('skin').onclick=()=>{let c=colors[++skin%4];hero.hood.material.color.set(c);hero.paint.color.set(c);$('skin').style.background='#'+c.toString(16).padStart(6,'0')}
builds.forEach((b,k)=>b.onclick=()=>{mode=mode===k?-1:k;mouse=null})
onkeydown=e=>{
 if(!aside.hidden||e.repeat)return
 active=true;keys[e.code]=1
 if(e.code==='Space'){e.preventDefault();tap.dash=true}
 if(e.code==='KeyE')tap.guard=true
 if(e.code==='Escape')pause()
 if(+e.key>=1&&+e.key<=3)builds[e.key-1].click()
}
onkeyup=e=>delete keys[e.code]
oncontextmenu=e=>e.preventDefault()
onpointerdown=e=>{
 if(!entered||released)return
 if(!ac){let Audio=window.AudioContext||window.webkitAudioContext;if(Audio)ac=new Audio()}
 if(!muted&&ac&&ac.state==='suspended')ac.resume()
 if(!aside.hidden)return
 active=true
 if(e.pointerType==='touch')mouse=null
 let b=e.target.closest('button')||e.target,id=b.id
 if(id==='dash'||id==='guard'){tap[id]=true;return}
 if(!['world','stick','fire'].includes(id))return
 b.setPointerCapture(e.pointerId)
 let r=b.getBoundingClientRect()
 if(id==='world'&&e.pointerType==='mouse')mouse=[e.clientX,e.clientY]
 if(id==='world'&&mode>=0&&!s.wave){mouse=[e.clientX,e.clientY];tap.place=preview();return}
 if(id==='fire'&&mode>=0&&!s.wave){tap.place=preview();return}
 touch[e.pointerId]={id,x:r.left+r.width/2,y:r.top+r.height/2,dx:0,dz:0,r:r.width*.36}
 if(id!=='stick'){tap.fire=true;tap.tap=true}
 drag(e)
}
function drag(e){
 if(e.pointerType==='mouse'&&e.target.id==='world')mouse=[e.clientX,e.clientY]
 let q=touch[e.pointerId];if(!q)return
 let x=e.clientX-q.x,z=e.clientY-q.y,h=Math.max(1,Math.hypot(x,z)/q.r)
 q.dx=x/h;q.dz=z/h
 if(q.id==='stick')$('stick').firstChild.style.transform='translate('+q.dx+'px,'+q.dz+'px)'
}
onpointermove=drag
onpointercancel=onpointerup=e=>{
 if(touch[e.pointerId]?.id==='stick')$('stick').firstChild.style.transform=''
 delete touch[e.pointerId]
}
function preview(){
 if(mode<0||s.wave)return null
 let p=s.p,q=mouse?point(...mouse):{x:p.x+Math.sin(p.a)*2,z:p.z+Math.cos(p.a)*2}
 return {x:Math.round(q.x/2)*2,z:Math.round(q.z/2)*2,k:mode}
}
function input(){
 let i={x:(keys.KeyD||0)-(keys.KeyA||0),z:(keys.KeyS||0)-(keys.KeyW||0),...tap}
 tap={}
 if(mouse){
 let target=point(...mouse)
 i.a=NW.angle(s.p,target)
 }
 for(let q of Object.values(touch)){
 if(q.id==='stick'){i.x=q.dx/q.r;i.z=q.dz/q.r}
 else {i.fire=true;if(q.id==='fire')i.a=Math.hypot(q.dx,q.dz)>14?Math.atan2(q.dx,q.dz):null}
 }
 return i
}
function label(element,value){
 if(element.textContent!==String(value))element.textContent=value
}
let hudTick=-1,hudState=null
function ui(){
 if(s===hudState&&hudTick===s.t&&!s.choice&&!s.end&&s.wave)return
 hudState=s;hudTick=s.t
 let {p,wave:w,time:t}=s,boss=s.m.find(e=>e.k===2)
 label($('camp'),Math.max(0,s.camp));$('bar').style.width=Math.max(0,s.camp/6.1)+'%'
 $('life').style.width=Math.max(0,p.hp)+'%'
 $('energy').style.width=p.energy+'%'
 $('level').hidden=!!w;label($('level'),levels[s.difficulty])
 ambience()
 label($('mat'),'木 '+s.wood+' 石 '+s.rock)
 if(footer.hidden!==!!w)$('mat').hidden=$('night').hidden=footer.hidden=!!w
 let clock=$('clock')
 if(w===4){
 if(!$('royal'))clock.innerHTML='鹿角影王<i><em id="royal"></em></i>'
 $('royal').style.width=(boss?100*boss.hp/boss.max:0)+'%'
 }else label(clock,w?'第 '+w+' 波':'白天 '+Math.ceil((1200-t)/30)+' 秒')
 if(w){if(!$('fire').firstChild?.tagName){$('fire').innerHTML=icon(paths.fire);$('fire').setAttribute('aria-label','射擊')}}
 else $('fire').textContent=mode>=0?'建造':'敲擊'
 builds.forEach((b,j)=>b.classList.toggle('selected',j===mode))
 for(let k of ['dash','guard'])$(k).style.setProperty('--cd',100*p[k==='dash'?'dash':'shield']/(k==='dash'?90:210)+'%')
 $('tip').classList.toggle('boss',!!boss);label($('tip'),p.dead?'復活倒數 '+Math.ceil(p.dead/30):!w?(mode>=0?'移動對準綠格，按建造或點地面。':t<450?'搖桿或 WASD 移動，綠圈時敲擊多拿材料。':t<800?'選下方防禦，對準綠格建造。':'入夜按住射擊，拖曳瞄準。'):w===4?'':s.bonus?'提前清空 · 能量 +18':s.batch<4&&s.next-t<=90?(w===1?'左前、右前':'左右與後方')+'來襲  '+Math.ceil((s.next-t)/30):t<200&&w===1?'按住射擊，拖曳瞄準。':'')
 label($('chain'),s.combo>1?(s.combo>=100?'震天 ':s.combo>=60?'狂潮 ':s.combo>=30?'破陣 ':s.combo>=10?'疾風 ':'')+s.combo+' 連擊':'')
 hud.style.boxShadow=p.hp<30?'inset 0 0 55px #ff653daa':''
 if(!aside.hidden)return
 if(s.choice){
 menu('第 '+w+' 波守住了','<p>選擇一項強化</p>',s.choice.map(k=>{
 let [name,desc]=NW.cards[k].split('｜')
 return [icon(runes[k])+name+'<small>等級 '+(s.ups[k]+1)+'</small><small>'+desc+'</small>',()=>NW.step(s,{pick:k})]
 }))
 aside.firstChild.className='deck'
 }
 if(s.end){$('tip').textContent='';finish()}
}
let last=performance.now(),bank=0,slow=0
function frame(now){
 if(released)return
 let dt=Math.min(120,now-last);last=now
 if(!document.hidden&&!paused&&!s.end&&!s.choice){
 if(dt>23)slow++;else slow=Math.max(0,slow-1)
 if(slow>45&&quality>.56){quality*=.8;size();slow=0}
 if(active)bank+=dt
 if(freeze){bank-=Math.min(freeze,dt);freeze=0}
 let walk=!!(keys.KeyA||keys.KeyD||keys.KeyW||keys.KeyS||Object.values(touch).some(q=>q.id==='stick'))
 while(bank>=1000/30&&!s.choice&&!s.end){
 let i=input();walk=!!(i.x||i.z);NW.step(s,i);effects(s);bank-=1000/30
 }
 paint(s,preview(),walk,Math.max(0,bank*.03));ui()
 }
 animationId=requestAnimationFrame(frame)
}
let entered=false,released=false,animationId=0
function release(){
 if(released)return
 released=true;paused=true;cancelAnimationFrame(animationId);reset()
 if(ac&&ac.state!=='closed')ac.close()
 scene.traverse(object=>{
   object.geometry?.dispose()
   object.material?.map?.dispose()
   object.material?.dispose()
   if(object.isInstancedMesh)object.dispose()
 })
 renderer.dispose();renderer.forceContextLoss()
}
document.addEventListener('game-release331',release)
window.addEventListener('pagehide',release)
let best=0
try{
 best=Number(localStorage.getItem(bestKey))||0
 const dyes=JSON.parse(localStorage.getItem('island-fitting-v1-'+watchSeat+'-colors'))
 const fabric=[null,0xf44352,0xff8a27,0xffce38,0x7ebc35,0x15b793,0x37ceee,0x3475e0,0x8352d8,0xf665ad,0x915634,0xfffaf0,0x273450]
 if(dyes){
 hero.hood.material.color.set(fabric[dyes[0]]||colors[0])
 hero.paint.color.set(fabric[dyes[1]]||colors[0])
 }
}catch{}
paused=true
document.querySelector('main').hidden=true
paint(s,null,false)
aside.hidden=false
aside.innerHTML='<article class="intro"><img src="img/ui/nightwatch.webp" alt=""><small>營火森林　／　試玩</small><h2>方塊守夜</h2><div id="modes"></div><p>搖桿或 WASD 移動，敲樹採石蓋防線。<br>按住射擊自動鎖敵，拖曳或滑鼠瞄準。<br>用護盾（E）和衝刺（空白鍵）守住營火。</p><small>本機最高擊倒　'+best+'</small><button id="begin">開始守夜</button></article>'
levels.forEach((name,index)=>{
 const button=document.createElement('button');button.textContent=name
 button.onclick=()=>{s.difficulty=index;for(const option of $('modes').children)option.classList.toggle('selected',option===button)}
 $('modes').append(button)
})
$('modes').firstChild.click()
$('begin').onclick=()=>{
 entered=true;active=true;paused=false;aside.hidden=true;aside.replaceChildren()
 document.querySelector('main').hidden=false
 const Audio=window.AudioContext||window.webkitAudioContext
 if(Audio){ac=new Audio();ac.resume()}
 last=performance.now();ui();animationId=requestAnimationFrame(frame)
}
