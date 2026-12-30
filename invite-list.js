// 兩個遊戲共用平台的座號、上線時間與邀請限制。
function inviteList(box,P,{inside,send,sent,allowed=()=>true}){
  box.innerHTML=`<style>
  .invSeats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:3px;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}
  :is(#pkPanel,#overlay) .invSeats button{display:flex;align-items:center;justify-content:center;gap:2px;flex-direction:column;border:3px solid #e9d5ae;border-radius:14px;background:white;color:#999;min-width:0;min-height:48px;padding:3px 0;box-shadow:none;line-height:1.25;font-size:16px;font-weight:900;white-space:nowrap;touch-action:pan-y}
  :is(#pkPanel,#overlay) .invSeats button:disabled{opacity:.65;cursor:default}
  :is(#pkPanel,#overlay) .invSeats button.on{border-color:#2f9e44;background:#ebfbee;color:#2b8a3e}
  .invSeats button.on span:before{content:"● ";color:#2f9e44}
  :is(#pkPanel,#overlay) .invSeats button.sent{border-color:#f59f00;background:#fff3bf;color:#a3400c;opacity:1}
  :is(#pkPanel,#overlay) .invSeats small{font-size:14px;color:inherit}
  .invHint,.invStatus{font-size:15px;line-height:1.4;font-weight:800}
  .invStatus{color:#126042;overflow-wrap:anywhere}
  </style><div class="invHint">綠點表示在線上，按座號就能邀請。</div>
  <div class="invStatus" role="status"></div><div class="invSeats"></div>`
  const grid=box.querySelector('.invSeats'),status=box.querySelector('.invStatus')
  const note=t=>status.textContent=t
  let online={},version=0
  const pending=new Set()
  function draw(){
    const top=grid.scrollTop
    grid.replaceChildren()
    for(const i of P.seats()){
      if(+i===+P.seat()||!allowed(i))continue
      const b=document.createElement('button'),label=document.createElement('span')
      label.textContent=P.seatName(i).replace('測試帳號 ','測試 ')
      b.append(label)
      const cd=P.invCool(i)
      const reason=inside(i)?'在房間':pending.has(i)?'送出中':sent.has(i)?'已邀請':
        !online[i]?'':cd?'等 '+Math.ceil(cd/60000)+' 分鐘':''
      b.disabled=!!reason||!online[i]
      b.className=!b.disabled?'on':reason==='已邀請'?'sent':''
      b.setAttribute('aria-label',label.textContent+(reason?' '+reason:''))
      b.title=reason||(online[i]?'邀請他':'不在線上')
      if(reason)b.append(Object.assign(document.createElement('small'),{textContent:reason}))
      b.onclick=async()=>{
        if(inside(i)||pending.has(i)||sent.has(i))return
        pending.add(i);draw()
        try{
          if(!navigator.onLine)throw Error('offline')
          const text=await send(i)
          sent.add(i);note(text||'已邀請 '+P.seatName(i)+'，等他接受。')
        }catch(e){note(P.invErr(e))}
        finally{pending.delete(i);draw()}
      }
      grid.append(b)
    }
    grid.scrollTop=top
  }
  async function refresh(auto=false){
    const v=++version
    if(!auto){note('看看誰在線上…');online={};draw()}
    try{
      const data=await P.inviteOnline()
      if(v!==version)return
      online=data;if(!auto||status.textContent.startsWith('連不上'))note('')
    }catch{if(v!==version)return;online={};note('連不上平台，請檢查網路後重新整理。')}
    draw()
  }
  async function poll(){
    if(!grid.isConnected||!grid.getClientRects().length)return
    if(!document.hidden)await refresh(true)
    setTimeout(poll,5000)
  }
  refresh().then(()=>setTimeout(poll,5000))
  return {draw,refresh,note}
}
