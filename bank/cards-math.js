/* 考前學習卡・數學第 5～8 單元（老師已核對內容，請勿改寫文字、數字和圖）
   {1/4} 要畫成上下分數；**文字** 是重點；a 是正確選項的位置（從 0 開始）；open 是開放日期 */
window.STUDY_CARDS=Object.assign(window.STUDY_CARDS||{},{
 "math": {
  "name": "數學",
  "exam": "2027-01-13",
  "units": [
   {
    "id": "m5",
    "uk": "u5",
    "no": 5,
    "name": "比和比值",
    "color": "#7048e8",
    "open": "2026-12-26",
    "cards": [
     {
      "id": "m5-1",
      "title": "比",
      "key": "表示兩個數量的關係，叫作**比**。",
      "example": "1 杯濃茶對 2 杯開水，記作 1：2，讀作「一比二」。1 是**前項**，2 是**後項**。",
      "warn": "誰「對」誰，誰就寫前面。順序不能顛倒。",
      "svg": "<svg viewBox=\"0 0 320 92\" role=\"img\"><path d=\"M40 14h40l-6 52h-28z\" fill=\"#c77b3b\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"120\" y=\"50\" font-size=\"34\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">：</text><path d=\"M160 14h40l-6 52h-28z\" fill=\"#d9f0fb\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M220 14h40l-6 52h-28z\" fill=\"#d9f0fb\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"60\" y=\"88\" font-size=\"16\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">濃茶</text><text x=\"212\" y=\"88\" font-size=\"16\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">開水</text></svg>",
      "quiz": [
       {
        "q": "盒子裡有 7 顆草莓糖、5 顆葡萄糖。葡萄糖對草莓糖的數量比是？",
        "opts": [
         "7：5",
         "5：7",
         "5：12"
        ],
        "a": 1,
        "why": "先說葡萄糖，所以 5 寫前面：5：7。"
       },
       {
        "q": "一個班有 13 個男生、15 個女生。男生對女生的人數比，前項是多少？",
        "opts": [
         "15",
         "28",
         "13"
        ],
        "a": 2,
        "why": "先說男生，所以記作 13：15，前項是 13。"
       }
      ]
     },
     {
      "id": "m5-2",
      "title": "比值",
      "key": "前項 ÷ 後項 ＝ **比值**",
      "example": "5 包泡麵 39 元，價錢對包數的比是 39：5，比值是 39÷5＝{39/5}（或 7.8）。",
      "warn": "比值是一個**數**，不是比。可以用分數或小數表示。",
      "svg": "<svg viewBox=\"0 0 320 84\" role=\"img\"><text x=\"60\" y=\"50\" font-size=\"30\" fill=\"#7048e8\" text-anchor=\"middle\" font-weight=\"600\">39：5</text><line x1=\"115\" y1=\"40\" x2=\"175\" y2=\"40\" stroke=\"#333\" stroke-width=\"4\" /><path d=\"M175 40l-12 -7v14z\" fill=\"#333\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"250\" y=\"50\" font-size=\"30\" fill=\"#7048e8\" text-anchor=\"middle\" font-weight=\"600\">39 ÷ 5</text></svg>",
      "quiz": [
       {
        "q": "3：4 的比值是多少？",
        "opts": [
         "{4/3}",
         "{3/4}",
         "{3/7}"
        ],
        "a": 1,
        "why": "前項除以後項：3÷4＝{3/4}。"
       },
       {
        "q": "5：8 的比值是多少？",
        "opts": [
         "{5/8}",
         "{8/5}",
         "{5/13}"
        ],
        "a": 0,
        "why": "前項除以後項：5÷8＝{5/8}。"
       }
      ]
     },
     {
      "id": "m5-3",
      "title": "相等的比",
      "key": "比值相等的比，叫作**相等的比**。",
      "example": "5：3＝10：6＝15：9。前項和後項**同乘以**或**同除以**一個不等於 0 的整數，比會相等。",
      "warn": "同加、同減不能保證比值相同。",
      "svg": "<svg viewBox=\"0 0 320 140\" role=\"img\"><text x=\"70\" y=\"82\" font-size=\"28\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">5：3</text><text x=\"245\" y=\"82\" font-size=\"28\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">10：6</text><text x=\"157\" y=\"82\" font-size=\"26\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">＝</text><path d=\"M52 52C80 24 190 24 226 52\" fill=\"none\" stroke=\"#d6336c\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M90 96C120 124 230 124 262 96\" fill=\"none\" stroke=\"#d6336c\" stroke-width=\"3\" stroke-linejoin=\"round\"/><text x=\"139\" y=\"22\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">×2</text><text x=\"178\" y=\"137\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">×2</text></svg>",
      "quiz": [
       {
        "q": "哪一個比和 12：18 相等？",
        "opts": [
         "14：20",
         "3：2",
         "2：3"
        ],
        "a": 2,
        "why": "同除以 6，得到 2：3。14：20 是同加 2，不會相等。"
       },
       {
        "q": "哪一個比和 4：10 相等？",
        "opts": [
         "6：12",
         "2：5",
         "10：4"
        ],
        "a": 1,
        "why": "同除以 2，得到 2：5。6：12 是同加 2，不會相等。"
       }
      ]
     },
     {
      "id": "m5-4",
      "title": "最簡單整數比",
      "key": "前項和後項**互質**的比，叫作**最簡單整數比**。",
      "example": "12：16 同除以最大公因數 4，得到 3：4。",
      "warn": "除完要再檢查一次：還能不能再除？",
      "svg": "<svg viewBox=\"0 0 320 84\" role=\"img\"><text x=\"65\" y=\"52\" font-size=\"28\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">12：16</text><line x1=\"125\" y1=\"44\" x2=\"195\" y2=\"44\" stroke=\"#d6336c\" stroke-width=\"4\" /><path d=\"M195 44l-12 -7v14z\" fill=\"#d6336c\" stroke=\"#d6336c\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"160\" y=\"28\" font-size=\"15\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">同除以 4</text><text x=\"250\" y=\"52\" font-size=\"30\" fill=\"#2b8a3e\" text-anchor=\"middle\" font-weight=\"600\">3：4</text></svg>",
      "quiz": [
       {
        "q": "把 45：60 化成最簡單整數比。",
        "opts": [
         "9：12",
         "3：4",
         "4：3"
        ],
        "a": 1,
        "why": "同除以最大公因數 15，得到 3：4。9：12 還可以再除以 3。"
       },
       {
        "q": "把 36：24 化成最簡單整數比。",
        "opts": [
         "18：12",
         "2：3",
         "3：2"
        ],
        "a": 2,
        "why": "同除以最大公因數 12，得到 3：2。18：12 還可以再除。"
       }
      ]
     },
     {
      "id": "m5-5",
      "title": "分數比、小數比",
      "key": "先變成**整數比**，再化成最簡單。",
      "example": "{3/4}：{2/3}＝{9/12}：{8/12}＝9：8。<br>1.6：5.6＝16：56＝2：7。",
      "warn": "分數先**通分**再乘以分母；小數看前、後項中最多有幾位小數，最多一位就同乘以 10，兩位同乘以 100，三位同乘以 1000，依此類推。",
      "svg": "<svg viewBox=\"0 0 320 92\" role=\"img\"><text x=\"88\" y=\"34\" font-size=\"18\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">分數比</text><line x1=\"130\" y1=\"28\" x2=\"190\" y2=\"28\" stroke=\"#d6336c\" stroke-width=\"4\" /><path d=\"M190 28l-12 -7v14z\" fill=\"#d6336c\" stroke=\"#d6336c\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"250\" y=\"34\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">先通分</text><text x=\"88\" y=\"76\" font-size=\"18\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">小數比</text><line x1=\"130\" y1=\"70\" x2=\"190\" y2=\"70\" stroke=\"#1c7ed6\" stroke-width=\"4\" /><path d=\"M190 70l-12 -7v14z\" fill=\"#1c7ed6\" stroke=\"#1c7ed6\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"250\" y=\"76\" font-size=\"18\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">同乘 10、100…</text></svg>",
      "quiz": [
       {
        "q": "把 0.6：1.5 化成最簡單整數比。",
        "opts": [
         "2：5",
         "6：15",
         "5：2"
        ],
        "a": 0,
        "why": "同乘以 10 變成 6：15，再同除以 3，得到 2：5。"
       },
       {
        "q": "把 {1/2}：{1/3} 化成最簡單整數比。",
        "opts": [
         "2：3",
         "3：2",
         "1：1"
        ],
        "a": 1,
        "why": "通分變成 {3/6}：{2/6}，同乘以 6，得到 3：2。"
       }
      ]
     },
     {
      "id": "m5-6",
      "title": "求未知數 □",
      "key": "前項變幾倍，後項就變**一樣的倍數**。",
      "example": "女生：男生＝4：5，女生有 12 人。12 是 4 的 3 倍，所以男生是 5×3＝15 人。",
      "warn": "找倍數，不是找「多幾個」。",
      "svg": "<svg viewBox=\"0 0 320 140\" role=\"img\"><text x=\"70\" y=\"82\" font-size=\"28\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">4：5</text><text x=\"245\" y=\"82\" font-size=\"28\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">12：□</text><text x=\"157\" y=\"82\" font-size=\"26\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">＝</text><path d=\"M52 52C80 24 190 24 222 52\" fill=\"none\" stroke=\"#d6336c\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M90 96C120 124 230 124 266 96\" fill=\"none\" stroke=\"#d6336c\" stroke-width=\"3\" stroke-linejoin=\"round\"/><text x=\"139\" y=\"22\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">×3</text><text x=\"178\" y=\"137\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">×3</text></svg>",
      "quiz": [
       {
        "q": "3：7＝□：28，□ 是多少？",
        "opts": [
         "24",
         "4",
         "12"
        ],
        "a": 2,
        "why": "28 是 7 的 4 倍，所以 □＝3×4＝12。"
       },
       {
        "q": "5：2＝30：□，□ 是多少？",
        "opts": [
         "12",
         "27",
         "75"
        ],
        "a": 0,
        "why": "30 是 5 的 6 倍，所以 □＝2×6＝12。"
       }
      ]
     },
     {
      "id": "m5-7",
      "title": "部分和全部",
      "key": "題目給的是**全部**，就先把份數**加起來**。",
      "example": "食鹽：水＝3：17，食鹽水有 3＋17＝20 份，所以食鹽：食鹽水＝3：20。",
      "warn": "先看清楚題目給的是「其中一部分」還是「全部」。",
      "svg": "<svg viewBox=\"0 0 320 92\" role=\"img\"><rect x=\"10\" y=\"20\" width=\"45\" height=\"34\" rx=\"6\" fill=\"#ffd8a8\" stroke=\"#333\" stroke-width=\"2\"/><rect x=\"55\" y=\"20\" width=\"255\" height=\"34\" rx=\"6\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"32\" y=\"43\" font-size=\"18\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">3</text><text x=\"182\" y=\"43\" font-size=\"18\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">17</text><path d=\"M10 64v8h300v-8\" fill=\"none\" stroke=\"#d6336c\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"160\" y=\"90\" font-size=\"16\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">食鹽水 20 份</text></svg>",
      "quiz": [
       {
        "q": "40 公分的緞帶剪成兩段，長度比是 3：5。短的那段長幾公分？",
        "opts": [
         "15 公分",
         "24 公分",
         "25 公分"
        ],
        "a": 0,
        "why": "全部是 3＋5＝8 份，1 份是 40÷8＝5，短的是 5×3＝15 公分。"
       },
       {
        "q": "紅球和白球共有 36 個，紅球對白球的數量比是 4：5。紅球有幾個？",
        "opts": [
         "20 個",
         "16 個",
         "9 個"
        ],
        "a": 1,
        "why": "全部是 4＋5＝9 份，1 份是 36÷9＝4，紅球是 4×4＝16 個。"
       }
      ]
     }
    ]
   },
   {
    "id": "m6",
    "uk": "u6",
    "no": 6,
    "name": "扇形的周長和面積",
    "color": "#0c8f6a",
    "open": "2026-12-26",
    "cards": [
     {
      "id": "m6-1",
      "title": "扇形是幾分之幾圓",
      "key": "圓心角 ÷ 360 ＝ **幾分之幾圓**",
      "example": "圓心角 45° 的扇形：{45/360}＝{1/8}，是 {1/8} 圓。",
      "warn": "扇形是由**兩條半徑和弧**圍成的。後面每一種計算，都從這一步開始。",
      "svg": "<svg viewBox=\"0 0 320 170\" role=\"img\"><circle cx=\"160\" cy=\"86\" r=\"76\" fill=\"none\" stroke=\"#999\" stroke-width=\"2\" stroke-dasharray=\"6 5\"/><path d=\"M160 86L236 86A76 76 0 0 0 213.7 32.3Z\" fill=\"#b2f2bb\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"200\" y=\"78\" font-size=\"15\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">45°</text></svg>",
      "quiz": [
       {
        "q": "圓心角 120° 的扇形，是幾分之幾圓？",
        "opts": [
         "{1/3} 圓",
         "{1/4} 圓",
         "{1/12} 圓"
        ],
        "a": 0,
        "why": "120÷360＝{1/3}。"
       },
       {
        "q": "圓心角 270° 的扇形，是幾分之幾圓？",
        "opts": [
         "{1/4} 圓",
         "{2/3} 圓",
         "{3/4} 圓"
        ],
        "a": 2,
        "why": "270÷360＝{3/4}。"
       }
      ]
     },
     {
      "id": "m6-2",
      "title": "弧長",
      "key": "弧長 ＝ **圓周長** × 幾分之幾圓",
      "example": "半徑 4 公尺、圓心角 45°：4×2×3.14×{1/8}＝3.14（公尺）。",
      "warn": "圓周長是半徑×2×3.14，不要漏掉「×2」。",
      "svg": "<svg viewBox=\"0 0 320 132\" role=\"img\"><path d=\"M110 104L200 104A90 90 0 0 0 110 14Z\" fill=\"#fff3bf\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M200 104A90 90 0 0 0 110 14\" fill=\"none\" stroke=\"#d6336c\" stroke-width=\"5\" stroke-linejoin=\"round\"/><text x=\"205\" y=\"44\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"start\" font-weight=\"600\">弧長</text><text x=\"155\" y=\"125\" font-size=\"15\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">半徑</text></svg>",
      "quiz": [
       {
        "q": "半徑 6 公分、圓心角 90° 的扇形，弧長大約是幾公分？",
        "opts": [
         "28.26",
         "9.42",
         "37.68"
        ],
        "a": 1,
        "why": "6×2×3.14×{1/4}＝9.42。28.26 是面積，37.68 是整個圓的周長。"
       },
       {
        "q": "直徑 20 公分的半圓，弧長大約是幾公分？",
        "opts": [
         "31.4",
         "62.8",
         "157"
        ],
        "a": 0,
        "why": "20×3.14÷2＝31.4。62.8 是整個圓的周長，157 是半圓的面積。"
       }
      ]
     },
     {
      "id": "m6-3",
      "title": "扇形周長",
      "key": "扇形周長 ＝ 弧長 ＋ **兩條半徑**",
      "example": "半徑 12 公尺、圓心角 120°：弧長 12×2×3.14×{1/3}＝25.12，周長 25.12＋12×2＝49.12（公尺）。",
      "warn": "最常忘記加兩條半徑！拿筆沿著邊描一圈，就不會漏。",
      "svg": "<svg viewBox=\"0 0 320 120\" role=\"img\"><path d=\"M110 104L200 104A90 90 0 0 0 110 14Z\" fill=\"#e5dbff\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M200 104A90 90 0 0 0 110 14\" fill=\"none\" stroke=\"#d6336c\" stroke-width=\"5\" stroke-linejoin=\"round\"/><line x1=\"110\" y1=\"104\" x2=\"200\" y2=\"104\" stroke=\"#1c7ed6\" stroke-width=\"5\" /><line x1=\"110\" y1=\"104\" x2=\"110\" y2=\"14\" stroke=\"#1c7ed6\" stroke-width=\"5\" /><text x=\"215\" y=\"40\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"start\" font-weight=\"600\">弧長</text><text x=\"215\" y=\"84\" font-size=\"18\" fill=\"#1c7ed6\" text-anchor=\"start\" font-weight=\"600\">兩條半徑</text></svg>",
      "quiz": [
       {
        "q": "扇形的半徑 10 公分，弧長 15.7 公分，周長是幾公分？",
        "opts": [
         "15.7",
         "25.7",
         "35.7"
        ],
        "a": 2,
        "why": "15.7＋10×2＝35.7，兩條半徑都要加。"
       },
       {
        "q": "半徑 10 公分的半圓，弧長 31.4 公分，周長是幾公分？",
        "opts": [
         "31.4",
         "51.4",
         "41.4"
        ],
        "a": 1,
        "why": "31.4＋10×2＝51.4，要加兩條半徑，也就是直徑。"
       }
      ]
     },
     {
      "id": "m6-4",
      "title": "扇形面積",
      "key": "扇形面積 ＝ **圓面積** × 幾分之幾圓",
      "example": "半徑 30 公分的 {1/6} 圓：30×30×3.14×{1/6}＝471（平方公分）。",
      "warn": "求面積用半徑×**半徑**，求弧長才用半徑×2。",
      "svg": "<svg viewBox=\"0 0 320 170\" role=\"img\"><circle cx=\"160\" cy=\"86\" r=\"76\" fill=\"none\" stroke=\"#999\" stroke-width=\"2\" stroke-dasharray=\"6 5\"/><line x1=\"160\" y1=\"86\" x2=\"198\" y2=\"20.2\" stroke=\"#aaa\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><line x1=\"160\" y1=\"86\" x2=\"122\" y2=\"20.2\" stroke=\"#aaa\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><line x1=\"160\" y1=\"86\" x2=\"84\" y2=\"86\" stroke=\"#aaa\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><line x1=\"160\" y1=\"86\" x2=\"122\" y2=\"151.8\" stroke=\"#aaa\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><line x1=\"160\" y1=\"86\" x2=\"198\" y2=\"151.8\" stroke=\"#aaa\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\"/><path d=\"M160 86L236 86A76 76 0 0 0 198 20.2Z\" fill=\"#a5d8ff\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/></svg>",
      "quiz": [
       {
        "q": "半徑 6 公分、圓心角 60° 的扇形，面積大約是幾平方公分？",
        "opts": [
         "6.28",
         "18.84",
         "113.04"
        ],
        "a": 1,
        "why": "6×6×3.14×{1/6}＝18.84。6.28 是弧長，113.04 是整個圓。"
       },
       {
        "q": "半徑 10 公尺的 {1/4} 圓，面積大約是幾平方公尺？",
        "opts": [
         "15.7",
         "314",
         "78.5"
        ],
        "a": 2,
        "why": "10×10×3.14×{1/4}＝78.5。15.7 是弧長，314 是整個圓。"
       }
      ]
     },
     {
      "id": "m6-5",
      "title": "三個比值都一樣",
      "key": "圓心角：360° ＝ 弧長：圓周長 ＝ 扇形面積：圓面積",
      "example": "半徑相同的 {1/4} 圓：圓心角是 360° 的 {1/4}，弧長是圓周長的 {1/4}，面積也是圓面積的 {1/4}。",
      "warn": "知道其中一個比值，另外兩個也就知道了。",
      "svg": "<svg viewBox=\"0 0 320 96\" role=\"img\"><rect x=\"8\" y=\"14\" width=\"96\" height=\"72\" rx=\"6\" fill=\"#d3f9d8\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"56\" y=\"40\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">圓心角</text><text x=\"42\" y=\"68\" font-size=\"15\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">都是</text><text x=\"74\" y=\"60\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">1</text><line x1=\"67\" y1=\"64\" x2=\"81\" y2=\"64\" stroke=\"#d6336c\" stroke-width=\"2\" /><text x=\"74\" y=\"78\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">4</text><rect x=\"112\" y=\"14\" width=\"96\" height=\"72\" rx=\"6\" fill=\"#fff3bf\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"160\" y=\"40\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">弧長</text><text x=\"146\" y=\"68\" font-size=\"15\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">都是</text><text x=\"178\" y=\"60\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">1</text><line x1=\"171\" y1=\"64\" x2=\"185\" y2=\"64\" stroke=\"#d6336c\" stroke-width=\"2\" /><text x=\"178\" y=\"78\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">4</text><rect x=\"216\" y=\"14\" width=\"96\" height=\"72\" rx=\"6\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"264\" y=\"40\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">面積</text><text x=\"250\" y=\"68\" font-size=\"15\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">都是</text><text x=\"282\" y=\"60\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">1</text><line x1=\"275\" y1=\"64\" x2=\"289\" y2=\"64\" stroke=\"#d6336c\" stroke-width=\"2\" /><text x=\"282\" y=\"78\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">4</text></svg>",
      "quiz": [
       {
        "q": "扇形面積是圓面積的 {1/5}，圓心角是幾度？",
        "opts": [
         "36°",
         "50°",
         "72°"
        ],
        "a": 2,
        "why": "圓心角也是 360° 的 {1/5}：360÷5＝72。"
       },
       {
        "q": "扇形的圓心角是 60°，圓周長是 72 公分。扇形的弧長是幾公分？",
        "opts": [
         "12",
         "18",
         "60"
        ],
        "a": 0,
        "why": "60° 是 360° 的 {1/6}，弧長也是圓周長的 {1/6}：72÷6＝12。"
       }
      ]
     },
     {
      "id": "m6-6",
      "title": "塗色面積：大減小",
      "key": "塗色部分 ＝ **大圖形 － 空白部分**",
      "example": "外半徑 30、內半徑 20 公分的 {1/4} 圓環：30×30×3.14×{1/4}－20×20×3.14×{1/4}＝392.5（平方公分）。",
      "warn": "先看清楚：空白的是什麼形狀？半徑是多少？",
      "svg": "<svg viewBox=\"0 0 320 120\" role=\"img\"><rect x=\"20\" y=\"12\" width=\"96\" height=\"96\" rx=\"0\" fill=\"#c3e6a1\" stroke=\"#333\" stroke-width=\"2\"/><path d=\"M20 108L116 108A96 96 0 0 0 20 12Z\" fill=\"#fff\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"150\" y=\"68\" font-size=\"26\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">＝</text><rect x=\"180\" y=\"38\" width=\"46\" height=\"46\" rx=\"0\" fill=\"#c3e6a1\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"242\" y=\"68\" font-size=\"26\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">－</text><path d=\"M264 84L310 84A46 46 0 0 0 264 38Z\" fill=\"#c3e6a1\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/></svg>",
      "quiz": [
       {
        "q": "邊長 6 公尺的正方形，剪掉一個半徑 6 公尺的 {1/4} 圓，剩下大約幾平方公尺？",
        "opts": [
         "7.74",
         "28.26",
         "64.26"
        ],
        "a": 0,
        "why": "6×6－6×6×3.14×{1/4}＝36－28.26＝7.74。"
       },
       {
        "q": "邊長 10 公分的正方形，剪掉一個最大的圓，剩下大約幾平方公分？",
        "opts": [
         "78.5",
         "21.5",
         "31.4"
        ],
        "a": 1,
        "why": "圓的半徑是 5：10×10－5×5×3.14＝100－78.5＝21.5。"
       }
      ]
     },
     {
      "id": "m6-7",
      "title": "葉子形",
      "key": "{1/4} 圓 － 三角形 ＝ **半片葉子**；兩片合起來就是葉子。",
      "example": "邊長 10 公分：10×10×3.14×{1/4}＝78.5，78.5－10×10÷2＝28.5，葉子是 28.5×2＝57（平方公分）。",
      "warn": "算完半片，別忘了看題目要的是半片還是整片。",
      "svg": "<svg viewBox=\"0 0 320 120\" role=\"img\"><rect x=\"18\" y=\"12\" width=\"96\" height=\"96\" rx=\"0\" fill=\"#fff\" stroke=\"#333\" stroke-width=\"2\"/><path d=\"M18 12A96 96 0 0 1 114 108A96 96 0 0 1 18 12Z\" fill=\"#fcc2d7\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><line x1=\"18\" y1=\"12\" x2=\"114\" y2=\"108\" stroke=\"#999\" stroke-width=\"2\" stroke-dasharray=\"5 4\"/><text x=\"146\" y=\"68\" font-size=\"26\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">＝</text><path d=\"M176 36A52 52 0 0 1 228 88Z\" fill=\"#fcc2d7\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"258\" y=\"70\" font-size=\"22\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">× 2</text></svg>",
      "quiz": [
       {
        "q": "邊長 10 公分的正方形裡，半片葉子是 28.5 平方公分。整片葉子是幾平方公分？",
        "opts": [
         "28.5",
         "57",
         "21.5"
        ],
        "a": 1,
        "why": "兩片一樣大：28.5×2＝57。"
       },
       {
        "q": "半徑 10 公分的 {1/4} 圓面積是 78.5 平方公分，剪掉底和高都是 10 公分的三角形，剩下幾平方公分？",
        "opts": [
         "28.5",
         "57",
         "21.5"
        ],
        "a": 0,
        "why": "三角形是 10×10÷2＝50，78.5－50＝28.5，這是半片葉子。"
       }
      ]
     },
     {
      "id": "m6-8",
      "title": "拴狗問題",
      "key": "狗拴在長方形房屋的直角處，繩子不比兩旁的牆長時，能走 **{3/4} 圓**。",
      "example": "繩長 10 公尺、房屋邊長 14 公尺：10×10×3.14×{3/4}＝235.5（平方公尺）。",
      "warn": "兩旁只有一面牆比繩子短時，繩子能繞過那面牆的轉角，要**再加一塊** {1/4} 圓，半徑是「繩長－牆長」。",
      "svg": "<svg viewBox=\"0 0 320 170\" role=\"img\"><path d=\"M150 80L220 80A70 70 0 1 0 150 150Z\" fill=\"#d8f5a2\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><rect x=\"150\" y=\"80\" width=\"96\" height=\"80\" rx=\"0\" fill=\"#ffc078\" stroke=\"#333\" stroke-width=\"2\"/><circle cx=\"150\" cy=\"80\" r=\"5\" fill=\"#d6336c\" stroke=\"#d6336c\" stroke-width=\"2\" /><text x=\"198\" y=\"126\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">房屋</text><line x1=\"150\" y1=\"80\" x2=\"96\" y2=\"35\" stroke=\"#d6336c\" stroke-width=\"3\" /><text x=\"104\" y=\"72\" font-size=\"15\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">繩長</text></svg>",
      "quiz": [
       {
        "q": "繩長 10 公尺，拴在長方形房屋的直角處，兩旁的牆分別長 8 公尺和 14 公尺。繞過轉角後，多走的 {1/4} 圓半徑是幾公尺？",
        "opts": [
         "2",
         "8",
         "10"
        ],
        "a": 0,
        "why": "繩子沿牆用掉 8 公尺，剩下 10－8＝2 公尺。"
       },
       {
        "q": "繩長 4 公尺，拴在房屋的角落，房屋每邊都比繩子長。狗能活動的範圍大約幾平方公尺？",
        "opts": [
         "50.24",
         "12.56",
         "37.68"
        ],
        "a": 2,
        "why": "4×4×3.14×{3/4}＝37.68。50.24 是整個圓。"
       }
      ]
     }
    ]
   },
   {
    "id": "m7",
    "uk": "",
    "no": 7,
    "name": "速率",
    "color": "#1971c2",
    "open": "2026-12-26",
    "cards": [
     {
      "id": "m7-1",
      "title": "秒速、分速、時速",
      "key": "平均**每 1 個單位時間**移動的距離。",
      "example": "平均每秒鐘 18 公尺，秒速是 18 公尺，記作 18 公尺／秒（m/s）。分速用「每分鐘」，時速用「每小時」。",
      "warn": "秒速、分速、時速都稱為**速率**。寫答案時，單位要寫完整。",
      "svg": "<svg viewBox=\"0 0 320 100\" role=\"img\"><rect x=\"8\" y=\"8\" width=\"96\" height=\"84\" rx=\"6\" fill=\"#fff3bf\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"56\" y=\"34\" font-size=\"19\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">秒速</text><text x=\"56\" y=\"58\" font-size=\"15\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">每 1 秒鐘</text><text x=\"56\" y=\"82\" font-size=\"15\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">m/s</text><rect x=\"112\" y=\"8\" width=\"96\" height=\"84\" rx=\"6\" fill=\"#d3f9d8\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"160\" y=\"34\" font-size=\"19\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">分速</text><text x=\"160\" y=\"58\" font-size=\"15\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">每 1 分鐘</text><text x=\"160\" y=\"82\" font-size=\"15\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">m/min</text><rect x=\"216\" y=\"8\" width=\"96\" height=\"84\" rx=\"6\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"264\" y=\"34\" font-size=\"19\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">時速</text><text x=\"264\" y=\"58\" font-size=\"15\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">每 1 小時</text><text x=\"264\" y=\"82\" font-size=\"15\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">km/h</text></svg>",
      "quiz": [
       {
        "q": "小明 30 秒鐘跑了 240 公尺，他的秒速是幾公尺？",
        "opts": [
         "8",
         "7200",
         "0.125"
        ],
        "a": 0,
        "why": "240÷30＝8，每秒鐘跑 8 公尺。"
       },
       {
        "q": "火車 3 小時行駛 270 公里，速率是多少？",
        "opts": [
         "90 公里／時",
         "90 公里／分",
         "810 公里／時"
        ],
        "a": 0,
        "why": "270÷3＝90，每小時 90 公里，單位是公里／時。"
       }
      ]
     },
     {
      "id": "m7-2",
      "title": "距離、時間、速率",
      "key": "距離 ÷ 時間 ＝ 速率<br>速率 × 時間 ＝ 距離",
      "example": "時速 20 公里騎了 4 小時：20×4＝80（公里）。",
      "warn": "**時間單位要配合**：時速配小時、分速配分鐘。",
      "svg": "<svg viewBox=\"0 0 320 150\" role=\"img\"><path d=\"M160 10L250 140H70Z\" fill=\"#e7f5ff\" stroke=\"#333\" stroke-width=\"2\" stroke-linejoin=\"round\"/><line x1=\"108\" y1=\"84\" x2=\"212\" y2=\"84\" stroke=\"#333\" stroke-width=\"2\" /><line x1=\"160\" y1=\"84\" x2=\"160\" y2=\"140\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"160\" y=\"68\" font-size=\"21\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">距離</text><text x=\"122\" y=\"122\" font-size=\"20\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">速率</text><text x=\"198\" y=\"122\" font-size=\"20\" fill=\"#2b8a3e\" text-anchor=\"middle\" font-weight=\"600\">時間</text></svg>",
      "quiz": [
       {
        "q": "汽車以時速 60 公里開了 2.5 小時，共開了幾公里？",
        "opts": [
         "24",
         "62.5",
         "150"
        ],
        "a": 2,
        "why": "速率×時間：60×2.5＝150。"
       },
       {
        "q": "小華以分速 80 公尺走了 15 分鐘，共走了幾公尺？",
        "opts": [
         "95",
         "1200",
         "5.3"
        ],
        "a": 1,
        "why": "速率×時間：80×15＝1200。"
       }
      ]
     },
     {
      "id": "m7-3",
      "title": "求時間",
      "key": "距離 ÷ 速率 ＝ **時間**",
      "example": "公園一圈 1000 公尺，分速 200 公尺：1000÷200＝5（分鐘）。",
      "warn": "算出來的時間單位，跟速率的單位一樣：分速算出來是「分鐘」。",
      "svg": "<svg viewBox=\"0 0 320 84\" role=\"img\"><line x1=\"20\" y1=\"42\" x2=\"300\" y2=\"42\" stroke=\"#333\" stroke-width=\"3\" /><line x1=\"20\" y1=\"34\" x2=\"20\" y2=\"50\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"20\" y=\"72\" font-size=\"15\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">0</text><text x=\"48\" y=\"28\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">200</text><line x1=\"76\" y1=\"34\" x2=\"76\" y2=\"50\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"76\" y=\"72\" font-size=\"15\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">1</text><text x=\"104\" y=\"28\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">200</text><line x1=\"132\" y1=\"34\" x2=\"132\" y2=\"50\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"132\" y=\"72\" font-size=\"15\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">2</text><text x=\"160\" y=\"28\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">200</text><line x1=\"188\" y1=\"34\" x2=\"188\" y2=\"50\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"188\" y=\"72\" font-size=\"15\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">3</text><text x=\"216\" y=\"28\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">200</text><line x1=\"244\" y1=\"34\" x2=\"244\" y2=\"50\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"244\" y=\"72\" font-size=\"15\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">4</text><text x=\"272\" y=\"28\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">200</text><line x1=\"300\" y1=\"34\" x2=\"300\" y2=\"50\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"300\" y=\"72\" font-size=\"15\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">5</text></svg>",
      "quiz": [
       {
        "q": "學校離家 900 公尺，小美以分速 75 公尺走，要走幾分鐘？",
        "opts": [
         "825",
         "12",
         "67500"
        ],
        "a": 1,
        "why": "900÷75＝12（分鐘）。"
       },
       {
        "q": "客運以時速 80 公里行駛 200 公里，要幾小時？",
        "opts": [
         "120",
         "0.4",
         "2.5"
        ],
        "a": 2,
        "why": "200÷80＝2.5（小時）。"
       }
      ]
     },
     {
      "id": "m7-4",
      "title": "倍數關係",
      "key": "速率固定：時間變 2 倍、3 倍，距離也變 **2 倍、3 倍**。",
      "example": "時速 20 公里：1 小時 20 公里、2 小時 40 公里、3 小時 60 公里。",
      "warn": "時間固定時也一樣：速率變 2 倍，距離就變 2 倍。",
      "svg": "<svg viewBox=\"0 0 318 80\" role=\"img\"><rect x=\"2\" y=\"2\" width=\"122\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"63\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">時間（小時）</text><rect x=\"124\" y=\"2\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"148\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">1</text><rect x=\"172\" y=\"2\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"196\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">2</text><rect x=\"220\" y=\"2\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"244\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">3</text><rect x=\"268\" y=\"2\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"292\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">4</text><rect x=\"2\" y=\"40\" width=\"122\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"63\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">距離（公里）</text><rect x=\"124\" y=\"40\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"148\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">20</text><rect x=\"172\" y=\"40\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"196\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">40</text><rect x=\"220\" y=\"40\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"244\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">60</text><rect x=\"268\" y=\"40\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"292\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">80</text></svg>",
      "quiz": [
       {
        "q": "速率不變，3 分鐘走 210 公尺，9 分鐘走幾公尺？",
        "opts": [
         "216",
         "630",
         "70"
        ],
        "a": 1,
        "why": "9 分鐘是 3 分鐘的 3 倍：210×3＝630。"
       },
       {
        "q": "時間都是 1 小時。甲車時速 40 公里，乙車時速 120 公里。乙車走的距離是甲車的幾倍？",
        "opts": [
         "3 倍",
         "80 倍",
         "2 倍"
        ],
        "a": 0,
        "why": "時間一樣，速率是 120÷40＝3 倍，距離也是 3 倍。"
       }
      ]
     },
     {
      "id": "m7-5",
      "title": "單位換算",
      "key": "公里先變公尺（×1000），再 **÷60**。",
      "example": "288 公里／時＝288000 公尺／時<br>288000÷60＝4800（公尺／分）<br>4800÷60＝80（公尺／秒）",
      "warn": "**一次只換一個單位**：先換距離，再換時間。",
      "svg": "<svg viewBox=\"0 0 320 96\" role=\"img\"><rect x=\"2\" y=\"34\" width=\"72\" height=\"40\" rx=\"6\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"38\" y=\"59\" font-size=\"14\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">公里／時</text><text x=\"78\" y=\"24\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">×1000</text><rect x=\"83\" y=\"34\" width=\"72\" height=\"40\" rx=\"6\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"119\" y=\"59\" font-size=\"14\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">公尺／時</text><text x=\"159\" y=\"24\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">÷60</text><rect x=\"164\" y=\"34\" width=\"72\" height=\"40\" rx=\"6\" fill=\"#d3f9d8\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"200\" y=\"59\" font-size=\"14\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">公尺／分</text><text x=\"240\" y=\"24\" font-size=\"14\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">÷60</text><rect x=\"245\" y=\"34\" width=\"72\" height=\"40\" rx=\"6\" fill=\"#fff3bf\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"281\" y=\"59\" font-size=\"14\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">公尺／秒</text></svg>",
      "quiz": [
       {
        "q": "72 公里／時 是每分鐘幾公尺？",
        "opts": [
         "1.2",
         "20",
         "1200"
        ],
        "a": 2,
        "why": "72 公里＝72000 公尺，72000÷60＝1200。20 是每秒鐘的公尺數。"
       },
       {
        "q": "每分鐘走 180 公尺，等於每秒鐘走幾公尺？",
        "opts": [
         "10800",
         "3",
         "30"
        ],
        "a": 1,
        "why": "1 分鐘是 60 秒鐘，180÷60＝3。"
       }
      ]
     },
     {
      "id": "m7-6",
      "title": "比快慢",
      "key": "先換成**一樣的單位**，再比大小。",
      "example": "時速 75 公里＝每分鐘 1250 公尺，比分速 1200 公尺快。",
      "warn": "不能只看數字大小。75 比 1200 小，但時速 75 公里比較快。",
      "svg": "<svg viewBox=\"0 0 320 92\" role=\"img\"><rect x=\"10\" y=\"12\" width=\"130\" height=\"34\" rx=\"6\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"75\" y=\"35\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">75 公里／時</text><rect x=\"180\" y=\"12\" width=\"130\" height=\"34\" rx=\"6\" fill=\"#d3f9d8\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"245\" y=\"35\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">1200 公尺／分</text><text x=\"75\" y=\"74\" font-size=\"16\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">＝1250 公尺／分</text><text x=\"160\" y=\"76\" font-size=\"22\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">＞</text><text x=\"245\" y=\"74\" font-size=\"16\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">1200 公尺／分</text></svg>",
      "quiz": [
       {
        "q": "甲車時速 54 公里，乙車分速 800 公尺。哪一輛比較快？",
        "opts": [
         "甲車",
         "乙車",
         "一樣快"
        ],
        "a": 0,
        "why": "54000÷60＝900（公尺／分），900＞800，甲車比較快。"
       },
       {
        "q": "小明跑步的速率是 5 公尺／秒，小華是 280 公尺／分。誰比較快？",
        "opts": [
         "小華",
         "一樣快",
         "小明"
        ],
        "a": 2,
        "why": "5×60＝300（公尺／分），300＞280，小明比較快。"
       }
      ]
     },
     {
      "id": "m7-7",
      "title": "平均速率",
      "key": "平均速率 ＝ **總距離 ÷ 總時間**",
      "example": "先走 60 公里花 1 小時，再走 90 公里花 2 小時：(60＋90)÷(1＋2)＝50（公里／時）。",
      "warn": "**不是**把兩個速率加起來除以 2！來回的題目，總距離要算兩趟。",
      "svg": "<svg viewBox=\"0 0 320 92\" role=\"img\"><line x1=\"20\" y1=\"46\" x2=\"300\" y2=\"46\" stroke=\"#333\" stroke-width=\"3\" /><line x1=\"20\" y1=\"36\" x2=\"20\" y2=\"56\" stroke=\"#333\" stroke-width=\"2\" /><line x1=\"132\" y1=\"36\" x2=\"132\" y2=\"56\" stroke=\"#333\" stroke-width=\"2\" /><line x1=\"300\" y1=\"36\" x2=\"300\" y2=\"56\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"76\" y=\"30\" font-size=\"16\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">60 公里</text><text x=\"216\" y=\"30\" font-size=\"16\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">90 公里</text><text x=\"76\" y=\"76\" font-size=\"16\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">1 小時</text><text x=\"216\" y=\"76\" font-size=\"16\" fill=\"#1c7ed6\" text-anchor=\"middle\" font-weight=\"600\">2 小時</text></svg>",
      "quiz": [
       {
        "q": "步道長 6 公里，上山花 2 小時，下山花 1 小時。來回的平均速率是幾公里／時？",
        "opts": [
         "4.5",
         "4",
         "2"
        ],
        "a": 1,
        "why": "總距離 6×2＝12，總時間 2＋1＝3，12÷3＝4。"
       },
       {
        "q": "媽媽先以時速 60 公里開了 1 小時，再以時速 90 公里開了 2 小時。平均速率是幾公里／時？",
        "opts": [
         "75",
         "80",
         "50"
        ],
        "a": 1,
        "why": "總距離 60＋180＝240，總時間 3 小時，240÷3＝80。75 是兩個速率直接平均，不對。"
       }
      ]
     },
     {
      "id": "m7-8",
      "title": "同向、反向、相遇",
      "key": "同方向：速率**相減**。反方向、面對面：速率**相加**。",
      "example": "相距 108 公里，時速 21 公里和 15 公里面對面騎：108÷(21＋15)＝3（小時）相遇。",
      "warn": "先算「1 分鐘（或 1 小時）差多少、近多少」，再往下算。",
      "svg": "<svg viewBox=\"0 0 320 126\" role=\"img\"><text x=\"52\" y=\"26\" font-size=\"16\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">同方向</text><line x1=\"100\" y1=\"20\" x2=\"190\" y2=\"20\" stroke=\"#1c7ed6\" stroke-width=\"4\" /><path d=\"M190 20l-12 -7v14z\" fill=\"#1c7ed6\" stroke=\"#1c7ed6\" stroke-width=\"2\" stroke-linejoin=\"round\"/><line x1=\"100\" y1=\"34\" x2=\"240\" y2=\"34\" stroke=\"#d6336c\" stroke-width=\"4\" /><path d=\"M240 34l-12 -7v14z\" fill=\"#d6336c\" stroke=\"#d6336c\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"280\" y=\"32\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">相減</text><text x=\"52\" y=\"72\" font-size=\"16\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">反方向</text><line x1=\"165\" y1=\"66\" x2=\"105\" y2=\"66\" stroke=\"#1c7ed6\" stroke-width=\"4\" /><path d=\"M105 66l12 -7v14z\" fill=\"#1c7ed6\" stroke=\"#1c7ed6\" stroke-width=\"2\" stroke-linejoin=\"round\"/><line x1=\"175\" y1=\"66\" x2=\"235\" y2=\"66\" stroke=\"#d6336c\" stroke-width=\"4\" /><path d=\"M235 66l-12 -7v14z\" fill=\"#d6336c\" stroke=\"#d6336c\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"280\" y=\"72\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">相加</text><text x=\"52\" y=\"114\" font-size=\"16\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">面對面</text><line x1=\"100\" y1=\"108\" x2=\"160\" y2=\"108\" stroke=\"#1c7ed6\" stroke-width=\"4\" /><path d=\"M160 108l-12 -7v14z\" fill=\"#1c7ed6\" stroke=\"#1c7ed6\" stroke-width=\"2\" stroke-linejoin=\"round\"/><line x1=\"240\" y1=\"108\" x2=\"180\" y2=\"108\" stroke=\"#d6336c\" stroke-width=\"4\" /><path d=\"M180 108l12 -7v14z\" fill=\"#d6336c\" stroke=\"#d6336c\" stroke-width=\"2\" stroke-linejoin=\"round\"/><text x=\"280\" y=\"114\" font-size=\"18\" fill=\"#d6336c\" text-anchor=\"middle\" font-weight=\"600\">相加</text></svg>",
      "quiz": [
       {
        "q": "兩人相距 900 公尺，分別以分速 80 公尺和 70 公尺面對面走。幾分鐘後相遇？",
        "opts": [
         "90",
         "11.25",
         "6"
        ],
        "a": 2,
        "why": "每分鐘靠近 80＋70＝150 公尺，900÷150＝6。"
       },
       {
        "q": "兩人從同一個地方同方向出發，分速是 70 公尺和 55 公尺。10 分鐘後相距幾公尺？",
        "opts": [
         "1250",
         "15",
         "150"
        ],
        "a": 2,
        "why": "每分鐘差 70－55＝15 公尺，10 分鐘差 15×10＝150。"
       }
      ]
     }
    ]
   },
   {
    "id": "m8",
    "uk": "",
    "no": 8,
    "name": "數量關係",
    "color": "#d9480f",
    "open": "2027-01-04",
    "cards": [
     {
      "id": "m8-1",
      "title": "和不變、差不變",
      "key": "兩個數一起變，但**和**或**差**永遠一樣。",
      "example": "和不變：白晝＋黑夜＝24 小時。<br>差不變：昱仁 12 歲、妹妹 10 歲，兩人永遠差 2 歲。",
      "warn": "年齡題：每個人每年都多 1 歲，所以**差**不變。",
      "svg": "<svg viewBox=\"0 0 306 118\" role=\"img\"><rect x=\"2\" y=\"2\" width=\"110\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"57\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">昱仁（歲）</text><rect x=\"112\" y=\"2\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"136\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">12</text><rect x=\"160\" y=\"2\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"184\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">13</text><rect x=\"208\" y=\"2\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"232\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">14</text><rect x=\"256\" y=\"2\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"280\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">15</text><rect x=\"2\" y=\"40\" width=\"110\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"57\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">妹妹（歲）</text><rect x=\"112\" y=\"40\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"136\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">10</text><rect x=\"160\" y=\"40\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"184\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">11</text><rect x=\"208\" y=\"40\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"232\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">12</text><rect x=\"256\" y=\"40\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"280\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">13</text><rect x=\"2\" y=\"78\" width=\"110\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"57\" y=\"103\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">相差</text><rect x=\"112\" y=\"78\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"136\" y=\"103\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">2</text><rect x=\"160\" y=\"78\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"184\" y=\"103\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">2</text><rect x=\"208\" y=\"78\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"232\" y=\"103\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">2</text><rect x=\"256\" y=\"78\" width=\"48\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"280\" y=\"103\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">2</text></svg>",
      "quiz": [
       {
        "q": "哥哥比弟弟大 4 歲。哥哥 Y 歲時，弟弟幾歲？",
        "opts": [
         "Y＋4",
         "Y－4",
         "4－Y"
        ],
        "a": 1,
        "why": "弟弟比較小，用減的：Y－4。"
       },
       {
        "q": "停車場共有 50 個車位，停了 32 輛車，還剩幾個車位？停車數和剩餘車位，什麼不變？",
        "opts": [
         "18 個，和不變",
         "18 個，差不變",
         "82 個，和不變"
        ],
        "a": 0,
        "why": "停車數＋剩餘車位＝50，和不變；50－32＝18。"
       }
      ]
     },
     {
      "id": "m8-2",
      "title": "積不變、商不變",
      "key": "看表格：**相乘**都一樣，或**相除**都一樣？",
      "example": "積不變：期數×每期金額＝36000 元。<br>商不變：總金額÷杯數＝每杯 65 元。",
      "warn": "一個變大、另一個變小，先試相乘；兩個一起變大，先試相除或相減。",
      "svg": "<svg viewBox=\"0 0 320 80\" role=\"img\"><rect x=\"2\" y=\"2\" width=\"100\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"52\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">期數</text><rect x=\"102\" y=\"2\" width=\"54\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"129\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">3</text><rect x=\"156\" y=\"2\" width=\"54\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"183\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">6</text><rect x=\"210\" y=\"2\" width=\"54\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"237\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">12</text><rect x=\"264\" y=\"2\" width=\"54\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"291\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">18</text><rect x=\"2\" y=\"40\" width=\"100\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"52\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">每期（元）</text><rect x=\"102\" y=\"40\" width=\"54\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"129\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">12000</text><rect x=\"156\" y=\"40\" width=\"54\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"183\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">6000</text><rect x=\"210\" y=\"40\" width=\"54\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"237\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">3000</text><rect x=\"264\" y=\"40\" width=\"54\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"291\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">2000</text></svg>",
      "quiz": [
       {
        "q": "一臺 24000 元的電腦分期付款，不加利息。分 8 期，每期付幾元？",
        "opts": [
         "3000",
         "23992",
         "192000"
        ],
        "a": 0,
        "why": "期數×每期金額＝24000，24000÷8＝3000。"
       },
       {
        "q": "每包軟糖的顆數一樣多，4 包有 60 顆。9 包有幾顆？",
        "opts": [
         "65",
         "135",
         "540"
        ],
        "a": 1,
        "why": "總顆數÷包數都是 60÷4＝15，9 包有 15×9＝135 顆。"
       }
      ]
     },
     {
      "id": "m8-3",
      "title": "搭配問題",
      "key": "只選**其中一個**：相加。<br>每一類**都要選**：相乘。",
      "example": "三區餐廳有 3、4、3 間，只選一間：3＋4＋3＝10 種。<br>2 件上衣配 3 件褲子：2×3＝6 種。",
      "warn": "問自己：「選完這個，還要再選下一個嗎？」要，就用乘的。",
      "svg": "<svg viewBox=\"0 0 320 112\" role=\"img\"><rect x=\"46\" y=\"6\" width=\"68\" height=\"30\" rx=\"6\" fill=\"#ffe3e3\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"80\" y=\"27\" font-size=\"15\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">上衣1</text><line x1=\"80\" y1=\"36\" x2=\"36\" y2=\"78\" stroke=\"#d6336c\" stroke-width=\"2\" /><circle cx=\"36\" cy=\"92\" r=\"14\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"36\" y=\"97\" font-size=\"12\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">褲1</text><line x1=\"80\" y1=\"36\" x2=\"80\" y2=\"78\" stroke=\"#d6336c\" stroke-width=\"2\" /><circle cx=\"80\" cy=\"92\" r=\"14\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"80\" y=\"97\" font-size=\"12\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">褲2</text><line x1=\"80\" y1=\"36\" x2=\"124\" y2=\"78\" stroke=\"#d6336c\" stroke-width=\"2\" /><circle cx=\"124\" cy=\"92\" r=\"14\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"124\" y=\"97\" font-size=\"12\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">褲3</text><rect x=\"206\" y=\"6\" width=\"68\" height=\"30\" rx=\"6\" fill=\"#ffe3e3\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"240\" y=\"27\" font-size=\"15\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">上衣2</text><line x1=\"240\" y1=\"36\" x2=\"196\" y2=\"78\" stroke=\"#d6336c\" stroke-width=\"2\" /><circle cx=\"196\" cy=\"92\" r=\"14\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"196\" y=\"97\" font-size=\"12\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">褲1</text><line x1=\"240\" y1=\"36\" x2=\"240\" y2=\"78\" stroke=\"#d6336c\" stroke-width=\"2\" /><circle cx=\"240\" cy=\"92\" r=\"14\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"240\" y=\"97\" font-size=\"12\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">褲2</text><line x1=\"240\" y1=\"36\" x2=\"284\" y2=\"78\" stroke=\"#d6336c\" stroke-width=\"2\" /><circle cx=\"284\" cy=\"92\" r=\"14\" fill=\"#d0ebff\" stroke=\"#333\" stroke-width=\"2\" /><text x=\"284\" y=\"97\" font-size=\"12\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">褲3</text></svg>",
      "quiz": [
       {
        "q": "餐廳有 3 種麵、2 種湯、4 種小菜，各選一種，共有幾種搭配？",
        "opts": [
         "9",
         "12",
         "24"
        ],
        "a": 2,
        "why": "每一類都要選：3×2×4＝24。"
       },
       {
        "q": "書架上有 5 本故事書、4 本漫畫，只能借一本。有幾種借法？",
        "opts": [
         "20",
         "1",
         "9"
        ],
        "a": 2,
        "why": "只選其中一本，用加的：5＋4＝9。"
       }
      ]
     },
     {
      "id": "m8-4",
      "title": "組成二位數",
      "key": "一位一位想：十位有幾種？個位有幾種？再**相乘**。",
      "example": "用 0、1、2、3，數字不能重複：十位不能是 0，有 3 種；個位剩 3 種；3×3＝9 種。",
      "warn": "有 0 時，**十位不能放 0**。還要看清楚數字能不能重複。",
      "svg": "<svg viewBox=\"0 0 320 96\" role=\"img\"><rect x=\"70\" y=\"10\" width=\"76\" height=\"48\" rx=\"6\" fill=\"#ffe8cc\" stroke=\"#333\" stroke-width=\"2\"/><rect x=\"174\" y=\"10\" width=\"76\" height=\"48\" rx=\"6\" fill=\"#d3f9d8\" stroke=\"#333\" stroke-width=\"2\"/><text x=\"108\" y=\"42\" font-size=\"20\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">3 種</text><text x=\"212\" y=\"42\" font-size=\"20\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">3 種</text><text x=\"160\" y=\"42\" font-size=\"24\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">×</text><text x=\"108\" y=\"82\" font-size=\"15\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">十位（不能 0）</text><text x=\"222\" y=\"82\" font-size=\"15\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">個位</text></svg>",
      "quiz": [
       {
        "q": "用 0、2、5、7 組成二位數，數字不能重複，可以組成幾種？",
        "opts": [
         "9",
         "12",
         "16"
        ],
        "a": 0,
        "why": "十位不能是 0，有 3 種；個位剩 3 種：3×3＝9。"
       },
       {
        "q": "用 1、4、6 組成二位數，數字可以重複，可以組成幾種？",
        "opts": [
         "9",
         "6",
         "3"
        ],
        "a": 0,
        "why": "十位有 3 種、個位也有 3 種：3×3＝9。"
       }
      ]
     },
     {
      "id": "m8-5",
      "title": "排圖形的規律",
      "key": "**第 1 個**的數量 ＋ **每次增加的** ×（個數－1）",
      "example": "排 28 個相連的正三角形，第 1 個用 3 根，之後每個多 2 根：3＋2×(28－1)＝57（根）。",
      "warn": "第 1 個已經算過了，所以增加的次數要**減 1**。",
      "svg": "<svg viewBox=\"0 0 320 92\" role=\"img\"><path d=\"M50 80H138L94 14Z\" fill=\"#fff4e6\" stroke=\"#d9480f\" stroke-width=\"4\" stroke-linejoin=\"round\"/><path d=\"M94 14H182L138 80Z\" fill=\"#fff4e6\" stroke=\"#d9480f\" stroke-width=\"4\" stroke-linejoin=\"round\"/><path d=\"M138 80H226L182 14Z\" fill=\"#fff4e6\" stroke=\"#d9480f\" stroke-width=\"4\" stroke-linejoin=\"round\"/><path d=\"M182 14H270L226 80Z\" fill=\"#fff4e6\" stroke=\"#d9480f\" stroke-width=\"4\" stroke-linejoin=\"round\"/><text x=\"292\" y=\"56\" font-size=\"18\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">……</text></svg>",
      "quiz": [
       {
        "q": "用鉛筆排相連的正方形，第 1 個用 4 枝，之後每個多 3 枝。排 10 個要幾枝？",
        "opts": [
         "40",
         "31",
         "30"
        ],
        "a": 1,
        "why": "4＋3×(10－1)＝31。"
       },
       {
        "q": "餐桌橫著排成一排，1 張桌子要 6 張椅子，之後每多 1 張桌子就多 4 張。排 12 張桌子要幾張椅子？",
        "opts": [
         "72",
         "50",
         "54"
        ],
        "a": 1,
        "why": "6＋4×(12－1)＝50。"
       }
      ]
     },
     {
      "id": "m8-6",
      "title": "座位和餘數",
      "key": "號碼 ÷ 4：看**餘數**知道位置，看**商**知道第幾列。",
      "example": "43÷4＝10…3：餘 3 是左道，商 10 要再加 1，坐第 11 列。<br>36÷4＝9…0：整除是右道，坐第 9 列。",
      "warn": "有餘數，列數要用商**加 1**；剛好整除就不用加。",
      "svg": "<svg viewBox=\"0 0 316 156\" role=\"img\"><rect x=\"2\" y=\"2\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"41\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">左窗</text><rect x=\"80\" y=\"2\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"119\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">左道</text><rect x=\"158\" y=\"2\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"197\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">右道</text><rect x=\"236\" y=\"2\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"275\" y=\"27\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">右窗</text><rect x=\"2\" y=\"40\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"41\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">1</text><rect x=\"80\" y=\"40\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"119\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">3</text><rect x=\"158\" y=\"40\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"197\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">4</text><rect x=\"236\" y=\"40\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"275\" y=\"65\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">2</text><rect x=\"2\" y=\"78\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"41\" y=\"103\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">5</text><rect x=\"80\" y=\"78\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"119\" y=\"103\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">7</text><rect x=\"158\" y=\"78\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"197\" y=\"103\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">8</text><rect x=\"236\" y=\"78\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#fff\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"275\" y=\"103\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">6</text><rect x=\"2\" y=\"116\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"41\" y=\"141\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">餘 1</text><rect x=\"80\" y=\"116\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"119\" y=\"141\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">餘 3</text><rect x=\"158\" y=\"116\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"197\" y=\"141\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">整除</text><rect x=\"236\" y=\"116\" width=\"78\" height=\"38\" rx=\"0\" fill=\"#eef2f7\" stroke=\"#9aa7b5\" stroke-width=\"2\"/><text x=\"275\" y=\"141\" font-size=\"17\" fill=\"#333\" text-anchor=\"middle\" font-weight=\"600\">餘 2</text></svg>",
      "quiz": [
       {
        "q": "每列 4 個座位（餘 2 是右窗）。26 號坐在哪裡？",
        "opts": [
         "第 6 列右窗",
         "第 7 列右窗",
         "第 7 列左窗"
        ],
        "a": 1,
        "why": "26÷4＝6…2，餘 2 是右窗，商 6 加 1，是第 7 列。"
       },
       {
        "q": "每列 4 個座位（整除是右道）。52 號坐在哪裡？",
        "opts": [
         "第 14 列右道",
         "第 13 列左窗",
         "第 13 列右道"
        ],
        "a": 2,
        "why": "52÷4＝13，剛好整除，不用加 1，是第 13 列右道。"
       }
      ]
     },
     {
      "id": "m8-7",
      "title": "空心隊形",
      "key": "（每邊人數 － 1）× **邊數**",
      "example": "每邊 15 人的空心正方形：(15－1)×4＝56（人）。",
      "warn": "角落的人同時屬於兩邊，不能算兩次，所以每邊先**減 1**。",
      "svg": "<svg viewBox=\"0 0 320 132\" role=\"img\"><circle cx=\"106\" cy=\"14\" r=\"11\" fill=\"#d6336c\" stroke=\"#d6336c\" stroke-width=\"2\" /><circle cx=\"214\" cy=\"14\" r=\"11\" fill=\"#1c7ed6\" stroke=\"#1c7ed6\" stroke-width=\"2\" /><circle cx=\"214\" cy=\"116\" r=\"11\" fill=\"#2b8a3e\" stroke=\"#2b8a3e\" stroke-width=\"2\" /><circle cx=\"106\" cy=\"116\" r=\"11\" fill=\"#e8590c\" stroke=\"#e8590c\" stroke-width=\"2\" /><circle cx=\"142\" cy=\"14\" r=\"11\" fill=\"#d6336c\" stroke=\"#d6336c\" stroke-width=\"2\" /><circle cx=\"214\" cy=\"48\" r=\"11\" fill=\"#1c7ed6\" stroke=\"#1c7ed6\" stroke-width=\"2\" /><circle cx=\"178\" cy=\"116\" r=\"11\" fill=\"#2b8a3e\" stroke=\"#2b8a3e\" stroke-width=\"2\" /><circle cx=\"106\" cy=\"82\" r=\"11\" fill=\"#e8590c\" stroke=\"#e8590c\" stroke-width=\"2\" /><circle cx=\"178\" cy=\"14\" r=\"11\" fill=\"#d6336c\" stroke=\"#d6336c\" stroke-width=\"2\" /><circle cx=\"214\" cy=\"82\" r=\"11\" fill=\"#1c7ed6\" stroke=\"#1c7ed6\" stroke-width=\"2\" /><circle cx=\"142\" cy=\"116\" r=\"11\" fill=\"#2b8a3e\" stroke=\"#2b8a3e\" stroke-width=\"2\" /><circle cx=\"106\" cy=\"48\" r=\"11\" fill=\"#e8590c\" stroke=\"#e8590c\" stroke-width=\"2\" /></svg>",
      "quiz": [
       {
        "q": "每邊 8 人排成空心正方形，共需要幾人？",
        "opts": [
         "32",
         "28",
         "64"
        ],
        "a": 1,
        "why": "(8－1)×4＝28。32 把四個角落多算了一次。"
       },
       {
        "q": "每邊 6 個花片，排成空心正五邊形，共要幾個花片？",
        "opts": [
         "25",
         "30",
         "20"
        ],
        "a": 0,
        "why": "(6－1)×5＝25。五邊形有 5 個邊，要乘以 5。"
       }
      ]
     }
    ]
   }
  ]
 }
});
