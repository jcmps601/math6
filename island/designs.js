'use strict'
// Local coordinates, front +Z. Each entry represents one placement, including paired blocks.
function islandDesigns(){
  const cards=[]
  let blocks
  function add(name,hint,build){
    blocks=[]
    build()
    cards.push({name,hint,blocks,level:Math.min(3,Math.floor(cards.length/8)+1)})
  }
  const put=(x,y,z,type,rot=0)=>blocks.push({x,y,z,type,rot})
  function rect(x,y,z,w,d,t,r=0){
    for(let i=0;i<w;i++)for(let j=0;j<d;j++)put(x+i,y,z+j,typeof t==='function'?t(i,j):t,r)
  }
  const pole=(x,y,z,h,t)=>{for(let j=0;j<h;j++)put(x,y+j,z,t)}
  const both=fn=>[-1,1].forEach(fn)
  function lawn(w,d,t=1){
    rect(-w,0,-d,2*w+1,d*2+1,t)
  }
  function plant(x,z,y=1){
    pole(x,y,z,3,5)
    rect(x-1,y+3,z-1,3,3,6)
    put(x,y+4,z,6)
  }
  function garden(w,d){
    both(s=>{
      rect(s*w,1,-d,1,2*d+1,39,1)
      rect(s*(w-1),1,1,1,d,(i,j)=>j%2?16:6)
      put(s*(w-1),1,-d,55)
    })
  }
  function canopy(w,z,depth,y,a,b){
    rect(-w,y,z,2*w+1,depth,i=>i%2?a:b)
    rect(-w,y+1,z+1,2*w+1,depth-2,i=>i%2?a:b)
  }
  function walls(x,y,z,w,d,t,window=46){
    for(let i=-w;i<=w;i++)for(let j=-d;j<=d;j++){
      if(Math.abs(i)!==w&&Math.abs(j)!==d)continue
      const front=j===d,side=Math.abs(i)===w
      if(front&&!i){put(x,y,z+j,45);put(x,y+2,z+j,12);continue}
      for(let k=0;k<3;k++){
        const glass=k===1&&(side?j%2===0&&Math.abs(j)<d:i%2!==0)
        put(x+i,y+k,z+j,glass?window:side&&Math.abs(j)===d?5:t,glass&&side?1:0)
      }
    }
  }
  function roof(x,y,z,w,d,t){
    for(let i=0;i<=w;i++){
      const r=w-i
      if(r)both(s=>{
        rect(x+s*r,y+i,z-d,1,2*d+1,44,s===1?1:3)
        if(r>1||s>0)rect(x+s*(r-1),y+i,z-d,1,2*d+1,t)
      })
      else rect(x,y+i,z-d,1,2*d+1,22)
    }
  }
  function tower(x,z,h,t,cap,y=1){
    for(let j=0;j<h;j++)rect(x-1,y+j,z-1,3,3,(i,k)=>j%4===2&&i===1&&k===2?12:t)
    rect(x-2,h+y,z-2,5,5,cap)
    rect(x-1,h+y+1,z-1,3,3,cap)
    put(x,h+y+2,z,57)
  }
  add('小狗的家','木屋前留一個有圍欄的小院子。',()=>{
    lawn(3,3);both(s=>{
      rect(s,1,-2,1,3,5);rect(s,2,-2,1,3,5);rect(s*3,1,0,1,4,39,1)
      put(s*2,1,3,16);put(s*2,1,0,55)
    })
    pole(0,1,-2,2,20);rect(-1,3,-2,3,3,9);rect(0,4,-2,1,3,27);both(s=>rect(s*2,3,-2,1,3,44,s===1?1:3));put(0,1,1,53)
  })
  add('星光夜市','紅白棚子掛上燈籠，招牌燈放在櫃檯旁。',()=>{
    lawn(3,2,20);both(s=>{pole(s*2,1,-1,3,5);pole(s*2,1,1,3,38);put(s,3,1,56)})
    canopy(3,-1,3,4,31,9);rect(-1,1,1,3,1,7);put(0,2,1,62);put(3,1,2,54);put(-3,1,2,55)
  })
  add('氣球樂園入口','走過彩色拱門，兩旁插旗子和氣球。',()=>{
    lawn(4,1,25);both(s=>{pole(s*2,1,0,3,11);put(s*2,4,0,10);put(s*4,1,0,61);put(s*3,1,1,55);put(s*2,5,0,57)})
    rect(-1,4,0,3,1,60);put(0,5,0,12)
  })
  add('沙漠綠洲','沙地裡有藍色小池、仙人掌和兩棵樹。',()=>{
    lawn(4,3,(x,z)=>(x-4)**2+(z-3)**2<6?33:4)
    both(s=>{plant(s*3,-2);put(s*3,1,2,18);put(s*2,1,3,17)})
    put(0,1,3,58)
  })
  add('生日野餐','彩色地毯圍著蛋糕台，四角綁上氣球。',()=>{
    lawn(3,3);rect(-2,1,-1,5,3,(x,z)=>x===2&&z===1?30:53)
    put(0,2,0,62);both(s=>{both(q=>put(s*3,1,q*3,61));put(s,1,-2,51);put(s*2,1,2,55)})
  })
  add('海灣小碼頭','木棧道伸入藍色海面，石柱上亮著燈。',()=>{
    lawn(4,3,11);both(s=>{both(q=>{pole(s,1,q*2,2,42);put(s,3,q*2,12)});put(s*3,1,1,19)})
    rect(0,1,-3,1,7,20);rect(-3,1,-1,3,2,20);put(-3,2,-1,58)
  })
  add('森林鞦韆','木架下用兩排木柱吊住長椅。',()=>{
    lawn(3,2);both(s=>{pole(s*2,1,0,4,5);pole(s,3,0,2,38);put(s*3,1,1,16);put(s*3,1,-1,6)})
    rect(-2,5,0,5,1,5);rect(-1,2,0,3,1,20);put(0,6,0,55)
  })
  add('音樂小舞台','黑白琴鍵前的平台，兩側立著音響。',()=>{
    lawn(4,2,20);rect(-3,1,1,7,1,31)
    for(let x of [-2,-1,1,2])put(x,2,1,32)
    both(s=>{pole(s*4,1,-1,3,32);put(s*4,4,-1,12);put(s*4,1,1,54)})
    rect(-2,1,-2,5,1,29);pole(1,2,-2,3,29);put(0,4,-2,29)
  })
  add('彩虹步橋','沿著兩端樓梯走上彩虹橋，橋下是藍色河道。',()=>{
    lawn(6,3,(x,z)=>x<2||x>10?1:11)
    for(let x=-5;x<=5;x++){
      let y=Math.min(3,6-Math.abs(x))
      rect(x,y,-1,1,3,y===3?60:37,y===3?0:x>0?1:3)
      if(y===3)both(s=>put(x,y+1,s,39))
      if(y>1)both(s=>pole(x,1,s,y-1,21))
    }
    both(s=>{put(s*5,1,3,16);put(s*5,1,-3,55)})
  })
  add('甜甜圈小舖','粉紅條紋屋頂下，櫃檯排滿甜甜圈。',()=>{
    lawn(4,3,25);both(s=>{pole(s*3,1,1,4,30);pole(s*3,1,-2,4,30);put(s*4,1,2,55)})
    canopy(4,-3,6,5,30,31);rect(-2,1,1,5,1,20);rect(-2,2,1,5,1,67)
    for(let y=1;y<=4;y++)rect(-2,y,-2,5,1,y===2?8:31)
    put(0,7,0,54)
  })
  add('小龍的岩漿洞','山洞中央留出入口，讓岩漿從洞內流出來。',()=>{
    lawn(5,4,(x,z)=>x===5&&z>=3?15:3)
    for(let y=1;y<=5;y++){
      let r=5-y
      for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++)
        if((Math.abs(x)===r||Math.abs(z)===r||y===4)&&!(y<=3&&Math.abs(x)<=1&&z>=0))put(x,y,z,y===5?15:(x+z)%3?21:32)
    }
    for(let y=1;y<=3;y++)rect(-1,y,y-4,3,1,21)
    both(s=>{put(s*2,1,2,66);put(s*3,2,4,15)})
  })
  add('紅磚風車','石磚塔裝上四片白色風葉，底下種花。',()=>{
    lawn(4,4);garden(4,4);tower(0,-1,6,7,22)
    put(0,5,1,5);put(0,5,2,10)
    for(let i=1;i<=3;i++)both(s=>{put(s*i,5,2,31);put(0,5+s*i,2,31)})
    both(s=>{put(3*s,6,2,31);put(-1,5+3*s,2,31)})
  })
  add('星光涼亭','四根柱子撐起藍屋頂，坐在沙發上看花。',()=>{
    lawn(4,4);garden(4,4);rect(-2,1,-2,5,5,20);both(s=>{both(q=>pole(s*2,2,q*2,3,38));put(s,2,-1,51);put(s,4,2,56)})
    for(let k=0;k<4;k++)rect(k-3,5+k,k-3,7-2*k,7-2*k,22)
    put(0,9,0,12);put(0,1,3,37)
  })
  add('小熊花圃','用咖啡色方塊拼出小熊的耳朵和鼻子。',()=>{
    lawn(4,3)
    for(let y=1;y<=5;y++)rect(-3,y,-2,7,3,(x,z)=>y===4&&z===2&&(x===1||x===5)?32:34)
    both(s=>{rect(s*3-(s>0?1:0),6,-2,2,2,34);rect(s*3,1,1,1,2,34);put(s*2,1,2,16)})
    rect(-1,2,1,3,1,20);rect(-1,3,1,3,1,x=>x===1?32:20);rect(-2,1,3,5,1,55)
  })
  add('海角燈塔','紅白相間的高塔，塔頂用燈照亮海邊。',()=>{
    lawn(4,4,(x,z)=>z>6?33:4)
    for(let y=1;y<9;y++)rect(-1,y,-2,3,3,y%4<2?9:31)
    rect(-2,9,-3,5,5,21);rect(-1,10,-2,3,3,12);rect(-1,11,-2,3,3,12);rect(-2,12,-3,5,5,9);rect(-1,13,-2,3,3,9);put(0,14,-1,57)
    both(s=>{put(s*3,1,3,19);put(s*3,1,-2,18)})
  })
  add('蘑菇精靈屋','紅菇頂灑上白點，木門旁長著小蘑菇。',()=>{
    lawn(4,4);walls(0,1,0,2,2,31)
    for(let i=0;i<3;i++){let r=3-i;rect(-r,4+i,-r,2*r+1,2*r+1,(x,z)=>(x+2*z+i)%5?9:31)}
    both(s=>{pole(s*3,1,-3,2,6);put(s*2,1,3,17);put(s,1,4,16)})
  })
  add('冰雪高塔城堡','冰牆圍著雪城，四角各有一座旗塔。',()=>{
    lawn(6,6,13);both(s=>both(q=>tower(s*4,q*4,q<0?8:5,14,13)))
    for(let y=1;y<=4;y++){
      rect(-2,y,-4,5,1,14)
      both(s=>rect(s*4,y,-2,1,5,14))
      for(let x=-2;x<=2;x++)if(y===4||Math.abs(x)>1)put(x,y,4,14)
    }
    both(s=>put(s*2,1,6,66));put(0,5,4,12)
  })
  add('珊瑚海旅館','海景旅館有兩層窗戶，走到沙灘就能看珊瑚。',()=>{
    lawn(7,6,(x,z)=>z>9?33:4);walls(0,1,-1,4,3,31)
    rect(-5,4,-5,11,9,20);walls(0,5,-2,3,2,25);roof(0,8,-2,4,3,20)
    both(s=>{plant(s*6,-2,2);put(s*6,1,-2,5);rect(s*3,1,5,1,2,19);put(s*2,1,4,19);rect(s*2-(s<0?2:0),5,2,3,1,39)})
  })
  add('觀星太空站','圓頂觀測艙旁有兩片太陽能板和火箭。',()=>{
    lawn(7,6,(x,z)=>(x+z)%5?21:23)
    for(let y=1;y<=6;y++){
      const r=[0,12,12,12,10,6,2][y]
      for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
        let d=x*x+z*z
        if(d<=r&&(d>=r-6||y>=5))put(x,y,z,y===2&&z===3?64:y>=5?8:y===3?33:31)
      }
    }
    both(s=>{pole(s*6,1,0,3,42);rect(s*6-1,4,-3,3,7,26);put(s*4,1,4,65);put(s*6,1,4,12)})
    put(0,7,0,12)
  })
  add('樹上秘密圖書館','大樹撐起閱讀平台，書櫃圍著桌椅。',()=>{
    lawn(6,6);garden(6,6)
    for(let y=1;y<=5;y++)rect(-1,y,-1,3,3,5)
    rect(-5,6,-4,11,9,20)
    both(s=>{plant(s*4,-4);rect(s*4,7,-3,1,6,50,s<0?1:3);rect(s*5,7,-4,1,9,39,1)
      pole(s*3,7,-2,3,5);rect(s*3-2,10,-4,5,5,6);rect(s*3-1,11,-3,3,3,6);put(s,7,1,49,s===1?3:1)})
    rect(-3,7,-3,7,1,50);put(0,7,1,48);put(0,7,3,53)
  })
  add('噴泉花園迷宮','從南邊入口繞過綠籬，找找中央的噴泉。',()=>{
    lawn(8,8,(x,z)=>x%2&&z%2?25:1)
    for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){
      const r=Math.max(Math.abs(x),Math.abs(z))
      if((r===7&&!(z===7&&!x))||(r===5&&!(x===5&&!z))||(r===3&&!(z===-3&&!x))){
        put(x,1,z,6);if(x%2===0&&z%2===0)put(x,2,z,16)
      }
    }
    rect(-1,1,-1,3,3,25);put(0,2,0,63);both(s=>{put(s,1,8,55);put(s,1,-8,12)})
  })
  add('雲端飛行教室','雲柱托著教室，彩色機翼伸向兩旁。',()=>{
    for(let y=0;y<4;y++)rect(-1,y,-1,3,3,24)
    rect(-6,4,-5,13,11,24);rect(-5,5,-4,11,9,20)
    both(s=>{rect(s*8-1,4,-2,3,5,60);rect(s*9,5,-2,1,5,24);rect(s*5,6,-4,1,9,39,1)
      pole(s*4,6,-4,4,31);put(s*4,11,-4,61);put(s*4,6,4,57)})
    for(let y=6;y<=9;y++)rect(-3,y,-4,7,1,(x)=>y===6||y===9||x===0||x===6?5:28)
    for(let x of [-3,0,3])for(let z of [-2,1]){put(x,6,z,48);put(x,6,z+1,49,2)}
    rect(-4,10,-5,9,2,24)
  })
  add('雙塔火車站','雙塔之間有候車大廳，門外是黑色軌道。',()=>{
    lawn(7,6,21);both(s=>tower(s*6,-1,6,7,22))
    walls(0,1,-1,3,3,20);roof(0,4,-1,4,4,7)
    both(s=>{rect(s,1,3,1,4,32);put(s*5,1,3,51);put(s*6,1,4,54)})
    put(0,1,4,20);put(0,1,6,20)
  })
  add('海盜帆船','木船掛起紅白船帆，甲板藏著寶箱。',()=>{
    lawn(7,6,11)
    for(let y=1;y<=3;y++)for(let x=-4-y;x<=4+y;x++){
      let r=Math.min(y,5+y-Math.abs(x))
      rect(x,y,-r,1,2*r+1,y===3?20:34)
    }
    pole(0,4,0,10,5);put(0,14,0,57)
    for(let y=6;y<=12;y++)both(s=>{
      const n=y>10?3:4
      rect(s<0?-n:1,y,0,n,1,i=>i%2?31:9)
    })
    both(s=>{rect(-4,4,s*3,9,1,39);put(s*5,4,0,12)});put(3,4,2,58)
  })
  add('山谷溫泉館','藍瓦木屋旁有石頭溫泉，池畔點上燈。',()=>{
    lawn(7,6);walls(-2,1,-2,3,2,20);roof(-2,4,-2,4,3,5)
    rect(2,1,0,6,6,(x,z)=>x*z===0||x===5||z===5?21:33)
    both(s=>{if(s>0)plant(-6,4);else put(-7,1,-4,55);put(4+s*2,2,0,12);put(-2+s*2,1,2,55)})
    plant(5,-4);rect(-2,1,1,1,6,20)
  })
  return cards
}
if(typeof module!=='undefined')module.exports=islandDesigns

