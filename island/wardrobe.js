'use strict'
const outfitSlots=[[1,2,3,13,14,15,16,17,18,19,20,21],[4,5,22,23,24,25],[6,7,8,26,27,28,29,30],[9,10,31,32,33,34,35,36],[11,12,37,38,39,40]]
const outfitNames=['脫下','雙芽盆栽','玉兔耳機','日出王冠','深海蛙鏡','莓果星鏡','晴空飛翼','夕陽蝶翼','小小火箭','檸檬雨衣','海灣水手','冰棒隊長','星光魔杖','虎斑貓耳','鯊魚鰭','荷包蛋','法師尖帽','消防帽','棒球帽','聖誕帽','鹿角樹','杯麵頭','圓框眼鏡','海盜眼罩','八字鬍','閃電面紋','貓掌背包','恐龍背刺','潛水氣瓶','彩虹披風','太空衛星','黃蜂條紋','西瓜背心','企鵝禮服','太空裝','籃球球衣','森林吊帶','蘿蔔棒','網球拍','海王三叉戟','小紅傘']
function cleanOutfit(items){
  return outfitSlots.map((ids,i)=>Array.isArray(items)&&ids.includes(items[i])?items[i]:0)
}
// Bake painted boxes into one vertex-coloured mesh per occupied slot.
const outfitCube=new T.BoxGeometry().toNonIndexed()
function accessory(a,i){
  const {body:B,head:H,crown:C,rightHand:R}=a.joints
  const gold=0xffb317,cream=0xfff7e0,ink=0x203054,red=0xff3449,ice=0x40e6ec,pink=0xff5693
  let parent
  const xyz=[],rgb=[]
  function box(p,c,x,y,z,w,h,d,r=0){
    parent=p
    const color=new T.Color(c),v=new T.Vector3(),pos=outfitCube.attributes.position
    for(let j=0;j<pos.count;j++){
      v.fromBufferAttribute(pos,j)
      xyz.push(x+v.x*w*Math.cos(r)-v.y*h*Math.sin(r),y+v.x*w*Math.sin(r)+v.y*h*Math.cos(r),z+v.z*d)
      rgb.push(color.r,color.g,color.b)
    }
  }
  function star(p,x,y,z,k,c){for(let j=0;j<3;j++)box(p,c,x,y,z,.54*k,.19*k,.1*k,j*Math.PI/3);box(p,0xffed88,x,y,z+.055*k,.2*k,.2*k,.04*k,.78)}
  if(i===0){box(C,0xb64e2f,0,.08,0,.46,.2,.44);box(C,0xf47b42,0,.19,0,.56,.09,.52);box(C,0x28834a,0,.32,0,.07,.24,.07)}
  if(i===2){box(C,gold,0,.065,0,.85,.15,.66);box(C,gold,0,.27,0,.21,.38,.54);box(C,red,0,.2,.344,.18,.18,.1,.785)}
  if(i===3)box(H,ink,0,.05,.51,.3,.08,.08)
  if(i===4)box(H,0x861254,0,.03,.52,.2,.045,.08)
  if(i>=5&&i<=7)box(B,ink,0,.16,-.41,.45,.32,.38)
  if(i===7)box(B,ink,0,.16,-.66,1.2,.16,.16)
  if(i===5)box(B,0x18cdeb,0,.27,-.61,.38,.38,.2,.785)
  if(i===6)box(B,0x6b266a,0,.245,-.61,1.25,.16,.14)
  if(i===6)box(B,ink,0,.27,-.61,.17,.75,.16)
  for(let l of [-1,1]){
  if(i===0)box(C,l===1?0x76da32:0x21ad55,l*.21,.43+l*.04,0,.47,.19,.22,l*.52)
  if(i===1){box(H,cream,l*.27,.70,0,.23,.64,.21,-l*.21);box(H,pink,l*.28,.73,.11,.12,.41,.035,-l*.21);box(H,ice,l*.53,0,0,.21,.44,.41);box(H,cream,l*.63,0,0,.08,.25,.23)}
  if(i===2){box(C,gold,l*.33,.2,0,.19,.28,.58);box(C,0xffe25b,l*.33,.37,0,.19,.1,.58)}
  if(i===3){box(H,ink,l*.23,.05,.52,.43,.32,.11);box(H,0x118dc6,l*.23,.05,.585,.34,.23,.04);box(H,ice,l*.23-.045,.09,.612,.16,.06,.025,.6)}
  if(i===4)star(H,l*.245,.04,.56,.84,pink)
  if(i===5)for(let j=0;j<3;j++){box(B,cream,l*(.53+j*.09),.08+j*.19,-.58,.64+j*.18,.2,.14,l*.43);box(B,gold,l*(.8+j*.18),.22+j*.23,-.58,.16,.2,.15,l*.43)}
  if(i===6)for(let j of [-1,1]){let x=l*(j===1?.81:.65),y=.28+j*.34;box(B,0x6b266a,x,y,-.61,.72,j===1?.86:.57,.16,l*-.48);box(B,j===1?0xff6733:gold,x,y,-.61,.56,j===1?.69:.42,.19,-l*.48);box(B,cream,x+l*.13,y+.06,-.61,.16,.16,.22)}
  if(i===7){let x=l*.62;for(let [y,w,h,c] of [[.32,.39,.79,cream],[.8,.31,.18,red],[.945,.18,.12,red],[-.11,.33,.13,ink],[-.25,.2,.19,gold],[.35,.41,.15,0x198ddd]])box(B,c,x,y,-.71,w,h,w)}
  if(i===8){box(B,gold,l*.31,.08,0,.11,.31,.55);box(B,0xff7d09,0,l*.094,.33,.083,.08,.06)}
  if(i===9){box(B,cream,l*.31,.08,0,.11,.31,.55);box(B,0x2359c5,l*.17,.19,.327,.37,.12,.04,l*.51)}
  }
  if(i===8){box(B,0xffcf02,0,.03,0,.73,.56,.62);box(B,0xffae00,0,-.22,0,.88,.13,.65);box(B,gold,0,.28,0,.83,.13,.69)}
  if(i===9){box(B,cream,0,.04,0,.72,.55,.59);box(B,0x2359c5,0,-.18,0,.75,.11,.61);box(B,red,0,.02,.36,.15,.22,.07,.45);box(B,red,0,.12,.37,.14,.14,.08,.78)}
  if(i===10||i===11){box(R,i===10?0xc17a42:gold,.14,-.26,.09,.08,.85,.09,-.9)
  let x=.50,y=.025;if(i===10){box(R,ice,x,y,.09,.35,.54,.19,-.9);box(R,pink,x+.15,y+.12,.09,.36,.22,.2,-.9);box(R,cream,x+.06,y+.13,.20,.08,.09,.04,-.9)}else star(R,x+.04,y+.04,.09,1.3,gold)}

  // All pieces of each accessory share a single joint and draw call.
  const id=i+1,green=0x49bd58,blue=0x1567b3,plum=0x642b9c,orange=0xff7c19,white=0xffffff
  const hat=(...v)=>box(C,...v),face=(...v)=>box(H,...v)
  const shell=(...v)=>box(B,...v),tool=(...v)=>box(R,...v)
  const pair=fn=>{fn(-1);fn(1)}
  switch(id){
    case 13:
      pair(s=>{hat(ink,s*.33,.107,0,.35,.35,.24,.785);hat(pink,s*.33,.1,.13,.17,.18,.03,.785)})
      break
    case 14:
      hat(blue,0,.03,0,.76,.11,.72)
      for(let j=0;j<4;j++)hat(0x4298db,0,.13+j*.105,-j*.065,.17,.13,.59-.12*j)
      break
    case 15:
      hat(white,0,.035,0,1,.095,.58);hat(white,0,.035,0,.72,.1,.84)
      hat(gold,0,.17,0,.43,.2,.4);hat(0xffe568,0,.29,0,.29,.06,.28)
      break
    case 16:
      hat(plum,0,0,0,1.29,.1,1.1)
      for(let j=0;j<5;j++)hat(j===0?gold:plum,.012*j*j,.105+j*.105,0,.74-.12*j,.12,.74-.12*j)
      hat(gold,.29,.595,0,.15,.15,.15,.78)
      break
    case 17:
      hat(red,0,0,0,1.2,.11,1);hat(red,0,.16,0,.94,.27,.77)
      hat(gold,0,.29,0,.12,.14,.84);hat(gold,0,.16,.42,.25,.25,.09,.785)
      break
    case 18:
      hat(blue,0,.08,0,.97,.21,.81);hat(ice,0,-.005,.44,.96,.08,.49)
      hat(white,0,.13,.405,.14,.14,.04,.78);hat(ice,0,.21,0,.14,.08,.14)
      break
    case 19:
      hat(white,0,.025,0,1.06,.17,.91);hat(red,0,.2,0,.82,.22,.69)
      hat(red,.13,.37,0,.6,.19,.52,-.28);hat(white,.48,.32,0,.24,.24,.25)
      break
    case 20:
      pair(s=>{hat(0x965444,.26*s,.21,0,.11,.55,.14,-s*.38);hat(0x965444,.45*s,.29,0,.34,.105,.13,s*.31)
        hat(0x965444,.57*s,.41,0,.10,.22,.13);hat(gold,.59*s,.55,0,.12,.12,.14,.7)})
      break
    case 21:
      hat(red,0,.12,0,.69,.29,.59);hat(cream,0,.26,0,.78,.08,.69)
      hat(gold,0,.33,0,.63,.1,.55);hat(cream,0,.1,.3,.42,.105,.04)
      pair(s=>hat(ink,.13+s*.09,.46,0,.044,.4,.05,-.33+s*.15))
      break
    case 22:
      face(ink,0,.03,.53,.18,.045,.04)
      pair(s=>{for(let j=0;j<8;j++){
        const t=j*Math.PI/4
        face(ink,s*.20+.16*Math.sin(t),.023+.16*Math.cos(t),.53,.15,.045,.044,-t)
      }})
      break
    case 23:
      face(ink,0,.15,.525,.83,.06,.04,-.48);face(ink,.19,.02,.55,.28,.245,.06,.12)
      face(cream,.19,.02,.59,.10,.10,.025,.785)
      break
    case 24:
      pair(s=>{face(0x452935,s*.147,-.133,.531,.31,.086,.071,s*.18);face(0x452935,s*.327,-.088,.53,.12,.09,.07,s*.85)})
      break
    case 25:
      pair(s=>{face(gold,s*.36,.095,.5,.075,.18,.052,-.52);face(orange,s*.36,.015,.51,.12,.055,.05)
        face(gold,s*.36,-.05,.51,.064,.16,.051,-.5)})
      break
    case 26:
      shell(0x974283,0,.01,-.43,.78,.73,.37)
      shell(pink,0,-.055,-.64,.36,.25,.08)
      for(let j=-1;j<=1;j++)shell(cream,j*.19,.16-Math.abs(j)*.05,-.64,.13,.14,.07)
      pair(s=>shell(pink,.27*s,.38,-.48,.2,.2,.22,.785))
      break
    case 27:
      shell(green,0,.1,-.43,.5,.82,.36)
      for(let j=0;j<3;j++)shell(orange,0,.42-.31*j,-.69,.23,.28,.28,.785)
      break
    case 28:
      shell(ink,0,.12,-.38,.89,.46,.28)
      pair(s=>{shell(gold,s*.25,.14,-.58,.36,.89,.36);shell(ink,s*.25,.19,-.58,.38,.15,.38)
        shell(ice,s*.25,.65,-.59,.14,.16,.15)})
      break
    case 29:
      shell(ink,0,.28,-.4,.87,.12,.33)
      ;[red,orange,gold,green,ice,plum].forEach((c,j)=>shell(c,0,.18-j*.11,-.52-j*.046,.79+j*.089,.122,.12))
      break
    case 30:
      shell(ink,0,.22,-.46,.4,.45,.46);shell(ice,0,.22,-.73,.25,.25,.12)
      shell(gold,0,.27,-.55,1.8,.1,.1)
      pair(s=>{shell(blue,s*.8,.27,-.57,.8,.63,.12)
        for(let j=-1;j<=1;j++)shell(ice,s*.8+j*.22,.27,-.64,.023,.62,.024)
        shell(ice,s*.8,.27,-.64,.78,.025,.024)})
      break
    case 31:case 32:case 33:case 34:case 35:case 36:{
      const c=[gold,red,ink,white,0xea3524,green][id-31]
      shell(c,0,.035,0,.71,.55,.569)
      const patch=(color,x,y,w,h,r=0)=>shell(color,x,y,.3,w,h,.023,r)
      if(id===31)pair(s=>shell(ink,0,.03+s*.136,0,.72,.115,.59))
      if(id===32){shell(green,0,-.18,0,.73,.13,.59);pair(s=>patch(ink,s*.18,.1,.064,.1,s*.38));patch(ink,0,-.02,.06,.09)}
      if(id===33){patch(cream,0,.04,.39,.43);pair(s=>shell(red,s*.08,.18,.33,.15,.11,.06,s*.3))}
      if(id===34){shell(blue,0,-.163,0,.73,.09,.59);patch(ink,0,.07,.48,.23);pair(s=>shell(s>0?red:ice,s*.12,.07,.33,.12,.11,.04))}
      if(id===35){pair(s=>patch(white,s*.28,.03,.05,.52));patch(white,0,.17,.26,.065);patch(white,.033,0,.07,.34,-.39)}
      if(id===36){pair(s=>{patch(0xb56d33,s*.21,.1,.095,.4);shell(gold,s*.21,.02,.325,.075,.075,.03)});patch(0xf4b951,0,-.11,.43,.14)}
      break
    }
    case 37:case 38:case 39:case 40:{
      tool(id===39?gold:ink,.14,-.26,.09,.07,.79,.08,-.9)
      if(id===37){
        tool(orange,.46,0,.09,.29,.52,.26,-.9)
        pair(s=>tool(green,.72,.21+s*.074,.09,.29,.11,.12,.65+s*.55))
      }
      if(id===38){
        for(let j=0;j<8;j++){const t=Math.PI*j/4;tool(green,.54+.24*Math.sin(t),.05+.24*Math.cos(t),.09,.22,.068,.08,-t)}
        for(let j=-1;j<=1;j++){tool(white,.54+j*.09,.05,.09,.023,.43,.04);tool(white,.54,.05+j*.09,.09,.43,.023,.04)}
      }
      if(id===39){
        tool(gold,.46,.015,.09,.51,.078,.085,0)
        for(let j=-1;j<=1;j++)tool(gold,.46+j*.2,.13+(j===0?.043:0),.09,.072,j===0?.39:.29,.09)
      }
      if(id===40){tool(red,.59,.065,.09,.65,.115,.48);tool(white,.51,.16,.09,.47,.097,.43);tool(red,.51,.23,.09,.22,.065,.18)}
      break
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true}))
  parent.add(mesh);a.materials?.add(mesh.material)
  return mesh
}
function dress(a,items){
  const next=cleanOutfit(items)
  if(!a.gear)a.gear=[]
  next.forEach((id,j)=>{
    if(id===(a.outfit?.[j]||0))return
    const old=a.gear[j]
    if(old){
      a.materials?.delete(old.material);old.removeFromParent()
      old.geometry.dispose();old.material.dispose()
    }
    a.gear[j]=id?accessory(a,id-1):null
  })
  a.outfit=next
}
function createWardrobe(){
  let storageKey='',items=cleanOutfit(),preview,modal,scene3,cam,gl
  let state=null,generation=0,queue=Promise.resolve(),refresh,notice
  function makeDialog(){
    const el=document.createElement('dialog')
    if(el.showModal)return el
    const shade=document.createElement('div')
    shade.className='islandShade';shade.hidden=true;shade.append(el);document.body.append(shade)
    el.showModal=()=>{shade.hidden=false;el.open=true;el.setAttribute('open','')}
    el.close=()=>{
      if(!el.open)return
      shade.hidden=true;el.open=false;el.removeAttribute('open');el.dispatchEvent(new Event('close'))
    }
    return el
  }
  function close(){modal?.close();notice?.close()}
  function clear(){generation++;state=null;close();storageKey='';items=cleanOutfit();dress(avatar,items)}
  function load(seat){
    storageKey='island-fitting-v1-'+seat
    try{items=cleanOutfit(JSON.parse(localStorage.getItem(storageKey)))}catch{items=cleanOutfit()}
    dress(avatar,items)
  }
  function studio(){
    if(gl)return
    preview=createAvatar()
    cam=new T.OrthographicCamera(-2,2,1.55,-1.55,.1,30)
    cam.position.set(0,3,9);cam.lookAt(0,1.16,0)
    scene3=new T.Scene()
    const light=new T.DirectionalLight(0xfff6ee,2.25);light.position.set(-3,6,4)
    scene3.add(preview.root,light,new T.HemisphereLight(0xfffbf5,0xffe2ed,1.85))
    gl=new T.WebGLRenderer({alpha:true,antialias:true})
  }
  function icon(id,size){
    studio()
    preview.setColor(color)
    dress(preview,outfitSlots.map(ids=>ids.includes(id)?id:0))
    preview.root.rotation.y=outfitSlots[2].includes(id)?2.65:.25
    cam.left=-1.65;cam.right=1.65;cam.top=1.55;cam.bottom=-1.55;cam.updateProjectionMatrix()
    const thumb=document.createElement('canvas')
    thumb.width=size;thumb.height=Math.round(size*136/144)
    gl.setSize(thumb.width,thumb.height,false);gl.render(scene3,cam)
    thumb.getContext('2d').drawImage(gl.domElement,0,0)
    return thumb
  }
  function announce(ids){
    if(!ids.length)return
    if(!notice){
      notice=makeDialog();notice.id='islandGift'
      if(!notice.parentNode)document.body.append(notice)
    }
    notice.textContent=''
    for(const text of ['得到新造型！',ids.map(id=>outfitNames[id]).join('、')]){
      const el=document.createElement('p');el.textContent=text;notice.append(el)
    }
    notice.firstChild.after(icon(ids[0],360))
    const ok=document.createElement('button');ok.className='primary';ok.textContent='收下';ok.onclick=()=>notice.close();notice.append(ok)
    if(!notice.open)notice.showModal()
  }
  function sync(wear){
    const school=room.shop(),epoch=generation
    if(!school?.seat()&&!school?.teacher())return Promise.resolve(false)
    if(school.trial()){
      if(!storageKey)load(school.seat())
      if(wear){
        items=wear.slice()
        try{localStorage.setItem(storageKey,JSON.stringify(items))}catch{say('這次穿搭只保留到離島。')}
        if(room.active)room.wear(items)
      }
      state={free:true,own:outfitSlots.flat()}
      if(room.active)dress(avatar,items)
      return Promise.resolve(true)
    }
    async function run(){
      if(epoch!==generation)return false
      const w=school.wallet()
      if(!w)return false
      const profile=await school.closet({own:w.own,harvest:w.harvest,code:room.shopCode(),...(wear?{wear}:{})})
      if(epoch!==generation)return false
      items=cleanOutfit(profile.wear)
      if(room.active)dress(avatar,items)
      state={...w,...profile}
      const gifts=profile.own.filter(id=>!w.prices[id]&&!w.own.includes(id))
      if(gifts.length&&await school.grant(gifts)&&epoch===generation)announce(gifts)
      if(modal?.open)refresh?.()
      return true
    }
    queue=queue.then(run).catch(()=>false)
    return queue
  }
  function progress(id){
    if(!id||state.own.includes(id))return '已擁有'
    if(state.prices[id])return state.prices[id]+' 金幣'
    const goal=(s,n,total)=>s+' '+Math.min(n||0,total)+'／'+total
    const team={7:[2,10],17:[2,20],29:[4,25],34:[3,30]}[id]
    if(team)return goal(team[0]+' 人一起蓋，各留 ',state.coop[id],team[1])
    return ({5:goal('累積新格',state.total,100),20:goal('收集造型',state.own.length,10),
      25:goal('穿上不同的兩件以上搭配',state.mixes,5),36:goal('農場收成',state.harvest,30)})[id]||
      '建造驚喜 · 已蓋 '+state.total+' 個新格'
  }
  async function open(){
    const school=room.shop()
    if(!school)return
    const epoch=generation
    if(!await sync()&&!state){say('請連線後再打開衣櫃。');return}
    if(epoch!==generation||modal?.open)return
    if(notice?.open){notice.addEventListener('close',()=>{if(epoch===generation)open()},{once:true});return}
    if(!modal){
      modal=makeDialog();modal.id='fitting'
      if(!modal.parentNode)document.body.append(modal)
      studio()
    }
    let draft=items.slice(),slot=0,angle=.32,x
    preview.setColor(color)
    modal.textContent=''
    function add(tag,parent=modal,text=''){
      const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
    }
    function button(parent,label,fn){
      const b=add('button',parent,label);b.onclick=fn;return b
    }
    const top=add('div')
    button(top,'返回',()=>modal.close());add('strong',top,'小島衣櫃')
    button(top,'全脫下',()=>{draft=cleanOutfit();update()})
    const status=add('small')
    function clock(){
      if(epoch!==generation)return
      status.textContent=(state.free?'自由試穿':state.coins+' 金幣')+'　·　'+(room.active?(school.clock()?'剩下'+school.clock():'免計時'):'大廳不計時')
    }
    clock()
    const timer=setInterval(clock,1000)
    const tabs=add('nav'),stage=add('section'),panel=add('div')
    stage.append(gl.domElement)
    add('small',stage,'試穿中　左右拖動轉一圈')
    const title=add('strong',panel)
    button(panel,'下排 ↓',()=>{
      const end=choices.scrollTop+choices.clientHeight>=choices.scrollHeight-2
      choices.scrollTo({top:end?0:choices.scrollTop+choices.clientHeight,behavior:'smooth'})
    })
    button(panel,'回正面',()=>{angle=0;draw()})
    const choices=add('aside')
    const description=add('small'),actions=add('footer')
    let busy=false
    const thumbnails=new Map()
    function controls(){
      clock()
      const id=draft[slot],locked=draft.some(n=>n&&!state.own.includes(n))
      const price=state.prices?.[id]||0,balance=state.coins
      const buying=price&&!state.own.includes(id)
      description.textContent=!id?'這個位置先空著':progress(id)
      actions.textContent=''
      if(buying&&price>balance)description.textContent+=' · 還差 '+(price-balance)+' 金幣'
      if(buying&&!school.wallet()?.online)description.textContent+=' · 連線後才能購買'
      const btn=button(actions,buying?'購買':locked?'有未擁有的造型':'穿上',async()=>{
        if(busy)return
        if(buying){
          description.textContent='花 '+price+' 金幣，買完剩 '+(balance-price)+' 金幣'
          actions.textContent=''
          button(actions,'取消',controls)
          button(actions,'確認購買',async()=>{
            if(busy)return
            busy=true;actions.textContent='';description.textContent='確認中…'
            let failure
            try{
              const done=await school.buy(id,balance)
              if(epoch!==generation)return
              const synced=await sync()
              if(!done||!synced)failure='請重新打開衣櫃核對餘額和造型。'
            }catch{failure='請連線後再確認。'}
            finally{busy=false;if(modal.open&&epoch===generation){update();if(failure)description.textContent=failure}}
          }).className='primary'
          return
        }
        busy=true;btn.disabled=true
        const saved=await sync(draft.slice())
        if(epoch!==generation||!modal.open)return
        if(saved){
          modal.close();if(room.active)closePanel()
        }else{busy=false;controls();description.textContent='穿搭還沒存好，請稍後再試。'}
      })
      btn.className='primary'
      btn.disabled=busy||(buying?(balance<price||!school.wallet()?.online):locked)
    }
    function draw(){
      const w=stage.clientWidth,h=stage.clientHeight-30
      if(!w||h<=0)return
      const half=Math.max(1.64,1.67*h/w)
      cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
      preview.root.rotation.y=angle
      gl.setSize(w*1.5,h*1.5,false);gl.render(scene3,cam)
    }
    function update(){
      const offset=choices.scrollTop
      title.textContent=outfitNames[draft[slot]]+(draft[slot]?'':'這一件')
      dress(preview,draft)
      Array.from(tabs.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===slot))
      choices.textContent=''
      for(const id of [...outfitSlots[slot],0]){
        const b=button(choices,'',()=>{draft[slot]=id;update()})
        if(id&&!thumbnails.has(id)){
          const thumb=icon(id,144)
          b.append(thumb)
          thumbnails.set(id,thumb)
        }else if(id)b.append(thumbnails.get(id))
        add('span',b,outfitNames[id]);if(id)add('small',b,state.own.includes(id)?'已擁有':state.prices[id]?progress(id):'怎麼拿');b.setAttribute('aria-pressed',draft[slot]===id)
      }
      choices.scrollTop=offset
      dress(preview,draft);draw();controls()
    }
    ;['頭飾','臉部','背部','服裝','手拿'].forEach((label,j)=>button(tabs,label,()=>{slot=j;angle=j===2?2.65:.32;choices.scrollTop=0;update();choices.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})}))
    refresh=()=>{clock();update()}
    stage.onpointerdown=e=>{x=e.clientX;stage.setPointerCapture(e.pointerId)}
    stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId)){angle+=(e.clientX-x)*.021;x=e.clientX;draw()}}
    modal.showModal();update()
    const observer=new ResizeObserver(draw);observer.observe(stage);modal.addEventListener('close',()=>{clearInterval(timer);observer.disconnect();refresh=null},{once:true})
  }
  return {load,clear,open,sync,close,current:()=>items}
}
