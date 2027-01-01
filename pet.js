/* 601 電子寵物（新版）
   ・練習答對 → 寵物拿經驗、金幣。每天前 20 題答對拿全額，之後減半；完成每日任務 +30 經驗、+10 金幣；吃飽又開心經驗 ×1.2
   ・練習就是餵養：答對題目寵物會吃飽、開心（每天練習最多各加 30）；飽足和開心在白天每小時慢慢下降（晚上睡覺不降，週末也會降，最低 20）
   ・今日願望：① 練 10 題 ② 學習願望（訂正錯題、練沒開始或星星少的單元、這週沒碰的科目）③ 陪寵物；三個都完成得 1 顆愛心，一週集滿 5 顆送限定配件
   ・等級最高 Lv.30：Lv.7 第一次進化、Lv.18 最終進化。Lv.18 送普通蛋、Lv.30 送稀有蛋；達成學習成就送稀有／傳說蛋
   ・23 種寵物（初始 8、稀有 10、傳說 5），全部住在「寵物屋」，一次帶一隻在身邊；圖鑑記錄拿過的寵物
   ・配件 4 個部位（帽子、眼鏡、脖子、背後）所有寵物共用；異色每隻各自買；房間可以換
   ・畫法：有圖（img/pet/種類-型態.webp，寫在 ART 裡）就用圖，還沒有圖的用 SVG 畫；配件疊在上面
   資料都在 sum.pet（跟著摘要同步）；公開給同學看的樣子在 learn/pet/座號 */
