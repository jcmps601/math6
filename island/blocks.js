'use strict';
// Local coordinates in sixteenths. Front = +Z, quarter turns toward +X.
const IslandBlocks=(()=>{
  const groups=['自然','建材','顏色','造型','家具','夢幻'],list=[null];
  const box=(x,y,z,w,h,d,t)=>[x,y,z,x+w,y+h,z+d,t];
  const B=box,full=B(0,0,0,16,16,16);
  function add(name,group,paint,model,options={}){
    const type=list.length;
    list.push({type,name,group,paint:'#'+paint,model:model||[[...full.slice(0,6),type]],solid:!model,...options});
    return type;
  }
  const dir={dir:true},pass={pass:true},glow={glow:true};
  '草 土 石 沙 木頭 樹葉 磚 玻璃 紅 黃 藍 燈'.split(' ').forEach((n,i)=>
    add(n,[0,0,0,0,0,0,1,1,2,2,2,5][i],'89ce59 b77950 99a5b6 ffe099 bb7740 43b86a de6951 9fe9fa ff5459 ffca36 4994ff fff48a'.split(' ')[i],null,i===11?glow:{}));
  add('雪',0,'f4fbff');add('冰',0,'78daff');add('岩漿',0,'ff7226',null,glow);
  add('花',0,'ff558b',[B(7,0,7,2,10,2,6),B(3,4,7,5,2,2,6),B(3,9,6,10,4,4,16),B(6,6,6,4,10,4,16),B(6,9,5,4,4,6,10)],pass);
  add('蘑菇',0,'ed3c43',[B(6,0,6,4,7,4,13),B(2,6,2,12,4,12,17),B(4,10,4,8,3,8,17),B(5,13,7,3,1,3,13),B(9,7,13,3,2,2,13)],pass);
  add('仙人掌',0,'28995a',[B(6,0,6,4,16,4,18),B(1,5,6,5,3,4,18),B(1,8,6,3,4,4,18),B(10,8,6,5,3,4,18),B(12,11,6,3,3,4,18)]);
  add('珊瑚',0,'ff8273',[B(6,0,6,4,14,4,19),B(1,4,7,14,3,2,19),B(1,7,7,3,5,2,19),B(12,7,7,3,9,2,19),B(7,7,2,2,3,12,19)],pass);
  add('木板',1,'e8ae69');add('石磚',1,'9194a8');add('屋瓦',1,'427baa');add('鐵板',1,'bccdde');add('雲朵',1,'d4e9ff');
  add('馬賽克',1,'50cec4');add('太陽能板',1,'294687');
  '橘 綠 紫 粉 白 黑 青 咖啡 萊姆'.split(' ').forEach((n,i)=>add(n,2,'ff892b 3bb352 9052da ff86bb ffffff 323143 12cecc 895239 b3ec45'.split(' ')[i]));
  for(const [n,t] of [['木',20],['石',21]]){
    add(n+'半磚',3,'ffffff',[B(0,0,0,16,8,16,t)]);
    add(n+'樓梯',3,'ffffff',[B(0,0,0,16,8,16,t),B(0,8,0,16,8,8,t)],dir);
    add(n+'柱',3,'ffffff',[B(2,0,2,12,2,12,t),B(4,2,4,8,12,8,t),B(2,14,2,12,2,12,t)]);
    add(n+'圍欄',3,'ffffff',[B(6,0,6,4,16,4,t),B(0,4,7,16,3,2,t),B(0,11,7,16,3,2,t)],{...dir,fence:true});
  }
  add('斜屋頂',3,'ffffff',Array.from({length:8},(_,i)=>B(0,0,2*i,16,16-i*2,2,22)),dir);
  const door=add('門',4,'ae6237',null,{...dir,pair:'up',solid:false});
  const frame=[B(0,0,6,16,2,4,20),B(0,14,6,16,2,4,20),B(0,2,6,2,12,4,20),B(14,2,6,2,12,4,20)];
  add('窗',4,'ffffff',[...frame,B(7,2,7,2,12,2,20),B(2,7,7,12,2,2,20)],{...dir,hit:[B(0,0,6,16,16,4)]});
  const bed=add('床',4,'ffffff',[B(1,0,0,14,4,16,5),B(1,4,0,14,4,16,30)],{...dir,pair:'back'});
  const legs=(s,h)=>[s,14-s].flatMap(x=>[s,14-s].map(z=>B(x,0,z,2,h,2,5)));
  add('桌子',4,'ffffff',[...legs(1,10),B(0,10,0,16,2,16,20)]);
  add('椅子',4,'ffffff',[...legs(3,6),B(2,6,2,12,2,12,20),B(2,8,2,12,8,2,5)],dir);
  add('書櫃',4,'ffffff',[B(0,0,3,16,16,8,5),...[1,8].flatMap(y=>[9,10,11,28,29].map((t,i)=>B(1+3*i,y,11,2,4+i%3,2,t)))],dir);
  add('沙發',4,'ffffff',[B(0,0,1,16,6,14,29),B(0,6,1,16,8,4,30),...[0,13].map(x=>B(x,6,5,3,4,10,30))],dir);
  add('冰箱',4,'ffffff',[B(2,0,2,12,16,11,23),B(2,1,13,12,9,1,31),B(2,11,13,12,5,1,31),B(3,6,14,1,3,1,32)],dir);
  add('地毯',4,'ffffff',[B(0,0,0,16,.5,16,29),B(2,.5,2,12,.1,12,10),B(4,.6,4,8,.1,8,30)],pass);
  add('招牌燈',4,'ffffff',[B(7,0,7,2,8,2,32),B(0,7,6,16,8,4,29),B(2,10,10,10,2,1,12),B(10,8,10,2,6,1,12),B(12,10,10,2,2,1,12)],{...dir,...glow});
  add('盆栽',4,'ffffff',[B(4,0,4,8,6,8,7),B(3,5,3,10,2,10,27),B(6,7,6,4,4,4,5),B(3,9,3,10,6,10,6)]);
  add('燈籠',5,'ffffff',[B(4,2,4,8,12,8,32),B(2,4,2,12,8,12,9),B(1,7,1,14,2,14,12),B(7,14,7,2,2,2,10)],glow);
  add('旗子',5,'ffffff',[B(2,0,7,2,16,2,5),B(4,8,7,8,7,2,9),B(12,10,7,3,3,2,10)],{...dir,...pass});
  add('寶箱',5,'ffffff',[B(1,0,2,14,11,12,5),B(1,6,1,14,2,14,32),B(6,5,15,4,4,1,10),...[3,11].flatMap(x=>[B(x,11,2,2,1,12,10),B(x,0,14,2,6,1,10),B(x,8,14,2,3,1,10)])],dir);
  add('星星燈',5,'ffffff',[B(1,8,6,14,3,4,10),B(6,10,6,4,6,4,10),B(4,5,5,8,5,6,12),...[3,10].map(x=>B(x,2,6,3,4,4,10))],{...dir,...glow,...pass});
  add('彩虹',5,'ffffff');
  add('氣球',5,'ffffff',[B(7,0,7,1,9,1,31),B(3,7,3,10,7,10,30),B(5,5,5,6,11,6,30),B(5,11,13,2,2,1,31)],pass);
  add('蛋糕',5,'ffffff',[B(1,0,1,14,6,14,20),B(1,3,1,14,1,14,30),B(1,6,1,14,2,14,31),B(7,8,7,2,5,2,33),B(7,13,7,2,3,2,10)]);
  add('噴泉',5,'ffffff',[B(0,0,0,16,3,16,21),B(1,3,1,14,1,14,33),B(6,4,6,4,6,4,13),B(3,9,3,10,2,10,14),B(7,11,7,2,5,2,33)]);
  add('太空艙窗',5,'ffffff',[B(0,0,6,16,16,4,23),B(2,3,10,12,10,2,32),B(3,2,10,10,12,2,32),B(4,4,12,8,8,1,11),B(5,8,13,2,3,1,14)],dir);
  add('火箭',5,'ffffff',[B(5,2,5,6,11,6,31),B(6,13,6,4,3,4,9),B(7,8,11,2,2,1,11),...[2,11].map(x=>B(x,0,6,3,6,4,9))],dir);
  add('水晶',5,'ffffff',[B(5,0,5,6,13,6,29),B(7,13,7,2,3,2,30),B(1,0,7,4,7,4,33),B(11,0,6,4,9,4,14)],glow);
  add('甜甜圈',5,'ffffff',[...[1,11].flatMap(i=>[B(i,0,3,4,4,10,20),B(i,4,3,4,2,10,30)]),...[1,11].flatMap(i=>[B(5,0,i,6,4,4,20),B(5,4,i,6,2,4,30)])]);
  function rotate(b,r){
    let [x,y,z,X,Y,Z,t]=b;
    while(r--)[x,z,X,Z]=[z,16-X,Z,16-x];
    return [x,y,z,X,Y,Z,t];
  }
  const variants=[null],dirs=[[0,-1],[-1,0],[0,1],[1,0]];
  for(const d of list.slice(1)){
    d.code=variants.length;
    for(let state=0;state<=(d.type===door?1:0);state++)for(let rot=0;rot<(d.dir?4:1);rot++){
      const [dx,dz]=dirs[rot],offset=d.pair==='up'?[0,1,0]:[dx,0,dz];
      const parts=[d.model];
      if(d.type===bed)parts.push([B(1,0,0,14,4,16,5),B(1,4,0,14,4,16,31),B(3,8,2,10,2,6,13)]);
      if(d.type===door)for(let i=0;i<2;i++){
        const panel=[B(0,0,0,16,16,2,door),i?B(3,3,2,10,10,.5,14):B(12,12,2,2,2,.5,10)];
        parts[i]=state?panel.map(([x,y,z,X,Y,Z,t])=>[z,y,x,Z,Y,X,t]):panel;
      }
      variants.push({type:d.type,rot,state,offset,parts:parts.map(part=>{
        const model=part.map(b=>rotate(b,rot));
        return {model,hit:d.type===door?[model[0]]:d.pass?[]:d.hit?d.hit.map(b=>rotate(b,rot)):model};
      })});
    }
  }
  return {list,groups,variants,door,bed};
})();
if(typeof module!=='undefined')module.exports=IslandBlocks;