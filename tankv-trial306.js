/* 大砲遊戲共用的畫面、動畫、操作（大砲對轟、大砲混戰都用這一份）——規則在 tank.js
   TKV.mount({cv, ctl, host})：host 提供
     state() → {map, seed, moves, out, mode}　canAct() 現在能不能操作　solo() 同一台平板輪流
     me() → 我是第幾個玩家（-1＝觀戰）　names() → [名字…]　skins() → [造型代號…]
     send(一步)　live(瞄準)　idle() 動畫播完
   坦克圖：img/game/tank-{造型}-body-v2（車身，朝右）＋ tank-{造型}-barrel-v2（砲管，左端圓軸是旋轉中心）；進階以上的造型是 -v4，接點寫在 V4。
   圖只是外觀：被打中的判定、彈道照 tank.js，不會因為造型不同而改變（每台平板才算得一樣）。
   每款砲口位置不同：瞄準點和砲彈畫面上從該款的砲口（muzzleAt）出發，飛幾步後接回真正的彈道（blendK），落點完全不變。 */
(function (root) {
  const TK = root.TK;
  let W = TK.W, H = TK.H;
  const FONT = "'PingFang TC','Microsoft JhengHei','Noto Sans TC',sans-serif";
  const TURN_MS = 30000;   // 回合 30 秒（原多人 40 秒、單機 60 秒，統一 30 秒）
  /* 隊伍顏色（換了造型也分得出敵我：頭上一條隊伍色條＋名字） */
  const TEAMC = {
    ffa: [{ main: '#ef4444', dark: '#b91c1c', name: '紅' }, { main: '#3b82f6', dark: '#1d4ed8', name: '藍' }, { main: '#22c55e', dark: '#15803d', name: '綠' }, { main: '#f59e0b', dark: '#b45309', name: '黃' }],
    team: [{ main: '#ef4444', dark: '#b91c1c', name: '紅隊' }, { main: '#3b82f6', dark: '#1d4ed8', name: '藍隊' }, { main: '#ef4444', dark: '#b91c1c', name: '紅隊' }, { main: '#3b82f6', dark: '#1d4ed8', name: '藍隊' }]
  };
  const SKINS = ['forest', 'desert', 'glacier', 'ember', 'volt', 'nebula', 'rhino', 'falcon', 'tortoise', 'stormwolf', 'auroracorn', 'abyssshark', 'solardragon', 'phoenix', 'astraltemple', 'copperstag', 'cobaltbeetle', 'sandscorpion', 'frostsaber', 'jademantis', 'amethystspider', 'chronogryphon', 'astralwhale', 'thundermammoth', 'obsidiandragon'];
  const SKIN_N = { forest: '森林嫩葉', desert: '暖金沙丘', glacier: '冰藍山嶺', ember: '珊瑚烈焰', volt: '青綠閃電', nebula: '紫夜星辰', rhino: '鐵角犀衛', falcon: '疾風獵鷹', tortoise: '森甲巨龜', stormwolf: '雷霆天狼', auroracorn: '極光獨角獸', abyssshark: '深海巨鯊', solardragon: '曜日龍皇', phoenix: '熾天鳳凰', astraltemple: '星穹聖殿', copperstag: '赤銅雄鹿', cobaltbeetle: '鈷藍甲蟲', sandscorpion: '沙鋼蠍衛', frostsaber: '霜刃劍虎', jademantis: '翡翠刃螳', amethystspider: '紫晶幻蛛', chronogryphon: '時序獅鷲', astralwhale: '星淵鯨皇', thundermammoth: '雷霆神象', obsidiandragon: '黑曜龍甲' };
  /* 每款車身量好的砲塔接口（車身圖 256 px 寬的座標）和履帶底 */
  const PORT = { forest: [171, 71], desert: [170, 72], glacier: [176, 59], ember: [170, 70], volt: [175, 61], nebula: [170, 63] };
  /* 進階、史詩、傳說九款：車身圖都裁成 256 寬。p 砲塔接口、bot 履帶底（車身圖高度）、piv 砲管旋轉中心、w/h 砲管圖大小、k 砲管縮放（對車身） */
  const V4 = {"rhino":{"p":[175.8,42.3],"bot":164,"piv":[23.4,22.3],"w":200,"h":45,"k":0.6192},"falcon":{"p":[168.5,37.2],"bot":123,"piv":[15.4,16.4],"w":200,"h":32,"k":0.6352},"tortoise":{"p":[188.2,57.6],"bot":167,"piv":[20.0,19.6],"w":200,"h":39,"k":0.7986},"stormwolf":{"p":[193.6,52.1],"bot":159,"piv":[21.3,20.9],"w":200,"h":42,"k":0.6148},"auroracorn":{"p":[190.1,74.2],"bot":199,"piv":[20.6,20.6],"w":200,"h":41,"k":0.7587},"abyssshark":{"p":[196.9,61.6],"bot":177,"piv":[21.5,22.2],"w":200,"h":44,"k":0.6422},"solardragon":{"p":[180.1,67.6],"bot":177,"piv":[15.6,20.8],"w":200,"h":39,"k":0.7828},"phoenix":{"p":[185.0,58.5],"bot":187,"piv":[17.4,19.9],"w":200,"h":39,"k":0.739},"astraltemple":{"p":[173.4,92.2],"bot":203,"piv":[17.9,19.9],"w":200,"h":38,"k":0.818},"copperstag":{"p":[174,78],"bot":217,"piv":[27,31],"w":200,"h":61,"k":0.48},"cobaltbeetle":{"p":[169,72],"bot":215,"piv":[27,29],"w":200,"h":57,"k":0.48},"sandscorpion":{"p":[168,54],"bot":199,"piv":[23,28],"w":200,"h":55,"k":0.5},"frostsaber":{"p":[178,60],"bot":187,"piv":[28,31],"w":200,"h":62,"k":0.46},"jademantis":{"p":[174,81],"bot":203,"piv":[28,28],"w":200,"h":55,"k":0.44},"amethystspider":{"p":[170,63],"bot":187,"piv":[25,28],"w":200,"h":55,"k":0.5},"chronogryphon":{"p":[174,90],"bot":215,"piv":[25,27],"w":200,"h":54,"k":0.52},"astralwhale":{"p":[175,80],"bot":204,"piv":[25,26],"w":200,"h":52,"k":0.5},"thundermammoth":{"p":[163,66],"bot":192,"piv":[24,27],"w":200,"h":54,"k":0.54},"obsidiandragon":{"p":[187,64],"bot":173,"piv":[13,19],"w":200,"h":39,"k":0.71}};
  /* 2026-11-23 新增九款：圖檔版本 v5（霜刃劍虎 v6 側臉修正版），接點也寫在 V4 */
  const winterBodies=Object.fromEntries(Object.entries(root.XMAS_GAMES?.items||{}).filter(([,v])=>v.slot==="body"));
  for(const [i,[id,item]] of Object.entries(Object.entries(winterBodies))){
    SKINS.push(id);SKIN_N[id]=item.n;
    V4[id]={p:+i===0?[177,63]:[168,98],bot:182,piv:[28,37.5],w:200,h:71,k:.62};
  }
  const ART_V = {obsidiandragon: 'v1', copperstag: 'v5', cobaltbeetle: 'v5', sandscorpion: 'v5', frostsaber: 'v6', jademantis: 'v5', amethystspider: 'v5', chronogryphon: 'v5', astralwhale: 'v5', thundermammoth: 'v5'};
  const loadoutSkin = value => {
    const sk = String(value || '').split('~')[0];
    return SKINS.includes(sk) ? sk : '';
  };
  const ENHANCED_ROOM=TK.RUINS_VER, LOOK_ROOM=10;
  function packLook(skin,effects,ver=TK.VER) {
    const selected=loadoutSkin(skin)||'forest',sk=ver<11&&winterBodies[selected]?'forest':selected;
    if(ver<ENHANCED_ROOM)return sk==='obsidiandragon'?'forest':sk;
    const tail=effects?.tail||(effects?.spark?'spark':''),victory=effects?.victory||(effects?.ice?'ice':'');
    const valid=(id,slot,old)=>TankLooks.items[id]?.slot===slot&&(ver>=LOOK_ROOM||id===old)&&(ver>=11||!TankLooks.items[id].season)?TankLooks.items[id].code:'';
    const flags=valid(tail,'tail','spark')+valid(victory,'victory','ice');
    const badge=window.TrialVault?.code();
    return badge?sk+'~'+flags+'~'+badge:flags?sk+'~'+flags:sk;
  }
  function readLook(value,slot) {
    if(!loadoutSkin(value))return '';
    const parts=String(value).split('~');
    return parts.length>=2?TankLooks.decode(parts[1],slot):'';
  }
  const ART = sk => ART_V[sk] || (V4[sk] ? 'v4' : 'v2'), bodyName = sk => winterBodies[sk]?winterBodies[sk].art+"-body":`tank-${sk}-body-${ART(sk)}`, barName = sk => winterBodies[sk]?winterBodies[sk].art+"-barrel":`tank-${sk}-barrel-${ART(sk)}`;
  /* 每款砲管圖量出來的砲口尖端 x（砲管圖座標） */
  const MUZ_X = {"forest":197,"desert":197,"glacier":197,"ember":197,"volt":197,"nebula":197,"rhino":200,"falcon":200,"tortoise":200,"stormwolf":200,"auroracorn":200,"abyssshark":200,"solardragon":200,"phoenix":200,"astraltemple":200,"copperstag":198,"cobaltbeetle":198,"sandscorpion":198,"frostsaber":198,"jademantis":198,"amethystspider":198,"chronogryphon":198,"astralwhale":198,"thundermammoth":198,"obsidiandragon":199,"xmasparade":197,"xmassnowman":197};
  const BODY_W = 256, BODY_BOTTOM = 182, BAR_PIV = [28, 37.5], BAR_W = 200, BAR_H = 72;
  const TANK_WW = 66, BAR_K = .62;
  const FUEL_MIN = 6;   // 剩下的油少於這些（平地按一下「移動」走 3 小步的量，約 3%）就算沒油：顯示 0%、不能再開，免得顯示 1～3% 卻幾乎開不動   // 車身在場地上 66 寬；砲管縮到跟砲塔接口一樣粗
  // Only the local trial renderer sees these keys. Never serialize them into a room.
  const mounts={"relicrock":{"p":[203.616,70.702],"bot":179,"piv":[18.792,30.337],"w":200,"h":60,"k":0.79,"muz":188.255},"relicyeti":{"p":[187.243,66.13],"bot":166,"piv":[16.911,26.349],"w":200,"h":54,"k":0.79,"muz":188.618},"relicthunder":{"p":[204.8,77.304],"bot":185,"piv":[21.429,29.962],"w":200,"h":56,"k":0.79,"muz":191.071},"relichell":{"p":[204.185,67.29],"bot":176,"piv":[20.619,33.584],"w":200,"h":61,"k":0.79,"muz":190.034}};
  for(const [sk,g] of Object.entries(mounts)){V4[sk]=g;ART_V[sk]='v1';MUZ_X[sk]=g.muz}
  const IMGC = {};
  const img = n => { let i = IMGC[n]; if (!i) { i = IMGC[n] = new Image(); i.src = 'img/game/' + n + '.webp'; } return i; };
  const ok = i => i && i.complete && i.naturalWidth > 0;
  const prevName = sk => winterBodies[sk]?winterBodies[sk].art+"-preview":`tank-${sk}-preview-${ART(sk)}`;   // 整台（含砲管）的展示圖：抽籤卡、上方名牌用
  SKINS.forEach(s => { img(bodyName(s)); img(barName(s)); img(prevName(s)); });
  /* 展示圖四周有透明邊：量一次實際畫到的範圍，畫的時候只取那一塊，小圖才不會縮得太小 */
  const TRIM = {};
  function trimOf(i) { const k = i.src; if (TRIM[k]) return TRIM[k]; let b = [0, 0, i.naturalWidth, i.naturalHeight];
    try { const w = i.naturalWidth, h = i.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) if (d[(y * w + xx) * 4 + 3] > 12) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= x0) b = [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; } catch (e) { }
    return (TRIM[k] = b); }
  /* 在 (x,y,w,h) 的框裡畫整台坦克（有砲管）；展示圖還沒載好就先畫車身。align：0 置中、-1 靠左 */
  function drawTankPic(c, sk, x, y, w, h, align = 0) { let i = img(prevName(sk)); if (!ok(i)) i = img(bodyName(sk)); if (!ok(i)) return;
    const [sx, sy, sw, sh] = trimOf(i), k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k;
    c.drawImage(i, sx, sy, sw, sh, align < 0 ? x : x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }
  /* 進階、史詩、傳說九款：基本彈換成跟坦克同造型的砲彈（圖檔彈頭朝右，飛的時候跟著方向轉）。其他武器、初階坦克照舊 */
  const SHELL_SK = SKINS.slice(6).filter(sk=>!winterBodies[sk]), shellName = sk => `tank-${sk}-shell-v1`, SHELL_L = 40;   // 場上長 40（基本彈圓球直徑 14、坦克 66 寬；縮小的手機畫面也看得出造型）
  SHELL_SK.forEach(s => img(shellName(s)));
  /* 傳說三款的主題特效：砲口（發射一次）、拖尾（跟著每顆砲彈）、命中（每次爆炸一次）。圖是靜態的，用大小、透明度做動畫。
     ax、ay：錨點在圖上的位置（0～1，量過的）；砲口＝左邊發光起點，拖尾＝右邊亮尖（接彈尾），命中＝爆發中心。
     大小以坦克車身寬 B（TANK_WW）為準：砲口寬 0.55B、150 ms；拖尾長 0.75B、透明度 .7；命中寬 1.05B、450 ms。其他坦克、缺圖時照原本的效果。 */
  const FXM = {"solardragon-muzzle":{"ax":0.194,"ay":0.577},"solardragon-trail":{"ax":0.966,"ay":0.523},"solardragon-impact":{"ax":0.533,"ay":0.531},"phoenix-muzzle":{"ax":0.152,"ay":0.583},"phoenix-trail":{"ax":0.963,"ay":0.563},"phoenix-impact":{"ax":0.552,"ay":0.521},"astraltemple-muzzle":{"ax":0.318,"ay":0.542},"astraltemple-trail":{"ax":0.96,"ay":0.53},"astraltemple-impact":{"ax":0.498,"ay":0.517}};
  const FX_SK = ['solardragon', 'phoenix', 'astraltemple'], fxName = (sk, k) => `fx-${sk}-${k}-v1`;
  FX_SK.forEach(sk => ['muzzle', 'trail', 'impact'].forEach(k => img(fxName(sk, k))));
  const fxImg = (sk, k) => { if (!FX_SK.includes(sk)) return null; const i = img(fxName(sk, k)); return ok(i) ? i : null; };
  let fxs = [];   // 正在播的砲口、命中特效 {i 圖, x, y, ang, w 寬, ax, ay, life, max, k}
  function fxAdd(sk, k, x, y, ang, wB, life) { const i = fxImg(sk, k); if (!i) return false; if (k === 'impact' && fxs.filter(f => f.k === 'impact').length >= 4) return true;   // 散花多顆同時命中：最多同時 4 個
    const m = FXM[sk + '-' + k]; fxs.push({ i, x, y, ang, w: wB * TANK_WW, ax: m.ax, ay: m.ay, life, max: life, k }); return true; }
  Object.values(TankLooks.items).filter(v=>v.slot==='tail').forEach(v=>img(v.art));
  function drawTrail(c,look,shot,fade) {
    const art=img(look.art);
    if(!ok(art))return;
    const [x,y,angle,width]=shot;
    fxDraw(c,art,x,y,angle,width,.95,.5,fade);
  }
  function fxDraw(c, i, x, y, ang, w, ax, ay, a) { const h = w * i.naturalHeight / i.naturalWidth; c.save(); c.globalAlpha = Math.max(0, Math.min(1, a)); c.translate(x, y); c.rotate(ang); c.drawImage(i, -ax * w, -ay * h, w, h); c.restore(); }
  function drawFx(c, dt) {
    for (const f of fxs) {
      f.life -= dt; const p = 1 - Math.max(0, f.life) / f.max;   // 0 → 1
      if (f.k === 'muzzle') fxDraw(c, f.i, f.x, f.y, f.ang, f.w * (.55 + .55 * Math.min(1, p * 2.5)), f.ax, f.ay, p < .35 ? 1 : 1 - (p - .35) / .65);
      else fxDraw(c, f.i, f.x, f.y, 0, f.w * (.35 + .65 * (1 - (1 - p) * (1 - p))), f.ax, f.ay, (p < .4 ? 1 : 1 - (p - .4) / .6) * (f.sub ? .7 : 1));
    }
    fxs = fxs.filter(f => f.life > 0);
  }
  ['wind-left', 'wind-right', 'health', 'wait'].forEach(n => img(`tank-ui-${n}-v2`));
  /* 場地背景（GPT 畫的，16:7；下面 1/3 是淡色，地面由程式畫才能炸出坑） */
  const bgImg = site => img(`tank-bg-${site}`);

  /* 砲彈圖示：普通、三連發、超級用 V3 的圖；彈跳、散花、傳送用 GPT 第二版畫的圖；
     鑽地、築牆已經拿掉（只剩 11-06 開的舊房間用得到），用程式畫的 */
  const WIMG = { n: 'img/game/ammo-normal.webp', t: 'img/game/ammo-triple.webp', s: 'img/game/ammo-super.webp', b: 'img/game/ammo-bounce.webp', c: 'img/game/ammo-cluster.webp', p: 'img/game/ammo-teleport.webp', h: 'img/game/ammo-heal.webp' };
  function drawnIcon(w) {
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
    const ball = (x, y, r, a, b) => { const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#fff3dc'; g.lineWidth = 4; g.stroke(); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (w === 'b') { ball(48, 44, 26, '#ffb35c', '#e8590c'); g.strokeStyle = '#8a3b0a'; g.lineWidth = 3; g.beginPath(); g.moveTo(22, 44); g.lineTo(74, 44); g.moveTo(48, 18); g.lineTo(48, 70); g.stroke(); g.beginPath(); g.arc(30, 44, 22, -1, 1); g.stroke(); g.beginPath(); g.arc(66, 44, 22, Math.PI - 1, Math.PI + 1); g.stroke(); g.strokeStyle = '#c9a27a'; g.lineWidth = 4; g.beginPath(); g.ellipse(48, 86, 22, 5, 0, 0, 7); g.stroke(); }
    else if (w === 'c') { ball(40, 40, 20, '#ff9ad5', '#d6336c'); [[74, 30], [78, 52], [66, 72], [44, 78], [22, 70]].forEach(([x, y], k) => ball(x, y, 8, ['#ffd43b', '#74c0fc', '#8ce99a', '#ffa8a8', '#b197fc'][k], ['#f59f00', '#1c7ed6', '#2f9e44', '#e03131', '#7048e8'][k])); }
    else if (w === 'd') { g.save(); g.translate(48, 50); g.rotate(.5); const gr = g.createLinearGradient(-20, 0, 20, 0); gr.addColorStop(0, '#adb5bd'); gr.addColorStop(.5, '#f1f3f5'); gr.addColorStop(1, '#868e96'); g.fillStyle = gr; g.beginPath(); g.moveTo(-18, -30); g.lineTo(18, -30); g.lineTo(0, 36); g.closePath(); g.fill(); g.strokeStyle = '#fff3dc'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#495057'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const y = -22 + k * 13, hw = 16 - k * 4; g.beginPath(); g.moveTo(-hw, y); g.lineTo(hw, y + 7); g.stroke(); } g.fillStyle = '#f08c00'; g.fillRect(-20, -40, 40, 12); g.restore(); g.fillStyle = '#a0522d'; [[18, 82, 7], [78, 80, 6], [30, 88, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); }
    else if (w === 'w') { g.fillStyle = '#8b5a2b'; g.beginPath(); g.moveTo(8, 84); g.quadraticCurveTo(48, 6, 88, 84); g.closePath(); g.fill(); g.strokeStyle = '#fff3dc'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#c98b4b'; for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { const x = 20 + r * 9 + k * 18, y = 74 - r * 16; g.fillRect(x, y, 15, 12); } g.fillStyle = '#6cd35c'; g.beginPath(); g.ellipse(48, 30, 14, 6, 0, 0, 7); g.fill(); }
    else if (w === 'p') { const gr = g.createRadialGradient(48, 48, 4, 48, 48, 38); gr.addColorStop(0, '#f3d9fa'); gr.addColorStop(.5, '#b197fc'); gr.addColorStop(1, '#5f3dc4'); g.fillStyle = gr; g.beginPath(); g.arc(48, 48, 36, 0, 7); g.fill(); g.strokeStyle = '#fff3dc'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); for (let t = 0; t < 14; t += .2) { const r = 3 + t * 2.2, x = 48 + r * Math.cos(t), y = 48 + r * Math.sin(t); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    return c.toDataURL('image/png');
  }
  const ICON = {}; const wIcon = w => ICON[w] || (ICON[w] = WIMG[w] || drawnIcon(w));
  const WSHOW = { n: '普通', t: '三連發', b: '彈跳', c: '散花', d: '鑽地', w: '築牆', p: '傳送', s: '超級', h: '補血' };

  /* 場地的顏色、裝飾 */
  const LOOK = {
    grass: { sky: ['#5fb6ff', '#bfe6ff', '#fff3d6'], hills: ['#a5c8e8', '#8fb8a8'], dirt: ['#c98b4b', '#a86b34', '#6e4522'], top: ['#3f9d3a', '#6cd35c'], edge: '#5a3818', floor: '#3aa0e0', deco: 'tree' },
    desert: { sky: ['#6fb9ef', '#ffe7b0', '#ffd08a'], hills: ['#f0c27a', '#dfa75c'], dirt: ['#f2c46d', '#dda24a', '#a8722f'], top: ['#e2ae55', '#f7d58b'], edge: '#9a6a2a', floor: '#e9b866', deco: 'cactus' },
    snow: { sky: ['#8fbdea', '#d6e8fa', '#f5f9ff'], hills: ['#c9d9ec', '#b0c4dd'], dirt: ['#a3b0c2', '#8592a6', '#5b6678'], top: ['#e9f2fb', '#ffffff'], edge: '#5b6678', floor: '#a5d8ff', deco: 'pine' },
    volcano: { sky: ['#ff8e5e', '#ffbf8a', '#ffe1b8'], hills: ['#8a5a52', '#6e4640'], dirt: ['#7a4a3a', '#5c3529', '#3a2019'], top: ['#5b4a3a', '#7d6550'], edge: '#2a140e', floor: '#ff5a1f', deco: 'rock' },
    islands: { sky: ['#5fbaff', '#c3eaff', '#eefbff'], hills: [], dirt: ['#c98b4b', '#a86b34', '#6e4522'], top: ['#3f9d3a', '#6cd35c'], edge: '#5a3818', floor: '#3aa0e0', deco: 'palm' },
    moon: { sky: ['#0b1033', '#1d2a5c', '#353b74'], hills: ['#2c3360', '#3a4275'], dirt: ['#b8b8c8', '#9898ac', '#6a6a80'], top: ['#cfd0de', '#e6e7f0'], edge: '#55556a', floor: '#1d2240', deco: 'rockm', stars: 1 },
    canyon: { sky: ['#78c4ff', '#ffd9a8', '#ffb98a'], hills: ['#d98a5e', '#c4744a'], dirt: ['#d9774a', '#b85a33', '#7a3a20'], top: ['#8aa64a', '#a9c25e'], edge: '#5a2a14', floor: '#3aa0e0', deco: 'shrub' },
    ruins: { sky: ['#68bfc8', '#b7e0d9', '#f9dfb0'], hills: ['#acaca2', '#878e97'], dirt: ['#ac875b', '#80634f', '#5a4746'], top: ['#bcab75', '#dec995'], edge: '#6a5346', floor: '#87705b', deco: 'rock' }
  };

  /* 操作區的樣式（兩款遊戲共用；用 #pdCtl 開頭，蓋過頁面原本的） */
  const CSS = `
#pdCtl .pdw{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.3rem;flex:0 0 auto;width:14rem;align-content:center}
#pdCtl .pdw button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-width:0;min-height:2.9rem;padding:.15rem .1rem;border:3px solid #e9d5ae;background:#fff;border-radius:12px;font-weight:900;color:#7a5a32;font-size:.78rem;position:relative;line-height:1.05}
#pdCtl .pdw button img{width:1.9rem;height:1.9rem;object-fit:contain;pointer-events:none}
#pdCtl .pdw button b{font-size:.76rem;white-space:nowrap}
#pdCtl .pdw button em{position:absolute;top:-.45rem;right:-.35rem;margin:0;font-style:normal;font-size:.72rem;background:#7a5a32;color:#fff;border-radius:999px;padding:.05rem .32rem;line-height:1.15}
#pdCtl .pdw button.bonus em{background:#e8590c}
#pdCtl .pdw button.on{border-color:#f59f00;background:#fff3bf;color:#c2410c}
#pdCtl .pdw button:disabled{opacity:.38}
#pdCtl .pdk label{display:flex;align-items:center;justify-content:center;gap:.2rem}
#pdCtl .tki{width:1.2rem;height:1.2rem;object-fit:contain;pointer-events:none;vertical-align:middle}
#pdCtl .pdk button{min-width:2.75rem;min-height:2.75rem}
#pdCtl .pdk button.mv{background:#fff;box-shadow:0 4px 0 #d9b97f;border:2px solid #e9d5ae;padding:0;display:grid;place-items:center}
#pdCtl .pdk button.mv .tki{width:2.1rem;height:2.1rem}
#pdCtl #pdFire{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;min-width:6.8rem;min-height:3.4rem}
#pdCtl #pdFire .tki{width:2.6rem;height:2.6rem}
#pdCtl .pdbar.fuel b{font-size:.95rem}
.tkst{border-collapse:collapse;margin:0 auto;font-weight:900;color:#5c4326;font-size:1rem;background:#fff;border-radius:14px;overflow:hidden}
.tkst th{font-size:.82rem;color:#9a7a52;padding:.25rem .55rem;background:#fbf3e2}
.tkst td{padding:.25rem .55rem;text-align:center;border-top:1px solid #f0e2c4}
.tkst td:first-child{text-align:left;white-space:nowrap}
.tkst td i{display:inline-block;width:.8rem;height:.8rem;border-radius:50%;margin-right:.35rem;vertical-align:-.05rem}
.tkst small{display:block;font-size:.72rem;color:#b89a6a}
#pdCtl{max-width:100%;box-sizing:border-box}#pdCtl .pdk{min-width:0;max-width:100%}#pdCtl .pdk button.flip{flex:none}
#pdCtl .pdslider{flex:1 1 3.5rem;min-width:0;height:2.75rem;accent-color:#f59f00;touch-action:none;cursor:pointer}
#pdCtl .pdslider:disabled{opacity:.4}
#pdBadgeToast{position:absolute;left:50%;top:.6rem;transform:translateX(-50%);z-index:30;background:#fff7e0;border:3px solid #f59f00;color:#92400e;font-weight:900;border-radius:999px;padding:.45rem 1rem;box-shadow:0 6px 18px rgba(0,0,0,.25);pointer-events:none;white-space:nowrap}
#pdCtl .pdw button.r-rare{border-color:#38bdf8;background:#f0f9ff}#pdCtl .pdw button.r-epic{border-color:#a855f7;background:#faf5ff}#pdCtl .pdw button.r-legend{border-color:#f59e0b;background:#fffbeb;box-shadow:0 0 0 2px #fde68a}
@media (min-width:820px){#pdCtl .pdw button b,#pdCtl .pdw button small,#pdCtl .pdw button em{font-size:16px}}
#pdCtl .pdw button small{font-size:.66rem;color:#9a7a52;font-weight:900;line-height:1.05}
@media (orientation:portrait),(max-width:760px){#pdCtl .pdw{width:auto;flex:1 1 100%}#pdCtl .pdk.pda{flex:1 1 100%}}
@media (orientation:landscape) and (max-height:560px){#pdCtl .pdw{width:auto;gap:.18rem}#pdCtl .pdw button img{width:1.35rem;height:1.35rem}#pdCtl .pdw button{padding:.08rem .1rem}#pdCtl #pdFire{min-width:0;width:100%}#pdCtl .pdw button b{display:block;font-size:16px;white-space:normal;line-height:1.1}#pdCtl .pdw button{min-height:2.75rem}#pdCtl .pdw button em{top:.05rem;right:.05rem;font-size:.62rem;padding:0 .25rem}#pdCtl .pdk button{min-width:2.75rem;min-height:2.75rem;width:2.75rem;height:2.75rem}#pdCtl #pdFire{min-height:2.75rem;flex-direction:row;gap:.45rem;padding:.15rem .5rem;line-height:1.1}#pdCtl #pdFire .tki{width:1.7rem;height:1.7rem;flex:none}#pdCtl #pdFire span{line-height:1.1;white-space:nowrap}}
/* 試玩共用控制列。以格線分開武器、瞄準和操作，避免窄螢幕 flex 換欄。 */
#game.on #pdCtl{display:grid;grid-template-areas:"guns angle move" "guns power fire";grid-template-columns:clamp(222px,23vw,360px) minmax(0,1fr) clamp(170px,19vw,300px);gap:6px;padding:7px;flex:1 1 auto;min-width:0}
#game.on #pdW{grid-area:guns;width:100%;min-width:0}
#pdCtl .pdk{padding:3px 5px 6px;gap:5px;min-width:0}
#pdCtl .pdk label{position:static;font-size:14px;white-space:nowrap;flex:none;width:auto}
#pdCtl .pdk label img{display:none}
#pdCtl .pda{grid-area:angle}
#pdCtl .pda+.pdk{grid-area:power}
#pdCtl .pda+.pdk+.pdk{grid-area:move}
#pdCtl .pdk button,#pdCtl .pdk button.flip{width:44px;height:44px;min-width:44px;min-height:44px;padding:0;flex:none;font-size:18px}
#pdCtl #pdAS,#pdCtl #pdPS{width:0;flex:1 1 0;min-width:0;margin:0;height:44px}
#pdCtl #pdA,#pdCtl #pdPB{flex:0 0 54px;margin:0;min-width:0;white-space:nowrap;font-size:17px}
#pdCtl #pdFB{margin:0;flex:1 1 auto;min-width:0}
#pdCtl .pdbar b{font-size:16px}
#game.on #pdFire,#game.on #pdWait{grid-area:fire;width:100%;height:auto;min-width:0;min-height:44px;flex-direction:row;gap:6px;font-size:20px;line-height:1.15}
#game.on #pdFire .tki{width:30px;height:30px}
#game.on #pdWait{position:static;z-index:1;background:#fff1cc;color:#713e16;border-radius:14px;text-shadow:none;font-size:15px;line-height:1.25;padding:2px 5px;overflow-wrap:anywhere}
#game.on #pdCtl.waiting #pdFire{visibility:hidden}
#game.on #cvWrap:before,#game.on #boardWrap:before{content:none}
#game.on #cvWrap,#game.on #boardWrap{justify-content:center;align-items:center;min-width:0;min-height:0}
#game.on #pdW button b{font-size:clamp(13px,1.22vw,17px);white-space:nowrap}
#game.on #pdW button small{font-size:12px;white-space:nowrap}
#game.on #pdW button em{display:block;font-size:11px;right:0;top:-5px}
@media (min-width:901px) and (max-width:1100px){
 #game.on #pdCtl .pdk label{font-size:12px}
 #game.on #pdCtl .pdk{gap:3px}
}
@media (max-width:900px),(orientation:portrait){
 #game.on #bar,#game.pd.on #side{width:100%;flex-direction:column;flex-wrap:nowrap;gap:7px;flex:none;min-width:0}
 #game.on #acts{width:100%;flex-direction:row;flex:none}
 #game.on #acts .btn{min-height:44px}
 #game.on #pdCtl{grid-template-areas:"guns guns" "angle angle" "power power" "move fire";grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);flex:none}
 #game.on #pdW button{min-height:54px}
 #game.on #pdW button b{font-size:clamp(13px,2vw,17px)}
 #game.on #pdW button small{font-size:clamp(12px,2vw,16px)}
 #game.on #pdCtl .pdk{min-height:clamp(54px,8vh,80px)}
 #game.on #pdCtl .pdk label{font-size:14px}
 #game.on #pdFire{font-size:18px}
 #game.on #pdWait{font-size:14px}
}
@media (max-width:420px){
 #game.on #pdCtl .pdk{padding-inline:3px;gap:3px}
 #game.on #pdCtl .pdk label{font-size:13px}
 #game.on #pdCtl .pdbar b{font-size:14px}
 #game.on #pdCtl #pdFire .tki{width:23px;height:23px}
}
@media (max-width:359px){
 #game.on #pdCtl .pdk label{position:absolute;clip-path:inset(50%)}
 #game.on #pdCtl #pdFire .tki{display:none}
}
@media (orientation:landscape) and (max-height:560px){
 #game.on,#game.pd.on{display:grid;grid-template-columns:minmax(0,1fr) clamp(304px,39vw,380px);grid-template-rows:minmax(0,1fr);padding:4px;gap:5px}
 #game.on #bar,#game.pd.on #side{display:flex;flex-direction:column;flex-wrap:nowrap;gap:6px;min-height:0;min-width:0;width:100%;overflow-x:hidden;overflow-y:auto;padding:2px 2px 5px}
 #game.on #acts{width:100%;flex:none;flex-direction:row}
 #game.on #acts .btn{min-height:40px;padding:2px;font-size:14px}
 #game.on #pdCtl{grid-template-areas:"guns guns" "angle angle" "power power" "move fire";grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);padding:5px;gap:4px;flex:1 0 auto}
 #game.on #pdCtl .pdk{gap:3px;min-height:0;padding:1px 2px 5px}
 #game.on #pdCtl .pdk label{font-size:12px}

 #game.on #pdCtl .pda+.pdk+.pdk label{position:absolute;clip-path:inset(50%)}
 #game.on #pdCtl #pdA,#game.on #pdCtl #pdPB{flex-basis:46px;font-size:15px}
 #game.on #pdW{gap:3px}
 #game.on #pdW button{min-height:44px;padding:0;border-width:2px}
 #game.on #pdW button img{width:22px;height:22px}
 #game.on #pdW button b{font-size:13px}
 #game.on #pdW button small{font-size:11px}
 #game.on #pdFire,#game.on #pdWait{font-size:15px;gap:2px}
 #game.on #pdWait{font-size:13px}
 #game.on #pdCtl #pdFire .tki{width:22px;height:22px}
 #game.on #pdW button em{right:0;top:0;font-size:10px;padding:1px 3px}
}
@media (orientation:portrait){
 #game.on,#game.pd.on{justify-content:center;gap:clamp(10px,2vh,22px)}
 #game.on #cvWrap,#game.pd.on #boardWrap{flex:0 1 43.75vw;overflow:hidden}
 #game.on #pdCtl{gap:clamp(6px,1.3vh,14px)}
 #game.on #pdCtl .pdk{min-height:clamp(56px,10vh,95px)}
 #game.on #pdW button{min-height:clamp(54px,10vh,100px)}
 #game.on #pdW button img{width:clamp(28px,5vh,50px);height:clamp(28px,5vh,50px)}
 #game.on #pdW button b{font-size:clamp(14px,2vh,18px)}
 #game.on #pdCtl .pdk button{width:clamp(44px,6vh,60px);height:clamp(44px,6vh,60px)}
}
@media (orientation:landscape) and (max-height:380px){
 #game.on #pdW{grid-template-columns:repeat(var(--guns),minmax(0,1fr))!important}
 #game.on #pdW button{min-height:46px}
 #game.on #pdW button b{font-size:12px}
 #game.on #pdW button em{right:0;top:-5px;font-size:10px;padding:1px 2px}
 #game.on #pdW button small{font-size:11px}
 #game.on #pdW button img{width:24px;height:24px}
}
@media (orientation:landscape) and (max-height:295px){
 #game.on #pdCtl{padding-block:3px;gap:2px}
 #game.on #pdCtl .pdk{padding-block:0 3px}
 #game.on #pdW button small{font-size:10px}
 #game.on #acts .btn{min-height:34px}
}

`;
  if (typeof document !== 'undefined') { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
  let cv, ctx, ctl, host, dpr = 1, K = 1, raf = 0, running = false;
  let key = '', outKey = '', shown = null, shownN = 0, queue = [], anim = null, pendingFire = false;
  const V = { g: null, gv: 0, T: [], wind: 0, turn: 0, crates: [] };
  let aim = [], drive = { i: -1, x: 0, fuel: TK.FUEL }, live = null, lastShot = [], turnAt = 0, turnKey = '';
  let lot = null;   // 開局抽籤動畫 {t 已過影格, n 人數, first 先打的人, last 上一次亮的人}
  let parts = [], texts = [], shells = [], shake = 0, banner = null, deco = null, clouds = [], tPrev = 0, hold = null, liveT = 0, timeoutSent = '', big = null;
  /* 一起打王：最後一台是魔王（紫色、名字是魔王的名字） */
  const isBoss = i => !!shown && !!shown.boss && i === shown.bi;
  const BOSSC = { main: '#7c3aed', dark: '#5b21b6', name: '魔王' };
  const COL = i => isBoss(i) ? BOSSC : (TEAMC[shown && shown.mode === 'team' ? 'team' : 'ffa'])[i] || TEAMC.ffa[0];
  const nm = i => isBoss(i) ? TK.BOSS[shown.boss].n : (host.names()[i] || COL(i).name + '色坦克');
  const BOSS_D = 340, BOSS_DK = { hell: 370 }, BOSS_ANC = { yeti:.8125, rock: .812, thunder: .83, hell: .886 };
  const BOSS_VIS = { rock: [.047, .186, .953, .812], thunder: [.047, .17, .953, .832], hell: [.047, .111, .953, .887] };   // 魔王圖有畫東西的範圍（圖寬、圖高的比例），護盾要包住這一塊   // 魔王圖畫在場上的大小、腳底在圖的哪裡（美術給的錨點）
  Object.keys(TK.BOSS).forEach(k => {
    if(k==='yeti'){
      if(root.XMAS_GAMES?.active?.()) ['idle','rage','hit'].forEach(state=>img('xmas-boss-yeti-'+state));
      return;
    }
    img('boss-' + k); img('boss-' + k + '-rage'); img('boss-' + k + '-shot'); }); img('boss-shield'); img('ammo-heal'); img('boss-hell-meteor');
  ['boss-rock-boulder', 'boss-rock-wall', 'boss-rock-crack', 'boss-thunder-bolt', 'boss-thunder-cloud', 'boss-hell-flame-ball', 'boss-hell-scorch', 'boss-hell-ground-fire-1', 'boss-hell-ground-fire-2', 'boss-hell-ground-fire-3', 'boss-hell-ground-fire-4'].forEach(n => img(n));   // 2026-11-23 魔王技能特效圖（GPT 畫的，已去背）；還沒載好的時候用程式畫的備援
  const BLEND = 12;   // 畫面上的砲口差，飛幾步之內接回真正的彈道
  const relicAt=(i,slot)=>i===host.me()?TrialVault.key(slot):TrialVault.remote(host.skins?.()[i],slot);
  const skinOf = i => {
    const relic=relicAt(i,3);
    if(relic){
      const sk='relic'+relic;
      if(ok(img(bodyName(sk)))&&ok(img(barName(sk))))return sk;
    }
    const s = host.skins && host.skins()[i]; return loadoutSkin(s) || SKINS[i % 2 ? 2 : 0]; };
  const L = () => LOOK[shown && shown.site] || LOOK.grass;

  /* ───────── 音效 ───────── */
  let AC = null;
  const ac = () => { try { AC = AC || new (root.AudioContext || root.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } return AC; };
  function tone(f, d, type = 'triangle', v = .08, at = 0, f2) { const a = ac(); if (!a) return; try { const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  function noise(d, v = .3, lp = 900) { const a = ac(); if (!a) return; try { const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++)c[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2); const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; const g = a.createGain(); g.gain.value = v; s.connect(f); f.connect(g); g.connect(a.destination); s.start(); } catch (e) { } }
  const snd = {
    fire() { noise(.25, .25, 1400); tone(140, .25, 'sine', .15, 0, 60); },
    boom(b) { noise(b ? .9 : .55, b ? .55 : .4, b ? 700 : 1000); tone(90, b ? .7 : .4, 'sine', .25, 0, 35); },
    pop() { noise(.15, .2, 2400); tone(500, .1, 'triangle', .06, 0, 900); },
    clang() { tone(880, .15, 'square', .05); tone(1320, .2, 'triangle', .05, .03); },
    boing() { tone(260, .22, 'sine', .12, 0, 620); },
    drill() { tone(120, .5, 'sawtooth', .05, 0, 60); noise(.4, .15, 600); },
    wall() { noise(.35, .3, 500); tone(110, .3, 'sine', .15, 0, 70); },
    tele() { [660, 880, 1175, 1568].forEach((f, k) => tone(f, .12, 'sine', .06, k * .06)); },
    gift() { [523, 659, 784, 1047, 1319].forEach((f, k) => tone(f, .18, 'triangle', .07, k * .07)); },
    sizzle() { noise(.5, .2, 3000); },
    quake() { noise(1.4, .7, 260); tone(55, 1.2, 'sine', .3, 0, 28); },
    zap() { noise(.25, .35, 5000); tone(1800, .18, 'sawtooth', .05, 0, 300); },
    roar() { tone(110, .9, 'sawtooth', .08, 0, 70); noise(.8, .25, 400); },
    flame() { noise(1, .3, 1600); },
    turn() { tone(660, .12, 'triangle', .07); tone(990, .18, 'triangle', .07, .1); },
    tick() { tone(1200, .05, 'square', .03); },
    click() { tone(520, .04, 'triangle', .04); },
    drive() { tone(70 + Math.random() * 20, .08, 'sawtooth', .025); },
    pass() { tone(400, .2, 'triangle', .06, 0, 200); }
  };

  /* ───────── 工具 ───────── */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const groundY = x => { const v = TK.gAt(V.g, x); return v >= TK.VOID - 1 ? H + 60 : v; };
  const tankCenter = i => { if (isBoss(i)) { const b = TK.bossBody(shown); return [b.cx, b.cy]; } return [V.T[i].x, V.T[i].y - 16]; };
  /* 某一台坦克在 x、角度 a 時，畫面上的砲管轉軸和砲口（跟 drawTank 同一套算法） */
  function barrelAt(i, x, a) {
    if (isBoss(i)) { const [mx, my] = TK.bossMouth(shown, shown.bm ? x : shown.bossX); return { px: mx, py: my, mx, my }; }
    const sk = skinOf(i), g = V4[sk], s = TANK_WW / BODY_W, P = g ? g.p : PORT[sk], bot = g ? g.bot : BODY_BOTTOM, rad = a * Math.PI / 180, face = Math.cos(rad) >= 0 ? 1 : -1, tilt = slope(x) * .8;
    const lx = (P[0] - BODY_W / 2) * s * face, ly = (P[1] - bot) * s, y0 = groundY(x) + 1;
    const px = x + lx * Math.cos(tilt) - ly * Math.sin(tilt), py = y0 + lx * Math.sin(tilt) + ly * Math.cos(tilt);
    const muzzleX = MUZ_X[sk] ?? (g ? g.w : BAR_W);
    const L = (muzzleX - (g ? g.piv[0] : BAR_PIV[0])) * s * (g ? g.k : BAR_K);
    return { px, py, mx: px + L * Math.cos(rad), my: py - L * Math.sin(rad) };
  }
  const blendK = i => { const k = 1 - i / BLEND; return k > 0 ? k * k : 0; };
  /* 預覽的彈道點：第一點放到砲口，之後慢慢接回真正的彈道 */
  function fromMuzzle(pts, i, x, a) { if (!pts.length) return pts; const B = barrelAt(i, x, a), dx = B.mx - pts[0][0], dy = B.my - pts[0][1]; return pts.map(([X, Y], n) => [X + dx * blendK(n), Y + dy * blendK(n)]); }
  const shellXY = s => { const f = s.mzx != null ? blendK(s.t / TK.SUB) : 0; return [s.x + (s.mzx || 0) * f, s.y + (s.mzy || 0) * f]; };   // mzx、mzy 只給畫面用（tank.js 的 dx、dy 是鑽地彈的彈道，不能共用）
  const slope = x => Math.atan2(groundY(x + 14) - groundY(x - 14), 28);
  const angTxt = a => a < 90 ? `${a}°▶` : a > 90 ? `◀${180 - a}°` : '▲90°';
  const cur = () => host.state() || {};
  /* 改版 host 擴充（party.html 提供；舊 host 沒有也不會壞）：upg()＝我本局強化計數、aiTeam()＝單人+AI隊友本地模式 */
  const upg = () => { try { return (host.upg && host.upg()) || {}; } catch (e) { return {}; } };
  const aiTeam = () => { try { return !!(host.aiTeam && host.aiTeam()); } catch (e) { return false; } };
  /* 競技場：現在秘密出招的人（host 決定：本地輪流/單人AI＝玩家0/多人＝我）；非競技場就是 shown.turn */
  const actor = () => { if (!shown) return 0; if (shown.arena && host.arenaActor) { const a = host.arenaActor(); return a >= 0 && shown.T[a] ? a : shown.turn; } return shown.turn; };
  const arenaLocked = () => { try { return !!(shown && shown.arena && host.arenaLocked && host.arenaLocked()); } catch (e) { return false; } };
  const upgOpt = () => { const u = upg(); const code = (u.dmg ? 'd' + u.dmg : '') + (u.weak ? 'w' + u.weak : '') + (u.heal ? 'h' + u.heal : '') + (u.ammo ? 'a' + u.ammo : ''); return { dmgMul: 1 + .2 * (u.dmg || 0), weakMul: TK.WEAK + .3 * (u.weak || 0), healMul: 1 + .5 * (u.heal || 0), ammo: u.ammo || 0, code }; };   // code 入棋譜
  const fuelMax = () => TK.FUEL + 80 * (upg().fuel || 0);

  /* ───────── 掛上去 ───────── */
  function mount(o) { cv = o.cv; ctl = o.ctl; host = o.host; ctx = cv.getContext('2d'); buildCtl(); bindInput(); addEventListener('resize', fit); if (typeof ResizeObserver !== 'undefined' && cv.parentElement) new ResizeObserver(() => fit()).observe(cv.parentElement); fit(); }
  function start() { if (running) return; running = true; tPrev = performance.now(); fit(); raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); stopHold(); }
  function fit() {
    if (!cv) return; const par = cv.parentElement, box = par.getBoundingClientRect(); if (!box.width || !box.height) return;
    const aw = Math.max(0, Math.min(box.width, par.clientWidth || box.width)), ah = Math.max(0, Math.min(box.height, par.clientHeight || box.height));
    if (!aw || !ah) return;
    let w = aw, h = w * H / W; if (h > ah) { h = ah; w = h * W / H; }   // 以父容器實際可用寬高等比縮放，不用 window 寬度撐大左欄
    cv.style.width = Math.floor(w) + 'px'; cv.style.height = Math.floor(h) + 'px';
    dpr = Math.min(2, root.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); K = cv.width / W; deco && (deco.bg = null);
  }
  const rp = n => { const st = cur(); return TK.replay(st.map, st.seed, (st.moves || '').split(',').filter(Boolean).slice(0, n).join(','), st.out, st.mode); };

  /* ───────── 跟主程式的狀態同步 ───────── */
  function update() {
    const st = cur(); if (!st.map) return;
    const k = st.map + '#' + st.seed + '#' + (st.mode || ''), toks = (st.moves || '').split(',').filter(Boolean), ok2 = JSON.stringify(st.out || {});
    if (k !== key || toks.length < shownN) { reset(st, toks); return; }
    if (ok2 !== outKey) { outKey = ok2; if (!anim) { shown = rp(shownN); snapView(); startTurn(true); } }
    const already = shownN + queue.length + (anim ? 1 : 0);
    for (let i = already; i < toks.length; i++) queue.push({ i, tok: toks[i] });
    if (!anim && queue.length) next();
    if (shown && shown.arena && !anim && !queue.length) startTurn(true);
    paintCtl();
  }
  function reset(st, toks) {
    scorch = []; key = st.map + '#' + st.seed + '#' + (st.mode || ''); outKey = JSON.stringify(st.out || {}); queue = []; anim = null; shells = []; parts = []; texts = []; fxs = []; pendingFire = false; live = null; turnKey = ''; big = null;
    shown = rp(toks.length); shownN = toks.length;
    const sizeChanged = W !== shown.W || H !== shown.H; W = shown.W; H = shown.H; if (sizeChanged) fit();
    const g0 = TK.decode(st.map); aim = g0.xs.map(x => ({ a: x < W / 2 ? 45 : 135, p: 60, w: 'n', f: x < W / 2 ? 1 : -1 })); lastShot = g0.xs.map(() => null);
    V.T = g0.xs.map((x, i) => ({ x, tx: x, hp: TK.HP, y: 0, flash: 0, dead: 0, a: aim[i].a }));
    lot = null;
    makeDeco(st.seed); snapView(true); startTurn(); paintCtl(); buildWeapons();
    /* 新的一局（還沒有人打過）：先播抽籤，決定誰先開始；抽籤時不能操作、倒數也先不跑 */
    if (!toks.length && !shown.over && shown.n >= 2 && !shown.boss && !shown.arena) { lot = { t: 0, n: shown.n, first: shown.turn, last: -1 }; banner = null; turnAt = performance.now() + LOT_MS; paintCtl(); }
  }
  const LOT_F = 150, LOT_MS = LOT_F * 1000 / 60;   // 抽籤 2.5 秒：前 1.7 秒輪流亮、慢慢停下，後面顯示結果
  function drawLot(c, dt) {
    if (!lot) return; lot.t += dt;
    if (lot.t >= LOT_F) { lot = null; turnKey = ''; startTurn(); turnAt = performance.now(); paintCtl(); return; }
    const n = lot.n, spin = n * 4 + lot.first, p = Math.min(1, lot.t / (LOT_F * .68)), e = 1 - Math.pow(1 - p, 3), cur = Math.min(spin, Math.floor(e * spin)) % n, done = p >= 1;
    if (cur !== lot.last) { lot.last = cur; if (done) snd.turn(); else snd.click(); }
    const fade = Math.min(1, lot.t / 8, (LOT_F - lot.t) / 12);
    c.save(); c.globalAlpha = fade; c.fillStyle = 'rgba(30,20,10,.45)'; c.fillRect(0, 0, W, H);
    const cw = Math.min(300, (W - 120) / n - 24), ch = 230, gap = 24, x0 = W / 2 - (n * cw + (n - 1) * gap) / 2, y0 = H / 2 - ch / 2 + 20;
    c.textAlign = 'center'; c.font = `900 56px ${FONT}`; c.lineWidth = 10; c.strokeStyle = '#fff';
    const title = done ? `${nm(lot.first)} 先開始！` : '抽籤決定誰先開始…';
    c.strokeText(title, W / 2, y0 - 40); c.fillStyle = done ? COL(lot.first).main : '#7a4a12'; c.fillText(title, W / 2, y0 - 40);
    for (let i = 0; i < n; i++) {
      const on = i === cur, x = x0 + i * (cw + gap), pop = on ? (done ? 1.12 + Math.sin(lot.t / 4) * .03 : 1.06) : 1;
      c.save(); c.translate(x + cw / 2, y0 + ch / 2); c.scale(pop, pop); c.translate(-cw / 2, -ch / 2);
      c.globalAlpha = fade * (done && !on ? .45 : 1);
      c.fillStyle = on ? '#fff8e1' : '#fff'; rr(c, 0, 0, cw, ch, 26); c.fill();
      c.lineWidth = on ? 10 : 4; c.strokeStyle = on ? COL(i).main : '#e9d5ae'; rr(c, 0, 0, cw, ch, 26); c.stroke();
      { const w = Math.min(cw - 40, 190); drawTankPic(c, skinOf(i), cw / 2 - w / 2, 22, w, 120); }   // 抽籤卡：整台坦克（含砲管）
      c.font = `900 ${Math.min(38, cw / 6)}px ${FONT}`; c.fillStyle = COL(i).main; c.fillText(nm(i), cw / 2, ch - 34);
      c.restore();
    }
    c.restore();
  }
  function snapView(hard) {
    V.g = Float64Array.from(shown.g); V.gv++; V.wind = shown.wind; V.turn = actor(); V.crates = shown.crates.map(c => ({ ...c }));
    shown.T.forEach((s, i) => { const t = V.T[i] || (V.T[i] = { flash: 0 }); t.tx = s.x; if (hard || Math.abs(t.x - s.x) > 200) t.x = s.x; t.hp = s.hp; t.max = s.max || TK.HP; if (hard) t.y = groundY(t.x); t.dead = s.hp <= 0 ? 1 : 0; t.out = s.out; t.a = aim[i] ? aim[i].a : 45; });
  }
  function startTurn(quiet) {
    const s0 = actor();
    const tk = key + '|' + shownN + '|' + s0 + '|' + (shown.arena ? shown.arenaRound + ':' + (arenaLocked() ? 1 : 0) : ''); if (turnKey === tk) return; turnKey = tk; turnAt = performance.now(); if (shown.arena && host.arenaElapsed) { const el = host.arenaElapsed(); if (el >= 0) turnAt -= Math.max(0, Math.min(50000, el)); } else if (shown.arena && host.arenaRoundAt) { const ra = host.arenaRoundAt(); if (ra) turnAt -= Math.max(0, Math.min(50000, Date.now() - ra)); } timeoutSent = ''; pendingFire = false;   // 截止從房間時間推算，重連不重開 50 秒
    const s = s0; drive = { i: s, x: shown.T[s].x, fuel: fuelMax() }; live = null;
    if (shown.arena) { const dr = TK.arenaDraft(shown, s); if (aim[s] && !dr.some(d => d.w === aim[s].w)) aim[s].w = dr[0] ? dr[0].w : 'n'; }
    else if (aim[s] && aim[s].w !== 'n' && TK.left(shown, s, aim[s].w) + (shown.boss ? (upg().ammo || 0) : 0) <= 0) aim[s].w = 'n';
    if (shown.over) return;
    const mine = host.canAct();
    banner = { t: shown.arena ? (arenaLocked() ? ' 已鎖定，等其他人出招…' : ` 第 ${shown.arenaRound + 1} 回合：${host.solo() ? nm(s) + ' ' : ''}秘密出招！`) : isBoss(s) ? `${nm(s)}要攻擊了！` : aiTeam() && s === 0 ? ' 你＋AI隊友一起瞄準！' : aiTeam() && s !== 0 ? ' AI隊友齊射！' : host.solo() ? `輪到 ${nm(s)}` : mine ? ' 輪到你了！' : `${nm(s)} 瞄準中…`, c: COL(s).main, life: shownN || quiet ? 90 : 110 };
    if (mine) snd.turn();
  }
  function setLive(v) { if (!v || anim || !shown || shown.arena || v.n !== shownN || v.s !== shown.turn || host.canAct()) return; live = v; }   // 競技場秘密出招：不顯示別人的瞄準
  const busy = () => !!anim || queue.length > 0 || pendingFire;
  const turnAge = () => busy() || !shown || shown.over ? 0 : performance.now() - turnAt;
  /* 第五輪唯一剩餘時間：競技場一律由 host.arenaElapsed() 推算（與 party 代補同一計算）；
     未校時/待補正（elapsed<0）回 null＝正在同步，畫面不倒數、本人不判逾時。非競技場才用本機 turnAt。 */
  const turnLeftMs = () => { if (shown && shown.arena && host.arenaElapsed) { const el = host.arenaElapsed(); return el < 0 ? null : 50000 - el; } return turnMs() - (performance.now() - turnAt); };

  /* ───────── 一步一步播動畫 ───────── */
  function next() {
    if (anim) return;
    if (!queue.length) { startTurn(); paintCtl(); host.idle && host.idle(); return; }
    const q = queue.shift(), pre = rp(q.i);
    shown = pre; shownN = q.i; snapView();
    const m = TK.parse(q.tok, pre), side = m.i;
    if (pre.over || (pre.arena ? !(pre.arenaPending || []).includes(side) : side !== pre.turn || !TK.alive(pre, side))) { shown = rp(q.i + 1); shownN = q.i + 1; snapView(); return next(); }   // 不算的一步：直接跳過（競技場本回合被打倒的人這一發照播）
    const fromX = live && live.s === side ? live.x : (drive.i === side ? drive.x : pre.T[side].x);
    anim = { m, side, sk: skinOf(side), tail: !host.reduced?.()&&!isBoss(side)?readLook(host.skins?.()[side],'tail'):'', pre, q, ph: 'drive', t: 0, fromX, toX: isFinite(m.x) ? m.x : pre.T[side].x, fromA: V.T[side].a, ii: 0 };
    V.T[side].x = fromX; V.T[side].tx = fromX; live = null; pendingFire = false; paintCtl();
    if (isBoss(side) && Math.abs(anim.toX - fromX) > 5) texts.push({ x: TK.bossBody(pre).cx, y: TK.bossBody(pre).cy - 150, t: anim.toX < fromX ? '◀ 魔王移動了！' : '魔王移動了！ ▶', c: '#7c3aed', life: 90, s: 34 });   // 提醒要重新瞄準
  }
  function finish() {
    const q = anim.q, side = anim.side, preState = anim.pre; anim = null; shells = [];
    shown = rp(q.i + 1); shownN = q.i + 1; outKey = JSON.stringify(cur().out || {});
    snapView();
    /* 這一步之後發生的事：撿到補給箱、掉落、岩漿、滑動、掉進空隙、新的補給箱 */
    for (const e of shown.ev) {
      const t = V.T[e.i];
      if (e.k === 'crate') { snd.gift(); big = { t: ` ${nm(e.i)} 拿到「${TK.WEAP[e.w].name}」！`, s: '下一回合起可以用', w: e.w, c: COL(e.i).main, life: 170 }; for (let k = 0; k < 24; k++) { const a = Math.random() * 6.3; parts.push({ x: e.x, y: groundY(e.x) - 20, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4 - 2, g: .15, life: 50, max: 50, r: 3 + Math.random() * 3, c: 'star' }); } }
      else if (e.k === 'fall') texts.push({ x: t.x, y: t.y - 120, t: `-${e.d} 摔下去了`, c: '#dc2626', life: 90, s: 32, vy: -.5 });
      else if (e.k === 'lava') { snd.sizzle(); texts.push({ x: t.x, y: t.y - 120, t: '-10 好燙！', c: '#ea580c', life: 90, s: 34, vy: -.5 }); for (let k = 0; k < 14; k++)parts.push({ x: t.x + (Math.random() - .5) * 40, y: t.y, vx: (Math.random() - .5), vy: -1 - Math.random() * 2, life: 60, max: 60, r: 8 + Math.random() * 8, c: 'smoke' }); }
      else if (e.k === 'void') texts.push({ x: t.x, y: H - 140, t: `${nm(e.i)} 掉下去了！`, c: '#7c2d12', life: 120, s: 38, vy: -.3 });
      else if (e.k === 'slide') texts.push({ x: t.tx, y: groundY(t.tx) - 110, t: '溜～', c: '#1c7ed6', life: 60, s: 28 });
      else if (e.k === 'drop') { const c = V.crates.find(z => z.id === e.id); if (c) c.fall = 1; }
      else if (e.k === 'burn') { snd.sizzle(); texts.push({ x: t.x, y: t.y - 120, t: `-${e.d} 燒到了！`, c: '#ea580c', life: 90, s: 34, vy: -.5 }); }
      else if (e.k === 'combo') { snd.clang(); big = { t: ` 隊友連擊 ×${e.n}！`, s: `${nm(e.i)} 接上連擊，魔王額外 -${e.d} 血`, c: '#ea580c', life: 150 }; }
      else if (e.k === 'summon') { snd.roar(); big = { t: ' 魔王召喚小怪齊射！', s: '小怪從右邊一起射，分散站位', c: '#7c3aed', life: 160 }; }
      else if (e.k === 'warn') warnFx(e);
      else if (e.k === 'mark') texts.push({ x: Math.max(240, Math.min(W - 240, e.x)), y: groundY(e.x) - 215, t: '被鎖定了！下一輪隕石砸這裡', c: '#a21caf', life: 150, s: 30 });
    }
    if (shown.ev.some(e => e.k === 'void')) setTimeout(() => shown.ev.filter(e => e.k === 'void').forEach(e => bigBoom(e.i, true)), 50);
    if (shown.boss && TK.bossPhase) { const ph0 = preState ? TK.bossPhase(preState) : 1, ph1 = TK.bossPhase(shown);
      if (!shown.over && ph1 > ph0) { snd.roar(); shake = Math.max(shake, 18);
        big = ph1 === 3 ? { t: ' 魔王最終型態！', s: '血剩 25%：瞄得更準、移動更遠、打人更痛（×1.15）', c: '#9f1239', life: 190 }
                        : { t: ' 魔王狂暴了！', s: '血剩一半：瞄準打變三連發、瞄得更準', c: '#dc2626', life: 170 }; } }
    next();
  }
  function stepAnim() {
    const A = anim, T = V.T[A.side]; A.t++;
    if (A.ph === 'drive') {
      const d = A.toX - T.x, sp = isBoss(A.side) ? BOSS_SPD[shown.boss] || 2.4 : 2.4; if (Math.abs(d) > 1.5) { T.x += Math.sign(d) * Math.min(sp, Math.abs(d)); T.tx = T.x; if (A.t % 6 === 0 && !isBoss(A.side)) snd.drive(); return; }
      T.x = T.tx = A.toX; A.ph = A.m.pass ? 'pass' : 'aim'; A.t = 0; return;
    }
    if (A.ph === 'pass') { if (A.t === 1) { snd.pass(); texts.push({ x: T.x, y: T.y - 110, t: '⏰ 時間到', c: '#64748b', life: 70, s: 34 }); } if (A.t > 60) finish(); return; }
    if (A.ph === 'aim') {
      const tA = A.m.a, aimF = aiTeam() && shown.boss && A.side !== 0 && !isBoss(A.side) ? 8 : 22; T.a = lerp(A.fromA, tA, Math.min(1, A.t / Math.max(1, aimF - 4))); if (A.t < aimF) return;
      T.a = tA; aim[A.side].a = tA; aim[A.side].p = A.m.p; aim[A.side].w = A.m.w; aim[A.side].f = tA < 90 ? 1 : tA > 90 ? -1 : aim[A.side].f;
      A.ph = 'fly'; A.t = 0; if (isBoss(A.side) && A.m.w !== 'G') V.T[A.side].lunge = 1;
      A.F = TK.launch(A.pre, V.g, A.side, T.x, A.m.a, A.m.p, A.m.w); A.F.crates = V.crates.map(c => ({ ...c }));
      shells = A.F.sh; { const B = barrelAt(A.side, T.x, A.m.a), r = A.m.a * Math.PI / 180, dx = B.mx - (T.x + 26 * Math.cos(r)), dy = B.my - (groundY(T.x) - 16 - 26 * Math.sin(r)); const bs = isBoss(A.side); shells.forEach(s => { s.trail = []; s.mzx = bs ? 0 : dx; s.mzy = bs ? 0 : dy; });
      if (A.m.w === 'G') { snd.tele(); texts.push({ x: TK.bossBody(shown).cx, y: TK.bossBody(shown).cy - 140, t: '護盾！這一輪傷害減半', c: '#1c7ed6', life: 110, s: 36 }); }
      if (A.m.w === 'Y') texts.push({ x: W / 2 - 200, y: 200, t: '砲彈雨！', c: '#7c3aed', life: 90, s: 46 });
      if (A.m.w === 'F') texts.push({ x: W / 2 - 200, y: 200, t: '暗焰隕石！', c: '#a21caf', life: 100, s: 50 });
      const SK = { E: ['地震重踏！', '#92400e'], W: ['岩牆！', '#78350f'], L: ['連鎖閃電！', '#ca8a04'], V: ['雷暴！', '#ca8a04'], B: ['火焰吐息！', '#ea580c'], O: ['末日隕石！', '#9f1239'], U: ['召喚小怪！', '#7c3aed'] }[A.m.w];
      if (SK && isBoss(A.side)) { texts.push({ x: W / 2 - 200, y: 200, t: SK[0], c: SK[1], life: 110, s: 56 }); if (A.m.w === 'E') { snd.quake(); shake = 34; quakeWave(); crackLine(); V.T.forEach((q, j) => { if (!isBoss(j) && !q.dead && !q.out) q.y -= 26; }); } else if (A.m.w === 'V') { snd.zap(); flashSky = 18; } else if (A.m.w === 'B') snd.flame(); else if (A.m.w === 'O') snd.roar(); } }
      lastShot[A.side] = { x: T.x, a: A.m.a, p: A.m.p };
      snd.fire(); const Bf = barrelAt(A.side, T.x, A.m.a), ang = A.m.a * Math.PI / 180;
      fxAdd(A.sk, 'muzzle', Bf.mx, Bf.my, -ang, .6, 9);   // 三連發也只有一次（發射只走這裡一次）
      for (let i = 0; i < 10; i++)parts.push({ x: Bf.mx, y: Bf.my, vx: Math.cos(ang) * (2 + Math.random() * 3) + (Math.random() - .5), vy: -Math.sin(ang) * (2 + Math.random() * 3) + (Math.random() - .5), life: 25, max: 25, r: 6 + Math.random() * 6, c: 'smoke' });
      T.kick = 8; return;
    }
    if (A.ph === 'fly') {
      for (let sub = 0; sub < TK.SUB; sub++) {
        const evN = A.F.ev.length, b0 = A.F.sh.map(s => s.bounced);
        const hits = TK.stepFlight(A.F);
        A.F.sh.forEach((s, k) => { if (!s.trail) s.trail = []; if (b0[k] != null && s.bounced > b0[k]) { snd.boing(); texts.push({ x: s.x, y: s.y - 40, t: '彈！', c: '#f97316', life: 40, s: 26 }); dust(s.x, s.y, 8); } });
        for (const e of A.F.ev.slice(evN)) { if (e.k === 'split') { snd.pop(); parts.push({ x: e.x, y: e.y, r: 30, life: 12, max: 12, c: 'flash' }); } if (e.k === 'drill') { snd.drill(); dust(e.x, e.y, 14); } }
        shells = A.F.sh;
        for (const r of hits) { const e = A.m.imp[A.ii]; if (!e) continue; A.ii++; boom(e, A.m.w, r.s.sub, A); }
      }
      for (const s of A.F.sh) if (s.live && s.t % 3 === 0) { (s.trail = s.trail || []).push(shellXY(s)); if (s.trail.length > 26) s.trail.shift(); }
      if (!A.F.sh.some(s => s.live)) { while (A.ii < A.m.imp.length) boom(A.m.imp[A.ii++], A.m.w, A.m.w === 'c', A); A.ph = 'settle'; A.t = 0; }
      else if (A.t > 60 * 18) A.F.sh.forEach(s => s.live = false);
      return;
    }
    if (A.ph === 'settle') {
      const falling = V.T.some(t => !t.out && Math.abs(t.y - groundY(t.x)) > 1 && t.y < H);
      const settleF = aiTeam() && shown.boss && A.side !== 0 && !isBoss(A.side) ? 26 : 50; if ((A.t > settleF && !falling && parts.length < 40) || A.t > 220) finish();
    }
  }
  const dust = (x, y, n) => { for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(); parts.push({ x, y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, g: .25, life: 40, max: 40, r: 2 + Math.random() * 3, c: 'dirt' }); } };
  function boom(e, w, sub, A) {
    const W0 = TK.WEAP[w];
    for (const c of [...(A && A.F ? A.F.crates : [])]) if (TK.crateNear(shown, V.g, c, e.x, e.y)) { A.F.crates = A.F.crates.filter(z => z !== c); V.crates = V.crates.filter(z => z.id !== c.id); }
    if (W0.wall) { TK.mound(shown, V.g, e.x, e.y, W0.ww, W0.wh); V.gv++; snd.wall(); shake = Math.max(shake, W0.wh ? 20 : 8); dust(e.x, e.y, W0.wh ? 60 : 26); texts.push({ x: e.x, y: e.y - (W0.wh ? 160 : 90), t: W0.wh ? '岩牆擋住了！' : '築牆！', c: '#8b5a2b', life: 90, s: W0.wh ? 36 : 30 }); return; }
    if (W0.quake) { dust(e.x, e.y, 34); for (let k = 0; k < 6; k++) parts.push({ x: e.x + (Math.random() - .5) * 60, y: e.y - 4, vx: (Math.random() - .5) * 2, vy: -1 - Math.random() * 3, g: .2, life: 40, max: 40, r: 6 + Math.random() * 6, c: 'dirt' }); }
    else if (W0.storm&&shown.boss==='yeti'){parts.push({x:e.x,y:e.y,life:25,max:25,c:'xmasIce'});snd.zap()}
    else if (W0.storm) { boltI(e.x, Math.max(60, groundY(e.x) - 230) + 40, e.x, e.y + 6, 26); parts.push({ x: e.x, y: e.y, r: 90, life: 14, max: 14, c: 'flash' }); snd.zap(); }
    if (W0.tele) {
      const t = V.T[A ? A.side : 0]; snd.tele();
      const spark = (x, y) => { for (let k = 0; k < 26; k++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 4; parts.push({ x, y: y - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 45, max: 45, r: 3 + Math.random() * 3, c: 'star' }); } };
      spark(t.x, t.y); t.x = t.tx = e.x; t.y = groundY(e.x) - 2; spark(t.x, t.y); texts.push({ x: e.x, y: t.y - 110, t: '傳送！', c: '#7048e8', life: 70, s: 32 }); return;
    }
    if (W0.quake) { }
    else if (W0.heal) {   // 補血彈：不炸地，冒綠色星星
      snd.gift(); for (let k = 0; k < 22; k++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 3; parts.push({ x: e.x, y: e.y - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 45, max: 45, r: 3 + Math.random() * 4, c: 'star' }); }
      parts.push({ x: e.x, y: e.y, r: 50, life: 12, max: 12, c: 'flash' });
    } else {
    const P = sub ? TK.WEAP.c : W0, bg = w === 's' || w === 'O' || w === 'F', R = P.R * .9;
    if (shown.walls) for (const wl of shown.walls) { const k2 = Math.round(e.x) - wl.x0; if (k2 >= -20 && k2 < wl.b.length + 20) { const kk = Math.max(0, Math.min(wl.b.length - 1, k2)); if (V.g[wl.x0 + kk] < wl.b[kk] - 4) { rocks(e.x, e.y, 16); texts.push({ x: e.x, y: e.y - 70, t: '岩牆碎了！', c: '#57534e', life: 70, s: 28 }); } } }   // 打到岩牆：噴出碎石
    TK.crater(shown, V.g, e.x, e.y, TK.crR(shown, w, sub)); V.gv++;
    snd.boom(bg); shake = Math.max(shake, bg ? 22 : (w === 't' || sub) ? 8 : w === 'd' ? 16 : 14);
    if (A && fxAdd(A.sk, 'impact', e.x, e.y, 0, sub ? .7 : bg ? 1.4 : 1.05, 27)) { const f = fxs[fxs.length - 1]; if (f && sub) f.sub = 1; parts.push({ x: e.x, y: e.y, r: R * .6, life: 10, max: 10, c: 'flash' }); }   // 傳說命中特效：原本的白光縮小，不要疊太亮
    else parts.push({ x: e.x, y: e.y, r: R, life: 16, max: 16, c: 'flash' });
    const n = bg ? 46 : (w === 't' || sub) ? 12 : 28;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = Math.random() * (bg ? 7 : 5) + 1; parts.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 26 + Math.random() * 18, max: 44, r: 3 + Math.random() * (bg ? 9 : 6), c: 'fire' }); }
    dust(e.x, e.y, Math.round(n * .8));
    for (let i = 0; i < (bg ? 10 : 4); i++)parts.push({ x: e.x + (Math.random() - .5) * 30, y: e.y - Math.random() * 20, vx: (Math.random() - .5) * .8 + V.wind * .05, vy: -.4 - Math.random() * .6, life: 80 + Math.random() * 40, max: 120, r: 12 + Math.random() * 14, c: 'smoke' });
    }
    let chainFrom = W0.chain ? [e.x, e.y] : null, chainN = 0;
    const order = W0.chain ? V.T.map((_, j) => j).filter(j => e.d[j] > 0).sort((a, b) => e.d[b] - e.d[a]) : null;
    if (order) { const first = order[0], rest = order.slice(1), seq = [first]; let cur = first; while (rest.length) { rest.sort((a, b) => Math.abs(V.T[a].x - V.T[cur].x) - Math.abs(V.T[b].x - V.T[cur].x)); cur = rest.shift(); seq.push(cur); } order.splice(0, order.length, ...seq); }
    (order || V.T.map((_, j) => j)).forEach(j => { const t = V.T[j];
      const d = e.d[j]; if (!d || t.dead || t.out) return;
      const bb = isBoss(j), tyy = bb ? TK.bossBody(shown).cy - TK.bossBody(shown).ry - 30 : t.y - 116;
      if (d < 0) { const add = Math.min(-d, (t.max || TK.HP) - t.hp); t.hp += add; texts.push({ x: t.x, y: tyy, t: '+' + add + ' 補血', c: '#2f9e44', life: 90, s: 40, vy: -.6 }); return; }
      if (W0.chain && !bb) { const c1 = tankCenter(j); if (chainN++ > 0) { boltI(chainFrom[0], chainFrom[1], c1[0], c1[1], 30); snd.zap(); texts.push({ x: t.x, y: tyy - 40, t: ' 電流跳過來了！', c: '#ca8a04', life: 90, s: 28, vy: -.5 }); } chainFrom = c1; }   // 連鎖閃電：電流一台跳一台
      t.hp = Math.max(0, t.hp - d); t.flash = 14; t.shakeT = 12; if (bb) t.recoil = Math.min(1.2, (t.recoil || 0) + .3 + d / 40);
      texts.push({ x: bb ? TK.bossBody(shown).cx : t.x, y: tyy, t: '-' + d + (bb && shown.shield ? ' 護盾' : ''), c: '#dc2626', life: 80, s: d >= 25 || bb ? 50 : 40, vy: -.6 });
      if (bb && TK.bossWeak && TK.bossWeak(shown, e.x, e.y)) { texts.push({ x: TK.bossBody(shown).cx, y: tyy + 46, t: `打中弱點！×${TK.WEAK}`, c: '#e8590c', life: 90, s: 36, vy: -.6 }); snd.clang(); }   // 打中魔王的頭
      else if (e.hit === j + 1) { texts.push({ x: bb ? TK.bossBody(shown).cx : t.x, y: tyy + 44, t: '直擊！', c: '#f59f00', life: 80, s: 32, vy: -.6 }); snd.clang(); }
      if (t.hp <= 0 && !t.dead) { t.dead = 1; setTimeout(() => bigBoom(j), 250); }
    });
  }
  function bigBoom(i, fell) {
    const [x, y] = tankCenter(i); if (!fell) { snd.boom(true); shake = 26; }
    parts.push({ x, y, r: 90, life: 20, max: 20, c: 'flash' });
    for (let k = 0; k < 50; k++) { const a = Math.random() * Math.PI * 2, v = Math.random() * 8 + 2; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 40 + Math.random() * 20, max: 60, r: 4 + Math.random() * 9, c: 'fire' }); }
    for (let k = 0; k < 14; k++)parts.push({ x: x + (Math.random() - .5) * 40, y, vx: (Math.random() - .5), vy: -.6 - Math.random(), life: 140, max: 140, r: 16 + Math.random() * 18, c: 'smoke' });
    if (isBoss(i)) { shake = 34; for (let k = 0; k < 60; k++) { const a = Math.random() * 6.3, v = 2 + Math.random() * 6; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: .08, life: 90, max: 90, r: 4 + Math.random() * 6, c: 'star' }); } texts.push({ x, y: y - 160, t: `打倒${nm(i)}了！`, c: '#7c3aed', life: 160, s: 62, vy: -.3 }); return; }
    texts.push({ x, y: Math.min(y, H - 60) - 130, t: ' KO!', c: '#7c2d12', life: 110, s: 60, vy: -.4 });
  }

  /* ───────── 背景、裝飾（每局固定） ───────── */
  function makeDeco(seed) {
    const r = TK.rng((seed | 0) + 99), lk = L(), hills = [0, 1].map(k => { const a = [], ph = r() * 6, f = 2.5 + r() * 2 + k; for (let x = 0; x <= W; x += 20)a.push([x, H - 300 + k * 60 - (60 + 50 * k) * (.5 + .5 * Math.sin(x / W * Math.PI * f + ph)) - 30 * Math.sin(x / 90 + ph * 2)]); return a; });
    const xs = shown.T.map(t => t.x), trees = [], g0 = TK.decode(cur().map).g;
    for (let i = 0; i < 22; i++) { const x = 40 + r() * (W - 80); if (xs.some(t => Math.abs(x - t) < 60) || g0[Math.round(x)] >= TK.VOID - 1 || (shown.sp.lava && g0[Math.round(x)] > shown.sp.lava - 5)) continue; trees.push({ x, k: lk.deco, v: r(), s: .7 + r() * .6, c: ['#22c55e', '#16a34a', '#4ade80'][Math.floor(r() * 3)], f: ['#f472b6', '#facc15', '#fb923c', '#a78bfa'][Math.floor(r() * 4)] }); }
    trees.forEach(t => t.y0 = TK.gAt(g0, t.x));
    clouds = [...Array(lk.stars ? 0 : 9)].map(() => ({ x: r() * W, y: H - 550 + r() * 170, s: .6 + r() * .8, v: .3 + r() * .5 }));
    const stars = lk.stars ? [...Array(90)].map(() => [r() * W, r() * H * .6, .6 + r() * 1.6]) : null;
    deco = { hills, trees, sunX: 160 + r() * 300, bg: null, g0, stars };
    terrainCache.v = -1;
  }
  function drawBG(c) {
    const winter=(shown.festive||shown.boss==='yeti'),snow=winter?img('xmas-tank-bg-snowfield'):null;
    const bi = ok(snow)?snow:bgImg(shown.site), useImg = ok(bi), bk = useImg ? (bi===snow?'xmas':'img') : 'vec';
    if (!deco.bg || deco.bg.width !== cv.width || deco.bgKey !== bk) {
      const lk = L(), o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const b = o.getContext('2d'); b.setTransform(K, 0, 0, K, 0, 0);
      deco.bgKey = bk;
      if (useImg) {   // 背景圖：照比例蓋滿（舊的 1200×600 場地會裁掉一點左右）
        const r = Math.max(W / bi.naturalWidth, H / bi.naturalHeight), w = bi.naturalWidth * r, h = bi.naturalHeight * r;
        b.drawImage(bi, (W - w) / 2, H - h, w, h); deco.bg = o;
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(deco.bg, 0, 0); c.restore(); return;
      }
      const sky = b.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, lk.sky[0]); sky.addColorStop(.55, lk.sky[1]); sky.addColorStop(1, lk.sky[2]); b.fillStyle = sky; b.fillRect(0, 0, W, H);
      if (deco.stars) { b.fillStyle = '#fff'; deco.stars.forEach(([x, y, s]) => { b.globalAlpha = .4 + s / 3; b.beginPath(); b.arc(x, y, s, 0, 7); b.fill(); }); b.globalAlpha = 1;
        const ex = W - 260, ey = 150; const eg = b.createRadialGradient(ex - 15, ey - 15, 5, ex, ey, 46); eg.addColorStop(0, '#9ad1ff'); eg.addColorStop(1, '#2b6cb0'); b.fillStyle = eg; b.beginPath(); b.arc(ex, ey, 44, 0, 7); b.fill(); b.fillStyle = '#63c370'; b.beginPath(); b.ellipse(ex - 10, ey - 6, 16, 10, .4, 0, 7); b.fill(); b.beginPath(); b.ellipse(ex + 16, ey + 14, 10, 6, -.3, 0, 7); b.fill(); }
      else {
        const sx = deco.sunX, sy = H - 540, sun = shown.site === 'volcano' ? '#ffd8a8' : '#ffe066', sg = b.createRadialGradient(sx, sy, 10, sx, sy, 120); sg.addColorStop(0, 'rgba(255,248,200,1)'); sg.addColorStop(.25, 'rgba(255,230,120,.9)'); sg.addColorStop(1, 'rgba(255,230,120,0)'); b.fillStyle = sg; b.fillRect(sx - 130, sy - 130, 260, 260);
        b.fillStyle = sun; b.beginPath(); b.arc(sx, sy, 34, 0, 7); b.fill();
      }
      if (shown.site === 'volcano') { b.fillStyle = 'rgba(80,40,30,.25)'; for (let k = 0; k < 5; k++) { b.beginPath(); b.arc(W / 2 + (k - 2) * 30, H - 520 - k * 30, 40 + k * 12, 0, 7); b.fill(); } }
      lk.hills.forEach((col, k) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, H); deco.hills[k].forEach(([x, y]) => b.lineTo(x, y + 80)); b.lineTo(W, H); b.closePath(); b.fill(); });
      if (shown.site === 'islands') { b.fillStyle = '#7cc8f0'; b.fillRect(0, H - 70, W, 70); b.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 12; k++) { const x = (k * 151) % W, y = H - 140 + (k % 3) * 18; b.beginPath(); b.ellipse(x, y, 60, 14, 0, 0, 7); b.fill(); } }
      deco.bg = o;
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(deco.bg, 0, 0); c.restore();
  }
  function drawClouds(c, dt) {
    if (deco.bgKey === 'img'||deco.bgKey==='xmas') return;   // 背景圖已經有雲
    for (const k of clouds) {
      k.x += (k.v * .25 + V.wind * .09) * dt; if (k.x > W + 120) k.x = -120; if (k.x < -120) k.x = W + 120;
      c.save(); c.translate(k.x, k.y); c.scale(k.s, k.s); c.fillStyle = shown.site === 'volcano' ? 'rgba(120,90,80,.55)' : 'rgba(255,255,255,.88)';
      c.beginPath(); c.arc(0, 0, 26, 0, 7); c.arc(28, -12, 32, 0, 7); c.arc(60, 0, 26, 0, 7); c.arc(30, 8, 26, 0, 7); c.fill(); c.restore();
    }
  }
  let terrainCache = { v: -1, k: 0, cv: null };
  function drawTerrain(c, now) {
    const lk = L(), VD = TK.VOID - 1;
    const ready=(shown.festive||shown.boss==='yeti')?['tree','drift','gifts'].map(k=>Number(ok(img('xmas-tank-terrain-'+k)))).join(''):'';
    if (terrainCache.v !== V.gv || terrainCache.k !== cv.width||terrainCache.ready!==ready) {
      const o = terrainCache.cv || document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const b = o.getContext('2d'); b.setTransform(K, 0, 0, K, 0, 0); b.clearRect(0, 0, W, H);
      const g = V.g, path = new Path2D();
      /* 地面：浮島的空隙不畫（一段一段畫） */
      let on = false;
      for (let x = 0; x < W; x += 2) { const y = g[x]; if (y >= VD) { if (on) { path.lineTo(x, H); path.closePath(); on = false; } continue; } if (!on) { path.moveTo(x, H); on = true; } path.lineTo(x, y); }
      if (on) { path.lineTo(W, g[W - 1] >= VD ? H : g[W - 1]); path.lineTo(W, H); path.closePath(); }
      const g0=deco.g0;
      if((shown.festive||shown.boss==='yeti')){
        const ice=b.createLinearGradient(0,Math.min(...g),0,H);
        ice.addColorStop(0,'#f7fdff');ice.addColorStop(.55,'#c0e5fc');ice.addColorStop(1,'#82bce6');
        b.save();b.fillStyle=ice;b.fill(path);b.clip(path);
        const random=TK.rng(601);
        b.fillStyle='rgba(255,255,255,.68)';
        for(let i=0;i<560;i++){
          const x=Math.floor(random()*W);
          b.beginPath();b.arc(x,g[x]+random()*330,.5+random()*1.8,0,Math.PI*2);b.fill();
        }
        const crust=new Path2D(),cut=new Path2D();
        for(let x=0;x<W-1;x++){
          if(g[x]>=VD||g[x+1]>=VD)continue;
          const line=Math.abs(g[x]-g0[x])>1.5?cut:crust;
          line.moveTo(x,g[x]);line.lineTo(x+1,g[x+1]);
        }
        b.lineCap='round';b.lineJoin='round';
        for(const [line,width,color] of [[crust,42,'#9acbeb'],[crust,36,'#def4ff'],[crust,30,'#fff'],[cut,24,'#84bcdf'],[cut,17,'#bce9ff']]){
          b.strokeStyle=color;b.lineWidth=width;b.stroke(line);
        }
        b.restore();
      }else{
        const dirt = b.createLinearGradient(0, H - 380, 0, H); dirt.addColorStop(0, lk.dirt[0]); dirt.addColorStop(.45, lk.dirt[1]); dirt.addColorStop(1, lk.dirt[2]);
        b.fillStyle = dirt; b.fill(path);
        b.save(); b.clip(path); const r = TK.rng(7);
        for (let i = 0; i < 210; i++) { const x = r() * W, y = H - 370 + r() * 360; b.fillStyle = r() < .5 ? 'rgba(60,40,25,.3)' : 'rgba(255,240,210,.22)'; b.beginPath(); b.ellipse(x, y, 3 + r() * 6, 2 + r() * 3, r() * 3, 0, 7); b.fill(); }
        b.strokeStyle = 'rgba(60,35,20,.16)'; b.lineWidth = 3; for (let k = 1; k < 5; k++) { b.beginPath(); for (let x = 0; x <= W; x += 8) { const y = Math.min(H, g[Math.min(W - 1, x)]) + k * 34 + 6 * Math.sin(x / 40 + k); x ? b.lineTo(x, y) : b.moveTo(x, y); } b.stroke(); }
        b.restore();
        b.lineCap = 'round';
        const seg = (col, w, dy) => { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); let o2 = false; for (let x = 0; x < W; x += 2) { const top = g[x] < VD && Math.abs(g[x] - g0[x]) < 1.5; if (top) { o2 ? b.lineTo(x, g[x] + dy) : b.moveTo(x, g[x] + dy); o2 = true; } else o2 = false; } b.stroke(); };
        seg(lk.top[0], shown.site === 'snow' ? 16 : 12, 4); seg(lk.top[1], shown.site === 'snow' ? 10 : 7, 0);
        b.strokeStyle = lk.edge; b.lineWidth = 3; b.beginPath(); on = false; for (let x = 0; x < W; x += 2) { const hole = g[x] < VD && Math.abs(g[x] - g0[x]) >= 1.5; if (hole) { on ? b.lineTo(x, g[x]) : b.moveTo(x, g[x]); on = true; } else on = false; } b.stroke();
      }
      function snowProp(art,x,w,foot){
        const h=w*art.naturalHeight/art.naturalWidth;
        const radius=Math.round(w*.22);
        const slope=Math.atan2(g[x+radius]-g[x-radius],2*radius);
        b.save();b.translate(x,g[x]+1);b.rotate(slope);
        b.drawImage(art,-w/2,-h*foot,w,h);b.restore();
      }
      for (const t of deco.trees) { const x = Math.round(t.x); if (Math.abs(g[x] - t.y0) > 3) continue; if((shown.festive||shown.boss==="yeti")){
        const key=["tree","drift"][Math.floor(x/71)%2],art=img("xmas-tank-terrain-"+key),w=key==="tree"?80:65;
        if(ok(art)){snowProp(art,x,w,key==="tree"?.96:.94);continue}
      }drawDeco(b, t, g[x]); }
      if((shown.festive||shown.boss==="yeti")&&Math.abs(g[960]-g0[960])<5){
        const gift=img("xmas-tank-terrain-gifts"),w=72;
        if(ok(gift))snowProp(gift,960,w,.96)
      }
      terrainCache = { v: V.gv, k: cv.width, cv: o, ready };
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(terrainCache.cv, 0, 0); c.restore();
    /* 岩漿池（火山）：地面比岩漿高度低的地方 */
    const lava = shown.sp.lava;
    if (lava) {
      const gl = c.createLinearGradient(0, lava, 0, lava + 60); gl.addColorStop(0, '#ffb21f'); gl.addColorStop(1, '#ff4d1a'); c.fillStyle = gl;
      /* 一段一段：上緣是岩漿表面（會波動），下緣沿著坑底 */
      for (let x = 0; x < W; x += 2) {
        if (!(V.g[x] > lava && V.g[x] < VD)) continue;
        let e = x; while (e + 2 < W && V.g[e + 2] > lava && V.g[e + 2] < VD) e += 2;
        c.beginPath(); for (let q = x; q <= e; q += 2) c.lineTo(q, lava + 2 * Math.sin(q / 18 + now / 300)); for (let q = e; q >= x; q -= 2) c.lineTo(q, V.g[q]); c.closePath(); c.fill();
        x = e;
      }
      c.fillStyle = 'rgba(255,240,180,.7)'; for (let x = 0; x < W; x += 37) { const y = V.g[x]; if (y > lava + 6 && y < VD) { c.beginPath(); c.arc(x + 6 * Math.sin(now / 400 + x), lava + 6, 2.5, 0, 7); c.fill(); } }
    }
    /* 最底下：水、冰、岩漿、沙、月面 */
    const fl = shown.FLOOR + 16, fc = lk.floor;
    c.fillStyle = fc; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20)c.lineTo(x, fl + (shown.site === 'desert' || shown.site === 'moon' ? 0 : 4 * Math.sin(x / 50 + now / 500))); c.lineTo(W, H); c.closePath(); c.fill();
    if (shown.site !== 'desert' && shown.site !== 'moon') { c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < W; x += 60) { const y = fl + 4 + 4 * Math.sin(x / 50 + now / 500); c.fillRect(x + 10 + 10 * Math.sin(now / 700 + x), y, 22, 3); } }
  }
  function drawDeco(b, t, y) {
    b.save(); b.translate(t.x, y); b.scale(t.s, t.s);
    const k = t.k;
    if (k === 'tree' && t.v < .55) { b.fillStyle = '#8b5a2b'; b.fillRect(-4, -34, 8, 34); b.fillStyle = t.c; b.beginPath(); b.arc(0, -46, 20, 0, 7); b.arc(-14, -34, 14, 0, 7); b.arc(14, -34, 14, 0, 7); b.fill(); b.fillStyle = 'rgba(255,255,255,.25)'; b.beginPath(); b.arc(-6, -54, 7, 0, 7); b.fill(); }
    else if (k === 'tree' || k === 'shrub') { if (t.v < .8) { b.fillStyle = k === 'shrub' ? '#7a9a3a' : t.c; b.beginPath(); b.arc(-10, -8, 11, 0, 7); b.arc(6, -12, 13, 0, 7); b.arc(18, -6, 9, 0, 7); b.fill(); } else { b.strokeStyle = '#16a34a'; b.lineWidth = 2.5; b.beginPath(); b.moveTo(0, 0); b.lineTo(0, -18); b.stroke(); b.fillStyle = t.f; for (let i = 0; i < 5; i++) { b.beginPath(); b.arc(6 * Math.cos(i * 1.256), -18 + 6 * Math.sin(i * 1.256), 4, 0, 7); b.fill(); } } }
    else if (k === 'cactus') { b.fillStyle = '#3f9d3a'; rr(b, -6, -48, 12, 48, 6); b.fill(); rr(b, -20, -36, 8, 20, 4); b.fill(); rr(b, -20, -22, 18, 7, 3); b.fill(); rr(b, 12, -42, 8, 22, 4); b.fill(); rr(b, 2, -26, 18, 7, 3); b.fill(); }
    else if (k === 'pine') { b.fillStyle = '#6b4226'; b.fillRect(-3, -12, 6, 12); b.fillStyle = '#2f7a4a'; for (let i = 0; i < 3; i++) { b.beginPath(); b.moveTo(-20 + i * 4, -10 - i * 14); b.lineTo(20 - i * 4, -10 - i * 14); b.lineTo(0, -34 - i * 14); b.closePath(); b.fill(); } b.fillStyle = '#fff'; b.beginPath(); b.moveTo(-8, -56); b.lineTo(8, -56); b.lineTo(0, -62); b.closePath(); b.fill(); }
    else if (k === 'palm') { b.strokeStyle = '#a0662f'; b.lineWidth = 6; b.beginPath(); b.moveTo(0, 0); b.quadraticCurveTo(6, -30, 0, -56); b.stroke(); b.fillStyle = '#2f9e44'; for (let i = 0; i < 5; i++) { b.save(); b.translate(0, -56); b.rotate(-2.6 + i * .9); b.beginPath(); b.ellipse(16, 0, 18, 5, 0, 0, 7); b.fill(); b.restore(); } }
    else if (k === 'rock' || k === 'rockm') { b.fillStyle = k === 'rock' ? '#4a3a33' : '#8d8da3'; b.beginPath(); b.moveTo(-16, 0); b.lineTo(-10, -14); b.lineTo(4, -18); b.lineTo(16, -6); b.lineTo(14, 0); b.closePath(); b.fill(); }
    b.restore();
  }
  /* 補給箱：木箱＋問號；剛出現時從天上掛著降落傘掉下來 */
  function drawCrates(c, now, dt) {
    for (const k of V.crates) {
      const gy = groundY(k.x); if (gy > H) continue;
      if (k.fall) { k.fy = k.fy == null ? -40 : k.fy + 3.2 * dt; if (k.fy >= gy) { k.fy = null; k.fall = 0; dust(k.x, gy, 10); } }
      const y = k.fall ? k.fy : gy;
      c.save(); c.translate(k.x, y);
      if (k.fall) { c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, -28); c.lineTo(-26, -60); c.moveTo(14, -28); c.lineTo(26, -60); c.stroke(); c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(0, -60, 28, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -60, 28, Math.PI * 1.33, Math.PI * 1.66); c.lineTo(0, -60); c.fill(); }
      const bob = k.fall ? 0 : Math.sin(now / 300 + k.x) * 1.5;
      c.fillStyle = '#c98b4b'; rr(c, -15, -30 + bob, 30, 28, 5); c.fill(); c.strokeStyle = '#7a4a1f'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(-15, -16 + bob); c.lineTo(15, -16 + bob); c.stroke();
      c.fillStyle = '#fff3bf'; c.font = `900 18px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, -16 + bob); c.textBaseline = 'alphabetic';
      c.restore();
    }
  }

  /* ───────── 坦克 ───────── */
  /* 魔王：大大的圖（腳底對齊地面）、狂暴時身後發紅光、開護盾時一層藍色泡泡 */
  function drawBoss(c, i, now) {
    const t = V.T[i], k = shown.boss, rage0 = t.hp > 0 && t.hp <= (t.max || 1) / 2, imR = img(k==='yeti'?'xmas-boss-yeti-rage':'boss-' + k + '-rage'), hit=k==='yeti'&&t.flash>0?img('xmas-boss-yeti-hit'):null, im = ok(hit)?hit:rage0 && ok(imR) ? imR : img(k==='yeti'?'xmas-boss-yeti-idle':'boss-' + k), by = shown.bossY, D = BOSS_DK[k] || BOSS_D, b0 = TK.bossBody(shown), rage = t.hp > 0 && t.hp <= (t.max || 1) / 2;
    const ox = (t.x || shown.bossX) - shown.bossX, b = { ...b0, cx: b0.cx + ox }, walking = Math.abs(ox) > 1 || (anim && anim.side === i && anim.ph === 'drive');   // 魔王走路時（b4），整隻跟著畫面上的位置移動
    c.save();
    if (t.dead) { t.dy = Math.min(60, (t.dy || 0) + .6); c.globalAlpha = Math.max(.25, 1 - t.dy / 70); c.translate(0, t.dy); }
    let jx = 0; if (t.shakeT > 0) { jx = (Math.random() - .5) * 10; t.shakeT--; }
    const phase = TK.bossPhase ? TK.bossPhase(shown) : (rage ? 2 : 1), fin = phase === 3 && !t.dead;
    if (rage) { const p = .55 + .25 * Math.sin(now / 160), gr = c.createRadialGradient(b.cx, b.cy, 10, b.cx, b.cy, b.rx * (fin ? 1.8 : 1.5)); gr.addColorStop(0, fin ? `rgba(190,24,93,${p * .8})` : `rgba(239,68,68,${p * .55})`); gr.addColorStop(1, 'rgba(239,68,68,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(b.cx, b.cy, b.rx * (fin ? 1.8 : 1.5), b.ry * (fin ? 1.75 : 1.5), 0, 0, 7); c.fill(); }
    const Q = bossPose(i, now, walking, b, by), sh0 = Math.max(.55, 1 + Q.dy / 160);
    c.fillStyle = `rgba(0,0,0,${.2 * sh0})`; c.beginPath(); c.ellipse(b.cx + Q.dx, by + 2, b.rx * 1.05 * sh0, 10 * sh0, 0, 0, 7); c.fill();   // 影子：飛高的時候變小、變淡
    bossAura(c, i, now, b);
    c.translate(b.cx + Q.dx, by + Q.dy); c.rotate(Q.rot); c.scale(Q.sx, Q.sy); c.translate(-b.cx, -by);   // 動作：以腳底中間為中心移動、傾斜、壓扁拉長
    const breathe = 1, x0 = b.cx - D / 2 + jx, y0 = by - (BOSS_ANC[k] || .82) * D;
    if (ok(im)) { c.drawImage(im, x0, y0, D, D * breathe); if (t.flash > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = t.flash / 14 * .55; c.drawImage(im, x0, y0, D, D * breathe); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; t.flash--; } }
    else { c.fillStyle = '#6d28d9'; c.beginPath(); c.ellipse(b.cx, b.cy, b.rx, b.ry, 0, 0, 7); c.fill(); }
    if (shown.shield && !t.dead) {   // 護盾（第 10 批新圖，黑底去掉後的發光泡泡）：包住魔王被打中的範圍（身體、手、頭），會輕輕呼吸
      const V0 = BOSS_VIS[k] || [.05, .15, .95, .85], an = BOSS_ANC[k] || .82, x0p = x0 + V0[0] * D, x1p = x0 + V0[2] * D, y0p = by - (an - V0[1]) * D, y1p = by - (an - V0[3]) * D;   // 魔王圖實際有畫東西的範圍（角、水晶、翅膀、尾巴都包進去）
      const si = img('boss-shield'), p = .5 + .5 * Math.sin(now / 300), w = (x1p - x0p) * 1.12 * (1 + .015 * p), h = (y1p - y0p) * 1.28 * (1 + .015 * p), cx = (x0p + x1p) / 2, cy = (y0p + y1p) / 2 + (y1p - y0p) * .04;
      if (ok(si)) { c.globalAlpha = .82 + .18 * p; c.drawImage(si, cx - w / 2, cy - h / 2, w, h); c.globalAlpha = 1; }
      else { c.fillStyle = 'rgba(116,192,252,.18)'; c.strokeStyle = 'rgba(28,126,214,.7)'; c.lineWidth = 5; c.beginPath(); c.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); c.fill(); c.stroke(); }
    }
    c.restore();
    if (rage && !t.dead) { c.font = `900 ${fin ? 32 : 26}px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#fff'; const ty = b.cy - b.ry - 70 + 4 * Math.sin(now / 150), tx = fin ? ' 最終型態！' : '狂暴！'; c.strokeText(tx, b.cx, ty); c.fillStyle = fin ? '#9f1239' : '#dc2626'; c.fillText(tx, b.cx, ty); }
    if (!shown.over && !t.dead && TK.bossParts) {   // 改版弱點更明顯：發光圈＋脈衝＋標籤（玩家回合最亮，魔王回合/動畫中淡一點）
      const P = TK.bossParts(shown), h = P[P.length - 1], p = .5 + .5 * Math.sin(now / 220), hx = h.cx + ox, R = Math.max(h.rx, h.ry) * (1.08 + .1 * p), dim = V.turn === i || !!anim;
      c.save(); c.globalAlpha = dim ? .55 : 1;
      const gr = c.createRadialGradient(hx, h.cy, 4, hx, h.cy, R * 1.45); gr.addColorStop(0, `rgba(255,214,64,${.5 + .3 * p})`); gr.addColorStop(.65, `rgba(255,150,0,${.22 + .18 * p})`); gr.addColorStop(1, 'rgba(255,150,0,0)');
      c.fillStyle = gr; c.beginPath(); c.arc(hx, h.cy, R * 1.45, 0, 7); c.fill();
      c.strokeStyle = `rgba(255,170,0,${.75 + .25 * p})`; c.lineWidth = 5; c.setLineDash([14, 9]); c.lineDashOffset = -now / 28; c.beginPath(); c.arc(hx, h.cy, R, 0, 7); c.stroke(); c.setLineDash([]);
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.beginPath(); c.arc(hx, h.cy, R * .72, 0, 7); c.stroke();
      c.strokeStyle = `rgba(232,89,12,${.8 + .2 * p})`; c.lineWidth = 5; for (const a of [0, 1.5708, 3.1416, 4.7124]) { c.beginPath(); c.moveTo(hx + Math.cos(a) * (R - 6), h.cy + Math.sin(a) * (R - 6)); c.lineTo(hx + Math.cos(a) * (R + 16), h.cy + Math.sin(a) * (R + 16)); c.stroke(); }
      c.fillStyle = '#e8590c'; c.beginPath(); c.arc(hx, h.cy, 6 + 2 * p, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
      const lx = Math.min(W - 92, hx + R + 58), ly = Math.max(52, h.cy - R - 26 + 4 * Math.sin(now / 200)), weakTx = `弱點 ×${(TK.WEAK + .3 * (upg().weak || 0)).toFixed(1)}`;
      c.strokeStyle = 'rgba(232,89,12,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + R * .7, h.cy - R * .7); c.lineTo(lx - 52, ly + 6); c.stroke();
      c.fillStyle = '#fff7e0'; c.strokeStyle = '#e8590c'; c.lineWidth = 3; rr(c, lx - 58, ly - 19, 116, 38, 19); c.fill(); c.stroke();
      c.font = `900 21px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c2410c'; c.fillText(' ' + weakTx, lx, ly + 1); c.textBaseline = 'alphabetic';
      c.restore();
    }
    if (!anim && !shown.over && V.turn === i && !t.dead) { const ax = b.cx, ay = b.cy - b.ry - 40 + 5 * Math.sin(now / 180); c.fillStyle = BOSSC.main; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(ax - 15, ay); c.lineTo(ax + 15, ay); c.lineTo(ax, ay + 17); c.closePath(); c.stroke(); c.fill(); }
  }
  /* ───────── 魔王的動作（2026-11-23）：待機、移動、出招、被打中，每隻不一樣（只改畫面，不影響規則） ─────────
     岩甲巨獸：很重的呼吸、一步一步重踏；雷霆機甲龍：機械小抖動、推進器衝刺；暗焰魔龍王：飄在空中、飛過去 */
  const BOSS_SPD = { rock: 2.2, thunder: 5.5, hell: 3.8 };
  function bossPose(i, now, walking, b, by) {
    const k = shown.boss, t = V.T[i], Q = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 }, A = anim && anim.side === i ? anim : null;
    if (t.dead) return Q;
    if (k === 'rock') { const s = Math.sin(now / 650); Q.sy = 1 + .022 * s; Q.sx = 1 - .01 * s; }
    else if (k === 'thunder') { Q.dx = Math.sin(now / 37) * .9; Q.dy = Math.sin(now / 53) * .9; Q.sy = 1 + .008 * Math.sin(now / 260); if (Math.random() < .04) { const P = TK.bossParts(shown), h = P[P.length - 1]; spark(h.cx + (t.x - shown.bossX) + (Math.random() - .5) * h.rx * 1.6, h.cy + (Math.random() - .5) * h.ry * 1.6, 3); } }
    else { Q.dy = -10 - 7 * Math.sin(now / 520); Q.rot = .018 * Math.sin(now / 780); if (Math.random() < .12) parts.push({ x: b.cx + (Math.random() - .5) * b.rx * 1.6, y: b.cy + (Math.random() - .2) * b.ry, vx: (Math.random() - .5) * .5, vy: -.6 - Math.random(), life: 50, max: 50, r: 2 + Math.random() * 3, c: 'ember' }); }
    if (walking && A && A.ph === 'drive') {
      const dir = Math.sign(A.toX - A.fromX) || -1, f = Math.min(1, Math.abs(t.x - A.fromX) / Math.max(1, Math.abs(A.toX - A.fromX)));
      if (k === 'rock') { const ph = (now / 300) % 1; Q.dy -= Math.sin(ph * Math.PI) * 12; Q.rot += dir * .03 * Math.sin(ph * Math.PI); if (ph < (t.stepPh || 0)) { shake = Math.max(shake, 5); dust(b.cx - 60, by, 8); dust(b.cx + 60, by, 8); snd.drive(); } t.stepPh = ph; }   // 重踏：每一步落地都震一下
      else if (k === 'thunder') { Q.rot += dir * .07; Q.dy -= 6; for (let q = 0; q < 2; q++) parts.push({ x: b.cx - dir * 50 + (Math.random() - .5) * 60, y: by - 6, vx: -dir * (2 + Math.random() * 2), vy: (Math.random() - .5), life: 18, max: 18, r: 5 + Math.random() * 5, c: 'jet' }); }   // 推進器衝刺：身體往前傾，腳下噴藍色火焰
      else { Q.dy -= Math.sin(f * Math.PI) * 46; Q.rot += dir * .05 * Math.sin(f * Math.PI); }   // 飛起來滑過去
    } else t.stepPh = 0;
    if (A && A.ph === 'aim') {   // 出招前：蓄力
      const f = Math.min(1, A.t / 22);
      if (A.m.w === 'E') { Q.dy -= 90 * (f < .75 ? Math.sin(f / .75 * Math.PI / 2) : 1 - (f - .75) / .25); Q.sy *= f > .9 ? .9 : 1; }   // 地震：跳起來，重重踩下去
      else if (k === 'rock') { Q.rot += .07 * f; Q.sy *= 1 - .05 * f; Q.sx *= 1 + .03 * f; }
      else if (k === 'thunder') { Q.sy *= 1 - .04 * f; if (Math.random() < .5) spark(b.cx + (Math.random() - .5) * b.rx * 2, b.cy + (Math.random() - .5) * b.ry * 2, 4); }
      else { Q.dy -= 14 * f; Q.rot += .05 * f; }
    }
    if (t.lunge > .02) { Q.dx -= 26 * t.lunge; Q.rot -= .06 * t.lunge; t.lunge *= .88; }   // 出招：往前衝一下
    if (t.recoil > .02) { Q.dx += 22 * t.recoil; Q.rot += .07 * t.recoil; Q.sy *= 1 - .03 * t.recoil; t.recoil *= .86; }   // 被打中：往後退、身體歪一下
    if (t.hp <= (t.max || 1) / 2) {   // 狂暴：冒蒸氣／電光／火星
      if (k === 'rock' && Math.random() < .08) parts.push({ x: b.cx + (Math.random() - .5) * b.rx, y: b.cy - b.ry * .6, vx: (Math.random() - .5) * .6, vy: -1 - Math.random(), life: 60, max: 60, r: 10 + Math.random() * 8, c: 'steam' });
      if (k === 'thunder' && Math.random() < .1) spark(b.cx + (Math.random() - .5) * b.rx * 2, b.cy + (Math.random() - .5) * b.ry * 2, 4);
      if (k === 'hell' && Math.random() < .2) parts.push({ x: b.cx + (Math.random() - .5) * b.rx * 2, y: b.cy + (Math.random() - .5) * b.ry, vx: (Math.random() - .5), vy: -1 - Math.random() * 1.5, life: 40, max: 40, r: 2 + Math.random() * 4, c: 'ember' });
    }
    return Q;
  }
  const AURA = { yeti: [90, 205, 255], rock: [180, 120, 60], thunder: [80, 200, 255], hell: [200, 40, 220] };
  /* 預告大招的那一輪、放大招前：魔王身上發光，四周的東西往牠身上聚集 */
  function bossAura(c, i, now, b) {
    const k = shown.boss, A = anim && anim.side === i && anim.ph === 'aim' && 'EWLVBOo evM'.includes(anim.m.w) ? anim : null;
    if (V.T[i].dead || shown.over || !(shown.pend || shown.mark || A)) return;
    const [r, g, bl] = AURA[k] || [160, 210, 255], p = .5 + .5 * Math.sin(now / 120), gr = c.createRadialGradient(b.cx, b.cy, 20, b.cx, b.cy, b.rx * 1.7);
    gr.addColorStop(0, `rgba(${r},${g},${bl},${.35 + .2 * p})`); gr.addColorStop(1, `rgba(${r},${g},${bl},0)`); c.fillStyle = gr; c.beginPath(); c.ellipse(b.cx, b.cy, b.rx * 1.7, b.ry * 1.6, 0, 0, 7); c.fill();
    if (Math.random() < .35) { const a = Math.random() * 6.3, R = b.rx * 1.6, x = b.cx + Math.cos(a) * R, y = b.cy + Math.sin(a) * R * .8, v = .045;
      parts.push({ x, y, vx: (b.cx - x) * v, vy: (b.cy - y) * v, life: 22, max: 22, r: k === 'rock' ? 6 + Math.random() * 6 : 3 + Math.random() * 3, c: k === 'rock' ? 'rock' : k === 'thunder' ? 'spark' : 'ember', a: Math.random() * 6, va: .2 }); }
  }
  const spark = (x, y, n) => { for (let q = 0; q < n; q++) { const a = Math.random() * 6.3, v = 2 + Math.random() * 3; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 12, max: 12, r: 2, c: 'spark' }); } };
  /* 碎石：岩牆被打到、地震 */
  const rocks = (x, y, n) => { for (let q = 0; q < n; q++) { const a = -Math.PI * (.1 + .8 * Math.random()), v = 2 + Math.random() * 5; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .28, life: 50, max: 50, r: 5 + Math.random() * 7, c: 'rock', a: Math.random() * 6, va: (Math.random() - .5) * .4 }); } };
  /* 地震裂痕：從魔王腳下往左裂開（沿著地面，慢慢變長、最後淡掉） */
  function crackLine() { const bx = TK.bossBody(shown).cx - 100, pts = []; let y0 = 0; for (let x = bx; x > 0; x -= 14) { y0 = (Math.random() - .5) * 8; pts.push([x, y0]); } parts.push({ x: bx, y: 0, pts, life: 150, max: 150, c: 'crack' }); }
  /* ───────── b5 魔王技能的畫面（2026-11-23） ───────── */
  let flashSky = 0;
  /* 閃電：一條鋸齒狀的線，外面一圈黃光（存在 parts，跟火花一起淡出） */
  function bolt(x0, y0, x1, y1, life) { const pts = [[x0, y0]], n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 34)); for (let k = 1; k < n; k++) { const f = k / n; pts.push([x0 + (x1 - x0) * f + (Math.random() - .5) * 34, y0 + (y1 - y0) * f + (Math.random() - .5) * 34]); } pts.push([x1, y1]); parts.push({ x: x1, y: y1, pts, life, max: life, c: 'bolt' }); }
  /* 閃電圖：頂端對準 (x0,y0)、尖端對準 (x1,y1)；圖還沒載好就用程式畫的 */
  function boltI(x0, y0, x1, y1, life) { const bi = img('boss-thunder-bolt'); if (!ok(bi)) return bolt(x0, y0, x1, y1, life); parts.push({ x: x1, y: y1, x0, y0, life, max: life, c: 'boltI' }); }
  let scorch = [];
  /* 地震：從魔王腳下往左一路揚起塵土 */
  function quakeWave() { const bx = TK.bossBody(shown).cx - 120; for (let x = bx; x > 0; x -= 26) { const d = (bx - x) / 26; parts.push({ x, y: groundY(x), vx: (Math.random() - .5) * 2, vy: -2 - Math.random() * 3, g: .2, life: 30 + d * 1.6, max: 30 + d * 1.6, r: 4 + Math.random() * 6, c: 'dirt' }); } }
  /* 預告：大字＋音效（真正的範圍由 drawPend 一直畫到大招放完） */
  function warnFx(e) {
    const T = { E: [' 岩甲巨獸在蓄力！', '下一輪「地震重踏」：離魔王越近越痛，往左邊開！'], V: [' 雷暴要來了！', '下一輪黃色區會落雷，快開出黃色區！'], O: [' 末日隕石！', '下一輪隕石砸紅圈，找安全的空位，先補血！'] }[e.w];
    if (!T) return; snd.roar(); shake = Math.max(shake, 12);
    big = { t: T[0], s: T[1], c: e.w === 'O' ? '#9f1239' : e.w === 'V' ? '#a16207' : '#92400e', life: 170 };
  }
  /* 預告範圍、燒著的地面；自己的坦克在危險的地方，標籤換成提醒 */
  function drawPend(c, now) {
    if (!shown.boss || shown.over) return;
    const p = .5 + .5 * Math.sin(now / 140), me = host.me(), myT = me >= 0 && me !== shown.bi && V.T[me] && !V.T[me].dead && TK.alive(shown, me) ? V.T[me] : null;
    const pd = shown.pend;
    if (pd && pd.k === 'E') {   // 地震：地面一條會跳動的警告帶，離魔王越近越紅
      const bx = TK.bossBody(shown).cx - 110;
      c.save(); for (let x = 0; x < bx; x += 6) { const k = Math.max(0, Math.min(1, 1 - (bx - x - 200) / 800)), y = groundY(x); if (y > H) continue; const hh = 10 + 26 * k * (.6 + .4 * Math.abs(Math.sin(now / 90 + x / 40))); const gr = c.createLinearGradient(0, y - hh, 0, y + 4); gr.addColorStop(0, 'rgba(255,120,20,0)'); gr.addColorStop(1, `rgba(${200 + 55 * k},${130 - 100 * k},20,${(.25 + .5 * k) * (.6 + .4 * p)})`); c.fillStyle = gr; c.fillRect(x, y - hh, 6, hh + 4); }
      const tx = myT ? '快往左開！' : '地震範圍', lx = myT ? myT.x : bx / 2, ly = (myT ? myT.y : groundY(lx)) - 140 + 4 * Math.sin(now / 120);
      c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#fff'; c.strokeText(tx, lx, ly); c.fillStyle = '#b45309'; c.fillText(tx, lx, ly); c.restore();
    }
    if (pd && pd.xs) {   // 雷暴（黃色）、末日隕石（紅色）的落點
      const yl = pd.k === 'V', R = (pd.r || 75) + 8;
      c.save();
      for (const x of pd.xs) {
        const y = groundY(x); c.fillStyle = yl ? `rgba(250,204,21,${.16 + .16 * p})` : `rgba(220,38,38,${.16 + .14 * p})`; c.strokeStyle = yl ? `rgba(202,138,4,${.6 + .4 * p})` : `rgba(159,18,57,${.6 + .4 * p})`;
        c.lineWidth = 4; c.setLineDash([12, 8]); c.beginPath(); c.ellipse(x, y - 4, R, 22, 0, 0, 7); c.fill(); c.stroke(); c.setLineDash([]);
        if(yl&&shown.boss==='yeti'){const ice=img('xmas-boss-icicle');if(ok(ice)){c.save();c.globalAlpha=.5;c.drawImage(ice,x-20,y-148,40,100);c.restore()}}
        else if (yl && ok(img('boss-thunder-cloud'))) { const ci = img('boss-thunder-cloud'), cy = Math.max(60, y - 230), cw = 230, chh = cw * ci.naturalHeight / ci.naturalWidth; c.drawImage(ci, x - cw / 2 + Math.sin(now / 700 + x) * 4, cy - chh / 2, cw, chh); if (Math.random() < .03) boltI(x + (Math.random() - .5) * 80, cy + 20, x + (Math.random() - .5) * 60, cy + 110, 6); }   // 烏雲（圖）
        else if (yl) { const cy = Math.max(60, y - 230); c.save(); c.globalAlpha = .85; for (const [ox2, oy2, rr] of [[-50, 8, 34], [-18, -10, 42], [22, -4, 38], [54, 10, 30], [0, 16, 36]]) { const gr = c.createRadialGradient(x + ox2, cy + oy2 - 10, 4, x + ox2, cy + oy2, rr); gr.addColorStop(0, '#9ca3af'); gr.addColorStop(1, '#374151'); c.fillStyle = gr; c.beginPath(); c.arc(x + ox2, cy + oy2, rr, 0, 7); c.fill(); } c.restore(); if (Math.random() < .03) bolt(x + (Math.random() - .5) * 60, cy + 30, x + (Math.random() - .5) * 60, cy + 90, 5); }   // 烏雲
        if (yl && shown.boss!=='yeti'&&Math.random() < .08) bolt(x + (Math.random() - .5) * R, y - 190, x + (Math.random() - .5) * R, y - 30, 6);   // 黃色區偶爾閃一下小電光
        const inMe = myT && Math.abs(myT.x - x) < R, tx = inMe ? (yl ? '快開出黃色區！' : '快開出紅圈！') : yl ? (shown.boss==='yeti'?'冰柱落點':'落雷區') : '隕石落點';
        c.globalAlpha = .55 + .45 * p; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x, y - 150); c.stroke(); c.globalAlpha = 1;
        const lx = Math.max(90, Math.min(W - 90, x)), ly = y - 160 + (inMe ? 4 * Math.sin(now / 120) : 0);
        c.font = `900 ${inMe ? 28 : 24}px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#fff'; c.strokeText(tx, lx, ly); c.fillStyle = inMe ? '#dc2626' : yl ? '#a16207' : '#9f1239'; c.fillText(tx, lx, ly);
      }
      c.restore();
    }
    /* 燒焦的痕跡：地面在燒的時候一直在，火熄了以後慢慢淡掉（只是裝飾） */
    const burnOn = shown.burn && !(anim && anim.side === shown.bi && anim.ph !== 'drive'), si = img('boss-hell-scorch');
    if (burnOn) for (const x of shown.burn) if (!scorch.some(q => Math.abs(q.x - x) < 4 && !q.te)) scorch.push({ x });
    scorch.forEach(q => { if (!q.te && !(burnOn && shown.burn.some(x => Math.abs(q.x - x) < 4))) q.te = now; }); scorch = scorch.filter(q => !q.te || now - q.te < 5000);
    if (ok(si)) for (const q of scorch) { const y = groundY(q.x), w = 96, h = w * si.naturalHeight / si.naturalWidth; c.save(); c.globalAlpha = q.te ? Math.max(0, 1 - (now - q.te) / 5000) * .9 : .9; c.drawImage(si, q.x - w / 2, y - h / 2 + 2, w, h); c.restore(); }
    if (burnOn) {   // 燒著的地面：橘色光＋火焰動畫（4 張圖輪流播，每張 120 ms）
      c.save();
      const fi = [1, 2, 3, 4].map(k => img('boss-hell-ground-fire-' + k)), fok = fi.every(ok);
      for (const x of shown.burn) {
        const y = groundY(x), gr = c.createRadialGradient(x, y, 4, x, y, 56); gr.addColorStop(0, `rgba(255,120,20,${.45 + .2 * p})`); gr.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(x, y - 6, 56, 26, 0, 0, 7); c.fill();
        if (fok) { const f = fi[(Math.floor(now / 120) + Math.round(x / 37)) % 4], w = 58, h = w * f.naturalHeight / f.naturalWidth; c.drawImage(f, x - w / 2, y - h + 6, w, h); }
        else if (Math.random() < .5) parts.push({ x: x + (Math.random() - .5) * 60, y: y - 2, vx: (Math.random() - .5) * .6, vy: -1 - Math.random() * 1.6, life: 26, max: 26, r: 5 + Math.random() * 6, c: 'fire' });
        if (myT && Math.abs(myT.x - x) < 42) { const ly = y - 140 + 4 * Math.sin(now / 120); c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#fff'; c.strokeText('地面在燒，快開走！', x, ly); c.fillStyle = '#ea580c'; c.fillText('地面在燒，快開走！', x, ly); }
      }
      c.restore();
    }
  }
  /* 岩牆：地面比原本高出來的部分畫成石頭（被炸掉的地方就不見了） */
  let stonePat = null;
  function drawWalls(c) {
    const ws = shown.walls; if (!ws || !ws.length) return;
    if (!stonePat) { const o = document.createElement('canvas'); o.width = 96; o.height = 72; const b = o.getContext('2d'); b.fillStyle = '#8b8178'; b.fillRect(0, 0, 96, 72);
      const rows = [[0, 24, [0, 40, 70]], [24, 24, [20, 58]], [48, 24, [0, 34, 76]]];
      for (const [y, h, xs] of rows) { const ed = [...xs, 96]; for (let k = 0; k + 1 < ed.length; k++) { const x = ed[k], w = ed[k + 1] - x; const gr = b.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#a39a90'); gr.addColorStop(1, '#7a7168'); b.fillStyle = gr; b.fillRect(x + 2, y + 2, w - 4, h - 4); b.fillStyle = 'rgba(255,255,255,.18)'; b.fillRect(x + 3, y + 3, w - 6, 3); } }
      b.strokeStyle = '#4a433d'; b.lineWidth = 2.5; for (const [y, h, xs] of rows) { b.beginPath(); b.moveTo(0, y + 1); b.lineTo(96, y + 1); for (const x of xs) { b.moveTo(x + 1, y); b.lineTo(x + 1, y + h); } b.stroke(); }
      stonePat = c.createPattern(o, 'repeat'); }
    c.save();
    for (const w of ws) {
      if (shown.site === 'ruins') {
        c.beginPath();
        for (let k = 0; k < w.b.length; k++) {
          const x = w.x0 + k, top = V.g[x];
          if (top < w.b[k]) c.rect(x, top, 1, w.b[k] - top);
        }
        c.fillStyle = stonePat; c.fill(); continue;
      }
      c.beginPath();
      const seg = [];
      for (let k = 0; k < w.b.length; k++) { const x = w.x0 + k, top = V.g[x]; if (top < w.b[k] - 2) seg.push([x, top, w.b[k]]); }
      if (seg.length < 3) continue;
      c.moveTo(seg[0][0], seg[0][2]); for (const [x, t] of seg) c.lineTo(x, t); for (let k = seg.length - 1; k >= 0; k--) c.lineTo(seg[k][0], seg[k][2]); c.closePath();
      const wi = img('boss-rock-wall');
      if (ok(wi)) { const xL = w.x0, xR = w.x0 + w.b.length - 1, bm = Math.max(...seg.map(q => q[2])), tp = Math.min(...w.b) - (TK.WEAP.W.wh || 115) - 6; c.save(); c.clip(); c.drawImage(wi, xL - 4, tp, xR - xL + 8, bm - tp + 4); c.restore(); }   // 石牆圖：拉到整面牆的大小，再用現在的地形剪出形狀（炸掉的地方就不見了）
      else { c.fillStyle = stonePat; c.fill(); c.strokeStyle = '#3f3a35'; c.lineWidth = 3; c.beginPath(); seg.forEach(([x, t], k) => k ? c.lineTo(x, t) : c.moveTo(x, t)); c.stroke(); }
    }
    c.restore();
  }
  /* 末日隕石預告／落下的時候天色變暗；落雷時天空閃白 */
  function drawSky(c) {
    const dark = shown.boss && !shown.over && ((shown.pend && shown.pend.k === 'O') || (anim && anim.m.w === 'O' && isBoss(anim.side)));
    if (dark) { c.fillStyle = 'rgba(40,0,20,.32)'; c.fillRect(0, 0, W, H); }
    if (flashSky > 0) { c.fillStyle = `rgba(255,255,230,${flashSky / 18 * .5})`; c.fillRect(0, 0, W, H); flashSky--; }
  }
  /* 地獄魔王的紅圈：下一次輪到魔王，隕石砸在這裡；自己的坦克在圈裡就提醒快開走 */
  function drawMark(c, now) {
    const m = shown.boss && !shown.over && shown.mark; if (!m) return;
    const R = TK.WEAP.F.R + 10, y = groundY(m.x), p = .5 + .5 * Math.sin(now / 140);
    c.save(); c.fillStyle = `rgba(220,38,38,${.14 + .12 * p})`; c.strokeStyle = `rgba(190,24,93,${.6 + .4 * p})`; c.lineWidth = 4; c.setLineDash([12, 8]);
    c.beginPath(); c.ellipse(m.x, y - 4, R, 22, 0, 0, 7); c.fill(); c.stroke(); c.setLineDash([]);
    c.globalAlpha = .55 + .45 * p; c.lineWidth = 3; c.beginPath(); c.moveTo(m.x, y - 4); c.lineTo(m.x, y - 160); c.stroke(); c.globalAlpha = 1;
    const me = host.me(), inMe = me >= 0 && me !== shown.bi && V.T[me] && !V.T[me].dead && TK.alive(shown, me) && Math.abs(V.T[me].x - m.x) < R;   // 自己在圈裡：標籤換成「快開出紅圈！」
    const lx = Math.max(90, Math.min(W - 90, m.x)), ly = y - 168 + (inMe ? 4 * Math.sin(now / 120) : 0), tx = inMe ? '快開出紅圈！' : '隕石落點';
    c.font = `900 ${inMe ? 28 : 24}px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#fff'; c.strokeText(tx, lx, ly); c.fillStyle = inMe ? '#dc2626' : '#be185d'; c.fillText(tx, lx, ly);
    c.restore();
  }
  function drawTank(c, i, now) {
    if (isBoss(i)) return drawBoss(c, i, now);
    const t = V.T[i]; if (t.out || t.y > H + 40) return;
    const C = COL(i), sk = skinOf(i), tilt = slope(t.x) * .8, face = Math.cos(t.a * Math.PI / 180) >= 0 ? 1 : -1;
    let jx = 0; if (t.shakeT > 0) { jx = (Math.random() - .5) * 6; t.shakeT--; }
    const body = img(bodyName(sk)), bar = img(barName(sk)), dead = t.dead, g = V4[sk];
    c.save(); c.translate(t.x + jx, t.y + 1); c.rotate(tilt);
    if (t.kick > 0) { c.translate(-Math.cos(t.a * Math.PI / 180) * t.kick * .4, 0); t.kick *= .8; if (t.kick < .3) t.kick = 0; }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 1, 32, 5, 0, 0, 7); c.fill();
    if (ok(body) && ok(bar)) {
      const s = TANK_WW / BODY_W, P = g ? g.p : PORT[sk], bot = g ? g.bot : BODY_BOTTOM, bh = body.naturalHeight / body.naturalWidth * BODY_W * s;
      c.save(); c.scale(face, 1); if (dead) c.globalAlpha = .55;
      /* 砲管：圓軸中心對準砲塔接口，跟著角度轉（朝左時整台鏡射） */
      const la = (face > 0 ? t.a : 180 - t.a) * Math.PI / 180 + face * tilt;   // 整台車跟著地形斜，砲管要轉回來，指的方向才等於瞄準角度
      const barrel = () => { c.save(); c.translate((P[0] - BODY_W / 2) * s, (P[1] - bot) * s); c.rotate(-la); const bs = s * (g ? g.k : BAR_K), pv = g ? g.piv : BAR_PIV, bw = g ? g.w : BAR_W, bh2 = g ? g.h : BAR_H; c.drawImage(bar, -pv[0] * bs, -pv[1] * bs, bw * bs, bh2 * bs); c.restore(); };
      c.drawImage(body, -BODY_W / 2 * s, -bot * s, BODY_W * s, bh);
      barrel();                                          // 砲管的圓軸蓋在砲塔接口上（基本款以前畫在車身後面，仰角大時砲管像從砲塔後面冒出來、跟接口分開）
      if (t.flash > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = t.flash / 14 * .5; c.drawImage(body, -BODY_W / 2 * s, -bot * s, BODY_W * s, bh); t.flash--; }
      c.restore();
      if (dead) { c.fillStyle = 'rgba(40,40,40,.35)'; c.beginPath(); c.ellipse(0, -22, 30, 20, 0, 0, 7); c.fill(); }
    } else drawVecTank(c, t, C, dead);
    c.restore();
    /* 頭上：隊伍色條＋名字（換造型也分得出敵我）、血條 */
    const hp = t.hp, bw = 76, x0 = t.x - bw / 2, y0 = t.y - 74;
    t.hpShow = t.hpShow == null ? hp : lerp(t.hpShow, hp, .08);
    const me = host.me() === i, label = (relicAt(i,0)?TrialVault.name(relicAt(i,0))+' · ':'') + nm(i) + (me ? '（我）' : '');
    const medal=relicAt(i,0)?img('tank-relic'+relicAt(i,0)+'-badge-v1'):null;
    const pad=ok(medal)?26:0;
    c.font = `900 20px ${FONT}`; const tw = Math.max(bw, c.measureText(label).width + 22+pad);
    const labelX=pad?Math.max(tw/2+3,Math.min(W-tw/2-3,t.x)):t.x;
    c.fillStyle = dead ? '#9ca3af' : C.main; rr(c, labelX - tw / 2, y0 - 34, tw, 27, 13.5); c.fill();
    if (me) { c.strokeStyle = '#fff3bf'; c.lineWidth = 3; c.stroke(); }
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; if(pad)c.drawImage(medal,labelX-tw/2+3,y0-34,27,27); c.fillText(label, labelX+pad/2, y0 - 20); c.textBaseline = 'alphabetic';
    c.fillStyle = 'rgba(255,255,255,.9)'; rr(c, x0 - 3, y0 - 3, bw + 6, 15, 7); c.fill();
    c.fillStyle = '#e5e7eb'; rr(c, x0, y0, bw, 9, 4.5); c.fill();
    c.fillStyle = '#fca5a5'; rr(c, x0, y0, bw * Math.min(1, t.hpShow / 100), 9, 4.5); c.fill();
    c.fillStyle = hp > 50 ? '#22c55e' : hp > 25 ? '#f59e0b' : '#ef4444'; if (hp > 0) { rr(c, x0, y0, Math.max(6, bw * Math.min(1, hp / 100)), 9, 4.5); c.fill(); }
    if (!anim && !shown.over && V.turn === i && !dead) { const by = y0 - 58 + 5 * Math.sin(now / 180); c.fillStyle = C.main; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(t.x - 13, by); c.lineTo(t.x + 13, by); c.lineTo(t.x, by + 15); c.closePath(); c.stroke(); c.fill(); }
  }
  /* 圖還沒載入好時的簡單坦克 */
  function drawVecTank(c, t, C, dead) {
    c.save(); c.translate(0, -18); c.rotate(-t.a * Math.PI / 180); c.fillStyle = dead ? '#444' : '#4b5563'; rr(c, 0, -4.5, 34, 9, 4); c.fill(); c.restore();
    c.fillStyle = dead ? '#2b2b2b' : '#374151'; rr(c, -28, -12, 56, 13, 6.5); c.fill();
    c.fillStyle = dead ? '#555' : C.main; c.beginPath(); c.moveTo(-26, -12); c.lineTo(-20, -24); c.lineTo(20, -24); c.lineTo(26, -12); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, -24, 14, Math.PI, 0); c.closePath(); c.fill();
  }

  /* ───────── 瞄準線、砲彈、粒子、文字 ───────── */
  function drawAim(c) {
    if (anim || lot || shown.over || pendingFire || !host.canAct()) return;
    const s = actor(), A = aim[s];
    const Ls = lastShot[s]; if (Ls) { const pts = fromMuzzle(TK.preview(shown, s, Ls.x, Ls.a, Ls.p, 400), s, Ls.x, Ls.a); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.setLineDash([3, 7]); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]); }
    /* 彈道預覽虛線（前半段）：用既有 TK.preview 唯讀模擬（普通彈物理），只畫繪製層，不改規則/亂數/棋譜；後半段不畫，落點仍要自己估 */
    const full = fromMuzzle(TK.preview(shown, s, drive.x, A.a, A.p, 400), s, drive.x, A.a), half = upg().aim ? full : full.slice(0, Math.max(2, Math.ceil(full.length / 2)));
    if (half.length > 1) { c.save(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); half.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]); const [ex, ey] = half[half.length - 1]; c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(ex, ey, 5, 0, 7); c.fill(); c.restore(); }
    const pts = full.slice(0, 24);
    pts.forEach(([x, y], i) => { if (i % 2) return; c.fillStyle = `rgba(255,255,255,${.95 - i / pts.length * .7})`; c.beginPath(); c.arc(x, y, 4.6 - i / pts.length * 2, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke(); });
    const Bp = barrelAt(s, drive.x, A.a), cx = Bp.px, cy = Bp.py, a1 = -A.a * Math.PI / 180, base = A.a <= 90 ? 0 : -Math.PI;
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 52, Math.min(a1, base), Math.max(a1, base)); c.stroke();
    c.font = `900 22px ${FONT}`; c.textAlign = 'center'; const lx = cx + 76 * Math.cos(a1), ly = cy + 76 * Math.sin(a1);
    const tx = Math.min(90, A.a <= 90 ? A.a : 180 - A.a) + '°';
    c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeText(tx, lx, ly); c.fillStyle = '#fff'; c.fillText(tx, lx, ly);
  }
  let aiAimCache = { k: '', v: [] };
  function drawAiAim(c, now) {
    if (!aiTeam() || !shown.boss || shown.over || anim || lot || pendingFire || shown.turn !== 0 || !host.canAct()) return;
    const ck = shownN + '|' + shown.bossX + '|' + shown.T.map(t => t.x + ':' + t.hp).join(',');
    if (aiAimCache.k !== ck) {
      const P = TK.bossParts(shown), h = P[P.length - 1], v = [];
      for (let i = 1; i < shown.bi; i++) {
        if (!TK.alive(shown, i)) continue;
        const x = shown.T[i].x; let best = null;
        for (let a = 25; a <= 80; a += 5) for (let pw = 45; pw <= 100; pw += 5) {
          const pts = TK.preview(shown, i, x, a, pw, 400); if (!pts.length) continue;
          let d = 1e9; for (const [px, py] of pts) d = Math.min(d, Math.hypot(px - h.cx, py - h.cy));
          if (!best || d < best.d) best = { a, p: pw, d };
        }
        if (best) v.push({ i, x, a: best.a, p: best.p });
      }
      aiAimCache = { k: ck, v };
    }
    for (const q of aiAimCache.v) {
      if (V.T[q.i]) V.T[q.i].a = q.a;
      const pts = fromMuzzle(TK.preview(shown, q.i, q.x, q.a, q.p, 400), q.i, q.x, q.a), C = COL(q.i), pp = .5 + .5 * Math.sin(now / 240 + q.i);
      c.save(); c.strokeStyle = C.main; c.globalAlpha = .45 + .3 * pp; c.lineWidth = 3; c.setLineDash([7, 9]); c.lineDashOffset = -now / 30;
      c.beginPath(); pts.forEach(([x, y], n) => n ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
      const t = V.T[q.i], ly = (t ? t.y : groundY(q.x)) - 128 + 4 * Math.sin(now / 200 + q.i * 2);
      c.globalAlpha = 1; c.font = `900 19px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fff';
      c.strokeText(' AI瞄準中', q.x, ly); c.fillStyle = C.main; c.fillText(' AI瞄準中', q.x, ly); c.restore();
    }
  }
  function drawShells(c) {
    for (const s of shells) {
      const tail=TankLooks.items[anim?.tail];
      if (s.trail && s.trail.length) {
        for (let i = 0; i < s.trail.length; i += tail?3:1) {
          const [x,y]=s.trail[i],k=i/s.trail.length; c.beginPath();
          if(tail){
            const r=1+k*4;
            c.fillStyle=`rgba(${tail.color.join(',')},${k*.82})`;
            c.moveTo(x-r,y);c.lineTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.closePath();
          } else {
            c.fillStyle=`rgba(255,255,255,${k*.55})`;c.arc(x,y,1+k*4,0,7);
          }
          c.fill();
        }
      }
      if (!s.live) {
        if(tail&&s.tailLast){
          const frames=s.tailFade=(s.tailFade||0)+1;
          if(frames<9)drawTrail(c,tail,s.tailLast,1-frames/9);
        }   // 砲彈停了：拖尾 6 影格（約 100 ms）內淡出
        if (s.fxLast && anim && anim.sk) { s.fxFade = (s.fxFade || 0) + 1; const ti = fxImg(anim.sk, 'trail'), [x, y, ang, back, many] = s.fxLast, m = FXM[anim.sk + '-trail'];
          if (ti && s.fxFade <= 6) fxDraw(c, ti, x - Math.cos(ang) * back, y - Math.sin(ang) * back, ang, TANK_WW * (many ? .5 : .75), m.ax, m.ay, (many ? .45 : .7) * (1 - s.fxFade / 6)); }
        continue;
      }
      const [X, Y] = shellXY(s);
      const w = anim && anim.m.w, bg = w === 's', r = bg ? 9 : (w === 't' || s.sub) ? 5 : 7;
      if (bg) { const gl = c.createRadialGradient(X, Y, 0, X, Y, 26); gl.addColorStop(0, 'rgba(255,200,80,.9)'); gl.addColorStop(1, 'rgba(255,120,0,0)'); c.fillStyle = gl; c.beginPath(); c.arc(X, Y, 26, 0, 7); c.fill(); }
      const bossW = anim && isBoss(anim.side);
      if (bossW && w === 'O') { const mi = img('boss-hell-meteor'); if (ok(mi)) { const L = 110; c.save(); c.translate(X, Y); c.rotate(Math.atan2(s.vy || 0, s.vx || 0) - Math.PI * .75); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 6; c.drawImage(mi, -L * .3, -L * .7, L, L); c.restore(); continue; } }
      if(bossW&&shown.boss==='yeti'&&['V','Y','R','Q'].includes(w)){
        const art=img(w==='V'?'xmas-boss-icicle':'xmas-boss-snowball-rain');
        if(ok(art)){const h=w==='V'?98:56,ww=h*art.naturalWidth/art.naturalHeight;c.drawImage(art,X-ww/2,Y-h*.9,ww,h);continue}
      }
      if (bossW && w === 'V') { if (s.t % 2 === 0) bolt(X + (Math.random() - .5) * 20, Y - 120, X, Y, 4); continue; }   // 落雷：一道一道往下的電光
      if (bossW && w === 'B' && ok(img('boss-hell-flame-ball'))) { const fb = img('boss-hell-flame-ball'), L = 66, h = L * fb.naturalHeight / fb.naturalWidth; c.save(); c.translate(X, Y); c.rotate(Math.atan2(s.vy || 0, s.vx || 1)); c.drawImage(fb, -L * .82, -h / 2, L, h); c.restore(); continue; }   // 火球圖：球心在圖的右邊 82%，轉到跟飛的方向一樣
      if (bossW && w === 'B') { const gl = c.createRadialGradient(X, Y, 0, X, Y, 22); gl.addColorStop(0, 'rgba(255,245,180,.95)'); gl.addColorStop(.45, 'rgba(255,140,20,.85)'); gl.addColorStop(1, 'rgba(220,38,38,0)'); c.fillStyle = gl; c.beginPath(); c.arc(X, Y, 22, 0, 7); c.fill(); if (Math.random() < .6) parts.push({ x: X, y: Y, vx: (Math.random() - .5), vy: -.5 - Math.random(), life: 18, max: 18, r: 4 + Math.random() * 5, c: 'fire' }); continue; }
      if (bossW && w === 'W') { const bi2 = img('boss-rock-boulder'), ri = ok(bi2) ? bi2 : img('boss-rock-shot'); if (ok(ri)) { const L = ok(bi2) ? 76 : 64; c.save(); c.translate(X, Y); c.rotate(s.t / 14); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 6; c.drawImage(ri, -L / 2, -L / 2, L, L); c.restore(); continue; } }
      if (bossW && w === 'F') { const mi = img('boss-hell-meteor'); if (ok(mi)) { const L = 124; c.save(); c.translate(X, Y); c.rotate(Math.atan2(s.vy || 0, s.vx || 0) - Math.PI * .75); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 6; c.drawImage(mi, -L * .3, -L * .7, L, L); c.restore(); continue; } }   // 隕石：圖的石頭在左下、火焰尾巴往右上，轉到跟飛的方向一樣
      const oi = bossW && shown.boss !== 'yeti' ? img('boss-' + shown.boss + '-shot') : w === 'h' ? img('ammo-heal') : null;
      if (oi && ok(oi)) { const L2 = bossW ? (w === 'Q' || w === 'X' || w === 'Y' ? 30 : 38) : 30; c.save(); c.translate(X, Y); if (bossW) c.rotate(s.t / 12); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 5; c.drawImage(oi, -L2 / 2, -L2 / 2, L2, L2); c.restore(); continue; }
      const ask = anim && anim.sk, sk = (!w || w === 'n') && !s.sub && anim ? ask : null, si = sk && (mounts[sk]||SHELL_SK.includes(sk)) ? img(shellName(sk)) : null;
      /* 傳說三款：每顆砲彈後面接一條主題拖尾（亮尖接彈尾，往後淡出）；多顆時縮小、變淡 */
      const trail=anim&&!bossW&&!host.reduced?.()&&relicAt(anim.side,1);
      const sprite=trail&&img('tank-relic'+trail+'-trail-v1');
      if(ok(sprite)){
        const angle=Math.atan2(s.vy||0,s.vx||1),back=ok(si)?SHELL_L/2-4:r-1;
        fxDraw(c,sprite,X-Math.cos(angle)*back,Y-Math.sin(angle)*back,angle,shells.length>1?86:126,.98,.5,.97);
      }else if(tail){
        const angle=Math.atan2(s.vy||0,s.vx||1),back=ok(si)?SHELL_L/2-3:r-1;
        const width=TANK_WW*tail.width*(shells.length>1?.66:1);
        s.tailLast=[X-Math.cos(angle)*back,Y-Math.sin(angle)*back,angle,width];
        drawTrail(c,tail,s.tailLast,1);
      }
      const ti = tail||ok(sprite) ? null : fxImg(ask, 'trail');
      if (ti) { const ang = Math.atan2(s.vy || 0, s.vx || 1), many = shells.length > 1, back = si && ok(si) ? SHELL_L / 2 - 4 : r, m = FXM[ask + '-trail'];
        fxDraw(c, ti, X - Math.cos(ang) * back, Y - Math.sin(ang) * back, ang, TANK_WW * (many ? .5 : .75), m.ax, m.ay, many ? .45 : .7); s.fxLast = [X, Y, ang, back, many]; }
      if (si && ok(si)) {
        const L = SHELL_L, h = L * si.naturalHeight / si.naturalWidth;
        c.save(); c.translate(X, Y); c.rotate(Math.atan2(s.vy || 0, s.vx || 1));
        c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 4; c.shadowOffsetY = 1;   // 淡淡的影子：亮的場地也看得清楚
        c.drawImage(si, -L / 2, -h / 2, L, h); c.restore();
        continue;
      }
      const col = { s: '#7c2d12', b: '#ea580c', c: '#d6336c', d: '#868e96', w: '#8b5a2b', p: '#7048e8' }[w] || '#1f2937';
      c.fillStyle = s.sub ? ['#f59f00', '#1c7ed6', '#2f9e44', '#e03131', '#7048e8'][s.k % 5] : col; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill();
      if (w === 'p') { c.strokeStyle = '#e5dbff'; c.lineWidth = 2; c.beginPath(); c.arc(X, Y, r + 4 + Math.sin(performance.now() / 80) * 2, 0, 7); c.stroke(); }
      if (s.drill > 0) dust(X, Y, 1);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(X - r * .35, Y - r * .35, r * .35, 0, 7); c.fill();
    }
  }
  function drawParts(c, dt) {
    for (const p of parts) {
      p.life -= dt; const k = Math.max(0, p.life / p.max);
      if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; if (p.c === 'fire') { p.vx *= .94; p.vy *= .94; } if (p.c === 'smoke') { p.r += .25 * dt; } if (p.c === 'dirt' && p.x >= 0 && p.x < W && p.y > groundY(p.x) && groundY(p.x) < H) { p.vy *= -.25; p.vx *= .5; p.y = groundY(p.x); } }
      if (p.c === 'flash') { const r = Math.max(.1, p.r * (1.2 - k * .6)); const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, `rgba(255,255,230,${k})`); gr.addColorStop(.4, `rgba(255,200,60,${k * .8})`); gr.addColorStop(1, 'rgba(255,120,0,0)'); c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); }
      else if (p.c === 'fire') { c.fillStyle = k > .6 ? `rgba(255,240,150,${k})` : k > .3 ? `rgba(255,150,40,${k})` : `rgba(120,60,30,${k})`; c.beginPath(); c.arc(p.x, p.y, p.r * (.4 + k * .6), 0, 7); c.fill(); }
      else if (p.c === 'dirt') { c.fillStyle = shown && shown.site === 'snow' ? `rgba(240,248,255,${Math.min(1, k * 2)})` : `rgba(110,70,35,${Math.min(1, k * 2)})`; c.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
      else if (p.c === 'rock') { p.a = (p.a || 0) + (p.va || 0) * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = Math.min(1, k * 2); c.fillStyle = '#8b8178'; c.strokeStyle = '#4a433d'; c.lineWidth = 2; c.beginPath(); c.moveTo(-p.r, -p.r * .6); c.lineTo(p.r * .4, -p.r); c.lineTo(p.r, p.r * .3); c.lineTo(-p.r * .2, p.r); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      else if (p.c === 'spark') { c.strokeStyle = `rgba(120,220,255,${k})`; c.lineWidth = 2.5; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); c.stroke(); }
      else if (p.c === 'jet') { const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, `rgba(220,245,255,${k})`); gr.addColorStop(.5, `rgba(80,180,255,${k * .8})`); gr.addColorStop(1, 'rgba(40,90,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
      else if (p.c === 'ember') { c.fillStyle = `rgba(${k > .5 ? 255 : 220},${k > .5 ? 120 : 60},${k > .5 ? 240 : 200},${k})`; c.beginPath(); c.arc(p.x, p.y, p.r * (.5 + k * .5), 0, 7); c.fill(); }
      else if (p.c === 'steam') { p.r += .3 * dt; c.fillStyle = `rgba(255,255,255,${k * .35})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
      else if (p.c === 'crack' && ok(img('boss-rock-crack'))) { const ci = img('boss-rock-crack'), age = 1 - k, N = p.pts.length, n = Math.min(N, Math.ceil(N * Math.min(1, age * 5))), sw = ci.naturalWidth / N, hh = 22; c.save(); c.globalAlpha = Math.min(1, k * 3);   // 裂痕圖：切成一段一段，沿著地面貼（從魔王那邊往左裂開）
        for (let q = 0; q < n; q++) { const [x] = p.pts[q], y = groundY(x); if (y > H) continue; c.drawImage(ci, ci.naturalWidth - (q + 1) * sw, 0, sw, ci.naturalHeight, x - 14, y + 2 - hh / 2, 15, hh); } c.restore(); }
      else if(p.c==='xmasIce'){const art=img('xmas-boss-icicle');if(ok(art)){c.save();c.globalAlpha=k;c.drawImage(art,p.x-25,p.y-126,50,126);c.restore()}}
      else if (p.c === 'boltI') { const bi = img('boss-thunder-bolt'), dx = p.x - p.x0, dy = p.y - p.y0, L = Math.hypot(dx, dy), w2 = L * bi.naturalWidth / bi.naturalHeight; c.save(); c.globalAlpha = Math.min(1, k * 2.5); c.translate(p.x0, p.y0); c.rotate(Math.atan2(dy, dx) - Math.PI / 2); c.drawImage(bi, -w2 / 2, 0, w2, L); c.restore(); }
      else if (p.c === 'crack') { const age = 1 - k, n = Math.min(p.pts.length, Math.ceil(p.pts.length * Math.min(1, age * 5))); c.save(); c.globalAlpha = Math.min(1, k * 3); c.lineJoin = 'round';
        for (const [w2, col] of [[9, 'rgba(255,120,20,.35)'], [4, '#2b1d12']]) { c.strokeStyle = col; c.lineWidth = w2; c.beginPath(); for (let q = 0; q < n; q++) { const [x, oy] = p.pts[q], y = groundY(x) + 6 + oy; q ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.restore(); }
      else if (p.c === 'bolt') { c.save(); c.lineJoin = 'round'; for (const [w, col] of [[14, `rgba(250,204,21,${k * .35})`], [6, `rgba(255,236,120,${k * .9})`], [2.5, `rgba(255,255,255,${k})`]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); p.pts.forEach(([x, y], q) => q ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } c.restore(); }
      else if (p.c === 'star') { c.fillStyle = `rgba(255,224,102,${k})`; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5, rr2 = q % 2 ? p.r * .45 : p.r; c.lineTo(p.x + rr2 * Math.cos(a), p.y + rr2 * Math.sin(a)); } c.fill(); }
      else { c.fillStyle = `rgba(110,110,120,${k * .45})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
    }
    parts = parts.filter(p => p.life > 0); if (parts.length > 600) parts.splice(0, parts.length - 600);
    drawFx(c, dt);   // 傳說特效畫在煙、火花上面，傷害數字下面
    for (const t of texts) {
      t.life -= dt; t.y += (t.vy || -.5) * dt; const k = Math.min(1, t.life / 25), pop = 1 + Math.max(0, (t.age = (t.age || 0) + dt) < 8 ? (8 - t.age) / 16 : 0);
      c.save(); c.globalAlpha = Math.max(0, k); c.font = `900 ${t.s * pop}px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#fff'; c.strokeText(t.t, t.x, t.y); c.fillStyle = t.c; c.fillText(t.t, t.x, t.y); c.restore();
    }
    texts = texts.filter(t => t.life > 0);
  }

  /* ───────── 上方的資訊列：每個人一張小卡（左邊一半、右邊一半），中間是風和倒數 ───────── */
  const CW = 262, CH = 64;
  function cardXY(i, n) { if (shown && shown.boss) { const cw = Math.min(CW, (W / 2 - 130) / n - 10); return { x: 12 + i * (cw + 10), w: cw }; }   // 一起打王：玩家的卡都在左邊，右邊是魔王的血條
    const Lh = Math.ceil(n / 2), cw = Math.min(CW, (W - 260) / n - 10); return { x: i < Lh ? 12 + i * (cw + 10) : W - 12 - cw - (n - 1 - i) * (cw + 10), w: cw }; }
  function drawHUD(c, dt) {
    const me = host.me(), n = V.T.length - (shown.boss ? 1 : 0), heart = img('tank-ui-health-v2');
    if (shown.boss) drawBossBar(c);
    for (let i = 0; i < n; i++) {
      const t = V.T[i], C = COL(i), { x, w: cw } = cardXY(i, n), y = 10, act = !shown.over && !anim && (shown.arena ? (shown.arenaPending || []).includes(i) : V.turn === i), gone = t.out, dead = t.dead || gone;
      c.save(); c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 8; c.fillStyle = dead ? 'rgba(235,235,235,.92)' : 'rgba(255,253,246,.95)'; rr(c, x, y, cw, CH, 18); c.fill(); c.restore();
      c.fillStyle = dead ? '#9ca3af' : C.main; rr(c, x, y, 10, CH, 5); c.fill();   // 隊伍色條
      if (act) { c.strokeStyle = C.main; c.lineWidth = 5; rr(c, x, y, cw, CH, 18); c.stroke(); }
      if (me === i) { c.fillStyle = C.main; rr(c, x + cw - 50, y - 6, 46, 20, 10); c.fill(); c.fillStyle = '#fff'; c.font = `900 14px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('我', x + cw - 27, y + 4); }
      c.save(); if (dead) c.globalAlpha = .5; drawTankPic(c, skinOf(i), x + 14, y + 6, 50, CH - 12); c.restore();   // 上方名牌：整台坦克（含砲管）
      c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = dead ? '#6b7280' : '#1f2937'; c.font = `900 21px ${FONT}`;
      let name = nm(i); if (name.length > 7) name = name.slice(0, 7) + '…'; c.fillText(name, x + 68, y + 20);
      const hb = cw - 84 - 18, hx = x + 68 + 18;
      if (gone) { c.fillStyle = '#6b7280'; c.font = `900 18px ${FONT}`; c.fillText('離開了', x + 68, y + 46); }
      else {
        if (ok(heart)) c.drawImage(heart, x + 66, y + 37, 18, 18);
        c.fillStyle = '#e5e7eb'; rr(c, hx, y + 38, hb, 16, 8); c.fill();
        const v = Math.max(0, t.hp); c.fillStyle = v > 50 ? '#22c55e' : v > 25 ? '#f59e0b' : '#ef4444'; if (v > 0) { rr(c, hx, y + 38, Math.max(10, hb * v / 100), 16, 8); c.fill(); }
        c.fillStyle = '#111'; c.font = `900 14px ${FONT}`; c.textAlign = 'center'; c.fillText(v > 0 ? v + ' / ' + (t.max || 100) : 'KO', hx + hb / 2, y + 47);
      }
      c.textBaseline = 'alphabetic';
    }
    /* 風（圖示朝風吹的方向，數字是大小） */
    const wd = V.wind, cx = W / 2, cy = 10; c.save(); c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 8; c.fillStyle = 'rgba(255,253,246,.95)'; rr(c, cx - 110, cy, 220, CH, 18); c.fill(); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#475569'; c.font = `900 18px ${FONT}`; c.fillText('風', cx - 84, cy + 20);
    c.font = `900 13px ${FONT}`; c.fillStyle = '#64748b'; c.fillText(shown.boss ? `${Math.min(shown.bt + 1, shown.per)}/${shown.per} 輪` : shown.arena ? `第 ${Math.min(shown.arenaRound + 1, shown.per)}/${shown.per} 回合` : `剩 ${Math.max(0, shown.maxT - shown.a)} 發`, cx - 84, cy + 47);
    c.fillStyle = '#e2e8f0'; c.fillRect(cx - 58, cy + 10, 2, 44);
    const n2 = Math.abs(wd), wi = img(wd < 0 ? 'tank-ui-wind-left-v2' : 'tank-ui-wind-right-v2');
    if (!n2) { c.fillStyle = '#64748b'; c.font = `900 26px ${FONT}`; c.fillText('無風', cx + 22, cy + 34); }
    else {
      if (ok(wi)) c.drawImage(wi, cx - 46, cy + 8, 72, 48);
      c.font = `900 32px 'Avenir Next',Arial,sans-serif`; c.fillStyle = n2 >= 6 ? '#dc2626' : n2 >= 3 ? '#d97706' : '#0f172a'; c.fillText(n2, cx + 70, cy + 35);
    }
    c.textBaseline = 'alphabetic';
    /* 場地名稱 */
    c.font = `900 15px ${FONT}`; c.fillStyle = 'rgba(255,255,255,.9)'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.25)'; const sn = TK.SITES[shown.festive?'festive':shown.site].n; c.strokeText(sn, cx, cy + CH + 66); c.fillText(sn, cx, cy + CH + 66);
    /* 倒數：在風的下面 */
    if (!shown.over && !anim && !lot) {
      const leftMs = turnLeftMs(), tx = cx, ty = cy + CH + 30;
      if (leftMs == null) {   // 正式房尚未校時/待補正：顯示正在同步，不提前倒數判逾時
        c.fillStyle = 'rgba(255,253,246,.95)'; rr(c, tx - 52, ty - 17, 104, 34, 17); c.fill();
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 3; rr(c, tx - 52, ty - 17, 104, 34, 17); c.stroke();
        c.fillStyle = '#7a5a32'; c.font = `900 17px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('正在同步', tx, ty + 1); c.textBaseline = 'alphabetic';
      } else {
        const left = Math.max(0, leftMs / 1000);
        c.fillStyle = 'rgba(255,253,246,.95)'; c.beginPath(); c.arc(tx, ty, 26, 0, 7); c.fill();
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 6; c.beginPath(); c.arc(tx, ty, 20, 0, 7); c.stroke();
        c.strokeStyle = left <= 8 ? '#ef4444' : COL(V.turn).main; c.beginPath(); c.arc(tx, ty, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left / (turnMs() / 1000)); c.stroke();
        c.fillStyle = left <= 8 ? '#ef4444' : '#0f172a'; c.font = `900 18px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Math.ceil(left), tx, ty + 1); c.textBaseline = 'alphabetic';
      }
    }
    drawLot(c, dt);
    if (banner && banner.life > 0) {
      banner.life--; const k = Math.min(1, banner.life / 20), age = 90 - banner.life, sc = age < 10 ? .6 + age * .04 : 1;
      c.save(); c.globalAlpha = k; c.translate(W / 2, H / 2 - 100); c.scale(sc, sc); c.font = `900 52px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 11; c.strokeStyle = '#fff'; c.strokeText(banner.t, 0, 0, W - 80); c.fillStyle = banner.c; c.fillText(banner.t, 0, 0, W - 80); c.restore();
    }
    /* 撿到補給箱：大大的提示 */
    if (big && big.life > 0) {
      big.life--; const k = Math.min(1, big.life / 20), age = 170 - big.life, sc = age < 12 ? .5 + age * .042 : 1;
      c.save(); c.globalAlpha = k; c.translate(W / 2, H / 2 + 10); c.scale(sc, sc);
      c.fillStyle = 'rgba(255,253,246,.96)'; c.strokeStyle = big.c; c.lineWidth = 6; rr(c, -360, -70, 720, 140, 30); c.fill(); c.stroke();
      const ic = big.w && IMGC['__w' + big.w]; if (ic && ok(ic)) c.drawImage(ic, -340, -50, 100, 100);
      c.textAlign = 'left'; c.fillStyle = '#1f2937'; c.font = `900 38px ${FONT}`; c.fillText(big.t, -225, -6); c.fillStyle = '#9a7a52'; c.font = `900 24px ${FONT}`; c.fillText(big.s, -225, 34);
      c.restore();
    }
  }
  const turnMs = () => shown && shown.arena ? 50000 : TURN_MS;   // 競技場 50 秒（與逾時補跳過一致）；其他 30 秒
  /* 魔王技能預告 UI（常駐小條）：只讀 shown.pend/mark/burn/shield（規則層已決定的預告），不預測洗牌招式順序、不改規則 */
  function drawBossNext(c, x, y, w) {
    if (!shown.boss || shown.over) return;
    const nx = TK.bossNext ? TK.bossNext(shown) : null, phase = TK.bossPhase ? TK.bossPhase(shown) : 1;
    const danger = shown.pend || shown.mark;
    const bg = danger ? 'rgba(159,18,57,.94)' : phase === 3 ? 'rgba(120,20,60,.94)' : phase === 2 ? 'rgba(150,40,20,.92)' : 'rgba(43,22,72,.88)';
    let tx = nx ? `${danger ? '' : ''} 魔王下一招：${nx.name}｜對策：${nx.tip}` : ' 魔王下一招未預告：注意風向，看到警告區就開走';
    if (shown.burn && shown.burn.length && !danger) tx += '｜ 地面在燒快開走';
    else if (shown.shield && !danger) tx += '｜ 護盾中傷害減半';
    if (shown.combo >= 2) tx += `｜ 連擊 ×${shown.combo}`;
    c.save(); c.fillStyle = bg; rr(c, x, y, w, 40, 20); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; rr(c, x, y, w, 40, 20); c.stroke();
    c.fillStyle = '#fff'; c.font = `900 16.5px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(tx, x + w / 2, y + 21, w - 18); c.restore(); c.textBaseline = 'alphabetic';
  }
  /* 成就徽章（輕量 localStorage，新 key，不動既有存檔 key）：只在自己（me>=0）的對局結束時判定一次 */
  const BADGE_KEY = 'trial306_badges_'+(window.parent?.__learn601?.seat?.()??'guest');
  const BADGES = [['first-win',' 初勝'],['win-3',' 三勝王'],['win-10',' 十勝傳說'],['sharpshooter',' 神射手'],['boss-slayer',' 屠龍者'],['survivor',' 殘血逆轉'],['healer',' 補血天使']];
  let badgeDoneKey = '';
  function badgeToast(list) {
    try {
      const title=document.getElementById('ovT');if(!title||!list.length)return;
      let el=title.parentElement.querySelector('.vaultNote');
      if(!el){el=document.createElement('div');el.className='vaultNote';title.after(el)}
      el.textContent = '新徽章：' + list.join('、'); el.style.display = '';
      clearTimeout(badgeToast.t); badgeToast.t = setTimeout(() => { el.style.display = 'none'; }, 4200);
    } catch (e) { }
  }
  function checkBadges() {
    try {
      if (!shown || !shown.over || anim || queue.length) return;
      const me = host.me(); if (me < 0 || !shown.T[me]) return;
      const gk = key + '#' + shownN; if (badgeDoneKey === gk) return; badgeDoneKey = gk;
      let st = {}; try { st = JSON.parse(localStorage.getItem(BADGE_KEY)) || {}; } catch (e) { }
      if (st.last === gk + ':' + me) return; st.last = gk + ':' + me;   // 重新整理同一局不重複計勝
      st.wins = st.wins || 0; st.bossWins = st.bossWins || 0; st.got = st.got || {};
      const won = TK.result(shown.winner, me) === 1, t = shown.T[me], got = [];
      if (won && !shown.boss) st.wins++;
      if (won && shown.boss) st.bossWins++;
      const earn = id => { if (!st.got[id]) { st.got[id] = Date.now(); got.push((BADGES.find(b => b[0] === id) || [])[1] || id); } };
      if (st.wins >= 1) earn('first-win'); if (st.wins >= 3) earn('win-3'); if (st.wins >= 10) earn('win-10');
      if (t.st && t.st.shots >= 4 && t.st.hits / t.st.shots >= .5) earn('sharpshooter');
      if (st.bossWins >= 1) earn('boss-slayer');
      if (won && !shown.boss && t.hp > 0 && t.hp <= 10) earn('survivor');
      if (t.st && t.st.heal >= 26) earn('healer');
      try { localStorage.setItem(BADGE_KEY, JSON.stringify(st)); } catch (e) { }
      if (got.length) badgeToast(got);
    } catch (e) { }
  }
  /* 隨機事件（僅視覺）：由 seed+步數決定（各端一致），不改風/傷害/棋譜/重播；雙倍只是星光效果，不發獎 */
  let evtKey = '';
  function visualEvent() {
    if (!shown || shown.over || anim || queue.length || shownN < 2) return;
    const gk = key + '#' + shownN; if (evtKey === gk) return; evtKey = gk;
    const h = ((shown.seed | 0) ^ Math.imul(shownN, 2654435761)) >>> 0;
    if (h % 4 !== 0) return;
    const kind = ['meteor', 'wind', 'double'][Math.floor(h / 4) % 3];
    if (kind === 'meteor') { banner = { t: ' 隕石雨（畫面效果）', c: '#7c3aed', life: 90 }; for (let i = 0; i < 26; i++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * 160, vx: -3 - Math.random() * 3, vy: 5 + Math.random() * 4, life: 70, max: 70, r: 3 + Math.random() * 4, c: 'fire' }); }
    else if (kind === 'wind') { const dir = V.wind < 0 ? -1 : 1; banner = { t: ' 強風特效（不影響彈道）', c: '#0369a1', life: 90 }; for (let i = 0; i < 40; i++) parts.push({ x: Math.random() * W, y: 60 + Math.random() * 380, vx: dir * (6 + Math.random() * 6), vy: (Math.random() - .5), life: 45, max: 45, r: 3, c: 'spark' }); }
    else { banner = { t: ' 雙倍星光（畫面效果）', c: '#d97706', life: 90 }; for (let i = 0; i < 36; i++) parts.push({ x: Math.random() * W, y: 80 + Math.random() * 420, vx: (Math.random() - .5), vy: -.6 - Math.random(), life: 70, max: 70, r: 6 + Math.random() * 6, c: 'star' }); }
  }
  /* 魔王的血條：右上角一大條 */
  function drawBossBar(c) {
    const i = shown.bi, t = V.T[i], x = W / 2 + 122, w = W - 12 - x, y = 10, im = img(shown.boss==='yeti'?'xmas-boss-yeti-idle':'boss-' + shown.boss), mx = t.max || 1, v = Math.max(0, t.hp);
    t.hpShow = t.hpShow == null ? v : lerp(t.hpShow, v, .08);
    c.save(); c.shadowColor = 'rgba(0,0,0,.2)'; c.shadowBlur = 8; c.fillStyle = 'rgba(43,22,72,.92)'; rr(c, x, y, w, CH, 18); c.fill(); c.restore();
    if (V.turn === i && !shown.over && !anim) { c.strokeStyle = '#c4b5fd'; c.lineWidth = 4; rr(c, x, y, w, CH, 18); c.stroke(); }
    if (ok(im)) c.drawImage(im, x + 4, y - 8, 76, 76);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 21px ${FONT}`; c.fillText(nm(i) + (shown.shield ? '（護盾中）' : v > 0 && v <= mx / 4 ? '（最終型態）' : v <= mx / 2 && v > 0 ? '（狂暴）' : ''), x + 84, y + 19);
    const hx = x + 84, hb = w - 84 - 14, hy = y + 36;
    c.fillStyle = 'rgba(255,255,255,.18)'; rr(c, hx, hy, hb, 18, 9); c.fill();
    c.fillStyle = '#fca5a5'; rr(c, hx, hy, Math.max(0, hb * t.hpShow / mx), 18, 9); c.fill();
    if (v > 0) { const gr = c.createLinearGradient(hx, 0, hx + hb, 0); gr.addColorStop(0, '#a855f7'); gr.addColorStop(1, '#ec4899'); c.fillStyle = gr; rr(c, hx, hy, Math.max(12, hb * v / mx), 18, 9); c.fill(); }
    for (const f of [.5, .25]) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(hx + hb * f - 1.5, hy - 3, 3, 24); }
    c.fillStyle = '#fff'; c.font = `900 14px ${FONT}`; c.textAlign = 'center'; c.fillText(v > 0 ? `${v} / ${mx}` : '打倒了！', hx + hb / 2, hy + 10);
    c.textBaseline = 'alphabetic';
    drawBossNext(c, x, y + CH + 8, w);
  }

  /* ───────── 主迴圈 ───────── */
  function loop(now) { if (!running) return; raf = requestAnimationFrame(loop); frame(now); }
  function frame(now) {
    if (!shown || !V.g) return;
    let dt = Math.max(0, Math.min(3, (now - tPrev) / (1000 / 60))); tPrev = Math.max(tPrev, now);
    if (anim) { let steps = Math.round(dt) || 1; while (steps-- > 0 && anim) stepAnim(); }
    for (const t of V.T) { if (Math.abs(t.x - t.tx) > .5 && !(anim && anim.ph === 'drive')) t.x = lerp(t.x, t.tx, .12); const gy = groundY(t.x); if (t.y < gy) t.y = Math.min(gy, t.y + 4 * dt); else t.y = gy; }
    if (!anim && !shown.over) {
      const s = actor();
      if (host.canAct()) { V.T[s].x = V.T[s].tx = drive.x; V.T[s].a = lerp(V.T[s].a, aim[s].a, .35); }
      else if (live && live.s === s) { V.T[s].x = V.T[s].tx = lerp(V.T[s].x, live.x, .2); V.T[s].a = lerp(V.T[s].a, live.a, .25); }
      timer();
    }
    visualEvent(); checkBadges();
    const c = ctx; c.setTransform(K, 0, 0, K, 0, 0);
    let sx = 0, sy = 0; if (shake > .3) { sx = (Math.random() - .5) * shake; sy = (Math.random() - .5) * shake; shake *= .9; } else shake = 0;
    drawBG(c); c.setTransform(K, 0, 0, K, sx * K, sy * K);
    drawClouds(c, dt); drawTerrain(c, now); drawCrates(c, now, dt); drawWalls(c); drawMark(c, now); drawPend(c, now);
    drawAim(c); drawAiAim(c, now);
    for (let i = 0; i < V.T.length; i++) drawTank(c, i, now);
    drawShells(c); drawParts(c, dt);
    c.setTransform(K, 0, 0, K, 0, 0); drawSky(c); drawHUD(c, dt);
    if (hold) holdTick(now);
  }
  function timer() {
    const left = turnLeftMs(); if (left == null) return;   // 正在同步：不以裝置時鐘判本人逾時（與畫布/代補同源）
    if (host.canAct() && !pendingFire) {
      const sec = Math.ceil(left / 1000); if (sec <= 5 && sec > 0 && sec !== timer.last) { timer.last = sec; snd.tick(); }
      if (left <= 0 && timeoutSent !== turnKey) { timeoutSent = turnKey; pendingFire = true; paintCtl(); if (shown.arena && host.arenaLock) host.arenaLock({ x: drive.x, a: aim[actor()].a, p: aim[actor()].p, w: aim[actor()].w, pass: true }); else host.send(TK.pass(shown, shown.turn, drive.x)); }
    }
  }

  /* ───────── 操作 ───────── */
  const UI = n => `<img class="tki" src="img/game/tank-ui-${n}-v2.webp" alt="" draggable="false">`;
  function buildCtl() {
    ctl.innerHTML = `
      <div class="pdw" id="pdW"></div>
      <div class="pdk pda"><label>${UI('angle')}角度</label><button data-k="a-" aria-label="砲管放低">▼</button><input class="pdslider" id="pdAS" type="range" min="0" max="90" step="1" value="45" aria-label="角度滑桿"><b id="pdA">45°</b><button data-k="a+" aria-label="砲管抬高">▲</button><button class="flip" data-k="flip" aria-label="轉向">⇄</button></div>
      <div class="pdk"><label>${UI('power')}力道</label><button data-k="p-" aria-label="力道變小">−</button><input class="pdslider" id="pdPS" type="range" min="10" max="100" step="1" value="60" aria-label="力道滑桿"><div class="pdbar" id="pdPB"><i></i><b id="pdP">60</b></div><button data-k="p+" aria-label="力道變大">＋</button></div>
      <div class="pdk"><label>${UI('fuel')}移動</label><button data-k="x-" class="mv" aria-label="往左開">${UI('move-left')}</button><div class="pdbar fuel" id="pdFB"><i></i><b id="pdF"></b></div><button data-k="x+" class="mv" aria-label="往右開">${UI('move-right')}</button></div>
      <button id="pdFire">${UI('fire')}<span>發射</span></button>
      <div id="pdWait"></div>`;
    ctl.querySelectorAll('[data-k]').forEach(b => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (!myInput()) return; try { b.setPointerCapture(e.pointerId); } catch (x) { } act(b.dataset.k); if (b.dataset.k !== 'flip') hold = { k: b.dataset.k, at: performance.now() + 320, b }; });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, stopHold));
    });
    ctl.querySelector('#pdFire').addEventListener('pointerdown', e => { e.preventDefault(); fireNow(); });
    const pb = ctl.querySelector('#pdPB'); const setP = e => { if (!myInput()) return; const r = pb.getBoundingClientRect(); aim[actor()].p = clamp(Math.round((e.clientX - r.left) / r.width * 100), 10, 100); sendLive(); paintCtl(); };
    pb.addEventListener('pointerdown', e => { e.preventDefault(); try { pb.setPointerCapture(e.pointerId); } catch (x) { } setP(e); pb.onpointermove = setP; });
    pb.addEventListener('pointerup', () => pb.onpointermove = null);
    /* 角度/力道拖曳滑桿（保留 +/- 與力道條拖曳）：角度滑桿是仰角 0–90，保留目前朝向 f */
    const aS = ctl.querySelector('#pdAS'), pS = ctl.querySelector('#pdPS');
    if (aS) aS.addEventListener('input', () => { if (!myInput()) return; const A = aim[actor()], el = clamp(+aS.value || 0, 0, 90), f = A.a < 90 ? 1 : A.a > 90 ? -1 : (A.f || 1); A.a = f > 0 ? el : 180 - el; if (A.a !== 90) A.f = f; sendLive(); paintCtl(); });
    if (pS) pS.addEventListener('input', () => { if (!myInput()) return; aim[actor()].p = clamp(+pS.value || 10, 10, 100); sendLive(); paintCtl(); });
  }
  /* 砲彈按鈕：這一局有的才放（舊房間只有當時的 3～4 種），4×2 格子 */
  function buildWeapons() {
    const box = ctl.querySelector('#pdW');
    if (shown.arena) {   // 抽 3 選 1 卡牌（原武器圖＋稀有度邊框＋冷卻/彈藥）
      const s = actor(), dr = TK.arenaDraft(shown, s), dk = 'arena' + shown.arenaRound + ':' + s + ':' + dr.map(d => d.w).join('');
      if (box.dataset.k === dk) return; box.dataset.k = dk;
      box.style.gridTemplateColumns = `repeat(${Math.max(1, dr.length)},minmax(0,1fr))`;
      box.innerHTML = dr.map(d => `<button data-w="${d.w}" class="r-${d.rarity}"><img src="${wIcon(d.w)}" alt=""><b>${WSHOW[d.w]}</b><small>${d.rarityN}${d.cd ? '・冷卻' + d.cd : ''}</small><em></em></button>`).join('');
    } else {
    const list = TK.weapons(shown); if (box.dataset.k === list.join('')) return; box.dataset.k = list.join('');
    box.style.gridTemplateColumns = `repeat(${list.length > 6 ? 4 : list.length > 4 ? 3 : list.length},minmax(0,1fr))`;
    box.innerHTML = list.map(k => `<button data-w="${k}"><img src="${wIcon(k)}" alt=""><b>${WSHOW[k]}</b><em></em></button>`).join('');
    }
    const list = shown.arena ? TK.arenaDraft(shown, actor()).map(d => d.w) : TK.weapons(shown);
    box.style.setProperty('--guns', list.length);
    list.forEach(k => { const im = new Image(); im.src = wIcon(k); IMGC['__w' + k] = im; });
    box.querySelectorAll('[data-w]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); if (!myInput()) return; const s = actor(); if (TK.left(shown, s, b.dataset.w) + (shown.boss && b.dataset.w !== 'n' ? (upg().ammo || 0) : 0) <= 0) return; aim[s].w = b.dataset.w; snd.click(); paintCtl(); }));
  }
  function stopHold() { hold = null; }
  function holdTick(now) { if (!hold) return; if (!myInput()) return stopHold(); if (now >= hold.at) { act(hold.k, true); hold.at = now + (hold.k[0] === 'x' ? 16 : 55); } }
  const myInput = () => !!shown && !shown.over && !anim && !lot && !queue.length && !pendingFire && host.canAct();
  function act(k, rep) {
    const s = actor(), A = aim[s];
    if (k === 'a+') { if (A.a < 90) A.a++; else if (A.a > 90) A.a--; if (!rep) snd.click(); }
    else if (k === 'a-') { const f = A.a < 90 ? 1 : A.a > 90 ? -1 : (A.f || 1); A.a = clamp(A.a + (f > 0 ? -1 : 1), 0, 180); if (!rep) snd.click(); }
    else if (k === 'flip') { A.a = 180 - A.a; A.f = -(A.f || 1); snd.click(); }
    else if (k === 'p+' || k === 'p-') { A.p = clamp(A.p + (k === 'p+' ? 1 : -1), 10, 100); if (!rep) snd.click(); }
    else if (k === 'x+' || k === 'x-') {
      const d = k === 'x+' ? 2 : -2;
      for (let i = 0; i < (rep ? 1 : 3); i++) {
        const to = drive.x + d, cost = TK.driveCost(shown, drive.x, to);
        if (drive.fuel < cost || drive.fuel < FUEL_MIN) { if (!rep) texts.push({ x: drive.x, y: groundY(drive.x) - 110, t: '沒油了', c: '#64748b', life: 40, s: 24 }); break; }
        if (!TK.canDrive(shown, s, drive.x, to)) { if (!rep) texts.push({ x: drive.x, y: groundY(drive.x) - 110, t: '開不過去', c: '#64748b', life: 40, s: 24 }); break; }
        drive.x = to; drive.fuel -= cost;
      }
      if (Math.random() < .3) snd.drive();
    }
    if (A.a !== 90) A.f = A.a < 90 ? 1 : -1;
    sendLive(); paintCtl();
  }
  function sendLive() { if (shown && shown.arena) return; const now = performance.now();   // 秘密出招不送瞄準
    if (now - liveT < 140) { clearTimeout(sendLive.t); sendLive.t = setTimeout(sendLive, 150); return; } liveT = now; if (!host.solo() && shown) host.live({ s: shown.turn, n: shownN, x: Math.round(drive.x), a: aim[shown.turn].a }); }
  function fireNow() {
    if (!myInput()) return; const s = actor(), A = aim[s];
    if (shown.arena && host.arenaLock) { pendingFire = true; paintCtl(); host.arenaLock({ x: Math.round(drive.x), a: A.a, p: A.p, w: A.w }); return; }   // 鎖定秘密出招，等全員鎖定同時結算
    const f = TK.fire(shown, drive.x, A.a, A.p, A.w, shown.boss ? upgOpt() : undefined); pendingFire = true; paintCtl(); host.send(f.tok);
  }
  function bindInput() {
    let drag = false;
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const aimAt = e => { const s = actor(), [x, y] = pt(e), cx = drive.x, cy = groundY(drive.x) - 20; let a = Math.atan2(-(y - cy), x - cx) * 180 / Math.PI; if (a < -90) a = 180; else if (a < 0) a = 0; aim[s].a = Math.round(clamp(a, 0, 180)); if (aim[s].a !== 90) aim[s].f = aim[s].a < 90 ? 1 : -1; aim[s].p = Math.round(clamp(Math.hypot(x - cx, y - cy) / 3, 10, 100)); sendLive(); paintCtl(); };
    cv.addEventListener('pointerdown', e => { ac(); if (!myInput()) return; e.preventDefault(); drag = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } aimAt(e); });
    cv.addEventListener('pointermove', e => { if (drag && myInput()) aimAt(e); });
    ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => drag = false));
    addEventListener('keydown', e => {
      if (!running || !myInput()) return; const m = { ArrowUp: 'a+', ArrowDown: 'a-', ArrowRight: 'p+', ArrowLeft: 'p-', KeyD: 'x+', KeyA: 'x-', KeyQ: 'flip', KeyF: 'flip' }[e.code];
      if (m) { e.preventDefault(); act(m, e.repeat); } else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); fireNow(); }
      else if (e.key >= '1' && e.key <= '8') { const list = shown.arena ? TK.arenaDraft(shown, actor()).map(d => d.w) : TK.weapons(shown), w = list[+e.key - 1]; if (w && TK.left(shown, actor(), w) > 0) { aim[actor()].w = w; paintCtl(); } }
    });
  }
  function paintCtl() {
    if (!ctl || !shown || !aim.length) return;
    buildWeapons();
    const s = actor(), A = aim[s], on = myInput(), me = host.me();
    ctl.classList.toggle('off', !on); ctl.style.setProperty('--fc', COL(s).main); ctl.style.setProperty('--fd', COL(s).dark);
    ctl.querySelectorAll('[data-w]').forEach(b => { const w = b.dataset.w, n0 = TK.left(shown, s, w), n = n0 === Infinity ? Infinity : n0 + (shown.boss && w !== 'n' ? (upg().ammo || 0) : 0), bonus = (shown.T[s].bonus[w] || 0) + (shown.boss && w !== 'n' ? (upg().ammo || 0) : 0); b.classList.toggle('on', A.w === w); b.classList.toggle('bonus', bonus > 0); b.disabled = !on || n <= 0; b.querySelector('em').textContent = n === Infinity ? '∞' : '×' + Math.max(0, n); });
    ctl.querySelector('#pdA').textContent = angTxt(A.a);
    ctl.querySelector('#pdP').textContent = A.p; ctl.querySelector('#pdPB i').style.width = A.p + '%';
    const aS = ctl.querySelector('#pdAS'), pS = ctl.querySelector('#pdPS');
    if (aS) aS.value = Math.min(90, A.a <= 90 ? A.a : 180 - A.a);
    if (pS) pS.value = A.p;
    [aS, pS].forEach(x => { if (x) x.disabled = !on; });
    let fuel = drive.i === s ? drive.fuel : fuelMax();
    /* 剩下的油不夠往左或往右開一步（例如上坡）就算 0%，不要顯示 1% 卻開不動 */
    if (drive.i === s && fuel < TK.FUEL) {   // 只看開得過去的方向（另一邊可能是懸崖、場地邊緣或別台坦克）
      const x = drive.x, cs = [x - 2, x + 2].filter(to => TK.canDrive(shown, s, x, to)).map(to => TK.driveCost(shown, x, to));
      if ((cs.length && fuel < Math.min(...cs)) || fuel < FUEL_MIN) fuel = 0; }
    const pc = fuel <= 0 ? 0 : Math.max(1, Math.round(fuel / fuelMax() * 100));
    ctl.querySelector('#pdFB i').style.width = pc + '%'; ctl.querySelector('#pdF').textContent = pc + '%';
    ctl.querySelectorAll('[data-k],#pdFire').forEach(b => b.disabled = !on);
    const fb = ctl.querySelector('#pdFire span'); if (fb) fb.textContent = shown.arena ? (arenaLocked() ? '已鎖定' : '鎖定出招') : '發射';
    const w = ctl.querySelector('#pdWait');
    w.textContent = shown.over ? '' : anim || queue.length ? (shown.arena ? '同時結算中…' : '砲擊中…') : shown.arena && arenaLocked() ? ' 已鎖定，等其他人秘密出招…' : pendingFire ? '發射！' : on ? '' : host.solo() ? '' :
      isBoss(s) ? `${nm(s)}準備攻擊…` : me < 0 ? ` 觀戰中：${nm(s)} 瞄準中…` : !TK.alive(shown, me) ? ` 你被打倒了，看看誰會贏！（${nm(s)} 瞄準中）` : ` ${nm(s)} 瞄準中…`;
    ctl.classList.toggle('waiting', !on && !!w.textContent);
  }
  function unlock() { pendingFire = false; timeoutSent = ''; paintCtl(); }
  /* 結算用：每個人的命中率、最遠的一砲、最痛的一擊 */
  function statsHTML(S, names) {
    if (!S || !S.T) return '';
    const escN=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const n = (names || []).map(escN);
    if (S.boss) {   // 改版結算：MVP＋傷害統計（總分＝打魔王＋補血＋弱點命中×10；由棋譜重播統計，各端一致）
      const pl = S.T.map((t, i) => i).filter(i => i !== S.bi);
      const score = i => { const st = S.T[i].st; return st.dmg + st.heal + (st.weak || 0) * 10; };
      const dm = Math.max(0, ...pl.map(i => S.T[i].st.dmg)), hl = Math.max(0, ...pl.map(i => S.T[i].st.heal)), wk = Math.max(0, ...pl.map(i => S.T[i].st.weak || 0));
      const sorted = pl.slice().sort((a, b) => score(b) - score(a) || S.T[b].st.dmg - S.T[a].st.dmg);
      const mvp = sorted[0], total = pl.reduce((s2, i) => s2 + S.T[i].st.dmg, 0);
      const escN=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const row = i => { const st = S.T[i].st, isM = i === mvp && score(i) > 0;
        return `<tr${isM ? ' style="background:#fff3bf"' : ''}><td><i style="background:${TEAMC.ffa[i].main}"></i>${isM ? ' ' : ''}${n[i] || '玩家' + (i + 1)}${isM ? '<small>MVP</small>' : ''}</td><td>${st.dmg}${dm && st.dmg === dm ? '<small>傷害王</small>' : ''}</td><td>${st.weak || 0}${wk && (st.weak || 0) === wk ? '<small>弱點王</small>' : ''}</td><td>${st.heal ? '+' + st.heal : '—'}${hl && st.heal === hl ? '<small>補血王</small>' : ''}</td><td>${st.shots ? Math.round(st.hits / st.shots * 100) + '%' : '—'}<small>${st.hits}/${st.shots}</small></td><td>${st.taken || 0}</td><td>${score(i)}</td></tr>`; };
      const mvpLine = mvp != null && score(mvp) > 0 ? `<div style="font-weight:900;color:#b45309;font-size:1.05rem;margin:.2rem 0"> 本場 MVP：${n[mvp] || '玩家' + (mvp + 1)}（${score(mvp)} 分）　全隊共打魔王 ${total} 點傷害</div>` : '';
      const fr = TK.bossFragments ? TK.bossFragments(S) : null, frLine = fr ? `<div style="font-weight:900;color:#7c3aed;margin:.2rem 0"> ${fr.name} +${fr.shards}（打掉 ${fr.dealtPct}% 血・弱點 ${fr.weak} 次・最高連擊 ×${fr.comboBest}）</div>` : '';
      return `${mvpLine}${frLine}<table class="tkst bossScores"><tr><th></th><th>打魔王</th><th>弱點命中</th><th>補血</th><th>命中率</th><th>承受傷害</th><th>總分</th></tr>${sorted.map(row).join('')}</table><div style="font-size:.78rem;color:#b89a6a;font-weight:800;margin-top:.25rem">總分＝打魔王＋補血＋弱點命中×10</div>`;
    }
    const row = (t, i) => { const st = t.st; return `<tr><td><i style="background:${(TEAMC[S.mode === 'team' ? 'team' : 'ffa'][i] || TEAMC.ffa[0]).main}"></i>${n[i] || '玩家' + (i + 1)}</td><td>${st.shots ? Math.round(st.hits / st.shots * 100) + '%' : '—'}<small>${st.hits}/${st.shots}</small></td><td>${st.far ? Math.round(st.far / 10) + ' 公尺' : '—'}</td><td>${st.best ? '-' + st.best : '—'}</td></tr>`; };
    return `<table class="tkst"><tr><th></th><th>命中率</th><th>最遠一砲</th><th>最痛一擊</th></tr>${S.T.map(row).join('')}</table>`;
  }
  function winDecoration(title, bridge, result, player, won, reason, looks = [], names = [], roundKey = '') {
    const winner=result?.over&&!result.draw&&!result.boss?result.T.findIndex((t,i)=>!t.out&&TK.result(result.winner,i)===1):-1;
    TrialVault.victory(title,winner>=0,winner===player?TrialVault.key(2):TrialVault.remote(looks[winner],2),winner===player?null:names[winner]||"勝方");
    const winners=[];
    if(result?.over&&!result.boss&&!result.draw){
      for(let i=0;i<result.n;i++){
        if(TK.result(result.winner,i)!==1||result.T[i].out)continue;
        const legacy=i===player&&won&&bridge?.tankEffects?.().victory==='fx-lastfirework'?'fx-lastfirework':'';
        const id=readLook(looks[i],'victory')||legacy;
        if(id)winners.push([id,names[i]||'玩家 '+(i+1)]);
      }
    }
    let group=title.nextElementSibling;
    if(winners.length&&!group?.classList.contains('tk-victory-list')){
      group=document.createElement('div');group.className='tk-victory-list';title.after(group);
    }
    if(group?.classList.contains('tk-victory-list')){
      group.hidden=!winners.length;
      const signature=JSON.stringify([roundKey,winners]);
      if(group.dataset.looks!==signature){
        const moving=!bridge?.gameReducedMotion?.()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
        group.replaceChildren(...winners.map(([id,name])=>TankLooks.makeVictory(id,name,moving)));
        group.dataset.looks=signature;
      }
    }
    const tank = result?.T?.[player];
    const knockout = ['打倒了所有對手', '把對方整隊打倒了'].includes(reason) && result?.reason === reason;
    if (won && knockout && result.over && !result.boss && !result.draw && TK.result(result.winner, player) === 1 &&
        tank && !tank.out && tank.hp > 0 && tank.hp <= tank.max * .1 &&
        bridge?.tankLastEgg?.(window)) title.textContent += ' · 找到彩蛋！';
  }
  root.TKV = { winDecoration, packLook, loadoutSkin, mount, start, stop, update, setLive, busy, fit, unlock, turnAge, shown: () => shown, statsHTML, wIcon, SKINS, SKIN_N, bodyName, _age: ms => { turnAt -= ms; }, _tick: n => { for (let k = 0; k < n && running; k++) frame(tPrev + 1000 / 60); }, _left: () => turnLeftMs(), _dbg: () => ({ shownN, queue: queue.length, anim: anim && anim.ph, aim, drive, V, pendingFire }) };
})(window);
// 試玩專屬。本機依座號、魔王、對局各存一筆，不寫學習進度。
window.TrialVault=(()=>{
 const themes={
 rock:['岩甲守衛','熔岩飛砂','岩峰凱旋','赤岩重甲','#ffae49','#9e431b'],
 yeti:['雪原勇者','冰晶彗尾','極光雪夜','冰川戰車','#70eeff','#1664a7'],
 thunder:['雷霆騎士','雷光裂痕','風暴之巔','雷神機甲','#fff274','#6044db'],
 hell:['暗焰征服者','魔焰流星','闇火盛典','赤焰龍騎','#ff7878','#8d184a']};
 const levels=[10,30,60,100],types=['稱號','砲彈尾跡','勝利展示','專屬戰車'];
 let prefix,valid,counts={},wear=[],panel;
 const art=(k,part='badge')=>'img/game/tank-relic'+k+'-'+part+'-v1.webp';
 const key=i=>wear[i]||'';
 const picture=(k,part)=>'<img src="'+art(k,part)+'" alt="" onerror="this.hidden=true">';
 let sync,stamp=0;
 const kinds=Object.keys(themes);
 function code(){const s=levels.map((_,i)=>kinds.indexOf(key(i))+1).join('');return s==='0000'?'':s}
 function remote(raw,i){const s=String(raw||'').split('~')[2];return /^[0-4]{4}$/.test(s)?kinds[+s[i]-1]||'':''}
 function read(){
   counts={rock:0,yeti:0,thunder:0,hell:0}; wear=[];
   try{
    const r={},w={};for(let i=0;i<localStorage.length;i++){
     let k=localStorage.key(i);if(!k?.startsWith(prefix+'round:'))continue;
     const [b,v]=localStorage.getItem(k).split(':');
     r[k.slice(prefix.length+6)]=b+':'+v;
    }
    levels.forEach((n,i)=>{const k=localStorage.getItem(prefix+'wear'+i);if(k)w['s'+i]=[1,k]});
    const data=sync({r,w});if(!data)return;
    for(const v of Object.values(data.r)){const [b,num]=v.split(':');counts[b]+=+num}
    levels.forEach((n,i)=>{const [at,k]=data.w['s'+i]||[0,''];stamp=Math.max(stamp,at);if(counts[k]>=n)wear[i]=k});
   }catch{}
 }
 const item=i=>themes[wear[i]];
 function mount(api,seat){
   sync=patch=>api.relicSync(window,seat,patch);
   prefix='trial306_shards_'+seat+'_';valid=()=>api.tankTrial306(window)&&Number(api.seat())===seat;
   read();
   const b=document.createElement('button');b.className='btn';b.id='vaultOpen';
   b.innerHTML='<img class="ti" src="img/ui/rw-trophy.webp" alt="">魔王碎片收藏';
   document.getElementById('bGarage').before(b);b.onclick=()=>open();
   const style=document.createElement('style');style.textContent=`
   .vaultNote{font-size:15px;color:#914f16;font-weight:bold}
   #over .box>*{flex-shrink:0}
   #over .box .row{position:static}
   #ovCoin button.btn{display:block}
   @media(max-width:600px){
   #over .box{width:100%;padding:10px;gap:6px}
   #over .box #ovList .rk{padding:4px 8px;font-size:15px;min-height:30px}
   #over .box #ovSt>div{font-size:14px!important}
   #over .box #ovCoin{font-size:14px}
   #ovSt table.bossScores,#ovSt .bossScores tbody{display:block;width:100%}
   #ovSt .bossScores tr:first-child{display:none}
   #ovSt .bossScores tr{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));padding:4px 1px}
   #ovSt .bossScores td{padding:2px 0;border:none;font-size:14px}
   #ovSt .bossScores td:first-child{grid-column:1/-1;padding-left:8px}
   #ovSt .bossScores small{display:inline-block;padding-left:2px;font-size:11px;color:#86550e}
   #ovSt .bossScores td:not(:first-child) small{display:block}
   #ovSt .bossScores td:before{display:block;font-size:12px;color:#835423}
   #ovSt .bossScores td:nth-child(2):before{content:'傷害'}
   #ovSt .bossScores td:nth-child(3):before{content:'弱點'}
   #ovSt .bossScores td:nth-child(4):before{content:'補血'}
   #ovSt .bossScores td:nth-child(5):before{content:'命中率'}
   #ovSt .bossScores td:nth-child(6):before{content:'承傷'}
   #ovSt .bossScores td:nth-child(7):before{content:'總分'}
   }
   #shards{width:min(540px,96vw);max-height:94vh;max-height:94dvh;padding:0;border:none;background:#fffaf0;color:#342c49;border-radius:22px;overflow:auto;box-shadow:0 16px 60px #13223455}
   #shards::backdrop{background:#111936a6}
   #shards header{display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:1;padding:12px 16px;background:#242342;color:white;font-size:21px;font-weight:900}
   #shards button{appearance:none;font:inherit;font-weight:800;cursor:pointer;padding:7px;border:0;border-radius:12px;color:#36344d;background:#eee9df;box-shadow:none;height:auto;min-height:42px;line-height:1.3}
   #shards nav{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:12px}
   #shards nav button{font-size:15px;border:2px solid transparent;background:#f2ecdf}
   #shards nav img{width:100%;height:clamp(42px,12vw,74px);object-fit:contain;display:block}
   #shards button[aria-pressed=true]{background:#292949;color:#fff;border-color:var(--tone)}
   #shards section{margin:0 12px 10px;background:linear-gradient(110deg,#242342,var(--dark));border-radius:16px;color:white;padding:15px;text-align:left;font-weight:bold}
   #shards section b{font-size:20px;color:var(--tone)}
   #shards .track{margin:9px 0;height:9px;border-radius:8px;background:#ffffff38;overflow:hidden}
   #shards .track i{display:block;background:var(--tone);height:100%}
   #shards article{display:flex;align-items:center;gap:10px;margin:6px 12px;background:white;border:1px solid #e8dfd0;border-radius:14px;padding:9px;text-align:left}
   #shards article img{width:clamp(58px,19vw,90px);height:52px;object-fit:contain}
   #shards article:nth-of-type(2) img{background:#242342;border-radius:10px}
   #shards section img{width:29px;height:29px;object-fit:contain;vertical-align:middle}
   #shards article button{white-space:nowrap}
   @media(max-width:400px){#shards article{padding:6px;gap:6px}#shards article small{font-size:12px}#shards article strong{font-size:16px}#shards article button{font-size:14px;padding:6px;min-width:54px}}
   @media(max-width:345px){#shards article img{width:42px}#shards article strong{font-size:14px}#shards article{margin:5px}}
   #shards article strong{flex:1;font-size:17px}#shards small{display:block;color:#655877;font-size:14px}
   #shards article button{font-size:16px;min-width:68px;background:#19705b;color:white}
   #shards article button:disabled{background:#eee9df;color:#695d53;opacity:1}
   #shards footer{padding:8px 16px 16px;font-size:14px;line-height:1.55;text-align:left}
   .vaultWin{background:linear-gradient(110deg,#232442,var(--dark));color:white;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:12px;overflow:hidden;font-size:18px;font-weight:bold;padding:6px}
   .vaultWin img{width:42%;height:94px;object-fit:contain}
   @keyframes vaultPop{from{transform:scale(.5);opacity:0}to{transform:scale(1);opacity:1}}
   `;document.head.append(style);
 }
 function open(k='rock'){
   if(!valid())return;read();
   if(!panel){panel=document.createElement('dialog');panel.id='shards';document.body.append(panel)}
   const t=themes[k],v=counts[k],next=levels.find(n=>n>v);
   panel.style.setProperty('--tone',t[4]);panel.style.setProperty('--dark',t[5]);
   panel.innerHTML='<header>魔王碎片收藏<button>關閉</button></header><nav>'+Object.keys(themes).map(j=>`<button aria-label="${TK.BOSS[j].n} ${counts[j]} 片" aria-pressed="${j===k}" data-kind="${j}">${picture(j,"badge")}${counts[j]} 片</button>`).join('')+
   `</nav><section><b>${TK.BOSS[k].n}</b> ${picture(k,"shard")} ${v} 片<div class="track"><i style="width:${Math.min(100,v)}%"></i></div>${next?'再集 '+(next-v)+' 片解鎖「'+t[levels.indexOf(next)]+'」':'四件收藏都已解鎖！'}</section>`+
   levels.map((n,i)=>`<article>${picture(k,["badge","trail","victory","preview"][i])}<strong><small>${types[i]} · ${n} 片</small>${t[i]}</strong><button data-slot="${i}" aria-pressed="${wear[i]===k}" ${v<n?'disabled':''}>${v<n?'差 '+(n-v)+' 片':wear[i]===k?'卸下':'裝備'}</button></article>`).join('')+
   '<footer>一起打王可累積碎片，擊敗岩甲、雪怪、雷霆、暗焰各得 2、3、3、5 片。未擊敗按傷害比例取整。團隊每命中弱點 3 次加 1 片，最多加 2 片。連擊達 3 再加 1 片。<br>解鎖不扣碎片，可混搭。有出手或支援隊友才計入。收藏隨測試帳號同步，換裝後下一局讓隊友看到，不增加戰力。</footer>';
   panel.querySelector('header button').onclick=()=>panel.close();
   panel.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>open(b.dataset.kind));
   panel.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{
    if(!valid())return;read();const i=+b.dataset.slot;if(counts[k]<levels[i])return;
    try{const id=wear[i]===k?'':k;if(!sync({w:{['s'+i]:[Math.max(Date.now(),stamp+1),id]}}))throw Error();localStorage.setItem(prefix+'wear'+i,id);open(k)}catch{panel.querySelector('footer').textContent='無法儲存，請檢查裝置空間。'}
   });
   if(!panel.open){
     if(panel.showModal)panel.showModal();
     else{panel.setAttribute('open','');panel.style.cssText+=';display:block;position:fixed;inset:0;z-index:200;margin:auto;overflow:auto';panel.close=()=>{panel.remove();panel=null}}
   }
 }
 function award(r,id,me,box){
   if(!valid()||!r?.over||!r.boss||me<0||me===r.bi||!r.T[me]||r.T[me].out||!id)return;
   const st=r.T[me].st;
   if(!(st?.shots>0||st?.dmg>0||st?.heal>0||st?.weak>0)){box.append('沒有出手，本局不計碎片。');return}
   const f=TK.bossFragments(r),k=f.kind,key=prefix+'round:'+id;
   if(!themes[k])return;
   try{
    if(f.shards>0&&!localStorage.getItem(key))localStorage.setItem(key,k+':'+f.shards);
    read();
    const b=document.createElement('button');b.className='btn';b.style.cssText='margin:4px auto;font-size:16px;padding:6px 12px;min-height:42px';
    b.textContent='查看收藏 · '+counts[k]+' 片'+(levels.some(n=>counts[k]>=n&&counts[k]-f.shards<n)?' · 新解鎖！':'');
    b.onclick=()=>open(k);box.append(b)
   }catch{box.append('碎片未能儲存，請檢查裝置空間。')}
 }
 function victory(title,win,kind=key(2),who=null){
   const el=title.parentElement.querySelector('.vaultWin'),t=themes[kind];
   if(!win||!t){el?.remove();return}
   if(el?.dataset.kind===kind)return;
   el?.remove();
   const v=document.createElement('div');v.dataset.kind=kind;v.className='vaultWin';v.style.setProperty('--dark',t[5]);
   v.innerHTML=picture(kind,'victory');v.append(who?who+' · '+t[2]:t[2]+' · 勝利！');title.after(v);
   if(!window.parent.__learn601?.gameReducedMotion?.()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)v.style.animation='vaultPop .55s ease-out';
 }
 return {mount,open,award,victory,item,key,code,remote,name:k=>themes[k]?.[0]||''};
})();
