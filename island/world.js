'use strict';
function createIsland(player, changed=()=>{}) {
  const key='island-trial401', cells=new Uint8Array(48*48*24);
  const index=(x,y,z)=>x+48*(z+48*y);
  const inside=(x,y,z)=>Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(z)&&
    x>=0&&x<48&&z>=0&&z<48&&y>=0&&y<24;
  const get=(x,y,z)=>inside(x,y,z)?cells[index(x,y,z)]:0;
  function top(x,z){
    for(let y=23;y>=0;y--)if(get(x,y,z))return y+1;
    return 0;
  }
  for(let x=0;x<48;x++)for(let z=0;z<48;z++){
    const d=Math.hypot(x-24,z-24)+1.4*Math.sin(x*.48)+1.2*Math.cos(z*.63);
    const h=d>21?1:d>18?3:4+Math.max(0,Math.ceil(4.3-Math.hypot(x-14,z-15)*.62));
    for(let y=0;y<h;y++)cells[index(x,y,z)]=y===0?3:d>18?4:y===h-1?1:2;
  }
  for(const [x,z] of [[18,23],[31,21],[24,11],[12,30],[34,32],[10,17],[37,15],[20,37],[16,13]]){
    const h=top(x,z);
    for(let y=0;y<4;y++)cells[index(x,h+y,z)]=5;
    for(let y=3;y<=5;y++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)
      if(a*a+b*b<=(y===5?2:5))cells[index(x+a,h+y,z+b)]=6;
  }
  const base=cells.slice(), diff=new Map(), history=[];
  function overlaps(x,y,z,p=player){
    return Math.abs(x+.5-p.x)<.84&&Math.abs(z+.5-p.z)<.84&&y<p.y+1.78&&y+1>p.y;
  }
  function applyEdit(edit,source='play'){
    if(!edit)return false;
    const {x,y,z,type}=edit;
    if(!inside(x,y,z)||!y||!Number.isInteger(type)||type<0||type>12)return false;
    const i=index(x,y,z), old=cells[i];
    if(old===type||type&&(source!=='load'&&overlaps(x,y,z)||source==='play'&&old))return false;
    if(source==='play'){
      history.push({x,y,z,type:old});
      if(history.length>100)history.shift();
    }
    cells[i]=type;
    if(base[i]===type)diff.delete(i);else diff.set(i,type);
    if(source!=='load'){
      const chunk=Math.floor(x/16)+3*Math.floor(z/16), dirty=[chunk];
      if(x%16===0&&x)dirty.push(chunk-1);
      if(x%16===15&&x<47)dirty.push(chunk+1);
      if(z%16===0&&z)dirty.push(chunk-3);
      if(z%16===15&&z<47)dirty.push(chunk+3);
      changed(dirty);
    }
    return true;
  }
  function undo(){
    if(!applyEdit(history.at(-1),'undo'))return false;
    history.pop();return true;
  }
  function reset(){cells.set(base);history.length=0;diff.clear()}
  function save(storage,color){
    storage.setItem(key,JSON.stringify({color,blocks:[...diff]}));
  }
  function load(storage){
    const raw=storage.getItem(key);
    if(raw===null)return 0;
    const {color,blocks}=JSON.parse(raw);
    if(!Number.isInteger(color)||color<0||color>=6||!Array.isArray(blocks)||blocks.length>cells.length||
      blocks.some(pair=>!Array.isArray(pair)||pair.length!==2||!Number.isInteger(pair[0])||
      pair[0]<2304||pair[0]>=cells.length||!Number.isInteger(pair[1])||pair[1]<0||pair[1]>12))
      throw Error('存檔格式錯誤');
    reset();
    for(const [i,type] of blocks)applyEdit({x:i%48,z:Math.floor(i/48)%48,y:Math.floor(i/2304),type},'load');
    return color;
  }
  return {get,top,applyEdit,undo,reset,load,save,history,overlaps};
}
if(typeof module!=='undefined')module.exports=createIsland;
