(()=>{
'use strict'
// One vector sheet per colour. Only the sheet position and opacity animate.
function inkSheet(index){
 const [rim,paint,shine,late]=[
  ['#004679','#00bdd0','#94ffff','#4650d9'],
  ['#861055','#ec1884','#ffb5ef','#ff493d'],
  ['#902c07','#ff9400','#ffef54','#e74906']
 ][index]
 const n=v=>Math.round(v*10)/10
 let seed=278+index*61
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const rays=Array.from({length:24},(_,j)=>{
  const long=j%2===0,a=(j+rand()*.47)*Math.PI/12
  return {a,len:(long?41:25)+rand()*10,w:(long?3.8:2.1)+rand()*1.35,
   bend:rand()*10-5,gravity:8+rand()*8,life:.84+rand()*.24}
 })
 const star=(x,y,r)=>'<path transform="translate('+n(x)+' '+n(y)+') scale('+n(r/10)+')" d="M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12" fill="#fffad1" stroke="#e88500" stroke-width="1.5"/>'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">'
 for(let f=0;f<25;f++){
  const t=f/25
  svg+='<g transform="translate('+(80+160*(f%5))+' '+(72+160*Math.floor(f/5))+')">'
  for(const [j,{a,len,w,bend,gravity,life}] of rays.entries()){
   const u=t/life
   if(u>=1)continue
   const size=1-Math.exp(-5.6*(t+.024))
   const dx=len*size*Math.cos(a),dy=len*size*Math.sin(a)
   const point=(s,h=0,lift=0)=>[dx*s-h*Math.sin(a),dy*s-lift+gravity*(.56*size+t*t)*s*s+h*Math.cos(a)].map(n).join(' ')
   const from=Math.min(.94,.02+u**3.2)
   const width=w*Math.min(1,size*2.5)*(1-.54*u)
   const alpha=Math.min(1,(1-u)*6)*(t>.57?.84+.16*Math.cos(j+43*t):1)
   const lift=13*size*(1-from)**2*Math.abs(Math.cos(a)),b=bend*size*(1-from)
   function brush(start,r,color){
    return '<path fill="'+color+'" d="M'+point(start)+' Q'+point(.5+start/2,b+r*.75,lift)+' '+point(1,r)+' Q'+point(1+r*1.82/(size*len),0)+' '+point(1,-r)+' Q'+point(.5+start/2,b-r*.75,lift)+' '+point(start)+'Z"/>'
   }
   svg+='<g opacity="'+n(alpha)+'">'+brush(from,width,rim)+brush(from+.035*(1-from),width*.67,u>.7?late:paint)+brush(Math.min(.98,from+.22*(1-from)),width*.33,shine)
   const [x,y]=point(1).split(' ')
   svg+='<circle cx="'+x+'" cy="'+y+'" r="'+n(width*.35)+'" fill="white"/>'
   if(j%5===0&&f>4&&Math.sin(j+f*.63)>.18)svg+=star(+x,+y,4)
   svg+='</g>'
  }
  if(f<18)svg+=star(0,0,Math.max(4,17*Math.exp(-.12*f)))
  svg+='</g>'
 }
 const img=new Image()
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg+'</svg>')
 return img
}



// Rasterize each sheet once at the display density. Share the result across sizes.
async function cacheInk(img){
 await img.decode()
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=5*Math.min(800,Math.ceil(148*devicePixelRatio))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 const blob=await new Promise(done=>canvas.toBlob(done))
 canvas.width=canvas.height=1
 if(!blob)throw Error('Frame cache unavailable')
 img.src=URL.createObjectURL(blob)
 await img.decode()
}


const ink=[0,1,2].map(inkSheet)
const frames=Array.from({length:26},(_,i)=>({
 transform:'translate3d('+(-20*(i%5))+'%,'+(-20*Math.floor(Math.min(i,24)/5))+'%,0)',easing:'steps(1,end)'
}))
const visible=new Set(),active=new Map()
let timer,delayed,round=0,cursor=0,still=false
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function clear(el){
 const record=active.get(el)
 if(!record)return
 clearTimeout(record.timer)
 record.anim.forEach(a=>a.cancel())
 record.nodes.forEach(n=>n.remove())
 active.delete(el)
}
function play(el,cycle,poster=false){
 clear(el)
 const mini=el.classList.contains('mini'),record={anim:[],nodes:[]}
 active.set(el,record)
 function add(cls,style={}){
  const node=document.createElement('span')
  node.className=cls;Object.assign(node.style,style)
  const target=cls==='flash'?el:el.querySelector('main')
  target.appendChild(node);record.nodes.push(node);return node
 }
 function run(node,keys,delay,duration){
  const a=node.animate(keys,{duration,delay,fill:'both'})
  record.anim.push(a)
 }
 function shot(side,color,delay){
  const fixed=poster

  const radius=1.13*(side===0?1.61:mini?1.02:1.34)*(fixed?1:.94+.14*Math.random())
  const x=.5+side*(mini?.56:.64), y=side===0?-.32:side<0?.045:.01
  const burst=add('burst',{width:radius+'em',height:radius+'em',left:(x-radius/2)+'em',top:(y-radius*(.45))+'em'})
  const img=ink[color].cloneNode();img.alt='';burst.appendChild(img)
  if(poster){
   burst.style.opacity=1;img.style.transform=frames[side<0?9:7].transform;return
  }
  const rise=mini?430:740,life=mini?940:1430
  const trail=add('rocket',{left:(x-.0185)+'em',top:y+'em'})
  const dir=side||1
  run(trail,[
   {transform:'translate('+(side?-.23*dir:.38)+'em,1.14em) rotate('+(side?dir*46:-20)+'deg) scaleY(.15)',opacity:0},
   {transform:'translate('+(side?.34*dir:.23)+'em, .72em) rotate('+(-dir*4)+'deg)',opacity:1,offset:.35},
   {transform:'translate('+dir*.152+'em, .18em) rotate('+(-dir*29)+'deg) scaleY(.88)',opacity:1,offset:.77},
   {transform:'translate(0,0) scaleY(.52)',opacity:1,offset:.98},
   {transform:'scaleY(.1)',opacity:0}],delay,rise)
  run(burst,[{opacity:0},{opacity:1,offset:.012},{opacity:1,offset:.79},{opacity:0}],delay+rise,life)
  run(img,frames,delay+rise,life)
  run(add('flash'),[{opacity:0},{opacity:.94,offset:.1},{opacity:.32,offset:.42},{opacity:0}],delay+rise-26,360)
 }
 const first=poster?0:cycle%2
 shot(-1,first,0)
 shot(1,cycle%4===1?2:1-first,poster?0:mini?410:500)
 if(!mini&&!poster)shot(cycle%3===0?0:cycle%2?1:-1,cycle%3===0?2:1-first,2140)
 if(!poster)record.timer=setTimeout(()=>clear(el),mini?1850:4440)
}
function tick(){
 const minis=[...visible].filter(el=>el.classList.contains('mini'))
 if(round%2===0){
  for(const el of visible)if(el.classList.contains('big'))play(el,round/2)
 }
 if(minis.length){
  play(minis[cursor++%minis.length],round)
  if(minis.length>1){
   const next=minis[cursor++%minis.length]
   delayed=setTimeout(()=>{if(visible.has(next)&&!still&&!document.hidden)play(next,round+1)},320)
  }
 }
 round++;timer=setTimeout(tick,2350)
}

const style=`.spark{position:absolute;width:.17em;height:.17em;background:white;clip-path:polygon(50% 0,60% 39%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)}
.burst,.rocket,.flash{position:absolute;pointer-events:none;opacity:0}
.burst{overflow:hidden;z-index:0}
.burst img{position:absolute;width:500%;left:0;top:0}
.rocket{z-index:0;width:.037em;height:.46em;border-radius:50%;background:linear-gradient(white 3%,#ffbe23 14%,#ee661a 32%,transparent);transform-origin:50% 0}
 .rocket:after{content:"";position:absolute;inset:28% -70% -20%;background:radial-gradient(circle at 6% 18%,#ffd338 3%,transparent 6%),radial-gradient(circle at 76% 49%,#ffae1a 4%,transparent 7%),radial-gradient(circle at 35% 70%,#ff823a 2%,transparent 5%)} .rocket:before{content:"";position:absolute;left:-100%;top:-11%;width:300%;height:.11em;border-radius:50%;background:radial-gradient(white 11%,#fff994 24%,#ff9410 42%,transparent 72%)}
.flash{inset:-47%;background:radial-gradient(circle at 50% 16%,white,transparent 12%),radial-gradient(circle at 19% 49%,#baffff,transparent 14%),radial-gradient(circle at 81% 49%,#baffff,transparent 14%),radial-gradient(circle at 50% 82%,white,transparent 11%),radial-gradient(circle,transparent 35%,#fff199aa 43%,transparent 53%)}
`
const stars=[[.16,-.09],[.81,.85],[-.13,.67],[.49,-.23]].map(([x,y],i)=>
  '<i class="spark" style="left:'+x+'em;top:'+y+'em;transform:scale('+(i===3?.54:.76)+')"></i>').join('')
const gold=new Image()
gold.src='img/look/mini432/rim426.webp'
const hosts=new Map()
let ready=false,enabled=false
const mode=()=>reduce.matches||document.body.classList.contains('lite')||document.documentElement.classList.contains('rm')
// A single clock dispatches a pair of minis per slot and all visible big frames every other slot.
function stop(){
 clearTimeout(timer);clearTimeout(delayed);timer=delayed=null
 for(const el of active.keys())clear(el)
 visible.clear()
 round=cursor=0
}
function schedule(){
 if(!visible.size)stop()
 else if(!still&&!timer)tick()
}
// Intersection controls playback, resize only updates the local em unit.
const io=new IntersectionObserver(entries=>{
 if(!enabled)return
 for(const e of entries){
  const layer=hosts.get(e.target)
  if(!layer)continue
  if(e.isIntersecting){
   visible.add(layer)
   if(still)play(layer,0,true)
   else if(timer&&layer.className==='big')play(layer,round>>1)
  }else{visible.delete(layer);clear(layer)}
 }
 schedule()
})
const size=new ResizeObserver(entries=>{
 for(const e of entries){
  const layer=hosts.get(e.target)
  if(layer)layer.style.fontSize=e.contentRect.width+'px'
 }
})
function sync(){
 const next=ready&&hosts.size>0&&!document.hidden&&!!document.querySelector('#home.on,#login.on')&&!document.querySelector('#viewer.on')
 if(next===enabled&&still===mode())return
 enabled=next;still=mode()
 stop();io.disconnect();size.disconnect()
 for(const [host,layer] of hosts){
  if(host.previousElementSibling)host.previousElementSibling.style.visibility=enabled?'hidden':''
  layer.hidden=!enabled
  if(enabled){io.observe(host);size.observe(host)}
 }
}
const changes=new MutationObserver(sync)
function watch(on){
 if(on){
  for(const node of [document.body,document.documentElement,...document.querySelectorAll('.scr')])
   changes.observe(node,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',sync)
  reduce.addListener(sync)
 }else{
  changes.disconnect()
  document.removeEventListener('visibilitychange',sync)
  reduce.removeListener(sync)
 }
}
window.nyFire426=(host,on)=>{
 if(!on){
  const layer=hosts.get(host)
  if(!layer)return
  io.unobserve(host);size.unobserve(host)
  visible.delete(layer);clear(layer);hosts.delete(host)
  if(!hosts.size){watch(false);enabled=false}
  schedule()
  return
 }
 const img=host.previousElementSibling
 if(!img||!host.isConnected||hosts.has(host))return
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 const big=host.parentElement.matches('#meav,.big,.exhibit')
 root.innerHTML='<style>:host{pointer-events:none;z-index:1}section{position:absolute;inset:0;font-size:0}aside{position:absolute;inset:-.8em;overflow:hidden;mask-image:radial-gradient(circle,transparent .54em,black .55em);-webkit-mask-image:radial-gradient(circle,transparent .54em,black .55em)}.mini aside{inset:-.51em}main{position:absolute;inset:.8em}.mini main{inset:.51em}section>img{position:absolute;width:190%;left:-47.47%;top:-29.2%}'+style+'</style><section hidden class="'+(big?'big':'mini')+'"><aside><main></main></aside></section>'
 const layer=root.lastChild
 const rim=gold.cloneNode()
 if(big){
  const full=new Image()
  full.src='img/ny27/rim426.webp'
  full.decode().then(()=>rim.replaceWith(full)).catch(()=>{})
 }
 layer.append(rim)
 layer.insertAdjacentHTML('beforeend',stars)
 hosts.set(host,layer)
 if(hosts.size===1)watch(true)
 if(enabled){
  img.style.visibility='hidden';layer.hidden=false
  io.observe(host);size.observe(host)
 }else sync()
}
Promise.all([gold.decode(),ink.reduce((p,img)=>p.then(()=>cacheInk(img)),Promise.resolve())])
 .then(()=>{ready=true;sync()}).catch(()=>{ /* Keep the original static image. */ })

})()
