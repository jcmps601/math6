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


/* 車庫和對戰共用的裝飾目錄。code 只用在房間的外觀欄位。 */
(() => {
  const items = {
    spark: {slot:'tail',t:0,p:180,code:'s',n:'星火彗星',src:'img/game/tank-spark-trail-preview-v2.webp',art:'tank-spark-comet-tail-v2',color:[255,184,67],width:2.22,about:'金橘彗星光焰，尾端散出星火。'},
    aurora: {slot:'tail',t:1,p:420,code:'a',n:'極光流帶',art:'tank-tail-aurora-v1',color:[113,232,192],width:2.35,about:'藍綠與紫色流帶，順著砲彈飛行方向流動。'},
    thunder: {slot:'tail',t:2,p:800,code:'t',n:'雷雲裂空',art:'tank-tail-thunder-v1',color:[115,175,255],width:2.43,about:'藍紫電弧，尾端伴隨亮晶晶的碎光。'},
    dragon: {slot:'tail',t:3,p:1400,code:'d',n:'星海龍影',art:'tank-tail-dragon-v1',color:[218,147,255],width:2.65,about:'金紫色龍影沿著砲彈飛過，尾端拖出星河。'},
    ribbon: {slot:'victory',t:0,p:180,code:'r',n:'金星彩帶',art:'tank-victory-ribbon-v1',about:'金星和彩帶展開，帶出勝利者名字。'},
    ice: {slot:'victory',t:1,p:420,code:'i',n:'冰晶勝利展示',art:'tank-ice-victory-v1',about:'冰藍晶翼展開，亮出勝利者名牌。'},
    flame: {slot:'victory',t:2,p:800,code:'f',n:'烈焰榮耀',art:'tank-victory-flame-v1',about:'金紅火羽左右展開，帶出勝利者名字。'},
    throne: {slot:'victory',t:3,p:1400,code:'c',n:'星穹王座',art:'tank-victory-throne-v1',about:'金紫星門先打開，再顯示勝利者的星穹名牌。'},
    'fx-lastfirework': {slot:'victory',t:1,p:420,code:'w',n:'絕地煙火',src:'img/look/fx-lastfirework-preview.webp',gate:'tanklast',about:'勝利時在名字兩側放煙火。先找到「絕地車長」彩蛋可購買。'}
  };
  for(const [id,item] of Object.entries(window.XMAS_GAMES?.items||{}))if(item.slot!=='body')items[id]=item;
  const slots=['tail','victory'];
  const image=look=>look.src||artPath(look);
  function artPath(look){return 'img/game/'+look.art+'.webp'}
  const byCode=Object.fromEntries(Object.entries(items).map(([id,item])=>[item.code,id]));
  function decode(flags,slot){
    if(!/^[satdxy]?[rifcwjk]?$/.test(flags||''))return '';
    return Array.from(flags||'',code=>byCode[code]).find(id=>items[id]?.slot===slot)||'';
  }
  function makeVictory(id,name,animate){
    const look=items[id],card=document.createElement('div');
    card.className='tk-victory'+(animate?' tk-victory-play':'');
    card.dataset.style=id;
    if(look.art)card.style.setProperty('--victory-art','url('+artPath(look)+')');
    const label=document.createElement('span');
    label.textContent=name+'　勝利';
    card.append(label);
    if(id==='xmasfireworks'&&animate){
      const sky=document.createElement('div');sky.className='xg-rockets';
      ['#ff4653','#26dc91','#ffc337','#fff','#ffce46'].forEach((color,i)=>{
        const b=document.createElement('i');
        b.style.cssText='left:'+([18,78,34,65,50][i])+'%;top:'+([44,49,32,38,42][i])+'%;--r:'+([26,31,23,28,40][i])+'px;color:'+color+';--delay:'+i*.29+'s';
        for(let j=0;j<18;j++){const p=document.createElement('b');p.style.setProperty('--angle',20*j+'deg');b.append(p)}
        sky.append(b);
      });card.append(sky);
    }
    if(id==='fx-lastfirework'){
      const types=['left','right'];
      for(const side of types){
        const pop=document.createElement('img');
        pop.src='img/ui/ic-party-popper.webp';pop.alt='';pop.className='tk-victory-pop '+side;card.append(pop);
      }
    }
    return card;
  }
  window.TankLooks={items,slots,image,artPath,decode,makeVictory};
})();
