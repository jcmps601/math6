/* v263 platform integration. Only existing student sum/stat paths are used. */
(function(root){
'use strict';
const M=()=>root.XMAS_MODEL,C=()=>M().XMAS_CFG;
const names={'acc-xmashat':'聖誕帽','acc-antler':'麋鹿角','acc-snowpal':'雪人小夥伴','acc-giftpile':'禮物堆','fr-wreath':'聖誕花圈框','fr-snowflake':'雪花冰晶框','fm-xmastree':'農場聖誕樹','deco-xmaslights':'水族箱燈串','np-xmasstar':'聖誕星光名牌',coin:'30 金幣',water:'5 滴水',fert:'1 份肥料'};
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
function grant(id){
 if(!usable()||own(id))return false;
 if(id.startsWith('acc-')){const p=PET.P();if(!p)return false;p.own||={};p.own[id.slice(4)]=1;p.u=Date.now()}
 else if(id==='fm-xmastree'){const d=sum.fdc||={own:{},s:[]};d.own||={};d.own[id]=1;d.u=Date.now()}
 else if(id==='deco-xmaslights'){const a=AQUA.me();if(!a)return false;a.dc.own.xmaslights=1;a.b ||= Date.now();a.u=Math.max(Date.now(),(a.u||0)+1);a.du=a.u}
 else {lkMe().own[id]=1}
 return true
}
function days(S=sum){return M().eventDays(S)}
function personal(S=sum,level=0,day=xmasDay()){return M().eventMission(S,hpUnits(),level,day<C().end?day:C().end,d=>S===sum?doneOf(d):tdDoneOf(S,d))}
function observe(wbReady=false){
 if(!usable()||phase()!=='active')return false;
 const a=state(),d=xmasDay();let changed=false;
 if(wbReady&&tkCloudReady&&a.wb0==null){a.wb0=lkWb();a.we=a.wb0;changed=true}
 if(a.wb0!=null){const w=lkWb();if(w>(a.we||0)){a.we=w;changed=true}
  if((wbReady||a._ready)&&!wbLoad().length&&doneOf(d)&&!a.wbz?.[d]){(a.wbz||={})[d]=1;changed=true}}
 // _ready is intentionally not persisted: require a fresh WB load on this device.
 return changed
}
let wbOwner=null;
function syncWB(){return safe(()=>{wbOwner=user;if(observe(true)){saveSum(true);return true}return false})}
function record(kind){return safe(()=>{if(!usable()||phase()!=='active')return false;const a=state(),d=xmasDay(),map=a[kind]||={},row=map[DEV]||={};row[d]=(row[d]||0)+1;observe(wbOwner===user);return true})}
function wrongChanged(){return safe(()=>{if(observe(wbOwner===user)){saveSum(true);return true}return false})}
function roundDone(R,k){return safe(()=>{if(!usable()||phase()!=='active'||R.xmRecorded||R.rushed||R.part||R.lgd?.some(Boolean)||!Array.isArray(R.res)||!R.res.length||R.res.some(x=>!x)||!hpUnits().some(u=>u.key===k))return false;
 R.xmRecorded=true;const a=state(),map=a.rh||={};const r={t:eventTime(),f:R.res.filter(x=>x==='ok').length,n:R.res.length};map[k]=M().mergeRounds(map[k],[r]);return true})}
function merge(S,r){return safe(()=>{if(S.xm||r.xm)S.xm=M().mergeEvent(S.xm,r.xm);return true})}
function contribution(S=sum,day=xmasDay()){return M().contribution(days(S),day<C().end?day:C().end)}
function statMine(){return safe(()=>{if(!user||!sum||isTest(user.seat)||phase()==='before')return {};const c=contribution();return c?{xm:{c,u:Date.now()}}:{}},{})}
function statMerge(old,next){return safe(()=>{const v=M().statMerge(old?.xm,next?.xm);return v?{xm:v}:{}},old?.xm?{xm:old.xm}:{})}
let retryOwner=null,retryVal=0,retryTimer=0;
function scheduleStat(v){if(!v?.xm?.c||!user)return;const owner=user,c=v.xm.c;if(retryOwner===owner&&retryVal===c)return;retryOwner=owner;retryVal=c;clearTimeout(retryTimer);retryTimer=setTimeout(()=>{if(user!==owner)return;statPush.k='';statPush()},61000)}
let tree=null,treeOwner=null;
function acceptTree(v){return safe(()=>{if(!v||!usable())return;tree=v;treeOwner=user;const a=state();if(phase()!=='before'&&v.level>(a.tl||0)){a.tl=v.level;saveSum(true)}checkAch();return v},null)}
function getTree(){return treeOwner===user?tree:null}
function checkAch(){return safe(()=>{if(!usable()||phase()==='before'||phase()==='closed'&&!sum.xm)return false;const a=state(),p=personal(),L=lkMe(),ach=L.ach||={};const ok=[p.done>=7,C().gifts.every(id=>own(id)),(a.tl||0)>=5&&p.credit>=100,xmasDay()>='2026-12-24'&&doneOf('2026-12-24'),xmasDay()>='2027-01-01'&&doneOf('2027-01-01')];const newIds=titleIds.filter((id,i)=>ok[i]&&!ach[id]);if(!newIds.length)return false;for(const id of newIds)ach[id]=Date.now();saveSum(true);try{STATC=null;statPush()}catch(e){}return true})}
function gift(){
 if(!usable()||phase()!=='active')return {ok:false,error:'活動尚未開始或已結束'};
 const a=state(),d=xmasDay();if(!M().canOpen(d,doneOf(d),a.bx))return {ok:false,error:a.bx?.[d]?'今天已開過禮物':'今天先完成今日任務三格'};
 const result=M().giftRoll({seat:user.seat,d,bx:a.bx,owned:C().gifts.filter(k=>own(k))});
 if(!result)return {ok:false,error:'今天已開過禮物'};
 // deterministic small currency for same seat/date; fixed ledger receipt = per-day dedup.
 if(result==='coin'){const p=PET.P();if(!p)return {ok:false,error:'寵物資料未載入'};PET.coinOnce(p,'xm:'+d,30)}
 else if(result==='water'||result==='fert'){if(!FARM.xmasGrant)return {ok:false,error:'農場資料未載入'};FARM.xmasGrant(result==='water'?'w':'f',d)}
 else if(!grant(result)&&!own(result))return {ok:false,error:'獎品暫時無法領取'};
 (a.bx||={})[d]=result;saveSum(true);paintRes();checkAch();return {ok:true,id:result,name:names[result]}
}
function claim(i){
 if(!usable())return {ok:false,error:'資料暫時載入失敗'};const p=personal(),v=getTree();i=+i;
 if(!v||!M().eligible(xmasDay(),p.credit,v.level,i))return {ok:false,error:'尚未達到解鎖或個人貢獻門檻'};
 const id=C().rewards[i];if(!own(id)&&!grant(id))return {ok:false,error:'獎品暫時無法領取'};
 // Fifth layer grants the associated title at the separate personal 100 threshold.
 if(i===4&&p.credit>=100)checkAch();saveSum(true);paintRes();return {ok:true,id,name:names[id]}
}
function data(){if(!usable()||!['active','claim'].includes(phase()))return null;const a=state(),d=xmasDay(),p=personal();return {day:d,phase:phase(),days:days(),progress:phase()==='active'?progressOf(d):null,done:phase()==='active'&&doneOf(d),mission:p,bx:a.bx||{},owned:[...C().gifts,...C().rewards].filter(id=>own(id)),pity:M().pityCount(a.bx,d),names}}
function visible(id){if(!ids.has(id))return true;if(!user||!sum)return false;return !!(sum.look?.ach?.[id]||own(id)||(M()&&phase()==='active'))}
function isId(id){return ids.has(id)}
function isTitle(id){return titleIds.includes(id)}
root.XMAS_BRIDGE={merge,record,syncWB,wrongChanged,roundDone,statMine,statMerge,scheduleStat,acceptTree,getTree,checkAch,gift,claim,data,personal,contribution,visible,isId,isTitle,own,names};
})(window);
