/* 601 水族箱：獨立的資料合併、獎勵和 Canvas 2D。公開功能須等待教師核准規則。 */
(function(root){
'use strict';
const AQ_CFG=Object.freeze({
 version:1, publicEnabled:false, dailyChance:1, dailyRounds:3, minQuestions:5, perfectQuestions:10, sunriseDays:5, lanternTarget:601,
 rarity:[.60,.30,.085,.015], pity:40, stars:3, shiny:6, starScale:1.15,
 foodAM:5,foodCorrection:1,correctionMax:15,foodChallenge:3, adult:3,large:10,
 stages:[.75,1,1.22], cleanDays:3, capacity:[8,12,16,20], upgrade:[400,800,1200],
 price:{S:150,M:350,L:600},slots:['L','M','M','L','M','L','L','M'],
 maxFPS:30,maxDPR:2,segments:12, revealMS:2500, maxFish:20,
 guard:Object.freeze({stage:[1,1.5,2],shiny:1.5,chanceCap:.60,coinCap:.30,toastMS:2000,toastGap:30000,
  skills:{splash:{name:'小水花',type:'water',n:.10,fish:['guppy','zebra','medaka','neon']},friend:{name:'好朋友',type:'xp',n:.05,fish:['ryukin','clown','butterfly']},early:{name:'早起鳥',type:'morning',n:2,fish:['cory','puffer','gourami']},partner:{name:'好夥伴',type:'xp',n:.10,fish:['angel','discus']},fert:{name:'勤勞肥',type:'fert',n:1,fish:['tw-betta','lionfish']},bigSplash:{name:'大水花',type:'water',n:.20,fish:['seahorse','lantern']},treasure:{name:'溪流寶藏',type:'coin',n:.08,fish:['salmon']},ocean:{name:'海洋之友',type:'xp',n:.15,fish:['manta']},harvest:{name:'豐收',type:'harvest',n:1,fish:['moray']},dawn:{name:'晨曦祝福',type:'daily',n:.15,fish:['crystal-dragon']},perfect:{name:'滿分光環',type:'perfect',n:10,fish:['perfect-king']},sun:{name:'朝陽',type:'joy',n:10,fish:['sunrise-flyer']},wave:{name:'乘風破浪',type:'challenge',n:2,fish:['brave-marlin']},secret:{name:'秘密燈號',type:'weekly',n:2,fish:['lantern-601']}}}),
 size:{guppy:.45,neon:.35,ryukin:.65,zebra:.40,medaka:.35,cory:.45,clown:.55,butterfly:.60,puffer:.55,gourami:.60,angel:.75,'tw-betta':.60,seahorse:.50,lionfish:.85,discus:.80,lantern:.60,salmon:.90,manta:1.10,moray:1.20,'crystal-dragon':1.20,'perfect-king':.90,'sunrise-flyer':.80,'brave-marlin':1.10,'lantern-601':.70}
});
// 供教師檢視；只保留草稿常數，程式不會發布規則。
const AQ_RULE="{\n  \"aqua\": {\n    \".read\": \"auth != null && root.child('learn').child('bind').child(auth.uid).child('s').val().matches(/^(?:[1-9]|1[0-5]|2[1-9]|3[0-3]|98|99)$/)\",\n    \"$seat\": {\n      \".write\": \"auth != null && root.child('learn').child('bind').child(auth.uid).child('s').val().matches(/^(?:[1-9]|1[0-5]|2[1-9]|3[0-3]|98|99)$/) && $seat.matches(/^(?:[1-9]|1[0-5]|2[1-9]|3[0-3]|98|99)$/) && root.child('learn').child('bind').child(auth.uid).child('s').val() === $seat\",\n      \".validate\": \"newData.hasChildren(['n','t']) && newData.child('n').isNumber() && newData.child('n').val() >= 0 && newData.child('n').val() <= 24 && newData.child('t').isNumber() && newData.child('t').val() <= now + 120000 && newData.child('t').val() >= 0\",\n      \"n\": {\n        \".validate\": \"newData.isNumber() && newData.val() % 1 === 0\"\n      },\n      \"t\": {\n        \".validate\": \"newData.isNumber()\"\n      },\n      \"f\": {\n        \".validate\": \"newData.hasChildren()\",\n        \"$idx\": {\n          \".validate\": \"$idx.matches(/^(?:[0-9]|1[0-9])$/) && newData.hasChildren(['0','1','2'])\",\n          \"0\": {\n            \".validate\": \"newData.isString() && newData.val().matches(/^(?:guppy|neon|ryukin|zebra|medaka|cory|clown|butterfly|puffer|gourami|angel|tw-betta|seahorse|lionfish|discus|lantern|salmon|manta|moray|crystal-dragon|perfect-king|sunrise-flyer|brave-marlin|lantern-601)$/)\"\n          },\n          \"1\": {\n            \".validate\": \"newData.isNumber() && newData.val() >= 0 && newData.val() <= 2 && newData.val() % 1 === 0\"\n          },\n          \"2\": {\n            \".validate\": \"newData.val() === 0 || newData.val() === 1\"\n          },\n          \"$other\": {\n            \".validate\": false\n          }\n        }\n      },\n      \"d\": {\n        \".validate\": \"newData.hasChildren()\",\n        \"$idx\": {\n          \".validate\": \"$idx.matches(/^[0-7]$/) && newData.isString() && newData.val().matches(/^(?:|weed-green|weed-red|weed-ball|coral-pink|coral-fan|rock-small|rock-arch|castle|ship|chest|shell|bubbler|lighthouse|driftwood|diver-pot)$/)\"\n        }\n      },\n      \"$other\": {\n        \".validate\": false\n      }\n    }\n  },\n  \"aqualike\": {\n    \".read\": \"auth != null && root.child('learn').child('bind').child(auth.uid).child('s').val().matches(/^(?:[1-9]|1[0-5]|2[1-9]|3[0-3]|98|99)$/)\",\n    \"$owner\": {\n      \"$visitor\": {\n        \".write\": \"auth != null && root.child('learn').child('bind').child(auth.uid).child('s').val().matches(/^(?:[1-9]|1[0-5]|2[1-9]|3[0-3]|98|99)$/) && $owner.matches(/^(?:[1-9]|1[0-5]|2[1-9]|3[0-3]|98|99)$/) && $visitor.matches(/^(?:[1-9]|1[0-5]|2[1-9]|3[0-3]|98|99)$/) && $owner !== $visitor && root.child('learn').child('bind').child(auth.uid).child('s').val() === $visitor && newData.exists() && (!data.exists() || data.child('t').val() < now - ((now - 316800000) % 604800000))\",\n        \".validate\": \"newData.hasChildren(['w','t']) && newData.child('w').isString() && newData.child('w').val().matches(/^\\\\d{4}-\\\\d{2}-\\\\d{2}$/) && newData.child('t').isNumber() && newData.child('t').val() >= now - 120000 && newData.child('t').val() <= now + 120000\",\n        \"w\": {\n          \".validate\": \"newData.isString()\"\n        },\n        \"t\": {\n          \".validate\": \"newData.isNumber()\"\n        },\n        \"$other\": {\n          \".validate\": false\n        }\n      }\n    }\n  }\n}";
// 舊魚紀錄用 ROW 的位置壓縮儲存：新魚只能加在最後，不能插入、刪除或調換順序。
const ROW=[
['guppy','孔雀魚',0,'孔雀魚的雄魚常有鮮豔的大尾鰭。'],
['neon','霓虹燈魚',0,'體側的亮藍條紋在光照下會很醒目。'],
['ryukin','琉金金魚',0,'琉金是人工培育的觀賞金魚，身體圓、尾鰭分成兩葉。'],
['zebra','斑馬魚',0,'斑馬魚常被科學家用來研究發育。'],
['medaka','青鱂魚',0,'中華青鱂是小型淡水魚，會把受精卵黏附在水草上。'],
['cory','鼠魚',0,'鼠魚的嘴邊有短鬚，常在水底活動。'],
['clown','小丑魚',0,'小丑魚會與海葵一起生活。'],
['butterfly','蝴蝶魚',0,'許多蝴蝶魚生活在珊瑚礁附近。'],
['puffer','小河豚',0,'河豚遇到威脅時可以膨脹身體。'],
['gourami','珍珠馬甲',0,'珍珠馬甲是能呼吸空氣的魚，常生活在水草茂密的沼澤與溪流。'],
['angel','神仙魚',1,'淡水神仙魚的背鰭與臀鰭又高又長。'],
['tw-betta','台灣鬥魚',1,'台灣鬥魚又叫蓋斑鬥魚，能到水面呼吸空氣。'],
['seahorse','海馬',1,'海馬由雄魚在育兒囊中孕育小海馬。'],
['lionfish','獅子魚',1,'獅子魚的背鰭棘有毒，不能用手碰。'],
['discus','七彩神仙',1,'七彩神仙的小魚會以親魚體表的分泌物為食。'],
['lantern','燈籠魚',1,'遊戲裡的燈籠魚以鮟鱇魚為靈感，有些深海鮟鱇魚利用發光誘餌吸引獵物。'],
['salmon','櫻花鉤吻鮭',2,'櫻花鉤吻鮭是臺灣特有的陸封型鮭魚，生活在冷涼的高山溪流。'],
['manta','小鬼蝠魟',2,'蝠魟用寬大的胸鰭在水中游動。'],
['moray','雪花鰻',2,'雪花鰻的身體長而呈圓柱狀，白黃底色上常有黑色星狀斑。'],
['crystal-dragon','晨曦琉璃龍魚',3,'虛構故事：牠將晨曦藏在晶亮的魚鰭裡。'],
['perfect-king','滿分金魚王',4,'虛構故事：一題都沒有錯的旅人，會遇見金魚王。','聽說一題都不錯的人，會遇見牠'],
['sunrise-flyer','日出飛魚',4,'虛構故事：牠每天都迎著第一道陽光起飛。','每天早上都準時出現的人，才看得到日出'],
['brave-marlin','破浪旗魚',4,'虛構故事：牠不害怕大浪，勇敢地向前游。','勇敢挑戰最難的關卡吧'],
['lantern-601','六〇一燈籠魚',4,'虛構故事：牠背上的星光拼出了班級的秘密數字。','數字 601 藏著秘密'],
["w-zacco","溪哥",0,"成熟雄魚的身側呈現藍綠色的條帶，繁殖期特別明顯。","","stream",0.48,6,16],
["w-acrossocheilus","臺灣石𩼧",0,"幼魚的深色條帶較明顯，喜歡乾淨、水流較快的溪流。","","stream",0.5,7,20],
["w-kuhua","苦花（臺灣鏟頜魚）",1,"下頜像小鏟子，可以刮取石頭表面的藻類。","","stream",0.62,12,30],
["w-ayu","香魚",1,"背鰭後有小脂鰭，胸鰭後方常帶有黃色斑塊。","","stream",0.6,12,25],
["w-formosania","臺灣纓口鰍",2,"身體扁平，胸鰭和腹鰭寬闊，能在溪底活動。","","stream",0.48,5,15],
["w-spinibarbus","何氏棘魞",2,"這是台灣的溪流魚類，體型較大，身上有醒目的大鱗片。","","stream",0.83,20,50],
["w-legend-stream","翡翠溪龍",3,"遊戲虛構魚種：傳說牠能讓山間溪水染上翡翠光芒。","","stream",1.03,35,85],
["w-tilapia","吳郭魚",0,"外來種，原產非洲；某些吳郭魚會在口中保護幼魚，不可任意放流。","","pond",0.72,15,40],
["w-carp","鯉魚",0,"嘴邊有鬚，可在水底尋找食物。","","pond",0.82,25,60],
["w-grasscarp","草魚",1,"外來種，主要吃水生植物，不能放流到野外。","","pond",0.86,30,85],
["w-snakehead","斑鱧",1,"頭部像蛇，可以到水面呼吸空氣。","","pond",0.78,10,35],
["w-koi","錦鯉",2,"錦鯉是鯉魚經人工選育的觀賞品系，花色有許多變化。","","pond",0.86,20,70],
["w-bighead","大頭鰱",2,"外來種，眼睛位置低，利用鰓耙濾食浮游生物。","","pond",0.95,35,90],
["w-legend-pond","月光錦鯉王",3,"遊戲虛構魚種：銀白的鱗片會閃出月光般的光澤。","","pond",1.07,40,100],
["w-jack","竹莢魚",0,"側線上的硬質稜鱗是辨識牠的特徵。","","sea",0.62,15,35],
["w-hairtail","白帶魚",0,"身體像銀色緞帶，尾巴愈接近末端愈細。","","sea",0.95,40,120],
["w-blackbream","黑鯛",1,"身體側扁，常活動在沿岸或河口的水域。","","sea",0.7,18,40],
["w-grouper","石斑",1,"點帶石斑的身上有橘褐色斑點，幼魚常出現在淺水域。","","sea",0.82,25,55],
["w-mahimahi","鬼頭刀",2,"成年雄魚的額頭隆起，外型近方形，游泳能力很強。","","sea",1,50,125],
["w-sunfish","翻車魚",2,"身體短而高，後方的舵鰭取代一般魚類的尾鰭。","","sea",0.86,60,200],
["w-legend-sea","星海旗魚王",3,"遊戲虛構魚種：帆鰭上的星光像夜空一樣閃爍。","","sea",1.15,90,200],
["w-mythic-stream","蒼雷龍鱘",4,"遊戲虛構魚種：雷雨之後，翡翠鱗甲能映出金色雷光。","","stream",1.22,70,160],
["w-mythic-pond","焰凰金鯉",4,"遊戲虛構魚種：火紅長鰭彷彿湖面升起的朝陽。","","pond",1.22,80,180],
["w-mythic-sea","星淵晶甲魚",4,"遊戲虛構魚種：深海晶鱗上浮現星座般的藍紫光紋。","","sea",1.32,150,320],
["w-xmas-snowtrout","雪花鱒",1,"遊戲虛構魚種：雪白鱗片在溪水裡閃著淡藍微光。","","stream",0.74,24,53],
["w-xmas-hollykoi","聖誕紅鯉",1,"遊戲虛構魚種：紅白相間的鱗片像一張聖誕賀卡。","","pond",0.8,24,65],
["w-xmas-antlershrimp","麋鹿角蝦",1,"遊戲虛構魚種：頭上的長鬚像小麋鹿的鹿角。","","sea",0.58,9,22]
];
const BASE_ROW=ROW.filter(x=>!x[5]),WILD_ROW=ROW.filter(x=>x[5]&&!seasonFish(x[0])),SEASON_ROW=ROW.filter(x=>seasonFish(x[0]));
function seasonFish(id){return String(id).startsWith("w-xmas-")}
const FISH=Object.fromEntries(ROW.map(([id,name,r,fact,hint,spot,size,min,max])=>[id,{id,name,r,fact,hint,size:size||AQ_CFG.size[id],cat:spot?'wild':'aqua',spot,min,max}]));
const SPOT_NAMES={stream:'山間溪流',pond:'埤塘湖泊',sea:'漁港堤防'};
const RAR=['普通','稀有','史詩','傳說','隱藏'],fishRarity=f=>f.cat==='wild'&&f.r===4?'神話':RAR[f.r],RICON=['basic','advanced','epic','legendary','secret'];
const DECOS=Object.fromEntries([
['weed-green','翠綠水草','M'],['weed-red','紅色水草','M'],['weed-ball','綠藻球','S'],['coral-pink','粉紅鹿角珊瑚','M'],['coral-fan','橘色扇形珊瑚','M'],['rock-small','灰藍石頭','S'],['rock-arch','青苔石拱門','L'],['castle','海底城堡','L'],['ship','沉船','L'],['chest','珍珠寶箱','M'],['shell','扇貝與海螺','S'],['bubbler','氣泡石','S'],['lighthouse','迷你燈塔','M'],['driftwood','漂流木','M'],['diver-pot','潛水頭盔','M']].map(([id,name,size])=>[id,{id,name,size,price:AQ_CFG.price[size]}]));
DECOS.nyreef={id:'nyreef',name:'流星之夜',size:'M',price:0,limited:true};
DECOS.xmaslights={id:'xmaslights',name:'聖誕燈串',size:'M',price:0,limited:true};
const SKINS=Object.freeze(Object.fromEntries([
 ['default','經典水族箱',0,0,'原本的水族箱','none'],
 ['creek','翠綠溪谷',0,500,'清澈山溪、原木與翠綠水草','light'],
 ['coral','珊瑚樂園',0,500,'熱帶珊瑚、貝殼與細白沙','bubble'],
 ['frost','極地冰晶',1,1200,'冰晶洞穴、銀藍光澤','ice'],
 ['ruins','海底遺跡',1,1200,'古老神殿、青銅雕紋','light'],
 ['amethyst','幻紫水晶宮',2,2500,'璀璨紫晶、夢幻水色','crystal'],
 ['dragon-palace','深海龍宮',2,2500,'華麗龍紋、琉璃宮殿','gold'],
 ['galaxy','星辰銀河',3,4500,'星海光芒、星座金框','star'],
 ['sea-god','海神聖殿',3,4500,'金藍神殿、海神寶石','gold']
].map(([id,n,r,p,desc,fx])=>[id,Object.freeze({id,n,r,p,desc,fx})])));
const validSkin=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(SKINS,k);
function skinData(raw){const own={};for(const k of Object.keys(SKINS))if(k!=='default'&&raw?.own?.[k])own[k]=1;const k=raw?.use?.k;return {own,use:k==='default'||validSkin(k)&&own[k]?{k,u:num(raw?.use?.u)}:{k:'default',u:0}}}
// v273: one timestamped adjustment per owned decoration, including reset.
const decoDefault=()=>[0,0,1,0,0];
function decoClamp(v,lo,hi,def=0){v=Number(v??def);return Number.isFinite(v)?Math.round(Math.max(lo,Math.min(hi,v))*1000)/1000:def}
function decoValues(v){return [decoClamp(v?.[0],-90,90),decoClamp(v?.[1],-90,90),decoClamp(v?.[2],.5,1.8,1),decoClamp(v?.[3],-45,45),v?.[4]===1?1:0]}
function cleanDecoAdjust(raw,own){const out={};for(const k of Object.keys(DECOS)){const v=raw?.[k];if(own?.[k]&&v&&Number.isSafeInteger(v.u)&&v.u>0)out[k]={v:decoValues(v.v),u:v.u}}return out}
function mergeDecoAdjust(a,b,own){a=cleanDecoAdjust(a,own);b=cleanDecoAdjust(b,own);const out={};for(const k of Object.keys(DECOS)){const x=a[k],y=b[k];if(x||y)out[k]=!x?y:!y?x:x.u>y.u?x:y.u>x.u?y:JSON.stringify(x.v)>=JSON.stringify(y.v)?x:y}return out}
function setDecoAdjust(a,id,v,t){if(!DECOS[id]||!a.dc.own[id]||!a.dc.s.includes(id))return false;const aj=a.dc.aj ||= {};aj[id]={v:decoValues(v),u:Math.max(num(t),num(a.u)+1,num(aj[id]?.u)+1)};return true}
function skinID(a){const k=a?.sk?.use?.k;return validSkin(k)&&(k==='default'||a.sk.own?.[k])?k:'default'}
function mergeSkin(a,b){a=skinData(a);b=skinData(b);return {own:{...a.own,...b.own},use:a.use.u>b.use.u?a.use:b.use.u>a.use.u?b.use:a.use.k>=b.use.k?a.use:b.use}}
function selectSkinData(a,k,t){const sk=skinData(a.sk);if(!validSkin(k)||k!=='default'&&!sk.own[k])return false;sk.use={k,u:Math.max(num(t),sk.use.u+1)};a.sk=sk;return true}
const baseW=1280,baseH=720;
const POS=[[.16,.69],[.38,.69],[.62,.69],[.85,.69],[.12,.93],[.37,.93],[.64,.93],[.88,.93]];
const A='img/aqua/',I='img/ui/',dayMS=86400000;
const copy=x=>JSON.parse(JSON.stringify(x||{})),num=x=>Math.max(0,Math.floor(+x||0)),obj=x=>x&&typeof x==='object'?x:{},arr=x=>Array.isArray(x)?x:Object.keys(obj(x)).filter(k=>/^\d+$/.test(k)).sort((a,b)=>a-b).map(k=>x[k]),
 max=(a,b)=>Math.max(num(a),num(b)), keys=(a,b)=>new Set([...Object.keys(obj(a)),...Object.keys(obj(b))]), maxMap=(a,b)=>Object.fromEntries([...keys(a,b)].map(k=>[k,max(a?.[k],b?.[k])])), nested=(a,b)=>Object.fromEntries([...keys(a,b)].map(k=>[k,maxMap(a?.[k],b?.[k])]));
const day=(t=Date.now())=>typeof dkey==='function'?dkey(new Date(t)):new Date(t).toISOString().slice(0,10);
const prevDay=d=>{const t=new Date(d+'T12:00:00');t.setDate(t.getDate()-1);return day(+t)};
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return (h^(h>>>16))>>>0}
const rand=s=>hash(s)/4294967296;
function trigger(seat,date){return rand(seat+'|day|'+date)<AQ_CFG.dailyChance?1+Math.floor(rand(seat+'|round|'+date)*(date<'2026-12-28'?5:AQ_CFG.dailyRounds)):0}
function draw(seat,key,pity=0,guarantee=false,g=null){
 let r=rand(seat+'|'+key+'|rarity'),i=0;if(pity>=AQ_CFG.pity-1)i=3;else{const weights=rarityWeights(guarantee,(key.startsWith('d:')&&g?.type==='daily'||key.startsWith('w:')&&g?.type==='weekly')?g:null);for(i=0;i<3;i++){if(r<weights[i])break;r-=weights[i]}}
 const list=BASE_ROW.filter(x=>x[2]===i);return list[Math.floor(rand(seat+'|'+key+'|species')*list.length)][0];
}

// Compact exact receipts, not lossy checkpoints: distinct late/offline days and corrections still union.
const dayNum=d=>Math.floor(Date.parse(d+'T00:00:00Z')/dayMS);
const numDay=n=>new Date(n*dayMS).toISOString().slice(0,10);
const todayNum=t=>dayNum(day(t));
function unpackDays(s){const out=new Set();for(const part of String(s||'').split(',')){if(!part)continue;const [l,r]=part.split('-'),a=parseInt(l,36),b=r?parseInt(r,36):a;if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||b<a||b-a>36500)continue;for(let i=a;i<=b;i++)out.add(i)}return out}
function packDays(set){const n=[...set].filter(Number.isSafeInteger).sort((a,b)=>a-b),out=[];for(let i=0;i<n.length;){let j=i;while(j+1<n.length&&n[j+1]===n[j]+1)j++;out.push(n[i].toString(36)+(j>i?'-'+n[j].toString(36):''));i=j+1}return out.join(',')}
const unionDays=(a,b)=>packDays(new Set([...unpackDays(a),...unpackDays(b)]));
function putDay(s,d){const n=dayNum(d),set=unpackDays(s);if(Number.isSafeInteger(n))set.add(n);return packDays(set)}
const hasDay=(s,d)=>unpackDays(s).has(dayNum(d));
// A saturated correction day no longer needs individual receipts. Otherwise pack 32-bit existing correction hashes.

