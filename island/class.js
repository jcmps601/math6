'use strict'
function classIsland({occupants,key,send,probe,enter,exit,live,waiting,refresh,backRoom}){
  let bridge
  try{if(parent!==window)bridge=parent.__learn601}catch{}
  const adj='快樂 勇敢 夢幻 明亮 閃耀 繽紛 幸福 溫暖 神奇 自在 友善 美好 悠閒 開心 萌萌 活力'.split(' ')
  const nouns='星球 城堡 森林 花園 小屋 山谷 樂園 雲朵 海灣 草原 燈塔 港口 彩虹 櫻花 月亮 海豚'.split(' ')
  const label=s=>s==null?'自由島':s===0?'老師':s>=98?'小幫手 '+(100-s):s+' 號'
  const name=r=>r.owner?adj[r.a]+nouns[r.n]+'島':'自由島'
  const when=t=>new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
  const errors={4021:'夥伴名單變了，請重新開啟設定。',429:'小島暫時連不上。計時已暫停，已存好的作品會保留，請稍後再試。',4001:'登入時間到了，請重新登入。',4003:'這個操作沒有成功。',4004:'找不到這座島。可能打錯房號，或島主沒有開放參觀。',4006:'島上已經有六個人了。',4007:'你的座號已經在另一頁進島。',4008:'老師暫停了你的多人遊戲，請問問老師。',4012:'方塊島休息中。',4013:'老師暫時關閉了這座島。',4016:'每人只能建立一座島。',4017:'作品剛剛變了，請重新預覽。',4018:'老師剛還原了作品，請重新進島。',4019:'島主或夥伴回來了，請先讓個位置。',4029:'請等一分鐘再試。'}
  let auth,view=0,poll,cache,pass,until=0,expired=false,charging=false,lastSave=0,notice=false
  const teacher=()=>auth?.role==='teacher'
  const back=()=>{
    if(bridge)return bridge.islandBack(window)
    try{sessionStorage.removeItem('isleTeacher')}catch{}
    location.reload()
  }
  let wakeList,stored=false,paying=false,used=false
  const idlePoll=180000
  function activity(e){wakeList?.(e.type==='visibilitychange'||e.type==='pageshow'||e.type==='focus')}
  for(const type of ['pointerdown','touchstart','keydown','wheel','focus','pageshow'])addEventListener(type,activity,{passive:true})
  document.addEventListener('visibilitychange',activity)
  function stop(){wakeList=null;clearTimeout(poll);return ++view}
  function show(t,s,buttons=[]){
    picker=null;stop();panel(t,s,buttons);$('message').style.textWrap='';overlay.className='classIsland'
    overlay.querySelector('section').scrollTop=0
    const box=document.createElement('div');box.className='isleRows';$('message').append(box)
    return box
  }
  function button(box,title,fn,cls=''){
    const el=document.createElement('button');el.type='button';el.className=cls;el.textContent=title
    el.onclick=fn;box.append(el);return el
  }
  function select(box,title,options,i=0){
    const l=document.createElement('label'),el=document.createElement('select')
    l.append(title,el);box.append(l);options.forEach(x=>el.add(new Option(x)));el.selectedIndex=i;return el
  }
  function ticketNote(){
    if(key||trial()||paying)return ''
    if(pass)return stored&&pass.left>0?'計時已暫停，剩下的時間會留著。':''
    return used?'':'遊戲券還沒扣。'
  }
  function fail(k,extra='',note=ticketNote()){
    if(k===503||k===4011){
      const until=Date.now()+5000+Math.floor(Math.random()*4000)
      const actions=[['返回',back]]
      // Use the platform's existing solo entry, including its per-seat storage.
      if(!paying&&bridge&&parent.gameList395&&parent.islandFrame?.(window)){
        const solo=parent.gameList395(0).solo.find(item=>item.file==='island-trial401.html?solo=1'&&!item.disabled)
        if(solo)actions.push(['自己玩',solo.play])
      }
      actions.push(['再試一次',()=>{if(Date.now()>=until&&box.isConnected)list()},'primary'])
      const box=show('方塊島更新中','小島正在更新，晚一點再來玩。蓋好的作品都在。',actions)
      $('message').style.textWrap='balance'
      for(const line of [note,extra])if(line){const row=document.createElement('div');row.textContent=line;box.append(row)}
      const retry=$('actions').lastElementChild
      retry.disabled=true
      setTimeout(()=>{retry.disabled=false},until-Date.now())
      return
    }
    show('一起玩',extra+(errors[k]||'現在連不上，請檢查網路。'),[['返回',back],['再試一次',list,'primary']])
  }
  async function post(path,data,ticket,timeout=10000){
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),timeout)
    try{
      const r=await fetch(ISLAND_SERVER+'/'+path+(path==='list'||path==='wardrobe'?'?format=4&items=410&flow=411&looks=412&titles=414&fish=416&pets=418&night=422&g=431':''),{method:'POST',headers:{'Content-Type':'application/json',...(ticket?{Authorization:'Bearer '+ticket}:{})},body:JSON.stringify(data),signal:controller.signal,credentials:'omit',redirect:'error'})
      if(r.status>=500)throw 503
      if(r.status===429)throw 429
      const result=await r.json()
      if(!r.ok)throw result.error
      return result
    }finally{clearTimeout(timer)}
  }
  async function login(force=false){
    if(!force&&auth&&Date.now()<auth.exp-5000)return
    const result=await post('login',key?{key}:{token:await Promise.race([bridge.islandToken(window,force),new Promise((_,reject)=>setTimeout(reject,12000))])})
    if(auth&&auth.seat!==result.seat)throw 4001
    auth=result
  }
  async function api(path,data={}){
    await login()
    try{return await post(path,data,auth.ticket)}
    catch(e){if(e!==4001)throw e;await login(true);return post(path,data,auth.ticket)}
  }
  // A browser masks failed WebSocket upgrades as 1006. Only an explicit
  // HTTP 5xx warrants the update notice. Bound the check and its frequency.
  let checked=-Infinity
  async function unavailable(){
    if(!navigator.onLine||!auth||performance.now()-checked<30000)return false
    checked=performance.now()
    try{await post('list',{},auth.ticket,1500)}
    catch(e){return e===503}
    return false
  }
  function updating(){
    if(!live()){wardrobe.close();return fail(503)}
    const finish=()=>{
      pause()
      const note=ticketNote()
      exit(true)
      fail(503,'',note)
    }
    if(waiting())waitForSave(finish)
    else finish()
  }
  async function closet(data){
    const v=view
    try{return await api('wardrobe',data)}
    catch(e){
      if(e===503&&view===v)updating()
      throw e
    }
  }
  async function run(path,b,next=list){
    const v=view
    try{const result=await api(path,b);if(view===v)next(result)}
    catch(e){
      if(view!==v)return
      if(e===503)return updating()
      if(live())say(errors[e]||'設定沒存好，請再試一次。')
      else fail(e)
    }
  }
  function list(note){
    bridge?.islandPresence?.(window,false)
    if(!bridge&&!key)return show('一起玩','請從學習平台進入。')
    if(!ISLAND_SERVER)return show('一起玩','方塊島還沒開放。',[['返回',back]])
    show('一起玩','正在找小島…',[[bridge?'回到平台':'返回',back]])
    run('list',{},data=>{
      const admin=teacher()
      cache=data
      const target=!admin&&bridge?.islandTarget?.(window,data.list)
      if(target?.code)return join(target.code)
      const rows=show(admin?'老師管理':'一起玩','',[[bridge?'回到平台':'返回',back],...(admin?[]:[['用房號進入',byCode]])])
      overlay.classList.add('directory')
      const v=view,actions=$('actions')
      const create=admin?null:button(actions,'建立我的島',()=>settings(),'primary')
      function bar(cls){
        const el=document.createElement('div');el.className=cls;rows.before(el);return el
      }
      const menu=bar('isleMenu'),hint=bar('isleHint'),tabs=bar('isleTabs')
      wardrobe.badge(button(menu,'衣櫃',wardrobe.open))
      let toggle
      if(admin){
        button(menu,'開放時段',schedule);button(menu,'座號管理',accounts)
        toggle=button(menu,'',()=>{
          const change=()=>run('policy',{...cache.policy,open:!cache.policy.open})
          if(cache.policy.open)show('暫停開放？','會先存好作品，再請同學離開小島。',[['取消',list],['確定暫停',change,'danger']])
          else change()
        })
      }else{
        menu.prepend(label(auth.seat)+(auth.seat>=98?' 免扣券':' 一張券 15 分鐘'))
      }
      const possible=r=>!!target?.possible?.includes(r.code)
      const rank=r=>admin?(r.archived?3:r.closed?2:1):r.owner===auth.seat?0:r.partner?1:2
      const match=data.list.find(possible)
      let tab=match?rank(match):0
      const titles=admin?['全部','使用中','已關閉','已封存']:['我的島','當夥伴','可參觀']
      const buttons=titles.map((t,i)=>button(tabs,t,()=>{tab=i;render(cache,true)}))
      const filter=document.createElement('input')
      filter.placeholder='輸入座號或島名';filter.type='search';filter.setAttribute('aria-label',filter.placeholder)
      filter.oninput=()=>render(cache,true);rows.before(filter)
      if(target)hint.textContent=match?'請確認島名，選有「可能是這座」的島。':'找不到受邀的小島。請島主加你為夥伴，或開放參觀。'
      if(typeof note==='string')hint.textContent=note
      let previous
      function render(data,reset=false){
        cache=data
        const top=reset?0:rows.scrollTop
        const subset=i=>data.list.filter(r=>admin&&i===0||rank(r)===i)
        buttons.forEach((b,i)=>{
          b.textContent=titles[i]+' '+subset(i).length
          b.setAttribute('aria-pressed',i===tab)
        })
        if(admin){
          const u=data.usage
          toggle.textContent=data.policy.open?'暫停開放':'恢復開放'
          const pct=[u.requests/1000,u.writes/1000,(u.awake||0)/1040000]
          hint.textContent=(data.open?'開放中':'休息中')+'　今日連線 '+u.connections+' 次'
          const line=document.createElement('div')
          line.textContent='今日估計（08:00 重置）　請求 '+pct[0].toFixed(1)+'%　寫入 '+pct[1].toFixed(1)+'%　島上時間 '+(u.awake===undefined?'未提供':pct[2].toFixed(1)+'%')
          if(Math.max(...pct)>=80)line.style.color='#b84900'
          hint.append(line)
        }else create.hidden=data.hasIsland||subset(0).length>0
        filter.hidden=!admin&&tab!==2
        const query=filter.hidden?'':filter.value.trim().replace(/號$/,'').trim()
        const items=subset(tab).filter(r=>!query||name(r).includes(query)||Number(query)===r.owner)
        items.sort((a,b)=>possible(b)-possible(a)||(!admin&&tab===2&&((b.count>0)-(a.count>0)))||b.last-a.last)
        const fingerprint=JSON.stringify([items,data.hasIsland])
        if(!reset&&fingerprint===previous)return
        previous=fingerprint
        const fragment=document.createDocumentFragment()
        if(!items.length)fragment.append(!admin&&tab===0?(create.hidden?'老師暫時關閉了你的島。':'還沒有島，按上方「建立我的島」開始吧！'):'目前沒有符合的小島。')
        for(const r of items){
          const line=document.createElement('div');line.className='isleLine';fragment.append(line)
          const card=button(line,'',()=>admin?manage(r):join(r.code),'isleCard')
          const heading=document.createElement('span')
          heading.textContent=(possible(r)?'可能是這座・':'')+name(r)+'　'+(r.number||'')
          const badge=document.createElement('span')
          badge.className='isleTag tag'+rank(r)
          badge.textContent=admin?titles[rank(r)]:r.count?'正在玩':'休息中'
          heading.append(badge)
          card.append(heading,label(r.owner)+'　'+r.count+'／6 人　'+(admin?r.blocks+' 塊　':'')+when(r.last))
          if(admin||rank(r)===0){
            const access=document.createElement('span')
            access.textContent=r.visits===false?'未開放參觀':'開放參觀'
            card.append(access)
          }
          if(!admin&&rank(r)===0)button(line,'設定',()=>settings(r))
          if(!admin&&r.partner)button(line,'退出',()=>quit(r))
        }
        rows.textContent='';rows.append(fragment);rows.scrollTop=top
      }
      let active=Date.now(),fetching=false
      function schedule(){
        clearTimeout(poll)
        if(view===v&&!document.hidden)poll=setTimeout(update,Date.now()-active>=60000?idlePoll:20000)
      }
      async function update(){
        if(fetching||document.hidden||view!==v||overlay.hidden||!rows.isConnected)return
        fetching=true
        try{const next=await api('list');if(view===v)render(next)}
        catch(e){if(view===v&&(e===503||errors[e]&&e!==429))return fail(e)}
        finally{fetching=false}
        schedule()
      }
      wakeList=force=>{
        if(document.hidden){clearTimeout(poll);return}
        const idle=Date.now()-active>=60000
        active=Date.now()
        if(idle||force){clearTimeout(poll);update()}
      }
      render(data);schedule()
    })
  }
  function noTicket(){
    show('沒有遊戲券了','有遊戲券時再回來玩吧！',[['回到平台',back],['再試一次',list]])
  }
  let currentCode,releaseTimer
  function join(code){
    currentCode=code
    if(!teacher()&&!bridge.islandCredit(window))return noTicket()
    if(!/^[1-9]\d{3}$/.test(code)&&!/^[NS][A-HJ-NP-Z2-9]{9}$/.test(code))return fail(4004)
    show('一起玩','正在進島…',[['取消',exit]])
    bridge?.islandPresence?.(window,true)
    enter(code)
  }
  function byCode(){
    const el=document.createElement('input');el.inputMode='numeric';el.placeholder='輸入 4 碼房號';el.maxLength=10
    show('用房號進入','也可以貼上以前的長房號。',[['返回',list],['進島',()=>join(el.value.trim().toUpperCase()),'primary']]).append(el)
  }
  function quit(r){
    show('退出夥伴',name(r)+'的作品會留下來。退出後，島主開放參觀才能再進來。',[['取消',list],['確定退出',()=>run('quit',{code:r.code})]])
  }
  function settings(r,done=list){
    if(!r&&(cache.hasIsland||cache.list.some(x=>x.owner===auth.seat)))return fail(4016)
    const choices=new Set(r?.invites||[])
    const box=show(r?'島主設定':'建立島','選兩個詞，幫小島取名字。',[['取消',done],[r?'儲存':'建立',async()=>{
      let region='S'
      if(!r){
        show('建立島','正在找比較快的路…',[['取消',list]])
        const v=view
        try{await login()}catch(e){if(v===view)fail(e);return}
        const [north,south]=await Promise.all(['N','S'].map(async side=>{
          const times=[]
          for(let i=0;i<3&&v===view;i++)times.push(await probe(side).catch(()=>Infinity))
          return times.sort((a,b)=>a-b)[1]
        }))
        if(v!==view)return
        if(north<south)region='N'
      }
      if(petView&&!!petView.selectedIndex!==collection.showing())collection.togglePets()
      run(r?'settings':'create',{...(r?{code:r.code,revision:r.revision}:{region}),a:a.selectedIndex,n:n.selectedIndex,...(visits?{visits:!!visits.selectedIndex}:{}),...(dayMode?{dayMode:dayMode.selectedIndex}:{}),...(flight?{flight:!!flight.selectedIndex}:{}),shared:!!share.selectedIndex,invites:[...choices]},done)
    },'primary']])
    const a=select(box,'形容詞',adj,r?.a),n=select(box,'島名',nouns,r?.n)
    const dayMode=cache.night===422?select(box,'島上時間',islandNight.choices,r?.dayMode||0):null
    const share=select(box,'夥伴互相拆',['關閉','開放'],+!!r?.shared)
    const flight=cache.flight?select(box,'可以飛行',['關閉','開啟'],r?.flight===false?0:1):null
    const petView=r&&collection.pets?select(box,'顯示寵物（這台裝置）',['關閉','開啟'],+collection.showing()):null
    overlay.classList.add('ownerSettings')
    const visits=cache.numbered?select(box,'開放參觀',['關閉','開放'],r&&r.visits!==false?1:0):null
    if(visits)box.append('關閉後，只有你和夥伴能進來。')
    else box.append('伺服器更新後就能設定開放參觀。')
    const more=button(box,'邀請夥伴（'+choices.size+'）',async()=>{
      grid.hidden=!grid.hidden;overlay.classList.toggle('choosingPartners',!grid.hidden)
      if(grid.hidden)return
      const hint=grid.firstChild
      hint.textContent='看看誰在線上…'
      try{
        const on=await bridge.inviteOnline()
        hint.textContent='綠點在線，灰點離線。離線也能選！'
        for(const el of grid.querySelectorAll('button')){
          const live=!!on[el.dataset.seat]
          el.classList.toggle('live',live)
          el.title=live?'在線上':'離線'
        }
      }catch{hint.textContent='連不上平台，仍可選夥伴。'}
    })
    const grid=document.createElement('div');grid.className='seatGrid partners';grid.hidden=true;box.append(grid);grid.append(document.createElement('span'))
    for(const i of cache.seats.filter(x=>x!==auth.seat)){
      const el=button(grid,label(i),()=>{
        if(!choices.delete(i))choices.add(i)
        el.setAttribute('aria-pressed',choices.has(i));more.textContent='邀請夥伴（'+choices.size+'）'
      })
      el.dataset.seat=i;el.setAttribute('aria-pressed',choices.has(i))
    }
  }
  function manage(r){
    const code=r.code
    const box=show(name(r),label(r.owner)+'　'+r.blocks+' 塊　'+(r.number||''),[['返回',list],['進島觀看',()=>join(code),'primary']])
    button(box,r.closed?'重新開啟':'關閉這座島',()=>run('close',{code,closed:!r.closed}))
    button(box,r.archived?'取消封存':'封存這座島',()=>run('archive',{code,archived:!r.archived}))
    button(box,'修改紀錄',()=>run('log',{code},({log})=>{
      const rows=show('修改紀錄',log.length?'':'還沒有紀錄。',[['返回',()=>manage(r)]])
      for(const x of log.reverse())rows.append(Object.assign(document.createElement('div'),{textContent:when(x.time)+'　'+label(x.seat)+'　'+(x.put?'放':'拆')+x.count+' 個'}))
    }))
    button(box,'還原作品',()=>historyList(r))
  }
  function historyList(r){
    const code=r.code
    run('history',{code},({count,seq,copies})=>{
      const rows=show('還原作品',name(r)+'，目前有 '+count+' 個方塊。'+(!copies.length?'還沒有備份。':''),[['返回',()=>manage(r)]])
      for(const x of copies){
        const text=when(x.stamp)+'　'+({hour:'每小時',day:'每日',before:'還原前'})[x.kind]+'　'+x.count+' 塊'
        button(rows,text,()=>show('確認還原',text+'。目前 '+count+' 塊，差 '+Math.abs(count-x.count)+' 塊。會先備份現在的作品，並請大家離開。',[['取消',()=>historyList(r)],['確定還原',()=>run('restore',{code,seq,stamp:x.stamp}),'danger']]))
      }
    })
  }
  function accounts(){
    const box=show('座號管理','點選座號可暫停或恢復多人遊戲。',[['返回',list]])
    for(const target of cache.seats){
      const off=cache.disabled.includes(target)
      button(box,label(target)+(off?'　恢復':'　停用'),()=>run('disable',{target,off:!off}))
    }
  }
  function schedule(){
    const policy=cache.policy,days=new Set(policy.days)
    const box=show('自動開放時段','台灣時間。沒有選星期就只用總開關。',[['返回',list],['儲存',()=>{
      const a=from.valueAsNumber/60000,b=to.valueAsNumber/60000
      if(!(b>a))return say('結束時間要比開始時間晚。')
      run('policy',{open:policy.open,days:[...days],from:a,to:b})
    },'primary']])
    const grid=document.createElement('div');grid.className='seatGrid';box.append(grid)
    Array.from('日一二三四五六').forEach((d,i)=>{
      const el=button(grid,'週'+d,()=>{if(!days.delete(i))days.add(i);el.setAttribute('aria-pressed',days.has(i))})
      el.setAttribute('aria-pressed',days.has(i))
    })
    function time(t,n){
      const el=document.createElement('input');el.type='time';el.valueAsNumber=n*60000;box.append(t,el);return el
    }
    const from=time('開始',policy.from),to=time('結束',policy.to)
  }
  let sent=new Set(),picker
  async function invite(code){
    const box=show('邀同學','',[['收起',backRoom],['重新整理',()=>invite(code),'primary']])
    box.classList.add('isleInvite');overlay.classList.add('choosingInvite')
    const version=view
    box.textContent='正在確認小島…'
    try{
      const data=await api('list')
      if(view!==version)return
      box.textContent=''
      cache=data
      const room=data.list.find(r=>r.code===code)
      if(!room){box.textContent='找不到這座島，請重新整理。';return}
      const grid=document.createElement('div');box.append(grid)
      const inviteBridge=Object.create(bridge)
      inviteBridge.invErr=e=>e.message==='private'?'先把他加為夥伴，或打開開放參觀':bridge.invErr(e)
      picker=inviteList(grid,inviteBridge,{sent,inside:i=>occupants().includes(label(i)),
        send:async i=>{
          if(!live())throw Error('offline')
          if(data.numbered&&!(await api('list',{code,to:+i})).allowed)throw Error('private')
          if(!live()||view!==version)throw Error('offline')
          await bridge.islandInvite(window,i,code,data.list,text=>{
            if(grid.isConnected&&!overlay.hidden&&picker)picker.note(text)
            else say(text,5000)
          })
          if(room.owner===i||room.invites?.includes(i))return
          return '已邀請 '+label(i)+'。'+(room.invites?'':'如果他還不是夥伴，')+'他會以參觀的方式進來，要一起蓋請到島主設定加為夥伴。'
        }})
    }catch(e){
      if(view!==version)return
      if(e===503)return updating()
      box.textContent='連不上小島，請檢查網路後重新整理。'
    }
  }
  function roomMenu(code,host,people,visitor,number){
    const box=show(number?'房號 '+number:'小島選單',(teacher()?(managing?'老師管理中':'老師觀看中'):visitor?'參觀中':host?'我是島主':'我是夥伴')+'。島上有'+people.join('、')+'。',[['離開小島',()=>leave()],['繼續玩',closePanel,'primary']])
    overlay.classList.add('roomMenu')
    if(!teacher()&&bridge)button(box,'邀同學',()=>invite(code),'primary')
    if(teacher())button(box,managing?'結束管理':'開始管理',()=>{
      if(modern)send(['manage',!managing])
      else{managing=!managing;dirty=true;closePanel()}
    })
    if(collection.pets){
      const label=()=> '顯示寵物：'+(collection.showing()?'開':'關')
      const toggle=button(box,label(),()=>{collection.togglePets();toggle.textContent=label()})
    }
    islandNight.brightness(box,button)
    if(host)button(box,'島主設定',()=>run('list',{},data=>{
      cache=data;settings(data.list.find(r=>r.code===code),backRoom)
    }))
    if(!teacher()&&!visitor&&!host)button(box,'退出夥伴',()=>run('quit',{code},backRoom))
  }
  let lastUpload=0,modern=false,managing=false,nextBeat=0,lease=0
  const trial=()=>teacher()||auth?.seat===98||auth?.seat===99
  function beat(paused=false){
    if(!modern||!pass||pass.free)return
    send(['time',pass.round,pass.left,pass.receipt||'prior',paused])
    nextBeat=performance.now()+9000
  }
  function message(m){
    if(m.kind==='manage'&&teacher()){managing=m.on;dirty=true;refresh();closePanel()}
    if(m.kind!=='time'||!pass||pass.free||pass.round!==m.round||!until||expired)return
    const now=performance.now()
    lease=now+18000
    until=Math.min(until,now+m.left)
    save(now-lastUpload>=60000);refresh()
    if(!pass.left)finish()
  }
  let visitorMode=false
  function connected(features,visitor,code){
    currentCode=code
    visitorMode=visitor
    modern=features===2;managing=false;lease=0
    if(until)beat()
  }
  function save(upload=true){
    if(!until||!pass)return
    // A suspended tab cannot keep spending beyond the last server lease.
    const elapsedTo=modern&&lease?Math.min(performance.now(),lease+2000):performance.now()
    const left=Math.max(0,Math.floor(until-elapsedTo))
    const saved=bridge.islandSave(window,pass.round,left,upload)
    stored=Number.isSafeInteger(saved)
    pass.left=saved??left
    if(upload)lastUpload=performance.now()
    until=performance.now()+pass.left;lastSave=performance.now()
  }
  function pause(){
    if(live())room.land()
    if(until){save();beat(true)}
    until=lease=0
    if(pass?.left===0&&!expired&&!intent)queueMicrotask(()=>{
      if(pass?.left===0&&!expired&&!intent)finish()
    })
  }
  function reset(){clearTimeout(releaseTimer);bridge?.islandPresence?.(window,false);sent=new Set();picker=null;clearWait();force=false;pause();pass=null;expired=notice=false;stop()}
  function resume(){
    if(live()&&!document.hidden&&navigator.onLine&&pass&&!pass.free&&!expired&&!until){until=performance.now()+pass.left;beat()}
  }
  // A stalled socket must not prevent leaving, even when rendering is paused.
  let intent=null,watch,force=false,deadline=0,shown=-1
  function clearWait(){
    clearInterval(watch);intent=null;shown=-1
  }
  function drawWait(){
    const n=waiting()
    if(!n){
      const done=intent;clearWait();done?.();return
    }
    const timedOut=performance.now()>=deadline
    if(shown===(timedOut?n:0)&&!overlay.hidden)return
    shown=timedOut?n:0
    if(!timedOut)return show(expired?'時間到了':'正在存檔','正在確認最後的修改，請稍等。')
    show('還沒存好','最後 '+n+' 個修改可能沒存到。',[
      ['再等一下',()=>waitForSave(intent),'primary'],
      ['直接離開',()=>{
        const done=intent;clearWait();force=true
        if(done===exit)exit();else back()
      },'danger']])
  }
  function waitForSave(done){
    clearWait();intent=done;deadline=performance.now()+5000
    watch=setInterval(drawWait,150);drawWait()
  }
  function checkExit(){
    if(force)return true
    if(intent)intent=back
    else waitForSave(back)
    return false
  }
  function leave(){if(waiting())waitForSave(exit);else exit()}
  async function start(){
    if(intent){shown=-1;drawWait();return}
    if(expired)return finish()
    if(pass){resume();return}
    if(charging||document.hidden)return
    charging=true
    show('準備進島','正在確認遊戲時間。')
    const v=view
    const valid=()=>view===v&&live()&&!document.hidden
    let result
    if(modern&&!trial()){
      try{await api('wardrobe',{own:[],harvest:0})}catch(e){
        charging=false
        if(valid()){exit(true);fail(e)}
        return
      }
      if(!valid()){charging=false;return}
    }
    paying=true
    try{result=teacher()?{free:true}:await bridge.islandStart(window,valid)}catch{}
    paying=false;charging=false
    if(result&&!result.free)used=true
    if(!valid())return
    if(!result){
      exit(true)
      if(!teacher()&&bridge.islandCredit(window)===false)return noTicket()
      show('付款還沒完成','請檢查網路，再試一次。',[['回到平台',back],['再試一次',list]])
      return
    }
    pass=result;lastSave=lastUpload=performance.now();resume();closePanel();refresh()
    if(!result.free&&!visitorMode){
      const key='island-guide-'+auth.seat
      try{if(!localStorage.getItem(key)){guide();localStorage.setItem(key,'1')}}catch{}
    }
  }
  function release(code){
    exit(true)
    show('時間到了','作品已存好，位置已讓給同學。',[['回到平台',back],['用 1 張券續玩 15 分鐘',()=>join(code),'primary']])
  }
  function finish(){
    controls.cancel();wardrobe.close();expired=true;pause()
    if(waiting())return waitForSave(finish)
    clearTimeout(releaseTimer);releaseTimer=setTimeout(()=>release(currentCode),60000)
    show('時間到了','作品已存好。',[['回到平台',back],['用 1 張券續玩 15 分鐘',()=>{if(!live())return say('正在重連，請稍後再試。');clearTimeout(releaseTimer);expired=false;notice=false;pass=null;start()},'primary']])
  }
  function tick(){
    if(intent||!live())return
    if(expired){
      if(!waiting()&&(!$('actions').children.length||overlay.hidden))finish()
      return
    }
    if(!pass){start();return}
    if(!until)return
    if(modern&&lease&&performance.now()>lease+2000){
      pause()
      const note=ticketNote(),extra=waiting()?'有修改還沒確認存好，請回島檢查。':''
      exit(true);fail(0,extra)
      const v=view
      unavailable().then(down=>{if(down&&view===v)fail(503,extra,note)})
      return
    }
    if(modern&&performance.now()>=nextBeat)beat()
    if(until<=performance.now())return finish()
    if(performance.now()-lastSave>=10000){save(performance.now()-lastUpload>=60000);refresh()}
    const left=until-performance.now()
    if(left<=0)return finish()
    if(left<=60000&&!notice){notice=true;say('剩下一分鐘囉！',5000)}
  }
  document.addEventListener('island-release',pause)
  addEventListener('pagehide',pause)
  addEventListener('offline',pause)
  addEventListener('online',resume)
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume())
  function canSend(){
    return !!pass&&!expired&&(pass.free||until>performance.now()&&(!modern||lease>performance.now()))
  }
  return {ticketNote,unavailable,usesMeterPing:()=>modern&&!!until&&!pass?.free,release,rosterChanged:()=>picker?.draw(),connected,message,trial,
    pets:()=>bridge?.islandPets?.(window),
    fish:()=>bridge?.islandFish?.(window),
    titles:()=>bridge?.islandTitles?.(window),
    wallet:()=>bridge?.islandWallet?.(window),
    buy:(id,balance)=>bridge.islandBuy(window,id,balance),
    grant:ids=>bridge.islandGrant(window,ids),
    closet,seat:()=>auth?.seat,readonly:()=>teacher()&&!managing,list,fail,reset,pause,start,tick,leave,checkExit,roomMenu,teacher,login,
    clock:()=>until?'　'+Math.max(0,Math.ceil((until-performance.now())/60000))+' 分鐘':'',
    // Local previews may continue while paused. Only a live lease can send them.
    previewAllowed:()=>!intent&&!!pass&&!expired&&(pass.free||pass.left>0),
    canSend,allowed:()=>!intent&&canSend(),
    open:(code,hue)=>new WebSocket(ISLAND_SERVER.replace(/^http/,'ws')+'/'+code+'?v=2&format=4&items=410&flow=411&looks=412&titles=414&fish=416&pets=418&night=422&g=431&hover=1',['island',auth.ticket,'c'+hue])}
}
