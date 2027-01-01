/* 601 學習平台。版本與 learn.html APP_VER 一起更新。 */
const CACHE = 'learn601-v436';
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
const CLAIM432=['./img/ui/xmas-ui-bells.webp','./xmas-ui.js','./xmas.css','./xmas-teacher.js','./img/ui/xmas-gift-icon.webp','./img/ui/xmas-mission.webp','./img/look/fr-snowflake.webp','./img/pet/acc-xmashat-v2.webp','./img/pet/fm-xmastree.webp','./img/aqua/deco-xmaslights.webp','./img/look/np-xmasstar.webp'];
const PAGES = [...CLAIM432,'./img/ui/mascot-hi-432.webp','./honor-v58-trial.css','./manifest.webmanifest','./offline.json',...["./img/look/mini432/fr-candy.webp","./img/look/mini432/fr-cloud.webp","./img/look/mini432/fr-crown.webp","./img/look/mini432/fr-dragon.webp","./img/look/mini432/fr-flame.webp","./img/look/mini432/fr-flower.webp","./img/look/mini432/fr-frostblade.webp","./img/look/mini432/fr-galaxy.webp","./img/look/mini432/fr-king.webp","./img/look/mini432/fr-leaf.webp","./img/look/mini432/fr-mecharmor.webp","./img/look/mini432/fr-myth1.webp","./img/look/mini432/fr-myth2.webp","./img/look/mini432/fr-myth3.webp","./img/look/mini432/fr-ny27.webp","./img/look/mini432/fr-ocean.webp","./img/look/mini432/fr-prismcore.webp","./img/look/mini432/fr-sakura.webp","./img/look/mini432/fr-science.webp","./img/look/mini432/fr-silverflight.webp","./img/look/mini432/fr-snowflake.webp","./img/look/mini432/fr-star.webp","./img/look/mini432/fr-wreath.webp","./img/look/mini432/rim426.webp"],'./nightwatch.html','./nightwatch/gate.js','./nightwatch/game.css','./nightwatch/game.js','./nightwatch/sim.js','./nightwatch/hero.js','./nightwatch/coverage.js','./nightwatch/view.js','./img/ui/nightwatch.webp','./firework426.js','./img/ny27/rim426.webp','./img/ny27/frame.webp','./island/titles.js','./island/collection.js','./island/aquarium.js','./island/petmodels.js','./island/petwalk.js',...SOLO_ICONS,...GAME_TEXT_ICONS,'./img/ui/st-offline.webp','./jiezou-sky401.html','./sky/31.js','./sky/32.js','./sky/33.js','./sky/34.js','./sky/35.js','./sky/36.js','./sky/37.js','./sky/38.js','./sky/39.js','./sky/40.js','./sky/boss.js','./img/prank-ghost.webp','./img/prank-ink.webp','./img/prank-thief.webp','./img/prank-box.webp','./img/prank-i-ghost.webp','./img/prank-i-ink.webp','./img/prank-i-reverse.webp','./img/prank-i-thief.webp','./img/game/tank-ui-garage-v2.webp','./chess-trial306.html','./party-trial306.html','./tank-trial306.js','./tankv-trial306.js','./farm-td.html','./farm-td.js','./farm-td.css','./island-trial401.html','./img/ui/vs-island.svg','./island/night.js','./island/art.js','./island/boot.js','./island/blocks.js','./island/config.js','./island/controls.js','./island/flow.js','./island/liquid.js','./island/game.js','./island/preview.js','./island/room.js','./island/sound.js','./island/style.css','./island/three.js','./island/world.js','./island/class.js','./island/designs.js','./island/ideas.js','./island/ideas.css','./island/styles.js','./island/wardrobe.js',...TOOL_ICONS,'./img/look/ach-king-total.webp','./img/look/ach-king-battle.webp','./img/look/ach-king-days.webp','./img/look/ach-king-wb.webp','./img/look/ach-king-five.webp','./img/look/ach-king-dex.webp','./img/look/ach-king-break.webp','./img/look/ach-king-rhythm.webp','./img/look/ach-jz-sky.webp','./img/look/ach-jz-core.webp','./img/look/fr-king.webp','./armor392.js','./myth-preview377.html','./ny27-trial.js','./ny27-trial.css',/* cards-index */'./bank/cards-math.js','./bank/cards-zh.js',/* end-cards */'./study-cards.js','./study-cards.css','./img/ui/cards-entry.webp','./honor-v58-home.js','./teacher.html','./teacher.webmanifest','./teacher-192.png','./teacher-512.png','./record-chase367.js','./paoku.html','./paoku-pk.js','./invite-list.js','./draw-modes.js','./draw-modes.css','./jiezou.html','./jiezou-isles353.html','./workshop341.js','./winter290.js','./winter290.css','./bgm-audio.js', './xmas-carols.js', './xmas-games.js', './xmas-games.css', './game.html', './chess.html', './xq.js', './aq.js', './tank.js', './tank-look.js', './tank-look.css', './tankv.js', './party.html', './coop.html', './sling.html', './ps.js', './ps2.js', './blocks.html', './bk.js', './fish.html', './fish.js', './sky.html', './sky.js', './sky-items.js', './skyrace.js', './img/sky/items.webp', './draw.html', './ico.js', './am.js', './pet.js', './farm.js', './aqua.js', './aqua.css', './xmas.js', './xmas-ui.js', './xmas-bridge.js', './xmas.css', './xmas-theme.js', './xmas-theme.css', './xmas-polish.js', './xmas-polish.css', './xmas-eggs.js', './xmas-eggs.css', ...['m5', 'm6', 'zh', 'en', 'sci', 'soc', 'am_zh', 'am_cy'].map(k => `./bank/${k}.js`)];
const SDK = ['app', 'database', 'auth'].map(n => `https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`);