// One packed receipt archive for unsaturated historical correction days (lossless).
function packCorrectionArchive(obj){const days=Object.keys(obj).filter(d=>obj[d]).sort();if(!days.length)return '';const base=dayNum(days[0]);let bytes='';const put=(n,len)=>{for(let j=0;j<len;j++)bytes+=String.fromCharCode((n>>>(8*j))&255)};put(base,4);for(const d of days){const delta=dayNum(d)-base,raw=atob(obj[d]);if(delta<0||delta>65535||raw.length%4||raw.length>60)continue;put(delta,2);put(raw.length/4,1);bytes+=raw}return btoa(bytes)}
function unpackCorrectionArchive(value){if(typeof value!=='string')return obj(value);const out={};try{const b=atob(value);if(b.length<4)return out;const read=(i,n)=>{let k=0;for(let j=0;j<n;j++)k|=b.charCodeAt(i+j)<<(8*j);return k>>>0},base=read(0,4);for(let i=4;i+3<=b.length;){const d=read(i,2),n=read(i+2,1);i+=3;if(n>15||i+4*n>b.length)break;out[numDay(base+d)]=btoa(b.slice(i,i+4*n));i+=4*n}}catch(e){}return out}

function encodeReceipts(ids){let bytes='';for(const k of [...new Set(ids)].sort()){const n=parseInt(k.slice(1),36)>>>0;for(let j=0;j<4;j++)bytes+=String.fromCharCode((n>>>(j*8))&255)}return btoa(bytes)}
function decodeReceipts(s){const out=[];try{const b=atob(String(s||''));for(let i=0;i+3<b.length;i+=4){const n=(b.charCodeAt(i)|b.charCodeAt(i+1)<<8|b.charCodeAt(i+2)<<16|b.charCodeAt(i+3)<<24)>>>0;out.push('q'+n.toString(36))}}catch(e){}return out}
function correctionCount(v){return Math.min(AQ_CFG.correctionMax,typeof v==='number'?num(v):total(v))}
function correctionIds(a,d){const v=a.ce[d];return typeof v==='number'?decodeReceipts(a.cx[d]):Object.keys(obj(v))}
function mergeCorrections(a,b,m){for(const d of keys(a.ce,b.ce)){const n=Math.max(correctionCount(a.ce[d]),correctionCount(b.ce[d])),ids=[...new Set([...correctionIds(a,d),...correctionIds(b,d)])];if(n>=AQ_CFG.correctionMax||ids.length>=AQ_CFG.correctionMax){m.ce[d]=AQ_CFG.correctionMax;continue}if(typeof a.ce[d]==='number'||typeof b.ce[d]==='number'){m.ce[d]=Math.max(n,ids.length);if(ids.length)m.cx[d]=encodeReceipts(ids)}else m.ce[d]=maxMap(a.ce[d],b.ce[d])}}
function growNormalize(a){for(const [d,records] of Object.entries(a.fg)){if(records===1)continue;for(const k of new Set(arr(records)))if(a.e[k])a.gc[k]=putDay(a.gc[k],d);a.fg[d]=1}for(const k in a.e){const n=unpackDays(a.gc[k]).size;const base=a.gb[k]??Math.max(0,a.e[k].g-n);if(base)a.gb[k]=base;a.e[k].g=Math.max(a.e[k].g,n+base)}}
function feedDays(a){const set=unpackDays(a.fdx);for(const d in a.fd){const n=dayNum(d);if(a.fd[d]&&Number.isSafeInteger(n))set.add(n)}return set}
const fed=(a,d)=>!!a.fd[d]||hasDay(a.fdx,d);
function rewardEntries(a){const out={...a.fo.e};for(const n of unpackDays(a.amx))out['am:'+numDay(n)]=max(out['am:'+numDay(n)],AQ_CFG.foodAM);for(const n of unpackDays(a.pfx))out['petax:'+numDay(n)]=max(out['petax:'+numDay(n)],3);for(const [w,ids] of Object.entries(a.crx))for(const id of String(ids||'').split(',').filter(Boolean))out['cr:'+w+':'+decodeURIComponent(id)]=max(out['cr:'+w+':'+decodeURIComponent(id)],AQ_CFG.foodChallenge);return out}
function spendEntries(a){const out={...a.fo.s};for(const [cost,dates] of Object.entries(a.sx))for(const n of unpackDays(dates)){const k='feed:'+numDay(n);out[k]=max(out[k],+cost)}return out}
function mergeGrowth(a,b,m){for(const k of keys(a.gc,b.gc))m.gc[k]=unionDays(a.gc[k],b.gc[k]);m.gb=maxMap(a.gb,b.gb);m.fg=maxMap(a.fg,b.fg)}
function compact(a,t){const n=todayNum(t);growNormalize(a);attachCatchJSON(a);
 for(const d of Object.keys(a.ce)){if(dayNum(d)>=n-1)continue;const v=a.ce[d],count=correctionCount(v);if(typeof v!=='number'&&count<AQ_CFG.correctionMax)a.cx[d]=encodeReceipts(Object.keys(v));a.ce[d]=count;if(count>=AQ_CFG.correctionMax)delete a.cx[d]}
 for(const d of Object.keys(a.fg))if(dayNum(d)<n-13)delete a.fg[d];
 for(const d of Object.keys(a.fd))if(dayNum(d)<n-13){if(a.fd[d])a.fdx=putDay(a.fdx,d);delete a.fd[d]}
 for(const k of Object.keys(a.fo.e)){if(k.startsWith('am:')&&dayNum(k.slice(3))<n-13&&a.fo.e[k]===AQ_CFG.foodAM){a.amx=putDay(a.amx,k.slice(3));delete a.fo.e[k]}else if(k.startsWith('petax:')&&dayNum(k.slice(6))<n-13&&a.fo.e[k]===3){a.pfx=putDay(a.pfx,k.slice(6));delete a.fo.e[k]}else if(k.startsWith('cr:')&&dayNum(k.slice(3,13))<n-13&&a.fo.e[k]===AQ_CFG.foodChallenge){const w=k.slice(3,13),id=encodeURIComponent(k.slice(14)),set=new Set(String(a.crx[w]||'').split(',').filter(Boolean));set.add(id);a.crx[w]=[...set].sort().join(',');delete a.fo.e[k]}}
 for(const k of Object.keys(a.fo.s))if(k.startsWith('feed:')&&dayNum(k.slice(5))<n-13){const cost=num(a.fo.s[k]);if(cost)a.sx[cost]=putDay(a.sx[cost],k.slice(5));delete a.fo.s[k]}
 return a
}


// Old catch records keep the same key and exact timestamp/species/growth; serialize their values compactly.
// In memory all existing consumers still receive {f,t,o,g}; normalize accepts RTDB arrays or numeric-key objects.
function catchBase(k){const m=String(k).match(/^[dwck]:(\d{4}-\d{2}-\d{2})/);return m?dayNum(m[1])*dayMS:0}
function decodeCatch(k,x){if(!x||typeof x!=='object')return null;if(x.f)return x;const idx=+x[0],f=ROW[idx]?.[0];if(!f||typeof x[1]!=='string')return null;return {f,t:catchBase(k)+parseInt(x[1],36),o:x[2],g:x[3],z:x[4],zr:x[5]}}
function attachCatchJSON(a){Object.defineProperty(a.fg,'toJSON',{configurable:true,enumerable:false,value:function(){return packDays(new Set(Object.keys(this).map(dayNum)))}});Object.defineProperty(a.cx,'toJSON',{configurable:true,enumerable:false,value:function(){return packCorrectionArchive(this)}});Object.defineProperty(a.e,'toJSON',{configurable:true,enumerable:false,value:function(){const out={},cut=(num(a.u)||Date.now())-14*dayMS;for(const [k,e] of Object.entries(this)){out[k]=e.t<cut?[ROW.findIndex(row=>row[0]===e.f),(e.t-catchBase(k)).toString(36),e.o?1:0,...(e.z!=null?[num(e.g),num(e.z),num(e.zr??e.z)]:num(e.g)?[num(e.g)]:[])]:e}return out}})}

// 第一缸沿用 tk/dc/sk。加缸後，魚的位置依魚隻分開合併，0 表示魚的家。
const tankPrices=[0,2000,3500];
const tankCount=a=>a?.rooms?.b?(a.rooms.c?3:2):1;
const tankAt=(a,i)=>i===0?a:a.rooms?.[i===1?'b':'c'];
const tankList=a=>Array.from({length:tankCount(a)},(_,i)=>tankAt(a,i));
const tankKeys=a=>tankList(a).flatMap(r=>r.tk);
const feedCost=a=>tankList(a).reduce((n,r,i)=>n+Math.ceil(r.tk.length/(i?4:2)),0);
const tankLabel=(a,i)=>a.names?.[i+1]?.text||['第一缸','第二缸','第三缸'][i];
const shortLabel=s=>Array.from(String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,10).join('');
function latestItem(x,y){
 if(!x||!y)return x||y;
 return num(x.u)!==num(y.u)?(num(x.u)>num(y.u)?x:y):JSON.stringify(x)>=JSON.stringify(y)?x:y
}
function tankView(a,i){
 if(!i||i>=tankCount(a))return a;
 const r=tankAt(a,i);
 return {...a,rooms:undefined,places:undefined,tk:r.tk,dc:{own:a.dc.own,s:r.s,aj:r.aj},sk:{own:a.sk?.own||{},use:r.use}}
}
function addTank(a,i){
 if(i!==tankCount(a)||i>=3||a.cap!==20)return false;
 (a.rooms ||= {})[i===1?'b':'c']={tk:[],s:Array(8).fill(''),du:0,aj:{},use:{k:'default',u:0}};
 if(i===1){a.places={};for(const k of a.tk)a.places[k]={n:1,u:a.tu||a.u||1}}
 return true
}
function moveFish(a,k,i,t=Date.now()){
 if(!a.e[k]?.o||!Number.isInteger(i)||i< -1||i>=tankCount(a))return false;
 const dest=i<0?null:tankAt(a,i);
 if(dest&&(dest.tk.includes(k)||dest.tk.length>=(i?20:a.cap)))return false;
 for(const r of tankList(a))r.tk=r.tk.filter(v=>v!==k);
 if(dest)dest.tk.push(k);
 if(a.rooms)(a.places ||= {})[k]={n:i+1,u:Math.max(t,num(a.places?.[k]?.u)+1,a.u+1)};
 return true
}
function putAvailable(a,k,start=0){
 const n=tankCount(a);
 for(let j=0;j<n;j++)if(moveFish(a,k,(j+start)%n))return true;
 return false
}
function roomNormalize(a){
 const n=tankCount(a),names={};
 for(let i=1;i<=n;i++){const x=a.names?.[i];if(x?.u)names[i]={text:shortLabel(x.text),u:num(x.u)}}
 if(Object.keys(names).length)a.names=names;else delete a.names;
 if(n===1){delete a.rooms;delete a.places;return}
 a.cap=20;
 const rooms={},places={};
 for(let i=1;i<n;i++){
  const r=tankAt(a,i);
  rooms[i===1?'b':'c']={tk:[],du:num(r.du),s:Array.from({length:8},(_,j)=>{const id=r.s?.[j];return DECOS[id]&&a.dc.own[id]&&fits(j,id)?id:''}),aj:cleanDecoAdjust(r.aj,a.dc.own),use:skinData({own:a.sk?.own,use:r.use}).use}
 }
 for(const [k,v] of Object.entries(obj(a.places)))if(a.e[k]?.o&&Number.isInteger(v?.n)&&v.n>=0&&v.n<=n)places[k]={n:v.n,u:num(v.u)};
 for(const k of a.tk)places[k] ||= {n:1,u:a.tu};
 a.rooms=rooms;a.places=places;a.tk=[];
 // 同時把兩條魚放進最後一格時，較早入缸的保留，另一條仍在魚的家。
 const tanks=tankList(a);
 for(const k of Object.keys(places).sort((x,y)=>places[x].u-places[y].u||x.localeCompare(y))){
  const r=tanks[places[k].n-1];if(r&&r.tk.length<20)r.tk.push(k)
 }
}
function roomMerge(a,b,m){
 const n=Math.max(tankCount(a),tankCount(b));
 for(let i=1;i<=n;i++){const v=latestItem(a.names?.[i],b.names?.[i]);if(v)(m.names ||= {})[i]=v}
 if(n===1)return;
 m.rooms={};m.places={};
 for(let i=1;i<n;i++){
  const x=tankAt(a,i),y=tankAt(b,i),r=!x||!y?x||y:x.du!==y.du?(x.du>y.du?x:y):JSON.stringify(x.s)>=JSON.stringify(y.s)?x:y;
  m.rooms[i===1?'b':'c']={du:r.du,s:r.s,aj:mergeDecoAdjust(x?.aj,y?.aj,m.dc.own),use:latestItem(x?.use,y?.use)}
 }
 for(const k of keys(a.places||{},b.places||{}))m.places[k]=latestItem(a.places?.[k],b.places?.[k]);
 for(const x of [a,b])if(!x.rooms)for(const k of x.tk)m.places[k]=latestItem(m.places[k],{n:1,u:x.tu});
}


