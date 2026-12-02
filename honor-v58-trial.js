;(function(){
  'use strict';
  const preview=new URLSearchParams(location.search).get('honorTrial')==='1';
  if(!preview||location.hostname!=='jcmps601.github.io')return;
  let active;
  function warnBeforeLeaving(event){
    event.preventDefault();
    event.returnValue='';
  }
  function setRoundBusy(caller,busy,reason){
    if(!active||caller!==active.frame.contentWindow)return;
    active.busy=Boolean(busy);
    active.close.disabled=active.busy;
    active.close.textContent=active.busy?(reason==='refund'?'退點處理中，請稍候':'抽獎進行中，請稍候'):'返回 601';
    if(active.busy)window.addEventListener('beforeunload',warnBeforeLeaving);
    else window.removeEventListener('beforeunload',warnBeforeLeaving);
  }
  async function request(caller,action,args){
    const current=active;
    if(!current||caller!==current.frame.contentWindow||!['v58-state','v58-luck','v58-cancel','v58-refund'].includes(action)){
      throw new Error('請從 601 學習平台開啟榮譽卡');
    }
    const token=await current.getToken();
    if(current!==active)throw new Error('榮譽卡已關閉');
    const response=await fetch('https://gpfoogcreaxunlppuasq.supabase.co/functions/v1/honor-platform',{method:'POST',
      headers:{apikey:'sb_publishable_Qq6Vn3dZXQnNfCw79B5ORw_zBR1c5_1','Content-Type':'application/json',Authorization:'Bearer '+token},
      body:JSON.stringify({action,platformSeat:current.seat,mode:args.mode,requestId:args.requestId,prizeId:args.prizeId}),
      signal:AbortSignal.timeout(15000)
    });
    const data=await response.json();
    if(!response.ok){
      const error=new Error(data.message||'暫時無法取得榮譽卡');error.status=response.status;throw error;
    }
    return data;
  }
  function studentButton(container,seat,getToken){
    if(!container||!['98','99'].includes(String(seat))||container.querySelector('[data-v58-rehearsal]'))return;
    const button=document.createElement('button');
    button.type='button';button.className='rwbtn honor-trial-button';button.dataset.v58Rehearsal='1';
    button.textContent='我的榮譽卡（10 種玩法驗收）';
    button.onclick=()=>{
      if(active)return;
      const dialog=document.createElement('dialog');dialog.className='honor-trial-dialog';
      dialog.setAttribute('aria-label','我的榮譽卡');
      const wrapper=document.createElement('div');wrapper.className='honor-trial-bar';
      const label=document.createElement('h2');label.textContent='我的榮譽卡';
      const close=document.createElement('button');close.type='button';close.textContent='返回 601';
      const frame=document.createElement('iframe');frame.title='榮譽卡 v58 抽獎';
      frame.src='honor-v58-student.html?view=5';
      wrapper.append(label,close);dialog.append(wrapper,frame);
      active={frame,seat:String(seat),getToken,close,busy:false};
      close.onclick=()=>{if(!active.busy)dialog.close();};
      dialog.addEventListener('cancel',event=>{if(active.busy)event.preventDefault();});
      dialog.addEventListener('close',()=>{
        window.removeEventListener('beforeunload',warnBeforeLeaving);
        active=null;
        dialog.remove();
        button.focus();
      },{once:true});
      document.body.append(dialog);dialog.showModal();
    };
    container.append(button);
  }
  function teacherButton(container){
    if(!container||container.querySelector('[data-v58-rehearsal]'))return;
    const link=document.createElement('a');link.className='rwbtn honor-trial-button';link.dataset.v58Rehearsal='1';
    link.href='honor-v58-teacher.html';link.textContent='榮譽卡 v58 教師驗收';
    container.append(link);
  }
  window.HONOR_PREVIEW=Object.freeze({mountStudent:studentButton,mountTeacher:teacherButton});
  window.HONOR_V58_STUDENT=Object.freeze({request,setRoundBusy});
})();

