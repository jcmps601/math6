(()=>{
'use strict';
let bag=window.Studio324?.();if(!bag)return;
const $=s=>document.querySelector(s);
const ink='#141633', W='#fff', G='url(#g)',M='url(#m)',B='url(#b)',F='url(#f)',T='url(#t)';
const path=(d,c=G,s=ink,w=4)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>',
 line=(d,c=W,w=3)=>path(d,'none',c,w),
 dot=(x,y,r,c=W,s='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>',
 pair=s=>s+'<g transform="translate(100 0)scale(-1 1)">'+s+'</g>',
 gem=(x,y,r,c=W)=>'<g transform="translate('+x+' '+y+') scale('+r/10+')">'+path('M0 -11 Q1 -1 10 0 Q1 1 0 11 Q-1 1 -10 0 Q-1 -1 0 -11',c,'none')+'</g>',
 grad=(id,a,b,c)=>'<linearGradient id="'+id+'" x2="0.25" y2="1"><stop stop-color="'+a+'"/><stop offset=".54" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
function sprite(a,b,c,s){
 const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round"><defs>'+grad('g',a,b,c)+grad('m','#fff','#ffe275','#f48915')+grad('b','#e1ffff','#53e9ff','#2974f2')+grad('f','#fffe80','#ff8829','#f32643')+grad('t','#584995','#2a245a','#10112a')+'</defs>'+s+'</svg>');return im
}
const merch=[
 ['疾風棒球帽','俐落紅白雙拼，帽簷藏著一道閃電。',0,sprite('#ffbb92','#ff4056','#a51654',
 path('M10 52Q9 16 44 13Q77 10 82 49L80 57L12 58Z')+path('M34 48Q34 20 48 14Q68 15 77 48Z','#fff0c9',ink,3)+dot(44,12,5,G,ink)+path('M9 48Q65 40 94 52Q99 62 80 62L52 55L12 58Z')+line('M19 38Q21 28 30 25')+path('M56 20L43 34H52L49 43L65 29H56Z',F,'none'))],
 ['星糖貓耳','柔軟粉耳，耳尖別著一顆小星糖。',0,sprite('#fff6d9','#ff98ce','#bf56e7',
 pair(path('M12 56Q2 5 15 10Q34 18 45 39L39 51Z')+path('M19 44L17 23L34 41Z','#bd326e','none')+line('M13 18L14 29'))+path('M11 52Q50 33 89 52L87 60Q50 46 13 60Z')+gem(75,40,13,'#ffda4e')+gem(75,40,7))],
 ['霓虹耳機','薄荷發光耳罩，跟著節拍出發。',0,sprite('#baffff','#10eed1','#1683ca',
 line('M11 66V50C11 3 89 3 89 50V66',ink,14)+line('M11 66V50C11 3 89 3 89 50V66','#38ffe1',6)+pair(path('M6 54Q6 47 21 48L23 82Q9 86 6 77Z',T)+path('M4 59L13 55L14 76L4 73Z',G,ink,2)+line('M9 62V69')))],
 ['晨曦光環','一圈暖金日光，兩側長出小翅膀。',1,sprite('#fff5bc','#ffd95a','#ff871c',
 pair(path('M28 36L4 19Q2 30 12 36L7 36Q10 49 28 48Z','#f3ffff',ink,3)+line('M14 32L22 38','#82bfff'))+path('M12 30C12 8 88 8 88 30C88 52 12 52 12 30ZM25 30C25 38 75 38 75 30C75 22 25 22 25 30Z',M,ink,3)+line('M22 24Q37 15 67 21')+gem(75,17,10)+gem(51,44,8,'#fff488'))],
 ['熔火雙角','黑曜石與火焰，額頭嵌著熔岩寶石。',1,sprite('#ffe65a','#ff4950','#aa194d',
 pair(path('M15 52Q1 36 17 6Q18 26 41 44L33 55Z')+path('M10 34L30 29L23 39L39 40L40 54L13 55Z',T,ink,3)+line('M16 43L27 48','#ff6760'))+path('M13 48L50 40L87 48L86 58L50 54L14 58Z',T)+path('M39 47L50 35L61 47L50 61Z',F,ink,3)+gem(48,44,5))],
 ['影忍頭帶','飄帶與鍛銀護額，刻上破風紋。',1,sprite('#d2bbff','#8c5cf7','#4924ba',
 path('M27 43Q15 8 3 14L11 30L3 32L20 48Z')+path('M30 45L5 57L2 71L31 60Z')+path('M14 41Q50 33 86 41L87 59L13 59Z')+path('M30 40L72 39L70 58L29 59Z','#dbecff',ink,3)+dot(35,49,2,ink)+dot(65,49,2,ink)+path('M40 53L53 42L60 45L48 55L52 47Z',T,'none')+line('M17 47L23 46'))],
 ['冰晶皇冠','冰晶切面鑲上藍寶石，折射極地光芒。',2,sprite('#edffff','#69efff','#5470e9',
 pair(path('M17 48L5 17L25 28L30 11L47 41Z')+path('M20 41L10 25L25 32Z','#6187e7','none'))+path('M28 39L50 3L72 39L50 57Z')+path('M50 9L40 37L50 47Z',W,'none')+path('M17 42L50 48L83 42L81 56L50 60L19 56Z',M)+path('M36 47L50 32L64 47L50 64Z',B,ink,3)+gem(49,45,8)+gem(82,14,9))],
 ['雷霆龍角','紫金龍角迸出電光，眉心凝聚雷核。',3,sprite('#ffc5fe','#ae57ff','#4526b9',
 pair(path('M15 52L2 27L17 33L9 4L29 21L28 11L47 42L36 55Z')+path('M16 16L22 34L33 44L30 32Z',M,'none')+path('M9 40L28 45L39 57L15 54Z',M,ink,3)+line('M5 12L8 23L3 21L7 31','#67ffff',3))+path('M29 40L50 48L71 40L63 55L50 63L37 55Z',T)+path('M57 22L35 46L48 45L43 62L65 37L53 38Z',B,ink,2)+gem(51,41,6))],
 ['星際戰機','雙翼掠過星雲，藍焰推進器全開。',1,sprite('#fff','#a0edff','#4274e8',
 path('M28 36L6 29L13 47L3 57L31 59Z',F)+path('M44 46L12 13L33 15L75 44Z')+path('M12 31L34 39L69 34L96 52L69 64L17 66Z')+path('M43 38Q52 16 72 40L81 48L39 47Z',T)+line('M52 35Q58 29 66 37','#90ffff',4)+path('M38 54L13 85L35 80L74 55Z')+line('M31 73L47 60','#2650bf',5)+path('M14 41H28V60H15Z',T)+line('M19 46V54','#25fdff'))],
 ['火焰巨龍','赤紅翼膜、金色龍角和灼熱龍息。',2,sprite('#ffd06a','#ff563e','#b41159',
 path('M44 44L5 14L34 15L61 34L51 51L23 53L10 37L30 41Z')+line('M17 20L35 28L46 44','#fff482')+path('M52 44Q32 70 4 45Q12 83 55 72L69 57Z')+path('M51 44L32 24L59 30L72 19L79 42L95 48L90 64L61 68L41 56Z')+path('M52 44L38 12L65 33Z',M)+path('M58 45L76 42L72 55L63 54Z',W,ink,3)+dot(69,49,4,ink)+path('M59 61Q80 66 94 56L85 71L69 73Z',M,ink,3)+dot(87,51,2,ink)+path('M17 61L4 76L29 71Z',F,ink,2))],
 ['太空貓飛碟','橘貓駕駛員躲在透明座艙裡。',1,sprite('#fff','#a58aff','#6033be',
 dot(50,46,33,B,ink,4)+path('M27 54L29 22L43 32H57L71 22L73 54L50 68Z',M,ink,3)+pair(dot(40,43,3.5,ink)+dot(34,49,3,'#fb728c'))+line('M45 49Q47 53 50 49Q53 53 55 49',ink,2.8)+path('M22 70L78 70L65 85H35Z',B)+path('M16 53Q50 62 84 53L97 65Q94 78 50 78Q6 78 3 65Z')+pair(dot(20,65,5,M,ink,2))+dot(50,68,6,B,ink,2)+line('M28 24L34 19'))],
 ['鋼鐵機甲','重裝肩甲與青色動力爐，長按蓄力躍起。',2,sprite('#fff','#75c5ff','#3c58bf',
 pair(path('M33 57L17 81L19 91H43L49 62Z',T)+path('M15 82L25 72L44 78L42 91H15Z')+path('M24 34L4 46L7 67L24 71L37 47Z')+line('M12 49L20 44'))+path('M22 42L50 33L78 42L70 69L50 75L30 69Z')+dot(50,58,10,B,ink,4)+path('M23 17L41 10H63L78 24L73 44L50 51L26 41Z')+path('M31 26L53 31L73 24L68 39L38 39Z',T,ink,2)+line('M42 34H63','#62ffec',4)+path('M23 9L49 21L74 6L52 31Z',M,ink,3))],
 ['暗影毒蛛','紫晶蛛甲張開，瞬間穿越上下兩面。',2,sprite('#ffa9ff','#9f4eff','#381862',
 pair(line('M35 50L14 25L6 42M39 53L10 52L5 71M35 57L20 68L19 89M42 57L32 75L37 88',ink,10)+line('M35 50L14 25L6 42M39 53L10 52L5 71M35 57L20 68L19 89M42 57L32 75L37 88','#c591ff',4))+dot(50,34,25,G,ink,4)+path('M50 12L39 28L50 41L61 28Z',F,ink,3)+path('M21 42L50 36L79 42L73 65L50 76L27 65Z',T)+pair(path('M27 45L46 52L42 61H33Z','#ff508c','none')+path('M34 65L43 68L40 82Z',W,ink,2)))],
 ['雷射閃電','俐落的電光箭頭，沿著折線急轉。',2,sprite('#ffffef','#62fffb','#2191fc',
 path('M6 15L94 49L5 85L27 50Z')+path('M24 31L77 49L22 70L38 50Z',T,ink,2)+path('M13 54L51 36L45 47L69 47L30 66L37 54Z',M,ink,2)+gem(77,47,7))],
 ['熔岩核心','黑岩外殼裂開，滾動時露出炙熱核心。',1,sprite('#fff397','#ff8626','#e12a40',
 dot(50,50,43,T,ink,5)+dot(50,50,35,G,ink,3)+path('M13 34L31 16L48 14L41 30L30 42L32 60L18 58ZM55 12L80 26L86 47L66 40L61 31ZM54 68L68 49L84 58L69 78L48 86L30 73Z',T,'none')+dot(49,48,16,F,ink,3)+gem(48,46,12)+line('M28 29L37 23','#ffead5'))],
 ['時空水晶','環形星軌包圍水晶，翻轉時切換光面。',2,sprite('#fff','#fa7bff','#6c37e3',
 line('M14 62Q-3 31 51 40Q99 48 88 70',ink,10)+line('M14 62Q-3 31 51 40Q99 48 88 70','#ffda65',5)+path('M50 5L79 35L66 73L50 94L22 42Z')+path('M50 6L38 40L50 91L61 37Z',B,ink,2)+line('M25 41L39 41L60 37L76 36')+line('M11 52C9 80 93 90 89 60',ink,10)+line('M11 52C9 80 93 90 89 60','#ffd766',5)+gem(49,42,13)+gem(79,22,10,'#ffe383') )]
];
// 各系列沿用舊編號，追加品項放在末端。
const aqua=['#e9ffff','#40f3df','#0068af'],rose=['#fff6e3','#ff87be','#ca2277'],sun=['#fffbbc','#ffb32e','#d53629'],vio=['#ebfcff','#aa88ff','#4921b4'],leaf=['#eeffb1','#84ea51','#118465'],ice=['#ffffff','#86cfff','#4b52cf'];
const eye=(x,y)=>dot(x,y,6,ink,ink,1)+dot(x+1,y-2,2,W,'none'),pairEyes=(x,y)=>pair(eye(x,y)),
rot=(n,s)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+' 50 50)">'+s+'</g>').join(''),
egg=(x,y,w,h,a)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+a+'" stroke="'+ink+'" stroke-width="4"/>',
visor=path('M25 39Q50 31 75 39L70 58Q50 66 30 58Z',T)+pair(line('M34 45L43 49','#84fff8',5)),
fin=path('M35 58L11 79L48 69Z',M), cockpit=dot(65,48,11,B)+line('M61 44L66 41',W,3),
pod=(top,rim)=>top+egg(50,65,44,16,G)+path('M13 60Q50 70 87 60L77 52H23Z',rim)+pair(dot(23,68,4,M,ink,2))+dot(50,71,5,W,ink,2),
limbs=pair(path('M24 48L10 52L7 71L21 74L31 60Z')+path('M31 65L20 89H46L47 68Z',T)+line('M26 84H39',W,3)),
legs=pair(line('M36 42L21 20L7 42M31 52L12 48L4 66M37 64L19 69L14 87',ink,8)+line('M36 42L21 20L7 42M31 52L12 48L4 66M37 64L19 69L14 87',M,4)),
hull=path('M28 37L7 28V73L27 63Z',M)+egg(53,53,40,26,G)+path('M23 61Q55 76 90 57Q77 84 43 78Q27 74 23 61',W,ink,3),
scope=line('M42 32V16H55',ink,12)+line('M42 32V16H55',M,6),
orbit=(a)=>'<g transform="rotate('+a+' 50 50)">'+egg(50,50,43,15,'none')+dot(88,44,7,M)+'</g>',
push=(title,desc,grade,pal,art)=>merch.push([title,desc,grade,sprite(...pal,art)]);
push('風刃紙鳶','折出薄荷色的紙翼，沿著風向滑翔。',1,aqua,path('M5 19L94 45L21 83L36 52Z')+path('M36 52L94 45L44 63L21 83Z',T)+path('M5 19L49 45L92 45Z',W)+gem(53,37,8));
push('雷鳥號','雙層羽翼展開，金色鳥喙劃開雲海。',2,vio,path('M46 60L8 14L48 26L67 49L30 87L32 63L6 60L23 49Z')+path('M30 42L60 31Q78 28 84 45L94 54L63 65L35 58Z',M)+path('M47 39L73 44L63 51Z',ink)+line('M16 22L41 41',W)+gem(47,59,9));
push('荷塘飛碟','小青蛙坐著荷葉飛船出發。',1,leaf,pod(egg(50,44,29,22,G)+pair(dot(34,29,12,G)+eye(34,29))+line('M43 43Q50 50 57 43'),M));
push('月兔號','月兔飛過金色月牙，留下星光。',2,rose,pod(pair(egg(38,28,8,23,W)+line('M38 12V30','#ff94ae',4))+egg(50,45,25,16,W)+pairEyes(39,43),M)+gem(12,33,12,M)+gem(86,25,9));
push('星雲母艦','懸浮的星核藏在雙環船艙。',2,vio,pod(dot(50,42,28,T)+gem(50,40,20,B),B)+pair(path('M18 59L7 34L30 53Z',M))+pair(line('M25 82L22 90','#92ffff',4)));
push('竹林機兵','圓耳與黑眼圈，腳踩竹節彈簧。',1,leaf,limbs+pair(dot(28,25,12,T))+egg(50,43,30,25,W)+pair(dot(36,42,9,T)+dot(37,40,3,W,'none'))+dot(50,51,4,T)+path('M46 23Q56 4 74 9L64 21Z'));
push('橘子工頭','戴橘色工程帽的小小修理師。',1,sun,limbs+path('M23 30H77V63Q50 78 23 63Z',W)+pairEyes(37,50)+path('M18 39V33H24Q26 10 50 10Q74 10 76 33H82V39Z')+line('M50 10V26',M,7));
push('冰河騎士','水晶雙肩甲，胸前亮起騎士紋。',2,ice,limbs+pair(path('M33 42L5 30L10 56L30 62Z',B))+path('M21 32L50 8L79 32L68 68L50 79L32 68Z')+visor+path('M50 7L61 26L50 39L39 26Z',M));
push('瓢蟲小隊','斑點甲殼與金色小腳。',1,sun,legs+egg(50,46,25,33,G)+line('M50 15V56')+pair(dot(39,34,6,T))+egg(50,63,23,16,T)+pair(dot(40,63,5,W)));
push('棉花小蛛','蓬鬆白毛裡探出一雙好奇眼睛。',1,rose,legs+rot(8,dot(50,31,11,W))+dot(50,50,24,G)+pairEyes(39,49)+line('M44 60Q50 65 56 60'));
push('翡翠蛛后','王冠和切面腹甲，倒掛時也閃亮。',2,aqua,legs+path('M22 40L50 12L78 40L65 76L50 87L35 76Z')+visor+path('M31 34L26 9L42 19L50 5L58 19L74 9L69 34Z',M)+gem(50,70,9));
push('燕尾鏢','分叉尾翼，尖端標出飛行方向。',1,leaf,path('M8 14L95 50L8 86L27 50Z')+path('M9 15L65 50L9 85L45 50Z',T)+gem(71,50,9));
push('珊瑚箭魚','鋸齒背鰭指向前方。',1,rose,path('M9 30L28 40L47 30L37 14L70 31L94 50L44 69L29 60L9 72L18 50Z')+eye(60,45)+line('M36 47L30 55',W));
push('雙月光刃','兩片月牙包住高速旋轉的箭心。',2,vio,path('M13 8Q67 16 95 50Q67 84 13 92L41 64L8 50L41 36Z')+path('M51 30L79 50L51 70L59 50Z',M)+gem(34,50,10,B));
push('深海渦輪','三葉渦輪跟著重力球滾動。',1,aqua,dot(50,50,42,T)+rot(3,path('M49 45Q20 37 29 15Q50 5 69 17Q45 18 49 45Z'))+dot(50,50,11,M));
push('星圖羅盤','指針旋轉，外圈刻有八道金線。',2,vio,dot(50,50,43,M)+dot(50,50,36,G)+rot(8,line('M50 18V24',W,4))+path('M66 21L59 55L34 79L41 45Z',F)+dot(50,50,6,W));
push('雪晶雪球','冰晶結成六角雪花。',2,ice,dot(50,50,43,G)+dot(50,50,35,T)+rot(6,line('M50 50V19M40 26L50 35L60 26','#a5ffff',5))+dot(50,50,9,W));
push('蜂蜜吊艙','蜜蜂雙翼懸在吊環裡。',1,sun,orbit(-40)+pair(egg(29,29,14,12,B))+egg(50,55,27,23,M)+pairEyes(37,51)+line('M29 64Q50 70 71 64',ink,6));
push('雙子衛星','大小兩顆星球共用一條軌道。',1,aqua,orbit(30)+dot(41,43,26,G)+dot(68,63,17,M)+eye(38,41)+eye(67,63)+gem(23,26,10));
push('月光沙漏','流沙在兩顆星之間來回流動。',2,rose,orbit(-28)+path('M26 15H74L61 45V55L74 85H26L39 55V45Z',B)+path('M35 30H65L50 52ZM33 79L50 61L67 79Z',M)+pair(dot(23,17,6,G))+line('M25 15H75M25 85H75',ink,6));
push('檸檬潛艇','圓舷窗旁有一支小潛望鏡。',1,sun,scope+hull+cockpit+dot(36,51,7,B));
push('泡泡河豚','鼓起臉頰的圓滾滾河豚。',1,leaf,path('M17 41L5 30V69L22 56L30 81L43 72L64 85L73 69L92 66L86 49L94 32L73 34L59 14L48 25L25 17Z')+egg(53,51,34,28,G)+eye(69,44)+dot(84,57,5,M)+pair(dot(41,41,3,W,'none')));
push('深淵燈魚','額頭的小燈照亮深海。',2,vio,line('M49 32Q53 1 79 17',ink,6)+dot(82,18,9,M)+hull+eye(66,45)+path('M58 59L69 68L77 56Z',W)+fin);
push('冰洋獨角鯨','螺旋金角與冰藍尾鰭。',2,ice,path('M8 17Q22 15 24 40Q78 9 87 54Q90 81 50 80Q18 78 19 42Q4 48 4 33L16 30Z')+path('M63 32L92 9L78 42Z',M)+eye(67,49)+path('M31 62Q53 72 87 58Q75 87 41 77Z',W)+gem(37,44,8));
push('磁極夾','紅藍雙極夾住方向核心。',1,sun,path('M9 18H33V56Q50 77 67 56V18H91V58C91 103 9 103 9 58Z')+path('M67 18H91V53H67Z',B)+pair(line('M11 28H31',W,6)));
push('翡翠浮標','環形浮標捕捉磁軌訊號。',1,leaf,egg(50,50,36,38,G)+pair(path('M25 37L5 24V76L25 63Z',M)));
push('雷鳴電樞','兩道閃電環抱磁力核心。',2,vio,dot(50,50,35,G)+pair(path('M35 8L7 47H20L10 82L38 51H26Z',M))+gem(52,17,11,W));
push('極地星門','水晶門柱與星環鎖定軌道。',2,ice,orbit(42)+orbit(-42)+pair(path('M29 22L17 8L6 50L17 92L29 78Z',B))+dot(50,50,32,G));


// 流星的圓心固定在 (65,50)，尾焰只標示移動方向。
const cometEyes=eye(59,50)+eye(77,50);
push('泡泡彗星','泡泡拖出水花，空中再點一下就急降。',1,aqua,
 path('M53 24Q18 15 6 32Q29 32 32 43Q20 41 4 56Q25 51 39 72L61 76Z',B)+
 dot(14,72,6,G,ink,3)+dot(22,25,5,W,ink,3)+dot(65,50,29,G,ink,4)+
 line('M44 43Q47 31 61 28',W,5)+dot(48,62,4,W)+cometEyes);
push('櫻花快遞','花瓣隨風飄，點一下跳起再點急降。',1,rose,
 path('M57 35Q18 12 4 24Q14 44 42 46Q20 42 9 68Q31 74 59 60Z',G)+
 path('M39 40Q24 19 47 21Q64 5 76 23Q100 20 91 44Q105 65 83 69Q70 91 54 75Q28 78 39 57Z')+
 egg(66,51,23,20,'#fff2db')+cometEyes+dot(65,27,5,M,ink,2));
push('熔岩小龍','小龍噴出火焰，急降時尾焰朝上。',2,sun,
 path('M56 26Q31 33 15 13Q12 32 26 40Q17 47 3 40Q10 65 31 63L19 77Q34 80 59 69Z',F)+
 path('M47 42Q36 51 21 52Q32 64 51 60Z',M,'none')+
 path('M48 32Q30 34 32 14Q45 24 56 22Q93 17 94 52Q97 79 65 79Q28 78 40 41Z')+
 path('M44 43L23 33Q22 58 44 61Z',T)+line('M53 39L62 43M84 38L75 43',ink,5)+cometEyes+
 egg(72,64,17,8,M)+dot(67,63,2,ink)+dot(79,63,2,ink));
push('銀河領航員','戴上星環頭盔，空中再點一下往下衝！',2,vio,
 line('M9 36H56M19 63H57',ink,12)+line('M9 36H56M19 63H57','#97fcff',6)+gem(12,64,9)+
 dot(65,50,30,G,ink,4)+path('M46 37Q76 27 92 40L92 55Q65 70 45 57Z',T)+
 line('M58 45V52M77 43V50','#9cffff',6)+path('M39 49Q10 73 51 70Q79 67 96 51Q92 68 55 78Q3 83 39 49Z',M,ink,3)+gem(42,28,11));

const grades=['普通','稀有','史詩','傳說'],tone=['#7cebd8','#77caff','#d69eff','#ffd06b'],names={meteor:'流星',sub:'潛艇',flux:'磁軌',hat:'方塊',ship:'飛行船',ufo:'飛碟',ball:'重力球',swing:'鞦韆',wave:'波浪',robot:'機器人',spider:'蜘蛛'};
// 更新途中若仍連到舊版目錄，只顯示有對應價格與欄位的品項。
if(bag.slots.length<merch.length)merch.length=bag.slots.length;
const ready=i=>merch[i]?.[3].naturalWidth>0;
function hat(c,d,i=bag.worn.hat,skin=skinIdx){
 if(!ready(i))return;
 c.save();c.scale(1,d<0?-1:1);const width=i===2?56:50;
 const top=[-44,-44,-35,-48,-43,-42,-43,-44][i]-(skin===8&&i!==2?5:0);
 c.drawImage(merch[i][3],-width/2,top,width,width);c.restore()
}
function form(c,p,t,i=bag.worn[p.sub?'sub':p.flux?'flux':p.mode],held=holding){
 const m=p.sub?'sub':p.flux?'flux':p.mode;if(!ready(i)||p.wheel||bag.slots[i]!==m)return false;
 c.save();

 if(m==='meteor'){
  c.scale(1,p.gdir<0?-1:1);
  c.rotate(Math.atan2(-p.vy*(p.gdir<0?-1:1),500));
  c.drawImage(merch[i][3],-37.7,-29,58,58);
  c.restore();return true
 }
 if(m==='sub')c.rotate(-p.vy/1700);
 else if(m==='wave')c.rotate(Math.atan2(-p.vy,430));
 else if(m==='ball')c.rotate(p.rot);
 else{
  c.scale(1,p.gdir<0?-1:1);
  if(m==='ship'||m==='swing')c.rotate(Math.max(-.48,Math.min(.48,-p.vy*p.gdir/950)));
  if(m==='ship'){c.fillStyle=i===8?'#2fffea':'#ff882e';c.beginPath();c.moveTo(-16,-3);c.lineTo(-34-Math.sin(t*36)*5,1);c.lineTo(-16,6);c.fill()}
  if(m==='robot'&&p.grounded)c.scale(1,1+.035*Math.sin(t*25))
 }
 if((m==='sub'||m==='wave'||m==='ball')&&p.gdir<0)c.scale(1,-1);
 const z=m==='ship'||m==='sub'?53:m==='ball'?43:46;
 c.drawImage(merch[i][3],-z/2,-z/2,z,z);
 if(m==='sub'){c.fillStyle='#a9efff';for(let j=0;j<3;j++){c.beginPath();c.arc(-26-j*7,-3-j*3+Math.sin(t*8+j)*2,2.6-j*.65,0,7);c.fill()}}
 if(m==='flux'){
  const up=p.flux?held:p.vy>0;
  c.fillStyle='#11152e';c.beginPath();c.arc(0,0,12,0,7);c.fill();c.strokeStyle=up?'#fff663':'#96ffff';c.lineWidth=2;c.stroke();
  c.scale(1,(up?1:-1)*(p.gdir<0?-1:1));c.fillStyle=c.strokeStyle;c.beginPath();c.moveTo(0,-8);c.lineTo(8,5);c.lineTo(-8,5);c.fill()
 }
 c.restore();return true
}
let fitting341;
window.Gear324={hat,form,covered:()=>ready(fitting341??bag.worn.hat),
 snapshot349(){
  const worn=Object.freeze({...bag.worn}),skin=skinIdx;
  return Object.freeze({
   hat:(c,d)=>hat(c,d,worn.hat??-1,skin),
   covered:()=>ready(worn.hat),
   form:(c,p,t,held=holding)=>form(c,p,t,worn[p.sub?'sub':p.flux?'flux':p.mode]??-1,held)
  });
 }
};
const style=document.createElement('style');
style.textContent=`
#forgeOpen{margin:10px auto 0;display:flex;align-items:center;justify-content:center;gap:10px;color:#15133a;font-weight:950;font-size:19px;border:2px solid #fff3c8;border-radius:16px;min-height:48px;padding:5px 22px;background:linear-gradient(115deg,#ffe679,#ffb855);box-shadow:0 4px #b64d28,0 4px 18px #ef9c3233}
#forgeOpen small{font-size:13px;border-radius:9px;padding:2px 7px;background:#502454;color:#fff}
#forge{--tone:#7cebd8;position:fixed;inset:0;margin:auto;width:min(1040px,98vw);height:min(740px,97dvh);max-width:100vw;max-height:100%;padding:0;border-radius:24px;border:1px solid #7181bd;background:radial-gradient(ellipse at top left,#262754,#0c112b 70%);color:#fff;text-align:left;overflow:hidden;font-family:inherit}
#forge::backdrop{background:#03061bed;backdrop-filter:blur(5px)}
#forge *{box-sizing:border-box}
#forge button{font:inherit;font-weight:800;cursor:pointer;line-height:1.3;color:inherit;border:1px solid #65749d;border-radius:13px;background:#242951;padding:8px;min-height:39px}
#forge button:focus-visible{outline:3px solid white;outline-offset:-4px}
#forge .fTop,#forge .fTabs,#forge .fMoney,#forge .fInfo{display:flex;align-items:center;gap:9px}
#forge .fTop{padding:0 20px;height:64px;border-bottom:1px solid #60679c55}
#forge .fTop strong{font-size:24px;font-weight:950;letter-spacing:1px}
#forge svg,#forgeOpen svg{width:1.2em;height:1.2em;vertical-align:middle}
#forge .fMoney{margin-left:auto;color:#ffe782;font-size:17px;font-weight:900;padding:6px 12px;border-radius:30px;background:#080b2380;gap:5px}
#forge .fBody{display:grid;grid-template-columns:39% 1fr;height:calc(100% - 64px);padding:16px;gap:18px}
#forge .fLeft,#forge .fRight{min-height:0;min-width:0;display:flex;flex-direction:column;gap:10px}
#forge .fLeft{border:1px solid color-mix(in srgb,var(--tone),transparent 55%);background:#0a1029;border-radius:20px;overflow:auto;padding:14px;text-align:center}
#forge .fStage{position:relative;min-height:110px;flex:1;overflow:hidden;border-radius:14px;background:radial-gradient(ellipse at 50% 48%,color-mix(in srgb,var(--tone) 24%,#0d1531),#0c112b 74%)}
#forge canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
#forge .fTag{display:flex;justify-content:center;gap:10px;font-weight:800;color:var(--tone);font-size:15px}
#forge .fInfo{flex-direction:column;gap:4px}
#forge .fName{font-size:26px;font-weight:950;letter-spacing:1px}
#forge .fDesc{font-size:15px;color:#cfdbf3;min-height:2.7em;line-height:1.4}
#forge .fBtns{display:grid;grid-template-columns:1fr 2fr;gap:8px}
#forge .fBuy{background:var(--tone);color:#13102e;font-size:17px;border:none;min-height:46px}
#forge .fTip{color:#bdc9eb;font-size:14px;min-height:1.35em}
#forge .fTabs button{flex:1;font-size:17px;white-space:nowrap}
#forge .fTabs [aria-pressed=true]{background:#dcf6ff;color:#141536;border-color:white}
#forge .fGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:max-content;gap:10px;overflow-y:auto;align-content:start;flex:1;min-height:0;overscroll-behavior:contain;padding:2px;touch-action:pan-y}
#forge .fTile{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 4px;font-size:16px;background:linear-gradient(155deg,#263157,#111635);border:1px solid #454b75;min-height:max-content}
#forge .fTile[aria-pressed=true]{border-color:var(--h);box-shadow:inset 0 0 0 2px var(--h);background:radial-gradient(circle at 50% 35%,#425384,#171e40)}
#forge .fTile img{width:min(98px,88%);height:clamp(60px,12vh,104px);object-fit:contain;filter:drop-shadow(0 4px 5px #090c21)}
#forge .fTile small{font-size:13px;align-self:start;margin-left:6px;color:var(--h)}
#forge .fTile span{color:#ffdc77;font-size:15px}
#forge .fTile .fOn{color:#75f8d4}
#forge .fNote{font-size:14px;color:#bbc7eb;line-height:1.4;text-align:center}
@media(max-width:850px){#forge .fBody{padding:10px;gap:10px;grid-template-columns:40% 1fr}#forge .fGrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(orientation:portrait){#forge .fBody{grid-template-columns:1fr;grid-template-rows:45% 1fr}#forge .fGrid{grid-template-columns:repeat(4,minmax(0,1fr))}#forge .fLeft{gap:5px;padding:8px}#forge .fDesc{min-height:0}#forge .fStage{min-height:82px}}
@media(max-width:600px) and (orientation:portrait){#forge .fGrid{grid-template-columns:repeat(2,minmax(0,1fr))}#forge .fTop{gap:5px;padding:0 9px;height:51px}#forge .fTop strong{font-size:18px}#forge .fMoney{font-size:14px;padding:4px 7px}#forge .fBody{height:calc(100% - 51px);grid-template-rows:46% 1fr;padding:7px;gap:7px}#forge .fName{font-size:20px}#forge .fDesc{font-size:14px}#forge .fTabs button{font-size:15px}#forge .fRight{gap:6px}#forge .fLeft{gap:3px}#forge .fTip,#forge .fNote{font-size:13px}}
@media(max-height:520px) and (orientation:landscape){#forge{height:100dvh;width:100vw;border-radius:0}#forge .fTop{height:44px;padding:0 12px}#forge .fTop strong{font-size:19px}#forge .fBody{height:calc(100% - 44px);padding:6px;gap:8px;grid-template-columns:40% 1fr}#forge .fLeft{padding:5px;gap:3px}#forge .fStage{min-height:72px}#forge .fGrid{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}#forge .fDesc{display:none}#forge .fInfo{flex-direction:row;justify-content:center;gap:8px}#forge .fName{font-size:17px}#forge .fTag,#forge .fNote,#forge .fTip{font-size:13px}#forge .fTile{font-size:14px}#forge .fRight{gap:4px}#forge .fTile img{height:52px}#forge .fTabs button,#forge .fBtns button,#forge .fTop button{min-height:34px;font-size:15px;padding:5px}}
#forge .fTile>*{flex-shrink:0}
@media(orientation:portrait) and (min-width:601px){
 #forge{height:min(1000px,96dvh)}
 #forge .fTile img{height:90px}
}
@media(orientation:landscape) and (max-height:520px){
 #forge .fGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 #forge .fTile{display:grid;grid-template-columns:34% 1fr;grid-template-rows:auto auto auto;column-gap:3px;row-gap:0;align-items:center;text-align:left;padding:4px 5px;line-height:1.15}
 #forge .fTile img{grid-row:1/4;grid-column:1;width:100%;height:55px}
 #forge .fTile small{margin:0;font-size:12px}
 #forge .fTile b{font-size:15px}
 #forge .fTile span{font-size:14px}
 #forge .fTile>*:not(img){grid-column:2}
}
@media(orientation:landscape) and (max-height:320px){#forge .fNote{display:none}#forge .fLeft{gap:1px}#forge .fTip{font-size:12px}}
@media(orientation:portrait) and (max-height:690px){#forge .fDesc{display:none}#forge .fInfo{flex-direction:row;justify-content:center}#forge .fName{font-size:17px}}
@media(orientation:landscape) and (min-width:680px) and (min-height:340px) and (max-height:520px){
 #forge .fGrid{gap:4px}
 #forge .fTile{grid-template-columns:32% 1fr 31%;grid-template-rows:1fr 1fr;height:clamp(50px,calc((100dvh - 134px)/4),72px);padding:3px 5px;column-gap:0}
 #forge .fTile img{grid-row:1/3;max-height:100%;height:clamp(41px,calc((100dvh - 180px)/4),64px)}
 #forge .fTile small{grid-column:2/4!important;align-self:center}
 #forge .fTile b{white-space:nowrap;font-size:14px}
 #forge .fTile span{grid-column:3!important;grid-row:2;font-size:13px;text-align:right;padding-right:2px}
 #forge .fTile span svg{width:1em;height:1em}
}
#forge .fTile b{letter-spacing:0}
#forge[data-form="meteor"] .fDesc{display:block;min-height:0;font-size:14px}
#forge .fTile:active{background:#4a5184}
#forge .fTile[aria-pressed=true] small{font-weight:950}
#forge .fBuy:active{filter:brightness(1.2)}
`;
document.head.append(style);
const btn=document.createElement('button');btn.id='forgeOpen';btn.innerHTML=icon('palette')+' 節奏工坊';$('#btn-continue').parentElement.after(btn);
const d=document.createElement('dialog');d.id='forge';d.setAttribute('aria-label','節奏工坊');
d.innerHTML=`<header class="fTop"><strong>節奏工坊</strong><div class="fMoney"></div><button class="fClose">完成</button></header>
<div class="fBody"><section class="fLeft"><div class="fStage"><canvas width="600" height="420"></canvas></div>
<div class="fInfo"><div class="fTag"></div><div class="fName"></div></div><div class="fDesc"></div>
<div class="fBtns"><button class="fJump">試跳</button><button class="fBuy"></button></div>
<div role="status" class="fTip"></div></section>
<section class="fRight"><nav class="fTabs"><button>方塊配件</button><button>變身造型</button><button>我的收藏</button></nav>
<select class="fKind" aria-label="選擇變身形態" hidden></select><div class="fGrid"></div><div class="fNote">${bag.trial?'測試帳號的裝備只保存在這台裝置':'與跳躍特效共用節奏金幣，裝備不影響能力'}</div></section></div>`;
document.body.append(d);
const el=k=>d.querySelector('.f'+k), c=d.querySelector('canvas'),v=c.getContext('2d'),grid=el('Grid');
const kind=el('Kind');
kind.style.cssText='flex:none;background:#202b52;color:white;font:bold 16px system-ui;border:1px solid #859de5;border-radius:10px;padding:5px 10px;width:100%';
for(const m of new Set(bag.slots.slice(8)))kind.add(new Option(names[m]+'　稀有 2 款・史詩 2 款',m));
kind.onchange=()=>{if(busy)return;selected=bag.slots.indexOf(kind.value);grid.scrollTop=0;repaint()};
let tab=0,selected=0,raf=0,jumped=-4,clock=0,last=0;
const lite=!!parent.liteOn?.();const reduced=()=>lite||matchMedia('(prefers-reduced-motion: reduce)').matches;
let actionStart=-9000,stillPose=false;
const noMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function stopAction(){actionStart=-9000;stillPose=false}
const cues={meteor:'跳起再急降',hat:'跳起翻轉',ship:'俯衝拉升',sub:'下潛上浮',flux:'磁軌換向',swing:'擺盪翻轉',robot:'蓄力高跳',ball:'翻轉重力',ufo:'連跳兩次',wave:'折線飛行',spider:'上下瞬移'};
function tryAction(){
 const m=bag.slots[selected];actionStart=performance.now();
 stillPose=noMotion()&&!stillPose;
 el('Tip').textContent=(noMotion()?(stillPose?'動作定格':'恢復原姿勢'):'動作預覽')+'・'+cues[m]+'（免費）';
 el('Jump').textContent=stillPose?'恢復姿勢':m==='hat'?'試跳':'試動作';
 animate()
}

function preview(now){
 if(!d.open||document.hidden)return;
 raf=requestAnimationFrame(preview);
 const age=Math.max(0,(now-actionStart)/1000);
 if(now-last<(reduced()&&(noMotion()||age>1.2)?150:lite?48:30))return;
 clock+=Math.min(50,now-last)/1000;last=now;
 const t=reduced()?0:clock,i=selected,m=bag.slots[i],accent=tone[merch[i][2]];
 const w=c.clientWidth,h=c.clientHeight,k=Math.min(2,devicePixelRatio||1);
 if(!w||!h)return;
 if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}
 v.setTransform(k,0,0,k,0,0);v.clearRect(0,0,w,h);
 v.lineWidth=1;v.strokeStyle=accent+'32';v.beginPath();
 for(let a=-8;a<=8;a++){v.moveTo(w/2+a*w/12,h*.69);v.lineTo(w/2+a*w/6,h)}
 for(let a=0;a<5;a++){const y=h*(.69+.31*((a+t*2)%5/5)**2);v.moveTo(0,y);v.lineTo(w,y)}v.stroke();
 for(let a=0;a<25;a++){v.fillStyle=a%3?'#ffffff99':accent;v.fillRect(w*((a*.617+t*.017)%1),h*(.06+((a*19)%29)/47),a%4?1.5:3,2)}
 const x=w/2,y=h*.79,z=Math.min(w/98,h/114);
 v.save();v.translate(x,y);v.scale(z,z);
 for(const radius of [34,28,18]){v.beginPath();v.ellipse(0,0,radius,radius*.19,0,0,Math.PI*2);v.strokeStyle=accent;v.lineWidth=.65;v.fillStyle=accent+'22';v.fill();v.stroke()}
 const manual=noMotion()?stillPose:age>=0&&age<1.16;
 const p=manual?(noMotion() ? .36 : Math.min(1,age/1.16)):reduced()?1:Math.min(1,(clock-jumped)/.72);
 const leap=Math.sin(Math.PI*p),a=leap*(manual?30:10),sweep=Math.sin(2*Math.PI*p);
 if(manual){
  v.strokeStyle=accent;v.lineWidth=1.4;v.beginPath();v.ellipse(0,0,19+leap*19,4+leap*5,0,0,7);v.stroke();
  v.fillStyle=accent;for(const side of [-1,1])for(let l=0;l<3;l++)v.fillRect(side*(29+l*5),-10-a*(.3+l*.4),1.6,6)
 }
 if(m==='hat'){
  v.translate(0,-19-a);v.rotate(noMotion()?(manual?-.38:0):p*Math.PI*2);

  const original=ctx,armor=wear317,crown=crown325,moon=window.moon383,core=window.core392;try{fitting341=i;ctx=v;wear317=crown325=window.moon383=window.core392=false;drawCubeFace(0,0,38,1)}finally{fitting341=undefined;ctx=original;wear317=armor;crown325=crown;window.moon383=moon;window.core392=core}
  hat(v,1,i)
 }else{
  const fly=['ship','ufo','wave','swing','sub','flux'].includes(m);
  let dx=0,dy=-21-a-(fly?9+Math.sin(t*3)*4:0),vy=fly?Math.sin(t*3)*190:0,dir=1,rot=t*1.6;
  if(manual){
   dx=16*sweep;
   if(m==='ship'||m==='sub'){dx=-24*sweep;dy=-36-23*Math.sin(2*Math.PI*p-.4)*leap;vy=650*Math.cos(2*Math.PI*p-.4)}
   if(m==='ufo'){dy=-28-34*Math.abs(Math.sin(2*Math.PI*p));dx=-20*Math.cos(Math.PI*p)*leap}
   if(m==='wave'){dy=-30-33*(1-Math.abs((p*4)%2-1));vy=(Math.floor(p*4)%2?-1:1)*490;dx=(p-.5)*60*leap}
   if(m==='robot'){dy=p<.2?-20+4*Math.sin(p*5*Math.PI):-20-38*Math.sin((p-.2)/.8*Math.PI);dx=0}
   if(m==='ball'||m==='spider'){const top=p>.22&&p<.75;dy=m==='ball'?-22-42*leap:-22-(top?42:0);dir=top?-1:1;rot=4*Math.PI*p;
    v.fillStyle=accent;v.fillRect(-33,-87,66,2);if(m==='spider'){v.fillRect(dx-1,-76,2,69)}}
   if(m==='swing'){dy=-40+16*Math.cos(p*4*Math.PI);vy=470*sweep;dx=24*sweep;dir=p>.25&&p<.75?-1:1}
   if(m==='meteor'){
    // 起跳後在空中再點一次，立刻改成向下衝。
    const q=Math.min(p/.52,1);
    dx=36*(p-.5);dy=-21-(p<.52?43*q*(2-q):43*Math.max(0,1-(p-.52)/.27));
    vy=p<.52?1030*(1-q):p<.79?-1140:0
   }
   if(m==='flux'){dy=-24-40*leap;vy=p<.5?280:-280;dx=0}
  }
  v.translate(dx,dy);form(v,{mode:m,rot,vy,gdir:dir,grounded:!leap},t,i)

 }
 v.restore();
 if(merch[i][2]>=2){
  for(let n=0;n<4;n++){
   const a=t*.7+Math.PI*n/2,r=(.5+.5*Math.sin(t*4+n*7))*4+1;
   v.save();v.translate(w*.5+Math.cos(a)*Math.min(w*.4,z*41),h*.47+Math.sin(a)*h*.33);v.fillStyle=n%2?accent:'#fff';v.beginPath();v.moveTo(0,-r*1.6);v.lineTo(r*.3,-r*.3);v.lineTo(r,0);v.lineTo(r*.3,r*.3);v.lineTo(0,r*1.6);v.lineTo(-r*.3,r*.3);v.lineTo(-r,0);v.lineTo(-r*.3,-r*.3);v.fill();v.restore()
  }
 }
}
function repaint(msg=''){stopAction();
 const i=selected,[name,desc,g]=merch[i],slot=bag.slots[i],owned=bag.owned.includes(i),on=bag.worn[slot]===i&&!(slot==="hat"&&(wear317||crown325||window.moon383||window.core392));
 d.dataset.form=slot;d.style.setProperty('--tone',tone[g]);el('Money').innerHTML=icon('coin')+(bag.trial?' 試用 ':' 節奏金幣 ')+bag.money.toLocaleString();
 el('Name').textContent=name;el('Tag').textContent=grades[g]+' ・ '+names[slot];el('Desc').textContent=desc;
 el('Jump').textContent=slot==='hat'?'試跳':'試動作';
 el('Buy').textContent=on?'卸下':owned?'換上':bag.costs[i].toLocaleString()+' 枚・購買';
 el('Tip').textContent=msg||(slot==='hat'&&(wear317||crown325||window.moon383||window.core392)?'換上配件會收起魔王造型':on?'已裝備，進關卡就看得到':owned?'已收藏，隨時可以換上':'免費試穿，購買後自動換上');
 kind.hidden=tab!==1;if(tab===1)kind.value=bag.slots[selected];
 const scroll=grid.scrollTop;grid.textContent='';
 el('Tabs').querySelectorAll('button').forEach((node,n)=>{node.setAttribute('aria-pressed',n===tab);node.onclick=()=>{if(busy)return;if(n===2&&!bag.owned.length){el('Tip').textContent='還沒有收藏，先選一件喜歡的商品吧！';return}tab=n;selected=n===2?bag.owned[0]:n*8;grid.scrollTop=0;repaint()}});
 merch.map((_,n)=>n).sort((a,b)=>tab===1?bag.costs[a]-bag.costs[b]:a-b).forEach(n=>{const [title,,tier,img]=merch[n];
  if(tab===2?!bag.owned.includes(n):tab===0?n>=8:bag.slots[n]!==kind.value)return;
  const node=document.createElement('button'),wear=bag.worn[bag.slots[n]]===n&&!(n<8&&(wear317||crown325||window.moon383||window.core392));
  node.className='fTile';node.dataset.item=n;node.style.setProperty('--h',tone[tier]);node.setAttribute('aria-pressed',i===n);
  node.innerHTML='<small>'+grades[tier]+' ・ '+names[bag.slots[n]]+'</small><img alt="" src="'+img.src+'"><b>'+title+'</b><span class="'+(wear?'fOn':'')+'">'+(wear?'已裝備':bag.owned.includes(n)?'已收藏':icon('coin')+' '+bag.costs[n].toLocaleString())+'</span>';
  node.onclick=()=>{if(busy)return;selected=n;jumped=clock;repaint()};grid.append(node)
 });
 grid.scrollTop=scroll
}
const kindSelect341=v=>kind.disabled=v;let busy=false;
el('Buy').onclick=async()=>{
 if(busy||!d.open)return;
 const i=selected,kind=bag.worn[bag.slots[i]]===i&&!(i<8&&(wear317||crown325||window.moon383||window.core392))?'off':bag.owned.includes(i)?'equip':'buy';
 if(kind==='buy'&&bag.money<bag.costs[i]){el('Tip').textContent='還差 '+(bag.costs[i]-bag.money)+' 枚節奏金幣';return}
 busy=true;kindSelect341(true);el('Buy').disabled=true;el('Tip').textContent='確認中…';
 try{
  const next=await window.Studio324(kind,i);
  if(!next){bag=window.Studio324()||bag;repaint('交易未完成，請確認連線與餘額');return}
  bag=next;
  if(kind!=='off'&&i<8){wear317=crown325=window.moon383=window.core392=false;window.JieZouArmor325?.(0)}
  syncResources();buildFx298();sfx.gem();jumped=clock;repaint(kind==='off'?'已卸下':(kind==='buy'?'已購買並換上':'已換上')+'「'+merch[i][0]+'」')
 }catch(e){repaint('請重新開啟工坊確認裝備')}
 finally{setTimeout(()=>{kindSelect341(false);busy=false;el('Buy').disabled=false},450)}
};

el('Jump').onclick=tryAction;
function animate(){cancelAnimationFrame(raf);if(d.open&&!document.hidden){last=performance.now()-180;raf=requestAnimationFrame(preview)}}
btn.onclick=()=>{const v=window.Studio324();if(busy||!v||state!=='menu')return;bag=v;d.showModal();repaint();animate()};
el('Close').onclick=()=>d.close();
d.addEventListener('close',()=>{animate();buildCards();btn.focus({preventScroll:true})});
d.addEventListener('keydown',e=>e.stopPropagation());
document.addEventListener('visibilitychange',()=>{stopAction();animate()})
})();
