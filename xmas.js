/* v263 Christmas event model.
   All event decisions use Taipei dates and bounded event-specific raw evidence. */
(function(root){
"use strict";
const XMAS_CFG=Object.freeze({start:'2026-12-20',end:'2027-01-03',claimEnd:'2027-01-10',creditCap:200,claimMin:30,tree:[4000,9000,15000,20000,25000],treePeople:20,treePersonMin:100,giftChance:.30,honorChance:.20,normalChance:.50,coinChance:.60,waterChance:.20,fertChance:.20,coin:180,water:8,fert:3,fallbackCoin:300,honorCap:3,treeCoins:[150,225,300,450,750],pity:3,gifts:['acc-antler','acc-snowpal','acc-giftpile','fr-wreath'],rewards:['fr-snowflake','acc-xmashat','fm-xmastree','deco-xmaslights','np-xmasstar']});
const C=XMAS_CFG, dayRe=/^\d{4}-\d{2}-\d{2}$/, num=n=>Math.max(0,Math.floor(+n||0)), inEvent=d=>dayRe.test(d)&&d>=C.start&&d<=C.end, limited=n=>Math.min(15*C.creditCap,num(n));
const taipeiFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
function taipeiDay(t=Date.now()){const parts=Object.fromEntries(taipeiFormatter.formatToParts(new Date(t)).map(x=>[x.type,x.value]));return parts.year+'-'+parts.month+'-'+parts.day}
const phase=d=>d<C.start?'before':inEvent(d)?'active':d<=C.claimEnd?'claim':'closed';
const normalSeat=n=>Number.isInteger(+n)&&((+n>=1&&+n<=15)||(+n>=21&&+n<=33));
function contribution(days={},until=C.end){return Object.entries(days).reduce((n,[d,v])=>n+(inEvent(d)&&d<=until?Math.min(C.creditCap,num(v)):0),0)}
function treeState(stat={}){let total=0,people=0;for(const [seat,s] of Object.entries(stat)){if(!normalSeat(seat))continue;const c=limited(s?.xm?.c);total+=c;if(c>=C.treePersonMin)people++}let level=0;for(let i=0;i<C.tree.length;i++){if(total>=C.tree[i]&&(i!==4||people>=C.treePeople))level=i+1;else break}return {total,people,level}}
function eligible(d,ownCredit,level,index){return ['active','claim'].includes(phase(d))&&num(ownCredit)>=C.claimMin&&Number.isInteger(index)&&index>=0&&index<C.rewards.length&&index<level}
const small=['coin','water','fert','coin300','honor'],outcomes=new Set([...C.gifts,...small]);
function cleanBx(bx){return Object.fromEntries(Object.entries(bx||{}).filter(([d,k])=>inEvent(d)&&outcomes.has(k)))}
function mergeBx(a,b){const out=cleanBx(a);for(const [d,k] of Object.entries(cleanBx(b)))out[d]=out[d]&&out[d]<k?out[d]:k;return Object.fromEntries(Object.entries(out).sort())}
function pityCount(bx,d){const days=Object.entries(cleanBx(bx)).filter(([day])=>day<d).sort().reverse();let n=0;for(const [,k] of days){if(C.gifts.includes(k))break;n++}return n}
function randByKey(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h=Math.imul(h^(h>>>16),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296}
function cleanHonor(raw){return Object.fromEntries(Object.entries(raw||{}).filter(([k,v])=>v===1&&(k==='tree5'||k.startsWith('bx:')&&inEvent(k.slice(3)))).sort())}
function honorCount(S){return Math.min(C.honorCap,Object.keys(cleanHonor(S?.hr)).length)}
function cleanTree(raw){return Object.fromEntries(Object.entries(raw||{}).filter(([k,v])=>/^[0-4]$/.test(k)&&['coin','honor','coin300'].includes(v)))}
function giftRoll({seat,d,bx={},owned=[],hr={},r=null}){if(!inEvent(d)||bx[d])return null;const missing=C.gifts.filter(k=>!owned.includes(k));const get=tag=>r?r():randByKey('601-xmas-2026:'+seat+':'+d+':'+tag);
 const type=get('type');
 if(missing.length&&(pityCount(bx,d)>=C.pity-1||type<C.giftChance))return missing[Math.min(missing.length-1,Math.floor(get('item')*missing.length))];
 if(type<C.giftChance)return 'coin300';
 if(type<C.giftChance+C.honorChance)return honorCount({hr})<C.honorCap?'honor':'coin300';
 const x=get('small');return x<C.coinChance?'coin':x<C.coinChance+C.waterChance?'water':'fert'}
function canOpen(d,done,bx){return inEvent(d)&&done===true&&!cleanBx(bx)[d]}
// Completion is supplied by the existing platform todayDone / tdDoneOf only.
function completedDays(doneOf,until=C.end){let n=0;for(let t=Date.parse(C.start+'T12:00:00+08:00');;t+=86400000){const d=taipeiDay(t);if(d>C.end||d>until)break;if(doneOf(d))n++}return n}
function countDays(days,min,until=C.end){return Object.entries(days||{}).filter(([d,n])=>inEvent(d)&&d<=until&&num(n)>=min).length}
function focusDays(fv,until=C.end){const days={};for(const v of Object.values(fv||{}))for(const [d,n] of Object.entries(v||{}))if(inEvent(d)&&d<=until)days[d]=num(days[d])+num(n);return countDays(days,20,until)}
function cleanRound(x){const t=+x?.t,n=num(x?.n),f=Math.min(n,num(x?.f));return Number.isFinite(t)&&t>0&&n>0&&inEvent(taipeiDay(t))?{t,f,n}:null}
function mergeRounds(a,b){const m={};for(const raw of [...Object.values(a||{}),...Object.values(b||{})]){const x=cleanRound(raw);if(!x)continue;const prev=m[x.t];if(!prev||x.n>prev.n||x.n===prev.n&&x.f>prev.f)m[x.t]=x}// 保留最早兩回；若兩回都未達標，改保留第一回與首次達標的那回。
 const rows=Object.values(m).sort((a,b)=>a.t-b.t);
 if(rows.length<=2||rows.slice(0,2).some(passFin))return rows.slice(0,2);
 return [rows[0],rows.find(passFin)||rows[1]]}
function passFin(r){return r.f*100>=r.n*80}
function finishUnits(rounds,units,until=C.end){let count=0;const subjects=new Set();for(const u of units||[]){if(u.term!=='fin')continue;const rows=mergeRounds([],rounds?.[u.key]).filter(x=>taipeiDay(x.t)<=until);if(rows.length>=2&&rows.some(passFin)){count++;subjects.add(u.s)}}return {count,subjects:subjects.size,points:Math.min(count,4)}}
function maxNested(a,b){const out={};for(const v of [a,b])for(const [dev,ds] of Object.entries(v||{}))for(const [d,n] of Object.entries(ds||{}))if(inEvent(d)&&num(n)){const x=out[dev]||={};x[d]=Math.max(num(x[d]),num(n))}return out}
function dayTotals(a,legacy={}){const out={};for(const v of Object.values(a||{}))for(const [d,n] of Object.entries(v||{}))if(inEvent(d))out[d]=num(out[d])+num(n);for(const [d,n] of Object.entries(legacy||{}))if(inEvent(d))out[d]=Math.max(num(out[d]),num(n));return out}
function mergeEvent(a={},b={}){a=a||{};b=b||{};
 const out={bx:mergeBx(a.bx,b.bx),hr:{...cleanHonor(a.hr),...cleanHonor(b.hr)},tr:{...cleanTree(a.tr),...cleanTree(b.tr)},days:maxNested(a.days,b.days),fv:maxNested(a.fv,b.fv),rh:{},wbz:{},we:Math.max(num(a.we),num(b.we)),tl:Math.min(5,Math.max(num(a.tl),num(b.tl)))};
 const w0=[a.wb0,b.wb0].filter(x=>x!=null&&Number.isFinite(+x));if(w0.length)out.wb0=Math.min(...w0.map(num));
 for(const k of new Set([...Object.keys(a.rh||{}),...Object.keys(b.rh||{})])){const v=mergeRounds(a.rh?.[k],b.rh?.[k]);if(v.length)out.rh[k]=v}
 for(const x of [a,b])for(const [d,v] of Object.entries(x.wbz||{}))if(inEvent(d)&&v)out.wbz[d]=1;
 return out
}
function eventDays(S){return dayTotals(S?.xm?.days,S?.days)}
function eventMission(S,units,level,until=C.end,doneOf=()=>false){const a=S?.xm||{};return mission({days:eventDays(S),doneOf,fv:maxNested(a.fv,S?.fv),rounds:a.rh,units,wb0:a.wb0,wbEnd:a.we,wbz:a.wbz,level:Math.max(num(a.tl),num(level)),until})}
function statMerge(a,b){const old=limited(a?.c),n=limited(b?.c),u=num(a?.u),v=num(b?.u);if(n>old&&(!u||v-u>=60000))return {c:n,u:v};return old?{c:old,u}:null}
function mission({days={},doneOf=()=>false,fv={},rounds={},units=[],wb0=null,wbEnd=0,wbz={},level=0,until=C.end}){
 const done=completedDays(doneOf,until),focus=focusDays(fv,until),credit=contribution(days,until),fin=finishUnits(rounds,units,until),cleaned=wb0!=null&&Math.max(0,num(wbEnd)-num(wb0))>=15||Object.keys(wbz||{}).some(d=>inEvent(d)&&d<=until&&wbz[d]&&doneOf(d));
 const points=[Number(done>=6)+Number(done>=8),Number(focus>=5),Number(cleaned),fin.points,Number(level>=3&&credit>=60)+Number(level>=5&&credit>=100)];
 return {points,total:points.reduce((a,b)=>a+b,0),done,focus,credit,fin,cleaned}
}
const api={XMAS_CFG,taipeiDay,phase,inEvent,normalSeat,contribution,treeState,eligible,cleanBx,mergeBx,pityCount,giftRoll,canOpen,completedDays,countDays,focusDays,mergeRounds,finishUnits,mission,maxNested,dayTotals,mergeEvent,eventDays,eventMission,statMerge,cleanHonor,honorCount,cleanTree};
if(typeof module==='object'&&module.exports)module.exports=api;else root.XMAS_MODEL=api;
})(typeof window!=='undefined'?window:globalThis);
