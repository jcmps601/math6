'use strict';
function takeIslandHash(){
  const hash=location.hash
  if(hash)history.replaceState(history.state,'',location.href.split('#')[0])
  return hash
}
let initialIslandHash=takeIslandHash()
// The single-player world stays in memory while the room is open.
function islandRoom(){
  const names=['星星貓','小海豹','草莓兔','薄荷熊','月亮狐','布丁狗','小飛魚','彩虹鹿','橘子鴨','雲朵羊','小企鵝','泡泡龍']
  const hostPattern=/^[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/
  const passPattern=/^[\w-]{8,64}$/
  const roomPattern=/^(?:[NS][A-HJ-NP-Z2-9]{9}|[1-9]\d{3})$/
  const invalid='邀請連結有地方不對，請老師再給你一次完整的連結。'
  function parse(value){
    const [server,pass,room,...extra]=value.split('~')
    if(!hostPattern.test(server))return
    if(!passPattern.test(pass||'')||extra.length)return
    if(room!==undefined&&!roomPattern.test(room))return
    return {server,pass,room}
  }
  const badge=$('roomStatus'),friends=new Map(),owners=new Map()
  const busy='小島暫時連不上，請檢查網路。可以先自己玩，晚點再試。'
  const denied='只能拆自己蓋的。島主可以開放夥伴互相拆。'
  const errors={4001:'通行碼不對，請再試一次。',4004:'可能打錯房號，或島主沒有開放參觀。',4006:'這間已經有六個人了。',4007:'這台裝置在另一頁進房了。',4029:'動作太快了，稍等幾秒會自動重連。'}
  function load(k){try{return localStorage.getItem('island-room-'+k)||''}catch{return ''}}
  function keep(k,v){try{localStorage.setItem('island-room-'+k,v)}catch{say('這台裝置無法記住房間設定。')}}
  let invite=parse(load('invite')),code=invite?.room||'',askPass=false
  let name=+load('name')||0,hue=+load('color')||0
  function remember(){
    keep('invite',[invite.server,invite.pass,...(code?[code]:[])].join('~'))
  }
  function accept(hash){
    const next=hash.startsWith('#join=')&&parse(hash.slice(6))
    if(!next)return false
    if(controls.editing)$('discard').click()
    if(solo||socket||probes.size)leave()
    else round++
    invite=next;code=next.room||'';askPass=false
    remember()
    return true
  }
  if(!names[name])name=0
  if(!colors[hue])hue=0
  let solo=null,socket=null,start=null,ready=false,me,host,count,shared,seq,num=0,quality='普通',retry,attempt=0,watch,round=0
  const limit=256,full='網路還在追趕，修改已排滿。等一下就能繼續蓋了。'
  let pumpTimer,nextSend=0,connectedAt=0,offlineUntil=0
  let pending=[],lastPose='',sent=0,lastPing=0,lastReply=0,lastSound=0
  const cell=e=>world.index(e.x,e.y,e.z),read=e=>world.read(e.x,e.y,e.z)
  // Ownership distinguishes a replaced stone even when it matches the base byte.
  const covered=new Set()
  world.visibleOre=(x,y,z)=>{
    if(!modernItems||y>-6||world.raw(x,y,z)!==3)return 0
    const e={x,y,z},ore=world.ore(e)
    return ore&&world.native(e)&&!covered.has(cell(e))?ore:0
  }
  function paintEdit(e,players,owned){
    if(e.y>-6||e.type!==3&&world.get(e.x,e.y,e.z)!==3)return world.applyEdit(e,players,false)
    const i=cell(e),was=covered.has(i)
    if(owned&&e.type===3)covered.add(i);else covered.delete(i)
    if(world.applyEdit(e,players,false))return true
    if(was)covered.add(i);else covered.delete(i)
    return false
  }
  const probes=new Set()
  const embedded=parent!==window
  let key=''
  if(!embedded&&!initialIslandHash.startsWith('#join=')){
    try{key=sessionStorage.getItem('isleTeacher')||''}catch{}
    if(initialIslandHash.startsWith('#teacher=')){
      key=initialIslandHash.slice(9)
      try{sessionStorage.setItem('isleTeacher',key)}catch{}
    }
  }
  let visitor=false,roster=[],renewed=false
  function permission(value){
    visitor=!!value;dirty=true;document.body.classList.toggle('visiting',visitor);status()
  }
  const school=(embedded||key)?classIsland({occupants:()=>roster,key,send,probe,enter:id=>{code=id;connect(id)},exit:silent=>leave(silent),
    live:()=>!!solo&&ready,waiting:()=>pending.length,refresh:status,backRoom:panelRoom}):null
  let badLink=!school&&initialIslandHash&&!accept(initialIslandHash)
  initialIslandHash=''
  addEventListener('hashchange',()=>{
    if(!embedded&&/^#(teacher|join)=/.test(location.hash)){location.reload();return}
    if(school){takeIslandHash();return}
    const hash=takeIslandHash()
    if(!hash)return
    if(!accept(hash)){
      if(overlay.hidden||controls.editing)return say(invalid,5000)
      if(!$('message').textContent.includes(invalid))$('message').prepend(invalid)
      return
    }
    badLink=false
    lobby()
  })
  function title(){
    if(school)return school.list()
    panel('601 方塊島',badLink?invalid:'自己蓋一座島，或和同學一起蓋！',[
      ['自己玩',()=>{wardrobe.load('solo');if(world.legacySave)save();first?guide():closePanel()},'primary'],['一起玩',()=>lobby()]])
  }
  function lobby(note=''){
    if(school)return school.list()
    if(!invite)return panel('一起玩','請從學習平台進入，和同學一起玩。',[['返回',title]])
    if(note===errors[4001])askPass=true
    panel('一起玩',note||'先選名字。進房後點笑臉可以試穿。',[
      ['返回',title],['開房',()=>join(true)],['進房',()=>join(false),'primary']])
    const area=document.createElement('div')
    area.className='roomForm';$('message').append(area)
    function field(label,options,index){
      const el=document.createElement(options?'select':'input')
      el.setAttribute('aria-label',label)
      const l=document.createElement('label');l.textContent=label;l.append(el);area.append(l)
      if(options){options.forEach(t=>el.add(new Option(t)));el.selectedIndex=index}
      return el
    }
    const who=field('名字',names,name)
    const pw=askPass||!invite?field('通行碼'):null,room=field('房號')
    if(pw){pw.type='password';pw.autocomplete='off';pw.maxLength=64}
    room.inputMode='numeric';room.value=start?.number||(/^[1-9]\d{3}$/.test(code)?code:'');room.placeholder='開房不用填';room.maxLength=10;room.autocomplete='off'
    async function join(create){
      if(!area.isConnected)return
      const pass=pw?pw.value.trim():invite.pass
      name=who.selectedIndex
      if(!create)code=room.value.trim().toUpperCase()
      if(!passPattern.test(pass))return lobby(errors[4001])
      if(!create&&!roomPattern.test(code))return lobby(errors[4004])
      if(pw)invite={server:invite.server,pass}
      const current=++round
      probeError=0
      panel('一起玩',create?'正在找比較快的路…':'正在進房…',[['取消',leave]])
      if(!create)return connect(code)
      const values=await Promise.all(['N','S'].map(async region=>{
        const times=[]
        for(let i=0;i<3&&current===round;i++)times.push(await probe(region))
        return times.sort((a,b)=>a-b)[1]
      }))
      if(current!==round)return
      if(!Number.isFinite(Math.min(...values)))return lobby(errors[probeError]||busy)
      connect('new/'+(values[0]<=values[1]?'N':'S'))
    }
  }
  function open(path){
    if(school)return school.open(path,hue)
    const {server,pass}=invite
    const base='wss://'+server
    const key='key-'+server
    let token=invite.token||load(key)
    if(!/^[a-f0-9]{48}$/.test(token)){
      token=Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('')
      invite.token=token;keep(key,token)
    }
    return new WebSocket(base+'/'+path+'?format=4&items=410&flow=411&looks=412&titles=414&fish=416&pets=418&night=422&g=431&hover=1',['island','p'+pass,'t'+token,'n'+name.toString(16),'c'+hue])
  }
  let probeError
  function probe(region){
    return new Promise(resolve=>{
      const t=performance.now(),s=open('ping/'+region),timer=setTimeout(()=>{resolve(Infinity);s.close()},4000)
      probes.add(s)
      s.onmessage=e=>{resolve(e.data==='ready'?performance.now()-t:Infinity);s.close()}
      s.onclose=e=>{
        clearTimeout(timer)
        if(probes.delete(s)&&(!probeError||e.code===4001))probeError=e.code
        resolve(Infinity)
      }
    })
  }
  function status(){
    badge.hidden=!solo
    if(solo&&school){badge.textContent=(visitor?'參觀中':school.teacher()?'老師':host===me?'島主':'夥伴')+'　'+count+'／6 人　'+(ready?'小島選單'+school.clock():'重連中');return}
    if(solo)badge.textContent=(start?.number||'房間')+' · '+count+'人 · '+(ready?quality+' · '+(shared?'互相拆':'只拆自己的'):'連線中，保留作品…')
  }
  function panelRoom(){
    if(school&&!ready)return panel('正在重連','請稍等，正在找回小島。',[['離開小島',school.leave],['返回',closePanel]])
    if(school)return school.roomMenu(code,host===me&&!school.teacher(),roster,visitor,start?.number)
    panel((start?.number||'房間')+' · '+count+' 人',(host===me?'你是房主。':'')+(shared?'現在大家可以互相拆。':'只能拆自己的，原來的地形都可以挖。')+' ',[
      ...((host===me&&ready)?[[shared?'關掉互相拆':'打開互相拆',()=>{request('rule',!shared);closePanel()}]]:[]),
      ['邀請同學',()=>{
        panel('邀請同學','請同學先用老師的邀請連結開啟小島，再選「一起玩」，輸入這個房號。',[['返回',panelRoom],['繼續蓋',closePanel,'primary']])
        const number=document.createElement('strong')
        number.className='roomNumber';number.textContent=start?.number||'房號準備中';$('message').prepend(number)
      }],
      ['離開房間',leave,'danger'],['繼續蓋',closePanel,'primary']])
  }
  badge.onclick=panelRoom
  function landNow(){
    if(!flying&&!gliding)return
    if(ready&&start?.flight!==undefined){
      // Use the same departure point on both ends, even between pose ticks.
      if(start.overWater&&room.canFly()&&world.overWater(p.x,p.y,p.z))position(poseNow())
      send(['land'])
    }
    relocate(world.landing(p.x,p.y,p.z))
    // A delayed edit must not replay an airborne pose after landing.
    for(const q of pending)if(!q.sent&&q.pose[9]>1)q.pose=poseNow()
  }
  function leave(silent=false){
    landNow()
    world.localPlay=true;islandNight.local();collection.reset();buckets=true;modernItems=true;climbing=false;resting=null;unlocked.clear()
    controls.cancel();wardrobe.clear();school?.reset();permission(false);renewed=false
    if(pending.length)say('有修改還沒確認存好，請回島檢查。',6000)
    for(const s of probes)s.close()
    probes.clear()
    round++;clearTimeout(retry);clearTimeout(watch);clearTimeout(pumpTimer);offlineUntil=0;nextSend=0
    const s=socket;socket=null;s?.close()
    if(solo){
      loadBelt("solo")
      world.unpack(solo.data);world.history.push(...solo.history);color=solo.color;first=solo.first
      terrain.all();relocate(solo.point);suit();dirty=true
    }
    start=null;attempt=0;quality='普通'
    placement.cancelFade();solo=null;crowded.hidden=true;ready=false;pending=[];owners.clear();clearFriends();status();if(silent!==true)title()
  }
  function connect(path){
    if(document.hidden&&solo){retry=setTimeout(()=>connect(path),4000);return}
    const s=socket=open(path)
    s.binaryType='arraybuffer'
    const timeout=setTimeout(()=>{if(socket===s&&!ready)disconnect(1011)},9000)
    async function disconnect(k){
      clearTimeout(timeout)
      if(socket!==s)return
      if(ready&&performance.now()-connectedAt>30000)attempt=0
      landNow()
      if(ready)offlineUntil=performance.now()+20000
      socket=null;ready=false;clearTimeout(watch);clearTimeout(pumpTimer);s.close()
      controls.cancel();school?.pause()
      if(k===4023){leave(true);return panel('請更新方塊島','請重新整理，更新後再進島。',[['返回',title]])}
      if(school&&k===4022){leave(true);return school.list('島主關閉了參觀')}
      if(school&&k===4001&&!renewed){
        renewed=true
        const v=round
        try{await school.login(true);if(v===round)connect(path);return}catch(e){if(v!==round)return;k=e}
      }
      if(school&&(k===1006||k===1011)&&(!solo||attempt>0)){
        const v=round
        if(await school.unavailable?.())k=503
        if(v!==round||socket)return
      }
      if(school&&(!solo||[503,4001,4003,4004,4006,4007,4008,4011,4012,4013,4018,4019].includes(k))){
        const note=pending.length?'有修改還沒確認存好，請回島檢查。':''
        const ticket=school.ticketNote?.()
        leave(true);return school.fail(k,note,ticket)
      }
      if(!solo)return lobby(errors[k]||busy)
      status()
      if([4001,4004,4007].includes(k)){leave();return lobby(errors[k])}
      say(errors[k]||'連線中斷，請檢查網路。正在找回小島。',6000)
      retry=setTimeout(()=>connect(code),Math.min(30000,(k===4029?3000:1000)*2**Math.min(5,attempt++)) + Math.random()*500)
    }
    s.onclose=e=>disconnect(e.code)
    s.onmessage=e=>{
      if(socket!==s)return
      lastReply=performance.now()
      if(typeof e.data!=='string'){
        clearTimeout(timeout)
        try{restore(e.data)}catch{
          leave(true);panel('請更新方塊島','這座島有新版方塊，請重新整理後再進島。',[['返回',title]])
          return
        }
        function check(){
          if(socket!==s)return
          if(document.hidden){watch=setTimeout(check,4000);return}
          if(performance.now()-lastReply>23000)return disconnect(1011)
          watch=setTimeout(check,4000)
        }
        clearTimeout(watch);check();return
      }
      const m=JSON.parse(e.data)
      if(m.kind==='fx'){
        const e=world.read(m.x,m.y,m.z),d=list[e.type]
        if(d?.note!=null||d?.firework)useProp(e)
        return
      }
      islandNight.receive(m)
      if(m.kind==='time'||m.kind==='manage'){
        const allowed=school?.allowed()
        school?.message(m);pump()
        if(!allowed&&school?.allowed())dirty=true
        return
      }
      if(m.kind==='gift'){wardrobe.sync();return}
      if(m.kind==='end'&&m.released&&school)return school.release(code)
      if(m.kind==='end')return disconnect(m.code)
      if(m.kind==='permission'){permission(m.visitor);say(visitor?(modernItems?'參觀時可以開關門、吃東西、坐下和躺下。':'現在是參觀中，可以點門開關。'):'你是夥伴了，可以一起蓋！',5000);if(!overlay.hidden&&school?.allowed())panelRoom()}
      if(m.kind==='rules'){
        shared=m.shared
        if(typeof m.flight==='boolean'){
          start.flight=m.flight
          if(!m.flight&&(flying||gliding)&&!school?.teacher()){
            if(world.overWater(p.x,p.y,p.z))landNow()
            else if(flying)flight(false,true)
            say('島主關掉飛行了，正在降落。')
          }
        }
        status()
      }
      if(m.kind==='start'){start=m;ready=false;return}
      if(m.kind==='taken')say('這裡有人坐了！')
      if(m.kind==='found'){
        if(m.ore)say('挖到了'+list[m.ore].name+'！'+(available(m.ore)?'可以從最近用過拿取。':'還沒解鎖，暫時不能拿來蓋。'),3500)
        for(const t of m.found){unlocked.add(t);discovery(t)}
      }
      if(m.kind==='people'){
        const next=m.people.find(c=>c.id===me)?.rest||null
        if(next&&!resting){yaw=(next.facing??next.rot)*Math.PI/2+(firstPerson?Math.PI:0);pitch=.18}
        if(next)landNow()
        resting=next
        host=m.host;roster=m.people.map(x=>typeof x.name==='string'?x.name:names[x.name]);count=roster.filter(n=>n!=='老師').length;people(m.people);school?.rosterChanged();status();dirty=true
      }
      if(m.kind==='move')for(const [id,...pose] of m.items)movePeer(id,pose)
      if(m.kind==='pong'){
        const ms=performance.now()-m.num;quality=ms<130?'好':ms<270?'普通':'差';status()
      }
      if(m.kind==='bounce'){resting=null;climbing=false;relocate(m.at);steam()}
      if(m.kind==='correct'){
        if(m.hover){
          // Ignore a delayed flight correction after landing or losing permission.
          if((flying||gliding)&&room.canFly()){
            if(blocked(...m.at))landNow()
            else {p.set(...m.at);visual.copy(p);camY=peakY=p.y;lastPose=''}
          }
        }else relocate(m.at)
      }
      if(m.kind==='retryPose')lastPose=''
      if(m.kind==='home'&&ready){ready=false;status();send(['sync'])}
      if(ready&&(m.kind==='edit'||m.kind==='deny'))reconcile(m)
    }
  }
  function relocate(point){
    flight()
    p.set(...world.safe(...point));visual.copy(p);camY=peakY=p.y
    climb=drift=null;vy=0;ground=true;dirty=true;lastPose=''
  }
  function restore(buf){
    const capabilitiesChanged=world.g431!==(start.g===431)||buckets!==(start.flow===411)||collection.pets!==!!(school&&start.pets===418)||collection.fishing!==!!(school&&start.fish===416)||collection.enabled!==!!(school&&start.displays)
    refreshNests=!!school&&start.pets===418
    collection.reset(school&&start.displays,school,start.fish,start.pets)
    world.localPlay=false;world.g431=start.g===431;buckets=start.flow===411;modernItems=Array.isArray(start.unlocked);unlocked=new Set(start.unlocked||[])
    resting=null;climbing=false
    if(!solo)landNow()
    const reconnect=!!solo
    if(reconnect&&capabilitiesChanged)loadBelt(school?.seat()??"solo")
    if(!solo){
      loadBelt(school?.seat()??'solo')
      if(!school)wardrobe.clear()
      if(saveTimer)save()
      solo={data:world.pack(),history:world.history.slice(),color,first,point:[p.x,p.y,p.z]}
      color=hue;suit()
    }
    const v=new DataView(buf),n=v.getUint32(0,true)
    world.unpack(new Uint8Array(buf,4,n),true);owners.clear();covered.clear()
    for(let i=4+n;i<buf.byteLength;i+=4){
      const word=v.getUint32(i,true),index=word%524288
      owners.set(index,word>>>19)
      if(index>=world.index(0,-6,0))covered.add(index)
    }
    collection.build()
    ;({id:me,code,seq,shared}=start)
    askPass=false
    if(!school)remember()
    renewed=false;permission(start.visitor)
    keep('name',name);keep('color',hue)
    pending=pending.filter(q=>q.msg[1]>start.last);num=Math.max(start.last,...pending.map(q=>q.msg[1]))
    terrain.all();ready=true;lastPose='';lastPing=-Infinity;connectedAt=performance.now()
    if(!reconnect){yaw=.22;pitch=.32;avatar.root.rotation.y=yaw;resetAim=true}
    clearFriends();closePanel();status()
    school?.connected(start.features,visitor,code)
    if(school?.trial()){
      wardrobe.load(school.seat())
      if(start.features===2){const [items,dye]=wardrobe.current();send(['wear',world.g431?items:items.slice(0,5).map(id=>id<=100?id:0),dye])}
    }
    // Ticket and gift writes share pay330. Finish admission before claiming rewards.
    school?.start().then(()=>{
      if(solo&&ready&&!school.trial())wardrobe.sync()
    })
    for(const q of pending){q.sent=false;optimistic(q)}
    relocate(start.at)
    if(reconnect)for(const q of pending)if(q.pose[9]>1)q.pose=poseNow()
    pump()
  }
  function send(a){if(socket?.readyState===1)socket.send(JSON.stringify(a))}
  function poseNow(){
    const c=climb
    return [p.x,p.y,p.z,visual.x,visual.y,visual.z,avatar.root.rotation.y,phase,walk,flying?2:gliding?1.5:+!ground,land,run,
      c?.u||0,c?.height||0,c?.remaining||0,c?.travel||0,c?.foot||0]
  }
  function position(pose){
    const str=JSON.stringify(pose)
    if(str!==lastPose||world.hot(p.x,p.y,p.z,resting,climbing)){send(['p',...pose]);lastPose=str;sent=performance.now()}
  }
  function pump(){
    clearTimeout(pumpTimer)
    if(!ready||socket?.readyState!==1||school&&!school.canSend())return
    // Bound in-flight messages too. A stalled socket may deliver all of
    // them together even though we spaced the sends out.
    const index=pending.findIndex(q=>!q.sent)
    if(index<0||index>=48)return
    const q=pending[index]
    const delay=nextSend-performance.now()
    if(delay>0){pumpTimer=setTimeout(pump,Math.ceil(delay));return}
    // Keep a jump or a step paired with its edit through lag and reconnect.
    position(q.pose)
    send(q.msg);q.sent=true
    const interval=start.fast?55:225
    nextSend=performance.now()+interval
    if(q!==pending[pending.length-1])pumpTimer=setTimeout(pump,interval)
  }
  function building(){
    return !school||school.allowed()||performance.now()<offlineUntil&&school.previewAllowed()
  }
  function allowed(e){
    if(!solo)return true
    const old=read(e),owner=owners.get(cell(old))
    const toggle=IslandBlocks.list[old.type]?.toggle&&e.type===old.type&&old.x===e.x&&old.y===e.y&&old.z===e.z&&old.rot===e.rot&&e.state===1-old.state
    return !school?.readonly()&&building()&&(toggle||!visitor&&(!owner||school&&(school.teacher()||host===me)||owner===me||shared))
  }
  function optimistic(q){
    if(!q.edit)return
    q.old=read(q.edit);q.covered=covered.has(cell(q.edit));q.applied=paintEdit(q.edit,[],true)
  }
  function request(op,arg,edit){
    if(school?.readonly()){say('觀看中，請先在小島選單開始管理。');return false}
    if(visitor&&(!edit||!allowed(edit))||!building()){say(visitor?'參觀中，不能修改作品。':'請先確認遊戲時間。');return false}
    if(pending.length>=limit){say(full);return false}
    const q={msg:[op,++num,arg],edit,pose:poseNow()}
    if(edit){
      q.old=read(edit)
      q.covered=covered.has(cell(edit))
      if(!paintEdit(edit,undefined,true))return false
      q.applied=true
    }
    pending.push(q);pump();return true
  }
  // Edits with disjoint footprints commute, including two-cell doors and beds.
  function overlaps(e){
    if(!e||!pending.length)return false
    const cells=new Set([...world.entries(e),...world.entries(read(e))].map(([i])=>i))
    return pending.some(q=>q.edit&&(!q.applied||[q.old,q.edit].some(a=>world.entries(a).some(([i])=>cells.has(i)))))
  }
  function reconcile(m){
    if(m.edit&&!world.entries(m.edit)){
      leave(true);panel('請更新方塊島','發現新版方塊，請重新整理後再進島。',[['返回',title]])
      return
    }
    const deny=m.kind==='deny'
    if(!deny&&m.seq!==seq+1){ready=false;status();send(['sync']);return}
    const own=deny||m.id===me,front=pending[0]
    const already=!deny&&own&&front?.msg[1]===m.num&&front.applied
    const replay=!already&&(own||overlaps(m.edit))
    if(replay)for(const q of pending.slice().reverse())if(q.applied)paintEdit(q.old,[],q.covered)
    if(own){
      pending=pending.filter(q=>q.msg[1]!==m.num)
      if(pending.length&&!pending[pending.length-1].sent)pump()
    }
    if(deny){
      if(front?.applied)placement.fade(front.edit.type?front.edit:front.old)
      say(({...flowHints,myNests:'每人在這座島最多放 2 個窩，空窩也算。',nestFull:'每座島最多放 6 個窩，空窩也算。',petUsed:'牠已經住在另一個窩了，先把牠收起來吧！',tankFull:'這座島最多放 24 條魚，空位也算。請先拆掉一些收藏魚缸。',printFull:'這座島最多放 20 張魚拓，大魚拓也算 1 張。請先拆掉一些魚拓。',capacity:'這座島最多展示 30 個稱號，展示櫃算 3 個，空位也算。請先拆掉一些收藏。',locked:'還沒解鎖',time:"遊戲時間需要重新確認，這筆修改沒有存入。",readonly:"觀看中，請先開始管理。",visit:"已改為參觀，這筆修改沒有存入。",owner:denied,empty:'還沒有可以復原的方塊。',host:'只有房主可以改規則。',far:'走近一點再試。'})[m.reason]||'這格剛剛變了，已經幫你還原。')
      fx('deny')
    }else{
      seq=m.seq
      if(m.display)collection.change(m.cell,m.display)
      else if(m.edit){
        const e=m.edit,old=already?front.old:read(e),i=cell(old)
        if(own&&!m.undo&&!e.type&&old.type===3&&modernItems&&!owners.has(i)){
          const ore=world.ore(old)
          if(ore)rememberItem(ore)
        }
        if(!already&&!paintEdit(e,[],m.owner)){ready=false;status();send(['sync']);return}
        if(m.owner)owners.set(i,m.owner);else owners.delete(i)
        if(m.placed||list[old.type]?.slots){
          collection.change(i,m.placed)
          if(m.placed&&own&&!m.undo&&overlay.hidden&&!visitor)collection.open(e)
        }
        if(!own)action(m.id,e,old)
        else if(m.undo){fx('undo');wave=1}
      }else {shared=m.rule;status();say(shared?'現在可以互相拆！':'現在只能拆自己蓋的。')}
    }
    if(replay)for(const q of pending)optimistic(q)
    if(blocked(p.x,p.y,p.z))relocate([p.x,p.y,p.z])
    dirty=true
  }
  // Share base geometry in larger groups, including fully opaque peers.
  const batches=[]
  function releaseBatches(){
    for(const mesh of batches)if(mesh){
      scene.remove(mesh);mesh.dispose();mesh.geometry.dispose();mesh.material.dispose()
    }
    batches.length=0
  }
  function makeBatch(part){
    const geometry=part.geometry.clone()
    const tint=new T.InstancedBufferAttribute(new Float32Array(64*4),4)
    geometry.setAttribute('peerTint',tint)
    const material=part.material.clone()
    material.color.set(0xffffff);material.opacity=1;material.transparent=false
    material.onBeforeCompile=shader=>{
      shader.vertexShader='attribute vec4 peerTint; varying vec4 appearance;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n appearance=peerTint;')
      shader.fragmentShader='varying vec4 appearance;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
        'if(fract(dot(floor(gl_FragCoord.xy),vec2(.754877,.56984)))>appearance.w)discard;\n#include <opaque_fragment>')
        .replace('#include <colorspace_fragment>','#include <colorspace_fragment>\ngl_FragColor.rgb*=appearance.rgb;')
    }
    const mesh=new T.InstancedMesh(geometry,material,64)
    mesh.frustumCulled=false;mesh.count=0;scene.add(mesh)
    return mesh
  }
  function batchPeers(){
    let count=0
    for(const f of friends.values())if(f.root.visible)count++
    for(const mesh of batches)if(mesh)mesh.count=0
    for(const f of friends.values()){
      const batch=count>=4&&count<=64&&f.root.visible
      if(batch)f.root.updateMatrixWorld()
      if(batch||f.batched){
        const tint=f.root.userData.nightTint.value
        for(let i=0;i<f.parts.length;i++){
          const part=f.parts[i]
          part.visible=!batch
          if(!batch||!part.parent.visible)continue
          const mesh=batches[i]??(batches[i]=makeBatch(part))
          const n=mesh.count++
          mesh.setMatrixAt(n,part.matrixWorld)
          mesh.setColorAt(n,part.material.color)
          mesh.geometry.attributes.peerTint.setXYZW(n,tint.x,tint.y,tint.z,f.opacity)
        }
      }
      f.batched=batch
    }
    for(const mesh of batches)if(mesh&&mesh.count){
      mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true
      mesh.geometry.attributes.peerTint.needsUpdate=true
    }
  }
  function drop(id){
    const {root}=friends.get(id)
    scene.remove(root)
    root.traverse(o=>{
      if(o.isMesh)o.geometry.dispose()
      if(o.material){o.material.map?.dispose();o.material.dispose()}
    })
    friends.delete(id);if(!friends.size)releaseBatches()
  }
  function clearFriends(){for(const id of friends.keys())drop(id)}
  function people(items){
    for(const id of friends.keys())if(!items.some(x=>x.id===id))drop(id)
    for(const {id,color,name,pose,wear,dye,rest,ladder} of items)if(id!==me){
      let f=friends.get(id)
      if(f&&f.name!==name){drop(id);f=null}
      if(!f){
        f=createAvatar({color});f.name=name;f.pose=pose.slice();f.to=pose;f.wave=0
        f.parts=[];f.materials=new Set()
        f.root.traverse(o=>{if(o.isMesh){f.materials.add(o.material);f.parts.push(o)}})
        f.shadow=shadow.clone()
        f.shadow.geometry=shadow.geometry.clone();f.shadow.material=shadow.material.clone()
        f.root.add(f.shadow);f.root.userData.islandActor=true
        const canvas=document.createElement('canvas');canvas.width=256;canvas.height=80
        const ctx=canvas.getContext('2d')
        ctx.fillStyle='#143752df';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(2,2,252,76,38);else ctx.rect(2,2,252,76);ctx.fill()
        ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 44px system-ui';ctx.fillText(typeof name==="string"?name:names[name],128,55)
        const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
        const label=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,depthTest:false}))
        label.renderOrder=6;f.label=label;label.scale.set(1.48,.46,1);label.position.y=2.22;f.root.add(label)
        friends.set(id,f);scene.add(f.root)
      }
      f.rest=rest;f.ladder=ladder
      dress(f,wear,dye)
      f.setColor(color);movePeer(id,pose)
    }
  }
  function movePeer(id,pose){
    const f=friends.get(id)
    if(f){
      const delta=pose[6]-f.pose[6]
      pose[6]=f.pose[6]+Math.atan2(Math.sin(delta),Math.cos(delta))
      f.to=pose;f.since=performance.now();f.from=f.pose.slice();dirty=true}
  }
  function action(id,e,old){
    const f=friends.get(id);if(f)f.wave=1
    if(e.type===old.type&&list[e.type]?.food)return useProp(e)
    if(e.type===old.type&&(e.type===305||e.type===352))return fx('lamp')
    const now=performance.now()
    if(now-lastSound<145||p.distanceTo(e)>15)return
    lastSound=now
    const kind=e.type===door&&old.type===door?(e.state?'doorOpen':'doorClose'):e.type?'put':'cut'
    fx(kind,e.type||old.type,e,.33)
  }
  let displayDt=0,refreshNests=false
  function tick(now,dt){
    if(!solo)return
    school?.tick();displayDt=dt
    if(refreshNests&&ready&&!visitor&&!pending.length&&school.allowed()){refreshNests=false;collection.refreshPets()}
    if(ready&&now-lastPing>9000&&!school?.usesMeterPing?.()){lastPing=now;send(['ping',now])}
    if(ready&&now-sent>=(start.fast?190:225)&&!pending.some(q=>!q.sent)){
      const interval=start.instant&&!climb&&!climbing&&!world.hot(p.x,p.y,p.z,resting,climbing)?215:190
      if(now-sent>=interval)position(poseNow())
    }
    for(const f of friends.values()){
      const u=Math.min(1,(performance.now()-f.since)/(start.instant?210:145))
      for(let i=0;i<f.pose.length;i++)f.pose[i]=f.from[i]+(f.to[i]-f.from[i])*u
      const [,,,x,y,z,angle,a,w,air,down,stride,t,h,remaining,travel]=f.pose
      // A missed update (or a faster legacy cadence) must never be replayed
      // in one interpolation interval. Keep the display clock monotonic.
      if(f.beat==null)f.beat=a
      const advance=Math.max(0,a-(f.sample??a))
      f.beat+=Math.min(advance,dt*(14.5+5*stride))
      f.sample=a
      f.root.rotation.set(0,angle,0)
      f.root.visible=Math.hypot(x-p.x,y-p.y,z-p.z)<=38
      if(!f.root.visible)f.placed=false
      f.wave=Math.max(0,f.wave-dt*3.6)
      if(f.root.visible)f.animate(now*.001,f.beat,w,air>.5,down,Math.sin(f.wave*Math.PI),stride,
        h>.02?{u:t,height:h,remaining,travel,foot:f.to[16]}:null,f.rest,f.ladder,!!world.flow.touch(x,y,z,1,.24,.64,true),f.to[9]===2,
        air<.5&&w&&!h&&!f.rest&&treadLimits(x,y,z,angle))
    }
  }
  // Only the render root moves. Reserve the local player's spot first, then
  // place peers in stable id order so simultaneous arrivals don't swap sides.
  const directions=Array.from({length:24},(_,i)=>{
    const angle=i*Math.PI/12
    return [Math.cos(angle),Math.sin(angle)]
  })
  function placePeer(id,f,occupied){
    const [,,,x,y,z]=f.pose,pos=f.root.position
    const floor=support(x,y,z,true).floor
    const sign=id>me?1:-1,cos=Math.cos(yaw),sin=Math.sin(yaw)
    const near=occupied.filter(q=>Math.abs(q.y-y)<1.8&&Math.hypot(x-q.x,z-q.z)<3.8)
    function safe(a,b){
      return a>=.34&&b>=.34&&a<=N-.34&&b<=N-.34&&!blocked(a,y,b)&&
        support(a,y,b,true).floor===floor
    }
    let tx=x,tz=z,best=Infinity
    let edgeX=false,edgeZ=false
    function consider(a,b){
      const dx=a-x,dz=b-z,d=Math.hypot(dx,dz)
      const side=(a-visual.x)*cos-(b-visual.z)*sin
      const front=(a-visual.x)*sin+(b-visual.z)*cos
      let score=d+.52*Math.max(0,1.15-Math.abs(side))+.15*Math.max(0,front)
      // Along a wall or stair, favour moving parallel to its edge.
      if(edgeX)score+=4*Math.abs(dx)
      if(edgeZ)score+=4*Math.abs(dz)
      if(side*sign<0)score+=.12
      if(f.placed)score+=.55*Math.hypot(a-pos.x,b-pos.z)
      for(const q of near){
        const u=a-q.x,v=b-q.z
        score+=Math.max(0,1.22-Math.hypot(u,v))*(q===visual?12:6)
        // Wide views have room for another column instead of a second row.
        if(camera.aspect>1.15&&near.length>1)score+=2*Math.max(0,1-Math.abs(u*cos-v*sin))
      }
      if(score>=best-1e-6)return
      // Test the whole offset, including gaps, walls and changes of tread.
      if(d>0){
        for(let i=0;i<d;i+=.25)if(!safe(a-dx*i/d,b-dz*i/d))return
      }
      best=score;tx=a;tz=b
    }
    // Reuse a settled render offset until any input to placement changes.
    const key=friends.size>=4?[terrainRevision,camera.aspect,yaw,x,y,z,...near.flatMap(q=>[q.x,q.y,q.z])].join('/'):''
    const settled=key&&key===f.placementKey&&f.placed
    if(settled){tx=pos.x;tz=pos.z}
    const anchor=!settled&&near.find(q=>Math.hypot(x-q.x,z-q.z)<1.22)
    if(anchor){
      edgeX=!safe(x+.5,z)||!safe(x-.5,z)
      edgeZ=!safe(x,z+.5)||!safe(x,z-.5)
      if(edgeX&&edgeZ)edgeX=edgeZ=false
      consider(x,z)
      for(const radius of [1.24,2.48,3.72,.62,.14]){
        if(radius>1.24&&(near.length<2||best<radius))continue
        for(const [dx,dz] of directions){
          consider(anchor.x+sign*radius*dx,anchor.z+sign*radius*dz)
        }
      }
    }
    if(!settled&&f.placed&&(anchor||f.offset)&&Math.hypot(x-f.lastX,z-f.lastZ)<4){
      // Walk around occupied spots, even if the shortest line cuts through one.
      const dx=tx-pos.x,dz=tz-pos.z,d=Math.hypot(dx,dz)
      const step=Math.min(d,.2,10*displayDt)
      if(step>0){
        let cost=Infinity
        function advance(a,b){
          if(!safe(a,b))return
          let value=Math.hypot(a-tx,b-tz)
          for(const q of near){
            const gap=Math.hypot(a-q.x,b-q.z)
            value+=Math.max(0,1.18-gap)*(q===visual?12:5)
          }
          if(value<cost-1e-6){cost=value;nextX=a;nextZ=b}
        }
        let nextX=tx,nextZ=tz
        advance(pos.x+dx*step/d,pos.z+dz*step/d)
        if(cost>d-step+.001){
          for(const [u,v] of directions)advance(pos.x+step*u,pos.z+sign*step*v)
          advance(pos.x,pos.z)
          // Carry the previous offset across a riser with the walking pose.
          if(cost===Infinity)advance(pos.x+x-f.lastX,pos.z+z-f.lastZ)
        }
        tx=nextX;tz=nextZ
      }
    }
    f.placementKey=tx===pos.x&&tz===pos.z?key:null
    f.offset=Math.hypot(tx-x,tz-z)>.001
    f.lastX=x;f.lastZ=z
    pos.set(tx,y,tz);f.placed=true
    occupied.push(pos)
    f.shadow.visible=floor>=3||floor<1||!world.wet(tx,tz);f.shadow.position.y=floor+.012-y
    // Keep the local avatar readable even when a wall leaves no way around.
    screen.set(tx,y+1.25,tz).applyMatrix4(camera.matrixWorldInverse)
    const fade=screen.z>-.95||screen.z<0&&screen.z>-camera.position.distanceTo(target)-.15&&
      Math.abs(screen.x)<.84&&Math.abs(screen.y)<1.35
    f.obstructs=fade
  }
  // One screen-space coverage mask for every layer, matching the pet shader.
  // Depth testing keeps the nearest surface even with many overlapping outfits.
  function coverageShader(shader){
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      'if(opacity<1. && fract(dot(floor(gl_FragCoord.xy),vec2(.754877,.56984)))>opacity) discard;\n#include <opaque_fragment>')
  }
  function fadePeer(f,target){
    const old=f.opacity??target
    const step=Math.min(.085,displayDt*4.4)
    f.opacity=old+T.MathUtils.clamp(target-old,-step,step)
    if(f.opacity===1&&old===1)return
    for(const material of f.materials){
      if(!material.userData.coverage){
        material.userData.coverage=true
        material.onBeforeCompile=coverageShader
        islandNight.tint(material,f.root.userData.nightTint)
        material.customProgramCacheKey=()=>"peer-coverage"
        material.transparent=false
        material.needsUpdate=true
      }
      material.opacity=f.opacity
    }
    f.shadow.material.opacity=shadow.material.opacity*f.opacity
  }
  // Lay out the sprites in screen space, then return to world space for depth testing.
  const screen=new T.Vector3()
  const crowded=document.createElement('div')
  crowded.id='islandCrowd';crowded.hidden=true;document.body.append(crowded)
  // The screen-space labels must not show through the roof of a tunnel.
  function buried(pos){
    const a=camera.position;
    if(a.y>=3&&pos.y>=3)return false;
    const dx=pos.x-a.x,dy=pos.y+1.5-a.y,dz=pos.z-a.z;
    const steps=Math.ceil(Math.hypot(dx,dy,dz)*3);
    for(let i=1;i<steps;i++){
      const t=i/steps;
      const type=world.get(Math.floor(a.x+t*dx),Math.floor(a.y+t*dy),Math.floor(a.z+t*dz));
      if(type!==8&&list[type]?.solid)return true;
    }
    return false;
  }
  function labels(){
    if(!solo)return
    let hidden=0
    const placed=[],occupied=[visual]
    const obstacles=friends.size?['stick','jump','descend','dock','put','cut','copy','rotate','hand','collapse','perspective','roomStatus'].map(id=>$(id).getBoundingClientRect()):[]
    const covered=(x,y,w,h)=>obstacles.some(b=>b.width&&x+w>b.left&&x-w<b.right&&y+h>b.top&&y-h<b.bottom)
    if(avatar.root.visible){
      screen.copy(visual);screen.y+=1.34;screen.project(camera)
      placed.push({x:(screen.x+1)*innerWidth/2,y:(1-screen.y)*innerHeight/2})
    }
    for(const [id,f] of [...friends].sort(([a],[b])=>a-b)){
      const {root,label}=f
      if(!root.visible)continue
      root.scale.setScalar(1)
      if(f.rest){f.placementKey=null;restPose(f,f.rest);f.shadow.visible=false}
      else placePeer(id,f,occupied)
      const pos=root.position
      const distance=camera.position.distanceTo(screen.copy(pos).setY(pos.y+(f.rest?.6:1.15)))
      const together=Math.hypot(f.pose[3]-visual.x,f.pose[5]-visual.z)<1.22&&Math.abs(f.pose[4]-visual.y)<1.8
      let overlapCount=together?1:0
      for(const other of friends.values()){
        if(other===f||!other.root.visible)continue
        const dx=f.pose[3]-other.pose[3],dz=f.pose[5]-other.pose[5]
        if(dx*dx+dz*dz<1.49&&Math.abs(f.pose[4]-other.pose[4])<1.8)overlapCount++
      }
      const target=overlapCount?Math.max(.35,.57-.09*overlapCount):!f.rest&&f.obstructs?.5:1
      fadePeer(f,Math.min(target,.05+.95*T.MathUtils.smoothstep(distance,.65,1.5)))
      if(distance<1.5){label.visible=false;hidden++;continue}
      if(buried(root.position)){label.visible=false;continue}
      screen.copy(root.position);screen.y+=(f.outfit?.[0]?2.68:2.16)*root.scale.y
      screen.applyMatrix4(camera.matrixWorldInverse)
      const width=-screen.z*2*Math.tan(camera.fov*Math.PI/360)*96/innerHeight
      screen.applyMatrix4(camera.projectionMatrix)
      label.visible=width>0&&Math.abs(screen.x)<1.06&&Math.abs(screen.y)<1.1
      if(!label.visible){
        if(together&&width>0&&Math.abs(screen.x)<1)hidden++
        continue
      }
      const x=T.MathUtils.clamp((screen.x+1)*innerWidth/2,54,innerWidth-54)
      const top=covered(x,100,48,15)?134:86
      let y=Math.max(top,(1-screen.y)*innerHeight/2)
      const overlaps=()=>placed.some(a=>Math.abs(a.x-x)<99&&Math.abs(a.y-y)<32)
      while(y>=top&&overlaps())y-=33
      if(y<top){y=top;while(overlaps())y+=33}
      if(together&&(y>(1-screen.y)*innerHeight/2+22||y+16>innerHeight||covered(x,y,48,15))){
        hidden++;label.visible=false;continue
      }
      placed.push({x,y})
      screen.set(x*2/innerWidth-1,1-y*2/innerHeight,screen.z).unproject(camera)
      label.position.copy(root.worldToLocal(screen))
      label.scale.set(width/root.scale.x,width*80/256/root.scale.y,1)
    }
    batchPeers()
    crowded.hidden=!hidden
    if(!hidden&&crowded.textContent)crowded.textContent=""
    if(hidden){
      const msg='另有 '+hidden+' 個名牌'
      if(crowded.textContent!==msg)crowded.textContent=msg
      const x=innerWidth/2
      let y=Math.floor(innerHeight*.34)
      while(y>78&&(covered(x,y,53,16)||placed.some(b=>Math.abs(x-b.x)<102&&Math.abs(y-b.y)<33)))y-=8
      crowded.style.top=y+'px'
    }
  }
  document.addEventListener('island-check',e=>{
    if(school&&pending.length&&!school.checkExit())e.preventDefault()
  })
  addEventListener('offline',()=>{
    if(ready)offlineUntil=performance.now()+20000
    school?.pause();socket?.close()
  })
  addEventListener('pageshow',e=>{
    if(e.persisted&&solo&&ready){ready=false;status();send(['sync'])}
  })
  document.addEventListener('visibilitychange',()=>{
    if(solo&&!document.hidden&&ready){lastPing=-Infinity;send(['ping',performance.now()])}
  })
  return {title,lobby,panelRoom,tick,labels,
    land:landNow,
    flightPath:()=>world.coast(p.x,p.z,!solo||start?.overWater?p.y:undefined),
    flightSupported:()=>!solo||typeof start?.flight==="boolean",
    canFly:()=>!solo||ready&&typeof start?.flight==='boolean'&&(school?.teacher()||start.flight&&(!school||school.allowed())),
    shop:()=>school,shopCode:()=>solo&&ready?code:null,
    baseColor:()=>school||solo?hue:color,
    wear:(items,dye)=>{if(start?.features===2&&school?.trial())send(['wear',items,dye])},get visiting(){return visitor},get active(){return !!solo},
    can:e=>{
      if(e.stream)return false
      if(!solo)return world.canEdit(e)
      if(!allowed(e)||Math.hypot(e.x+.5-p.x,e.y+.5-p.y,e.z+.5-p.z)>9)return false
      const bodies=[p,visual]
      for(const {to:[x,y,z,vx,vy,vz]} of friends.values())bodies.push({x,y,z},{x:vx,y:vy,z:vz})
      return world.canEdit(e,bodies)
    },
    deny:e=>school?.readonly()?'觀看中，請先開始管理。':visitor?'參觀中，不能修改作品。':pending.length>=limit?full:solo&&!building()?'正在確認遊戲時間，請稍等。':e&&!allowed(e)?denied:'靠近一點，選一格空位或換個角度試試。',
    motion:a=>{if(ready&&modernItems){position(poseNow());send(a)}},
    apply:e=>solo?request('e',[e.x,e.y,e.z,e.type,e.rot,e.state],e):world.applyEdit(e),
    grow:arg=>request('grow',arg),
    display:arg=>request('display',arg),
    undo:()=>request('undo')}
}
