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
  const names='齊瀏海 斜瀏海 刺蝟頭 丸子頭 高馬尾 雙丸子 蓬蓬捲 中分長髮 雙辮子 閃電頭 牛仔褲 運動褲 工裝褲 蜜蜂褲 格紋褲 寶石褲 海洋褲 夜光褲 紅球鞋 黃雨鞋 黑皮鞋 藍跑鞋 粉花鞋 綠布鞋 探險靴 星光鞋'.split(' ')
  for(const [start,n] of [[101,10],[111,8],[119,8]]){
    const ids=Array.from({length:n},(_,i)=>start+i)
    slots.push(ids)
    for(const id of ids)([106,110,116,118,126].includes(id)?rare:free).push(id)
  }
  const heroes=[
    '暗影星騎士 夜蝕戰盔 赤光目鏡 長夜披風 暗星胸甲 紅能量劍 暗影戰褲 黑鋼靴',
    '白銀星騎士 晨星戰盔 藍光目鏡 雪白披風 銀星胸甲 藍能量劍 白銀戰褲 銀翼靴',
    '星際劍客 旅人風帽 星沙面巾 森林斗篷 劍客服 綠能量劍 遠行褲 旅人靴',
    '太空遊俠 流星頭盔 追蹤面罩 噴射背包 遊俠護甲 探測器 航行褲 推進靴',
    '黑武士 月牙兜 夜叉面甲 黑羽旗 黑鐵鎧甲 赤月刀 黑甲戰褲 黑甲靴',
    '白武士 金翼兜 霜雪面甲 白金背旗 白金鎧甲 流光刀 白甲戰褲 白甲靴',
    '忍者 疾風頭巾 夜行面罩 雙刀飄帶 忍者服 飛星 忍者褲 忍者鞋',
    '機甲戰士 雷霆戰盔 電光面罩 機械翼 核心裝甲 能量盾 機甲戰褲 動力靴'
  ].map(line=>line.split(' '))
  heroes.forEach(([title,...parts],k)=>{
    themes.push([title])
    const set=[]
    parts.forEach((name,i)=>{
      const slot=i<5?i:i+1,id=101+names.length
      names.push(name);slots[slot].push(id);set[slot]=id
      ;([0,1,4,5].includes(k)?rare:free).push(id)
    })
    sets.push(set)
  })
  const valid=v=>Array.isArray(v)&&v.length===3&&v.every((n,j)=>Number.isInteger(n)&&n>=0&&n<=(j===2?5:12))
  return {names,slots,themes,sets,rare,free,valid}
})()
if(typeof module!=='undefined')module.exports=IslandStyles
