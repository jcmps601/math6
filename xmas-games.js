'use strict';
(() => {
  const prices = Object.freeze({
    xmassnowman:600,xmasparade:900,xmassnowtail:180,xmascandytail:240,xmasfireworks:420,xmassleigh:600
  });
  const rows = [
    ['xmasparade','body','紅綠聖誕彩車','parade',2],
    ['xmassnowman','body','雪人坦克','snowman',1],
    ['xmassnowtail','tail','雪花彗尾','tail-snowflake',0,'x',[162,222,255]],
    ['xmascandytail','tail','拐杖糖光帶','tail-candy',1,'y',[255,117,124]],
    ['xmasfireworks','victory','聖誕煙火','victory-fireworks',1,'j'],
    ['xmassleigh','victory','麋鹿雪橇','victory-sleigh',2,'k']
  ];
  const items = Object.freeze(Object.fromEntries(rows.map(
    ([id,slot,n,slug,t,code,color])=>[id,Object.freeze({
      slot,n,t,code,color,season:true,p:prices[id]??null,slug,art:'xmas-tank-'+slug,width:2.35
    })]
  )));
  function platform(){
    try{return window.parent.__learn601}catch(e){return null}
  }
  const active=()=>platform()?.xmasOn?.()===true;
  const canBuy=item=>!item.season||(active()&&Number.isSafeInteger(item.p)&&item.p>0);
  const music=(playing,paused,context)=>window.XMAS_CAROLS?.music({platform,playing,paused,context});
  window.XMAS_GAMES=Object.freeze({items,active,canBuy,music});
})();
