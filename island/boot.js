'use strict'
let islandTeacherKey=''
;(()=>{
  const hash=location.hash
  if(hash)history.replaceState(history.state,'',location.href.split('#')[0])
  let allowed=false
  if(parent!==window){
    try{allowed=!new URLSearchParams(location.search).has('solo')&&parent.__learn601&&parent.islandFrame(window)}catch{}
  }else if(!hash.startsWith('#join=')){
    try{islandTeacherKey=sessionStorage.getItem('isleTeacher')||''}catch{}
    if(hash.startsWith('#teacher=')){
      islandTeacherKey=hash.slice(9)
      try{sessionStorage.setItem('isleTeacher',islandTeacherKey)}catch{}
    }
    allowed=!!islandTeacherKey
  }
  // The template keeps all world scripts inert until entry is approved.
  addEventListener('DOMContentLoaded',()=>{
    if(!allowed){
      document.getElementById('overlay').hidden=false
      document.querySelector('#actions button').onclick=()=>location.replace('learn.html')
      if(parent===window)addEventListener('hashchange',()=>{if(location.hash.startsWith('#teacher='))location.reload()})
      return
    }
    const app=document.importNode(document.getElementById('islandApp').content,true)
    // Dynamically inserted scripts must run in document order.
    for(const script of app.querySelectorAll('script'))script.async=false
    document.body.replaceChildren(app)
  })
  if(!allowed)return
  let failed=false
  function check(e){
    if(e.target instanceof HTMLScriptElement||e.filename?.includes('/island/'))failed=true
  }
  addEventListener('error',check,true)
  addEventListener('load',()=>{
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
