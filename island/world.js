'use strict';
const catalog=typeof module!=='undefined'?require('./blocks.js'):IslandBlocks;
const makeFlow=typeof module!=='undefined'?require('./flow.js'):createFlow;
const islandSize=Object.freeze({size:96,height:32,minY:-24,chunk:6});
// Negative layers follow the unchanged 32 layers. Adjacent Y need not be adjacent in memory.
function islandIndex(x,y,z){
  const {size,height}=islandSize;
  return x+size*(z+size*(y<0?height-1-y:y));
}
function createIsland(player, changed=()=>{},visual=null) {
  const {size:N,height:H,chunk:C,minY:L}=islandSize,A=N*N,R=N/C,shift=(N-48)/2;
  const key='island-trial401', cells=new Uint16Array(A*(H-L));
  const index=islandIndex, deep=A*H, layers=new Uint32Array(R*R),lit=new Uint8Array(R*R);
  let min=L,endLayer=deep;
  cells.fill(2,deep,deep+4*A);cells.fill(3,deep+4*A);
  const inside=(x,y,z)=>Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(z)&&
    x>=0&&x<N&&z>=0&&z<N&&y>=min&&y<H;
  const {list,variants,door}=catalog;
  const raw=(x,y,z)=>inside(x,y,z)?cells[index(x,y,z)]:0;
  const get=(x,y,z)=>variants[raw(x,y,z)&4095]?.type||0;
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
  // Skip untouched subterranean layers, including those above a horizontal tunnel.
  function scan(X,Z,buffer){
    let n=0;
    const mask=layers[X/C+R*Z/C];
    for(let y=mask?L:0;y<H;y++){
      if(y<0&&!(mask&(1<<-y)))continue;
      for(let z=Z;z<Z+C;z++){
        const start=index(X,y,z);
        for(let x=X,i=start;x<X+C;x++,i++)if(cells[i]&&!(cells[i]&32768)){
          buffer[n++]=x;buffer[n++]=y;buffer[n++]=z;buffer[n++]=cells[i];
        }
      }
    }
    return n;
  }
  function top(x,z){
    for(let y=H-1;y>=min;y--)if(raw(x,y,z)&&!(raw(x,y,z)&32768))return y+1;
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
  // The generated terrain uses only the original six terrain codes.
  const base=Uint8Array.from(cells),history=[];
  let waterVersion=0;
  const water=new Uint8Array(A);
  function freezeWater(){
    waterVersion++;
    for(let i=0;i<A;i++){
      // Old pools can contain coral and other open models at the waterline.
      const code=cells[i+2*A]&4095;
      water[i]=min===0||!base[i+2*A]||!code||!list[variants[code].type].solid?255:0;
    }
  }
  freezeWater();
  function wet(x,z){return x<0||z<0||x>=N||z>=N||!!water[Math.floor(x)+N*Math.floor(z)]}
  function markLamp(x,z,dirty){
    for(let a=Math.floor(Math.max(0,x-2)/C);a<=Math.floor(Math.min(N-1,x+2)/C);a++)
      for(let b=Math.floor(Math.max(0,z-2)/C);b<=Math.floor(Math.min(N-1,z+2)/C);b++){
        lit[a+R*b]=1;dirty?.add(a+R*b);
      }
  }
  function mark(x,y,z){
    if(y>0)return;
    endLayer=Math.max(endLayer,(H-y)*A);
    const mask=y===0?2:7<<(-y-1);
    // Include the solid boundary around excavations, also across chunk seams.
    for(let a=Math.max(0,x-1);a<=Math.min(N-1,x+1);a++)
      for(let b=Math.max(0,z-1);b<=Math.min(N-1,z+1);b++){
        const k=Math.floor(a/C)+R*Math.floor(b/C);
        layers[k]|=mask;
      }
  }
  const coords=i=>({x:i%N,y:i<deep?Math.floor(i/A):H-1-Math.floor(i/A),z:Math.floor(i/N)%N});
  const flow=makeFlow({index,coords,inside,raw,wet,dirs:catalog.dirs});
  const variant=c=>variants[c&4095];
  const part=c=>variant(c).parts[(c>>12)&3];

  function shape(c,x,y,z){
    const v=variant(c),d=list[v.type];
    if(d.link){
      let mask=0;
      catalog.dirs.forEach(([a,b],r)=>{
        const t=list[get(x+a,y,z+b)];
        if(t?.link||t?.name==='柵欄門'||t?.solid)mask|=1<<r;
      });
      return catalog.connected(c,mask);
    }
    if(d.stair){
      const [a,b]=catalog.dirs[v.rot];
      for(const s of [1,-1]){
        const n=variant(raw(x+s*a,y,z+s*b));
        if(n&&list[n.type].stair&&((n.rot-v.rot)&1))
          return catalog.connected(c,((n.rot-v.rot+4)%4===1?1:2)|(s===1?4:0));
      }
    }
    return c;
  }
  // Distances in model units. Sweep until the first pair of faces with
  // positive projected area touches (e.g. a pan can miss a stove ring).
  const zero=[0,0,0],contacts=new Map()
  function contact(a,b,axis){
    const key=(a*16384+b)*3+axis
    if(contacts.has(key))return contacts.get(key)
    const u=(axis+1)%3,v=(axis+2)%3
    let delta=-Infinity
    for(const m of part(a).contact)for(const n of part(b).contact){
      if(m[u]>=n[u+3]||m[u+3]<=n[u]||m[v]>=n[v+3]||m[v+3]<=n[v])continue
      if(m[axis+3]-16-n[axis]<=delta)continue
      const end=m.length>7?catalog.roundedEdge(m,variant(a).rot,n,axis,1):m[axis+3]
      const start=n.length>7?catalog.roundedEdge(n,variant(b).rot,m,axis,-1):-n[axis]
      delta=Math.max(delta,end+start-16)
    }
    contacts.set(key,delta)
    return delta
  }
  const slabs=new Set([36,40,211,214,217,220])
  const wallTypes=new Set([...slabs,38,42,46,64,212,215,218,221,224])
  function fit(c,x,y,z){
    if(!c)return zero
    const v=variant(c),d=list[v.type]
    if(d.lily&&y===2&&wet(x,z))return [0,.33,0]
    if(!d.fit)return zero
    const mount=d.mounts?v.state:0
    if(d.hanging||mount===2){
      const up=raw(x,y+1,z)
      const ceiling=slabs.has(get(x,y+1,z))?up:1
      return [0,-contact(c,ceiling,1)/16,0]
    }
    if(d.panel||mount===1){
      const [a,b]=catalog.dirs[v.rot],axis=a?0:2
      const [ox,,oz]=v.offsets[c>>12&3]
      let distance=Infinity
      for(const [u,,w] of v.offsets){
        const i=x+a+u-ox,k=z+b+w-oz,t=get(i,y,k)
        if(!t||list[t].liquid)continue
        if((v.type===98||v.type===256)&&!wallTypes.has(t)&&!list[t].solid&&!list[t].glass)continue
        const wall=wallTypes.has(t)?raw(i,y,k):1
        distance=Math.min(distance,a+b<0?-contact(wall,c,axis):-contact(c,wall,axis))
      }
      if(Number.isFinite(distance))return [a*distance/16,0,b*distance/16]
      if(!d.floor||mount===1)return zero
    }
    const below=raw(x,y-1,z),base=list[get(x,y-1,z)]
    const supported=base?.table||d.food&&[50,69,70,71,337,339].includes(base?.type)
    if(!supported||([58,228].includes(base.type)&&variant(below).state))
      return d.fixture||v.type===98&&below?[0,contact(1,c,1)/16,0]:zero
    const delta=contact(below,c,1)
    if(!Number.isFinite(delta))return zero
    return [0,delta/16+(base.floor?fit(below,x,y-1,z)[1]:0),0]
  }
  function light(c,x,y,z){
    const [a,b,d]=fit(c,x,y,z),v=variant(c)
    const [u,w]=catalog.dirs[v.rot]
    const inset=v.type===251||v.state===1&&list[v.type].mounts ? .25 : 0
    return [x+a+.5+u*inset,y+b+(v.type===248?.77:v.type===252?.18:.5),z+d+.5+w*inset]
  }
  const placementOffset=e=>fit(catalog.codeOf(list[e.type],e.rot,e.state),e.x,e.y,e.z)
  // Index translated collision boxes in every physical cell they occupy.
  // The original cells, owner keys and undo records never change.
  const moved=new Map(),extra=new Map()
  function refit(i){
    for(const key of moved.get(i)||[]){
      const bucket=extra.get(key)
      bucket.delete(i)
      if(!bucket.size)extra.delete(key)
    }
    moved.delete(i)
    const c=cells[i]
    if(!c||!list[variant(c).type].fit||!part(c).hit.length)return
    const {x,y,z}=coords(i),offset=fit(c,x,y,z)
    if(!offset.some(Boolean))return
    const keys=[]
    moved.set(i,keys)
    for(const box of part(c).hit){
      const m=box.slice(0,6).map((n,j)=>n+16*offset[j%3])
      for(let a=Math.floor(m[0]/16);a*16<m[3];a++)
        for(let b=Math.floor(m[1]/16);b*16<m[4];b++)
          for(let d=Math.floor(m[2]/16);d*16<m[5];d++){
            const key=index(x+a,y+b,z+d)
            if(!extra.has(key))extra.set(key,new Map())
            const bucket=extra.get(key)
            if(!bucket.has(i)){bucket.set(i,[]);keys.push(key)}
            bucket.get(i).push(m.map((n,j)=>n-16*[a,b,d][j%3]))
          }
    }
  }
  const chimneys=new Map()
  function indexChimney(i,c){
    const v=variant(c)
    if(v?.state&&list[v.type].smoke)chimneys.set(i,coords(i))
    else chimneys.delete(i)
  }
  function reindex(){
    chimneys.clear()
    for(let i=0;i<cells.length;i++)if(cells[i]>=2468&&cells[i]<4096)indexChimney(i,cells[i])
    for(let i=0;i<cells.length;i++)if(cells[i]&&list[variant(cells[i]).type].fit)refit(i)
  }
  const empty=[]
  function hits(x,y,z,c=raw(x,y,z)){
    if(!moved.size)return c?part(shape(c,x,y,z)).hit:empty
    if(!inside(x,y,z))return empty
    const i=index(x,y,z)
    const own=c&&!moved.has(i)?part(shape(c,x,y,z)).hit:empty
    const bucket=extra.get(i)
    return bucket?own.concat(...bucket.values()):own
  }
  function ladder(x,y,z){
    for(const dy of [.05,.8,1.35]){
      const i=Math.floor(x),k=Math.floor(z),j=Math.floor(y+dy);
      if(list[get(i,j,k)]?.ladder)return true;
    }
    return false;
  }
  function ore({x,y,z}){
    if(y>-6)return 0;
    let h=Math.imul(index(x,y,z),0x9e3779b1);
    h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;
    return h%32?0:232+Math.min(4,Math.floor((h>>>8)%100/24));
  }
  function read(x,y,z){
    const c=raw(x,y,z);
    if(!c)return {x,y,z,type:0,rot:0,state:0};
    const v=variant(c),{type,rot,state}=v;
    const [a,b,d]=v.offsets[(c>>12)&3],n=1;
    return {x:x-n*a,y:y-n*b,z:z-n*d,type,rot,state};
  }
  function entries(e){
    if(!e)return;
    const {x,y,z,type,rot=0,state=0}=e,d=list[type];
    if(!inside(x,y,z)||y===min||!Number.isInteger(type)||type<0||type>=list.length||
       !Number.isInteger(rot)||rot<0||rot>(d?.dir?3:0)||
       !Number.isInteger(state)||state<0||state>(d?.mounts?2:+!!(d?.toggle||d?.flip)))return;
    const i=index(x,y,z),code=type?catalog.codeOf(d,rot,state)|(d.liquid?32768:0):0;
    if(!d?.pair)return [[i,code]];
    const offsets=variant(code).offsets;
    if(offsets.every(([a,b,c])=>inside(x+a,y+b,z+c)))
      return offsets.map(([a,b,c],j)=>[index(x+a,y+b,z+c),code|(j<<12)]);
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
        if(flow.counts[2]&&flow.at(i,j,k)?.k===3){h=Math.max(h,j+1);continue}
        const c=raw(i,j,k);if(!c&&!extra.size)continue;
        for(const b of hits(i,j,k,c))if(touches(b,i,j,k,pos)){
          if(walking&&c&&list[variant(c).type].fence)return Infinity;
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
        for(let j=Math.min(H-1,Math.floor(y+distance));j>=Math.max(min,y-distance-1);j--){
          const t=surface(a,j,b);
          if(!Number.isFinite(t)||t<3&&t>=1&&wet(a,b)||blocked(a,t,b))continue;
          const d=Math.hypot(a-x,b-z,t-y);
          if(d<distance){best=[a,t,b];distance=d}
        }
      }
    }
    if(best)return best;
    const [a,b]=home();return [a+.5,top(a,b),b+.5];
  }
  function hot(x,y,z,rest,ladder=false,live=false){
    if(!flow.counts[2])return false;
    if(flow.touch(x,y,z,2,ladder?.52:.35,1.77,live))return true;
    if(!rest)return false;
    const {sx,sy,sz,facing}=rest,d=list[rest.type],a=facing*Math.PI/2;
    const h=sy+(d.lie?(rest.height||d.lie):d.sit)/16;
    return !!(flow.touch(sx+.5,h,sz+.5,2,.53,d.lie?.72:1.3,live)||
      d.lie&&flow.touch(sx+.5+Math.sin(a),h,sz+.5+Math.cos(a),2,.53,.72,live));
  }
  function foothold(x,y,z){
    return x>=.34&&x<=N-.34&&z>=.34&&z<=N-.34&&!(wet(x,z)&&y>=1&&y<3)&&
      !blocked(x,y,z)&&!hot(x,y,z)&&Math.abs(surface(x,y-.04,z)-y)<.001;
  }
  // Old foundations mark every column wet, including the whole island.
  function overWater(x,y,z){
    return y>=3&&wet(x,z)&&(min!==0||top(Math.floor(x),Math.floor(z))<3);
  }
  // Omit altitude for rooms still enforcing the original shore limit.
  function coast(x,z,y){
    if(y>=3)return x>=.35&&z>=.35&&x<=N-.35&&z<=N-.35;
    if(!wet(x,z))return true;
    const i=Math.floor(x),k=Math.floor(z);
    return top(i,k)>=3||!wet(i-1,k)||!wet(i+1,k)||!wet(i,k-1)||!wet(i,k+1);
  }
  function landing(x,y,z){
    function floor(a,b,h){
      for(let j=Math.min(H,Math.ceil(h));j>=min;j--){
        const t=surface(a,j-.05,b);
        if(Number.isFinite(t)&&t<=h+.001&&foothold(a,t,b)&&
          !flow.touch(a,t,b,1,.34,1.77)&&(!wet(a,b)||t>=3||h<1))return [a,t,b];
      }
    }
    // Over open water search for exposed shore, never a room under a roof.
    const offshore=overWater(x,y,z)&&!foothold(x,y,z);
    const below=!offshore&&floor(x,z,y);
    if(below)return below;
    let best,dist=Infinity;
    for(let r=0;r<=N&&r<=dist+1;r++){
      for(let i=-r;i<=r;i++)for(let k=-r;k<=r;k++){
        if(Math.max(Math.abs(i),Math.abs(k))!==r)continue;
        const a=Math.floor(x)+i+.5,b=Math.floor(z)+k+.5,d=Math.hypot(a-x,b-z);
        if(d>=dist||a<0||b<0||a>=N||b>=N||wet(a,b)&&top(Math.floor(a),Math.floor(b))<3)continue;
        if(offshore&&min!==0&&wet(a,b))continue;
        const spot=floor(a,b,H);
        if(offshore&&spot&&spot[1]<top(Math.floor(a),Math.floor(b))-.001)continue;
        if(spot){best=spot;dist=d}
      }
    }
    return best||safe(x,H,z);
  }
  function refuge(x,y,z,last,excludeCenter=false){
    let best=null,dist=Infinity;
    function tryCell(i,j,k){
      if(excludeCenter&&!i&&!k)return;
      const a=Math.floor(x)+i+.5,b=Math.floor(z)+k+.5;
      if(a<0||b<0||a>=N||b>=N)return;
      const h=surface(a,Math.floor(y)+j-.05,b);
      if(!Number.isFinite(h)||Math.abs(h-y)>1.1)return;
      const delta=Math.hypot(a-x,h-y,b-z);
      if(delta<dist&&foothold(a,h,b)){best=[a,h,b];dist=delta}
    }
    for(let radius=0;radius<=8;radius++){
      for(let i=-radius;i<=radius;i++)for(let k=-radius;k<=radius;k++){
        if(Math.max(Math.abs(i),Math.abs(k))!==radius)continue;
        for(const j of [0,1,-1,2])tryCell(i,j,k);
      }
      if(dist<radius+.5)return best;
      if(radius===1&&!best&&last&&(!excludeCenter||Math.hypot(last[0]-x,last[2]-z)>.75)&&foothold(...last))return last;
    }
    // A flooded shaft can have its only exit above the rim.
    if(!best)for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++){
      const a=Math.floor(x)+i+.5,b=Math.floor(z)+k+.5;
      for(let j=Math.ceil(y);j<=H;j++){
        const h=surface(a,j-.05,b);
        if(!Number.isFinite(h)||h<y||!foothold(a,h,b))continue;
        const delta=Math.hypot(a-x,h-y,b-z);
        if(delta<dist){best=[a,h,b];dist=delta}
        break;
      }
    }
    return best;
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
    if(list[type]?.liquid&&flow.issue(x,y,z,list[type].liquid))return;
    if(!type&&!old.type)return;
    if(type&&old.type&&(!list[type].toggle||old.type!==type||old.y!==y||old.x!==x||old.z!==z||
       old.rot!==(edit.rot??0)||old.state===(edit.state??0)))return;
    if(type)for(const [i,c] of next){
      if(!old.type&&cells[i])return;
      const a=coords(i);
      const [dx,dy,dz]=fit(c,a.x,a.y,a.z)
      if(players.some(p=>part(c).hit.some(b=>touches(b,a.x+dx,a.y+dy,a.z+dz,p))))return;
    }
    return {old,changes:type?next:entries(old).map(([i])=>[i,0])};
  }
  function applyEdit(edit,players,record=true){
    const op=plan(edit,players);if(!op)return false;
    if(record){history.push(op.old);if(history.length>100)history.shift()}
    const dirty=new Set();
    for(const [i,c] of op.changes){
      cells[i]=c;indexChimney(i,c);
      flow.edit(i,c&32768?list[variant(c).type].liquid:0);
      const {x,y,z}=coords(i),chunk=Math.floor(x/C)+R*Math.floor(z/C);
      mark(x,y,z);dirty.add(chunk);
      const affects=(a,b)=>get(a,y,b)||get(a,y-1,b);
      if(!(x%C)&&x&&affects(x-1,z))dirty.add(chunk-1);
      if(x%C===C-1&&x<N-1&&affects(x+1,z))dirty.add(chunk+1);
      if(!(z%C)&&z&&affects(x,z-1))dirty.add(chunk-R);
      if(z%C===C-1&&z<N-1&&affects(x,z+1))dirty.add(chunk+R);
    }
    const affected=new Set(op.changes.map(([i])=>i))
    for(const [i] of op.changes){
      const {x,y,z}=coords(i)
      if(list[get(x,y-1,z)]?.fit)affected.add(index(x,y-1,z))
      for(const [a,b] of catalog.dirs)if(list[get(x+a,y,z+b)]?.fit)affected.add(index(x+a,y,z+b))
      for(let j=y+1;list[get(x,j,z)]?.floor;j++)affected.add(index(x,j,z))
    }
    let high=edit.y
    for(const i of affected){
      const {x,y,z}=coords(i)
      high=Math.max(high,y)
      // A two-cell print moves as one frame across chunk edges.
      if(get(x,y,z)===246&&cells[i]>>12){
        const root=read(x,y,z)
        affected.add(index(root.x,y,root.z))
      }
      refit(i)
    }
    const updates=Array.from(affected,coords)
    changed.lighting?.(updates)
    changed.attachments?.(updates)
    const old=op.old;
    if(list[old.type]?.liquid||list[edit.type]?.liquid){changed([],{source:true});return true}
    if(edit.y<2&&(list[old.type]?.glow||list[edit.type]?.glow||list[edit.type]?.lamp||list[old.type]?.lamp)){
      markLamp(edit.x,edit.z,dirty);
      changed([...dirty],{from:Math.max(min,edit.y-2),to:Math.min(H,Math.max(edit.y+3,high+2))});
      return true;
    }
    const low=Math.min(old.y,edit.y);
    // Faces at the layer above and below can change. Leaves cast shade up to six layers down.
    changed([...dirty],{from:Math.max(min,low-(old.type===6||edit.type===6?6:1)),
      to:Math.min(H,high+2)});return true;
  }
  function undo(){
    if(!applyEdit(history[history.length-1],undefined,false))return false;
    history.pop();return true;
  }
  function reset(){chimneys.clear();moved.clear();extra.clear();flow.clear();cells.set(base);min=L;endLayer=deep;layers.fill(0);lit.fill(0);freezeWater();history.length=0}
  // v4: bits 0..11 fixed variant (including rotation/state), 12..13 part,
  // 14 reserved state, 15 liquid source. Derived parts and flow are never stored.
  function pack(){
    const out=[4,0,0,0];
    for(let i=0;i<A;i++)if(water[i]&&base[i+2*A])out.push(i&255,i>>8);
    const count=(out.length-4)/2;
    out[2]=count&255;out[3]=count>>8;
    const header=out.length,limit=endLayer;
    const value=i=>cells[i]&0x3000?0:cells[i];
    function run(tag,n){
      let v=(n-1)*4+tag;
      while(v>=128){out.push(128|(v&127));v>>=7}
      out.push(v);
    }
    for(let i=0;i<limit;){
      const start=i++,c=value(start);
      if(c===base[start]){
        while(i<limit&&value(i)===base[i])i++;
        if(i===limit)break;
        run(0,i-start);
      }else{
        while(i<limit&&value(i)===c)i++;
        if(i-start>=3){run(1,i-start);out.push(c&255,c>>8);continue}
        let wide=c>255;
        while(i<limit&&value(i)!==base[i]&&!(i+2<limit&&value(i)===value(i+1)&&value(i)===value(i+2))){
          if(value(i++)>255)wide=true;
        }
        run(wide?3:2,i-start);
        for(let j=start;j<i;j++){out.push(value(j)&255);if(wide)out.push(value(j)>>8)}
      }
    }
    if(out.length<=header+2*(cells.length-A))return Uint8Array.from(out);
    const dense=new Uint8Array(header+2*(cells.length-A));
    dense.set(out.slice(0,header));dense[1]=1;
    for(let i=0;i<cells.length-A;i++){dense[header+2*i]=value(i);dense[header+2*i+1]=value(i)>>8}
    return dense;
  }
  function check(ok){if(!ok)throw Error('存檔格式錯誤')}
  const migrate=i=>index(i%48+shift,Math.floor(i/2304),Math.floor(i/48)%48+shift);
  function unpack(bytes,legacyServer=false){
    check(bytes instanceof Uint8Array);
    if(![2,3,4].includes(bytes[0]))throw Error('請更新方塊島再開啟作品。');
    const old=bytes[0]===2,modern=bytes[0]===4,side=old?48:N,plane=side*side;
    const volume=old?plane*24:modern?cells.length-A:deep;
    const tmp=old?new Uint16Array(volume):Uint16Array.from(base),extra=[];
    if(old)for(let i=0;i<volume;i++)tmp[i]=base[migrate(i)];
    let j=2,start=modern?0:plane;
    function word(){check(j+2<=bytes.length);return bytes[j++]|bytes[j++]<<8}
    if(modern){
      const count=word();check(count<=A);
      for(let k=0;k<count;k++){const i=word();check(i<A);extra.push(i)}
    }
    const limit=j+(modern?volume*2:(volume-plane)*7/8);
    check(bytes.length<=limit);
    if(bytes[1]===1){
      check(bytes.length===limit);
      if(modern)for(let i=0;i<volume;i++)tmp[i]=word();
      else for(let i=0;i<volume-plane;i++){
        const k=2+(7*i>>3);
        tmp[plane+i]=((bytes[k]|bytes[k+1]<<8)>>(7*i%8))&127;
      }
    }else{
      check(bytes[1]===0);
      let i=start;
      while(j<bytes.length){
        let v=0,s=0,b;
        do{check(j<bytes.length&&s<=14);b=bytes[j++];v|=(b&127)<<s;s+=7}while(b&128);
        const end=i+(v>>2)+1,tag=v&3;
        check(end<=volume&&(modern||tag!==3));
        if(tag===1){check(j<bytes.length);tmp.fill(modern?word():bytes[j++],i,end)}
        if(tag===2){check(j+end-i<=bytes.length);tmp.set(bytes.subarray(j,j+end-i),i);j+=end-i}
        if(tag===3)while(i<end)tmp[i++]=word();
        i=end;
      }
    }
    const pairs=[],lamps=[],springs=[],counts=[0,0,0];
    for(let i=start;i<volume;i++){
      const c=tmp[i];
      if(!c||(!old&&c===base[i]))continue;
      const kind=list[variant(c)?.type]?.liquid;
      if(modern&&kind&&c===(32768|(c&4095))){
        check(++counts[kind]<=(kind===1?64:32));springs.push([i,kind]);continue;
      }
      if(kind||!variants[c]||variants[c].derived||!modern&&c>127)throw Error('請更新方塊島再開啟作品。');
      if((list[variants[c].type].glow||list[variants[c].type].lamp)&&(i>=deep||i<plane*5))lamps.push(old?migrate(i):i);
      if(list[variants[c].type].pair)pairs.push(i);
    }
    for(const i of pairs){
      const c=tmp[i];
      for(const [j,[dx,dy,dz]] of variant(c).offsets.entries()){
        if(!j)continue;
        const x=i%side+dx,z=Math.floor(i/side)%side+dz;
        const k=old?i+dx+dz*side+dy*plane:index(x,coords(i).y+dy,z);
        check(x>=0&&x<side&&z>=0&&z<side&&k<volume&&!tmp[k]&&(old||coords(i).y+dy<H));
        tmp[k]=c|(j<<12);
      }
    }
    reset();
    if(old){for(let i=plane;i<volume;i++)cells[migrate(i)]=tmp[i]}
    else cells.set(tmp);
    reindex()
    for(const [i,k] of springs)flow.edit(i,k);
    for(const i of lamps)markLamp(i%N,Math.floor(i/N)%N);
    if(modern){
      for(const i of extra)water[i]=255;
      for(let i=deep;i<volume;i++)if(tmp[i]!==base[i])mark(i%N,H-1-Math.floor(i/A),Math.floor(i/N)%N);
      for(let i=0;i<A;i++)if(tmp[i]!==base[i])mark(i%N,0,Math.floor(i/N));
    }else{if(legacyServer)min=0;freezeWater()}
  }
  let loaded=null,asked=false,conflict,legacySave=false;
  function save(storage,color,replace=false){
    const bytes=pack();let str='';
    for(let i=0;i<bytes.length;i+=4096)str+=String.fromCharCode(...bytes.subarray(i,i+4096));
    const next=JSON.stringify({version:4,color,data:btoa(str)});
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
    storage.setItem(key,next);legacySave=false;loaded=next;return true;
  }
  function load(storage){
    const str=loaded=storage.getItem(key);if(str===null)return 0;
    const {color,blocks,version,data}=JSON.parse(str);
    check(Number.isInteger(color)&&color>=0&&color<6);
    if(version>4)throw Error("請更新方塊島再開啟作品。");
    if([2,3,4].includes(version)){
      check(typeof data==='string'&&data.length<=4*Math.ceil((4+cells.byteLength)/3)&&atob(data).charCodeAt(0)===version);
      unpack(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
    }else{
      check(version===undefined&&Array.isArray(blocks)&&blocks.length<=55296);
      const tmp=Uint16Array.from(base);
      for(const pair of blocks){
        check(Array.isArray(pair)&&pair.length===2);
        const [i,t]=pair;
        check(Number.isInteger(i)&&i>=2304&&i<55296&&Number.isInteger(t)&&t>=0&&t<=12);
        tmp[migrate(i)]=t;
      }
      cells.set(tmp);moved.clear();extra.clear();reindex();freezeWater();history.length=0;
    }
    legacySave=version!==4;
    return color;
  }
  return {...islandSize,chimneys,flow,hot,coast,overWater,landing,foothold,refuge,get minY(){return min},volume:cells.length,index,lit,
    get waterVersion(){return waterVersion},water,wet,freezeWater,
    native:e=>base[index(e.x,e.y,e.z)]===raw(e.x,e.y,e.z),ore,ladder,shape,fit,light,shift:placementOffset,hits,home,scan,entries,get,raw,part,read,top,applyEdit,canEdit:(e,players)=>!!plan(e,players),
    get legacySave(){return legacySave},undo,reset,load,save,history,pack,unpack,blocked,safe,surface,move};
}
createIsland.index=islandIndex;
if(typeof module!=='undefined')module.exports=createIsland;