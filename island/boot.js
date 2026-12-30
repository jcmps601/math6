'use strict'
;(()=>{
  let failed=false
  function check(e){
    if(e.target instanceof HTMLScriptElement||e.filename?.includes('/island/'))failed=true
  }
  addEventListener('error',check,true)
  addEventListener('DOMContentLoaded',()=>{
    removeEventListener('error',check,true)
    if(!failed)return
    const overlay=document.getElementById('overlay')
    overlay.hidden=false
    overlay.querySelector('h2').textContent='小島載入失敗'
    document.getElementById('message').textContent='請檢查網路，再試一次。'
    const reload=document.createElement('button'),back=document.createElement('button')
    reload.textContent='重新載入';reload.className='primary';reload.onclick=()=>location.reload()
    back.textContent='回平台';back.onclick=()=>{
      if(parent!==window&&parent.__learn601?.islandBack)parent.__learn601.islandBack(window)
      else location.href='learn.html'
    }
    document.getElementById('actions').textContent='';document.getElementById('actions').append(back,reload)
  })
})()
