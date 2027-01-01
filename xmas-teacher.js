function mountTeacher432(card){
 if(card.childElementCount)return;
 card.innerHTML=`<style>#xmteacher .dhead{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem}
#xmteacher #xmmsg{width:100%;font-size:1rem;line-height:1.6;overflow-wrap:anywhere}
#xmteacher #xmGate{padding:.7rem;border-radius:12px;background:#fff2dc;color:#803b06;line-height:1.5}
#xmteacher #xmGate[data-ready="1"]{background:#e3f6ed;color:#125e46}
#xmteacher button:disabled{background:#e5e7eb;color:#515961;box-shadow:none;cursor:not-allowed}
#xmteacher p{margin:.25rem 0;line-height:1.5}
#setup #xmteacher>button{width:100%;min-height:44px;font-size:1rem;padding:.55rem .3rem;text-wrap:balance}
#xmteacher #xmGate{font-size:1rem;text-wrap:pretty}
#xmteacher textarea{width:100%;box-sizing:border-box}
</style>  <div class="dhead"><b><img loading="lazy" class="ico hi2" src="img/ui/xmas-mission.webp" alt=""> 聖誕任務結算</b><button id="xmload">讀取全班</button><span id="xmmsg" role="status"></span></div>
  <p>12/20～1/3，最多 10 點，與每週榮譽任務分開計算。</p><div id="xmGate" role="status">1/4 起可正式結算。請先讀取全班資料。</div><button id="xmpoints" aria-describedby="xmGate" disabled>複製座號＋合計（供榮譽卡加點）</button><textarea id="xmpointsout" readonly hidden rows="5"></textarea><p>貼到榮譽卡的「學校點數批次貼上」，請連同聖誕標題列一起貼上，確認預覽顯示「聖誕補差額」後再加點。</p><button id="xmcopy" disabled>複製明細 CSV（不可加點）</button><button id="xmhonorcopy" disabled>複製聖誕免費抽清單（不可加點）</button><textarea id="xmhonorexport" readonly hidden rows="5"></textarea><div id="xmout"></div><textarea id="xmexport" readonly hidden rows="5"></textarea>`;
function xmClear365(){
 for(const [btn,field] of [['#xmpoints','#xmpointsout'],['#xmcopy','#xmexport'],['#xmhonorcopy','#xmhonorexport']]){
  $(btn).disabled=true;$(field).value='';$(field).hidden=true
 }
 $('#xmout').textContent='';$('#xmmsg').textContent='';
 $('#xmGate').dataset.ready='0';$('#xmGate').textContent='尚未完成核對，暫停正式加點。'
}
function xmasTeacherPaint(rows,stats=null,started=srvNow()){
 xmClear365();
 const model=window.XMAS_MODEL;if(!model)return [];
 const day=model.taipeiDay(),active=day<=model.XMAS_CFG.end;
 const malformed=Object.entries(stats||{}).some(([n,v])=>model.normalSeat(n)&&(!v||typeof v!=='object'||Array.isArray(v)||
   (v.xm!=null&&(!Number.isInteger(v.xm.c)||v.xm.c<0||v.xm.c>3000))));
 if(malformed||!Object.keys(stats||{}).some(n=>model.normalSeat(n)))stats=null;
 const counts=new Map(),missing=[];
 for(const [n] of rows)counts.set(+n,(counts.get(+n)||0)+1);
 for(let n=1;n<=33;n++)if(model.normalSeat(n)&&counts.get(n)!==1)missing.push(n);
 rows=rows.map(([n,v])=>[n,v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length?v:'err']);
 const stat={};for(const [seat,S] of rows)if(model.normalSeat(seat)&&S&&S!=='err')stat[seat]={xm:{c:model.contribution(model.eventDays(S))}};
 // 學生與老師以同一份公開統計判斷層級；個人紀錄另列，避免誤以為已同步。
 const personal=model.treeState(stat),level=stats?model.treeState(stats):personal;
 const ahead=stats?Object.keys(stat).filter(n=>stat[n].xm.c<(stats[n]?.xm?.c||0)):[];
 const pending=stats?Object.keys(stat).filter(n=>stat[n].xm.c>(stats[n]?.xm?.c||0)):[];
 const out=rows.filter(([seat])=>model.normalSeat(seat)).map(([seat,S])=>({seat:+seat,err:S==='err',xh:S==='err'?null:Math.min(model.XMAS_CFG.honorCap,Math.max(model.honorCount(S?.xm),+stats?.[seat]?.xh||0)),p:S&&S!=='err'?model.eventMission(S,hpUnits(),level.level,model.XMAS_CFG.end,d=>tdDoneOf(S,d)):model.eventMission({},hpUnits(),level.level,model.XMAS_CFG.end,d=>tdDoneOf({},d))})).sort((a,b)=>a.seat-b.seat);
 const invalid=[...new Set([...missing,...out.filter(x=>x.err).map(x=>x.seat)])].sort((a,b)=>a-b);
 $('#xmmsg').textContent=invalid.length?'資料空白、缺漏、重複或讀取失敗：'+invalid.join('、')+' 號。請核對後重新讀取，暫停匯出。':'全班 '+level.total+' 題・第 '+level.level+' 層';
 $('#xmout').innerHTML='<div style="overflow:auto"><table class="hptab"><thead><tr>'+['座號','小幫手','認真答題','錯題','期末','聖誕樹','合計','聖誕免費抽：應得'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+out.map(x=>'<tr><td>'+x.seat+'</td>'+ (x.err?'<td colspan="7">讀取失敗</td>':x.p.points.concat(x.p.total,x.xh).map(n=>'<td>'+n+'</td>').join(''))+'</tr>').join('')+'</tbody></table></div>';
 const unavailable=stats?Object.keys(stat).filter(n=>!stats[n]&&stat[n].xm.c>0):[];
 const diff=n=>n+' 號（'+Math.abs(stat[n].xm.c-(stats[n]?.xm?.c||0))+' 題）';
 const combined=model.treeState(Object.fromEntries(Object.keys(stat).map(n=>[n,{xm:{c:Math.max(stat[n].xm.c,stats?.[n]?.xm?.c||0)}}])));
 if(!invalid.length){
  if(!stats)$('#xmmsg').textContent+='（公開統計未讀取，暫以個人紀錄試算）';
  else if(pending.length||ahead.length){
   $('#xmmsg').textContent+='。個人紀錄合計 '+personal.total+' 題・第 '+personal.level+' 層。'+
    (pending.length?'請核對 '+pending.join('、')+' 號的同步狀態。公開少計 '+pending.map(diff).join('、')+'。':'')+
    (ahead.length?'公開紀錄較高的座號為 '+ahead.join('、')+'，差額 '+ahead.map(diff).join('、')+'。':'')+
    (personal.level>level.level?'目前公開層級較低，請待同步完成再匯出，以免少算點數。':'')
  }
 }
 const ready=out.length===28&&new Set(out.map(x=>x.seat)).size===28&&out.every(x=>!x.err&&Number.isInteger(x.p.total)&&x.p.total>=0&&x.p.total<=10);
 const reasons=[];
 if(active)reasons.push(day<model.XMAS_CFG.start?'活動尚未開始':'活動進行中，1/4 起請重新讀取全班');
 else if(model.taipeiDay(started)!==day)reasons.push('讀取期間已跨日，請重新讀取');
 if(!ready)reasons.push('班級資料不完整');
 if(!stats)reasons.push('無法核對公開統計，請重新讀取');
 else if(ready){
  if(unavailable.length)reasons.push(unavailable.join('、')+' 號缺少公開資料');
  if(level.level!==personal.level)reasons.push('公開與個人紀錄的聖誕樹層級不同');
  else if(combined.level>level.level)reasons.push('不同座號的差額互相抵銷，同步後可能升層');
  if(reasons.length&&!active&&(pending.length||ahead.length))reasons.push('同步後請重讀全班')
 }
 const allowed=!reasons.length;
 $('#xmGate').dataset.ready=allowed?'1':'0';
 $('#xmGate').textContent=allowed?'正式結算 · 可以複製座號＋合計。'+(pending.length||ahead.length?'尚有差額，未影響目前樹層，請核對明細。':'已核對全班 28 人。'):'僅供試算 · 暫停正式加點。'+reasons.join('。')+'。';
 $('#xmpoints').disabled=!allowed;$('#xmpointsout').hidden=true;
 $('#xmpointsout').value=allowed?'座號\t聖誕合計\n'+out.map(x=>[x.seat,x.p.total].join('\t')).join('\n'):'';
 if(!ready){for(const id of ['#xmcopy','#xmhonorcopy'])$(id).disabled=true;
  for(const id of ['#xmexport','#xmhonorexport']){$(id).value='';$(id).hidden=true}return out}
 $('#xmexport').value=['座號,點數,小幫手,認真答題,錯題,期末,聖誕樹',...out.filter(x=>!x.err).map(x=>[x.seat,x.p.total,...x.p.points].join(','))].join('\n');$('#xmcopy').disabled=out.some(x=>x.err)||!out.length;$('#xmhonorexport').value=['座號,聖誕免費抽應得',...out.filter(x=>!x.err).map(x=>[x.seat,x.xh].join(','))].join('\n');$('#xmhonorcopy').disabled=out.some(x=>x.err)||out.length!==28;return out
}
async function xmCopy365(button,field,note){
 const x=$(field),value=x.value;
 if($(button).disabled||!value)return;
 if(button==='#xmpoints'&&XMAS_MODEL.taipeiDay()<=XMAS_MODEL.XMAS_CFG.end){xmClear365();return}
 try{await navigator.clipboard.writeText(value);toast(note)}
 catch{if(!$(button).disabled&&x.value===value){x.hidden=false;x.focus();x.select()}}
}
tap($('#xmpoints'),()=>xmCopy365('#xmpoints','#xmpointsout','已複製座號和合計，請先預覽再確認加點'));
tap($('#xmhonorcopy'),()=>xmCopy365('#xmhonorcopy','#xmhonorexport','已複製聖誕免費抽清單'));

tap($('#xmload'),async()=>{
 const b=$('#xmload');if(b.disabled)return;
 b.disabled=true;xmClear365();const started=srvNow();
 try{
  const rows=await fetchAll($('#xmmsg'));if(!rows)return;
  let stats=null;
  try{if(online)stats=(await timeout(db.ref(ROOT+'/stat').get(),8000)).val()}catch{}
  xmasTeacherPaint(rows,online?stats:null,started)
 }catch{xmClear365();$('#xmmsg').textContent='讀取失敗，請再試一次'}finally{b.disabled=false}
});
tap($('#xmcopy'),()=>xmCopy365('#xmcopy','#xmexport','已複製明細 CSV'));
}