function empty(t=0){return {v:1,b:t,u:t,e:{},tk:[],tu:0,fd:{},fg:{},gc:{},gb:{},fdx:'',amx:'',crx:{},sx:{},cl:t,vr:{},vd:{},gd:{k:'',u:0},wq:{},fo:{b:0,e:{},s:{}},ce:{},cx:{},ok2:{},cap:8,dc:{own:{},s:Array(8).fill('')},du:0,lk:0}}
// Tide journal. Join absolute device counters before computing any totals.
const tideRewards=['stream','pond','sea','pearl','atlas','triad'];
const tideIds=Object.keys(FISH).filter(k=>FISH[k].cat==='wild');
const tideMarks=['first','trio','line','streak','beach','legend','secret',...tideRewards];
const tideInt=(x,limit=1e9)=>Number.isSafeInteger(x)&&x>0&&x<=limit?x:0;
function mergeTide(left,right){
 if(!left&&!right)return;
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const a=obj(left),b=obj(right),out={};
 const put=(o,k,v)=>{if(v)o[k]=v};
 const add=(o,k,v)=>{if(Object.keys(v).length)o[k]=v};
 const dev={};
 for(const id of [...new Set([...Object.keys(obj(a.dev)),...Object.keys(obj(b.dev))])].sort()){
  if(!/^d[a-z0-9]{1,32}$/i.test(id))continue;
  const x=obj(obj(a.dev)[id]),y=obj(obj(b.dev)[id]),d={};
  for(const k of ['pearls','clean','perfect'])put(d,k,Math.max(tideInt(x[k]),tideInt(y[k])));
  for(const k of ['n','s']){
   const m={};
   for(const f of tideIds)put(m,f,Math.max(tideInt(x[k]?.[f]),tideInt(y[k]?.[f])));
   add(d,k,m)
  }
  add(dev,id,d)
 }
 add(out,'dev',dev);
 const longest={},marks={};
 for(const f of tideIds)put(longest,f,Math.max(tideInt(a.max?.[f],10000),tideInt(b.max?.[f],10000)));
 for(const k of tideMarks){
  const x=tideInt(a.marks?.[k],8640000000000000),y=tideInt(b.marks?.[k],8640000000000000);
  put(marks,k,x&&y?Math.min(x,y):x||y)
 }
 add(out,'max',longest);add(out,'marks',marks);
 put(out,'chain',Math.max(tideInt(a.chain,120),tideInt(b.chain,120)));
 for(const k of ['pin','wear'])for(const p of [a[k],b[k]]){
  if(!tideInt(p?.u,8640000000000000))continue;
  const v=p.v;
  if(k==='pin'?v!==''&&!tideIds.includes(v):!Number.isInteger(v)||v< -1||v>=tideRewards.length)continue;
  const old=out[k];
  if(!old||p.u>old.u||p.u===old.u&&v>old.v)out[k]={v,u:p.u}
 }
 return Object.keys(out).length?out:undefined
}
function cleanTide(ft){return mergeTide(ft,null)}
function tideBook(a,now=Date.now()){
 const ft=cleanTide(a?.ft)||{},fish={},marks={...ft.marks};
 const b={fish,marks,chain:ft.chain||0,wear:-1,pin:'',clean:0,perfect:0,pearls:0,calmBoss:0};
 for(const f of tideIds){
  const max=Math.max(tideInt(a?.fb?.[f],10000),ft.max?.[f]||0);
  if(max)fish[f]={max,n:0,s:0}
 }
 for(const d of Object.values(ft.dev||{})){
  for(const k of ['clean','perfect','pearls'])b[k]+=d[k]||0;
  for(const [f,q] of Object.entries(fish)){q.n+=d.n?.[f]||0;q.s+=d.s?.[f]||0}
 }
 const ids=Object.keys(fish).filter(f=>!seasonFish(f)),myths=ids.filter(isMythFish);
 b.calmBoss=+myths.some(f=>fish[f].s>0);
 const earned={first:ids.length>0,trio:new Set(ids.map(f=>FISH[f].spot)).size===3,line:b.perfect>=5,streak:b.chain>=5,beach:b.clean>=3,pearl:b.pearls>=3,atlas:ids.length>=12,legend:ids.length>=24,triad:myths.length===3,secret:b.calmBoss};
 for(const f of myths)earned[FISH[f].spot]=true;
 for(const [k,yes] of Object.entries(earned))if(yes&&!marks[k])marks[k]=now;
 if(marks[tideRewards[ft.wear?.v]])b.wear=ft.wear.v;
 if(fish[ft.pin?.v])b.pin=ft.pin.v;
 return b
}
function recordTide(a,dev,x,meta){
 const ft=a.ft||={},d=(ft.dev||={})[dev]||={};
 const inc=(o,k)=>o[k]=Math.min(1e9,(o[k]||0)+1);
 if(meta.pearl)inc(d,'pearls');
 if(x.junk)inc(d,'clean');
 else{
  inc(d.n||={},x.f);
  if(meta.peak<=.76){inc(d.s||={},x.f);inc(d,'perfect')}
  (ft.max||={})[x.f]=Math.max(ft.max[x.f]||0,x.z);
  ft.chain=Math.max(ft.chain||0,meta.chain)
 }
 ft.marks=tideBook(a,x.caughtAt).marks;
 const unlocked=tideRewards.filter(k=>ft.marks[k]);
 if(!ft.wear&&unlocked.length===1)ft.wear={v:tideRewards.indexOf(unlocked[0]),u:x.caughtAt}
}
function normalize(raw){
 // Sanitize before the JSON copy so even a malformed journal stays isolated.
 const ft=cleanTide(raw?.ft);
 const a=copy(raw?.ft===undefined?raw:{...raw,ft}),b=empty(num(a.b));Object.assign(b,a);b.b=num(b.b);b.u=num(b.u);b.tu=num(a.tu??a.u);b.du=num(a.du??a.u);b.cap=AQ_CFG.capacity.includes(+a.cap)?+a.cap:8;
 for(const k of ['e','fd','fg','gc','gb','crx','sx','vr','vd','ce','ok2'])b[k]=obj(b[k]);b.cx=unpackCorrectionArchive(a.cx);if(typeof a.fg==='string')b.fg=Object.fromEntries([...unpackDays(a.fg)].map(n=>[numDay(n),1]));b.fo={b:num(a.fo?.b),e:obj(a.fo?.e),s:obj(a.fo?.s)};
 for(const k in b.e){const x=decodeCatch(k,b.e[k]);if(!x||!FISH[x.f])delete b.e[k];else b.e[k]={f:x.f,t:num(x.t),o:x.o?1:0,g:num(x.g),...(x.z!=null&&FISH[x.f].cat==='wild'?{z:num(x.z),zr:num(x.zr??x.z)}:{})}}
 b.tk=[...new Set(arr(a.tk))].filter(k=>b.e[k]?.o).slice(0,b.cap);
 b.dc={own:obj(a.dc?.own),s:Array.from({length:8},(_,i)=>{const id=a.dc?.s?.[i];return DECOS[id]&&a.dc?.own?.[id]&&fits(i,id)?id:''})};
 const aj=cleanDecoAdjust(a.dc?.aj,b.dc.own);if(Object.keys(aj).length)b.dc.aj=aj;
 if(a.sk)b.sk=skinData(a.sk);else delete b.sk;
 roomNormalize(b);
 // Growth ledger adds distinct fed days even when two offline devices each fed on separate days.
 normalizeFishing(b);b.wq=obj(a.wq);for(const w of Object.keys(b.wq))if(b.e['w:'+w]||!num(b.wq[w]))delete b.wq[w];b.gd={k:typeof a.gd?.k==='string'&&b.e[a.gd.k]?.o?a.gd.k:'',u:num(a.gd?.u)};growNormalize(b);attachCatchJSON(b);
 return b;
}
// Fishing: gear & sale demand are per-device monotone counters. Only the canonical sum transaction credits market coins.
const FRODS=['bamboo','carbon','ocean','star'];
const fishingCfg=()=>root.FISH251?.FISH_CFG||{keepMax:3,marketMax:300,pity:200,price:[2,5,12,30,50]};
// v260: only new, settled non-junk catches; absolute per-device counters, never per-fish receipts.
const fishingPresent=a=>['gear','fb','fp','fstat','fm','fmq','fmd','fcn','fmiss','fcp','fmp'].some(k=>a?.[k]!=null);
function cleanFishingCounts(a){const m={};for(const [d,x] of Object.entries(obj(a))){if(!d||/[.#$\[\]/]/.test(d))continue;const n=num(x?.[0]),l=Math.min(n,num(x?.[1]));if(Number.isSafeInteger(n)&&Number.isSafeInteger(l)&&(n||l))m[d]=[n,l]}return m}
function mergeFishingCounts(a,b){a=cleanFishingCounts(a);b=cleanFishingCounts(b);const m={};for(const d of [...new Set([...Object.keys(a),...Object.keys(b)])].sort()){m[d]=[max(a[d]?.[0],b[d]?.[0]),max(a[d]?.[1],b[d]?.[1])]}return m}
function cleanMyth(x){return Object.fromEntries(Object.entries(obj(x)).filter(([id,t])=>FISH[id]?.cat==='wild'&&FISH[id].r===4&&Number.isSafeInteger(t)&&t>0))}
function mergeMyth(a,b){a=cleanMyth(a);b=cleanMyth(b);return Object.fromEntries([...keys(a,b)].sort().map(k=>[k,Math.min(a[k]||Infinity,b[k]||Infinity)]))}
function cleanMiss(a){const out={};for(const [dev,v] of Object.entries(obj(a))){if(!dev||/[.#$\[\]/]/.test(dev))continue;const c=Object.fromEntries(Object.keys(SPOT_NAMES).filter(s=>Number.isSafeInteger(v?.[s])&&v[s]>0).map(s=>[s,v[s]]));if(Object.keys(c).length)out[dev]=c}return out}
function missTotals(a){const out={};for(const v of Object.values(cleanMiss(a?.fmiss)))for(const [s,n] of Object.entries(v))out[s]=(out[s]||0)+n;return out}
// v264: One bounded fishing checkpoint per device. The completed marker prevents a stale sync resurrecting a settled session.
const FCP_JUNK=['junk-boot','junk-bottle','junk-can'];
function fcpRow(v,spot){if(!Array.isArray(v)||typeof v[0]!=='string'||!Number.isSafeInteger(v[2])||v[2]<=0)return null;const [id,zr,t,p]=v,f=FISH[id];if(FCP_JUNK.includes(id))return [id,0,t,0];if(f?.cat!=='wild'||f.spot!==spot||!Number.isInteger(zr)||zr<f.min||zr>f.max)return null;return [id,zr,t,p===1?1:0]}
function cleanFcp(raw){const out={};for(const [dev,v] of Object.entries(obj(raw))){if(!dev||/[.#$\[\]/]/.test(dev)||typeof v?.i!=='string'||v.i.length>100||!Number.isSafeInteger(v.t)||v.t<=0)continue;const base={i:v.i,t:v.t,at:Math.max(v.t,num(v.at)),n:Math.min(120,num(v.n))};if(v.done){out[dev]={...base,done:1};continue}if(!Object.prototype.hasOwnProperty.call(SPOT_NAMES,v.spot)||!FRODS.includes(v.rod)||!/^\d{4}-\d{2}-\d{2}$/.test(v.w||''))continue;const cs=arr(v.c).slice(0,120),c=cs.map(x=>fcpRow(x,v.spot));if(c.some(x=>!x)||c.length!==base.n)continue;out[dev]={...base,spot:v.spot,rod:v.rod,w:v.w,known:[...new Set(arr(v.known).filter(id=>FISH[id]?.cat==='wild'))].sort(),miss:Math.min(120,num(v.miss)),...(v.sellAll===1?{sellAll:1}:{}),c}}
 return out}
function mergeFcp(a,b){a=cleanFcp(a);b=cleanFcp(b);const out={};for(const dev of [...keys(a,b)].sort()){const x=a[dev],y=b[dev];if(!x||!y){out[dev]=x||y;continue}if(x.t!==y.t||x.i!==y.i){out[dev]=x.t>y.t||x.t===y.t&&x.i>y.i?x:y;continue}if(x.done||y.done){out[dev]={i:x.i,t:x.t,at:max(x.at,y.at),n:max(x.n,y.n),done:1};continue}const p=x.n>y.n?x:y.n>x.n?y:JSON.stringify(x.c)>=JSON.stringify(y.c)?x:y;out[dev]={...p,at:max(x.at,y.at),miss:max(x.miss,y.miss),known:[...new Set([...x.known,...y.known])].sort(),...(x.sellAll||y.sellAll?{sellAll:1}:{})}}
 return out}
function pendingFishing(a,dev){const p=cleanFcp(a?.fcp)[dev];return p&&!p.done?p:null}
function checkpointCatches(cp){return (cp?.c||[]).map(([id,zr,t,p])=>{if(FCP_JUNK.includes(id))return {f:id,junk:true,score:5,caughtAt:t};const f=FISH[id],z=Math.round(zr*(cp.rod==='star'?1.05:1)),frac=Math.max(0,Math.min(1,(z-f.min)/(f.max-f.min))),score=Math.round((fishingCfg().score||[10,25,60,150,250])[f.r]*(.8+.4*frac));return {f:id,zr,z,r:cp.rod,rarity:f.r,score,caughtAt:t,rhythmPerfect:p===1}})}
function checkpointFishing(a,dev,S,catches,miss,t=Date.now()){fishData(a);const prior=a.fcp?.[dev],same=prior?.i===S.id;if(prior&&same&&prior.done)return {ok:false,done:true};if(prior&&!same&&(!prior.done||prior.t>=S.started))return {ok:false,error:'上一場漁獲尚未結算'};
 const old=same?prior.c:[],rows=catches.map(x=>[x.f,x.junk?0:x.zr,x.caughtAt,x.rhythmPerfect?1:0]);if(rows.length>120||rows.some(x=>!fcpRow(x,S.spot)))return {ok:false,error:'魚獲資料不正確'};
 for(let i=0;i<Math.min(old.length,rows.length);i++)if(JSON.stringify(old[i])!==JSON.stringify(rows[i]))return {ok:false,error:'魚獲紀錄不一致，請重新確認'};
 if(same&&rows.length<=old.length&&miss<=prior.miss&&(!S.sellAll||prior.sellAll))return {ok:true,cp:prior,newCount:0,unchanged:true};const c=rows.length>=old.length?rows:old,base={i:S.id,t:S.started,spot:S.spot,rod:S.rod,w:S.week,known:same?prior.known:[...new Set(S.known||[])].filter(id=>FISH[id]?.cat==='wild').sort(),at:Math.max(S.started,same?prior.at:0,t),n:c.length,miss:Math.max(same?prior.miss:0,miss||0),...((S.sellAll||same&&prior.sellAll)?{sellAll:1}:{}),c};
 if(rows.length>old.length)recordFishingCatches(a,dev,catches.slice(old.length),S.week,S.rod,t);(a.fcp||={})[dev]=base;a.b ||= t;a.u=Math.max(t,num(a.u)+1);return {ok:true,cp:base,newCount:Math.max(0,rows.length-old.length)}}
// v272: per-device grow-only non-myth catches and consumed watermark. A successful myth consumes all progress observed at that moment.
// Legacy legendary progress migrates once; a late legacy snapshot must never restore progress after a myth.
const LEGACY_FISH_PITY=80;
function pityCounters(raw){return Object.fromEntries(Object.entries(obj(raw)).filter(([d,n])=>d&&!/[.#$\[\]/]/.test(d)&&Number.isSafeInteger(n)&&n>0).sort(([a],[b])=>a.localeCompare(b)))}
function cleanMythPity(raw,old=0,stamp=0){const x=raw&&typeof raw==='object'?raw:null;return {b:Math.min(LEGACY_FISH_PITY,num(x?x.b:old)),bt:num(x?x.bt:stamp),e:pityCounters(x?.e),r:pityCounters(x?.r),z:x?.z?1:0}}
function mergeMythPity(a,b){const A=cleanMythPity(a),B=cleanMythPity(b),bt=max(A.bt,B.bt);return {b:A.bt===B.bt?max(A.b,B.b):A.bt>B.bt?A.b:B.b,bt,e:maxMap(A.e,B.e),r:maxMap(A.r,B.r),z:A.z||B.z?1:0}}
function mythPity(a){const x=cleanMythPity(a?.fmp,a?.fp,a?.fpt);return Math.min(fishingCfg().pity,Math.max(0,(x.z?0:x.b)+Object.entries(x.e).reduce((n,[d,v])=>n+Math.max(0,v-num(x.r[d])),0)))}
function mythPityCatch(a,dev,rank){const x=a.fmp=cleanMythPity(a.fmp,a.fp,a.fpt);if(rank===4){x.r=maxMap(x.r,x.e);x.z=1}else x.e[dev]=num(x.e[dev])+1}
function normalizeFishing(a){if(!fishingPresent(a))return a;
 const g=obj(a.gear),rod=Object.fromEntries(FRODS.filter(k=>k==='bamboo'||g.rod?.[k]).map(k=>[k,1]));a.gear={rod,use:{k:rod[g.use?.k]?g.use.k:'bamboo',u:num(g.use?.u)},bb:nested({},g.bb),bu:nested({},g.bu)};
 a.fb=Object.fromEntries(Object.entries(obj(a.fb)).filter(([k,n])=>FISH[k]?.cat==='wild'&&num(n)>0).map(([k,n])=>[k,num(n)]));
 a.fp=Math.min(LEGACY_FISH_PITY,num(a.fp));a.fpt=num(a.fpt);a.fmp=cleanMythPity(a.fmp,a.fp,a.fpt);a.fm=nested({},a.fm);a.fmq=nested({},a.fmq);a.fmd=nested({},a.fmd);a.fstat=cleanFishingStat(a.fstat);if(a.fcn!=null)a.fcn=cleanFishingCounts(a.fcn);if(a.fmiss!=null)a.fmiss=cleanMiss(a.fmiss);if(a.fcp!=null)a.fcp=cleanFcp(a.fcp);return a
}
function fishData(a){if(!fishingPresent(a))a.gear={};return normalizeFishing(a)}
const fishMeta=id=>root.FISH251?.FISH?.[id]||FISH[id];
const lengthRatio=x=>{const f=fishMeta(x?.f);return f?.cat==='wild'?Math.max(0,Math.min(1,(num(x.zr)-f.min)/(f.max-f.min))):-1};
function bigFish(a,b){if(!a||fishMeta(a.f)?.r===4||lengthRatio(a)<0)a=null;if(!b||fishMeta(b.f)?.r===4||lengthRatio(b)<0)b=null;if(!a)return b;if(!b)return a;return lengthRatio(a)>lengthRatio(b)||lengthRatio(a)===lengthRatio(b)&&((a.zr||0)>(b.zr||0)||a.zr===b.zr&&String(a.f)>=String(b.f))?a:b}
function cleanFishingStat(x){const q=obj(x),f=q.fz,meta=fishMeta(f?.f),valid=meta?.cat==='wild'&&meta.r<4&&Number.isInteger(f.zr)&&f.zr>=meta.min&&f.zr<=meta.max&&FRODS.includes(f.r);return {fw:/^\d{4}-\d{2}-\d{2}$/.test(q.fw||'')?q.fw:'',fs:Math.min(50000,num(q.fs)),fr:FRODS.includes(q.fr)?q.fr:'bamboo',fz:valid?{f:f.f,z:num(f.z),zr:f.zr,r:f.r}:null,...(Object.keys(cleanMyth(q.fmy)).length?{fmy:cleanMyth(q.fmy)}:{})}}
function mergeFishingStat(a,b){a=cleanFishingStat(a);b=cleanFishingStat(b);const fmy=mergeMyth(a.fmy,b.fmy),extra=Object.keys(fmy).length?{fmy}:{};if(a.fw!==b.fw)return {...(a.fw>b.fw?a:b),...extra};const pick=a.fs>b.fs||a.fs===b.fs&&a.fr>=b.fr?a:b;return {fw:a.fw,fs:pick.fs,fr:pick.fr,fz:bigFish(a.fz,b.fz),...extra}}
function mergeFishing(a,b,m){if(!fishingPresent(a)&&!fishingPresent(b))return;fishData(a);fishData(b);const ga=a.gear,gb=b.gear,au=ga.use.u,bu=gb.use.u;
 m.gear={rod:{...ga.rod,...gb.rod},use:au>bu||au===bu&&ga.use.k>=gb.use.k?ga.use:gb.use,bb:nested(ga.bb,gb.bb),bu:nested(ga.bu,gb.bu)};
 m.fb=maxMap(a.fb,b.fb);m.fmp=mergeMythPity(a.fmp,b.fmp);m.fpt=max(a.fpt,b.fpt);m.fp=a.fpt===b.fpt?max(a.fp,b.fp):a.fpt>b.fpt?a.fp:b.fp;m.fm=nested(a.fm,b.fm);m.fmq=nested(a.fmq,b.fmq);m.fmd=nested(a.fmd,b.fmd);m.fstat=mergeFishingStat(a.fstat,b.fstat);if(a.fcn!=null||b.fcn!=null)m.fcn=mergeFishingCounts(a.fcn,b.fcn);if(a.fmiss!=null||b.fmiss!=null)m.fmiss=nested(cleanMiss(a.fmiss),cleanMiss(b.fmiss));if(a.fcp!=null||b.fcp!=null)m.fcp=mergeFcp(a.fcp,b.fcp)
}
function pruneFishing(a,t=Date.now()){if(!fishingPresent(a))return;const d=day(t),p=prevDay(d);for(const k of ['fm','fmq','fmd'])for(const x of Object.keys(a[k]||{}))if(x!==d&&x!==p)delete a[k][x]}
function stock(a,k){if(k==='worm')return Infinity;return Math.max(0,Object.values(a.gear?.bb||{}).reduce((n,x)=>n+num(x[k]),0)-Object.values(a.gear?.bu||{}).reduce((n,x)=>n+num(x[k]),0))}
/* 2026-12-17 老師決定：神話魚不算在每日帶回額度內（一定帶回、不出售），額度只算普通～傳說 */
const isMythFish=f=>FISH[f]?.cat==='wild'&&FISH[f].r===4;
function remainingFish(a,d=day()){return Math.max(0,fishingCfg().keepMax-Object.keys(a.e||{}).filter(k=>k.startsWith('k:'+d+':')&&!isMythFish(a.e[k]?.f)).length)}
function marketTotal(a,d=day()){return total(a?.fm?.[d])}
function marketRequest(a,d,dev,n){fishData(a);if(n){const m=a.fmq[d] ||= {};m[dev]=num(m[dev])+num(n)}}
function marketSettle(summary,t=Date.now()){if(!summary?.aq?.fmq)return summary;const a=normalize(summary.aq);if(!fishingPresent(a))return summary;pruneFishing(a,t);let changed=false;const p=summary.pet;if(!p?.cl)return summary;const cl=p.cl;cl.e ||= {};cl.s ||= {};
 for(const d of Object.keys(a.fmq).sort()){const q=a.fmq[d],done=a.fmd[d] ||= {},fm=a.fm[d] ||= {};for(const dev of Object.keys(q).sort()){const want=num(q[dev]),before=num(done[dev]);if(want<=before)continue;const award=Math.min(want-before,Math.max(0,fishingCfg().marketMax-total(fm)));done[dev]=want;if(award){fm[dev]=num(fm[dev])+award;const k='fm:'+dev;cl.e[k]=num(cl.e[k])+award}changed=true}}
 if(changed){p.coin=Math.max(0,Math.round(num(cl.b)+total(cl.e)-total(cl.s))+Math.floor(total(cl.ag)/1000));p.u=Math.max(num(p.u),t);a.u=Math.max(a.u,t);summary.aq=a}return summary
}
function recordFishingCatches(a,dev,catches,w,rod,t){let caught=0,legend=0,myth={};for(const x of catches){const f=FISH[x.f];if(f?.cat!=='wild')continue;caught++;if(f.r===3)legend++;a.fb[x.f]=max(a.fb[x.f],x.z);mythPityCatch(a,dev,f.r);if(f.r===3){a.fp=0;a.fpt=Math.max(t,num(a.fpt)+1)}else a.fp=Math.min(LEGACY_FISH_PITY,num(a.fp)+1);if(f.r===4){const at=Number.isSafeInteger(x.caughtAt)&&x.caughtAt>0&&x.caughtAt<=t?x.caughtAt:t;myth[x.f]=Math.min(myth[x.f]||Infinity,at)}}
 if(caught){a.fcn=cleanFishingCounts(a.fcn);const n=a.fcn[dev]||[0,0];a.fcn[dev]=[n[0]+caught,n[1]+legend]}if(Object.keys(myth).length)a.fstat=mergeFishingStat(a.fstat,{fw:w,fs:0,fr:rod,fmy:myth})}
function finishFishing(a,dev,catches,selected,w,rod,t=Date.now(),miss=null,recorded=false,now=t){fishData(a);if(!recorded)recordFishingCatches(a,dev,catches,w,rod,t);const d=day(t),left=remainingFish(a,d),keep=new Set([...catches.map((x,i)=>isMythFish(x?.f)?i:-1).filter(i=>i>=0),...[...new Set(selected.filter(i=>Number.isInteger(i)&&FISH[catches[i]?.f]?.cat==='wild'&&!isMythFish(catches[i]?.f)))].slice(0,left)]);let seq=0,score=0,sold=0,kept=0,tankChanged=false;const prefix='k:'+d+':'+dev+':';
 for(const k of Object.keys(a.e))if(k.startsWith(prefix))seq=Math.max(seq,num(k.slice(prefix.length)));
 let big=null;if(miss&&Object.prototype.hasOwnProperty.call(SPOT_NAMES,miss.spot)&&Number.isSafeInteger(miss.n)&&miss.n>0){const m=(a.fmiss||={})[dev]||={};m[miss.spot]=num(m[miss.spot])+miss.n}
 catches.forEach((x,i)=>{score+=num(x.score);const f=FISH[x.f];if(f?.cat!=='wild')return;const rec={f:x.f,z:x.z,zr:x.zr,r:rod};if(f.r<4)big=bigFish(big,rec);if(keep.has(i)){const k=prefix+(++seq);a.e[k]={f:x.f,t,o:1,g:0,z:x.z,zr:x.zr};kept++;if(putAvailable(a,k))tankChanged=true}else sold+=Math.round(fishingCfg().price[f.r]*(.8+.4*lengthRatio(rec)))});
 a.fstat=mergeFishingStat(a.fstat,{fw:w,fs:score,fr:rod,fz:big});marketRequest(a,d,dev,sold);pruneFishing(a,now);if(tankChanged)a.tu=Math.max(now,num(a.u)+1);a.u=Math.max(now,num(a.u)+1);a.b ||= t;fishCounts.delete(a);attachCatchJSON(a);return {kept,score,sold,day:d}}
function settleFishingCheckpoint(a,dev,id,selected,t=Date.now(),now=t){fishData(a);const cp=pendingFishing(a,dev);if(!cp||cp.i!==id)return null;const catches=checkpointCatches(cp),r=finishFishing(a,dev,catches,cp.sellAll?[]:selected,cp.w,cp.rod,t,{spot:cp.spot,n:cp.miss},true,now);a.fcp[dev]={i:cp.i,t:cp.t,at:Math.max(cp.at,now),n:cp.n,done:1};return {...r,catches}}


function fits(slot,id){return DECOS[id]&&'SML'.indexOf(DECOS[id].size)<='SML'.indexOf(AQ_CFG.slots[slot])}
function merge(a,b){
 const ft=mergeTide(a?.ft,b?.ft);
 const withTide=x=>{const m=normalize(x);if(ft)m.ft=ft;return m};
 if(!a||!a.b&&!Object.keys(a.e||{}).length)return withTide(b);if(!b||!b.b&&!Object.keys(b.e||{}).length)return withTide(a);a=normalize(a);b=normalize(b);
 const choose=(field,stamp)=>{const at=a.b?a[stamp]:0,bt=b.b?b[stamp]:0;if(at!==bt)return at>bt?a[field]:b[field];return JSON.stringify(a[field])>=JSON.stringify(b[field])?a[field]:b[field]};
 const m=empty(Math.min(...[a.b,b.b].filter(Boolean),Infinity));if(!Number.isFinite(m.b))m.b=0;
 m.u=max(a.u,b.u);m.tu=max(a.tu,b.tu);m.du=max(a.du,b.du);m.cap=max(a.cap,b.cap);m.cl=max(a.cl,b.cl);m.lk=max(a.lk,b.lk);
 for(const k of keys(a.e,b.e)){const x=a.e[k],y=b.e[k];if(!x||!y){m.e[k]=copy(x||y);continue}const old=x.t!==y.t?(x.t<y.t?x:y):(x.f<=y.f?x:y);m.e[k]={f:old.f,t:old.t,o:max(x.o,y.o),g:max(x.g,y.g),...(old.z!=null?{z:old.z,zr:old.zr??old.z}:x.z!=null?{z:x.z,zr:x.zr??x.z}:y.z!=null?{z:y.z,zr:y.zr??y.z}:{})}}
 m.fd=maxMap(a.fd,b.fd);m.fdx=unionDays(a.fdx,b.fdx);m.vr=nested(a.vr,b.vr);m.vd=maxMap(a.vd,b.vd);m.gd=copy(a.gd.u>b.gd.u?a.gd:b.gd.u>a.gd.u?b.gd:a.gd.k>=b.gd.k?a.gd:b.gd);mergeCorrections(a,b,m);m.ok2=maxMap(a.ok2,b.ok2);
 for(const w of keys(a.wq,b.wq))if(!m.e['w:'+w])m.wq[w]=Math.min(...[num(a.wq[w]),num(b.wq[w])].filter(Boolean));mergeGrowth(a,b,m);
 m.fo={b:max(a.fo.b,b.fo.b),e:maxMap(rewardEntries(a),rewardEntries(b)),s:maxMap(spendEntries(a),spendEntries(b))};
 mergeFishing(a,b,m);m.tk=choose('tk','tu');m.dc={own:maxMap(a.dc.own,b.dc.own),s:choose('dc','du').s};const aj=mergeDecoAdjust(a.dc.aj,b.dc.aj,m.dc.own);if(Object.keys(aj).length)m.dc.aj=aj;if(a.sk||b.sk)m.sk=mergeSkin(a.sk,b.sk);
 roomMerge(a,b,m);return withTide(m);
}
const total=o=>Object.values(obj(o)).reduce((s,v)=>s+num(v),0);
const food=a=>Math.max(0,num(a.fo.b)+total(rewardEntries(a))+Object.values(a.ce).reduce((s,d)=>s+correctionCount(d),0)-total(spendEntries(a)));
const fishCounts=new WeakMap();const count=(a,id)=>{let m=fishCounts.get(a);if(!m){m={};for(const x of Object.values(a.e))if(x.o)m[x.f]=(m[x.f]||0)+1;fishCounts.set(a,m)}return m[id]||0};
const pending=a=>Object.keys(a.e).filter(k=>!a.e[k].o).sort((x,y)=>a.e[x].t-a.e[y].t||x.localeCompare(y));
const collected=a=>BASE_ROW.filter(x=>count(a,x[0])>0).length;
const wildCollected=a=>WILD_ROW.filter(x=>x[2]<4&&num(a?.fb?.[x[0]])>0).length;
const mythCollected=a=>WILD_ROW.filter(x=>x[2]===4&&num(a?.fb?.[x[0]])>0).length;
const stage=g=>g>=AQ_CFG.large?2:g>=AQ_CFG.adult?1:0,stageName=g=>['幼魚','成魚','大魚'][stage(g)];
function growthText(a,k){const f=a.e[k],g=num(f?.g),s=stage(g),next=s===0?AQ_CFG.adult:AQ_CFG.large;return '累計餵食 '+g+' 天・'+(s===2?'已長成大魚':'離'+(s===0?'成魚':'大魚')+'還差 '+Math.max(0,next-g)+' 天')+(tankKeys(a).includes(k)?'':'（魚的家不成長）')}
// Read-only achievements: decode both compact and expanded fish records; unopened fish do not count.
function achievementProgress(a){
 const found={},opened=new Set();let growth=0;
 for(const [k,v] of Object.entries(obj(a?.e))){const x=decodeCatch(k,v);if(!x?.o||!FISH[x.f])continue;opened.add(k);found[x.f]=(found[x.f]||0)+1;growth=Math.max(growth,stage(x.g)+1)}
 const rooms=tankCount(a),housed=new Set();for(const r of tankList(a||{}))for(const k of arr(r?.tk))if(opened.has(k))housed.add(k);
 const cap=AQ_CFG.capacity.includes(+a?.cap)?+a.cap:AQ_CFG.capacity[0],tank=Math.min(cap,new Set(arr(a?.tk).filter(k=>opened.has(k))).size);
 const fcn=Object.values(cleanFishingCounts(a?.fcn));return {rooms,housed:housed.size,tank,cap,growth,shiny:Math.max(0,...Object.values(found)),dex:BASE_ROW.filter(([id,,r])=>r!==4&&found[id]).length,secret:BASE_ROW.filter(([id,,r])=>r===4&&found[id]).length,fishTotal:fcn.reduce((n,x)=>n+x[0],0),fishLegend:fcn.reduce((n,x)=>n+x[1],0),fishDex:WILD_ROW.filter(([id,,r])=>r<4&&num(a?.fb?.[id])>0).length,fishMyth:mythCollected(a)}
}

// Guardian configuration and immutable catch-time probability adjustment.
const GUARDS=Object.fromEntries(Object.entries(AQ_CFG.guard.skills).flatMap(([id,s])=>s.fish.map(f=>[f,{id,...s}])));
function guardOf(a,key=a?.gd?.k){const e=a?.e?.[key];if(!e?.o||!FISH[e.f])return null;const f=FISH[e.f],s=GUARDS[e.f]||(f.cat==='wild'?{id:'fish-'+f.r,type:'fish',fishType:['bite','green','odds','water'][Math.min(3,f.r)],name:['眼明手快','穩穩收線','大魚雷達','守護之水'][Math.min(3,f.r)]}:null);if(!s)return null;const factor=AQ_CFG.guard.stage[stage(e.g)]*(count(a,e.f)>=AQ_CFG.shiny?AQ_CFG.guard.shiny:1);return {...s,key,fish:e.f,g:e.g,factor}}
const guardRate=g=>Math.min(AQ_CFG.guard.chanceCap,(g?.n||0)*(g?.factor||1));
const guardAmount=g=>Math.round((g?.n||0)*(g?.factor||1));
const pct=n=>Number((100*n).toFixed(1))+'%';
function rarityWeights(guarantee=false,g=null){let w=AQ_CFG.rarity.slice();if(guarantee){w[0]=0;const sum=w[1]+w[2]+w[3];w=w.map(n=>n/sum);if(g?.type==='weekly'){const top=w[2]+w[3],target=Math.min(AQ_CFG.guard.chanceCap,top*(1+(g.n-1)*g.factor));w[1]=1-target;w[2]=target*w[2]/top;w[3]=target*w[3]/top}}else if(g?.type==='daily'){const reduction=Math.min(w[0],guardRate(g)),r=1-w[0];w=[w[0]-reduction,...w.slice(1).map(n=>n+reduction*n/r)]}return w}
function guardText(g){if(!g)return '尚未設定';if(g.type==='fish'){const skill=root.FISH251?.guardInfo?.(FISH[g.fish]?.r,g.factor);return skill?skill.text+'（只在釣魚時發動）':'這條魚的技能只在釣魚時發動'}const n=guardAmount(g),rate=pct(guardRate(g));return {water:'一次答對有 '+rate+' 機會多 1 滴水',xp:'寵物經驗 +'+rate,morning:'早自修飼料 +'+n,fert:'每日首次 10 題對 8 題：肥料 +'+n,coin:'一次答對金幣 +'+pct(Math.min(AQ_CFG.guard.coinCap,g.n*g.factor)),harvest:'每日首次收成：肥料 +'+n,daily:'每日撈魚普通機率 '+pct(rarityWeights(false,g)[0]),perfect:'10 題一次全對：金幣 +'+n,joy:'早自修寵物開心度 +'+n,challenge:'挑戰單元飼料 +'+n,weekly:'五科魚史詩以上 '+pct(rarityWeights(true,g)[2]+rarityWeights(true,g)[3])}[g.type]||''}
function setGuardData(a,k,t){if(k&&!a.e[k]?.o)return false;a.gd={k:k||'',u:Math.max(num(t),num(a.gd?.u)+1)};return true}
function coinGuardRate(g,whale){return g?.type==='coin'?Math.max(0,Math.min(AQ_CFG.guard.coinCap-(whale||0),g.n*g.factor)):0}
function fullRound(R){return !!(R&&!R.part&&!R.rushed&&!R.aqRushed&&Array.isArray(R.res)&&R.res.length&&Array.from(R.res).every(x=>['ok','ok2','no'].includes(x)))}
const earnedFirst=R=>Object.values(R?.aqRew||{}).filter(x=>x==='ok').length;

function add(a,seat,key,t=Date.now(),specific,g=guardOf(a)){
 if(a.e[key])return false;
 let p=0;const last=Object.entries(a.e).filter(([k,e])=>!k.startsWith('h:')&&!k.startsWith('test:')&&FISH[e.f]?.cat!=='wild').sort((x,y)=>y[1].t-x[1].t||y[0].localeCompare(x[0]));
 for(const [,e] of last){if(FISH[e.f].r===3)break;p++}
 a.e[key]={f:specific||draw(seat,key,p,key.startsWith('w:'),g),t,o:0,g:0};return true;
}
function reconcileDay(a,seat,d,t=Date.now(),g=guardOf(a)){const n=trigger(seat,d);return !!(n&&total(a.vr[d])>=n&&add(a,seat,'d:'+d,t,null,g))}
function hidden(a,seat,id,t){return add(a,seat,'h:'+id,t,id)}
function valid(R,k){return k!=='wb'&&R&&!R.part&&!R.rushed&&Array.isArray(R.res)&&R.res.length>=AQ_CFG.minQuestions&&Array.from(R.res).every(x=>['ok','ok2','no'].includes(x))}
function record(a,seat,device,R,k,t,g=guardOf(a)){if(!valid(R,k))return false;const d=day(t);a.vd[d]=1;a.vr[d] ||= {};a.vr[d][device]=num(a.vr[d][device])+1;reconcileDay(a,seat,d,t,g);
 if(R.res.length===AQ_CFG.perfectQuestions&&R.res.every(x=>x==='ok'))hidden(a,seat,'perfect-king',t);return true}
function morning(a,seat,amd,t,allowGuard=true){const d=day(t),key='am:'+d,g=allowGuard?guardOf(a):null;a.fo.e[key]=AQ_CFG.foodAM+(g?.type==='morning'?guardAmount(g):0);
 const scheduled=typeof amScheduled==='function'?amScheduled:null;
 let n=0;for(let i=0;i<28&&n<AQ_CFG.sunriseDays;i++){
   const x=new Date(Date.parse(d)-i*dayMS),k=x.toISOString().slice(0,10);
   if(!scheduled&&x.getUTCDay()%6===0)continue; // 獨立載入時維持原本週一至五
   if(amd[k])n++;
   else if(!scheduled||scheduled(k))break
 }
 if(n>=AQ_CFG.sunriseDays)hidden(a,seat,'sunrise-flyer',t);
}
const muddy=(a,t=Date.now())=>t-num(a.cl)>=AQ_CFG.cleanDays*dayMS;
function feed(a,t=Date.now()){
 const d=day(t),cost=feedCost(a);if(!cost||fed(a,d)||muddy(a,t)||food(a)<cost)return false;
 a.fd[d]=1;a.fo.s['feed:'+d]=cost;a.fg[d]=1;
 for(const k of tankKeys(a)){const n=unpackDays(a.gc[k]).size;if(a.gb[k]==null&&a.e[k].g>n)a.gb[k]=a.e[k].g-n;a.gc[k]=putDay(a.gc[k],d);a.e[k].g=Math.max(a.e[k].g,unpackDays(a.gc[k]).size+num(a.gb[k]))}
 return true
}
function openFish(a,key,place,start=0){const f=a.e[key];if(!f||f.o)return false;f.o=1;fishCounts.delete(a);if(place)putAvailable(a,key,start);return true}
function prune(a,t){const d=day(t),p=prevDay(d);for(const k of Object.keys(a.vr))if(k!==d&&k!==p)delete a.vr[k];for(const k of Object.keys(a.vd||{}))if(k!==d&&k!==p)delete a.vd[k];const out=compact(a,t);pruneFishing(out,t);attachCatchJSON(out);return out}
function seed(a,t){a.cap=20;a.fo.b=999999;fishCounts.delete(a);BASE_ROW.forEach(([id],i)=>{const k='test:'+id;a.e[k] ||= {f:id,t:t+i,o:1,g:i%12};if(i<20&&!a.tk.includes(k))a.tk.push(k)});a.tk=a.tk.slice(0,20);return a}
function account(){return typeof user!=='undefined'&&user&&typeof sum!=='undefined'&&sum?user:null}
let normRef=null,normAccount=null;
function me(create=true){const U=account();if(!U)return null;
 if(!sum.aq){if(!create)return null;sum.aq=empty(0);sum.aq.cl=Date.now()}
 if(sum.aq!==normRef||U!==normAccount){sum.aq=normalize(sum.aq);normRef=sum.aq;normAccount=U}
 if(typeof isTest==='function'&&isTest(U.seat)&&!sum.aq.e['test:lantern-601']){seed(sum.aq,Date.now());sum.aq.b ||= Date.now()}
 return sum.aq}
function save(a,mode){const U=account();if(!U||!a)return;const t=Date.now();a.b ||= t;a.u=Math.max(t,a.u+1);if(mode==='tank')a.tu=a.u;if(mode==='decor')a.du=a.u;prune(a,t);sum.aq=a;normRef=a;fishCounts.delete(a);if(typeof stage330!=='undefined'&&stage330)return;try{PET.checkNewAquaPet?.()}catch(e){}saveSum(true);try{if(typeof lkAqUnlockNow==='function')lkAqUnlockNow()}catch(e){}previewCache.clear()}
function changed(fn,mode){const a=me();if(!a)return false;const result=fn(a);if(result!==false){save(a,mode);return true}return false}
const isNight=()=>typeof PET!=='undefined'&&PET.night();
const reduced=()=>typeof cfgGet==='function'?(cfgGet().rm??(typeof sysRM==='function'&&sysRM())):false;

// Question benefits are captured only on rewarded answers, then settled after a completed non-rushed round.
function noteReward(res,q){if(!account()||typeof round==='undefined'||!round)return;round.aqRew ||= {};round.aqRew[cur]=res}
function captureQuestion(res,base){if(!account()||typeof round==='undefined'||!round||!['ok','ok2'].includes(res))return;const a=me(false),g=guardOf(a);if(!g)return;const q=round.qs?.[cur];if(!q)return;const key='aq:'+day()+':'+qKey(q);let n=0;
 if(g.type==='water'&&res==='ok'&&Math.random()<guardRate(g))n=1;
 if(g.type==='xp'&&base.sp)n=Math.round(base.xp*guardRate(g));
 if(g.type==='coin'&&res==='ok')n=Math.round(base.coin*coinGuardRate(g,base.whale)*1000);
 if(n){round.aqBonuses ||= {};round.aqBonuses[key]={key,g,n,sp:base.sp||''}}
}
const skillTimes=new Map();
function skillToast(g,message){if(!g||!account()||typeof document==='undefined')return;const k=user.seat+'|'+g.id,t=Date.now();if(t-(skillTimes.get(k)||0)<AQ_CFG.guard.toastGap)return;skillTimes.set(k,t);document.querySelector('.aq-skill-toast')?.remove();const d=make('div','aq-skill-toast'+(reduced()?' rm':''));d.setAttribute('role','status');d.innerHTML=(reduced()?'':img(g.fish))+'<div><b>'+esc(g.name)+'！</b><small>'+esc(message)+'</small></div>';document.body.append(d);setTimeout(()=>d.remove(),AQ_CFG.guard.toastMS)}
function settleGuard(R){if(!fullRound(R)||R.aqSettled)return;R.aqSettled=true;let changedAny=false;for(const x of Object.values(R.aqBonuses||{})){const g=x.g;if(!g)continue;let n=0;try{if(g.type==='water'){n=FARM.guardGrant('w',x.key,x.n);R.fw=(R.fw||0)+n;if(n)skillToast(g,'多 '+n+' 滴水')}else if(g.type==='xp'){n=PET.guardXP(x.sp,x.key,x.n);R.px=(R.px||0)+n;if(n)skillToast(g,'寵物經驗 +'+n)}else if(g.type==='coin'){const y=PET.guardCoin(x.key,x.n);R.pc=(R.pc||0)+y.coin;if(y.coin)skillToast(g,'多 '+y.coin+' 金幣');n=y.added?1:0}}catch(e){}if(n)changedAny=true}
 const a=me(false),g=guardOf(a);if(g&&R.res.length>=10&&earnedFirst(R)>=8&&g.type==='fert'){const n=FARM.guardGrant('f','aq:fert:'+day(),guardAmount(g));if(n){R.afert=n;changedAny=true;skillToast(g,'多 '+n+' 包肥料')}}
 if(g&&g.type==='perfect'&&R.res.length===10&&earnedFirst(R)===10&&R.res.every(v=>v==='ok')){const n=guardAmount(g),bonus=PET.guardCoin('',1000*n);if(bonus.added){R.pc=(R.pc||0)+bonus.coin;changedAny=true;skillToast(g,'金幣 +'+bonus.coin)}}
 if(changedAny)saveSum(true);
}
function harvestGuard(){const g=guardOf(me(false));if(g?.type==='harvest'){const n=FARM.guardGrant('f','aq:harvest:'+day(),guardAmount(g));if(n)skillToast(g,'多 '+n+' 包肥料')}}
function selectGuard(k){const ok=changed(a=>setGuardData(a,k,Date.now()));if(ok){status();previewCache.clear();msg(k?'守護魚設定完成':'已取消守護魚')}return ok}

function onRound(R,k){
 if(!account()||!R||R.aqRecorded)return;
 R.aqRecorded=true;
 const before=pending(me()).length;
 settleGuard(R);finishWeekly(R,fullRound(R)&&Object.keys(R.aqRew||{}).length>0);
 R.aqProgress=k==='wb'?'錯題本不算撈魚機會':R.rushed||R.aqRushed?'這一回不算撈魚機會：太快作答':!R.res||R.res.length<AQ_CFG.minQuestions?'至少要做完 5 題':!valid(R,k)?'這一回尚未完整完成':'';
 if(!R.aqProgress)changed(a=>{
  const had=a.e['d:'+day()],g=Object.keys(R.aqRew||{}).length?guardOf(a):null;
  const ok=record(a,user.seat,DEV,R,k,Date.now(),g);
  if(!had&&a.e['d:'+day()]&&g?.type==='daily')skillToast(g,'普通魚機率降低');
  return ok
 });
 R.aqNewBubbles=pending(me()).length-before
}
function onCorrect(first=true){if(!account()||sum.aq?.e?.['h:lantern-601'])return;if(first&&num(sum.first)+total(sum.aq?.ok2)<AQ_CFG.lanternTarget)return;changed(a=>{if(!first)a.ok2[DEV]=num(a.ok2[DEV])+1;if(num(sum.first)+total(a.ok2)>=AQ_CFG.lanternTarget)hidden(a,user.seat,'lantern-601',Date.now());return true})}
function onMorning(R=null){if(!account())return;changed(a=>{if(rewardEntries(a)['am:'+day()])return false;const allow=!R||(!R.rushed&&!R.aqRushed&&Object.keys(R.aqRew||{}).length>0),g=allow?guardOf(a):null;morning(a,user.seat,sum.amd||{},Date.now(),allow);if(g?.type==='morning')skillToast(g,'飼料 +'+guardAmount(g));if(g?.type==='joy'){const n=PET.guardJoy(day(),guardAmount(g));if(n)skillToast(g,'寵物開心度 +'+n)}})}
function petFoodData(a,d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||rewardEntries(a)['petax:'+d])return false;a.fo.e['petax:'+d]=3;return true}
function petFoodGrant(d){if(!account()||d!==day())return false;return changed(a=>petFoodData(a,d))}
function onCorrection(key,when){if(!account())return;changed(a=>{const d=day(),k='q'+hash(key+'|'+num(when)).toString(36),v=a.ce[d];if(correctionCount(v)>=AQ_CFG.correctionMax||correctionIds(a,d).includes(k))return false;if(typeof v==='number'){const ids=correctionIds(a,d).concat(k);a.ce[d]=Math.min(AQ_CFG.correctionMax,Math.max(v+1,ids.length));a.cx[d]=encodeReceipts(ids)}else{a.ce[d] ||= {};a.ce[d][k]=AQ_CFG.foodCorrection}})}
function weekly(w,R=null){if(!account())return;changed(a=>{if(a.e['w:'+w])return false;const g=guardOf(a);if(R&&g?.type==='weekly'){if(a.wq[w])return false;a.wq[w]=Date.now();R.aqWeekly ||= [];R.aqWeekly.push(w);return true}const ok=add(a,user.seat,'w:'+w,Date.now(),null,g);if(ok&&g?.type==='weekly')skillToast(g,'史詩以上機率提高');return ok})}
function finishWeekly(R,allow=false){if(!account())return;const a=me(false);if(!a)return;const weeks=R?R.aqWeekly||[]:Object.keys(a.wq);if(!weeks.length)return;changed(a=>{let any=false;for(const w of weeks){const t=a.wq[w];if(!t)continue;const g=allow?guardOf(a):null;const ok=add(a,user.seat,'w:'+w,t,null,g);delete a.wq[w];any=true;if(ok&&g?.type==='weekly')skillToast(g,'史詩以上機率提高')}return any})}
function challengeDone(w,slot){if(!account()||!['A','B'].includes(slot))return;changed(a=>{const x=add(a,user.seat,'c:'+w+':'+slot,Date.now());const both=a.e['c:'+w+':A']&&a.e['c:'+w+':B'];return (both&&hidden(a,user.seat,'brave-marlin',Date.now()))||x})}
function challengeRound(w,id,k,H,R=null){if(!account()||![H.a,H.b].includes(k))return;changed(a=>{const key='cr:'+w+':'+id;if(rewardEntries(a)[key])return false;const g=R&&fullRound(R)&&Object.keys(R.aqRew||{}).length?guardOf(a):null;const bonus=g?.type==='challenge'?guardAmount(g):0;a.fo.e[key]=AQ_CFG.foodChallenge+bonus;if(bonus)skillToast(g,'飼料 +'+bonus)})}
function merged(A0,B0,seat){const a=merge(A0,B0);const d=day();const p=prevDay(d);if(a.vd[p]||rand(seat+'|day|'+p)<.83)reconcileDay(a,seat,p,a.u||Date.now());reconcileDay(a,seat,d,a.u||Date.now());prune(a,Date.now());return a}
const model={cleanTide,mergeTide,tideBook,recordTide,tideRewards,visitPages,publicData,publicSummary,tankCount,tankAt,tankView,tankKeys,addTank,moveFish,feedCost,tankLabel,empty,normalize,merge,merged,draw,trigger,add,record,valid,food,count,collected,stage,feed,muddy,morning,hidden,openFish,seed,challengeDone,hash,compact,prune,fed,feedDays,correctionCount,guardOf,guardRate,guardAmount,guardText,setGuardData,rarityWeights,coinGuardRate,fullRound,earnedFirst,fishData,mythPity,mergeMythPity,missTotals,mergeMyth,pendingFishing,checkpointFishing,checkpointCatches,settleFishingCheckpoint,stock,remainingFish,marketTotal,marketSettle,finishFishing,mergeFishingStat,bigFish,wildCollected,pruneFishing,achievementProgress,skinData,skinID,mergeSkin,selectSkinData,petFoodData,decoValues,cleanDecoAdjust,mergeDecoAdjust,setDecoAdjust,decoGeometry};
if(typeof module==='object'&&module.exports)module.exports={AQ_CFG,FISH,DECOS,SKINS,model};
if(typeof document==='undefined')return;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name)=>'<img class="aq-icon" src="'+I+name+'.webp" alt="">';
const fishPath=id=>seasonFish(id)?'img/fish/xmas-fish-'+id.slice(7)+'.webp':FISH[id]?.cat==='wild'?'img/fish/wild-'+id+'.webp':A+'fish-'+id+'.webp';
const img=(id,cls='')=>'<img class="'+cls+'" src="'+fishPath(id)+'" alt="">';
const btn=(label,fn,cls='')=>{const b=document.createElement('button');b.type='button';b.className='aq-btn '+cls;b.innerHTML=label;b.onclick=fn;return b};
const make=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const msg=t=>typeof toast==='function'?toast(t):null;
const assetNames=['tank-back','tank-floor','tank-front','caustic',...BASE_ROW.map(x=>'fish-'+x[0]),...Object.keys(DECOS).filter(x=>!DECOS[x].limited).map(x=>'deco-'+x)];
let imageMap={},guardBadge=null,preload=null,anim=null,stillFish=[],raf=0,last=0,frames=0,panel=null,overlay=null,serial=0,shown=null,previewCache=new Map(),previewDeco=null;
const skinImages=new Map(),skinLoading=new Map(),skinUse=new Map();let skinClock=0;
const skinPath=(id,part)=>A+'skin-'+id+'-'+part+'.webp';
function trimSkinImages(keep){const activeID=skinID(me(false));for(const id of [...skinImages.keys()].sort((a,b)=>(skinUse.get(a)||0)-(skinUse.get(b)||0))){if(skinImages.size<=3)break;if(id!==activeID&&id!==keep){skinImages.delete(id);skinUse.delete(id);for(const k of layers.keys())if(k.startsWith(id+'|'))layers.delete(k)}}}
function loadSkin(id){if(id==='default')return Promise.resolve(true);if(!validSkin(id))return Promise.resolve(false);skinUse.set(id,++skinClock);if(skinImages.has(id))return Promise.resolve(true);if(skinLoading.has(id))return skinLoading.get(id);const job=Promise.all(['back','floor','front'].map(part=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=skinPath(id,part)}))).then(images=>{skinImages.set(id,images);trimSkinImages(id);return true}).catch(()=>false).finally(()=>skinLoading.delete(id));skinLoading.set(id,job);return job}
const wildLoads=new Map();function loadWild(a){return Promise.all([...new Set((a?.tk||[]).map(k=>a.e[k]?.f).filter(id=>FISH[id]?.cat==='wild'))].map(id=>{const key='fish-'+id;if(imageMap[key])return Promise.resolve();if(!wildLoads.has(key))wildLoads.set(key,new Promise(ok=>{const im=new Image();im.onload=()=>{imageMap[key]=im;ok()};im.onerror=()=>{wildLoads.delete(key);ok()};im.src=fishPath(id)}));return wildLoads.get(key)}))}
// Home only needs the displayed fish and decorations. Share pending loads with the full tank.
const loading332=new Map();
function image332(id){
 if(id==='guard'?guardBadge:imageMap[id])return Promise.resolve();
 if(!loading332.has(id)){
  const job=new Promise(ok=>{
   const im=new Image();
   im.onload=()=>{
    if(id==='guard')guardBadge=im;else imageMap[id]=im;
    if(id.startsWith('tank-'))layers.clear();
    previewCache.clear();ok()
   };
   im.onerror=()=>ok();
   im.src=id==='deco-nyreef'?'img/ny27/reef.webp':id==='guard'?I+'aq-guard.webp':A+id+'.webp'
  }).finally(()=>loading332.delete(id));
  loading332.set(id,job)
 }
 return loading332.get(id)
}
function loadImages(a=me(false),mini=false){
 let base;
 if(mini){
  const ids=new Set(['tank-back','tank-floor','tank-front','caustic']);
  for(const k of a.tk){
   const f=a.e[k]?.f;
   if(f&&FISH[f]&&FISH[f].cat!=='wild')ids.add('fish-'+f);
   if(a.gd?.k===k)ids.add('guard')
  }
  for(const id of a.dc.s)if(DECOS[id])ids.add('deco-'+id);
  base=Promise.all([...ids].map(image332))
 }else{
  if(!preload)preload=Promise.all([...assetNames,'guard'].map(image332)).then(()=>{
   if(assetNames.some(id=>!imageMap[id]))preload=null
  }).catch(e=>{preload=null;throw e});
  // 限定布置只為持有者準備，不讓全班每次打開水族箱都抓活動圖。
  base=Promise.all([preload,...Object.keys(DECOS).filter(id=>DECOS[id].limited&&a?.dc?.own?.[id]).map(id=>image332('deco-'+id))])
 }
 return Promise.all([base,loadWild(a),loadSkin(skinID(a))])
}
let homeObserver332=null;
function stopPreview332(){homeObserver332?.disconnect();homeObserver332=null}
function homePicture332(a,c){
 stopPreview332();
 if(!window.IntersectionObserver){staticPicture(a,c,true);return}
 const owner=account();
 const observer=new IntersectionObserver(entries=>{
  if(observer!==homeObserver332||!entries[entries.length-1].isIntersecting)return;
  stopPreview332();
  if(c.isConnected&&owner===account())staticPicture(a,c,true)
 },{rootMargin:'240px 0px'});
 homeObserver332=observer;observer.observe(c)
}
function stop(){anim?.observer?.disconnect();if(raf)cancelAnimationFrame(raf);raf=0;anim=null;last=0;serial++}
function closeModal(){if(overlay){overlay.remove();overlay=null}shown=null}
function leave(){stopPreview332();stop();sand332=null;closeModal();currentTank=0;tankOwner=null;panel=null;previewDeco=null}
function active(){return account()&&typeof view!=='undefined'&&view==='aqua'&&document.getElementById('home')?.classList.contains('on')&&!document.hidden&&panel?.isConnected}
function canvasSize(c){const w=Math.max(1,c.clientWidth||320),lite=typeof liteOn==='function'&&liteOn(),ratio=Math.min(AQ_CFG.maxDPR,root.devicePixelRatio||1,lite?1:2),limit=lite?720:1280;c.width=Math.min(limit,Math.round(w*ratio));c.height=Math.round(c.width*9/16)}
// Sample the 12-strip tail wave once into a short sprite sequence, then draw each fish in one operation.
const spriteCache=new Map(),POSES=12,SPR=176,PAD=7;
// Keep the 601 marking readable after the ordinary horizontal body mirror.
// A one-time in-memory alternate seed counter-mirrors only the marked body patch;
// no new files, pixel reads, or per-frame compositing in the aquarium.
let lanternReverseSeed=null,lanternReverseImage=null;
function orientedFish(id,dir=1){const im=imageMap['fish-'+id];if(id!=='lantern-601'||dir>=0||!im)return im;if(lanternReverseSeed&&lanternReverseImage===im)return lanternReverseSeed;
 const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
 const x=Math.round(im.width*84/256),y=Math.round(im.height*92/256),w=Math.round(im.width*104/256),h=Math.round(im.height*70/256),patch=document.createElement('canvas');patch.width=w;patch.height=h;const q=patch.getContext('2d');q.translate(w,0);q.scale(-1,1);q.drawImage(im,x,y,w,h,0,0,w,h);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-in';for(const horizontal of [true,false]){const gradient=q.createLinearGradient(0,0,horizontal?w:0,horizontal?0:h);gradient.addColorStop(0,'rgba(0,0,0,0)');gradient.addColorStop(.065,'#000');gradient.addColorStop(.935,'#000');gradient.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gradient;q.fillRect(0,0,w,h)}g.drawImage(patch,x,y);lanternReverseImage=im;return lanternReverseSeed=c}
function sprite(id,shiny,dir=1){const key=id+'|'+Number(shiny)+(id==='lantern-601'&&dir<0?'|left':'');if(spriteCache.has(key))return spriteCache.get(key);const im=orientedFish(id,dir),special=id==='seahorse'||id==='manta',n=special?1:POSES,frames=[];for(let p=0;p<n;p++){const c=document.createElement('canvas');c.width=c.height=SPR+2*PAD;const ctx=c.getContext('2d');if(shiny&&'filter' in ctx)ctx.filter='hue-rotate(38deg) saturate(1.25)';if(special)ctx.drawImage(im,PAD,PAD,SPR,SPR);else for(let j=0;j<AQ_CFG.segments;j++){const sw=im.width/AQ_CFG.segments,dw=SPR/AQ_CFG.segments,dy=Math.sin(p*Math.PI*2/POSES+j*.65)*(1-j/(AQ_CFG.segments-1))*SPR*.035;ctx.drawImage(im,j*sw,0,Math.min(sw+.18,im.width-j*sw),im.height,PAD+j*dw,PAD+dy,dw+.5,SPR)}if(shiny&&!('filter' in ctx)){ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(62,191,232,.29)';ctx.fillRect(0,0,c.width,c.height);ctx.globalCompositeOperation='source-over'}frames.push(c)}spriteCache.set(key,frames);if(spriteCache.size>32)spriteCache.delete(spriteCache.keys().next().value);return frames}
function warmSprites(a){for(const k of a.tk){const f=a.e[k];if(f&&imageMap['fish-'+f.f]){const shiny=count(a,f.f)>=AQ_CFG.shiny;sprite(f.f,shiny);if(f.f==='lantern-601')sprite(f.f,shiny,-1)}}}
const FISH_WIDTH={"angel":0.6914,"brave-marlin":0.8594,"butterfly":0.8438,"clown":0.8516,"cory":0.8516,"crystal-dragon":0.9219,"discus":0.8516,"gourami":0.8516,"guppy":0.8516,"lantern-601":0.8516,"lantern":0.8398,"lionfish":0.8516,"manta":0.8516,"medaka":0.8477,"moray":0.8516,"neon":0.8516,"perfect-king":0.8477,"puffer":0.8477,"ryukin":0.8516,"salmon":0.8516,"seahorse":0.4766,"sunrise-flyer":0.8516,"tw-betta":0.8594,"zebra":0.8516};
function fishSize(a,f,x,cssWidth=0){const s=FISH[f.f].size*AQ_CFG.stages[stage(f.g)]*(count(a,f.f)>=AQ_CFG.stars?AQ_CFG.starScale:1)*(.6+.4*x.z);const floor=cssWidth>0?24*1280/cssWidth/(FISH_WIDTH[f.f]||.75):0;return Math.max(205*s,floor)}
// Individual fish use seeded routes, not row/column lanes. Motion lives only in the renderer.
function swimRand(x){x.rng=(Math.imul(x.rng,1664525)+1013904223)>>>0;return x.rng/4294967296}
function swimBetween(x,lo,hi){return lo+(hi-lo)*swimRand(x)}
function swimmers(a){const out=[];for(const k of a.tk.slice(0,20)){const f=a.e[k],id=f?.f,size=FISH[id]?.size||.65,rng=hash(k+'|swim'),x={k,rng};x.z=swimRand(x);x.dir=swimRand(x)<.5?-1:1;x.turn=1;x.phase=swimRand(x)*Math.PI*2;x.vel=swimBetween(x,.023,.052)*(size>=.9?.83:size<=.45?1.12:1)*(id==='seahorse'?.67:1);x.loY=id==='cory'?.60:id==='seahorse'?.24:.15;x.hiY=id==='cory'?.77:id==='seahorse'?.72:.73;
  // Pick a loose initial distribution with minimum separation, without rows or columns.
  let best=null;for(let i=0;i<18;i++){const px=swimBetween(x,.14,.86),py=swimBetween(x,x.loY,x.hiY),dist=out.length?Math.min(...out.map(q=>Math.hypot((px-q.x)*1.15,py-q.y))):1;if(!best||dist>best.dist)best={px,py,dist};if(dist>.105)break}
  x.x=best.px;x.y=best.py;x.goalY=swimBetween(x,x.loY,x.hiY);x.route=swimBetween(x,4.5,11);x.turnTimer=swimBetween(x,5.5,19);x.glide=swimBetween(x,.55,1.25);x.wobble=swimBetween(x,.015,.044);out.push(x)}return out}
function swimStep(x,dt,slow,edge,lo,hi,t){
 const d=dt*slow;x.route-=d;x.turnTimer-=d;
 if(x.route<=0){x.goalY=swimBetween(x,x.loY,x.hiY);x.route=swimBetween(x,4.5,11)}
 const outside=x.x<=edge+1e-6&&x.dir<0||x.x>=1-edge-1e-6&&x.dir>0,roam=x.turnTimer<=0&&x.x>edge+.04&&x.x<1-edge-.04;
 if(!x.switching&&x.turn>=1&&(outside||roam)){x.switching=true;x.turnTimer=swimBetween(x,7,20)}
 if(x.switching){x.turn-=dt*3;if(x.turn<=0){x.dir*=-1;x.turn=.01;x.switching=false}}
 else{x.turn=Math.min(1,x.turn+dt*3);const speed=.75+.25*Math.sin(t*.0008*x.glide+x.phase)+.15*Math.sin(t*.0019+x.phase*2);x.x+=x.dir*x.vel*d*(.7+.3*x.z)*speed}
 x.x=Math.max(edge,Math.min(1-edge,x.x));
 const goal=Math.max(lo,Math.min(hi,x.goalY+Math.sin(t*.00065*x.glide+x.phase)*x.wobble));x.y+=(goal-x.y)*Math.min(1,d*.7);x.y=Math.max(lo,Math.min(hi,x.y));
}
function decoGeometry(a,i,offset=0){
 const id=a.dc.s[i];if(!DECOS[id])return null;
 const [x,y]=POS[i],s0=({S:122,M:190,L:260})[DECOS[id].size]*(i<4?.82:1),v=a.dc.aj?.[id]?.v||decoDefault();
 const s=s0*v[2],ang=v[3]*Math.PI/180,modified=v[0]!==0||v[1]!==0||v[2]!==1||v[3]!==0||v[4]!==0;
 let cx=x*baseW,cy=y*baseH-s0*(478/512-.5);
 if(modified){const r=s*(Math.abs(Math.cos(ang))+Math.abs(Math.sin(ang)))/2;cx=Math.max(r,Math.min(baseW-r,cx+v[0]*baseW/100));cy=Math.max(r,Math.min(baseH-r,cy+v[1]*baseH/100))}
 return {cx:cx+offset,cy,s,s0,ang,flip:v[4]?-1:1,modified}
}
function placeDec(c,a,i,offset){
 const id=a.dc.s[i],im=imageMap['deco-'+id],g=decoGeometry(a,i,offset);if(!im||!g)return;
 if(!g.modified){c.drawImage(im,g.cx-g.s/2,g.cy-g.s/2,g.s,g.s);return}
 c.save();c.translate(g.cx,g.cy);c.rotate(g.ang);c.scale(g.flip,1);c.drawImage(im,-g.s/2,-g.s/2,g.s,g.s);c.restore()
}
function drawFish(c,a,x,t,offset,still){
 const f=a.e[x.k];if(!f)return;const im=orientedFish(f.f,x.dir);if(!im)return;const dim=fishSize(a,f,x,c.canvas.clientWidth),px=x.x*baseW+offset,py=x.y*baseH;
 c.save();c.translate(px,py);c.scale(x.dir*x.turn,1);c.globalAlpha=.78+.22*x.z;
 const shiny=count(a,f.f)>=AQ_CFG.shiny;
 const bob=still?0:Math.sin(t*2+x.phase)*3;
 if(still&&!shiny)c.drawImage(im,-dim/2,-dim/2,dim,dim);
 else{const frames=sprite(f.f,shiny,x.dir),k=frames.length===1||still?0:Math.floor(((t*6+x.phase)%(2*Math.PI))/(2*Math.PI)*frames.length),s=dim*(SPR+2*PAD)/SPR,h=f.f==='manta'&&!still?s*(.93+.07*Math.sin(t*2+x.phase)):s;c.drawImage(frames[k],-s/2,-h/2+bob,s,h)}
if(shiny&&!still){c.globalAlpha=.65+.3*Math.sin(t*3+x.phase);c.fillStyle='#fff8c2';c.beginPath();c.arc(dim*.20,-dim*.08,2.5,0,Math.PI*2);c.fill()}c.restore();
 if(a.gd?.k===x.k&&guardBadge){const width=c.canvas.clientWidth||480,s=Math.max(30,18*1280/width);c.drawImage(guardBadge,px-s/2,Math.max(18,py-dim*.50-s*.62),s,s)}
}
const layers=new Map();function layerCache(c,a){const id=skinID(a),skin=skinImages.get(id),w=c.canvas.width,h=c.canvas.height,key=(skin?id:'default')+'|'+w+'x'+h;if(layers.has(key))return layers.get(key);const mk=()=>{const can=document.createElement('canvas');can.width=w;can.height=h;return can},back=mk(),front=mk(),bc=back.getContext('2d'),fc=front.getContext('2d');if(skin){bc.drawImage(skin[0],0,0,w,h);bc.drawImage(skin[1],0,0,w,h);fc.drawImage(skin[2],0,0,w,h)}else{if(imageMap['tank-back'])bc.drawImage(imageMap['tank-back'],-30*w/baseW,0,w+60*w/baseW,h);if(imageMap['tank-floor'])bc.drawImage(imageMap['tank-floor'],0,0,w,h);if(imageMap['tank-front'])fc.drawImage(imageMap['tank-front'],0,0,w,h);fc.fillStyle='#b9874d';fc.fillRect(0,h*711/720,w,h*9/720+1)}const o={back,front};layers.set(key,o);if(layers.size>6)layers.delete(layers.keys().next().value);return o}
// Tile the original texture once at native resolution, then scroll a cropped source rectangle.
let sand332;
function sandLight332(c,t,still){
 if(!imageMap.caustic)return;
 const tile=400,top=baseH*.66,h=baseH-top,scale=imageMap.caustic.naturalWidth/tile;
 if(still){
  // A static preview needs a single paint, not a long-lived scroll buffer.
  const pat=c.createPattern(imageMap.caustic,'repeat');if(!pat)return;
  c.save();c.beginPath();c.rect(0,top,baseW,h);c.clip();c.globalAlpha=.075;
  c.scale(1/scale,1/scale);c.fillStyle=pat;c.fillRect(-512,-512,baseW*scale+1024,baseH*scale+1024);c.restore();return
 }
 if(!sand332){
  const buf=document.createElement('canvas');
  buf.width=Math.ceil((baseW+tile)*scale)+2;buf.height=Math.ceil((h+tile)*scale)+2;
  const ctx=buf.getContext('2d');if(!ctx)return;
  const pat=ctx.createPattern(imageMap.caustic,'repeat');if(!pat)return;
  ctx.translate(1,1);ctx.fillStyle=pat;ctx.fillRect(-1,-1,buf.width,buf.height);sand332=buf
 }
 const x=t*5,y=t*2;
 const wrap=v=>((v%tile)+tile)%tile;
 c.save();c.globalAlpha=.075;
 c.drawImage(sand332,1+wrap(-x)*scale,1+wrap(top-y)*scale,baseW*scale,h*scale,0,top,baseW,h);
 c.restore()
}
function drawScene(c,a,fish,t,par=0,still=false){
 c.save();c.setTransform(c.canvas.width/baseW,0,0,c.canvas.height/baseH,0,0);
 const skin=skinImages.has(skinID(a));if(skin)par=0;const layer=layerCache(c,a);if(Math.abs(par)<.025||!imageMap['tank-back']||!imageMap['tank-floor'])c.drawImage(layer.back,0,0,baseW,baseH);else{c.drawImage(imageMap['tank-back'],-30+par*25,0,baseW+60,baseH);c.drawImage(imageMap['tank-floor'],0,0,baseW,baseH)}
 try{root.XMAS_THEME?.aqua(c,baseW,baseH)}catch(_){}
 sandLight332(c,t,still);
 if(skin&&!still){const fx=SKINS[skinID(a)].fx;c.save();c.globalAlpha=.18;c.fillStyle=fx==='gold'?'#ffdf91':fx==='crystal'?'#e6c3ff':'#e6fcff';c.strokeStyle=c.fillStyle;c.lineWidth=2;for(let j=0;j<9;j++){const x=90+(j*157)%1090+Math.sin(t*.4+j)*16,y=85+((j*97-t*(fx==='bubble'?19:7)+72000)%460);const pulse=.5+.5*Math.sin(t*1.4+j);c.globalAlpha=.07+pulse*.19;c.beginPath();c.arc(x,y,fx==='bubble'?4+j%3:1+pulse*2.8,0,Math.PI*2);if(fx==='bubble')c.stroke();else c.fill();if(fx==='star'&&j%3===0){c.fillRect(x-7*pulse,y-1,14*pulse,2);c.fillRect(x-1,y-7*pulse,2,14*pulse)}}c.restore()}
 for(let i=0;i<4;i++)placeDec(c,a,i,par*64);
 const due=!a.fd[day()],night=isNight(),slow=(night?.22:due?.55:1);
 const sorted=fish.slice().sort((a,b)=>a.z-b.z);
 for(const x of sorted)drawFish(c,a,x,t*slow,par*90,still);
 for(let i=4;i<8;i++)placeDec(c,a,i,par*64);
 if(a.dc.s.includes('bubbler')&&!still){const i=a.dc.s.indexOf('bubbler'),g=decoGeometry(a,i,par*64),dy=(g.s0*(478/512-.5)-70)*g.s/g.s0,bx=g.cx-Math.sin(g.ang)*dy,by=g.cy+Math.cos(g.ang)*dy;c.save();c.strokeStyle='rgba(225,250,255,.55)';for(let j=0;j<6;j++){let y=by-((t*23+j*45)%270);c.beginPath();c.arc(bx+Math.sin(t+j)*7,y,4+j%3,0,Math.PI*2);c.stroke()}c.restore()}
 if(muddy(a)){c.fillStyle='rgba(105,120,75,.24)';c.fillRect(0,0,baseW,baseH)}
 if(night){c.fillStyle='rgba(10,25,70,.42)';c.fillRect(0,0,baseW,baseH)}
 c.drawImage(layer.front,0,0,baseW,baseH);
 c.restore()
}
function animate(c,a,fish){
 stop();stillFish=fish;warmSprites(a);drawScene(c.getContext('2d'),a,fish,0,0,true);if(reduced())return;anim={c,a,fish,par:0,target:0,drag:false,prev:performance.now()};const M=anim;
 function tick(t){if(anim!==M)return;if(!active()||M.out){raf=0;return}if(reduced()){drawScene(c.getContext('2d'),M.a,fish,0,0,true);raf=0;return}raf=requestAnimationFrame(tick);if(t-last<1000/AQ_CFG.maxFPS)return;const raw=(t-M.prev)/1000,dt=Math.min(.18,raw);M.prev=t;last=t;frames++;M.slow=raw>.08?(M.slow||0)+1:Math.max(0,(M.slow||0)-1);if(M.slow>=8&&c.width>540){M.slow=0;c.width=Math.max(480,Math.floor(c.width*.78));c.height=Math.round(c.width*9/16)}
 const latest=currentTank?a:sum.aq||a;M.a=latest;const slow=isNight()?.22:latest.fd[day()]?1:.55;
 if(!reduced())for(const x of fish){const f=latest.e[x.k]||a.e[x.k];if(!f)continue;const dim=fishSize(latest,f,x,c.clientWidth),edge=Math.min(.31,Math.max(.105,dim/baseW/2+.035)),lo=Math.max(.12,dim/baseH*.30+.045),hi=Math.max(lo+.08,Math.min(.79,1-dim/baseH*.32-.09));swimStep(x,dt,slow,edge,lo,hi,t)}
 M.par+=(M.target-M.par)*.1;
 // No animated resampling when reduced motion is selected.
 drawScene(c.getContext('2d'),latest,fish,t/1000,M.par,reduced())
 }
 if(window.IntersectionObserver){
  M.observer=new IntersectionObserver(entries=>{
   if(anim!==M)return;
   M.out=!entries[entries.length-1].isIntersecting;
   if(M.out){cancelAnimationFrame(raf);raf=0}
   else if(!raf&&active()){M.prev=performance.now();last=0;raf=requestAnimationFrame(tick)}
  });
  M.observer.observe(c)
 }else raf=requestAnimationFrame(tick)
}
function staticPicture(a,c,mini=false){const id=JSON.stringify([account()?.seat,a.tk.map(k=>[a.e[k]?.f,a.e[k]?.g,count(a,a.e[k]?.f)]),a.dc.s,a.dc.aj,skinID(a),a.fd[day()],muddy(a),isNight(),a.gd?.k]);const m=previewCache.get(id);if(m){c.getContext('2d').drawImage(m,0,0,c.width,c.height);return}loadImages(a,mini).then(()=>{if(!c.isConnected)return;const tmp=document.createElement('canvas');tmp.width=480;tmp.height=270;drawScene(tmp.getContext('2d'),a,swimmers(a),0,0,true);if(previewCache.size>8)previewCache.clear();if(skinID(a)==='default'||skinImages.has(skinID(a)))previewCache.set(id,tmp);c.getContext('2d').drawImage(tmp,0,0,c.width,c.height)}).catch(()=>{})}
function modal(title){closeModal();overlay=make('div','aq-modal');const box=make('section','aq-dialog');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');const head=make('header','aq-head','<h3>'+esc(title)+'</h3>');head.append(btn(icon('ic-close')+' 關閉',closeModal));box.append(head);overlay.append(box);document.body.append(overlay);overlay.addEventListener('click',e=>{if(e.target===overlay)closeModal()});return box}
function refresh(){if(active())viewTank(panel.parentElement);else if(typeof render==='function'&&account()&&document.getElementById('home')?.classList.contains('on'))render()}
function openDex(tab='aqua'){if(tab==='wild')return openWildDex();const a=me(),box=modal('魚圖鑑 '+collected(a)+' / 24');box.append(dexTabs('aqua'),make('p','aq-sub',RAR.map((r,i)=>r+' '+BASE_ROW.filter(x=>x[2]===i&&count(a,x[0])).length+'/'+BASE_ROW.filter(x=>x[2]===i).length).join('　')));
 const grid=make('div','aq-grid');BASE_ROW.forEach(([id,name,r,fact,hint])=>{const n=count(a,id),secret=FISH[id].cat!=='wild'&&r===4&&!n,b=btn('',()=>{if(n){const info=modal(name);const ix=Object.keys(a.e).filter(k=>a.e[k].o&&a.e[k].f===id).sort((x,y)=>a.e[y].g-a.e[x].g)[0],g=guardOf(a,ix);info.append(make('div','aq-detail',img(id)+'<p>'+esc(fact)+'</p><p class="aq-guard-info">'+icon('aq-guard')+' 守護技能：'+esc(g?.name||'')+'・'+esc(guardText(g))+'</p>'),btn('返回圖鑑',openDex))}},'aq-dex'+(n>=AQ_CFG.shiny?' aq-shiny':''));
 b.innerHTML='<div class="aq-dexpic">'+(secret?icon('rarity-secret'):'<img class="'+(n?'':'aq-sil')+'" style="--aq-fish-scale:'+FISH[id].size+';--aq-fish-width:'+(45+(FISH[id].size-.35)*48)+'%" src="'+A+'fish-'+id+'.webp" alt="">')+'</div><strong>'+esc(n?name:'？？？')+'</strong><small>'+icon('rarity-'+RICON[r])+(n?RAR[r]+'・'+n+' 條':secret?esc(hint):RAR[r])+'</small>'+(n?'<small>'+ (n>=3?'★2':'★1')+'　閃亮 '+Math.min(n,6)+'/6</small>':'');grid.append(b)});box.append(grid)}
function dexTabs(k){const t=make('div','aq-actions aq-dex-tabs');t.append(btn('水族箱圖鑑',()=>openDex(),k==='aqua'?'sel':''),btn('釣魚圖鑑',()=>openDex('wild'),k==='wild'?'sel':''));return t}
function wildGuardDetail(rank){const g=root.FISH251?.guardInfo?.(rank);return g?'<p class="aq-guard-info">'+icon('aq-guard')+' 守護技能：'+esc(g.name)+'・'+esc(g.text)+'（帶回並設為守護魚後生效）</p>':''}
function appendSeasonDex(box,a){
 const owned=SEASON_ROW.filter(([id])=>num(a.fb[id])>0).length;
 if(!owned&&!window.XMAS_GAMES?.active())return;
 box.append(make('h3','aq-sub','聖誕收藏 '+owned+' / 3'));
 const grid=make('div','aq-grid');
 for(const [id,name,r,fact,hint,spot] of SEASON_ROW){
  const n=num(a.fb[id]),card=btn('',()=>{
   if(!n)return;
   const detail=modal(name);
   detail.append(make('div','aq-detail',img(id)+'<p>'+SPOT_NAMES[spot]+'・聖誕限定</p><p>我的最大紀錄 '+n+' 公分</p><p>'+esc(fact)+'</p>'+wildGuardDetail(r)),btn('返回釣魚圖鑑',openWildDex));
  },'aq-dex');
  card.innerHTML="<div class=\"aq-dexpic\"><img style=\"--aq-fish-width:82%\" src=\""+fishPath(id).replace('.webp',n?'.webp':'-shadow.webp')+"\" alt=\"\"></div><strong>"+esc(n?name:'未釣到的限定魚')+'</strong><small>'+SPOT_NAMES[spot]+(n?'・最大 '+n+' 公分':'')+'</small>';
  grid.append(card)
 }
 box.append(grid)
}
function openWildDex(){const a=fishData(me()),box=modal('釣魚圖鑑 '+wildCollected(a)+' / 21');box.append(dexTabs('wild'),make('p','aq-sub',Object.entries(SPOT_NAMES).map(([s,n])=>n+' '+WILD_ROW.filter(x=>x[2]<4&&x[5]===s&&a.fb[x[0]]).length+'/7').join('　')));
 const grid=make('div','aq-grid');for(const [id,name,r,fact,hint,spot,size] of WILD_ROW.filter(x=>x[2]<4)){const n=num(a.fb[id]),b=btn('',()=>{if(!n)return;const detail=modal(name);detail.append(make('div','aq-detail',img(id)+'<p>'+SPOT_NAMES[spot]+'・'+RAR[r]+'</p><p>我的最大紀錄 '+n+' 公分</p><p>'+esc(fact)+'</p>'+wildGuardDetail(r)+'<p>釣到的魚可帶回水族箱或賣給魚市場；真實世界裡，外來種不可放流到野外。</p>'),btn('返回釣魚圖鑑',()=>openWildDex()))},'aq-dex');
 b.innerHTML='<div class="aq-dexpic"><img class="'+(n?'':'aq-sil')+'" style="--aq-fish-width:'+(45+(size-.35)*48)+'%" src="'+fishPath(id)+'" alt=""></div><strong>'+esc(n?name:'？？？')+'</strong><small>'+icon('rarity-'+RICON[r])+RAR[r]+'・'+SPOT_NAMES[spot]+'</small>'+(n?'<small>最大 '+n+' 公分</small>':'');grid.append(b)}box.append(grid);box.append(make('h3','aq-sub','神話收藏 '+mythCollected(a)+' / 3'));const secrets=make('div','aq-grid');for(const [id,name,r,fact,hint,spot,size] of WILD_ROW.filter(x=>x[2]===4)){const n=num(a.fb[id]);const b=btn('',()=>{if(!n)return;const detail=modal(name);detail.append(make('div','aq-detail',img(id)+'<p>'+SPOT_NAMES[spot]+'・神話</p><p>我的最大紀錄 '+n+' 公分</p><p>'+esc(fact)+'</p>'+wildGuardDetail(r)),btn('返回釣魚圖鑑',()=>openWildDex()))},'aq-dex');b.dataset.mythic='1';b.innerHTML='<div class="aq-dexpic">'+(n?'<img style="--aq-fish-width:90%" src="'+fishPath(id)+'" alt="">':icon('rarity-secret'))+'</div><strong>'+esc(n?name:'未知的魚')+'</strong><small>'+ (n?'神話・最大 '+n+' 公分':'尚未發現')+'</small>';if(n)b.style.borderColor='#a486d8';secrets.append(b)}box.append(secrets);appendSeasonDex(box,a)}

let currentTank=0,tankOwner=null;
function currentAquarium(a=me()){
 if(tankOwner!==account()||currentTank>=tankCount(a)){tankOwner=account();currentTank=0}
 return tankView(a,currentTank)
}
function changeLook(fn,mode){
 const a=me(),v=currentAquarium(a);
 if(!currentTank)return changed(fn,mode);
 if(fn(v)===false)return false;
 const r=tankAt(a,currentTank);
 r.s=v.dc.s;r.aj=v.dc.aj||{};if(mode==='decor')r.du=Math.max(Date.now(),r.du+1);
 if(v.sk){r.use=v.sk.use;a.sk=skinData(a.sk);a.sk.own=v.sk.own}
 save(a);return true
}
function switchTank(i){
 if(!active()||i<0||i>=tankCount(me())||i===currentTank)return;
 currentTank=i;panel.querySelector('.aq-fish-label').hidden=true;restartTank()
}
function renameTank(){
 const owner=account(),i=currentTank,box=modal('魚缸名稱'),input=make('input','aq-name-input');
 input.maxLength=10;input.placeholder='最多 10 個字';input.value=tankLabel(me(),i);input.setAttribute('aria-label','魚缸名稱');
 box.append(input,btn('儲存名稱',()=>{
  if(!box.isConnected||account()!==owner||i>=tankCount(me()))return;
  const text=shortLabel(input.value);if(!text)return msg('請輸入魚缸名稱');
  changed(a=>{const names=a.names ||= {};names[i+1]={text,u:Math.max(Date.now(),num(names[i+1]?.u)+1)}});
  closeModal();refresh()
 }));input.focus();input.select()
}
function tankBar(a){
 const el=make('div','aq-rooms'),tabs=make('div','aq-tank-tabs'),bar=make('div','aq-room-title');
 for(let i=0;i<tankCount(a);i++){
  const b=btn(['第一缸','第二缸','第三缸'][i]+'<small>'+tankAt(a,i).tk.length+'/'+(i?20:a.cap)+'</small>',()=>switchTank(i));
  b.setAttribute('aria-pressed',String(i===currentTank));tabs.append(b)
 }
 if(a.cap===20&&tankCount(a)<3)tabs.append(btn('＋ 加購魚缸',openUpgrade,'aq-buy-tank'));
 bar.append(make('strong','',esc(tankLabel(a,currentTank))),btn('改名',renameTank));
 el.append(tabs,bar);return el
}
async function buy330(fn,mode,look=false){
 const owner=account(),tank=currentTank;
 const ok=await pay330(()=>(look?changeLook:changed)(fn,mode),()=>account()===owner&&currentTank===tank);
 if(ok){previewCache.clear();try{PET.checkNewAquaPet?.();lkAqUnlockNow()}catch{}}
 return ok
}
function buyTank(a){
 const n=tankCount(a),owner=account();if(n>=3)return msg('已擁有三座魚缸');
 if(isNight())return msg('晚上魚兒休息中');
 const cost=tankPrices[n],box=modal('加購第'+(n+1)+'座魚缸'),confirm=btn('確認購買',async()=>{
  if(!box.isConnected||account()!==owner||isNight())return;
  const ok=await buy330(x=>{if(x.cap!==20||tankCount(x)!==n||!pay('room_'+(n+1),cost))return false;return addTank(x,n)});
  if(ok){closeModal();currentTank=n;refresh();msg('新魚缸準備好了！到「魚的家」選魚放入。')}
 });
 const lack=cost-skinCoins();
 if(lack>0&&!isTest(owner.seat)){confirm.disabled=true;confirm.textContent='還差 '+lack+' 金幣'}
 box.append(make('p','aq-sub','可養 20 條魚，已買的造型和裝飾可共用。<br>每 4 條魚用 1 份飼料，不足 4 條也算 1 份。<br>'+icon('rw-coin')+' 售價 '+cost+' 金幣　目前有 '+skinCoins()+' 金幣'),confirm)
}


function openHome(){const a=me(),box=modal('魚的家');let sort='rarity';const select=make('select','aq-select','<option value="rarity">依稀有度</option><option value="type">依種類</option>'),list=make('div','aq-list');const drawList=()=>{const current=me();list.innerHTML='';const ks=Object.keys(current.e).filter(k=>current.e[k].o).sort((x,y)=>sort==='rarity'?FISH[current.e[y].f].r-FISH[current.e[x].f].r||current.e[x].f.localeCompare(current.e[y].f):current.e[x].f.localeCompare(current.e[y].f));
 list.append(make('p','aq-sub',esc(tankLabel(current,currentTank))+' '+currentAquarium(current).tk.length+'/'+current.cap+' 條；魚的家 '+(ks.length-tankKeys(current).length)+' 條。只有魚缸內的魚會在每日餵食時長大。'));
 for(const k of ks){const from=tankList(current).findIndex(r=>r.tk.includes(k)),f=current.e[k],b=btn(img(f.f)+'<span>'+esc(FISH[f.f].name)+'<small>'+(from<0?'魚的家':'第'+(from+1)+'缸')+'・'+stageName(f.g)+'・'+fishRarity(FISH[f.f])+(f.z?'・'+f.z+' 公分':'')+'</small><small class="aq-growth-progress">'+esc(growthText(current,k))+'</small></span><b>'+(from===currentTank?'收回':from<0?'放入':'移入')+'</b>',()=>{if(isNight())return msg('晚上魚兒休息中');const ok=changed(a=>moveFish(a,k,from===currentTank?-1:currentTank),'tank');if(!ok)return msg('魚缸已滿');drawList();restartTank()},'aq-row');const g=guardOf(current,k),sel=current.gd?.k===k,wrap=make('div','aq-house-row');wrap.append(b,make('p','aq-guard-info',icon('aq-guard')+' '+esc(g?.name||'')+'・'+esc(guardText(g))+'（×'+g?.factor+'）'),btn(sel?'取消守護魚':'設為守護魚',()=>{selectGuard(sel?'':k);drawList();restartTank()},'aq-guard-set'+(sel?' sel':'')));list.append(wrap)}
 if(!ks.length)list.append(make('p','aq-sub','先完成練習，撈到魚並打開泡泡吧！'))};
 select.onchange=()=>{sort=select.value;drawList()};box.append(select,list);drawList()}
function pay(key,price){if(typeof needConnection==='function'&&!needConnection())return false;if(isTest(user.seat))return true;const p=PET.P();if(!p||!PET.coinSpendOnce(p,'aqua_'+key,price)){msg('金幣不足，或已購買');return false}return true}
function openDecor(startSlot=0){if(isNight())return msg('晚上魚兒休息中');const box=modal('布置水族箱');box.append(skinTabs('decor'));const a=currentAquarium();let paying=false,slot=Number.isInteger(startSlot)&&startSlot>=0&&startSlot<8?startSlot:0,choice='',bar=make('div','aq-slots'),grid=make('div','aq-grid'),actions=make('div','aq-actions'),prev=document.createElement('canvas');prev.width=640;prev.height=360;prev.className='aq-preview';
 box.append(prev,bar,grid,actions);function preview(){loadImages(currentAquarium()).then(()=>{if(!prev.isConnected)return;const x=normalize(currentAquarium());if(choice)x.dc.s=x.dc.s.map((id,i)=>i!==slot&&id===choice?'':id);x.dc.s[slot]=choice;const old=previewDeco;previewDeco=null;drawScene(prev.getContext('2d'),x,swimmers(x),0,0,true);previewDeco=old})}
 function draw(){bar.innerHTML='';grid.innerHTML='';actions.innerHTML='';const a=currentAquarium();for(let i=0;i<8;i++)bar.append(btn((i<4?'後':'前')+(i%4+1)+'・'+({S:'小',M:'中',L:'大'})[AQ_CFG.slots[i]],()=>{slot=i;choice=a.dc.s[i]||'';draw()},slot===i?'sel':''));
 grid.append(btn('不放裝飾',()=>{choice='';draw()},choice===''?'sel':''));
 for(const d of Object.values(DECOS).filter(d=>fits(slot,d.id)&&(!d.limited||a.dc.own[d.id])))grid.append(btn('<img src="'+(d.id==='nyreef'?'img/ny27/reef.webp':A+'deco-'+d.id+'.webp')+'" alt=""><strong>'+d.name+'</strong><small>'+(a.dc.own[d.id]?'已擁有':icon('rw-coin')+' '+d.price)+'</small>',()=>{choice=d.id;draw()},'aq-deco '+(choice===d.id?'sel':'')));
 const id=choice,pos=slot,price=id&&!a.dc.own[id]?DECOS[id].price:0;
 actions.append(btn('套用 '+(price?'・'+price+' 金幣':''),async()=>{
  if(paying)return;
  if(isNight())return msg('晚上魚兒休息中');
  paying=true;box.inert=true;
  try{
   const ok=await buy330(x=>{
    if(id&&!fits(pos,id))return false;
    if(id&&!x.dc.own[id]){
     if(!price||DECOS[id]?.limited||!pay('deco_'+id,price))return false;
     x.dc.own[id]=1
    }
    if(id)x.dc.s=x.dc.s.map((v,i)=>i!==pos&&v===id?'':v);
    x.dc.s[pos]=id
   },'decor',true);
   if(ok){draw();restartTank();msg('布置完成')}
  }finally{paying=false;box.inert=false}
 }));if(choice&&a.dc.s[slot]===choice&&a.dc.own[choice])actions.append(btn('調整位置',()=>openDecoAdjust(slot),'aq-deco-adjust-btn'));preview()}
 choice=a.dc.s[slot]||'';draw()}
function openDecoAdjust(slot){
 if(isNight())return msg('晚上魚兒休息中');
 const owner=account(),a=currentAquarium(),id=a?.dc.s[slot];if(!id||!a.dc.own[id])return openDecor(slot);
 const box=modal('調整裝飾：'+DECOS[id].name);box.classList.add('aq-adjust-dialog');
 const preview=document.createElement('canvas');preview.width=960;preview.height=540;preview.className='aq-preview aq-adjust-preview';preview.tabIndex=0;preview.setAttribute('aria-label','水族箱預覽，拖曳或使用方向鍵移動裝飾');
 const help=make('p','aq-adjust-help','拖曳水族箱裡的裝飾，就能移動位置。也可以調整大小、角度及左右翻轉。');
 const controls=make('div','aq-adjust-controls'),size=make('input',''),rot=make('input',''),sv=make('output',''),rv=make('output','');
 for(const [el,min,max] of [[size,50,180],[rot,-45,45]]){el.type='range';el.min=min;el.max=max;el.step=1}
 function row(name,input,out){const l=make('label','aq-adjust-row');l.append(make('span','',name),input,out);return l}
 const flip=btn('左右翻轉',()=>{v[4]=v[4]?0:1;update()}),reset=btn('恢復原本',()=>{v=decoDefault();update()});
 const more=make('div','aq-adjust-buttons');more.append(flip,reset);controls.append(row('大小',size,sv),row('角度',rot,rv),more);
 const status=make('p','aq-adjust-status','素材載入中…'),actions=make('div','aq-actions aq-adjust-actions');
 const done=btn('完成',()=>{if(!ready||account()!==owner||isNight())return;if(!changeLook(x=>x.dc.s[slot]===id&&setDecoAdjust(x,id,v,Date.now()),'layout')){msg('裝飾已變更，請重新選擇');return openDecor(slot)}restartTank();openDecor(slot);msg('布置完成')},'sel');
 done.disabled=true;actions.append(done,btn('取消',()=>openDecor(slot)));box.append(help,preview,controls,status,actions);
 let v=decoValues(a.dc.aj?.[id]?.v),ready=false,drag=null,frame=0;
 const draft=normalize(a),fish=swimmers(draft);
 function paint(){frame=0;if(!ready||!preview.isConnected)return;(draft.dc.aj ||= {})[id]={v:v.slice(),u:1};const c=preview.getContext('2d');drawScene(c,draft,fish,0,0,true);
  const g=decoGeometry(draft,slot);c.save();c.setTransform(preview.width/baseW,0,0,preview.height/baseH,0,0);c.translate(g.cx,g.cy);c.rotate(g.ang);c.strokeStyle='#fff';c.shadowColor='#113e58';c.shadowBlur=5;c.lineWidth=3;c.setLineDash([9,6]);c.strokeRect(-g.s/2,-g.s/2,g.s,g.s);c.restore()}
 function update(){v=decoValues(v);size.value=Math.round(v[2]*100);rot.value=v[3];sv.value=size.value+'%';rv.value=rot.value+'°';flip.setAttribute('aria-pressed',String(!!v[4]));if(!frame&&ready)frame=requestAnimationFrame(paint)}
 size.oninput=()=>{v[2]=+size.value/100;update()};rot.oninput=()=>{v[3]=+rot.value;update()};
 preview.addEventListener('pointerdown',e=>{if(!ready||drag||e.button!==0)return;e.preventDefault();const r=preview.getBoundingClientRect();const g=decoGeometry(draft,slot),origin=decoGeometry({dc:{s:draft.dc.s}},slot),from=v.slice();from[0]=(g.cx-origin.cx)*100/baseW;from[1]=(g.cy-origin.cy)*100/baseH;drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:r.width,h:r.height,v:from};try{preview.setPointerCapture(e.pointerId)}catch(_){}});
 preview.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();v=drag.v.slice();v[0]+=(e.clientX-drag.x)/drag.w*100;v[1]+=(e.clientY-drag.y)/drag.h*100;update()});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])preview.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null});
 preview.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d&&ready){e.preventDefault();v[0]+=d[0];v[1]+=d[1];update()}});
 update();loadImages(draft).then(()=>{if(!preview.isConnected||account()!==owner)return;ready=true;done.disabled=false;status.textContent='完成後才會儲存，不會扣金幣。';update()}).catch(()=>{if(preview.isConnected)status.textContent='素材載入失敗，請關閉後重試。'});
}
function skinTabs(tab){const bar=make('div','aq-skin-tabs');bar.append(btn('裝飾物件',openDecor,tab==='decor'?'sel':''),btn('水族箱造型',openSkin,tab==='skin'?'sel':''));return bar}
function skinCoins(){const p=PET.P();return p?PET.coinOf(p):0}
function skinPaid(id){return !!PET.P()?.cl?.s?.['aqua_skin_'+id]}
function ownSkin(a,id){return id==='default'||!!a.sk?.own?.[id]||skinPaid(id)}
function openSkin(selected){const box=modal('水族箱造型');box.classList.add('aq-skin-dialog');box.append(skinTabs('skin'));const U=account(),a=currentAquarium();let choice=validSkin(selected)?selected:skinID(a),confirming=false,ready=false,token=0,busy=false;const wallet=make('p','aq-skin-wallet'),prev=document.createElement('canvas');prev.width=640;prev.height=360;prev.className='aq-preview';const info=make('p','aq-skin-status'),grid=make('div','aq-skin-grid'),actions=make('div','aq-actions aq-skin-actions');box.append(wallet,prev,info,grid,actions);
 const valid=()=>box.isConnected&&account()===U;
 function preview(){const n=++token,id=choice;ready=false;drawActions();info.textContent='正在載入預覽…';loadImages(currentAquarium()).then(()=>loadSkin(id)).then(ok=>{if(!valid()||n!==token)return;if(!ok){info.textContent='素材載入失敗，請重新選擇，不會扣金幣';drawActions();return}const x=normalize(currentAquarium());x.sk=skinData(x.sk);if(id!=='default')x.sk.own[id]=1;selectSkinData(x,id,Date.now());drawScene(prev.getContext('2d'),x,swimmers(x),0,0,true);ready=true;info.textContent=SKINS[id].n+'・'+SKINS[id].desc;drawActions()}).catch(()=>{if(valid()&&n===token){info.textContent='素材暫時無法載入，不會扣金幣';drawActions()}})}
 function drawActions(){if(!valid())return;actions.textContent='';const id=choice,d=SKINS[id],old=currentAquarium(),own=ownSkin(old,id),coins=skinCoins();wallet.innerHTML=icon('rw-coin')+' 金幣 '+coins+'　・　純外觀，不影響魚的能力';if(confirming&&!own){const line=make('strong','aq-skin-confirm','確認購買「'+esc(d.n)+'」？ '+d.p+' 金幣，購買後剩 '+Math.max(0,coins-d.p)+' 金幣');actions.append(line,btn('取消',()=>{confirming=false;drawActions()}),btn('確認購買',apply,'sel'));actions.lastChild.disabled=!ready||busy||(!isTest(U.seat)&&coins<d.p);return}const current=skinID(old)===id,b=btn(current?'使用中':own?'套用造型':coins<d.p&&!isTest(U.seat)?'還差 '+(d.p-coins)+' 金幣':'購買 '+d.p+' 金幣',()=>{if(!ready||busy||!valid())return;if(own)apply();else{confirming=true;drawActions()}},'sel');b.disabled=current||!ready||busy||(!own&&!isTest(U.seat)&&coins<d.p);actions.append(b)}
 async function apply(){if(!valid()||!ready||busy)return;const id=choice,d=SKINS[id];busy=true;try{const ok=await buy330(x=>{let sk=skinData(x.sk);if(id!=='default'&&!sk.own[id]){const p=PET.P(),key='aqua_skin_'+id;if(!p)return false;if(!isTest(U.seat)&&!p.cl?.s?.[key]&&!PET.coinSpendOnce(p,key,d.p)){msg('金幣不足，購買未完成');return false}sk.own[id]=1;x.sk=sk}return selectSkinData(x,id,Date.now())},undefined,true);if(ok){confirming=false;draw();restartTank();msg('水族箱造型已套用')}}finally{busy=false;drawActions()}}
 function draw(){const scroll=grid.scrollTop;grid.textContent='';const current=currentAquarium();for(const d of Object.values(SKINS)){const owned=ownSkin(current,d.id),card=btn('',()=>{choice=d.id;confirming=false;draw()},'aq-skin-card r'+d.r+(choice===d.id?' sel':''));card.dataset.skin=d.id;const thumb=document.createElement('img');thumb.loading='lazy';thumb.alt='';thumb.src=skinPath(d.id,'preview');card.append(thumb,make('strong','',esc(d.n)),make('small','',icon('rarity-'+['basic','advanced','epic','legendary'][d.r])+['基本','進階','史詩','傳說'][d.r]+'・'+(skinID(current)===d.id?'使用中':owned?'已擁有':d.p+' 金幣')));grid.append(card)}grid.scrollTop=scroll;preview()}draw()
}
function openUpgrade(){const a=me(),i=AQ_CFG.capacity.indexOf(a.cap);if(i>=3)return buyTank(a);if(isNight())return msg('晚上魚兒休息中');const box=modal('擴建魚缸');box.append(make('p','aq-sub',a.cap+' 條 → '+AQ_CFG.capacity[i+1]+' 條　'+icon('rw-coin')+' '+AQ_CFG.upgrade[i]),btn('確認擴建',async()=>{if(isNight())return msg('晚上魚兒休息中');const ok=await buy330(x=>{if(x.cap!==AQ_CFG.capacity[i]||!pay('cap_'+AQ_CFG.capacity[i+1],AQ_CFG.upgrade[i]))return false;x.cap=AQ_CFG.capacity[i+1]});if(ok){closeModal();refresh();msg('魚缸擴建完成')}}))}
function showBubble(key){if(typeof needConnection==='function'&&!needConnection())return;const a=me();if(!a.e[key]||a.e[key].o)return;const f=a.e[key],meta=FISH[f.f],n=count(a,f.f),box=modal('好像有東西游過來了…');shown=key;
 const reveal=make('div','aq-reveal',icon('aq-bubble'));box.append(reveal);const b=btn('打開泡泡',()=>{b.disabled=true;const token=overlay,low=reduced();reveal.innerHTML=(meta.cat!=='wild'&&meta.r===4&&!low?'<div class="aq-question-break">'+icon('rarity-secret')+'</div>':'')+img(f.f,'aq-reveal-fish aq-sil');const color=()=>{if(overlay!==token||!token.isConnected)return;reveal.classList.add('r'+meta.r);reveal.querySelector('.aq-reveal-fish')?.classList.remove('aq-sil');try{sfx.win();if(meta.r>=3&&!low)confetti(65)}catch(e){}};setTimeout(color,low?40:900);const go=()=>{if(overlay!==token||!token.isConnected)return;
 const status=make('div','aq-result','<strong>'+esc(meta.name)+'</strong><p>'+icon('rarity-'+RICON[meta.r])+fishRarity(meta)+'　'+(n?n<3?'★ 進度 '+Math.min(n+1,3)+'/3':n<6?'閃亮進度 '+Math.min(n+1,6)+'/6':'已解鎖閃亮版':'NEW・圖鑑 '+(collected(me())+1)+'/24')+'</p>');box.insertBefore(status,buttons);buttons.innerHTML='';
 const accept=place=>{const before=me(),mode=place&&before.tk.length<before.cap?'tank':undefined;const ok=changed(x=>openFish(x,key,place,active()?currentTank:0),mode);closeModal();if(ok){if(place)msg(tankKeys(me()).includes(key)?'已放進第'+(tankList(me()).findIndex(r=>r.tk.includes(key))+1)+'缸':'魚缸已滿，已放進魚的家');refresh()}if(!place)openDex();bubbleAtEnd()};
 buttons.append(btn('放進魚缸',()=>accept(true)),btn('看圖鑑',()=>accept(false)))};
 setTimeout(go,low?100:AQ_CFG.revealMS)},'sel'),buttons=make('div','aq-actions');buttons.append(b);box.append(buttons)}
function dailyProgress(a){
 const d=day(),limit=AQ_CFG.dailyRounds;
 return a?.e?.['d:'+d]?'今天已撈到魚，明天再來！':'今日撈魚進度 '+Math.min(limit,total(a?.vr?.[d]))+'／'+limit+' 回'
}
function weekProgress(){try{const W=wkCur(),L=wkSubs(),n=L.filter(k=>wkTot(W,k)>=WK_NEED).length;return '五科走透透 '+n+'／'+L.length+'：全部完成送一條稀有以上的魚'}catch(e){return '五科走透透全部完成送一條稀有以上的魚'}}
function bubbleAtEnd(){
 const a=me(false),end=document.getElementById('endnote');if(!end)return;
 end.querySelector('.aq-endbubble')?.remove();end.querySelector('.aq-round-progress')?.remove();
 const r=typeof round==='undefined'?null:round,keys=a?pending(a):[];
 const progress=make('p','aq-round-progress',icon('aq-bubble')+' '+esc(dailyProgress(a)));
 if(r?.aqProgress)progress.append(document.createElement('br'),r.aqProgress);
 end.append(progress);
 if(!keys.length)return;
 const fresh=r?.aqNewBubbles>0;
 const b=btn(icon('aq-bubble')+(fresh?' 撈到新泡泡了！':' ')+'打開泡泡（'+keys.length+' 顆）',()=>showBubble(keys[0]),'aq-endbubble');
 if(fresh){
  r.aqNewBubbles=0;
  if(!reduced()&&!(typeof liteOn==='function'&&liteOn()))b.classList.add('aq-rise378')
 }
 end.append(b)
}
let reloadSeq=0;
function restartTank(){if(!active())return;const c=panel.querySelector('canvas'),a=currentAquarium();const seq=++reloadSeq;if(c&&a){loadImages(a).then(()=>{if(seq===reloadSeq&&active()&&panel.querySelector('canvas')===c){canvasSize(c);animate(c,a,swimmers(a))}}).catch(()=>{if(seq===reloadSeq&&c.isConnected)msg('素材載入失敗，請重新進入水族箱')})}status()}
function status(){if(!panel?.isConnected)return;const a=me();const bar=panel.querySelector('.aq-rooms');if(bar)bar.replaceWith(tankBar(a));const s=panel.querySelector('.aq-state');if(s)s.innerHTML=icon('aq-food')+' 飼料 '+food(a)+'　'+icon('aq-clean')+' '+(muddy(a)?'水有點混濁':'水質清澈')+'　全館 '+tankKeys(a).length+'/'+(a.cap+20*(tankCount(a)-1))+'　圖鑑 '+collected(a)+'/24';
 const gs=panel.querySelector('.aq-guard-status');if(gs){const g=guardOf(a);gs.innerHTML=icon('aq-guard')+' <b>守護魚：</b>'+ (g?esc(FISH[g.fish].name)+'（'+stageName(g.g)+'）・'+esc(guardText(g))+'（×'+g.factor+'）':'尚未設定・到魚的家挑一條吧！')+'<small>'+esc(dailyProgress(a))+'<br>'+esc(weekProgress())+'</small>'}const row=panel.querySelector('.aq-controls');if(row){row.children[0].innerHTML=icon('aq-food')+' '+(muddy(a)?'先清理水質':a.fd[day()]?'今天已餵':'全館餵食（'+feedCost(a)+'）');row.children[1].innerHTML=icon('aq-clean')+' '+(day(a.cl)===day()?'今天已清理':'清理');row.children[0].disabled=isNight()||(!muddy(a)&&(!!a.fd[day()]||!feedCost(a)));row.children[1].disabled=isNight()||day(a.cl)===day();row.children[2].disabled=isNight();row.children[5].disabled=isNight()||tankCount(a)===3;row.children[5].innerHTML=icon('rw-up')+(tankCount(a)===3?' 已滿級':a.cap===20?' 加購':' 擴建')}
 const bubble=panel.querySelector('.aq-pending');if(bubble){bubble.hidden=!pending(a).length;bubble.innerHTML=icon('aq-bubble')+' 有 '+pending(a).length+' 顆泡泡還沒打開'}}
function viewTank(P){
 stop();if(panel?.isConnected&&panel.parentElement===P)panel.remove();const a=currentAquarium(),ticket=++serial;panel=make('section','aq-page');const title=make('div','aq-title',icon('nav-aqua')+'<div><h2>我的水族箱</h2><small>學習中發現魚兒，打造自己的水中世界</small></div>');panel.append(title);try{lpHelpAttach(title,'aqua')}catch(e){}
 const state=make('div','aq-state'),guardStatus=make('div','aq-guard-status'),wrap=make('div','aq-canvaswrap'),c=document.createElement('canvas');c.className='aq-canvas';c.width=640;c.height=360;c.setAttribute('aria-label','水族箱');wrap.append(c);const name=make('div','aq-fish-label');name.hidden=true;wrap.append(name);const controls=make('div','aq-controls');
 controls.append(btn('',()=>{if(isNight())return;if(muddy(me()))return msg('先清理水質');const ok=changed(a=>feed(a));if(ok){status();msg('魚兒吃飽了！全館魚兒成長天數各 +1')}else msg('飼料不足或今天已餵食')}),btn('',()=>{if(isNight())return;const ok=changed(x=>{if(day(x.cl)===day())return false;x.cl=Date.now()});if(ok)status()}),btn(icon('ic-palette')+' 布置',openDecor),btn(icon('aq-home')+' 魚的家',openHome),btn(icon('aq-dex')+' 圖鑑',openDex),btn(icon('rw-up')+' 擴建',openUpgrade));
 const bubble=btn('',()=>{const k=pending(me())[0];if(k)showBubble(k)},'aq-pending');panel.append(state,guardStatus,bubble,tankBar(me()),wrap,controls);if(AQ_CFG.publicEnabled&&publicSeat(user.seat))panel.append(btn(icon('ic-classmates')+' 參觀同學',visit));panel.append(make('div','aq-growth-guide','<b>'+icon('aq-food')+' 魚要怎麼長大？</b><div class="aq-growth-steps"><span>幼魚</span><i>→</i><span>餵食 3 天<br><strong>成魚</strong></span><i>→</i><span>累計 10 天<br><strong>大魚</strong></span></div><small>魚放在魚缸裡，每天成功餵食一次就加 1 天，不必連續。魚的家不成長；餵完才放進去的魚，明天才能開始成長。全館一起餵食和清理。第一缸每 2 條魚、第二和第三缸各每 4 條魚用 1 份飼料，各缸不足一份也算一份。水混濁先清理，晚上 10 點到早上 6 點休息。</small><small>左右滑動魚缸可換缸。先切到想放入的魚缸，再到「魚的家」移入魚。點一下魚或打開「魚的家」，就能看還差幾天。完成早自修、訂正錯題可以獲得飼料。</small>'));P.append(panel);status();
 let start=null,labelTimer=0;c.onpointerdown=e=>{start={x:e.clientX,y:e.clientY};c.setPointerCapture?.(e.pointerId)};
 c.onpointermove=e=>{if(start&&anim&&Math.abs(e.clientX-start.x)>8)anim.target=Math.max(-1,Math.min(1,(e.clientX-start.x)/130))};
 c.onpointerup=e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(anim)anim.target=0;if(Math.abs(dx)>48&&Math.abs(dx)>1.5*Math.abs(dy))return switchTank(currentTank+(dx<0?1:-1));if(Math.hypot(dx,dy)>12)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,a=me(),hits=(anim?.fish||stillFish).slice().sort((a,b)=>b.z-a.z);const f=hits.find(f=>a.e[f.k]&&Math.hypot((f.x-x)*1280,(f.y-y)*720)<fishSize(a,a.e[f.k],f,c.clientWidth)*.45);if(f){const e=a.e[f.k];const g=guardOf(a,f.k);name.innerHTML='<b>'+esc(FISH[e.f].name)+'・'+stageName(e.g)+'・★'+(count(a,e.f)>=3?2:1)+'</b><small class="aq-growth-progress">'+esc(growthText(a,f.k))+'</small><small>'+esc(guardText(g))+'（×'+g?.factor+'）</small>';const selected=a.gd?.k===f.k;name.append(btn(selected?'取消守護魚':'設為守護魚',()=>{selectGuard(selected?'':f.k);name.hidden=true;restartTank()},'aq-guard-set'));name.style.left=Math.max(12,Math.min(88,f.x*100))+'%';name.style.top=Math.max(5,f.y*100-12)+'%';name.hidden=false;const half=name.offsetWidth/2;name.style.left=Math.max(half+3,Math.min(r.width-half-3,f.x*r.width))+'px';name.style.top=Math.max(3,Math.min(r.height-name.offsetHeight-3,f.y*r.height-45))+'px';clearTimeout(labelTimer);labelTimer=setTimeout(()=>name.hidden=true,6500)}};
 c.onpointercancel=()=>{start=null;if(anim)anim.target=0};
 loadImages(a).then(()=>{if(ticket!==serial||!active())return;canvasSize(c);animate(c,a,swimmers(a))}).catch(()=>{if(c.isConnected)wrap.append(make('p','aq-sub','素材載入失敗，請重新進入水族箱'))})
}
function homeCard(){const a=me(),waiting=pending(a).length,c=make('div','cd aq-homecard');c.tabIndex=0;c.setAttribute('role','button');const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270;canvas.className='aq-homepic';c.append(make('div','aq-home-title',icon('nav-aqua')+'<b>水族箱</b>'),canvas,make('p','aq-sub',esc(dailyProgress(a))+'<br>'+(waiting?'<strong class="aq-count378">'+icon('aq-bubble')+' 待開 '+waiting+' 顆</strong><br>':'')+'圖鑑 '+collected(a)+'/24　'+(a.fd[day()]?'今天已餵食':'今天未餵食')+'<br>'+ (muddy(a)?'水質混濁':'水質清澈')+'<br>'+icon('aq-guard')+' 守護魚：'+esc(guardOf(a)?FISH[guardOf(a).fish].name:'尚未設定')));c.onclick=()=>goView('aqua');c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goView('aqua')}};homePicture332(a,canvas);return c}
function onSync(){if(active()){restartTank()}else if(typeof view!=='undefined'&&view==='home'&&document.getElementById('home')?.classList.contains('on')){const c=document.querySelector('.aq-homecard');if(c)c.replaceWith(homeCard())}}
async function teacher(){const m=document.getElementById('aqteachmsg'),out=document.getElementById('aqteachout');if(!m||!out)return;const rows=await fetchAllPath(m,'sum');if(!rows)return;const list=rows.filter(([s])=>!isTest(s)).sort((a,b)=>+a[0]-+b[0]);out.innerHTML='<div class="aq-table"><table><thead><tr><th>座號</th><th>圖鑑</th><th>傳說</th><th>隱藏</th><th>最後餵食</th></tr></thead><tbody>'+list.map(([s,v])=>{const a=normalize(v?.aq),e=Object.values(a.e).filter(x=>x.o);return '<tr><td>'+esc(s)+'</td><td>'+collected(a)+'/24</td><td>'+e.filter(x=>FISH[x.f].cat!=='wild'&&FISH[x.f].r===3).length+'</td><td>'+e.filter(x=>FISH[x.f].cat!=='wild'&&FISH[x.f].r===4).length+'</td><td>'+esc([...feedDays(a)].sort((x,y)=>x-y).map(numDay).pop()||'—')+'</td></tr>'}).join('')+'</tbody></table></div>';m.textContent='已更新（唯讀）'}

// Public data deliberately disabled until the teacher has reviewed and installed the rules.
const classSeat=s=>/^(?:[1-9]|1[0-5]|2[1-9]|3[0-3])$/.test(String(s));
const publicSeat=s=>classSeat(s)||String(s)==='98'||String(s)==='99';
const visibleLikes=o=>Object.keys(o||{}).filter(classSeat).length;
function visitPages(v){return [v,...arr(v.more).filter(Boolean).slice(0,2)]}
function publicSummary(a){return {f:a.tk.slice(0,20).map(k=>{const x=a.e[k];return [x.f,stage(x.g),count(a,x.f)>=AQ_CFG.shiny?1:0]}),d:a.dc.s.slice(0,8),n:collected(a)}}
let pubKey='';
function pubNow(){if(!AQ_CFG.publicEnabled||!account()||!classSeat(user.seat))return;const U=user,a=me(false);if(!a?.b)return;const v=publicSummary(a),sig=U.seat+'|'+JSON.stringify(v);if(pubKey===sig)return;pubKey=sig;enqueue(ROOT+'/aqua/'+U.seat,{...v,t:srvNow()},true)}
function publicData(v){const a=empty(Date.now());a.cap=20;arr(v?.f).slice(0,20).forEach((f,i)=>{if(!FISH[f?.[0]])return;const k='vis:'+i,id=f[0];a.e[k]={f:id,t:1,o:1,g:[0,3,10][Math.min(2,num(f[1]))]};a.tk.push(k);if(f[2]){for(let j=0;j<5;j++)a.e[k+':shine:'+j]={f:id,t:1,o:1,g:0}}});for(let i=0;i<8;i++){const id=v?.d?.[i];if(fits(i,id)){a.dc.own[id]=1;a.dc.s[i]=id}}return a}
async function visit(){if(!AQ_CFG.publicEnabled||!publicSeat(account()?.seat)||!db||!online)return;const U=user,box=modal('參觀同學水族箱'),result=make('div','aq-list','讀取中…');box.append(result);
 try{if(!await ensureBind()||user!==U||!box.isConnected)return;const [sn,ln]=await Promise.all([timeout(db.ref(ROOT+'/aqua').get(),10000),timeout(db.ref(ROOT+'/aqualike').get(),10000)]);if(user!==U||!box.isConnected)return;const all=sn.val()||{},likes=ln.val()||{};result.innerHTML='';const w=bossWk();
 const show=(s,v)=>{const own=s===String(U.seat),pages=visitPages(v),panel=modal(s+' 號的水族箱'),c=document.createElement('canvas');c.width=640;c.height=360;c.className='aq-preview';const nav=make('div','aq-tank-tabs');panel.append(nav,c,make('p','aq-sub','圖鑑 '+Math.min(24,num(v.n))+'/24　收到 '+visibleLikes(likes[s])+' 個讚'));
 const fish=make('div','aq-grid');panel.append(fish);function display(i){const a=publicData(pages[i]);const next=c.cloneNode();panel.querySelector('canvas').replaceWith(next);staticPicture(a,next);fish.textContent='';[...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));for(const k of a.tk){const f=a.e[k],b=btn(img(f.f)+'<small>'+FISH[f.f].name+'・'+stageName(f.g)+'</small>',()=>msg(FISH[f.f].name+'・'+stageName(f.g)),'aq-dex');fish.append(b)}}if(pages.length>1)pages.forEach((_,i)=>nav.append(btn('第'+(i+1)+'缸',()=>display(i))));display(0);
 if(own)panel.append(make('div','aq-sub','按讚的同學：'+Object.keys(likes[s]||{}).filter(classSeat).join('、')));
 else{const b=btn(icon('ic-thumbs-up')+' 按讚',async()=>{if(!AQ_CFG.publicEnabled||user!==U||!await ensureBind())return;b.disabled=true;try{const r=await timeout(db.ref(ROOT+'/aqualike/'+s+'/'+U.seat).transaction(old=>old?.w===w?undefined:{w,t:srvNow()},undefined,false),10000);msg(r.committed?'已按讚！':'本週已經按過讚')}catch(e){b.disabled=false;msg('暫時無法按讚')}});b.disabled=likes[s]?.[U.seat]?.w===w;panel.append(b)}panel.append(btn('返回同學列表',visit))};
 for(const s of Object.keys(all).filter(classSeat).sort((a,b)=>+a-+b)){const v=all[s],b=btn('',()=>show(s,v),'aq-row'),c=document.createElement('canvas');c.width=240;c.height=135;c.className='aq-visit-thumb';b.append(c,make('span','',s+' 號・圖鑑 '+Math.min(24,num(v.n))+'/24<br>收到 '+visibleLikes(likes[s])+' 個讚'));result.append(b);staticPicture(publicData(v),c)}if(!result.children.length)result.textContent='目前沒有公開的水族箱';
 }catch(e){if(result.isConnected)result.textContent='暫時無法讀取同學的水族箱'}
}

document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();closeModal();pubNow()}else if(active())restartTank()});
root.addEventListener('pagehide',()=>{pubNow();leave()});root.addEventListener('resize',()=>{if(active()){const c=panel.querySelector('canvas');canvasSize(c);if(anim||stillFish.length||imageMap['tank-back'])drawScene(c.getContext('2d'),anim?.a||currentAquarium(),stillFish,0,0,true)}});
root.AQ_CFG=AQ_CFG;root.AQUA={openDex,petFoodGrant,SKINS,finishWeekly,noteReward,captureQuestion,harvestGuard,selectGuard,guardOf,guardText,RULE_DRAFT:AQ_RULE,model,FISH,DECOS,merge:merged,me,onRound,onCorrect,onMorning,onCorrection,weekly,challengeDone,challengeRound,view:viewTank,homeCard,bubbleAtEnd,leave,stop,onSync,teacher,pubNow,debug:()=>({frames,raf,active:!!anim,loaded:Object.keys(imageMap).length,swim:(anim?.fish||[]).map(({k,x,y,dir,turn,goalY})=>({k,x,y,dir,turn,goalY})),minFishPx:anim&&anim.fish.length?Math.min(...anim.fish.map(x=>{const f=anim.a.e[x.k];return fishSize(anim.a,f,x,anim.c.clientWidth)*anim.c.clientWidth/1280*(FISH_WIDTH[f.f]||.85)})):null})};
})(typeof window!=='undefined'?window:globalThis);
