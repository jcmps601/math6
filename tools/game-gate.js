// Inline before any game code so an older offline platform needs no extra file.
(()=>{
  const url=new URL(location.href),q=url.searchParams;
  const dev=['localhost','127.0.0.1'].includes(url.hostname);
  if(parent===window&&dev&&(q.has('local')||q.has('test')))return;
  try{
    const platform=parent===top||(parent.parent===top&&
      top.location.href.split(/[?#]/)[0]===new URL('teacher.html',url).href&&
      top.document.querySelector('iframe')?.contentWindow===parent);
    if(parent!==window&&platform&&parent.location.origin===url.origin&&
       parent.location.pathname===new URL('learn.html',url).pathname&&
       parent.__learn601?.seat()&&parent.document.getElementById('vframe')?.contentWindow===window){
      if(!dev&&(q.has('local')||q.has('test'))){
        q.delete('local');q.delete('test');
        history.replaceState(history.state,'',url);
      }
      return;
    }
  }catch{}
  const file=url.pathname.split('/').pop(),pin=q.get('join');
  let back='learn.html';
  if(/^(chess|party|coop|draw|blocks|sling)\.html$/.test(file)&&/^\d{4}$/.test(pin)){
    const mode=file==='party.html'&&q.has('boss')?'pb':file==='chess.html'&&/^(aq|pd)$/.test(q.get('g'))?q.get('g'):'';
    back+='#room='+file.slice(0,-5)+'-'+pin+'-'+mode;
  }
  // The remaining markup (including scripts) stays inert inside the template.
  document.write('<link rel="icon" href="data:,"><title>601 學習平台</title>'+
    '<body style="margin:0;background:#f1f7ff;color:#17365b;font-family:system-ui,sans-serif">'+
    '<main style="min-height:100vh;display:grid;place-content:center;text-align:center;padding:16px;box-sizing:border-box">'+
    '<h1 style="font-size:clamp(20px,5vw,30px);margin:0 0 24px">請從 601 平台進入</h1>'+
    '<a style="justify-self:center;padding:13px 28px;background:#1666bc;color:white;font-weight:bold;border-radius:28px;text-decoration:none" target="_top" href="'+back+'">回平台</a></main><template>');
})();