// 版本相依的 HTML、JS、CSS 只從同版讀取。跨版複製前核對實際內容（忽略換行格式）。
// 改版時執行 node tools/refresh-site.cjs 更新檔案摘要與題型索引。
const HASH432=/* digest */{
  "./learn.html": "b2FiOIhyObzgzFU7t3/p34lWwaT6YrXmn5ffAe37LqI=",
  "./pako-2.1.0.js": "a8ly/L8k8pUerRZA+VsNrI9UWMYeBckkyAZvyJl/zmg=",
  "./run296.js": "ZMZZn1iP5hDiAIMpmTNoxU0Dkb1s4QqrEg9V+olMvHg=",
  "./island-trial401.html": "1TSuRa54qANwf2fFi9St7rKRFWaOY0UrrR9aB0iGKzw=",
  "./island/boot.js": "eSUt33n288KBWXLICiLCB64UT9XTKwyz8yHdXoS2unw=",
  "./island/room.js": "gHbArPqhreJnxn3yu+y+uubMv3uFwgl4oyKyaoHW2rY=",
  "./island/class.js": "FmB394QzQvuCdwMBnVBmEoyJ5S2p4N0gnRxxmaio+EE=",
  "./xmas-ui.js": "5w//B3ByWYKOj7HrTk5X40WrZUAL0fOVSvwf4EuYYWs=",
  "./xmas.css": "E8BkYtgXVscfQ0QvevaGcXCmh5zygLYlen6CDSJHtAQ=",
  "./xmas-teacher.js": "2sA2rzk+ieKByXCYgPqCEi3dNEonvL43zzGBivungH4=",
  "./honor-v58-trial.css": "jroqpXlIZD8m+AMyyBd+Ohhy2Djta/+q8BmqXL3a7Ow=",
  "./manifest.webmanifest": "TvbEZHh56v9ZrSkT/5WsLaXKBGrPKHsaZYSfB2fPvtM=",
  "./offline.json": "wxWeTQDKWQC6DnyWxo8qnrz42329n8y11BztzLxWE0Y=",
  "./nightwatch.html": "Yxdf6QPrCEfyudbEBnzhkaR3lGrMjsgP/yF9MVoQGqE=",
  "./nightwatch/gate.js": "39pVJ09/wKpA7vmzQtua4W7ToK6dEORZmk5+UAGdg6g=",
  "./nightwatch/game.css": "2QlKo9QCZHozlru1C6V69t7/EHaGy0WeGTShzDEqfX0=",
  "./nightwatch/game.js": "dO+O/vIbVgiZzv1l4nRONy6b11lDdQlq6/SfRsa7MNU=",
  "./nightwatch/sim.js": "KPle2PpGu2RODWTTcIl9k9sflcnaQm+k2vYzjiryKOE=",
  "./nightwatch/hero.js": "RISchMHwD0gOgZ+P1AGoxwuwLsH7BSU03E5YyuEgf2E=",
  "./nightwatch/coverage.js": "NjjRq2gx5UInx2nFLnC/pKcd2Gg3puvRDs2ZDI1w7Hg=",
  "./nightwatch/view.js": "HXrEHnNrctRbV8RdAVYlyTYZQjCdgKH6ul4GknTpOv0=",
  "./firework426.js": "hL4js77ozMawjEV/eB8zagC7s3DKyz3dRbyjF90E+M0=",
  "./island/titles.js": "AJBbCpK+7h/KYiMt7tva5aOwVhhkti3wLtmRmv0Zn2k=",
  "./island/collection.js": "FJU6pNVDa3CQPF2/DTrhtQ0DWRkXBOxWZp4yiQ66beE=",
  "./island/aquarium.js": "P1yMpgncO/D0PSBp1DZmh8kQV5vMkMqcKWO0AbLWHfY=",
  "./island/petmodels.js": "OcHV2hA3rOIX8CP8yKogaqhIHXqf/oYdqC38kMBQlVg=",
  "./island/petwalk.js": "md5JsqgM7Jr3eat7Q/YQGt/8GRWzpcluJGWtjLwO8MU=",
  "./jiezou-sky401.html": "3iuO0vozjxBrL/fExX5NiH/6kivqwE+yseo0/sm3eGo=",
  "./sky/31.js": "BxBsaKmiKgij1QssAcYX8yIsP4UCgeknLO9qgTNpL7M=",
  "./sky/32.js": "opysR5hibOpHcAdrr1RW2RCrX1fWz/pCGvTvs80nx4U=",
  "./sky/33.js": "uh0Hcr9QUA2K6zJ2TVm9d7HaQt6t9bC0dciAV9Sj/8g=",
  "./sky/34.js": "orzHTKnP7TQIbJLQtVH2TgRDfxhnR5hiDmdsapDLy+E=",
  "./sky/35.js": "znIpKZNj/pfIT8ibQnk8kOfhALRQ1oVSWbpZI1poz6Q=",
  "./sky/36.js": "oK6TxsJAK17MUtY0BOPdNt/NfNkC73eayuTMgNCgLdE=",
  "./sky/37.js": "M7cI6jxqPB9+tl+E94eNs9DrzaYrRwacmeQuURCvL/0=",
  "./sky/38.js": "2BHVAeahrSj8g4tvAI+jMV2yJTqH3ShsHINJdZjAwHo=",
  "./sky/39.js": "Kwc5jN/HgrN/P0B2O+B09p6KvFI0IPyqLsJ5VeNp8DA=",
  "./sky/40.js": "ueouw1XTD/R27pZqbgZ9uAMf5neU1xVEfwQI2wDUDP0=",
  "./sky/boss.js": "BDvDnvcsF46PeGrUHpwZb8eWajpX02gJ0n77EHy+fjs=",
  "./chess-trial306.html": "Z2dKcfSTJwFxCxJqBf0w9bF0v+kCwbewKz+zw9qpVLQ=",
  "./party-trial306.html": "0tgma8ie43o88UX7Hvyj2WX0Cz3wUPksGWkPpb5xaLk=",
  "./tank-trial306.js": "NFUDKGj/AlJnCdwkJ6FJ7CySzooKgNG1u2jGkC0L/YY=",
  "./tankv-trial306.js": "vYue5SKjdxLQutorXpPmtj7kWJYxp1ZKi3lFXaodXNc=",
  "./farm-td.html": "VQRPNILmWCsNq1eksgnK2mT2fIHhSeaOE4OCAAXHiuw=",
  "./farm-td.js": "vxtwSYwNulNOS5pzsJP5kwHlFuL73OQU6/rXnl4tJYs=",
  "./farm-td.css": "h0sMf0MgwxIidRpXEG/uWDas3/3N8vKlp0Jb70mtdUQ=",
  "./island/night.js": "45FgUi9nrceXEmsX2Q4qFCMuAlDauThZnuTkG28OFYs=",
  "./island/art.js": "pxONzspGu52j3dsOjAsexO86AsXxydaM8tJJKbNRPt8=",
  "./island/blocks.js": "2A9Q+y/w96TFSO3FV5oekai45fnb8e2Tw7tqE4XF37w=",
  "./island/config.js": "LCMuraQ0UzVL+32kVYTkZMRfGEFnAKTcYTL4acGHt9k=",
  "./island/controls.js": "PpWuL3c90/YFFJfvq9EOWeuPMN7bh5A9Ydmwfpw3jvI=",
  "./island/flow.js": "fDx5KYivGWrP4qMTPX9/hFN2eadGFIr3wAPGMZAeiLY=",
  "./island/liquid.js": "LyIryeX2UNHunb5+PngcCpzawyeS9rW3tPp9iqcv8bo=",
  "./island/game.js": "3WMARIT7m4qujKKDoOJMTHixKMFZX1qqDShqvqoDUws=",
  "./island/preview.js": "4xfuCAGbAk6g0AwQiFHMBuMIPK79Z7vtmZBL+LRQxgw=",
  "./island/sound.js": "+d3kwD3d5neEi5rvOnJ90csJm3x7beF83sUjjlhSTAQ=",
  "./island/style.css": "LRRu+ZMi1sEkLsvZqIbPnfL5wgPof565wX/+3fjb0ds=",
  "./island/three.js": "n/PXoJXf1GASu7AcSFifoBWOJk0WxamuJigZ3viY3xs=",
  "./island/world.js": "PAlhcvg7y2bW9kKnDa0dDXkJ31EJ+oARg6ByPUdDZIM=",
  "./island/designs.js": "pIZbLVfsrnf7SozPq19HwGY4kRE7fJg77SzAiUoP4is=",
  "./island/ideas.js": "9TlULA50PaXGSmhNKQeilKKntXUDfLSyCJJ8FVKeHZs=",
  "./island/ideas.css": "RtvVwVXTe8FwpC5NczQpuETenq1xWGY9oHdHAycSaYw=",
  "./island/styles.js": "PqrPOIZl0gjeM4+DHITTCquBMq+bw7dyWzt7nwUcuTM=",
  "./island/wardrobe.js": "9z5KUtpO25ty1wkzka4H0GSBJkOqfzVMzLPibj7hIIw=",
  "./armor392.js": "n6RcZr94Vunp4AiV6cvRb/HKIJ+bLZbk1+SAHq5ADAM=",
  "./myth-preview377.html": "+GVPRJ8czWvM2yPfQ6fg0VZIGVVpvFhivGxDa5M9DNg=",
  "./ny27-trial.js": "64s2Jm1/5jl+O8y8LXMgfzc8zfL9FVldxyB/sEXy6kk=",
  "./ny27-trial.css": "k1ZKk3Jbceh87DbMjCdWaSTmeZoVem68I1nIy5boiz0=",
  "./bank/cards-math.js": "EIOuFPw4ccT6pBu19smu9oyqhDcJNZ6Y0J3QoBmn3J4=",
  "./bank/cards-zh.js": "CROvpoVuf/z+frCXtYJIVCKpUHVh5MrWddMdOhKQhrI=",
  "./study-cards.js": "Gz8f02ekwtNa/vFSY3/x08mokFrR0Bus9dvgYftarwg=",
  "./study-cards.css": "9o3+E4Ib4UvWJEr+Hrq9wgAxUNLlsadnPrOn5wmmm2o=",
  "./honor-v58-home.js": "ZjCXzeZpzrGipqr7/vK7CWbHpUm6ZKXWeTvNCLG/0n8=",
  "./teacher.html": "g4PyMR52fwU3HBbJ32/8EQwSdk64qdCqLIbeRX85vnI=",
  "./teacher.webmanifest": "visDdM5H2gS3waza+sSGFJtfR1vP2VRk5Oy1raH+IVQ=",
  "./record-chase367.js": "3SNGnQAgK02uPe4pvWWhfUJdDRLbyUtXNEIQZXogCJM=",
  "./paoku.html": "2qD9qw3w1k+yLAK41aQS0WpUdT48TeOh807Rd0ImVS8=",
  "./paoku-pk.js": "N6DaW1twkstH7SONzxDVnrBhaDeHrImxCmq34IEofjM=",
  "./invite-list.js": "OWHyCD3E2MUyAfs9ItUyos2PffBgAdxdqVwKMGuUPjQ=",
  "./draw-modes.js": "Wb6SAzHVfB1XigYOXM4nqSglYKHFAG4fIRognaocYxE=",
  "./draw-modes.css": "7wEaiqlmH9K/sgU0B99hF67N1kN6UFD7VfhYGv0G/Io=",
  "./jiezou.html": "CctcefhcF+tJWujfsBNYjcrg3UN+Z3dO0o58NCELDok=",
  "./jiezou-isles353.html": "nYRyIjKUEQhwyCcMsJMDAduWvRSwRax3Z2XrlaiMpvs=",
  "./workshop341.js": "d4/GZBYYYLxWFxOHUrWJEiLU/yUqn2i4E7spIUXyuPQ=",
  "./winter290.js": "BW1pcvNuB8KSKUECGDRJlkIrDbbAl0camLGiRQxUNOI=",
  "./winter290.css": "pKxw6fJRNhMAFAQe55B7xxWW3GcVOP0+msGPZb7AtAM=",
  "./bgm-audio.js": "TNblmr3u8NmIQRq0znzCXiZODchEZ2wmKIihixUWdds=",
  "./xmas-carols.js": "evXXAEfQzaFmkWOV4Se+yAHuF1Xljl5wo+wFIIRu6bQ=",
  "./xmas-games.js": "NtoR9JUhLvGRMX6ux0LcrWjfw0et+rYglbz4/zkvNDI=",
  "./xmas-games.css": "y1sLn5qR0sZ3CuGxkFyXv7wdNsiwHiPA1vABZtGhW3g=",
  "./game.html": "ixnjUp67y+fS3BYMBSonwOm9+8Vs2OdjKMyJJWO//PY=",
  "./chess.html": "dAPMgNNYNSPgN0ndN8/oYGlqGWla/U3gTrHJjXbDLk4=",
  "./xq.js": "A2UuUKJQ3PgwzAlKhOFceMERaW1uIOirz6zZv9fDK10=",
  "./aq.js": "Db3HRJbOE82mBqhjZCxDgIMdd0+7ZkV2uUvnzznnXGk=",
  "./tank.js": "M3rwo8QWuCswO81UovP7JQfhymFh7sXqfgCgdvSqLOQ=",
  "./tank-look.js": "ESWDU0glcIOrSStZsuIINa9zPMJ6Z4VIFWpkVNeZUJs=",
  "./tank-look.css": "QjyDXO06CN2S2fOp1F4qtNyHBzuTHFM/PQ/KHyJcwGc=",
  "./tankv.js": "Vd3MmfSigGj9+hGqZWbXyy38OKjUG+fys8mf1/99n38=",
  "./party.html": "wB7nDwFrVxgpN9EjOvI2Doeu54QwhrqybmOCIOnh95A=",
  "./coop.html": "CGbesf53qcZ3W5aRJadj2S6om409h01kJ7/DIl81snU=",
  "./sling.html": "rWQ7glK6RDrt+KfhY6i936ymycjFOWfW+1MJidkGjVw=",
  "./ps.js": "/0zMBaZMMAIrPDd8CKd1aNo2P+y5N8DHDr4al7P2bkk=",
  "./ps2.js": "tu44jRWanRPe8FtUfDcYHzFd82Vt+e2Ui7cMtc7apcY=",
  "./blocks.html": "lxcTyo+TsCcMqBUxY9xardBRMXUuDfIdjdOfAZFBzD0=",
  "./bk.js": "wjiTG3f32QYq/CnyMi1betfA9nZAr5L97FIdleJuwSA=",
  "./fish.html": "FkjeCfSF+sQRegct/iatsKFaYyZm/nUswoxniwpRa9w=",
  "./fish.js": "wQ+vkPVlf4zqVWJsBFngek0lCob3xjKVsWHWpHzeFOU=",
  "./sky.html": "tzTYSyacOc4Y3ZmT4h0XItkI4R8SYOQDu/7Hufs7XNc=",
  "./sky.js": "GB7GCik0BTmdVvOTAcucNexGO9FVVWHDm1DIAv5it/c=",
  "./sky-items.js": "VrrEPW+i0mo68J0s4FwBcEA9qIwEckby9gj2j6uhrEU=",
  "./skyrace.js": "fubWWdx0gsCPZvYUjM2bNnq3JhAfUlg+2fyCZPc+ERw=",
  "./draw.html": "Z99ba1JG/tVTwyexwonel8FP1QjoIrInFSV9icH0Ibw=",
  "./ico.js": "0uGq3Gx00Ge1oYYQFodCIgCWSrGzWBSjeofR0M9LsS0=",
  "./am.js": "oaQ6kdiDzNDdQMqYl1jK+QOGvcYKyONTgmqgHlUlgpI=",
  "./pet.js": "E5lMDsXN0Jw/pTYvEU3sYEBnPdNfFFCVbNgJo/lzzCw=",
  "./farm.js": "AtkVaTDRILLONPWXR57QUMCY8R5fhFH1bQG01fUhzIQ=",
  "./aqua.js": "ldXU07GC4ojx/fUKFPU1E/RP5Ua+YkViPtBvuAwSlWU=",
  "./aqua.css": "DHuWKhjpYrDZAbCfo9B6wdsy+713FBLS3R+seeVTIDM=",
  "./xmas.js": "pXXj4GdRYPdm/azpgfisW3/JWxuRpwkETLsMVaCqqjk=",
  "./xmas-bridge.js": "FP9EZAngzuSaPYGESu1bW1dsDJ2Zd7M4VeFfvjUYoQQ=",
  "./xmas-theme.js": "yA88M7agHeOeeWcUVmRlQoYBhSjGYE23WaQkigpbnhI=",
  "./xmas-theme.css": "jLvr4NKPvkbDfWFLm1HBFbhJ+RJDegFA0CIiiBCCvs4=",
  "./xmas-polish.js": "l+1d3nvGe2d6hxZ11s3nj/pS+e67X0zdXS5Es8g5dkc=",
  "./xmas-polish.css": "+5h9kqEUx7nFVUASvlnWPZvBNtvrgW+u8o3EjUF8EGk=",
  "./xmas-eggs.js": "qW3A2pt/fGgi+sDjKH5KHQS2Eeo65enyUMz80Crv7dg=",
  "./xmas-eggs.css": "RET04iCjB8JjfAm5DKPA5a5TbCn30uutJJUd2ZWIaSc=",
  "./bank/m5.js": "ydZQmBNaxfrkP48T3XgisS5eE9ND0MEgaURNrB4EV5g=",
  "./bank/m6.js": "fKnM9mV0ZcHLOTsG8shE37NENwnZE1WootE3DrdYBrc=",
  "./bank/zh.js": "RlrqjOZEN1XkybLims8VoudaCvxcdEPBoecnWmta0xo=",
  "./bank/en.js": "a2yOXUHnIvTiVW27cSTbc/768+VevPxdJlDN9T4CR4g=",
  "./bank/sci.js": "rXR5YOqbugFeu3nsBIo4HKwSNKy41FFTkMZ9FyXzQgA=",
  "./bank/soc.js": "D6YYOruUlkJw0t4RgGMOmGdXuDWTR0QditlWiGUw66M=",
  "./bank/am_zh.js": "/mSkhXjOemTOIFvvdxrRHa4NZAmDw17if3XpWyRlmG8=",
  "./bank/am_cy.js": "UtNSUiaz73PthzrWWoc+nepw/A8J9JNEvZ0Dp0LKM2A="
}/* end digest */;
const abs432=p=>new URL(p,self.location.href).href;
const sources432=new Map(Object.keys(HASH432).map(p=>[abs432(p),p]));
const work432=new Map();
const ok432=r=>r&&(r.ok||r.type==='opaque');
function seasonal432(p){
  if(!CLAIM432.includes(p)&&!/xmas|winter290/i.test(p))return true;
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei'}).format(new Date());
  return day>='2026-12-20'&&day<=(CLAIM432.includes(p)?'2027-01-10':'2027-01-03')
}
async function same432(r,p){
  if(!ok432(r))return false;
  if(!HASH432[p])return true;
  const bytes=new TextEncoder().encode((await r.clone().text()).replace(/\r\n/g,'\n'));
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return btoa(String.fromCharCode(...new Uint8Array(hash)))===HASH432[p]
}
async function previous432(){
  const names=(await caches.keys()).filter(k=>k!==CACHE&&/^learn601-v\d+$/.test(k)).reverse();
  return Promise.all(names.map(k=>caches.open(k)))
}
async function stage432(p,c,old){
  if(work432.has(p))return work432.get(p);
  const task=(async()=>{
    const hit=await c.match(p,{ignoreSearch:true,ignoreVary:true});
    if(await same432(hit,p))return;
    for(const source of old){
      const r=await source.match(p,{ignoreSearch:true,ignoreVary:true});
      if(await same432(r,p)){await c.put(p,r);return}
    }
    const sdk=SDK.includes(p);
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),30000);
    try{
      const options={signal:ctl.signal,mode:sdk?'no-cors':'same-origin',priority:'low'};
      let r=await fetch(p,options);
      if(!await same432(r,p)){
        r=await fetch(p,{...options,cache:'reload'});
        if(!await same432(r,p))throw Error('版本不符 '+p)
      }
      await c.put(p,r)
    }finally{clearTimeout(timer)}
  })().finally(()=>work432.delete(p));
  work432.set(p,task);return task
}
const pause432=ms=>new Promise(done=>setTimeout(done,ms));
async function batches432(files,fn,gap=0){
  for(let i=0;i<files.length;i+=2){
    await Promise.all(files.slice(i,i+2).map(fn));
    if(gap)await pause432(gap)
  }
}
const startup432=['./am.js','./ico.js','./tank-look.js','./pet.js','./farm.js','./aqua.js','./fish.js','./honor-v58-home.js','./aqua.css','./tank-look.css'];
const queue432=()=>[...new Set([...CORE,...startup432,...SDK,...PAGES.filter(p=>p.startsWith('./bank/')),...PAGES])].filter(seasonal432);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE),old=await previous432();
  // 舊裝置切換前，所有既有可執行檔須已核對或替換。中斷就讓原 worker 留任。
  const required=[...CORE,...startup432];
  if(old.length){
    for(const p of Object.keys(HASH432))if(seasonal432(p)&&await old[0].match(p,{ignoreSearch:true}))required.push(p);
    for(const p of SDK)if(await old[0].match(p,{ignoreVary:true}))required.push(p)
  }
  await batches432([...new Set(required)],p=>stage432(p,c,old));
  await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
