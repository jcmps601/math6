'use strict';
const catalog=typeof module!=='undefined'?require('./blocks.js'):IslandBlocks;
function createIsland(player, changed=()=>{}) {
  const key='island-trial401', cells=new Uint8Array(48*48*24);
  const index=(x,y,z)=>x+48*(z+48*y);
  const inside=(x,y,z)=>Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(z)&&
    x>=0&&x<48&&z>=0&&z<48&&y>=0&&y<24;
  const {list,variants,door}=catalog;
  const raw=(x,y,z)=>inside(x,y,z)?cells[index(x,y,z)]:0;
  const get=(x,y,z)=>variants[raw(x,y,z)&127]?.type||0;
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
  const base=cells.slice(),history=[];
  const coords=i=>({x:i%48,y:Math.floor(i/2304),z:Math.floor(i/48)%48});
  const variant=c=>variants[c&127];
  const part=c=>variant(c).parts[c>>7];
  const delta=v=>index(...v.offset);
  function read(x,y,z){
    const c=raw(x,y,z);
    if(!c)return {x,y,z,type:0,rot:0,state:0};
    const v=variant(c),{type,rot,state}=v;
    return {...coords(index(x,y,z)-(c>>7)*delta(v)),type,rot,state};
  }
  function entries(e){
    if(!e)return;
    const {x,y,z,type,rot=0,state=0}=e,d=list[type];
    if(!inside(x,y,z)||!y||!Number.isInteger(type)||type<0||type>=list.length||
       !Number.isInteger(rot)||rot<0||rot>(d?.dir?3:0)||
       !Number.isInteger(state)||state<0||state>+(type===door))return;
    const i=index(x,y,z),code=type?d.code+rot+4*state:0;
    if(!d?.pair)return [[i,code]];
    const v=variant(code),[a,b,c]=v.offset;
    if(inside(x+a,y+b,z+c))return [[i,code],[i+delta(v),code|128]];
  }
  function touches(b,x,y,z,p){
    return p.x+.3399>x+b[0]/16&&p.x-.3399<x+b[3]/16&&
      p.z+.3399>z+b[2]/16&&p.z-.3399<z+b[5]/16&&
      p.y+1.7799>y+b[1]/16&&p.y<y+b[4]/16;
  }
  // Highest intersecting surface. A fence cannot be auto-climbed.
  function surface(x,y,z,walking=false){
    let h=-Infinity;
    const pos={x,y,z};
    for(let i=Math.floor(x-.3399);i<=x+.3399;i++)for(let k=Math.floor(z-.3399);k<=z+.3399;k++)
      for(let j=Math.floor(y);j<y+1.7799;j++){
        const c=raw(i,j,k);if(!c)continue;
        for(const b of part(c).hit)if(touches(b,i,j,k,pos)){
          if(walking&&list[variant(c).type].fence)return Infinity;
          h=Math.max(h,j+b[4]/16);
        }
      }
    return h;
  }
  const blocked=(x,y,z)=>surface(x,y,z)>y;
  function move(p,axis,amount,ground){
    const prev=p[axis];p[axis]=Math.max(.35,Math.min(47.65,prev+amount));
    const h=surface(p.x,p.y,p.z,true);
    if(h<=p.y)return false;
    if(ground&&h<=p.y+1&&!blocked(p.x,h,p.z)&&!blocked(axis==='x'?prev:p.x,h,axis==='z'?prev:p.z)){
      p.y=h;return true;
    }
    p[axis]=prev;return false;
  }
  function plan(edit,players=player?[player]:[]){
    const next=entries(edit);if(!next)return;
    const {x,y,z,type}=edit,old=read(x,y,z);
    if(!type&&!old.type)return;
    if(type&&old.type&&(type!==door||old.type!==door||old.y!==y||
       old.rot!==(edit.rot??0)||old.state===(edit.state??0)))return;
    if(type)for(const [i,c] of next){
      if(!old.type&&cells[i])return;
      const a=coords(i);
      if(players.some(p=>part(c).hit.some(b=>touches(b,a.x,a.y,a.z,p))))return;
    }
    return {old,changes:type?next:entries(old).map(([i])=>[i,0])};
  }
  function applyEdit(edit,players,record=true){
    const op=plan(edit,players);if(!op)return false;
    if(record){history.push(op.old);if(history.length>100)history.shift()}
    const dirty=new Set();
    for(const [i,c] of op.changes){
      cells[i]=c;
      const {x,z}=coords(i),chunk=(x>>3)+6*(z>>3);
      dirty.add(chunk);
      if(!(x%8)&&x)dirty.add(chunk-1);
      if(x%8===7&&x<47)dirty.add(chunk+1);
      if(!(z%8)&&z)dirty.add(chunk-6);
      if(z%8===7&&z<47)dirty.add(chunk+6);
    }
    changed([...dirty]);return true;
  }
  function undo(){
    if(!applyEdit(history.at(-1),undefined,false))return false;
    history.pop();return true;
  }
  function reset(){cells.set(base);history.length=0}
  // v2: skip immutable floor, implicit paired cells. Choose raw 7-bit stream
  // or runs of unchanged terrain, repeated values and literal bytes.
  function pack(){
    const data=cells.slice(2304),out=[2,0];
    for(let i=0;i<data.length;i++)if(data[i]&128)data[i]=0;
    const same=i=>data[i]===base[i+2304];
    function run(tag,n){
      let v=(n-1)*4+tag;
      while(v>=128){out.push(128|(v&127));v>>=7}
      out.push(v);
    }
    for(let i=0;i<data.length;){
      const start=i++;
      if(same(start)){
        while(i<data.length&&same(i))i++;
        if(i===data.length)break;
        run(0,i-start);
      }else if(data[i]===data[start]&&data[i+1]===data[start]){
        while(data[i]===data[start])i++;
        run(1,i-start);out.push(data[start]);
      }else{
        while(i<data.length&&!same(i)&&!(data[i]===data[i+1]&&data[i]===data[i+2]))i++;
        run(2,i-start);
        for(let j=start;j<i;j++)out.push(data[j]);
      }
    }
    if(out.length<=2+data.length*7/8)return Uint8Array.from(out);
    const dense=new Uint8Array(2+data.length*7/8);dense.set([2,1]);
    for(let i=0;i<data.length;i++){
      const j=2+(7*i>>3),s=7*i%8;
      dense[j]|=data[i]<<s;if(s>1)dense[j+1]|=data[i]>>(8-s);
    }
    return dense;
  }
  function check(ok){if(!ok)throw Error('存檔格式錯誤')}
  function unpack(bytes){
    const tmp=base.slice();
    check(bytes instanceof Uint8Array&&bytes[0]===2&&bytes.length<=46370);
    if(bytes[1]===1){
      check(bytes.length===46370);
      for(let i=0;i<52992;i++){
        const j=2+(7*i>>3);
        tmp[2304+i]=((bytes[j]|bytes[j+1]<<8)>>(7*i%8))&127;
      }
    }else{
      check(bytes[1]===0);
      let i=2304,j=2;
      while(j<bytes.length){
        let v=0,s=0,b;
        do{check(j<bytes.length&&s<=14);b=bytes[j++];v|=(b&127)<<s;s+=7}while(b&128);
        const end=i+(v>>2)+1,tag=v&3;
        check(end<=tmp.length&&tag!==3);
        if(tag===1){check(j<bytes.length);tmp.fill(bytes[j++],i,end)}
        if(tag===2){check(j+end-i<=bytes.length);tmp.set(bytes.subarray(j,j+end-i),i);j+=end-i}
        i=end;
      }
    }
    for(const c of tmp)check(c<variants.length);
    for(let i=2304;i<tmp.length;i++){
      const c=tmp[i];if(!c||c&128||!list[variant(c).type].pair)continue;
      const pair=entries({...coords(i),...variant(c)});
      check(pair&&!tmp[pair[1][0]]);tmp[pair[1][0]]=c|128;
    }
    cells.set(tmp);history.length=0;
  }
  function save(storage,color){
    const bytes=pack();let str='';
    for(let i=0;i<bytes.length;i+=4096)str+=String.fromCharCode(...bytes.subarray(i,i+4096));
    storage.setItem(key,JSON.stringify({version:2,color,data:btoa(str)}));
  }
  function load(storage){
    const str=storage.getItem(key);if(str===null)return 0;
    const {color,blocks,version,data}=JSON.parse(str);
    check(Number.isInteger(color)&&color>=0&&color<6);
    if(version===2){
      check(typeof data==='string'&&data.length<=61828);
      unpack(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
    }else{
      check(version===undefined&&Array.isArray(blocks)&&blocks.length<=cells.length);
      const tmp=base.slice();
      for(const pair of blocks){
        check(Array.isArray(pair)&&pair.length===2);
        const [i,t]=pair;
        check(Number.isInteger(i)&&i>=2304&&i<cells.length&&Number.isInteger(t)&&t>=0&&t<=12);
        tmp[i]=t;
      }
      cells.set(tmp);history.length=0;
    }
    return color;
  }
  return {get,raw,part,read,top,applyEdit,canEdit:e=>!!plan(e),undo,reset,load,save,history,pack,unpack,blocked,surface,move};
}
if(typeof module!=='undefined')module.exports=createIsland;