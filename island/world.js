'use strict';
const catalog=typeof module!=='undefined'?require('./blocks.js'):IslandBlocks;
const islandSize=Object.freeze({size:96,height:32,chunk:6});
function createIsland(player, changed=()=>{},visual=null) {
  const {size:N,height:H,chunk:C}=islandSize,A=N*N,R=N/C,shift=(N-48)/2;
  const key='island-trial401', cells=new Uint8Array(A*H);
  const index=(x,y,z)=>x+N*(z+N*y);
  const inside=(x,y,z)=>Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(z)&&
    x>=0&&x<N&&z>=0&&z<N&&y>=0&&y<H;
  const {list,variants,door}=catalog;
  const raw=(x,y,z)=>inside(x,y,z)?cells[index(x,y,z)]:0;
  const get=(x,y,z)=>variants[raw(x,y,z)&127]?.type||0;
  // Read-only chunk traversal for mesh building. Avoid a second dense scan.
  function home(){
    const x=N/2,z=x+5;
    if(top(x,z)>=3)return [x,z];
    let best=Infinity,spot=[x,z];
    for(let i=0;i<N;i++)for(let k=0;k<N;k++){
      const d=(x-i)**2+(z-k)**2;
      if(d<best&&top(i,k)>=3){best=d;spot=[i,k]}
    }
    return spot;
  }
  function scan(X,Z,buffer){
    let n=0;
    for(let y=0;y<H;y++)for(let z=Z;z<Z+C;z++){
      const start=index(X,y,z);
      for(let x=X,i=start;x<X+C;x++,i++)if(cells[i]){
        buffer[n++]=x;buffer[n++]=y;buffer[n++]=z;buffer[n++]=cells[i];
      }
    }
    return n;
  }
  function top(x,z){
    for(let y=H-1;y>=0;y--)if(get(x,y,z))return y+1;
    return 0;
  }
  // The entire legacy square, including water and empty space, is reserved.
  const trees=[[18,23],[31,21],[24,11],[12,30],[34,32],[10,17],[37,15],[20,37],[16,13]].map(([x,z])=>[x+shift,z+shift]);
  trees.push([12,64],[17,62],[8,68],[20,69],[14,72],[7,75],[23,76],[18,80],[11,82],[28,83],[34,79],[80,24],[86,19],[14,14],[12,10]);
  for(let X=0;X<N;X++)for(let Z=0;Z<N;Z++){
    const x=X-shift,z=Z-shift;
    let h,sand=false;
    if(x>=0&&x<48&&z>=0&&z<48){
      const d=Math.hypot(x-24,z-24)+1.4*Math.sin(x*.48)+1.2*Math.cos(z*.63);
      h=d>21?1:d>18?3:4+Math.max(0,Math.ceil(4.3-Math.hypot(x-14,z-15)*.62));
      sand=d>18;
    }else{
      const wave=Math.sin(X*.36)+Math.cos(Z*.31);
      const coast=Math.min(X,Z,N-1-X,N-1-Z)+wave;
      const inlet=Math.min(Math.hypot(X-12,Z-12),Math.hypot(X-84,Z-84));
      const lake=Math.hypot((X-62)*.78,Z-83)+wave*.7;
      const mountain=Math.hypot(X-51,Z-13);
      const plain=(X>=1&&X<=23&&Z>=30&&Z<55)||(X>=72&&X<=94&&Z>=34&&Z<59);
      const inner=Math.max(0,-x,x-47,-z,z-47);
      h=4+Math.max(0,Math.floor(10.8-mountain*.87));
      if(!plain){
        // Vary the new shore without touching the old sea. Leave two short crossings.
        const cove=Math.min(Math.hypot(X-25,Z-24)-6,Math.hypot(X-69,Z-25)-7,
          Math.hypot(X-27,Z-69)-5,Math.hypot(X-70,Z-69)-5);
        const north=Z<24&&inner<2.7+1.4*Math.sin(.29*X)+wave*.6;
        const south=Z>=72&&inner<2+1.8*Math.sin(.33*X)+wave*.5&&Math.abs(X-47)>3;
        if(coast<2||lake<5||inlet<10||cove<wave||north||south)h=1;
        else if(coast<4||lake<6.6||inlet<12||inner<4.2+wave||cove<2+wave||Z<7+wave&&X<40||Z>87+wave&&X<51)h=3;
        if((X===0||X===N-1)&&Math.abs(Z-(X?46:42))<11+wave)h=3;
        if(inlet<5+wave*.5)h=inlet<3.5?4:3;
        sand=h===3;
      }
    }
    for(let y=0;y<h;y++)cells[index(X,y,Z)]=y===0?3:sand?4:y===h-1?1:2;
  }
  for(const [x,z] of trees){
    const h=top(x,z);
    for(let y=0;y<4;y++)cells[index(x,h+y,z)]=5;
    for(let y=3;y<=5;y++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)
      if(a*a+b*b<=(y===5?2:5))cells[index(x+a,h+y,z+b)]=6;
  }
  const base=cells.slice(),history=[];
  const coords=i=>({x:i%N,y:Math.floor(i/A),z:Math.floor(i/N)%N});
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
  // Keep valid airborne poses. For an overlap try the next surface, then
  // nearby footholds before climbing a taller stack.
  function safe(x,y,z){
    if(!blocked(x,y,z))return [x,y,z];
    let h=surface(x,y,z),best=null,distance=Infinity;
    while(h<=H){
      if(!blocked(x,h,z)){best=[x,h,z];distance=h-y;break}
      h=surface(x,h,z);
    }
    if(distance<=1)return best;
    for(let radius=1;radius<=Math.min(N,distance+1);radius++){
      for(let i=-radius;i<=radius;i++)for(let k=-radius;k<=radius;k++){
        if(Math.max(Math.abs(i),Math.abs(k))!==radius)continue;
        const a=Math.floor(x)+i+.5,b=Math.floor(z)+k+.5;
        if(a<0||a>=N||b<0||b>=N)continue;
        for(let j=Math.min(H-1,Math.floor(y+distance));j>=Math.max(0,y-distance-1);j--){
          const t=surface(a,j,b);
          if(t<3||blocked(a,t,b))continue;
          const d=Math.hypot(a-x,b-z,t-y);
          if(d<distance){best=[a,t,b];distance=d}
        }
      }
    }
    if(best)return best;
    const [a,b]=home();return [a+.5,top(a,b),b+.5];
  }
  function move(p,axis,amount,ground){
    const prev=p[axis];p[axis]=Math.max(.35,Math.min(N-.35,prev+amount));
    const h=surface(p.x,p.y,p.z,true);
    if(h<=p.y)return false;
    if(ground&&h<=p.y+1&&!blocked(p.x,h,p.z)&&!blocked(axis==='x'?prev:p.x,h,axis==='z'?prev:p.z)){
      p.y=h;return true;
    }
    p[axis]=prev;return false;
  }
  function plan(edit,players=player?(visual?[player,visual]:[player]):[]){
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
      const {x,y,z}=coords(i),chunk=Math.floor(x/C)+R*Math.floor(z/C);
      dirty.add(chunk);
      const affects=(a,b)=>get(a,y,b)||get(a,y-1,b);
      if(!(x%C)&&x&&affects(x-1,z))dirty.add(chunk-1);
      if(x%C===C-1&&x<N-1&&affects(x+1,z))dirty.add(chunk+1);
      if(!(z%C)&&z&&affects(x,z-1))dirty.add(chunk-R);
      if(z%C===C-1&&z<N-1&&affects(x,z+1))dirty.add(chunk+R);
    }
    const old=op.old,low=Math.min(old.y,edit.y);
    // Faces at the layer above and below can change. Leaves cast shade up to six layers down.
    changed([...dirty],{from:Math.max(0,low-(old.type===6||edit.type===6?6:1)),
      to:Math.min(H,Math.max(...op.changes.map(([i])=>coords(i).y))+2)});return true;
  }
  function undo(){
    if(!applyEdit(history[history.length-1],undefined,false))return false;
    history.pop();return true;
  }
  function reset(){cells.set(base);history.length=0}
  // v3: skip immutable floor, implicit paired cells. Choose raw 7-bit stream
  // or runs of unchanged terrain, repeated values and literal bytes.
  function pack(){
    const data=cells.slice(A),out=[3,0];
    for(let i=0;i<data.length;i++)if(data[i]&128)data[i]=0;
    const same=i=>data[i]===base[i+A];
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
    const dense=new Uint8Array(2+data.length*7/8);dense.set([3,1]);
    for(let i=0;i<data.length;i++){
      const j=2+(7*i>>3),s=7*i%8;
      dense[j]|=data[i]<<s;if(s>1)dense[j+1]|=data[i]>>(8-s);
    }
    return dense;
  }
  function check(ok){if(!ok)throw Error('存檔格式錯誤')}
  const migrate=i=>index(i%48+shift,Math.floor(i/2304),Math.floor(i/48)%48+shift);
  function unpack(bytes){
    check(bytes instanceof Uint8Array&&(bytes[0]===2||bytes[0]===3));
    const old=bytes[0]===2,side=old?48:N,plane=side*side,volume=plane*(old?24:H);
    const limit=2+(volume-plane)*7/8;
    check(bytes.length<=limit);
    const tmp=old?new Uint8Array(volume):base.slice();
    if(old)for(let i=0;i<volume;i++)tmp[i]=base[migrate(i)];
    if(bytes[1]===1){
      check(bytes.length===limit);
      for(let i=0;i<volume-plane;i++){
        const j=2+(7*i>>3);
        tmp[plane+i]=((bytes[j]|bytes[j+1]<<8)>>(7*i%8))&127;
      }
    }else{
      check(bytes[1]===0);
      let i=plane,j=2;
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
    for(let i=plane;i<tmp.length;i++){
      const c=tmp[i];if(!c||c&128||!list[variant(c).type].pair)continue;
      const [dx,dy,dz]=variant(c).offset;
      const x=i%side+dx,z=Math.floor(i/side)%side+dz,j=i+dx+dz*side+dy*plane;
      check(x>=0&&x<side&&z>=0&&z<side&&j<volume&&!tmp[j]);tmp[j]=c|128;
    }
    if(old){
      cells.set(base);
      for(let i=plane;i<volume;i++)cells[migrate(i)]=tmp[i];
    }else cells.set(tmp);history.length=0;
  }
  let loaded=null,asked=false,conflict;
  function save(storage,color,replace=false){
    const bytes=pack();let str='';
    for(let i=0;i<bytes.length;i+=4096)str+=String.fromCharCode(...bytes.subarray(i,i+4096));
    const next=JSON.stringify({version:3,color,data:btoa(str)});
    const current=storage.getItem(key);
    if(current!==loaded&&current!==next){
      const accepted=replace&&conflict===current;
      conflict=current;
      if(!accepted){
        if(asked)return false;
        asked=true;
        if(!globalThis.confirm?.('另一頁已存了新作品。要用這一頁的作品蓋過它嗎？按取消會保留另一頁的作品。'))return false;
      }
      if(storage.getItem(key)!==current)return false;
    }
    storage.setItem(key,next);loaded=next;return true;
  }
  function load(storage){
    const str=loaded=storage.getItem(key);if(str===null)return 0;
    const {color,blocks,version,data}=JSON.parse(str);
    check(Number.isInteger(color)&&color>=0&&color<6);
    if(version===2||version===3){
      check(typeof data==='string'&&data.length<=4*Math.ceil((2+(H-1)*A*7/8)/3)&&atob(data).charCodeAt(0)===version);
      unpack(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
    }else{
      check(version===undefined&&Array.isArray(blocks)&&blocks.length<=55296);
      const tmp=base.slice();
      for(const pair of blocks){
        check(Array.isArray(pair)&&pair.length===2);
        const [i,t]=pair;
        check(Number.isInteger(i)&&i>=2304&&i<55296&&Number.isInteger(t)&&t>=0&&t<=12);
        tmp[migrate(i)]=t;
      }
      cells.set(tmp);history.length=0;
    }
    return color;
  }
  return {...islandSize,home,scan,entries,get,raw,part,read,top,applyEdit,canEdit:(e,players)=>!!plan(e,players),undo,reset,load,save,history,pack,unpack,blocked,safe,surface,move};
}
if(typeof module!=='undefined')module.exports=createIsland;