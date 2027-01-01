'use strict'
const watchSeat=(()=>{
 try{
   if(parent===window||parent.__learn601?.isTest()!==true)return 0
   const seat=Number(parent.__learn601.seat())
   return [98,99].includes(seat)?seat:0
 }catch{return 0}
})()
if(!watchSeat){
 document.body.innerHTML='<article style="margin:22vh auto;text-align:center"><h2>方塊守夜尚未開放</h2><a href="learn.html" target="_top">回平台</a></article>'
}else{
 document.body.append(document.querySelector('template').content)
 for(const src of ['island/three.js','nightwatch/hero.js','nightwatch/sim.js','nightwatch/coverage.js','nightwatch/view.js','nightwatch/game.js']){
  const script=document.createElement('script')
  script.async=false;script.src=src;document.head.append(script)
 }
}
