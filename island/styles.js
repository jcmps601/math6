'use strict'
// IDs 41?100 are grouped by theme, in the original five-slot order.
const IslandStyles=(()=>{
  const slots=[[1,2,3,13,14,15,16,17,18,19,20,21],[4,5,22,23,24,25],[6,7,8,26,27,28,29,30],[9,10,31,32,33,34,35,36],[11,12,37,38,39,40]]
  const themes=[
    '甜點師 奶油廚帽 糖霜臉貼 草莓蛋糕 雙排扣衣 打蛋器',
    '探險家 沙丘寬帽 指北鏡 捲毯背包 口袋背心 地圖卷',
    '採礦隊 照明帽 煤灰印 水晶礦簍 反光背心 礦燈',
    '珊瑚灣 貝殼冠 珍珠鏈 海龜殼 波浪衫 珊瑚枝',
    '星際站 通訊盔 星際面罩 推進器 銀河制服 小行星',
    '夜行者 疾風頭巾 靛藍面巾 祕密卷軸 交領勁裝 摺扇',
    '寶石宮 藍晶皇冠 水滴耳環 絲帶大結 宮廷禮服 寶石花',
    '小熊屋 蜂蜜熊耳 熊鼻子 蜂蜜罐 熊掌衫 甜甜圈',
    '球場風 勝利髮帶 應援彩繪 隊員背袋 隊長球衫 加油棒',
    '樂團秀 星光耳機 舞台麥克風 電子琴 節拍外套 沙鈴',
    '雪國行 毛球帽 雪地風鏡 雪橇板 雪花大衣 雪人偶',
    '深海隊 水母帽 呼吸管 魟魚翼 潛水衣 小丑魚'
  ].map(s=>s.split(' '))
  const rare=[],free=[],sets=themes.map((row,k)=>slots.map((slot,j)=>{
    const id=41+k*5+j
    slot.push(id)
    // Six complete starter sets, then complementary pairs and trios.
    ;(k>=6&&(k+j)%2===0?rare:free).push(id)
    return id
  }))
  const valid=v=>Array.isArray(v)&&v.length===3&&v.every((n,j)=>Number.isInteger(n)&&n>=0&&n<=(j===2?5:12))
  return {slots,themes,sets,rare,free,valid}
})()
if(typeof module!=='undefined')module.exports=IslandStyles
