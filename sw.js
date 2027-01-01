/* 601 學習平台：離線也能用
   第一次有網路時打開平台，就把平台、遊戲和雲端程式存在平板上；之後沒網路也能打開練習。
   網頁本身「先抓網路上最新的，抓不到才用存起來的」，所以老師更新後學生一連網就會拿到新版。
   改版時 CACHE 的版本號要跟 learn.html 的 APP_VER 一起改（learn.html 靠這個號碼知道有新版、自動重新載入）。 */
const CACHE = 'learn601-v432';
/* 圖片、錄音另外放一個「不跟著版本清掉」的櫃子：學生按「帶回家前準備」下載的東西，平台改版後還在 */
const ASSETS = 'learn601-assets';
// learn.html 的 modules376 在 pako 或 run296 載入失敗時會中止啟動。
// 方塊島的入口與房間程式一起更新，避免下載失敗時沿用舊的免券入口。
const CORE = ['./learn.html', './pako-2.1.0.js', './run296.js', './island-trial401.html', './island/boot.js', './island/room.js', './island/class.js'];
const TOOL_ICONS = ['vs-pd','vs-dr','vs-boss','run-entry','game-num','rw-trophy','pr-pen','pr-hint','vs-vs','pr-hand','ic-rematch','ic-classmates','rw-star'].map(k => './img/ui/'+k+'.webp');
const SOLO_ICONS = ["./img/ui/ic-music-on.webp","./img/ui/ic-music-off.webp","./img/ui/ic-pet-dex.webp","./img/ui/sky-gold.webp","./img/ui/rw-ticket.webp","./img/ui/diff-easy.webp","./img/ui/diff-normal.webp","./img/ui/diff-hard.webp","./img/ui/diff-boss.webp","./img/ui/ic-play.webp","./img/ui/nav-home.webp","./img/ui/game-tower.webp","./img/ui/game-cups.webp","./img/ui/game-flappy.webp","./img/ui/game-hunt.webp","./img/ui/game-simon.webp","./img/ui/game-color.webp","./img/ui/game-react.webp","./img/ui/game-spot.webp","./img/ui/game-bridge.webp","./img/ui/game-mole.webp","./img/ui/game-slice.webp","./img/ui/game-hold.webp","./img/game/game-clock.webp","./img/game/game-retry.webp","./img/game/game-difficulty.webp","./img/game/device-touch.webp","./img/game/cup-red.webp"];
// ico.js 會把遊戲文字中的圖示換成圖片，含方塊段位與星星。
const GAME_TEXT_ICONS = [
    './img/ui/pr-ok.webp','./img/ui/ic-close.webp','./img/ui/rw-star0.webp','./img/ui/rw-fire.webp',
    './img/ui/ic-medal-gold.webp','./img/ui/rw-silver.webp','./img/ui/rw-bronze.webp','./img/ui/rw-gift.webp',
    './img/ui/ic-energy-bolt.webp','./img/ui/ic-pet-ball.webp','./img/ui/ic-moon-sleep.webp','./img/ui/ic-party-popper.webp',
    './img/ui/ic-sound-off.webp','./img/ui/ic-seed-sprout.webp','./img/ui/ic-sparkle.webp','./img/ui/ic-reduce-motion.webp',
    './img/ui/ic-crown.webp','./img/ui/ic-palette.webp','./img/game/game-melon.webp','./img/game/game-2048.webp',
    './img/ui/ic-thumbs-up.webp','./img/ui/ic-water-drop.webp','./img/ui/ic-arrow-next.webp','./img/ui/ic-hourglass.webp',
    './img/ui/nav-game.webp','./img/ui/ic-sync-fail.webp','./img/game/bomb.webp','./img/co/gem-front.webp'
];
const PAGES = ['./nightwatch.html','./nightwatch/gate.js','./nightwatch/game.css','./nightwatch/game.js','./nightwatch/sim.js','./nightwatch/hero.js','./nightwatch/coverage.js','./nightwatch/view.js','./img/ui/nightwatch.webp','./firework426.js','./img/ny27/rim426.webp','./img/ny27/frame.webp','./island/titles.js','./island/collection.js','./island/aquarium.js','./island/petmodels.js','./island/petwalk.js',...SOLO_ICONS,...GAME_TEXT_ICONS,'./img/ui/st-offline.webp','./jiezou-sky401.html','./sky/31.js','./sky/32.js','./sky/33.js','./sky/34.js','./sky/35.js','./sky/36.js','./sky/37.js','./sky/38.js','./sky/39.js','./sky/40.js','./sky/boss.js','./img/prank-ghost.webp','./img/prank-ink.webp','./img/prank-thief.webp','./img/prank-box.webp','./img/prank-i-ghost.webp','./img/prank-i-ink.webp','./img/prank-i-reverse.webp','./img/prank-i-thief.webp','./img/game/tank-ui-garage-v2.webp','./chess-trial306.html','./party-trial306.html','./tank-trial306.js','./tankv-trial306.js','./farm-td.html','./farm-td.js','./farm-td.css','./img/ui/vs-island.svg','./island/night.js','./island/art.js','./island/blocks.js','./island/config.js','./island/controls.js','./island/flow.js','./island/liquid.js','./island/game.js','./island/preview.js','./island/sound.js','./island/style.css','./island/three.js','./island/world.js','./island/designs.js','./island/ideas.js','./island/ideas.css','./island/styles.js','./island/wardrobe.js',...TOOL_ICONS,'./img/look/ach-king-total.webp','./img/look/ach-king-battle.webp','./img/look/ach-king-days.webp','./img/look/ach-king-wb.webp','./img/look/ach-king-five.webp','./img/look/ach-king-dex.webp','./img/look/ach-king-break.webp','./img/look/ach-king-rhythm.webp','./img/look/ach-jz-sky.webp','./img/look/ach-jz-core.webp','./img/look/fr-king.webp','./armor392.js','./myth-preview377.html','./ny27-trial.js','./ny27-trial.css',/* cards-index */'./bank/cards-math.js','./bank/cards-zh.js',/* end-cards */'./study-cards.js','./study-cards.css','./img/ui/cards-entry.webp','./honor-v58-home.js','./teacher.html','./teacher.webmanifest','./teacher-192.png','./teacher-512.png','./record-chase367.js','./paoku.html','./paoku-pk.js','./invite-list.js','./draw-modes.js','./draw-modes.css','./jiezou.html','./jiezou-isles353.html','./workshop341.js','./winter290.js','./winter290.css','./bgm-audio.js', './xmas-carols.js', './xmas-games.js', './xmas-games.css', './game.html', './chess.html', './xq.js', './aq.js', './tank.js', './tank-look.js', './tank-look.css', './tankv.js', './party.html', './coop.html', './sling.html', './ps.js', './ps2.js', './blocks.html', './bk.js', './fish.html', './fish.js', './sky.html', './sky.js', './sky-items.js', './skyrace.js', './img/sky/items.webp', './draw.html', './ico.js', './am.js', './pet.js', './farm.js', './aqua.js', './aqua.css', './xmas.js', './xmas-ui.js', './xmas-bridge.js', './xmas.css', './xmas-theme.js', './xmas-theme.css', './xmas-polish.js', './xmas-polish.css', './xmas-eggs.js', './xmas-eggs.css', ...['m5', 'm6', 'zh', 'en', 'sci', 'soc', 'am_zh', 'am_cy'].map(k => `./bank/${k}.js`)];
const SDK = ['app', 'database', 'auth'].map(n => `https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`);

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // addAll 全部成功才寫入。失敗交給 install 拒絕，讓原本的 worker 繼續服務。
    await c.addAll(CORE.map(path => new Request(new URL(path, self.location.href), {cache:'reload'})));
    const sky='./img/game/jz-tour-dream.webp';
    const background=caches.open(ASSETS).then(async a=>{if(!await a.match(sky))await a.add(sky)}).catch(()=>{});
    const previous=(await caches.keys()).filter(k=>k!==CACHE&&/^learn601-v\d+$/.test(k)).reverse();
    async function keepOld(u){
      if(await c.match(u,{ignoreSearch:true}))return;
      for(const name of previous){
        const hit=await (await caches.open(name)).match(u,{ignoreSearch:true});
        if(hit&&(hit.ok||hit.type==='opaque'))return c.put(u,hit)
      }
    }
    await Promise.all([...PAGES.map(u => c.add(u).catch(() => keepOld(u))),background]);
    await Promise.all(SDK.map(u => fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)).catch(() => keepOld(u))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && /^learn601-v\d+$/.test(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

/* 從存好的整個檔案切出「bytes=開始-結束」那一段，回 206（分段的回應） */
async function rangeResp(req) {
  const hit = await caches.match(req.url, { ignoreSearch: true });
  if (!hit || hit.status !== 200) { try { return await fetch(req); } catch (err) { return Response.error(); } }
  const buf = await hit.arrayBuffer(), size = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  let a = 0, b = size - 1;
  if (m) { if (m[1] === '' && m[2] !== '') a = Math.max(0, size - +m[2]); else { a = +m[1] || 0; if (m[2] !== '') b = Math.min(+m[2], size - 1); } }
  if (a >= size || a > b) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(buf.slice(a, b + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
}

const withTimeout = (p,ms)=>new Promise((ok,no)=>{
  const id=setTimeout(()=>no(new Error('timeout')),ms);
  Promise.resolve(p).then(v=>{clearTimeout(id);ok(v)},e=>{clearTimeout(id);no(e)})
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  /* 雲端資料庫、登入：不經過這裡 */
  if (url.hostname.endsWith('firebasedatabase.app') || url.hostname.endsWith('googleapis.com') && !url.hostname.startsWith('fonts')) return;

  /* 圖片、錄音很少變動：有存就先用存的（馬上顯示），背景再抓新的存起來，下次打開就是新版 */
  if (url.origin === self.location.origin && /\.(webp|png|jpe?g|gif|svg|mp3|m4a|ogg|wav)$/i.test(url.pathname)) {
    /* 2026-11-24 錄音分段讀取：iPad 的 Safari 播錄音一定會分段要（先要前 2 個 byte），以前直接交給網路，回家沒網路就聽不到。
       改成：平板裡有存（帶回家準備下載過）就從存好的檔案切出那一段給它；沒存才去網路抓 */
    if (req.headers.has('range')) { e.respondWith(rangeResp(req)); return; }
    e.respondWith((async () => {
      const c = await caches.open(ASSETS);
      const hit = await caches.match(req, { ignoreSearch: true });   // 兩個櫃子都找
      const net = fetch(req).then(res => { if (res && res.status === 200) c.put(req, res.clone()).catch(() => {}); return res; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      try { return await net; } catch (err) { return Response.error(); }
    })());
    return;
  }

  /* 平台自己的網頁：先抓網路（最多等 5 秒），抓不到用存起來的 */
  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        /* no-cache：一定跟網站確認是不是最新的（GitHub 會叫瀏覽器把網頁留 10 分鐘，不加的話剛更新完還會拿到舊的） */
        const res = await withTimeout(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }), 5000);
        if(res.status>=500&&res.status<600){
          const hit=await c.match(req,{ignoreSearch:true})||await caches.match(req,{ignoreSearch:true});
          if(hit?.ok)return hit;
          if(req.mode==='navigate'){const home=await c.match('./learn.html');if(home?.ok)return home}
          return res
        }
        // 關卡參數保留在網址，僅共用相同的離線頁面。
        // Chapter 4 scripts are installed with PAGES. Optional art also uses offline.json.
        const key=['./jiezou-isles353.html','./jiezou-sky401.html'].some(p=>url.pathname===new URL(p,self.location.href).pathname) ? url.origin+url.pathname : req;
        if (res && res.status === 200) c.put(key, res.clone()).catch(() => {});
        if (res && res.redirected && req.mode === 'navigate') return Response.redirect(res.url, 302);   // Safari 不接受「轉址過的網頁」直接回給頁面
        return res;
      } catch (err) {
        const hit = await c.match(req, { ignoreSearch: true }) || await caches.match(req, { ignoreSearch: true });   // 先找這一版存的，再找其他櫃子
        if (hit) return hit;
        if (req.mode === 'navigate' && req.destination==='iframe' && /\/(game|paoku|jiezou|jiezou-isles353|jiezou-sky401|sky|blocks)\.html$/.test(url.pathname))return new Response('<meta charset="utf-8"><p>這個遊戲還沒存到平板，請在有網路時按『帶回家準備』</p>',{headers:{'Content-Type':'text/html;charset=utf-8'}});
        if (req.mode === 'navigate') { const home = await c.match('./learn.html'); if (home) return home; }
        return Response.error();
      }
    })());
    return;
  }

  /* 雲端程式（Firebase SDK）、字型：有存就用存起來的 */
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/') || url.hostname.startsWith('fonts.')) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req, { ignoreVary: true }) || await c.match(req.url);
      if (hit) return hit;
      try { const res = await fetch(req); c.put(req, res.clone()); return res; }
      catch (err) { return Response.error(); }
    })());
  }
});
