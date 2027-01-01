/* 601 快樂農場（原創的種菜遊戲）
   ・自己的農場：一開始 6 塊田，農場升級最多 32 塊。買種子 → 種下去 → 澆水 → 等時間長大 → 收成放進倉庫 → 賣掉換金幣
   ・澆水的 💧 要靠練習：每答對 1 題 +1 💧；作物沒水就停在那裡不長。10 題答對 8 題送 1 包 🧴 肥料（剩下的時間減半）
   ・長大途中可能長雜草 🌿、來蟲 🐛：沒處理的話，收成少 1 個
   ・拜訪同學：幫忙澆水、除草、捉蟲（自己拿經驗和金幣）；成熟的菜可以偷摘 1 個（每塊田最多被摘 1 個，主人看得到是誰）
   ・晚上 10 點到早上 6 點農場休息：作物照樣長，但不能操作（不要半夜爬起來偷菜）
   資料：自己的農場 sum.farm（跟著摘要同步）；公開給同學看 learn/farm/座號；同學做的事由各自的 io367.out 公開，主人收件後回覆 ack */
(function () {
  /* ───────── 作物 ───────── p 種子價錢、m 幾分鐘長大、w 要澆幾次水、y 收成幾個、s 一個賣多少、xp 經驗、lv 農場幾級才能種 */
  const CROPS = {
    cabbage: { n: '小白菜', lv: 1, p: 2, m: 3, w: 1, y: 3, s: 1, xp: 2, c: '#8ce99a' },
    carrot: { n: '紅蘿蔔', lv: 1, p: 3, m: 10, w: 1, y: 5, s: 1, xp: 3, c: '#69db7c' },
    strawberry: { n: '草莓', lv: 2, p: 5, m: 20, w: 2, y: 5, s: 2, xp: 5, c: '#51cf66' },
    tomato: { n: '番茄', lv: 3, p: 6, m: 30, w: 2, y: 6, s: 2, xp: 6, c: '#40c057' },
    corn: { n: '玉米', lv: 4, p: 8, m: 60, w: 2, y: 5, s: 3, xp: 8, c: '#94d82d' },
    eggplant: { n: '茄子', lv: 5, p: 10, m: 90, w: 2, y: 6, s: 3, xp: 10, c: '#51cf66' },
    sunflower: { n: '向日葵', lv: 6, p: 12, m: 120, w: 3, y: 4, s: 6, xp: 12, c: '#69db7c' },
    pumpkin: { n: '南瓜', lv: 7, p: 15, m: 240, w: 3, y: 3, s: 9, xp: 16, c: '#40c057' },
    watermelon: { n: '西瓜', lv: 8, p: 22, m: 360, w: 3, y: 3, s: 12, xp: 20, c: '#37b24d' },
    grape: { n: '葡萄', lv: 10, p: 27, m: 480, w: 3, y: 6, s: 7, xp: 26, c: '#40c057' },
    /* 2026-11 新增的高等級作物（sd＝種子的叫法；沒寫就是「種子」）。每滴水淨賺 5.3→8，接在葡萄 5 後面慢慢往上，不讓農場收入蓋過練習 */
    potato: { n: '馬鈴薯', lv: 12, p: 32, m: 180, w: 3, y: 6, s: 8, xp: 30, c: '#78b94c', sd: '種薯' },
    bellpepper: { n: '甜椒', lv: 15, p: 36, m: 240, w: 3, y: 6, s: 9, xp: 36, c: '#5bb950' },
    shiitake: { n: '香菇', lv: 18, p: 44, m: 360, w: 3, y: 8, s: 8, xp: 44, c: '#a6764b', sd: '菌種' },
    blueberry: { n: '藍莓', lv: 22, p: 50, m: 480, w: 3, y: 8, s: 9, xp: 54, c: '#5b8bd0' },
    pineapple: { n: '鳳梨', lv: 26, p: 60, m: 600, w: 3, y: 6, s: 14, xp: 64, c: '#e0b23a', sd: '冠芽種苗' },
    'apple': { n: '蘋果', lv: 55, p: 50, m: 240, w: 3, y: 6, s: 12, xp: 55, sd: '種苗', zone: 'outdoor' },
    'peach': { n: '水蜜桃', lv: 55, p: 56, m: 720, w: 3, y: 5, s: 16, xp: 75, sd: '種苗', zone: 'outdoor' },
    'purple-sweet-potato': { n: '紫地瓜', lv: 65, p: 42, m: 120, w: 3, y: 6, s: 10, xp: 32, sd: '種薯', zone: 'outdoor' },
    'white-strawberry': { n: '白草莓', lv: 75, p: 59, m: 360, w: 4, y: 6, s: 14, xp: 57, sd: '種苗', zone: 'outdoor' },
    'rainbow-corn': { n: '彩虹玉米', lv: 75, p: 60, m: 480, w: 4, y: 6, s: 15, xp: 66, sd: '種子', zone: 'outdoor' },
    'starfruit': { n: '星星果', lv: 85, p: 65, m: 600, w: 4, y: 7, s: 13, xp: 78, sd: '種苗', zone: 'greenhouse' },
    'moonlight-pumpkin': { n: '月光南瓜', lv: 95, p: 76, m: 720, w: 4, y: 6, s: 18, xp: 88, sd: '種子', zone: 'greenhouse' },
    'glass-grape': { n: '琉璃葡萄', lv: 95, p: 80, m: 780, w: 4, y: 7, s: 16, xp: 96, sd: '插枝', zone: 'greenhouse' },
    'cloud-cotton': { n:'雲朵棉花', lv:155,p:85,m:800,w:4,y:7,s:17,xp:100,zone:'sky' },
    'wing-berry': { n:'天空莓果', lv:155,p:90,m:840,w:4,y:6,s:21,xp:105,zone:'sky' },
    'sun-star': { n:'日曜星花', lv:170,p:100,m:900,w:5,y:7,s:20,xp:115,zone:'sky' },
    'prism-peach': { n:'晶心蜜桃', lv:180,p:110,m:960,w:5,y:6,s:25,xp:125,zone:'sky' }
  };
  const seedN = C => C.sd || '種子', TOP_LV = 200;
  const CK = Object.keys(CROPS);
  const COLS = 4, ROWS = 3, MAIN_PLOTS = COLS * ROWS, MAXP = 32, WATER_MAX = Infinity, START_WATER = 8, HELP_COIN_MAX = 10, TAKE_MAX = 3, STEAL_PER_PLOT = 1, STEAL_WAIT = 60 * 60000;
  /* 偷菜模式（自己選要不要參加）：兩個人都開才能互偷；一天只能切換一次；成熟 1 小時後才能被偷；每塊田最多被偷 1 個；每天最多偷 3 個；被偷的人拿到 🪙1 回禮 */

  const plotLevels = [1, 1, 1, 1, 1, 1, 3, 3, 5, 5, 7, 7, 50, 50, 60, 60, 70, 70, 80, 80, 90, 90, 100, 100, 150, 150, 150, 150, 165, 165, 185, 185];
  const zones = [
    { name: '主農田', start: 0, end: MAIN_PLOTS, level: 1, icon: 'main' },
    { name: '後院', start: MAIN_PLOTS, end: 18, level: 50, icon: 'backyard' },
    { name: '溫室', start: 18, end: 24, level: 80, icon: 'greenhouse' },
    { name:'天空農場', start:24, end:MAXP, level:150, icon:'sky' }
  ];
  const zoneOf = k => k < MAIN_PLOTS ? 0 : k < 18 ? 1 : k < 24 ? 2 : 3;
  const plotOpen = (k, lv) => Number.isInteger(k) && plotLevels[k] <= lv;
  const plotsFor = lv => plotLevels.filter(required => lv >= required).length;
  const xpNeed = lv => lv < 50 ? 15 + 10 * (lv - 1) : lv < 70 ? 500 : lv < 90 ? 600 : lv < 100 ? 700 : 1200 + 40 * (lv - 100);
  function lvOf(xp) {
    let lv = 1, cur = Math.max(0, Number(xp) || 0);
    while (lv < TOP_LV && cur >= xpNeed(lv)) cur -= xpNeed(lv++);
    return { lv, cur, need: xpNeed(lv) };
  }
  const milestones = new Map([[30,"穀倉訂單：12 格田"],[40,"豐收小穀倉外觀：12 格田"],[50,"後院：14 格田"],[55,"蘋果、水蜜桃：14 格田"],[60,"豐收農莊主場景：16 格田"],[65,"紫地瓜：16 格田"],[70,"溫室入口預覽：18 格田"],[75,"白草莓、彩虹玉米：18 格田"],[80,"溫室、作物圖鑑：20 格田"],[85,"星星果：20 格田"],[90,"進階訂單：22 格田"],[95,"月光南瓜、琉璃葡萄：22 格田"],[100,"百級莊園主：24 格田"],[110,"花卉庭園"],[115,"藍玫瑰、暮光鳶尾"],[120,"加工坊、進階訂單"],[125,"星空特調、豐收名家稱號"],[150,"天空農場、夢幻莊園主"],[155,"雲朵棉花、天空莓果"],[160,"神祕種子、天空育種室"],[165,"天空農場開放 6 格"],[170,"日曜星花"],[175,"幼苗融合"],[180,"晶心蜜桃、傳說作物"],[185,"天空農場開放 8 格"],[190,"雲端城堡"],[195,"幻彩王冠鳳梨"],[200,"雲海領主稱號"]]);
  function nextMilestone(lv) {
    for (const [level, title] of milestones) if (level > lv) return `Lv.${level}　${title}`;
    return '夢幻莊園已完成';
  }
  const greenhouseBasics = new Set(['tomato', 'strawberry', 'bellpepper']);
  function cropFits(id, k) {
    if (zoneOf(k) === 3) return CROPS[id].zone === 'sky' || greenhouseBasics.has(id);
    if (CROPS[id].zone === 'sky') return false;
    return zoneOf(k) === 2 ? CROPS[id].zone === 'greenhouse' || greenhouseBasics.has(id) : CROPS[id].zone !== 'greenhouse';
  }
  const zoneButtons = (lv, chosen) => '<div class="fzones" aria-label="農田區域">' + zones.map((zone, i) => `<button type="button" data-zone="${i}" aria-pressed="${i === chosen}" ${lv < zone.level ? 'disabled' : ''}>${i===3?produceImg('cloud-cotton','f100-icon'):newIcon(zone.icon)}<span>${zone.name}${lv < zone.level ? `<small>Lv.${zone.level} 開放</small>` : ''}</span></button>`).join('') + '</div>';
  const night = () => PET.night();
  /* 每塊田的小亂數（同一次種植一定一樣，所以每台平板看到的蟲、雜草一樣） */
  const hash = n => { let a = (n | 0) * 2654435761 >>> 0; a ^= a >>> 15; a = Math.imul(a, 2246822519) >>> 0; a ^= a >>> 13; return (a >>> 0) / 4294967296; };

  /* 一塊田現在怎樣：{c 作物, t 種下的時間, w 澆了幾次, f 肥料省下的毫秒, g 雜草(0 沒有、2 拔掉), b 蟲, s 被摘幾個} */
  // 田格、播種時間固定，同株不因重整、換機、施肥或重新開圖鑑而改變。
  const variants = [
    {name:'普通', rate:85, price:10},
    {name:'巨大', rate:10, price:13, ink:'#326438', bg:'#dbf3bf', fx:'saturate(1.4) drop-shadow(0 0 5px #aff770)'},
    {name:'黃金', rate:4, price:20, ink:'#875100', bg:'#ffedac', fx:'sepia(1) saturate(4) brightness(1.2) drop-shadow(0 0 5px #ffc321)'},
    {name:'彩虹', rate:0.9, price:30, ink:'#91315c', bg:'#ffe2eb', fx:'hue-rotate(125deg) saturate(2) drop-shadow(-4px 0 3px #ff7788) drop-shadow(4px 0 3px #48dbee)'},
    {name:'幻彩', rate:0.1, price:50, ink:'#6930a5', bg:'#eedfff', fx:'hue-rotate(235deg) saturate(1.8) brightness(1.22) drop-shadow(0 0 7px #c280ff)'}
  ];
  function quality(k,t) {
    const r = hash(t + Math.imul(k+1,0x6d2b79f5));
    return r<.85?0:r<.95?1:r<.99?2:r<.999?3:4;
  }
  const gradeKeys=CK.flatMap(c=>[1,2,3,4].map(i=>c+i));
  // 只標記新版成功收成的變異株。沿用原收成憑證的數量和整理水位，不追算舊庫存。
  function addGrade(q,id,r){
    const [k,t]=id.split(':').map(Number),key=r[0]+quality(k,t);
    q[key]=(q[key]||0)+r[1];
  }
  function foldGrade(S,k,id,r){
    if(!S.vh?.[id])return;
    const b=S.vb||={},key='p'+k,q=unpackNet(b[key],gradeKeys);
    addGrade(q,id,r);b[key]=packNet(q,gradeKeys);
  }
  function mergeGrades(f,L,R,H){
    const s=f.sl;
    if(L.vh||R.vh)s.vh={...L.vh,...R.vh};
    if(L.vb||R.vb){
      for(let k=0;k<MAXP;k++){
        const key='p'+k,a=L.vb?.[key],b=R.vb?.[key];
        const pick=H.source[k]===0?a:b;
        if(pick)(s.vb||={})[key]=pick;
      }
    }
    if(L.vu||R.vu)for(const dev of new Set([...Object.keys(L.vu||{}),...Object.keys(R.vu||{})])){
      const q=maxMap(unpackNet(L.vu?.[dev],gradeKeys),unpackNet(R.vu?.[dev],gradeKeys));
      (s.vu||={})[dev]=packNet(q,gradeKeys);
    }
  }
  function gradeStock(f){
    const s=f.sl,q={...cold(s).extra};
    for(const b of Object.values(s.vb||{}))addNet(q,unpackNet(b,gradeKeys));
    if(s.vh){const a=readActive(s.h);for(const id of Object.keys(s.vh))if(a[id])addGrade(q,id,a[id])}
    for(const b of Object.values(s.vu||{}))addNet(q,unpackNet(b,gradeKeys),-1);
    return q;
  }
  // 售出先選高品質；餵食與訂單先用普通。所有用途共用同一份庫存。
  function portions(f,id,n,sale,q=gradeStock(f)){
    let left=f.store[id]||0;
    const parts=[4,3,2,1,0].map(i=>{
      const size=i?Math.min(left,Math.max(0,q[id+i]||0)):left;
      left-=size;return {i,size};
    });
    if(!sale)parts.reverse();
    let price=0;
    const use={};
    for(const {i,size} of parts){
      const take=Math.min(n,size);if(!take)continue;
      const value=x=>Math.round(x*CROPS[id].s*variants[i].price/10);
      price+=value(size)-value(size-take);
      if(i)use[id+i]=take;
      n-=take;
    }
    return {price,use};
  }
  function useGrades(f,used){
    if(!Object.keys(used).length)return;
    const vu=f.sl.vu||={},d=fDev(),q=unpackNet(vu[d],gradeKeys);
    addNet(q,used);vu[d]=packNet(q,gradeKeys);
  }
  // 天空育種只讀收成憑證；已售出、已整理的作物也算。三個操作各自按序號前進。
  const skyKinds=['cloud-cotton','wing-berry','sun-star','prism-peach'];
  const nurseryCfg={unit:12,cost:3,rate:.2,limit:5};
  const rareNames=['鳳羽朱果','月華冰蓮','幻彩王冠鳳梨'];
  const rareArt=i=>IMG+'sky316-'+['phoenix','lotus','crown','seed'][i]+'.webp';
  const skyInt=x=>Math.min(1e8,Math.floor(n0(x)));
  function skyTotal(f){
    let n=skyInt(f.skyBase);
    for(const id of skyKinds)n+=n0(cold(f.sl).stock[id]);for(const row of readHB(f.sl?.hb))for(const id of skyKinds)n+=n0(row.q[id]);
    for(const [c,q] of Object.values(readActive(f.sl?.h)))if(skyKinds.includes(c))n+=n0(q);
    return skyInt(n);
  }
  function gardenMerge(a={},b={}){
    const max=k=>Math.max(skyInt(a?.[k]),skyInt(b?.[k]));
    const s=max('s'),m=Math.min(max('m'),Math.floor(s/nurseryCfg.cost)),r=Math.min(m,max('r'));
    const h=Math.min(r,max('h')),last=Math.min(r,max('last'));
    return {s,m,r,h,last,book:(a?.book|b?.book)&15};
  }
  function gardenView(f){
    const g=gardenMerge(f.nursery),lv=lvOf(f.xp).lv,total=skyTotal(f);
    return {...g,lv,total,available:Math.max(0,Math.floor(total/nurseryCfg.unit)-g.s),
      buds:g.s-g.m*nurseryCfg.cost,cores:g.m-g.r,left:Math.max(1,nurseryCfg.limit-(g.r-g.last))};
  }
  function growSky(f,seat,action,step){
    const g=gardenView(f);
    if(g.lv<160||!seat||g[action]!==step)return null;
    let label='',image='';
    if(action==='s'&&g.available){
      const count=Math.min(12,g.available);
      for(let i=0;i<count;i++){
        const j=Math.floor(hash(Math.imul(++g.s,2654435761)+seat*997)*4);
        g.book|=1<<j;image=produceSrc(skyKinds[j]);label=CROPS[skyKinds[j]].n+'幼苗';
      }
      if(count>1)label='培育出 '+count+' 株幼苗';
    }else if(action==='m'&&g.lv>=175&&g.buds>=nurseryCfg.cost){
      const n=Math.floor(g.buds/nurseryCfg.cost);g.m+=n;
      image=rareArt(3);label='融合出 '+n+' 顆星核';
    }else if(action==='r'&&g.lv>=180&&g.cores){
      const roll=hash(Math.imul(++g.r,2246822519)+seat*8179);
      if(g.left===1||roll<nurseryCfg.rate){
        g.last=g.r;
        const j=g.h++%2;image=rareArt(j);label='傳說開花！'+rareNames[j];
        if(g.lv>=195&&g.h===3){image=rareArt(2);label='鳳羽朱果與幻彩王冠鳳梨'}
      }else{
        image=produceSrc(skyKinds[Math.floor(roll*4)]);label='這次沒有開出傳說作物';
      }
    }else return null;
    f.nursery=gardenMerge(g);return {label,image};
  }
  const rareFound=(g,i)=>i===2?g.lv>=195&&g.h>=3:g.h>i;
  function nurseryModal(){
    const owner=user.seat,m=modal('<div class="pmh">天空育種室<button class="pmx">關閉</button></div><div class="skyLab"></div>');
    m.querySelector('.pmc').classList.add('skyRoom');
    const body=m.querySelector('.skyLab');tap(m.querySelector('.pmx'),()=>m.remove());
    function render(result){
      const g=gardenView(F()),{cost,unit,rate}=nurseryCfg;
      const button=(k,level,ok,title)=>`<button data-grow="${k}" ${g.lv<level||!ok?'disabled':''}>${g.lv<level?'Lv.'+level+' 開放':title}</button>`;
      body.innerHTML=`<div class="skyHero" role="status"><img src="${result?.image||rareArt(3)}" alt=""><div><b>${result?.label||'神祕種子 × '+g.available}</b>
        <div>收成 ${unit} 個天空作物得 1 顆</div><div>下一顆　${g.total%unit} / ${unit}</div></div></div>
        <div class="skySteps">
          <div><b>神祕種子 × ${g.available}</b><small>1 顆種子育出 1 株幼苗</small>${button('s',160,g.available,g.available?'培育 '+Math.min(g.available,12)+' 顆':'等待收成')}</div>
          <div><b>幼苗 × ${g.buds}</b><small>${cost} 株幼苗融合成 1 顆星核</small>${button('m',175,g.buds>=cost,'融合'+(g.buds>=cost?' '+Math.floor(g.buds/cost)+' 顆':''))}</div>
          <div><b>星核 × ${g.cores}</b><small>每次種 1 顆，傳說機率 ${rate*100}%</small>${button('r',180,g.cores,'種下星核')}</div>
        </div>
        <div class="skyPity">${g.left===1?'下次必得傳說作物！':'最多再種 '+g.left+' 顆星核，必得傳說作物'}</div>
        <div class="skyShelf">${rareNames.map((name,i)=>`<div><img src="${rareArt(i)}" class="${rareFound(g,i)?'':'dim'}" alt=""><b>${name}</b><small>${i===2?(rareFound(g,i)?'幻彩收藏':'Lv.195 解鎖'):'收藏 × '+Math.floor((g.h+1-i)/2)}</small></div>`).join('')}</div>
        <p>兩種傳說作物輪流出現。達到 Lv.195 且累計獲得 3 株傳說作物，就能收藏幻彩王冠鳳梨。</p>
        <div class="skyBuds">${skyKinds.map((id,i)=>`<img title="${CROPS[id].n}" alt="${CROPS[id].n}" src="${produceSrc(id)}" class="${g.book&(1<<i)?'':'dim'}">`).join('')}幼苗圖鑑</div>
        <p>棉花、莓果、星花和蜜桃都算，賣掉也保留進度。育種只用來收藏，不消耗倉庫作物、水或金幣。</p>`;
      body.querySelectorAll('button:enabled').forEach(b=>tap(b,async()=>{
        if(!m.isConnected||!body.contains(b)||user?.seat!==owner||view!=='farm')return;
        if(b.disabled)return;
        body.querySelectorAll('[data-grow]').forEach(el=>el.disabled=true);
        const k=b.dataset.grow,result=await trade(f=>growSky(f,owner,k,g[k]));
        if(!m.isConnected||user?.seat!==owner)return;
        if(result){save();paint();snd(880)}
        render(result);m.querySelector('.pmc').scrollTop=0;
      }));
    }
    render();
  }


  function variantBook(){
    const f=F(),has=(c,i)=>!!(f.vbook?.[c] & (1<<(i-1)));
    const count=i=>CK.filter(c=>has(c,i)).length, total=[1,2,3,4].reduce((n,i)=>n+count(i),0);
    const m=modal(`<div class="pmh">變異圖鑑 <small>${total} / ${CK.length*4}</small></div>
      <div class="fv-head"><b>每次收成，都有新發現</b><p>成熟時看田裡的光圈，收成後永久收藏。普通作物占 85%，其餘四種都有加價。</p></div>
      <div class="fv-tabs"></div><div class="fv-hint"></div><div class="fv-grid"></div><button class="pmx">關閉</button>`);
    const tabs=m.querySelector('.fv-tabs');
    function view(i){
      const V=variants[i];
      [...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',j+1===i));
      m.querySelector('.fv-hint').innerHTML='<span>機率 '+V.rate+'%</span><span>售價 ×'+V.price/10+'</span><span>收藏 '+count(i)+'/'+CK.length+'</span>';
      m.querySelector('.fv-grid').innerHTML=CK.map(c=>`<div data-grade="${i}" class="fv-cell ${has(c,i)?'':'fv-miss'}" style="--tint:${V.bg};--fx:${V.fx}"><span class="fv-sample" style="--shape:url(${produceSrc(c)})">${produceImg(c,'fv-img')}</span><b>${CROPS[c].n}</b><small>${has(c,i)?'已收藏':lvOf(f.xp).lv<CROPS[c].lv?'Lv.'+CROPS[c].lv+' 可種':'尚未收成'}</small></div>`).join('');
    }
    for(let i=1;i<=4;i++){
      const v=variants[i],b=el('button','',v.name);
      b.style.cssText=`--tint:${v.bg};--ink:${v.ink}`;tap(b,()=>view(i));tabs.appendChild(b);
    }
    view(1);tap(m.querySelector('.pmx'),()=>m.remove());
  }
  function stat(P) {
    if (!P || !P.c || !CROPS[P.c]) return { empty: 1 };
    const C = CROPS[P.c], G = C.m * 60000, el = Date.now() - P.t + (P.f || 0);
    const cap = (P.w || 0) / C.w;                                   // 澆了幾成的水，就最多長到幾成
    const prog = Math.max(0, Math.min(1, el / G, cap));
    const ripe = prog >= 1, thirsty = !ripe && prog >= cap - 1e-9 && (P.w || 0) < C.w;
    const wAt = .3 + hash(P.t) * .4, bAt = .4 + hash(P.t + 7) * .4;
    const weed = hash(P.t + 3) < .5 && prog >= wAt && P.g !== 2, bug = hash(P.t + 11) < .4 && prog >= bAt && P.b !== 2;
    const stage = ripe ? 3 : prog >= .55 ? 2 : prog >= .15 ? 1 : 0;
    const left = ripe ? 0 : Math.max(0, G - el);
    const yieldN = Math.max(1, C.y - (weed ? 1 : 0) - (bug ? 1 : 0) - (P.s || 0));
    const ripeAt = Math.max(P.t + G - (P.f || 0), P.wt || 0), stealOK = ripe && Date.now() - ripeAt >= STEAL_WAIT && (P.s || 0) < STEAL_PER_PLOT;   // 成熟 1 小時後才能被偷
    return { C, prog, ripe, thirsty, weed, bug, stage, left, yieldN, wNeed: C.w - (P.w || 0), stealOK, stealIn: ripe ? Math.max(0, STEAL_WAIT - (Date.now() - ripeAt)) : 0 };
  }
  const mmss = ms => { const m = Math.ceil(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} 小時${m % 60 ? ` ${m % 60} 分` : ''}` : `${m} 分鐘`; };

  /* ───────── 畫畫：用 img/farm 裡的圖 ─────────
     背景 bg.webp（1536×1024）正中間的空草地放 4 × 3 塊田（等角視角）；作物 4 個階段、田地、蟲、雜草都是圖片 */
  const IMG = 'img/farm/', NEW = IMG + 'farm100-', BGW = 1536, BGH = 1024, VB_FULL = [0, 0, BGW, BGH], VB_ZOOM = [350, 90, 880, 690], VB_MINI = [30, 20, 1476, 960];
  const CROPDIM = {"cabbage":[[190,94],[214,184],[441,383],[720,629]],"carrot":[[199,102],[209,210],[421,417],[748,632]],"strawberry":[[174,107],[210,222],[473,408],[724,638]],"tomato":[[239,120],[232,222],[387,479],[640,684]],"corn":[[129,84],[144,149],[280,340],[331,552]],"eggplant":[[160,86],[223,192],[378,400],[623,604]],"sunflower":[[176,119],[193,192],[285,443],[413,678]],"pumpkin":[[183,100],[215,198],[501,432],[709,556]],"watermelon":[[212,113],[234,220],[476,424],[738,611]],"grape":[[197,99],[212,211],[362,508],[651,678]],"potato":[[215,127],[259,244],[327,342],[408,421]],"bellpepper":[[195,101],[223,273],[372,367],[438,420]],"shiitake":[[265,122],[265,171],[270,251],[416,364]],"blueberry":[[176,98],[223,222],[330,321],[408,379]],"pineapple":[[171,169],[335,241],[427,343],[444,420]]};   // 每張作物圖的原始大小（同一種作物 4 個階段同一個比例）
  const TW = 196, TH = .345, DX = TW / 2 / .94, DY = TW * TH / .94, CX = 790, CY = 495;   // 田的寬、上面菱形的一半高(÷寬)、間距、中心
  const plotC = k => {
    if(k>=24)return [360+(k%4)*262,k<28?444:643];
    if (k >= MAIN_PLOTS) {
      const rowMajor = k - zones[zoneOf(k)].start, c = rowMajor % 3 - 1, r = Math.floor(rowMajor / 3) - .5;
      return [768 + (c - r) * 166, (zoneOf(k) === 2 ? 625 : 535) + (c + r) * 74];
    }
    const c = k % COLS, r = Math.floor(k / COLS);
    return [CX + ((c - 1.5) - (r - 1)) * DX, CY + ((c - 1.5) + (r - 1)) * DY];
  };
  const cropK = id => { const d = CROPDIM[id][3]; return Math.min(TW * .74 / d[0], 190 / d[1]); };
  const cropBox = (id, st) => {
    if(CROPS[id].zone==='sky')return Array(2).fill([75,115,163,206][st]);
    if (CROPS[id].zone) return [174, 174];
    const d = CROPDIM[id][st], k = cropK(id);
    return [d[0] * k, d[1] * k];
  };
  const cropSrc = (id, st) => CROPS[id].zone ? `${NEW}${id}-${CROPS[id].zone==='sky'&&!st?1:st}.webp` : `${IMG}${id}-${st}.webp`;
  const produceSrc = id => CROPS[id].zone ? `${NEW}pr-${id}.webp` : `${IMG}pr-${id}.webp`;
  const newIcon = id => `<img class="f100-icon" src="${NEW}farm-ic-${id}.webp" alt="">`;
  const cropBottom = (id, h) => CROPS[id].zone==='sky'? h*.96 : CROPS[id].zone ? h * 409 / 448 : h;
  const imgT = (href, x, y, w, h, cls) => `<image href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${cls ? ` class="${cls}"` : ''} preserveAspectRatio="xMidYMid meet"/>`;
  /* 作物（給 SVG 用）：原點＝作物底部中間 */
  function crop(id, st) { const [w, h] = cropBox(id, st); return imgT(cropSrc(id, st), -w / 2, -cropBottom(id, h), w, h); }
  /* 收成的東西、作物小圖（給一般 HTML 用） */
  const produceImg = (id, cls) => `<img class="${cls || 'fpi'}" src="${produceSrc(id)}" alt="" draggable="false">`;
  const cropImg = (id, st, cls) => `<img class="${cls || 'fci'}" src="${cropSrc(id, st == null ? 3 : st)}" alt="" draggable="false">`;
  const icon = (n, cls) => `<img class="${cls || 'fic'}" src="${IMG}ic-${n}.webp" alt="" draggable="false">`;
  function produce(id) { return `<image href="${produceSrc(id)}" x="-16" y="-16" width="32" height="32"/>`; }

  /* ───────── 農場裝飾：用金幣買，擺在田旁邊的 6 個位置 ─────────
     sum.fdc = {own:{代號:1}, s:[每個位置放的代號], u 最後擺的時間}；公開給同學看：learn/farm/座號 的 d
     圖：img/farm/代號.webp（透明背景、裁掉空白，底部中間＝放在地上的那一點） */
  const FD_SZ = { L: ['大', 600, 230, 230], M: ['中', 350, 165, 160], S: ['小', 150, 125, 118] };   // 名稱、價錢、畫出來最寬、最高（背景座標）
  const FD = {
    'fm-nyrocket':['星願煙火台','M',1,0], 'fm-nydome':['星河天文臺','L',1,0],
    'fm-xmastree': ['聖誕樹', 'M', 1, 0],
    'fd-firefly': ['螢火蟲提燈', 'S', 0, 120, 'firefly'],
    'fd-pennant': ['星星小旗', 'S', 0, 90],
    'fd-herbpot': ['香草小盆栽', 'S', 0, 110],
    'fd-starcourt': ['星夜庭園', 'L', 0, 750],
    'fd-windmill': ['荷蘭風車', 'L'], 'fd-coop': ['小雞舍', 'L'], 'fd-well': ['石頭水井', 'L'], 'fd-fountain': ['噴水池', 'L'], 'fd-treehouse': ['小樹屋', 'L'],
    'fd-pumpkinman': ['南瓜稻草人', 'M'], 'fd-robotman': ['機器人稻草人', 'M'], 'fd-swing': ['鞦韆', 'M'], 'fd-picnic': ['野餐墊', 'M'], 'fd-mailbox': ['紅色郵筒', 'M'], 'fd-beehive': ['蜂箱', 'M'],
    'fd-barn': ['豐收小穀倉', 'M', 1],   // 隱藏成就「豐收穀倉」的獎勵：不能買，找到才有（第 3 格 1＝隱藏）
    'fd-tulip': ['鬱金香花圃', 'S'], 'fd-sunbed': ['向日葵花圃', 'S'], 'fd-mushlamp': ['蘑菇小燈', 'S'], 'fd-whitefence': ['白色籬笆', 'S'], 'fd-lantern': ['石燈籠', 'S']
  };
  /* 6 個位置：x、y（放在地上的點）、最大放得下多大、1＝在田的後面（先畫） */
  const FD_SLOT = [[960, 330, 'L', 1], [560, 320, 'M', 1], [300, 540, 'L', 0], [1195, 450, 'M', 1], [530, 715, 'M', 0], [1105, 712, 'M', 0]];
  const fdFits = (id, k) => 'SML'.indexOf(FD[id][1]) <= 'SML'.indexOf(FD_SLOT[k][2]);
  const fdNorm = d => Array.from({ length: FD_SLOT.length }, (_, k) => { const id = d && d[k]; return FD[id] ? id : ''; });   // 雲端讀回來可能是陣列或物件
  const fdArt=id=>id==='fm-nyrocket'?'img/ny27/rocket.webp':id==='fm-nydome'?'img/ny27/observatory.webp':id==='fm-xmastree'?'img/pet/fm-xmastree.webp':IMG+id+'.webp';
  function fdDraw(d, back) {
    return fdNorm(d).map((id, k) => { if (!id || !!FD_SLOT[k][3] !== back) return ''; const [x, y] = FD_SLOT[k], Z = FD_SZ[FD[id][1]];
      return `<image href="${fdArt(id)}" x="${x - Z[2] / 2}" y="${y - Z[3]}" width="${Z[2]}" height="${Z[3]}" preserveAspectRatio="xMidYMax meet" class="fdeco" pointer-events="none"/>`; }).join('');
  }

  /* 整個農場：F＝農場資料；o.mini 縮圖、o.zoom 只看田、o.pet 寵物 SVG、o.d 裝飾（沒給就用 F.d）、o.slots 標出裝飾位置（數字＝選中的位置） */
  function farmSVG(F, o = {}) {
    const lv = lvOf(F.xp).lv, out = [], area = o.zone || 0, Z = zones[area], D = o.d !== undefined ? o.d : F.d;

    const sky=area===3, hour=new Date(Date.now()+8*3600000).getUTCHours(), dark=sky&&(hour<6||hour>=18);
    const scene = sky ? '' : area === 1 ? 'backyard' : area === 2 ? 'greenhouse' : lv >= 100 ? 'century-estate' : lv >= 60 ? 'harvest-estate' : '';
    const backdrop = sky ? IMG+'sky318-'+(dark?'night':'day')+'.webp' : o.mini && !area ? NEW + 'farm-bg-' + (scene || 'original') + '-mini.webp' :
      scene ? NEW + 'farm-bg-' + scene + '.webp' : IMG + 'bg.webp';
    out.push(`<image href="${backdrop}" x="0" y="${scene ? 80 : 0}" width="${BGW}" height="${scene ? 864 : BGH}" preserveAspectRatio="none"/>`);
    if(sky && lv>=190)out.push('<g pointer-events="none"'+(lv>=200?' style="filter:drop-shadow(0 0 16px #ffde78)"':'')+'>'+imgT(IMG+'sky316-manor.webp',529,12,390,295,'fdeco')+'</g>');
    if(!sky&&!o.mini&&typeof xmasOn==='function'&&xmasOn())out.push('<rect x="0" y="0" width="1536" height="1024" fill="#ecfaff" fill-opacity=".20" pointer-events="none"/>');
    const prop = (id, x, y, w) => imgT(NEW + 'farm-prop-' + id + '.webp', x, y, w, w, 'fdeco');
    if (area === 1) {
      out.push(prop('backyard-arch', 213, 240, 220));
      out.push(prop('orchard-fence', 285, 690, 205));
      if (lv >= 70) out.push(prop('greenhouse-entry', 1096, 120, 230));
    } else if (!area && lv >= 60) {
      out.push(imgT(IMG + 'fd-barn.webp', 1160, 56, 245, 272, 'fdeco'));
      if (lv >= 100) out.push(prop('gold-weather-vane', 1060, 80, 115));
    }
    if (o.slots !== undefined) out.push(FD_SLOT.map(([x, y], k) => { const on = k === o.slots;   // 裝飾位置：地上的圈圈（選中的是黃色）
      return `<ellipse data-fs="${k}" class="fdslot" cx="${x}" cy="${y}" rx="${on ? 92 : 70}" ry="${on ? 34 : 26}" fill="${on ? '#ffd43b' : '#fff'}" fill-opacity="${on ? .6 : .35}" stroke="${on ? '#f08c00' : '#fff'}" stroke-width="${on ? 8 : 5}" stroke-dasharray="${on ? '0' : '14 9'}"/>`; }).join(''));
    if (!area) out.push(fdDraw(D, true));   // 田後面的裝飾
    if (!area && !o.mini) out.push(`<rect x="1040" y="40" width="350" height="275" fill="transparent" id="fbarn" class="fbarn"><title>倉庫</title></rect>`);   // 點倉庫
    /* 田：從後面畫到前面 */
    const order = Array.from({ length: Z.end - Z.start }, (_, i) => i + Z.start).sort((a, b) => (plotC(a)[1] - plotC(b)[1]) || (plotC(a)[0] - plotC(b)[0]));
    const tops = [];
    for (const k of order) {
      const [x, y] = plotC(k), lock = !plotOpen(k, lv), P = F.p && F.p[k], S = lock ? null : displayStat(F,k);
      const scalePlot = sky ? .86 : 1;
      const halfW = area ? 143*scalePlot : TW / 2, halfH = area ? 75*scalePlot : TW * TH;
      const dia = `${x},${y - halfH} ${x + halfW},${y} ${x},${y + halfH} ${x - halfW},${y}`;
      const tile = (state, old) => area ? imgT(NEW + `farm-tile-${sky || area === 1 ? "backyard" : "greenhouse"}-${state}.webp`, x - 160*scalePlot, y - 104*scalePlot, 320*scalePlot, 240*scalePlot, `f100-tile ${state === "open" && S && !S.empty && !S.thirsty ? "wet" : ""}`) : old;
      if (lock) {
        out.push(`<g data-k="${k}" class="flock">${tile('locked', imgT(IMG + 'soil-lock.webp', x - TW / 2, y - TW * .367, TW, TW * .79))}<polygon points="${dia}" fill="transparent"/>`
          + (o.mini ? '' : `<g transform="translate(${x + 4} ${y - 30})"><rect x="-30" y="-15" width="60" height="26" rx="13" fill="#fff" opacity=".92"/><image href="img/ui/ic-lock-closed.webp" x="-27" y="-12" width="20" height="20"/><text x="8" y="5" text-anchor="middle" font-size="16" font-weight="900" fill="#7a4f22">Lv${plotLevels[k]}</text></g>`) + '</g>');
        continue;
      }
      const wet = S && !S.empty && !S.thirsty;
      let g = tile('open', imgT(IMG + (wet ? 'soil-wet.webp' : 'soil-dry.webp'), x - TW / 2, y - TW * TH, TW, TW * .767)) + `<polygon points="${dia}" fill="transparent"/>`;
      if (!S.empty) {
        const [w, h] = cropBox(P.c, S.stage).map(n=>n*scalePlot), by = y + 8;
        const sparkle = o.visit ? o.steal && S.stealOK && S.yieldN > 1 : S.ripe;
        const tier=S.ripe?quality(k,P.t):0,v=variants[tier],scale=tier===1 ? 1.18 : 1;
        if(tier)g+=`<ellipse cx="${x}" cy="${by-4}" rx="${TW*.31}" ry="${TW*.12}" fill="${v.bg}" fill-opacity=".68" stroke="${v.ink}" stroke-width="3"/>`;
        const luminous=dark && S.stage>=2 && ['sun-star','prism-peach'].includes(P.c);
        g += `<g ${luminous?'style="filter:drop-shadow(0 0 17px '+(P.c==='sun-star'?'#ffe359':'#ff8acb')+') '+(tier?v.fx:'')+'"':tier?'style="filter:'+v.fx+'"':''} class="${sparkle ? 'fripe' : ''}">${imgT(cropSrc(P.c, S.stage), x - w*scale/2, by - cropBottom(P.c, h*scale), w*scale, h*scale)}</g>`;
        if (S.weed) g += imgT(IMG + 'ic-weed.webp', x - TW * .36, y - 14, 46, 46) + imgT(IMG + 'ic-weed.webp', x + TW * .14, y + 18, 38, 38);
        if (S.bug) g += `<g class="fbug">${imgT(IMG + 'ic-bug.webp', x + TW * .12, by - h * .55 - 20, 44, 44)}</g>`;
        if (sparkle) g += `<g class="fspark">${imgT(IMG + 'ic-spark.webp', x + w * .25, by - h - 18, 44, 44)}</g>`;
        const tag = S.bug ? 'bug' : S.weed ? 'weed' : sparkle ? 'spark' : S.thirsty ? 'drop' : '';
        if (tag && !o.mini) tops.push(`<g data-k="${k}" data-care="${tag}" class="fstatus" transform="translate(${x} ${y + 8})${sky?' scale(1.35)':''}" ><g class="fbub"><path d="M-24 -24 H24 Q31 -24 31 -17 V13 Q31 20 24 20 H8 L0 30 L-8 20 H-24 Q-31 20 -31 13 V-17 Q-31 -24 -24 -24Z" fill="#fff" stroke="${tag === 'spark' ? '#fcc419' : tag === 'drop' ? '#74c0fc' : '#ff8787'}" stroke-width="4"/>${imgT(IMG + 'ic-' + tag + '.webp', -19, -21, 38, 38)}</g></g>`);
      }
      out.push(`<g data-k="${k}" class="fplot">${g}</g>`);
    }
    if (!area) out.push(fdDraw(D, false));   // 田前面的裝飾
    if (o.slots !== undefined) out.push(FD_SLOT.map(([x, y], k) => { const on = k === o.slots;   // 號碼牌畫在地上那一點的前面，才不會蓋住裝飾
      return `<g data-fs="${k}" class="fdslot" transform="translate(${x} ${y + 40})"><circle r="${on ? 34 : 28}" fill="${on ? '#f08c00' : '#5c940d'}" stroke="#fff" stroke-width="6"/><text y="${on ? 12 : 10}" text-anchor="middle" font-size="${on ? 38 : 32}" font-weight="900" fill="#fff">${k + 1}</text></g>`; }).join(''));
    out.push(tops.join(''));   // 固定在各自田格內，最後畫在作物上方；泡泡直接點選同一格
    if (!sky && night() && !o.mini) out.push(`<rect width="${BGW}" height="${BGH}" fill="#1b1f4b" opacity=".38" pointer-events="none"/><g fill="#fff8d6" pointer-events="none">${[[140, 70], [420, 40], [760, 90], [1180, 60], [1450, 120], [60, 300], [1490, 420]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${i % 2 ? 3 : 4.5}"/>`).join('')}</g>`);
    if (!o.mini) out.push('<g id="ffx" pointer-events="none"></g>');
    const vb = (o.mini ? (scene ? [0, 80, 1536, 864] : VB_MINI) : o.zoom ? VB_ZOOM : o.slots !== undefined ? [170, 90, 1200, 740] : scene ? [0, 80, 1536, 864] : VB_FULL).join(' ');
    return `<svg class="farm${o.mini ? ' mini' : ''}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${out.join('')}</svg>`;
  }

  /* ───────── 自己的資料 ───────── */
  const tst = () => { try { return !!(user && isTest(user.seat)); } catch (e) { return false; } };
  // v259: ordinary supplies are PN counters per device. Only harvests have
  // a shared identity. Seven-day receipts fold into per-plot frontiers;
  // retirement keeps sixty sparse net credits plus a permanent prefix.
  const DAY_MS=86400000, farmDay=()=>Math.floor(Date.now()/DAY_MS), n0=x=>Math.max(0,Number(x)||0);
  const fDev=()=>typeof DEV!=='undefined'?DEV:'x';
  const cloneF=x=>JSON.parse(JSON.stringify(x)), stableF=x=>x&&typeof x==='object'?(Array.isArray(x)?'['+x.map(stableF).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stableF(x[k])).join(',')+'}'):JSON.stringify(x);
  const maxMap=(a,b)=>{const m={};for(const k of [...new Set([...Object.keys(a||{}),...Object.keys(b||{})])].sort())m[k]=Math.max(n0(a?.[k]),n0(b?.[k]));return m};
  const totalMap=m=>Object.values(m||{}).reduce((a,b)=>a+n0(b),0);
  const stockBase=x=>Object.fromEntries(Object.keys(x||{}).filter(k=>CK.includes(k)&&Number.isFinite(+x[k])&&+x[k]!==0).sort().map(k=>[k,+x[k]]));
  // Active device PN data remains exact; use crop-index varints on disk,
  // retaining independent in/out totals (legacy object rows also readable).
  function readPN(row,keys){if(!row||typeof row!=='string')return row||{};const q={},a=atob(row),p={i:0};while(p.i<a.length){const id=keys[getVar(a,p)],plus=getVar(a,p),minus=getVar(a,p);if(id)q[id]=[plus,minus]}return q}
  function packPN(q,keys){const a=[];for(let i=0;i<keys.length;i++){const r=q[keys[i]],plus=n0(r?.[0]),minus=n0(r?.[1]);if(plus||minus){putVar(a,i);putVar(a,plus);putVar(a,minus)}}return bytes64(a)}
  function pairs(a,b,keys){const out={};for(const dev of [...new Set([...Object.keys(a||{}),...Object.keys(b||{})])].sort()){const q={},A=readPN(a?.[dev],keys),B=readPN(b?.[dev],keys);for(const id of keys){const x=Math.max(n0(A[id]?.[0]),n0(B[id]?.[0])),y=Math.max(n0(A[id]?.[1]),n0(B[id]?.[1]));if(x||y)q[id]=[x,y]}if(Object.keys(q).length)out[dev]=q}return out}
  const deviceKeys=id=>id==='w'||id==='f'?['w','f']:CK;
  const RETIRE_DAYS=30,RETIRE_MAX=60,HARVEST_DAYS=7;
  const zz=n=>n>=0?n*2:-2*n-1,unzz=n=>n%2?-(n+1)/2:n/2;
  function packNet(net,keys){const out=[];for(let i=0;i<keys.length;i++){const n=Number(net[keys[i]])||0;if(n){putVar(out,i);putVar(out,zz(n))}}return out.length?bytes64(out):''}
  function unpackNet(code,keys){const o={};if(!code)return o;const a=atob(code),p={i:0};while(p.i<a.length){const k=keys[getVar(a,p)],n=unzz(getVar(a,p));if(k&&n)o[k]=n}return o}
  function addNet(b,q,sign=1){for(const [k,n] of Object.entries(q||{})){const v=(+b[k]||0)+sign*(+n||0);if(v)b[k]=v;else delete b[k]}return b}
  function netOf(q){const o={};let rev=0;for(const [k,r] of Object.entries(q||{})){const a=n0(r?.[0]),b=n0(r?.[1]);rev+=a+b;if(a!==b)o[k]=a-b}return {o,rev}}
  // Legacy z rows retained in/out counters for every crop. Replace with
  // sparse signed net plus a monotonic revision; their effect is already in b.
  function liftDevice(L,keys){if(L.z&&(!Array.isArray(L.z)||L.z.some(r=>r==null)))L.z=Object.values(L.z).filter(r=>Array.isArray(r)&&r[0]);if(L.v===2)return;const rows=[];for(const row of L.z||[]){if(!Array.isArray(row)||!row[0])continue;const [id,day,...a]=row,q={};for(let i=0;i+2<a.length;i+=3){const k=keys[a[i]];if(k)q[k]=[n0(a[i+1]),n0(a[i+2])]}const {o,rev}=netOf(q),code=packNet(o,keys);rows.push(code?[id,day,rev,code]:[id,day,rev])}if(rows.length)L.z=rows;else delete L.z;L.v=2}
  const frontierCmp=(a,b)=>(n0(a?.[0])-n0(b?.[0]))||lex(String(a?.[1]||''),String(b?.[1]||''));
  const rowCmp=(a,b)=>n0(a[1])-n0(b[1])||lex(String(a[0]),String(b[0]));
  const retiredCmp=(a,b)=>n0(a[2])-n0(b[2])||n0(a[1])-n0(b[1])||lex(String(a[3]||''),String(b[3]||''));
  const prefixPick=(a,b)=>!a?b:!b?a:frontierCmp(a,b)>0?a:frontierCmp(a,b)<0?b:lex(String(a[2]||''),String(b[2]||''))>=0?a:b;
  function retiredUnion(...rows){const m={};for(const a of rows)for(const r of a||[])if(Array.isArray(r)&&r[0]&&(!m[r[0]]||retiredCmp(r,m[r[0]])>0))m[r[0]]=r;return Object.values(m)}
  function originDev(L,keys){let o={...L.b};if(L.q)addNet(o,unpackNet(L.q[2],keys),-1);for(const r of L.z||[])addNet(o,unpackNet(r[3],keys),-1);return o}
  const originResource=R=>originDev(R,['w','f']);
  function rebuildDeviceBase(L,origin,keys){let b={...origin};if(L.q)addNet(b,unpackNet(L.q[2],keys));for(const r of L.z||[])addNet(b,unpackNet(r[3],keys));L.b=keys===CK?stockBase(b):{w:+b.w||0,f:+b.f||0}}
  function compactDev(L,origin,all,keys,day=farmDay()){
    // Historical v315 prefixes are opaque. New overflow keeps identity and net.
    let prefix=legacyPrefix(all);const e={},d={},known=retiredUnion(all.z,all.ret),seen=new Set(known.map(r=>r[0])),rows=known.filter(r=>!prefix||frontierCmp([r[1],r[0]],prefix)>0);
    for(const id of Object.keys(all.e||{}).sort()){const q=readPN(all.e[id],keys),at=all.d?.[id]||day;
      // An already retired id never contributes its former active counters.
      if(seen.has(id)||prefix&&frontierCmp([at,id],prefix)<=0)continue;
      if(at<day-RETIRE_DAYS){const {o,rev}=netOf(q),code=packNet(o,keys);rows.push(code?[id,at,rev,code]:[id,at,rev])}
      else{e[id]=packPN(q,keys);d[id]=at}
    }
    rows.sort(rowCmp);
    const old=prefix;
    if(rows.length>RETIRE_MAX){const net=unpackNet(prefix?.[2],keys);L.ret=rows.splice(0,rows.length-RETIRE_MAX);for(const r of L.ret){addNet(net,unpackNet(r[3],keys));prefix=[r[1],r[0],packNet(net,keys)]}}
    else delete L.ret;
    if(L.ret&&old)L.legacy=old;else delete L.legacy;
    L.e=e;L.d=d;if(rows.length)L.z=rows;else delete L.z;if(prefix)L.q=prefix;else delete L.q;
    L.v=2;rebuildDeviceBase(L,origin,keys);
  }
  const legacyPrefix=L=>L.ret?L.legacy||null:L.q||null;
  function mergedDev(A,B,keys){const q=prefixPick(legacyPrefix(A),legacyPrefix(B));let e=pairs(A.e,B.e,keys),d=maxMap(A.d,B.d),z=retiredUnion(A.z,B.z,A.ret,B.ret);
    if(q){
      // An evicted identity is no longer in z. A stale old generation
      // cannot claim its previous balance even if it has a later local day.
      // Preserve known live/retired IDs at the winning prefix and IDs issued
      // after its cutoff. Unknown older identities are the bounded-offline
      // loss case; counting them could re-credit a permanently folded net.
      const common=L=>legacyPrefix(L)&&frontierCmp(legacyPrefix(L),q)===0&&String(legacyPrefix(L)[2]||'')===String(q[2]||'');
      const known=new Set();for(const L of [A,B])if(common(L)){for(const id of Object.keys(L.e||{}))known.add(id);for(const r of retiredUnion(L.z,L.ret))known.add(r[0])}
      const born=id=>{const m=String(id).match(/:(\d+):\d+$/);return m?+m[1]:0};
      const allowed=id=>known.has(id)||born(id)>n0(q[0]);
      e=Object.fromEntries(Object.entries(e).filter(([id])=>allowed(id)));d=Object.fromEntries(Object.entries(d).filter(([id])=>Object.prototype.hasOwnProperty.call(e,id)));z=z.filter(r=>allowed(r[0]))
    }return {e,d,z,q}
  }
  function selfDev(L){const raw=fDev(),matches=id=>id===raw||id.startsWith(raw+':'),live=Object.keys(L.e||{}).filter(matches).sort((a,b)=>n0(L.d?.[b])-n0(L.d?.[a])||lex(b,a));if(live.length)return live[0];
    const z=retiredUnion(L.z,L.ret).filter(r=>matches(r[0]));
    const day=Math.max(farmDay(),n0(L.q?.[0])+1);let i=1;const used=new Set(z.map(r=>r[0]));while(used.has(raw+':'+day+':'+i))i++;return raw+':'+day+':'+i
  }
  function pnAdd(L,id,n){L.e||={};L.d||={};const dev=selfDev(L),keys=deviceKeys(id),D=readPN(L.e[dev],keys),old=D[id],r=D[id]=[n0(old?.[0]),n0(old?.[1])];r[n>=0?0:1]+=Math.abs(n);L.e[dev]=packPN(D,keys);L.d[dev]=Math.max(farmDay(),n0(L.q?.[0])+1)}
  function pnSum(L,id){const keys=deviceKeys(id);return Object.values(L.e||{}).reduce((a,d)=>{const r=readPN(d,keys)[id];return a+n0(r?.[0])-n0(r?.[1])},0)}
  function putVar(a,x){x=Math.floor(x);while(x>=128){a.push(x%128+128);x=Math.floor(x/128)}a.push(x)}
  function getVar(a,p){let v=0,m=1;while(p.i<a.length&&m<2**56){const x=a.charCodeAt(p.i++);v+=(x&127)*m;if(x<128)return v;m*=128}throw Error('farm archive invalid')}
  // Crop indexes are permanent: CK may only append. Codec v1 supports 32
  // crop types; migrate/version the codec before exceeding that count.
  const packedCrop=(k,c,n)=>k+32*CK.indexOf(c)+1024*(n-1);
  const unpackCrop=z=>({k:z%32,c:CK[Math.floor(z/32)%32],n:Math.floor(z/1024)+1});
  function bytes64(a){let out='';for(let i=0;i<a.length;i+=4096)out+=String.fromCharCode(...a.slice(i,i+4096));return btoa(out)}
  function readArchive(z){const out={};if(!z?.s)return out;const a=atob(z.s),p={i:0};let t=+z.t;
    while(p.i<a.length){t+=getVar(a,p);const {k,c,n}=unpackCrop(getVar(a,p));if(k<MAXP&&c&&n)out[k+':'+t]=[c,n,'',0]}return out}
  // Active receipt map is losslessly encoded for storage. Logical keys remain
  // k:t, values remain [crop, quantity, device, harvest day].
  const activeCache=new WeakMap();
  function readActive(h){if(!h?.s)return h||{};if(activeCache.has(h))return activeCache.get(h);const out={},a=atob(h.s),p={i:0};let t=+h.t;
    while(p.i<a.length){t+=getVar(a,p);const {k,c,n}=unpackCrop(getVar(a,p)),dev=h.d[getVar(a,p)],z=getVar(a,p),day=Math.floor(t/DAY_MS)+(z%2?-(z+1)/2:z/2);
      if(k<MAXP&&c&&n)out[k+':'+t]=[c,n,dev,day]}
    activeCache.set(h,out);return out;
  }
  function packActive(h){const rows=Object.entries(h).map(([id,r])=>{const [k,t]=id.split(':').map(Number);return {k,t,c:r[0],n:r[1],dev:String(r[2]||''),day:r[3]}}).sort((a,b)=>a.t-b.t||a.k-b.k);if(!rows.length)return {};
    const d=[...new Set(rows.map(r=>r.dev))].sort(),a=[],t0=rows[0].t;let prev=t0;
    for(const r of rows){putVar(a,r.t-prev);prev=r.t;putVar(a,packedCrop(r.k,r.c,r.n));putVar(a,d.indexOf(r.dev));const diff=r.day-Math.floor(r.t/DAY_MS);putVar(a,diff>=0?diff*2:-diff*2-1)}
    const out={t:t0,d,s:bytes64(a)};activeCache.set(out,h);return out;
  }
  // Only the same k:t shares a receipt. Higher yield wins (fully tended crop);
  // tie: lexicographically smaller device. Archive status always wins over age.
  const receiptPick=(a,b)=>{if(!a)return b;if(!b)return a;const a0=+a[1]||0,b0=+b[1]||0,c=a0!==b0?(a0>b0?a:b):String(a[0])!==String(b[0])?(String(a[0])<String(b[0])?a:b):String(a[2])<=String(b[2])?a:b;
    const day=!a[3]||!b[3]?0:Math.min(+a[3],+b[3]);return [c[0],Math.max(a0,b0),day?String(c[2]||''):'',day]};
  function receiptUnion(...maps){const out={};for(const m of maps)for(const [id,r] of Object.entries(m||{}))if(Array.isArray(r)&&CROPS[r[0]]&&n0(r[1]))out[id]=receiptPick(out[id],r);return out}
  // ha is a per-plot archived planting-time frontier. hb encodes sparse
  // per-plot crop totals and harvest XP, not individual archived receipts.
  function readHB(code){const rows=Array.from({length:MAXP},()=>({q:{},x:0}));if(!code)return rows;const a=atob(code),p={i:0};
    while(p.i<a.length){const k=getVar(a,p),x=getVar(a,p),len=getVar(a,p),q={};for(let i=0;i<len;i++){const c=CK[getVar(a,p)],n=getVar(a,p);if(c&&n)q[c]=n}if(k<MAXP)rows[k]={q,x}}return rows}
  function packHB(rows){const a=[];for(let k=0;k<MAXP;k++){const r=rows[k],ks=CK.filter(c=>n0(r?.q?.[c]));if(!ks.length&&!r?.x)continue;putVar(a,k);putVar(a,n0(r?.x));putVar(a,ks.length);for(const c of ks){putVar(a,CK.indexOf(c));putVar(a,n0(r.q[c]))}}return a.length?bytes64(a):''}
  const haOf=S=>Array.from({length:MAXP},(_,k)=>n0(S.ha?.[k]));
  function hbCmp(a,b){return n0(a.x)-n0(b.x)||totalMap(a.q)-totalMap(b.q)||lex(stableF(a),stableF(b))}
  function mergeHB(S,T){const A=haOf(S),B=haOf(T),X=readHB(S.hb),Y=readHB(T.hb),ha=[],hb=[],source=[];
    for(let k=0;k<MAXP;k++){
      ha[k]=Math.max(A[k],B[k]);
      const cmp=A[k]-B[k]||hbCmp(X[k],Y[k])||lex(S.vb?.['p'+k]||'',T.vb?.['p'+k]||'');
      source[k]=cmp>=0?0:1;hb[k]=source[k]?Y[k]:X[k];
    }return {ha,hb,source}}
  function foldOne(ha,hb,k,t,r){const v=hb[k];v.q[r[0]]=(v.q[r[0]]||0)+r[1];v.x+=CROPS[r[0]].xp;ha[k]=Math.max(ha[k],t)}
  // Exact cold receipts. Never infer a shared prefix from the newest time alone.
  const coldCache=new WeakMap();
  function cold(s){
    const z=s?.cold,out={h:{},grade:{},stock:{},extra:{},xp:0};
    if(!z?.s)return out;
    if(coldCache.has(z))return coldCache.get(z);
    // Grade zero never contributes to the variant ledger. Only real variants
    // need an explicit distinction between legacy and graded harvests.
    // One run encodes equal crop/quantity/grade and a constant time step in one bed.
    const a=atob(z.s),p={i:0};
    while(p.i<a.length){
      let t=+z.t+getVar(a,p);
      const w=getVar(a,p),{k,c,n}=unpackCrop(Math.floor(w/2)),len=getVar(a,p),step=len>1?getVar(a,p):0;
      if(!c||k>=MAXP||!len||len>65535||!Number.isSafeInteger(t)||len>1&&!step)throw Error('farm receipt');
      for(let i=0;i<len;i++,t+=step){
        const id=k+':'+t,r=out.h[id]=[c,n,'',0];
        out.stock[c]=(out.stock[c]||0)+n;out.xp+=CROPS[c].xp;
        if(w%2&&quality(k,t)){out.grade[id]=1;addGrade(out.extra,id,r)}
      }
    }
    coldCache.set(z,out);return out;
  }
  function packCold(h,g){
    let t0=Infinity;const a=[],groups=new Map();
    for(const id of Object.keys(h)){
      const [k,t]=id.split(':').map(Number),r=h[id],w=2*packedCrop(k,r[0],r[1])+(g[id]||!quality(k,t)?1:0);
      if(!groups.has(w))groups.set(w,[]);
      groups.get(w).push(t);t0=Math.min(t0,t);
    }
    for(const w of [...groups.keys()].sort((x,y)=>x-y)){
      const times=groups.get(w).sort((x,y)=>x-y);
      for(let i=0;i<times.length;){
        const t=times[i],step=times[i+1]-t;let len=1;
        while(len<65535&&times[i+len]===t+step*len)len++;
        putVar(a,t-t0);putVar(a,w);putVar(a,len);if(len>1)putVar(a,step);
        i+=len;
      }
    }
    return {t:t0,s:bytes64(a)};
  }
  function setReceipts(S,all,day=farmDay(),front=haOf(S),rows=readHB(S.hb),fold=true){
    const retired=cold(S).h,h={},archive={},by=Array.from({length:MAXP},()=>[]);
    for(const [id,r] of Object.entries(all||{})){const [k,t]=id.split(':').map(Number);if(Number.isInteger(k)&&k>=0&&k<MAXP&&Number.isSafeInteger(t)&&t>front[k])by[k].push({id,t,r})}
    for(let k=0;k<MAXP;k++){let blocked=false;for(const {id,t,r} of by[k].sort((a,b)=>a.t-b.t)){
      // Fold only an expired prefix; a younger receipt must not be hidden
      // when a later, independently received receipt has an earlier day.
      if(retired[id]){archive[id]=receiptPick(retired[id],r);continue}
      if(!r[3]||fold&&!blocked&&r[3]<day-HARVEST_DAYS)archive[id]=r;
      else{blocked=true;h[id]=r.slice(0,4)}
    }}
    if(Object.keys(archive).length){
      const prev=cold(S);S.cold=packCold(receiptUnion(prev.h,archive),{...prev.grade,...S.vh});
    }
    if(S.vh){for(const id of Object.keys(S.vh))if(!h[id])delete S.vh[id];if(!Object.keys(S.vh).length)delete S.vh}
    S.ha=front;S.hb=packHB(rows);S.h=packActive(h);delete S.a
  }
  function migrateHarvest(S){if(!S.a?.s){delete S.a;return}const old=readArchive(S.a),all=receiptUnion(old,readActive(S.h)),ha=haOf(S),hb=readHB(S.hb);
    // Legacy b already includes every exact archived receipt. Subtract
    // before deriving stock from the replacement per-plot summary.
    for(const r of Object.values(old))S.b[r[0]]=(+S.b[r[0]]||0)-r[1];
    const frontier=ha.slice();for(const id of Object.keys(old)){const [k,t]=id.split(':').map(Number);frontier[k]=Math.max(frontier[k],t)}
    const h={};for(const [id,r] of Object.entries(all)){const [k,t]=id.split(':').map(Number);if(t>frontier[k])h[id]=r}
    // Include even a still-active older receipt during migration, to retain
    // all value previously present in the reviewed v259 ledger.
    for(const [id,r] of Object.entries(all).sort((a,b)=>+a[0].split(':')[1]-+b[0].split(':')[1])){const [k,t]=id.split(':').map(Number);if(t<=frontier[k]&&t>ha[k])foldOne(ha,hb,k,t,r)}
    S.ha=ha;S.hb=packHB(hb);S.h=packActive(h);S.b=stockBase(S.b);delete S.a
  }
  function originStock(S){return stockBase(originDev(S,CK))}
  function harvestXP(f){return cold(f.sl).xp+readHB(f.sl?.hb).reduce((a,r)=>a+r.x,0)+Object.values(readActive(f.sl?.h)).reduce((a,r)=>a+CROPS[r[0]].xp,0)}
  function materialStore(f){const S=f.sl,n={...S.b},store={};addNet(n,cold(S).stock);for(const q of Object.values(S.e||{}))addNet(n,netOf(readPN(q,CK)).o);for(const row of readHB(S.hb))addNet(n,row.q);for(const r of Object.values(readActive(S.h)))n[r[0]]=(+n[r[0]]||0)+r[1];for(const c of CK)if(n[c]>0)store[c]=n[c];f.store=store}
  // Legacy guardian day/type/value triples can be decoded for migration.
  // The new internal prefix keeps their credit and prevents stale re-awards.
  const gdIndex=k=>{const m=String(k).match(/^aq:(fert|harvest):(\d{4}-\d{2}-\d{2})$/);return m?Math.floor(Date.parse(m[2])/DAY_MS)*2+(m[1]==='harvest'?1:0):null};
  const gdKey=i=>'aq:'+(i%2?'harvest':'fert')+':'+new Date(Math.floor(i/2)*DAY_MS).toISOString().slice(0,10);
  function readGuard(z){const o={};if(!z)return o;const a=atob(z),p={i:0};let i=0;while(p.i<a.length){i+=getVar(a,p);o[gdKey(i)]=getVar(a,p)}return o}
  // Only the internal old daily archive is bounded. Live aqg.f remains the
  // existing 30-day max receipt map; aqg.w and its device identities unchanged.
  function mergeGuardPrefix(a,b){const p={};for(const k of ['f','h']){const x=a?.[k],y=b?.[k],r=!x?y:!y?x:n0(x[0])>n0(y[0])?x:n0(y[0])>n0(x[0])?y:n0(x[1])>=n0(y[1])?x:y;if(r)p[k]=Array.isArray(r)?r.slice(0,2):[n0(r?.[0]),n0(r?.[1])]}return p}
  const guardKeyKind=i=>i%2?'h':'f';
  const prefixGuardTotal=f=>Object.values(f.rl?.gp||{}).reduce((a,r)=>a+n0(r?.[1]),0);
  const guardAllF=f=>maxMap(readGuard(f.rl?.ga),f.aqg?.f);
  function guardSplit(f,all,prefix=f.rl.gp||{}){
    const p=mergeGuardPrefix(prefix,null),current=guardianFert(all),live={};
    for(const [k,n] of Object.entries(all).sort((a,b)=>(gdIndex(a[0])??Infinity)-(gdIndex(b[0])??Infinity))){const i=gdIndex(k);if(i==null){if(Object.prototype.hasOwnProperty.call(current,k))live[k]=n;continue}
      const kind=guardKeyKind(i),old=p[kind];if(old&&i<=n0(old[0]))continue;
      if(Object.prototype.hasOwnProperty.call(current,k))live[k]=n;
      else p[kind]=[i,n0(old?.[1])+n0(n)]
    }
    f.aqg||={};f.aqg.f=live;if(Object.keys(p).length)f.rl.gp=p;else delete f.rl.gp;delete f.rl.ga;
  }
  function waterRaw(f){return (+f.rl.b.w||0)+pnSum(f.rl,'w')+totalMap(f.aqg?.w)}
  function materialResource(f){const R=f.rl;f.water=Math.max(0,waterRaw(f)+n0(R.wFloor));f.fert=Math.max(0,(+R.b.f||0)+pnSum(R,'f')+totalMap(guardAllF(f))+prefixGuardTotal(f))}
  const rankBase=(f,b)=>[n0(f.u),n0(f.xp)];
  const rankTuple=r=>Array.isArray(r)?r.slice(0,2):[n0(r?.[0]),n0(r?.[1])];
  const lex=(a,b)=>a===b?0:a>b?1:-1;
  function rankCmp(a,b,x,y){return (a?.[0]||0)-(b?.[0]||0)||(a?.[1]||0)-(b?.[1]||0)||lex(stableF(x),stableF(y))}
  function initLedger(f){
    normEggRow(f);if(f.log&&(!Array.isArray(f.log)||f.log.some(x=>x==null)))f.log=Object.values(f.log).filter(x=>x&&typeof x==='object');
    if(!Array.isArray(f.p)||f.p.length!==MAXP)f.p=Array.from({length:MAXP},(_,k)=>f.p?.[k]||0);if(!Array.isArray(f.hk)||f.hk.length!==MAXP)f.hk=Array.from({length:MAXP},(_,k)=>n0(f.hk?.[k]));
    const legacy=!f.sl;
    if(legacy){const b=stockBase(f.store);f.sl={b,e:{},h:{},m:rankBase(f,b),v:2}}
    liftDevice(f.sl,CK);migrateHarvest(f.sl);
    if(!f.rl){const w=guardianWater(f.aqg?.w||{}),g={...f.aqg?.f};if(f.aqg)f.aqg={...f.aqg,w};const b={w:(+f.water||0)-totalMap(w),f:(+f.fert||0)-totalMap(g)};f.rl={b,e:{},m:rankBase(f,b),v:2};if(f.aqg)guardSplit(f,g)}
    if(!f.xl)f.xl={b:n0(f.xp),e:{}};else if(legacy)f.xl={...f.xl,b:Math.max(n0(f.xl.b),n0(f.xp)-totalMap(f.xl.e)),e:f.xl.e||{}};
    liftDevice(f.rl,['w','f']);f.sl.e||={};f.sl.h||={};f.rl.e||={};f.sl.m=rankTuple(f.sl.m||rankBase(f,originStock(f.sl)));f.rl.m=rankTuple(f.rl.m||rankBase(f,originResource(f.rl)));if(!f.sl.ha)f.sl.ha=haOf(f.sl);for(let k=0;k<MAXP;k++)f.hk[k]=Math.max(f.hk[k],n0(f.sl.ha[k]));
    return f;
  }
  // Spend only on the server-confirmed snapshot. A retry works on a fresh copy;
  // do not publish, animate or reward the live account from inside the callback.
  const availableOnline=()=>typeof studyConnected!=='function'||studyConnected();
  let trading=false,staging=false;
  async function trade(fn,peer=false){
    // 舊 HTML 可能載到新的 farm.js。不能用舊 kv 存下已付的幫忙或偷摘。
    if(peer&&KV()<388){verMust();return null}
    if(!availableOnline())return null;
    if(tst()){
      if(!peer)return fn(F());
      if(unitCommitting||verForce||economyPaused)return null;
      // 測試帳號沒有雲端交易。失敗時丟棄整份試算，連初始化的日期、次數也不留下。
      const live=sum,draft=cloneF(live),afterCommit=[];
      let answer;
      try{sum=draft;answer=fn(F(),afterCommit)}
      finally{sum=live}
      if(!answer)return answer;
      live.farm=draft.farm;
      if(draft.pet)live.pet=draft.pet;
      for(const notify of afterCommit)notify();
      return answer
    }
    if(trading){toast('正在確認上一筆農場操作，請稍候');return null}
    if(!user||!db||!online||navigator.onLine===false||verForce||economyPaused||unitCommitting){
      toast('這項操作需要連線確認庫存，請連線後再試');return null;
    }
    const account=user,path=base()+'/sum',ref=db.ref(path),same=()=>user===account&&base()+'/sum'===path&&!verForce&&!economyPaused&&!unitCommitting;
    trading=true;
    const timer=setTimeout(()=>{if(same())toast('正在等候同步，請勿重複操作')},8000);
    try{
      const initial367=await timeout(ref.get(),10000);
      if(!same()||!availableOnline()||!online)return null;
      const src=cloneF(sum),stamp=srvNow();let answer,afterCommit;
      let first367=true;
      const result=await ref.transaction(remote=>{
        // Firebase 首輪可能沒有快取。只在首次空快照採用剛讀到的資料，衝突重算以伺服器為準。
        if(peer&&first367&&remote==null)remote=initial367.val();
        first367=false;
        answer=null;
        if(!same()||!availableOnline()||!online||(+remote?.kv||0)>KV()||n0(remote?.farm?.restoreAt)>n0(src.farm?.restoreAt))return;
        const prev=sum;
        try{
          staging=true;
          sum=sumMergePure(src,remote||{});
          const f=F();
          if(peer&&n0(src.farm?.io367?.rev)>n0(remote?.farm?.io367?.rev))return;
          afterCommit=[];
          answer=peer?fn(f,afterCommit):fn(f);
          if(!answer)return;
          f.u=Math.max(f.u||0,stamp);
          sum.kv=KV();sum.sy=stamp;
          const payload=fbCleanSum(cloneF(sum));
          return typeof cloudSum338==='function'?cloudSum338(payload):payload;
        }finally{sum=prev;staging=false}
      },undefined,false);
      if(!same())return null;
      const latest=result.snapshot.val();
      if((+latest?.kv||0)>KV()){verMust();return null}
      if(latest){mergeSum(latest);saveSum(false)}
      if(!result.committed){toast('庫存或進度已變更，請重新確認');return null}
      for(const notify of afterCommit)notify();
      return answer;
    }catch(err){if(same())toast('農場操作未確認，請先核對同步後的庫存');return null}
    finally{clearTimeout(timer);trading=false}
  }
  function stockChange(f,id,n,sale=false){if(n<0&&!availableOnline())return false;if(!f||!CROPS[id]||!Number.isFinite(n)||!n)return false;initLedger(f);if(n<0&&(f.store[id]||0)<-n)return false;if(n<0&&f.vbook)useGrades(f,portions(f,id,-n,sale).use);pnAdd(f.sl,id,n);materialStore(f);return true}
  function resChange(f,id,n){if(n<0&&!availableOnline())return false;if(!f||!n)return false;initLedger(f);if(n<0&&(id==='w'?f.water:f.fert)<-n)return false;pnAdd(f.rl,id,n);materialResource(f);return true}
  function recordHarvest(f,k,P,n){initLedger(f);const id=k+':'+P.t;if(Math.max(f.hk[k],n0(f.sl.ha?.[k]))>=P.t||readActive(f.sl.h)[id])return false;
    const h={...readActive(f.sl.h),[id]:[P.c,n,fDev(),farmDay()]};f.sl.h=packActive(h);f.hk[k]=Math.max(f.hk[k],P.t);materialStore(f);return true}
  function compactLedger(f){initLedger(f);for(let k=0;k<MAXP;k++)if(f.p[k]&&n0(f.p[k].t)<=f.hk[k])f.p[k]=0;const origin=originStock(f.sl),receipts=readActive(f.sl.h);compactDev(f.sl,origin,f.sl,CK);setReceipts(f.sl,receipts);const r0=originResource(f.rl);compactDev(f.rl,r0,f.rl,['w','f']);if(f.aqg||f.rl.ga||f.rl.gp){f.aqg||={};f.aqg.w=guardianWater(f.aqg.w||{});guardSplit(f,guardAllF(f))}materialStore(f);materialResource(f);return f}
  const farmCompactSeen=new WeakMap();
  function F() {
    if (!sum) return null;
    /* 2026-11-27 雲端讀回來的田有時是「物件」不是陣列（例如中間有空格）：轉回陣列，不能當成沒有農場整個重開（會把菜弄不見） */
    if (sum.farm && sum.farm.p && typeof sum.farm.p === 'object' && !Array.isArray(sum.farm.p)) { const o = sum.farm.p; sum.farm.p = Array.from({ length: MAXP }, (_, k) => o[k] || 0); }
    if (!sum.farm || !Array.isArray(sum.farm.p)) sum.farm = { xp: 0, water: START_WATER, fert: 1, p: Array(MAXP).fill(0), store: {}, log: [], u: 0, b: Date.now() };   // 新開的空農場：u 0、b 記開農場的時間（跟雲端合併時，雲端原本的農場不會被這份空的蓋掉）
    const f = sum.farm; f.store = f.store || {}; f.log = f.log || [];
    if(farmCompactSeen.get(f)!==farmDay()||!f.sl||!f.rl){compactLedger(f);farmCompactSeen.set(f,farmDay())}alignStealChoice(f);
    if (!f.discoveryVersion) {
      f.discovery = { ...f.discovery };
      for (const id of CK) if (f.store[id] > 0) f.discovery[id] = 1;
      f.discoveryVersion = 1;
    }
    while (f.p.length < MAXP) f.p.push(0);
    if (tst()) {   // 測試帳號（98、99）：水、肥料用不完，農場直接升到最高解鎖等級（32 塊田、所有種子）
      if ((f.water || 0) < 999) resChange(f,'w',999-(f.water||0)); if ((f.fert || 0) < 99) resChange(f,'f',99-(f.fert||0));
      if (lvOf(f.xp).lv < TOP_LV) { let x = 0; for (let l = 1; l < TOP_LV; l++) x += xpNeed(l); f.xp = Math.max(f.xp || 0, x);f.xl.b=Math.max(f.xl.b||0,f.xp-totalMap(f.xl.e)-harvestXP(f)); }
    }
    return f;
  }
  const coins = () => (PET.P() && PET.P().coin) || 0;
  function addCoin(n) { const p = PET.P(); if (p) PET.coinAdd(p, n); }   // 記在寵物的金幣帳本（換平板、同步都不會不見）
  /* 公開給同學看的農場（farm/座號）：
     2026-11-27 同學反映「自己明明沒種菜，別人看他的農場卻有」：公開的那份只在「這台按了農場的東西」1 秒後才上傳，
     收成完馬上關掉、斷網、或是別台平板改了農場，公開的那份就停在舊的樣子，同學看到的是好幾天前的菜（還幫不存在的菜澆水）。
     改成：① 每次進度上傳雲端成功後，都用「合併好的最新農場」檢查一次，跟上次公開的不一樣就重新公開；每次打開平台第一次一定公開
           ② 離開／切到背景時，還沒送出的那份馬上送出
           ③ 上傳的內容先整理過（不會有 undefined、NaN 讓上傳失敗） */
  let pubT = 0, pubSig = '';
  function pubNow(force) {
    if (!user || !sum) return; const f = F(); if (!f) return;
    const choice = choiceForAccount();
    if (!choice) return;
    const v = JSON.parse(JSON.stringify(publicWithChoice({ io367:public367(f.io367), xp: f.xp | 0, p: f.p.slice(0, MAXP).map(x => x || 0), d: fdS() }, null, choice)));
    const sg = user.seat + '|' + JSON.stringify(v); if (!force && sg === pubSig) return; pubSig = sg;
    v.t = Date.now(); enqueue(`${ROOT}/farm/${user.seat}`, v, true);
  }
  function pubFlush() { if (pubT) { clearTimeout(pubT); pubT = 0; pubNow(true); } }
  function save() {
    const f = F(); f.u = Date.now(); saveSum(true);
    clearTimeout(pubT); const seat = user?.seat;
    pubT = setTimeout(() => { pubT = 0; if (user?.seat === seat) pubNow(true); }, 1000);
  }
  function markExpandedPlot(f, k) {
    if (k >= MAIN_PLOTS) (f.expandedPlots ||= {})[k] = 1;
  }
  function addXp(n, uniqueKey, sharedHarvest=false) {
    const f = F(), b = lvOf(f.xp).lv;
    if (!tst()&&!sharedHarvest) { const D = uniqueKey || (typeof DEV !== 'undefined' ? DEV : 'x'); if (!f.xl) f.xl = { b: f.xp || 0, e: {} }; f.xl.e = f.xl.e || {}; f.xl.e[D] = (f.xl.e[D] || 0) + n; }   // 農場經驗記帳：每台各記加了多少，合併時加起來（2026-11）
    f.xp = (f.xp || 0) + n; const a = lvOf(f.xp).lv;
    if (!staging && a > b) setTimeout(() => {
      const un = CK.filter(k => CROPS[k].lv > b && CROPS[k].lv <= a).map(k => CROPS[k].n), more = plotsFor(a) - plotsFor(b);
      toast(`🎉 農場升到 Lv.${a}！` + (un.length ? `可以種：${un.join('、')}` : '') + (more ? `　多了 ${more} 塊田！` : '')); try { sfx.ticket(); confetti(60); } catch (e) { }
    }, 600);
  }
  /* 自己的裝飾 */
  function fdMe() { if (!sum) return { own: {}, s: fdNorm() }; const d = sum.fdc = sum.fdc || {}; d.own = d.own || {}; if (!Array.isArray(d.s) || d.s.length !== FD_SLOT.length) d.s = Array.from({ length: FD_SLOT.length }, (_, k) => (d.s && d.s[k]) || ''); return d; }
  const fdHas = id => !!FD[id] && ((tst()&&!id.startsWith('fm-ny')&&id!=='fm-xmastree') || !!fdMe().own[id] || (id === 'fd-barn' && lvOf(F().xp).lv >= 40));
  const fdPrice = id => FD[id][3] ?? FD_SZ[FD[id][1]][1];
  const fdUnlocked = id => !FD[id][4] || !!sum?.egg?.[FD[id][4]] || tst();
  const fdS = () => fdMe().s.map(id => fdHas(id) ? id : '');
  /* 隱藏成就給的裝飾：直接放進「買過的」 */
  function fdGrant(id) { if (!FD[id] || !sum) return false; const D = fdMe(); if (D.own[id]) return false; D.own[id] = 1; D.u = Date.now(); saveSum(true); return true; }
  let fdK = 0;
  /* 裝飾預覽：把這件放進選好的位置（同一件原本放別處的先拿開），看整個農場的樣子，再決定要不要買 */
  function fdTry(id, k) {
    const [n, z] = FD[id], pr = fdPrice(id), T = tst(), c = coins(), lack = !T && c < pr ? pr - c : 0, d = fdS().slice(), at = d.indexOf(id);
    if (at >= 0) d[at] = ''; d[k] = id;
    return new Promise(res => {
      const w = document.createElement('div'); w.className = 'pmod pask fdtry';
      w.innerHTML = `<div class="pmc"><div class="pmh2">👀 擺擺看：${n}</div><div class="fdpv">${farmSVG(F(), { d })}</div>
        <div class="ptryi">放在位置 ${k + 1}${lack ? `<br><b>你現在有 🪙${c}</b>` : ''}</div>
        <div class="pbtns"><button class="go" data-a="1"${lack ? ' disabled' : ''}>${lack ? `金幣不夠，還差 🪙${lack}` : `🪙 ${pr} 買下並放上去`}</button><button class="gray pmx" data-a="0">先不要</button></div></div>`;
      document.body.appendChild(w);
      w.querySelectorAll('[data-a]').forEach(b => tap(b, () => { if (b.disabled) return; w.remove(); res(b.dataset.a === '1'); }));
      tap(w, e => { if (e.target === w) { w.remove(); res(false); } });
    });
  }
  function decoModal() {
    const m = modal('<div id="fdm"></div>');   // 每次都重新拿 fdMe()：同步時 sum.fdc 可能被換成合併後的新物件
    const set = () => { fdMe().u = Date.now(); save(); paint(); try { if (window.paintNavs) paintNavs(); } catch (e) { } draw(); };
    function draw() {
      const D = fdMe(), c = coins(), T = tst(), sl = FD_SLOT[fdK], cur = fdS()[fdK];
      const card = id => { const [n, z] = FD[id], Z = FD_SZ[z], has = fdHas(id), here = cur === id, at = D.s.indexOf(id), fit = fdFits(id, fdK);
        const btn = here ? `<button class="fdb off" data-off="${id}">收起來</button>` : !fit ? `<button class="fdb no" disabled>位置 ${fdK + 1} 放不下</button>`
          : has ? `<button class="fdb put" data-put="${id}">${at >= 0 ? `從位置 ${at + 1} 搬過來` : `放在位置 ${fdK + 1}`}</button>`
          : !fdUnlocked(id) ? '<small>先找到農場的螢火蟲彩蛋</small>'
          : `<button class="fdb buy" data-buy="${id}">🪙 ${fdPrice(id)}${!T && c < fdPrice(id) ? '<small>先看看</small>' : '<small>擺擺看</small>'}</button>`;   // 2026-11-26 金幣不夠也能先擺擺看
        return `<div class="fdc${here ? ' on' : ''}${has ? '' : ' lock'}${fit ? '' : ' nofit'}"><i class="fdz ${z}">${Z[0]}</i><img src="${fdArt(id)}" alt="" draggable="false"><b>${n}</b>${at >= 0 && !here ? `<small>在位置 ${at + 1}</small>` : ''}${btn}</div>`; };
      m.querySelector('#fdm').innerHTML = `<div class="pmh">🏡 農場裝飾　<small>🪙 ${T ? '∞' : c}</small></div>
        <div class="fdpv">${farmSVG(F(), { d: fdS(), slots: fdK })}</div>
        <div class="fdsl">${FD_SLOT.map((s, k) => `<button data-k="${k}" class="${k === fdK ? 'on' : ''}"><b>${k + 1}</b>${FD_SZ[s[2]][0]}位置<small>${fdS()[k] ? FD[fdS()[k]][0] : '空的'}</small></button>`).join('')}</div>
        <div class="fdtip">先點上面的數字選位置，再選要放的裝飾。位置 ${fdK + 1} 放得下${sl[2] === 'L' ? '大、中、小' : '中、小'}的裝飾。</div>
        <div class="fdg">${Object.keys(FD).filter(id => !FD[id][2] || fdHas(id)).sort((a, b) => (fdFits(b, fdK) - fdFits(a, fdK))).map(card).join('')}</div>
        <button class="pmx">好了</button>`;
      m.querySelectorAll('.fdsl [data-k]').forEach(b => tap(b, () => { fdK = +b.dataset.k; draw(); }));
      tap(m.querySelector('.fdpv'), e => { const g = e.target.closest('[data-fs]'); if (g) { fdK = +g.dataset.fs; draw(); } });
      m.querySelectorAll('[data-put]').forEach(b => tap(b, () => { const D = fdMe(), id = b.dataset.put, at = D.s.indexOf(id); if (at >= 0) D.s[at] = ''; D.s[fdK] = id; snd(660); set(); }));
      m.querySelectorAll('[data-off]').forEach(b => tap(b, () => { fdMe().s[fdK] = ''; snd(400); set(); }));
      m.querySelectorAll('[data-buy]').forEach(b => tap(b, async () => { const id = b.dataset.buy, [n] = FD[id], pr = fdPrice(id), slot = fdK, account = user;
        if (!fdUnlocked(id) || document.querySelector('.fdtry')) return;
        if (!(await fdTry(id, slot)) || user !== account || !m.isConnected) return;
        const D = fdMe(); if (id.startsWith('fm-ny')||id==='fm-xmastree'||(fdHas(id) && !T)) return;
        if(!T&&!await pay330(()=>{
          if(fdHas(id)||!PET.coinSpendOnce(PET.P(),'farm_'+id,pr))return false;
          fdMe().own[id]=1;return true
        },()=>user===account&&m.isConnected))return;
        fdMe().own[id] = 1; fdMe().s[slot] = id; logAdd(`🏡 買了「${n}」裝飾農場`); try { sfx.ticket(); confetti(30); toast(`🎉 買到「${n}」了！`); } catch (e) { } set(); }));
      tap(m.querySelector('.pmx'), () => m.remove());
      if(typeof fixLongShop==='function')fixLongShop(m.querySelector('#fdm'),()=>m.remove(),['.pmh','.fdsl']);
    }
    draw();
  }
  const logAdd = t => { const f = F(); f.log.unshift({ t: Date.now(), m: t }); f.log = f.log.slice(0, 20); };

  // Guardian water uses one monotone counter per device. Daily fertilizer receipts expire after 30 days.
  function guardianWater(L){const out={...L};let old=0;for(const k of Object.keys(out)){if(!/^aq:\d{4}-\d{2}-\d{2}:/.test(k))continue;old+=+out[k]||0;delete out[k]}if(old)out['aq:legacy']=Math.max(+out['aq:legacy']||0,old);return out}
  function guardianFert(L){const out={...L},d=new Date();d.setDate(d.getDate()-30);const cut=dkey(d);for(const k of Object.keys(out)){const m=k.match(/^aq:(?:fert|harvest):(\d{4}-\d{2}-\d{2})$/);if(m&&m[1]<cut)delete out[k]}return out}
  function guardianCompactFarm(f){if(f?.aqg){f.aqg={...f.aqg};if(f.aqg.w)f.aqg.w=guardianWater(f.aqg.w);if(f.aqg.f)f.aqg.f=guardianFert(f.aqg.f)}return f}
  function nyGrant371(f,t){
    f.aqg||={};
    for(const [k,n] of [['w',27],['f',7]])(f.aqg[k]||={}).ny27=n;
    materialResource(f);f.u=Math.max(f.u||0,t)
  }
  function xmasGrant(kind,day){return xmasGrantOn(F(),kind,day)}
  function xmasGrantOn(f,kind,day){
    if(!['w','f'].includes(kind)||!/^202[67]-\d{2}-\d{2}$/.test(day)||day<'2026-12-20'||day>'2027-01-03')return false;
    if(!f?.rl)return false;const cfg=window.XMAS_MODEL?.XMAS_CFG,n=kind==='w'?(cfg?.water||8):(cfg?.fert||3),key='xm:'+day;f.aqg||={};const L=f.aqg[kind]||={};
    if(+L[key]>=n)return false;L[key]=n;materialResource(f);f.u=Date.now();return true
  }
  function guardGrant(kind,key,n){const f=F();if(!f||!['w','f'].includes(kind)||!n)return 0;f.aqg ||= {};const L=f.aqg[kind] ||= {};if(kind==='w')key='aq:'+DEV;else{const i=gdIndex(key),p=i==null?null:f.rl.gp?.[guardKeyKind(i)];if(p&&i<=p[0])return 0}const old=kind==='f'?Math.max(+L[key]||0,+readGuard(f.rl?.ga)[key]||0):+L[key]||0,add=kind==='w'?n:Math.max(0,n-old);if(!add)return 0;L[key]=old+add;materialResource(f);f.u=Date.now();return add}
  /* 練習答對：💧 +1（learn.html 的 finish 會呼叫） */
  function gain(res) {
    if (res !== 'ok' && res !== 'ok2') return 0; const f = F(); if (!f) return 0;
    if ((f.water || 0) >= WATER_MAX) return 0;   // 2026-11-23 起水滴沒有上限（WATER_MAX＝Infinity）
    // 兩台離線用掉同一批水後，從畫面可用的 0 開始入帳。相同缺口合併取大，不重補。
    const gap=-waterRaw(f);
    if(gap>n0(f.rl.wFloor))f.rl.wFloor=gap;
    const before=f.water;
    if(!resChange(f,'w',1)||f.water<=before)return 0;
    if (round) round.fw = (round.fw || 0) + 1; return 1;
  }
  /* 一輪練完：10 題答對 8 題送肥料 */
  function endRound(first, N) {
    const f = F(); if (!f) return '';
    let fert = round?.afert||0; if (N >= 10 && first >= 8) { resChange(f,'f',1); fert += 1; saveSum(true); }
    const w = round && round.fw || 0; if (!w && !fert) return '';
    return `<div class="tkget farmend">🌾 農場：💧 拿到 ${w} 滴水${fert ? '・🧴 拿到 '+fert+' 包肥料！' : ''}</div>`;
  }

  /* ───────── 我的農場 ───────── */
  let curK = -1, tickT = 0, activeZone = 0, farmSeat;
  let narrowField = false;
  const zoomOn = () => activeZone === 0 && LS.get('learn601_fzoom', narrowField), zoomSet = v => LS.set('learn601_fzoom', v);   // 手機預設放大
  // 首頁與農場共用第一次等待。重畫不重設期限，逾時後收件仍在背景繼續。
  let firstFarm=null;
  function waitForFarm(){
    if(rows382||!availableOnline())return null;
    if(firstFarm?.account===user)return firstFarm.done?null:firstFarm.ready;
    const state=firstFarm={account:user};
    state.ready=new Promise(resolve=>{
      const timer=setTimeout(finish,2350); // 留時間給 SVG 排版
      function finish(){
        clearTimeout(timer);
        state.done=true;
        resolve()
      }
      state.finish=finish;
      reconcile367().then(finish,finish)
    });
    return state.ready
  }
  // 監聽快照可能比私人收件交易早到。預覽只用於畫面，操作仍讀 F()。
  function ownerPreview(){
    const own=F(),me=user.seat;
    if(!rows382)return own;
    const index=visitIndex(rows382);
    return index.has(me)?effectiveFarm(me,{...rows382,[me]:own},index):own
  }
  async function page(C) {
    const account=user,ready=waitForFarm();
    if(ready){
      const marker=el('div','ld','讀取農場中…');
      C.textContent='';C.append(marker);
      await ready;
      if(user!==account||firstFarm?.ready!==ready||!marker.isConnected||marker.parentNode!==C)return
    }
    const f = F(), L = lvOf(f.xp);
    if (farmSeat !== user?.seat || L.lv < zones[activeZone].level) { activeZone = 0; curK = -1; }
    farmSeat = user?.seat;
    if (WK) WK.stop();
    C.innerHTML = `<div class="fhead"><div class="flv"><b id="flv-title"></b><div class="pbar s"><i id="flv-meter"></i></div><small id="flv-detail"></small></div>
        <div class="fres"><span title="水（練習答對 1 題 +1）">💧 <b id="fwater">${f.water || 0}</b></span><span title="肥料（10 題答對 8 題送 1 包）">🧴 <b id="ffert">${f.fert || 0}</b></span><span>🪙 <b id="fcoin">${coins()}</b></span></div><button class="fsm${currentStealOn() ? ' on' : ''}" id="fsm">🥷 偷菜模式：${stealLabel()}</button></div>
      ${night() ? '<div class="fnight">🌙 晚上 10 點到早上 6 點農場休息，作物會繼續長大，明天早上再來照顧吧！</div>' : ''}
      <div id="f100-zones"></div>
      <div class="fmain"><div class="fbox" id="fbox"><div id="fsvg"></div><button class="fzoom" id="fzoom"></button><button class="fphelp" id="fphelp" hidden></button></div>
        <div class="fside"><div class="finfo" id="finfo"></div><div class="fpinfo" id="fpinfo"></div></div>
      <div class="fsum" id="fsum" aria-live="polite"></div>
      <div id="skyShow"></div>
      <div class="fbar" id="fbar"></div></div>
      <div class="frow2"><div class="cd fstore" id="fstore"></div><div class="cd flog" id="flog"></div></div>`;
    const field = C.querySelector('#fbox');
    const main = field.parentElement;
    const isNarrow = () => main.clientWidth < 40 * parseFloat(getComputedStyle(main).fontSize);
    narrowField = isNarrow();
    const layout = new ResizeObserver(() => {
      if (!field.isConnected) return;
      const wasZoomed = zoomOn();
      narrowField = isNarrow();
      if (wasZoomed !== zoomOn()) { paint(); paintZoom(); WK?.place(); }
      field.classList.toggle('compact', field.clientWidth < 24 * parseFloat(getComputedStyle(field).fontSize));
    });
    layout.observe(main);
    layout.observe(field);
    WK = null;
    paint(); paintStore(); paintLog(); info(curK);
    tap(C.querySelector('#fzoom'), () => { zoomSet(!zoomOn()); paint(); paintZoom(); if (WK) WK.place(); }); paintZoom();
    tap(C.querySelector('#fstore'), storeModal); tap(C.querySelector('#fphelp'), () => petTap()); tap(C.querySelector('#fsm'), smToggle);
    WK = walker(field, () => { const p = PET.P(); return p && p.st === 'pet' ? p : null; }, { own: 1, zoom: zoomOn, zone: () => activeZone, auto: () => autoHelp() }); paintPetInfo();
    tap(field, async e => {   // tap：用手指捲動畫面時不會按到田
      if (e.target.closest('.xe-farm-snowman')) return e.target.closest('.xe-farm-snowman').clickSnow();
      if (!e.target.closest('button,[data-k],#fbarn') && WK) {
        const r=WK.el.getBoundingClientRect(), pt=e.changedTouches?.[0]||e;
        if(pt.clientX>=r.left&&pt.clientX<=r.right&&pt.clientY>=r.top&&pt.clientY<=r.bottom)return petTap(true);
      }
      if (!e.target.closest('button,[data-k],#fbarn') && window.XMAS_EGG?.snowAt?.(e)) return;
      if (e.target.closest('#fbarn')) return lvOf(F().xp).lv >= 30 ? orderModal() : storeModal();
      const g = e.target.closest('[data-k]'); if (!g) return;
      const k = +g.dataset.k;
      // 空田直接開選種視窗。等澆水等操作更新說明後，再避開固定導覽列。
      await tapPlot(k);
      if (!C.isConnected || curK !== k || document.querySelector('.fseeds')) return;
      const actions = C.querySelector('#finfo .fact');
      if (actions) actions.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    clearInterval(tickT); tickT = setInterval(() => { if (!document.getElementById('fbox')) return clearInterval(tickT); paint(); paintPetInfo(); if (curK >= 0) info(curK); }, 15000);
    applyInbox().catch(()=>{});
  }
  function switchZone(area) {
    if (!zones[area] || area === activeZone || lvOf(F().xp).lv < zones[area].level) return;
    const old = document.getElementById('ffx');
    if (old) old.textContent='';
    if(WK)WK.busy(0);
    activeZone = area;
    curK = -1;
    paint();
    paintZoom();
    if (WK) WK.place();
    paintPetInfo();
    info(-1);
  }
  function paintProgress(f) {
    const L = lvOf(f.xp), bar = document.getElementById('flv-meter');
    if (!bar) return;
    document.getElementById('flv-title').textContent = '🌾 我的農場 Lv.' + L.lv;
    bar.style.width = (L.lv === TOP_LV ? 100 : L.cur / L.need * 100) + '%';
    document.getElementById('flv-detail').textContent = L.lv === TOP_LV ? '雲海領主・32 格田' : `經驗 ${L.cur} / ${L.need}　下一步：${nextMilestone(L.lv)}`;
    const host = document.getElementById('f100-zones'), signature = L.lv + ':' + activeZone;
    if (host.dataset.state !== signature) {
      host.dataset.state = signature;
      host.innerHTML = zoneButtons(L.lv, activeZone);
      host.querySelectorAll('button:not([disabled])').forEach(b => tap(b, () => switchZone(Number(b.dataset.zone))));
      paintBar();
    }
  }
  // 限制外框寬度以保留 SVG 比例，走動與點選仍使用同一座標系。
  function fitField(box) {
    const vb = box.querySelector('svg.farm').viewBox.baseVal;
    box.parentElement.style.setProperty('--field-ratio', vb.width / vb.height);
  }
  function paint() {
    const box = document.getElementById('fsvg'); if (!box) return;
    if (lvOf(F().xp).lv < zones[activeZone].level) { activeZone = 0; curK = -1; paintZoom(); }
    // 每 15 秒檢查成熟時間。圖面相同時沿用原節點，保留動畫、點選與季節裝飾。
    const preview=ownerPreview();
    const scene = farmSVG(preview, { zoom: zoomOn(), d: fdS(), zone: activeZone });
    if (box._farmScene !== scene || !box.firstElementChild) {
      const old = box.querySelector('#ffx'), kids = old ? [...old.childNodes] : [];
      box.innerHTML = scene;
      fitField(box);
      box._farmScene = scene;
      const nf = box.querySelector('#ffx'); if (nf) kids.forEach(k => nf.appendChild(k));
    }
    try{if(activeZone!==3)window.XMAS_THEME?.farm(box.querySelector('svg'))}catch(_){}
    paintSum(preview); paintBarState();
    const door=document.getElementById('skyShow');
    if(door){
      if(activeZone!==3||lvOf(F().xp).lv<160)door.textContent='';
      else{
        const g=gardenView(F());
        const html=`<button class="skyDoor"><img src="${rareArt(3)}" alt=""><span><b>天空育種室</b><small>種子 ${g.available}</small> <small>幼苗 ${g.buds}</small> <small>星核 ${g.cores}</small></span>${rareNames.map((name,i)=>rareFound(g,i)?`<img src="${rareArt(i)}" alt="${name}">`:'').join('')}</button>`;
        if(!door.firstChild||door.dataset.last!==html){door.innerHTML=html;door.dataset.last=html;tap(door.firstChild,nurseryModal)}
      }
    }
    if (WK) WK.redraw();
    markSel();
    const q = id => document.getElementById(id), f = F();
    paintProgress(f);
    if (q('fwater')) { q('fwater').textContent = f.water || 0; q('ffert').textContent = f.fert || 0; q('fcoin').textContent = coins(); }
  }
  /* 農場摘要：從現在的田地資料直接算（不另外存計數）。點一下就把符合的田框起來一下，並選第一塊 */
  function farmNeeds(f=F()) {
    const n = plotsFor(lvOf(f.xp).lv), o = { ripe: [], thirsty: [], care: [] };
    for (let k = 0; k < n; k++) { const S = displayStat(f,k); if (S.empty) continue; if (S.ripe) o.ripe.push(k); else if (S.thirsty) o.thirsty.push(k); if (S.bug || S.weed) o.care.push(k); }
    return o;
  }
  function paintSum(preview) {
    const e = document.getElementById('fsum'); if (!e || !F()) return; const N = farmNeeds(preview);
    const chips = [['ripe', '✨', '可收成'], ['thirsty', '💧', '需澆水'], ['care', '🐛', '有蟲／雜草']].filter(([k]) => N[k].length)
      .map(([k, i, t]) => `<button class="fsc fsc-${k}" data-h="${k}">${i} ${t} <b>${N[k].length}</b> 塊</button>`).join('');
    e.innerHTML = chips || '<span class="fok">✅ 農場目前照顧好了</span>';
    e.querySelectorAll('[data-h]').forEach(b => tap(b, () => plotHint(N[b.dataset.h])));
  }
  let hintT = 0;
  function plotHint(ks) {
    if (!ks || !ks.length) return; clearTimeout(hintT);
    if (zoneOf(ks[0]) !== activeZone) switchZone(zoneOf(ks[0]));
    const on = () => ks.forEach(k => { const g = document.querySelector(`#fsvg [data-k="${k}"]`); if (g) g.classList.add('fhint'); });
    on(); curK = ks[0]; markSel(); info(curK); hintT = setTimeout(() => document.querySelectorAll('#fsvg .fhint').forEach(g => g.classList.remove('fhint')), 2400);   // 框 2.4 秒就消失（不會一直閃）
    const g = document.querySelector(`#fsvg [data-k="${ks[0]}"]`); if (g && g.scrollIntoView) try { g.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (x) { }
  }
  /* 全部收成：至少 1 塊可以收才按得下去；晚上農場休息時也不能按 */
  function paintBarState() {
    const b = document.querySelector('#fbar [data-k="all"]'); if (!b || !F()) return; const n = farmNeeds().ripe.length;
    b.disabled = !n || night() || hvBusy; b.title = night() ? '晚上農場休息' : n ? `${n} 塊可以收成` : '還沒有成熟的作物';
    const s = b.querySelector('small'); if (s) s.textContent = night() ? '休息中' : n ? `${n} 塊` : '還沒有';
  }
  function paintBar() {
    const B = document.getElementById('fbar'); if (!B) return; B.innerHTML = '';
    [['all', '<img class="fbim" src="img/ui/ic-harvest-all.webp" alt="">', '全部收成'], ['water', '💧', '全部澆水'], ['fert', '🧴', '全部施肥'], ['store', '📦', '倉庫'], ['seed', '🌱', '種子一覽'], ['deco', '🏡', '農場裝飾']].forEach(([k, i, n]) => { const b = el('button', 'fbtn big', `<span class="fbi">${i}</span>${n}${k === 'all' ? '<small></small>' : ''}`); b.dataset.k = k; tap(b, () => k === 'all' ? harvestAll() : k === 'water' ? waterAll() : k === 'fert' ? fertAll() : k === 'store' ? storeModal() : k === 'deco' ? decoModal() : seedModal(-1)); B.appendChild(b); });

    const lv = lvOf(F().xp).lv;
    if (lv >= 30) {
      const orders = el('button', 'fbtn big', newIcon('order') + '穀倉訂單');
      tap(orders, orderModal); B.appendChild(orders);
    }
    if (lv >= 50) {
      const awards = el('button', 'fbtn big', newIcon('upgrade') + '農場里程碑');
      tap(awards, awardsModal); B.appendChild(awards);
    }
    if (lv >= 80) {
      const book = el('button', 'fbtn big', newIcon('crop-book') + '作物圖鑑');
      tap(book, cropBook); B.appendChild(book);
    }
    const album=el('button','fbtn big',newIcon('crop-book')+'變異圖鑑');
    album.id='fvbook';tap(album,variantBook);B.appendChild(album);
    if(lv>=110){
      const b=el('button','fbtn big',produceImg('sunflower','f100-icon')+'夢幻莊園');
      b.id='estateOpen';tap(b,()=>estateModal());B.appendChild(b);
    }
    paintBarState();
  }
  function paintZoom() { const b = document.getElementById('fzoom'); if (b) { b.hidden = activeZone !== 0; b.innerHTML = zoomOn() ? '🔎 看全景' : '🔍 放大田地'; } }
  /* 選中的田：場景上加綠框，旁邊顯示作物、狀態和能做的事 */
  function markSel() { document.querySelectorAll('#fsvg [data-k].fsel').forEach(g => g.classList.remove('fsel')); if (curK >= 0) { const g = document.querySelector(`#fsvg [data-k="${curK}"]`); if (g) g.classList.add('fsel'); } }
  function info(k) {
    const e = document.getElementById('finfo'); if (!e) return; markSel();
    if (k == null || k < 0) { e.innerHTML = '<div class="fsh">👆 點一塊田</div><div class="fss">空的田可以種菜；點 💧 的田澆水、點 ✨ 的田收成，蟲和雜草點一下就清掉</div>'; return; }
    const f = F(), preview=ownerPreview(), P = preview.p[k], S = displayStat(preview,k);
    if (k >= plotsFor(lvOf(f.xp).lv)) { e.innerHTML = `<div class="fsh">🔒 還沒開放的田</div><div class="fss">${newIcon('expand')} 農場升到 Lv.${plotLevels[k]} 就能用這塊田</div>`; return; }
    if (S.empty) { e.innerHTML = '<div class="fsh">空的田</div><div class="fss">選一種種子種下去吧！</div><div class="fact"><button class="fgo" id="fdo">🌱 種菜</button></div>'; tap(e.querySelector('#fdo'), () => seedModal(k)); return; }
    const tier=S.ripe?quality(k,P.t):0;
    const chips = [tier?`<i style="color:${variants[tier].ink};background:${variants[tier].bg}">${variants[tier].name} ×${variants[tier].price/10}</i>`:'',S.ripe ? '<i class="ok">✨ 可以收成</i>' : `<i>⏰ 還要 ${mmss(S.left)}</i>`, S.thirsty ? '<i class="wt">💧 口渴了</i>' : '', `<i>已澆 ${P.w || 0}/${S.C.w} 次</i>`, S.weed ? '<i class="bd">🌿 有雜草</i>' : '', S.bug ? '<i class="bd">🐛 有蟲</i>' : ''].join('');
    const acts = [S.bug ? ['bug', '🐛 捉蟲'] : null, S.weed ? ['weed', '🌿 拔草'] : null, S.ripe ? ['har', '🧺 收成'] : null, S.thirsty ? ['wat', `💧 澆水（用 1 滴，現在有 ${f.water || 0} 滴）`] : null, S.left > 0 && !P.fz && (f.fert || 0) > 0 ? ['fer', `🧴 施肥：時間減半（用 1 包，現在有 ${f.fert || 0} 包）`] : null].filter(Boolean);
    e.innerHTML = `<div class="fsel2">${cropImg(P.c, S.stage, 'fsci')}<div><div class="fsh">${S.C.n}</div><div class="fchips">${chips}</div><div class="fss">預計收成 ${S.yieldN} 個${P.s ? `（被同學摘走 ${P.s} 個）` : ''}</div></div></div>
      ${acts.length ? `<div class="fact">${acts.map(([a, t], n) => `<button class="${n ? 'fgo2' : 'fgo'}" data-a="${a}">${t}</button>`).join('')}</div>` : ''}`;
    e.querySelectorAll('[data-a]').forEach(b => tap(b, () => { const a = b.dataset.a; if (a === 'fer') return fertilize(k); if (a === 'wat') return water(k); if (a === 'har') return harvest(k); tapPlot(k, a); }));
  }
  function tapPlot(k, action) {if(!availableOnline())return false;
    curK = k; const f = F();
    if (k >= plotsFor(lvOf(f.xp).lv)) { info(k); snd(300); return; }
    if (night()) { info(k); const e = document.getElementById('finfo'); if (e) e.innerHTML = '🌙 農場在休息，明天早上 6 點以後再來照顧'; return; }
    const P = f.p[k], S = stat(P);
    if (action && !S[action]) return info(k);
    if (S.empty) return seedModal(k);
    if (S.bug && action !== 'weed') { P.b = 2; addXp(1); addCoin(1); fx(k, '🐛 捉到了！🪙+1'); snd(700); save(); paint(); return info(k); }
    if (S.weed) { P.g = 2; addXp(1); addCoin(1); fx(k, '🌿 拔掉了！🪙+1'); snd(650); save(); paint(); return info(k); }
    if (S.ripe) return harvest(k);
    if (S.thirsty) return water(k);
    info(k); snd(440);
  }
  function water(k, quiet) {if(!availableOnline())return false;
    if(!quiet){
      const t=F().p[k]?.t;
      if(!F().water){toast('水用完了，去練習拿水吧！');return false}
      return trade(f=>f.p[k]?.t===t&&water(k,true)).then(ok=>{
        if(!ok)return;save();if(view==='farm'&&availableOnline()){fx(k,'已澆水','water');snd(600);paint();info(k)}
      })
    }
    const f = F(), P = f.p[k], S = stat(P); if (night() || !plotOpen(k, lvOf(f.xp).lv) || S.empty || S.ripe || !S.thirsty) return false;
    if ((f.water || 0) < 1) { if (!quiet) { const e = document.getElementById('finfo'); if (e) e.innerHTML = '💧 水用完了！<b>去練習</b>，每答對 1 題就有 1 滴水'; } return false; }
    if (!resChange(f,'w',-1)) return false;
    P.w = (P.w || 0) + 1; P.wt = Date.now(); addXp(1); if (!quiet) { fx(k, '💧💧💧', 'water'); snd(600); save(); paint(); info(k); }
    return true;
  }

  function waterAll() {if(!availableOnline())return false;
    if (night()) return;
    const f = F(), list = farmNeeds().thirsty;
    if (!list.length) return toast('現在沒有口渴的田');
    // 施肥後可能連續缺水。先用同一套生長判斷試算，只補目前需要的次數。
    const targets = new Map(list.map(k => {
      const p = f.p[k], w = p.w || 0;
      let drops = 1;
      while (stat({...p, w:w + drops}).thirsty) drops++;
      return [k, {t:p.t, c:p.c, w, drops}];
    }));
    const here = list.filter(k => zoneOf(k) === activeZone);
    const options = (id, title, ks) => {
      if (!ks.length) return '';
      const cost = ks.reduce((n,k) => n + targets.get(k).drops, 0);
      const button = (mode, label, n) => `<button class="${mode === 'one' ? 'fgo2' : 'fgo'}" data-water="${id}" data-mode="${mode}" ${n > f.water ? 'disabled' : ''}>${label}・${n} 滴${n > f.water ? '（不足）' : ''}</button>`;
      return `<div class="fact fwatering"><b>${title}（${ks.length} 塊）</b>${button('now','澆到不口渴',cost)}${cost > ks.length ? button('one','每塊只澆 1 次',ks.length) : ''}</div>`;
    };
    const extra = list.some(k => targets.get(k).drops > 1);
    const m = modal(`<div class="pmh">全部澆水</div><p>目前有 ${f.water || 0} 滴水。${extra ? '施肥或等了一段時間後，有些田現在需要澆不只一次。' : '每塊口渴的田現在只需 1 滴。'}</p>${options('here','本區',here)}${here.length === list.length ? '' : options('all','所有區域',list)}<button class="pmx">取消</button>`);
    m.querySelectorAll('[data-water]:not([disabled])').forEach(b => tap(b, async () => {
      if (!m.isConnected || night()) return;
      m.remove();
      const count = k => b.dataset.mode === 'one' ? 1 : targets.get(k).drops;
      const eligible = (now,list) => {
        const current = farmNeeds().thirsty;
        return list.filter(k => {
          const p = now.p[k], old = targets.get(k);
          return current.includes(k) && p?.t === old.t && p.c === old.c && (p.w||0) === old.w;
        });
      };
      const local=F(), selected=eligible(local,b.dataset.water==='here'?here:list);
      if(!selected.length||local.water<selected.reduce((n,k)=>n+count(k),0)){paint();toast('田地或水量已變動，請重新確認');return}
      const result=await trade(now=>{
      const ks = eligible(now,selected);
      if (now.water < ks.reduce((n,k) => n + count(k), 0)) return false;
      let plots = 0, used = 0, more = 0;
      for (const k of ks) {
        const before = used;
        for (let i = 0; i < count(k) && water(k, true); i++) used++;
        if (used > before) plots++;
        if (stat(now.p[k]).thirsty) more++;
      }
      return used?{plots,used,more}:null;
      });
      if(!availableOnline()||view!=='farm')return;
      const {plots,used,more}=result||{};
      if (!used) { paint(); info(curK); return toast('田地狀態已更新，這次沒有扣水'); }
      save(); paint(); snd(600);
      const e = document.getElementById('finfo');
      if (e) e.textContent = `已澆 ${plots} 塊田，用了 ${used} 滴水，剩 ${F().water} 滴。${more ? '還有 ' + more + ' 塊需要再澆水。' : ''}`;
    }));
    tap(m.querySelector('.pmx'), () => m.remove());
  }
  // Firebase may serialize numeric-key maps as sparse arrays with null holes.
  function normRows(x){return Object.fromEntries(Object.entries(x&&typeof x==='object'?x:{}).filter(([k,r])=>/^(0|[1-9]\d*)$/.test(k)&&+k<MAXP&&Array.isArray(r)&&typeof r[0]==='string'&&Number.isFinite(r[1])).map(([k,r])=>[k,[r[0],r[1]]]))}
  function normEggRow(f){if(Object.prototype.hasOwnProperty.call(f,'eggRow')){const rows=normRows(f.eggRow);if(Object.keys(rows).length)f.eggRow=rows;else delete f.eggRow}return f}
  function harvestFirefly(f, k) {
    if (sum?.egg?.firefly || k >= MAIN_PLOTS) return false;
    const row = Math.floor(k / COLS) * COLS, lv = lvOf(f.xp).lv;
    normEggRow(f);const pending = f.eggRow;
    const same = (i, pair) => f.p[i]?.c === pair[0] && f.p[i]?.t === pair[1];
    if (pending && Object.entries(pending).some(([i,p]) => !same(i,p))) delete f.eggRow;
    if (!f.eggRow) {
      const crops = new Map([[f.p[k].c,k]]);
      for (let i = row; i < row + COLS && crops.size < 3; i++) {
        if (plotOpen(i,lv) && stat(f.p[i]).ripe && !crops.has(f.p[i].c)) crops.set(f.p[i].c,i);
      }
      if (crops.size === 3) {f.eggRow=normRows(Object.fromEntries([...crops.values()].map(i=>[i,[f.p[i].c,f.p[i].t]])));f.eggRowId=Math.max(Date.now(),(f.eggRowId||0)+1)}
    }
    if (!f.eggRow?.[k]) return false;
    delete f.eggRow[k];
    if (Object.keys(f.eggRow).length) return false;
    delete f.eggRow;
    return true;
  }
  function harvest(k, quiet) {if(!availableOnline())return false;
    const f = F(), P = f.p[k], S = stat(P); if (night() || !plotOpen(k, lvOf(f.xp).lv) || !S.ripe) return 0;
    if(!recordHarvest(f,k,P,S.yieldN))return 0;
    const tier=quality(k,P.t);
    if(tier){
      (f.sl.vh||={})[k+':'+P.t]=1;
      (f.vbook||={})[P.c]=(f.vbook[P.c]||0)|(1<<(tier-1));
    }
    const firefly = harvestFirefly(f,k);
    (f.discovery ||= {})[P.c] = 1;
    addXp(S.C.xp,undefined,true); f.p[k] = 0; markExpandedPlot(f, k); try { PET.note('hv', 1); } catch (e) { }
    try { const bonus = PET.skillLv('unicorn'); if (bonus && f.uh !== dkey()) { f.uh = dkey(); resChange(f,'f',bonus); setTimeout(() => PET.skillFx('unicorn', `今天第一次收成：多送 ${bonus} 包肥料！`), 300); } } catch (e) { }   // 彩虹馬（傳說技能）
    try{AQUA.harvestGuard()}catch(e){}
    if (firefly) eggDiscover('firefly');
    try{window.XMAS_EGG?.harvest()}catch(_){}
    if (!quiet) { cheer(k); fx(k, `${tier?variants[tier].name:""}${S.C.n} ×${S.yieldN}`, 'har', P.c); snd(880); setTimeout(() => snd(1100), 120); save(); paint(); paintStore(); info(k); }
    return S.yieldN;
  }
  /* 全部收成：先列出這次可以收的田，再一塊一塊用單格收成（同一套計算，不另外加獎勵）。
     收成會把那塊田清空，所以同一輪作物不會收兩次；收成憑證以田格與種植時間去重，兩台同收只入庫一次。
     結果一次說清楚：收了幾塊、幾個；有沒收成的也寫出來；沒網路時寫「先存在這台平板」 */
  let hvBusy = 0, hvAt = 0;
  function harvestAll() {if(!availableOnline())return false;
    const e = document.getElementById('finfo');
    if (hvBusy) return; if (night()) { if (e) e.innerHTML = '🌙 晚上農場休息，明天早上 6 點以後再收成'; return; }
    const f = F(), ks = farmNeeds().ripe; if (!ks.length) { if (e && Date.now() - hvAt > 4000) e.innerHTML = '還沒有成熟的作物'; paintBarState(); return; }   // 剛收完又多按一下：保留剛剛的結果
    hvBusy = 1; paintBarState();
    let done = 0, n = 0, k0 = -1; const got = {},rare=[];
    try { ks.forEach(k => { const c = f.p[k] && f.p[k].c, tier=c&&quality(k,f.p[k].t), y = harvest(k, true); if (y) { if(tier)rare.push(variants[tier].name+CROPS[c].n);done++; n += y; got[c] = (got[c] || 0) + y; if (k0 < 0) k0 = k; fx(k, `+${y}`, 'har', c); } }); }
    finally { hvBusy = 0; }
    if (k0 >= 0) cheer(k0);
    if (done) { hvAt = Date.now(); save(); paint(); paintStore(); snd(880); setTimeout(() => snd(1100), 120); try { confetti(30); } catch (x) { } }
    const list = Object.keys(got).map(c => `${CROPS[c].n}×${got[c]}`).join('、'), miss = ks.length - done;
    const off = !navigator.onLine ? '<br><small>📴 現在沒有網路：先存在這台平板，連上網路後會自動上傳</small>' : '';
    if (e) e.innerHTML = done ? `<img class="fbim" src="img/ui/ic-harvest-all.webp" alt=""> 已收成 ${done} 塊${miss ? `，${miss} 塊尚未完成（再按一次會只收剩下的）` : ''}：${list}，都放進倉庫了！${rare.length?'<br>變異收成：'+rare.join('、'):''}${off}` : '這些作物已經收過了';
    paintBarState();
  }
  /* 全部施肥：還沒施過、還沒成熟的田都施一次；肥料不夠時先施「還要等最久」的（省最多時間） */
  async function fertAll() {if(!availableOnline())return false;
    const e = document.getElementById('finfo'); if (night()) { if (e) e.innerHTML = '🌙 晚上農場休息，明天早上 6 點以後再施肥'; return; }
    const f = F(), ks = []; for (let k = 0; k < plotsFor(lvOf(f.xp).lv); k++) { const P = f.p[k], S = stat(P); if (!S.empty && S.left > 0 && !P.fz) ks.push([k, S.left]); }
    if (!ks.length) { if (e) e.innerHTML = '🧴 現在沒有可以施肥的田（沒種東西、已經成熟，或這一輪施過了）'; return; }
    if ((f.fert || 0) < 1) { if (e) e.innerHTML = '🧴 肥料用完了！一輪 10 題答對 8 題，就送 1 包肥料'; return; }
    ks.sort((a, b) => b[1] - a[1]); let n = 0;
    const targets=ks.map(([k])=>[k,f.p[k].t]);
    const done=await trade(g=>{
      const used=[];for(const [k,t] of targets)if(g.p[k]?.t===t&&feedPlot(g,k))used.push(k);
      return used.length?used:null
    });
    if(!done)return;save();if(view!=='farm'||!availableOnline())return;
    n=done.length;paint();snd(760);done.forEach(k=>fx(k,'已施肥','water'));
    if (e) e.innerHTML = `🧴 施了 ${n} 塊田，用了 ${n} 包肥料，還剩 ${f.fert || 0} 包${ks.length > n ? `（還有 ${ks.length - n} 塊沒施，肥料不夠）` : ''}`;
  }
  function feedPlot(f,k){
    const P=f.p[k],S=stat(P);
    if(night()||!plotOpen(k,lvOf(f.xp).lv)||S.empty||!S.left||P.fz||!resChange(f,'f',-1))return false;
    P.f=(P.f||0)+Math.round(S.left/2);P.fz=1;addXp(1);return true;
  }
  async function fertilize(k){
    const t=F().p[k]?.t;
    if(!await trade(f=>f.p[k]?.t===t&&feedPlot(f,k)))return;
    save();if(view!=='farm'||!availableOnline())return;
    fx(k,'長得更快了！','water');snd(760);paint();info(k)
  }
  function plant(k, id) {if(!availableOnline())return false;
    const f = F(), C = CROPS[id], lv = lvOf(f.xp).lv;
    if (night() || !C || !plotOpen(k, lv) || lv < C.lv || f.p[k] || !cropFits(id, k)) return false;
    if (coins() < C.p) { if(!staging)toast(`🪙 金幣不夠，${C.n}的${seedN(C)}要 ${C.p} 枚`); return false; }
    addCoin(-C.p); f.p[k] = { c: id, t: Math.max(Date.now() + k,(f.hk[k]||0)+1), w: 0 }; markExpandedPlot(f, k); addXp(1); return true;   // +k：同一秒種的田，蟲和雜草也不一樣
  }
  /* 小特效：在田上面跳出字 */
  /* 飄起來的字是畫在 SVG 裡的，ico.js 換不到：表情符號（🪙🐛🌿💧…）在這裡自己換成平台的圖示，
     不然每台平板顯示的是自己系統的表情符號（iPad 的 🪙 看起來像月亮） */
  let fxCtx = null;
  function warmFarmIcons(){
    ['rw-coin', 'ic-bug', 'ic-weed', 'ic-water-drop', 'ic-fertilizer-bag', 'ic-seed-sprout', 'nav-pet'].forEach(n => { const i = new Image(); i.src = `img/ui/${n}.webp`; });   // 先載好，第一次飄字才不會缺圖
  }
  function fxRow(text, col) {
    const M = (window.ICO && ICO.MAP) || {}, keys = Object.keys(M).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const RE = keys.length ? new RegExp('(' + keys.join('|') + ')\uFE0F?', 'gu') : null, segs = []; let last = 0, m;
    if (RE) while ((m = RE.exec(text))) { if (m.index > last) segs.push({ t: text.slice(last, m.index) }); segs.push({ i: M[m[1]] }); last = m.index + m[0].length; }
    if (last < text.length) segs.push({ t: text.slice(last) });
    const fam = getComputedStyle(document.body).fontFamily || 'sans-serif', FS = 36, IS = 42, GAP = 4;
    if (!fxCtx) fxCtx = document.createElement('canvas').getContext('2d'); fxCtx.font = `900 ${FS}px ${fam}`;
    segs.forEach(sg => { sg.w = sg.i ? IS + GAP : fxCtx.measureText(sg.t).width; });
    let x = -segs.reduce((a, sg) => a + sg.w, 0) / 2;
    const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    return segs.map(sg => { const o = sg.i ? `<image href="img/ui/${sg.i}.webp" x="${(x + GAP / 2).toFixed(1)}" y="${-IS + 8}" width="${IS}" height="${IS}"/>`
      : `<text x="${x.toFixed(1)}" font-size="${FS}" font-weight="900" fill="${col}" stroke="#fff" stroke-width="8" paint-order="stroke" xml:space="preserve">${esc(sg.t)}</text>`; x += sg.w; return o; }).join('');
  }
  function fx(k, text, cls, cropId) {
    const G = document.getElementById('ffx'); if (!G || zoneOf(k) !== activeZone) return; const [X, Y] = plotC(k);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${X} ${Y - 110})`);
    g.innerHTML = (cropId ? `<image href="${produceSrc(cropId)}" x="-34" y="-104" width="68" height="68"/>` : '') + fxRow(text, cls === 'water' ? '#1c7ed6' : '#e67700');
    g.innerHTML = `<g class="ffx ${cls || ''}">${g.innerHTML}</g>`; G.appendChild(g); setTimeout(() => g.remove(), 1500);
  }
  // Use a single receipt per week and slot. Its XP has the same key on every device.
  const orderTemplates = [
    [['cabbage', 6], ['carrot', 6]],
    [['strawberry', 5], ['tomato', 5]],
    [['corn', 5], ['pumpkin', 3]],
    [['eggplant', 7], ['shiitake', 4]],
    [['apple', 4], ['starfruit', 3]],
    [['rainbow-corn', 4], ['starfruit', 4]]
  ];
  // 花圃和加工坊不佔田格，也不擴充原本的作物索引。每台只保留各欄最後一個批次。
  const flowers={
    daisy:{name:'晴光雛菊',lv:110,min:20,water:1,xp:10,color:'#fff8db'},
    rose:{name:'藍玫瑰',lv:115,min:45,water:2,xp:23,color:'#639df5'},
    iris:{name:'暮光鳶尾',lv:115,min:60,water:2,xp:26,color:'#c592fb'}
  };
  const recipes={
    jam:{name:'草莓果醬',lv:120,min:15,price:14,items:{strawberry:5},color:'#da3955'},
    juice:{name:'蘋果汁',lv:120,min:20,price:72,items:{apple:5},color:'#ffa82f'},
    pop:{name:'爆米花',lv:120,min:30,price:25,items:{corn:6},color:'#ffd161'},
    bunch:{name:'晨露花束',lv:120,min:30,price:32,items:{daisy:1,rose:1,iris:1,sunflower:2},color:'#ff87ac'},
    stars:{name:'星空特調',lv:125,min:120,price:112,items:{starfruit:3,'glass-grape':3},color:'#6647c6'}
  };
  const slots=[...Object.keys(flowers),'mill'];
  const ownSlot=(f,slot)=>'s'+(f.restoreAt||0)+'_'+fDev()+'_'+slot;
  function combineWorks(a={},b={}){
    const out={};
    for(const key of [...new Set([...Object.keys(a||{}),...Object.keys(b||{})])].sort()){
      const l=a?.[key],r=b?.[key];
      if(!l&&!r)continue;
      const row=(!l||!r)?l||r:(l.seq-r.seq||lex(stableF(l),stableF(r)))>=0?l:r;
      out[key]={...row};
    }
    return out;
  }
  const activeWork=(f,slot)=>Object.entries(f.works||{}).filter(([,r])=>r?.slot===slot&&r.seq%2===1).sort(([a,x],[b,y])=>x.end-y.end||lex(a,b));
  function flowerStock(f,id){
    let n=0;
    for(const v of Object.values(f.works||{})){
      if(v?.slot===id)n+=Math.floor(v.seq/2);
      if(v?.slot==='mill')n-=n0(v.bunch);
    }
    return Math.max(0,n);
  }
  function workOrders(){
    const w=orderWeek(),i=(w.index%3+3)%3;
    return [[['jam','juice','pop'][i],140],['bunch',180],['stars',240]].map(([id,xp])=>({id,xp,key:w.key+'-mill-'+id}));
  }
  function regular(f,id,q){
    const stock=f.store[id]||0;
    return stock-totalMap(portions(f,id,stock,true,q).use);
  }
  function canMake(f,id,q=gradeStock(f)){
    return Object.entries(recipes[id].items).every(([c,n])=>(flowers[c]?flowerStock(f,c):regular(f,c,q))>=n);
  }
  function beginWork(f,id,now=Date.now()){
    const spec=flowers[id]||recipes[id],slot=flowers[id]?id:'mill';
    if(!spec||lvOf(f.xp).lv<spec.lv||activeWork(f,slot).length)return false;
    const key=ownSlot(f,slot),prev=f.works?.[key];
    if(slot==='mill'){
      if(!canMake(f,id))return false;
      // 先在副本扣齊整份配方，任何一項失敗時保留原倉庫。
      const stage=cloneF(f);
      for(const [c,n] of Object.entries(spec.items))if(!flowers[c]&&!stockChange(stage,c,-n))return false;
      f.sl=stage.sl;f.store=stage.store;
    }else if(!resChange(f,'w',-spec.water))return false;
    const job={slot,id,seq:n0(prev?.seq)+1,end:now+spec.min*60000};
    if(slot==='mill'){
      job.paid=n0(prev?.paid);job.bunch=n0(prev?.bunch)+(id==='bunch'?1:0);
      const order=workOrders().find(o=>o.id===id);
      if(order&&!f.orders?.[order.key])job.order=order.key;
    }
    (f.works||={})[key]=job;
    return true;
  }
  function finishWork(f,key,seq,now=Date.now()){
    const j=f.works?.[key];
    if(!j||j.seq!==seq||!(seq%2)||!(now>=j.end))return '';
    const spec=flowers[j.id]||recipes[j.id];if(!spec)return '';
    let msg;
    if(j.slot==='mill'){
      const p=PET.P();if(!p)return '';
      const total=j.paid+spec.price;
      if(!PET.coinOnce(p,'mill_'+key,total)&&n0(p.cl?.e?.['mill_'+key])<total)return '';
      j.paid=total;msg=spec.name+'已售出，收到 '+spec.price+' 枚金幣';
      const order=workOrders().find(o=>o.id===j.id&&o.key===j.order);
      if(order&&!f.orders?.[order.key]){
        (f.orders||={})[order.key]={type:6,at:now};
        addXp(order.xp,'order_'+order.key);msg+='，訂單經驗 +'+order.xp;
      }
    }else{
      addXp(spec.xp,'garden_'+key);msg='採到 1 朵'+spec.name+'，經驗 +'+spec.xp;
    }
    j.seq++;delete j.end;delete j.order;
    return msg;
  }
  function gardenArt(id,growing=false){
    const col=(flowers[id]||recipes[id]).color;
    function bloom(c,n=8){
      const petals=Array.from({length:n},(_,i)=>`<ellipse cy="-14" rx="${n===6?10:7}" ry="15" fill="${c}" stroke="${c==='#fff8db'?'#c18836':'#453573'}" stroke-width="1.8" transform="rotate(${360*i/n})"/>`).join('');
      return petals+'<circle r="10" fill="#ffbc27" stroke="#a75b25" stroke-width="2"/><circle cx="-3" cy="-3" r="3" fill="#fff4a3"/>';
    }
    let g='';
    if(flowers[id]){
      g=`<path d="M50 77V34M50 67Q28 69 24 49Q44 48 50 67M50 72Q68 73 77 55Q56 52 50 72" fill="#71c975" stroke="#265f44" stroke-width="4"/>
       <path d="M28 71H72L66 92H34Z" fill="#d97546"/><rect x="24" y="66" width="52" height="10" rx="4" fill="#ffad69"/>
       <g transform="translate(50 34) scale(${growing ? .45 : 1})">${bloom(col,id==='iris'?6:10)}${id==='rose'?'<path d="M-9 0Q0 -15 10 -5T0 11Q-9 10 -3 0T6 1" fill="#92e6ff" stroke="#2456ae" stroke-width="3"/>':''}</g>`;
    }else if(id==='bunch'){
      g='<path d="M16 37L43 91H58L84 37Z" fill="#ffe2ae"/>'+['#639df5','#c592fb','#fff8db'].map((c,i)=>`<g transform="translate(${[29,71,50][i]} ${[40,40,23][i]}) scale(.7)">${bloom(c)}</g>`).join('')+'<path d="M50 67L34 58V76L66 58V76Z" fill="#f05b70"/>';
    }else if(id==='pop'){
      g='<path d="M19 40H81L72 90H28Z" fill="#fff6c9"/><path d="M26 43L34 88H42L39 43M61 43L58 88H66L74 43" fill="#ef5146" stroke="none"/>'+[[27,35],[73,35],[40,24],[59,23],[49,36]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="#ffdf75" stroke="#ba7025"/>`).join('');
    }else{
      const jam=id==='jam';
      g=`<path d="${jam?'M26 30H74V39Q82 42 82 53V82Q82 90 72 90H28Q18 90 18 82V53Q18 42 26 39Z':'M39 21H61V36L73 50V84Q73 91 64 91H36Q27 91 27 84V50L39 36Z'}" fill="${col}"/>
      <rect x="${jam?18:35}" y="${jam?17:10}" width="${jam?64:30}" height="14" rx="5" fill="#ffdc7c"/>
      <path d="M35 51V74" stroke="white" stroke-width="5" opacity=".55"/>
      <circle cx="51" cy="63" r="15" fill="#fff7dc"/><path d="M51 52L54 60L63 60L56 66L58 74L51 69L44 74L46 66L39 60L48 60Z" fill="${col}" stroke="none"/>`;
    }
    return `<svg aria-hidden="true" viewBox="0 0 100 100" class="ga-art"><ellipse cx="50" cy="91" rx="33" ry="6" fill="#335731" opacity=".14"/><g stroke="#693f2c" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">${g}</g></svg>`;
  }
  function estateModal(tab='garden'){
    const seat=user.seat;
    const m=modal(`<div class="pmh">夢幻莊園</div><div class="ga-tabs"></div><div class="ga-body"></div>`);
    const host=m.querySelector('.fmc'),tabs=m.querySelector('.ga-tabs'),body=m.querySelector('.ga-body');
    host.classList.add('ga-host');
    const scroll=()=>host.querySelector('.long-shop-goods')||host;
    const close=()=>{clearInterval(timer);m.remove()};
    if(typeof fixLongShop==='function')fixLongShop(host,close,['.pmh','.ga-tabs']);
    else {const b=el('button','pmx','關閉');host.append(b);tap(b,close)}
    const valid=()=>m.isConnected&&user?.seat===seat&&!!sum;
    const names={garden:'花卉庭園',mill:'加工坊',orders:'進階訂單'};
    for(const [key,n] of Object.entries(names)){
      const b=el('button','',n);b.dataset.page=key;tap(b,()=>{if(valid()){tab=key;render();scroll().scrollTop=0}});tabs.append(b);
    }
    let last='',busy=false;
    const cooldown=new Map();
    function render(){
      const f=F(),lv=lvOf(f.xp).lv,q=gradeStock(f),now=Date.now(),jobs=activeWork(f,'mill'),orders=workOrders();
      const actions=[];
      function button(text,fn,disabled=false,slot=''){
        const i=actions.push({fn,slot})-1;
        return `<button class="ga-action" data-act="${i}" ${disabled?'disabled':''}>${text}</button>`;
      }
      function pending([key,j]){
        const {seq}=j,ready=now>=j.end,product=recipes[j.id];
        return button(ready?(product?'出貨 +'+product.price+' 金幣':'採花'):'還要 '+mmss(j.end-now),g=>finishWork(g,key,seq),!ready||night(),j.slot);
      }
      function start(id,n,disabled){
        const job=flowers[id]||recipes[id];
        return button(lv<job.lv?'Lv.'+job.lv+' 開放':n,g=>beginWork(g,id)?job.name+(flowers[id]?'已種下':'開始製作'):'',disabled||lv<job.lv||night(),flowers[id]?id:'mill');
      }
      function row(id,desc,act,growing=false){
        return `<article class="ga-row">${gardenArt(id,growing)}<div><b>${(flowers[id]||recipes[id]).name}</b><div class="ga-note">${desc}</div></div><div class="ga-actions">${act}</div></article>`;
      }
      function needs(id){
        return Object.entries(recipes[id].items).map(([c,n])=>{
          const amount=flowers[c]?flowerStock(f,c):regular(f,c,q);
          return `<span class="${amount<n?'ga-low':''}">${flowers[c]?.name||CROPS[c].n} ${amount}/${n}</span>`;
        }).join(' ');
      }
      let heading,sub,content;
      if(tab==='garden'){
        heading='今天的花圃';sub='還有 '+f.water+' 滴水。種下時一次澆足，開花後不會枯萎。120 等可用三種花各 1 朵和向日葵做花束。';
        content=Object.entries(flowers).map(([id,a])=>{
          const rows=activeWork(f,id);
          return row(id,`${a.min} 分鐘・經驗 +${a.xp}<br>花籃 ${flowerStock(f,id)} 朵`,rows.length?rows.map(pending).join(''):start(id,f.water<a.water?'缺水':'種下 · '+a.water+' 滴',f.water<a.water),rows.length&&rows[0][1].end>now);
        }).join('');
      }else if(tab==='mill'){
        heading=jobs.length?'製作進度':'選一道配方';
        sub='只用普通作物和花籃裡的花。開始時扣材料，做完按出貨領金幣，本週訂單會自動計入。';
        content=jobs.map(pair=>row(pair[1].id,'製作完成後可以出貨',pending(pair))).join('')+
          Object.entries(recipes).map(([id,a])=>{
            const ok=canMake(f,id,q);
            return row(id,`${a.min} 分鐘・售價 ${a.price} 枚<br>${needs(id)}`,start(id,jobs.length?'使用中':ok?'開始製作':'材料不足',!!jobs.length||!ok));
          }).join('');
      }else{
        heading='本週的委託';sub='每週一換單。同一週開始製作並出貨，除售價外再得一次經驗。跨週仍能賣出。';
        content=orders.map(o=>{
          const r=recipes[o.id],done=f.orders?.[o.key];
          return row(o.id,`出貨 1 份<br>農場經驗 +${o.xp}`,button(done?'已完成':lv<r.lv?'Lv.'+r.lv+' 開放':'去加工坊',()=>{tab='mill';scroll().scrollTop=0;return null},!!done||lv<r.lv));
        }).join('');
      }
      for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.page===tab);
      const html=`<div class="ga-banner"><b>${heading}</b><div>${sub}</div></div>${night()?'<p>農場休息中，早上再來吧！</p>':''}${content}`;
      const sig=html+JSON.stringify(f.works||{});
      if(last===sig)return;
      const y=scroll().scrollTop;last=sig;body.innerHTML=html;scroll().scrollTop=y;
      body.querySelectorAll('[data-act]:not(:disabled)').forEach(b=>tap(b,async()=>{
        if(!valid()||busy||!b.isConnected||b.disabled)return;
        if(night()&&tab!=='orders')return render();
        busy=true;
        try{
          const {fn,slot}=actions[b.dataset.act];
          if(slot&&performance.now()<(cooldown.get(slot)||0))return;
          const msg=tab==='orders'?fn(F()):await trade(fn);if(!valid())return;
          if(msg&&slot)cooldown.set(slot,performance.now()+500);
          if(msg){save();paint();paintStore();toast(msg)}
          else if(msg!==null)toast('材料或進度已改變，請再確認一次');
          render();
        }finally{busy=false}
      }));
    }
    const timer=setInterval(()=>{if(!valid())close();else if(!document.hidden)render()},1500);
    render();
  }


  function orderWeek() {
    const local = new Date(Date.now() + 8 * 3600000);
    const monday = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - (local.getUTCDay() + 6) % 7);
    return { key: new Date(monday).toISOString().slice(0, 10), index: Math.floor(monday / 604800000) };
  }
  function weekOrders(lv) {
    const week = orderWeek();
    const ordinary = [0, 1, 2, 3].map((_, i) => ((week.index + i) % 4 + 4) % 4);
    const choices = lv >= 90 ? [ordinary[0], ordinary[1], 4 + (week.index % 2 + 2) % 2] : ordinary.slice(0, 3);
    return choices.map((type, slot) => ({ id: week.key + '-' + slot, type, items: orderTemplates[type], reward: type >= 4 ? 100 : 65 }));
  }
  function stockHas(f, items) { return items.every(([id, n]) => (f.store[id] || 0) >= n); }
  function takeStock(store, items) {
    for (const [id, n] of items) { const left = (store[id] || 0) - n; if (left > 0) store[id] = left; else delete store[id]; }
  }
  function deliverOrder(id,stage,shown) {
    const f = F(), lv = lvOf(f.xp).lv, order = weekOrders(lv).find(o => o.id === id);
    if (lv < 30 || !order || JSON.stringify(order) !== shown || f.orders?.[id] || !stockHas(f, order.items)) return false;
    for(const [c,n] of order.items)stockChange(f,c,-n);
    (f.orders ||= {})[id] = { type: order.type, at: Date.now() };
    addXp(order.reward, 'order_' + id);
    if(!stage){save();paint();paintStore()}
    return true;
  }
  function orderModal(y0) {
    const f = F(), lv = lvOf(f.xp).lv;
    if (lv < 30) return;
    const orders = weekOrders(lv), shown = new Map(orders.map(o => [o.id, JSON.stringify(o)]));
    const m = modal(`<div class="pmh">${newIcon('order')} 穀倉訂單</div>${lv>=120?'<button class="fgo" id="estateOrders">查看進階訂單</button>':''}<p>每週一更新。從倉庫交貨，可獲得農場經驗。</p><div class="f100-cards">${orders.map((order, i) => {
      const done = f.orders?.[order.id];
      return `<article><b>${order.type >= 4 ? '跨區訂單' : '穀倉訂單 ' + (i + 1)}</b><div class="fstl">${order.items.map(([id, n]) => `<span>${produceImg(id)}${CROPS[id].n} ${f.store[id] || 0} / ${n}</span>`).join('')}</div><small>農場經驗 +${order.reward}</small><button class="fgo" data-order="${order.id}" ${done || !stockHas(f, order.items) ? 'disabled' : ''}>${done ? newIcon('delivered') + '已交貨' : '交貨'}</button></article>`;
    }).join('')}</div><button class="pmx">關閉</button>`);
    if(typeof fixLongShop==='function')fixLongShop(m.querySelector('.fmc'),()=>m.remove());
    restoreAt(m, y0);
    const extra=m.querySelector('#estateOrders');if(extra)tap(extra,()=>{if(m.isConnected){m.remove();estateModal('orders')}});
    m.querySelectorAll('[data-order]:not([disabled])').forEach(b => tap(b, async () => {
      if (!m.isConnected) return;
      const id = b.dataset.order, expected = shown.get(id);
      const ok = await trade(()=>deliverOrder(id,true,expected));
      if(!m.isConnected)return;
      if(!ok && JSON.stringify(weekOrders(lvOf(F().xp).lv).find(o=>o.id===id))===expected)return;
      if(ok){save();paint();paintStore()}
      const y = keepAt(m); m.remove(); orderModal(y);
      toast(ok ? '交貨完成，已收到農場經驗！' : '訂單或倉庫已更新，請確認數量');
    }));
    tap(m.querySelector('.pmx'), () => m.remove());
  }
  function cropBook() {
    const f = F();
    if (lvOf(f.xp).lv < 80) return;
    const seen = id => !!(f.discovery?.[id] || f.store[id] > 0);
    const m = modal(`<div class="pmh">作物圖鑑 <small>${CK.filter(seen).length} / ${CK.length}</small></div><p>首次收成即可登錄。</p><div class="fseeds f100-cards">${CK.map(id => `<article class="${seen(id) ? '' : 'f100-unseen'}">${produceImg(id, 'fsc')}<b>${CROPS[id].n}</b><small>${seen(id) ? '已收集' : '尚未登錄'}</small></article>`).join('')}</div><button class="pmx">關閉</button>`);
    tap(m.querySelector('.pmx'), () => m.remove());
  }
  function awardsModal() {
    const lv = lvOf(F().xp).lv, labels = [[50, '開闢後院'], [60, '豐收農莊'], [80, '溫室開幕'], [100, '百級莊園主'], [125, '豐收名家'], [150, '夢幻莊園主'],[155,'雲朵棉花與天空莓果'],[170,'日曜星花'],[180,'晶心蜜桃'],[190,'雲端城堡'],[200,'雲海領主']];
    const m = modal(`<div class="pmh">農場里程碑</div><div class="f100-cards f100-awards">${labels.map(([level, name]) => `<article class="${lv < level ? 'f100-unseen' : ''}"><img src="${level>=190?IMG+"sky316-manor.webp":level>=155?produceSrc(({155:"cloud-cotton",170:"sun-star",180:"prism-peach"})[level]):level>100?produceSrc(level===125?'starfruit':'glass-grape'):NEW+'farm-badge-lv'+level+'.webp'}" alt=""><b>${name}</b><small>${lv < level ? 'Lv.' + level + ' 解鎖' : '已達成'}</small></article>`).join('')}</div><button class="pmx">關閉</button>`);
    tap(m.querySelector('.pmx'), () => m.remove());
  }

  /* 視窗按了「賣」「餵」「交貨」會重開一個新的：記住原本捲到哪裡，重開後捲回去，不要跳回最上面 */
  const keepAt = m => (m && (m.querySelector('.long-shop-goods') || m.querySelector('.pmc')) || {}).scrollTop || 0;
  function restoreAt(m, y) {
    if (typeof y !== 'number' || !y || !m) return; const c = m.querySelector('.long-shop-goods') || m.querySelector('.pmc'); if (!c) return;
    const go = () => { if (m.isConnected && !m._moved) c.scrollTop = y; };
    go(); requestAnimationFrame(go); setTimeout(go, 250); setTimeout(go, 700);
    c.addEventListener('touchstart', () => { m._moved = 1; }, { once: true, passive: true }); c.addEventListener('wheel', () => { m._moved = 1; }, { once: true, passive: true });
  }
  function modal(html) { const m = el('div', 'pmod netDialog', `<div class="pmc fmc">${html}</div>`); document.body.appendChild(m); m.addEventListener('click', e => { if (e.target === m) m.remove(); }); return m; }   // 點外面關掉：用一般 click（以前用 tap，平板上會把框框裡的勾選吃掉）
  function seedModal(k) {if(!availableOnline())return false;
    const f = F(), lv = lvOf(f.xp).lv, zone = zones[k >= 0 ? zoneOf(k) : activeZone];
    const available = Array.from({ length: zone.end - zone.start }, (_, i) => zone.start + i).filter(i => plotOpen(i, lv) && !f.p[i]);
    const empty = available.length;
    const m = modal(`<div class="pmh">🌱 ${k >= 0 ? '要種什麼？' : '種子一覽'}　<small>🪙 ${coins()}</small></div><div class="fseeds">${CK.filter(id => k < 0 || cropFits(id, k)).sort((a,b)=>k>=24?Number(CROPS[b].zone==='sky')-Number(CROPS[a].zone==='sky'):0).map(id => { const C = CROPS[id], lock = lv < C.lv; return `<button data-c="${id}" class="${lock ? 'lock' : ''}"> ${produceImg(id, 'fsc')}<b>${C.n}</b><small>⏰ ${mmss(C.m * 60000)}・💧×${C.w}</small><small>收成 ${C.y} 個・一個賣 🪙${C.s}</small><em>${lock ? (C.lv - lv === 1 ? '🔒 農場再升 1 級就能種' : `🔒 農場升到 Lv.${C.lv} 解鎖`) : `${seedN(C)} 🪙 ${C.p}${C.zone==='sky'?'・天空':C.zone === 'greenhouse' ? '・溫室' : ''}`}</em></button>`; }).join('')}</div>
      ${k >= 0 && empty > 1 ? `<button class="fall" id="fallchk" aria-pressed="false"><i></i>本區空田（${empty} 塊）全部種一樣的</button>` : ''}<button class="pmx">關閉</button>`);
    if(typeof fixLongShop==='function')fixLongShop(m.querySelector('.fmc'),()=>m.remove());
    const fa = m.querySelector('#fallchk'); if (fa) tap(fa, () => { const on = !fa.classList.contains('on'); fa.classList.toggle('on', on); fa.setAttribute('aria-pressed', on); });   // 整條都可以按
    m.querySelectorAll('[data-c]').forEach(b => tap(b, async () => {
      const id = b.dataset.c, C = CROPS[id]; if (!m.isConnected) return; if (lv < C.lv) { toast(`農場升到 Lv.${C.lv} 才能種${C.n}`); return; }
      if (k < 0) return;
      const all = !!(m.querySelector('#fallchk') && m.querySelector('#fallchk').classList.contains('on'));
      if(coins()<C.p)return toast('金幣不足');
      const n=await trade(()=>{let n=0;
      if (all) { for (const i of available) if (!F().p[i]) { if (!plant(i, id)) break; n++; } }
      else if (plant(k, id)) n = 1;return n});if(!m.isConnected)return;
      if (n) { m.remove(); save(); paint(); snd(500); fx(k, `🌱 種了${n > 1 ? ` ${n} 塊` : ''}${C.n}`); info(k); }
    }));
    tap(m.querySelector('.pmx'), () => m.remove());
  }
  function storeModal(y0) {if(!availableOnline())return false;
    const f = F(), list = CK.filter(id => f.store[id] > 0), q=gradeStock(f),quote=(id,n)=>portions(f,id,n,true,q),tot = list.reduce((a,id)=>a+quote(id,f.store[id]).price,0), pp = PET.P(), pet = pp && pp.st === 'pet';
    const m = modal(`<div class="pmh">📦 倉庫　<small>🪙 ${coins()}${pet ? `・🐾 ${PET.nameOf(pp)} 🍙${PET.fullNow(pp)}` : ''}</small></div>${list.length ? `<p style="font-size:.95rem">先賣高價作物，餵食和交貨先用普通作物。加價以整批四捨五入，分次賣也一樣。</p><div class="fsto">${list.map(id => `<div class="fsi">${produceImg(id)}<b>${CROPS[id].n} ×${f.store[id]}</b><small class="fv-price">${Object.entries(quote(id,f.store[id]).use).map(([key,num])=>{const v=variants[+key.slice(-1)];return `<span style="background:${v.bg};color:${v.ink}">${v.name} ×${num}</span>`}).join('')}<strong>賣 1 個得 ${quote(id,1).price} 枚，整批 ${quote(id,f.store[id]).price} 枚</strong></small>${pet ? `<button class="fpf" data-f="${id}">🐾 餵</button>` : ''}<button data-s="${id}">賣 1 個</button><button data-a="${id}">全部賣</button></div>`).join('')}</div>
      <button class="go fsell" id="fsellall">💰 全部賣掉（🪙 ${tot}）</button>` : '<div class="ld">倉庫是空的，快去收成吧！</div>'}<button class="pmx">關閉</button>`);
    /* 賣的時候用「現在」的倉庫（F()），不用打開視窗時記下來的那份；一次只處理一筆（連點、延遲時不會重複給錢） */
    if(typeof fixLongShop==='function')fixLongShop(m.querySelector('.fmc'),()=>m.remove());
    restoreAt(m, y0);
    let busy = false;
    const sell = async (id,limit)=>{
      if(busy||!m.isConnected)return;
      busy=true;
      const wanted=Object.fromEntries((id?[id]:list).map(c=>[c,Math.min(f.store[c]||0,limit)]));
      try{
        const total=await trade(g=>{
          let got=0;
          for(const [c,n] of Object.entries(wanted)){
            if(!n||n>(g.store[c]||0))return 0;
            const price=portions(g,c,n,true).price;
            if(!stockChange(g,c,-n,true))return 0;
            got+=price;
          }
          if(!got||!PET.P())return 0;
          addCoin(got);return got;
        });
        if(!total||!m.isConnected)return;
        save();const y=keepAt(m);m.remove();
        if(id){storeModal(y);sfx.ok()}else{toast('賣了 '+total+' 枚金幣！');sfx.ticket();confetti(40)}
        paint();paintStore();
      }finally{busy=false}
    };
    m.querySelectorAll('[data-s]').forEach(b => tap(b, () => sell(b.dataset.s, 1)));
    m.querySelectorAll('[data-a]').forEach(b => tap(b, () => sell(b.dataset.a, Infinity)));
    m.querySelectorAll('[data-f]').forEach(b => tap(b, async () => { const t = await PET.feedStored(b.dataset.f);if(!t||!m.isConnected)return; toast(t || '現在不能餵'); if (t.startsWith('😋')) { const y = keepAt(m); m.remove(); storeModal(y); paintStore(); if (WK) { WK.hop(); WK.say('好好吃！'); } } }));
    const all=m.querySelector('#fsellall');if(all)tap(all,()=>sell(null,Infinity));
    tap(m.querySelector('.pmx'), () => m.remove());
  }
  function paintStore() {
    const e = document.getElementById('fstore'); if (!e) return; const f = F(), list = CK.filter(id => f.store[id] > 0);
    e.innerHTML = `<div class="fst">📦 倉庫</div>${list.length ? `<div class="fstl">${list.map(id => `<span>${produceImg(id)}×${f.store[id]}</span>`).join('')}</div>` : '<div class="fsmall">還沒有東西，收成後會放在這裡</div>'}`;
  }
  function paintLog() {
    const e = document.getElementById('flog'); if (!e) return; const f = F();
    e.innerHTML = `<div class="fst">📬 農場消息</div>${f.log.length ? f.log.slice(0, 6).map(x => `<div class="flg">${x.m}<small>${ago(x.t)}</small></div>`).join('') : '<div class="fsmall">同學來幫忙或摘菜，會顯示在這裡</div>'}`;
  }
  const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? '剛剛' : m < 60 ? `${m} 分鐘前` : m < 1440 ? `${Math.floor(m / 60)} 小時前` : `${Math.floor(m / 1440)} 天前`; };
  function snd(f) { try { if (typeof tone === 'function' && sndOn) tone(f, .07, 'triangle', .06); } catch (e) { } }

  /* ───────── 農場裡的寵物：走來走去、提醒要照顧的田；進化以後會幫忙 ─────────
     走的路線是田地外圍一圈草地（農場座標）；晚上回房子旁邊睡覺。
     幫忙次數（每天）：寶寶 0 次（只會提醒）、第一次進化 3 次（捉蟲、拔草）、最終進化 6 次（還會澆水，不用花水） */
  const RING = [[450, 410], [620, 290], [930, 300], [1180, 462], [1100, 612], [940, 722], [700, 742], [560, 672], [400, 522]];
  const SLEEP = [520, 300], PW = 150, SPEED = 120, HELP_N = [0, 3, 6], AUTO_LV = 12;   // Lv.12 起寵物會自己去幫忙（次數跟點牠幫忙共用每天的上限）
  const IDLE = ['♪', '💗', '🌼', '✨', '😊', '🎵'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let WK = null;
  function walker(box, get, o) {
    const L = el('div', 'fpetL'), w = el('div', 'fpet', '<div class="fpa"></div><div class="fpb"></div>'); L.appendChild(w); box.appendChild(L);
    let pos = RING[0].slice(), idx = 0, T = 0, busy = 0, alive = 1, key = '', lastK = -1, lastT = 0;   // lastK：剛剛提醒過的田（不要一直跑回同一塊）
    const V = () => o.zone?.()===3 ? VB_FULL : o.zoom() ? VB_ZOOM : (o.zone?.() || lvOf((o.F ? o.F() : F()).xp).lv >= 60) ? [0, 80, 1536, 864] : VB_FULL;
    function place(ms) { const v = V(); w.style.transitionDuration = (ms || 0) + 'ms'; w.style.left = ((pos[0] - v[0]) / v[2] * 100) + '%'; w.style.top = ((pos[1] - v[1]) / v[3] * 100) + '%'; w.style.width = (PW / v[2] * 100) + '%'; }
    function redraw() {
      const p = get(); if (!p) { w.style.display = 'none'; return; } w.style.display = '';
      const lk = PET.look(p, { mood: night() ? 'sleep' : o.own ? PET.moodOf(p) : 'happy' }), k = JSON.stringify(lk);
      if (k !== key) { key = k; w.querySelector('.fpa').innerHTML = PET.petArt(lk); }
    }
    function go(x, y, cb) {
      const d = Math.hypot(x - pos[0], y - pos[1]), ms = Math.max(250, d / SPEED * 1000);
      if (Math.abs(x - pos[0]) > 4) w.classList.toggle('flip', x > pos[0]);
      w.classList.add('walk'); pos = [x, y]; place(ms);
      clearTimeout(go.t); go.t = setTimeout(() => { w.classList.remove('walk'); if (cb) cb(); }, ms);
      return ms;
    }
    function say(t, ms) { const b = w.querySelector('.fpb'); b.innerHTML = t; b.classList.add('on'); w.classList.add('talk'); clearTimeout(say.t); say.t = setTimeout(() => { b.classList.remove('on'); w.classList.remove('talk'); }, ms || 2600); }   // talk：說話時整隻寵物（含對話框）暫時排在「請寵物幫忙」按鈕上面，對話框才不會被蓋住（寵物點不到，按鈕照樣按得到）
    function hop() { w.classList.remove('hop'); void w.offsetWidth; w.classList.add('hop'); clearTimeout(hop.t); hop.t = setTimeout(() => w.classList.remove('hop'), 700); }
    function sched(ms) { clearTimeout(T); T = setTimeout(tick, ms || 2600 + Math.random() * 4200); }
    function tick() {
      if (!alive || !w.isConnected) return stop();
      if (busy) return sched(1500);
      redraw();
      if (night()) { w.classList.add('zz'); if (Math.hypot(pos[0] - SLEEP[0], pos[1] - SLEEP[1]) > 5) go(SLEEP[0], SLEEP[1]); say('💤', 6000); return sched(9000); }
      w.classList.remove('zz');
      const Fm = o.F ? o.F() : F();
      if (o.auto && o.auto()) return sched(4800);   // 自己去幫忙（Lv.12 起）
      if (o.own && Math.random() < .4) { const k = needPlot(Fm); if (k >= 0 && !(k === lastK && Date.now() - lastT < 25000)) { lastK = k; lastT = Date.now(); const [x, y] = plotC(k), ms = go(x, y + 26, () => say(hint(Fm, k), 3200)); return sched(ms + 4200); } }
      if (Math.random() < .22) { say(pick(IDLE), 1600); return sched(); }
      idx = (idx + (Math.random() < .5 ? 1 : RING.length - 1)) % RING.length;
      const ms = go(RING[idx][0], RING[idx][1]); sched(ms + 1200 + Math.random() * 3600);
    }
    function stop() { alive = 0; clearTimeout(T); clearTimeout(go.t); clearTimeout(say.t); clearTimeout(hop.t); }
    place(0); redraw(); sched(900);
    return { place: () => place(0), redraw, go, say, hop, stop, working: () => busy, busy: v => { busy = v; }, el: w, pos: () => pos.slice() };
  }
  /* 哪塊田需要照顧（給寵物提醒用） */
  function needPlot(Fm) {
    const n = plotsFor(lvOf(Fm.xp).lv), ks = [];
    for (let k = zones[activeZone].start; k < Math.min(n, zones[activeZone].end); k++) { const S = stat(Fm.p[k]); if (!S.empty && (S.ripe || S.thirsty || S.bug || S.weed)) ks.push(k); }
    return ks.length ? pick(ks) : -1;
  }
  function hint(Fm, k) {
    const S = stat(Fm.p[k]), i = n => `<img class="fbi" src="${IMG}ic-${n}.webp" alt="">`;
    return S.bug ? `${i('bug')} 這裡有蟲！` : S.weed ? `${i('weed')} 長雜草了！` : S.ripe ? `${i('spark')} 可以收成了！` : S.thirsty ? `${i('drop')} 口渴了～` : '♪';
  }
  /* 寵物能幫忙的田：蟲、雜草；最終進化還會澆水 */
  function modeOf(f,lv) {
    const m=f.helpMode?.mode;
    return lv>=AUTO_LV && (m==='auto'||(m==='water'&&PET.stageOf(lv)>=2)) ? m : 'manual';
  }
  function helpPlot(f, st, waterOnly) {
    const Z = zones[activeZone], n = Math.min(Z.end, plotsFor(lvOf(f.xp).lv));
    if (!waterOnly) for (let k = Z.start; k < n; k++) { const S = stat(f.p[k]); if (!S.empty && (S.bug || S.weed)) return k; }
    if (st >= 2) for (let k = Z.start; k < n; k++) { const S = stat(f.p[k]); if (!S.empty && S.thirsty) return k; }
    return -1;
  }
  const helpLeft = (f, st) => { const today = dkey(); if (!f.ph || f.ph.d !== today) f.ph = { d: today, n: 0 }; return Math.max(0, HELP_N[st] - f.ph.n); };
  /* 寵物去 k 這塊田幫忙（點牠、或 Lv.12 起自己去） */
  function doHelp(k, st, auto) {
    const f = F(), p = PET.P(), worker=WK, seat=user.seat, zone=activeZone, planted=f.p[k]?.t;
    if(!availableOnline()||worker.working()||user?.seat!==farmSeat)return;
    const mode=modeOf(f,PET.lvOf(p.xp).lv), stamp=f.helpMode?.ts, start=stat(f.p[k]);
    const job={}, task=mode==='water'?'water':start.bug?'bug':start.weed?'weed':'water';
    WK.busy(job); WK.say(auto ? (window.XMAS_POLISH?.text('helper','我來幫忙！') || '我來幫忙！') : '交給我！', 1500); const [x, y] = plotC(k);
    WK.go(x, y + 26, () => {
      if(worker.working()!==job)return;
      worker.busy(0);
      if(WK!==worker||!worker.el.isConnected||user?.seat!==seat||activeZone!==zone||!availableOnline()||document.hidden||F()!==f||f.p[k]?.t!==planted||f.helpMode?.ts!==stamp)return;
      const now=PET.P();
      if(now?.st!=='pet'||PET.stageOf(PET.lvOf(now.xp).lv)!==st||modeOf(f,PET.lvOf(now.xp).lv)!==mode)return;
      const P2 = f.p[k], S = stat(P2); let t = '';
      if (!S.empty && !night() && helpLeft(f, st) > 0) { if (task==='bug' && S.bug) { P2.b = 2; t = '🐛 捉到蟲了'; } else if (task==='weed' && S.weed) { P2.g = 2; t = '🌿 拔掉雜草了'; } else if (task==='water' && st >= 2 && S.thirsty) { P2.w = (P2.w || 0) + 1; P2.wt = Date.now(); t = '💧 澆好水了'; } }
      if (t) { f.ph.n++; addXp(1); if (auto) { logAdd(`🐾 ${PET.nameOf(p)}自己去幫忙：${t}`); paintLog(); } fx(k, `🐾 ${t}`, t[0] === '💧' ? 'water' : ''); snd(760); save(); paint(); if (curK === k) info(k); WK.hop(); WK.say(t + '！'); paintPetInfo(); }

    });
  }
  function autoHelp() {
    const p = PET.P(); if (!p || p.st !== 'pet' || !WK || night()) return false;
    const lv = PET.lvOf(p.xp).lv; if (lv < AUTO_LV || document.hidden || !availableOnline() || user?.seat!==farmSeat) return false;
    const mode=modeOf(F(),lv); if(mode==='manual')return false;
    const st = PET.stageOf(lv), f = F(), k = helpPlot(f, st, mode==='water'); if (k < 0 || helpLeft(f, st) <= 0) return false;
    doHelp(k, st, true); return true;
  }
  function petTap(patOnly=false) {
    const p = PET.P(); if (!p || p.st !== 'pet' || !WK) return;
    if (night()) { WK.say('💤 呼嚕…明天見'); return; }
    const st = PET.stageOf(PET.lvOf(p.xp).lv), f = F(), left = helpLeft(f, st), k = helpPlot(f, st, modeOf(f,PET.lvOf(p.xp).lv)==='water');
    if(!patOnly && st>=1 && left>0 && k<0)return WK.say('目前沒有需要幫忙的田喔！');
    if (!patOnly && st >= 1 && k >= 0 && left > 0) return doHelp(k, st, false);
    WK.hop(); PET.patJoy(); snd(880);
    WK.say(st === 0 && needPlot(f) >= 0 ? `有田要照顧喔！<small>我 Lv.${PET.EVO[0]} 進化以後就能幫忙</small>`
      : !patOnly && st >= 1 && k >= 0 && left <= 0 ? '今天幫好多次了～明天再幫你！' : pick(['💗 嘿嘿～', '今天也一起加油！', '農場好漂亮！', PET.SPECIES[p.sp].say]), 2800);
  }
  /* 收成的時候寵物跑過來一起開心 */
  function cheer(k) {
    if (!WK || WK.working() || night() || zoneOf(k) !== activeZone) return; const [x, y] = plotC(k);
    WK.go(x - 70, y + 40, () => { WK.hop(); WK.say('🎉 豐收！', 1800); });
  }
  function paintPetInfo() {
    const e = document.getElementById('fpinfo'); if (!e) return; const p = PET.P();
    const hb = document.getElementById('fphelp');
    if (hb) { if (!p || p.st !== 'pet') hb.hidden = true; else { const st0 = PET.stageOf(PET.lvOf(p.xp).lv), l0 = helpLeft(F(), st0), can = st0 >= 1 && l0 > 0 && !night(); hb.hidden = false; hb.classList.toggle('off', st0 >= 1 && !can);
      hb.innerHTML = `<span class="fphi">${PET.petArt(PET.look(p, { mood: 'happy' }))}</span>${st0 >= 1 ? `<span class="fhelper-name">請${PET.nameOf(p)}</span>幫忙 <b>${l0}</b>` : `摸摸<span class="fhelper-name">${PET.nameOf(p)}</span>`}`; } }
    if (!p || p.st !== 'pet') { e.innerHTML = '🥚 孵出寵物以後，牠會來農場陪你、幫你顧田！'; return; }
    const st = PET.stageOf(PET.lvOf(p.xp).lv), nm = PET.nameOf(p), left = helpLeft(F(), st);
    const lv=PET.lvOf(p.xp).lv, mode=modeOf(F(),lv);
    const signature=JSON.stringify([nm,st,left,mode,lv>=AUTO_LV]);
    if(e.dataset.helper===signature&&e.querySelector('.fp-pat'))return;
    e.dataset.helper=signature;
    e.innerHTML='<button type="button" class="fp-pat">摸摸寵物</button> '+(st===0?'進化後可以幫忙捉蟲、拔草。':
      '今日剩餘 <b>'+left+'／'+HELP_N[st]+'</b> 次'+
      '<label>幫忙模式<select id="fpMode"><option value="manual">手動幫忙</option><option value="auto" '+(lv<AUTO_LV?'disabled':'')+'>自動幫忙'+(lv<AUTO_LV?'（Lv.12）':'')+'</option><option value="water" '+(st<2?'disabled':'')+'>只幫忙澆水'+(st<2?'（Lv.18）':'')+'</option></select></label>'+
      '<small>'+(mode==='water'?'自動澆水，不花你的水滴。捉蟲、拔草留給你。':(mode==='auto'?'寵物會自己巡田，':'按田地左上角的幫忙按鈕，才會')+'捉蟲、拔草'+(st>=2?'或免費澆水':'')+'。')+'</small>');
    e.innerHTML += '<small>倉庫裡的菜也可以拿去餵牠</small>';
    tap(e.querySelector('.fp-pat'),()=>petTap(true));
    const select=e.querySelector('#fpMode');
    if(select){
      select.value=mode;
      select.onchange=()=>{
        if(!select.isConnected||user?.seat!==farmSeat||!needConnection()||unitCommitting||verForce||economyPaused){select.value=mode;return}
        const f=F(), next=select.value, actual=PET.P();
        if(actual?.st!=='pet'||modeOf({helpMode:{mode:next}},PET.lvOf(actual.xp).lv)!==next){select.value=mode;return}
        f.helpMode={mode:next,ts:Math.max(srvNow(),n0(f.helpMode?.ts)+1)};
        saveSum(true);paintPetInfo();
      }
    }
  }

  /* 偷菜模式的開關：一天只能切換一次（不能先開著去偷、再關掉保護自己） */
  async function smToggle() {
    if (toggleBusy) return;
    const account = user;
    toggleBusy = true;
    try {
      if (!(await fbOnline()) || user !== account) return toast('請先連上網路，才能切換偷菜模式');
      const choice = await syncStealChoice();
      if (!choice || user !== account) return toast('還沒同步偷菜設定，請稍後再試');
      const today = dkey(new Date(srvNow()));
      if (choice.smd >= today) return toast('🥷 偷菜模式今天已經切換過了，明天才能再改');
      const on = !choice.sm;
      const txt = on ? '要打開 🥷 偷菜模式嗎？\n\n・你可以去偷「也有打開」的同學的菜\n・別人也可以偷你的菜（成熟 1 小時後、每塊田最多 1 個，會留 🪙1 回禮給你）\n・今天打開以後，明天才能關掉'
        : '要關掉 🥷 偷菜模式嗎？\n\n・別人就不能偷你的菜了\n・你也不能去偷別人的菜\n・今天關掉以後，明天才能再打開';
      if (!confirm(txt) || user !== account) return;
      const next = { sm: on, smd: today, smv: Math.max(srvNow(), choice.smv + 1) };
      const result = await timeout(db.ref(base() + '/farmSteal').transaction(current => {
        const confirmed = validChoice(current);
        // 同一天兩台裝置同時切換，只接受第一個已確認的操作。
        if (!confirmed || confirmed.smd >= today || confirmed.smv !== choice.smv || confirmed.sm === on) return;
        return next;
      }, undefined, false), 12000);
      if (user !== account) return;
      if (!result.committed) {
        await syncStealChoice();
        return toast('偷菜模式剛在另一台裝置切換，已同步最新設定');
      }
      acceptStealChoice(validChoice(result.snapshot.val()), account);
      logAdd(on ? '🥷 你打開了偷菜模式' : '🛡️ 你關掉了偷菜模式');
      try { logPush({ k: 'sm', on: on ? 1 : 0, dv: typeof DEV === 'string' ? DEV : '' }); } catch (e) {}
      save(); render(); toast(on ? '🥷 偷菜模式打開了！' : '🛡️ 偷菜模式關掉了，你的菜很安全');
    } catch (e) {
      if (user === account) toast('偷菜設定尚未確認，請重新連線後再試');
    } finally {
      if (user === account) toggleBusy = false;
    }
  }

  /* ───────── 同學做的事：主人打開農場時算進去 ───────── */
  async function applyInbox() {
    if (!(await fbOnline()) || !user) return; const account = user;
    const choice = await syncStealChoice(); if (user !== account) return; let v = null;
    try { v = (await timeout(db.ref(`${ROOT}/farmact/${user.seat}`).get(), 8000)).val(); } catch (e) { return; }
    if (!v || user !== account) return; const f = F(); let changed = 0;
    for (const [id, a] of Object.entries(v)) {
      if (a?.a === 's' && !choice) continue;
      const P = a && plotOpen(a.k, lvOf(f.xp).lv) ? f.p[a.k] : null;
      const ok = P && CROPS[P.c] && P.t === a.pt;
      if (ok) {
        const S = stat(P), who = seatName(a.f);
        if (a.a === 'w' && (P.w || 0) < S.C.w) { P.w = (P.w || 0) + 1; P.wt = Date.now(); logAdd(`💧 ${who}幫你的${S.C.n}澆水`); changed++; }
        else if (a.a === 'g' && S.weed) { P.g = 2; logAdd(`🌿 ${who}幫你的${S.C.n}拔雜草`); changed++; }
        else if (a.a === 'b' && S.bug) { P.b = 2; logAdd(`🐛 ${who}幫你的${S.C.n}捉蟲`); changed++; }
        else if (a.a === 's' && choice?.sm && (P.s || 0) < STEAL_PER_PLOT) { P.s = (P.s || 0) + 1; addCoin(1); addXp(1); logAdd(`🥷 ${who}偷摘了 1 個${S.C.n}，留下 🪙1 回禮`); changed++; }
      }
      try { db.ref(`${ROOT}/farmact/${user.seat}/${id}`).remove(); } catch (e) { }
    }
    if (changed) { save(); paint(); paintLog(); toast(`📬 有 ${changed} 則農場消息`); }
  }

  // 每人只寫自己的存檔和公開農場。發件、收件及回覆各自和庫存同一次交易提交。
  // 公開的只有待辦與結果；rev 防止舊平板重新掛回已完成的互動。
  const newer367=(a,b)=>n0(a?.rev)>n0(b?.rev)?a:b||a;
  function book367(f){
    const x=f.io367||={rev:0};
    for(const k of ['out','ack','seen','used','days'])x[k]||={};
    return x
  }
  function touch367(x){
    x.rev=Math.max(Date.now(),n0(x.rev)+1);
    for(const d of Object.keys(x.days))if(d<dkey(new Date(Date.now()-32*86400000))&&!Object.values(x.out).some(a=>a.d===d))delete x.days[d]
  }
  const public367=x=>x?{rev:x.rev,out:x.out||{},ack:x.ack||{}}:{rev:0};
  const allowed367=(n,me)=>Number.isInteger(n)&&n!==me&&(isTest(me)?isTest(n):SEATS.flat().includes(n)&&!isTest(n));
  const issue367=(step,a,why)=>{try{logPush({k:'farm367',step,to:a.to,plot:a.k,act:a.a,why})}catch(_){}};
  function possible367(p,a,sm){
    if(!p||p.t!==a.pt||p.c!==a.c)return false;
    const s=stat(p);
    return a.a==='w'?s.thirsty&&n0(p.w)===a.w:a.a==='b'?s.bug:a.a==='g'?s.weed:
      a.a==='s'&&sm&&s.stealOK&&s.yieldN>1
  }
  const help382={w:'澆水',g:'除草',b:'捉蟲'};
  const unpaid382=x=>Object.keys(x?.out||{}).filter(id=>help382[x.out[id].a]&&!x.paid?.[id]);
  // 只在自己的 sum 交易內累加。paid 與 out 同一版、同時清除，永遠不送到公開農場。
  function reward382(f,id,today){
    const x=book367(f);
    if(x.paid?.[id])return;
    const d=x.days[today]||={s:f.hd===today?n0(f.tk):0,h:0};
    d.h=Math.max(n0(d.h),f.hd===today?n0(f.hc):0);
    const coin=d.h<HELP_COIN_MAX;
    if(coin){
      const p=PET.P();
      // 共用一格累計值，與同台裝置同時賺的其他金幣分開，合併時取最大值。
      if(!PET.coinOnce(p,'fh382',n0(p.cl.e.fh382)+1))throw Error('farm coin');
      d.h++;
    }
    addXp(1,'fh382');PET.note('fh',1,true);
    f.hd=today;f.hc=d.h;f.tk=d.s;
    (x.paid||={})[id]=coin?1:2;
    return coin
  }
  function backfill382(f,afterCommit){
    const x=book367(f),ids=unpaid382(x),today=dkey();
    if(!ids.length)return null;
    let coins=0;
    for(const id of ids)if(reward382(f,id,today))coins++;
    PET.checkAch(sum.pet,afterCommit);
    touch367(x);
    const line='已補發之前幫忙的獎勵，經驗 +'+ids.length+(coins?'，金幣 +'+coins:'')+
      (coins<ids.length?'。今天的幫忙金幣已拿滿，明天再來':'');
    logAdd(line);return line
  }
  // 入庫與 paid 必須在同一筆私人交易內，公開檔仍只有 out / ack。
  function payPick388(f,x,id,a){
    if(x.paid?.[id])return false;
    if(!stockChange(f,a.c,1))throw Error('farm pick');
    (x.paid||={})[id]=1;
    return true
  }
  function missingPicks388(x,all){
    return Object.entries(x?.out||{}).filter(([id,a])=>a.a==='s'&&!x.paid?.[id]&&
      Object.prototype.hasOwnProperty.call(CROPS,a.c)&&!all[a.to]?.io367?.ack?.[id])
  }
  function reserve367(f,a,afterCommit){
    const x=book367(f),slot=a.to+'_'+a.k+'_'+a.a+(a.a==='w'?a.w:'');
    if(n0(x.used[slot])>=a.pt||x.out[a.id]||Object.values(x.out).some(v=>v.to===a.to&&v.k===a.k&&v.a===a.a&&v.pt===a.pt))return 'duplicate';
    const d=x.days[a.d]||={s:f.hd===a.d?n0(f.tk):0,h:f.hd===a.d?n0(f.hc):0};
    if(a.a==='s'){
      if(!f.sm||d.s>=TAKE_MAX)return 'limit';
      payPick388(f,x,a.id,a);d.s++;
    }else if(a.a==='w'&&!resChange(f,'w',-1))return 'water';
    if(f.hd!==a.d){f.hd=a.d;f.tk=0;f.hc=0}
    f.tk=d.s;x.used[slot]=a.pt;x.out[a.id]=a;
    if(help382[a.a]){
      reward382(f,a.id,a.d);
      PET.checkAch(sum.pet,afterCommit);
    }
    touch367(x);return 'reserved'
  }
  function receive367(f,all,me){
    const x=book367(f);let changed=0;
    // 只採用每位發件人的最新完整清單。對方結清後，才移除回覆。
    for(const [seat,row] of Object.entries(all)){
      const n=+seat,r=row?.io367;
      if(!allowed367(n,me)||!Number.isSafeInteger(r?.rev)||n0(x.seen['s'+n])>=r.rev)continue;
      let relevant=false;
      for(const id of Object.keys(x.ack))if(id.startsWith(n+'_')&&!r.out?.[id]){delete x.ack[id];relevant=true}
      for(const [id,a] of Object.entries(r.out||{})){
        if(a?.to!==me||x.ack[id]||!Number.isInteger(a.k)||a.k<0||a.k>=MAXP||
          !Number.isSafeInteger(a.pt)||!Object.prototype.hasOwnProperty.call(CROPS,a.c)||!['s','b','g','w'].includes(a.a)||
          id!==[n,me,a.k,a.a,a.pt].join('_')+(a.a==='w'&&a.w?'_'+a.w:''))continue;
        const p=f.p[a.k],ok=plotOpen(a.k,lvOf(f.xp).lv)&&possible367(p,a,f.sm&&row.sm);
        relevant=true;x.ack[id]=ok?1:2;
        if(!ok)continue;
        if(a.a==='w'){p.w=n0(p.w)+1;p.wt=Date.now()}
        if(a.a==='g')p.g=2;
        if(a.a==='b')p.b=2;
        if(a.a==='s'){(x.picks||={})[a.k+':'+a.pt]=a.c;p.s=1;addCoin(1);addXp(1)}
        const name=CROPS[a.c].n;
        logAdd(seatName(n)+(a.a==='s'?'摘走了 1 個'+name+'，留下 1 金幣': '幫你的'+name+({w:'澆水',g:'拔雜草',b:'捉蟲'})[a.a]));
        changed++
      }
      if(relevant){x.seen['s'+n]=r.rev;touch367(x)}
    }
    return changed
  }
  function settle367(f,all){
    const x=book367(f);let count=0;
    for(const [id,a] of Object.entries(x.out)){
      const result=all[a.to]?.io367?.ack?.[id];
      if(result!==1&&result!==2)continue;
      const d=x.days[a.d];
      const steal=a.a==='s',who=seatName(a.to),today=dkey();
      if(steal&&x.paid?.[id]){
        delete x.paid[id];delete x.out[id];touch367(x);count++;
        continue
      }
      if(steal ? !d : !x.paid?.[id])continue;
      let line=who+'的農場';
      if(result===2){
        if(a.a==='w')resChange(f,'w',1);
        if(steal)d.s=Math.max(0,d.s-1);
        line+='已變動，'+(steal?'未摘取，退回次數':(a.a==='w'?'退回 1 滴水，':'')+'幫忙獎勵照樣保留')
      }else if(steal){
        stockChange(f,a.c,1);line+='已確認，取得 1 個'+CROPS[a.c].n
      }else{
        line+='已收到幫忙';
      }
      if(steal&&f.hd===a.d&&a.d===today)f.tk=d.s;
      if(x.paid)delete x.paid[id];
      logAdd(line);delete x.out[id];touch367(x);count++
    }
    return count
  }
  function helpMessage382(f,a){
    const result='幫忙'+help382[a.a]+'成功！';
    return result+(f.io367.paid[a.id]===1?'金幣 +1（今天還能拿 '+(HELP_COIN_MAX-f.hc)+' 枚）':'今天的幫忙金幣已拿滿，明天再來')
  }
  function publishPeer382(){
    VC=null;
    // 正式帳號已在 trade 寫入；測試帳號先存進度，再立刻送出 save 排定的公開資料。
    if(tst()){save();pubFlush()}else pubNow(true);
    refreshHelp382()
  }
  function refreshHelp382(){
    if(!user||!sum?.farm)return;
    paintRes();paintLog();
    updateVisits();
    if(view==='farm'){paint();paintStore();if(curK>=0)info(curK)}
    const mini=document.querySelector('#farmmini > .fmv')?.parentNode;
    if(mini)paintHomeFarm(mini);
    const f=F(),left=HELP_COIN_MAX-(f.hd===dkey()?n0(f.hc):0);
    for(const [id,n] of [['fvc',coins()],['fvw',f.water],['fvleft',Math.max(0,left)]]){
      const el=document.getElementById(id);if(el)el.textContent=n
    }
  }
  let peerBusy367=null,peerTimer367=0,peerRef382=null,peerCb382=null,rows382=null;
  function reconcile367(){
    if(peerBusy367)return peerBusy367;
    const account=user,before=rows382;
    peerBusy367=syncPeers367().finally(()=>{
      peerBusy367=null;
      // 收件交易期間有另一位同學送來新快照，立即再查，不等下次定時更新。
      if(user===account&&rows382&&rows382!==before)reconcile367()
    });
    return peerBusy367
  }
  async function syncPeers367(){
    if(!user||!sum||!availableOnline()||trading||document.hidden||verForce||economyPaused||unitCommitting||
      (typeof acctSync==='function'&&acctSync.ok!==user))return;
    const who=user,me=who.seat;
    let backfilled=false;
    try{
      // 私人存檔即可補發，不依賴公開農場、偷菜開關或對方回覆。
      if(unpaid382(sum.farm?.io367).length){
        const line=await trade(backfill382,true);
        if(user!==who)return;
        if(line){backfilled=true;toast(line);publishPeer382()}
      }
      // 舊登記先查一次最新回覆，以免初次監聽的快取還看不到已退回的偷摘。
      const before=rows382;
      const fresh=!before||missingPicks388(sum.farm?.io367,before).length;
      const snap=fresh?await timeout(db.ref(ROOT+'/farm').get(),8000):null;
      const all=rows382!==before&&rows382?rows382:(snap?snap.val():before)||{};
      if(user!==who||!availableOnline())return;
      // 舊偷摘已有回覆時交給 settle367，未回覆才補發。交易重試要重新檢查 paid。
      if(missingPicks388(sum.farm?.io367,all).length){
        const line=await trade(f=>{
          const book=book367(f),missing=missingPicks388(book,rows382!==before&&rows382?rows382:all);
          if(!missing.length)return null;
          for(const [id,a] of missing)payPick388(f,book,id,a);
          touch367(book);
          const msg='已補發之前偷摘的作物，共 '+missing.length+' 個，已經放進倉庫！';
          logAdd(msg);return msg
        },true);
        if(user!==who)return;
        if(line){backfilled=true;toast(line);publishPeer382()}
      }
      const x=sum.farm?.io367;
      if(!backfilled&&n0(x?.rev)>n0(all[me]?.io367?.rev))pubNow(true);
      const need=Object.entries(all).some(([s,row])=>allowed367(+s,me)&&row?.io367&&(
        Object.keys(row.io367.ack||{}).some(id=>x?.out?.[id])||
        (row.io367.rev>n0(x?.seen?.['s'+s])&&(Object.values(row.io367.out||{}).some(a=>a?.to===me&&!x?.ack?.[a.id])||
        Object.keys(x?.ack||{}).some(id=>id.startsWith(s+'_')&&!row.io367.out?.[id])))));
      if(!need||!await syncStealChoice()||user!==who||trading)return;
      const result=await trade(f=>{
        const rev=f.io367?.rev||0;
        const rejected=Object.entries(f.io367?.out||{}).filter(([id,a])=>all[a.to]?.io367?.ack?.[id]===2).map(([,a])=>a);
        const count=receive367(f,all,me)+settle367(f,all);
        return rev!==f.io367.rev?{count,rejected}:null
      },true);
      if(user!==who||!result)return;
      for(const a of result.rejected)issue367('settle',a,'not-applied');
      if(result.count&&sum.pet)PET.checkAch(sum.pet);
      if(!tst())saveSum(true);
      publishPeer382();
      if(result.count&&!backfilled)toast('有 '+result.count+' 則農場消息')
    }catch(e){if(user===who)issue367('check', {to:me,k:-1,a:'sync'},qKind(String(e.code||e.message))||'network')}

  }

  /* ───────── 拜訪同學的農場 ───────── */
  let VC = null;
  async function loadFarms() {
    if (VC?.ok && Date.now() - VC.at < 20000) return VC;
    const account=user;
    await fbOnline(); let v = null, pets = null;
    if (db && online) { try { const [a, b] = await Promise.all([db.ref(`${ROOT}/farm`).get(), db.ref(`${ROOT}/pet`).get()].map(x => timeout(x, 8000))); v = a.val() || {}; pets = b.val() || {}; } catch (e) { } }
    // 讀取途中若收到更新，以監聽到的最新農場為準。
    if(user!==account)return {ok:false};
    VC = { at: Date.now(), ok: !!(rows382||v), v: rows382||v||{}, pets: pets||{} }; return VC;
  }
  const normFarm = x => ({ xp: (x && x.xp) | 0, sm: !!(x && x.sm), p: Array.from({ length: MAXP }, (_, k) => (x && x.p && x.p[k]) || 0), d: fdNorm(x && x.d) });
  // 僅供拜訪使用。先依收件人分組，一次名單更新只掃一遍全班的 out。
  function visitIndex(all) {
    const index=new Map();
    for(const [seat,row] of Object.entries(all)){
      const io=row?.io367;
      if(String(+seat)!==seat||!Number.isSafeInteger(io?.rev)||io.rev<=0)continue;
      for(const [id,a] of Object.entries(io.out||{})){
        if(!Number.isInteger(a?.to))continue;
        if(!index.has(a.to))index.set(a.to,[]);
        index.get(a.to).push({from:+seat,id,a})
      }
    }
    return index
  }
  function effectiveFarm(s,all,index=visitIndex(all),legacy={}) {
    const owner=all[s],farm=normFarm(owner),lv=lvOf(farm.xp).lv;
    farm.p=farm.p.map(p=>p?{...p}:0);
    farm.pending=new Set();
    function apply(a,sm){
      const k=a.k,p=farm.p[k],key=k+a.a;
      if(!plotOpen(k,lv)||farm.pending.has(key)||!possible367(p,a,sm))return;
      farm.pending.add(key);
      // 尚未完成最後一次澆水，不能提早開始算成熟後的一小時。
      if(a.a==='w'){p.w=n0(p.w)+1;p.wt=Number.MAX_SAFE_INTEGER}
      if(a.a==='g')p.g=2;
      if(a.a==='b')p.b=2;
      if(a.a==='s')p.s=1
    }
    for(const {from,id,a} of index.get(s)||[]){
      if(!allowed367(from,s)||owner?.io367?.ack?.[id]||!Number.isInteger(a.k)||a.k<0||a.k>=MAXP||
        !Number.isSafeInteger(a.pt)||!Object.prototype.hasOwnProperty.call(CROPS,a.c)||!['s','b','g','w'].includes(a.a)||
        id!==[from,s,a.k,a.a,a.pt].join('_')+(a.a==='w'&&a.w?'_'+a.w:''))continue;
      apply(a,farm.sm&&all[from].sm)
    }
    for(const a of Object.values(legacy)){
      if(!a||!allowed367(+a.f,s))continue;
      const p=farm.p[a.k];
      if(p)apply({c:p.c,w:n0(p.w),...a},farm.sm)
    }
    return farm
  }
  // 本機交易已成功，公開監聽可能還沒追上。合併只存在於這次畫面的輸入。
  function visitRows(all){
    const me=user.seat,io=sum.farm?.io367;
    return n0(io?.rev)>n0(all[me]?.io367?.rev)
      ? {...all,[me]:{...all[me],sm:currentStealOn(),io367:public367(io)}} : all
  }
  // 已登記的水有時剛好讓作物長到下次缺水；同一輪尚不能再送第二滴。
  function displayStat(farm,k){
    const state=stat(farm.p?.[k]);
    if(state.thirsty&&farm.pending?.has(k+'w'))state.thirsty=false;
    return state
  }
  // 忽略公開時間、收據等不影響圖面的變化。澆水時間只透過可摘狀態影響畫面。
  function visitKey(farm,steal){
    return JSON.stringify([lvOf(farm.xp).lv,farm.d,farm.sm,steal,farm.p.map((p,k)=>{
      const a=displayStat(farm,k);
      return a.empty?0:[p.c,p.t,a.stage,a.thirsty,a.weed,a.bug,a.stealOK,a.yieldN]
    })])
  }
  let visits=null;
  function updateVisits(all){
    if(!visits)return;
    if(!visits.live())return visits.stop();
    visits.update(visitRows(all||visits.rows))
  }
  async function visitList(C) {
    visits?.stop();
    const account=user;
    C.innerHTML = '<div class="ld">讀取中…</div>';
    const cards=new Map();
    const session=visits={live:()=>user===account&&C.isConnected,rows:{},stop,update};
    // render 會整段移除頁面，點背景也會移除對話框。只觀察容器的祖先，不觀察田地內部。
    const observer=new MutationObserver(()=>{
      if(!session.live())stop();
      else if(session.dialog&&!session.dialog.m.isConnected)session.dialog.close()
    });
    for(let p=C.parentNode;p;p=p.parentNode)observer.observe(p,{childList:true});
    function stop(){
      observer.disconnect();
      session.dialog?.close();
      if(visits===session)visits=null
    }
    let grid,steal,R;
    R = await loadFarms(); if (visits!==session||!session.live()) return;
    if (!R.ok) { C.innerHTML = '<div class="ld">📴 連上網路才看得到同學的農場</div>'; }
    updateVisits(rows382||R.v);
    function update(all){
      session.rows=all;
      if(!R||!grid&&!Object.keys(all).length&&!R.ok)return;
      const index=visitIndex(all);
      session.dialog?.update(all,index);
      if(!grid||steal!==currentStealOn()){
        steal=currentStealOn();
        cards.clear();
        const f=F(),hc=f.hd===dkey()?f.hc||0:0;
        C.innerHTML = `<div class="fvhead">👫 去同學的農場幫忙：澆水、除草、捉蟲，每天最多拿 ${HELP_COIN_MAX} 枚金幣（今天還能拿 <b id="fvleft">${Math.max(0, HELP_COIN_MAX - hc)}</b> 枚）。${currentStealOn() ? '🥷 你開了偷菜模式：名字旁邊有 🥷 的同學，成熟超過 1 小時的菜可以偷摘 1 個（每天最多 ' + TAKE_MAX + ' 個）' : '想玩偷菜的話，到「我的農場」打開 🥷 偷菜模式（打開以後別人也能偷你的）'}</div> <div class="fvg"></div><div class="ld">同學們還沒開始種菜，邀請大家一起來吧！</div>`;
        grid=C.querySelector('.fvg')
      }
      const seats=(isTest(account.seat)?TEST_SEATS:SEATS.flat()).filter(s=>allowed367(s,account.seat));
      let changed=false;
      for(const s of seats){
        const prev=cards.get(s);
        if(!all[s]){
          if(prev){prev.el.remove();cards.delete(s);changed=true}
          continue
        }
        const Fm=effectiveFarm(s,all,index),key=visitKey(Fm,steal);
        if(prev?.key===key)continue;
        let help=0,ripe=0;
        const lv=lvOf(Fm.xp).lv;
        for(let k=0;k<plotsFor(lv);k++){
          const a=displayStat(Fm,k);
          if(a.thirsty||a.weed||a.bug)help++;
          if(a.stealOK&&a.yieldN>1&&Fm.sm&&steal)ripe++
        }
        const c={s,Fm,help,ripe,lv,key};
        const tpl=document.createElement('template');
        tpl.innerHTML=`<button data-s="${c.s}"><div class="fvm">${farmSVG(c.Fm, { mini: 1, visit:true, steal:c.Fm.sm && steal })}</div><div class="fvid">${window.lkName ? lkName(c.s, seatName(c.s), R.pets[c.s], true) : seatName(c.s)}${c.Fm.sm ? ' 🥷' : ''}<small>Lv.${c.lv}</small></div><span>${c.help ? `<i class="h">🙋 可以幫忙 ${c.help}</i>` : ''}${c.ripe ? `<i class="r">🥷 可以偷 ${c.ripe}</i>` : ''}${!c.help && !c.ripe ? '<i>一切都好</i>' : ''}</span></button>`;
        c.el=tpl.content.firstElementChild;
        tap(c.el,()=>visit(s,session));
        if(prev)prev.el.replaceWith(c.el);
        cards.set(s,c);changed=true
      }
      if(changed){
        const sorted=[...cards.values()].sort((a,b)=>(b.help+b.ripe)-(a.help+a.ripe)||a.s-b.s);
        sorted.forEach(({el},i)=>{if(grid.children[i]!==el)grid.insertBefore(el,grid.children[i]||null)})
      }
      if(grid.nextElementSibling.hidden!==!!cards.size)grid.nextElementSibling.hidden=!!cards.size
    }
  }
  async function visit(s,session=visits) {
    const visitor367=user;let busy367=false;
    if(!allowed367(s,user.seat)||session?.opening||session?.dialog)return;
    if(session)session.opening=true;
    const R = await loadFarms();
    let inbox = {}; try { inbox = (await timeout(db.ref(`${ROOT}/farmact/${s}`).get(), 8000)).val() || {}; } catch (e) { }
    if(session)session.opening=false;
    if(user!==visitor367||!R.ok||session!==visits||session&&!session.live())return;
    const pv=R.pets[s];
    let Fm=effectiveFarm(s,visitRows(session?.rows||rows382||R.v),undefined,inbox);
    const m = modal(`<div class="pmh fvtitle">🌾 ${window.lkName ? lkName(s, seatName(s), pv, true) : seatName(s)}的農場　<small id="fvlevel">Lv.${lvOf(Fm.xp).lv}</small></div>${zoneButtons(lvOf(Fm.xp).lv, 0)}<div class="fbox vis" id="fvbox"><div id="fvsvg"></div></div><div class="finfo" id="fvinfo">👆 點有 💧🌿🐛 的田幫忙${currentStealOn() && Fm.sm ? '，點 ✨ 的田可以偷摘 1 個 🥷' : ''}</div><div class="fres c"><span>💧 <b id="fvw">${F().water || 0}</b></span><span>🪙 <b id="fvc">${coins()}</b></span></div><button class="pmx">回去</button>`);
    let visitZone = 0,key=visitKey(Fm,currentStealOn());
    const paintV = () => { m.querySelector('#fvsvg').innerHTML = farmSVG(Fm, { zone: visitZone,visit:true,steal:Fm.sm&&currentStealOn() });fitField(m.querySelector('#fvsvg'));try{if(visitZone!==3)window.XMAS_THEME?.farm(m.querySelector('#fvsvg svg'))}catch(_){} m.querySelector('#fvw').textContent = F().water || 0; m.querySelector('#fvc').textContent = coins(); };
    paintV();
    const VW = pv && PET.SPECIES[pv.sp] ? walker(m.querySelector('#fvbox'), () => Object.assign({}, pv, { mood: 'happy' }), { zoom: () => false, zone: () => visitZone, F: () => Fm }) : null;
    const msg = t => m.querySelector('#fvinfo').innerHTML = t;
    function close(){
      VW?.stop();m.remove();
      if(session)session.dialog=null
    }
    function update(all,index){
      if(!m.isConnected)return close();
      const lv=lvOf(Fm.xp).lv;
      Fm=effectiveFarm(s,all,index,inbox);
      const next=visitKey(Fm,currentStealOn());
      if(key===next)return;
      key=next;
      const level=lvOf(Fm.xp).lv;
      if(lv!==level){
        m.querySelector('#fvlevel').textContent='Lv.'+level;
        if(level<zones[visitZone].level)visitZone=0;
        m.querySelector('.fzones').outerHTML=zoneButtons(level,visitZone);
        bindZones()
      }
      paintV()
    }
    if(session)session.dialog={m,close,update};
    const picked='這塊田已經被偷過了，留給主人吧！';
    function bindZones(){m.querySelectorAll('[data-zone]:not([disabled])').forEach(b => tap(b, () => {
      visitZone = Number(b.dataset.zone);
      m.querySelectorAll('[data-zone]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      paintV();
      if (VW) VW.place();
      msg('點一塊田查看可以幫忙的事');
    }))}
    bindZones();
    tap(m.querySelector('#fvbox'), async e => {
      if (busy367||user!==visitor367||!m.isConnected)return;
      if(!availableOnline())return;
      const g = e.target.closest('[data-k]'); if (!g) return; const k = +g.dataset.k, P = Fm.p[k], S = displayStat(Fm,k);
      if (night()) return msg('🌙 晚上農場在休息，明天再來吧');
      if (!plotOpen(k, lvOf(Fm.xp).lv)) return msg('這塊田還沒開放');
      if (S.empty) return msg('這塊田是空的');
      const act = S.bug ? 'b' : S.weed ? 'g' : S.thirsty ? 'w' : S.ripe ? 's' : '';
      if(act==='s'&&P.s>=STEAL_PER_PLOT)return msg(picked);
      if(!act&&Fm.pending.has(k+'w')||act==='s'&&!S.stealOK&&['w','g','b'].some(a=>Fm.pending.has(k+a)))
        return msg('現在不需要幫忙');
      if (!act) return msg(`${S.C.n}：還要 ${mmss(S.left)}，現在不需要幫忙`);
      if (act === 's') {   // 偷菜：兩個人都要開偷菜模式、成熟超過 1 小時、每塊田只能被偷 1 個
        if (!currentStealOn()) return msg('🥷 你還沒開偷菜模式，不能偷菜。想玩的話到「我的農場」打開（打開以後別人也能偷你的）');
        if (!Fm.sm) return msg(`${seatName(s)}沒有開偷菜模式，不能偷他的菜喔`);
        if(S.yieldN<=1)return msg('只剩 1 個，留給主人吧！');
        if (!S.stealOK) return msg(`${S.C.n}剛成熟，先讓主人收成吧！${mmss(S.stealIn)}後才能偷`);
      }
      if(!allowed367(+s,user.seat))return msg('測試帳號只能和測試農場互動');
      busy367=true;
      const a={to:+s,k,a:act,c:P.c,pt:P.t,w:n0(P.w),d:dkey(),id:[user.seat,s,k,act,P.t].join('_')+(act==='w'&&n0(P.w)?'_'+n0(P.w):'')};
      const say=text=>{if(user===visitor367&&m.isConnected)msg(text)};
      const valid=()=>user===visitor367&&m.isConnected&&availableOnline()&&!verForce&&!economyPaused;
      try{
        say('正在確認這塊田…');
        if(!await syncStealChoice()||!valid())return say('連線未確認，請稍後再試');
        const before=rows382;
        const [snap,old]=await Promise.all([ROOT+'/farm',ROOT+'/farmact/'+s].map(path=>timeout(db.ref(path).get(),8000)));
        if(!valid())return;
        inbox=old.val()||{};
        const all=visitRows(rows382&&rows382!==before?rows382:snap.val()||{});
        if(session)updateVisits(all);else update(all);
        const p=Fm.p[k];
        if(Fm.pending.has(k+act)||!plotOpen(k,lvOf(Fm.xp).lv)||!possible367(p,a,Fm.sm&&currentStealOn())){
          VC=null;issue367('check',a,'changed');
          return say(p?.s&&act==='s'?picked:'現在不需要幫忙，沒有扣水或次數。')
        }
        if(a.d!==dkey()||night())return say('時間已變更，請重新進入');
        let reason='';
        const result=await trade((f,afterCommit)=>{
          if(!valid()||a.d!==dkey()||night())return false;
          reason=reserve367(f,a,afterCommit);
          if(reason!=='reserved')return false;
          return act==='s'?'偷到 1 個'+CROPS[a.c].n+'，已經放進倉庫！':helpMessage382(f,a)
        },true);
        if(user!==visitor367)return;
        if(!result){
          issue367('reserve',a,reason&&reason!=='reserved'?reason:'unconfirmed');
          return say(({water:'你的水用完了，去練習拿水吧！',limit:'今天的次數已用完，或偷菜模式未開啟',duplicate:act==='s'?picked:'現在不需要幫忙'})[reason]||'尚未確認，請稍後查看農場消息')
        }
        publishPeer382();
        if(!session)update(visitRows(rows382||all));
        say(result)
      }catch(e){if(user===visitor367)issue367('visit',a,qKind(String(e.code||e.message))||'network');say('連線未確認，請稍後查看農場消息')}
      finally{busy367=false}
    });
    tap(m.querySelector('.pmx'),close);
  }

  /* ───────── 農場頁（左邊選單「農場」）：我的農場、同學的農場 ───────── */
  let tabK = 'mine';
  function farmView(P) {warmFarmIcons();if(!availableOnline())return false;   // 不能叫 view：會蓋掉平台的 view（目前在哪一頁）
    const h = el('div', 'h1', `<span class="tag">🌾</span>快樂農場`); h.style.setProperty('--c', '#74b816'); P.appendChild(h);try{lpHelpAttach(h,'farm')}catch(e){};
    const T = el('div', 'ptabs fk'); [['mine', '🌾 我的農場'], ['visit', '👫 同學的農場']].forEach(([k, n]) => { const b = el('button', tabK === k ? 'on' : '', n); tap(b, () => { if (tabK === k) return; tabK = k; render(); }); T.appendChild(b); });
    P.appendChild(T);
    const C = el('div', 'cd fkc'); P.appendChild(C);
    if (tabK === 'mine') page(C); else visitList(C);
  }

  /* ───────── 首頁的小卡片 ───────── */
  function homeCard() {
    const c=el('button','cd','');c.id='farmmini';
    const account=user,ready=waitForFarm();
    if(ready){
      const marker=el('span','','🌾 讀取農場中…');
      c.appendChild(marker);
      ready.then(()=>{if(user===account&&firstFarm?.ready===ready&&marker.isConnected&&marker.parentNode===c)paintHomeFarm(c)})
    }else paintHomeFarm(c);
    tap(c, () => { view = 'farm'; tabK = 'mine'; activeZone = 0; curK = -1; paintNavs(); render(); });
    return c
  }
  function paintHomeFarm(c){
    const own=F(),f=ownerPreview();
    let ripe=0,thirsty=0,grow=0;
    f.p.slice(0, plotsFor(lvOf(f.xp).lv)).forEach((P,k) => { const S = displayStat(f,k); if (S.empty) return; if (S.ripe) ripe++; else if (S.thirsty) thirsty++; else grow++; });
    c.innerHTML = `<div class="fmv">${farmSVG(f, { mini: 1, d: fdS() })}</div><div class="fmi"><div class="fmt">🌾 我的農場 <small>Lv.${lvOf(f.xp).lv}</small></div><div class="fms">${ripe ? `✨ ${ripe} 塊田可以收成！` : thirsty ? `💧 ${thirsty} 塊田口渴了` : grow ? `🌱 ${grow} 塊田長大中` : '🌱 快去種菜吧！'}　💧 ${own.water || 0}</div><small>${nextMilestone(lvOf(f.xp).lv)}</small></div><span class="pgo">▶</span>`;
  }

  /* ───────── 樣式 ───────── */
  const css = `
  .ga-host .ga-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.3rem;padding:.4rem 0 .55rem;width:100%}
  .ga-tabs button,.ga-action{font:inherit;font-size:clamp(14px,3.75vw,18px);font-weight:800;min-height:44px;border:0;border-radius:14px;padding:.4rem .16rem;color:#215843;background:#e4f2e6;white-space:nowrap}
  .ga-tabs [aria-pressed=true],.ga-action{background:#216348;color:white}
  .ga-body{color:#254734;text-align:left;padding-bottom:.45rem}
  .ga-banner{border-radius:18px;color:white;background:radial-gradient(ellipse at right top,#548e68,transparent 62%),#184f45;padding:.85rem 1rem;line-height:1.48;font-size:1rem}
  .ga-banner b{display:block;font-size:1.25rem;color:#fff1ad;margin-bottom:.16rem}
  .ga-row{display:grid;grid-template-columns:4.75rem 1fr 8.5rem;align-items:center;gap:.65rem;background:#fffbef;border:1px solid #eadfc8;border-radius:18px;padding:.65rem;margin-top:.55rem}
  .ga-art{width:100%;max-height:86px}
  .ga-row b{font-size:1.12rem;color:#264e39}
  .ga-note{font-size:.95rem;color:#4f5e4d;line-height:1.5;margin-top:.16rem}
  .ga-note span{display:inline-block;white-space:nowrap}
  .ga-low{color:#9c4123}
  .ga-actions{display:grid;gap:.25rem}
  .ga-action:disabled{background:#e7e8df;color:#565f53;opacity:1}
  @media(max-width:560px){
    .ga-row{grid-template-columns:clamp(42px,13vw,64px) minmax(0,1fr) auto;gap:.36rem;padding:.45rem}
    .ga-row b{font-size:1rem}.ga-note{font-size:.88rem}.ga-action{padding:.4rem .42rem}
    .ga-banner{font-size:.94rem}.ga-host .ga-tabs{gap:.22rem}
  }

  @media(orientation:landscape) and (max-height:510px){
    .ga-host .long-shop-header{display:grid;grid-template-columns:1fr auto;align-items:center;gap:.2rem}
    .ga-host .lkclosebar{grid-area:1/2}.ga-host .pmh{grid-area:1/1;margin:0;text-align:left;font-size:1.12rem}
    .ga-host .ga-tabs{grid-column:1/-1;padding:.12rem 0 .3rem}
    .ga-host .ga-banner{padding:.45rem .7rem;font-size:.9rem}.ga-host .ga-banner b{font-size:1rem}
  }


  .fv-head{padding:.9rem 1rem;border-radius:18px;background:linear-gradient(120deg,#154a3f,#266849);color:#fff;text-align:left}
  .fv-head b{font-size:1.15rem;color:#ffeba4}.fv-head p{margin:.25rem 0 0;font-size:1rem;line-height:1.5}
  .fv-tabs,.fv-grid{display:grid;gap:.45rem;margin:.8rem 0;grid-template-columns:repeat(4,minmax(0,1fr))}
  .fv-tabs button{background:var(--tint);border-radius:14px;color:var(--ink);border:2px solid transparent;font:inherit;font-weight:900;padding:.5rem 0;min-height:44px}
  .fv-tabs button[aria-pressed=true]{border-color:currentColor;box-shadow:0 2px currentColor}
  .fv-hint{display:flex;justify-content:space-evenly;gap:.22rem;flex-wrap:wrap;white-space:nowrap;font-size:clamp(14px,4vw,17px);color:#32553a;font-weight:700}
  .fv-cell{display:grid;justify-items:center;align-content:start;gap:.18rem;padding:.6rem .1rem;background:linear-gradient(#fffdf5,var(--tint));border-radius:16px;color:#254d35;border:1px solid #e1decf;font-size:1rem}
  .fv-sample{position:relative;display:grid;place-items:center;width:3.8rem;height:3.8rem}
  .fv-cell[data-grade="1"]:not(.fv-miss) .fv-img{transform:scale(1.18)}
  .fv-cell[data-grade="3"]:not(.fv-miss) .fv-sample:after,.fv-cell[data-grade="4"]:not(.fv-miss) .fv-sample:after{content:"";position:absolute;inset:.3rem;background:linear-gradient(135deg,#ff296c 15%,#ffcc16 36%,#30df83 49%,#42cfff 61%,#8c47fa 77%);-webkit-mask:var(--shape) center/contain no-repeat;mask:var(--shape) center/contain no-repeat;mix-blend-mode:color}
  .fv-cell[data-grade="4"]:not(.fv-miss) .fv-sample:after{background:linear-gradient(120deg,#5f2abc,#ff69d5,#83fbff,#5937ef)}
  .fsi .fv-price{flex:1 0 100%;min-width:0;white-space:normal;display:flex;flex-wrap:wrap;align-items:center;gap:.22rem;color:#574827;text-align:left;font-size:.95rem}
  .fv-price span{border-radius:.5rem;padding:.14rem .32rem;white-space:nowrap}
  .fv-price strong{flex-basis:100%;padding:.1rem .3rem}
  .fv-img{width:3.2rem;height:3.2rem;object-fit:contain;filter:var(--fx)}.fv-miss{background:#f4f5ef;color:#556259}.fv-miss img{filter:brightness(.35) saturate(.35);opacity:.46}
  @media(max-width:560px){.fv-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.fv-cell{font-size:.94rem}}

  .fzones{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin:.75rem 0;flex-wrap:wrap}@media(max-width:720px){.fzones{grid-template-columns:repeat(2,minmax(0,1fr))}}.fzones button{display:flex;align-items:center;justify-content:center;gap:.3rem;flex:1;min-width:6rem;min-height:48px;padding:.35rem .45rem;border:2px solid #d8edc8;background:#f4fbe8;border-radius:13px;color:#36582c;font:inherit;font-weight:800}.fzones button[aria-pressed=true]{background:#d3efad;border-color:#6b9b4d}.fzones button:disabled{background:#f2f4ef;color:#555;opacity:.78}.fzones small{display:block;font-size:.75rem}.f100-icon{width:1.85rem;height:1.85rem;object-fit:contain;vertical-align:middle}.f100-tile.wet{filter:brightness(.86) saturate(1.1)}.f100-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.65rem;margin:.7rem 0}.f100-cards article{display:flex;flex-direction:column;align-items:center;gap:.4rem;border-radius:13px;background:#f2f9e8;padding:.65rem;text-align:center}.f100-cards button:disabled{opacity:.6}.f100-unseen img{filter:grayscale(1);opacity:.62}.f100-awards img{width:5.2rem;height:5.2rem;object-fit:contain}#flv-meter{background:linear-gradient(90deg,#a9e34b,#74b816)}
  .ptabs.fk button.on{color:#5c940d}.fkc{border-top-left-radius:0;border-top-right-radius:0}
  .fsm{border:0;border-radius:14px;padding:.35rem .8rem;font-size:1.05rem;font-weight:900;background:#f1f3f5;color:#868e96;font-family:inherit}.fsm.on{background:#343a40;color:#fff}
  .fhead{display:flex;align-items:center;gap:1rem;flex-wrap:wrap;margin-bottom:.5rem}
  .flv{flex:1;min-width:12rem}.flv b{font-size:1.4rem;color:#5c940d;display:block}.flv small{font-size:.9rem;color:#888;font-weight:800}.flv .pbar{margin:.25rem 0 .1rem}
  .fres{display:flex;gap:.5rem;flex-wrap:wrap}.fres span{background:#fff;border:3px solid #e9ecef;border-radius:14px;padding:.2rem .7rem;font-size:1.25rem;font-weight:900;color:#495057}
  .fres.c{justify-content:center;margin:.4rem 0}
  .fnight{background:#e7e9ff;color:#5f3dc4;border-radius:14px;padding:.5rem .8rem;font-weight:900;margin-bottom:.5rem}
  .fbox{border-radius:22px;overflow:hidden;touch-action:manipulation;cursor:pointer;box-shadow:0 0 0 3px #d3f9d8;background:#bfe7ff}
  .farm{display:block;width:100%;height:auto}
  .farm .fplot{cursor:pointer}.farm image{pointer-events:none}.farm polygon{pointer-events:all}.farm.mini *{animation:none!important}   /* 首頁、同學列表的小農場不跑動畫（整張大圖一直重畫很耗電） */
  .farm .fripe{transform-box:fill-box;transform-origin:50% 100%}
  @keyframes fripe{50%{transform:scale(1.06)}}
  .farm .fbub{}   /* 2026-11：田上的泡泡、成熟搖擺、閃光、蟲都改成不動（每塊田一直動，整張農場圖一直重畫，平板會卡） */@keyframes fbub{50%{transform:translateY(-3px)}}.farm .fbub{transform-box:fill-box}
  .farm .fspark{transform-box:fill-box;transform-origin:center}@keyframes fspark{50%{opacity:.3}}
  .farm .fbug{}@keyframes fbug{to{transform:translateX(2px) rotate(8deg)}}
  .farm .fsmk circle{animation:fsmk 3s ease-out infinite;opacity:0}.farm .fsmk circle:nth-child(2){animation-delay:1s}.farm .fsmk circle:nth-child(3){animation-delay:2s}
  @keyframes fsmk{0%{opacity:0;transform:translateY(6px)}30%{opacity:.8}100%{opacity:0;transform:translateY(-14px)}}
  .farm .fcl{animation:fcl 50s linear infinite}@keyframes fcl{50%{transform:translateX(50px)}}
  .farm .fduck{animation:fduck 6s ease-in-out infinite}@keyframes fduck{50%{transform:translate(12px,4px)}}
  .farm .fbfly{animation:fbfly 7s ease-in-out infinite}.farm .fbfly.b2{animation-duration:9s;animation-direction:reverse}@keyframes fbfly{25%{transform:translate(30px,-20px)}50%{transform:translate(60px,0)}75%{transform:translate(20px,15px)}}
  .farm .fbarn{cursor:pointer}
  .farm .ffx{animation:ffx 1.5s ease-out forwards}@keyframes ffx{0%{opacity:0;transform:translateY(8px) scale(.7)}20%{opacity:1;transform:translateY(0) scale(1.1)}100%{opacity:0;transform:translateY(-34px)}}
  .farm .ffx{transform-box:fill-box}
  .fbar{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.7rem}.fbtn{border:0;border-radius:16px;padding:.55rem 1rem;font-size:1.15rem;font-weight:900;background:#fff;color:#5c940d;box-shadow:0 4px 0 #d8f5a2;font-family:inherit}.fbtn:active{transform:translateY(3px);box-shadow:0 1px 0 #d8f5a2}
  .finfo{margin-top:.6rem;background:#f4fce3;border-radius:14px;padding:.55rem .8rem;font-size:1.1rem;font-weight:900;color:#5c940d;min-height:1.6rem}.finfo small{color:#888;font-size:.9rem}
  .fmini{border:0;background:#e5dbff;color:#5f3dc4;border-radius:12px;padding:.25rem .6rem;font-weight:900;font-family:inherit;font-size:1rem}
  .frow2{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-top:.7rem}.fst{font-size:1.15rem;font-weight:900;color:#666;margin-bottom:.3rem}
  .fstore{cursor:pointer}.fstl{display:flex;flex-wrap:wrap;gap:.3rem .7rem}.fstl span{display:flex;align-items:center;font-weight:900;color:#555}.fstl .fpi{width:1.9rem;height:1.9rem;object-fit:contain;margin-right:.1rem}
  .fsmall{font-size:.95rem;color:#999;font-weight:800}.flg{font-size:1rem;font-weight:800;color:#555;display:flex;justify-content:space-between;gap:.5rem}.flg small{color:#aaa;flex:none}
  #skyShow{grid-column:1/-1}
  #skyShow:empty{display:none}
  .skyDoor,.skyHero{display:flex;align-items:center;gap:.7rem;border:2px solid #cfecfa;border-radius:18px;background:linear-gradient(100deg,#15265eeb,#254777bd),url(img/farm/sky318-banner.webp) center 17%/cover;color:white;text-align:left;padding:.55rem .8rem;font:inherit;width:100%;box-sizing:border-box}
  .skyDoor{cursor:pointer}.skyDoor img{width:2.65rem;height:2.65rem;object-fit:contain}.skyDoor span{flex:1}.skyDoor b,.skyHero b{display:block;color:#fff1b3;font-size:1.15rem}
  .skyHero img{width:22%;max-width:6rem}.skyHero{line-height:1.55}.skyLab{color:#243e57;line-height:1.45}
  .skySteps,.skyShelf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.45rem;margin:.7rem 0}
  .skySteps>div{display:flex;flex-direction:column;gap:.3rem;padding:.6rem .2rem;border-radius:15px;background:#eef8ff}
  .skySteps small{flex:1}.skySteps button{min-height:44px;border:0;border-radius:14px;background:#126858;color:white;font:inherit;font-weight:900;cursor:pointer;margin:.15rem}
  .skySteps button:disabled{background:#dfe9ed;color:#486075;cursor:default}
  .skyPity{background:#fff1cc;color:#784400;font-weight:900;border-radius:12px;padding:.45rem}
  .skyShelf>div{background:linear-gradient(#f9f3ff,#eee9fe);border:1px solid #dfd5f3;border-radius:16px;padding:.4rem 0}
  .skyShelf img{width:85%;max-width:7rem;display:block;margin:auto}.skyLab .dim{filter:brightness(0) opacity(.23)}
  .skyShelf small{display:block}.skyLab p{font-size:.92rem;margin:.6rem 0;text-align:left}
  .skyBuds{display:flex;justify-content:center;align-items:center;gap:.4rem;font-weight:bold}.skyBuds img{width:13%;max-width:3rem}
  @media(max-width:560px){
    .pmc.skyRoom{padding:.7rem}.skyHero{font-size:.88rem}.skyHero b{font-size:1rem}
    .skySteps{grid-template-columns:1fr;gap:.3rem}.skySteps>div{display:grid;grid-template-columns:1fr auto;text-align:left;align-items:center;padding:.3rem .5rem;gap:0}
    .skySteps button{grid-column:2;grid-row:1/3;min-width:6.3rem;font-size:.94rem}.skySteps small{font-size:.8rem}
    .skyShelf{gap:.2rem}.skyShelf b,.skyShelf small{font-size:clamp(.72rem,3.6vw,.96rem);white-space:nowrap}
    .skyPity{font-size:.9rem}.skyDoor{gap:.4rem;padding:.45rem}.skyDoor img{width:2.2rem;height:2.2rem}
  }
  .skyDoor small{white-space:nowrap;font-size:.89rem;display:inline-block;margin-right:.12rem}
  .skyRoom .pmh{position:sticky;top:0;z-index:2;background:white;display:flex;align-items:center;justify-content:space-between;padding:.25rem .15rem}
  .pmod .skyRoom .pmh .pmx{font-size:1rem;min-height:42px;padding:.3rem .95rem;margin:0;width:auto}
  @media(max-width:560px){.skyDoor small{font-size:.82rem}.skyDoor img:not(:first-child){width:9%;height:auto}.skyDoor{gap:.25rem}.skyRoom .pmx{margin-top:.35rem}}

  .fmc{max-width:46rem}
  .fseeds{display:grid;grid-template-columns:repeat(auto-fill,minmax(7.6rem,1fr));gap:.55rem;margin-bottom:.7rem}
  .fseeds button{background:linear-gradient(180deg,#fff,#f4fce3);border:3px solid #d8f5a2;border-radius:18px;padding:.4rem .3rem;display:flex;flex-direction:column;align-items:center;font-family:inherit}
  .fseeds .fsc{width:4.6rem;height:5rem;object-fit:contain;object-position:50% 100%}.fseeds b{font-size:1.1rem;color:#444}.fseeds small{font-size:.8rem;color:#888;font-weight:800}.fseeds em{font-style:normal;font-weight:900;color:#e67700;font-size:.95rem;margin-top:.1rem}
  .fseeds button.lock{opacity:.5;filter:grayscale(.6)}.fseeds button:active{transform:scale(.95)}
  .fall{display:flex;align-items:center;gap:.55rem;margin:0 auto .7rem;font:900 1.1rem inherit;font-family:inherit;color:#5c940d;background:#f4fce3;border:3px solid #d8f5a2;border-radius:16px;padding:.55rem 1rem;min-height:3rem}
  .fall i{flex:none;width:1.6rem;height:1.6rem;border:3px solid #82c91e;border-radius:8px;background:#fff;display:grid;place-items:center;font-style:normal}
  .fall.on{background:#d8f5a2;border-color:#82c91e}.fall.on i{background:#82c91e}.fall.on i::after{content:'✓';color:#fff;font-weight:900;font-size:1.1rem}
  .fsto{display:flex;flex-direction:column;gap:.4rem;margin-bottom:.7rem;text-align:left}.fsi{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:.4rem .6rem;background:#fff9db;border-radius:14px;padding:.35rem .6rem}
  .fsi .fpi{width:2.6rem;height:2.6rem;flex:none;object-fit:contain}.fsi b{flex:1;font-size:1.15rem;white-space:nowrap}.fsi small{color:#888;font-weight:800;white-space:nowrap}.fsi button{border:0;background:#ffe066;color:#e67700;border-radius:12px;padding:.35rem .7rem;font-weight:900;font-family:inherit}
  .fsell{font-size:1.3rem;margin-bottom:.4rem}
  .fvhead{font-size:1.05rem;font-weight:900;color:#5c940d;background:#f4fce3;border-radius:14px;padding:.55rem .8rem;margin-bottom:.7rem}
  .fvg{display:grid;grid-template-columns:repeat(auto-fill,minmax(10rem,1fr));gap:.7rem}
  .fvg button{background:#fff;border:0;border-radius:18px;box-shadow:0 4px 0 #d8f5a2;padding:.4rem;display:flex;flex-direction:column;align-items:center;font-family:inherit}
  .fvg .fvm{width:100%}.fvg .fvm svg{display:block;width:100%;height:auto;border-radius:12px}.fvid{display:flex;gap:.22rem .42rem;flex-wrap:wrap;justify-content:center;align-items:center;width:100%;font-size:1.1rem;font-weight:900;color:#5c940d}.fvid>small{color:#888;white-space:nowrap}
  .fvid>.lkt{max-width:100%;margin-left:0;white-space:normal;overflow-wrap:anywhere}
  .fvid .lkplate,.fvtitle .lkplate{width:min(100%,10rem)}.fvtitle .lkplate{display:inline-grid;vertical-align:middle}
  .fvg button>span{display:flex;gap:.3rem;flex-wrap:wrap;justify-content:center;margin-top:.2rem}
  .fvg i{font-style:normal;font-size:.85rem;font-weight:900;border-radius:10px;padding:.1rem .45rem;background:#f1f3f5;color:#888}.fvg i.h{background:#e7f5ff;color:#1c7ed6}.fvg i.r{background:#fff9db;color:#e67700}
  .fbox.vis{max-width:min(40rem,calc(72vh * var(--field-ratio,1.5)));margin:0 auto}
  #farmmini{display:flex;align-items:center;gap:.9rem;width:100%;margin-top:1rem;text-align:left;border:0;background:linear-gradient(135deg,#fff,#f4fce3);cursor:pointer;font-family:inherit}
  #farmmini .fmv{width:7.5rem;flex:none}#farmmini .fmi{flex:1;min-width:0}#farmmini .fmt{font-size:1.4rem;font-weight:900;color:#5c940d}#farmmini .fmt small{font-size:1rem;color:#94d82d}#farmmini .fms{font-size:1.05rem;color:#666;font-weight:800;margin-top:.2rem}#farmmini .pgo{font-size:1.6rem;color:#94d82d}
  .farmend{color:#5c940d}
  .fbox{position:relative}.fpetL{position:absolute;inset:0;pointer-events:none;overflow:hidden}
  .fpet{position:absolute;aspect-ratio:1;transform:translate(-50%,-90%);transition-property:left,top;transition-timing-function:linear;pointer-events:none;z-index:2}.fpet.talk{z-index:4}   /* 2026-11：寵物常走到田上，點田會點到牠、變成叫牠幫忙（浪費次數）→ 寵物不接收點擊，點下去一定是點到田；要牠幫忙按左上角的按鈕 */
  .fphelp{position:absolute;left:.6rem;top:.6rem;z-index:3;display:flex;align-items:center;gap:.3rem;border:0;border-radius:12px;background:rgba(255,255,255,.92);box-shadow:0 2px 6px rgba(0,0,0,.12);font-size:1rem;font-weight:900;color:#d6336c;padding:.25rem .7rem .25rem .35rem;font-family:inherit;cursor:pointer}.fphelp[hidden]{display:none}.fphelp .fphi{width:1.9rem;height:1.9rem;display:block}.fphelp .fphi svg,.fphelp .fphi img{width:100%;height:100%}.fphelp b{background:#ae3ec9;color:#fff;border-radius:99px;padding:0 .45rem;font-size:.9rem}.fphelp.off{color:#868e96}
  .fpet .fpa{width:100%;height:100%;transition:transform .25s}.fpet.flip .fpa{transform:scaleX(-1)}
  .fpet.walk .fpa>.pa{animation:fpw .3s ease-in-out infinite alternate}@keyframes fpw{from{transform:translateY(0) rotate(-4deg)}to{transform:translateY(-7%) rotate(4deg)}}
  .fpet.hop .fpa>.pa{animation:fph .6s ease-out}@keyframes fph{40%{transform:translateY(-32%) scale(.96,1.05)}80%{transform:translateY(0) scale(1.08,.92)}}
  .fpet.zz .fpa>.pa{animation:fpz 3.6s ease-in-out infinite}@keyframes fpz{50%{transform:scale(1.04,.96)}}
  .fpb{position:absolute;left:50%;bottom:88%;transform:translateX(-50%) scale(.6);opacity:0;transition:opacity .2s,transform .2s;background:#fff;border-radius:14px;padding:.25rem .6rem;font-size:clamp(.8rem,1.5vw,1.1rem);font-weight:900;color:#555;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,.18);pointer-events:none;text-align:center;line-height:1.3}
  .fpb.on{opacity:1;transform:translateX(-50%) scale(1)}.fpb small{display:block;font-size:.75em;color:#999}.fpb .fbi{width:1.5em;height:1.5em;vertical-align:-.4em}
  .fpinfo label{display:flex;align-items:center;gap:.45rem;margin:.4rem 0;flex-wrap:wrap}
  .fpinfo select,.fpinfo .fp-pat{min-height:44px;max-width:100%;background:white;border:2px solid #efaaca;border-radius:12px;padding:.3rem .55rem;color:#852550;font:inherit;font-size:max(16px,1rem)}
  .fpinfo select{flex:1 1 9rem}
  .fpinfo{margin-top:.5rem;background:#fff0f6;border-radius:14px;padding:.5rem .8rem;font-size:1.05rem;font-weight:900;color:#d6336c}.fpinfo b{color:#ae3ec9}.fpinfo small{display:block;color:#90345c;font-size:.95rem;margin-top:.15rem}
  .fsi .fpf{background:#ffdeeb;color:#d6336c}

  .fmain{display:flex;flex-wrap:wrap;gap:.8rem;align-items:flex-start;justify-content:center}
  .fmain>.fbox{flex:999 1 52rem;min-width:0;max-width:calc(var(--field-height, 85vh) * var(--field-ratio,1.5));isolation:isolate}
  @media (max-width:900px),(orientation:portrait){
    .fmain{--field-height:calc(100vh - 9.5rem - env(safe-area-inset-bottom))}
    .fmain>.fbox{scroll-margin-top:4.5rem}
    .fmain .fside .fact{scroll-margin-top:4.5rem;scroll-margin-bottom:calc(5rem + env(safe-area-inset-bottom))}
  }
  .fside{flex:1 1 18rem;min-width:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:.5rem}
  .fside .fact{scroll-margin:1rem 0}
  .fside .finfo,.fside .fpinfo{margin-top:0}
  .fzoom{position:absolute;right:.6rem;top:.6rem;z-index:3;border:0;border-radius:12px;background:rgba(255,255,255,.92);box-shadow:0 2px 6px rgba(0,0,0,.12);font-size:1rem;font-weight:900;color:#2e7554;padding:.3rem .7rem;font-family:inherit}
  .fbox.compact .fhelper-name{display:none}
  .fbox.compact .fphelp,.fbox.compact .fzoom{padding:.25rem .45rem;gap:.2rem}
  .finfo{background:#fff;border:3px solid #eaf4de;color:#33443b}
  .fsh{font-size:1.35rem;font-weight:900;color:#2e7554}.fss{font-size:1rem;color:#657065;font-weight:800;margin-top:.15rem}
  .fsel2{display:flex;gap:.6rem;align-items:center}.fsel2 .fsci{width:4.6rem;height:4.6rem;object-fit:contain;flex:none}
  .fchips{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.2rem}.fchips i{font-style:normal;font-size:.9rem;font-weight:900;border-radius:10px;padding:.1rem .5rem;background:#f1f3f5;color:#657065}.fchips i.ok{background:#fff3bf;color:#e67700}.fchips i.wt{background:#e7f5ff;color:#397cab}.fchips i.bd{background:#fff0f0;color:#b44949}
  .fact{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.6rem}.fact button{flex:1 1 8rem;min-height:3rem;border:0;border-radius:14px;font-size:1.15rem;font-weight:900;font-family:inherit}
  .fwatering{flex-direction:column}.fwatering button{flex:auto;font-size:1rem}.fwatering button:disabled{opacity:.6}
  .fgo{background:#2e7554;color:#fff;box-shadow:0 4px 0 #1f5139}.fgo2{background:#fff;color:#2e7554;border:3px solid #cfe5c4!important}
  .farm [data-k].fsel{filter:drop-shadow(0 0 3px #2e7554) drop-shadow(0 0 3px #2e7554) drop-shadow(0 0 6px #9be37a)}
  .fbar{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem}.fbtn.big{white-space:nowrap}
  .fbtn.big{display:flex;align-items:center;justify-content:center;gap:.4rem;min-height:3.4rem;font-size:1.2rem;border:3px solid #eaf4de}
  .fbtn.big[data-k="all"]{flex-wrap:wrap;row-gap:0;align-content:center}.fbtn.big small{font-size:.72em;color:#8a9a6e;font-weight:800;flex-basis:100%;text-align:center;line-height:1.1}.fbtn.big small:empty{display:none}.fbtn:disabled{opacity:.5;filter:grayscale(.5)}.fbim{width:1.6em;height:1.6em;vertical-align:-.45em}
  .fsum{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;margin-top:.6rem;min-height:2.75rem}
  .fsc{border:2px solid #d8f5a2;background:#fff;color:#5c940d;border-radius:999px;padding:.4rem .9rem;font:900 1rem inherit;font-family:inherit;min-height:2.75rem}.fsc b{font-size:1.15em}
  .fsc-ripe{border-color:#ffd8a8;color:#d9480f}.fsc-thirsty{border-color:#a5d8ff;color:#1971c2}.fsc-care{border-color:#ffc9c9;color:#c92a2a}
  .fok{color:#5c940d;font-weight:900}
  .farm [data-k].fhint{filter:drop-shadow(0 0 4px #f59f00) drop-shadow(0 0 4px #f59f00) drop-shadow(0 0 8px #ffd43b);transition:filter .3s}
  .fbtn .fbi{font-size:1.4rem}
  .fmain>.fsum,.fmain>.fbar,.fmain>#skyShow{flex:0 0 100%;min-width:0;margin-top:0}
  @media (max-width:900px),(orientation:portrait){.fbar{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .pmod.pask.fdtry{z-index:70}.fdtry .pmc{max-width:34rem}.fdtry .ptryi{text-align:center;font-weight:800;margin:.3rem 0 .6rem}.fdpv{border-radius:16px;overflow:hidden;margin-bottom:.5rem;background:#a5d8ff}.fdpv svg{display:block;width:100%;height:auto}.fdslot{cursor:pointer}
  .fdsl{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.35rem;margin-bottom:.35rem}
  .fdsl button{border:3px solid #d8f5a2;background:#fff;border-radius:14px;padding:.25rem .1rem;font:800 .85rem/1.2 inherit;font-family:inherit;color:#5c940d;display:flex;flex-direction:column;align-items:center;min-width:0}
  .fdsl button b{font-size:1.25rem}.fdsl button small{font-size:.72rem;color:#888;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fdsl button.on{border-color:#f08c00;background:#fff4e6;color:#d9480f}
  .fdtip{font-size:.92rem;font-weight:800;color:#666;margin:.2rem 0 .55rem}
  .fdg{display:grid;grid-template-columns:repeat(auto-fill,minmax(8rem,1fr));gap:.55rem;margin-bottom:.7rem}
  .fdc{position:relative;background:linear-gradient(180deg,#fff,#f4fce3);border:3px solid #d8f5a2;border-radius:18px;padding:.45rem .35rem;display:flex;flex-direction:column;align-items:center;gap:.15rem}
  .fdc.on{border-color:#f08c00;background:linear-gradient(180deg,#fff,#fff4e6)}.fdc.nofit{opacity:.55}
  .fdc img{width:5.4rem;height:5.4rem;object-fit:contain;object-position:50% 100%}.fdc b{font-size:1rem;color:#444;text-align:center}.fdc>small{font-size:.75rem;color:#e67700;font-weight:800}
  .fdz{position:absolute;left:.35rem;top:.3rem;font-style:normal;font-size:.75rem;font-weight:900;color:#fff;border-radius:8px;padding:0 .35rem;background:#74c0fc}.fdz.M{background:#b197fc}.fdz.L{background:#f783ac}
  .fdb{border:0;border-radius:12px;padding:.35rem .5rem;font:900 .92rem inherit;font-family:inherit;width:100%;display:flex;flex-direction:column;align-items:center}
  .fdb.buy{background:#ffd43b;color:#7a4f00}.fdb.buy:disabled{background:#f1f3f5;color:#aaa}.fdb.buy small{font-size:.7rem}.fdb.put{background:#69db7c;color:#fff}.fdb.off{background:#f1f3f5;color:#666}.fdb.no{background:none;color:#aaa;font-size:.8rem}
  @media (max-width:560px){.fdsl{grid-template-columns:repeat(3,minmax(0,1fr))}.fdg{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:700px){.frow2{grid-template-columns:1fr}.fseeds{grid-template-columns:repeat(auto-fill,minmax(6.4rem,1fr))}.fvg{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);


  // 舊版開關只讀取當時明確存下的設定，歷史訊息不能用來重新打開。
  const stealDay = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) ? value : '';
  const stealTime = value => Number.isSafeInteger(value) && value > 0 && value < 8.64e15 - 8 * 3600000 ? value : 0;
  const stealKnown = farm => [true, false, 1, 0].includes(farm?.sm);
  function stealChoice(farm) {
    let sm = farm?.sm === true || farm?.sm === 1;
    const smd = stealDay(farm?.smd), smv = stealKnown(farm) ? stealTime(farm.smv) : 0;
    if (!smv && !smd) sm = false; // 沒有明確選擇日期的舊開關，安全預設為關閉。
    return { sm, smd, smv };
  }
  function newerStealChoice(a, b) {
    if (a.smv !== b.smv) return a.smv > b.smv ? a : b;
    if (a.smd !== b.smd) return a.smd > b.smd ? a : b;
    return { sm: a.sm && b.sm, smd: a.smd, smv: a.smv };
  }
  function setStealChoice(farm, choice) {
    farm.sm = choice.sm;
    if (choice.smd) farm.smd = choice.smd;
    else delete farm.smd;
    if (choice.smv) farm.smv = choice.smv;
    else delete farm.smv;
    return farm;
  }
  function mergeStealMode(merged, local, remote) {
    const a = stealChoice(local), b = stealChoice(remote);
    const choice = newerStealChoice(a, b);
    if (merged.sm === choice.sm && (merged.smd || '') === choice.smd && (merged.smv || 0) === choice.smv) return merged;
    return setStealChoice({ ...merged }, choice);
  }

  // 獨立存在 u/座號/密碼/farmSteal，只接受明確切換與第一次雲端移轉。
  // 舊版整份 sum 或公開農場存檔都不能成為新的選擇。
  let choiceOwner = null, savedChoice = null, choiceRef = null, choiceCb = null, publicChoiceRef = null, publicChoiceCb = null, choiceTask = null, toggleBusy = false, choiceConfirmed = false;
  const validChoice = value => stealKnown(value) && stealTime(value.smv) ? stealChoice(value) : null;
  function choiceForAccount() {
    if (choiceOwner !== user) {
      choiceOwner = user;
      choiceConfirmed = false;
      savedChoice = user ? validChoice(LS.get('learn601_farm_steal_' + qCur(), null)) : null;
    }
    return savedChoice;
  }
  function currentStealOn() { const choice = choiceForAccount(); return !!(choiceConfirmed && choice?.sm); }
  function stealLabel() { choiceForAccount(); return choiceConfirmed ? (currentStealOn() ? '開' : '關') : '待同步'; }
  function alignStealChoice(farm, choice = choiceForAccount()) {
    if (farm && choice) setStealChoice(farm, choice);
    return farm;
  }
  function stealNeedsSync(farm, choice = choiceForAccount()) {
    return !!(farm && choice && (farm.sm !== choice.sm || (farm.smd || '') !== choice.smd || (farm.smv || 0) !== choice.smv));
  }
  function acceptStealChoice(choice, account) {
    if (!choice || user !== account) return;
    const previous = choiceForAccount();
    if (previous && previous.smv > choice.smv) return; // 避免較晚送達的舊監聽回應
    const changed = !previous || previous.smv !== choice.smv || previous.sm !== choice.sm;
    savedChoice = choice;
    choiceConfirmed = true;
    LS.set('learn601_farm_steal_' + qCur(), choice);
    const farm = sum?.farm;
    const mirrored = stealNeedsSync(farm, choice);
    if (farm) alignStealChoice(farm, choice);
    paintStealMode();
    if(changed)updateVisits();
    if (mirrored || changed) {
      if (farm) saveSum(true);
      if (farm) pubNow(true);
    }
  }
  async function syncStealChoice() {
    if (!user || !db || !online) return null;
    const account = user, key = base();
    if (choiceTask?.account === account) return choiceTask.promise;
    const task = { account, promise: null };
    choiceTask = task;
    task.promise = (async () => {
      try {
        if (!(await ensureBind()) || user !== account) return null;
        const ref = db.ref(key + '/farmSteal');
        let value = validChoice((await timeout(ref.get(), 10000)).val());
        if (user !== account) return null;
        if (!value) {
          // 第一次使用新版，依伺服器現有農場開關移轉。歷史消息僅供查看。
          const farm = (await timeout(db.ref(key + '/sum/farm').get(), 10000)).val();
          if (user !== account) return null;
          const migrated = stealChoice(farm);
          const initial = { sm: migrated.sm, smd: migrated.smd, smv: Math.max(srvNow(), migrated.smv) };
          const result = await timeout(ref.transaction(current => validChoice(current) || initial, undefined, false), 12000);
          if (!result.committed || user !== account) return null;
          value = validChoice(result.snapshot.val());
        }
        acceptStealChoice(value, account);
        return value;
      } catch (e) { return null; }
      finally { if (choiceTask === task) choiceTask = null; }
    })();
    return task.promise;
  }
  function listenStealChoice() {
    if (!user || !db) return;
    const account = user, path = base() + '/farmSteal';
    if (choiceRef?.__path !== path) {
      stopStealChoice();
      choiceForAccount();
      choiceRef = db.ref(path);
      choiceRef.__path = path;
      choiceCb = choiceRef.on('value', snap => {
        if (user !== account) return;
        const value = validChoice(snap.val());
        if (value) acceptStealChoice(value, account);
        else syncStealChoice();
      }, () => {});
      publicChoiceRef = db.ref(ROOT + '/farm/' + account.seat + '/sm');
      publicChoiceCb = publicChoiceRef.on('value', snap => {
        if (user !== account || !choiceConfirmed) return;
        const choice = choiceForAccount();
        if (choice && (snap.val() === 1 || snap.val() === true) !== choice.sm) pubNow(true);
      }, () => {});
    }
    if (online) syncStealChoice();
    // listenSum 在登入、重連、回前景都會呼叫。只訂閱一次，忙碌時漏過的通知用最新快照重試。
    if(!peerRef382&&typeof acctSync==='function'&&acctSync.ok===account){
      peerRef382=db.ref(ROOT+'/farm');
      peerCb382=peerRef382.on('value',snap=>{
        if(user!==account)return;
        rows382=snap.val()||{};VC=null;reconcile367();firstFarm?.finish();updateVisits(rows382)
      },()=>{rows382=null});
      peerTimer367=setInterval(reconcile367,15000);
      reconcile367()
    }else if(peerRef382)reconcile367();
  }
  function stopStealChoice() {
    firstFarm?.finish();firstFarm=null;
    visits?.stop();
    if(peerRef382&&peerCb382)peerRef382.off('value',peerCb382);
    clearInterval(peerTimer367);peerRef382=peerCb382=rows382=VC=null;
    if (choiceRef && choiceCb) try { choiceRef.off('value', choiceCb); } catch (e) {}
    if (publicChoiceRef && publicChoiceCb) try { publicChoiceRef.off('value', publicChoiceCb); } catch (e) {}
    choiceRef = choiceCb = publicChoiceRef = publicChoiceCb = null;
    choiceConfirmed = false;
    choiceOwner = savedChoice = choiceTask = null;
    toggleBusy = false;
  }
  function publicWithChoice(payload, current, choice) {
    // 已有較新的正式公開版本時，不用較早讀取的設定覆蓋它；下一次監聽會再同步。
    const published = validChoice(current);
    const effective = published && published.smv > choice.smv && current?.smCanonical === published.smv ? published : choice;
    const result = setStealChoice({ ...payload }, effective);
    result.sm = effective.sm ? 1 : 0;
    result.smCanonical = effective.smv;
    const io=newer367(payload.io367,current?.io367);
    if(io)result.io367=io;
    return result;
  }
  function paintStealMode() {
    const button = document.getElementById('fsm');
    if (!button) return;
    const on = currentStealOn();
    button.classList.toggle('on', on);
    button.textContent = '🥷 偷菜模式：' + stealLabel();
  }
  function restoreFarm(backup, current, now) {
    const restored=cloneF({...backup,water:current?.water??backup?.water??0,b:now,u:now,restoreAt:now});
    const choice=stealChoice(current);setStealChoice(restored,{...choice,smv:choice.smv||stealTime(now)});
    restored.expandedPlots={...backup?.expandedPlots};
    restored.p=Array.from({length:MAXP},(_,k)=>{
      const absent=k>=MAIN_PLOTS&&!Object.prototype.hasOwnProperty.call(backup?.p||{},k);
      if(absent&&current?.expandedPlots?.[k])restored.expandedPlots[k]=1;
      return cloneF((absent?current?.p?.[k]:backup?.p?.[k])||0)
    });
    restored.hk=Array.from({length:MAXP},(_,k)=>restored.p[k]?0:Math.max(n0(current?.hk?.[k]),n0(current?.p?.[k]?.t)));
    if(current?.io367)restored.io367=cloneF(current.io367);else delete restored.io367;
    const harvested=skyTotal(backup);
    if(harvested)restored.skyBase=harvested;
    delete restored.sl;delete restored.rl;restored.xl={b:n0(restored.xp),e:{}};
    compactLedger(restored);
    // Restore keeps the snapshot quantities, without replaying old harvests or sales.
    if(backup.sl && backup.vbook){
      const q=gradeStock(backup),kept={};
      for(const c of CK)Object.assign(kept,portions(backup,c,backup.store?.[c]||0,true,q).use);
      if(Object.keys(kept).length)restored.sl.vb={p0:packNet(kept,gradeKeys)};
    }
    return restored;
  }
  // Care state for the same planting time: monotonic values; no averaging.
  function mergePlot(a,b,h){a=a?.t>h?a:0;b=b?.t>h?b:0;if(!a)return b;if(!b)return a;if(+a.t!==+b.t)return +a.t>+b.t?a:b;
    // Timestamp collision with different crops: choose a stable crop identity.
    if(a.c!==b.c)return String(a.c)<String(b.c)?a:b;
    const p={};for(const k of [...new Set([...Object.keys(a),...Object.keys(b)])].sort()){p[k]=a[k]===undefined?b[k]:b[k]===undefined?a[k]:stableF(a[k])>=stableF(b[k])?a[k]:b[k]}
    for(const k of ['w','wt','f','fz','g','b','s'])if(a[k]!=null||b[k]!=null)p[k]=Math.max(n0(a[k]),n0(b[k]));else delete p[k];
    return p;
  }
  function mergeFarm(local, remote) {
    const valid=f=>f&&f.p&&typeof f.p==='object';
    if(!valid(local)||!valid(remote)){const src=valid(local)?local:remote;if(!valid(src))return src;return mergeStealMode(compactLedger(cloneF(src)),local,remote)}
    if((local.restoreAt||0)!==(remote.restoreAt||0))return mergeStealMode(compactLedger(cloneF((local.restoreAt||0)>(remote.restoreAt||0)?local:remote)),local,remote);
    const L=initLedger(cloneF(local)),R=initLedger(cloneF(remote));
    // Metadata order never depends on merged XP (which is a sum).
    const Win=(a,b)=>n0(a.u)!==n0(b.u)?(n0(a.u)>n0(b.u)?a:b):stableF(a)>stableF(b)?a:b;
    const W=Win(L,R),M={...W};const handled=new Set(['hk','p','expandedPlots','works','nursery','vbook','discovery','discoveryVersion','sl','rl','aqg','xl','xp','orders','ph','hd','hc','tk','uh','eggRow','eggRowId','b','u','log','store','water','fert','sm','smv','smd','restoreAt']);for(const k of new Set([...Object.keys(L),...Object.keys(R)]))if(!handled.has(k)){const a=L[k],b=R[k];M[k]=a===undefined?b:b===undefined?a:stableF(a)>=stableF(b)?a:b}
    if(L.io367||R.io367){
      M.io367=cloneF(newer367(L.io367,R.io367));
    }
    M.hk=Array.from({length:MAXP},(_,k)=>Math.max(L.hk[k],R.hk[k]));M.p=Array.from({length:MAXP},(_,k)=>mergePlot(L.p[k],R.p[k],M.hk[k]));
    if(L.nursery||R.nursery)M.nursery=gardenMerge(L.nursery,R.nursery);
    if(L.works||R.works)M.works=combineWorks(L.works,R.works);
    if(L.vbook||R.vbook){M.vbook={};for(const c of CK){const mask=(L.vbook?.[c]|R.vbook?.[c])&15;if(mask)M.vbook[c]=mask}}
    M.expandedPlots=maxMap(L.expandedPlots,R.expandedPlots);M.discovery=maxMap(L.discovery,R.discovery);M.discoveryVersion=Math.max(n0(L.discoveryVersion),n0(R.discoveryVersion));
    const lo=originStock(L.sl),ro=originStock(R.sl),S=rankCmp(L.sl.m,R.sl.m,lo,ro)>=0?L.sl:R.sl;
    const origin=S===L.sl?lo:ro;M.sl={b:origin,m:S.m,e:{},h:{},v:2};compactDev(M.sl,origin,mergedDev(L.sl,R.sl,CK),CK);
    const H=mergeHB(L.sl,R.sl);mergeGrades(M,L.sl,R.sl,H);
    const sameCold=L.sl.cold&&L.sl.cold.t===R.sl.cold?.t&&L.sl.cold.s===R.sl.cold.s;
    if(sameCold)M.sl.cold=L.sl.cold;
    const cl=cold(sameCold?null:L.sl),cr=cold(sameCold?null:R.sl);
    if(!sameCold&&(L.sl.cold||R.sl.cold))M.sl.vh={...M.sl.vh,...cl.grade,...cr.grade};
    const receipts367=receiptUnion(readActive(L.sl.h),readActive(R.sl.h),cl.h,cr.h);
    // 另一台尚未看見偷摘就先收成時，不讓較大的舊收成蓋回已摘走的那一個。
    for(const [id,c] of Object.entries(M.io367?.picks||{})){
      const r=receipts367[id];
      if(r&&r[0]===c&&CROPS[c]&&r[1]>=CROPS[c].y)receipts367[id]=[c,CROPS[c].y-1,r[2],r[3]];
    }
    setReceipts(M.sl,receipts367,farmDay(),H.ha,H.hb,false); // merge first, compact on the daily local pass
    for(let k=0;k<MAXP;k++){M.hk[k]=Math.max(M.hk[k],n0(M.sl.ha[k]));if(M.p[k]&&n0(M.p[k].t)<=M.hk[k])M.p[k]=0}
    const lr=originResource(L.rl),rr=originResource(R.rl),B=rankCmp(L.rl.m,R.rl.m,lr,rr)>=0?L.rl:R.rl;
    const r0=B===L.rl?lr:rr;M.rl={b:r0,m:B.m,e:{},v:2};
    const floor=Math.max(n0(L.rl.wFloor),n0(R.rl.wFloor));if(floor)M.rl.wFloor=floor;
    compactDev(M.rl,r0,mergedDev(L.rl,R.rl,['w','f']),['w','f']);
    if(L.aqg||R.aqg||L.rl.ga||R.rl.ga||L.rl.gp||R.rl.gp){M.aqg={w:guardianWater(maxMap(local.aqg?.w,remote.aqg?.w))};guardSplit(M,maxMap(guardAllF(L),guardAllF(R)),mergeGuardPrefix(L.rl.gp,R.rl.gp))}
    M.xl={b:local.xl&&!remote.xl?n0(L.xl.b):remote.xl&&!local.xl?n0(R.xl.b):Math.max(n0(L.xl.b),n0(R.xl.b)),e:maxMap(L.xl.e,R.xl.e)};M.xp=M.xl.b+totalMap(M.xl.e)+harvestXP(M);const oldXp=Math.max(local.xl?0:n0(local.xp),remote.xl?0:n0(remote.xp));if(oldXp>M.xp){M.xl.b+=oldXp-M.xp;M.xp=oldXp}
    M.orders={};for(const id of [...new Set([...Object.keys(L.orders||{}),...Object.keys(R.orders||{})])].sort()){const a=L.orders?.[id],b=R.orders?.[id];M.orders[id]=!a?b:!b?a:n0(a.at)!==n0(b.at)?(n0(a.at)>n0(b.at)?a:b):stableF(a)>stableF(b)?a:b}
    // 幫忙偏好獨立於農場其他操作，同時更改時固定取同一筆。
    if(L.helpMode||R.helpMode){
      const choices=[L.helpMode,R.helpMode].filter(x=>x&&['manual','auto','water'].includes(x.mode)&&Number.isSafeInteger(x.ts)&&x.ts>0);
      choices.sort((a,b)=>b.ts-a.ts||['manual','water','auto'].indexOf(a.mode)-['manual','water','auto'].indexOf(b.mode));
      if(choices.length)M.helpMode=choices[0];else delete M.helpMode;
    }
    if(L.ph||R.ph){const a=L.ph||{},b=R.ph||{};M.ph=(a.d||'')>(b.d||'')?a:(b.d||'')>(a.d||'')?b:{d:a.d||b.d||'',n:Math.max(n0(a.n),n0(b.n))}}
    if(L.hd||R.hd){M.hd=[L.hd||'',R.hd||''].sort().pop();for(const k of ['hc','tk'])M[k]=Math.max(L.hd===M.hd?n0(L[k]):0,R.hd===M.hd?n0(R[k]):0)}
    if(M.io367?.days?.[M.hd])M.tk=n0(M.io367.days[M.hd].s);
    if(L.uh||R.uh)M.uh=[L.uh||'',R.uh||''].sort().pop();
    if(L.eggRow||R.eggRow||L.eggRowId||R.eggRowId){const a=n0(L.eggRowId),b=n0(R.eggRowId);M.eggRowId=Math.max(a,b);const l=normRows(L.eggRow),r=normRows(R.eggRow),rows=a>b?l:b>a?r:Object.fromEntries([...new Set([...Object.keys(l),...Object.keys(r)])].sort().map(k=>{const x=l[k],y=r[k];return [k,!x?y:!y?x:stableF(x)>=stableF(y)?x:y]}));M.eggRow=Object.fromEntries(Object.entries(normRows(rows)).filter(([k,r])=>M.p[k]?.c===r[0]&&M.p[k]?.t===r[1]));if(!Object.keys(M.eggRow).length)delete M.eggRow}
    M.b=Math.min(n0(L.b)||Infinity,n0(R.b)||Infinity);if(!Number.isFinite(M.b))M.b=0;
    const logs=new Map();for(const x of [...(L.log||[]),...(R.log||[])])logs.set(stableF(x),x);M.log=[...logs.values()].sort((a,b)=>n0(b.t)-n0(a.t)||lex(stableF(a),stableF(b))).slice(0,20);
    M.u=Math.max(n0(L.u),n0(R.u));materialStore(M);materialResource(M);
    return mergeStealMode(M,local,remote)
  }
  window.FARM = { sync388:true,refreshHelp382,nyGrant371,guardGrant, trade,xmasGrant,xmasGrantOn,stockChange,mergeFarm, alignStealChoice, stealNeedsSync, syncStealChoice, listenStealChoice, stopStealChoice, publicWithChoice, restoreFarm, paintStealMode, produceSrc, pub: pubNow, pubFlush, fdGrant, view: farmView, page, visitList, gain, endRound, homeCard, farmSVG, crop, produce, CROPS, stat, F, lvOf, plotsFor, applyInbox };
})();