function islandNewIdeas(){
  const cards=[]
  function scene(name,hint,level,floor,place){
    const blocks=[],put=(x,y,z,type,rot=0)=>blocks.push({x,y,z,type,rot})
    for(let x=-4;x<=4;x++)for(let z=-3;z<=3;z++)put(x,0,z,floor)
    place(put)
    cards.push({name,hint,level,blocks})
  }
  scene('小餐廳','兩張方餐桌排在一起，放上漢堡、薯條和珍珠奶茶。空手點餐點就能吃！',1,314,p=>{
    for(let x=-4;x<=4;x++)p(x,1,-3,[337,68,74,68,75,68,68,340,341][x+4])
    for(const x of [-2,2]){
      for(let z=0;z<=1;z++){
        p(x,1,z,80);p(x,2,z,(x<0?258:261)+z)
        p(x-1,1,z,82,1);p(x+1,1,z,82,3)
      }
    }
  })
  scene('教室','先放黑板和講桌，再讓每一排課桌椅都朝向黑板。',2,314,p=>{
    for(let x=-4;x<=4;x++)for(let y=1;y<=3;y++)p(x,y,-3,306)
    for(let x=-1;x<=1;x++)p(x,2,-2,333)
    p(0,1,-1,335);p(-4,1,-2,337);p(4,1,-2,337)
    for(const x of [-3,-1,1,3])for(const z of [1,3])p(x,1,z,334)
  })
  scene('花園農場','沿著小路種花，另一邊種蔬菜。用欄杆圍出菜園。',1,1,p=>{
    for(let z=-2;z<=3;z++){
      p(0,1,z,187)
      for(let x=1;x<=4;x++){p(-x,1,z,z===-2?319:317+(x+z+4)%4);p(x,1,z,327+x)}
    }
    for(let x=-4;x<=4;x++)if(x)p(x,1,-3,316)
  })
  scene('音樂廣場','把八個音排成一列，空手點一下試聽。最後點煙火筒慶祝！',2,307,p=>{
    for(let x=-4;x<=3;x++)p(x,1,0,357+x)
    for(const x of [-4,4]){p(x,1,-2,361);p(x,1,2,344)}
    for(let x=-3;x<=3;x++)for(let y=1;y<=3-Math.abs(x)%3;y++)p(x,y,-3,[9,27,10,28,33,11,29][x+3])
  })
  return cards
}