(function () {
  /* ───────── 寵物 ───────── r：0 初始、1 稀有、2 傳說；f：三個型態的名字；pal：顏色；emo：還沒有圖時的小標記 */
  const C3 = (m, l, d) => ({ m, l, d });
  const firstN = () => (sum && sum.first) || 0, totN = () => (sum && sum.total) || 0;
  const daysN = () => sum ? Object.values(sum.days || {}).filter(v => v > 0).length : 0;
  const stk = () => { try { return streak(); } catch (e) { return 0; } };
  const star3 = k => ((sum && sum.best && sum.best[k]) || 0) >= 9;
  const A = () => (P() && P().ach) || {};
  /* 2026-11-24 智慧龜：每一科要哪一個 3 顆星。學習頁「只有 1 個期末單元」時不放綜合複習卡（題目一樣），
     這時那個單元 3 顆星就算；以前綜合複習已經 3 顆星的也算。回傳可以算數的 key（空的＝這一科還沒有題目） */
  const mixNeed = k => { const M = mixOf(k); if (!M) return []; let LV = []; try { LV = UN.filter(u => u.g && u.s === k && live(u)); } catch (e) { } return LV.length === 1 ? [M.key, LV[0].key] : [M.key]; };
  const newPetDone=()=>{try{return doneDays()}catch(e){return 0}};
  const newPetAqua=()=>{try{const v=window.AQUA?.model?.achievementProgress(sum?.aq);return (v?.dex||0)+(v?.secret||0)}catch(e){return 0}};
  const newPetStars=()=>{try{return SUBJ.filter(S=>UN.some(u=>u.g&&u.s===S.k&&star3(u.key))).length}catch(e){return 0}};
  const newPetGriff=()=>{const d=newPetDone(),s=newPetStars(),w=A().wb||0;return [Math.min(1,d/30)+Math.min(1,s/Math.max(1,SUBJ.length))+Math.min(1,w/60),3,'每日任務 '+Math.min(d,30)+'/30 天・三星科目 '+s+'/'+SUBJ.length+'・訂正 '+Math.min(w,60)+'/60 題']};
  const SPECIES = {
    chick: { n: '啾啾鳥', f: ['啾啾', '啾翼', '晴空鳥'], r: 0, pal: C3('#ffd84d', '#fff4bf', '#d39a00'), say: '啾啾！' },
    cat: { n: '喵喵貓', f: ['喵喵', '星喵', '月光喵'], r: 0, pal: C3('#ffb067', '#ffe8cf', '#dc6f17'), say: '喵～' },
    dragon: { n: '火火龍', f: ['火火', '焰焰', '炎龍王'], r: 0, pal: C3('#7fe0b8', '#dcfbec', '#2c9e74'), say: '呼～噴一點點火！' },
    bunny: { n: '跳跳兔', f: ['跳跳', '蹦蹦', '花冠兔'], r: 0, pal: C3('#ffa8c5', '#ffe3ee', '#e0608f'), say: '蹦蹦跳跳！' },
    blob: { n: 'QQ 果凍', f: ['QQ', '布丁 QQ', '彩虹 QQ'], r: 0, pal: C3('#8cc8ff', '#e3f2ff', '#3a86d4'), say: '咕嚕咕嚕～' },
    bear: { n: '圓圓熊', f: ['圓圓', '森森', '大樹熊'], r: 0, pal: C3('#c99a72', '#f3dfcb', '#86552f'), say: '抱抱！' },
    dog: { n: '汪汪狗', f: ['汪汪', '勇勇', '守護犬'], r: 0, pal: C3('#f6dcb8', '#fff6ea', '#a5713d'), say: '汪汪！' },
    penguin: { n: '咕咕企鵝', f: ['咕咕', '滑滑', '冰晶企鵝'], r: 0, pal: C3('#5f82c2', '#f4f8ff', '#2c4170'), say: '咕咕～' },
    otter: { n: '波波海獺', f: ['波波', '浪浪', '海潮獺'], r: 1, emo: '🦦', pal: C3('#c9a27e', '#f8ecdf', '#8a6240'), say: '噗噗～',
      need: '一次就答對累計 300 題', pr: () => [firstN(), 300] },
    fox: { n: '燈燈狐', f: ['小燈', '燈燈狐', '千燈狐'], r: 1, emo: '🦊', pal: C3('#fff6e6', '#ffffff', '#d9a441'), say: '暖暖的～',
      need: '連續 7 天完成每日任務（週末和國定假日可以休息）', pr: () => [stk(), 7] },
    hedgehog: { n: '栗栗蝟', f: ['栗栗', '栗刺刺', '栗子騎士'], r: 1, emo: '🦔', pal: C3('#b98257', '#f6e3cc', '#74482a'), say: '刺刺的喔！',
      need: '錯題本練會 20 題', pr: () => [A().wb || 0, 20] },
    deer: { n: '星角鹿', f: ['小星鹿', '星角鹿', '銀河鹿'], r: 1, emo: '🦌', pal: C3('#e6bb85', '#fbecd8', '#a7743e'), say: '一閃一閃～',
      need: '五科都有單元拿到 3 顆星', pr: () => [SUBJ.filter(S => UN.some(u => u.g && u.s === S.k && star3(u.key))).length, SUBJ.length] },
    panda: { n: '竹竹貓熊', f: ['竹竹', '拳拳', '竹林大師'], r: 1, emo: '🐼', pal: C3('#f8f9fa', '#ffffff', '#343a40'), say: '哈！嘿！',
      need: '練習天數滿 30 天', pr: () => [daysN(), 30] },
    octopus: { n: '墨墨章魚', f: ['墨墨', '彩墨', '畫家章魚'], r: 1, emo: '🐙', pal: C3('#c3a6ff', '#f0e8ff', '#7b52d6'), say: '畫一張畫給你！',
      need: '4 週都有參加打魔王', pr: () => [A().bw || 0, 4] },
    robot: { n: '齒輪寶', f: ['齒輪寶', '螺絲俠', '超算機器人'], r: 1, emo: '🤖', pal: C3('#dfe7ef', '#ffffff', '#4a90c8'), say: '嗶嗶，計算完成！',
      need: '答滿 300 題，而且一次就答對 80% 以上', pr: () => { const t = totN(), r = t ? Math.round(firstN() / t * 100) : 0; return [t >= 300 && r >= 80 ? 1 : 0, 1, `已經答 ${Math.min(t, 300)}/300 題・一次就答對 ${r}%`]; } },
    mushroom: { n: '菇菇', f: ['菇菇', '傘傘菇', '森林菇王'], r: 1, emo: '🍄', pal: C3('#fff1dc', '#fffaf2', '#e8735a'), say: '菇菇～',
      need: '農場收成 30 次', pr: () => [A().hv || 0, 30] },
    wolf: {n:'霜刃狼',f:['霜霜狼','冰牙狼','霜刃狼王'],r:1,taskOnly:true,pal:C3('#8db8e5','#e9f5ff','#426f9a'),say:'冷靜想一想！',need:'錯題本累計練會 60 題',pr:()=>[A().wb||0,60]},
    axolotl: {n:'琉璃螈',f:['小晶螈','星彩螈','琉璃螈王'],r:1,taskOnly:true,pal:C3('#75dacf','#e9fff5','#d76ca1'),say:'照顧魚兒吧！',need:'水族箱原始魚圖鑑收集 16 種',pr:()=>[newPetAqua(),16]},
    griffin: {n:'雷翼獅鷲',f:['小雷羽','迅雷獅鷲','雷翼獅鷲王','天雷聖獅鷲'],r:2,pal:C3('#4f80b9','#edf4ff','#d2a44c'),say:'展翅挑戰弱點！',need:'累計完成每日任務 30 天、五科各一個三星單元、錯題本練會 60 題',pr:newPetGriff},
    whale: { n: '星空鯨', f: ['小星鯨', '夜光鯨', '銀河鯨王'], r: 2, emo: '🐳', pal: C3('#5866d8', '#e3e7ff', '#2a338f'), say: '噗～星星水花！',
      need: '一次就答對累計 1,500 題', pr: () => [firstN(), 1500] },
    lion: { n: '福氣獅', f: ['獅獅', '守門獅', '福氣獅王'], r: 2, emo: '🦁', pal: C3('#ffd166', '#fff4cf', '#d9480f'), say: '福氣來囉！',
      need: '連續 21 天完成每日任務（週末和國定假日可以休息）', pr: () => [stk(), 21] },
    unicorn: { n: '彩虹馬', f: ['小彩', '彩虹駒', '天馬獨角獸'], r: 2, emo: '🦄', pal: C3('#fbfbff', '#ffffff', '#b197fc'), say: '彩虹出來了！',
      need: '圖鑑收集 8 隻寵物', pr: () => [dexN(), 8] },
    turtle: { n: '智慧龜', f: ['算算龜', '學者龜', '智慧神龜'], r: 2, emo: '🐢', pal: C3('#8fdcb4', '#e6fbef', '#3e9a6b'), say: '慢慢想，一定會懂！',
      need: '五科的綜合複習都 3 顆星（只有一個單元的科目，就是那個單元），而且一次就答對累計 1,000 題', pr: () => { const us = SUBJ.map(S => ({ S, ks: mixNeed(S.k) })).filter(x => x.ks.length), miss = us.filter(x => !x.ks.some(star3)), n = us.length - miss.length;
        return [!miss.length && firstN() >= 1000 ? 1 : 0, 1, `綜合 3 顆星 ${n}/${us.length}${miss.length ? `（還差${miss.map(x => x.S.n).join('、')}）` : ''}・一次就答對 ${Math.min(firstN(), 1000)}/1000`]; } },
  };
  /* ───────── 2026-11-24 傳說寵物技能（第一期）─────────
     帶在身邊才有效（寵物屋裡的不算），只在有獎勵的題目發動（learn.html 只對有獎勵的題目呼叫 gain），所以不會鼓勵亂刷題。
     whale 第一次就答對的金幣 +20%（小數累積起來，滿 1 枚就加）；lion 每日任務的經驗、金幣加倍；
     unicorn 每天第一次收成多 1 包肥料（farm.js 的 harvest 呼叫）；turtle 每天第 21 題起答對的金幣不減半。
     發動時右下角跳出寵物＋特效（skillFx）。技能圖還沒畫好之前用寵物原本的圖＋程式畫的光點；圖到了把種類加進 SK_ART */
  const RARE_SKILL=Object.freeze({
    wolf:{n:'霜刃專注',d:'每天首次在錯題本成功訂正既有錯題，額外獲得 3 金幣',c:'#4889b9'},
    axolotl:{n:'琉光餵養',d:'每天首次完成每日任務三格，額外獲得 3 份水族箱飼料',c:'#339d98'}
  });
  const SKILL = {
    griffin:{n:'雷光先鋒',d:'每天首次完成今日弱點 3 題，額外獲得 1 張遊戲券',d4:'每天首次完成今日弱點 3 題，額外獲得 2 張遊戲券',c:'#4179c8'},
    whale: { n: '星星水花', d: '第一次就答對的題目，金幣 +20%', c: '#5866d8' },
    lion: { n: '福氣滿滿', d: '完成每日任務的獎勵（經驗、金幣）加倍', c: '#e8590c' },
    unicorn: { n: '彩虹豐收', d: '每天第一次收成，多送 1 包肥料', c: '#9775fa' },
    turtle: { n: '慢慢想', d: '每天第 21 題起，答對的金幣不減半', c: '#2f9e44' },
  };
  Object.assign(SKILL.whale, { d4: '第一次就答對的題目，金幣 +30%' });
  Object.assign(SKILL.lion, { d4: '完成每日任務的經驗和金幣變成 3 倍' });
  Object.assign(SKILL.unicorn, { d4: '每天第一次收成，多送 2 包肥料' });
  Object.assign(SKILL.turtle, { d4: '每天第 21 題起，答對的金幣和經驗都不減半' });
  for (const [sp, name] of Object.entries({ whale: '星河天鯨', lion: '金福瑞獅', unicorn: '虹光聖天馬', turtle: '翠晶賢者龜' })) SPECIES[sp].f.push(name);
  const skillText = (sp, bt) => bt&&SKILL[sp] ? SKILL[sp].d4 : (SKILL[sp]||RARE_SKILL[sp])?.d||'';
  const SK_ART = new Set(['whale', 'lion', 'unicorn', 'turtle']);   // 有技能圖的：img/pet/種類-skill.webp、img/pet/fx-種類.webp
  /* 技能圖先載好（2026-12-04：網路慢的平板，技能卡只有 2.6 秒，圖還沒下載完卡片就收起來了，看不到寵物） */
  const skPre = new Set();
  function skPreload(sp) { if (!SK_ART.has(sp) || skPre.has(sp)) return; skPre.add(sp); for (const u of [`img/pet/${sp}-skill.webp`, `img/pet/fx-${sp}.webp`]) { const i = new Image(); i.decoding = 'async'; i.src = u; } }
  const skillOn = sp => { const p = P(); const on = !!(p && p.st === 'pet' && p.sp === sp && SKILL[sp]); if (on) skPreload(sp); return on; };
  const skillLv = sp => skillOn(sp) ? (P().bts?.[sp] ? 2 : 1) : 0;
  function skillFx(sp, msg) {
    const p = P(), K = SKILL[sp]||RARE_SKILL[sp]; if (!K || !p) return;
    const old = document.getElementById('psk'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'psk'; d.className = 'psk'; d.style.setProperty('--c', K.c);
    const art = SK_ART.has(sp);
    d.innerHTML = `<div class="pskfx">${art ? `<img src="img/pet/fx-${sp}.webp" alt="">` : Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 360 / 14}deg;--d:${i % 3}"></i>`).join('')}</div>
      <div class="pskpet">${art ? `<img src="img/pet/${sp}-skill.webp" alt="">` : petArt(look(p, { mood: 'happy' }))}</div>
      <div class="psktx"><b>${SPECIES[sp].n}・${K.n}</b><span>${msg}</span></div>`;
    document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
  }
  /* 排行榜名字旁邊的小頭像：只有帶傳說寵物的才有（v＝公開資料 {sp, lv}） */
  const legIcon = v => v && SKILL[v.sp] ? `<img class="lkpet" src="img/pet/${v.sp}-${artStage(v.sp, v.lv, v.bt)}.webp" alt="" draggable="false" title="傳說寵物：${SPECIES[v.sp].n}">` : '';
  const SP_KEYS = Object.keys(SPECIES), STARTERS = SP_KEYS.filter(k => !SPECIES[k].r);
  const TIER = ['', '稀有', '傳說'], EGG_N = ['普通蛋', '稀有蛋', '傳說蛋'];
  /* 有圖的寵物（img/pet/種類-0/1/2.webp）。圖還沒來之前是空的，全部用 SVG 畫 */
  const ART = new Set(Object.keys(SPECIES));
  const ROOM_ART = new Set(['home', 'meadow', 'beach', 'space', 'observatory']);   // img/pet/room-房間.webp
  const IMG = 'img/pet/';
  const PA = {"chick":[[101.1,139.8,20.9,-10.7,10.5,96.6,115.7,53.8,157.6,185.8,62.6,136.7],[94.1,109.6,23.7,6.2,11.8,98.0,73.1,59.5,130.5,185.8,37.7,161.6],[89.4,78.2,23.0,2.9,11.5,91.4,38.5,51.8,103.5,185.8,6.2,188.1]],"cat":[[94.5,120.5,38.1,-7.3,19.0,90.0,85.2,80.2,151.2,186.1,48.7,151.0],[81.9,90.9,38.0,-4.2,19.0,79.4,57.2,72.9,125.4,186.1,27.5,172.2],[72.0,69.4,30.9,13.3,15.5,81.6,28.7,65.7,96.0,186.1,18.0,184.9]],"dragon":[[94.1,114.7,30.2,-11.2,15.1,88.9,88.1,61.4,136.4,185.3,48.9,150.8],[63.8,104.1,27.6,1.3,13.1,64.5,69.6,53.8,121.1,185.6,36.6,162.7],[81.9,86.0,25.4,-0.5,11.1,81.7,60.7,42.2,98.8,185.6,6.0,193.6]],"bunny":[[81.7,120.1,34.2,6.6,15.7,86.1,82.3,72.2,143.8,185.9,43.5,155.9],[66.0,100.5,33.2,4.4,15.1,68.3,71.1,68.9,132.8,185.9,29.7,169.7],[71.0,91.6,31.7,4.2,14.0,72.4,71.4,67.3,116.2,185.9,37.3,179.7]],"blob":[[103.4,131.6,46.3,-0.8,22.0,102.7,75.3,107.5,157.9,186.0,41.2,158.5],[104.3,109.5,46.4,-0.3,21.8,103.9,45.8,111.4,137.8,186.0,28.1,171.3],[103.7,104.6,51.9,-0.2,23.6,103.5,22.5,130.6,134.5,185.7,10.4,182.3]],"bear":[[107.6,95.5,43.4,-6.4,18.0,102.3,48.1,94.7,123.6,185.9,40.6,159.1],[111.5,75.0,40.6,-4.5,17.2,107.2,20.8,96.5,108.9,185.9,38.8,161.2],[110.5,61.6,35.9,-3.0,14.9,108.5,24.9,78.9,90.5,185.9,14.7,178.2]],"dog":[[89.2,101.6,40.9,4.2,15.7,92.5,56.3,80.6,122.3,185.9,25.6,160.1],[83.0,83.1,43.6,-1.0,15.9,82.3,39.0,84.5,110.2,185.9,15.6,183.8],[67.8,60.0,34.6,1.2,13.1,68.6,23.4,61.4,87.8,185.9,6.1,193.9]],"penguin":[[106.0,111.6,44.8,-4.6,17.1,101.7,58.3,87.3,142.0,186.0,35.8,163.9],[109.2,86.5,45.0,-4.1,16.9,105.0,27.3,80.4,118.1,186.0,27.6,172.1],[109.0,69.2,41.4,-2.3,15.9,106.6,9.4,76.9,101.5,186.0,14.3,185.4]],"otter":[[109.7,88.0,42.0,-10.7,16.5,101.4,44.0,94.0,114.4,185.9,38.4,161.3],[90.8,68.8,44.6,-10.9,17.4,80.8,17.0,97.6,105.2,185.9,23.9,175.8],[80.0,65.2,44.6,-9.7,16.0,82.6,12.8,90.4,99.7,185.9,12.6,188.3]],"fox":[[90.1,117.9,31.9,-10.2,15.5,84.1,84.4,65.3,139.1,185.6,36.9,162.5],[75.5,102.9,33.7,-7.9,16.1,70.3,65.7,76.8,128.0,185.9,16.2,183.5],[66.0,100.5,34.0,-11.4,16.4,58.6,63.8,73.0,123.3,185.6,10.5,186.8]],"hedgehog":[[88.8,130.3,37.0,8.9,15.3,96.8,78.5,69.1,150.3,185.9,37.3,162.7],[73.6,113.7,39.7,6.3,16.1,79.4,62.1,73.0,134.5,185.9,23.6,175.8],[77.2,102.0,36.0,5.0,14.2,83.0,35.4,80.6,128.3,185.9,23.6,175.8]],"deer":[[87.1,99.1,31.7,3.8,15.7,88.8,72.8,58.4,119.9,185.7,52.1,147.2],[87.5,82.3,26.6,5.2,13.2,89.6,59.4,46.7,105.2,185.7,42.6,156.7],[74.6,72.8,20.9,4.2,9.8,76.0,54.1,36.5,94.2,185.7,28.9,170.8]],"panda":[[106.8,93.4,35.4,-8.7,17.7,99.0,42.8,99.7,118.1,185.9,41.8,157.3],[116.8,74.2,45.2,-8.6,22.6,108.3,17.9,92.3,105.2,185.6,15.3,183.8],[95.8,51.6,38.4,-10.7,15.1,87.2,6.3,96.0,83.1,185.9,29.8,190.2]],"octopus":[[104.7,117.4,38.6,-7.0,17.9,98.9,69.7,96.0,142.4,186.0,39.5,159.9],[104.0,101.9,42.4,-8.8,19.6,96.2,51.0,103.7,127.2,186.0,21.2,178.2],[100.9,94.9,42.1,-6.8,19.4,94.4,40.3,107.5,124.2,186.0,5.7,194.0]],"robot":[[95.9,114.2,47.0,-0.0,20.7,95.9,79.3,96.0,140.6,186.0,44.5,155.2],[96.9,91.8,43.5,0.9,19.4,97.4,59.1,92.2,116.9,186.0,27.3,172.7],[92.4,80.7,41.1,0.8,18.5,93.1,34.0,78.7,106.8,186.0,6.5,192.9]],"mushroom":[[99.8,114.2,35.5,7.5,12.9,107.6,54.5,76.8,134.6,185.9,40.5,158.9],[96.0,108.3,35.9,4.7,12.7,101.2,45.2,73.0,127.4,185.6,23.0,176.7],[92.9,101.8,33.5,-4.3,12.9,88.9,48.5,69.1,123.9,185.6,5.8,193.9]],"whale":[[83.7,149.6,32.6,0.0,13.7,83.7,106.4,73.0,168.8,186.0,41.9,157.5],[66.4,136.8,36.5,0.0,15.3,66.4,105.8,69.1,162.4,186.2,21.8,177.7],[54.9,132.3,34.4,1.7,15.3,56.3,84.4,73.0,158.5,186.2,5.5,194.0]],"lion":[[109.4,104.6,33.9,-10.7,16.8,99.9,54.5,69.1,125.6,186.2,43.3,156.4],[82.3,89.0,37.1,-9.6,16.8,73.3,36.2,61.4,114.1,186.2,22.2,177.3],[87.9,74.9,39.0,2.9,19.0,90.4,25.7,71.0,100.9,186.2,21.7,188.9]],"unicorn":[[82.2,99.4,34.3,-11.5,17.2,73.1,54.5,61.4,120.0,185.7,44.5,155.2],[66.9,72.4,25.4,-17.6,12.7,56.1,38.2,65.3,98.5,185.7,20.2,179.5],[87.5,66.1,30.6,-7.0,15.3,80.7,11.0,53.8,89.5,185.7,5.9,193.7]],"turtle":[[125.2,75.2,36.1,-7.6,15.5,120.8,41.9,73.9,99.7,185.8,43.8,155.5],[115.7,51.4,36.2,-12.0,16.3,108.9,19.8,84.9,88.6,185.8,27.0,172.3],[108.8,47.8,37.1,-10.1,16.0,102.0,14.9,77.5,96.0,185.8,9.6,189.8]]};   // 每隻寵物三個型態：[兩眼中間x, y, 兩眼距離, 頭歪幾度, 眼睛大小, 頭頂x, 頭頂y, 頭寬, 下巴y, 腳底y, 身體左x, 身體右x]（200×200 座標）
  const AR = {"bow":0.668,"flower":0.578,"cap":0.723,"party":1.128,"beret":0.656,"tophat":0.715,"magic":0.859,"chef":0.801,"crown":0.727,"helmet":0.848,"halo":0.496,"grad":0.668,"round":0.434,"heart":0.418,"sun":0.406,"star":0.465,"goggle":0.707,"balloon":1.317,"grass":0.428,"petal":0.444,"cloud":0.45,"heartp":0.5,"starring":0.514,"rainbowc":0.522,"butterfly":0.886,"starkid":0.964,"rocketm":1.117,"moon":1.068};   // 配件圖的高÷寬
  /* 有圖的配件放哪裡：每一張寵物圖都量了兩隻眼睛（位置、大小、頭歪的角度）、頭頂、頭寬（PA）。
     帽子、眼鏡跟著頭一起歪；回傳 {w 寬, x/y 位置, al 對齊（b 下緣中間、c 中心）, r 轉幾度} */
  /* 帽子要戴在「頭頂」：每張圖手動量的頭頂點（不算耳朵、角、毛） x、y 和頭寬 w（200×200 座標） */
  const HT = {"chick":[[98,120,64],[98,86,60],[94,54,60]],"cat":[[92,88,72],[78,63,72],[80,46,68]],"dragon":[[90,93,62],[66,86,52],[82,77,46]],"bunny":[[85,86,66],[68,72,64],[75,72,64]],"blob":[[102,86,62],[102,64,90],[103,64,100]],"bear":[[100,57,80],[105,51,82],[106,40,80]],"dog":[[92,61,70],[82,40,74],[69,26,58]],"penguin":[[102,62,80],[106,52,80],[106,46,72]],"otter":[[100,48,80],[86,42,82],[78,38,82]],"fox":[[86,89,60],[70,72,66],[60,69,66]],"hedgehog":[[92,92,60],[76,90,62],[77,77,60]],"deer":[[90,78,54],[88,62,50],[78,57,44]],"panda":[[100,52,84],[108,33,86],[90,20,80]],"octopus":[[99,74,80],[97,55,90],[95,44,90]],"robot":[[97,82,80],[97,62,82],[95,52,72]],"mushroom":[[106,58,70],[98,58,72],[92,50,72]],"whale":[[86,122,60],[68,107,70],[58,100,64]],"lion":[[100,62,70],[73,42,72],[90,34,74]],"unicorn":[[78,56,62],[72,42,56],[84,36,56]],"turtle":[[118,46,70],[108,24,74],[102,20,70]]};
  /* 帽子：[寬度＝頭寬幾倍, 往頭裡戴進去多少（帽子高度的比例）] */
  const HK = { cap: [1, .22], party: [.64, .1], beret: [.98, .22], tophat: [.74, .14], magic: [1.02, .18], chef: [.82, .18], crown: [.7, .12], grad: [1.06, .26] };
  /* 眼鏡拆成左右兩半，各自對準一隻眼睛（鏡片中心在圖寬的 26.5%／73.5%、半徑約圖寬 21%）；潛水鏡是一整片 */
  // 四階依 200×200、貼齊底部的實際顯示畫布量測。
  PA.lion[3] = [89.5, 72, 30.3, 4, 13, 91, 32, 86, 97, 179, 26, 176];
  HT.lion[3] = [90, 26, 80];
  PA.turtle[3] = [125, 40, 35, -7, 17, 113, 6, 88, 80, 186, 13, 184];
  HT.turtle[3] = [114, 7, 80];
  PA.unicorn[3] = [89, 76, 24, -7, 13, 92, 48, 60, 100, 186, 54, 145];
  HT.unicorn[3] = [91, 47, 52];
  PA.whale[3] = [55.5, 102, 33, 4, 13, 67, 83, 66, 146, 180, 11, 194];
  HT.whale[3] = [65, 82, 62];
  // The actual pet display uses a 200×200 viewBox with bottom-aligned art.
  PA.wolf=[[144,115,21,-4,9,129,91,48,137,185,38,162],[154,79,18,-3,9,142,55,52,100,185,25,176],[163,52,15,-3,8,151,35,46,74,185,11,187]];
  HT.wolf=[[129,91,48],[142,55,52],[151,35,46]];
  PA.axolotl=[[134,135,24,-5,10,132,115,46,151,185,36,164],[148,120,21,-4,9,145,101,47,139,185,19,179],[161,101,16,-4,8,156,83,42,120,185,9,189]];
  HT.axolotl=[[132,115,46],[145,101,47],[156,83,42]];
  PA.griffin=[[131,105,21,0,11,118,86,49,131,185,47,153],[140,91,15,1,9,131,76,43,112,185,44,158],[141,76,16,2,8,135,61,47,102,185,20,174],[125,63,14,2,8,115,49,49,88,185,14,189]];
  HT.griffin=[[118,86,49],[131,76,43],[135,61,47],[115,49,49]];
  const GL = { round: '#83392a', heart: '#da4578', sun: '#2f2d30', star: '#d9a010' };
  /* 2026-11 第 9 批：帽子、眼鏡依頭型各有三款（圖：img/pet/acc-代號-款式.webp）
     帽子款式 a 正戴（頭頂圓）、b 耳間（頭頂兩側有耳朵或角，帽子窄一點）、c 斜戴（頭頂中間有角、羽毛、冰冠、天線、水柱，帽子往右斜戴）
     眼鏡款式 wide 寬臉、round 圓臉、beak 鳥嘴（跟潛水鏡同一套分法 gogType）
     VM['代號-款式']：帽子＝[圖寬, 圖高, 接觸點 x（圖寬比例）, 接觸點 y（圖高比例）, c 款畫好的傾斜角度]；頭盔的接觸點＝臉的開口中心
                     眼鏡＝[圖寬, 圖高, 左鏡片中心 x, y, 右鏡片中心 x, y, 鏡片半高]（px）。同一頂帽子三款用同一個比例縮放，b 款本來就比較窄 */
  const VM = {"cap-a":[256,192,0.5,1.0],"cap-b":[206,185,0.5,1.0],"cap-c":[252,209,0.447,0.884,17],"lcap-a":[257,192,0.5,1.0],"lcap-b":[206,182,0.5,1.0],"lcap-c":[252,208,0.449,0.876,17],"beret-a":[256,176,0.5,1.0],"beret-b":[202,165,0.5,1.0],"beret-c":[240,186,0.432,0.888,16],"lberet-a":[256,178,0.5,1.0],"lberet-b":[202,166,0.5,1.0],"lberet-c":[240,187,0.433,0.889,16],"tophat-a":[256,196,0.5,1.0],"tophat-b":[181,195,0.5,1.0],"tophat-c":[237,217,0.445,0.9,16],"ltophat-a":[256,197,0.5,1.0],"ltophat-b":[181,197,0.5,1.0],"ltophat-c":[238,219,0.443,0.904,16],"crown-a":[256,199,0.5,1.0],"crown-b":[203,185,0.5,1.0],"crown-c":[247,209,0.368,0.908,18],"lcrown-a":[257,198,0.5,1.0],"lcrown-b":[203,186,0.5,1.0],"lcrown-c":[248,209,0.367,0.914,18],"magic-a":[256,229,0.5,1.0],"magic-b":[201,225,0.5,1.0],"magic-c":[269,235,0.402,0.925,17],"chef-a":[256,223,0.5,1.0],"chef-b":[207,222,0.5,1.0],"chef-c":[247,223,0.349,0.95,18],"grad-a":[256,190,0.5,1.0],"grad-b":[201,187,0.5,1.0],"grad-c":[234,198,0.395,0.884,14],"helmet-a":[256,217,0.499,0.511],"helmet-b":[257,219,0.499,0.516],"helmet-c":[258,273,0.496,0.612],"round-wide":[256,92,61.6,45.2,193.9,45.1,35.0],"round-round":[253,115,70.1,58.5,181.8,58.6,37.9],"round-beak":[265,99,61.5,50.0,202.1,50.1,35.3],"heart-wide":[256,91,66.3,42.4,191.1,42.4,29.9],"heart-round":[235,103,67.3,48.7,167.1,48.8,29.4],"heart-beak":[257,95,62.5,44.4,194.0,44.7,29.1],"sun-wide":[256,71,65.0,34.3,190.4,34.4,24.7],"sun-round":[229,96,63.5,48.1,165.5,48.2,31.9],"sun-beak":[256,89,58.5,49.2,196.9,49.0,26.7],"star-wide":[256,96,63.8,52.2,193.5,52.3,31.8],"star-round":[232,108,67.4,58.5,167.0,58.6,31.6],"star-beak":[257,99,62.1,53.4,194.2,53.4,30.1],"party-a":[256,295,0.5,1.0],"party-b":[200,293,0.5,1.0],"party-c":[240,297,0.45,0.975,14],"lparty-a":[256,297,0.5,1.0],"lparty-b":[201,293,0.5,1.0],"lparty-c":[244,299,0.451,0.978,14]};
  const HG = { cat: 'b', fox: 'b', bunny: 'b', dragon: 'b', deer: 'b', dog: ['a', 'b', 'b'], unicorn: 'c', chick: 'c', robot: 'c', whale: 'c', penguin: ['a', 'c', 'c'] };   // 沒寫的都是 a 正戴
  const C_ANG = 34, C_K = .88, B_K = .9;   // 斜戴款：戴在頭頂往右 34 度的地方、縮小到 88%（讓中間的角、羽毛、冰冠露出來）；耳間款縮小到 90%（耳朵比較露得出來）
  const hgOf = (sp, st) => { const v = HG[sp] || 'a'; return Array.isArray(v) ? (v[st | 0] || v[2] || 'a') : v; };
  const UP = (g, f) => [g.mx + g.ux * g.tl * f, g.my + g.uy * g.tl * f];   // 從眼睛往頭頂走 f 倍
  const hat = (k, f, side) => g => { let [x, y] = UP(g, f); if (side) { x += g.ex * g.hw * side; y += g.ey * g.hw * side; } return { w: g.hw * k, x, y, al: 'b', r: g.a }; };
  const glass = k => g => ({ w: (g.d + g.es * 1.15) * k, x: g.mx, y: g.my, al: 'c', r: g.a });
  const AP = {
    bow: g => { const [x, y] = UP(g, .82); return { w: g.hw * .36, x: x + g.ex * g.hw * .34, y: y + g.ey * g.hw * .34, al: 'c', r: g.a + 15 }; },
    flower: g => { const [x, y] = UP(g, .8); return { w: g.hw * .32, x: x + g.ex * g.hw * .34, y: y + g.ey * g.hw * .34, al: 'c', r: g.a }; },
    cap: hat(.8, .62), party: hat(.36, .84), beret: hat(.78, .72), tophat: hat(.56, .8), magic: hat(.8, .8), chef: hat(.6, .82), crown: hat(.5, .8), grad: hat(.82, .74),
    halo: g => { const [x, y] = UP(g, 1.22); return { w: g.hw * .58, x, y, al: 'c', r: g.a }; },
    helmet: g => { const [x, y] = UP(g, .3); return { w: Math.max(g.hw * 1.3, g.tl * 2.6), x, y, al: 'c', r: g.a }; },
    round: glass(1), heart: glass(1.02), sun: glass(1), star: glass(1.05), goggle: g => { const w = Math.max((g.d / 2 + g.es * .7) / .3025, g.d / .32 * .8), h = w * .707, ox = w * .014, oy = -h * .028 - Math.max(0, w * .13 - g.es * .7);   // 兩眼都要在透明窗口裡、鏡框不壓眼睛；往上推讓眼睛靠窗口下緣，鼻罩才不會蓋住嘴巴
      return { w, x: g.mx + g.ex * ox - g.ey * oy, y: g.my + g.ey * ox + g.ex * oy, al: 'c', r: g.a }; },
    /* 腳下：畫在寵物後面，寵物踩在上面 */
    grass: g => ({ w: g.bw * 1.05, x: g.bx, y: g.bot + 4, al: 'f' }), petal: g => ({ w: g.bw * 1.05, x: g.bx, y: g.bot + 4, al: 'f' }), cloud: g => ({ w: g.bw * 1.1, x: g.bx, y: g.bot + 6, al: 'f' }),
    heartp: g => ({ w: g.bw * 1.05, x: g.bx, y: g.bot + 4, al: 'f' }), starring: g => ({ w: g.bw * 1.08, x: g.bx, y: g.bot + 4, al: 'f' }), rainbowc: g => ({ w: Math.min(196, g.bw * RBC), x: g.bx, y: g.bot + 6, al: 'f2', pre: rainbowArc(g) }),
    /* 身邊：飄在頭旁邊（右邊放不下就放左邊） */
    balloon: g => side(g, Math.max(34, g.hw * .45), .1), butterfly: g => side(g, Math.max(34, g.hw * .42), .15), starkid: g => side(g, Math.max(32, g.hw * .42), .2), rocketm: g => side(g, Math.max(28, g.hw * .36), .15), moon: g => side(g, Math.max(32, g.hw * .42), .1)
  };
  function side(g, w, f) { let x = g.bx1 + w * .15; if (x + w / 2 > 198) x = g.bx0 - w * .15; if (x - w / 2 < 2) x = 198 - w / 2; return { w, x, y: g.my - (g.my - g.ty) * (1 - f), al: 'c', cls: 'pflt' }; }
  const PH = {
    grass: [.36, '<ellipse cx="50" cy="18" rx="50" ry="17" fill="#8ce99a"/><ellipse cx="50" cy="16" rx="44" ry="13" fill="#b2f2bb"/>' + [[12, 14, '#ff8fab'], [28, 24, '#ffd43b'], [72, 24, '#fff'], [88, 13, '#b197fc'], [50, 30, '#ff8787']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/><circle cx="${x}" cy="${y}" r="1.6" fill="#fcc419"/>`).join('')],
    petal: [.36, '<ellipse cx="50" cy="18" rx="48" ry="15" fill="none" stroke="#ffc9de" stroke-width="6"/>' + [...Array(12)].map((_, i) => { const a = i / 12 * 6.283; return `<ellipse cx="${(50 + 46 * Math.cos(a)).toFixed(1)}" cy="${(18 + 15 * Math.sin(a)).toFixed(1)}" rx="5" ry="3.5" fill="${i % 2 ? '#ff8fab' : '#fff0f6'}" transform="rotate(${(i * 30)} ${(50 + 46 * Math.cos(a)).toFixed(1)} ${(18 + 15 * Math.sin(a)).toFixed(1)})"/>`; }).join('')],
    cloud: [.42, '<g fill="#fff" stroke="#dbe4ff" stroke-width="2"><ellipse cx="50" cy="28" rx="48" ry="13"/><circle cx="24" cy="20" r="13"/><circle cx="46" cy="14" r="15"/><circle cx="72" cy="19" r="13"/></g><ellipse cx="50" cy="30" rx="40" ry="6" fill="#edf2ff"/>'],
    heartp: [.36, '<ellipse cx="50" cy="18" rx="48" ry="15" fill="#ffdeeb" opacity=".7"/><ellipse cx="50" cy="18" rx="48" ry="15" fill="none" stroke="#f06595" stroke-width="2.5"/>' + [[14, 10], [50, 3], [86, 10], [30, 30], [70, 30]].map(([x, y]) => `<path d="M${x} ${y + 6} l-5 -5 a3 3 0 0 1 5 -3 a3 3 0 0 1 5 3z" fill="#f06595"/>`).join('')],
    starring: [.36, '<ellipse cx="50" cy="18" rx="48" ry="15" fill="#fff3bf" opacity=".75"/><ellipse cx="50" cy="18" rx="48" ry="15" fill="none" stroke="#fcc419" stroke-width="3"/>' + [[10, 14], [30, 4], [50, 2], [70, 4], [90, 14], [50, 33]].map(([x, y]) => `<path d="${starPath(x, y, 5.5, 2.4)}" fill="#ffd43b" stroke="#f08c00" stroke-width="1"/>`).join('')],
    rainbowc: [.5, '<g fill="none" stroke-width="5" stroke-linecap="round">' + ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'].map((c, i) => `<path d="M${8 + i * 4} 34 Q50 ${-6 + i * 5} ${92 - i * 4} 34" stroke="${c}"/>`).join('') + '</g><g fill="#fff" stroke="#dbe4ff" stroke-width="2"><ellipse cx="50" cy="40" rx="48" ry="10"/><circle cx="16" cy="34" r="10"/><circle cx="84" cy="34" r="10"/></g>'],
    butterfly: [.8, '<g stroke="#5f3dc4" stroke-width="2"><path d="M50 40 Q20 0 8 22 Q4 44 50 44Z" fill="#b197fc"/><path d="M50 40 Q80 0 92 22 Q96 44 50 44Z" fill="#74c0fc"/><path d="M50 46 Q26 74 16 60 Q14 48 50 46Z" fill="#ffa8c5"/><path d="M50 46 Q74 74 84 60 Q86 48 50 46Z" fill="#ffd43b"/></g><rect x="47" y="30" width="6" height="34" rx="3" fill="#5f3dc4"/><path d="M50 30 Q42 16 36 14 M50 30 Q58 16 64 14" stroke="#5f3dc4" stroke-width="2" fill="none"/>'],
    starkid: [1, `<path d="${starPath(50, 52, 46, 21)}" fill="#ffe066" stroke="#f59f00" stroke-width="3" stroke-linejoin="round"/><circle cx="40" cy="52" r="4" fill="#2b2b3a"/><circle cx="60" cy="52" r="4" fill="#2b2b3a"/><path d="M42 62 Q50 70 58 62" stroke="#2b2b3a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="33" cy="60" r="4" fill="#ff8fab" opacity=".6"/><circle cx="67" cy="60" r="4" fill="#ff8fab" opacity=".6"/>`],
    rocketm: [1.2, '<g transform="rotate(25 50 60)"><path d="M50 6 Q72 30 70 76 H30 Q28 30 50 6Z" fill="#f1f3f5" stroke="#868e96" stroke-width="3"/><circle cx="50" cy="44" r="10" fill="#4dabf7" stroke="#1c7ed6" stroke-width="3"/><path d="M30 60 L16 84 L32 78Z M70 60 L84 84 L68 78Z" fill="#ff6b6b" stroke="#c92a2a" stroke-width="2"/><path d="M38 78 Q50 118 62 78Z" fill="#ffd43b" stroke="#fd7e14" stroke-width="2"/></g>'],
    moon: [1, '<path d="M64 8 A44 44 0 1 0 92 70 A36 36 0 1 1 64 8Z" fill="#ffe066" stroke="#f59f00" stroke-width="3"/><circle cx="40" cy="50" r="4" fill="#2b2b3a"/><path d="M34 64 Q42 70 50 64" stroke="#2b2b3a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="58" r="4" fill="#ff8fab" opacity=".6"/>']
  };
  const F1 = v => v.toFixed(1);
  /* ── 每隻寵物、每個型態的配件微調 ──
     配件不用每隻都放同一個位置：找適合那隻寵物的地方、大小、角度（例如蝴蝶結改綁在耳朵上）。
     ADJ['種類-型態'] 或 ADJ['種類']（三個型態都適用）＝ { 配件id 或 部位(h 帽子/g 眼鏡/k 腳下/b 身邊): 設定 }
       [往右, 往下, 放大倍數, 多轉幾度, 左右翻面]  → 從原本算好的位置微調（200×200 座標，翻面寫 1）
       { x, y, w, r, f }                            → 直接指定：中心點 x、y，寬 w，轉 r 度，f:1 翻面 */
  const HATS = ['cap', 'party', 'beret', 'tophat', 'magic', 'chef', 'crown', 'grad'];
  const allHats = v => Object.fromEntries(HATS.map(id => [id, v]));   // 每一種帽子都套同一個微調
  const ADJ = {
    /* 2026-11-07 依老師、美術檢查報告調整：
       ・蝴蝶結／小花：避開頭上原本的花、冰晶、頭巾、頭飾，也不要靠近眼睛；改綁在耳朵、頭側、菇傘邊或身體外緣
       ・光環：有天線、水花、冰晶、小香菇等頭飾的，抬到頭飾最高點上方，留一點空隙
       ・身邊小夥伴（b）：{x,y} 只換位置、大小不變，避開尾巴、畫筆、燈籠、尾端星星、寶石
       ・彩虹馬的帽子：往後腦斜戴、縮小一點，讓獨角露出來 */
    'blob-0': {bow: {x: 98, y: 72, w: 30}, flower: {x: 98, y: 72, w: 39, r: -15}},   // 水滴尖尖的頂端
    'blob-2': {bow: {x: 157, y: 90, w: 28, r: 25}, flower: {x: 161, y: 84, w: 34, r: 10}, halo: [0, -18]},   // 泡泡冠 → 身體右上外緣
    'bunny-1': {bow: {x: 76, y: 55, w: 28, r: -20, f: 1}, flower: {x: 76, y: 55, w: 36, r: -35, f: 1}},   // 頭上有花 → 左耳
    'bunny-2': {bow: {x: 122, y: 52, w: 26, r: 25}, flower: {x: 122, y: 52, w: 34, r: 10}},   // 花冠 → 右耳
    'cat-0': {bow: [6, 0], flower: [6, 0]},
    'cat-2': {bow: [10, -4], flower: [10, -4], b: {x: 172, y: 24}, balloon: {x: 174, y: 20}, starkid: {x: 16, y: 128}},   // 避開額頭的月亮；小夥伴在尾巴星星上方（星星精靈放左側，免得兩顆星擠在一起）
    'dragon-2': {bow: {x: 121, y: 84, w: 20, r: 20}, flower: {x: 121, y: 84, w: 26, r: 5}},   // 頭側、角的下方
    'fox-2': {b: {x: 74, y: 20}},   // 右邊都是燈籠、左邊是耳朵 → 兩耳中間上方
    'hedgehog-1': {bow: {x: 122, y: 106, w: 26, r: 20}, flower: {x: 122, y: 106, w: 34, r: 5}, halo: [0, -22]},   // 頭上有楓葉
    'hedgehog-2': {halo: [0, -24]},   // 刺
    'bear-1': {halo: [0, -12]}, 'bear-2': {halo: [0, -14]},   // 頭上的葉子
    'lion-2': {bow: [18, 22, 1, 10], flower: [18, 22, 1, 10]},   // 頭飾 → 鬃毛側邊
    'mushroom-1': {bow: {x: 150, y: 90, w: 24, r: 25}, flower: {x: 148, y: 88, w: 30, r: 10}, halo: [0, -26]},   // 菇傘右側邊緣
    'mushroom-2': {bow: {x: 150, y: 80, w: 24, r: 20}, flower: {x: 150, y: 78, w: 30, r: 5}, halo: [0, -22]},
    'octopus-1': {b: {x: 36, y: 62}},   // 右邊有畫筆
    'octopus-2': {b: {x: 72, y: 22}},   // 兩邊是調色盤、畫筆、泡泡
    'otter-0': {bow: [0, 6], flower: [0, 6]},
    'otter-1': {halo: [0, -8]}, 'otter-2': {halo: [0, -10]},   // 浪花頭髮
    'panda-1': {bow: {x: 150, y: 36, w: 26, r: 20}, flower: {x: 150, y: 36, w: 34, r: 5}},   // 頭巾 → 右耳
    'panda-2': {bow: {x: 126, y: 36, w: 26, r: 20}, flower: {x: 126, y: 36, w: 34, r: 5}},
    'penguin-1': {bow: [8, 14, 1, 10], flower: [16, 4, 1, 15]},   // 避開雪花、右眼
    'penguin-2': {bow: [18, 10, .9, 15], flower: [24, 2, .9, 20], halo: [0, -20]},   // 冰晶冠
    'robot-0': {halo: [0, -23]}, 'robot-1': {halo: [0, -21]}, 'robot-2': {halo: [0, -8]},   // 天線、齒輪
    'turtle-1': {bow: [0, 9], flower: [0, 9]},
    'turtle-2': {...allHats([5, 4, .95, 7]), b: {x: 181, y: 120}},   // 上面有浮空寶石；2026-11-26 帽子原本跟著頭歪得太多、偏左浮起來 → 往右、往下戴進去，轉正一點
    'whale-0': {halo: [0, -28], b: {x: 140, y: 88}},   // 噴水的星星；小夥伴離開尾巴
    'whale-1': {halo: [-16, -22], b: {x: 166, y: 70}},
    'whale-2': {halo: [0, -24], b: {x: 34, y: 62}},   // 自己就有一圈光環
  };
  const adjOf = (sp, st, id) => { const o = ADJ[sp + '-' + st] || {}, a = ADJ[sp] || {}, k = ITEMS[id] && ITEMS[id].k; return o[id] || a[id] || o[k] || a[k] || null; };
  function wrapAdj(svg, cx, cy, A, k) {
    if (!A) return svg;
    if (!Array.isArray(A)) return `<g transform="translate(${F1(A.x - cx)} ${F1(A.y - cy)})">${svg}</g>`;   // 只換位置
    /* 學生自己調整的（陣列）：標上 data-ajk、data-pv，調整視窗拖曳時只改這一層的 transform，不重畫整隻寵物（iPad 重畫圖片會閃） */
    return `<g${k ? ` data-ajk="${k}" data-pv="${F1(cx)} ${F1(cy)}"` : ''} transform="${ajT(cx, cy, A)}">${svg}</g>`;
  }
  function ajT(cx, cy, A) {
    const [dx = 0, dy = 0, s = 1, r = 0, f = 0] = A;
    return `translate(${F1(cx + dx)} ${F1(cy + dy)}) rotate(${F1(r)}) scale(${f ? -s : s} ${s}) translate(${F1(-cx)} ${F1(-cy)})`;
  }
  /* 彩虹雲：原圖的彩虹在雲中間，寵物一站上去就被身體擋住，看起來跟普通雲朵一樣。
     把原圖的彩虹那一塊（360×188 裡 x 96～268、y 4～64）裁出來，放大拉高成一道拱，兩腳落在身體兩側的雲上 */
  /* 潛水鏡（256×181）：鼻罩從下框往上突進窗口、又往下垂（約 x 62～172、y 96～181），會蓋住嘴巴。
     把這塊挖掉，補一條細的藍色下框貼在眼睛正下方，嘴巴、鳥喙就露出來了（暫時版，之後換 GPT 重畫的寵物專用潛水鏡） */
  let gogN = 0;
  function gogBody(x, y, w, h) {
    const cid = 'gog' + (++gogN);
    return `<svg x="${F1(x)}" y="${F1(y)}" width="${F1(w)}" height="${F1(h)}" viewBox="0 0 256 181" preserveAspectRatio="none" overflow="visible">`
      + `<clipPath id="${cid}"><path clip-rule="evenodd" d="M-20 -20H280V200H-20Z M58 126 L68 126 Q76 111 96 108 Q128 92 160 108 Q168 114 170 126 L171 126 L171 200 L58 200 Z"/></clipPath>`
      + `<image href="${IMG}acc-goggle.webp" width="256" height="181" clip-path="url(#${cid})"/>`
      + `<path d="M54 131 Q113 125 176 131" fill="none" stroke="#1d5fae" stroke-width="10" stroke-linecap="round"/>`
      + `<path d="M55 130 Q113 124 175 130" fill="none" stroke="#3d91e3" stroke-width="7" stroke-linecap="round"/>`
      + `<path d="M60 127 Q113 121.5 170 127" fill="none" stroke="#c9e5fb" stroke-width="2" stroke-linecap="round" opacity=".9"/>`
      + `</svg>`;
  }
  /* 潛水鏡（2026-11 換成寵物專用的三款，沒有鼻罩）：round 圓臉、wide 寬臉、beak 鳥喙。同一個商品，依寵物和型態換款。
     GOG＝兩個透明鏡片的中心（512×512 原圖座標）、鏡片的半高。對位：兩個鏡片中心的中點對到兩眼中點，
     鏡片中心距＝兩眼距離（眼睛比鏡片大時再放大，讓眼睛整個在鏡片裡），跟著頭歪 */
  const GOG = { round: [150.4, 256.1, 360.3, 256.0, 55.5], wide: [146.1, 256.9, 364.7, 256.9, 37.5], beak: [133.9, 259.2, 375.4, 259.2, 43] };
  /* 每一隻、每個型態都看過試戴圖選的款式：大多數用寬臉款（鏡框比較細，不會蓋住整張臉），鳥類用鳥喙款，臉圓、眼睛大的用圓臉款 */
  const GOGT = { griffin:['beak','beak','beak','beak'], chick: ['beak', 'beak', 'beak'], penguin: ['beak', 'beak', 'beak'], blob: ['round', 'round', 'round'], octopus: ['round', 'round', 'round'] };
  const GOGA = {};   // 個別微調 '寵物-型態': [往右, 往下, 放大倍數]（200×200 座標）
  const gogType = (sp, st) => (GOGT[sp] && (GOGT[sp][st] || GOGT[sp][2])) || 'wide';
  function gogNew(g, sp, st) {
    const t = gogType(sp, st), G = GOG[t], cx = (G[0] + G[2]) / 2, cy = (G[1] + G[3]) / 2, [dx, dy, k] = GOGA[sp + '-' + st] || [0, 0, 1];
    const s = Math.max(g.d / (G[2] - G[0]) * 1.06, g.es * .62 / GOG.round[4]) * k, S = 512 * s;   // 鏡片中心距跟眼距一樣；眼睛特別大時才放大（三款都用圓款的鏡片高度算，換款不會忽大忽小）
    return `<g transform="translate(${F1(g.mx + dx)} ${F1(g.my + dy)}) rotate(${F1(g.a)})"><image href="${IMG}acc-goggle-${t}.webp" x="${F1(-cx * s)}" y="${F1(-cy * s)}" width="${F1(S)}" height="${F1(S)}"/></g>`;
  }
  /* 新眼鏡：兩個鏡片中心的中點對到兩眼中點，鏡片中心距＝兩眼距離（眼睛特別大時放大到眼睛裝得進鏡片），跟著頭歪 */
  function glassNew(id, g, sp, st) {
    const t = gogType(sp, st), M = VM[id + '-' + t], cx = (M[2] + M[4]) / 2, cy = (M[3] + M[5]) / 2, [dx, dy, k] = GOGA[sp + '-' + st] || [0, 0, 1];
    const s = Math.max(g.d / (M[4] - M[2]), g.es * .62 / M[6]) * k;
    return `<g transform="translate(${F1(g.mx + dx)} ${F1(g.my + dy)}) rotate(${F1(g.a)})"><image href="${IMG}acc-${id}-${t}.webp" x="${F1(-cx * s)}" y="${F1(-cy * s)}" width="${F1(M[0] * s)}" height="${F1(M[1] * s)}"/></g>`;
  }
  let rbwN = 0; const RBC = 1.3;   // 彩虹雲的雲底寬＝身體寬 × 1.3
  function rainbowArc(g) {
    const cw = Math.min(196, g.bw * RBC), ch = cw * .522, top = Math.min(g.bot + 6 - ch * .72, 199 - ch), land = top + ch * .42;   // 雲圖的上緣、彩虹兩腳落在雲上的高度
    const R = Math.min(198, g.bw * 1.62), arcH = R * (46 / 172) * 1.55, x0 = g.bx - R / 2, y0 = land - arcH;
    const puff = (cx, cy, r) => `<g fill="#fff" stroke="#c9d2ee" stroke-width="1.3"><circle cx="${F1(cx - r * .55)}" cy="${F1(cy + r * .1)}" r="${F1(r * .62)}"/><circle cx="${F1(cx + r * .55)}" cy="${F1(cy + r * .12)}" r="${F1(r * .58)}"/><circle cx="${F1(cx)}" cy="${F1(cy - r * .18)}" r="${F1(r * .72)}"/></g><ellipse cx="${F1(cx)}" cy="${F1(cy + r * .38)}" rx="${F1(r * 1.05)}" ry="${F1(r * .32)}" fill="#fff"/>`;
    const pr = R * .085, feet = puff(x0 + R * 16 / 172, y0 + arcH, pr) + puff(x0 + R * 156 / 172, y0 + arcH, pr);   // 彩虹兩腳踩的小雲（原圖也是這樣設計）
    /* 只留彩色那一圈：外圈、內圈都是半個橢圓（量過：彩虹帶頂端 y6、內緣 y49，左右腳在 x98、x265），拱門裡面的雲不要 */
    const cid = 'rbw' + (++rbwN);
    return `<svg x="${F1(x0)}" y="${F1(y0)}" width="${F1(R)}" height="${F1(arcH)}" viewBox="96 4 172 46" preserveAspectRatio="none" overflow="hidden"><clipPath id="${cid}"><path clip-rule="evenodd" d="M95 66 A87 61 0 0 1 269 66 Z M126 66 A56 17 0 0 1 238 66 Z"/></clipPath><image href="${IMG}acc-rainbowc.webp" width="360" height="188" clip-path="url(#${cid})"/></svg>` + feet;
  }
  function absAcc(id, A) {
    const w = A.w, h = w * (AR[id] || 1), fl = ITEMS[id] && ITEMS[id].k === 'b' ? ' class="pflt"' : '';
    return `<g${fl}><g transform="translate(${F1(A.x)} ${F1(A.y)}) rotate(${F1(A.r || 0)}) scale(${A.f ? -1 : 1} 1)"><image href="${IMG}acc-${id}.webp" x="${F1(-w / 2)}" y="${F1(-h / 2)}" width="${F1(w)}" height="${F1(h)}"/></g></g>`;
  }
  /* 眼鏡：左半邊對左眼、右半邊對右眼；兩眼距離比鏡框寬時，中間補一段鼻樑 */
  function glassPair(id, g) {
    const W = 256, H = W * AR[id], rho = g.es * .92, s = Math.max(rho / (.21 * W), g.d / (.47 * W) * .78);
    const L = [g.mx - g.ex * g.d / 2, g.my - g.ey * g.d / 2], Rr = [g.mx + g.ex * g.d / 2, g.my + g.ey * g.d / 2], src = `${IMG}acc-${id}.webp`;
    const half = (c, k) => `<g transform="translate(${F1(c[0])} ${F1(c[1])}) rotate(${F1(g.a)})"><svg x="${F1((k ? -.235 : -.265) * W * s)}" y="${F1(-H * s / 2)}" width="${F1(W / 2 * s)}" height="${F1(H * s)}" viewBox="${k ? W / 2 : 0} 0 ${W / 2} ${F1(H)}" preserveAspectRatio="none"><image href="${src}" width="${W}" height="${F1(H)}"/></svg></g>`;
    const gap = g.d - .47 * W * s, br = gap > 0 ? `<g transform="translate(${F1(g.mx)} ${F1(g.my)}) rotate(${F1(g.a)})"><rect x="${F1(-gap / 2 - 2)}" y="${F1(-H * s * .2)}" width="${F1(gap + 4)}" height="${F1(Math.max(2, W * s * .045))}" rx="1.5" fill="${GL[id]}"/></g>` : '';
    return `<g>${br}${half(L, 0)}${half(Rr, 1)}</g>`;
  }
  /* 帽子、頭上的東西：照手動量的頭頂點 */
  const HALO_UP = { unicorn: 14 };   // 光環要再往上幾格（頭上有長角的）
  function headAcc(id, g, ht) {
    const [hx, hy, hw] = ht, ux = g.ey, uy = -g.ex, rot = g.a, AR1 = AR[id] || 1;
    const at = (w, x, y, al, r) => { g.pv = [x, y]; const h = w * AR1, yy = al === 'b' ? y - h : y - h / 2, rr = r ? ` transform="rotate(${F1(r)} ${F1(x)} ${F1(y)})"` : '';
      return `<g><g${rr}><image href="${IMG}acc-${id}.webp" x="${F1(x - w / 2)}" y="${F1(yy)}" width="${F1(w)}" height="${F1(h)}"/></g></g>`; };
    const b0 = (ITEMS[id] && ITEMS[id].base) || id, v = hgOf(g.sp, g.st);
    if (VM[id + '-a'] && (HK[b0] || b0 === 'helmet')) {   // 新的三款帽子
      const M = VM[id + '-' + v], MA = VM[id + '-a'], ex = g.ex, ey = g.ey;
      const place = (px, py, u, r2 = 0) => { g.pv = [px, py]; const w = M[0] * u, h = M[1] * u;
        return `<g><g transform="translate(${F1(px)} ${F1(py)}) rotate(${F1(rot + r2)})"><image href="${IMG}acc-${id}-${v}.webp" x="${F1(-M[2] * w)}" y="${F1(-M[3] * h)}" width="${F1(w)}" height="${F1(h)}"/></g></g>`; };
      if (b0 === 'helmet') { const u = hw * 1.42 / MA[0], cx = (hx + g.mx) / 2 + (g.mx - hx) * .35, cy = (hy + g.my) / 2 + (g.my - hy) * .35; return place(cx, cy, u); }
      // 貓熊進化後頭巾貼近格子頂端，縮小派對帽，保留帽尖的絨球。
      const fit = id === 'nyhat' && g.sp === 'panda' && g.st > 0 ? .68 : 1;
      const [k, sink] = HK[b0], u0 = hw * k * fit / MA[0];
      if (v !== 'c') { const u = u0 * (v === 'b' ? B_K : 1), hA = MA[1] * u; return place(hx - ux * hA * sink, hy - uy * hA * sink, u); }
      /* 斜戴：小一點（C_K）；接觸點沿著頭頂的圓往右轉 C_ANG 度（頭半徑＝頭寬一半），帽子再多轉一點貼著頭（圖本身已經斜 M[4] 度），沿著帽子斜的方向戴進去 */
      const u = u0 * C_K, hA = MA[1] * u, t = C_ANG * Math.PI / 180, R = hw / 2, sx = Math.sin(t), cy0 = Math.cos(t), dr = R * sx, dd = R * (1 - cy0);
      const px = hx + ex * dr - ux * dd - (ex * sx + ux * cy0) * hA * sink, py = hy + ey * dr - uy * dd - (ey * sx + uy * cy0) * hA * sink;
      return place(px, py, u, (C_ANG - M[4]) * .6);
    }
    if (HK[id]) { const [k, sink] = HK[id], w = hw * k, h = w * AR1; return at(w, hx - ux * h * sink, hy - uy * h * sink, 'b', rot); }
    if (id === 'halo') { const w = hw * .66, up = w * .42 + (HALO_UP[g.sp] || 0); return at(w, hx + ux * up, hy + uy * up, 'c', rot); }
    if (id === 'helmet') { const w = hw * 1.42, cx = (hx + g.mx) / 2 + (g.mx - hx) * .35, cy = (hy + g.my) / 2 + (g.my - hy) * .35; return at(w, cx, cy, 'c', rot); }
    /* 蝴蝶結、小花：別在頭的右上側（往下貼著頭，不要浮在空中）；個別寵物再用 ADJ 換到耳朵等地方 */
    if (id === 'bow' || id === 'flower') { const w = hw * (id === 'bow' ? .5 : .62), x = hx + g.ex * hw * .32 - ux * hw * .1, y = hy + g.ey * hw * .32 - uy * hw * .1; return at(w, x, y, 'c', rot + (id === 'bow' ? 15 : 0)); }
    return '';
  }
  /* 學生自己調整的位置、大小、角度、翻轉（U＝[dx, dy, 大小, 角度, 翻轉]），以配件原本的中心點為準，疊在上面的 ADJ 之後 */
  const pvAfter = (pv, A) => !A ? pv : Array.isArray(A) ? [pv[0] + (A[0] || 0), pv[1] + (A[1] || 0)] : [A.x, A.y];
  function accImg(id, q, ht, sp, st, U) {
    if (U) { const r = accImg(id, q, ht, sp, st); return wrapAdj(r, accImg.pv[0], accImg.pv[1], U, ITEMS[id] && ITEMS[id].k); }
    if (ITEMS[id] && ITEMS[id].base && !VM[id + '-a']) { const B = ITEMS[id].base; return accImg(B, q, ht, sp, st).split(`acc-${B}.webp`).join(`acc-${id}.webp`); }
    if (ITEMS[id] && ITEMS[id].base) { const A = adjOf(sp, st, ITEMS[id].base); if (A && !Array.isArray(A) && A.w) { accImg.pv = [A.x, A.y]; return absAcc(id, A); } const out = accImg0(id, q, ht, sp, st); accImg.pv = pvAfter(out.g.pv, A); return wrapAdj(out.s, out.g.pv[0], out.g.pv[1], A); }   // 限定帽有自己的三款圖：位置照原本那頂帽子
    const A = adjOf(sp, st, id); if (A && !Array.isArray(A) && A.w) { accImg.pv = [A.x, A.y]; return absAcc(id, A); }
    const out = accImg0(id, q, ht, sp, st), g = out.g;
    accImg.pv = pvAfter(g.pv, A);
    return wrapAdj(out.s, g.pv[0], g.pv[1], A);
  }
  accImg.pv = [100, 100];
  /* 學生的調整：檢查數字、限制範圍（不能大到蓋住整隻、移到畫面外） */
  const AJ_LIM = { d: 60, s0: .5, s1: 1.8, r: 45 };
  function ajClean(U) {
    if (!Array.isArray(U)) return null; const n = (v, d) => Number.isFinite(+v) ? +v : d, c = (v, a, b) => Math.min(b, Math.max(a, v));
    const r = [c(n(U[0], 0), -AJ_LIM.d, AJ_LIM.d), c(n(U[1], 0), -AJ_LIM.d, AJ_LIM.d), c(n(U[2], 1), AJ_LIM.s0, AJ_LIM.s1), c(n(U[3], 0), -AJ_LIM.r, AJ_LIM.r), U[4] ? 1 : 0, [1, 2, 3].includes(+U[5]) ? +U[5] : 0].map((v, i) => i < 4 ? Math.round(v * 100) / 100 : v);
    return r[0] || r[1] || r[2] !== 1 || r[3] || r[4] || r[5] ? r : null;   // 第 6 格是圖層：0 預設、1 寵物後面、2 寵物前面、3 最上面
  }
  /* 這次要畫的那一隻、那個階段的調整：自己的寵物看 o.ajm（每個「種類-階段」各記一份），同學的寵物看公開的 o.aj */
  const ajOf = (o, sp, st) => { const A = o.ajm ? o.ajm[sp + '-' + st] : o.aj; return A && typeof A === 'object' ? A : null; };
  function accImg0(id, q, ht, sp, st) {
    const f = AP[id] || AP[ITEMS[id] && ITEMS[id].base]; if (!f) return { s: '', g: { pv: [100, 100] } };
    const a = q[3] * Math.PI / 180, g = { sp, st: st | 0, mx: q[0], my: q[1], d: q[2], a: q[3], es: q[4], tx: q[5], ty: q[6], hw: q[7], chin: q[8], bot: q[9], bx0: q[10], bx1: q[11], ex: Math.cos(a), ey: Math.sin(a) };
    if (id === 'goggle') { g.pv = [g.mx, g.my]; return { s: gogNew(g, sp, st | 0), g }; }   // 潛水鏡：寵物專用三款
    if (GL[id] && VM[id + '-wide']) { g.pv = [g.mx, g.my]; return { s: glassNew(id, g, sp, st | 0), g }; }   // 新的三款眼鏡
    if (GL[id]) { g.pv = [g.mx, g.my]; return { s: glassPair(id, g), g }; }
    if (ht) { const P = headAcc(id, g, ht); if (P) return { s: P, g }; }
    g.tl = Math.hypot(g.tx - g.mx, g.ty - g.my); g.ux = (g.tx - g.mx) / (g.tl || 1); g.uy = (g.ty - g.my) / (g.tl || 1);
    g.bx = (g.bx0 + g.bx1) / 2; g.bw = Math.min(150, Math.max(g.hw * 1.1, g.bx1 - g.bx0));
    const P = f(g), w = P.w, ph = !AR[id] && PH[id], h = w * (ph ? PH[id][0] : AR[id] || 1);
    let y = P.al === 'b' ? P.y - h : P.al === 'f' ? Math.min(P.y - h * .62, 199 - h) : P.al === 'f2' ? Math.min(P.y - h * .72, 199 - h) : P.y - h / 2;
    const x = P.x - w / 2, rot = P.r ? ` transform="rotate(${P.r.toFixed(1)} ${P.x.toFixed(1)} ${(P.al === 'b' ? P.y : P.y).toFixed(1)})"` : '';
    if (id === 'goggle') {   // 潛水鏡：裁掉中間的鼻罩（會蓋住嘴巴、鳥喙），補一條細下框
      const gb = gogBody(x, y, w, h);
      g.pv = [P.x, P.y]; return { s: `<g${rot}>${gb}</g>`, g };
    }
    const body = ph ? `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(w / 100).toFixed(3)})">${PH[id][1]}</g>` : `<image href="${IMG}acc-${id}.webp" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
    g.pv = [P.x, P.y];
    return { s: (P.pre || '') + `<g${P.cls ? ` class="${P.cls}"` : ''}><g${rot}>${body}</g></g>`, g };
  }



  /* ───────── 配件：k 部位（h 帽子、g 眼鏡、k 脖子、b 背後），lv 最高等級要到幾級才能買，p 價錢 ───────── */
  const ITEMS = {
    bow: { k: 'h', n: '蝴蝶結', lv: 1, p: 20 }, flower: { k: 'h', n: '小花', lv: 2, p: 30 }, cap: { k: 'h', n: '棒球帽', lv: 3, p: 45 }, party: { k: 'h', n: '派對帽', lv: 4, p: 55 },
    beret: { k: 'h', n: '畫家帽', lv: 5, p: 65 }, tophat: { k: 'h', n: '紳士帽', lv: 8, p: 120 }, magic: { k: 'h', n: '魔法師帽', lv: 11, p: 180 }, chef: { k: 'h', n: '廚師帽', lv: 14, p: 240 },
    crown: { k: 'h', n: '皇冠', lv: 18, p: 400 }, helmet: { k: 'h', n: '太空頭盔', lv: 22, p: 550 }, halo: { k: 'h', n: '天使光環', lv: 25, p: 700 }, grad: { k: 'h', n: '學士帽', lv: 30, p: 1000 },
    round: { k: 'g', n: '圓眼鏡', lv: 2, p: 30 }, heart: { k: 'g', n: '愛心眼鏡', lv: 4, p: 50 }, sun: { k: 'g', n: '墨鏡', lv: 6, p: 80 }, star: { k: 'g', n: '星星眼鏡', lv: 9, p: 150 }, goggle: { k: 'g', n: '潛水鏡', lv: 16, p: 300 },
    grass: { k: 'k', n: '小花草地', lv: 1, p: 20 }, petal: { k: 'k', n: '花瓣圈', lv: 3, p: 40 }, cloud: { k: 'k', n: '軟軟雲朵', lv: 5, p: 60 }, heartp: { k: 'k', n: '愛心光圈', lv: 10, p: 170 },
    starring: { k: 'k', n: '星星光圈', lv: 17, p: 350 }, rainbowc: { k: 'k', n: '彩虹雲', lv: 24, p: 650 },
    balloon: { k: 'b', n: '彩色氣球', lv: 8, p: 130 }, butterfly: { k: 'b', n: '小蝴蝶', lv: 12, p: 210 }, starkid: { k: 'b', n: '小星星精靈', lv: 15, p: 300 }, rocketm: { k: 'b', n: '迷你火箭', lv: 20, p: 500 }, moon: { k: 'b', n: '月亮小夥伴', lv: 27, p: 800 }
  };
  /* 限定配件：今日願望一週集滿 5 顆愛心才拿得到，商店不賣。圖是 img/pet/acc-代號.webp；戴的位置和 base 那個配件一樣 */
  const LIM = [['lbow', 'bow', '薄荷蝴蝶結'], ['lflower', 'flower', '海風小花'], ['lcap', 'cap', '莓果棒球帽'], ['lparty', 'party', '藍天派對帽'], ['lberet', 'beret', '森林畫家帽'], ['ltophat', 'tophat', '星夜紳士帽'], ['lcrown', 'crown', '海洋皇冠']];
  LIM.forEach(([id, base, n]) => { ITEMS[id] = { k: 'h', n, lv: 1, p: 0, lim: 1, base }; AR[id] = AR[base]; });
  Object.assign(ITEMS,{nyhat:{k:'h',n:'派對小帽',lv:1,p:0,lim:1,xmas:1,base:'cap'},xmashat:{k:'h',n:'聖誕帽',lv:1,p:0,lim:1,xmas:1,base:'cap'},antler:{k:'h',n:'麋鹿角',lv:1,p:0,lim:1,xmas:1,base:'cap'},snowpal:{k:'b',n:'雪人小夥伴',lv:1,p:0,lim:1,xmas:1},giftpile:{k:'k',n:'禮物堆',lv:1,p:0,lim:1,xmas:1}});
  for(const id of ['nyhat','xmashat','antler']){for(const v of ['a','b','c'])VM[id+'-'+v]=VM['cap-'+v].slice();AR[id]=AR.cap}
  AR.snowpal=247/256;AR.giftpile=135/256;
  AP.snowpal=g=>({w:Math.max(40,Math.min(57,g.bw*.41)),x:Math.min(171,Math.max(28,g.bx1+18)),y:Math.max(155,Math.min(174,g.bot-10)),al:"c",r:0});
  AP.giftpile=g=>({w:Math.max(48,Math.min(68,g.bw*.49)),x:Math.max(29,Math.min(172,g.bx0-4)),y:Math.min(190,g.bot+3),al:"b",r:0});
  const SLOTS = [['h', '👒 帽子'], ['g', '👓 眼鏡'], ['k', '✨ 腳下'], ['b', '🎈 身邊']];
  /* 舊版的脖子、背後配件（每隻寵物姿勢不同，戴起來不自然，已經拿掉）：買過的退錢 */
  const OLD_ITEMS = { bowtie: 20, bell: 35, scarf: 50, medal: 100, lei: 220, rainbow: 320, wings: 160, cape: 200, rocket: 280, swings: 400 };
  /* 異色：在原本的樣子上套一層色調（每隻寵物各自買，等級看這隻寵物） */
  const XS = [
    { n: '原色', f: '', lv: 1, p: 0, c: '#dee2e6' },
    { n: '晨曦', f: 'hue-rotate(-28deg) saturate(1.25)', lv: 10, p: 100, c: '#ff9f80' },
    { n: '薄荷', f: 'hue-rotate(80deg) saturate(1.05)', lv: 15, p: 200, c: '#63e6be' },
    { n: '夜空', f: 'hue-rotate(205deg) saturate(.95) brightness(.96)', lv: 20, p: 350, c: '#748ffc' },
    { n: '閃亮金', f: 'sepia(.6) saturate(2.2) hue-rotate(-12deg) brightness(1.08)', lv: 25, p: 500, c: '#fcc419' }
  ];
  const ROOMS = [{ id: 'home', n: '溫馨小房間', lv: 1, p: 0 }, { id: 'meadow', n: '草原', lv: 7, p: 150 }, { id: 'beach', n: '海邊', lv: 14, p: 300 }, { id: 'space', n: '星空', lv: 20, p: 500 }, { id: 'observatory', n: '星穹觀景室', lv: 25, p: 1400 }];
  /* ───────── 房間擺設：用金幣買，每個房間 5 個位置各放一件 ─────────
     p.fo = {代號:1} 買過的（每隻寵物共用）；p.fz = {房間:{位置:代號}}；p.fzu 最後擺的時間（兩台平板以最後擺的為準）
     圖：img/pet/代號.webp（512×512 正方形透明圖；放在地上的東西底部在圖的 93.75% 高）
     位置：x＝場景寬度的 %（手機會切掉房間圖的左右兩邊，所以用場景寬度，東西才不會被切掉）、y＝離底部多高、h＝多大（都是房間圖高度的 %） */
  const FZ_ROOM = {   // 名稱、x、y、h、價錢、i＝x 用房間圖的寬度（要對齊房間圖裡的東西，例如原本的床）
    home: { w: ['牆上', 77, 73, 17, 150, 'i'], m: ['地毯', 50, -3, 40, 200], l: ['左邊', 15, 2, 40, 300], r: ['右邊', 84, 2, 34, 300], b: ['寵物床', 88.5, 37, 46, 400, 'i'] },
    meadow: { s: ['天空', 78, 70, 24, 200, 'i'], m: ['地上中間', 50, -3, 40, 200], l: ['左邊', 15, 6, 42, 300], r: ['右邊', 85, 4, 34, 300], b: ['寵物床', 25, 36, 28, 400, 'i'] },
    beach: { s: ['天空', 70, 68, 22, 200, 'i'], m: ['地上中間', 50, -3, 40, 200], l: ['左邊', 15, 6, 44, 300], r: ['右邊', 85, 4, 32, 300], b: ['寵物床', 76, 32, 28, 400, 'i'] },
    space: { s: ['天空', 24, 66, 22, 200, 'i'], m: ['地上中間', 50, -3, 40, 200], l: ['左邊', 15, 6, 42, 300], r: ['右邊', 85, 4, 34, 300], b: ['寵物床', 76, 30, 30, 400, 'i'] }
  };
  FZ_ROOM.observatory = FZ_ROOM.space;
  const roomFits = (id, rid) => FU[id]?.[1] === (rid === 'observatory' ? 'space' : rid);
  const FZ_ORD = ['w', 's', 'm', 'b', 'l', 'r'];   // 畫的順序：牆上／天空 → 地毯 → 床 → 左右
  /* 代號: [名稱, 房間, 位置, 大小（倍數，沒寫＝1）] */
  const FU = {
    'fu-clock': ['木頭掛鐘', 'home', 'w'], 'fu-frame': ['肉球相框', 'home', 'w'], 'fu-lights': ['星星小燈串', 'home', 'w', 1.3], 'fu-shelf': ['壁掛層架', 'home', 'w', 1.2], 'fu-board': ['小黑板', 'home', 'w'],
    'fu-rug-berry': ['草莓地毯', 'home', 'm'], 'fu-rug-rainbow': ['彩虹地毯', 'home', 'm'], 'fu-rug-star': ['星空地毯', 'home', 'm'], 'fu-rug-cloud': ['雲朵地毯', 'home', 'm'],
    'fu-bookcase': ['小書櫃', 'home', 'l'], 'fu-tent': ['城堡帳篷', 'home', 'l', 1.1], 'fu-slide': ['溜滑梯', 'home', 'l'], 'fu-sofa': ['小沙發', 'home', 'l'], 'fu-piano': ['小鋼琴', 'home', 'l'],
    'fu-ball': ['彩色皮球', 'home', 'r', .7], 'fu-blocks': ['積木', 'home', 'r', .8], 'fu-train': ['玩具火車', 'home', 'r', .9], 'fu-plant': ['龜背芋盆栽', 'home', 'r', 1.15], 'fu-tank': ['小魚缸', 'home', 'r', .85], 'fu-teddy': ['小熊布偶', 'home', 'r', .85],
    'fu-bed-cloud': ['雲朵床', 'home', 'b'], 'fu-bed-pumpkin': ['南瓜床', 'home', 'b'], 'fu-bed-castle': ['城堡床', 'home', 'b'], 'fu-bed-hammock': ['星星吊床', 'home', 'b'],
    'fm-kite': ['風箏', 'meadow', 's'], 'fm-balloon': ['熱氣球', 'meadow', 's'], 'fm-picnic': ['野餐墊', 'meadow', 'm'], 'fm-flowermat': ['野花草墊', 'meadow', 'm'],
    'fm-tent': ['露營帳篷', 'meadow', 'l'], 'fm-stump': ['樹樁桌椅', 'meadow', 'l'], 'fm-basket': ['野花籃', 'meadow', 'r', .85], 'fm-mushseat': ['蘑菇椅', 'meadow', 'r'], 'fm-hammock': ['樹葉吊床', 'meadow', 'b'], 'fm-nest': ['稻草小窩', 'meadow', 'b'],
    'fb-gull': ['小海鷗', 'beach', 's'], 'fb-boat': ['小帆船', 'beach', 's', .8], 'fb-towel': ['海灘毛巾', 'beach', 'm'], 'fb-ring': ['游泳圈', 'beach', 'm', .8],
    'fb-umbrella': ['陽傘躺椅', 'beach', 'l', 1.1], 'fb-castle': ['沙堡', 'beach', 'l'], 'fb-bucket': ['水桶鏟子', 'beach', 'r', .8], 'fb-shells': ['貝殼堆', 'beach', 'r', .8], 'fb-shellbed': ['貝殼床', 'beach', 'b'], 'fb-float': ['西瓜浮床', 'beach', 'b'],
    'fs-meteor': ['流星燈串', 'space', 's', 1.3], 'fs-satellite': ['小衛星', 'space', 's'], 'fs-moonrug': ['月亮地毯', 'space', 'm'], 'fs-halo': ['星雲光環', 'space', 'm'],
    'fs-rocket': ['小火箭', 'space', 'l'], 'fs-scope': ['望遠鏡', 'space', 'l'], 'fs-planetlamp': ['星球夜燈', 'space', 'r', .85], 'fs-spaceplant': ['外星盆栽', 'space', 'r', .85], 'fs-moonbed': ['月亮床', 'space', 'b'], 'fs-pod': ['星空艙', 'space', 'b']
  };
  const fuPrice = id => FZ_ROOM[FU[id][1]][FU[id][2]][4];
  /* 房間裡擺好的東西（給 .pstage 用） */
  /* 2026-12-03 擺設也能調整：p.fa = {擺設代號: [左右位移%, 上下位移%, 大小倍數, 角度, 翻轉]}（位移是房間寬、高的百分比；往下為正），p.fau＝最後調整時間（兩台平板看誰比較新） */
  const FA_LIM = { d: 40, s0: .5, s1: 1.8, r: 45 };
  function faClean(U) {
    if (!Array.isArray(U)) return null; const n = (v, d) => Number.isFinite(+v) ? +v : d, c = (v, a, b) => Math.min(b, Math.max(a, v));
    const r = [c(n(U[0], 0), -FA_LIM.d, FA_LIM.d), c(n(U[1], 0), -FA_LIM.d, FA_LIM.d), c(n(U[2], 1), FA_LIM.s0, FA_LIM.s1), c(n(U[3], 0), -FA_LIM.r, FA_LIM.r), U[4] ? 1 : 0].map((v, i) => i < 4 ? Math.round(v * 100) / 100 : v);
    return r[0] || r[1] || r[2] !== 1 || r[3] || r[4] ? r : null;
  }
  function fuStyle(id, z, Z, U) {
    const [, x, y, h] = Z[z], k = FU[id][3] || 1, [dx = 0, dy = 0, s = 1, r = 0, f = 0] = U || [];
    const L = Z[z][5] === 'i' ? `calc(50% + ${x - 50} * var(--room-unit, 1%) + ${dx}%)` : `calc(${x}% + ${dx}%)`;   // 房間圖寬＝max(場景寬, 場景高×1.5)
    const base = z === 'w' || z === 's' ? 'translate(-50%,50%)' : 'translate(-50%,6.25%)';
    return `left:${L};bottom:${(y - dy).toFixed(2)}%;height:${(h * k * s).toFixed(1)}%${U ? `;transform:${base}${r ? ` rotate(${r}deg)` : ''}${f ? ' scaleX(-1)' : ''}` : ''}`;
  }
  // 隱藏偏好和擺設一起由 fzu 合併。舊版只讀 FZ_ORD 的位置，保留其餘鍵。
  const HOME_DEFAULT = {
    b: { name: '原本的床', file: 'default-bed', hide: 'hideBed' },
    l: { name: '原本的櫃子', file: 'default-cabinet', hide: 'hideCabinet' }
  };
  function placed(p, rid, z) {
    const id = p.fz?.[rid]?.[z];
    return typeof id === 'string' && roomFits(id, rid) && FU[id][2] === z && (TST() || p.fo?.[id]) ? id : '';
  }
  function furLayer(p, rid) {
    const Z = FZ_ROOM[rid]; if (!Z) return '';
    const imgs = FZ_ORD.filter(z => Z[z] && placed(p, rid, z)).map(z => { const id = p.fz[rid][z];
      return `<img class="pfu z${z}" data-fu="${id}" src="${IMG}${id}.webp" alt="" draggable="false" style="${fuStyle(id, z, Z, faClean((p.fa || {})[id]))}">`; }).join('');
    return imgs ? `<div class="pfur">${imgs}</div>` : '';
  }
  const FOODS = [
    { id: 'apple', i: '🍎', n: '蘋果', p: 3, f: 20, j: 0 },
    { id: 'rice', i: '🍙', n: '飯糰', p: 6, f: 35, j: 0 },
    { id: 'milk', i: '🥛', n: '牛奶', p: 5, f: 15, j: 10 },
    { id: 'cake', i: '🍰', n: '草莓蛋糕', p: 12, f: 30, j: 20 },
    { id: 'feast', i: '🍱', n: '豪華便當', p: 18, f: 70, j: 10 }
  ];
  /* 農場收成的菜也可以餵（便宜的菜餵比較划算，貴的菜賣掉比較划算）：飽足＝6＋賣價×5（最多 45），水果多一點開心 */
  const FRUIT = { strawberry: 1, watermelon: 1, grape: 1, blueberry: 1, pineapple: 1 };
  const cropFood = id => { const C = window.FARM && FARM.CROPS[id]; return C ? { f: Math.min(45, 6 + C.s * 5), j: FRUIT[id] ? 8 : 0 } : null; };
  const NAMES = ['小布丁', '麻糬', '湯圓', '小餅乾', '奶茶', '豆花', '芒果', '布布', '泡芙', '棉花糖', '小可', '多多', '咪咪', '球球', '嘟嘟', '樂樂',
    '皮皮', '丸子', '小星', '月月', '雲朵', '珍珠', '可樂', '花生', '小米', '橘橘', '莓莓', '蜜蜜', '豆豆', '糖糖', '阿福', '旺旺', '跳跳', '小熊', '奇奇', '妞妞'];
  const STICKERS = ['👍', '❤️', '😆', '🌟', '🎉', '好久不見'];
  /* 貼圖改用圖片（跟平台其他圖示同一個畫風）；GPT 畫好新的 img/pet/stk-0～4.webp 之後，把這裡換成新的檔名就好 */
  const STK_IMG = ['img/ui/ic-thumbs-up.webp', 'img/ui/ic-heart-happy.webp', 'img/ui/mascot-yay.webp', 'img/ui/rw-star.webp', 'img/ui/ic-party-popper.webp', 'img/ui/ic-pet-pat.webp'];
  const stkImg = (i, cls) => STK_IMG[i] ? `<img class="${cls || 'pstki'}" src="${STK_IMG[i]}" alt="${STICKERS[i]}">` : (STICKERS[i] || '');
  /* 測試帳號（98、99）：金幣無限、配件不用等級、寵物頁上方有測試工具 */
  const TST = () => { try { return !!(user && isTest(user.seat)); } catch (e) { return false; } };
  const EGG_NEED = [50, 100, 150], START_COIN = 30, DAY_FALL = 25, FLOOR = 20, DAY_FILL = 10, PLAY_MS = 20 * 60 * 1000, PLAY_MAX = 2;
  const GAIN = { ok: [2, 10], ok2: [1, 5] }, LATE = { ok: [1, 5], ok2: [0, 3] }, BOOST_N = 20, DAY_XP = 30, DAY_COIN = 10, CARE_K = 1.2;
  const OLD_DEF = { chick: 1, cat: 5, dragon: 2, bunny: 0, blob: 3, bear: 7 }, OLD_COLOR_PRICE = 30;

  /* ───────── 等級 ───────── 升下一級要 100＋60×(等級－1)；Lv.7、Lv.18 進化；最高 Lv.30 */
  const MAXLV = 30, EVO = [7, 18];
  const xpNeed = lv => 100 + 60 * (lv - 1);
  const cum = lv => 100 * (lv - 1) + 30 * (lv - 1) * (lv - 2);   // 升到這一級總共要多少經驗
  function lvOf(xp) { let lv = 1, x = xp || 0; while (lv < MAXLV && x >= xpNeed(lv)) { x -= xpNeed(lv); lv++; } return { lv, cur: x, need: xpNeed(lv), max: lv >= MAXLV }; }
  const stageOf = lv => lv >= EVO[1] ? 2 : lv >= EVO[0] ? 1 : 0;
  const artStage = (sp, lv, bt) => bt && SKILL[sp] && lv >= MAXLV ? 3 : stageOf(lv || 1);
  const STAGE_N = ['寶寶', '第一次進化', '最終進化', '突破'];
  const night = (d = new Date()) => night.f != null ? night.f : d.getHours() >= 22 || d.getHours() < 6;   // 晚上 10 點到早上 6 點（2026-11 從 9 點改成 10 點）；night.f：測試用，強制白天/晚上
  const formName = (sp, lv, bt) => (SPECIES[sp] || SPECIES.chick).f[artStage(sp, lv, bt)];

  /* ───────── 畫寵物 ───────── 回傳 HTML：背後配件 → 身體（SVG 或圖）→ 前面配件，一層一層疊 */
  let uid = 0;
  const SC = [.8, .91, 1], HY = { bunny: 4, blob: -4 };
  function petArt(o) {
    const sp = SPECIES[o.sp] ? o.sp : 'chick', st = o.stage != null ? o.stage : artStage(sp, o.lv, o.bt), mood = o.mood || 'ok', id = 'p' + (++uid);
    const pic = ART.has(sp), q = pic && PA[sp] && PA[sp][st], T = pic ? '' : `translate(100 182) scale(${SC[st]}) translate(-100 -182)`, xs = XS[o.x | 0] || XS[0];
    const AJ = o.sil ? null : ajOf(o, sp, st);
    const AC = (id, k) => { const U = AJ && k && Array.isArray(AJ[k]) ? (ajClean(AJ[k]) || [0, 0, 1, 0, 0, 0]) : null; const layer = q ? accImg(id, q, HT[sp] && HT[sp][st], sp, st, U) : acc(id, sp); return id==='nyhat'?layer.replace(/img\/pet\/acc-nyhat(?:-[abc])?\.webp/g,'img/ny27/hat.webp'):id === 'xmashat' ? layer.replace('acc-xmashat', 'acc-xmashat-v2') : layer; };
    const fil = o.sil ? 'brightness(0) opacity(.2)' : xs.f;
    const L = [];
    if (st === 2 && !o.sil && !pic) L.push(`<svg class="pal" viewBox="0 0 200 200"><defs><radialGradient id="${id}a"><stop offset=".55" stop-color="#fff7c2" stop-opacity=".9"/><stop offset="1" stop-color="#fff7c2" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="118" r="84" fill="url(#${id}a)"/></svg>`);
    /* 圖層（2026-12-03）：腳下預設在寵物後面，其他預設在前面；學生可以自己換成寵物後面、前面、最上面 */
    const worn = o.sil ? [] : ['k', 'g', 'h', 'b'].filter(k => o[k] && ITEMS[o[k]] && ITEMS[o[k]].k === k);
    const layOf = k => { const U = AJ ? ajClean(AJ[k]) : null; return (U && U[5]) || (k === 'k' ? 1 : 2); };
    const bk = worn.filter(k => layOf(k) === 1).map(k => AC(o[k], k)).join('');
    if (bk) L.push(`<svg class="pal" viewBox="0 0 200 200"><g transform="${T}">${bk}</g></svg>`);
    if (pic) L.push(`<svg class="pab" viewBox="0 0 200 200"${fil ? ` style="filter:${fil}"` : ''}><ellipse cx="100" cy="186" rx="${q ? Math.min(78, (q[11] - q[10]) * .36).toFixed(1) : 60}" ry="7" fill="#000" opacity=".13"/><image href="${IMG}${sp}-${st}.webp" x="4" y="4" width="192" height="184" preserveAspectRatio="xMidYMax meet"/></svg>`
      + (mood === 'sleep' ? '<span class="pmood">💤</span>' : ''));
    else L.push(bodySVG(sp, st, o.sil ? 'ok' : mood, id, fil, T));
    if (!o.sil) {
      const fr = [2, 3].map(l => worn.filter(k => layOf(k) === l).map(k => AC(o[k], k)).join('')).join('');
      if (fr) L.push(`<svg class="pal" viewBox="0 0 200 200"><g transform="${T}">${fr}</g></svg>`);
      if ((o.x | 0) === 4) L.push(`<span class="pspk"><i style="background-image:url(${IMG}fx-shine.webp)"></i><i style="background-image:url(${IMG}fx-shine.webp)"></i><i style="background-image:url(${IMG}fx-shine.webp)"></i></span>`);
    }
    return `<div class="pa${o.cls ? ' ' + o.cls : ''}">${L.join('')}</div>`;
  }
  const petSVG = petArt;   // 舊名字（其他檔案還在用）
  function bodySVG(sp, st, mood, id, fil, T) {
    const C = SPECIES[sp].pal, g = [];
    g.push(`<ellipse cx="100" cy="184" rx="${46 * SC[st] + 4}" ry="8" fill="#000" opacity=".12"/>`);
    g.push(`<g transform="${T}">`);
    g.push(back(sp, C, st));
    const blobby = sp === 'blob' || sp === 'whale';
    const body = blobby ? 'M100 56 C108 74 160 90 160 128 C160 160 134 178 100 178 C66 178 40 160 40 128 C40 90 92 74 100 56Z'
      : 'M100 64 C141 64 160 92 160 124 C160 158 134 178 100 178 C66 178 40 158 40 124 C40 92 59 64 100 64Z';
    g.push(`<path d="${body}" fill="url(#${id}b)" stroke="${C.d}" stroke-width="3.5" ${blobby ? 'fill-opacity=".92"' : ''}/>`);
    if (sp === 'penguin') g.push(`<path d="M100 82 C126 82 140 104 140 132 C140 160 124 174 100 174 C76 174 60 160 60 132 C60 104 74 82 100 82Z" fill="${C.l}"/>`);
    else if (sp === 'panda') g.push(`<ellipse cx="100" cy="150" rx="31" ry="22" fill="#fff"/>`);
    else if (sp !== 'blob') g.push(`<ellipse cx="100" cy="148" rx="31" ry="23" fill="${C.l}" opacity=".95"/>`);
    if (sp === 'dragon') g.push(`<path d="M80 140 H120 M78 150 H122 M82 160 H118" stroke="${C.d}" stroke-width="2.5" opacity=".35" stroke-linecap="round"/>`);
    g.push(`<ellipse cx="72" cy="88" rx="13" ry="7" fill="#fff" opacity=".55" transform="rotate(-28 72 88)"/><circle cx="88" cy="78" r="3" fill="#fff" opacity=".6"/>`);
    /* 手、腳 */
    const wing = sp === 'chick' || sp === 'penguin', wc = sp === 'penguin' ? C.d : C.m;
    if (wing) g.push(`<path d="M44 124 Q26 134 36 150 Q48 146 52 134Z" fill="${wc}" stroke="${C.d}" stroke-width="3"/><path d="M156 124 Q174 134 164 150 Q152 146 148 134Z" fill="${wc}" stroke="${C.d}" stroke-width="3"/>`);
    else if (!blobby) g.push(`<ellipse cx="47" cy="138" rx="9" ry="13" fill="${sp === 'panda' ? '#343a40' : C.m}" stroke="${C.d}" stroke-width="3" transform="rotate(25 47 138)"/><ellipse cx="153" cy="138" rx="9" ry="13" fill="${sp === 'panda' ? '#343a40' : C.m}" stroke="${C.d}" stroke-width="3" transform="rotate(-25 153 138)"/>`);
    if (sp === 'chick') g.push(`<path d="M76 172 l-6 9 M80 173 v10 M84 172 l6 9 M116 172 l-6 9 M120 173 v10 M124 172 l6 9" stroke="#f08c00" stroke-width="3.5" stroke-linecap="round"/>`);
    else if (sp === 'penguin') g.push(`<ellipse cx="80" cy="177" rx="13" ry="6" fill="#ffa94d" stroke="#e8590c" stroke-width="2.5"/><ellipse cx="120" cy="177" rx="13" ry="6" fill="#ffa94d" stroke="#e8590c" stroke-width="2.5"/>`);
    else if (!blobby) g.push(`<ellipse cx="78" cy="176" rx="14" ry="7.5" fill="${sp === 'panda' ? '#343a40' : C.m}" stroke="${C.d}" stroke-width="3"/><ellipse cx="122" cy="176" rx="14" ry="7.5" fill="${sp === 'panda' ? '#343a40' : C.m}" stroke="${C.d}" stroke-width="3"/>`);
    g.push(front(sp, C, st));
    g.push(face(sp, mood));
    if (SPECIES[sp].emo) g.push(`<text x="100" y="${blobby ? 60 : 70}" font-size="30" text-anchor="middle" dominant-baseline="middle">${SPECIES[sp].emo}</text>`);
    g.push('</g>');
    const defs = `<defs><radialGradient id="${id}b" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="${C.l}"/><stop offset=".45" stop-color="${C.m}"/><stop offset="1" stop-color="${C.d}" stop-opacity=".85"/></radialGradient></defs>`;
    return `<svg class="psvg pab" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"${fil ? ` style="filter:${fil}"` : ''}>${defs}${g.join('')}</svg>`;
  }
  /* 身體後面的東西：耳朵、尾巴、翅膀 */
  function back(sp, C, st) {
    const s = (a) => `fill="${C.m}" stroke="${C.d}" stroke-width="3.5" stroke-linejoin="round" ${a || ''}`;
    if (sp === 'cat') return `<path d="M150 160 Q186 150 178 112 Q174 100 166 108 Q172 140 146 148Z" ${s()}/>
      <path d="M58 92 L62 50 L94 72Z" ${s()}/><path d="M142 92 L138 50 L106 72Z" ${s()}/><path d="M66 82 L68 60 L84 72Z" fill="#ffb3c7"/><path d="M134 82 L132 60 L116 72Z" fill="#ffb3c7"/>${st >= 1 ? `<path d="${starPath(178, 110, 9, 4)}" fill="#ffe066" stroke="#e67700" stroke-width="2"/>` : ''}`;
    if (sp === 'bunny') return `<circle cx="156" cy="160" r="13" fill="#fff" stroke="${C.d}" stroke-width="3"/>
      <ellipse cx="78" cy="42" rx="14" ry="36" ${s('transform="rotate(-10 78 42)"')}/><ellipse cx="122" cy="42" rx="14" ry="36" ${s('transform="rotate(10 122 42)"')}/>
      <ellipse cx="78" cy="44" rx="6.5" ry="26" fill="#ffb3c7" transform="rotate(-10 78 44)"/><ellipse cx="122" cy="44" rx="6.5" ry="26" fill="#ffb3c7" transform="rotate(10 122 44)"/>`;
    if (sp === 'bear' || sp === 'panda') { const e = sp === 'panda' ? '#343a40' : C.m, i = sp === 'panda' ? '#495057' : C.l; return `<circle cx="62" cy="76" r="17" fill="${e}" stroke="${C.d}" stroke-width="3.5"/><circle cx="138" cy="76" r="17" fill="${e}" stroke="${C.d}" stroke-width="3.5"/><circle cx="62" cy="76" r="8.5" fill="${i}"/><circle cx="138" cy="76" r="8.5" fill="${i}"/>`; }
    if (sp === 'dragon') return (st >= 1 ? `<path d="M50 112 Q14 84 20 124 Q30 118 34 132 Q40 120 50 130Z" ${s('fill-opacity=".9"')}/><path d="M150 112 Q186 84 180 124 Q170 118 166 132 Q160 120 150 130Z" ${s('fill-opacity=".9"')}/>` : '')
      + `<path d="M148 160 Q182 162 184 136 L194 140 L188 124 L176 132 Q176 150 146 148Z" ${s()}/>
      <path d="M78 70 Q70 46 82 36 Q86 54 92 66Z" fill="#fff3bf" stroke="#d9a400" stroke-width="3"/><path d="M122 70 Q130 46 118 36 Q114 54 108 66Z" fill="#fff3bf" stroke="#d9a400" stroke-width="3"/>`;
    if (sp === 'dog') return `<path d="M148 158 Q176 150 172 126 Q168 120 163 127 Q166 144 146 150Z" ${s()}/>
      <path d="M66 74 Q40 72 38 104 Q40 130 58 126 Q62 100 76 86Z" fill="${C.d}" stroke="${C.d}" stroke-width="3" stroke-linejoin="round"/>
      ${st >= 1 ? `<path d="M126 84 Q134 44 152 52 Q156 70 140 90Z" fill="${C.d}" stroke="${C.d}" stroke-width="3" stroke-linejoin="round"/>` : `<path d="M134 74 Q160 72 162 104 Q160 130 142 126 Q138 100 124 86Z" fill="${C.d}" stroke="${C.d}" stroke-width="3" stroke-linejoin="round"/>`}`;
    return '';
  }
  /* 身體前面的東西：鳥嘴、鬍鬚、鼻子、頭上的毛 */
  function front(sp, C, st) {
    if (sp === 'chick') return `<path d="M100 66 Q92 46 100 40 Q104 54 104 66 M100 66 Q110 44 120 46 Q108 56 104 68" fill="${C.m}" stroke="${C.d}" stroke-width="3" stroke-linejoin="round"/>${st === 2 ? `<path d="M96 64 Q80 44 88 36 Q96 50 100 62Z" fill="#8cc8ff" stroke="#3a86d4" stroke-width="2.5"/>` : ''}`;
    if (sp === 'cat') return `<path d="M58 124 H40 M58 131 L42 136 M142 124 H160 M142 131 L158 136" stroke="${C.d}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><path d="${starPath(100, 82, 7, 3)}" fill="#fff3bf" stroke="${C.d}" stroke-width="1.5"/>`;
    if (sp === 'bear') return `<ellipse cx="100" cy="129" rx="19" ry="13" fill="${C.l}"/>${st >= 1 ? '<path d="M100 66 Q92 52 100 46 Q108 52 100 66Z" fill="#69db7c" stroke="#2f9e44" stroke-width="2.5"/>' : ''}`;
    if (sp === 'panda') return `<ellipse cx="80" cy="113" rx="13" ry="15" fill="#343a40" transform="rotate(-20 80 113)"/><ellipse cx="120" cy="113" rx="13" ry="15" fill="#343a40" transform="rotate(20 120 113)"/><ellipse cx="100" cy="129" rx="16" ry="11" fill="#fff"/>${st >= 1 ? '<path d="M56 86 Q100 70 144 86" stroke="#2f9e44" stroke-width="7" fill="none" stroke-linecap="round"/>' : ''}`;
    if (sp === 'dog') return `<ellipse cx="100" cy="129" rx="21" ry="14" fill="${C.l}"/>${st >= 1 ? `<path d="${starPath(100, 80, 8, 3.5)}" fill="${C.d}" opacity=".7"/>` : ''}${st === 2 ? `<path d="${starPath(100, 154, 15, 7)}" fill="#ffe066" stroke="#e67700" stroke-width="2"/>` : ''}`;
    if (sp === 'penguin') return (st >= 1 ? `<path d="M100 66 Q94 52 100 44 Q106 52 100 66 M100 66 Q86 56 88 48 Q98 54 100 66 M100 66 Q114 56 112 48 Q102 54 100 66" fill="#fff" stroke="#a5c8ff" stroke-width="2"/>` : '')
      + (st === 2 ? `<path d="M84 66 L88 48 L94 62 L100 42 L106 62 L112 48 L116 66Z" fill="#d0ebff" stroke="#4dabf7" stroke-width="2.5" stroke-linejoin="round"/>` : '');
    if (sp === 'blob') return `<path d="M100 58 Q96 44 86 42 Q90 52 100 58 Q104 44 116 40 Q112 54 100 58Z" fill="#69db7c" stroke="#2f9e44" stroke-width="2.5"/>${st >= 1 ? '<circle cx="132" cy="96" r="5" fill="#fff" opacity=".7"/>' : ''}<ellipse cx="128" cy="150" rx="9" ry="5" fill="#fff" opacity=".35"/>`;
    if (sp === 'bunny') return `<path d="M96 120 Q100 124 104 120" stroke="#e64980" stroke-width="3" fill="#ff8fab"/>${st >= 1 ? `<g transform="translate(140 64)">${[0, 72, 144, 216, 288].map(a => `<circle cx="${7 * Math.cos(a * Math.PI / 180)}" cy="${7 * Math.sin(a * Math.PI / 180)}" r="5.5" fill="#fff0f6" stroke="#f06595" stroke-width="1.5"/>`).join('')}<circle r="4" fill="#ffd43b"/></g>` : ''}`;
    return '';
  }
  /* 臉：心情不一樣，眼睛、嘴巴不一樣 */
  function face(sp, mood) {
    const ink = '#2b2b3a', out = [], eyeW = sp === 'panda' ? '#fff' : '#fff';
    out.push(`<ellipse cx="64" cy="126" rx="10" ry="6" fill="#ff8fab" opacity=".55"/><ellipse cx="136" cy="126" rx="10" ry="6" fill="#ff8fab" opacity=".55"/>`);
    const eyeInk = sp === 'panda' ? '#111' : ink;
    if (mood === 'happy') out.push(`<path d="M70 114 Q80 102 90 114 M110 114 Q120 102 130 114" stroke="${sp === 'panda' ? '#fff' : ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    else if (mood === 'sleep') out.push(`<path d="M70 112 Q80 119 90 112 M110 112 Q120 119 130 112" stroke="${sp === 'panda' ? '#fff' : ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`);
    else {
      out.push(`<g class="peye"><ellipse cx="80" cy="112" rx="8" ry="10" fill="${eyeInk}"/><ellipse cx="120" cy="112" rx="8" ry="10" fill="${eyeInk}"/>
        <circle cx="77" cy="107.5" r="3.2" fill="${eyeW}"/><circle cx="117" cy="107.5" r="3.2" fill="${eyeW}"/><circle cx="83" cy="116" r="1.5" fill="${eyeW}"/><circle cx="123" cy="116" r="1.5" fill="${eyeW}"/></g>`);
      if (mood === 'sad') out.push(`<path d="M68 98 L86 102 M132 98 L114 102" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`);
    }
    if (sp === 'chick') out.push(`<path d="M92 123 L100 117 L108 123 L100 131Z" fill="#ffa94d" stroke="#e8590c" stroke-width="2.5" stroke-linejoin="round"/>`);
    else if (sp === 'penguin') out.push(`<path d="M93 122 L100 118 L107 122 L100 129Z" fill="#ffa94d" stroke="#e8590c" stroke-width="2.5" stroke-linejoin="round"/>`);
    else {
      if (sp === 'bear' || sp === 'dog' || sp === 'panda') out.push(`<ellipse cx="100" cy="123" rx="6" ry="4.5" fill="${ink}"/>`);
      if (mood === 'happy') out.push(`<path d="M88 128 Q100 146 112 128Z" fill="#c2255c" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M94 135 Q100 142 106 135" fill="#ff8fab"/>`);
      else if (mood === 'sad') out.push(`<path d="M91 136 Q100 128 109 136" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
      else if (mood === 'sleep') out.push(`<ellipse cx="100" cy="133" rx="4" ry="5" fill="${ink}" opacity=".8"/>`);
      else if (sp !== 'bunny') out.push(`<path d="M90 129 Q95 135 100 129 Q105 135 110 129" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
    }
    return out.join('');
  }
  /* 配件（座標跟身體一樣是 200×200） */
  function acc(k, sp) {
    const hy = HY[sp] || 0;
    switch (k) {
      case 'bow': return `<g transform="translate(128 ${74 + hy}) rotate(15)"><path d="M0 0 L-20 -12 Q-24 0 -20 12Z M0 0 L20 -12 Q24 0 20 12Z" fill="#ff6b9a" stroke="#c2255c" stroke-width="2.5" stroke-linejoin="round"/><circle r="6" fill="#ff8fab" stroke="#c2255c" stroke-width="2.5"/></g>`;
      case 'flower': return `<g transform="translate(130 ${76 + hy})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${10 * Math.cos(a * Math.PI / 180)}" cy="${10 * Math.sin(a * Math.PI / 180)}" r="8" fill="#ffc9de" stroke="#f06595" stroke-width="2"/>`).join('')}<circle r="6" fill="#ffd43b" stroke="#f59f00" stroke-width="2"/></g>`;
      case 'cap': return `<g transform="translate(0 ${hy})"><path d="M62 84 Q64 46 100 46 Q136 46 138 84Z" fill="#4dabf7" stroke="#1c7ed6" stroke-width="3"/><path d="M132 80 Q162 78 168 88 Q150 92 130 88Z" fill="#339af0" stroke="#1c7ed6" stroke-width="3" stroke-linejoin="round"/><path d="M100 46 V84" stroke="#1c7ed6" stroke-width="2" opacity=".5"/><circle cx="100" cy="46" r="5" fill="#fff" stroke="#1c7ed6" stroke-width="2"/></g>`;
      case 'party': return `<g transform="translate(0 ${hy})"><path d="M80 76 L104 22 L124 74 Q102 82 80 76Z" fill="#b197fc" stroke="#7048e8" stroke-width="3" stroke-linejoin="round"/><path d="M88 60 L116 56 M95 42 L110 40" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"/><circle cx="104" cy="22" r="7" fill="#ff8787" stroke="#e03131" stroke-width="2.5"/></g>`;
      case 'beret': return `<g transform="translate(0 ${hy})"><path d="M60 76 Q58 52 98 50 Q140 48 142 70 Q120 80 60 76Z" fill="#e03131" stroke="#a51111" stroke-width="3"/><path d="M98 50 L100 40" stroke="#a51111" stroke-width="4" stroke-linecap="round"/></g>`;
      case 'tophat': return `<g transform="translate(0 ${hy})"><rect x="76" y="28" width="48" height="44" rx="6" fill="#343a40" stroke="#212529" stroke-width="3"/><rect x="76" y="58" width="48" height="9" fill="#e64980"/><ellipse cx="100" cy="73" rx="38" ry="8" fill="#495057" stroke="#212529" stroke-width="3"/><rect x="84" y="34" width="6" height="18" rx="3" fill="#fff" opacity=".25"/></g>`;
      case 'magic': return `<g transform="translate(0 ${hy})"><path d="M70 76 L102 12 Q106 6 110 14 L132 76Z" fill="#845ef7" stroke="#5f3dc4" stroke-width="3" stroke-linejoin="round"/><ellipse cx="100" cy="77" rx="46" ry="9" fill="#7048e8" stroke="#5f3dc4" stroke-width="3"/><path d="${starPath(104, 48, 8, 3.5)}" fill="#ffe066"/><path d="M114 30 a6 6 0 1 0 4 9 a5 5 0 1 1 -4 -9Z" fill="#fff3bf"/><circle cx="88" cy="64" r="2.5" fill="#fff"/></g>`;
      case 'chef': return `<g transform="translate(0 ${hy})"><circle cx="80" cy="44" r="17" fill="#fff" stroke="#ced4da" stroke-width="3"/><circle cx="120" cy="44" r="17" fill="#fff" stroke="#ced4da" stroke-width="3"/><circle cx="100" cy="34" r="20" fill="#fff" stroke="#ced4da" stroke-width="3"/><rect x="74" y="50" width="52" height="26" rx="6" fill="#fff" stroke="#ced4da" stroke-width="3"/><path d="M86 56 V72 M100 56 V72 M114 56 V72" stroke="#e9ecef" stroke-width="3"/></g>`;
      case 'crown': return `<g transform="translate(0 ${hy})"><path d="M70 76 L68 40 L84 56 L100 32 L116 56 L132 40 L130 76Z" fill="#ffd43b" stroke="#e67700" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="62" r="6" fill="#ff6b6b" stroke="#c92a2a" stroke-width="2"/><circle cx="80" cy="66" r="4" fill="#4dabf7"/><circle cx="120" cy="66" r="4" fill="#69db7c"/><circle cx="68" cy="40" r="4" fill="#ffe066" stroke="#e67700" stroke-width="2"/><circle cx="100" cy="32" r="4" fill="#ffe066" stroke="#e67700" stroke-width="2"/><circle cx="132" cy="40" r="4" fill="#ffe066" stroke="#e67700" stroke-width="2"/></g>`;
      case 'helmet': return `<g transform="translate(0 ${hy})"><circle cx="100" cy="112" r="66" fill="#e7f5ff" fill-opacity=".22" stroke="#ced4da" stroke-width="6"/><path d="M52 70 Q70 52 92 50" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/><path d="M100 46 V26" stroke="#adb5bd" stroke-width="4"/><circle cx="100" cy="24" r="6" fill="#ff6b6b" stroke="#c92a2a" stroke-width="2"/><path d="M48 156 Q100 176 152 156" stroke="#adb5bd" stroke-width="8" fill="none" stroke-linecap="round"/></g>`;
      case 'halo': return `<g transform="translate(0 ${hy})"><ellipse cx="100" cy="38" rx="32" ry="10" fill="none" stroke="#fff3bf" stroke-width="12" opacity=".6"/><ellipse cx="100" cy="38" rx="32" ry="10" fill="none" stroke="#fcc419" stroke-width="6"/></g>`;
      case 'grad': return `<g transform="translate(0 ${hy})"><path d="M74 56 V74 Q100 86 126 74 V56Z" fill="#343a40" stroke="#212529" stroke-width="3"/><path d="M100 30 L154 50 L100 68 L46 50Z" fill="#495057" stroke="#212529" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="49" r="4" fill="#fcc419"/><path d="M100 49 L142 56 L144 80" stroke="#fcc419" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M139 80 h10 l-2 12 h-6Z" fill="#fcc419"/></g>`;
      case 'round': return `<g fill="#fff" fill-opacity=".18" stroke="#5c4033" stroke-width="3.5"><circle cx="80" cy="112" r="15"/><circle cx="120" cy="112" r="15"/><path d="M95 110 Q100 105 105 110" fill="none"/></g>`;
      case 'heart': return `<g fill="#ff6b9a" fill-opacity=".75" stroke="#c2255c" stroke-width="3" stroke-linejoin="round">${[80, 120].map(x => `<path d="M${x} 124 L${x - 15} 110 Q${x - 18} 98 ${x - 8} 98 Q${x - 2} 98 ${x} 104 Q${x + 2} 98 ${x + 8} 98 Q${x + 18} 98 ${x + 15} 110Z"/>`).join('')}<path d="M95 108 H105" fill="none"/></g>`;
      case 'sun': return `<g><path d="M62 104 Q62 100 66 100 H94 Q98 100 97 104 L95 118 Q94 124 88 124 H72 Q64 124 63 118Z M138 104 Q138 100 134 100 H106 Q102 100 103 104 L105 118 Q106 124 112 124 H128 Q136 124 137 118Z" fill="#212529" stroke="#000" stroke-width="2"/><path d="M97 105 H103" stroke="#000" stroke-width="3"/><path d="M68 106 L76 106 M110 106 L118 106" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>`;
      case 'star': return `<g fill="#ffd43b" fill-opacity=".85" stroke="#e67700" stroke-width="2.5" stroke-linejoin="round">${[80, 120].map(x => `<path d="${starPath(x, 112, 17, 8)}"/>`).join('')}<path d="M96 110 H104" fill="none"/></g>`;
      case 'goggle': return `<g><path d="M44 110 H156" stroke="#1c7ed6" stroke-width="7" stroke-linecap="round"/><rect x="62" y="98" width="34" height="26" rx="12" fill="#74c0fc" fill-opacity=".55" stroke="#1971c2" stroke-width="4"/><rect x="104" y="98" width="34" height="26" rx="12" fill="#74c0fc" fill-opacity=".55" stroke="#1971c2" stroke-width="4"/><path d="M96 110 H104" stroke="#1971c2" stroke-width="4"/><path d="M68 104 l8 0 M110 104 l8 0" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
      case 'bowtie': return `<g transform="translate(100 154)"><path d="M0 0 L-18 -10 Q-21 0 -18 10Z M0 0 L18 -10 Q21 0 18 10Z" fill="#ff6b6b" stroke="#c92a2a" stroke-width="2.5" stroke-linejoin="round"/><circle r="5" fill="#ff8787" stroke="#c92a2a" stroke-width="2.5"/></g>`;
      case 'bell': return `<g><path d="M62 148 Q100 162 138 148" stroke="#e03131" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="100" cy="160" r="9" fill="#ffd43b" stroke="#e67700" stroke-width="2.5"/><path d="M95 162 H105" stroke="#e67700" stroke-width="2"/><circle cx="97" cy="157" r="2" fill="#fff"/></g>`;
      case 'scarf': return `<g><path d="M58 142 Q100 160 142 142 L144 154 Q100 172 56 154Z" fill="#ff8787" stroke="#e03131" stroke-width="3" stroke-linejoin="round"/><path d="M122 156 L130 186 L116 184 L112 158Z" fill="#ff8787" stroke="#e03131" stroke-width="3" stroke-linejoin="round"/><path d="M72 152 L76 146 M88 156 L91 150 M104 157 L106 151" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>`;
      case 'medal': return `<g><path d="M86 140 L100 162 L114 140" stroke="#4dabf7" stroke-width="7" fill="none" stroke-linejoin="round"/><circle cx="100" cy="166" r="11" fill="#ffd43b" stroke="#e67700" stroke-width="2.5"/><path d="${starPath(100, 166, 6.5, 3)}" fill="#fff3bf"/></g>`;
      case 'lei': { const cs = ['#ff8787', '#ffd43b', '#f783ac', '#69db7c', '#74c0fc', '#ffa94d'], pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, x = 58 + 84 * t, y = 146 + Math.sin(t * Math.PI) * 16; pts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.5" fill="${cs[i % cs.length]}" stroke="#fff" stroke-width="2"/>`); } return `<g>${pts.join('')}</g>`; }
      case 'rainbow': return `<g><path d="M58 140 Q100 158 142 140 L144 158 Q100 176 56 158Z" fill="#fff" stroke="#adb5bd" stroke-width="2.5"/>${['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'].map((c, i) => `<path d="M${60 + i * 14} ${144 + Math.sin((i + .5) / 6 * Math.PI) * 9} l12 1 l0 14 l-12 -1Z" fill="${c}"/>`).join('')}<path d="M118 158 L126 188 L112 186 L108 160Z" fill="#9775fa" stroke="#7048e8" stroke-width="2.5" stroke-linejoin="round"/><path d="M112 168 l13 1 M114 176 l13 1" stroke="#ffd43b" stroke-width="4"/></g>`;
      case 'balloon': return `<g><path d="M146 132 Q150 100 158 74 M146 132 Q156 104 176 84 M146 132 Q148 110 138 86" stroke="#868e96" stroke-width="2" fill="none"/><ellipse cx="160" cy="58" rx="16" ry="20" fill="#ff6b6b" stroke="#c92a2a" stroke-width="2.5"/><ellipse cx="182" cy="74" rx="14" ry="18" fill="#ffd43b" stroke="#e67700" stroke-width="2.5"/><ellipse cx="136" cy="70" rx="14" ry="18" fill="#4dabf7" stroke="#1c7ed6" stroke-width="2.5"/><ellipse cx="154" cy="50" rx="4" ry="6" fill="#fff" opacity=".6"/></g>`;
      case 'wings': return `<g fill="#fff" stroke="#adb5bd" stroke-width="3" stroke-linejoin="round"><path d="M64 120 Q20 86 12 104 Q14 120 26 124 Q14 132 24 144 Q36 146 44 140 Q40 154 56 152 Q66 140 70 132Z"/><path d="M136 120 Q180 86 188 104 Q186 120 174 124 Q186 132 176 144 Q164 146 156 140 Q160 154 144 152 Q134 140 130 132Z"/></g>`;
      case 'cape': return `<g><path d="M60 124 Q30 150 34 186 Q100 196 166 186 Q170 150 140 124Z" fill="#e03131" stroke="#a51111" stroke-width="3" stroke-linejoin="round"/><path d="M52 150 Q46 168 48 182 M148 150 Q154 168 152 182" stroke="#ff8787" stroke-width="3" fill="none" opacity=".7"/></g>`;
      case 'rocket': return `<g>${[38, 162].map(x => `<g transform="translate(${x} 0)"><path d="M0 84 Q12 96 12 116 V150 H-12 V116 Q-12 96 0 84Z" fill="#dee2e6" stroke="#868e96" stroke-width="3"/><circle cx="0" cy="112" r="5" fill="#4dabf7" stroke="#1c7ed6" stroke-width="2"/><path d="M-12 150 h24 l-4 8 h-16Z" fill="#ff6b6b" stroke="#c92a2a" stroke-width="2"/><path d="M-7 160 Q0 186 7 160Z" fill="#ffd43b" stroke="#fd7e14" stroke-width="2"/></g>`).join('')}</g>`;
      case 'swings': return `<g fill="#ffe066" stroke="#f59f00" stroke-width="2.5" stroke-linejoin="round">${[[48, 104, 22], [28, 132, 16], [52, 150, 12], [152, 104, 22], [172, 132, 16], [148, 150, 12]].map(([x, y, r]) => `<path d="${starPath(x, y, r, r * .45)}"/>`).join('')}</g>`;
    }
    return '';
  }
  function starPath(cx, cy, R, r) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; }
  /* 一個配件單獨畫在小框框裡（商店用） */
  function itemSVG(k) {
    if(k==='nyhat')return '<img class="isvg" src="img/ny27/hat.webp" alt="">';
    if(ITEMS[k]?.xmas)return `<img class="isvg" src="${IMG}acc-${k==='xmashat'?'xmashat-v2':k}${['snowpal','giftpile'].includes(k)?'-shop':''}.webp" alt="" draggable="false">`;
    if (k === 'goggle') return `<img class="isvg" src="${IMG}acc-goggle-round.webp" alt="" draggable="false">`;   // 潛水鏡：商店圖示用新的圓臉款
    if (VM[k + '-a'] || VM[k + '-wide']) return `<img class="isvg" src="${IMG}acc-${k}-${VM[k + '-a'] ? 'a' : 'wide'}.webp" alt="" draggable="false">`;   // 新的三款：商店用正戴款、寬臉款
    if (AR[k]) return `<img class="isvg" src="${IMG}acc-${k}.webp" alt="" draggable="false">`;
    if (PH[k]) return `<svg class="isvg" viewBox="-4 -4 108 ${(100 * PH[k][0] + 8).toFixed(0)}">${PH[k][1]}</svg>`;
    const I = ITEMS[k], VB = { bow: '100 50 56 48', flower: '106 52 48 48', bowtie: '72 134 56 40', helmet: '30 16 140 168', halo: '60 20 80 36', lei: '46 132 108 40', balloon: '116 30 84 110', grad: '40 24 120 72', cape: '24 112 152 90' };
    const vb = VB[k] || (I.k === 'h' ? '50 8 100 80' : I.k === 'g' ? '40 92 120 38' : I.k === 'k' ? '50 132 100 58' : '6 74 188 116');
    return `<svg class="isvg" viewBox="${vb}">${acc(k)}</svg>`;
  }
  /* 蛋：p＝孵化進度 0～1（越接近越多裂痕）；t＝0 普通、1 稀有、2 傳說 */
  function eggSVG(p, cls, t) {
    const tt = t | 0;
    return `<svg class="psvg${cls ? ' ' + cls : ''}" viewBox="0 0 200 200">${p >= 1 ? '<circle cx="100" cy="112" r="84" fill="#fff3bf" opacity=".55"/>' : ''}<ellipse cx="100" cy="184" rx="44" ry="8" fill="#000" opacity=".12"/><image href="${IMG}egg-${tt}${p >= .6 ? 'c' : ''}.webp" x="24" y="14" width="152" height="172" preserveAspectRatio="xMidYMax meet"/></svg>`;
  }
  function eggSVGold(p, cls, t) {
    const id = 'e' + (++uid), cr = [], tt = t | 0;
    if (p >= .3) cr.push('M76 96 l8 6 l-4 8 l9 5');
    if (p >= .6) cr.push('M126 110 l-8 4 l5 8 l-9 6');
    if (p >= .9) cr.push('M92 70 l6 8 l8 -4 l6 7');
    const G = [['#fffdf5', '#ffeec2', '#f2c46d', '#d9a441'], ['#f8f0ff', '#d9c8ff', '#9b7be0', '#7b52d6'], ['#fffbe0', '#ffe066', '#f59f00', '#e67700']][tt];
    const deco = tt === 0 ? '<circle cx="78" cy="132" r="11" fill="#ffa8c5" opacity=".75"/><circle cx="124" cy="146" r="8" fill="#8cc8ff" opacity=".8"/><circle cx="120" cy="84" r="9" fill="#7fe0b8" opacity=".8"/><circle cx="90" cy="160" r="6" fill="#ffd84d"/><circle cx="96" cy="100" r="5" fill="#c3a6ff"/>'
      : tt === 1 ? [[80, 128, 10], [124, 146, 7], [118, 86, 8], [92, 160, 5], [100, 104, 5]].map(([x, y, r]) => `<path d="${starPath(x, y, r, r * .45)}" fill="#f1f3f5" stroke="#adb5bd" stroke-width="1.5"/>`).join('')
        : '<path d="M48 120 Q100 96 152 120" stroke="#ff6b6b" stroke-width="7" fill="none" opacity=".7"/><path d="M46 134 Q100 110 154 134" stroke="#4dabf7" stroke-width="7" fill="none" opacity=".7"/><path d="M48 148 Q100 124 152 148" stroke="#69db7c" stroke-width="7" fill="none" opacity=".7"/><circle cx="100" cy="84" r="8" fill="#e599f7" stroke="#fff" stroke-width="2"/><circle cx="76" cy="160" r="5" fill="#74c0fc" stroke="#fff" stroke-width="2"/><circle cx="126" cy="162" r="5" fill="#ff8787" stroke="#fff" stroke-width="2"/>';
    return `<svg class="psvg${cls ? ' ' + cls : ''}" viewBox="0 0 200 200"><defs><radialGradient id="${id}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="${G[0]}"/><stop offset=".6" stop-color="${G[1]}"/><stop offset="1" stop-color="${G[2]}"/></radialGradient></defs>
      ${tt === 2 ? '<circle cx="100" cy="110" r="88" fill="#fff3bf" opacity=".5"/>' : ''}<ellipse cx="100" cy="182" rx="44" ry="8" fill="#000" opacity=".12"/>
      <path d="M100 32 C140 32 158 98 158 128 C158 162 132 180 100 180 C68 180 42 162 42 128 C42 98 60 32 100 32Z" fill="url(#${id})" stroke="${G[3]}" stroke-width="3.5"/>${deco}
      <ellipse cx="78" cy="70" rx="11" ry="6" fill="#fff" opacity=".7" transform="rotate(-30 78 70)"/>
      ${cr.length ? `<path d="${cr.join(' ')}" stroke="#a0722a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</svg>`;
  }

  /* ───────── 資料 ───────── sum.pet：
     帶在身邊的那隻：sp 種類、nm 名字、xp 經驗、h/g/k/b 配件、x 異色、xo 買過的異色、e18/e30 拿過蛋了沒
     其他：st 'egg'|'pet'、ex 第一顆蛋的經驗、coin、full/ft、joy/jt、own 買過的配件、box 其他寵物、eggs 蛋籃、dex 圖鑑、got 拿過的成就蛋、
     ach 成就計數 {wb 錯題練會、bw 打魔王幾週、bk 上次是哪一週、hv 收成次數}、rooms/room 房間、dd/dn 今天答對幾題、gd 每日任務獎勵、evo 等著看進化 */
  const PF = ['nm', 'xp', 'h', 'g', 'k', 'b', 'x', 'xo', 'e18', 'e30', 'ajm', 'awaySince', 'welcomeBack'];   // ajm：配件位置每隻寵物各自記
  /* 金幣帳本：每台裝置各記一本（cl.e 賺了多少、cl.s 花了多少，以裝置分開），金幣＝起始 b＋全部賺的－全部花的。
     同一個學生用兩台平板、或打開時還沒跟雲端對好資料，兩邊的帳合起來（各裝置取大的那個數字），金幣就不會被另一台蓋掉。 */
  const dev = () => { let d = LS.get('learn601_dev', ''); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 9); LS.set('learn601_dev', d); } return d; };
  const sumOf = o => Object.values(o || {}).reduce((a, n) => a + (+n || 0), 0);
  const coinOf = p => Math.max(0, Math.round((p.cl.b || 0) + sumOf(p.cl.e) - sumOf(p.cl.s)) + Math.floor(sumOf(p.cl.ag)/1000));
  function coinAdd(p, n) {
    if (!p.cl) p.cl = { b: p.coin || 0, e: {}, s: {} };
    p.cl.e = p.cl.e || {}; p.cl.s = p.cl.s || {}; const d = dev();
    if (n > 0) p.cl.e[d] = (p.cl.e[d] || 0) + n; else if (n < 0) p.cl.s[d] = (p.cl.s[d] || 0) - n;
    p.coin = coinOf(p); p.u = Date.now();
    if ((typeof stage330==='undefined'||!stage330) && typeof window.paintRes === 'function') setTimeout(() => { try { window.paintRes(); } catch (e) { } }, 0);   // 上面的金幣跟著變
  }
  /* 一次性的獎勵（例如每週任務）：帳本記在「這個獎勵」自己的那一格，不記在裝置那格。
     兩台裝置斷線時都發了同一個獎勵，合併時同一格取大的，只算一次。 */
  function coinOnce(p, key, n) {
    if (!p.cl) p.cl = { b: p.coin || 0, e: {}, s: {} };
    p.cl.e = p.cl.e || {}; p.cl.s = p.cl.s || {}; if ((p.cl.e[key] || 0) >= n) return false;
    p.cl.e[key] = n; p.coin = coinOf(p); p.u = Date.now();
    if ((typeof stage330==='undefined'||!stage330) && typeof window.paintRes === 'function') setTimeout(() => { try { window.paintRes(); } catch (e) { } }, 0);
    return true;
  }
  /* 平板上的和雲端的寵物資料合在一起：其他東西用比較新的那一份，金幣帳本兩邊合起來 */
  // 同一件名片商品在兩台裝置同時確認，合併時共用一次扣款。
  function coinSpendOnce(p, key, n, cumulative=false) {
    if(typeof needConnection==='function'&&!needConnection())return false;
    p.cl ||= { b: p.coin || 0, e: {}, s: {} };
    p.cl.s ||= {};
    if ((!cumulative&&p.cl.s[key]) || coinOf(p) < n) return false;
    p.cl.s[key] = (cumulative?(+p.cl.s[key]||0):0)+n;
    coinAdd(p, 0);
    return true;
  }
  const CRYSTALS = { math: '數學', zh: '國語', en: '英語', sci: '自然', soc: '社會' };
  const CRYSTAL_KEYS = Object.keys(CRYSTALS), CRYSTAL_CAP = 5, CRYSTAL_TARGET = 10, BREAK_PRICE = 1500;
  const taipeiDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' });
  const crystalDay = () => taipeiDay.format(typeof srvNow === 'function' ? srvNow() : Date.now());
  const canEarnCrystal = p => p?.st === 'pet' && Object.prototype.hasOwnProperty.call(SKILL, p.sp) && lvOf(p.xp || 0).lv >= MAXLV && !p.bts?.[p.sp];
  const crystalIcon = subj => `<img class="pbticon" src="img/ui/crys-${subj}.webp" alt="">`;
  function crystalCount(p, subj) {
    // 調換裝置後，第二台可能長時間離線，兩邊各領了一顆才會超出上限。
    // 依入帳順序套用上限，突破後也不會讓原先超出的舊結晶重新出現。
    const entries = Object.entries(p.crg || {}).filter(([key]) => key.endsWith('|' + subj));
    if (!entries.length) return 0;
    const events = entries.map(([key, when]) => ({
      time: when > 1 ? when : Date.parse(key.slice(0, 10) + 'T23:59:59+08:00'),
      delta: 1
    }));
    for (const entry of Object.values(p.crs || {})) {
      if (entry?.n?.[subj]) events.push({ time: entry.t, delta: -entry.n[subj] });
    }
    events.sort((a, b) => a.time - b.time || b.delta - a.delta);
    return events.reduce((n, { delta }) => Math.min(CRYSTAL_CAP, Math.max(0, n + delta)), 0);
  }
  const crystalProgress = (p, subj) => Object.values(p.crc?.n || {}).reduce((n, row) => n + (row[subj] || 0), 0);
  function claimCrystal(p, day, subj) {
    const key = day + '|' + subj;
    if (p.crg?.[key] || crystalCount(p, subj) >= CRYSTAL_CAP || crystalProgress(p, subj) < CRYSTAL_TARGET) return false;
    (p.crg ||= {})[key] = day === crystalDay() ? srvNow() : Date.parse(day + 'T23:59:59+08:00');
    return true;
  }
  function recordCrystal(p, res, subj) {
    if (res !== 'ok' || !Object.prototype.hasOwnProperty.call(CRYSTALS, subj) || !canEarnCrystal(p)) return;
    const day = crystalDay(), key = day + '|' + subj;
    if (p.crg?.[key] || crystalCount(p, subj) >= CRYSTAL_CAP) return;
    if (p.crc?.d !== day) p.crc = { d: day, n: {} };
    const row = (p.crc.n ||= {})[dev()] ||= {};
    row[subj] = (row[subj] || 0) + 1;
    if (!claimCrystal(p, day, subj)) return;
    if (round) (round.crys ||= []).push(subj);
    toast(`得到 1 顆${CRYSTALS[subj]}結晶（${crystalCount(p, subj)}/${CRYSTAL_CAP}）`);
  }

  function mergeCrystals(p, other) {
    for (const key of ['crg', 'crs', 'bts']) {
      if (!other[key]) continue;
      const data = p[key] = { ...p[key] };
      for (const [id, val] of Object.entries(other[key])) {
        if(val==null)continue;
        if (!data[id] || (key === 'crs' && val.t < data[id].t) || ((key === 'bts' || key === 'crg') && val < data[id])) data[id] = val;
      }
    }
    const a = p.crc, b = other.crc;
    if (b && (!a || b.d > a.d)) p.crc = { d: b.d, n: Object.fromEntries(Object.entries(b.n || {}).map(([d, row]) => [d, { ...row }])) };
    if (a && b && a.d === b.d) {
      const n = Object.fromEntries(Object.entries(a.n || {}).map(([d, row]) => [d, { ...row }]));
      for (const [device, row] of Object.entries(b.n || {})) {
        if(!row||typeof row!=='object')continue;
        const dest = n[device] ||= {};
        for (const subj of CRYSTAL_KEYS) if (row[subj] > (dest[subj] || 0)) dest[subj] = row[subj];
      }
      p.crc = { d: a.d, n };
    }
    if (p.crc) for (const subj of CRYSTAL_KEYS) claimCrystal(p, p.crc.d, subj);
  }

  function breakthroughEligible(p, sp) {
    if (!p || !Object.prototype.hasOwnProperty.call(SKILL, sp) || p.bts?.[sp]) return false;
    const pet = p.st === 'pet' && p.sp === sp ? p : p.box?.[sp];
    return !!pet && lvOf(pet.xp || 0).lv >= MAXLV;
  }

  const hasBreakMaterials = p => CRYSTAL_KEYS.every(subj => crystalCount(p, subj) >= CRYSTAL_CAP)
    && (p.cl ? coinOf(p) : p.coin || 0) >= BREAK_PRICE;

  // The Firebase transaction recalculates the available balance on every retry.
  function spendBreakthrough(p, sp, stamp) {
    if (!breakthroughEligible(p, sp) || !hasBreakMaterials(p)) return false;
    p.cl ||= { b: p.coin || 0, e: {}, s: {} };
    (p.cl.s ||= {})['bt_' + sp] = BREAK_PRICE;
    p.coin = coinOf(p);
    (p.crs ||= {})[sp] = { t: stamp, n: Object.fromEntries(CRYSTAL_KEYS.map(k => [k, CRYSTAL_CAP])) };
    (p.bts ||= {})[sp] = stamp;
    return true;
  }

  // v250: guard rewards use bounded per-device counters; old per-question keys have no device ID.
  const oldGuardQuestion=k=>/^aq:\d{4}-\d{2}-\d{2}:/.test(k);
  const oldGuardPerfect=k=>/^aq:perfect:\d{4}-\d{2}-\d{2}:/.test(k);
  function guardianJoyPrune(p){if(!p?.agj)return;const d=new Date();d.setDate(d.getDate()-30);const cut=dkey(d);for(const k of Object.keys(p.agj))if(k<cut)delete p.agj[k]}
  function guardianCompact(p){
    if(!p)return p;
    const E=p.xl?.e;
    if(E){const old={};for(const k of Object.keys(E)){if(!oldGuardQuestion(k))continue;for(const [sp,n] of Object.entries(E[k]||{}))old[sp]=(old[sp]||0)+(+n||0);delete E[k]}if(Object.keys(old).length){const L=E['aq:legacy'] ||= {};for(const [sp,n] of Object.entries(old))L[sp]=Math.max(+L[sp]||0,n)}}
    const cl=p.cl;
    if(cl){let old=0,perfect=0;for(const k of Object.keys(cl.ag||{})){if(!oldGuardQuestion(k))continue;old+=+cl.ag[k]||0;delete cl.ag[k]}for(const k of Object.keys(cl.e||{})){if(!oldGuardPerfect(k))continue;perfect+=1000*(+cl.e[k]||0);delete cl.e[k]}if(old||perfect){const L=cl.ag ||= {};if(old)L['aq:legacy']=Math.max(+L['aq:legacy']||0,old);if(perfect)L['aq:legacy-perfect']=Math.max(+L['aq:legacy-perfect']||0,perfect)}}
    guardianJoyPrune(p);return p
  }
  const LOOK = ['h', 'g', 'k', 'b', 'x', 'room', 'nm', 'ajm'];   // 外觀：換的時候記 p.lu（最後換造型的時間）
  const eggList=x=>Object.values(x&&typeof x==='object'?x:{}).filter(e=>e&&typeof e==='object');
  // 舊總數只算一次。每台平板只累加自己的分量，週次 bw 仍以週為單位。
  const achKeys = ['wb','hv','fh'];
  function mergeCounters(a,b) {
    const base={}, devices={};
    for(const p of [a,b]) {
      for(const k of achKeys) {
        const old=p.al?.b?.[k] ?? p.ach?.[k] ?? 0;
        base[k]=Math.max(base[k]||0,old);
      }
      for(const [id,row] of Object.entries(p.al?.e||{})){
        const d=devices[id] ||= {};
        for(const k of achKeys) if(row?.[k]>0)d[k]=Math.max(d[k]||0,row[k]);
      }
    }
    return {b:base,e:devices};
  }
  function applyCounters(p,al){
    p.al=al;
    for(const k of achKeys){
      const total=Object.values(al.e).reduce((n,row)=>n+(row[k]||0),al.b[k]);
      if(total || k in p.ach)p.ach[k]=Math.max(total,p.ach[k]||0);
    }
  }
  function addCounter(p,k,n){
    const al=mergeCounters(p,p),d=al.e[DEV] ||= {};
    d[k]=(d[k]||0)+n;
    applyCounters(p,al);
  }
  const petOf = (p, sp) => p.st === 'pet' && p.sp === sp ? p : p.box?.[sp];
  function restoreColors(p) {
    if (!p?.cl?.s) return p;
    for (const sp of [p.sp, ...Object.keys(p.box || {})]) {
      const pet = petOf(p, sp);
      if (!pet || !sp) continue;
      for (let i = 1; i < XS.length; i++) {
        if (p.cl.s['shop_xo_' + sp + '_' + i] >= XS[i].p) (pet.xo ||= {})[i] = 1;
      }
    }
    return p;
  }
  // 舊版一次只能有一顆普通蛋。用當時已收集的初始種類識別這一輪，合併前固定下來。
  const starterOwned = (p, k) => p.dex?.[k] || petOf(p, k);
  function tagEggs(p) {
    if (!p?.eggs) return;
    const eggs = eggList(p.eggs);
    let n = 0;
    for (const e of eggs) if (e.t === 0 && !e.sp && !e.eid) {
      const sources = SP_KEYS.filter(k => petOf(p,k)?.e18);
      const id = sources.length === 1 ? 'lv18_' + sources[0] : '';
      e.eid = id && !p.eggDone?.[id] && !eggs.some(x => x.eid === id)
        ? id : 'old_' + STARTERS.filter(k => starterOwned(p,k)).join('_') + '_' + n++;
    }
    if (p.eggDone && eggs.some(e => e.t === 0 && p.eggDone[e.eid])) {
      p.eggs = eggs.filter(e => e.t !== 0 || !p.eggDone[e.eid]);
    }
  }
  function mergeNormalEggs(p, other) {
    tagEggs(p); tagEggs(other);
    const done = {...p.eggDone, ...other.eggDone};
    const pending = new Map();
    for (const [src, peer] of [[p,other],[other,p]]) {
      for (const e of eggList(src.eggs)) {
        if (e.t !== 0 || !e.eid) continue;
        // 舊版孵蛋不寫收據。只有對方也領過這份獎、蛋已不在且多了初始寵物才視為孵過。
        const sources = String(e.eid).startsWith('lv18_') ? [e.eid.slice(5)] :
          SP_KEYS.filter(k => petOf(src,k)?.e18);
        if (sources.length && sources.every(k => petOf(peer,k)?.e18) &&
            !eggList(peer.eggs).some(x => x.t === 0) &&
            STARTERS.some(k => starterOwned(peer,k) && !starterOwned(src,k))) done[e.eid] = 1;
        if (!pending.has(e.eid) || e.ex > pending.get(e.eid).ex) pending.set(e.eid,e);
      }
    }
    if (Object.keys(done).length) p.eggDone = done;
    for (const key of Object.keys(done)) pending.delete(key);
    return pending;
  }
  function mergePet(a, b) {
    if (!a || !b) { tagEggs(a || b); return restoreColors(guardianCompact(a || b)); }
    guardianJoyPrune(a);guardianJoyPrune(b);
    const xa = a.xl, xb = b.xl;
    /* 兩份不是同一隻（pb 建立時間不同）：通常是新平板、清過資料，雲端還沒讀回來就先開了一份空的。
       這時不能看誰比較新，要留進度比較多的那一份（不然高等的寵物會被空的蛋蓋掉） */
    /* 進度分數：孵出來 > 圖鑑、寵物屋的隻數 > 所有寵物的經驗加起來（這些都只會增加，不會減少） */
    const sc = p => (p.st === 'pet' ? 1e9 : 0) + (Object.keys(p.dex || {}).length + Object.keys(p.box || {}).length) * 1e7 + (p.xp || 0) + Object.values(p.box || {}).reduce((t, x) => t + ((x && x.xp) || 0), 0);
    /* 已經孵出來的寵物一定贏過還沒孵的蛋（2026-11：舊版平板開了一份沒有 pb 的空蛋，兩邊都沒有 pb 時會被當成同一隻、比新舊就把寵物蓋掉了） */
    const pk = (a.st === 'pet') !== (b.st === 'pet') ? (a.st === 'pet' ? a : b) : null;
    /* 2026-11：不管是不是同一份，都留「進度比較多」的那份（另一台比較新、但進度比較少＝那台是舊資料或空的，不能蓋過來）；進度一樣才看誰比較新 */
    const sa = sc(a), sb = sc(b), pick = pk || (sa !== sb ? (sb > sa ? b : a) : ((b.u || 0) > (a.u || 0) ? b : a)), other = pick === a ? b : a;
    const la = pick.cl || { b: pick.coin || 0 }, lb = other.cl || { b: other.coin || 0 }, mx = (x, y) => { const o = Object.assign({}, x); for (const k in y || {}) o[k] = Math.max(o[k] || 0, y[k] || 0); return o; };
    pick.cl = { b: Math.max(la.b || 0, lb.b || 0), e: mx(la.e, lb.e), s: mx(la.s, lb.s) }; if(la.ag||lb.ag)pick.cl.ag=mx(la.ag,lb.ag);pick.coin = coinOf(pick);
    /* 兩台裝置都有動過：買過的東西兩邊合起來；造型（帽子、眼鏡、房間、顏色）看哪一邊最後換的，
       不然在 A 台換的造型，會被 B 台比較新的整份資料蓋回去（看起來像「換了沒變」） */
    const un = k => { if (other[k] && typeof other[k] === 'object') pick[k] = Object.assign({}, other[k], pick[k] || {}); };
    const pending = mergeNormalEggs(pick, other);
    ['own', 'rooms', 'dex', 'got', 'fo'].forEach(un);
    if ((other.fzu || 0) > (pick.fzu || 0)) { pick.fz = other.fz; pick.fzu = other.fzu; }   // 房間擺設：看哪一台最後擺的
    if ((other.fau || 0) > (pick.fau || 0)) { pick.fa = other.fa; pick.fau = other.fau; }   // 擺設的大小、位置：看哪一台最後調的
    const counters=mergeCounters(pick,other);
    const ach = Object.assign({}, other.ach || {}, pick.ach || {}); for (const k in other.ach || {}) if (typeof other.ach[k] === 'number' && typeof ach[k] === 'number') ach[k] = Math.max(ach[k], other.ach[k]); pick.ach = ach; applyCounters(pick,counters);
    /* 另一台孵出來的寵物、拿到的蛋不能被蓋掉（不然圖鑑有、寵物屋卻沒有；或任務達成了蛋卻不見） */
    const box = Object.assign({}, pick.box || {}); for (const k in other.box || {}) if (!box[k] && k !== pick.sp) box[k] = other.box[k]; if (other.sp && other.st === 'pet' && other.sp !== pick.sp && !box[other.sp] && pick.st === 'pet') { const o = {}; PF.forEach(k => { if (other[k] !== undefined) o[k] = other[k]; }); box[other.sp] = o; } pick.box = box;
    for (const sp of [pick.sp, ...Object.keys(box)]) {
      const dest = petOf(pick,sp), src = petOf(other,sp);
      if (!dest || !src) continue;
      for (const i in src.xo || {}) if (src.xo[i]) (dest.xo ||= {})[i] = src.xo[i];
      if (src.e18) dest.e18 = 1;
    }
    const eg = [];
    for (const e of eggList(pick.eggs)) {
      if (e.t !== 0 || !e.eid) eg.push(e);
      else if (pending.has(e.eid)) { eg.push(pending.get(e.eid)); pending.delete(e.eid); }
    }
    for (const e of eggList(other.eggs)) {
      if (e.t === 0 && pending.has(e.eid)) { eg.push(pending.get(e.eid)); pending.delete(e.eid); }
      else if (e.sp && !eg.some(x => x.sp === e.sp) && !(pick.dex || {})[e.sp] && pick.sp !== e.sp && !box[e.sp]) eg.push(e);
    }
    pick.eggs = eg;
    if ((other.lu || 0) > (pick.lu || 0) && other.sp === pick.sp && other.st === pick.st) { LOOK.forEach(k => { pick[k] = other[k]; }); pick.lu = other.lu; }
    /* 2026-11-26 帶哪一隻在身邊：看哪一台最後「換寵物」（su）。以前看整份資料誰比較新，另一台還帶著舊寵物、只是有在練習，就會把剛換的寵物換回去 */
    if ((other.su || 0) > (pick.su || 0) && other.st === 'pet' && pick.st === 'pet' && other.sp && other.sp !== pick.sp && pick.box && pick.box[other.sp]) {
      const r = pick.box[other.sp], cur = {}; PF.forEach(k => { if (pick[k] != null) cur[k] = pick[k]; });
      pick.box[pick.sp] = cur; PF.forEach(k => delete pick[k]); Object.assign(pick, r); pick.sp = other.sp; delete pick.box[other.sp];
    }
    if ((other.su || 0) > (pick.su || 0)) pick.su = other.su;
    if (xa || xb) { const L = { b: {}, e: {} }; for (const X of [xa, xb]) { if (!X) continue; for (const k in X.b || {}) L.b[k] = Math.max(L.b[k] || 0, +X.b[k] || 0); for (const d in X.e || {}) { const m = L.e[d] = L.e[d] || {}; for (const k in X.e[d] || {}) m[k] = Math.max(m[k] || 0, +X.e[d][k] || 0); } } pick.xl = L; }   // 經驗帳本兩邊合起來
    // Merge the daily guardian joy receipt once; old transient joy is not restored over later care.
    if(pick.agj||other.agj){const receipts={...pick.agj};for(const [d,x] of Object.entries(other.agj||{})){if(!x||receipts[d])continue;receipts[d]=x;if(pick.st==='pet'&&pick.sp===x.sp&&(+x.t||0)>(pick.jt||0)){pick.joy=Math.min(100,(pick.joy||0)+(+x.n||0));pick.jt=x.t}}pick.agj=receipts}
    guardianCompact(pick);if(pick.xl)xpFix(pick);pick.coin=coinOf(pick);
    mergeCrystals(pick, other);
    return restoreColors(pick);
  }
  function P() {
    if (!sum) return null;
    if (!sum.pet) sum.pet = { st: 'egg', ex: 0, coin: START_COIN, xp: 0, own: {}, v: 2, u: 0, pb: Date.now() };   // 新的空寵物：u 0、pb 記建立時間（合併時不會蓋掉雲端原本的寵物）
    const p = sum.pet; if (!p.cl) p.cl = { b: p.coin || 0, e: {}, s: {} }; p.cl.e = p.cl.e || {}; p.cl.s = p.cl.s || {};   // 雲端存回來時空的 {} 會不見
    if (typeof p.skw === "number" && Math.abs(p.skw) < 1e-6) p.skw = 0;
    guardianCompact(p);
    if (p.v !== 2) migrate(p);
    if (TST() && coinOf(p) < 50000) coinAdd(p, 99999 - coinOf(p));
    if (!p.iv) {   // 配件改版（脖子、背後 → 腳下、身邊）：買過的退錢、穿著的脫下來
      p.iv = 1; let n = 0; p.own = p.own || {};
      Object.keys(OLD_ITEMS).forEach(id => { if (p.own[id]) { n += OLD_ITEMS[id]; delete p.own[id]; } });
      const off = r => { if (r && OLD_ITEMS[r.k]) r.k = ''; if (r && (OLD_ITEMS[r.b] || (r.b && !ITEMS[r.b]))) r.b = ''; };
      off(p); Object.values(p.box || {}).forEach(off);
      if (n) { coinAdd(p, n); p.refund2 = n; } p.u = Date.now();
    }
    p.box = p.box || {}; if(!Array.isArray(p.eggs)||p.eggs.some(e=>e==null))p.eggs=eggList(p.eggs); p.dex = p.dex || {}; p.got = p.got || {}; p.ach = p.ach || {}; p.own = p.own || {}; p.rooms = p.rooms || {};
    tagEggs(p);
    return restoreColors(p);
  }
  /* 舊版的寵物換到新版：等級不會掉（照新版同一個等級換算經驗），以前買的顏色退錢 */
  function migrate(p) {
    if (p.st === 'pet' && SPECIES[p.sp]) {
      let lv = 1, x = p.xp || 0; const on = l => 50 + 25 * (l - 1); while (x >= on(lv) && lv < 99) { x -= on(lv); lv++; }
      const frac = x / on(lv); lv = Math.min(MAXLV, lv); p.xp = cum(lv) + Math.round(frac * xpNeed(lv));
      p.dex = Object.assign({}, p.dex, { [p.sp]: 1 });
    }
    if (p.cols) { const n = Object.keys(p.cols).filter(i => p.cols[i] && +i !== OLD_DEF[p.sp]).length; if (n) { coinAdd(p, n * OLD_COLOR_PRICE); p.refund = n * OLD_COLOR_PRICE; } delete p.cols; }
    delete p.c; p.x = 0; p.xo = {}; p.v = 2; p.u = Date.now();
  }
  /* 飽足、開心只有上學日才下降：從上次變動那天到今天，過了幾個星期一～五（再多也一樣，最低停在 FLOOR） */
  /* 2026-11-23 學生說「飽足、開心都不會掉，沒感覺」→ 改成每天白天（6～22 點）每小時慢慢降，週末也一樣：
     飽足每小時 -3、開心每小時 -2（一整天約 -48、-32），晚上睡覺不降。練習答對每天最多各加 30，想一直保持就要餵食、陪牠玩 */
  const RATE_F = 3, RATE_J = 2, PRAC_CAP = 30, H = 3600000;
  const awakeH = t => { if (!t) return 0; const now = Date.now(); if (t >= now) return 0; const d = new Date(t); d.setHours(0, 0, 0, 0); let s = 0;
    for (let i = 0; i < 10 && d.getTime() < now; i++) { { const a = Math.max(t, d.getTime() + 6 * H), b = Math.min(now, d.getTime() + 22 * H); if (b > a) s += b - a; } d.setDate(d.getDate() + 1); }
    return s / H; };
  const fullNow = p => Math.max(FLOOR, Math.min(100, Math.round((p.full ?? 80) - awakeH(p.ft) * RATE_F)));
  const joyNow = p => Math.max(FLOOR, Math.min(100, Math.round((p.joy ?? 80) - awakeH(p.jt) * RATE_J)));
  const setFull = (p, v) => { p.full = Math.max(0, Math.min(100, v)); p.ft = Date.now(); };
  const setJoy = (p, v) => { p.joy = Math.max(0, Math.min(100, v)); p.jt = Date.now(); };
  const cared = p => p.st === 'pet' && fullNow(p) >= 50 && joyNow(p) >= 50;
  function moodOf(p) { if (night()) return 'sleep'; const f = fullNow(p), j = joyNow(p); return f < 25 || j < 25 ? 'sad' : f >= 60 && j >= 60 ? 'happy' : 'ok'; }
  /* 畫一隻寵物要的資料（自己的、寵物屋裡的、同學的都可以） */
  function look(p, extra) { return Object.assign({ sp: p.sp, h: p.h, g: p.g, k: p.k, b: p.b, x: p.x | 0, lv: p.lv != null ? p.lv : lvOf(p.xp || 0).lv, ajm: p.ajm, aj: p.aj, bt: p.bt || !!sum?.pet?.bts?.[p.sp] }, extra || {}); }   // ajm 自己調的配件位置、aj 同學公開的
  const mine = p => p.st === 'pet' ? [Object.assign({ sp: p.sp, on: 1 }, pick(p)), ...Object.entries(p.box).map(([sp, r]) => Object.assign({ sp }, r))] : [];
  const pick = p => { const r = {}; PF.forEach(k => { if (p[k] != null) r[k] = p[k]; }); return r; };
  const owned = (p, sp) => (p.st === 'pet' && p.sp === sp) || !!p.box[sp];
  function dexN() { const p = P(); return p ? Object.keys(p.dex).filter(k => SPECIES[k]).length : 0; }
  const maxLv = p => Math.max(1, ...mine(p).map(r => lvOf(r.xp || 0).lv));
  const nameOf = p => NAMES[p.nm | 0] || '寵物';
  function save(p) { p.u = Date.now(); saveSum(true); pub(p); }
  /* 公開給同學看的樣子：有變才上傳 */
  function publicPayload(p) {   // 唯讀產生當前外觀，供舊失敗紀錄重新上傳時使用
    if (!user || !p || p.st !== 'pet') return;
    const v = { sp: p.sp, nm: p.nm | 0, lv: lvOf(p.xp || 0).lv, c: p.x | 0, x: p.x | 0, h: p.h || '', g: p.g || '', k: p.k || '', b: p.b || '', dx: Object.keys(p.dex||{}).filter(k=>SPECIES[k]).length };   // 名片（頭像框、名牌、稱號）也一起發布，同學才看得到
    try { const L = window.lkOf ? lkOf(user.seat) : {}; if (L.fr) v.fr = L.fr; if (L.np) v.np = L.np; if (L.tt) v.tt = L.tt; } catch (e) { }
    if (artStage(v.sp, v.lv, p.bts?.[v.sp]) === 3) v.bt = 1;
    { const A = ajOf(p, p.sp, artStage(v.sp, v.lv, v.bt)), o = {}; if (A) for (const k of ['h', 'g', 'k', 'b']) { const U = ajClean(A[k]); if (U) o[k] = U; } if (Object.keys(o).length) v.aj = o; }   // 自己調的配件位置也公開，同學看到的一樣
    return v;
  }
  function pub(p, force) {
    const v=publicPayload(p);if(!v)return;
    const key = JSON.stringify(v);
    if (!force && LS.get('learn601_petpub_' + user.seat, '') === key) return;
    LS.set('learn601_petpub_' + user.seat, key); enqueue(`${ROOT}/pet/${user.seat}`, Object.assign({ t: Date.now() }, v), true);
  }

  /* ───────── 練習答完一題（learn.html 的 finish 會呼叫）：回傳拿到的金幣 ───────── */
  function gain(res, subj, mult = 1) {
    const p = P(); if (!p) return 0;
    recordCrystal(p, res, subj);
    const today = dkey(); if (p.dd !== today) { p.dd = today; p.dn = 0; }
    const right = !!GAIN[res]; let coin = 0, xp = 0, G = null, aqCoin=0, aqXp=0;
    if (right) { p.dn = (p.dn || 0) + 1; G = p.dn <= BOOST_N ? GAIN[res] : LATE[res]; coin = G[0]; xp = G[1];
      if (p.dn > BOOST_N && skillOn('turtle')) { const enhanced = !!p.bts?.turtle; coin = GAIN[res][0]; if (enhanced) { G = GAIN[res]; xp = G[1]; } if (p.skt !== today) { p.skt = today; skillFx('turtle', enhanced ? '接下來答對的金幣和經驗都不減半！' : '接下來答對的金幣不減半！'); } }   // 智慧龜
      if (mult !== 1 && Number.isFinite(mult) && mult >= 0) { const r = round || (gain._r = gain._r || {}); r.balC = (r.balC || 0) + coin * mult; r.balX = (r.balX || 0) + xp * mult; coin = Math.floor(r.balC + 1e-9); r.balC -= coin; xp = Math.floor(r.balX + 1e-9); r.balX -= xp; }   // v263 均衡學習：精熟 ×0.3、期中 ×0.5、數學 ×1.5（小數在這一回累加）
      aqCoin=coin;aqXp=xp;if (res === 'ok' && coin && skillOn('whale')) { p.skw = Math.round(((p.skw || 0) + coin * (p.bts?.whale ? 0.3 : 0.2)) * 10) / 10; const b = Math.floor(p.skw); if (b) { p.skw = Math.round((p.skw - b) * 10) / 10; coin += b; if (round && !round.skw) { round.skw = 1; skillFx('whale', `金幣多 ${b} 枚！`); } } } }   // 星空鯨
    /* 練習就是餵養：答對寵物就吃飽、開心；做滿每日任務再補一點 */
    if (right && p.st === 'pet') { if (!p.pg || p.pg.d !== today) p.pg = { d: today, f: 0, j: 0 };   // 練習加的飽足、開心：每天最多各 30
      const df = Math.min(res === 'ok' ? 2 : 1, PRAC_CAP - p.pg.f), dj = Math.min(1, PRAC_CAP - p.pg.j);
      if (df > 0) { p.pg.f += df; setFull(p, fullNow(p) + df); } if (dj > 0) { p.pg.j += dj; setJoy(p, joyNow(p) + dj); } }
    if(right)try{AQUA.captureQuestion(res,{coin:aqCoin,xp:p.st==='pet'?Math.round(aqXp*(cared(p)?CARE_K:1)):0,sp:p.st==='pet'?p.sp:'',whale:skillOn('whale')?(p.bts?.whale?.30:.20):0})}catch(e){};
    /* 每日任務獎勵：第 10 題答錯也要給，所以放在「答對才有」的外面 */
    if ((typeof todayDone === 'function' ? todayDone(today) : ((sum.days || {})[today] || 0) >= GOAL) && p.gd !== today) { p.gd = today; const k2 = skillLv('lion') + 1; xp += DAY_XP * k2; coin += DAY_COIN * k2; if (k2 > 1) setTimeout(() => skillFx('lion', `每日任務獎勵 ${k2} 倍：金幣 +${DAY_COIN * k2}`), 900); if (round) round.pday = DAY_XP * k2; if (p.st === 'pet') { setFull(p, fullNow(p) + DAY_FILL); setJoy(p, joyNow(p) + DAY_FILL); } }
    if (right) { try { const wk = bossWk(); if (p.ach.bk !== wk) { p.ach.bk = wk; p.ach.bw = (p.ach.bw || 0) + 1; } } catch (e) { } wishHit(p); }
    if (!coin && !xp) { wishTick(p); p.u = Date.now(); return 0; }
    if (coin) coinAdd(p, coin); if (round) round.pc = (round.pc || 0) + coin;
    if (p.st === 'egg') {
      const was = p.ex || 0; p.ex = was + xp;
      if (was < EGG_NEED[0] && p.ex >= EGG_NEED[0]) toast('🥚 你的蛋在動了！快去「寵物」看看');
    } else {
      xp = Math.round(xp * (cared(p) ? CARE_K : 1));
      const b = lvOf(p.xp || 0).lv, mb = maxLv(p); xpL(p, p.sp, xp); p.xp = (p.xp || 0) + xp; if (round) round.px = (round.px || 0) + xp;
      const a = lvOf(p.xp).lv;
      const e = p.eggs[0]; if (e && G) { const need = EGG_NEED[e.t | 0], w = e.ex || 0; e.ex = Math.min(need, w + G[1]); if (w < need && e.ex >= need) setTimeout(() => toast(`🥚 蛋籃裡的${EGG_N[e.t | 0]}要孵化了！去「寵物屋」看看`), 2200); }
      if (a > b) levelUp(p, b, a, mb);
    }
    checkAch(p); wishTick(p); p.u = Date.now(); pub(p);
    return coin;
  }
  /* ───────── 今日願望 ─────────
     p.wish = {d 哪一天, k 種類(wb 訂正錯題、new 沒開始的單元、low 星星少的單元、sub 這週沒碰的科目), u 單元代號, s 科目, t 顯示的名字, need 要幾題, n 做了幾題, ok 學習願望完成, care 陪過寵物}
     p.hw = {w 哪一週, n 幾顆愛心, d 上次拿愛心的那天, g 這週的禮物領了沒} */
  const WISH_XP = 20, WISH_COIN = 10, HEART_NEED = 5;
  const seedOf = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
  function makeWish(p, today) {
    const r0 = seedOf(today + '|' + (user ? user.seat : 0)), one = A => A[r0 % A.length], last = p.wish ? p.wish.k : '';
    const seen = u => (sum.dn && sum.dn[u.key]) || (sum.best && sum.best[u.key] != null), label = u => `${subjOf(u.s).n}「${u.nav || u.name}」`, best = u => starN(sum.best[u.key] || 0);
    const U = UN.filter(u => u.g && live(u) && uqN(u.key) < UNIT_CAP), W = wbLive().length, C = [];
    if (W) C.push({ k: 'wb', need: Math.min(3, W) });
    const N = U.filter(u => !seen(u)); if (N.length) { const u = one(N); C.push({ k: 'new', u: u.key, t: label(u), need: 5 }); }
    const S = U.filter(u => seen(u) && best(u) < 3); if (S.length) { const m = Math.min(...S.map(best)), u = one(S.filter(x => best(x) === m)); C.push({ k: 'low', u: u.key, t: label(u), need: 5 }); }
    const ago = Date.now() - 7 * 864e5, R = sum.rh || {}, recent = k => (R[k] || []).some(x => x.t > ago);
    const J = SUBJ.filter(S => mixOf(S.k)), old = J.filter(S => !recent(mixOf(S.k).key) && !UN.some(u => u.s === S.k && recent(u.key))), sj = one(old.length ? old : J);
    if (sj) C.push({ k: 'sub', s: sj.k, t: sj.n, need: 5 });
    const L = C.filter(c => c.k !== last), c = W >= 5 && last !== 'wb' ? C[0] : one(L.length ? L : C);
    return Object.assign({}, c, { d: today, n: 0 });
  }
  function wishToday(p) { const today = dkey(); if (!p.wish || p.wish.d !== today) p.wish = makeWish(p, today); return p.wish; }
  const wishSay = w => w.k === 'wb' ? `幫我把錯題本訂正 ${w.need} 題！` : w.k === 'new' ? `我想看你挑戰${w.t}，答對 ${w.need} 題！` : w.k === 'low' ? `${w.t}再練一下，答對 ${w.need} 題！` : `好久沒練${w.t}了，答對 ${w.need} 題！`;
  const wishParts = p => { const w = wishToday(p), a = typeof todayDone === 'function' ? todayDone() : ((sum.days || {})[dkey()] || 0) >= GOAL, b = !!w.ok, c = !!w.care || p.st === 'egg'; return { w, a, b, c, n: (a ? 1 : 0) + (b ? 1 : 0) + (p.st === 'egg' ? 0 : c ? 1 : 0), all: a && b && c }; };
  const heartsOf = p => { const wk = bossWk(); if (!p.hw || p.hw.w !== wk) p.hw = { w: wk, n: 0, d: '', g: 0 }; return p.hw; };
  /* 這一題算不算學習願望（答對才算）；訂正錯題由 note('wb') 算 */
  function wishHit(p) {
    const w = wishToday(p), q = round && round.qs && round.qs[cur]; if (!q || w.ok || w.k === 'wb') return;
    const U = q.uk && UN.find(u => u.key === q.uk); if (!U) return;
    if ((w.u && U.key === w.u) || (w.s && U.s === w.s)) w.n = (w.n || 0) + 1;
  }
  /* 2026-11 寵物經驗記帳：xl.b＝開始記帳時每隻寵物的經驗、xl.e[裝置][寵物]＝這台之後加了多少。
     兩台裝置（或 iPad 主畫面＋Safari）都有練習時，合併後經驗＝起點＋每台加的，不會只留一邊 */
  function xpL(p, sp, n, receipt=null) {
    if (!n || !sp || (TST()&&!receipt)) return n||0; const D = receipt || (typeof DEV !== 'undefined' ? DEV : 'x');
    if (!p.xl) { const b = {}; if (p.st === 'pet' && p.sp) b[p.sp] = p.xp || 0; for (const k in p.box || {}) if (p.box[k]) b[k] = p.box[k].xp || 0; p.xl = { b, e: {} }; }
    p.xl.e = p.xl.e || {}; const m = p.xl.e[D] = p.xl.e[D] || {};const old=+m[sp]||0;m[sp]=old+n;return n;
  }
  function xpFix(p) {
    const L = p && p.xl; if (!L) return; const t = {};
    for (const k in L.b || {}) t[k] = +L.b[k] || 0;
    for (const d in L.e || {}) for (const k in L.e[d] || {}) t[k] = (t[k] || 0) + (+L.e[d][k] || 0);
    for (const k in t) { if (p.st === 'pet' && p.sp === k) { if (t[k] > (p.xp || 0)) p.xp = t[k]; } else if (p.box && p.box[k] && t[k] > (p.box[k].xp || 0)) p.box[k].xp = t[k]; }
  }
  function guardCoin(key,milli){const p=P();if(!p||!milli)return {coin:0,added:false};const old=coinOf(p);p.cl.ag ||= {};const D='aq:'+dev();p.cl.ag[D]=(+p.cl.ag[D]||0)+milli;p.coin=coinOf(p);p.u=Date.now();return {coin:Math.max(0,p.coin-old),added:true}}
  function guardXP(sp,key,n){const p=P();if(!p||p.st!=='pet'||!sp||!n)return 0;const target=p.sp===sp?p:p.box?.[sp];if(!target)return 0;const mb=maxLv(p),b=lvOf(target.xp||0).lv,delta=xpL(p,sp,n,'aq:'+dev());if(!delta)return 0;target.xp=(target.xp||0)+delta;if(target===p){const a=lvOf(p.xp).lv;if(a>b)levelUp(p,b,a,mb);checkAch(p)}p.u=Date.now();return delta}
  function guardJoy(d,n){const p=P();if(!p||p.st!=='pet'||!n)return 0;p.agj ||= {};if(p.agj[d])return 0;const old=joyNow(p),v=Math.min(100,old+n);setJoy(p,v);p.agj[d]={n,sp:p.sp,t:p.jt};p.u=Date.now();return Math.max(0,Math.round(v-old))}
  function giveXp(p, n) {
    if (p.st === 'egg') { p.ex = (p.ex || 0) + n; return; }
    const b = lvOf(p.xp || 0).lv, mb = maxLv(p); xpL(p, p.sp, n); p.xp = (p.xp || 0) + n; const a = lvOf(p.xp).lv; if (a > b) levelUp(p, b, a, mb);
  }
  function wishTick(p) {
    const { w } = wishParts(p);
    if (!w.ok && ((w.n || 0) >= w.need || (w.k === 'wb' && !wbLive().length))) {
      w.ok = 1; coinAdd(p, WISH_COIN); giveXp(p, WISH_XP); p.u = Date.now();
      setTimeout(() => { try { toast(`🐾 學習願望完成！經驗 +${WISH_XP}、🪙+${WISH_COIN}`); sfx.ticket(); } catch (e) { } }, 500);
    }
    const P2 = wishParts(p), H = heartsOf(p), today = dkey();
    if (P2.all && H.d !== today) {
      H.d = today; H.n = (H.n || 0) + 1; p.u = Date.now();
      let t = `❤️ 今日大滿足！本週愛心 ${Math.min(H.n, HEART_NEED)} / ${HEART_NEED}`;
      if (H.n >= HEART_NEED && !H.g) {
        H.g = 1; const g = LIM.find(([id]) => !p.own[id]);
        if (g) { p.own[g[0]] = 1; t = `🎁 集滿 ${HEART_NEED} 顆愛心！得到限定配件「${g[2]}」，去衣櫃換上吧！`; } else { coinAdd(p, 100); t = `🎁 集滿 ${HEART_NEED} 顆愛心！得到 🪙100`; }
      }
      setTimeout(() => { try { toast(t); sfx.win(); confetti(80); } catch (e) { } }, 2800);
    }
    const e = document.getElementById('wish'); if (e) e.replaceWith(wishCard(e.classList.contains('np')));
  }
  function careMark(p) { const w = wishToday(p); if (w.care) return; w.care = 1; wishTick(p); }
  function wishCard(noPic) {
    const p = P(), { w, a, b, c } = wishParts(p), n = typeof tdProgress === 'function' ? tdProgress().n : Math.min(((sum.days || {})[dkey()] || 0), GOAL), H = heartsOf(p), egg = p.st === 'egg', nm = egg ? '蛋蛋' : nameOf(p);
    const C = el('div', 'cd' + (noPic ? ' np' : ''), ''); C.id = 'wish';
    /* 愛心、勾選框用平台自己的圖示（2026-11 介面優化包）；有幾顆的文字由旁邊的「集滿 5 顆」和 title 說明 */
    const hn = Math.min(H.n || 0, HEART_NEED), hi = on => `<img class="whi" src="img/ui/ui-wish-heart-${on ? 'filled' : 'empty'}.webp" alt="">`;
    const hearts = `<span class="whs" title="本週愛心 ${hn} / ${HEART_NEED}">${hi(1).repeat(hn)}${hi(0).repeat(HEART_NEED - hn)}</span>`;
    const row = (k, on, txt, pr) => `<button class="wr${on ? ' d' : ''}" data-w="${k}"${on ? ' disabled' : ''}><i><img class="wti" src="img/ui/ui-task-${on ? 'complete' : 'pending'}.webp" alt="${on ? '已完成' : '未完成'}"></i><span>${txt}</span>${pr ? `<b>${pr}</b>` : ''}${on ? '' : '<u>▶</u>'}</button>`;
    C.innerHTML = `${noPic ? '' : `<div class="wv">${egg ? eggSVG(Math.min(1, (p.ex || 0) / EGG_NEED[0]), '') : petArt(look(p, { mood: moodOf(p) }))}</div>`}<div class="wi"><div class="wt"><span>🐾 ${nm}的今日願望</span><small>${H.g ? '本週禮物領到了 🎁' : `<em>${hearts}</em> 集滿 ${HEART_NEED} 顆送限定配件`}</small></div>
      ${row(1, a, (typeof tdProgress === 'function' && !tdProgress().old) ? '完成今日任務' : `練習 ${GOAL} 題`, a ? '' : `${n}/${GOAL}`)}${row(2, b, wishSay(w), b ? '' : `${Math.min(w.n || 0, w.need)}/${w.need}`)}${egg ? '' : row(3, c, night() ? `摸摸${nm}的頭，陪牠睡覺` : `陪${nm}：餵點心或一起玩`)}</div>`;
    lpHelpAttach(C.querySelector('.wt > span'),'wish',false);
    C.querySelectorAll('.wr:not(.d)').forEach(B => tap(B, () => {
      const k = +B.dataset.w;
      if (k === 1) startPractice((mixOf(subj) || MIX).key);
      else if (k === 2) { if (w.k === 'wb') startPractice('wb'); else if (w.u) { const i = UN.findIndex(u => u.key === w.u); if (i >= 0) startPractice(i); } else { const M = mixOf(w.s); if (M) startPractice(M.key); } }
      else if (view === 'pet') say(night() ? '點我的頭，摸摸我～' : '點下面的「一起玩」或「餵點心」吧！', 2500);
      else { view = 'pet'; paintNavs(); render(); }
    }));
    return C;
  }
  function levelUp(p, b, a, mb) {
    const sb = stageOf(b), sa = stageOf(a), ma = maxLv(p);
    if (sa > sb) p.evo = { f: sb, t: sa };
    const un = Object.values(ITEMS).filter(I => I.lv > mb && I.lv <= ma).map(I => I.n);
    const nx = EVO.find(v => v > a);
    setTimeout(() => {
      toast(`🎉 ${nameOf(p)}升到 Lv.${a}！` + (sa > sb ? '✨ 牠好像要進化了，快去寵物頁看看！' : nx ? `（再 ${nx - a} 級進化）` : '') + (un.length ? `　可以買：${un.join('、')}` : ''));
      try { sfx.ticket(); confetti(sa > sb ? 90 : 50); } catch (e) { }
    }, 900);
  }
  /* 成就、里程碑：達成就送蛋（只送一次） */
  function checkAch(p, afterCommit) {
    if (!p || p.st !== 'pet') return;
    const got = [];
    const lv = lvOf(p.xp || 0).lv;
    if (lv >= EVO[1] && !p.e18) {
      p.e18 = 1; const left = STARTERS.filter(k => !p.dex[k] && !p.eggs.some(e => e.t === 0));
      if (left.length) { p.eggs.push({ t: 0, ex: 0, eid: 'lv18_' + p.sp }); got.push('🥚 養到最終進化，得到一顆普通蛋！'); } else { coinAdd(p, 100); got.push('🎁 養到最終進化，得到 🪙100！'); }
    }
    if (lv >= MAXLV && !p.e30) {
      p.e30 = 1; const left = SP_KEYS.filter(k => SPECIES[k].r === 1 && !SPECIES[k].taskOnly && !p.dex[k] && !p.got[k]);
      if (left.length) { const sp = left[Math.floor(Math.random() * left.length)]; p.got[sp] = 1; p.eggs.push({ t: 1, sp, ex: 0 }); got.push('🥚 滿級了！得到一顆稀有蛋！'); } else { coinAdd(p, 200); got.push('🎁 滿級了！得到 🪙200！'); }
    }
    SP_KEYS.forEach(sp => {
      const S = SPECIES[sp]; if (!S.r || p.dex[sp]) return;
      /* 拿過蛋、可是蛋籃裡沒有、也沒孵出來（兩台平板的資料合併時蛋被蓋掉）：把蛋補回來 */
      if (p.got[sp]) { if (!p.eggs.some(e => e.sp === sp) && p.sp !== sp && !(p.box || {})[sp]) { p.eggs.push({ t: S.r, sp, ex: 0 }); got.push(`🥚 找回你之前達成任務拿到的${EGG_N[S.r]}，已經放進蛋籃了！`); } return; }
      const r = S.pr(); if (r[0] >= r[1]) { p.got[sp] = 1; p.eggs.push({ t: S.r, sp, ex: 0 }); got.push(`🥚 達成「${S.need}」！得到一顆${EGG_N[S.r]}！`); }
    });
    const notify = () => got.forEach((t, i) => setTimeout(() => { toast(t); try { sfx.win(); confetti(80); } catch (e) { } }, 1600 + i * 2600));
    if (Array.isArray(afterCommit)) afterCommit.push(notify); else notify();
    return got.length;
  }
  /* 其他地方的事件：wb 錯題練會一題、hv 農場收成一次 */
  function checkNewAquaPet(){if(sum?.pet?.st!=='pet')return;const p=P();if(p?.st==='pet'&&!p.dex?.axolotl&&!p.got?.axolotl&&newPetAqua()>=16)checkAch(p)}
  // Called only on a rewarded local transition, never from sync/render/merge.
  function newPetLearningSkill(ev){
    const p=P();if(!ev||!p||p.st!=='pet'||typeof user==='undefined'||!user||ev.d!==dkey())return false;
    if(p.sp==='axolotl'&&ev.done){if(window.AQUA?.petFoodGrant?.(ev.d)){skillFx('axolotl','水族箱飼料 +3！');return true}}
    if(p.sp==='griffin'&&ev.weak){const n=p.bts?.griffin?2:1;tkL();if(tkGift('pet_griffin_'+ev.d,n)){if(round)round.got=(round.got||0)+n;skillFx('griffin','遊戲券 +'+n+'！');return true}}
    return false
  }
  function wolfCorrection(){const p=P();if(!p||p.st!=='pet'||p.sp!=='wolf')return false;if(!coinOnce(p,'pet_wolf_'+dkey(),3))return false;if(round)round.pc=(round.pc||0)+3;skillFx('wolf','金幣 +3！');saveSum(true);return true}
  function note(k, n, deferCheck=false) { const p = P(); if (!p) return; if(achKeys.includes(k))addCounter(p,k,n||1);else p.ach[k]=(p.ach[k]||0)+(n||1); if(!deferCheck)checkAch(p); if (k === 'wb') { const w = wishToday(p); if (!w.ok && w.k === 'wb') w.n = (w.n || 0) + (n || 1); wishTick(p); } p.u = Date.now(); }
  function endMsg() {
    const c = round && round.pc || 0; if (!c && !round?.crys?.length) return '';
    const p = P(), boost = Math.min(p.dn || 0, BOOST_N);
    return `<div class="tkget petend">🪙 拿到 ${c} 枚金幣${round.px ? `・${nameOf(p)}經驗 +${round.px}` : p.st === 'egg' ? `・🥚 孵蛋進度 ${Math.min(100, Math.round((p.ex || 0) / EGG_NEED[0] * 100))}%` : ''}${round.pday ? `・每日任務獎勵 +${round.pday} 經驗` : ''}<small class="pboost">⚡ 今日全額經驗 ${boost} / ${BOOST_N}${boost >= BOOST_N ? '（之後經驗減半，明天重新計算）' : ''}</small><small class="pboost">🐾 今日願望完成 ${wishParts(p).n} / ${p.st === 'egg' ? 2 : 3}</small>${(round.crys || []).map(s => `<small class="pbtresult" data-noico>${crystalIcon(s)}${CRYSTALS[s]}結晶 +1（${crystalCount(p, s)}/${CRYSTAL_CAP}）</small>`).join('')}</div>`;
  }

  /* ───────── 首頁的小卡片 ───────── */

  function nextEggs(p){if(!p||p.st!=='pet')return [];const out=[],lv=lvOf(p.xp||0).lv;
    for(const sp of SP_KEYS){const S=SPECIES[sp];if(!S.r||p.dex?.[sp]||p.got?.[sp]||p.eggs?.some(e=>e.sp===sp))continue;try{const v=S.pr();if(v[1]>0)out.push({id:sp,n:S.n,need:S.need,now:Math.min(v[0],v[1]),goal:v[1],text:v[2]||'',r:S.r,ratio:Math.min(1,v[0]/v[1])})}catch(e){}}
    if(!p.e18&&STARTERS.some(k=>!p.dex?.[k])&&!p.eggs?.some(e=>e.t===0))out.push({id:'lv18',n:'最終進化',need:'目前帶在身邊的寵物達 Lv.18',now:Math.min(lv,18),goal:18,r:0,ratio:Math.min(lv/18,1)});
    if(!p.e30&&SP_KEYS.some(k=>SPECIES[k].r===1&&!SPECIES[k].taskOnly&&!p.dex?.[k]&&!p.got?.[k]))out.push({id:'lv30',n:'寵物滿級',need:'目前帶在身邊的寵物達 Lv.30',now:Math.min(lv,30),goal:30,r:1,ratio:Math.min(lv/30,1)});
    return out.sort((a,b)=>b.ratio-a.ratio||a.id.localeCompare(b.id)).slice(0,3)
  }
  function nextEggCard(p){const c=el('div','cd next-egg-card','<h3><img src="img/pet/egg-1.webp" alt=""> 下一顆蛋</h3>'),goals=nextEggs(p);if(!goals.length){c.appendChild(el('p','',p.st==='egg'?'先答對題目，孵化你的第一顆蛋！':dexN()>=SP_KEYS.length?'所有寵物都收集齊了！':'已達成的蛋在蛋籃裡，繼續孵化吧！'));return c}
    for(const g of goals){const row=el('article','next-egg-row','<img src="img/pet/egg-'+g.r+'.webp" alt=""><div><b>'+g.n+'・'+EGG_N[g.r]+'</b><small>'+g.need+'</small><div class="next-egg-track"><i style="width:'+Math.round(g.ratio*100)+'%"></i></div><small>'+ (g.text||g.now+'／'+g.goal+'　再 '+Math.max(0,g.goal-g.now)+' 就達成')+'</small></div>');c.appendChild(row)}return c
  }

  function homeCard() {
    const p = P(), c = el('button', 'cd', ''); c.id = 'petmini';
    if (p.st === 'egg') {
      const pr = Math.min(1, (p.ex || 0) / EGG_NEED[0]);
      c.innerHTML = `<div class="pmv">${eggSVG(pr, pr >= 1 ? 'wob' : '')}</div><div class="pmi"><div class="pmt">🐾 我的寵物</div>
        <div class="pms">${pr >= 1 ? '🥚 蛋在動了！點我孵化' : `答對題目就能孵蛋（${Math.round(pr * 100)}%）`}</div><div class="pbar s"><i style="width:${pr * 100}%;background:linear-gradient(90deg,#ffd43b,#ff922b)"></i></div></div><span class="pgo">▶</span>`;
    } else {
      const L = lvOf(p.xp || 0), e = p.eggs[0], er = e && (e.ex || 0) >= EGG_NEED[e.t | 0];
      if (p.evo) c.classList.add('glow');
      c.innerHTML = `<div class="pmv">${petArt(look(p, { mood: moodOf(p) }))}</div><div class="pmi"><div class="pmt">🐾 ${nameOf(p)} <small>${formName(p.sp, L.lv, p.bts?.[p.sp])}・Lv.${L.lv}</small></div>
        <div class="pmb"><span>🍙</span><div class="pbar s"><i class="f" style="width:${fullNow(p)}%"></i></div><span>💖</span><div class="pbar s"><i class="j" style="width:${joyNow(p)}%"></i></div></div>
        <div class="pms">${p.evo ? '✨ 牠要進化了！點我看看' : er ? '🥚 蛋籃裡的蛋要孵化了！' : `🪙 ${p.coin || 0}　${moodLine(p, true)}`}</div></div><span class="pgo">▶</span>`;
    }
    const goal=nextEggs(p)[0];if(goal)c.querySelector('.pmi')?.appendChild(el('small','next-egg-mini','離下一顆蛋最近：'+goal.need+'　'+(goal.text||goal.now+'／'+goal.goal)));tap(c, () => { view = 'pet'; paintNavs(); render(); });
    return c;
  }
  function moodLine(p, short) {
    if (night()) return short ? '😴 睡覺中' : '😴 Zzz…（晚上要睡覺囉，明天見）';
    const seasonal = !short && window.XMAS_POLISH?.petLine();
    if (seasonal) return seasonal;
    const f = fullNow(p), j = joyNow(p);
    if (f < 25) return short ? '好想一起練習…' : '好久沒一起練習了…肚子餓餓的，陪我練習好不好？';
    if (j < 25) return short ? '好想一起玩…' : '好久沒一起玩了…陪我練習好不好？';
    if (!short) { const w = wishToday(p); if (!w.ok && Math.random() < .6) return wishSay(w); }
    if (cared(p)) return short ? '✨ 精神很好' : pick2(['今天也一起練習吧！', '我最喜歡你了！', '答對題目我就會長大喔！', SPECIES[p.sp].say]);
    return short ? '還不錯' : pick2(['有點餓了…', '摸摸我的頭～', SPECIES[p.sp].say]);
  }
  const pick2 = a => a[Math.floor(Math.random() * a.length)];

  /* ───────── 寵物頁 ───────── */
  let tab = 'food', mod = null;
  let breaking = false;
  const breakthroughTap = (button, action) => {
    tap(button, action);
    button.addEventListener('click', e => { if (e.detail === 0 && !button.disabled) action(e); });
  };
  function breakthroughHelp(sp) {
    const row = (icon, title, text) => `<article>${ico(icon)}<div><b>${title}</b><p>${text}</p></div></article>`;
    const names = Object.keys(SKILL).map(k => SPECIES[k].n).join('、');
    const m = modal(`<div class="pmh">${ico('ic-breakthrough')} 第四階突破</div>
      ${row('rarity-legendary', '① 帶著 Lv.30 的傳說寵物', names + '都可以。到「下一顆蛋」看學習目標。')}
      ${row('crys-math', '② 同一天，同一科答對 10 題', '每題都要第一次就答對。滿 10 題就拿到這科的 1 顆結晶（突破用的碎片）。可以分好幾回，不用連續答對。')}
      ${row('ic-learning-growth', '③ 五科各集 5 顆', '國語、數學、英語、自然、社會分開算。每科最多存 5 顆，共 25 顆，最快要 5 天。')}
      ${row('rw-coin', '④ 準備 1,500 金幣', '連上網路，按「突破」。寵物會換成第四階的樣子，技能也會變強！')}
      ${row('mascot-think', '小提醒', '每科每天最多拿 1 顆。今天沒滿 10 題，明天從頭算。<br>只算有獎勵的題目。早自修、錯題再練都不算。<br>換寵物後，拿到的結晶還在。只有帶著還沒突破的 Lv.30 傳說寵物，才能接著集。')}
      ${SKILL[sp] ? row('nav-pet', SPECIES[sp].n + '・' + SKILL[sp].n, `三階：${skillText(sp,false)}<br>四階：${skillText(sp,true)}`) : ''}
      <button type="button" class="go lp-close">我知道了</button>`);
    const box = m.querySelector('.pmc');
    box.classList.add('lp-help', 'pbt-guide');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '第四階突破');
    breakthroughTap(box.querySelector('button'), closeModal);
  }
  function breakthroughCard(p, readOnly = false) {
    if (!p) return null;
    const sp = p.st === 'pet' ? p.sp : null;
    const help = el('button', 'pbt-help', '怎麼突破？');
    help.type = 'button';
    breakthroughTap(help, () => breakthroughHelp(sp));
    if (!canEarnCrystal(p)) {
      const done = p.bts?.[sp];
      const card = el('section', 'cd pbt pbt-mini', `<h3>${ico('ic-breakthrough')}${done ? '已突破・第四階' : '第四階突破'}</h3>`);
      card.appendChild(help);
      if (!done) {
        const owned = Object.keys(SKILL).filter(k => p.box?.[k] && !p.bts?.[k])
          .sort((a,b) => (p.box[b].xp || 0) - (p.box[a].xp || 0))[0];
        const hint = SKILL[sp] ? `再升 ${MAXLV - lvOf(p.xp || 0).lv} 級就能開始收集結晶（突破用的碎片）。`
          : `${sp ? '這隻寵物' : '蛋'}不能突破。要帶著 Lv.${MAXLV} 的傳說寵物。${owned ? '可換上' + SPECIES[owned].n + '。' : ''}`;
        card.appendChild(el('p', '', hint));
      }
      return card;
    }
    const card = el('section', 'cd pbt pbt-active');
    const day = crystalDay();
    const items = CRYSTAL_KEYS.map(subj => {
      const count = crystalCount(p, subj);
      const progress = p.crc?.d === day ? crystalProgress(p, subj) : 0;
      const status = count >= CRYSTAL_CAP ? '已集滿' : p.crg?.[day + '|' + subj] ? '今天已領' : '';
      const body = `${crystalIcon(subj)}<b>${CRYSTALS[subj]} <span>${count} 顆</span></b>`;
      return status ? `<div class="pbtcell full">${body}<small>${status}</small></div>`
        : `<button type="button" class="pbtcell" data-subj="${subj}">${body}<small>還差 ${CRYSTAL_TARGET - progress} 題</small><strong>去練習</strong></button>`;
    }).join('');
    const connected = !readOnly && !!(db && online);
    const wallet = coinOf(p);
    card.innerHTML = `<div class="pbthead">
      <div><h3><img class="pbticon" src="img/ui/ic-breakthrough.webp" alt="">突破試煉</h3>
      <p>同一天練同一科，第一次就答對的題目滿 ${CRYSTAL_TARGET} 題，拿 1 顆結晶（突破用的碎片）。五科各集 ${CRYSTAL_CAP} 顆。</p></div>
      <figure class="pbtpreview"><img src="${IMG}${p.sp}-3.webp" alt=""><figcaption>四階剪影</figcaption></figure>
      </div><div class="pbtgrid">${items}</div>
      <div class="pbtbottom"><span class="${wallet < BREAK_PRICE ? 'pbtneed' : ''}"><img class="pbticon" src="img/ui/rw-coin.webp" alt="">金幣 ${wallet.toLocaleString('zh-TW')} / ${BREAK_PRICE.toLocaleString('zh-TW')}</span><button type="button" class="go">突破</button></div>${connected ? '' : '<small>要連上網路才能突破。</small>'}`;
    card.querySelector('h3').appendChild(help);
    card.querySelectorAll('[data-subj]').forEach(b => breakthroughTap(b, () => wkGo(b.dataset.subj)));
    const button = card.querySelector('.pbtbottom .go');
    button.disabled = !connected || !hasBreakMaterials(p) || breaking;
    breakthroughTap(button, () => confirmBreakthrough(p.sp));
    return card;
  }

  function refreshBreakthrough() {
    const card = document.querySelector('.pbt');
    if (!card || view !== 'pet') return;
    const updated = breakthroughCard(P(), !!document.getElementById('studyOnly'));
    if (!updated) card.remove();
    else if (card.innerHTML !== updated.innerHTML) card.replaceWith(updated);
  }

  function confirmBreakthrough(sp) {
    if (breaking || !db || !online || !canEarnCrystal(P()) || !hasBreakMaterials(P())) return;
    const m = modal(`<div class="pmh">確認突破</div><p>將使用五科結晶各 ${CRYSTAL_CAP} 顆、${BREAK_PRICE} 金幣。</p><p>三階：${skillText(sp, false)}</p><p>四階：${skillText(sp, true)}</p><div class="pbtbottom"><button type="button" class="gray cancel">取消</button><button type="button" class="go accept">確認突破</button></div>`);
    m.querySelector('.pmc').setAttribute('role', 'dialog');
    m.querySelector('.pmc').setAttribute('aria-label', '確認突破');
    m.querySelector('.pmc').setAttribute('aria-modal', 'true');
    const accept = m.querySelector('.accept'), cancel = m.querySelector('.cancel');
    breakthroughTap(cancel, closeModal);
    breakthroughTap(accept, async () => {
      const account = user;
      if (!account || breaking || !db || !online) return;
      const ref = db.ref(base() + '/sum');
      breaking = true;
      accept.disabled = cancel.disabled = true;
      const stamp = srvNow();
      try {
        await flush();
        if (user !== account || !online) return;
        await timeout(ref.get(), 10000);
        const result = await timeout(ref.transaction(current => {
          if (!current) return null; // 初始快取可能是空的，讓 SDK 向伺服器重試。
          if (!current.pet || (+current.kv || 0) > KV()) return;
          if(typeof readSum337==='function')current=readSum337(current);
          if (!spendBreakthrough(current.pet, sp, stamp)) return;
          current.kv = KV();
          current.sy = stamp;
          return typeof cloudSum338==='function'?cloudSum338(current):current;
        }, undefined, false), 12000);
        if (user !== account) return;
        const latest = result.snapshot.val();
        if ((+latest?.kv || 0) > KV()) { if (mod === m) closeModal(); verMust(); return; }
        if (latest?.pet) { mergeSum(latest); saveSum(false); }
        if (mod === m) closeModal();
        if (!result.committed || latest?.pet?.bts?.[sp] !== stamp) {
          toast(latest?.pet?.bts?.[sp] ? '這隻寵物已經突破。' : '雲端材料或金幣不足，請同步後再試。');
          if (view === 'pet') render();
          return;
        }
        const p = P();
        if (p.sp === sp && view === 'pet' && !mod) {
          render();
          p.evo = { f: 2, t: 3 };
          showEvo();
        } else {
          pub(p);
          toast('寵物突破成功！');
        }
        if ((typeof stage330==='undefined'||!stage330) && typeof window.paintRes === 'function') window.paintRes();
      } catch (e) {
        if (user === account) toast('暫時無法確認結果，請同步後再查看。');
      } finally {
        breaking = false;
        if (m.isConnected) { accept.disabled = cancel.disabled = false; }
        refreshBreakthrough();
      }
    });
  }

  function page(Pn) {
    const p = P(), h = el('div', 'h1', `<span class="tag">🐾</span>我的寵物`); h.style.setProperty('--c', '#f06595'); Pn.appendChild(h);try{lpHelpAttach(h,'pet')}catch(e){};
    if (TST()) testTools(Pn, p);
    if (p.st === 'egg') {Pn.appendChild(nextEggCard(p));return eggPage(Pn, p)}
    if (checkAch(p)) save(p);Pn.appendChild(nextEggCard(p));   // 打開寵物頁也檢查一次：條件是練習結束後才達成的（例如最後一回拿到 3 顆星），不用再答一題才拿得到蛋
    const L = lvOf(p.xp || 0), st = artStage(p.sp, L.lv, p.bts?.[p.sp]), S = SPECIES[p.sp];
    const Sg = el('div', 'cd pstage' + (night() ? ' night' : '') + (SKILL[p.sp] ? ' leg' : '')); Sg.id = 'pstage'; Sg.dataset.xmRoom = p.room || 'home';
    Sg.innerHTML = `${roomArt(p.room, p)}${furLayer(p, p.room || 'home')}<div class="proomhead"><div class="ptag"><b>${nameOf(p)}</b><small>${S.f[st]}（${S.n}）${S.r ? `<i class="ptier r${S.r}">${TIER[S.r]}</i>` : ''}</small></div><div class="pcoin">🪙 <b id="pcoin">${p.coin || 0}</b></div></div>
      <div class="pbub" id="pbub">${moodLine(p)}</div><div class="ppet" id="ppet">${petArt(look(p, { mood: moodOf(p), cls: 'big' }))}</div><div id="pfx"></div><div id="plikes"></div>`;
    /* 名牌與對話依文字高度排列，寵物留在下方的正方形內。 */
    loadRoomArt(Sg);
    const head = Sg.querySelector('.proomhead'), bubble = Sg.querySelector('.pbub');
    const sizeRoom = new ResizeObserver(() => {
      const w = Sg.clientWidth, h = Sg.clientHeight;
      if (!w) return;
      sizeArt(Sg);
      const free = h * .98 - bubble.offsetTop - bubble.offsetHeight - 18;
      Sg.style.setProperty('--pet-size', Math.max(0, Math.min(w * .9, free)) + 'px');
    });
    [Sg, head, bubble].forEach(e => sizeRoom.observe(e));
    const bt = breakthroughCard(p);
    const TOP = el('div', 'ptop'), left = el('div', 'pleft'), R = el('div', 'pright');
    left.appendChild(Sg); TOP.appendChild(left); TOP.appendChild(R); Pn.appendChild(TOP); Pn.appendChild(wishCard(true));
    tap(Sg.querySelector('#ppet'), () => act('pat'));
    /* 狀態 */
    const nx = EVO.find(v => v > L.lv), today = dkey(), dn = p.dd === today ? p.dn || 0 : 0;
    const B = el('div', 'cd pstat');
    B.innerHTML = `<div class="prow"><span class="pl">Lv.${L.lv}</span><div class="pbar x"><i style="width:${L.max ? 100 : L.cur / L.need * 100}%"></i><b>${L.max ? '🏆 滿級了！' : `經驗 ${L.cur} / ${L.need}`}</b></div></div>
      <div class="pevo1">${st === 3 ? `第四階・${S.f[st]}` : nx ? `✨ 再 <b>${nx - L.lv}</b> 級（Lv.${nx}）進化成「${S.f[stageOf(nx)]}」` : L.max ? '🎓 最終型態・滿級' : `🌟 已經是最終型態！Lv.${MAXLV} 滿級還有稀有蛋`}</div>
      <div class="prow"><span class="pl">🍙 飽足</span><div class="pbar"><i class="f" id="pbf" style="width:${fullNow(p)}%"></i><b id="pbft">${fullNow(p)}</b></div></div>
      <div class="prow"><span class="pl">💖 開心</span><div class="pbar"><i class="j" id="pbj" style="width:${joyNow(p)}%"></i><b id="pbjt">${joyNow(p)}</b></div></div>
      <div class="pcare" id="pcare">${careLine(p)}</div>
      <div class="pdec">白天每小時：🍙 -3、💖 -2（晚上睡覺不會變少）</div>
      <div class="pday"><span>⚡ 今日全額經驗 <b>${Math.min(dn, BOOST_N)}</b> / ${BOOST_N}</span></div>`;
    R.appendChild(B); if (bt) R.appendChild(bt);
    if (SKILL[p.sp]||RARE_SKILL[p.sp]) { skPreload(p.sp); const K = SKILL[p.sp]||RARE_SKILL[p.sp], c = el('div', 'cd pskc'); c.style.setProperty('--c', K.c); c.innerHTML = `<div class="pskt">✨ ${SKILL[p.sp]?'傳說技能':'稀有技能'}「${K.n}」<small>帶在身邊才有效</small></div><div class="pskd">${skillText(p.sp, st === 3)}</div><button class="go pskb">看技能</button>`; tap(c.querySelector('.pskb'), () => skillFx(p.sp, skillText(p.sp, st === 3))); R.appendChild(c); }
    const A = el('div', 'pacts');
    [['pat', '🖐️', '摸摸頭'], ['play', '⚽', '一起玩'], ['food', '🍽️', '餵點心'], ['wear', '👒', '換造型'], ['name', '✏️', '改名字']].forEach(([k, i, n]) => {
      const b = el('button', 'pact', `<span>${i}</span>${n}`); b.dataset.k = k;
      tap(b, () => { if (k === 'food' || k === 'wear') { tab = k; paintTab(); document.getElementById('ptabs').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else if (k === 'name') pickName(null); else act(k); });
      A.appendChild(b);
    });
    left.appendChild(A); paintPlay();
    /* 分頁：點心、衣櫃、寵物屋、全班的寵物 */
    const er = p.eggs[0] && (p.eggs[0].ex || 0) >= EGG_NEED[p.eggs[0].t | 0];
    const T = el('div', 'ptabs'); T.id = 'ptabs';
    [['food', '🍽️ 點心'], ['wear', '👒 衣櫃'], ['fur', '🛋️ 擺設'], ['house', `🏠 寵物屋${er ? '<i class="pdot"></i>' : ''}`], ['class', '🐾 全班']].forEach(([k, n]) => { const b = el('button', '', n); b.dataset.k = k; tap(b, () => { tab = k; paintTab(); }); T.appendChild(b); });
    Pn.appendChild(T);
    const C = el('div', 'cd ptab'); C.id = 'ptab'; Pn.appendChild(C); paintTab();
    Pn.appendChild(el('div', 'phow', `💡 一次就答對：經驗 +10、🪙+2；第二次才答對：經驗 +5、🪙+1。答對題目寵物也會吃飽、開心。每天前 ${BOOST_N} 題答對拿全額，之後減半。完成每日任務再 +30 經驗、🪙+10；吃飽又開心經驗 ×1.2！`));
    loadLikes();
    if (p.refund) { const n = p.refund; delete p.refund; save(p); setTimeout(() => toast(`🎨 換顏色改成「異色」了，以前買的顏色退還 🪙${n}`), 600); }
    if (p.refund2) { const n = p.refund2; delete p.refund2; save(p); setTimeout(() => toast(`🎀 脖子、背後的配件換成新的「腳下」「身邊」了，以前買的退還 🪙${n}`), 1800); }
    if (p.evo) setTimeout(showEvo, 500);
    clearInterval(page.t); page.t = setInterval(() => { if (view !== 'pet' || !document.getElementById('pstage')) return clearInterval(page.t); refresh(); }, 60000);
  }
  /* 房間：有圖用圖，沒有圖用 SVG */
  // 所有房間共用 cover 的像素大小，舊版 Safari 也能定位。
  function sizeArt(stage) {
    const cover = Math.max(stage.clientWidth, stage.clientHeight * 1.5006);
    stage.style.setProperty('--room-unit', cover / 100 + 'px');
    stage.style.setProperty('--room-height', cover / 1.5006 + 'px');
  }
  const roomImages = new Map();
  function loadRoomArt(root) {
    root.querySelectorAll('.proom[data-clean]').forEach(room => {
      const url = room.dataset.clean;
      if (!roomImages.has(url)) {
        const img = new Image();
        const entry = { img, ready: false };
        roomImages.set(url, entry);
        entry.loaded = new Promise(resolve => {
          img.onload = () => { entry.ready = true; resolve(true); };
          img.onerror = () => { roomImages.delete(url); resolve(false); };
        });
        img.src = url;
      }
      roomImages.get(url).loaded.then(ok => {
        if (!ok) return;
        room.style.backgroundImage = 'url(' + url + ')';
        room.removeAttribute('data-clean');
      });
    });
  }
  function preparePreview(root) {
    loadRoomArt(root);
    const observer = new ResizeObserver(entries => entries.forEach(e => sizeArt(e.target)));
    root.querySelectorAll('.ptry, .proomb .prv').forEach(stage => observer.observe(stage));
  }
  function roomArt(id, p) {
    const r = ROOMS.find(x => x.id === id) || ROOMS[0], n = night();
    if (ROOM_ART.has(r.id)) {
      const base = IMG + 'room-' + r.id;
      const clean = r.id === 'observatory' ? '' : base + '2.webp';
      const ready = roomImages.get(clean)?.ready;
      const pending = clean && !ready ? ' data-clean="' + clean + '"' : '';
      let art = '';
      if (r.id === 'home') {
        const defaults = Object.entries(HOME_DEFAULT).map(([z, d]) =>
          placed(p, 'home', z) || p.fz?.home?.[d.hide] ? '' :
          `<img class="${d.file}" alt="" draggable="false" src="${IMG}${d.file}.webp" onerror="this.hidden=true">`).join('');
        if (defaults) art += '<div class="phomebase">' + defaults + '</div>';
      }
      return `<div class="proom pimg${r.id === 'home' ? ' phome' : ''}"${pending} style="background-image:url(${ready ? clean : base + '.webp'})">${art}${n ? '<i class="pnight"></i>' : ''}</div>`;
    }
    if (r.id === 'home') return roomSVG();
    const sky = n ? ['#262b5c', '#3b3f6b'] : r.id === 'space' ? ['#1d1b4b', '#4b3f8f'] : ['#9bd4ff', '#e3f4ff'];
    let g = `<defs><linearGradient id="rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="400" height="260" fill="url(#rs)"/>`;
    if (r.id === 'meadow') g += `<circle cx="330" cy="50" r="22" fill="${n ? '#fff3bf' : '#ffe066'}"/><g fill="#fff" opacity=".9"><ellipse cx="80" cy="54" rx="30" ry="12"/><ellipse cx="104" cy="46" rx="22" ry="12"/></g>
        <path d="M0 170 Q90 120 190 160 Q290 120 400 158 V260 H0Z" fill="${n ? '#3d6b4f' : '#8ce99a'}"/><path d="M0 196 Q120 170 220 192 Q320 172 400 190 V260 H0Z" fill="${n ? '#2f5a40' : '#69db7c'}"/>
        <g transform="translate(46 150)"><rect x="-6" y="0" width="12" height="44" fill="#a0703c"/><circle cx="0" cy="-8" r="30" fill="${n ? '#2b8a3e' : '#40c057'}"/><circle cx="-18" cy="6" r="18" fill="${n ? '#2b8a3e' : '#51cf66'}"/><circle cx="18" cy="6" r="18" fill="${n ? '#2b8a3e' : '#51cf66'}"/></g>
        ${[[110, 220, '#ff8fab'], [300, 214, '#ffd43b'], [350, 232, '#b197fc'], [80, 238, '#ffffff'], [250, 240, '#ff8787']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${5 * Math.cos(a * Math.PI / 180)}" cy="${5 * Math.sin(a * Math.PI / 180)}" r="4" fill="${c}"/>`).join('')}<circle r="3" fill="#fcc419"/></g>`).join('')}`;
    else if (r.id === 'beach') g += `<circle cx="80" cy="56" r="24" fill="${n ? '#fff3bf' : '#ffe066'}"/><path d="M0 150 H400 V190 H0Z" fill="${n ? '#2c4f86' : '#4dabf7'}"/><path d="M0 158 Q25 152 50 158 T100 158 T150 158 T200 158 T250 158 T300 158 T350 158 T400 158" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
        <path d="M0 184 Q200 168 400 184 V260 H0Z" fill="${n ? '#b8a27a' : '#ffe8a3'}"/><g transform="translate(340 110)"><path d="M0 0 Q10 40 4 90" stroke="#a0703c" stroke-width="9" fill="none"/><path d="M0 0 Q-40 -10 -56 14 M0 0 Q-30 -30 -10 -44 M0 0 Q30 -30 50 -12 M0 0 Q36 0 46 30" stroke="${n ? '#2b8a3e' : '#40c057'}" stroke-width="10" fill="none" stroke-linecap="round"/></g>
        <path d="${starPath(70, 226, 10, 4.5)}" fill="#ff922b"/><path d="M120 236 q8 -12 16 0Z" fill="#ffc9de" stroke="#f783ac" stroke-width="2"/>`;
    else if (r.id === 'space') g += `${[...Array(26)].map((_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 170}" r="${i % 3 ? 1.6 : 2.6}" fill="#fff" opacity=".85"/>`).join('')}<circle cx="320" cy="60" r="24" fill="#fff3bf"/><circle cx="331" cy="52" r="20" fill="${sky[0]}"/>
        <g transform="translate(80 70)"><circle r="24" fill="#ff922b"/><ellipse rx="40" ry="9" fill="none" stroke="#ffd43b" stroke-width="5" transform="rotate(-18)"/></g>
        <path d="M0 196 Q60 176 120 190 Q200 170 280 188 Q340 176 400 190 V260 H0Z" fill="#c5b8ff"/><path d="M0 216 Q100 200 200 214 Q300 200 400 212 V260 H0Z" fill="#a597f0"/>`;
    return `<svg class="proom" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice">${g}${n && r.id !== 'space' ? '<rect width="400" height="260" fill="#1b1f4b" opacity=".25"/>' : ''}</svg>`;
  }
  function roomSVG() {
    const n = night();
    return `<svg class="proom" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice">
      <rect width="400" height="260" fill="${n ? '#3b3f6b' : '#fff3e0'}"/><rect y="0" width="400" height="12" fill="${n ? '#2f3358' : '#ffe0b2'}"/>
      ${[...Array(9)].map((_, i) => `<rect x="${i * 46 + 8}" y="0" width="22" height="190" fill="${n ? '#ffffff08' : '#ffffff55'}"/>`).join('')}
      <g transform="translate(36 36)"><rect width="96" height="78" rx="10" fill="${n ? '#1b1f3f' : '#bfe6ff'}" stroke="${n ? '#8d7f6c' : '#c98b4b'}" stroke-width="7"/>
        ${n ? '<circle cx="66" cy="26" r="13" fill="#fff3bf"/><circle cx="72" cy="22" r="11" fill="#1b1f3f"/><circle cx="24" cy="20" r="2" fill="#fff"/><circle cx="40" cy="48" r="1.6" fill="#fff"/><circle cx="80" cy="56" r="1.8" fill="#fff"/>'
        : '<circle cx="72" cy="24" r="11" fill="#ffe066"/><g fill="#fff"><circle cx="26" cy="46" r="10"/><circle cx="38" cy="42" r="12"/><circle cx="50" cy="48" r="9"/></g>'}
        <path d="M48 0 V78 M0 39 H96" stroke="${n ? '#8d7f6c' : '#c98b4b'}" stroke-width="5"/></g>
      <g transform="translate(318 96)"><rect x="-16" y="40" width="32" height="34" rx="6" fill="#e8590c"/><path d="M0 40 Q-30 10 -14 -6 Q-2 10 0 40 Q4 0 22 -4 Q26 20 0 40" fill="#51cf66" stroke="#2f9e44" stroke-width="3"/></g>
      <rect y="190" width="400" height="70" fill="${n ? '#6b5b4b' : '#f5c58a'}"/><path d="M0 190 H400" stroke="${n ? '#5a4a3b' : '#e0a764'}" stroke-width="5"/>
      ${[...Array(8)].map((_, i) => `<path d="M${i * 56} 190 L${i * 56 - 30} 260" stroke="${n ? '#5a4a3b' : '#e7b077'}" stroke-width="3"/>`).join('')}
      <ellipse cx="200" cy="232" rx="124" ry="22" fill="${n ? '#8e6fb8' : '#ffc9de'}"/><ellipse cx="200" cy="232" rx="100" ry="15" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 7" opacity=".6"/></svg>`;
  }
  function careLine(p) {
    if (cared(p)) return `✨ 吃飽又開心：練習經驗 ×${CARE_K}！`;
    const f = fullNow(p), j = joyNow(p);
    return `再讓${nameOf(p)}${f < 50 ? '吃飽一點' : ''}${f < 50 && j < 50 ? '、' : ''}${j < 50 ? '開心一點' : ''}，練習經驗就會 ×${CARE_K}`;
  }
  function refresh() {
    const p = P(), s = document.getElementById('pstage'); if (!s || p.st !== 'pet') return;
    const f = fullNow(p), j = joyNow(p), q = id => document.getElementById(id);
    q('pbf').style.width = f + '%'; q('pbft').textContent = f; q('pbj').style.width = j + '%'; q('pbjt').textContent = j;
    q('pcoin').textContent = p.coin || 0; q('pcare').textContent = careLine(p);
    q('ppet').innerHTML = petArt(look(p, { mood: q('ppet').dataset.mood || moodOf(p), cls: 'big' }));
    paintPlay();
  }
  function say(t, ms) { const b = document.getElementById('pbub'); if (!b) return; b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); clearTimeout(say.t); if (ms) say.t = setTimeout(() => { const p = P(); if (b.isConnected) b.textContent = moodLine(p); }, ms); }
  function fx(html, cls, n = 1) {
    const F = document.getElementById('pfx'); if (!F) return;
    for (let i = 0; i < n; i++) { const e = el('span', 'pf ' + (cls || ''), html); e.style.left = (42 + Math.random() * 16) + '%'; e.style.animationDelay = (i * .12) + 's'; F.appendChild(e); setTimeout(() => e.remove(), 1800); }
  }
  function bounce(cls, mood, ms) {
    const w = document.getElementById('ppet'); if (!w) return;
    w.dataset.mood = mood || ''; refresh();
    w.classList.remove('hop', 'squish', 'spin', 'nom'); void w.offsetWidth; w.classList.add(cls);
    clearTimeout(bounce.t); bounce.t = setTimeout(() => { w.dataset.mood = ''; w.classList.remove(cls); refresh(); }, ms || 1200);
  }
  /* 摸摸頭：只有動畫和表情，不加數值（免得上課一直點）；晚上不能餵、不能玩，摸摸頭也算陪過牠 */
  function patJoy() {
    if(typeof needConnection==='function'&&!needConnection())return false;
    const p = P(); if (!p || p.st !== 'pet') return false;
    if (night() && !wishToday(p).care) { careMark(p); save(p); }
    return true;
  }
  const playLeft = p => { const today = dkey(); return p.pld && p.pld.d === today ? Math.max(0, PLAY_MAX - p.pld.n) : PLAY_MAX; };
  function act(k) {
    if(typeof needConnection==='function'&&!needConnection())return false;
    const p = P(); if (p.st !== 'pet') return;
    if (night() && k !== 'pat') { say('😴 噓…牠在睡覺，明天早上再一起玩吧', 2500); return; }
    if (k === 'pat') {
      patJoy();
      const back = p.welcomeBack && eggDiscover('petreturn');
      if(back){delete p.welcomeBack;save(p)}
      let spin = false; try { spin = !!(window.eggPat && window.eggPat()); } catch (e) { }   // 隱藏成就「摸摸大師」：每摸 10 下害羞轉一圈
      fx('💗', 'heart', 3); bounce(spin ? 'eggspin' : 'squish', night() ? 'sleep' : 'happy', 900);
      say(back ? '好久不見，我一直在等你！' : spin ? '好、好害羞喔～' : night() ? '呼嚕…Zzz' : pick2(['嘿嘿，好舒服～', '再摸一下！', '我好喜歡你喔！', SPECIES[p.sp].say]), 2200);
      tone2(880, .08);
    } else if (k === 'play') {
      if (playLeft(p) <= 0) { say('今天玩夠了，明天再一起玩！', 2500); return; }
      const left = PLAY_MS - (Date.now() - (p.pt || 0));
      if (left > 0) { say(`玩累了，休息一下…（${Math.ceil(left / 60000)} 分鐘後再玩）`, 2500); return; }
      p.pld = { d: dkey(), n: PLAY_MAX - playLeft(p) + 1 }; p.pt = Date.now(); setJoy(p, joyNow(p) + 20); careMark(p);
      const S = document.getElementById('pstage'), ball = el('div', 'pball', '⚽'); S.appendChild(ball); setTimeout(() => ball.remove(), 1700);
      setTimeout(() => { bounce('hop', 'happy', 1300); fx('⭐', 'star', 4); }, 650);
      say('耶！好好玩！', 2500); tone2(660, .1); setTimeout(() => tone2(990, .12), 120); save(p);
    }
  }
  function paintPlay() { const p = P(), b = document.querySelector('.pact[data-k=play]'); if (!b) return; const left = PLAY_MS - (Date.now() - (p.pt || 0)), wait = left > 0 || playLeft(p) <= 0; b.classList.toggle('cool', wait); b.querySelector('span').textContent = wait ? '⏳' : '⚽'; }
  function tone2(f, d) { try { if (typeof tone === 'function' && sndOn) tone(f, d, 'triangle', .07); } catch (e) { } }
  async function feed(F) {
    if(typeof needConnection==='function'&&!needConnection())return '';
    const p = P(), f = fullNow(p);
    if (night()) { say('😴 牠睡著了，明天早上再吃吧', 2200); return; }
    if (f >= 100) { say('吃不下了啦～肚子好飽！', 2000); return; }
    if ((p.coin || 0) < F.p) { say(`金幣不夠…還差 ${F.p - (p.coin || 0)} 枚，去練習賺金幣吧！`, 2600); return; }
    if(!await pay330(()=>{
      const q=P(),now=fullNow(q);
      if(night()||now>=100||coinOf(q)<F.p||q.sp!==p.sp)return false;
      coinAdd(q,-F.p);setFull(q,now+F.f);if(F.j)setJoy(q,joyNow(q)+F.j);q.u=Math.max(q.u,Date.now()+1);return true
    }))return;
    careMark(P());
    eatFx(`<img src="${IMG}food-${F.id}.webp" alt="">`, F.n); save(P()); refresh(); paintTab();
  }
  function eatFx(icon, n) {
    const S = document.getElementById('pstage'); if (S) { const e = el('div', 'pfood', icon); S.appendChild(e); setTimeout(() => e.remove(), 1100); }
    setTimeout(() => { bounce('nom', 'happy', 1200); fx('😋', 'heart', 1); }, 700);
    say(pick2(['好好吃！', '謝謝你！', '嗯～最喜歡' + n + '了！']), 2300); tone2(520, .08); setTimeout(() => tone2(780, .1), 150);
  }
  /* 餵農場收成的菜：倉庫少 1 個（寵物頁、農場倉庫都會用） */
  async function feedStored(id){
    let note='';
    const msg=await FARM.trade(()=>{note=feedCrop(id,true);return note.startsWith('😋')?note:null});
    if(msg){const p=P();careMark(p);save(p)}
    return msg||note&&!note.startsWith('😋')&&note||'';
  }
  function feedCrop(id,stage=false) {
    if(typeof needConnection==='function'&&!needConnection())return '';
    const p = P(), Fm = window.FARM && FARM.F(), V = cropFood(id); if (!p || p.st !== 'pet' || !Fm || !V) return '';
    if (night()) return '😴 寵物睡著了，明天早上再餵吧';
    if (!(Fm.store[id] > 0)) return '倉庫裡沒有了';
    const f = fullNow(p); if (f >= 100) return `${nameOf(p)}吃不下了，肚子好飽！`;
    if(!FARM.stockChange(Fm,id,-1))return '倉庫裡沒有了'; Fm.u = Date.now();
    setFull(p, f + V.f); if (V.j) setJoy(p, joyNow(p) + V.j); if(stage)p.u=Date.now();else{careMark(p);save(p)}
    return `😋 ${nameOf(p)}吃了${FARM.CROPS[id].n}！🍙+${V.f}${V.j ? ` 💖+${V.j}` : ''}`;
  }
  /* 自己做的確認視窗（不用瀏覽器的 confirm） */
  function ask(html, yes, no) {
    return new Promise(res => {
      const m = el('div', 'netDialog pmod pask', `<div class="pmc"><div class="pmh2">${html}</div><div class="pbtns"><button class="go" data-a="1">${yes || '好'}</button><button class="gray pmx" data-a="0">${no || '取消'}</button></div></div>`);
      document.body.appendChild(m);
      m.querySelectorAll('[data-a]').forEach(b => tap(b, () => { m.remove(); res(b.dataset.a === '1'); }));
      tap(m, e => { if (e.target === m) { m.remove(); res(false); } });
    });
  }
  function paintTab() {
    const C = document.getElementById('ptab'), p = P(); if (!C) return;
    document.querySelectorAll('#ptabs button').forEach(b => b.classList.toggle('on', b.dataset.k === tab));
    if (tab === 'food') {
      const Fm = window.FARM && FARM.F(), crops = Fm ? Object.keys(FARM.CROPS).filter(id => Fm.store[id] > 0) : [];
      C.innerHTML = `<div class="pgrid">${FOODS.map((F, i) => `<button class="pitem${(p.coin || 0) < F.p ? ' poor' : ''}" data-f="${i}"><img class="fii" src="${IMG}food-${F.id}.webp" alt=""><b>${F.n}</b><small>🍙+${F.f}${F.j ? ` 💖+${F.j}` : ''}</small><em>🪙 ${F.p}</em></button>`).join('')}</div>
        <div class="psec">🌾 農場收成的菜 <small>便宜的菜餵牠划算，貴的菜賣掉划算</small></div>${crops.length ? `<div class="pgrid">${crops.map(id => { const V = cropFood(id); return `<button class="pitem" data-c="${id}"><img class="fci" src="${FARM.produceSrc(id)}" alt=""><b>${FARM.CROPS[id].n} ×${Fm.store[id]}</b><small>🍙+${V.f}${V.j ? ` 💖+${V.j}` : ''}</small><em>免費</em></button>`; }).join('')}</div>` : '<div class="pnone">倉庫裡還沒有菜。去「農場」種菜，收成以後可以拿來餵寵物！</div>'}`;
      C.querySelectorAll('[data-f]').forEach(b => tap(b, () => feed(FOODS[+b.dataset.f])));
      C.querySelectorAll('[data-c]').forEach(b => tap(b, async () => { const id = b.dataset.c, t = await feedStored(id);if(!t||!C.isConnected)return; if (t.startsWith('😋')) { eatFx(`<img src="${FARM.produceSrc(id)}" alt="">`, FARM.CROPS[id].n); refresh(); paintTab(); } else say(t, 2200); }));
    } else if (tab === 'wear') {
      const own = p.own, ML = maxLv(p), L = lvOf(p.xp || 0).lv; let h = '<div class="ptryh">👀 還沒買的點一下，可以先試穿看看</div>';
      SLOTS.forEach(([k, n]) => {
        h += `<div class="psec">${n}${p[k] && ITEMS[p[k]] ? ` <button class="padjb" data-adj="${k}">調整位置</button>` : ''}</div><div class="pgrid">`;
        Object.entries(ITEMS).filter(([id, I]) => I.k === k && (!I.lim || own[id] || (TST()&&!I.xmas))).forEach(([id, I]) => {
          const on = p[k] === id, has = own[id], lock = !has && !TST() && ML < I.lv;
          h += `<button class="pitem w${on ? ' on' : ''}${lock ? ' lock' : ''}" data-i="${id}">${itemSVG(id)}<b>${I.lim ? '🎁 ' : ''}${I.n}</b><em>${on ? '✅ 穿著' : has ? '換上' : lock ? (I.lv - L === 1 ? '🔒 再升 1 級，就能使用' : `🔒 升到 Lv.${I.lv} 解鎖`) : `🪙 ${I.p}`}</em></button>`;
        });
        h += '</div>';
      });
      h += `<div class="psec">🎨 異色 <small>每隻寵物各自買・看${nameOf(p)}的等級</small></div><div class="pgrid cols">`;
      XS.forEach((x, i) => { const cur = (p.x | 0) === i, has = !i || (p.xo || {})[i], lock = !has && !TST() && L < x.lv; h += `<button class="pcol${cur ? ' on' : ''}${lock ? ' lock' : ''}" data-x="${i}" style="--m:${x.c}"><i>${i === 4 ? '✨' : ''}</i><small>${x.n}</small><em>${cur ? '✅' : has ? '換上' : lock ? `🔒Lv.${x.lv}` : `🪙${x.p}`}</em></button>`; });
      h += `</div><div class="psec">🏡 房間</div><div class="pgrid rooms">`;
      ROOMS.forEach(r => { const cur = (p.room || 'home') === r.id, has = !r.p || p.rooms[r.id], lock = !has && !TST() && ML < r.lv; h += `<button class="proomb${cur ? ' on' : ''}${lock ? ' lock' : ''}" data-r="${r.id}"><span class="prv${night() ? ' night' : ''}">${roomArt(r.id, p)}${furLayer(p, r.id)}</span><b>${r.n}</b><em>${cur ? '✅ 使用中' : has ? '換上' : lock ? `🔒 Lv.${r.lv}` : `🪙 ${r.p}`}</em></button>`; });
      C.innerHTML = h + '</div>';
      preparePreview(C);
      C.querySelectorAll('[data-i]').forEach(b => tap(b, () => wear(b.dataset.i)));
      C.querySelectorAll('[data-adj]').forEach(b => tap(b, () => adjOpen(b.dataset.adj)));
      C.querySelectorAll('[data-x]').forEach(b => tap(b, () => shiny(+b.dataset.x)));
      C.querySelectorAll('[data-r]').forEach(b => tap(b, () => room(b.dataset.r)));
    } else if (tab === 'fur') furTab(C);
    else if (tab === 'house') house(C);
    else classPets(C);
  }
  /* 試穿：還沒買的配件、異色、房間，先看寵物換上的樣子再決定要不要買（2026-11-23 學生說看不到不知道要買哪個）
     kind：'i' 配件、'x' 異色、'r' 房間。按「買下」才會回傳 true；等級不夠、金幣不夠的也能看，只是不能買 */
  // 清單可能在購買後重畫，只攔截落在清單上的殘留點擊。
  function bindPreview(m, res) {
    preparePreview(m);
    const close = bought => {
      const block = e => {
        if (!e.target.closest('#ptab')) return;
        e.preventDefault();
        e.stopPropagation();
      };
      document.addEventListener('pointerdown', block, true);
      setTimeout(() => document.removeEventListener('pointerdown', block, true), 400);
      m.remove();
      res(bought);
    };
    m.querySelectorAll('[data-a]').forEach(b => tap(b, () => { if (!b.disabled) close(b.dataset.a === '1'); }));
    tap(m, e => { if (e.target === m) close(false); });
  }
  function tryOn(kind, id) {
    const p = P(), L = lvOf(p.xp || 0).lv, ML = maxLv(p), c = p.coin || 0; let ex = {}, rid = p.room || 'home', nm, price, need, note, verb;
    if (kind === 'i') { const I = ITEMS[id]; ex = { [I.k]: id }; nm = I.n; price = I.p; need = !TST() && ML < I.lv ? I.lv : 0; note = '買了以後，每一隻寵物都可以戴'; verb = '買下並換上'; }
    else if (kind === 'x') { const x = XS[id]; ex = { x: id }; nm = `${x.n}異色`; price = x.p; need = !TST() && L < x.lv ? x.lv : 0; note = `只有${nameOf(p)}會變色，別隻寵物要另外買`; verb = '買下並變身'; }
    else { const r = ROOMS.find(x => x.id === id); rid = id; nm = r.n; price = r.p; need = !TST() && ML < r.lv ? r.lv : 0; note = '買了以後，隨時可以換回來'; verb = '買下並搬進去'; }
    const lack = !need && !TST() && c < price ? price - c : 0, ok = !need && !lack;
    const btn = need ? `🔒 寵物升到 Lv.${need} 才能買` : lack ? `金幣不夠，還差 🪙${lack}` : `🪙 ${price} ${verb}`;
    return new Promise(res => {
      const m = el('div', 'netDialog pmod pask ptrym', `<div class="pmc"><div class="pmh2">👀 試穿看看：${nm}</div>
        <div class="pstage ptry${night() ? ' night' : ''}">${roomArt(rid, p)}${furLayer(p, rid)}<div class="ppet">${petArt(look(p, Object.assign({ mood: 'happy', cls: 'big' }, ex)))}</div></div>
        <div class="ptryi">${note}${ok ? '' : `<br><b>${need ? `現在 Lv.${kind === 'x' ? L : ML}，還要再升 ${need - (kind === 'x' ? L : ML)} 級` : `你現在有 🪙${c}`}</b>`}</div>
        <div class="pbtns"><button class="go" data-a="1"${ok ? '' : ' disabled'}>${btn}</button><button class="gray pmx" data-a="0">先不要</button></div></div>`);
      document.body.appendChild(m);
      bindPreview(m, res);
    });
  }
  /* 調整配件（2026-12-03）：配件圖是全部寵物共用的，有些寵物戴起來位置、大小不剛好，學生可以自己拖曳、調大小、轉角度、左右翻轉。
     存在 p.ajm['種類-階段'][部位] = [dx, dy, 大小, 角度, 翻轉]（每隻寵物、每個階段各記一份，進化後外型不同就從預設開始）；同學看到的一樣（公開在 pet/座號 的 aj） */
  function adjOpen(k) {
    const p = P(), id = p[k], I = ITEMS[id]; if (!I) return;
    const st = artStage(p.sp, lvOf(p.xp || 0).lv, p.bts?.[p.sp]), key = p.sp + '-' + st, ZERO = [0, 0, 1, 0, 0, 0];
    let U = ajClean(((p.ajm || {})[key] || {})[k]) || ZERO.slice();
    const slotN = { h: '帽子', g: '眼鏡', k: '腳下', b: '身邊' }[k] || '配件';
    const m = el('div', 'netDialog pmod pask ptrym padjm', `<div class="pmc"><div class="pmh2">調整${slotN}：${I.n}</div>
      <div class="pstage ptry padjst${night() ? ' night' : ''}">${roomArt(p.room || 'home', p)}${furLayer(p, p.room || 'home')}<div class="ppet" id="padjpet"></div></div>
      <div class="padjc"><div class="ptryi">用手指在寵物身上<b>拖曳</b>，配件就會跟著移動</div>
      <label class="padjl"><span>大小</span><input type="range" id="padjS" min="50" max="180" step="1"><b id="padjSv"></b></label>
      <label class="padjl"><span>角度</span><input type="range" id="padjR" min="-45" max="45" step="1"><b id="padjRv"></b></label>
      <div class="padjly"><span>圖層</span><button data-ly="1">寵物後面</button><button data-ly="2">寵物前面</button><button data-ly="3">最上面</button></div>
      <div class="pbtns"><button class="gray" id="padjF">左右翻轉</button><button class="gray" id="padjZ">恢復原本</button></div>
      <div class="pbtns"><button class="go" id="padjOk">完成</button><button class="gray" id="padjX">取消</button></div></div></div>`);
    document.body.appendChild(m);
    preparePreview(m);
    const pet = m.querySelector('#padjpet'), S = m.querySelector('#padjS'), Rg = m.querySelector('#padjR'), stg = m.querySelector('.padjst');
    const draw = () => {
      const ajm = Object.assign({}, p.ajm || {}), a = Object.assign({}, ajm[key] || {}); a[k] = U; ajm[key] = a;
      pet.innerHTML = petArt(look(p, { mood: 'happy', cls: 'big', ajm }));
      S.value = Math.round(U[2] * 100); Rg.value = Math.round(U[3]);
      m.querySelector('#padjSv').textContent = Math.round(U[2] * 100) + '%'; m.querySelector('#padjRv').textContent = Math.round(U[3]) + '°';
      const ly = U[5] || (k === 'k' ? 1 : 2); m.querySelectorAll('[data-ly]').forEach(b => b.classList.toggle('on', +b.dataset.ly === ly));
    };
    /* 只動位置、大小、角度、翻轉：直接改配件那一層的 transform；找不到（或換圖層）才整個重畫 */
    const fix = () => {
      U = ajClean(U) || ZERO.slice();
      const gs = pet.querySelectorAll(`[data-ajk="${k}"]`);
      if (!gs.length) { draw(); return; }
      gs.forEach(g => { const [cx, cy] = (g.dataset.pv || '100 100').split(' ').map(Number); g.setAttribute('transform', ajT(cx, cy, U)); });
      S.value = Math.round(U[2] * 100); Rg.value = Math.round(U[3]);
      m.querySelector('#padjSv').textContent = Math.round(U[2] * 100) + '%'; m.querySelector('#padjRv').textContent = Math.round(U[3]) + '°';
    };
    S.addEventListener('input', () => { U[2] = S.value / 100; fix(); });
    Rg.addEventListener('input', () => { U[3] = +Rg.value; fix(); });
    tap(m.querySelector('#padjF'), () => { U[4] = U[4] ? 0 : 1; fix(); });
    m.querySelectorAll('[data-ly]').forEach(b => tap(b, () => { const v = +b.dataset.ly; U[5] = v === (k === 'k' ? 1 : 2) ? 0 : v; U = ajClean(U) || ZERO.slice(); draw(); }));   // 換圖層要整個重畫   // 選回預設的那一層＝不用記
    tap(m.querySelector('#padjZ'), () => { U = ZERO.slice(); draw(); });
    /* 拖曳：手指移動的距離換成寵物圖的座標（寵物圖是 200×200） */
    let drag = null;
    stg.addEventListener('pointerdown', e => { const a = pet.querySelector('.pa'); if (!a) return; e.preventDefault(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, u0: U.slice(), k: 200 / (a.getBoundingClientRect().width || 200) }; try { stg.setPointerCapture(e.pointerId); } catch (_) { } });
    stg.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; U = drag.u0.slice(); U[0] += (e.clientX - drag.x) * drag.k; U[1] += (e.clientY - drag.y) * drag.k; fix(); });
    ['pointerup', 'pointercancel'].forEach(t => stg.addEventListener(t, e => { if (drag && e.pointerId === drag.id) drag = null; }));
    tap(m.querySelector('#padjX'), () => m.remove());
    tap(m.querySelector('#padjOk'), () => {
      const q = P(), ajm = q.ajm = Object.assign({}, q.ajm || {}), a = ajm[key] = Object.assign({}, ajm[key] || {}), c = ajClean(U);
      if (c) a[k] = c; else delete a[k];
      if (!Object.keys(a).length) delete ajm[key]; if (!Object.keys(ajm).length) delete q.ajm;
      q.lu = Date.now(); save(q); m.remove(); refresh(); paintTab(); say(pick2(['這樣戴剛剛好！', '好看嗎？']), 2000);
    });
    draw();
  }
  async function buyPet330(owner,field,id,price,sp){
    return pay330(()=>{
      const q=P();if(!q||q.sp!==sp)return false;
      const owned=q[field] ||= {};
      if(owned[id])return true;
      if(!TST()&&!coinSpendOnce(q,'shop_'+field+'_'+(field==='xo'?sp+'_':'')+id,price))return false;
      owned[id]=1;return true
    },()=>user===owner)
  }
  async function wear(id) {
    const owner=user;let p = P(), I = ITEMS[id];
    if (p[I.k] === id) { p[I.k] = ''; p.lu = Date.now(); save(p); refresh(); paintTab(); return; }   // 再點一次＝脫下來
    if (!p.own[id]) {
      if(I.xmas)return;
      if (!(await tryOn('i', id))) return;   // 先試穿，按「買下」才買
      if (!TST() && maxLv(p) < I.lv || (p.coin || 0) < I.p && !TST()) return;
      if(!await buyPet330(owner,'own',id,I.p,p.sp))return;p=P(); try { sfx.ticket(); } catch (e) { }
    }
    p[I.k] = id; p.lu = Date.now(); save(p); refresh(); paintTab(); bounce('spin', 'happy', 1000); fx('✨', 'star', 4); say(pick2(['好看嗎？', '我變漂亮了！', '酷吧！']), 2200);
  }
  async function shiny(i) {
    const owner=user;let p = P(), x = XS[i], L = lvOf(p.xp || 0).lv; p.xo = p.xo || {};
    if ((p.x | 0) === i) return;
    if (i && !p.xo[i]) {
      if (!(await tryOn('x', i))) return;
      if (!TST() && (L < x.lv || (p.coin || 0) < x.p)) return;
      if(!await buyPet330(owner,'xo',i,x.p,p.sp))return;p=P();
    }
    p.x = i; p.lu = Date.now(); save(p); refresh(); paintTab(); bounce('spin', 'happy', 1000); fx(i === 4 ? '✨' : '🎨', 'star', 4);
  }
  async function room(id) {
    const p = P(), r = ROOMS.find(x => x.id === id), account = typeof user === 'undefined' ? null : user;
    if (!r || (p.room || 'home') === id) return;
    if (r.p && !p.rooms[id]) {
      if (!(await tryOn('r', id)) || (typeof user !== 'undefined' && user !== account)) return;
      const current = P();
      if (!current) return;
      const paid = !!(current.rooms[id] || (id === 'observatory' && current.cl?.s?.room_observatory));
      if (!paid && !TST() && (maxLv(current) < r.lv || coinOf(current) < r.p)) return;
      if(!paid&&!await buyPet330(account,'rooms',id,r.p,p.sp))return;
      const q=P();q.rooms[id]=1;q.room=id;q.lu=Date.now();save(q);render();return;
    }
    p.room = id; p.lu = Date.now(); save(p); render();
  }

  /* ───────── 房間擺設 ───────── */
  let fuZ = '';
  function furTab(C) {
    const p = P(), rid = p.room || 'home', Z = FZ_ROOM[rid], R = ROOMS.find(x => x.id === rid) || ROOMS[0], zs = FZ_ORD.filter(z => Z[z]);
    if (!zs.includes(fuZ)) fuZ = zs.includes('b') ? 'b' : zs[0];
    const put = (p.fz && p.fz[rid]) || {}, has = id => TST() || !!(p.fo && p.fo[id]), c = p.coin || 0;
    const ids = Object.keys(FU).filter(id => roomFits(id, rid) && FU[id][2] === fuZ);
    const cur = placed(p, rid, fuZ), def = rid === 'home' && HOME_DEFAULT[fuZ];
    const label = z => FU[placed(p, rid, z)]?.[0] ||
      (rid === 'home' && HOME_DEFAULT[z] && !put[HOME_DEFAULT[z].hide] ? HOME_DEFAULT[z].name : '空的');
    let h = `<div class="psec">🛋️ ${R.n}的擺設 <small>每個位置放一件・換房間在「👒 衣櫃」</small>${cur ? ` <button class="padjb" data-fadj="${cur}">調整位置</button>` : ''}</div>
      <div class="pfuz">${zs.map(z => `<button data-z="${z}" class="${z === fuZ ? 'on' : ''}">${Z[z][0]}<small>${label(z)}</small></button>`).join('')}</div><div class="pgrid pfug">`;
    if (def && !cur) h += `<button class="pfuc${put[def.hide] ? '' : ' on'}" data-default><img src="${IMG}${def.file}.webp" alt="" onerror="this.hidden=true"><b>${def.name}</b><em>${put[def.hide] ? '免費擺回' : '收起來'}</em></button>`;
    ids.forEach(id => { const on = put[fuZ] === id && has(id), pr = fuPrice(id);
      h += `<button class="pfuc${on ? ' on' : ''}${has(id) ? '' : ' lock'}" data-f="${id}"><img src="${IMG}${id}.webp" alt="" draggable="false"><b>${FU[id][0]}</b><em>${on ? '✅ 擺著' : has(id) ? '擺上去' : `🪙 ${pr}`}</em></button>`; });
    C.innerHTML = h + '</div>';
    C.querySelectorAll('[data-z]').forEach(b => tap(b, () => { fuZ = b.dataset.z; paintTab(); }));
    const toggle = C.querySelector('[data-default]');
    if (toggle) tap(toggle, () => {
      const q = P();
      if ((q.room || 'home') !== 'home' || placed(q, 'home', fuZ)) return;
      const home = (q.fz ||= {}).home ||= {};
      if (home[def.hide]) delete home[def.hide]; else home[def.hide] = 1;
      q.fzu = Date.now(); save(q); render();
    });
    C.querySelectorAll('[data-f]').forEach(b => tap(b, () => furPut(b.dataset.f)));
    C.querySelectorAll('[data-fadj]').forEach(b => tap(b, () => furAdj(b.dataset.fadj)));
  }
  /* 調整擺設：拖曳移動、大小、角度、左右翻轉。拖曳時只改那一件的 style，不重畫房間（不會閃） */
  function furAdj(id) {
    const p = P(), F = FU[id]; if (!F) return; const [n, , z] = F, rid = p.room || 'home', Z = FZ_ROOM[rid]; if (!Z || !Z[z]) return;
    const ZERO = [0, 0, 1, 0, 0]; let U = faClean((p.fa || {})[id]) || ZERO.slice();
    const m = el('div', 'netDialog pmod pask ptrym padjm', `<div class="pmc"><div class="pmh2">調整擺設：${n}</div>
      <div class="pstage ptry padjst${night() ? ' night' : ''}">${roomArt(rid, p)}${furLayer(p, rid)}<div class="ppet">${petArt(look(p, { mood: 'happy', cls: 'big' }))}</div></div>
      <div class="padjc"><div class="ptryi">用手指在房間裡<b>拖曳</b>，${n}就會跟著移動</div>
      <label class="padjl"><span>大小</span><input type="range" id="pfaS" min="50" max="180" step="1"><b id="pfaSv"></b></label>
      <label class="padjl"><span>角度</span><input type="range" id="pfaR" min="-45" max="45" step="1"><b id="pfaRv"></b></label>
      <div class="pbtns"><button class="gray" id="pfaF">左右翻轉</button><button class="gray" id="pfaZ">恢復原本</button></div>
      <div class="pbtns"><button class="go" id="pfaOk">完成</button><button class="gray" id="pfaX">取消</button></div></div></div>`);
    document.body.appendChild(m);
    preparePreview(m);
    const S = m.querySelector('#pfaS'), Rg = m.querySelector('#pfaR'), stg = m.querySelector('.padjst'), lay = m.querySelector('.pfur');
    const img = () => m.querySelector(`.pfu[data-fu="${id}"]`);
    const fix = () => {
      U = faClean(U) || ZERO.slice(); const g = img(); if (g) g.setAttribute('style', fuStyle(id, z, Z, U));
      S.value = Math.round(U[2] * 100); Rg.value = Math.round(U[3]);
      m.querySelector('#pfaSv').textContent = Math.round(U[2] * 100) + '%'; m.querySelector('#pfaRv').textContent = Math.round(U[3]) + '°';
    };
    S.addEventListener('input', () => { U[2] = S.value / 100; fix(); });
    Rg.addEventListener('input', () => { U[3] = +Rg.value; fix(); });
    tap(m.querySelector('#pfaF'), () => { U[4] = U[4] ? 0 : 1; fix(); });
    tap(m.querySelector('#pfaZ'), () => { U = ZERO.slice(); fix(); });
    /* 拖曳：手指移動的距離換成房間寬、高的百分比 */
    let drag = null;
    stg.addEventListener('pointerdown', e => { const b = (lay || stg).getBoundingClientRect(); e.preventDefault(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, u0: U.slice(), w: b.width || 1, h: b.height || 1 }; try { stg.setPointerCapture(e.pointerId); } catch (_) { } });
    stg.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; U = drag.u0.slice(); U[0] += (e.clientX - drag.x) / drag.w * 100; U[1] += (e.clientY - drag.y) / drag.h * 100; fix(); });
    ['pointerup', 'pointercancel'].forEach(t => stg.addEventListener(t, e => { if (drag && e.pointerId === drag.id) drag = null; }));
    tap(m.querySelector('#pfaX'), () => m.remove());
    tap(m.querySelector('#pfaOk'), () => {
      const q = P(), fa = q.fa = Object.assign({}, q.fa || {}), c = faClean(U);
      if (c) fa[id] = c; else delete fa[id]; if (!Object.keys(fa).length) delete q.fa;
      q.fau = Date.now(); save(q); m.remove(); render(); say(pick2(['這樣擺剛剛好！', '房間變得更漂亮了！']), 2000);
    });
    fix();
  }
  /* 擺設預覽：把這件擺進房間（同一個位置原本的先拿開），寵物站在裡面，看完再決定買不買 */
  function tryFur(id) {
    const p = P(), [n, , z] = FU[id], rid = p.room || 'home', pr = fuPrice(id), c = p.coin || 0, lack = c < pr ? pr - c : 0;
    const fz = Object.assign({}, p.fz || {}); fz[rid] = Object.assign({}, fz[rid] || {}, { [z]: id });
    const tmp = Object.assign({}, p, { fz, fo: Object.assign({}, p.fo || {}, { [id]: 1 }) });
    return new Promise(res => {
      const m = el('div', 'netDialog pmod pask ptrym', `<div class="pmc"><div class="pmh2">👀 擺擺看：${n}</div>
        <div class="pstage ptry${night() ? ' night' : ''}">${roomArt(rid, tmp)}${furLayer(tmp, rid)}<div class="ppet">${petArt(look(p, { mood: 'happy', cls: 'big' }))}</div></div>
        <div class="ptryi">放在${FZ_ROOM[rid][z][0]}，每一隻寵物的房間都看得到${lack ? `<br><b>你現在有 🪙${c}</b>` : ''}</div>
        <div class="pbtns"><button class="go" data-a="1"${lack ? ' disabled' : ''}>${lack ? `金幣不夠，還差 🪙${lack}` : `🪙 ${pr} 買下並擺上去`}</button><button class="gray pmx" data-a="0">先不要</button></div></div>`);
      document.body.appendChild(m);
      bindPreview(m, res);
    });
  }
  async function furPut(id) {
    const owner=user;let p = P(), [, , z] = FU[id], rid = p.room || 'home', pr = fuPrice(id); p.fo = p.fo || {}; p.fz = p.fz || {}; p.fz[rid] = p.fz[rid] || {};
    if (p.fz[rid][z] === id) { delete p.fz[rid][z]; p.fzu = Date.now(); save(p); render(); return; }   // 再點一次＝收起來
    if (!TST() && !p.fo[id]) {
      if (!(await tryFur(id))) return;   // 2026-11-26 先看擺進房間的樣子，按「買下」才買（金幣不夠也能先看，按鈕會寫還差多少）
      if ((p.coin || 0) < pr) return;
      if(!await buyPet330(owner,'fo',id,pr,p.sp))return;p=P();p.fz||={};p.fz[rid]||={}; try { sfx.ticket(); } catch (e) { }
    }
    p.fz[rid][z] = id; p.fzu = Date.now(); save(p); render(); setTimeout(() => { bounce('spin', 'happy', 1000); fx('✨', 'star', 4); say(pick2(['好漂亮的房間！', '我好喜歡！', '謝謝你！']), 2200); }, 300);
  }

  /* ───────── 寵物屋：蛋籃、我的寵物、圖鑑 ───────── */
  function house(C) {
    const p = P(), list = mine(p);
    let h = `<div class="psec">🧺 蛋籃 <small>答題的經驗也會讓蛋長大，一次孵一顆</small></div>`;
    h += p.eggs.length ? `<div class="peggs">${p.eggs.map((e, i) => { const need = EGG_NEED[e.t | 0], pr = i ? 0 : Math.min(1, (e.ex || 0) / need); return `<button class="pegg${!i && pr >= 1 ? ' ready' : ''} t${e.t | 0}" data-e="${i}"><span class="pev">${eggSVG(pr, !i && pr >= 1 ? 'wob' : '', e.t)}</span><b>${EGG_N[e.t | 0]}</b><small>${i ? '排隊中' : pr >= 1 ? '👆 點我孵化！' : `孵化 ${Math.round(pr * 100)}%`}</small></button>`; }).join('')}</div>`
      : '<div class="pnone">現在沒有蛋。寵物養到 Lv.18 最終進化、或達成下面圖鑑的條件，就會得到新的蛋！</div>';
    h += `<div class="psec">🏠 我的寵物（${list.length}） <small>點一下換牠帶在身邊（只有帶在身邊的會升級）</small></div><div class="pcls mine">${list.map(r => { const lv = lvOf(r.xp || 0).lv; return `<button data-s="${r.sp}" class="${r.on ? 'on' : ''}">${petArt(look(r, { mood: 'ok' }))}<b>${NAMES[r.nm | 0]}</b><small>${formName(r.sp, lv, p.bts?.[r.sp])}・Lv.${lv}</small>${r.on ? '<em>✅ 在身邊</em>' : ''}</button>`; }).join('')}</div>`;
    h += `<div class="psec">📖 圖鑑 ${dexN()} / ${SP_KEYS.length}</div>`;
    [[0, '初始寵物'], [1, '★ 稀有寵物'], [2, '★★ 傳說寵物']].forEach(([t, n]) => {
      h += `<div class="pdxh r${t}">${n}${t ? '' : '<small>第一顆蛋可以選；寵物養到 Lv.18 會得到普通蛋，再選一隻</small>'}</div><div class="pdex">`;
      SP_KEYS.filter(k => SPECIES[k].r === t).forEach(sp => {
        const S = SPECIES[sp], r = list.find(x => x.sp === sp), has = !!p.dex[sp], lv = r ? lvOf(r.xp || 0).lv : 1, inEgg = p.eggs.some(e => e.sp === sp);
        let cnd = '';
        if (!has && t) { const v = S.pr(); cnd = inEgg ? '🥚 蛋已經在蛋籃裡了' : `${S.need}<i>${v[2] || `${Math.min(v[0], v[1])} / ${v[1]}`}</i>`; }
        h += `<div class="pdx${has ? ' has' : ''} r${t}">${petArt({ sp, lv, bt: p.bts?.[sp], sil: !has, mood: 'happy' })}<b>${has ? S.n : '？？？'}</b>${has ? `<small>${S.f.join(' → ')}</small>` : cnd ? `<span>${cnd}</span>` : ''}${SKILL[sp]||RARE_SKILL[sp] ? `<em class="pdxsk">✨ ${(SKILL[sp]||RARE_SKILL[sp]).n}：${skillText(sp, p.bts?.[sp])}</em>` : ''}</div>`;
      });
      h += '</div>';
    });
    C.innerHTML = h;
    C.querySelectorAll('[data-e]').forEach(b => tap(b, () => eggTap(+b.dataset.e)));
    C.querySelectorAll('.mine [data-s]').forEach(b => tap(b, () => switchTo(b.dataset.s)));
  }
  async function switchTo(sp) {
    const p = P(); if (p.sp === sp || !p.box[sp]) return;
    let r = p.box[sp]; if (!(await ask(`<div class="paskp">${petArt(look(r, { sp, mood: 'happy' }))}</div>換 ${NAMES[r.nm | 0]} 帶在身邊嗎？<small>${nameOf(p)}會回寵物屋休息，等級不會變</small>`, '換牠！'))) return;
    if (p !== P() || p.sp === sp || !p.box[sp]) return;
    r = p.box[sp];
    const now = srvNow(), welcome = (r.awaySince > 0 && now-r.awaySince >= 7*86400000) || r.welcomeBack;
    p.box[p.sp] = { ...pick(p), awaySince: now };
    PF.forEach(k => delete p[k]); Object.assign(p, r); p.sp = sp; delete p.box[sp];
    delete p.awaySince; if (welcome && !sum?.egg?.petreturn) p.welcomeBack = 1;
    p.su = Date.now();
    save(p); toast(`🐾 ${nameOf(p)}來陪你了！`); render();
  }
  function eggChanged() { closeModal(); toast('蛋籃或寵物已更新，請再確認一次'); render(); }
  function takeEgg(p, expected) {
    const e = p?.eggs[0];
    if (!e || p.st !== 'pet' || e.t !== expected.t || e.sp !== expected.sp ||
        e.eid !== expected.eid || !((e.ex || 0) >= EGG_NEED[e.t | 0])) return false;
    if (e.eid) {
      if (p.eggDone?.[e.eid]) return false;
      (p.eggDone ||= {})[e.eid] = 1;
    }
    p.eggs.shift();
    return true;
  }
  function eggTap(i) {
    const p = P(), e = p.eggs[i]; if (!e) return;
    if (i) { toast('🥚 一次孵一顆，等前面的蛋孵完喔'); return; }
    if ((e.ex || 0) < EGG_NEED[e.t | 0]) { toast(`🥚 再答對一些題目，蛋就會孵化（${Math.round((e.ex || 0) / EGG_NEED[e.t | 0] * 100)}%）`); return; }
    const fl = el('div', 'pflash'); document.body.appendChild(fl); setTimeout(() => fl.remove(), 900); tone2(500, .1); setTimeout(() => tone2(700, .12), 200);
    const expected = {...e};
    if (e.t === 0 || !e.sp) pickSpecies(sp => newPet(sp, expected), expected);
    else { const S = SPECIES[e.sp], m = modal(`<div class="pmh">🎉 ${EGG_N[e.t]}裂開了！</div><div class="pnow vis">${petArt({ sp: e.sp, lv: 1, mood: 'happy' })}</div><div class="pmh2">是<b>${S.n}</b>！<small>${TIER[S.r]}寵物・${S.f.join(' → ')}</small></div><button class="go" id="pok">幫牠取名字 ▶</button>`); try { confetti(140); sfx.win(); } catch (x) { } tap(m.querySelector('#pok'), () => newPet(expected.sp, expected)); }
  }
  /* 從蛋籃孵出來的新寵物：先取名字，再問要不要帶在身邊 */
  function newPet(sp, expected) {
    pickName(sp, async nm => {
      const p = P();
      if (!p || petOf(p,sp) || (!TST() && p.dex[sp]) || !takeEgg(p,expected)) return eggChanged();
      p.dex[sp] = 1; p.box[sp] = { nm, xp: 0, h: '', g: '', k: '', b: '', x: 0, xo: {} };
      save(p); closeModal(); toast(`🐣 歡迎 ${NAMES[nm]}！`); try { sfx.win(); confetti(100); } catch (e) { }
      if (await ask(`<div class="paskp">${petArt({ sp, lv: 1, mood: 'happy' })}</div>要換 ${NAMES[nm]} 帶在身邊嗎？<small>帶在身邊的寵物才會升級；${nameOf(p)}可以隨時換回來</small>`, '帶牠！', '等一下')) {
        if (p !== P() || p.sp === sp || !p.box[sp]) return render();
        const next = p.box[sp]; delete p.box[sp]; p.box[p.sp] = pick(p);
        PF.forEach(k => delete p[k]); Object.assign(p, next); p.sp = sp; p.su = Date.now(); save(p);
      }
      tab = 'house'; render();
    });
  }
  /* 進化動畫：發光 → 閃一閃 → 變身 */
  function showEvo() {
    const p = P(); if (!p || !p.evo || mod) return false;
    const e = p.evo; delete p.evo; save(p);
    const S = SPECIES[p.sp], a = look(p, { stage: e.f, mood: 'happy' }), b = look(p, { stage: e.t, mood: 'happy' });
    const m = modal(`<div class="pevo"><div class="pmh" id="pevh">咦？${nameOf(p)}的樣子……</div><div class="pevs"><div class="pev0">${petArt(a)}</div><div class="pev1">${petArt(b)}</div><i class="pevl" style="background-image:url(${IMG}${e.t === 3 ? 'fx-break' : 'fx-evo'}.webp)"></i><i class="pevu" style="background-image:url(${IMG}fx-up.webp)"></i></div><div class="pevt" id="pevt">　</div><button class="go" id="pevok">太棒了！</button></div>`);
    m.classList.add('evo'); if (e.t === 3) m.classList.add('pbt-evo');
    const reduce = document.documentElement.classList.contains('rm'); if (!reduce) [0, 400, 800, 1200, 1600, 2000, 2400].forEach((t, i) => setTimeout(() => tone2(440 + i * 70, .09), t));
    const ok = m.querySelector('#pevok'); ok.style.visibility = 'hidden';
    const done = () => {
      if (!m.isConnected) return; m.querySelector('.pevs').classList.add('done');
      m.querySelector('#pevh').textContent = e.t === 3 ? '突破成功！' : '✨ 進化了！✨';
      m.querySelector('#pevt').innerHTML = `${nameOf(p)}進化成「<b>${S.f[e.t]}</b>」了！${e.t === 3 ? `<small>${skillText(p.sp, true)}</small>` : e.t === 2 ? '<small>最終進化！還得到一顆新的蛋</small>' : '<small>繼續練習，Lv.18 還會再進化喔！</small>'}`;
      ok.style.visibility = 'visible'; try { confetti(160); sfx.win(); } catch (x) { }
    };
    if (reduce) done(); else setTimeout(done, 3300);
    tap(ok, () => { closeModal(); render(); });
    return true;
  }

  /* ───────── 第一顆蛋、孵化 ───────── */
  function eggPage(Pn, p) {
    const pr = Math.min(1, (p.ex || 0) / EGG_NEED[0]), S = el('div', 'cd pstage egg' + (night() ? ' night' : '')); S.id = 'pstage'; S.dataset.xmRoom = 'home';
    const left = Math.max(0, Math.ceil((EGG_NEED[0] - (p.ex || 0)) / 10));
    S.innerHTML = `${roomSVG()}<div class="pcoin">🪙 <b>${p.coin || 0}</b></div><div class="pbub">${pr >= 1 ? '喀啦喀啦…裡面有東西在動！點一下蛋！' : '這是一顆神奇的蛋，答對題目就能讓牠長大孵化！'}</div>
      <div class="ppet" id="ppet">${eggSVG(pr, 'big' + (pr >= 1 ? ' wob' : ''))}</div><div id="pfx"></div>`;
    Pn.appendChild(S);
    const B = el('div', 'cd pstat');
    B.innerHTML = `<div class="prow"><span class="pl">🥚 孵化</span><div class="pbar x"><i style="width:${pr * 100}%;background:linear-gradient(90deg,#ffd43b,#ff922b)"></i><b>${Math.round(pr * 100)}%</b></div></div>
      <div class="pcare">${pr >= 1 ? '👆 點一下蛋，看看裡面是誰！' : `再一次答對 ${left} 題左右就會孵化（第二次才答對也算一半）`}</div>`;
    Pn.appendChild(B);
    if (pr < 1) { const g = el('button', 'go pgo2', '✏️ 去練習孵蛋 ▶'); tap(g, () => startPractice((mixOf(subj) || MIX).key)); Pn.appendChild(g); }
    else tap(S.querySelector('#ppet'), () => hatch());
    Pn.appendChild(breakthroughCard(p));
    Pn.appendChild(el('div', 'phow', '💡 孵化以後可以從 8 種寵物裡選一隻、取名字。牠會跟著你練習升級、進化！'));
  }
  /* 測試工具：只有測試帳號看得到 */
  let testToolsOpen = false;
  function testTools(Pn, p) {
    const T = el('details', 'cd ptest'), egg = p.st === 'egg', L = egg ? 1 : lvOf(p.xp || 0).lv;
    T.open = testToolsOpen;
    T.addEventListener('toggle', () => { if (T.isConnected) testToolsOpen = T.open; });
    T.innerHTML = '<summary>測試工具</summary><div class="ptest-controls">' + (egg ? `<button data-t="ex">🥚 蛋直接可以孵</button>`
      : `<span>等級 Lv.${L}</span>${[1, 7, 18, 30].map(v => `<button data-t="lv" data-v="${v}"${v === L ? ' class="on"' : ''}>Lv.${v}</button>`).join('')}<button data-t="lv" data-v="${L - 1}">－1</button><button data-t="lv" data-v="${L + 1}">＋1</button>
        <select data-t="sp">${SP_KEYS.map(k => `<option value="${k}"${k === p.sp ? ' selected' : ''}>${SPECIES[k].n}</option>`).join('')}</select>
        <button data-t="fill">🍚💗 補滿</button><button data-t="egg">🥚 送一顆蛋</button>`) + '</div>';
    Pn.appendChild(T);
    const go = () => { save(p); render(); };
    T.querySelectorAll('button').forEach(b => tap(b, () => {
      const t = b.dataset.t;
      if (t === 'ex') p.ex = EGG_NEED[0];
      if (t === 'lv') { const v = Math.max(1, Math.min(MAXLV, +b.dataset.v)), a = stageOf(L), z = stageOf(v); p.xp = cum(v); delete p.evo; if (z > a) p.evo = { f: a, t: z }; }
      if (t === 'fill') { setFull(p, 100); setJoy(p, 100); }
      if (t === 'egg') { p.eggs = p.eggs || []; p.eggs.push({ t: 0, ex: EGG_NEED[0] }); }
      go();
    }));
    const S = T.querySelector('select'); if (S) S.onchange = () => { p.sp = S.value; p.su = Date.now(); p.dex = p.dex || {}; p.dex[S.value] = 1; delete p.evo; go(); };
  }
  function hatch() {
    const w = document.getElementById('ppet'); if (!w || hatch.busy) return; hatch.busy = 1; const birth = P().pb;
    w.classList.add('shake'); tone2(400, .1); setTimeout(() => tone2(500, .1), 300); setTimeout(() => tone2(650, .1), 600);
    setTimeout(() => {
      hatch.busy = 0; const f = el('div', 'pflash'); document.body.appendChild(f); setTimeout(() => f.remove(), 900);
      pickSpecies(sp => pickName(sp, nm => { const p = P();
        if (!p || p.st !== 'egg' || p.pb !== birth || !(p.ex >= EGG_NEED[0]) || p.box[sp] || p.dex[sp]) return eggChanged();
        p.sp = sp; p.nm = nm; p.st = 'pet'; p.xp = 0; p.dex[sp] = 1; setFull(p, 80); setJoy(p, 80); try { sfx.win(); confetti(120); } catch (e) { } toast(`🐣 歡迎 ${NAMES[nm]}！以後要一起努力喔！`); save(p); closeModal(); render(); }));
    }, 1300);
  }
  function modal(html) { closeModal(); mod = el('div', 'netDialog pmod', `<div class="pmc">${html}</div>`); document.body.appendChild(mod); return mod; }
  function closeModal() { if (mod) mod.remove(); mod = null; }
  /* 選初始寵物（還沒有的才能選） */
  function pickSpecies(cb, expected) {
    /* 一般：還沒養過的初始寵物；測試帳號：20 種裡現在沒在養的都能選（換寵物、送蛋測試用） */
    const p = P(), own = k => k === p.sp || (p.box || {})[k];
    let list = TST() ? SP_KEYS.filter(k => !own(k)) : STARTERS.filter(k => !p.dex[k]);
    if (!list.length) {   // 初始寵物都養過了（稀有、傳說要用稀有蛋、傳說蛋孵）：這顆蛋換成金幣，不會卡住
      const m = modal(`<div class="pmh">🎉 蛋裂開了！</div><div class="pmh2">初始寵物你都養過了！<br>這顆蛋變成 🪙100 金幣</div><button class="go" id="pok">收下 🪙100</button>`);
      tap(m.querySelector('#pok'), () => { const p = P(); if (!expected || !takeEgg(p,expected)) return eggChanged(); coinAdd(p, 100); save(p); closeModal(); render(); }); return;
    }
    const m = modal(`<div class="pmh">🎉 蛋裂開了！你想要哪一隻寵物？</div><div class="pspg">${list.map(k => `<button data-s="${k}">${petArt({ sp: k, lv: 1, mood: 'happy' })}<b>${SPECIES[k].n}</b><small>${SPECIES[k].f.join('→')}</small></button>`).join('')}</div>`);
    m.querySelectorAll('[data-s]').forEach(b => tap(b, () => cb(b.dataset.s)));
  }
  /* 取名字：sp＝新寵物（cb(名字) 收尾）；sp 是 null＝幫現在的寵物改名 */
  function pickName(sp, cb) {
    const p = P(), re = !sp, look1 = re ? look(p, { mood: 'happy' }) : { sp, lv: 1, mood: 'happy' };
    const m = modal(`<div class="pmh">${re ? '要改成什麼名字？' : '幫你的寵物取個名字吧！'}</div><div class="pnow">${petArt(look1)}</div>
      <div class="png">${NAMES.map((n, i) => `<button data-n="${i}" class="${re && (p.nm | 0) === i ? 'on' : ''}">${n}</button>`).join('')}</div>${re ? '<button class="gray pmx">取消</button>' : ''}`);
    m.querySelectorAll('[data-n]').forEach(b => tap(b, () => {
      const n = +b.dataset.n;
      if (re) { p.nm = n; p.lu = Date.now(); save(p); closeModal(); render(); } else cb(n);
    }));
    const x = m.querySelector('.pmx'); if (x) tap(x, closeModal);
  }

  /* ───────── 全班的寵物、按讚 ───────── */
  let CLS = null;
  async function loadClass() {
    if (CLS && Date.now() - CLS.at < 30000) return CLS;
    await fbOnline(); let v = null; if (db && online) { try { v = (await timeout(db.ref(`${ROOT}/pet`).get(), 8000)).val() || {}; } catch (e) { v = null; } }
    CLS = { at: Date.now(), ok: !!v, v: v || {} }; return CLS;
  }
  async function classPets(C) {
    C.innerHTML = '<div class="ld">讀取中…</div>';
    const R = await loadClass(); if (tab !== 'class' || !C.isConnected) return;
    if (!R.ok) { C.innerHTML = '<div class="ld">📴 連上網路才看得到同學的寵物</div>'; return; }
    const me = user.seat, p = P(), seats = allSeats2().filter(s => s !== me);
    const list = seats.map(s => ({ s, v: R.v[s] && Object.assign({}, R.v[s], { lv: Math.min(MAXLV, R.v[s].lv | 0) }) })).filter(x => x.v && SPECIES[x.v.sp])   // 還在用舊版的平板等級算法不一樣，最多顯示 Lv.30.sort((a, b) => (b.v.lv - a.v.lv) || a.s - b.s);
    if (!list.length) { C.innerHTML = '<div class="ld">同學們的寵物還在蛋裡面，快邀請大家一起來練習孵蛋！</div>'; return; }
    C.innerHTML = `<div class="psec">全班 ${list.length + (p.st === 'pet' ? 1 : 0)} 隻寵物・點一下可以送貼圖給牠 <small>（一天一次）</small></div><div class="pcls">${list.map(x => `<button data-s="${x.s}">${petArt(Object.assign({}, x.v, { mood: 'ok' }))}<b>${NAMES[x.v.nm | 0] || ''}</b><small>${seatName(x.s)}・Lv.${x.v.lv | 0}${x.v.dx > 1 ? `・📖${x.v.dx}` : ''}</small>${window.lkTitle346?.(x.v.tt)||''}</button>`).join('')}</div>`;
    C.querySelectorAll('[data-s]').forEach(b => tap(b, () => visit(+b.dataset.s, list.find(x => x.s === +b.dataset.s).v)));
  }
  const allSeats2 = () => [...SEATS.flat(), ...(user && isTest(user.seat) ? TEST_SEATS : [])];
  function visit(s, v) {
    const sent = LS.get('learn601_petlk_' + user.seat, {}), today = dkey(), done = sent[s] === today, S = SPECIES[v.sp];
    const m = modal(`<div class="pmh">${seatName(s)}的 ${NAMES[v.nm | 0]}<small class="pfs">${formName(v.sp, v.lv, v.bt)}（${S.n}）・Lv.${v.lv | 0}${S.r ? `<i class="ptier r${S.r}">${TIER[S.r]}</i>` : ''}</small></div><div class="pnow vis">${petArt(Object.assign({}, v, { mood: 'happy' }))}</div>
      <div class="pstk">${done ? '<div class="pdone">今天已經送過貼圖了，明天再來吧！</div>' : STICKERS.map((e, i) => i===5&&!sum?.egg?.petreturn?'':`<button data-e="${i}">${stkImg(i)}</button>`).join('')}</div><button class="gray pmx">關閉</button>`);
    m.querySelectorAll('[data-e]').forEach(b => tap(b, async () => {
      sent[s] = today; LS.set('learn601_petlk_' + user.seat, sent);
      enqueue(`${ROOT}/petlike/${s}/${user.seat}`, { e: +b.dataset.e, d: today, t: Date.now() }, true);
      m.querySelector('.pstk').innerHTML = `<div class="pdone">已經送出 ${stkImg(+b.dataset.e, 'pstks')} 了！</div>`; try { sfx.ok(); } catch (e) { }
      const n = m.querySelector('.pnow'); n.classList.remove('hop'); void n.offsetWidth; n.classList.add('hop');
    }));
    tap(m.querySelector('.pmx'), closeModal);
  }
  /* 自己今天收到的貼圖 */
  async function loadLikes() {
    if (!(await fbOnline()) || !user) return; let v = null;
    try { v = (await timeout(db.ref(`${ROOT}/petlike/${user.seat}`).get(), 8000)).val() || {}; } catch (e) { return; }
    const B = document.getElementById('plikes'); if (!B) return;
    const today = dkey(), got = Object.entries(v).filter(([f, x]) => x && x.d === today && STICKERS[x.e] && (!isTest(+f) || isTest(user.seat)));
    if (!got.length) return;
    B.innerHTML = `<div class="plk">今天收到：${got.map(([f, x]) => `<span title="${seatName(+f)}">${stkImg(x.e, 'pstks')}<small>${+f >= 98 ? '測' : f}</small></span>`).join('')}</div>`;
  }

  /* ───────── 樣式 ───────── */
  const css = `
  .pa{position:relative;width:100%;height:100%}.pa>svg,.pa>.pspk{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .pa .pmood{position:absolute;right:8%;top:18%;font-size:1.6em}
  #wish{display:flex;gap:1rem;align-items:center;margin-top:1rem}#wish .wv{width:6.5rem;height:6.5rem;flex:none}#wish .wi{flex:1;min-width:0}
  #wish .wt{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.2rem .8rem;font-size:1.3rem;font-weight:900;color:#c2255c}#wish .wt small{font-size:.95rem;color:#888;font-weight:800}#wish .wt em{font-style:normal;letter-spacing:.05em;filter:drop-shadow(0 0 1.5px #e8a0b4)}
  #wish .wr{display:flex;align-items:center;gap:.55rem;width:100%;border:0;border-radius:14px;background:#fff4e6;color:#5c4a32;font:inherit;font-size:1.12rem;font-weight:800;text-align:left;padding:.5rem .8rem;margin-top:.4rem;cursor:pointer}
  #wish .wr.d{background:#ebfbee;color:#2b8a3e;cursor:default}#wish .wr i{font-style:normal;flex:none;display:flex}#wish .wti{width:1.45rem;height:1.45rem;object-fit:contain}#wish .whs{display:inline-flex;gap:.08rem;vertical-align:-.2rem}#wish .whi{width:1.15rem;height:1.15rem;object-fit:contain}#wish .wr span{flex:1;min-width:0;line-height:1.3}#wish .wr b{flex:none;color:#e67700}#wish .wr u{flex:none;text-decoration:none;color:#e8590c}
  @media (max-width:600px){#wish{align-items:flex-start;gap:.5rem}#wish .wv{width:3.8rem;height:3.8rem}#wish .wt{font-size:1.15rem}#wish .wr{font-size:1rem;padding:.45rem .6rem}}
  .pa .pflt{animation:pflt 2.6s ease-in-out infinite}@keyframes pflt{50%{transform:translateY(-5px)}}
  .pspk i{position:absolute;width:22%;height:22%;background:center/contain no-repeat;animation:pspk 1.8s ease-in-out infinite}
  .pspk i:nth-child(1){left:12%;top:24%}.pspk i:nth-child(2){right:10%;top:40%;animation-delay:.6s}.pspk i:nth-child(3){left:40%;top:6%;animation-delay:1.2s}
  @keyframes pspk{0%,100%{transform:scale(.2) rotate(0);opacity:0}50%{transform:scale(1) rotate(45deg);opacity:1}}
  .psvg{display:block;width:100%;height:100%;overflow:visible}
  .psvg .peye{transform-box:fill-box;transform-origin:center;animation:pblink 4.5s infinite}
  @keyframes pblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
  .psvg.wob{animation:pwob 1.2s ease-in-out infinite;transform-origin:50% 90%}
  @keyframes pwob{0%,100%{transform:rotate(0)}20%{transform:rotate(-7deg)}40%{transform:rotate(6deg)}60%{transform:rotate(-4deg)}80%{transform:rotate(2deg)}}
  #petmini{display:flex;align-items:center;gap:.9rem;width:100%;margin-top:1rem;text-align:left;border:0;background:linear-gradient(135deg,#fff,#fff0f6);cursor:pointer;font-family:inherit}
  #petmini.glow{box-shadow:0 0 0 4px #ffe066,0 0 24px #ffd43b;animation:pglow 1.6s ease-in-out infinite}@keyframes pglow{50%{box-shadow:0 0 0 4px #ffe066,0 0 6px #ffd43b}}
  #petmini .pmv{width:5.6rem;height:5.6rem;flex:none}
  #petmini .pmi{flex:1;min-width:0}#petmini .pmt{font-size:1.4rem;font-weight:900;color:#d6336c}#petmini .pmt small{font-size:1rem;color:#f06595;margin-left:.3rem;white-space:nowrap;display:inline-block}
  #petmini .pms{font-size:1.05rem;color:#666;font-weight:800;margin-top:.25rem}
  #petmini .pmb{display:flex;align-items:center;gap:.35rem;margin-top:.3rem}#petmini .pmb .pbar{flex:1}
  #petmini .pgo{font-size:1.6rem;color:#f06595;flex:none}
  .pbar{position:relative;height:1.5rem;background:#f1f3f5;border-radius:1rem;overflow:hidden;flex:1}
  .pbar.s{height:.75rem}.pbar.x{height:1.7rem}
  .pbar i{position:absolute;inset:0 auto 0 0;border-radius:1rem;background:linear-gradient(90deg,#74c0fc,#4dabf7);transition:width .8s}
  .pbar i.f{background:linear-gradient(90deg,#ffd43b,#fab005)}.pbar i.j{background:linear-gradient(90deg,#ff8fab,#f06595)}
  .pbar b{position:relative;display:block;text-align:center;font-size:.95rem;line-height:1.5rem;color:#333}.pbar.x b{line-height:1.7rem}
  .pstage{position:relative;height:min(25rem,52vh);padding:0;overflow:hidden;border-radius:28px;container-type:size}
  .pstage.leg .ppet>.pa,.pstage.leg .ppet>.psvg{filter:drop-shadow(0 0 .55rem rgba(255,196,50,.9))}
  .pstage.leg .ppet::before{content:'';position:absolute;left:5%;right:5%;bottom:0;height:70%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,226,120,.55),transparent);animation:plegg 2.4s ease-in-out infinite;pointer-events:none}
  @keyframes plegg{50%{opacity:.4;transform:scale(1.07)}}
  .pskc{border:2px solid var(--c);background:linear-gradient(135deg,#fffbea,#fff)}.pskt{font-weight:900;color:var(--c);font-size:1.05rem}.pskt small{font-weight:700;color:#868e96;font-size:.78rem;margin-left:.4rem}
  .pskd{margin:.3rem 0 .55rem;font-weight:700;color:#495057}.pskc .pskb{padding:.35rem 1rem;font-size:.92rem;background:var(--c);box-shadow:0 4px 0 rgba(0,0,0,.18)}
  .pdxsk{display:block;font-style:normal;font-size:.72rem;font-weight:700;color:#b35c00;margin-top:.2rem;line-height:1.3}
  .psk{position:fixed;left:1rem;bottom:1rem;z-index:9000;width:14.5rem;height:14.5rem;pointer-events:none;animation:pskin 2.6s ease forwards}
  .pskfx{position:absolute;left:50%;top:40%;width:14rem;height:14rem;transform:translate(-50%,-50%)}
  .pskfx img{width:100%;height:100%;object-fit:contain;animation:pskb 1.3s ease-out forwards}
  .pskfx i{position:absolute;left:50%;top:50%;width:.8rem;height:.8rem;margin:-.4rem;border-radius:50%;background:radial-gradient(circle,#fff 25%,var(--c));box-shadow:0 0 .7rem var(--c);opacity:0;animation:pskp 1.3s ease-out forwards;animation-delay:calc(var(--d) * .1s + .15s)}
  @keyframes pskp{0%{transform:rotate(var(--a)) translateY(0) scale(.3);opacity:1}100%{transform:rotate(var(--a)) translateY(-6rem) scale(1);opacity:0}}
  @keyframes pskb{0%{transform:scale(.3);opacity:0}25%{opacity:1}100%{transform:scale(1.1);opacity:0}}
  .pskpet{position:absolute;left:50%;top:40%;width:10rem;height:10rem;filter:drop-shadow(0 0 .4rem #fff) drop-shadow(0 0 .3rem #fff);transform:translate(-50%,-50%);animation:pskj .6s ease-out}
  .pskpet>*{width:100%!important;height:100%!important;object-fit:contain}
  @keyframes pskj{0%{transform:translate(-50%,-10%) scale(.4)}60%{transform:translate(-50%,-62%) scale(1.1)}100%{transform:translate(-50%,-50%) scale(1)}}
  .psktx{position:absolute;left:0;right:0;bottom:0;background:#fff;border:3px solid var(--c);border-radius:16px;padding:.35rem .6rem;text-align:center;box-shadow:0 4px 0 rgba(0,0,0,.12)}
  .psktx b{display:block;color:var(--c);font-size:.95rem}.psktx span{font-size:.85rem;font-weight:700;color:#343a40}
  @keyframes pskin{0%{transform:translateX(-120%)}12%{transform:translateX(0)}85%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(-30%)}}
  .pfur{position:absolute;left:0;right:0;bottom:0;height:var(--room-height,100%);pointer-events:none}   /* 跟房間圖一樣高（房間圖 cover、靠下對齊） */
  .pfu{position:absolute;aspect-ratio:1;transform:translate(-50%,6.25%);max-width:none}.pfu.zw,.pfu.zs{transform:translate(-50%,50%)}
  .pstage.night .pfu,.prv.night .pfu{filter:brightness(.62) saturate(.85)}
  .pfuz{display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:.6rem}.pfuz button{flex:1;min-width:5.2rem;border:3px solid #f1f3f5;background:#fff;border-radius:14px;padding:.3rem .2rem;font:900 1rem inherit;font-family:inherit;color:#555;display:flex;flex-direction:column;align-items:center}
  .pfuz button small{font-size:.75rem;color:#999;font-weight:800;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pfuz button.on{border-color:#f06595;color:#d6336c;background:#fff0f6}
  .pfug{grid-template-columns:repeat(auto-fill,minmax(8rem,1fr))}.pfuc{background:#fff;border:3px solid #f1f3f5;border-radius:16px;padding:.4rem;display:flex;flex-direction:column;align-items:center;font-family:inherit}
  .pfuc img{width:6rem;height:6rem;object-fit:contain}.pfuc b{font-size:1rem;color:#444}.pfuc em{font-style:normal;font-size:.9rem;font-weight:900;color:#e67700}.pfuc.on{border-color:#f06595;background:#fff0f6}.pfuc.on em{color:#2b8a3e}
  .paskf img{width:8rem;height:8rem;object-fit:contain}
  .ptabs button{white-space:nowrap}@media (max-width:430px){.ptabs{gap:.25rem}.ptabs button{font-size:.86rem!important;padding:.55rem .05rem!important}}   /* 5 個分頁：手機上不要換行 */
  .proom.pimg{overflow:hidden;background-color:#f6d8b8}
  /* 舊圖已經畫了床與櫃子，新圖載入後才一起切換。 */
  .phome[data-clean] .phomebase,.phome[data-clean]+.pfur .zb,.phome[data-clean]+.pfur .zl{visibility:hidden}
  .phomebase{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:calc(100 * var(--room-unit));height:var(--room-height);pointer-events:none}
  .phomebase img{position:absolute;max-width:none;filter:drop-shadow(0 4px 5px #63271038)}
  .phomebase .default-bed{left:74.22%;top:25.44%;width:28.2%;height:42.7%}
  .phomebase .default-cabinet{right:73.5%;top:2.1%;width:39.3%;height:59%}
  .pstage .proom{position:absolute;inset:0;width:100%;height:100%}.proom.pimg{background-size:cover;background-position:50% 100%}.proom .pnight{position:absolute;inset:0;background:#1b1f4b;opacity:.35}
  .pstage .ppet{position:absolute;left:50%;bottom:2%;height:calc(100% - 5.6rem);aspect-ratio:1;max-width:82%;transform:translateX(-50%);cursor:pointer;touch-action:manipulation}
  .pstage .ppet>.pa,.pstage .ppet>.psvg{animation:pbob 2.6s ease-in-out infinite;transform-origin:50% 92%}
  .pstage.night .ppet>.pa{animation:pbreath 3.6s ease-in-out infinite}
  @keyframes pbob{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-6px) scale(.98,1.02)}}
  @keyframes pbreath{0%,100%{transform:scale(1,1)}50%{transform:scale(1.03,.97)}}
  .ppet.squish>.pa{animation:psq .5s ease-out 2!important}
  @keyframes psq{0%{transform:scale(1,1)}40%{transform:scale(1.12,.86)}70%{transform:scale(.95,1.06)}100%{transform:scale(1,1)}}
  .ppet.hop>.pa,.pnow.hop>.pa{animation:phop .55s ease-out 2!important}
  @keyframes phop{0%,100%{transform:translateY(0)}40%{transform:translateY(-34px) scale(.96,1.05)}80%{transform:translateY(0) scale(1.08,.92)}}
  .ppet.spin>.pa{animation:pspin .8s ease-in-out!important}
  @keyframes pspin{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}
  .ppet.nom>.pa{animation:pnom .25s ease-in-out 4!important}
  @keyframes pnom{50%{transform:scale(1.06,.94)}}
  .ppet.shake>.psvg{animation:pshake .12s linear infinite!important}
  @keyframes pshake{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(-5px) rotate(-4deg)}75%{transform:translateX(5px) rotate(4deg)}}
  .pflash{position:fixed;inset:0;background:#fff;z-index:60;animation:pflash .9s forwards;pointer-events:none}@keyframes pflash{0%{opacity:0}25%{opacity:1}100%{opacity:0}}
  .ptag{position:absolute;left:1rem;top:.9rem;background:rgba(255,255,255,.92);border-radius:16px;padding:.35rem .8rem;box-shadow:0 3px 0 #f1e3cf;z-index:2;max-width:55%}
  .ptag b{font-size:1.45rem;color:#d6336c;display:block;line-height:1.2}.ptag small{font-size:.95rem;color:#888;font-weight:800;display:block;line-height:1.35}
  .ptier{display:inline-block;white-space:nowrap;font-style:normal;font-size:.8rem;border-radius:8px;padding:0 .35rem;margin-left:.3rem;color:#fff;vertical-align:1px}.ptier.r1{background:#7950f2}.ptier.r2{background:linear-gradient(90deg,#f59f00,#e8590c)}
  .pcoin{position:absolute;right:1rem;top:.9rem;background:#fff9db;border:3px solid #ffe066;border-radius:16px;padding:.3rem .8rem;font-size:1.35rem;font-weight:900;color:#e67700;z-index:2}
  .pbub{position:absolute;left:50%;top:7%;transform:translateX(-50%);max-width:min(22rem,80%);background:#fff;border-radius:18px;padding:.5rem .9rem;font-size:1.2rem;font-weight:900;color:#555;box-shadow:0 4px 12px rgba(0,0,0,.1);z-index:2;text-align:center}
  .pbub::after{content:'';position:absolute;left:50%;bottom:-9px;margin-left:-9px;border:9px solid transparent;border-top-color:#fff;border-bottom:0}
  .pbub.pop{animation:popin .35s}
  .pstage.night .pbub{background:#e7e9ff}.pstage.night .pbub::after{border-top-color:#e7e9ff}
  #pfx{position:absolute;inset:0;pointer-events:none;z-index:3}
  .pf{position:absolute;bottom:45%;font-size:2rem;animation:pfly 1.6s ease-out forwards;opacity:0}
  @keyframes pfly{0%{opacity:0;transform:translate(0,0) scale(.4)}20%{opacity:1;transform:translate(-10px,-30px) scale(1.1)}100%{opacity:0;transform:translate(20px,-140px) scale(.8)}}
  .pball{position:absolute;left:8%;bottom:10%;font-size:3rem;z-index:3;animation:pball 1.6s ease-in-out forwards}
  @keyframes pball{0%{transform:translate(0,0) rotate(0)}35%{transform:translate(28vw,-9rem) rotate(260deg)}60%{transform:translate(min(38vw,22rem),-1rem) rotate(400deg)}80%{transform:translate(min(46vw,27rem),-3rem) rotate(500deg)}100%{transform:translate(min(56vw,33rem),0) rotate(620deg);opacity:0}}
  .pfood{position:absolute;right:12%;top:30%;font-size:3.2rem;z-index:3;animation:pfood 1s ease-in forwards}
  @keyframes pfood{0%{transform:scale(.5);opacity:0}30%{transform:scale(1.2);opacity:1}100%{transform:translate(-22vw,7rem) scale(.4);opacity:0}}
  #plikes{position:absolute;left:1rem;bottom:.8rem;z-index:2}.plk{background:rgba(255,255,255,.92);border-radius:14px;padding:.3rem .6rem;font-size:1rem;font-weight:900;color:#d6336c;display:flex;flex-wrap:wrap;gap:.3rem;max-width:16rem}
  .plk span{font-size:1.25rem;display:inline-flex;align-items:center}.plk .pstks{width:1.5rem;height:1.5rem}.plk small{font-size:.7rem;color:#999;margin-left:.1rem}
  .pstat{margin-top:.8rem;display:flex;flex-direction:column;gap:.5rem}
  .prow{display:flex;align-items:center;gap:.6rem}.prow .pl{width:5rem;flex:none;font-size:1.15rem;font-weight:900;color:#555}
  .pevo1{font-size:1.05rem;font-weight:900;color:#7048e8;text-align:center}.pevo1 b{font-size:1.25rem}
  .pcare{font-size:1.05rem;font-weight:900;color:#f08c00;text-align:center}
  .pdec{font-size:.85rem;color:#868e96;font-weight:700;margin:.15rem 0 .3rem}.pday{display:flex;justify-content:center;gap:.5rem 1.2rem;flex-wrap:wrap;font-size:1rem;font-weight:900;color:#666}.pday b{color:#e67700}
  .ptest{background:#fff9db;border:2px dashed #fcc419;padding:.4rem .7rem;margin-bottom:.6rem}
  .ptest summary{cursor:pointer;font-weight:900;color:#965416}
  .ptest-controls{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;margin-top:.45rem}
  .ptest span{font-weight:900;color:#555;margin-right:.2rem}
  .ptest button,.ptest select{border:2px solid #ffe066;background:#fff;border-radius:10px;padding:.25rem .6rem;font:inherit;font-weight:800;color:#555}.ptest button.on{background:#ffe066}
  .pacts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.6rem;margin-top:.8rem}
  .pact{background:#fff;border:0;border-radius:20px;box-shadow:0 5px 0 #f1e3cf;padding:.55rem .2rem;font-size:1.05rem;font-weight:900;color:#555;display:flex;flex-direction:column;align-items:center;gap:.15rem;font-family:inherit}
  .pact span{font-size:2rem;line-height:1}.pact:active{transform:translateY(3px);box-shadow:0 2px 0 #f1e3cf}.pact.cool{opacity:.55}
  .ptabs{display:flex;gap:.5rem;margin-top:1.1rem}.ptabs button{flex:1;border:0;border-radius:16px 16px 0 0;padding:.65rem .3rem;font-size:1.15rem;font-weight:900;background:#f1f3f5;color:#888;font-family:inherit;position:relative}
  .ptabs button.on{background:#fff;color:#d6336c}.pdot{position:absolute;top:.4rem;right:.5rem;width:.7rem;height:.7rem;border-radius:50%;background:#fa5252}
  .ptab{border-top-left-radius:0;border-top-right-radius:0;min-height:10rem}
  .psec{font-size:1.15rem;font-weight:900;color:#666;margin:.7rem 0 .4rem}.psec small{color:#999;font-size:.9rem;margin-left:.4rem}
  .pnone{font-size:1rem;font-weight:800;color:#999;background:#f8f9fa;border-radius:14px;padding:.6rem .8rem}
  .pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(7.2rem,1fr));gap:.6rem}
  .pitem{background:#fff9fb;border:3px solid #ffdeeb;border-radius:18px;padding:.5rem .3rem;display:flex;flex-direction:column;align-items:center;gap:.1rem;font-family:inherit}
  .pitem .fi{font-size:2.6rem;line-height:1.1}.pitem .fii{width:3.2rem;height:3.2rem;object-fit:contain}.pfood img{width:4rem;height:4rem;object-fit:contain}.pitem .fci{width:3rem;height:3rem;object-fit:contain}.pitem b{font-size:1.05rem;color:#444}.pitem small{font-size:.85rem;color:#888;font-weight:800}
  .pitem em{font-style:normal;font-size:.95rem;font-weight:900;color:#e67700;margin-top:.15rem}
  .pitem.poor{opacity:.55}.pitem.lock{opacity:.5;filter:grayscale(.7)}.pitem.on{border-color:#f06595;background:#fff0f6}.pitem.on em{color:#2b8a3e}
  .pitem .isvg{width:100%;height:3.6rem;object-fit:contain}
  .pgrid.cols{grid-template-columns:repeat(auto-fill,minmax(5.6rem,1fr))}
  .pcol{background:#fff;border:3px solid #f1f3f5;border-radius:16px;padding:.4rem .2rem;display:flex;flex-direction:column;align-items:center;font-family:inherit}
  .pcol i{width:2.4rem;height:2.4rem;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--m) 55%);border:3px solid #fff;box-shadow:0 0 0 2px var(--m);font-style:normal;display:flex;align-items:center;justify-content:center}
  .pcol small{font-size:.85rem;font-weight:800;color:#666;margin-top:.15rem}.pcol em{font-style:normal;font-size:.85rem;font-weight:900;color:#e67700}
  .pcol.on{border-color:#f06595}.pcol.lock{opacity:.45}
  .pgrid.rooms{grid-template-columns:repeat(auto-fill,minmax(8.4rem,1fr))}
  .proomb{background:#fff;border:3px solid #f1f3f5;border-radius:16px;padding:.35rem;display:flex;flex-direction:column;align-items:center;font-family:inherit}
  .proomb .prv{position:relative;display:block;width:100%;aspect-ratio:400/260;border-radius:10px;overflow:hidden}.proomb .prv .proom{position:absolute;inset:0;width:100%;height:100%}
  .proomb b{font-size:1rem;color:#444;margin-top:.2rem}.proomb em{font-style:normal;font-size:.9rem;font-weight:900;color:#e67700}.proomb.on{border-color:#f06595}.proomb.on em{color:#2b8a3e}.proomb.lock{opacity:.5;filter:grayscale(.6)}
  .pcls{display:grid;grid-template-columns:repeat(auto-fill,minmax(7.4rem,1fr));gap:.6rem}
  .pcls button{background:linear-gradient(180deg,#fff,#fff4e6);border:0;border-radius:18px;box-shadow:0 4px 0 #f1e3cf;padding:.4rem .3rem .5rem;display:flex;flex-direction:column;align-items:center;font-family:inherit}
  .pcls .pa{width:5.6rem;height:5.6rem}.pcls b{font-size:1.05rem;color:#d6336c}.pcls small{font-size:.85rem;color:#888;font-weight:800}
  .pcls.mine button.on{box-shadow:0 0 0 3px #f06595,0 4px 0 #f1e3cf}.pcls em{font-style:normal;font-size:.85rem;font-weight:900;color:#2b8a3e}
  .peggs{display:flex;gap:.6rem;flex-wrap:wrap}
  .pegg{background:#fffbea;border:3px solid #ffe8a3;border-radius:18px;padding:.4rem .6rem;display:flex;flex-direction:column;align-items:center;font-family:inherit;min-width:7rem}
  .pegg .pev{display:block;width:4.6rem;height:4.6rem}.pegg b{font-size:1.05rem;color:#555}.pegg small{font-size:.85rem;font-weight:900;color:#e67700}
  .pegg.ready{border-color:#fcc419;box-shadow:0 0 14px #ffe066}.pegg.t1{background:#f8f0ff;border-color:#d0bfff}.pegg.t2{background:#fff9db;border-color:#ffd43b}
  .pdxh{font-size:1.05rem;font-weight:900;color:#868e96;margin:.6rem 0 .35rem}.pdxh small{font-size:.85rem;color:#aaa;margin-left:.4rem}.pdxh.r1{color:#7950f2}.pdxh.r2{color:#e8590c}
  .pdex{display:grid;grid-template-columns:repeat(auto-fill,minmax(7.6rem,1fr));gap:.5rem}
  .pdx{background:#f8f9fa;border-radius:16px;padding:.35rem .3rem .5rem;display:flex;flex-direction:column;align-items:center;text-align:center}
  .pdx .pa{width:5rem;height:5rem}.pdx b{font-size:1rem;color:#adb5bd}.pdx.has{background:linear-gradient(180deg,#fff,#fff4e6);box-shadow:0 3px 0 #f1e3cf}.pdx.has b{color:#d6336c}
  .pdx.r1.has{background:linear-gradient(180deg,#fff,#f3f0ff)}.pdx.r2.has{background:linear-gradient(180deg,#fff,#fff3bf)}
  .pdx small{font-size:.72rem;color:#999;font-weight:800}.pdx span{font-size:.78rem;color:#868e96;font-weight:800;line-height:1.3}.pdx span i{display:block;font-style:normal;color:#e67700}
  .phow{margin-top:.9rem;font-size:1rem;color:#888;font-weight:800;text-align:center}
  .pgo2{display:block;margin:.9rem auto 0;font-size:1.4rem}
  .pmod{position:fixed;inset:0;background:rgba(40,20,60,.45);z-index:50;display:flex;align-items:center;justify-content:center;padding:1rem;animation:fade .25s}
  .pmod.pask{z-index:55}
  .pmc{background:#fff;border-radius:28px;padding:1.2rem;max-width:42rem;width:100%;max-height:92vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.25);text-align:center}
  .padjb{margin-left:.5rem;border:2px solid #d0bfff;background:#f3f0ff;color:#6741d9;border-radius:999px;font:inherit;font-size:.85rem;font-weight:900;padding:.1rem .7rem;cursor:pointer}.padjst{touch-action:none;cursor:grab}.padjl{display:flex;align-items:center;gap:.6rem;margin:.35rem .2rem;font-weight:900;color:#555}.padjl span{flex:none;width:2.6rem}.padjl input{flex:1;accent-color:#7048e8;height:1.6rem}.padjl b{flex:none;width:3.2rem;text-align:right;color:#7048e8}@media (max-height:520px) and (orientation:landscape){.pmod.padjm .pmc{max-width:min(46rem,96vw);width:min(46rem,96vw);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:0 .9rem;align-items:center}.pmod.padjm .pmh2{grid-column:1/-1}.pmod.padjm .pstage.ptry{width:100%;height:min(15rem,64vh);margin:0}.pmod.padjm .ptryi{margin-bottom:.3rem}}.padjly{display:flex;align-items:center;gap:.4rem;margin:.5rem .2rem .2rem;font-weight:900;color:#555}.padjly span{flex:none;width:2.6rem}.padjly button{flex:1;min-width:0;border:2px solid #dee2e6;background:#fff;color:#555;border-radius:12px;font:inherit;font-size:.92rem;font-weight:900;padding:.35rem .2rem;cursor:pointer}.padjly button.on{border-color:#7048e8;background:#f3f0ff;color:#6741d9}.padjm .pbtns{margin-top:.5rem;display:flex;gap:.5rem;justify-content:center}.padjm .pbtns button:not(.go){border:2px solid #dee2e6;background:#fff;color:#555;border-radius:14px;font:inherit;font-size:1rem;font-weight:900;padding:.45rem 1.1rem;cursor:pointer}.padjm .pbtns .go{padding:.45rem 1.6rem}.pask .pmc{max-width:26rem}.ptrym .pmc{max-width:30rem}.pmod .pstage.ptry{height:min(18rem,46vh);margin:0 auto .7rem;border-radius:22px}.ptry .ppet{cursor:default;height:calc(100% - 2rem)}.ptryi{color:#666;font-weight:700;margin-bottom:.8rem;line-height:1.5}.ptryi b{color:#e8590c}.ptrym .go[disabled]{background:#ced4da;border-color:#ced4da;box-shadow:none;color:#fff}.ptrym .pmx{white-space:nowrap;flex:none}.ptryh{background:#fff4e6;color:#d9480f;font-weight:900;border-radius:14px;padding:.45rem .8rem;margin-bottom:.4rem}.pmh2{font-size:1.3rem;font-weight:900;color:#444;margin-bottom:.8rem}.pmh2 small{display:block;font-size:.95rem;color:#888;margin-top:.3rem}
  .paski .isvg{width:7rem;height:5rem;object-fit:contain}.paskp{width:8rem;height:8rem;margin:0 auto .4rem}
  .pbtns{display:flex;gap:.6rem;justify-content:center}.pbtns .go{margin:0;font-size:1.3rem}.pbtns .pmx{margin:0}
  .pmh{font-size:1.6rem;font-weight:900;color:#d6336c;margin-bottom:.8rem;line-height:1.3}.pmh small{font-size:1rem;color:#999}
  .pmh .pfs{display:block;margin-top:.25rem;font-size:1.05rem}   /* 好友寵物：種類、等級放第二行，不會被切斷 */
  .pspg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem}
  .pspg button{background:linear-gradient(180deg,#fff,#fff0f6);border:3px solid #ffdeeb;border-radius:20px;padding:.4rem .25rem;font-family:inherit;display:flex;flex-direction:column;align-items:center}
  .pspg .pa{width:6.4rem;height:6.4rem}.pspg b{font-size:1.15rem;color:#555}.pspg small{font-size:.72rem;color:#999;font-weight:800}
  .pspg button:active,.png button:active{transform:scale(.95)}
  .pnow{width:9rem;height:9rem;margin:0 auto .6rem}.pnow.vis{width:12rem;height:12rem}
  .png{display:grid;grid-template-columns:repeat(auto-fill,minmax(5.4rem,1fr));gap:.45rem;margin-bottom:.8rem}
  .png button{background:#fff9db;border:3px solid #ffe066;border-radius:14px;padding:.45rem .2rem;font-size:1.15rem;font-weight:900;color:#e67700;font-family:inherit}.png button.on{background:#ffe066}
  .pstk{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.5rem;margin:.4rem 0 1rem}.pstk .pdone{grid-column:1/-1}.pstk button{font-size:2.4rem;background:#fff0f6;border:3px solid #ffdeeb;border-radius:18px;padding:.35rem;display:flex;align-items:center;justify-content:center;aspect-ratio:1}
  .pstki{width:100%;max-width:4rem;height:auto;aspect-ratio:1;object-fit:contain;display:block;pointer-events:none}.pstks{width:1.6em;height:1.6em;object-fit:contain;vertical-align:middle}
  .pdone{font-size:1.2rem;font-weight:900;color:#2b8a3e}
  .pmx{font-size:1.1rem;border:0;background:#e9ecef;border-radius:14px;padding:.5rem 1.6rem;font-weight:900;color:#555;font-family:inherit;margin-top:.3rem}
  .pmod.evo{background:radial-gradient(circle,#3b2a7a,#140d33)}.pmod.evo .pmc{background:transparent;box-shadow:none;color:#fff}
  .pbt.pbt-active{padding:.65rem .75rem}
  .lp-help-q[data-guide="pet"]{min-width:44px;min-height:44px}
  .pbt.pbt-mini{display:grid;grid-template-columns:1fr auto;align-items:center;padding:.25rem .75rem}
  .pbt-mini p{grid-column:1/-1;font-size:.85rem;line-height:1.4;margin:0 0 .3rem}
  .pbt-mini h3 .ico,.pbt-guide .pmh .ico{width:1.4em;height:1.4em;vertical-align:middle}
  .pbt .pbt-help{min-height:44px;background:#efe9fc;color:#53349a;border:0;border-radius:14px;padding:0 .45rem;white-space:nowrap;font:inherit;font-size:.82rem;font-weight:800;cursor:pointer}
  .pbt-active h3{flex-wrap:wrap}
  .pbt button.pbtcell{font:inherit;border:1px solid #c9b8f4;color:#47376c;cursor:pointer;min-height:44px}
  .pbtcell strong{font-size:.7rem;text-decoration:underline;color:#5532aa}
  .pmc.pbt-guide{max-height:min(90vh,calc(100dvh - 2rem));overscroll-behavior:contain}
  .pbt-guide article{display:flex;gap:.65rem;text-align:left;padding:.55rem .4rem .55rem 0;border-top:1px solid #eee;font-size:.94rem;line-height:1.5}
  .pbt-guide article .ico{width:2rem;height:2rem;flex:none}
  .pbt-guide article p{margin:.15rem 0 0;color:#484657}
  .pbt-guide .lp-close{min-height:44px}
  .pbthead{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.55rem;align-items:center;margin-bottom:.36rem}
  .pbt h3{margin:0;display:flex;gap:.35rem;align-items:center;font-size:1.06rem}
  .pbthead p{font-size:.8rem;line-height:1.35;margin:.14rem 0 0;color:#505a53}
  .pbtpreview{margin:0;display:grid;justify-items:center;min-width:4rem;padding:.15rem .25rem;background:#efe9fc;border-radius:.7rem;color:#4c3e68}
  .pbtpreview img{width:4.25rem;height:2.5rem;object-fit:contain;filter:brightness(0) invert(.22) sepia(.32) hue-rotate(215deg) saturate(1.6)}
  .pbtpreview figcaption{font-size:.68rem;line-height:1.1;font-weight:800}
  .pbticon{width:1.4em;height:1.4em;object-fit:contain;vertical-align:middle}
  .pbtgrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.25rem}
  .pbtcell{display:grid;justify-items:center;text-align:center;gap:.04rem;background:#f6f3ff;border-radius:.55rem;padding:.18rem .1rem;min-width:0}
  .pbtcell.full{background:#e5f7ed;color:#226146}.pbtcell b{font-size:.75rem;line-height:1.2}.pbtcell b span{font-variant-numeric:tabular-nums;white-space:nowrap}
  .pbtcell small{font-size:.62rem;line-height:1.18}.pbtcell img{width:1.4rem;height:1.4rem}
  .pbtbottom{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;justify-content:space-between;margin-top:.4rem}
  .pbt-active .pbtbottom{font-size:.83rem}.pbt-active .pbtbottom .go{min-height:44px;padding:.28rem .9rem;font-size:1rem}
  @media(max-width:380px){.pbtcell b span{display:block}}
  .pbtbottom button:disabled{opacity:.55;cursor:default}.pbtneed{color:#a42739}.pbtresult{display:flex;align-items:center;gap:.3rem}
  .pbt-evo .pevl{z-index:0}.pbt-evo .pevs>div{z-index:1}.pbt-evo .pevu{display:none}
  html.rm .pbt-evo .pevs.done .pev1{animation:none;opacity:1;filter:none}
  html.rm .pbt-evo .pevs.done .pevl{animation:none;opacity:1}.pbt-evo .pevs.done .pevl{opacity:.75}
  .pevo .pmh{color:#fff3bf}.pevs{position:relative;width:min(16rem,70vw);height:min(16rem,70vw);margin:1rem auto}
  .pevs>div{position:absolute;inset:0}.pev0{animation:pev0 3.3s forwards}.pev1{opacity:0;filter:brightness(0) invert(1);animation:pev1 3.3s forwards}
  @keyframes pev0{0%{filter:none}18%{filter:brightness(0) invert(1)}30%,46%,62%,74%,84%,90%{opacity:1;filter:brightness(0) invert(1)}38%,54%,68%,79%,87%,93%,100%{opacity:0;filter:brightness(0) invert(1)}}
  @keyframes pev1{0%,30%,46%,62%,74%,84%,90%{opacity:0}38%,54%,68%,79%,87%,93%,99%{opacity:1}100%{opacity:1}}
  .pevs.done .pev0{display:none}.pevs.done .pev1{animation:pev2 .9s forwards}@keyframes pev2{0%{opacity:1;filter:brightness(0) invert(1)}100%{opacity:1;filter:none}}
  .pevl,.pevu{position:absolute;inset:-30%;background:center/contain no-repeat;opacity:0;pointer-events:none}.pevs.done .pevl{animation:pevl 1.1s ease-out}.pevs.done .pevu{animation:pevu 1.6s ease-out .2s}
  .pev0{animation:pev0 3.3s forwards}.pevs:not(.done) .pevl{animation:pevg 3.3s ease-in forwards}@keyframes pevg{0%{opacity:0;transform:scale(.4) rotate(0)}100%{opacity:.75;transform:scale(1) rotate(90deg)}}
  @keyframes pevu{0%{opacity:0;transform:scale(.5) rotate(0)}30%{opacity:1}100%{opacity:0;transform:scale(1.3) rotate(40deg)}}
  @keyframes pevl{0%{opacity:1;transform:scale(.3)}100%{opacity:0;transform:scale(1.4)}}
  .pevt{font-size:1.5rem;font-weight:900;color:#fff;min-height:3.4rem}.pevt b{color:#ffe066}.pevt small{display:block;font-size:1rem;color:#d0bfff;margin-top:.3rem}
  .petend{color:#e67700}.pboost{display:block;font-size:.95rem;color:#f08c00;margin-top:.2rem}
  .ptop{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));gap:1rem}
  .ptop .pright,.ptop .pleft{display:flex;flex-direction:column;gap:.8rem;min-width:0}
  .ptop .pstat,.ptop .pacts{margin-top:0}
  .ptop .pacts{grid-template-columns:repeat(3,minmax(0,1fr))}
  .ptop .pact{min-height:4.6rem;justify-content:center}
  .ptop .pstage{flex:1 0 auto;height:clamp(19rem,min(52vh,65vw),29rem)}
  .ptop .proomhead{display:flex;align-items:flex-start;justify-content:space-between;gap:.4rem;padding:.7rem}
  .ptop .ptag,.ptop .pcoin{position:relative;inset:auto;max-width:none;padding:.3rem .5rem}
  .ptop .ptag{min-width:0;overflow-wrap:anywhere}
  .ptop .pcoin{white-space:nowrap;font-size:1.1rem}
  .ptop .pbub{position:relative;left:auto;top:auto;transform:none;width:fit-content;margin:0 auto;font-size:1rem}
  .ptop .pstage .ppet{width:var(--pet-size);height:var(--pet-size);max-width:none}
  .ptop .xe-pet-sleigh{position:relative;display:block;top:auto;right:auto;width:21%;height:12%;margin:.4rem 4% 0 auto}
  @media (max-width:700px){.pacts{grid-template-columns:repeat(3,minmax(0,1fr))}.pstage{height:min(22rem,48vh)}.pstage .ppet{height:calc(100% - 8.2rem)}.pbub{font-size:1rem;top:4.6rem}.ptag b{font-size:1.2rem}.pcoin{font-size:1.1rem}
    .pspg{grid-template-columns:repeat(2,minmax(0,1fr))}.pspg .pa{width:5.4rem;height:5.4rem}.ptabs button{font-size:1rem;padding:.6rem .15rem}.pdex{grid-template-columns:repeat(auto-fill,minmax(6.6rem,1fr))}}`;
  const S = document.createElement('style'); S.textContent = css + `
  @media (max-height:520px) and (min-width:600px){.pstage{height:min(22rem,80vh)}.pstage .ppet{height:calc(100% - 4.2rem)}.pbub{top:.9rem;font-size:1rem;max-width:min(20rem,44%)}}`; document.head.appendChild(S);

  window.PET = { breakthroughCard, checkNewAquaPet,newPetLearningSkill,wolfCorrection,RARE_SKILL,nextEggs,guardCoin,guardXP,guardJoy,refreshBreakthrough, SKILL, skillOn, skillLv, skillFx, legIcon, wishCard, _ADJ: ADJ, _GOGT: GOGT, _GOGA: GOGA, coinAdd, coinOnce, coinSpendOnce, coinOf, mergePet, night: () => night(), petSVG, petArt, eggSVG, itemSVG, SPECIES, ITEMS, XS, ROOMS, FOODS, NAMES, STICKERS, lvOf, stageOf, formName, cum, xpNeed, MAXLV, EVO, gain, note, endMsg, homeCard, page, P, fullNow, joyNow, moodOf, look, pub, refresh, closeModal, patJoy, feedStored, feedCrop, cropFood, nameOf, showEvo, checkAch, publicPayload, _set: (k, v) => { if (k === 'night') night.f = v; } };
})();
