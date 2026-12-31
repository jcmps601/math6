// 正式版與工作室共用。以零號的分片面甲、橘金瞳環與青白獨眼重畫小尺寸版本。
var core392=false,coreArt392;
function coreFace392(c,x,y,size,dir){
 if(!coreArt392){
  const a=coreArt392=document.createElement('canvas');a.width=a.height=168;
  const g=a.getContext('2d');g.translate(84,84);g.scale(4,4);g.lineJoin='round';
  const dark='#081336',rim='#36567c',bone='#bce1ff',lit='#67ffff';
  function plate(d,f,e=dark,w=1.4){
   const p=new Path2D(d);g.fillStyle=f;g.fill(p);g.strokeStyle=e;g.lineWidth=w;g.stroke(p)
  }
  function disk(x,y,r,f){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill()}
  disk(0,0,18,dark);disk(0,0,16,rim);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   plate('M0 -11L3 -20 8 -15 19 -18 16 -6 10 -2Z',bone);
   plate('M3 -11L8 -14 17 -16 11 -6Z',rim,rim,.5);
   plate('M3 13L14 3 19 5 14 14 4 20Z',bone);
   plate('M6 17L17 6 13 13Z',rim,rim,.6);
   plate('M13 -3H19V3H13Z',lit);g.restore()
  }
  const eye=g.createRadialGradient(0,0,4,0,0,12);
  eye.addColorStop(0,'white');eye.addColorStop(.65,lit);eye.addColorStop(1,'#1380bb');
  disk(0,0,13,dark);disk(0,0,11.4,eye);disk(1,0,7.9,dark);
  disk(1,0,7,'#ff962f');disk(1,0,4.9,dark);disk(1,0,1.6,lit);disk(-2,-3,1.5,'white')
 }
 c.save();c.translate(x,y);c.scale(1,dir===-1?-1:1);c.drawImage(coreArt392,-size/2,-size/2,size,size);c.restore()
}
// 有駕駛座的原版船與飛碟已由 drawCubeFace 畫出。其他形態保留外輪廓與動作。
function coreForm392(c,p,custom){
 if(!p.sub&&!p.flux&&!p.wheel&&(p.mode==='cube'||!custom&&(p.mode==='ship'||p.mode==='ufo')))return;
 const size=p.wheel?26:p.mode==='wave'?17:p.mode==='robot'?21:24;
 // Default bodies already flipped the canvas. Workshop sprites restore it.
 const dir=custom||p.wheel?p.gdir:1;
 coreFace392(c,0,p.mode==='robot'?-6*dir:0,size,dir)
}

var moon383=false,moonArt383;
function moonFace383(c,x,y,size,dir){
 // 預先畫好對稱翅脈和繭絲，雙人與選關縮圖共用。
 if(!moonArt383){
  const a=moonArt383=document.createElement('canvas');a.width=a.height=132;
  const g=a.getContext('2d',{willReadFrequently:true});g.translate(66,66);g.scale(3,3);g.lineJoin=g.lineCap='round';
  function paint(d,fill,stroke='#17143e',w=1.4){
   const p=new Path2D(d);
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
  }
  function silk(...colors){
   const v=g.createLinearGradient(0,-19,0,19);
   colors.forEach((col,i)=>v.addColorStop(i/(colors.length-1),col));return v
  }
  const wing=silk('#fffce1','#60fbe6','#4180cb','#bc83ff','#ffcce5');
  const shell=silk('#e0fffa','#a6c4fd','#473173','#292156');
  paint('M-19 -9Q-19 -19 -9 -19H9Q19 -19 19 -9V9Q19 19 9 19H-9Q-19 19 -19 9Z',shell,'#e2fffa');
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   paint('M3 2Q4 -15 19 -18Q23 -5 15 2C23 6 18 17 8 18Q3 12 3 2Z',wing);
   paint('M6 1Q9 -9 18 -15M7 2Q12 3 18 -3M6 5Q13 6 15 13',null,'#fff9de',.85);
   paint('M11 -5Q10 -10 17 -12Q18 -5 11 -5Z','#4b2c80','#fff5d7',.9);
   paint('M10 10Q11 5 15 9Q14 13 10 10Z','#ffd8fe','#583896',1);
   g.restore()
  }
  paint('M0 -15C-12 -10 -14 12 0 19C14 12 12 -10 0 -15Z',shell,'#fffad8');
  paint('M-8 8Q-1 14 7 10M8 6Q3 12 -4 14M-5 13L2 16',null,'#affff4',1.15);
  paint('M-10 -3Q0 -8 10 -3Q11 8 0 8Q-11 8 -10 -3Z','#161938','#99fff7',1);
  for(const x of [-4,4]){g.fillStyle='#92ffff';g.beginPath();g.ellipse(x,1,1.65,3,0,0,7);g.fill()}
  paint('M-5 -16C-5 -9 3 -8 6 -15C7 -4 -8 -4 -5 -16Z','#fff5ad','#643680',.85);
  paint('M1 -19L2 -16L5 -15L2 -14L1 -11L0 -14L-3 -15L0 -16Z','#fff',null)
 }
 c.save();c.translate(x,y);c.scale(size/40,(dir===-1?-1:1)*size/40);
 c.drawImage(moonArt383,-22,-22,44,44);c.restore()
}

function armorRow325(box){
 let row=document.getElementById('trophy325');
 if(!row){row=document.createElement('div');row.id='trophy325';box.after(row)}
 row.textContent='';
 for(const [idx,title,code] of [[10,'機械巨龍裝甲',1],[21,'時核星冠',2],[32,'月繭夢翼',3],[43,'零號核心裝甲',4]]){
  const item=document.createElement('button'),unlocked=hasBoss325(idx),active=[false,wear317,crown325,moon383,core392][code];
  item.type='button';item.id=['','armor321','crown325','moonArmor383','coreArmor392'][code];item.disabled=!unlocked;
  item.setAttribute('aria-pressed',String(active));
  const preview=document.createElement('canvas');preview.width=preview.height=108;
  (code===4?coreFace392:code===3?moonFace383:code===1?chapter321.dragonCore317:crownFace325)(preview.getContext('2d'),54,55,88,1);
  const txt=document.createElement('span');txt.textContent=title;
  const desc=document.createElement('small');
  desc.textContent=!unlocked?'第'+'一二三四'[code-1]+'章魔王\n打敗後解鎖':active?'已裝備\n點此卸下':'已解鎖\n點此穿上';
  txt.append(desc);item.append(preview,txt);row.append(item);
  item.onclick=()=>{
   if(!hasBoss325(idx))return;
   const chosen=active?0:code;
   if(window.JieZouArmor325&&window.JieZouArmor325(chosen)===false)return;
   wear317=chosen===1;crown325=chosen===2;moon383=chosen===3;core392=chosen===4;sfx.gem();buildCards()
  }
 }
}
