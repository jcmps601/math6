'use strict';
// Local coordinates in sixteenths. Front = +Z, quarter turns toward +X.
const IslandBlocks=(()=>{
  const groups=['自然','建材','顏色','造型','家具','夢幻'],list=[null];
  const box=(x,y,z,w,h,d,t)=>[x,y,z,x+w,y+h,z+d,t];
  const B=box,full=B(0,0,0,16,16,16);
  // Permanent type and first variant IDs. Never recycle IDs or derive them from order.
  const ids={
    草:[1,1],土:[2,2],石:[3,3],沙:[4,4],木頭:[5,5],樹葉:[6,6],
    磚:[7,7],玻璃:[8,8],紅:[9,9],黃:[10,10],藍:[11,11],燈:[12,12],
    雪:[13,13],冰:[14,14],岩漿:[15,15],花:[16,16],蘑菇:[17,17],仙人掌:[18,18],
    珊瑚:[19,19],木板:[20,20],石磚:[21,21],屋瓦:[22,22],鐵板:[23,23],雲朵:[24,24],
    馬賽克:[25,25],太陽能板:[26,26],橘:[27,27],綠:[28,28],紫:[29,29],粉:[30,30],
    白:[31,31],黑:[32,32],青:[33,33],咖啡:[34,34],萊姆:[35,35],木半磚:[36,36],
    木樓梯:[37,37],木柱:[38,41],木圍欄:[39,42],石半磚:[40,46],石樓梯:[41,47],石柱:[42,51],
    石圍欄:[43,52],斜屋頂:[44,56],門:[45,60],窗:[46,68],床:[47,72],桌子:[48,76],
    椅子:[49,77],書櫃:[50,81],沙發:[51,85],冰箱:[52,89],地毯:[53,93],招牌燈:[54,94],
    盆栽:[55,98],燈籠:[56,99],旗子:[57,100],寶箱:[58,104],星星燈:[59,108],彩虹:[60,112],
    氣球:[61,113],蛋糕:[62,114],噴泉:[63,115],太空艙窗:[64,116],火箭:[65,120],水晶:[66,124],
    甜甜圈:[67,125],
    流理臺:[68,256],櫥櫃:[69,264],吊櫃:[70,272],衣櫃:[71,280],
    水槽:[72,288],洗手台:[73,296],瓦斯爐:[74,304],烤箱:[75,312],
    微波爐:[76,320],抽油煙機:[77,328],中島吧檯:[78,336],鬆餅機:[79,344],
    方餐桌:[80,352],圓餐桌:[81,360],高腳椅:[82,368],餐椅:[83,376],
    餐具組:[84,384],湯鍋:[85,392],水果盤:[86,400],燭台:[87,408],
    壽司拼盤:[88,416],生日大餐:[89,424],單人沙發:[90,432],轉角沙發:[91,440],
    茶几:[92,448],電視櫃:[93,456],電視:[94,464],檯燈:[95,472],
    落地燈:[96,480],路燈:[97,488],時鐘:[98,496],畫框:[99,504],
    壁爐:[100,512],鋼琴:[101,520],魚缸:[102,528],遊戲機:[103,536],
    雙人床:[104,544],雙層床:[105,552],公主床:[106,560],太空艙床:[107,568],
    床頭櫃:[108,576],書桌:[109,584],浴缸:[110,592],泡泡浴缸:[111,600],
    馬桶:[112,608],鏡子:[113,616],淋浴:[114,624],長椅:[115,632],
    鞦韆:[116,640],信箱:[117,648],野餐墊:[118,656],營火:[119,664],
    帳篷:[120,672],溜滑梯:[121,680],噴水雕像:[122,688],木椅:[123,696],
    軟墊椅:[124,704],搖椅:[125,712],王座:[126,720],紅單人床:[127,728],
    紅沙發:[128,736],紅羊毛:[129,744],紅玻璃:[130,752],橘單人床:[131,760],
    橘沙發:[132,768],橘羊毛:[133,776],橘玻璃:[134,784],黃單人床:[135,792],
    黃沙發:[136,800],黃羊毛:[137,808],黃玻璃:[138,816],萊姆單人床:[139,824],
    萊姆沙發:[140,832],萊姆羊毛:[141,840],萊姆玻璃:[142,848],綠單人床:[143,856],
    綠沙發:[144,864],綠羊毛:[145,872],綠玻璃:[146,880],青單人床:[147,888],
    青沙發:[148,896],青羊毛:[149,904],青玻璃:[150,912],藍單人床:[151,920],
    藍沙發:[152,928],藍羊毛:[153,936],藍玻璃:[154,944],紫單人床:[155,952],
    紫沙發:[156,960],紫羊毛:[157,968],紫玻璃:[158,976],粉單人床:[159,984],
    粉沙發:[160,992],粉羊毛:[161,1000],粉玻璃:[162,1008],咖啡單人床:[163,1016],
    咖啡沙發:[164,1024],咖啡羊毛:[165,1032],咖啡玻璃:[166,1040],白單人床:[167,1048],
    白沙發:[168,1056],白羊毛:[169,1064],白玻璃:[170,1072],黑單人床:[171,1080],
    黑沙發:[172,1088],黑羊毛:[173,1096],黑玻璃:[174,1104],紅地毯:[175,1112],
    橘地毯:[176,1120],黃地毯:[177,1128],萊姆地毯:[178,1136],綠地毯:[179,1144],
    青地毯:[180,1152],藍地毯:[181,1160],紫地毯:[182,1168],粉地毯:[183,1176],
    咖啡地毯:[184,1184],白地毯:[185,1192],黑地毯:[186,1200],條紋地毯:[187,1208],
    格子地毯:[188,1216],圓點地毯:[189,1224],星空地毯:[190,1232],彩虹地毯:[191,1240],
    寵物腳印地毯:[192,1248],紅窗簾:[193,1256],橘窗簾:[194,1264],黃窗簾:[195,1272],
    萊姆窗簾:[196,1280],綠窗簾:[197,1288],青窗簾:[198,1296],藍窗簾:[199,1304],
    紫窗簾:[200,1312],粉窗簾:[201,1320],咖啡窗簾:[202,1328],白窗簾:[203,1336],
    黑窗簾:[204,1344],條紋窗簾:[205,1352],格子窗簾:[206,1360],圓點窗簾:[207,1368],
    星空窗簾:[208,1376],彩虹窗簾:[209,1384],寵物腳印窗簾:[210,1392],木上半磚:[211,1400],
    木圓柱:[212,1408],木轉角梯:[213,1416],石上半磚:[214,1424],石圓柱:[215,1432],
    石轉角梯:[216,1440],磚半磚:[217,1448],磚圓柱:[218,1456],磚轉角梯:[219,1464],
    鐵半磚:[220,1472],鐵圓柱:[221,1480],鐵轉角梯:[222,1488],拱門:[223,1496],
    薄牆:[224,1504],斜角:[225,1512],連接柵欄:[226,1520],柵欄門:[227,1528],
    活板門:[228,1536],木梯:[229,1544],鐵梯:[230,1552],藤蔓:[231,1560],
    煤礦:[232,1568],鐵礦:[233,1576],金礦:[234,1584],藍寶石礦:[235,1592],
    彩虹礦:[236,1600],水桶:[237,1608],岩漿桶:[238,1616],獎盃座:[239,1624],獎狀框:[240,1632],展示櫃:[241,1640],
    收藏小魚缸:[242,1648],收藏中魚缸:[243,1656],收藏大魚缸:[244,1664],魚拓:[245,1672],大魚拓:[246,1680],寵物窩:[247,1688],
    火把:[248,1696],提燈:[249,1712],吊燈:[250,1728],壁燈:[251,1744],地燈:[252,1760],串燈:[253,1776],南瓜燈:[254,1792],螢火蟲瓶:[255,1808],霓虹燈:[256,1824],燈塔:[257,1840],
  };
  function add(name,group,paint,model,options={}){
    const [type,code]=ids[name];
    list[type]={type,code,name,group,paint:'#'+paint,model:model||[[...full.slice(0,6),type]],solid:!model,...options};
    return type;
  }
  const dir={dir:true},pass={pass:true},glow={glow:true};
  '草 土 石 沙 木頭 樹葉 磚 玻璃 紅 黃 藍 燈'.split(' ').forEach((n,i)=>
    add(n,[0,0,0,0,0,0,1,1,2,2,2,5][i],'89ce59 b77950 99a5b6 ffe099 bb7740 43b86a de6951 9fe9fa ff5459 ffca36 4994ff fff48a'.split(' ')[i],null,i===11?glow:{}));
  add('雪',0,'f4fbff');add('冰',0,'78daff');add('岩漿',0,'ff7226',null,glow);
  add('花',0,'ff558b',[B(7,0,7,2,10,2,6),B(3,4,7,5,2,2,6),B(3,9,6,10,4,4,16),B(6,6,6,4,10,4,16),B(6,9,5,4,4,6,10)],pass);
  add('蘑菇',0,'ed3c43',[B(6,0,6,4,7,4,13),B(2,6,2,12,4,12,17),B(4,10,4,8,3,8,17),B(5,13,7,3,1,3,13),B(9,7,13,3,2,2,13)],pass);
  add('仙人掌',0,'28995a',[B(6,0,6,4,16,4,18),B(1,5,6,5,3,4,18),B(1,8,6,3,4,4,18),B(10,8,6,5,3,4,18),B(12,11,6,3,3,4,18)]);
  add('珊瑚',0,'ff8273',[B(6,0,6,4,14,4,19),B(1,4,7,14,3,2,19),B(1,7,7,3,5,2,19),B(12,7,7,3,9,2,19),B(7,7,2,2,3,12,19)],pass);
  add('木板',1,'e8ae69');add('石磚',1,'9194a8');add('屋瓦',1,'427baa');add('鐵板',1,'bccdde');add('雲朵',1,'d4e9ff');
  add('馬賽克',1,'50cec4');add('太陽能板',1,'294687');
  '橘 綠 紫 粉 白 黑 青 咖啡 萊姆'.split(' ').forEach((n,i)=>add(n,2,'ff892b 3bb352 9052da ff86bb ffffff 323143 12cecc 895239 b3ec45'.split(' ')[i]));
  for(const [n,t] of [['木',20],['石',21]]){
    add(n+'半磚',3,'ffffff',[B(0,0,0,16,8,16,t)]);
    add(n+'樓梯',3,'ffffff',[B(0,0,0,16,8,16,t),B(0,8,0,16,8,8,t)],dir);
    add(n+'柱',3,'ffffff',[B(2,0,2,12,2,12,t),B(4,2,4,8,12,8,t),B(2,14,2,12,2,12,t)]);
    add(n+'圍欄',3,'ffffff',[B(6,0,6,4,16,4,t),B(0,4,7,16,3,2,t),B(0,11,7,16,3,2,t)],{...dir,fence:true});
  }
  add('斜屋頂',3,'ffffff',Array.from({length:8},(_,i)=>B(0,0,2*i,16,16-i*2,2,22)),dir);
  const door=add('門',4,'ae6237',null,{...dir,pair:'up',solid:false});
  const frame=[B(0,0,6,16,2,4,20),B(0,14,6,16,2,4,20),B(0,2,6,2,12,4,20),B(14,2,6,2,12,4,20)];
  add('窗',4,'ffffff',[...frame,B(7,2,7,2,12,2,20),B(2,7,7,12,2,2,20)],{...dir,hit:[B(0,0,6,16,16,4)]});
  const bed=add('床',4,'ffffff',[B(1,0,0,14,4,16,5),B(1,4,0,14,4,16,30)],{...dir,pair:'back'});
  const legs=(s,h)=>[s,14-s].flatMap(x=>[s,14-s].map(z=>B(x,0,z,2,h,2,5)));
  add('桌子',4,'ffffff',[...legs(1,10),B(0,10,0,16,2,16,20)]);
  add('椅子',4,'ffffff',[...legs(3,6),B(2,6,2,12,2,12,20),B(2,8,2,12,8,2,5)],dir);
  add('書櫃',4,'ffffff',[B(0,0,3,16,16,8,5),...[1,8].flatMap(y=>[9,10,11,28,29].map((t,i)=>B(1+3*i,y,11,2,4+i%3,2,t)))],dir);
  add('沙發',4,'ffffff',[B(0,0,1,16,6,14,29),B(0,6,1,16,8,4,30),...[0,13].map(x=>B(x,6,5,3,4,10,30))],dir);
  add('冰箱',4,'ffffff',[B(2,0,2,12,16,11,23),B(2,1,13,12,9,1,31),B(2,11,13,12,5,1,31),B(3,6,14,1,3,1,32)],dir);
  add('地毯',4,'ffffff',[B(0,0,0,16,.5,16,29),B(2,.5,2,12,.1,12,10),B(4,.6,4,8,.1,8,30)],pass);
  add('招牌燈',4,'ffffff',[B(7,0,7,2,8,2,32),B(0,7,6,16,8,4,29),B(2,10,10,10,2,1,12),B(10,8,10,2,6,1,12),B(12,10,10,2,2,1,12)],{...dir,...glow});
  add('盆栽',4,'ffffff',[B(4,0,4,8,6,8,7),B(3,5,3,10,2,10,27),B(6,7,6,4,4,4,5),B(3,9,3,10,6,10,6)]);
  add('燈籠',5,'ffffff',[B(4,2,4,8,12,8,32),B(2,4,2,12,8,12,9),B(1,7,1,14,2,14,12),B(7,14,7,2,2,2,10)],glow);
  add('旗子',5,'ffffff',[B(2,0,7,2,16,2,5),B(4,8,7,8,7,2,9),B(12,10,7,3,3,2,10)],{...dir,...pass});
  add('寶箱',5,'ffffff',[B(1,0,2,14,11,12,5),B(1,6,1,14,2,14,32),B(6,5,15,4,4,1,10),...[3,11].flatMap(x=>[B(x,11,2,2,1,12,10),B(x,0,14,2,6,1,10),B(x,8,14,2,3,1,10)])],dir);
  add('星星燈',5,'ffffff',[B(1,8,6,14,3,4,10),B(6,10,6,4,6,4,10),B(4,5,5,8,5,6,12),...[3,10].map(x=>B(x,2,6,3,4,4,10))],{...dir,...glow,...pass});
  add('彩虹',5,'ffffff');
  add('氣球',5,'ffffff',[B(7,0,7,1,9,1,31),B(3,7,3,10,7,10,30),B(5,5,5,6,11,6,30),B(5,11,13,2,2,1,31)],pass);
  add('蛋糕',5,'ffffff',[B(1,0,1,14,6,14,20),B(1,3,1,14,1,14,30),B(1,6,1,14,2,14,31),B(7,8,7,2,5,2,33),B(7,13,7,2,3,2,10)]);
  add('噴泉',5,'ffffff',[B(0,0,0,16,3,16,21),B(1,3,1,14,1,14,33),B(6,4,6,4,6,4,13),B(3,9,3,10,2,10,14),B(7,11,7,2,5,2,33)]);
  add('太空艙窗',5,'ffffff',[B(0,0,6,16,16,4,23),B(2,3,10,12,10,2,32),B(3,2,10,10,12,2,32),B(4,4,12,8,8,1,11),B(5,8,13,2,3,1,14)],dir);
  add('火箭',5,'ffffff',[B(5,2,5,6,11,6,31),B(6,13,6,4,3,4,9),B(7,8,11,2,2,1,11),...[2,11].map(x=>B(x,0,6,3,6,4,9))],dir);
  add('水晶',5,'ffffff',[B(5,0,5,6,13,6,29),B(7,13,7,2,3,2,30),B(1,0,7,4,7,4,33),B(11,0,6,4,9,4,14)],glow);
  add('甜甜圈',5,'ffffff',[...[1,11].flatMap(i=>[B(i,0,3,4,4,10,20),B(i,4,3,4,2,10,30)]),...[1,11].flatMap(i=>[B(5,0,i,6,4,4,20),B(5,4,i,6,2,4,30)])]);
  groups.push('廚房','餐廳','客廳','臥室','浴室','戶外','座椅','織品','礦石');
  const rare=new Set('中島吧檯 鬆餅機 燭台 壽司拼盤 生日大餐 鋼琴 魚缸 遊戲機 公主床 太空艙床 泡泡浴缸 帳篷 溜滑梯 噴水雕像 搖椅 王座 星空地毯 彩虹地毯 寵物腳印地毯 星空窗簾 彩虹窗簾 寵物腳印窗簾 彩虹礦'.split(' '));
  function item(name,group,model,opt={}){
    return add(name,group,'ffffff',model,{dir:true,rare:rare.has(name),...opt});
  }
  const both=(f)=>[0,1].flatMap(f), slab=(y,h,t)=>B(0,y,0,16,h,16,t);
  const panel=(y,h,t)=>B(1,y,14,14,h,1,t);
  const cabinet=(y,h,t)=>[B(0,y,0,16,h,13,t),B(1,y+1,13,14,h-2,1,34)];
  function cupboard(name,g,y,h,t,extra=[]){
    const base=[...cabinet(y,h,t),...extra];
    item(name,g,[...base,panel(y,h,20),B(12,y+h/2,15,2,1,1,10)],
      {on:[...base,B(0,y,0,1,h,16,20),B(1,y+h/2,13,14,1,2,31),B(2,y+1,13,4,3,2,33)]});
  }
  cupboard('流理臺',6,0,11,5,[slab(11,2,13)]);
  cupboard('櫥櫃',6,0,16,34);
  cupboard('吊櫃',6,6,10,23,[B(2,4,5,12,2,4,32)]);
  const wardrobe=[B(0,0,0,16,16,13,5),B(1,1,13,14,14,1,34)];
  item('衣櫃',9,[...wardrobe,...both(i=>[B(i*8,0,14,7.8,16,1,20),B(6+3*i,6,15,1,4,1,10)])],
    {on:[...wardrobe,B(1,12,14,14,1,1,23),...[2,6,10].map((x,i)=>B(x,4,14,3,8,2,[30,11,28][i]))]});
  for(const bath of [false,true]){
    const basin=[bath?B(5,0,5,6,9,6,31):slab(0,9,20),B(1,9,1,14,2,14,31),B(3,11,4,10,.2,9,23),
      B(7,11,2,2,5,2,32),B(7,15,4,2,1,5,23)];
    item(bath?'洗手台':'水槽',bath?10:6,basin,{on:[...basin,B(7,11,7,2,4,2,33),B(4,11,5,8,.4,7,14)]});
  }
  const knobs=both(i=>[B(3+8*i,9,14,2,2,2,32)]);
  item('瓦斯爐',6,[...cabinet(0,12,23),...knobs,...both(i=>[B(1+i*8,12,4,6,1,6,32),B(2+i*8,13,5,4,1,4,21)])]);
  for(const small of [0,1]){
    const base=[...cabinet(0,small?9:13,small?31:23),...(small?[B(12,2,14,2,5,1,28)]:knobs)];
    item(small?'微波爐':'烤箱',6,[...base,B(2,1,14,small?9:12,7,1,26),B(2,7,15,9,1,1,23)],{on:[...base,B(1,0,14,12,1,2,23),B(3,3,14,7,2,1,27)]});
  }
  item('抽油煙機',6,[B(5,8,2,6,8,6,23),B(2,6,1,12,3,10,21),B(0,4,0,16,2,13,32),B(11,5,13,3,1,1,28)]);
  item('中島吧檯',6,[B(3,0,2,10,11,8,5),slab(11,2,25),B(2,3,12,12,1,1,10),...both(i=>[B(3+9*i,3,10,1,1,2,10)])]);
  item('鬆餅機',6,[B(2,0,3,12,3,11,32),B(2,3,2,12,9,2,23),B(4,3,5,8,1,8,27),...[4,7,10].flatMap(x=>[B(x,4,5,1,1,8,10),B(4,4,5+x-4,8,1,1,10)])]);
  const disc=(y,t)=>[B(3,y,1,10,2,14,t),...both(i=>[B(1+12*i,y,3,2,2,10,t)])];
  item('方餐桌',7,[...legs(2,11),slab(11,2,5),B(6,13,0,4,.2,16,9)]);
  item('圓餐桌',7,[...disc(10,20),B(6,2,6,4,8,4,5),B(3,0,3,10,2,10,34)]);
  const seat=h=>({sit:h});
  item('高腳椅',7,[B(3,10,3,10,2,10,9),B(7,1,7,2,9,2,23),B(7,4,8,2,1,2,23),B(4,0,4,8,1,8,32),B(4,4,9,8,1,1,23)],seat(12));
  item('餐椅',7,[...legs(2,6),B(1,6,1,14,1,13,34),B(2,7,2,12,1,12,9),B(2,8,0,12,7,2,34),B(4,9,2,8,5,1,9),B(4,15,0,8,1,2,10)],seat(8));
  item('餐具組',7,[B(3,0,4,10,1,10,31),B(5,1,6,6,.3,6,14),B(1,0,5,1,1,9,23),B(14,0,4,1,1,10,23),B(11,0,0,4,5,4,33)]);
  item('湯鍋',7,[B(3,0,3,10,7,10,23),B(4,7,4,8,.3,8,27),B(0,5,7,3,2,2,32),B(13,5,7,3,2,2,32)]);
  item('水果盤',7,[...disc(0,31),B(3,2,5,5,5,5,9),B(8,2,7,5,4,5,27),B(7,2,2,4,5,5,35),B(4,7,6,1,2,1,5)]);
  item('燭台',7,[B(4,0,4,8,2,8,10),B(7,2,7,2,8,2,10),B(2,6,7,12,2,2,10),...[2,7,12].flatMap(x=>[B(x,8,7,2,5,2,31),B(x,13,7,2,2,2,27)])]);
  item('壽司拼盤',7,[B(0,0,2,16,1,12,32),...[1,6,11].flatMap((x,i)=>[B(x,1,4,4,2,7,13),B(x,3,4,4,1,7,[27,9,10][i]),B(x,4,7,4,.4,1,32)])]);
  item('生日大餐',7,[...disc(0,10),B(2,2,2,12,4,12,30),B(4,6,4,8,4,8,31),...[5,9].flatMap(x=>[B(x,10,7,2,4,2,11),B(x,14,7,2,2,2,27)])]);
  const couch=t=>[B(0,0,0,16,6,16,t),B(0,6,0,16,9,3,t),B(1,6,3,14,1,12,t)];
  item('單人沙發',8,[...couch(34),...both(i=>[B(i*14,6,3,2,4,13,20)])],seat(7));
  item('轉角沙發',8,couch(33),{sit:7,more:[[1,0,0,couch(33)],[1,0,1,[slab(0,7,33),B(13,7,0,3,8,16,33)]]]});
  item('茶几',8,[...legs(1,5),slab(5,1,14),B(2,6,4,6,1,8,29)]);
  item('電視櫃',8,[slab(0,2,5),slab(6,2,20),... [0,7,14].map(x=>B(x,2,1,2,4,14,5)),B(2,2,4,4,2,10,32)]);
  const screen=[B(0,3,5,16,12,3,32),B(7,1,6,2,2,2,23),B(4,0,4,8,1,6,32)];
  item('電視',8,[...screen,B(13,3,8,1,1,1,9)],{on:[...screen,B(1,4,8,14,10,1,14),B(1,4,9,14,3,1,28),B(10,10,9,3,3,1,10)]});
  for(const [name,g,h,t] of [['檯燈',9,7,30],['落地燈',8,11,10],['路燈',11,10,32]]){
    const stand=[B(4,0,4,8,2,8,t),B(7,2,7,2,h-2,2,32),B(3,15,3,10,1,10,t),...(g===11?both(i=>[B(4+i*7,h,4,1,5,8,32)]):[B(2,h,2,12,1,12,t)])];
    item(name,g,[...stand,B(4,h,4,8,15-h,8,23)],{lamp:true,on:[...stand,B(4,h,4,8,15-h,8,12)]});
  }
  item('時鐘',8,[B(2,2,0,12,12,2,5),B(3,3,2,10,10,1,31),B(7,7,3,1,5,1,32),B(8,7,3,4,1,1,9)]);
  item('畫框',8,[B(0,2,0,16,12,1,10),B(1,3,1,14,10,1,11),B(1,3,2,14,4,1,28),B(3,8,2,3,3,1,12)]);
  const hearth=[slab(0,2,21),slab(13,2,5),...both(i=>[B(i*13,2,1,3,11,14,7)]),B(3,2,1,10,11,2,32),B(3,2,7,10,2,4,34)];
  const fire=[B(5,4,7,6,5,4,9),B(7,9,7,3,4,3,27),B(6,4,11,4,4,1,10)];
  item('壁爐',8,hearth,{lamp:true,on:[...hearth,...fire]});
  const piano=[B(0,0,1,16,15,8,32),B(0,8,9,16,1,6,31),...[1,4,9,12].map(x=>B(x,9,9,1,1,4,32)),B(0,14,9,16,1,1,10)];
  item('鋼琴',8,piano,{more:[[1,0,0,piano]]});
  item('魚缸',8,[slab(0,2,32),slab(14,2,32),B(1,2,1,14,12,12,14),B(5,6,13,5,3,1,27),B(3,5,13,2,5,1,10),B(12,2,13,2,6,1,28)]);
  item('遊戲機',8,[B(2,0,2,12,15,9,29),B(3,7,11,10,6,1,26),B(2,5,11,12,1,5,32),B(4,6,13,1,3,1,9),B(10,6,13,2,1,1,10)]);
  function mattress(name,t,style=''){
    const half=head=>[B(0,0,0,16,4,16,5),slab(4,3,t),...(head?[B(3,7,2,10,2,5,31),B(0,7,0,16,5,1,t)]:[B(0,7,12,16,.3,2,13)])];
    const more=[[0,0,-1,half(true)]];
    if(style==='wide')more.push([1,0,0,half(false)],[1,0,-1,half(true)]);
    if(style==='bunk')for(const j of [0,1])more.push([0,1,-j,[slab(9,2,20),slab(11,2,t),...both(i=>[B(i*15,0,0,1,9,2,23),B(i*15,13,0,1,3,16,5)])]]);
    if(style==='royal'||style==='space')for(const j of [0,1])more.push([0,1,-j,[slab(11,2,t),...both(i=>[B(i*15,0,0,1,11,style==='space'?16:2,style==='space'?23:10)])]]);
    const foot=half(false);
    if(more.length>1&&style!=='wide')for(const m of [foot,more[0][3]])m.push(...both(i=>[B(i*15,7,0,1,9,2,style==='royal'?10:23)]));
    item(name,9,foot,{more,lie:7,family:style?null:'單人床'});
  }
  mattress('雙人床',30,'wide');mattress('雙層床',11,'bunk');mattress('公主床',30,'royal');mattress('太空艙床',26,'space');
  item('床頭櫃',9,[B(1,0,1,14,9,12,5),...both(i=>[B(2,1+i*4,13,12,3,1,20),B(7,2+i*4,14,2,1,1,10)])]);
  item('書桌',9,[slab(10,2,20),B(0,0,0,5,10,15,5),B(14,0,1,2,10,14,34),B(7,12,6,6,1,8,31),B(1,12,1,4,4,4,11)]);
  const tub=[slab(0,2,31),...both(i=>[B(i*14,2,0,2,7,16,31),B(2,2,i*14,12,7,2,31)]),B(2,2,2,12,5,12,14)];
  item('浴缸',10,[...tub.filter((_,i)=>i!==2),B(2,2,0,12,5,2,14)],{more:[[0,0,-1,[...tub.filter((_,i)=>i!==4),B(2,2,14,12,5,2,14)]]]});
  item('泡泡浴缸',10,[...tub,...[3,6,9,12].map((x,i)=>B(x,7,3+i*2,2,2+i%2*2,2,13))]);
  item('馬桶',10,[B(4,0,5,8,5,8,31),B(2,5,3,12,3,12,13),B(4,8,5,8,.1,7,14),B(2,0,0,12,14,3,31),B(10,14,1,2,1,2,23)],seat(8));
  item('鏡子',10,[B(2,0,0,12,16,2,23),B(3,1,2,10,14,1,14),B(4,9,3,2,4,1,31),B(6,7,3,2,2,1,31)]);
  const shower=[B(7,0,1,2,15,2,23),B(7,14,3,2,1,6,23),B(5,13,6,6,1,5,32),B(6,4,3,4,2,2,11)];
  item('淋浴',10,shower,{on:[...shower,...[6,8,10].map(x=>B(x,1,8,.5,12,.5,14))]});
  const bench=[...both(i=>[B(2+i*10,8,1,2,7,1,5),B(2+i*10,0,3,2,6,10,32),B(0,9+i*4,1,16,2,2,20)]),B(0,6,2,16,2,12,5)];
  item('長椅',11,bench,{sit:8,more:[[1,0,0,bench]]});
  item('鞦韆',11,[B(1,5,3,14,2,10,20),...both(i=>[B(i*15,6,7,1,10,1,34)])],{sit:7,more:[[0,1,0,[B(0,9,6,16,2,3,5),...both(i=>[B(i*15,0,7,1,9,1,34)])]]]});
  item('信箱',11,[B(7,0,7,2,8,2,5),B(3,8,2,10,7,12,9),B(4,11,14,8,1,1,32),B(13,10,5,2,6,1,10)]);
  item('野餐墊',11,[slab(0,.5,25),B(3,.5,1,8,5,6,20),B(4,5.5,3,6,2,2,5)]);
  item('營火',11,[B(2,0,6,12,2,4,5),B(6,2,2,4,2,12,34),...fire],glow);
  item('帳篷',11,[slab(0,1,20),...Array.from({length:7},(_,i)=>B(i,1+i*2,1,16-i*2,2,14,27)),B(5,1,15,6,7,1,32)]);
  item('溜滑梯',11,Array.from({length:8},(_,i)=>B(2,0,2*i,12,16-2*i,2,11)).concat(both(i=>[B(i*14,0,0,2,16,5,10)])));
  item('噴水雕像',11,[...disc(0,21),B(3,2,3,10,1,10,14),B(5,3,5,6,7,6,23),B(3,10,4,10,6,8,10),B(6,11,12,4,2,3,27),B(7,3,14,2,8,1,33)]);
  item('木椅',12,[...both(i=>[B(1+i*12,0,1,2,6,14,5),B(i*14,8,2,2,3,2,5),B(i*14,8,12,2,3,2,5),B(i*14,11,1,2,1,14,20)]),...[1,6,11].map(z=>B(0,6,z,16,2,4,20))],seat(8));
  item('軟墊椅',12,[...legs(2,5),B(1,5,2,14,4,13,30),B(2,9,1,12,6,3,29)],seat(9));
  item('搖椅',12,[...bench,...both(i=>[B(2+10*i,0,0,2,2,16,34),B(2+10*i,2,14,2,2,2,20)])],seat(8));
  item('王座',12,[slab(0,3,10),slab(3,5,9),B(0,8,0,16,8,2,9),...both(i=>[B(i*14,8,0,2,5,16,10)])],{sit:8,more:[[0,1,0,[B(0,0,0,16,9,2,9),B(6,8,0,4,4,2,10)]]]});
  const colors=[9,27,10,35,28,33,11,29,30,34,31,32];
  const textures=[];
  for(const t of colors){
    const n=list[t].name;
    mattress(n+'單人床',t);
    item(n+'沙發',8,couch(t),{sit:7,family:'彩色沙發'});
    item(n+'羊毛',2,[slab(0,16,67+textures.push({t,wool:true}))],{solid:true,family:'羊毛'});
    item(n+'玻璃',2,[slab(0,16,67+textures.push({t,glass:true}))],{family:'彩色玻璃'});
  }
  const patternTiles=new Map();
  for(const curtain of [false,true]){
    const family=curtain?'窗簾':'地毯';
    for(const kind of [...colors,'條紋','格子','圓點','星空','彩虹','寵物腳印']){
      const patterned=typeof kind==='string';
      if(patterned&&!patternTiles.has(kind))patternTiles.set(kind,67+textures.push({t:31,pattern:kind}));
      const t=patterned?patternTiles.get(kind):kind;
      const model=curtain?[B(0,15,0,16,1,2,5),B(0,0,1,16,patterned?15:14.88,patterned?1:.5,t),
        ...(patterned?[]:[2,7,12].map(x=>B(x,0,1.7,1,15,1,t)))]:[slab(0,.5,t)];
      item((typeof kind==='number'?list[t].name:kind)+family,13,model,{family,pass:true});
    }
  }
  for(const [n,t] of [['木',20],['石',21],['磚',7],['鐵',23]]){
    if(t===7||t===23)item(n+'半磚',3,[slab(0,8,t)],{flip:[slab(8,8,t)]});
    else item(n+'上半磚',3,[slab(8,8,t)],{flip:[slab(0,8,t)],upper:true});
    const round=[B(5,0,0,6,16,16,t),...both(i=>[B(3+8*i,0,1,2,16,14,t),B(1+12*i,0,3,2,16,10,t),B(i*15,0,5,1,16,6,t)])];
    item(n+'圓柱',3,round,{flip:round.map(([x,y,z,X,Y,Z,t])=>[x,z,y,X,Z,Y,t])});
    item(n+'轉角梯',3,[slab(0,8,t),B(0,8,0,16,8,8,t)],{stair:t});
  }
  item('拱門',3,both(i=>[B(i*13,0,0,3,16,5,21)]),{more:[[0,1,0,[B(0,10,0,16,4,5,21),...both(i=>[B(i*13,0,0,3,10,5,21),B(i*9,7,0,7,3,5,21)])]]]});
  item('薄牆',3,[B(0,0,0,16,16,3,7)]);
  item('斜角',3,Array.from({length:8},(_,i)=>B(0,0,2*i,16-2*i,16,2,21)));
  item('連接柵欄',3,[B(6,0,6,4,16,4,5)],{link:true,fence:true});
  const gate=both(i=>[B(i*14,0,6,2,16,3,5)]);
  item('柵欄門',3,[...gate,B(2,5,7,12,3,2,20),B(2,11,7,12,3,2,20)],{on:[...gate,B(0,3,0,2,10,6,20)],fence:true});
  item('活板門',3,[slab(0,2,20),B(6,2,12,4,1,1,32)],{on:[B(0,0,0,16,16,2,20)]});
  for(const [name,t] of [['木梯',20],['鐵梯',23],['藤蔓',6]])item(name,3,[
    ...both(i=>[B(2+i*10,0,0,2,16,2,t)]),...[1,5,9,13].map((y,i)=>B(t===6?i%2*5:4,y,1,t===6?10:8,2,2,t))],{pass:true,ladder:true});
  for(const [name,t] of [['煤礦',32],['鐵礦',23],['金礦',10],['藍寶石礦',11],['彩虹礦',29]]){
    const ore=[slab(0,16,67+textures.push({t,ore:true,rainbow:name==='彩虹礦'}))];
    item(name,14,ore,{solid:true});
  }
  for(const t of [36,40]){
    const d=list[t];d.flip=[B(0,8,0,16,8,16,t===36?20:21)];d.flipCode=2400+t;
  }
  for(const kind of [1,2]){
    add(kind===1?'水桶':'岩漿桶',0,kind===1?'34bfff':'ff7620',[
      B(3,1,3,10,8,10,23),B(2,9,2,12,2,12,3),B(3,10,3,10,2,10,kind===1?11:15),
      B(1,9,7,2,6,2,23),B(13,9,7,2,6,2,23),B(2,14,7,12,2,2,23)
    ],{pass:true,liquid:kind});
  }
  groups.push('收藏');
  add('獎盃座',15,'ffbc38',[B(1,0,2,14,2,12,34),B(2,2,3,12,1,10,10),B(6,3,6,4,4,4,34),B(3,6,7,10,10,2,10)],{dir:true,slots:1});
  add('獎狀框',15,'fbcf84',[B(0,0,0,16,16,1,34),B(1,1,1,14,14,1,13)],{dir:true,slots:1,pass:true});
  const caseHalf=x=>[B(0,0,2,16,3,12,34),B(0,3,2,16,1,12,20),B(0,4,2,16,11,1,5),
    B(x,4,3,1,11,10,34),B(0,15,2,16,1,12,20),B(x,13,12,1,2,1,10)];
  add('展示櫃',15,'ba824c',caseHalf(0),{dir:true,slots:3,more:[[1,0,0,caseHalf(15)]]});
  // The hit model occupies one layer. The artwork is batched by aquarium.js.
  for(const [name,width,slots,print] of [['收藏小魚缸',1,1],['收藏中魚缸',2,3],['收藏大魚缸',4,6],['魚拓',1,1,true],['大魚拓',2,1,true]]){
    const part=print?[B(0,0,0,16,16,2,20)]:[B(0,0,.5,16,16,15,8)]
    add(name,15,print?'edd09b':'48cce5',part,{dir:true,slots,width,fish:print?'print':'tank',pass:!!print,
      ...(width>1?{more:Array.from({length:width-1},(_,i)=>[i+1,0,0,part])}:{})})
  }
  const cloth=color=>67+textures.push({color})
  const rose=cloth('#f59789'),peach=cloth('#ffb6a0'),milk=cloth('#fff0c8'),ink=cloth('#9d504b')
  add('寵物窩',15,'ffac91',[
    B(-1,0,-1,18,2.6,18,rose),B(.6,1.1,1,14.8,1.9,15.2,milk),
    B(-.7,1,-1.5,17.4,5.5,4,peach),
    ...both(i=>[B(-1.5+15*i,1,0,4,4.5,16,peach),B(-.6+11.6*i,1,13,5.6,3,4,rose)]),
    B(5.8,.1,16.6,4.4,3.35,.7,milk),B(7.1,.5,17.3,1.8,1.35,.2,ink),
    ...[-1,0,1].map(i=>B(7.64+1.06*i,2.25-.45*i*i,17.3,.72,.8,.2,ink))
  ],{dir:true,slots:1,nest:true,pass:true})
  // All mounts share one item. Use sixteen variant slots per item for three mounts × four directions.
  const palette=new Map()
  function fixture(id,variant=0){
    const iron=0x39435a,brass=0xe19a47,wood=0x935333,cream=0xfff0c2,gold=0xffb641
    const parts=[],scale=[.76,.9,.66,.9,1,1,.89,.91,.96,.96][id]
    function box(a,b,c,w,h,d,color,r=.04,on=false,tilt=0){
      if(!palette.has(color))palette.set(color,cloth('#'+color.toString(16).padStart(6,'0')))
      const x=.5+a*scale,y=b*scale,z=.5+c*scale-(variant===1&&id<2||id===3?.25:0)
      parts.push([...B(16*x-8*w*scale,16*y-8*h*scale,16*z-8*d*scale,16*w*scale,16*h*scale,16*d*scale,palette.get(color)),on,tilt,r*16*scale])
    }
    const core=(a,b,c,w,h,d,color=gold,r=.08)=>box(a,b,c,w,h,d,color,r,true)
    if(id===0){
      if(variant===1){box(0,.28,-.24,.38,.42,.09,iron);box(0,.28,-.1,.12,.12,.32,brass)}
      box(0,.37,0,.15,.74,.15,wood);box(0,.66,0,.28,.21,.28,iron);box(0,.7,0,.31,.07,.31,brass)
      core(0,.94,0,.33,.43,.32,0xff8124,.16);core(.05,1.15,0,.15,.29,.18);core(-.04,.88,.12,.18,.27,.15,cream)
    }else if(id===1){
      for(let h of [.09,.76])box(0,h,0,.66,.15,.53,iron)
      core(0,.43,0,.52,.6,.4)
      for(let s of [-1,1]){box(s*.27,.42,0,.068,.62,.46,brass);box(s*.14,.93,0,.055,.25,.06,iron)}
      box(0,1.05,0,.33,.06,.06,iron);box(0,.82,0,.38,.12,.32,brass)
      if(variant===2)box(0,1.08,0,.055,.07,.055,iron)
    }else if(id===2){
      box(0,1,0,.07,1,.07,iron);box(0,1.46,0,.36,.08,.36,brass)
      for(let i=0;i<4;i++)box(0,.38+i*.092,0,1.1-.19*i,.14,1.1-.19*i,i?0x248c93:brass,.07)
      core(0,.27,0,.5,.48,.5,cream,.24)
    }else if(id===3){
      box(0,.55,-.2,.58,1,.15,iron,.07);core(0,.55,0,.42,.72,.32,cream)
      for(let h of [.16,.94])box(0,h,0,.63,.16,.51,brass)
      for(let h of [.43,.65])box(0,h,.17,.48,.05,.05,iron)
    }else if(id===4){
      box(0,.05,0,1,.1,1,iron);box(0,.11,0,.82,.05,.82,brass);core(0,.14,0,.66,.035,.66,cream)
    }else if(id===5){
      for(let i=-2;i<=2;i++){
        let a=i*.2,b=.62+.04*i*i
        box(a,b,0,.263,.045,.046,iron,.02,false,i*.22)
        if(i%2===0){box(a,b-.08,0,.08,.16,.08,iron);const color=[0xff7364,gold,0x64eac9,cream][(i+2)/2]
          core(a,b-.22,0,.19,.24,.19,color,.094);}
      }
    }else if(id===6){
      for(let i=-2;i<=2;i++)box(i*.19,.45,0,.34,.88-.07*Math.abs(i),.9-.1*Math.abs(i),i%2?0xea6623:0xff8629,.16)
      box(.04,.94,0,.17,.29,.17,0x587333,.05,false,-.3)
      for(let s of [-1,1]){core(.21*s,.55,.44,.14,.17,.06,cream);core(.24*s,.31,.43,.1,.13,.06,cream)}
      core(0,.24,.45,.45,.095,.06,cream)
    }else if(id===7){
      box(0,.45,0,.65,.89,.56,0x278c93,.16);box(0,.95,0,.47,.18,.42,wood);box(0,.82,0,.54,.08,.48,brass)
      box(-.249,.52,.264,.04,.39,.04,0x90e8de)
      for(let i=0;i<7;i++){let a=.184*Math.sin(i*4),b=.16+i*.091;core(a,b,.29,.075,.075,.06,0xe2ff52);}
    }else if(id===8){
      const color=[0xff448c,0x31edff,0x935bff,0x5dff72][variant]
      box(0,.55,0,1,.98,.16,iron,.08)
      for(let i=0;i<10;i++){
        const point=j=>[Math.sin(j*.628)*((j%2)?.19:.41),.55+Math.cos(j*.628)*((j%2)?.19:.41)]
        const [a,b]=point(i),[u,v]=point(i+1)
        box((a+u)/2,(b+v)/2,.13,.32,.081,.083,color,.04,true,Math.atan2(v-b,u-a))
      }
    }else{
      for(let i=0;i<5;i++)box(0,.21+i*.39,0,1.05-i*.085,.43,1.05-i*.085,i%2?0xe74b40:0xfff6da)
      box(0,.32,.535,.32,.59,.06,iron);box(0,1.95,0,1.15,.15,1.15,iron)
      core(0,2.3,0,.67,.56,.67,cream)
      for(let a of [-.35,.35])for(let b of [-.35,.35])box(a,2.3,b,.085,.61,.085,iron)
      for(let i=0;i<3;i++)box(0,2.64+i*.13,0,1-i*.28,.17,1-i*.28,0xe74b40)
      box(0,3,0,.1,.21,.1,brass)
    }
    if(id===0&&variant===2){
      box(0,1.26,-.18,.08,.11,.32,iron)
      box(0,.8,-.28,.07,.92,.07,iron)
      box(0,.36,-.14,.08,.08,.34,brass)
    }
    if(id===1&&variant===1)box(0,1,-.13,.08,.08,.34,iron)
    return parts
  }
  for(const [id,name] of '火把 提燈 吊燈 壁燈 地燈 串燈 南瓜燈 螢火蟲瓶 霓虹燈 燈塔'.split(' ').entries()){
    const all=fixture(id)
    const layer=i=>all.filter(b=>Math.floor((b[1]+b[4])/32)===i).map(b=>{const p=b.slice();p[1]-=16*i;p[4]-=16*i;return p})
    const model=id===9?layer(0):all
    add(name,5,'ffbb55',model,{fixture:true,dir:true,pass:true,rare:id>=7,auto:id===4||id===5,
      mounts:id<2?[model,fixture(id,1),fixture(id,2)]:null,
      neon:id===8?[model,fixture(id,1),fixture(id,2),fixture(id,3)]:null,
      more:id===9?[[0,1,0,layer(1)],[0,2,0,layer(2)]]:null})
  }
  list[97].auto=true
  // Stable platform IDs. Only send a name index, never arbitrary text.
  const petNames=["小布丁","麻糬","湯圓","小餅乾","奶茶","豆花","芒果","布布","泡芙","棉花糖","小可","多多","咪咪","球球","嘟嘟","樂樂","皮皮","丸子","小星","月月","雲朵","珍珠","可樂","花生","小米","橘橘","莓莓","蜜蜜","豆豆","糖糖","阿福","旺旺","跳跳","小熊","奇奇","妞妞"]
  const pets=new Map([
    ["chick",{"name":"啾啾鳥","forms":["啾啾","啾翼","晴空鳥"]}],
    ["cat",{"name":"喵喵貓","forms":["喵喵","星喵","月光喵"]}],
    ["dragon",{"name":"火火龍","forms":["火火","焰焰","炎龍王"]}],
    ["bunny",{"name":"跳跳兔","forms":["跳跳","蹦蹦","花冠兔"]}],
    ["blob",{"name":"QQ 果凍","forms":["QQ","布丁 QQ","彩虹 QQ"]}],
    ["bear",{"name":"圓圓熊","forms":["圓圓","森森","大樹熊"]}],
    ["dog",{"name":"汪汪狗","forms":["汪汪","勇勇","守護犬"]}],
    ["penguin",{"name":"咕咕企鵝","forms":["咕咕","滑滑","冰晶企鵝"]}],
    ["otter",{"name":"波波海獺","forms":["波波","浪浪","海潮獺"]}],
    ["fox",{"name":"燈燈狐","forms":["小燈","燈燈狐","千燈狐"]}],
    ["hedgehog",{"name":"栗栗蝟","forms":["栗栗","栗刺刺","栗子騎士"]}],
    ["deer",{"name":"星角鹿","forms":["小星鹿","星角鹿","銀河鹿"]}],
    ["panda",{"name":"竹竹貓熊","forms":["竹竹","拳拳","竹林大師"]}],
    ["octopus",{"name":"墨墨章魚","forms":["墨墨","彩墨","畫家章魚"]}],
    ["robot",{"name":"齒輪寶","forms":["齒輪寶","螺絲俠","超算機器人"]}],
    ["mushroom",{"name":"菇菇","forms":["菇菇","傘傘菇","森林菇王"]}],
    ["wolf",{"name":"霜刃狼","forms":["霜霜狼","冰牙狼","霜刃狼王"]}],
    ["axolotl",{"name":"琉璃螈","forms":["小晶螈","星彩螈","琉璃螈王"]}],
    ["griffin",{"name":"雷翼獅鷲","forms":["小雷羽","迅雷獅鷲","雷翼獅鷲王","天雷聖獅鷲"]}],
    ["whale",{"name":"星空鯨","forms":["小星鯨","夜光鯨","銀河鯨王","星河天鯨"]}],
    ["lion",{"name":"福氣獅","forms":["獅獅","守門獅","福氣獅王","金福瑞獅"]}],
    ["unicorn",{"name":"彩虹馬","forms":["小彩","彩虹駒","天馬獨角獸","虹光聖天馬"]}],
    ["turtle",{"name":"智慧龜","forms":["算算龜","學者龜","智慧神龜","翠晶賢者龜"]}]
  ])
  // Fixed display IDs. Length is the recorded z, including the star rod bonus.
  const fish=new Map([
    ["guppy",{"name":"孔雀魚","tier":0,"category":"水族箱"}],
    ["neon",{"name":"霓虹燈魚","tier":0,"category":"水族箱"}],
    ["ryukin",{"name":"琉金金魚","tier":0,"category":"水族箱"}],
    ["zebra",{"name":"斑馬魚","tier":0,"category":"水族箱"}],
    ["medaka",{"name":"青鱂魚","tier":0,"category":"水族箱"}],
    ["cory",{"name":"鼠魚","tier":0,"category":"水族箱"}],
    ["clown",{"name":"小丑魚","tier":0,"category":"水族箱"}],
    ["butterfly",{"name":"蝴蝶魚","tier":0,"category":"水族箱"}],
    ["puffer",{"name":"小河豚","tier":0,"category":"水族箱"}],
    ["gourami",{"name":"珍珠馬甲","tier":0,"category":"水族箱"}],
    ["angel",{"name":"神仙魚","tier":1,"category":"水族箱"}],
    ["tw-betta",{"name":"台灣鬥魚","tier":1,"category":"水族箱"}],
    ["seahorse",{"name":"海馬","tier":1,"category":"水族箱"}],
    ["lionfish",{"name":"獅子魚","tier":1,"category":"水族箱"}],
    ["discus",{"name":"七彩神仙","tier":1,"category":"水族箱"}],
    ["lantern",{"name":"燈籠魚","tier":1,"category":"水族箱"}],
    ["salmon",{"name":"櫻花鉤吻鮭","tier":2,"category":"水族箱"}],
    ["manta",{"name":"小鬼蝠魟","tier":2,"category":"水族箱"}],
    ["moray",{"name":"雪花鰻","tier":2,"category":"水族箱"}],
    ["crystal-dragon",{"name":"晨曦琉璃龍魚","tier":3,"category":"水族箱"}],
    ["perfect-king",{"name":"滿分金魚王","tier":4,"category":"水族箱"}],
    ["sunrise-flyer",{"name":"日出飛魚","tier":4,"category":"水族箱"}],
    ["brave-marlin",{"name":"破浪旗魚","tier":4,"category":"水族箱"}],
    ["lantern-601",{"name":"六〇一燈籠魚","tier":4,"category":"水族箱"}],
    ["w-zacco",{"name":"溪哥","tier":0,"category":"溪流","min":6,"max":17}],
    ["w-acrossocheilus",{"name":"臺灣石𩼧","tier":0,"category":"溪流","min":7,"max":21}],
    ["w-kuhua",{"name":"苦花（臺灣鏟頜魚）","tier":1,"category":"溪流","min":12,"max":32}],
    ["w-ayu",{"name":"香魚","tier":1,"category":"溪流","min":12,"max":26}],
    ["w-formosania",{"name":"臺灣纓口鰍","tier":2,"category":"溪流","min":5,"max":16}],
    ["w-spinibarbus",{"name":"何氏棘魞","tier":2,"category":"溪流","min":20,"max":53}],
    ["w-legend-stream",{"name":"翡翠溪龍","tier":3,"category":"溪流","min":35,"max":89}],
    ["w-tilapia",{"name":"吳郭魚","tier":0,"category":"埤塘","min":15,"max":42}],
    ["w-carp",{"name":"鯉魚","tier":0,"category":"埤塘","min":25,"max":63}],
    ["w-grasscarp",{"name":"草魚","tier":1,"category":"埤塘","min":30,"max":89}],
    ["w-snakehead",{"name":"斑鱧","tier":1,"category":"埤塘","min":10,"max":37}],
    ["w-koi",{"name":"錦鯉","tier":2,"category":"埤塘","min":20,"max":74}],
    ["w-bighead",{"name":"大頭鰱","tier":2,"category":"埤塘","min":35,"max":95}],
    ["w-legend-pond",{"name":"月光錦鯉王","tier":3,"category":"埤塘","min":40,"max":105}],
    ["w-jack",{"name":"竹莢魚","tier":0,"category":"漁港","min":15,"max":37}],
    ["w-hairtail",{"name":"白帶魚","tier":0,"category":"漁港","min":40,"max":126}],
    ["w-blackbream",{"name":"黑鯛","tier":1,"category":"漁港","min":18,"max":42}],
    ["w-grouper",{"name":"石斑","tier":1,"category":"漁港","min":25,"max":58}],
    ["w-mahimahi",{"name":"鬼頭刀","tier":2,"category":"漁港","min":50,"max":131}],
    ["w-sunfish",{"name":"翻車魚","tier":2,"category":"漁港","min":60,"max":210}],
    ["w-legend-sea",{"name":"星海旗魚王","tier":3,"category":"漁港","min":90,"max":210}],
    ["w-mythic-stream",{"name":"蒼雷龍鱘","tier":4,"category":"溪流","min":70,"max":168}],
    ["w-mythic-pond",{"name":"焰凰金鯉","tier":4,"category":"埤塘","min":80,"max":189}],
    ["w-mythic-sea",{"name":"星淵晶甲魚","tier":4,"category":"漁港","min":150,"max":336}],
    ["w-xmas-snowtrout",{"name":"雪花鱒","tier":1,"category":"限定","min":24,"max":56}],
    ["w-xmas-hollykoi",{"name":"聖誕紅鯉","tier":1,"category":"限定","min":24,"max":68}],
    ["w-xmas-antlershrimp",{"name":"麋鹿角蝦","tier":1,"category":"限定","min":9,"max":23}]
  ])
  // Optional open states use reserved extension codes, keeping closed IDs unchanged.
  list[52].flipCode=2460;
  list[52].on=[list[52].model[0],B(2,0,13,1,16,3,31),B(4,3,13,9,1,2,23),B(5,4,13,3,4,2,11),B(9,4,13,3,3,2,28)];
  list[58].flipCode=2464;
  list[58].on=[B(1,0,2,14,7,12,5),B(1,7,2,14,8,2,20),B(3,7,5,10,1,7,10),B(6,4,14,4,3,1,10)];
  list[door].toggle=true;list[bed].lie=8;list[49].sit=8;list[51].sit=6;
  function rotate(b,r){
    let [x,y,z,X,Y,Z,t]=b;
    while(r--)[x,z,X,Z]=[z,16-X,Z,16-x];
    return b.length>7?[x,y,z,X,Y,Z,t,...b.slice(7)]:[x,y,z,X,Y,Z,t];
  }
  {
  // G. Append new items at the end of this range. Symmetric switches use adjacent codes.
  const swatches=new Map()
  function tone(hex){
    if(!swatches.has(hex))swatches.set(hex,cloth('#'+hex))
    return swatches.get(hex)
  }
  const [snow,cream,gold,orange,tomato,pink,lilac,sky,blue,leaf,lime,toast,cocoa,dark,steel,coal,teal]=
    'fffdf1 ffe7ad ffca28 ff8826 e73745 ff8dab 9752c6 80e5fa 2488e8 249559 94d945 d98a40 904325 502a2d a2b6cc 29354d 14b5ad'.split(' ').map(tone)
  const center=(y,w,h,d,t)=>B(8-w/2,y,8-d/2,w,h,d,t)
  const pair=fn=>[0,1].flatMap(i=>{const a=fn(i);return Array.isArray(a[0])?a:[a]})
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
  const plate=[center(0,14,1.1,14,snow)]
  const bowl=[center(0,7,2,7,blue),center(2,11,2,11,snow),center(4,13,1,13,blue)]
  const ring=(x,y,z,s,t)=>[B(x,y,z,s,1.7,2,t),B(x,y,z+s-2,s,1.7,2,t),...pair(i=>B(x+i*(s-2),y,z+2,2,1.7,s-4,t))]
  const stack=(y,...rows)=>rows.map(([w,h,c,d=w])=>{const b=center(y,w,h,d,c);y+=h;return b})
  let codeG=2468,section
  const surprises=new Set('巧克力噴泉 龍蝦大餐 馬卡龍塔 草莓蛋糕片 小火鍋 芒果冰 城堡門 彩繪玻璃窗 大理石 屋脊 煙囪 聖誕樹 櫻花葉方塊 睡蓮 地球儀 氣球攤 爆米花車 旋轉木馬座 小汽車 煙火筒'.split(' '))
  function make(name,model,options={}){
    const {dir,on,toggle}=options,n=(dir?4:1)*(on||toggle?2:1)
    ids[name]=[list.length,codeG]
    const t=model[0][6]
    add(name,4,(textures[t-68]?.color||list[t]?.paint||'#85bdad').slice(1),model,
      {section,rare:surprises.has(name),units:n,...(!dir&&(on||toggle)?{flipCode:codeG+1}:{}),...options})
    codeG+=n
  }
  function meal(name,food,dish=plate,turn=false){
    make(name,[...dish,...food],{food:true,dir:turn,on:dish,pass:true})
  }
  function drink(name,c,decor){
    const cup=[center(0,7,1,7,snow),...pair(i=>[B(4+i*7,1,4,1,9,8,sky),B(5,1,4+i*7,6,9,1,sky)])]
    make(name,[center(0,7,1,7,snow),center(1,8,9,8,c),center(10,9,1,9,snow),B(4.6,5,12,.6,4,.1,cream),...decor],{food:true,dir:true,on:cup,pass:true})
  }
  section='飲料'
  const pearls=seq(4,r=>seq(5,j=>rotate(B(4.6+j*1.4,1.15+j%2*1.35,11.7,1.15,1.25,.65,dark),r))).flat()
  drink('珍珠奶茶',tone('ce803e'),[[...B(8.6,9.4,7,1.7,7,1.7,coal),false,-.32],...pearls,
    ...seq(4,i=>rotate(B(4,1,12,.34,9,.15,sky),i))])
  drink('果汁',orange,[B(6,11,7,1,5,1,leaf),B(9,8.7,11.8,5,5,1,orange),B(10,9.7,12.8,3,3,.4,gold),B(11,9.6,13.2,.55,3,.2,cream)])
  drink('牛奶',snow,[B(5,11,5,6,2,6,blue),B(5,13,7,6,2,2,snow),B(6,4,12,4,4,.3,blue),B(7,5,12.3,2,2,.2,snow)])
  section='速食'
  meal('漢堡',stack(1.1,[10,2,toast],[11,1,lime],[10,2,dark],[11,1,gold],[10,1,tomato],[11,2,toast],[9,1,toast]).concat(seq(5,i=>B(5+i*1.4,11.1,5+i%3*2,1,.3,.6,cream))))
  meal('薯條',[center(1,8,3,5,tomato),center(4,10,4,6,tomato),B(6,5,11,4,2,.2,gold),...seq(10,i=>B(3.2+i%5*2,8,6+Math.floor(i/5)*2.2,1.6,3+i*3%5,1.7,i%3?gold:orange))],plate,true)
  meal('披薩',[...stack(1.1,[13,1.3,toast],[12,.6,gold]),...seq(6,i=>B(3+i%3*4,3,3+Math.floor(i/3)*5+i%2,2,1,2,tomato)),B(6,3,6,2,.7,1,leaf),B(10,3,10,1,.6,2,leaf)])
  meal('炸雞桶',[...stack(1.1,[9,2,tomato],[10,4,snow],[11,2,tomato]),...seq(4,i=>[B(3+i%2*5,9,3+(i>>1)*5,4,3+i%3,4,i%2?toast:orange),B(4+i%2*5,12+i%3,4+(i>>1)*5,2,2,2,cream)]).flat()])
  meal('熱狗',[...pair(i=>B(2,1.1,4+i*5,12,4,3,toast)),B(1,2,6.5,14,4,3,tomato),...seq(6,i=>B(2+2*i,6,7+i%2,2,.6,1,gold))],plate,true)
  section='熱騰騰'
  const greens=[B(3,5.6,5,3,1,5,leaf),B(4,6,4,3,1,3,lime)]
  meal('牛肉麵',[center(5,11,.6,11,cocoa),...greens,...seq(3,i=>B(7+i,5.6,3+i*3,3,1.6,2,dark)),...seq(3,i=>B(3,5.6,10+i,5,.5,.6,cream))],bowl)
  meal('小籠包',[center(1.1,13,2,13,toast),center(3.1,12,.4,12,cream),...seq(4,i=>[B(3+i%2*5,3.5,3+(i>>1)*5,4,2.6,4,snow),B(4+i%2*5,6.1,4+(i>>1)*5,2,1,2,snow)]).flat()])
  meal('滷肉飯',[center(5,11,1.2,11,snow),center(6.2,8,1,8,cocoa),...seq(5,i=>B(5+i,7.2,5+i%3*2,1.5,1,1.5,dark)),B(3,7,7,3,1,4,cream),B(4,8,8,2,.6,2,gold)],bowl)
  meal('蛋炒飯',[...stack(1.1,[11,2,gold],[9,1.5,cream],[7,1,gold]),...seq(9,i=>B(5+i%3*2,5.6,5+(i/3|0)*2,1,1,1,[orange,leaf,snow][(i+(i/3|0))%3]))])
  meal('咖哩飯',[B(2,1.1,3,7,2,10,orange),B(9,1.1,3,5,3,10,snow),B(9,4.1,5,4,1,6,snow),...seq(5,i=>B(3+i%2*3,3.1,3+i*2,2,1.3,2,i%2?cocoa:gold))],plate,true)
  meal('小火鍋',[center(5,11,1,11,orange),...greens,B(7,6,4,4,3,3,snow),B(7,6,9,5,2,3,tomato),B(8,8,9,1,.4,3,cream),B(11,6,5,2,2,2,toast)],stack(0,[8,1,steel],[11,3,coal],[13,1,steel]).concat([center(3,16,1,3,coal)]))
  meal('飯糰',[...stack(1.1,[10,3,snow,6],[8,2,snow,6],[6,2,snow,6],[4,1,snow,6]),B(6,1.1,11,4,4,.5,coal)],plate,true)
  meal('吐司早餐',[center(1.1,10,1.4,10,toast),center(2.5,9,.6,9,cream),B(4,3.1,5,5,1,5,snow),B(5,4.1,6,3,1,3,gold),B(10,3.1,4,2,1,8,tomato)])
  section='甜點'
  meal('鬆餅塔',[...stack(1.1,...seq(3,()=>[[10,1.4,toast],[10,.6,cream]]).flat(),[8,.6,cocoa],[4,1,gold]),B(9,4.5,13,2,3,.4,cocoa)])
  meal('冰淇淋',[...stack(1.1,[2,2,toast],[4,3,toast],[6,3,toast],[8,3,pink],[6,2,snow],[3,1,snow],[2,1,tomato])])
  meal('芒果冰',[...stack(5,[11,2,snow],[9,2,gold],[6,2,snow]),...seq(6,i=>B(4+i%3*3,9+i%2*2,4+(i>>1)%2*5,2.7,2.6,2.7,orange))],bowl)
  meal('布丁',[...stack(1.1,[10,2,gold],[9,2,gold],[8,2,gold],[8,1,cocoa],[3,1,cream],[2,2,tomato])])
  meal('甜甜圈盤',[...ring(1,1.1,2,7,pink),...ring(8,1.1,2,7,cocoa),...ring(4.5,2.8,8,7,gold),B(2,2.8,2,1,.4,1,snow),B(6,2.8,6,1,.4,1,cream),B(10,2.8,2,1,.4,1,pink)])
  meal('草莓蛋糕片',seq(3,i=>stack(1.1,[11-i*3,2,cream,3],[11-i*3,1,pink,3],[11-i*3,2,cream,3],[11-i*3,1,snow,3]).map(b=>{b[2]=3+i*3;b[5]=6+i*3;return b})).flat().concat([B(6,7.1,4,4,3,4,tomato),B(7,10.1,5,2,1,2,leaf)]),plate,true)
  meal('餅乾盤',seq(4,i=>{const x=2.5+i%2*6,z=2.5+(i>>1)*6;return [B(x,1.1,z,5,1.5,5,toast),B(x+1,2.6,z+1,1,.5,1,dark),B(x+3,2.6,z+3,1,.5,1,dark)]}).flat())
  section='水果和玉米'
  meal('西瓜片',[...stack(1.1,[12,1,leaf,4],[12,1,lime,4],[11,2,tomato,4],[8,2,tomato,4],[5,2,tomato,4]),...seq(4,i=>B(4+i*2,4+i%2*2,10,1,1,.2,coal))],plate,true)
  meal('鳳梨',[...stack(1.1,[7,8,gold],[3,6,leaf]),center(10,9,2,3,lime),center(11,3,2,8,leaf),...seq(6,i=>B(5+i%3*2,3+(i>>1)*1.6,11.5,1,1,.3,orange))])
  meal('玉米',[center(1.1,12,3,5,gold),center(1.1,14,1,6,leaf),...seq(6,i=>B(2+i*2,4.1,6,1.6,.8,4,i%2?gold:orange)),B(1,2,5,3,3,6,lime)],plate,true)
  section='派對大餐'
  meal('巧克力噴泉',[...stack(1.1,[12,2,cocoa],[5,3,dark],[9,1,cocoa],[4,3,dark],[6,1,cocoa],[2,3,cocoa]),...pair(i=>B(4+i*7,3,7,1,3,2,cocoa))])
  meal('龍蝦大餐',[center(1.1,5,3,10,tomato),...seq(3,i=>B(6,4.1,3+i*2,4,.5,1,orange)),center(1.1,13,1,5,tomato),B(4,1.1,2,8,1,2,tomato),...pair(i=>[B(1+i*10,2,9,4,3,4,tomato),B(1+i*13,3,13,1,2,3,tomato),B(4+i*7,3,13,1,2,2,tomato),B(6+i*3,4.1,11,1,1,1,coal)])],plate,true)
  meal('馬卡龍塔',seq(4,i=>{const w=11-i*2,c=[pink,teal,lilac,gold][i];return stack(1.1+3*i,[w,1.2,c],[w-.5,.6,cream],[w,1.2,c])}).flat())
  section='門窗'
  const frame=(t,h=16)=>[...pair(i=>B(14*i,0,0,2,h,2,t)),...pair(i=>B(2,i*(h-2),0,12,2,2,t))]
  for(const [i,n] of '白門 玻璃門 鐵門 日式拉門 城堡門'.split(' ').entries()){
    const t=[snow,teal,steel,cocoa,coal][i]
    function panel(j){
      const m=[...frame(t),B(2,2,0,12,12,1,i===1||!i&&j?8:[snow,8,steel,cream,cocoa][i])]
      if(i===3)m.push(B(7,2,1,1,12,1,t),...pair(k=>B(2,5+5*k,1,12,1,1,t)))
      if(i===4||i===2)m.push(...pair(k=>B(2,4+7*k,1,12,1,1,t)),...pair(k=>B(3+8*k,4,2,1,1,.5,gold)))
      if(!j)m.push(B(11,12,2,2,2,1,i===3?dark:gold))
      return m
    }
    make(n,panel(0),{dir:true,pair:'up',panelTop:panel(1),toggle:true,slide:i===3})
  }
  for(const [i,n] of '白格窗 圓窗 落地窗 彩繪玻璃窗'.split(' ').entries()){
    const m=i===1?[B(2,5,0,12,6,1,8),B(5,2,0,6,3,1,8),B(5,11,0,6,3,1,8),...pair(j=>[B(5,14*j,0,6,2,2,cocoa),B(14*j,5,0,2,6,2,cocoa),...pair(k=>[B(3+j*8,2+k*10,0,2,2,2,cocoa),B(2+j*10,3+k*8,0,2,2,2,cocoa)])])]:
      [...frame(i===3?coal:snow),B(2,2,0,12,12,1,8)]
    if(!i)m.push(B(7,2,1,2,12,1,snow),B(2,7,1,12,2,1,snow))
    if(i===3)m.push(...seq(9,k=>B(2+k%3*4,2+(k/3|0)*4,1,3.8,3.8,1,[blue,pink,gold,teal,lilac][k%5])))
    for(const b of m){b[2]+=7;b[5]+=7}
    make(n,m,{dir:true,...(i===2?{more:[[0,1,0,m]]}:{})})
  }
  section='屋頂'
  const roof=[tomato,leaf,cocoa,steel]
  for(const [i,n] of ['紅','綠','咖啡','灰'].entries()){
    const c=roof[i]
    make(n+'斜屋頂',seq(4,k=>B(0,0,k*4,16,16-k*4,4,c)),{dir:true,bundle:'斜屋頂',slope:true})
    make(n+'屋瓦',[[...full.slice(0,6),c]],{solid:true,bundle:'屋瓦',pattern:'瓦'})
  }
  function ridge(i){
    const c=roof[i]
    make(['紅','綠','咖啡','灰'][i]+'屋脊',[
      [...B(0,0,0,16,8,8,c),false,0,0,-7],
      [...B(0,0,8,16,8,8,c),false,0,0,7],center(7,16,2,3,c)
    ],{dir:true,ridge:true,rare:true,bundle:'屋脊'})
  }
  ridge(0)
  const chimney=[center(0,9,13,9,7),center(13,12,3,12,7),center(15,8,1.1,8,coal)]
  make('煙囪',chimney,{on:chimney.concat([center(16,5,.2,5,steel)]),smoke:true})
  section='牆壁和地板'
  for(const [i,n] of '白磚 大理石 深木板 淺木板 竹牆 混凝土 花壁紙 條紋壁紙 木地板 磁磚'.split(' ').entries()){
    const c=[snow,snow,cocoa,cream,lime,steel,pink,sky,toast,sky][i]
    make(n,[[...full.slice(0,6),c]],{solid:true,pattern:n})
  }
  make('陽台欄杆',[B(0,13,1,16,2,3,cocoa),B(0,0,1,16,2,3,snow),...seq(4,i=>B(i*4.5,2,1,2,11,2,snow))],dir)
  section='花朵'
  const stem=[B(7,0,7,2,11,2,leaf),B(4,3,7,3,2,2,lime),B(9,5,7,4,2,2,leaf)]
  make('玫瑰',[...stem,center(8,6,2,6,tone('b81a40')), ...seq(4,i=>rotate(B(4,9,10,7,3,2,tomato),i)),
    ...seq(4,i=>rotate(B(5.3,11,9.2,5,3,2,tone('ff5564')),i)),center(12,4,3,4,tone('b51038')),B(7,15,7,2,1,2,tomato)],pass)
  make('鬱金香',[...stem,center(8,4,2,4,pink),center(10,7,3,5,pink),
    ...pair(i=>B(4+i*5,12,5,2,3,5,tone('ff6095'))),B(6.5,12,6,3,4,4,pink)],pass)
  make('向日葵',[...stem,B(3,8,6,10,6,3,gold),B(5,6,6,6,10,3,gold),B(5,8,9,6,6,1,cocoa)],{...dir,...pass})
  make('薰衣草',seq(3,i=>[B(3+i*4,0,6+i,1,8,1,leaf),B(2+i*4,6,5+i,3,5+i%2*3,3,lilac),B(3+i*4,11+i%2*3,6+i,1,2,1,pink)]).flat(),pass)
  make('睡蓮',[center(0,14,1,10,leaf),center(0,10,1,14,leaf),center(1,7,2,4,pink),center(1,4,2,7,pink),center(3,3,1,3,gold)],{pass:true,lily:true})
  section='樹木和草'
  make('草叢',seq(9,i=>B(2+i%3*4,0,2+(i/3|0)*4,3,3+i*3%7,3,i%2?leaf:lime)),pass)
  make('樹苗',[center(0,2,8,2,cocoa),center(7,10,5,9,leaf),center(12,6,4,6,lime)],pass)
  make('竹子',seq(3,i=>[center(i*5,4,5,4,lime),center(i*5,4.5,1,4.5,leaf),B(i%2?1:10,3+i*5,7,5,2,2,leaf)]).flat())
  for(const [n,c] of [['櫻花葉方塊',pink],['楓葉方塊',orange]])make(n,[[...full.slice(0,6),c]],{solid:true,pattern:'葉'})
  make('聖誕樹',[center(0,4,5,4,cocoa),center(5,15,5,15,leaf),center(10,12,6,12,leaf),B(4,7,15.5,2,2,.4,tomato),B(10,11,14,2,2,.5,gold)],
    {more:[[0,1,0,[center(0,10,4,10,leaf),center(4,6,4,6,leaf),center(8,2,7,2,gold),center(10,6,3,2,gold),B(5,2,13,2,2,.4,pink)]]]})
  section='菜園'
  make('小麥',seq(7,i=>{
    const x=2+(i*5)%12,z=3+(i*3)%10,h=7+i*3%5
    return [B(x,0,z,.65,h,.65,toast),B(x-.6,h,z-.5,1.85,3.5,1.65,gold),B(x,h+3.5,z,.65,1.4,.65,cream)]
  }).flat(),pass)
  make('紅蘿蔔',seq(4,i=>[B(2+i%2*7,0,2+(i>>1)*7,5,4,5,orange),B(3+i%2*7,4,3+(i>>1)*7,3,6,2,leaf),B(2+i%2*7,6,3+(i>>1)*7,5,2,2,lime)]).flat(),pass)
  make('番茄',[center(0,1.4,16,1.4,leaf),B(6,0,6,1,16,1,toast),
    ...pair(i=>[B(3,6+i*6,7,10,1,2,leaf),B(2,2+i*6,6,4.6,4.3,5,tomato),B(9.4,2+i*6,6,4.6,4.3,5,tomato)]),
    center(14,8,1.6,3,lime)],pass)
  for(const [i,n] of ['南瓜','西瓜'].entries())make(n,[center(0,13,11,13,i?lime:orange),...seq(3,k=>B(2+k*5,0,1,2,11.5,14,i?leaf:tone('ef6818'))),center(11,3,3,3,leaf)])
  section='學校'
  const counter=[B(1,0,2,14,13,12,cocoa),B(0,13,1,16,2,14,toast)]
  const legs=pair(i=>pair(j=>B(1+12*i,0,1+12*j,2,10,2,steel)))
  const stand=[center(0,9,2,9,coal),center(2,2,14,2,steel)]
  const board=[B(0,2,1,16,13,2,toast),B(1,3,3,14,11,1,tone('146354')),B(0,1,1,16,1,5,cocoa)]
  make('黑板',[...board,B(3,7,4,1,5,.3,snow),B(7,7,4,1,5,.3,snow),B(5,9,4,5,1,.3,snow),B(12,7,4,1,5,.3,snow),B(9,2,4,4,1,2,gold)],dir)
  make('課桌椅',[...legs,center(9,15,2,15,toast),B(1,11,13,2,5,2,steel),B(13,11,13,2,5,2,steel),B(1,13,13,14,3,2,toast)],
    {dir:true,sit:11,more:[[0,0,-1,[...legs,center(9,14,5,14,cocoa),center(14,16,2,16,toast)]]]})
  make('講桌',[...counter,B(2,2,14,12,10,1,toast),B(4,6,15,8,4,.5,cream),B(7.5,6,15.5,1,4,.3,cocoa)],dir)
  make('地球儀',[...stack(0,[10,1,cocoa],[2,4,gold],[8,10,blue]),center(7,12,6,10,blue),center(5.2,9,9.6,9,blue),B(4,8,13,4,5,.4,lime),B(7,7,13,2,3,.4,leaf),B(13.9,8,6,.5,4,5,lime),B(7,15,5,4,.4,4,leaf),B(10,15,7,2,.4,3,lime),B(2,3,7,1,11,2,gold)],{small:true})
  const locker=[center(0,16,16,14,blue),...pair(i=>[B(.5+i*8,.5,15,7,15,1,sky),B(2+i*8,12,16,4,1,.2,coal),B(5+i*8,6,16,1,3,.3,coal)])]
  make('置物櫃',locker,{dir:true,more:[[0,1,0,locker]]})
  section='商店'
  make('收銀機',[center(0,12,3,10,steel),center(3,10,2,8,coal),B(3,5,3,10,6,2,coal),B(4,6,5,8,4,.2,teal),B(7,3,11,2,1,.3,coal),...seq(6,i=>B(4+i%3*3,5,7+(i>>1)*2,2,1,1,i===5?tomato:snow))],{...dir,small:true})
  const shelf=[...pair(i=>B(14*i,0,2,2,16,12,snow)),...pair(j=>[B(0,j*8,2,16,1,12,steel),...seq(3,i=>B(2+4*i,1+j*8,5,3.5,4+(i+j)%3,8,[tomato,teal,gold,orange][i+j]))])]
  make('貨架',shelf,{dir:true,more:[[0,1,0,shelf]]})
  make('冰櫃',[center(0,16,10,14,sky),center(10,16,1,14,snow),center(11,14,1,12,8),center(11,1,1,12,steel),B(2,4,15,12,3,.3,blue)],dir)
  make('菜單板',[...board,...pair(i=>B(2+i*10,0,2,2,3,2,cocoa)),...seq(3,i=>[B(3,5+i*3,4,6,1,.3,snow),B(11,5+i*3,4,2,1,.3,gold)]).flat()],dir)
  const poles=pair(i=>B(i*14,0,2,2,16,2,cocoa))
  const awning=seq(5,i=>B(i*3.2,11,0,3.2,4,16,i%2?snow:tomato))
  make('攤位棚',poles,{dir:true,more:[[0,1,0,[...poles,...awning,...seq(5,i=>B(i*3.2,8,14,3.2,3,2,i%2?snow:tomato))]]]})
  section='遊樂園'
  make('旋轉木馬座',[center(0,16,2,16,tomato),center(2,2,14,2,gold),center(6,13,5,6,snow),center(10,6,2,7,tomato),B(11,9,5,4,6,6,snow),B(10,11,5,2,5,6,pink),B(13,13,11,1,1,.2,coal),...pair(i=>B(3+i*8,3,6,2,3,4,snow))],{dir:true,sit:12})
  make('氣球攤',[...counter,center(15,2,1,2,coal)],{dir:true,more:[[0,1,0,seq(3,i=>{
    const x=2.65+5.3*i,h=[7,10,6][i],c=[pink,sky,gold][i]
    return [bar(8,0,x,h,.24,7.8,.25,coal),B(x-.55,h-.45,7.5,1.1,1,1,c),
      B(x-2.46,h+.8,5.5,4.92,4,5,c),B(x-1.75,h,6,3.5,5.7,4,c),B(x-1.4,h+3.2,10.5,1,1.3,.2,snow)]
  }).flat()]]})
  function wheel(x,z,t){
    return [B(x-1.08,0,z,2.16,5,1.6,coal),B(x-2.5,1.42,z,5,2.16,1.6,coal),
      ...pair(i=>pair(j=>bar(x+(i?1:-1)*1.08,2.5+(j?1:-1)*2.1,x+(i?1:-1)*2.1,2.5+(j?1:-1)*1.08,.92,z,1.6,coal))),
      B(x-1.25,1.25,z+1.6,2.5,2.5,.3,t)]
  }
  make('爆米花車',[center(3,14,5,12,tomato),center(8,12,5,10,8),center(13,16,2,14,tomato),...pair(i=>[...wheel(4.5+i*8,13.9,snow),B(1+i*13,8,12,1,5,1,gold)]),...seq(5,i=>B(3+i*2,8,12,2,2+i%3,1,cream))],dir)
  make('售票亭',counter.concat([B(2,4,14,12,6,1,tomato),B(4,6,15,8,2,.3,gold)]),{dir:true,more:[[0,1,0,[...poles,...awning,B(0,0,12,2,12,2,tomato),B(14,0,12,2,12,2,tomato)]]]})
  const plank=(y,c)=>[B(0,y,5,16,1.5,6,gold),B(c?10:0,y+1.5,5,6,1,6,tomato),B(c?9:6,y+1.5,7,1,4,2,coal)]
  make('蹺蹺板',[...plank(4,false),B(12,0,4,4,4,8,blue),B(15,4,6,1,3,4,blue)],{dir:true,more:[[1,0,0,[...plank(6,true),B(0,0,4,4,6,8,blue)]]]})
  section='交通'
  const wheels=pair(i=>wheel(3.5+i*9,12.8,steel))
  make('小汽車',[center(2,16,5,10,tomato),center(7,10,4,9,sky),center(11,10,1,9,tomato),B(7,7,12.5,1,4,.4,coal),...wheels,...pair(i=>B(15,4,4+i*6,1,2,2,gold))],dir)
  // A narrow bar between two points in the plane of the wheels.
  function bar(x,y,X,Y,w,z,d,t){
    const len=Math.hypot(X-x,Y-y)
    return [...B((x+X-len)/2,(y+Y-w)/2,z,len,w,d,t),false,Math.atan2(Y-y,X-x)]
  }
  const rims=pair(i=>{
    const x=3.45+i*9.1,y=3.45
    const p=k=>[x+3.2*Math.cos(k*Math.PI/4),y+3.2*Math.sin(k*Math.PI/4)]
    return [...seq(8,k=>bar(...p(k),...p(k+1),.78,7.4,1.1,coal)),...seq(4,k=>bar(...p(k),...p(k+4),.25,7.72,.35,steel))]
  })
  make('腳踏車',[...rims,...[[3.45,3.45,6,8],[3.45,3.45,8,3.45],[6,8,8,3.45],[6,8,11,8],[8,3.45,11,8],[12.55,3.45,10.6,10.8]].map(a=>bar(...a,.66,8.4,.8,teal)),
    B(4.4,8,7,3.7,1,2.4,dark),B(10,10.3,5,.9,.8,6,coal),B(7,2.5,9,2,2,1,steel),B(8,1.7,10,.5,2,.45,coal),B(7.5,1.5,10,1.6,.5,1.6,coal)],dir)
  make('小船',[...stack(0,[12,2,cocoa,7],[16,2,toast,9]),center(4,1,12,1,cocoa),...seq(4,i=>B(8,5+i*2,7,7-i*1.6,2,1,snow)),B(2,6,7,5,6,1,tomato)],dir)
  make('公車站牌',stand,{dir:true,more:[[0,1,0,[center(0,2,4,2,steel),center(4,14,11,2,blue),B(3,7,9,10,6,.5,snow),B(4,9,9.5,8,3,.3,sky),...pair(i=>B(4+i*6,6,9,2,2,1,coal))]]]})
  const signals=s=>[center(0,6,16,5,coal),...seq(3,i=>B(6,1+i*5,10.5,4,4,1,i===s?i?tomato:lime:steel))]
  make('紅綠燈',stand,{dir:true,toggle:true,more:[[0,1,0,signals(2),signals(0)]]})
  section='好玩的'
  for(const [i,n] of 'Do Re Mi Fa Sol La Si 高音Do'.split(' ').entries()){
    const c=[tomato,orange,gold,lime,teal,blue,lilac,pink][i]
    const t=67+textures.push({color:textures[c-68].color,pattern:'音符',digit:i+1})
    make('音符'+n,[center(0,16,16,16,t)],{note:i,bundle:'音符方塊',solid:true})
  }
  make('煙火筒',stack(0,[12,2,coal],[7,4,tomato],[7,2,gold],[7,4,tomato],[5,1,coal]),{firework:true})
  make('告示牌',[center(0,2,7,2,cocoa),center(6,16,10,2,toast),B(2,10,9,11,2,.5,snow),...pair(i=>B(10,8+i*4,9,2,2,.5,snow)),B(13,10,9,1,2,.5,snow)],dir)
  section='屋頂'
  for(let i=1;i<4;i++)ridge(i)
  // Visual replacements never participate in support or collision tests.
  const chute=(x,y,w,t)=>[...B(x,y,3,w,1,13,t),false,0,0,11]
  list[121].art=[chute(2,12,12,blue),...pair(i=>[chute(i*13+1,14,1.9,gold),B(1+i*12,0,0,2,16,2,tomato)]),
    B(1,12,0,14,1,3,blue),...seq(4,i=>B(3,2+i*3,0,10,1,1,gold))]
  list[231].art=seq(3,i=>[B(2.6+5*i,i*2,.84,1.52,16-i*2,1.64,leaf),...seq(3,j=>B(1+i*5+j%2*1.55,i*2+j*4,1.46,3.2,3,1.62,(i+j)%2?lime:leaf))]).flat()
  const pool=[center(0,16,3,16,steel),center(3,14,.5,14,sky)]
  list[63].art=[...pool,...stack(3.5,[4,3,steel],[10,1.5,steel],[8,.6,blue],[2,7,sky]),...pair(i=>[B(3+i*9,3.5,7,1,5,2,blue),B(5+i*5,11,7,1,3,2,sky),B(6+i*3,13,7,1,1,2,sky)])]
  list[122].art=[...pool,center(3.5,7,3,8,snow),center(6,9,5,7,gold),B(6,10,8,5,5,5,gold),B(6,11,13,5,1,2,orange),B(7,3,14,2,8,1,sky),...pair(i=>[B(6+i*4,13,13,1,1,.4,coal),B(2+i*10,7,6,2,3,4,orange)])]
  list[97].art=[B(4,0,5.5,4,1.5,5,coal),B(5.25,1.5,7.25,1.5,13,1.5,coal),
    B(5,14,7,8,1.1,2,coal),B(9,13.5,6,6,1,4,coal),B(9.6,12.2,6.4,4.8,1.3,3.2,cream),B(5,2,7,2,.7,2,gold)]
  list[112].art=[center(0,7,4,8,snow),B(3,4,5,10,3,10,snow),B(4,7,6,8,.4,8,sky),...ring(3,7,5,10,snow),B(2,4,1,12,10,4,snow),B(2,14,1,12,1,4,steel),B(6,15,2,4,.6,2,blue)]
  list[57].art=[B(2,0,7,1,15,1,coal),B(1.5,14,6.5,2,2,2,gold),B(3,7,7,7,7,1,tomato),B(10,6,8,5,7,1,tomato),B(5,9,8,3,3,.3,snow)]
  list[119].art=[...pair(i=>[B(1,0,3+i*7,14,3,3,cocoa),B(3+i*7,2,1,3,2,14,toast)]),center(4,8,4,7,tomato),center(7,6,5,5,orange),B(6,9,7,3,6,3,gold),B(7,5,11,3,5,1,gold),B(3,6,7,2,5,2,orange)]
  for(const d of list.slice(1))if(d.art||d.slope){
    if(d.slope){
      const tile=67+textures.push({color:d.paint,pattern:'瓦'})
      d.art=[[...B(0,0,0,16,16,16,tile),false,0,0,16]]
    }
    d.views=seq(4,r=>d.art.map(b=>rotate(b,r)))
  }
  for(const d of list.slice(258))if(d.ridge){
    const tile=67+textures.push({color:d.paint,pattern:'瓦'})
    for(const b of d.model)b[6]=tile
  }
  for(const d of list.slice(258))if(d.pattern){
    d.model[0][6]=67+textures.push({color:d.paint,pattern:d.pattern})
  }
  }
  const variants=[null],dirs=[[0,-1],[-1,0],[0,1],[1,0]];
  for(const t of [16,17,18,19,48,55,61,62,63,66,67]){
    const d=list[t];
    if(!d.dir){d.dir=true;d.extra=2048+t*4}
  }
  function codeOf(d,r=0,s=0){return s&&d.flipCode?d.flipCode+r:(r&&d.extra||d.code)+r+4*s}
  for(const d of list.slice(1)){
    if(d.on)d.toggle=true;
    if(d.more)d.pair='custom';
    for(let state=0;state<=(d.mounts?2:d.toggle||d.flip?1:0);state++)for(let rot=0;rot<(d.dir?4:1);rot++){
      const [dx,dz]=dirs[rot],offset=d.pair==='up'?[0,1,0]:[dx,0,dz];
      const parts=[d.mounts?d.mounts[state]:d.neon?d.neon[rot]:state?(d.on||d.flip||d.model):d.model],offsets=[[0,0,0]];
      if(d.more)for(let [x,y,z,m,active] of d.more){
        for(let r=0;r<rot;r++)[x,z]=[z,-x];
        offsets.push([x,y,z]);parts.push(state&&active||m);
      }else if(d.pair)offsets.push(offset);
      if(d.type===bed)parts.push([B(1,0,0,14,4,16,5),B(1,4,0,14,4,16,31),B(3,8,2,10,2,6,13)]);
      if(d.type===door)for(let i=0;i<2;i++){
        const panel=[B(0,0,0,16,16,2,door),i?B(3,3,2,10,10,.5,14):B(12,12,2,2,2,.5,10)];
        parts[i]=state?panel.map(([x,y,z,X,Y,Z,t])=>[z,y,x,Z,Y,X,t]):panel;
      }
      if(d.panelTop)for(const [i,m] of [d.model,d.panelTop].entries()){
        parts[i]=!state?m.map(([x,y,z,X,Y,Z,t])=>[x,y,z+6,X,Y,Z+6,t]):m.map(([x,y,z,X,Y,Z,t])=>d.slide?[x/8,y,z+6,X/8,Y,Z+6,t]:[z,y,x,Z,Y,X,t])
      }
      const id=codeOf(d,rot,state);
      if(id>4095||variants[id])throw Error('variant ID');
      variants[id]={type:d.type,rot,state,offset,offsets,parts:parts.map(part=>{
        const model=part.map(b=>rotate(b,rot));
        // The award artwork has a narrow plinth inside its generous tap box.
        const contact=d.type===239?[rotate(B(1.9,0,6.515,12.2,2.1,2.97,34),rot)]:model
        return {model,contact,hit:d.type===door?[model[0]]:d.pass?[]:d.hit?d.hit.map(b=>rotate(b,rot)):model};
      })};
    }
  }
  // Attachment policy is independent of saved codes. Only flat, stable
  // appliances may pass their own displacement on to another ornament.
  const tabletops=new Set([36,40,48,53,58,68,74,75,76,78,80,81,92,93,100,102,108,109,211,214,217,220,228,242])
  const small=new Set([16,17,18,19,54,55,57,61,62,66,67,76,79,84,85,86,87,88,89,94,95,98,102,103,239,242,248,249,252,254,255,256])
  const hanging=new Set([56,59,250])
  const panels=new Set([70,77,98,99,113,240,245,246,251,256])
  for(const d of list.slice(1)){
    d.glass=d.type===8||d.family==='彩色玻璃'
    d.table=/^(講桌|冰櫃|課桌椅)$/.test(d.name)||tabletops.has(d.type)||d.type>=175&&d.type<=192
    d.floor=small.has(d.type)||!!(d.food||d.small||d.lily)
    d.panel=panels.has(d.type)||d.type>=193&&d.type<=210
    d.hanging=hanging.has(d.type)
    d.fit=d.floor||d.panel||d.hanging
  }
  // Derived corners and rails have render-only codes. Never write them to cells.
  const connections=new Map();
  function connected(c,mask){
    if(!mask)return c;
    const key=c*16+mask;
    if(connections.has(key))return connections.get(key);
    const v=variants[c],d=list[v.type],m=v.parts[0].model.slice();
    if(d.link){
      for(let r=0;r<4;r++)if(mask&(1<<r))for(const y of [4,11])m.push(rotate(B(7,y,0,2,3,6,20),r));
    }else{
      if(mask&4)m.pop();
      m.push(rotate(B(mask&1?0:8,8,mask&4?0:8,8,8,8,d.stair),v.rot));
    }
    const code=variants.length;
    variants.push({...v,derived:true,parts:[{hit:m,model:m}]});
    connections.set(key,code);return code;
  }
  // Normal, horizontal and vertical axes, lower left corner, brightness.
  const faces=[
    [0,1,0, 1,0,0, 0,0,-1, 0,1,1, 1],
    [0,-1,0, 1,0,0, 0,0,1, 0,0,0, .46],
    [1,0,0, 0,0,-1, 0,1,0, 1,0,1, .64],
    [-1,0,0, 0,0,1, 0,1,0, 0,0,0, .83],
    [0,0,1, 1,0,0, 0,1,0, 0,0,1, .83],
    [0,0,-1, -1,0,0, 0,1,0, 1,0,0, .61]
  ];
  // The renderer and support queries use exactly the same rounded mesh.
  const radiusOf=b=>Math.min(b[9]||1.95,...[0,1,2].map(j=>(b[j+3]-b[j])*.48))
  function corner(b,rot,a,u,v,radius){
    const point=[],normal=[]
    for(let j=0;j<3;j++){
      const t=a[9+j]+a[3+j]*u+a[6+j]*v
      const x=b[j]+(b[j+3]-b[j])*t
      point.push(x);normal.push(x-Math.max(b[j]+radius,Math.min(b[j+3]-radius,x)))
    }
    const len=Math.hypot(...normal)
    for(let j=0;j<3;j++)point[j]=(point[j]+normal[j]*(radius/len-1))/16
    if(b[8]){
      const axis=rot%2?2:0
      const angle=b[8]*([1,2].includes(rot)?-1:1),cos=Math.cos(angle),sin=Math.sin(angle)
      const x=(b[axis]+b[axis+3])/32,y=(b[1]+b[4])/32,u=point[axis]-x,v=point[1]-y
      point[axis]=x+cos*u-sin*v;point[1]=y+sin*u+cos*v
    }
    return {point,normal,len}
  }
  // Clip the projected triangles to a narrow support, retaining depth.
  // A full slab already touches the centre of the rounded face.
  function clip(poly,k,edge,sign){
    const out=[]
    let p=poly[poly.length-1]
    for(const q of poly){
      if((p[k]<edge)!==(q[k]<edge)){
        const t=(edge-p[k])/(q[k]-p[k])
        out.push(p.map((x,j)=>x+t*(q[j]-x)))
      }
      if((q[k]-edge)*sign>=0)out.push(q)
      p=q
    }
    return out
  }
  const triangles=new WeakMap()
  function roundedEdge(box,rot,support,k,sign){
    const axes=[(k+1)%3,(k+2)%3]
    if(!box[8]&&axes.every(j=>{
      const mid=(box[j]+box[j+3])/2
      return mid>=support[j]&&mid<=support[j+3]
    }))return sign*box[k+(sign>0?3:0)]
    if(!triangles.has(box)){
      const tris=[],r=radiusOf(box)
      for(const face of faces){
        const grid=[0,.5,1].flatMap(v=>[0,.5,1].map(u=>corner(box,rot,face,u,v,r).point.map(n=>n*16)))
        for(const i of [0,1,3,4])tris.push([grid[i],grid[i+1],grid[i+4]],[grid[i],grid[i+4],grid[i+3]])
      }
      triangles.set(box,tris)
    }
    let best=-Infinity
    for(let tri of triangles.get(box)){
      if(tri.every(p=>sign*p[k]<=best))continue
      for(const j of axes)tri=clip(clip(tri,j,support[j],1),j,support[j+3],-1)
      for(const p of tri)best=Math.max(best,sign*p[k])
    }
    return best
  }
  // The saved group numbers remain available for older room menus.
  const tabs=['常用','蓋房子','家具','食物','花草','燈光','場景','收藏']
  const families={
    純色方塊:[9,10,11,27,28,29,30,31,32,33,34,35],半磚:[36,40,217,220],上半磚:[211,214],
    樓梯:[37,41],轉角梯:[213,216,219,222],柱子:[38,42],圓柱:[212,215,218,221],圍欄:[39,43],梯子:[229,230],
    單人床:[47],彩色沙發:[51],彩色玻璃:[8],地毯:[53],屋瓦:[22],斜屋頂:[44]
  }
  for(const d of list.slice(1)){
    const t=d.type
    d.bundle??=d.family||Object.keys(families).find(k=>families[k].includes(t))
    if(t>=258)d.tab=d.ridge?1:t<=286?3:t<=316?1:t<=332?4:6
    else{
      let k=d.group,sub=groups[k]
      if(d.fixture||[12,54,56,59,87,95,96,97].includes(t)){d.tab=5;sub=d.fixture?'特色燈':'室內和戶外'}
      else if(k===15){d.tab=7;sub=d.nest?'寵物':d.fish?'魚缸和魚拓':'獎盃和展示'}
      else if([16,17,18,19,55,6].includes(t)){d.tab=4;sub='盆栽和自然'}
      else if([62,67,86,88,89].includes(t)){d.tab=3;sub='餐桌布置'}
      else if(k===5||k===11){d.tab=6;sub=k===11?'戶外':'夢幻'}
      else if(k<4||k===14||[45,46].includes(t)){
        d.tab=1
        if([45,46,223,227,228].includes(t))sub='門窗'
        if([22,44].includes(t))sub='屋頂'
        if(d.bundle==='彩色玻璃')sub='顏色'
        if(d.liquid)sub='水和岩漿'
      }else{
        d.tab=2
        if([48,49,80,81,82,83,109].includes(t)||k===12)sub='桌椅'
        if([50,51].includes(t))sub='客廳'
        if(t===47)sub='臥室'
        if([53,98,99].includes(t)||k===13)sub='布置'
        if(t===52||k===7&&sub!=='桌椅')sub='廚房'
      }
      d.section=sub
    }
  }
  return {tabs,corner,radiusOf,faces,roundedEdge,pets,petNames,fish,textures,connected,dirs,codeOf,list,groups,variants,door,bed};
})();
if(typeof module!=='undefined')module.exports=IslandBlocks;