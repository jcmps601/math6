/* v263 platform integration. Only existing student sum/stat paths are used. */
(function(root){
'use strict';
const M=()=>root.XMAS_MODEL,C=()=>M().XMAS_CFG;
const names={'acc-xmashat':'聖誕帽','acc-antler':'麋鹿角','acc-snowpal':'雪人小夥伴','acc-giftpile':'禮物堆','fr-wreath':'聖誕花圈框','fr-snowflake':'雪花冰晶框','fm-xmastree':'農場聖誕樹','deco-xmaslights':'水族箱燈串','np-xmasstar':'聖誕星光名牌',get coin(){return C().coin+' 金幣'},get coin300(){return C().fallbackCoin+' 金幣'},get water(){return C().water+' 滴水'},get fert(){return C().fert+' 份肥料'},honor:'榮譽卡免費抽獎 1 次'};
const titleIds=['t-xmas-helper','t-xmas-collector','t-xmas-star','t-egg-xmaseve','t-egg-newyear'];
const ids=new Set([...titleIds,'fr-wreath','fr-snowflake','np-xmasstar']);
const safe=(fn,otherwise=false)=>{try{return fn()}catch(e){return otherwise}};
const state=()=>sum.xm||=(M().mergeEvent());
const phase=()=>M().phase(xmasDay());
const usable=()=>!!root.XMAS_MODEL&&!!user&&!!sum&&!economyPaused;
const actual=()=>M().taipeiDay();
// Preview dates never change the platform's real question dates. For test seats only,
// the selected virtual day uses today's actual three-slot progress; opened boxes are proof of earlier preview completion.
const preview=()=>!!user&&isTest(user.seat)&&xmasDay()!==actual();
function doneOf(d){if(todayDone(d))return true;if(!preview())return false;if(sum.xm?.bx?.[d])return true;return d===xmasDay()&&todayDone()}
function progressOf(d){return tdProgress(preview()&&d===xmasDay()?undefined:d)}

function eventTime(){const d=xmasDay(),t=Date.now();return d===actual()?t:Date.parse(d+'T00:00:00+08:00')+(t%86400000)}
function own(id,S=sum){
 if(id.startsWith('acc-'))return !!S?.pet?.own?.[id.slice(4)];
 if(id==='fm-xmastree')return !!S?.fdc?.own?.[id];
 if(id==='deco-xmaslights')return !!S?.aq?.dc?.own?.xmaslights;
 return !!S?.look?.own?.[id]
}
// Pure detached state mutations inside the existing sum transaction. No side effects.
function grantOn(S,id,t){
 if(own(id,S))return true;
 if(id.startsWith('acc-')){if(!S.pet)return false;(S.pet.own||={})[id.slice(4)]=1;S.pet.u=t}
 else if(id==='fm-xmastree'){const d=S.fdc||={own:{},s:[]};(d.own||={})[id]=1;d.u=t}
 else if(id==='deco-xmaslights'){if(!window.AQUA?.model?.normalize)return false;const a=S.aq=AQUA.model.normalize(S.aq);a.dc.own.xmaslights=1;a.b||=t;a.u=Math.max(t,(a.u||0)+1);a.du=a.u}
 else {((S.look||={}).own||={})[id]=1}
 return true
}
function coinOn(S,key,n,t){const p=S.pet;if(!p)return false;p.cl||={b:p.coin||0,e:{},s:{}};p.cl.e||={};p.cl.s||={};p.cl.e[key]=Math.max(+p.cl.e[key]||0,n);p.coin=PET.coinOf(p);p.u=t;return true}
function prizeOn(S,id,key,t){
 const a=S.xm;
 if(id==='honor'){(a.hr||={})[key]=1;return true}
 if(id==='coin'||id==='coin300')return coinOn(S,'xm:'+key.slice(3),id==='coin'?C().coin:C().fallbackCoin,t)
 if(id==='water'||id==='fert'){if(!S.farm?.rl||!FARM.xmasGrantOn)return false;FARM.xmasGrantOn(S.farm,id==='water'?'w':'f',key.slice(3));return true}
 return grantOn(S,id,t)
}
function days(S=sum){return M().eventDays(S)}
function personal(S=sum,level=0,day=xmasDay()){return M().eventMission(S,hpUnits(),level,day<C().end?day:C().end,d=>S===sum?doneOf(d):tdDoneOf(S,d))}
function observe(wbReady=false){
 if(!usable()||phase()!=='active')return false;
 const a=state(),d=xmasDay();let changed=false;
 if(wbReady&&tkCloudReady&&a.wb0==null){a.wb0=lkWb();a.we=a.wb0;changed=true}
 if(a.wb0!=null){const w=lkWb();if(w>(a.we||0)){a.we=w;changed=true}
  if((wbReady||a._ready)&&!wbLive().length&&doneOf(d)&&!a.wbz?.[d]){(a.wbz||={})[d]=1;changed=true}}
 // _ready is intentionally not persisted: require a fresh WB load on this device.
 return changed
}
let wbOwner=null;
function syncWB(){return safe(()=>{wbOwner=user;if(observe(true)){saveSum(true);return true}return false})}
function record(kind){return safe(()=>{if(!usable()||phase()!=='active')return false;const a=state(),d=xmasDay(),map=a[kind]||={},row=map[DEV]||={};row[d]=(row[d]||0)+1;observe(wbOwner===user);return true})}
function wrongChanged(){return safe(()=>{if(observe(wbOwner===user)){saveSum(true);return true}return false})}
function roundDone(R,k){return safe(()=>{if(!usable())return false;
 // 待結算的單元以最後一題為準。預覽仍採模擬日，避免寫入真實日期。
 const finished=preview()?eventTime():R.finishedAt||eventTime();
 if(!Number.isFinite(finished)||!M().inEvent(M().taipeiDay(finished))||R.xmRecorded||R.rushed||R.part||(R.lgd?.some(Boolean)&&!(R.runKey&&R.rid))||!Array.isArray(R.res)||!R.res.length||R.res.some(x=>!x)||!hpUnits().some(u=>u.key===k))return false;
 R.xmRecorded=true;const a=state(),map=a.rh||={};const r={t:finished,f:R.res.filter(x=>x==='ok').length,n:R.res.length};map[k]=M().mergeRounds(map[k],[r]);return true})}
function merge(S,r){return safe(()=>{if(S.xm||r.xm)S.xm=M().mergeEvent(S.xm,r.xm);return true})}
function contribution(S=sum,day=xmasDay()){return M().contribution(days(S),day<C().end?day:C().end)}
function statMine(){return safe(()=>{if(!user||!sum||isTest(user.seat)||phase()==='before')return {};const c=contribution(),xh=M().honorCount(sum.xm);return {...(c?{xm:{c,u:Date.now()}}:{}),xh}},{})}
function statMerge(old,next){return safe(()=>{const v=M().statMerge(old?.xm,next?.xm);const xh=Math.min(C().honorCap,Math.max(+old?.xh||0,+next?.xh||0));return {...(v?{xm:v}:{}),...(old?.xh!=null||next?.xh!=null?{xh}:{})}},old?.xm?{xm:old.xm}:{})}
let retryOwner=null,retryVal=0,retryTimer=0;
function scheduleStat(v){if(!v?.xm?.c||!user)return;const owner=user,c=v.xm.c;if(retryOwner===owner&&retryVal===c)return;retryOwner=owner;retryVal=c;clearTimeout(retryTimer);retryTimer=setTimeout(()=>{retryOwner=null;retryVal=0;if(user!==owner||verForce||qVerHold||!sum||!runSafe354(sum))return;statPush.k='';statPush()},61000)}
let tree=null,treeOwner=null;
function acceptTree(v){return safe(()=>{if(!usable())return;tree=v;treeOwner=user;if(!v)return null;const a=state();if(phase()!=='before'&&v.level>(a.tl||0)){a.tl=v.level;saveSum(true)}checkAch();return v},null)}
function getTree(){return treeOwner===user?tree:null}
function checkAch(){return safe(()=>{if(!usable()||phase()==='before'||phase()==='closed'&&!sum.xm)return false;const a=state(),p=personal(),L=lkMe(),ach=L.ach||={};const ok=[p.done>=6,C().gifts.every(id=>own(id)),(a.tl||0)>=5&&p.credit>=100,xmasDay()>='2026-12-24'&&doneOf('2026-12-24'),xmasDay()>='2027-01-01'&&doneOf('2027-01-01')];const newIds=titleIds.filter((id,i)=>ok[i]&&!ach[id]);if(!newIds.length)return false;for(const id of newIds)ach[id]=Date.now();saveSum(true);try{STATC=null;statPush()}catch(e){}return true})}
// Only the authoritative committed sum may select an outcome. Offline requests do not issue a reward;
// reconnect and retry the same receipt (including if the previous request committed but response was lost).
let busy=false;
async function transact(kind,i){
 if(busy)return {ok:false,error:'正在確認獎勵，請稍候'};
 if(!usable())return {ok:false,error:'資料暫時載入失敗'};
 const owner=user,d=xmasDay(),v=getTree(),t=Date.now(),key=kind==='box'?'bx:'+d:'tree'+(i+1);
 if(kind==='box'&&(!M().canOpen(d,doneOf(d),sum.xm?.bx||{})))return {ok:false,error:sum.xm?.bx?.[d]?'今天已開過禮物':'活動期間先完成今日任務三格'};
 if(kind==='tree'&&(!v||!M().eligible(d,personal().credit,v.level,i)))return {ok:false,error:'尚未達到解鎖或個人貢獻門檻'};
 busy=true;
 try{
  if(!(await fbOnline(1200))||user!==owner)return {ok:false,error:kind==='box'?'請在今天連線後再開禮物（尚未發獎）':'請在領獎期限內連線後再領取'};
  if(!PET.P()||!FARM.F()||user!==owner)return {ok:false,error:'請重新載入寵物與農場'};
  const local=JSON.parse(JSON.stringify(sum)),path=base()+'/sum',isPreview=preview(),seat=owner.seat;
  let answer=null;
  const result=await timeout(db.ref(path).transaction(current=>{
   answer=null;if(user!==owner||(+current?.kv||0)>KV())return;
   const output=s=>typeof cloudSum338==='function'?cloudSum338(s):s;
   const S=current&&typeof current==='object'?sumMergePure(local,current):JSON.parse(JSON.stringify(local));
   S.xm=M().mergeEvent(S.xm);const a=S.xm;
   if(kind==='box'){
    if(a.bx[d]){answer={ok:false,error:'今天已開過禮物'};return output(S)}
    if(!M().canOpen(d,tdDoneOf(S,isPreview?actual():d),a.bx))return;
    const id=M().giftRoll({seat,d,bx:a.bx,owned:C().gifts.filter(k=>own(k,S)),hr:a.hr});
    if(!id||!prizeOn(S,id,key,t))return;
    a.bx[d]=id;answer={ok:true,id,name:names[id]};
   }else{
    if(a.tr[i]){answer={ok:false,error:'此層獎勵已領取'};return output(S)}
    if(!M().eligible(d,contribution(S,d),v.level,i))return;
    const id=C().rewards[i];
    if(!grantOn(S,id,t)||!coinOn(S,'xm:tree:'+i,C().treeCoins[i],t))return;
    let extra='coin';
    if(i===4){
     if(M().honorCount(a)<C().honorCap){a.hr.tree5=1;extra='honor'}
     else {if(!coinOn(S,'xm:tree5:extra',C().fallbackCoin,t))return;extra='coin300'}
    }
    a.tr[i]=extra;answer={ok:true,id,name:names[id],coins:C().treeCoins[i],extra:i===4?extra:null};
   }
   S.kv=KV();S.sy=t;return output(S);
  },undefined,false),12000);
  if(user!==owner)return {ok:false,error:'帳號已切換'};
  if(!result.committed)return {ok:false,error:'尚未完成領取，請重新整理後再試'};
  mergeSum(result.snapshot.val());saveSum(true);paintRes();checkAch();statPush.k='';statPush();return answer||{ok:false,error:'請重新整理確認獎勵'};
 }catch(e){return {ok:false,error:'雲端暫時無法確認，請重新連線再試；不會重複發獎'}}
 finally{busy=false}
}
const gift=()=>transact('box');
const claim=i=>transact('tree',+i);
function data(){if(!usable()||!['active','claim'].includes(phase()))return null;const a=state(),d=xmasDay(),p=personal();return {day:d,phase:phase(),days:days(),progress:phase()==='active'?progressOf(d):null,done:phase()==='active'&&doneOf(d),mission:p,bx:a.bx||{},owned:[...C().gifts,...C().rewards].filter(id=>own(id)),pity:M().pityCount(a.bx,d),honor:M().honorCount(a),tr:a.tr||{},names}}
function visible(id){if(!ids.has(id))return true;if(!user||!sum)return false;return !!(sum.look?.ach?.[id]||own(id)||(M()&&phase()==='active'))}
function isId(id){return ids.has(id)}
function isTitle(id){return titleIds.includes(id)}
root.XMAS_BRIDGE={merge,record,syncWB,wrongChanged,roundDone,statMine,statMerge,scheduleStat,acceptTree,getTree,checkAch,gift,claim,data,personal,contribution,visible,isId,isTitle,own,names};
})(window);