let warming432,hold432=0;
async function warm432(){
  const c=await caches.open(CACHE),old=await previous432(),missing=[];
  await batches432(queue432(),async p=>{
    while(Date.now()<hold432)await pause432(500);
    try{await stage432(p,c,old)}catch{missing.push(p)}
  },140);
  try{await stage432('./img/game/jz-tour-dream.webp',await caches.open(ASSETS),old)}catch{missing.push('sky')}
  if(!missing.length){
    await c.put('./.ready432',new Response(CACHE));
    for(const k of await caches.keys())if(/^learn601-v\d+$/.test(k)&&+k.split('-v')[1]<+CACHE.split('-v')[1])await caches.delete(k)
  }
  return missing.length
}
self.addEventListener('message',e=>{
  if(e.data==='version436'){e.ports[0]?.postMessage(CACHE);return}
  if(e.data==='hold432'){hold432=Date.now()+4000;return}
  if(e.data!=='warm432')return;
  warming432??=warm432().finally(()=>warming432=null);
  e.waitUntil(warming432.then(n=>e.source?.postMessage({offline432:n})))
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

  // 只有明列在這一版的程式才能沿用，查新版 sw.js 永遠走網路。
  if(url.origin===self.location.origin){
    const p=sources432.get(url.origin+url.pathname);
    if(p){
      e.respondWith((async()=>{
        const c=await caches.open(CACHE);
        const hit=await c.match(p,{ignoreVary:true});
        if(hit?.ok)return hit;
        try{
          await stage432(p,c,await previous432());
          return await c.match(p,{ignoreVary:true})||Response.error()
        }catch{
          return req.mode==='navigate'?new Response('<meta charset="utf-8"><p>還沒存好這個頁面，請連上網路再開一次。</p>',{headers:{'Content-Type':'text/html;charset=utf-8'}}):Response.error()
        }
      })());return
    }
    if(url.pathname===new URL(self.location.href).pathname)return
  }
  /* 平台自己的網頁：先抓網路（最多等 5 秒），抓不到用存起來的 */
  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        /* no-cache：一定跟網站確認是不是最新的（GitHub 會叫瀏覽器把網頁留 10 分鐘，不加的話剛更新完還會拿到舊的） */
        const res = await withTimeout(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }), 5000);
        if(res.status>=500&&res.status<600){
          const hit=await c.match(req,{ignoreSearch:true});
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
        const hit = await c.match(req, { ignoreSearch: true });   // 先找這一版存的，再找其他櫃子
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
