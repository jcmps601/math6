'use strict';
const PI=Math.PI, sin=Math.sin, cos=Math.cos;
function place(parent,item,x,y,z){
  parent.add(item);item.position.set(x,y,z);return item;
}
function mesh(p,geo,m,x,y,z){
  return place(p,new T.Mesh(geo,m),x,y,z);
}
// Match the avatar's rounded boxes, with explicit normals and fewer divisions on small parts.
function box(p,m,x,y,z,w,h,d,r,n=3){
  const geo=new T.BoxGeometry(w,h,d,n,n,n),a=geo.attributes;
  const half=new T.Vector3(w/2,h/2,d/2),hi=half.clone().addScalar(-r),lo=hi.clone().negate();
  for(let i=0;i<a.position.count;i++){
    const v=new T.Vector3().fromBufferAttribute(a.position,i);
    const front=a.normal.getZ(i)>.5,side=Math.abs(a.normal.getX(i))>.5;
    for(const k of ['x','y','z']){
      const t=v[k]/half[k];
      if(Math.abs(t)<.999)v[k]=Math.sign(t)*(hi[k]+r*(Math.round((Math.abs(t)*n-1)/2))/((n-1)/2));
    }
    const center=v.clone().clamp(lo,hi),normal=v.sub(center).normalize();
    v.multiplyScalar(r).add(center);
    a.position.setXYZ(i,v.x,v.y,v.z);a.normal.setXYZ(i,normal.x,normal.y,normal.z);
    const u=front?v.x/w+.5:1.5+(side?v.z/d:v.x/w)*.97;
    a.uv.setXY(i,u*.5,.5+v.y/h);
  }
  return mesh(p,geo,m,x,y,z);
}
// Tapered sections follow a curved centre line. Each section gives x,y,z and two radii.
function sweep(p,m,points,axis='z',n=8){
  const pos=[],idx=[];
  points.forEach(([x,y,z,a,b],i)=>{
    for(let j=0;j<n;j++){
      const u=a*cos(j*2*PI/n),v=b*sin(j*2*PI/n);
      if(axis==='z')pos.push(x+u,y+v,z);
      if(axis==='y')pos.push(x+u,y,z-v);
      if(axis==='x')pos.push(x,y+u,z+v);
      const k=i*n+j,l=i*n+(j+1)%n;
      if(i)idx.push(k-n,l-n,k,k,l-n,l);
    }
  });
  const last=(points.length-1)*n;
  for(let j=1;j<n-1;j++)idx.push(0,j+1,j,last,last+j,last+j+1);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  return mesh(p,geo,m,0,0,0);
}
const star=[];
for(let i=0;i<10;i++){const r=i%2?.55:1;star.push(sin(i*PI/5)*r,cos(i*PI/5)*r)}
const gold='#ffca39',cream='#fff1cf',orange='#ffa344',mint='#7adcab',fire='#ff6129';


// Stage arrays run from hatchling to adult. Dimensions in local model units.
const species={
 chick:{name:'啾啾鳥',forms:['啾啾','啾翼','晴空鳥'],shape:'bird',feet:2,coat:'#ffcf39',bib:'#fff1b6',foot:'#ff9326',face:'heart',mouth:'beak',crest:'plume',wing:'feather',tail:'fan',chest:'cloud',iris:'#9b491c',eyes:[20,6.9,11],heights:[.86,1.23,1.64]},
 cat:{name:'喵喵貓',forms:['喵喵','星喵','月光喵'],shape:'quad',feet:4,coat:'#ffa346',bib:'#fff0d5',face:'cheeks',mouth:'cat',ear:'point',tail:'curl',mark:['star','star','moon'],chest:'ruff',patch:'stripe',iris:'#be5a18',eyes:[20,7.3,11.5]},
 dragon:{name:'火火龍',forms:['火火','焰焰','炎龍王'],shape:'quad',feet:4,coat:'#7cd3a1',bib:'#fff1c9',face:'jaw',mouth:'roar',crest:'horn',tail:'flame',wing:'bat',patch:'spot',chest:'blaze',iris:'#a0441d',eyes:[20,6.7,12],neck:.16},
 bunny:{name:'跳跳兔',forms:['跳跳','蹦蹦','花冠兔'],shape:'quad',feet:4,coat:'#ff97ac',bib:'#fff0de',face:'cheeks',mouth:'cat',ear:'long',tail:'pom',crest:'flower',patch:'daisy',chest:'ruff',iris:'#c13b51',eyes:[20,6.8,10.4]},
 blob:{name:'QQ 果凍',forms:['QQ','布丁 QQ','彩虹 QQ'],shape:'jelly',heights:[.9,1.23,1.51],feet:0,coat:'#52ceff',face:'gloss',mouth:'smile',
 extras:[[],[],[-1,1].flatMap(s=>[
  ['tuft',1,'#d796f7',s*.265,1.24,0,.073,.26,-s*.96,'#70deff'],
  ['box',1,'#ae97ff',s*.471,1.392,0,.149,.165,.14,.066],
  ['box',0,'#81f5ff',s*.173,.144,.584,.111,.122,.07,.034],
  ['box',0,'#fffaff',s*.17,.172,.616,.031,.032,.015,.007]
 ])],
 iris:'#247fe6',eyes:[20,8.4,13]},
 bear:{name:'圓圓熊',forms:['圓圓','森森','大樹熊'],shape:'bear',feet:2,coat:'#a66748',bib:'#ffdbad',face:'muzzle',mouth:'bear',ear:'round',tail:'stub',crest:'leaf',chest:'oak',
 extras:[[],[],[
  ['tube',1,'#754220',0,1.763,.29,[[-.46,-.074,0,.043,.048],[-.24,.012,0,.063,.065],[.09,.045,0,.052,.048],[.43,.112,0,.031,.029]]],
  ['tuft',1,'#749828',-.17,1.763,.271,.091,.255,.92,'#b8d933'],
  ['tuft',1,'#749828',.275,1.84,.265,.087,.244,-1.08,'#c7d246']
 ]],
 iris:'#81401f',eyes:[19,6.4,9.8]},
 dog:{name:'汪汪狗',forms:['汪汪','勇勇','守護犬'],shape:'quad',feet:4,coat:'#ffdfad',bib:'#fff2d9',accent:'#9f5739',mouth:'dog',ear:'flop',tail:'brush',mark:[null,'star','star'],chest:'guard',iris:'#83412a',eyes:[20,6.4,10.4]},
 penguin:{name:'咕咕企鵝',forms:['咕咕','滑滑','冰晶企鵝'],shape:'bird',feet:2,coats:['#858fbc','#354d97','#354d97'],coat:'#354d97',bib:'#fffaff',foot:'#ffb139',face:'heart',mouth:'beak',wing:'fin',crest:'ice',chest:'snow',
 extras:[[],[],[-1,0,1].map(i=>['tuft',2,'#354d97',0,.42,-.31,.14,.56,i*.44,'#83e4fd',-1.49])],
 iris:'#4167b6',eyes:[20,6.7,10.8]}
}

'use strict'
// Joint indices: trunk 0, head 1, tail 2, wings 3–4, diagonal pairs 5–8.
function assemble(d,k,A){
 if(d.layout)return d.layout(d,k,A)
 const {coat:c,bib:q,shape,accent}=d,adult=k===2,young=!k
 const quad=shape==='quad',bird=shape==='bird',bear=shape==='bear',jelly=shape==='jelly'
 const y=jelly?.57+.195*k:quad?.87+.139*k+(d.neck||0)*(adult?3.5:k):bird?.87+.16*k:.99+.16*k
 const z=quad?.37:.085,H=y+.47,F=z+.48,B=.45+.09*k,wy=B+(d.wing==="bat"?.314:.14),wz=quad?-.27:.03
 const white='#fff4db',pink='#ff8086',honey='#ffb52a',leaf='#94ba2f',dark='#663622',sky='#63caff',ice='#bff8ff'
 const sides=[-1,1],tri=[-1,0,0,1.6,1,0],fireShape=[0,-1,-.79,-.16,-.79,.62,-.43,.23,.1,1.47,.37,.39,.71,.69,.78,-.23]
 const crown=[-1,.94,-.46,.48,0,1.5,.47,.48,1,.94,.78,-.22,-.78,-.22]
 function box(j,m,x,y,z,w,h,b,r,rz=0,rx=0,n=3){A.add(A.box(m,x,y,z,w,h,b,r,n),j,m,rx,0,rz)}
 function plate(j,m,x,y,z,r,path=star,rz=0,ry=0,b=.05,mirror=1){
 // Extend appliqu?s inward, retaining the original front plane.
 const inset=ry===0&&((j===1&&z>.1)||(j===0&&z>.4))?Math.min(.174,r*.86):0
 z-=inset/2
 let o=A.plate(path,r,b+inset);o.position.set(x,y,z);A.add(o,j,m,0,ry,rz,mirror)}
 function tube(j,m,x,y,z,points,rz=0,rx=0,s=1,n=8){
 let o=A.tube(points,'y',n);o.position.set(x,y,z);o.colors=points.map(p=>p[5]||m);o.ring=n;A.add(o,j,m,rx,0,rz,s)}
 function tuft(j,m,x,y,z,w,h,rz,tip=m,rx=0){
 tube(j,m,x,y,z,[[0,0,0,w*.56,w*.46],[0,h*.31,0,w,w*.69],[0,h*.68,0,w*.79,w*.51,tip],[0,h,0,.009,.012,tip]],rz,rx)}
 function flower(j,x,y,z,r,m){
 const p=[]
 for(let i=0;i<20;i++){let a=i*PI/10,f=.8+.22*cos(a*5);p.push(f*sin(a),f*cos(a))}
 plate(j,m,x,y,z,r,p,0,0,.067);plate(j,honey,x,y,z+.044,r*.35,[-1,0,-.6,1,.6,1,1,0,.6,-1,-.6,-1],0,0,.028)}
 function acorn(j,x,y,z,r){
 tube(j,honey,x,y,z,[[0,-r,0,.03,.03],[0,-r*.57,0,r*.73,r*.73,'#d77724'],[0,r*.24,0,r*.85,r*.85],[0,r*.25,0,r,r,dark],[0,r*.62,0,r*.9,r*.9,dark],[0,r*.84,0,.035,.035,dark]])}
 function pads(j,x,y,z,r){
 const disk=Array.from({length:10},(_,i)=>[cos(i*.6283),sin(i*.6283)]).flat()
 plate(j,'#ff9f92',x,y,z,r,disk,0,0,.036)
 for(let i=-1;i<=1;i++)plate(j,'#ffc4b1',x+i*r*.88,y+r*(1.41-.23*Math.abs(i)),z-.012,r*.376,disk,0,0,.046)
 }
 // Optional per-stage extras use the same primitives and rig.
 for(const [type,...args] of d.extras?.[k]||[])({box,plate,tube,tuft,flower,acorn})[type](...args)
 if(jelly){
 for(let i=0;i<k;i++){
 let w=1.48-.13*i
 const layer=A.box(c,0,.224+i*.275,0,w,.448,w*.78,.212,5)
 layer.rainbow=adult;A.add(layer,0,'#48bfff')}
 if(k){
 const syrup=A.tube([[0,0,0,.582,.502],[0,.044,0,.676,.595],[0,.127,0,.591,.518],[0,.19,0,.503,.422]],'y',36)
 const p=syrup.geometry.attributes.position
 for(let a=0;a<p.count;a++){
 const t=2*PI*a/36,scale=1.035/Math.pow(cos(t)**6+sin(t)**6,1/6)
 p.setXYZ(a,p.getX(a)*scale,p.getY(a)+.061*sin(t*6+PI/2)*Math.max(0,1-Math.floor(a/36)*.33),p.getZ(a)*scale)
 }
 syrup.geometry.computeVertexNormals();syrup.position.y=adult?.496:.29
 syrup.rainbow=adult
 if(!adult){
 const cap=syrup.clone();cap.geometry=syrup.geometry.clone()
 cap.geometry.scale(.917,1,.935)
 cap.position.y=1.007;A.add(cap,1,'#db9fff')
 }
 A.add(syrup,1,'#ba91ff')}
 box(1,'face',0,y,0,1.27,1.14-.167*k,1.09,.42,0,0,7)
 if(!k)tuft(1,c,0,1,0,.22,.4,-.18,sky)
 else{
 for(let i=-k+1;i<k;i++){
 const x=i*.258
 box(1,i?sky:'#be99ff',x,y+.642-.077*k-Math.abs(x)*.085,0,.265,.31,.25,.12)
 box(1,iv(),x-.05,y+.692-.077*k-Math.abs(x)*.085,.117,.06,.06,.035,.017)}
 for(let s of sides){
 box(3+(s+1)/2,c,s*.433,y-.296,.531,.23,.34,.19,.094,s*.68)
 if(adult)plate(0,'#fff28b',s*.445,.202,.576,.093)
 }}
 for(let s of sides)box(1,'#a5faff',s*.22,y-.31,.54,.107,.113,.06,.029)
 return {y,z,wy:y-.23,wz:.45}
 }
 function iv(){return '#fffaff'}
 // Feet are built from y=0, never rotated around the ankle.
 const leg=.31+.085*k
 for(const s of sides){
 const side=(s+1)/2
 for(let i=quad?0:1;i<2;i++){
 let j=5+side*2+i,x=s*(bear?.345:.26),u=quad?(i?.22:-.48):.05
 if(!bird)box(j,c,x,leg*.697,u,bear?.396:.29,leg*1.09,.32,.135)
 box(j,d.foot||(accent&&k===1?accent:q),x,bird?.082:.11,u+.057,bear?.393:.32,bird?.164:.22,bird?.37:.39,bird?.079:.104)
 if(accent&&k)box(j,accent,x,.21,u,.313,.207,.352,.086)
 if(d.crest==='horn')plate(j,white,x,.084,u+.223,.072,[-1.91,-.76,-1.91,.29,-1.28,1,-.65,.31,0,1.2,.65,.31,1.28,1,1.91,.29,1.91,-.76],0,0,.081)
 if(bear&&young)pads(j,x,.096,u+.253,.085)
 }}
 box(0,c,0,B,quad?-.108:0,quad?.87:1.02,quad?.65+.086*k:.74+.14*k,quad?1.14:.9,.29,0,0,3)
 box(0,q,0,B-.025,quad?.36:.37,.67,.57+.089*k,.26,.126)
 if(d.neck)box(0,c,0,B+(adult?.405:.27),.222,.61,.7+.16*k+(adult?.27:0),.51,.26)
 box(1,'face',0,y,z,1.19,.94,.96,.316,0,0,5)
 if(d.mark?.[k]==='star')plate(1,accent||gold,0,y+.257,F,.121)
 for(let s of sides){
 let j=3+(s+1)/2
 if(d.patch==='stripe'){
 for(let i=0;i<2;i++)plate(1,'#eb7429',s*.584,y+.19,z-.13+i*.218,.092,tri,PI,s*PI/2)
 if(adult)for(let i=0;i<2;i++)plate(0,'#e76924',s*.42,B+.161,-.024+i*.156,.092,tri,PI,s*PI/2,.052)
 for(let i=0;i<2;i++)plate(0,adult?'#fff38e':'#e8732d',s*.436,B+.068-i*.167,-.256+i*.15,i?.078:.117,adult?star:tri,adult?0:PI,s*PI/2)
 }
 if(d.patch==='daisy'){let petals=[]
 for(let i=0;i<5;i++)for(let [dx,dy] of [[-.21,.34],[-.35,.73],[-.26,.96],[0,.897],[.26,.96],[.35,.73]]){
 let a=i*2*PI/5;petals.push(dx*cos(a)-dy*sin(a),dx*sin(a)+dy*cos(a))}
 plate(0,q,s*.436,B,-.205,.16,petals,0,s*PI/2,.024)
 plate(0,honey,s*.451,B,-.205,.034,[-1,0,0,1,1,0,0,-1],0,s*PI/2,.016)}
 if(d.patch==='spot')for(let i=0;i<2;i++)plate(0,q,s*.429,B+.085*(i%2),-.32+i*.094,.052,[-1,0,0,1,1,0,0,-1],0,s*PI/2)
 if(d.ear==='point'){
 tube(1,c,s*.359,H-.15,z,[[0,0,0,.22,.16],[0,.19,0,.2,.139],[0,.38,0,.06,.065,adult?gold:c],[0,.406,0,.026,.029,adult?white:c]],-s*.3)
 plate(1,pink,s*.405,H-.033,z+.128,.122,tri,-s*.3,0,.054)}
 if(d.ear==='long'){
 let rot=young?(s>0?-1.92:.21):-s*((adult?.57:.42)+(s>0?.35:0))
 const l=.68+.145*k
 tube(1,c,s*.253,H-.055,z,[[0,0,0,.12,.086],[0,l*.45,0,.214,.132],[0,l*.77,0,.179,.11],[0,l,0,.035,.038]],rot)
 tuft(1,'#ffcfbf',s*.253,H-.08,z+.105,.137,l*.83,rot,'#ff6988')
 }
 if(d.ear==='round'){
 box(1,c,s*.481,H-.075,z-.046,.44,.44,.339,.166)
 box(1,'#db8970',s*.495,H-.054,z+.102,.255,.255,.094,.046)}
 if(d.ear==='flop'){
 if(k===1&&s===1){tuft(1,accent,.347,H-.154,z,.219,.637,-.37);tuft(1,pink,.369,H-.087,z+.103,.123,.433,-.37)}
 else tube(1,accent,s*.478,H-.116,z+.142,[[0,-.663,0,.077,.067,adult?gold:accent],[0,-.582,0,.189,.154,adult?gold:accent],[0,-.39,0,.209,.166],[0,-.133,0,.171,.139],[0,.059,0,.078,.078]],s*.407)
 }
 if(d.crest==='horn'){
 tube(1,white,s*.338,H-.163,z,[[0,0,0,.16,.153],[.033,.21,0,.139,.135],[.086,.319,0,.106,.107,k?gold:white],[.071,.365+.086*k,-.06,.047,.054,k?fire:white],[.04,.39+.103*k,-.09,.009,.01,k?'#df3920':white]],0,0,s)
 }
 if(d.wing==='bat'&&k){
 const path=[0,0,.24,.68,.53,1.14,.95,1.03,1.26,.72,1.43,.24,1.12,.4,.97,.34,.82,.055,.59,.25,.46,.21,.33,-.053]
 const r=adult?.88:.551
 plate(j,'#329e73',s*.316,wy,wz,r,path,0,0,.069,s)
 plate(j,'#ff9443',s*.39,wy+.039,wz,r*.831,path,0,0,.088,s)
 plate(j,gold,s*(.32+r*.8),wy+r*.17,wz+.052,r*.057,[-1,0,-5,13,.2,0],0,0,.017,s)
 }
 if(bird){
 const fin=d.wing==='fin'
 if(young){
 tuft(j,c,s*.414,wy,wz,.18,.539,-s*2.19)
 if(fin)for(let i=0;i<5;i++)box(1,c,s*(.533-.019*i),y-.232+i*.148,z+.078,.254,.246,.557,.121)
 }else if(fin){
 for(let i=0;i<3;i++)for(let l=0;l<(adult?3:1);l++)
 tuft(j,[sky,'#568ae8',c][l],s*.414,wy-i*.044,wz-i*.044+l*.082,.173,(adult?.703:.573)*(1+i*.186)*(1-l*.185),-s*(2.33-i*.211),[ice,'#95dfff',c][l])
 }else{
 for(let i=0;i<4;i++)for(let l=0;l<(adult?3:1);l++){
 const h=(adult?1.041:.556)*(1+.071*i)*(1-.224*l)
 const m=adult?[sky,iv(),gold][l]:gold
 tube(j,m,s*.395,wy,wz+l*.107-i*.021,[[0,0,0,.083,.06],[0,h*.69,0,.174,.095],[0,h*.87,0,.14,.082],[0,h*.96,0,.09,.058],[0,h,0,.042,.026]],-s*(1.704-i*.287),0,1,6)
 }}
 }
 if(bear){
 box(j,c,s*(adult?.499:.36),B,adult?.017:.386,.303,.561,.343,.145,s*(adult?.21:.61))
 if(young)pads(j,s*.459,B-.106,.548,.071)
 if(adult)acorn(0,s*.78,B+.471,.08,.116)
 }
 if(['ruff','guard'].includes(d.chest)&&!(young&&d.patch==='stripe')){
 let n=young?1:adult?3:2
 for(let i=0;i<n;i++){
 box(0,q,s*(.18+i*.106),B-.061+i*.091,.532-i*.054,.383,.334,.443,.148,s*.79)}
 }
 }
 if(['ruff','guard'].includes(d.chest)&&!(young&&d.patch==='stripe')){
 box(0,q,0,B-.082,.598,.423,.415,.345,.146,PI/4)
 if(accent&&adult)plate(0,iv(),0,B-.052,.756,.38,star,0,0,.122)
 if(accent)plate(0,adult?gold:accent,0,B-.061,adult?.827:.771,adult?.177:.109)
 }
 if(d.chest==='blaze'&&adult){
 plate(0,fire,0,B,.493,.183,fireShape);plate(0,gold,0,B-.026,.531,.101,fireShape)
 plate(1,gold,0,H,z+.229,.197,crown)
 tuft(1,fire,0,H,z,.118,.345,.18,gold)}
 if(bear&&adult)for(let l=0;l<2;l++)for(let i=0;i<8;i++){
 const a=(i+.5-l*.5)*PI/4,x=sin(a),v=cos(a),r=l?.696:.794
 tube(0,l?'#9dbf31':'#5b902c',0,B+.457,0,[[x*r,-(l?.312:.527),v*r*.83,.02,.02,'#b4cf35'],[x*r*.901,-(l?.233:.392),v*r*.76,.242,.184],[x*.491,-.116,v*.436,.245,.203],[x*.283,0,v*.273,.12,.117]],0,0,1,5)
 }
 if(d.chest==="snow"&&adult)for(let i=-2;i<=2;i++)tuft(0,iv(),i*.055,B+.135,.535,.154,.437,-PI+i*.467,iv(),.135)
 if(d.chest==='cloud'&&k)for(let i of [-1,1,0])box(0,iv(),i*.105,B+.04-.05*Math.abs(i),.491,.211,.199,.149,.074)
 if(d.crest==='plume'||d.crest==='ice'||accent||bear){
 const frost=d.crest==='ice'
 if(d.crest==='plume'&&k){
 for(let i=-1;i<=1;i++)tube(1,gold,i*.091,H-.063,z,[[0,0,0,.091,.077],[.013,.179,0,.129,.12],[.128,.319,0,.122,.104],[.215,.415,0,.097,.083,adult?sky:c],[.211,.513,0,.062,.056,adult?sky:c],[.122,.591,0,.014,.015,adult?sky:c]],-i*.639)
 }else if(frost&&k===1){
 for(let i=-1;i<=1;i++)plate(1,iv(),0,H-.025,z+.267,.352,[-.118,0,-.118,.407,-.47,.698,-.403,.829,-.113,.654,-.113,.969,0,1.05,.113,.969,.113,.654,.403,.829,.47,.698,.118,.407,.118,0],i*.895,0,.084)
 }else for(let i=-1;i<=1;i++)if(k||!i)tuft(1,frost&&k?ice:accent?q:c,i*.077,H-.078,z+.077,.097,.264+.05*k,-i*.73+.24,frost&&k?sky:adult&&!accent&&!bear?sky:accent?q:c)
 if(frost&&adult){
 let crystal=[0,-1,-.66,0,0,1.5,.66,0]
 for(let i=-1;i<=1;i++)plate(1,i?ice:sky,i*.166,H+.029,z+.245,adult?.15:.098,crystal,-i*.75)
 if(adult)for(let i=0;i<3;i++)plate(0,i===1?sky:ice,0,B,.68,.175,[-.15,-1,-.15,-.7,-.51,-.89,-.51,-.63,-.15,-.4,-.15,.4,-.51,.63,-.51,.89,-.15,.7,-.15,1,.15,1,.15,.7,.51,.89,.51,.63,.15,.4,.15,-.4,.51,-.63,.51,-.89,.15,-.7,.15,-1],i*PI/3)
 }}
 if(d.crest==='flower'){
 for(let i of adult?[-1,0,1]:[1]){
 let x=i*.304,u=H+.064-.069*Math.abs(i)
 tuft(1,leaf,x,u-.071,z+.21,.083,.293,-i*1.13)
 if(young)box(1,pink,x,u,z+.324,.244,.248,.231,.111)
 else flower(1,x,u,z+.348,i?.174:.211,i?'#ff6887':'#ffc1bf')
 }}
 if(bear){
 if(k)for(let i of (adult?[-1,0,1]:[0]))tuft(1,leaf,i*.255,H-.014,z+.204,.122,.384,-.94*(i||1),'#bbd239')
 if(!adult)acorn(0,0,B-.038,.579,.217)
 if(k)for(let i=-1;i<=1;i++)tuft(0,'#a3aa33',0,B-.082,.504,.047,.168,-i*.92)
 }
 if(d.tail==="curl"&&adult)for(let s of sides)tuft(0,q,s*.17,B+.119,.607,.143,.385,-s*2.59,white,.23)
 if(d.tail==='curl'||d.tail==='brush'){
 let dog=!!accent,r=dog?(young?.124:.198):adult?.18:.122
 const tip=dog&&adult?gold:q
 if(!dog&&young)tube(2,c,0,B,-.542,Array.from({length:10},(_,i)=>[.051*i,-.065+i*.063,-.061*i,i===9?.063:r,i===9?.063:r,[3,4,7,8].includes(i)?'#b74312':c]))
 else if(!dog&&!adult)tube(2,c,0,B,-.542,[[0,-.09,0,r,r],[.193,.08,-.297,r,r],[.31,.183,-.403,r,r,'#de6121'],[.36,.236,-.438,r,r,c],[.435,.32,-.46,.15,.15,'#dc5819'],[.472,.4,-.468,.152,.156,c],[.46,.533,-.463,r,r,'#e9651e'],[.249,.65,-.427,.056,.053,c]])
 else tube(2,dog&&k===1?q:dog?accent:c,0,B,-.542,[[0,-.09,0,r,r],[.193,.08,-.297,r,r],[.344,.214,-.431,r*1.13,r*1.18,dog?accent:c],[.472,.287+.069*k,-.468,r*1.29,r*1.31,dog?accent:q],[.46,.404+.129*k,-.463,r,r,tip],[.249,.47+.18*k,-.427,.056,.053,tip]])
 if(!dog&&k)plate(2,gold,.254,B+.515+.18*k,-.969,.176,star,0,.44,.1)
 if(dog&&k)tuft(2,accent,.197,B+.025,-.84,.165,.583,-.955,q)
 }
 if(d.tail==='flame'){
 const tail=A.tube([[0,-.06,-.407,.237,.239],[.213,-.066,-.702,.214,.227],[.497,-.092,-1.013,.174,.174],[.734,-.093,-1.224,.133,.146],[.875,-.026,-1.313,.078,.087]],'x')
 tail.position.y=B;A.add(tail,2,c)
 if(k){
 for(let i=0;i<3;i++)tuft(0,fire,0,B+.332-i*.089,-.239-i*.174,.113,.304-i*.027,0,gold,-.51)
 for(let i=0;i<3;i++)tuft(2,fire,.256+i*.205,B+.042-i*.026,-.752-i*.212,.104,.286-i*.026,-.385,gold)
 tube(2,fire,.875,B-.061,-1.313,[[0,0,0,.064,.057],[0,.172,0,.175,.154],[0,.317,0,.129,.106,'#ff8c26'],[.08,.51,0,.01,.01,gold]])
 plate(2,fire,.875,B+.115,-1.313,.229,fireShape,0,0,.065)
 plate(2,gold,.875,B+.089,-1.18,.106,fireShape)
 }else for(let i=0;i<4;i++)box(i<2?0:2,'#50bb86',i<2?0:.26+(i-2)*.28,B+[.397,.319,.147,.081][i],-.292-i*.237,.219,.278,.257,.094)
 if(!k)tube(1,fire,.02,y-.171,F-.012,[[0,0,0,.031,.036],[.024,.114,0,.082,.087],[.067,.213,0,.056,.064,gold],[.094,.301,0,.011,.012,gold]],0,1.4)}
 if(d.tail==='pom'||d.tail==='stub'){
 if(!adult||bear)box(2,bear?c:q,0,B+.086,quad?-.726:-.493,.39,.393,.39,.165)
 if(adult&&!bear)for(let i=-3;i<=3;i++){
 let l=Math.abs(i)%2?.557:.72
 tube(2,c,0,B,-.794,[[0,0,0,.082,.081],[0,l*.42,0,.183,.147,'#fff4df'],[0,l*.77,0,.162,.113,'#ffc3ca'],[0,l*.94,0,.088,.06,'#ff97b5'],[0,l,0,.029,.022,'#fa7797']],-i*.431,-.674,1,5)}
 }
 if(d.tail==='fan'&&k)for(let i=-1;i<=1;i++)tube(2,gold,0,B+.08,-.27,[[0,0,0,.113,.11],[.297,.275,-.109+i*.096,.161,.137,white],[.611,.55,-.14+i*.153,.164,.151,white],[.864,.787,-.174+i*.15,.138,.118,adult?sky:white],[1.009,.928,-.281+i*.147,.086,.08,adult?sky:white],[.977,1.023,-.427+i*.143,.028,.027,adult?sky:white]],0,-PI/2)
 return {y,z,wy,wz}
}

'use strict'
const names2=[
 ['otter','波波海獺','波波 浪浪 海潮獺','#ab8a72','#ffe8cd','cheeks','dog'],
 ['fox','燈燈狐','小燈 燈燈狐 千燈狐','#fff3e8','#ffd17a','plain','dog'],
 ['hedgehog','栗栗蝟','栗栗 栗刺刺 栗子騎士','#ffdaac','#ffedae','plain','dog'],
 ['deer','星角鹿','小星鹿 星角鹿 銀河鹿','#eda96b','#ffe6c5','cheeks','dog'],
 ['panda','竹竹貓熊','竹竹 拳拳 竹林大師','#fff6ed','#433338','mask','dog'],
 ['octopus','墨墨章魚','墨墨 彩墨 畫家章魚','#d39afa','#ffd9d5','ink','smile'],
 ['robot','齒輪寶','齒輪寶 螺絲俠 超算機器人','#b6c2d1','#4895de','metal','smile'],
 ['mushroom','菇菇','菇菇 傘傘菇 森林菇王','#ffe7bf','#ff7966','plain','smile']]
for(let [shape,name,forms,coat,bib,face,mouth] of names2){
 species[shape]={shape,name,forms:forms.split(' '),coat,bib,face,mouth,layout:buildWild,heights:[.89,1.24,1.55],
 eyes:[19,shape==='robot'?10:7.8,shape==='robot'?14:11],iris:({panda:'#899d35',robot:'#00eaff',octopus:'#874bbe',deer:'#995688'})[shape]||'#ae5522'}
}
function buildWild(d,k,A){
 const {shape:t,coat:c,bib:q}=d,adult=k===2,baby=!k
 const [ot,fox,hog,deer,panda,oct,bot,cap]=names2.map(a=>a[0]===t)
 const cream='#fff3d6',brown='#854329',red='#f45136',lime='#95bf2a',green='#539039',blue='#449ee0',cyan='#53edff',steel='#52679c',yellow='#ffbf26',pink='#ff999e',black='#382e35',violet='#7954df'
 const colors=[red,yellow,blue,lime,violet],S=[-1,1],legs=deer||fox
 const y=ot&&adult?1.16:fox?.98+.078*k:deer?1.25+.145*k:oct?.944+.069*k:cap?.745+.068*k:hog?.92+.061*k:bot?baby?.802:.632+.323*k:1+.152*k,z=legs?.393:hog?.265:.074
 const height=oct?1.414:bot&&baby?1.124:deer?.765:cap?.696:.924,top=y+height/2,f=z+.48,b=cap?.298+.046*k:hog?.477:bot&&baby?.283:y-.519
 const rig={y,z,wy:b+.089,wz:.24}
 function box(j,m,x,y,z,w,h,l,r,a=0,rx=0,n=3){A.add(A.box(m,x,y,z,w,h,l,r,n),j,m,rx,0,a)}
 function tube(j,m,x,y,z,p,a=0,rx=0,n=6){
 const o=A.tube(p,'y',n);o.colors=p.map(row=>row[5]||m);o.ring=n;o.position.set(x,y,z);A.add(o,j,m,rx,0,a)}
 function oval(j,m,x,y,z,w,h,l=w,a=0,n=7){
 tube(j,m,x,y,z,[[0,-h,0,w*.42,l*.42],[0,-h*.48,0,w,l],[0,h*.48,0,w,l],[0,h,0,w*.42,l*.42]],a,0,n)}
 function leaf(j,m,x,y,z,w,h,a,rx=0,tip=m){
 tube(j,m,x,y,z,[[0,0,0,w*.49,w*.39],[0,h*.39,0,w,w*.74],[0,h*.74,0,w*.71,w*.56,tip],[0,h,0,.018,.021,tip]],a,rx)}
 function badge(j,m,x,y,z,r,p=star,a=0,ry=0,l=.104){
 let o=A.plate(p,r,l);o.position.set(x,y,z)
 if(m==="#83ecff"){
 const points=o.geometry.attributes.position;o.ring=1
 o.colors=Array.from({length:points.count},(_,i)=>points.getY(i)>.39?"#beffff":points.getY(i)>.12?"#68e2ff":"#309de9")}
 A.add(o,j,m,0,ry,a)}
 function rod(j,m,x,y,z,u,v,w,r){
 let h=Math.hypot(u,v,w)
 let o=A.tube([[0,0,0,r,r],[0,h,0,r,r]],'y',7)
 o.geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(u,v,w).normalize()))
 o.position.set(x,y,z);A.add(o,j,m)}
 function curl(j,points,count=12,n=7){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p.slice(0,3))))
 const geo=new T.TubeGeometry(curve,count,1,n,false),p=geo.attributes.position
 const o=new T.Mesh(geo);o.colors=[];o.ring=n+1
 for(let i=0;i<=count;i++){
 const u=i/count,v=curve.getPointAt(u),t=curve.getUtoTmapping(u)*(points.length-1)
 const a=Math.min(points.length-2,Math.floor(t)),r=T.MathUtils.lerp(points[a][3],points[a+1][3],t-a)
 o.colors.push(points[Math.round(t)][4])
 for(let h=0;h<=n;h++){
 let m=i*(n+1)+h,w=new T.Vector3().fromBufferAttribute(p,m).sub(v).multiplyScalar(r).add(v)
 p.setXYZ(m,w.x,w.y,w.z)
 }}
 geo.computeVertexNormals();A.add(o,j,points[0][4])
 }
 function gear(j,x,y,z,r){
 let p=[];for(let i=0;i<32;i++){let a=i*PI/16,l=i%4<2?1:.812;p.push(l*cos(a),l*sin(a))}
 badge(j,steel,x,y,z,r,p,0,0,.149);oval(j,cyan,x,y,z+.066,r*.56,r*.56,.071)}
 if(oct||bot&&baby){
 const head=A.box('face',0,y,z,oct?1.247:1.126,height,1.053,.484,9),p=head.geometry.attributes.position
 for(let i=0;i<p.count;i++){
 let h=p.getY(i)/height,r=1-(oct?.85:.52)*h*h+(oct?.103:-.14)*h
 p.setXYZ(i,p.getX(i)*r,p.getY(i),p.getZ(i)*r)
 }
 head.geometry.computeVertexNormals();A.add(head,1,'face')
 }else box(1,'face',0,y,z,cap?1:deer?1.08:1.197,height,.96,cap?.267:.311,0,0,5)
 if(oct){
 for(let i=0;i<8;i++){
 let a=(i+.5)*PI/4,x=sin(a),v=cos(a),j=5+i%4
 const m=k&&v>0?colors[i<4?i+2:i-6]:c
 tube(j,c,0,0,0,[[x*.55,0,v*.55,.113,.116,q],[x*.559,.083,v*.559,.219,.213,q],[x*.599,.181,v*.599,.201,.201],[x*.341,.279,v*.341,.192,.196],[0,.568,0,.31,.319]])
 curl(j,[[x*.454,.181,v*.454,.168,c],[x*.717,.179,v*.717,.173,m],[x*.921,.222,v*.921,.148,m],[x*.956,.412,v*.956,.103,m],[x*.846,.456,v*.846,.063,m],[x*.808,.38,v*.808,0,m]],7,6)
 oval(j,q,x*.801,.116,v*.801,.077,.066,.073)
 }
 if(k){
 rod(0,c,.464,.258,.04,.351,.116,.069,.117)
 for(let i=0;i<(adult?3:1);i++){
 let x=.816,y=.326,a=.138+i*.24
 rod(0,brown,x,y,.12,sin(a)*.693,cos(a)*.693,0,.041)
 leaf(0,colors[adult?i:1],x+sin(a)*.579,y+cos(a)*.579,.12,.088,.273,-a,0,cream)}
 oval(0,c,.816,.382,.12,.131,.164,.145)
 }
 if(adult){
 rod(0,c,-.465,.257,.094,-.409,.201,.121,.121)
 oval(0,'#e2a059',-.86,.472,.255,.36,.245,.099,.24)
 for(let i=0;i<4;i++)oval(0,colors[i],-1.04+i*.118,.524-.065*(i%2),.349,.052,.052,.051)
 for(let i=0;i<4;i++)oval(1,colors[i],(i-1.5)*.241,y+.815+.131*(i%2),.013,.073,.1,.081)}
 return rig
 }
 if(!bot||k)box(0,panda&&adult?green:hog?brown:bot?blue:c,0,b,legs?-.135:0,deer?.69:cap?.729:.89,legs?.638:cap?.376:hog?.62:.73,legs?1.184:.833,legs?.245:.218)
 if(bot&&baby)box(0,c,0,.394,0,1.106,.63,1.01,.313,0,0,5)
 if(ot||hog||panda||bot&&k)box(0,panda?adult?green:c:bot?c:q,0,b,.318,.648,hog?.506:.615,.274,.134)
 for(let s of S){
 let j=s<0?3:4
 for(let i=legs?0:1;i<=1;i++){
 let l=j===3?5+i:7+i,x=s*(panda?.453:deer?.204:.247),u=legs?i?.222:-.511:hog||cap?.282:.107
 let m=panda?black:bot?steel:ot?c:deer?brown:cap?c:cream
 if(hog||cap)oval(l,hog?brown:c,x,.239,u-.071,.137,.168,.145)
 if(fox||ot&&adult)tube(l,c,x,0,u,[[0,.067,0,.151,.167],[0,.214,0,.189,.195],[-s*.013,b*.68,0,ot?.243:.198,.219],[-s*.04,b,0,.203,.204]])
 else if(ot||deer||panda||bot&&k)tube(l,panda?black:bot?steel:c,x,0,u,[[0,.073,0,.143,.149,m],[0,.217,0,.121,.132,deer?cream:m],[-s*(panda?.164:.034),b*.83,0,panda?.219:.144,.152],[-s*(panda?.203:.076),b,0,.174,.184]])
 box(l,m,x,.099,u+.07,panda?.367:fox||ot&&adult?.334:.281,.198,.344,.095)
 if(deer&&adult&&i)leaf(l,cream,x,.14,u-.056,.088,.237,-s*.34,-.92)
 if((ot||panda)&&baby){
 oval(l,pink,x,.102,u+.237,.083,.071,.039)
 for(let h=-1;h<=1;h++)oval(l,pink,x+h*.065,.183,u+.209,.029,.033,.041)}
 }
 if(ot||panda||hog){
 oval(1,panda?black:hog?brown:c,s*.493,top-.116,z,.207,.212,.165)
 if(!panda)oval(1,pink,s*.506,top-.11,z+.125,.115,.133,.062)
 }
 if(ot||panda){
 const raised=k===1&&s===1
 let x=s*(raised?.762:adult&&panda?.627:.274),u=b+(raised?.417:.022)
 rod(0,panda?black:c,s*.341,b+.148,.122,x-s*.341,u-b-.148,.392,.157)
 oval(0,panda?black:c,x,u,.511,.17,.157,.14)
 if(panda&&adult&&s===1)oval(0,black,.718,b+.04,.689,.113,.119,.074)
 if(raised&&ot){oval(0,pink,x,u,.644,.079,.068,.033);for(let a=-1;a<=1;a++)oval(0,pink,x+a*.077,u+.089,.613,.031,.031,.03)}
 }
 if(ot){
 for(let i=0;i<2;i++)rod(1,brown,s*.334,y-.087-i*.064,f-.051,s*.346,.048-i*.064,-.026,.014)
 if(adult){
 for(let a of [0,1]){
 const m=a?cream:blue
 curl(s<0?6:8,[[s*.064,.277+a*.048,.215,.018,m],[s*.196,.347+a*.048,.318,.049,m],[s*.356,.334+a*.048,.306,.044,m],[s*.463,.266+a*.048,.146,0,m]],9,5)
 curl(0,[[s*.422,b-.177+a*.058,.124,.031,m],[s*.449,b-.044+a*.058,-.049,.048,m],[s*.429,b-.088+a*.058,-.208,.029,m],[s*.32,b+.069,-.303,0,m]],8,5)
 }
 leaf(0,blue,s*.375,b-.196,.211,.088,.314,s*.272,.483,cream)
 oval(1,'#99deff',s*.787,y-.08,.033,.058,.059,.059)}
 }
 if(fox||deer){
 let a=-s*(fox?.331:1.31)
 leaf(1,c,s*.369,top-.227,z,.253,fox?.797:.668,a)
 leaf(1,fox?q:pink,s*.396,top-.145,z+.125,.156,fox?.57:.468,a)
 leaf(0,cream,s*.078,b+.197,.418,.181,.404,-s*2.495)
 if(fox){leaf(0,q,s*.061,b+.232,.371,.219,.468,-s*2.52);oval(0,q,s*.421,b,-.156,.052,.146,.156);oval(0,c,s*.461,b+.032,-.147,.042,.077,.079)
 }
 if(deer){
 for(let i=0;i<3;i++)if(!adult)oval(0,cream,s*.337,b+.086*(i%2),-.45+i*.164,.04,.061,.067)
 if(adult){badge(0,yellow,s*.339,b,-.375,.103,star,0,s*PI/2);badge(0,yellow,s*.339,b+.091,-.168,.074,star,0,s*PI/2)}
 const m=adult?violet:brown
 if(k===1){
 rod(1,m,s*.237,top-.106,z,s*.286,.486,0,.094)
 rod(1,m,s*.43,top+.224,z,s*.571,.085,0,.074)
 rod(1,m,s*.728,top+.259,z,s*.117,.245,0,.066)
 rod(1,m,s*.46,top+.279,z,-s*.177,.195,0,.068)
 rod(1,m,s*.282,top+.474,z,-s*.126,-.068,0,.061)
 for(let [x,h] of [[.163,.406],[.991,.308]]){
 rod(1,yellow,s*x,top+h,z+.025,0,-.201,0,.017)
 badge(1,yellow,s*x,top+h-.227,z+.025,.111)}
 }else if(adult){
 rod(1,m,s*.237,top-.106,z,s*.317,.392,0,.077)
 rod(1,m,s*.403,top+.105,z,s*.677,.181,0,.057)
 rod(1,m,s*.478,top+.19,z,-s*.092,.228,0,.046)
 rod(1,violet,s*1.08,top+.286,z,s*.252,.368,0,.018)
 rod(1,violet,s*1.332,top+.654,z,-s*.713,-.041,0,.018)
 rod(1,violet,s*.619,top+.613,z,-s*.233,-.195,0,.018)
 for(let [x,h] of [[1.08,.286],[1.332,.654],[.619,.613]])badge(1,yellow,s*x,top+h,z,.109)
 }else{
 rod(1,m,s*.237,top-.106,z,s*.107,.34,0,.06)
 badge(1,yellow,s*.347,top+.242,z,.126)}
 }}
 if(hog||cap)leaf(0,cream,s*.068,b+.137,.461,.148,.286,s*2.53)
 if(panda&&adult){
 box(0,green,s*.224,b-.043,.346,.472,.718,.269,.111)
 oval(0,green,s*.395,b+.146,.141,.202,.218,.248)
 rod(0,lime,s*.045,b+.018,.487,s*.274,.283,-.021,.035)
 rod(0,lime,s*.036,b-.335,.475,s*.338,0,-.011,.035)
 rod(0,lime,s*.032,b-.336,.48,0,.375,0,.023)
 for(let a of [-.069,-.225]){
 rod(0,yellow,0,b+a,.513,s*.123,0,0,.026)
 oval(0,yellow,s*.123,b+a,.512,.038,.038)}
 }
 if(bot){
 if(baby)oval(0,blue,s*.395,.321,.237,.119,.181,.183,s*.523)
 if(k===1)badge(1,blue,0,top-.134,f-.102,.146,[-1,1,1,1,.4,-.34,0,-.55,-.4,-.34],0,0,.159)
 if(k){oval(j,steel,s*.415,b+.217,.221,.144,.134)
 box(s<0?6:8,c,s*.247,.214,.19,.317,.261,.298,.119)}
 oval(1,blue,s*.574,y,z,.132,.234,.245)
 if(k){
 rod(j,steel,s*.345,b+.253,.24,s*.269,-.338,.07,.124)
 box(j,c,s*.583,b+.079,.251,.286,.408,.314,.126,s*.428)
 oval(j,blue,s*.67,b-.116,.291,.138,.138)
 if(adult){
 for(let i=0;i<3;i++)oval(j,colors[i],s*(.521+i*.046),b+.195-i*.097,.397,.054,.055)
 for(let i=0;i<2;i++){
 const panel=[0,0,.22,.47,.58,.701,.818,.799,.799,.452,.71,.212,.441,.006,.167,-.119].map((v,i)=>i%2?v:v*s)
 const x=s*.502,h=b+.322-i*.218
 badge(0,blue,x,h,-.197,1-i*.119,panel,-s*i*.214,0,.135)
 badge(0,'#83ecff',x+s*.059,h+.041,-.144,.847-i*.116,panel,-s*i*.214,0,.091)
 if(!i)rod(0,'#d0ffff',x+s*.259,h+.324,-.097,s*.394,.317,0,.018)}
 gear(0,s*.795,b+.391,-.088,.142)
 }else{
 rod(0,steel,s*.243,b+.145,-.217,s*.37,.027,-.149,.087)
 tube(0,blue,s*.613,b+.122,-.361,[[0,-.121,0,.186,.186],[0,-.023,0,.207,.207,steel],[0,.003,0,.207,.207,c],[0,.206,0,.169,.169,c],[0,.268,0,.102,.102,blue]],0,0,10)
 leaf(0,'#007ae4',s*.613,b+.036,-.363,.143,.422,PI,0,cyan)
 leaf(0,cyan,s*.613,b-.003,-.271,.077,.281,PI,0,cream)}
 }}
 if(cap){
 oval(0,c,s*.249,b,.36,.108,.117,.114)
 if(k&&s===1){
 const gills=A.tube([[0,0,0,.327,.37],[0,.037,0,.672,.611],[0,.135,0,adult?.955:.852,adult?.865:.764]],'y',36)
 const gp=gills.geometry.attributes.position
 for(let i=0;i<108;i++)gp.setY(i,gp.getY(i)+.086*sin(i*PI/3)+.029*(i%2))
 gills.geometry.computeVertexNormals();gills.position.set(0,top-.217,z)
 gills.colors=Array.from({length:108},(_,i)=>i%2?'#ffc455':'#fff1ab');gills.ring=1
 A.add(gills,1,cream)
 }
 oval(0,red,s*.34,b,.039,.048,.08,.08)
 if(k)leaf(0,green,s*.164,b+.172,.347,.137,.431,-s*2.303)
 if(adult){
 rod(1,yellow,s*.866,top+.081,z+.153,0,-.399,0,.013)
 oval(1,'#ffe799',s*.866,top-.337,z+.153,.066,.098)
 oval(1,yellow,s*1.054,top+.34,z,.063,.062)}
 }}

 if(ot){
 if(baby)leaf(1,c,0,top-.048,z,.094,.188,.761)
 if(k)curl(1,[[-.224,top-.057,z+.144,.089,blue],[.048,top+.071,z+.152,.157,blue],[.118,top+.253,z+.13,.137,'#80cafa'],[-.023,top+.352,z+.134,.115,cream],[-.178,top+.294,z+.155,.077,cream],[-.131,top+.208,z+.157,0,cream]])
 if(adult){
 oval(0,'#ffe488',0,b,.56,.252,.226,.138)
 oval(0,'#fff3f7',0,b+.038,.636,.176,.181)
 for(let i=0;i<2;i++)oval(0,blue,(i?1:-1)*.384,b+.106,.261,.104,.088,.108)
 curl(2,[[0,b-.17,-.268,.193,c],[.517,b-.226,-.572,.207,blue],[.889,b-.145,-.687,.227,blue],[1.09,b+.209,-.689,.207,'#54a7d3'],[1.026,b+.506,-.687,.198,cream],[.737,b+.457,-.677,.157,cream],[.703,b+.217,-.645,.105,cream],[.867,b+.249,-.623,0,cream]],18,9)
 oval(2,cream,.886,b+.465,-.538,.14,.117)
 oval(2,cream,1.079,b+.411,-.554,.095,.1)
 }else{
 oval(2,c,baby?-.787:.592,b-.13,-.421,.462,.207,.224,baby?-.374:.374)
 if(k)for(let i=-1;i<=1;i++)rod(2,'#995f41',.43,b-.177+i*.039,-.226,.451,.159+i*.037,-.048,.012)
 oval(0,k?'#dfa8ef':'#ff899d',0,b-.023,.483,.159,.139,.119)
 for(let i=-2;i<=2;i++)tube(0,k?'#dfa8ef':'#ff899d',0,b-.172,.572,[[0,0,0,.032,.041],[0,.251,0,.081,.078],[0,.346,0,.081,.071,k?'#f7c6ee':'#ffb1b1'],[0,.391,0,.046,.042,cream]],-i*.314)}
 }
 if(fox){
 for(let i=0;i<=k;i++){
 let x=1.014-i*.186,h=.441+.393*i,u=-.35-i*.325
 const brush=A.tube([[0,0,0,.184,.145],[x*.51,.071+i*.164,u*.69,.291,.332],[x*.755,h-.277,u,.338,.354],[x*.877,h-.221,u,.344,.345],[x*1.094,h-.162,u,.246,.224],[x*1.127,h-.042,u,.104,.113]],'x',10)
 brush.position.set(0,b-.208,-.32);const bp=brush.geometry.attributes.position
 for(let j=20;j<40;j++)bp.setX(j,bp.getX(j)+.126*cos(j*PI/5))
 brush.geometry.computeVertexNormals()
 brush.colors=Array.from({length:60},(_,a)=>a>=30&&a<40?'#f9ac3c':a>=20&&a<30?'#ffecc9':c);brush.ring=1;A.add(brush,2,c)
 if(k){
 const lamp=A.tube([[0,-.21,0,.069,.069],[0,-.159,0,.143,.143],[0,-.081,0,.204,.204],[0,.029,0,.219,.219],[0,.126,0,.169,.169],[0,.19,0,.079,.079]],'y',16)
 lamp.position.set(x,h+b-.044,u-.32)
 lamp.ring=1;lamp.colors=Array.from({length:96},(_,a)=>a%2?'#ff9a21':a<16||a>=80?'#ef7d16':'#fff073')
 A.add(lamp,2,yellow)
 for(let a=-1;a<=1;a++)leaf(2,'#df771c',x,h+b+.185,u-.32,.078,.188,PI+a*1.132,.72,yellow)
 }else leaf(2,yellow,x,h+b-.248,u-.32,.14,.307,-.27,0,cream)
 }
 const fringe=[]
 for(let i=0;i<20;i++){
 let a=i*PI/10,r=i%2?.89:1.12
 fringe.push(.504*r*cos(a),.242*r*sin(a))}
 badge(0,'#ef9a20',0,b+.077,.387,1,fringe,0,0,.168)
 badge(0,cream,0,b+.138,.445,.868,fringe,0,0,.127)
 
 leaf(0,q,0,b+.115,.384,.188,.385,PI)
 }
 if(hog){
 for(let i=0;i<19;i++){
 let a=(i%9-4)*.499
 let h=(baby?.843:1.014)+(i%3)*.057
 tube(0,brown,0,.66,i<9?.023:-.224,[[0,0,0,.148,.113],[0,h*.55,0,.276,.201],[0,h*.81,0,.206,.163,baby?'#af5928':'#e68826'],[0,h,0,baby?.139:.027,baby?.122:.023,baby?'#dd803e':'#ffbc4a']],a,i<9?-.15:-.793)}
 for(let i=-2;i<=2;i++)tube(1,brown,i*.181,top-.184+.045*Math.abs(i),z+.316,[[0,0,.033,.054,.046],[0,.139,0,.14,.116],[0,.246,-.06,.119,.116,'#d3792d'],[0,baby?.324:.398,-.12,baby?.053:.015,.04,baby?'#eb9b55':'#ffc435']],-i*.167)
 if(k===1)for(let i=-2;i<=2;i++)leaf(1,red,-.125,top-.217,f-.071,.086,.395,i*.675,.318,'#ff5524')
 if(adult){
 rod(0,brown,.261,b+.169,.18,.184,0,.389,.111)
 rod(0,brown,-.382,b+.266,.423,.79,-.308,.01,.057)
 for(let i=0;i<2;i++)badge(0,i?brown:yellow,.48,b+.109,.53+i*.062,i?.316:.384,[0,-1.2,-.86,-.56,-1,.411,0,1.12,1,.411,.86,-.56])
 oval(0,'#cf6f22',.48,b+.104,.673,.185,.192,.097)
 oval(0,'#ffac45',.48,b-.022,.746,.164,.076,.064)
 for(let i=-1;i<=1;i+=2)badge(0,red,i*1.099,b+.294+i*.284,0,.155,[0,-1,-.19,-.3,-1,.04,-.5,.21,-.69,.82,-.186,.55,0,1.16,.186,.55,.69,.82,.5,.21,1,.04,.19,-.3],.312)}
 }
 if(deer){
 leaf(0,cream,0,b+.184,.444,.192,.44,PI)
 if(adult){badge(0,yellow,0,b+.04,.542,.119)
 for(let i=-1;i<=1;i++){
 const u=i*.162,L=.968+i*.155
 curl(2,[[0,b,-.476,.086,violet],[.284,b+.182+u,-.766,.127,blue],[.578,b+.228+u,-.913,.156,'#957df6'],[L,b+.135+u*1.49,-.938,.143,violet],[L+.121,b-.077+u*1.6,-.925,.106,blue],[L-.079,b-.18+u*1.6,-.911,.076,'#b680ff'],[L-.114,b-.047+u*1.6,-.892,0,cyan]],17,8)
 }}
 else leaf(2,c,0,b,-.539,.205,.53,-.254,-.95,cream)}
 if(panda){
 if(adult)badge(0,c,0,b+.03,.466,1,[0,-.035,-.294,.285,.294,.285],0,0,.069)
 leaf(1,c,0,top-.075,z,.127,.25,-.533)
 if(k===1){
 box(1,green,0,top-.153,z,1.223,.138,1.037,.066)
 for(let i=0;i<2;i++)leaf(1,green,-.443,top-.143,0,.097,.606,1.332+i*.531)}
 else{
 let x=adult?.693:0,h=adult?1.558:.741
 rod(0,green,x-.124,.05,.646,.281,h,0,.074)
 for(let i=1;i<4;i++)oval(0,lime,x-.124+i*.07,.05+h*i/4,.646,.089,.026,.089)
 leaf(0,lime,x+.116,h*.85,.645,.074,.349,-1.18)
 if(adult)for(let i=-1;i<=1;i+=2)leaf(0,lime,i*.984,b+.473*i,0,.066,.241,-i*.825)}
 }
 if(bot){
 if(!adult){
 rod(1,steel,0,top-.057,z,0,.308,0,.052)
 oval(1,k?cyan:blue,0,top+.268,z,.114,.117)}
 else gear(1,0,top-.128,f-.068,.224)
 if(adult)oval(0,cream,0,b,.631,.091,.1,.035)
 if(!adult)gear(0,0,baby?.341:b,baby?.545:.474,baby?.224:.156)
 else {oval(0,steel,0,b,.463,.242,.244,.114);oval(0,cyan,0,b,.549,.17,.177,.088)}
 }
 if(cap){
 let w=.803+.114*k
 const hat=A.tube([[0,0,0,w*.75,w*.68],[0,.118,0,w,w*.92],[0,.223,0,w,w*.92],[0,.436,0,w*.684,w*.64],[0,.59,0,.32,.31]],'y',48)
 const p=hat.geometry.attributes.position
 if(k)for(let i=0;i<144;i++)p.setY(i,p.getY(i)+.093*sin(i*PI/4))
 hat.geometry.computeVertexNormals();hat.position.set(0,top-.161,z);hat.colors=[cream,'#ffbc92','#ff897c','#f97470','#ff9986'];hat.ring=48;A.add(hat,1,red)
 for(let i=0;i<(adult?5:8);i++)oval(1,cream,w*.646*sin(i*PI/(adult?2.5:4)),top+.277,z+w*.612*cos(i*PI/(adult?2.5:4)),.114,.049,.109)
 for(let i=0;i<=k;i++)leaf(2,red,.195,b-.094,-.144,.148,.523,-1.405+i*.344,-.366,cream)
 if(k)for(let i=-2;i<=2;i++)leaf(1,green,0,top+.382,z,.086,.362,i*.593,0,lime)
 if(k===1){
 rod(1,green,0,top+.388,z,.227,.376,0,.026)
 for(let i=0;i<5;i++)oval(1,cream,.227+.093*sin(i*1.257),top+.764+.093*cos(i*1.257),z,.074,.071)
 oval(1,yellow,.227,top+.764,z+.06,.06,.061)}
 if(adult)for(let i of [-1,0,1]){
 oval(1,cream,i*.316,top+.51-i*.046,z-.091,.069,.172)
 oval(1,'#ff8073',i*.316,top+.665-i*.073,z-.091,.17,.109,.174)
 oval(1,green,i*.325,top+.364,z+.067,.204,.109,.218)}
 }
 return rig
}

const palette=[
 [
  "#e1f3f8",
  "#c2d2dc",
  "#616588",
  "#b6aab2",
  "#8a91ac",
  "#445770",
  "#e5d8d7",
  "#6b85a5",
  "#81849d",
  "#5a7797",
  "#cababa",
  "#eae0da",
  "#a3b8d1",
  "#32354e",
  "#6b657f",
  "#305977",
  "#8d798a",
  "#90a2bc"
 ],
 [
  "#f0e4e6",
  "#d9cad2",
  "#6a6b85",
  "#a5a1ac",
  "#778ca0",
  "#5e6982",
  "#8f8ea2",
  "#525269",
  "#858696",
  "#e5d8de",
  "#92acc3",
  "#292d49",
  "#a1b8cf",
  "#3f4160",
  "#7badc3",
  "#d0e2ed",
  "#a799a2",
  "#b1c7db"
 ],
 [
  "#dbc8ce",
  "#f4e5e6",
  "#797c93",
  "#b5aab3",
  "#7db8cd",
  "#7e8aa5",
  "#8f91a1",
  "#dae8f6",
  "#545870",
  "#5a6682",
  "#838699",
  "#9cadc4",
  "#92dfe2",
  "#becee1",
  "#353b57",
  "#b6b9cd",
  "#bef7fb",
  "#5299ab"
 ],
 [
  "#84c1cc",
  "#accad6",
  "#74a0b0",
  "#9eadbc",
  "#85c6bc",
  "#dee6d8",
  "#aab0b6",
  "#cbd1de",
  "#a0d5b7",
  "#e9e9de",
  "#e6c4d7",
  "#a0e5dc",
  "#e0a9b8",
  "#dde4fc",
  "#fbe4f4",
  "#6c939e",
  "#b9cfe1",
  "#9cb8c7"
 ],
 [
  "#7cbcbe",
  "#8dcfd4",
  "#aaccdd",
  "#83b0b8",
  "#8fb8c9",
  "#83c0bf",
  "#64bbcb",
  "#c0d1da",
  "#b1a7bf",
  "#d0e0df",
  "#c1ebee",
  "#a8dee6",
  "#72c3d4",
  "#e089b7",
  "#778692",
  "#5c8a93",
  "#8c8594",
  "#e4e1e7"
 ],
 [
  "#6da0ab",
  "#9cc2cd",
  "#a8c0d3",
  "#8eafc9",
  "#82a4b1",
  "#7cafc2",
  "#a6cbe6",
  "#6798a7",
  "#5a959d",
  "#d5c9dc",
  "#cfdcf6",
  "#c7e4f7",
  "#e2f3fc",
  "#80c1bb",
  "#bda1be",
  "#6c8e9a",
  "#5c9dac",
  "#c96a9a"
 ],
 [
  "#f7e9da",
  "#fcf1e1",
  "#363b53",
  "#5b576b",
  "#e5d8cc",
  "#e2ccb8",
  "#495186",
  "#d1bdab",
  "#90563f",
  "#c0a294",
  "#bd7d31",
  "#253776",
  "#76543f",
  "#b49989",
  "#df9431",
  "#a48d7f",
  "#c38e53",
  "#e7bc4d"
 ],
 [
  "#383855",
  "#2d3f78",
  "#101232",
  "#f7e7e0",
  "#435b9b",
  "#545c75",
  "#f4e5d8",
  "#e7d5c7",
  "#b17e2e",
  "#c38a3e",
  "#8f5124",
  "#794c22",
  "#3f5f9f",
  "#eeb844",
  "#1f3057",
  "#c6b0a6",
  "#ca894c",
  "#33447d"
 ],
 [
  "#313356",
  "#585f91",
  "#393965",
  "#545461",
  "#f0e7d7",
  "#e3e9e7",
  "#36536d",
  "#111321",
  "#a37b37",
  "#815d30",
  "#62453e",
  "#e4d1c5",
  "#e1c2ab",
  "#dd9f3d",
  "#e1af5f",
  "#ba9d85",
  "#d99a43",
  "#ceb29d"
 ],
 [
  "#252d53",
  "#2e3b68",
  "#334e7a",
  "#485d9d",
  "#161b3b",
  "#33558a",
  "#43477d",
  "#e2eafb",
  "#f5e6d0",
  "#1d2e55",
  "#b3793e",
  "#e2ad5e",
  "#c68d4c",
  "#895c37",
  "#6e5952",
  "#66463a",
  "#f1d9c9",
  "#23243e"
 ],
 [
  "#505ea9",
  "#3c4a8f",
  "#2c3681",
  "#3e49a1",
  "#242467",
  "#8185d5",
  "#455185",
  "#eccde4",
  "#dec6e9",
  "#b7a5d2",
  "#fff7e0",
  "#757fdd",
  "#6565b3",
  "#cbc3d7",
  "#9fa5e8",
  "#a090c8",
  "#0d153e",
  "#5f6cb8"
 ],
 [
  "#3e4aa2",
  "#393580",
  "#495ba5",
  "#2a5e8f",
  "#29357a",
  "#e4ddeb",
  "#424796",
  "#8e86de",
  "#586ec1",
  "#d9d1e9",
  "#bfa2e6",
  "#d4d4df",
  "#fff9e0",
  "#7c7ac7",
  "#bfbeca",
  "#96c2f3",
  "#9ca6eb",
  "#9f8ee7"
 ],
 [
  "#5949a1",
  "#3f3b89",
  "#a8bff6",
  "#d9a5e8",
  "#f3c2fa",
  "#547edd",
  "#d2c8f2",
  "#767cdb",
  "#3e43a3",
  "#bf8fe3",
  "#fcfde1",
  "#8191ec",
  "#bae1f0",
  "#8f77da",
  "#86c2f9",
  "#80acf9",
  "#bec2e7",
  "#d7e0ef"
 ],
 [
  "#584aa1",
  "#efc1d4",
  "#e4fefe",
  "#e8c0f9",
  "#cda8de",
  "#293f86",
  "#ba94da",
  "#7ac2d2",
  "#7679d2",
  "#d5c2df",
  "#bc90e1",
  "#5e3a86",
  "#c49ee9",
  "#b3ecf4",
  "#7a53a1",
  "#d3ade8",
  "#453da0",
  "#c6f7f9"
 ],
 [
  "#df3a37",
  "#e0a45d",
  "#f6cfb1",
  "#f6d079",
  "#faf0ce",
  "#f5b781",
  "#a11c19",
  "#eb3f3f",
  "#b93c37",
  "#f7c15e",
  "#ed5f56",
  "#e04c3d",
  "#9f1214",
  "#cd693e",
  "#de843f",
  "#be231f",
  "#ce8169",
  "#992d18"
 ],
 [
  "#c13e39",
  "#e6a858",
  "#f4cba5",
  "#fbcb79",
  "#b41b19",
  "#ffe3c7",
  "#e84f3c",
  "#e23b36",
  "#b6332f",
  "#f1c45e",
  "#951e0e",
  "#eeb48f",
  "#c1793d",
  "#bf211b",
  "#c58239",
  "#d79c7f",
  "#e65f5d",
  "#e6983e"
 ],
 [
  "#ecbb51",
  "#c33529",
  "#ffdfbc",
  "#ffca79",
  "#f2ca5b",
  "#dc943a",
  "#fff5db",
  "#cd6e26",
  "#be2c1a",
  "#f2a886",
  "#d48d67",
  "#bd3a30",
  "#ea5533",
  "#a0491d",
  "#e28e2e",
  "#e8a23b",
  "#9f1f0d",
  "#d3955c"
 ],
 [
  "#eeca5f",
  "#c52824",
  "#ebb33a",
  "#ffc560",
  "#ffd6b4",
  "#ffe7d5",
  "#ba1d1b",
  "#e2962e",
  "#f2a443",
  "#f3a789",
  "#e13b3e",
  "#bf211f",
  "#d07c14",
  "#970d0c",
  "#d5602c",
  "#b6411b",
  "#c48423",
  "#fee88c"
 ],
 [
  "#f0e2e6",
  "#ffc3d8",
  "#c0a6ae",
  "#d3c0c6",
  "#d5bfc6",
  "#a78d95",
  "#e189af",
  "#b89da2",
  "#e5c065",
  "#e57f9a",
  "#eea2bf",
  "#9c7f87",
  "#f2819c",
  "#fae199",
  "#c75175",
  "#ebe0df",
  "#fab4cf",
  "#ffc4e1"
 ],
 [
  "#faf2f3",
  "#fdc0d8",
  "#c1a2ac",
  "#eec87e",
  "#ee98b7",
  "#a28b8f",
  "#f7e19d",
  "#dec9ce",
  "#f2bc6b",
  "#c18e43",
  "#f56f9d",
  "#c3567e",
  "#f4d892",
  "#62c2e4",
  "#7e56b6",
  "#e3af59",
  "#cbbec2",
  "#b498a0"
 ],
 [
  "#fcf0ea",
  "#fed0d9",
  "#cbb1b2",
  "#e9c275",
  "#d7c4c9",
  "#e29eb8",
  "#f8db8d",
  "#fffbc7",
  "#eabf60",
  "#fde39a",
  "#aa9897",
  "#7ec3e5",
  "#7954aa",
  "#f4799f",
  "#9b5fa1",
  "#f8a39b",
  "#f88d97",
  "#9f74d0"
 ],
 [
  "#f3d2d8",
  "#ffefff",
  "#dfa0a2",
  "#f9fcc3",
  "#f5809d",
  "#fea097",
  "#f3cd77",
  "#ebd58a",
  "#f18bbd",
  "#e4bd68",
  "#e1659f",
  "#f9daac",
  "#e4ab4c",
  "#fff2ac",
  "#ffaea0",
  "#e59560",
  "#ffea96",
  "#da8af2"
 ],
 [
  "#d5d6bf",
  "#bfd0ae",
  "#9cb08c",
  "#e1cfb9",
  "#60593c",
  "#834921",
  "#a6c19a",
  "#7d8566",
  "#c5b591",
  "#a17f5e",
  "#828368",
  "#c3d09f",
  "#8f612d",
  "#42221b",
  "#a2a588",
  "#d6e4bf",
  "#4a4f33",
  "#d99146"
 ],
 [
  "#c4c9a8",
  "#e4ccb8",
  "#63493f",
  "#c3a89f",
  "#bbc4a2",
  "#9ba281",
  "#b5c19e",
  "#864a25",
  "#bd7d47",
  "#7c8361",
  "#e6c49f",
  "#41281b",
  "#c6cc9e",
  "#a18776",
  "#d6e2bd",
  "#565e39",
  "#896e5f",
  "#e2ac7b"
 ],
 [
  "#dadda4",
  "#f9f7c7",
  "#bfd9a5",
  "#f6dea2",
  "#fcfde1",
  "#b1dc9f",
  "#f4dfc2",
  "#d6a58d",
  "#88b480",
  "#dde1a6",
  "#7d8564",
  "#a6a586",
  "#d8b47b",
  "#fae3a7",
  "#a59f79",
  "#f0d99d",
  "#687251",
  "#fad973"
 ],
 [
  "#d0d6b7",
  "#b1ca9d",
  "#e2ddcf",
  "#e2e6c8",
  "#bfc7a9",
  "#f2f6e0",
  "#c0b5a6",
  "#e3d3a5",
  "#d8b982",
  "#dae2be",
  "#a5a78e",
  "#8bae7a",
  "#77815e",
  "#7ba26f",
  "#5e915a",
  "#7b8167",
  "#b39461",
  "#8c9379"
 ]
]

'use strict'
const forms3=[
 ['霜刃狼','霜霜狼 冰牙狼 霜刃狼王',[7,5,9],'cheeks','dog'],
 ['琉璃螈','小晶螈 星彩螈 琉璃螈王',[4,0,0],'jaw','smile'],
 ['雷翼獅鷲','小雷羽 迅雷獅鷲 雷翼獅鷲王 天雷聖獅鷲',[1,3,4,8],'plain','beak'],
 ['星空鯨','小星鯨 夜光鯨 銀河鯨王 星河天鯨',[1,0,1,0],'plain','smile'],
 ['福氣獅','獅獅 守門獅 福氣獅王 金福瑞獅',[3,3,3,3],'cheeks','dog'],
 ['彩虹馬','小彩 彩虹駒 天馬獨角獸 虹光聖天馬',[0,0,0,1],'jaw','smile'],
 ['智慧龜','算算龜 學者龜 智慧神龜 翠晶賢者龜',[6,6,2,1],'plain','smile']]
let palOffset=0
forms3.forEach(([name,forms,tones,face,mouth],i)=>{
 const shape='wolf axolotl griffin whale lion unicorn turtle'.split(' ')[i]
 species[shape]={name,shape,layout:legend,forms:forms.split(' '),face,mouth,
 coats:tones.map((a,j)=>i===0?['#899fbd','#8196b5','#768bac'][j]:i===1?'#82ebd2':i===6&&j<2?'#a2dba4':palette[palOffset+j][a]),bib:i===1?'#e4f6df':'#fff3e8',
 heights:tones.length===4?[.91,1.21,1.46,1.59]:[.91,1.24,1.58],
 eyes:[19,i===5?10:7.7,i===5?15:12],iris:['#ff9822','#efac40','#289bff','#c471fa','#ae4a20','#ac56dc','#9d5724'][i],
 paint({k,fill,oval,line}){
 for(let s of [-1,1]){
 let x=50+s*19
 if(i===6)for(let a of [12,22,29])oval('#538859',50+s*a,10+(a-12)*.8,4,5,.72)
 if(i===0||i===2)oval(i?'#ad8365':'white',x,32,8,2.5,-s*(k?.52:.25))
 if(i===3){for(let j=0;j<6;j++)oval(j%2?'#ffd8fc':'#a1caff',50+s*(j*5+2),22+7*sin(j*2),j%2?1:1.55,1.21)
 oval('#a8acff',x,31,3,2);oval('white',x+6,17,1,1)}
 if(i===1)for(let j=0;j<4;j++)oval(['#f1b3f5','#ccffff','#9ce5ff'][j%3],50+s*(j*6+3),12+j*4,2,4,-s*.72)
 if(i===5)oval('white',x,50,11,16)
 if(i===5)line('M'+(x+s*4)+' 42 l'+(s*6)+' -6',2)
 }
 if(i===3)fill('#efe1ff','M0 100 Q50 51 100 100')
 if(i===0)fill('white','M0 48 Q23 60 50 53 Q77 60 100 48 V100 H0Z')
 if(i===0)fill('#55ffff','M50 40 L34 14 L46 22 L50 6 L54 22 L66 14 Z')
 }}
 palOffset+=tones.length
})
function legend(d,k,A){
 const {coat:c,shape:id}=d,S=[-1,1],big=k>=2,last=k===3
 const [wolf,ax,gr,wh,lion,uni,tu]='wolf axolotl griffin whale lion unicorn turtle'.split(' ').map(a=>a===id)
 const W='#fff5e6',G='#ffbc27',Y='#fff28b',C='#69edff',B='#4799dc',V='#ad80f2',P='#ff6594',D='#393567',R='#df3023',M='#58cc9a'
 const rainbow=[P,'#ff9960',Y,'#8ee58e','#52d4ff',V],diamond=[0,1,.66,0,0,-1,-.66,0],bolt=[-.12,1,.65,1,.11,.17,.58,.17,-.62,-1,-.17,-.11,-.6,-.11]
 function box(j,m,x,y,z,w,h,l,r,a=0,rx=0,n=3){A.add(A.box(m,x,y,z,w,h,l,r,n),j,m,rx,0,a)}
 function tube(j,m,x,y,z,p,a=0,rx=0,n=6){
 const o=A.tube(p,'y',n);o.colors=p.map(row=>row[5]||m);o.ring=n;o.position.set(x,y,z);A.add(o,j,m,rx,0,a)}
 function oval(j,m,x,y,z,w,h,l=w,a=0,n=7){
 tube(j,m,x,y,z,[[0,-h,0,w*.42,l*.42],[0,-h*.48,0,w,l],[0,h*.48,0,w,l],[0,h,0,w*.42,l*.42]],a,0,n)}
 function leaf(j,m,x,y,z,w,h,a,rx=0,tip=m){
 tube(j,m,x,y,z,[[0,0,0,w*.49,w*.39],[0,h*.39,0,w,w*.74],[0,h*.74,0,w*.71,w*.56,tip],[0,h,0,.018,.021,tip]],a,rx)}
 function badge(j,m,x,y,z,r,p=star,a=0,ry=0,l=.104){
 let o=A.plate(p,r,l);o.position.set(x,y,z)
 if(m==="#83ecff"){
 const points=o.geometry.attributes.position;o.ring=1
 o.colors=Array.from({length:points.count},(_,i)=>points.getY(i)>.39?"#beffff":points.getY(i)>.12?"#68e2ff":"#309de9")}
 A.add(o,j,m,0,ry,a)}
 function rod(j,m,x,y,z,u,v,w,r){
 let h=Math.hypot(u,v,w)
 let o=A.tube([[0,0,0,r,r],[0,h,0,r,r]],'y',7)
 o.geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(u,v,w).normalize()))
 o.position.set(x,y,z);A.add(o,j,m)}
 function curl(j,points,count=12,n=7){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p.slice(0,3))))
 const geo=new T.TubeGeometry(curve,count,1,n,false),p=geo.attributes.position
 const o=new T.Mesh(geo);o.colors=[];o.ring=n+1
 for(let i=0;i<=count;i++){
 const u=i/count,v=curve.getPointAt(u),t=curve.getUtoTmapping(u)*(points.length-1)
 const a=Math.min(points.length-2,Math.floor(t)),r=T.MathUtils.lerp(points[a][3],points[a+1][3],t-a)
 o.colors.push(points[Math.round(t)][4])
 for(let h=0;h<=n;h++){
 let m=i*(n+1)+h,w=new T.Vector3().fromBufferAttribute(p,m).sub(v).multiplyScalar(r).add(v)
 p.setXYZ(m,w.x,w.y,w.z)
 }}
 geo.computeVertexNormals();A.add(o,j,points[0][4])
 }

 const y=wh?1.04:tu?1.32+.09*k:ax?.622+.116*k:lion?1.063+.049*k:1+.17*k
 const z=wh?.15:tu?.235:lion?.42:.51, H=wh?1.18:ax?.655:lion?.91:tu?.81:.79
 const f=z+(wh?.65:.43),top=y+H/2,b=ax?.306+.048*k:lion?.452+.047*k:tu?.64:wh?1:.54+.11*k
 const rig={y,z,wy:b+.146,wz:-.17,pitch:wh&&last?-.174:0,swim:wh,fan:gr||uni}
 const headWidth=wh?1.34:ax?1:tu?1.025:uni?.82:.94
 if(!wh)box(1,'face',0,y,z,headWidth,H,wh?1.3:.86,Math.min(H*.44,.415),0,0,5)
 function feather(j,x,y,z,u,v,w,r,a,b,e){
 tube(j,a,x,y,z,[[0,0,0,r*.56,r*.44],[0,.38*v,0,r,r*.65,b],[0,.8*v,0,r*.84,r*.47,e],[0,v,0,.03,.023,e]],u,w,7)}
 function jewel(j,x,y,z,r,m){badge(j,G,x,y,z,r,diamond);badge(j,m,x,y,z+.054,r*.72,diamond)}
 function spiral(j,m,x,y,z,r){
 let p=[];for(let i=0;i<=11;i++){let a=i*.739,h=r*(1-i/13);p.push([x+h*sin(a),y+h*cos(a),z+.009*i,i===11?0:r*.408,i<4?m===G?"#ff9d17":"#a71624":m])}curl(j,p,13,5)}
 if(wh){
 const lilac='#ee9afa',sea='#48e8f5',belly='#f8e6fc'
 // Continuous domed skin with the face mapped above the ventral band
 const globe=new T.SphereGeometry(1,24,16),attr=globe.attributes
 for(let i=0;i<attr.position.count;i++){
 let x=attr.position.getX(i),v=attr.position.getY(i),w=attr.position.getZ(i)
 attr.position.setXYZ(i,.728*x,1.071+.723*v,.059+w*(w<0?.99:.801))
 attr.uv.setXY(i,(x*.498+.5)*.5,Math.min(.999,Math.max(.015,.625*v+.331)))
 }
 globe.computeVertexNormals()
 const smooth=globe.toNonIndexed(),p=smooth.attributes.position
 for(let i=0;i<p.count;i+=3){
 let py=0,pz=0
 for(let a=i;a<i+3;a++){py+=p.getY(a)/3;pz+=p.getZ(a)/3}
 if(py<.958||pz<.425)for(let a=i;a<i+3;a++)smooth.attributes.uv.setX(a,.75)
 }
 const skin=new T.Mesh(smooth)
 skin.tintAt=(x,y,z)=>y<.993-.32*x*x&&z>-.54?belly:c
 A.add(skin,1,'face')
 for(let i=-2;i<=2;i++){
 const pts=[],x=i*.151,r=Math.sqrt(1-(x/.728)**2)
 for(let j=0;j<=9;j++){
 let a=.214+x*x*.58+j*.162
 pts.push([x,1.071-.723*r*sin(a),.059+.801*r*cos(a),j===9?0:.011,'#d6bfdf'])}
 curl(1,pts,9,4)
 }
 curl(2,[[0,1,-.14,.58,c],[0,.934,-.62,.475,c],[0,1.113,-1,.265,c],[0,1.42,-1.21,.13,c],[0,1.51,-1.23,0,B]],9,10)
 for(let s of S){
 let j=s<0?3:4
 if(last){
 for(let tail of [false,true]){
 let o=A.tube([[0,0,0,.121,.096],[0,.37,0,.288,.147],[0,.72,0,.274,.119],[0,1.04,0,.035,.025]],'y',7)
 o.geometry=o.geometry.toNonIndexed();o.geometry.computeVertexNormals()
 o.position.set(tail?0:s*.484,tail?1.34:1.031,tail?-1.136:.17)
 o.tintAt=(x,y,z)=>[V,'#d49aff','#7bafff','#76fff9','#2bc4cd'][Math.abs(Math.round(x*9+y*3))%5]
 A.add(o,tail?2:j,V,tail?-.326:-.242,-s*.19,-s*(tail?.858:2.069))
 }
 }else{
 curl(j,[[s*.46,.948,.168,.178,c],[s*.83,.796,.146,.219,k?B:c],[s*(.961+.117*k),.646,.053,.189,big?V:k?B:c],[s*(1.06+.144*k),.636+.045*k,-.074,0,big?lilac:c]],8)
 let a=.4+.098*k
 curl(2,[[0,1.36,-1.16,.135,c],[s*.207,1.52,-1.25,.215,k?B:c],[s*a*.85,1.62,-1.35,.163,k?sea:c],[s*a,1.76+.061*k,-1.425,0,big?lilac:k?sea:c]],8)
 }
 curl(1,[[0,top-.06,z,.05,B],[s*.1,top+.17,z,.055,C],[s*(k===1?.32:.21),top+.22,z,.075,V],[s*(k===1?.4:.292),top+.129,z,0,lilac]],8)
 if(big){
 for(let a=0;a<2;a++){
 let p=[];for(let h=0;h<=14;h++){let u=h*.69,r=.343-h*.021
 p.push([s*(.674+.029*a),1.185+r*sin(u)*.61,.058+r*cos(u),h===14?0:.061-.032*a,['#a163ef','#fc86ed','#ffd5f7'][a]])}
 curl(1,p.map(([x,y,z,r,c])=>[x,y+.009*a,z,r,c]),20,4)}
 }
 for(let i=0;i<4;i++)badge(1,k===1?G:i%2?Y:W,s*.593,(big?1.42:1.204)+.096*sin(5*i),.369-i*.187,k===1?(i%2?.081:.137):.058,star,0,s*PI/2,.167)
 }
 if(last)for(let s of S)badge(1,C,s*.302,top+.596,z,.077)
 if(big){
 let pts=[];for(let i=0;i<=16;i++)pts.push([.53*cos(i*PI/8),top+.366+.074*sin(i*PI/8),z+.41*sin(i*PI/8),.016,G])
 curl(1,pts,20,5)
 for(let s of S)badge(1,Y,s*.451,top+.411,z+.197,.085)
 }
 badge(1,G,0,top+.387,z+.425,.168);badge(1,Y,0,top+.39,z+.46,.133)
 return rig
 }
 if(tu){
 const tan='#ffe4af',brown='#895334',green='#356d49'
 box(0,tan,0,b,.019,.99,1,.845,.34)
 badge(0,green,0,.507,.414,.128,diamond)
 for(let s of S){
 box(s<0?5:7,c,s*.304,.201,.088,.365,.402,.538,.142)
 oval(0,c,s*.479,.83,.296,.177,.351,.201,s*.424)
 for(let i=-1;i<=1;i+=big?2:1)oval(s<0?5:7,W,s*.303+i*.084,.079,.339,.049,.071,.056,0,5)
 badge(0,green,s*.49,.897,.453,.081,diamond,.77)
 if(big){
 curl(1,[[s*.052,y+.188,f-.03,.028,W],[s*.192,y+.208,f,.061,W],[s*.455,y+.116,f-.049,0,W]],6)
 curl(1,[[0,y-.094,f-.043,.062,W],[s*.24,y-.195,f,.082,W],[s*.509,y-.135,f-.03,0,W]],7)
 }
 }
 const shell=big?last?'#3db692':'#ec9d38':brown
 oval(0,shell,0,.856,-.33,.676,.722,.542,0,10)
 // Radial scutes with raised gold seams
 for(let h=0;h<7;h++){
 let a=h*PI/3,r=h===6?0:.537,x=r*sin(a),v=.859+r*cos(a),w=h===6?-.858:-.661
 for(let t=0;t<2;t++){
 const rad=(h===6?.312:.292)*(t?.865:1)
 const o=A.tube([[0,-.135,0,rad,rad],[0,0,0,rad,rad],[0,t&&big?.19:.038,0,rad*.32,rad*.32]],'y',6)
 o.position.set(x+.034*t*sin(a),v+.034*t*cos(a),w-.036*t)
 if(t&&big)o.tintAt=(x,y,z)=>z<w-.19?'#edffff':last?'#4bbe91':'#ffbd37'
 if(h!==6)o.geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.759*sin(a),.65,-.759*cos(a)).normalize()))
 A.add(o,0,t?shell:'#ffcc65',-PI/2)
 }
 }
 for(let s of S)for(let i=-1;i<=1;i++){
 const o=A.tube([[0,-.121,0,.241,.241],[0,0,0,.291,.291],[0,.027,0,.246,.246],[0,big?.157:.073,0,.104,.104]],'y',6)
 o.position.set(s*(i?.513:.68),.858+i*.418,-.324)
 o.colors=[brown,G,big?last?'#29b28d':'#ffac12':brown,big?'#fffdd0':'#f0a958'];o.ring=6
 if(k===1){
 const shape=i<0?[-1,-1,1,-1,1,1,-1,1]:i?[0,1.19,-1,-.75,1,-.75]:Array.from({length:20},(_,a)=>a%2?sin(a*.314):cos(a*.314))
 badge(0,'#fff7bb',s*(i?.612:.761),.858+i*.467,-.324,.129,shape,0,s*PI/2,.097)}
 if(i&&last)o.colors[3]='#94f9d5'
 A.add(o,0,G,0,0,-s*(PI/2-i*.637))
 }
 if(last){
 for(let s of S){
 leaf(1,W,s*.134,y-.218,f-.101,.127,.448,PI+s*.599,-.21)
 leaf(1,W,s*.207,y-.302,f-.094,.143,.514,PI+s*.426,-.24)
 }
 }
 if(!k)for(let s of S)oval(0,tan,s*.31,.924,.421,.069,.106)
 if(k===1){
 rod(0,tan,-.13,.412,.516,.522,.727,0,.142)
 spiral(0,brown,.372,1.108,.604,.079)
 }
 if(big){
 for(let i=-1;i<=1;i++)curl(1,[[i*.116,y-.176,f-.103,.133,W],[i*.173,y-.396,f-.071,.194,W],[i*.181,y-.621,f+.018,.156,W],[i*.23,y-(i?.827:1.053),f+.076,0,W]],8)
 const gem=last?'#22c88f':'#ffbc33'
 tube(0,G,-.797,top-.224,.135,[[0,0,0,.244,.244],[0,.044,0,.239,.239,gem],[0,.373,0,.008,.008,Y]],0,0,4)
 const o=A.box(G,.798,top-.041,.143,.292,.292,.292,.016)
 o.tintAt=(x,y,z)=>y>top+.039?Y:gem;A.add(o,0,G,.31,.59,.23)
 if(!last)oval(0,G,.972,y-.179,.286,.143,.145)
 }
 return rig
 }

 const fur=gr?palette[9][10]:c,navy='#30396c',red=palette[14+k][big?1:0]
 box(0,fur,0,b,-.133,ax?.571:.77,ax?.421:.656,1.225,ax?.194:.279)
 oval(0,gr?navy:ax?'#edffe3':lion?W:uni?c:W,0,(b+y)/2,.293,ax?.232:wolf?.414:.356,(y-b)/2+(wolf?.306:.208),wolf?.39:.316)
 for(let s of S){
 for(let i=0;i<2;i++){
 const j=(s<0?5:7)+i,x=s*(ax?.298:.235),l=i?.272:-.524
 let h=b+.031,r=ax?.085:uni?.104:.138
 if(lion&&(s<0||!k)&&i){
 oval(0,W,k?x:x-.179,.692,.649,.162,.158,.239);continue}
 let foot=uni?k?G:V:gr&&i?G:wolf?W:fur
 tube(j,foot,x,0,l,[[0,0,.042,r,r*1.27],[0,.108,.04,r*1.06,r*1.32],[0,.146,0,r*.78,r*.94,uni?c:foot],[0,h*.68,0,r*.92,r*.93,wolf||uni?W:foot],[0,h,0,r*1.13,r*1.34,gr&&i?navy:fur]],0,0,8)
 if(gr&&i||wolf&&k)for(let a=-1;a<=1;a++)leaf(j,ax?'#c2f5ea':'#352e45',x+a*r*.556,.069,l+.118,.044,.135,0,1.925)
 if(uni&&big&&(!last||i))oval(j,W,x,.212,l+.076,.091,.118,.087,.632)
 if(lion&&k)badge(j,red,x+s*.122,h*.536,l,.104,bolt,.23,s*PI/2)
 }
 if(wolf||uni||lion&&!big){
 const x=s*(uni?.296:.331)
 if(lion)oval(1,G,x,top-.074,z+.11,.171,.226,.111,-s*.34)
 else leaf(1,c,x,top-.204,z,.196,.468,-s*.244)
 leaf(1,uni?'#fc92ae':'#ffdedb',x+s*.024,top-.096,z+.086,.088,lion?.182:.264,-s*.244)
 }
 if(ax){
 for(let i=0;i<3;i++){
 let a=.65+i*.777,u=[.329,.548,.61][k]
 const path=[-.108,0,-.17,.33,-.29,.44,-.124,.444,-.307,.652,-.092,.567,-.246,.822,-.06,.706,-.134,.949,.047,.815,.126,1.06,.189,.83,.333,.94,.216,.681,.395,.774,.205,.511,.373,.55,.116,.328,.187,.108]
 badge(1,'#ff71a3',s*.392,y+.137-i*.116,z,u,path,-s*a,s*.356,.104)
 leaf(1,'#ffd7df',s*.392,y+.137-i*.116,z+.056,.034,u*.856,-s*a,-.238,P)
 }
 for(let i=0;i<5;i++)badge(0,[V,C,'#ffc5fc'][i%3],s*.256,b+.119+.035*sin(i*3),.075-.157*i,.086,diamond,.535,s*1.29)
 }
 if(wolf||gr){
 for(let i=gr?2:0;i<3;i++)leaf(1,i===2?W:c,s*.269,y+(i-1)*.149,z+.143,.109,.353,-s*(1.88-i*.47),-.55,W)
 if(gr)badge(1,B,s*.313,y-.088,f-.061,.126,bolt,-s*.439,s*.571)
 if(wolf&&k)for(let i=0;i<2+k;i++){
 const a=i/(1+k),h=.324+.086*k
 tube(0,B,s*(.284+.112*sin(a*PI)),b+.121+.314*a,.514-.19*a,
 [[0,0,0,.102,.093],[s*.061,h*.51,0,.137,.114,C],[s*.122,h,0,.004,.006,W]],-s*.231,-2.26+1.34*a,5)}
 }
 if(gr||uni&&big){
 let j=s===1?4:3,u=b+.146,span=gr?[.41,.942,1.156,1.537][k]:last?1.176:.947
 let n=gr&&!k?3:6
 for(let i=0;i<n;i++){
 let a=.657+i*(last?.213:.17)+(gr&&!k?.849:last?-.452:gr&&big?-.045:gr?.14:0)
 let h=span*(1-.059*i),m=uni?rainbow[i]:i%2?navy:'#435299'
 curl(j,[[s*.273,u,-.164,.13,uni?W:navy],[s*(.357+h*.425*sin(a)),u+h*.482*cos(a),-.223,.155,m],[s*(.42+h*.857*sin(a)),u+h*.949*cos(a),-.312,.118,uni?m:"#217fb9"],[s*(.443+h*sin(a)),u+h*cos(a)+(uni?.06:gr&&last?-.391:-.261),-.458,0,uni?m:C]],6,5)
 }
 for(let i=0;i<(k?2:1);i++)feather(j,s*.334,u,-.049,-s*(.72+i*.267),span*.812,-.065,.151,uni?W:navy,uni?W:last?G:navy,uni?W:last?Y:navy)
 if(gr&&last){
 for(let i=0;i<3;i++)feather(j,s*.281,u-.025,-.06,-s*(.93+.371*i),.49-i*.048,-.276,.109,G,Y,W)
 badge(j,C,s*.911,u+.701,-.108,.244,bolt,-s*.693,0,.154)
 }
 if(gr&&k)badge(j,C,s*.818,u+.264,-.028,.174,bolt,-s*.63,0,.16)
 }
 }
 if(wolf){
 if(k)for(let s of S)leaf(0,B,s*.142,b+.34,.058,.154,big?.529:.393,-s*.287,-1.122,C)
 for(let i=-1;i<=1;i++)leaf(1,c,i*.109,top-.101,z+.117,.092,.265,-i*.392,-.76,'#b4dfff')
 for(let a=-1;a<=1;a++)curl(2,[[0,b,-.559,.155,big?B:c],[.06*a,b+.243,-.926,.194,big?'#8ecaff':c],[.108*a,b+.298+a*.099,-1.19,.192,big?C:W],[.13*a,b+(k?.13:.449)+a*.131,-1.362,.129,big?'#9aeaff':k?C:W],[.159*a,b+(k?-.084:.609)+a*.165,-1.487,0,big?B:W]],13)
 }
 if(ax){
 for(let s of S)for(let i=0;i<4;i++)oval(0,i%2?'#f9bcf9':'#c99cf6',s*.274,b+.039,-.044-.146*i,.037,.054,.065,-s*.353,5)
 if(k){
   // Thin, two-sided fan with a scalloped trailing edge and radiating rays.
   function fin(back){
     const length=back?.94:big?1.53:1.13,span=back?(big?.49:.31):(big?.55:.36)
     function point(u,v){
       const wave=.5+.5*cos(6*PI*v)
       const z=back?.12-u*length:(-.48-u*length*(1+.105*wave-.12*v*v))
       const y=back?b+.115+span*v*Math.pow(sin(PI*u),.62)*(1+.18*sin(u*17)):
         b+.105+.19*sin(PI*u)-.14*u+span*v*(.17+.83*sin(2.15*u))
       return [.045*sin(6*u+v),y,z]
     }
     for(const s of S){
       const verts=[],idx=[],colors=[]
       for(let j=0;j<=24;j++)for(let i=0;i<=16;i++){
         const v=back?j/24:j/12-1,u=i/16,[x,y,z]=point(u,v)
         verts.push(x+s*.012,y,z)
         colors.push(i===16||j===24||!j?'#ecffff':j%4===0?'#b6fff8':i>12?'#bebbf9':j%8<4?'#6ccedb':'#8ce6ee')
         const n=j*17+i
         if(i&&j)idx.push(n-18,n-17,n,n-18,n,n-1)
       }
       const geo=new T.BufferGeometry()
       geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
       geo.setIndex(s===1?idx:idx.reverse());geo.computeVertexNormals()
       const mesh=new T.Mesh(geo);mesh.colors=colors;mesh.ring=1
       A.add(mesh,back?0:2,C)
     }
   }
   fin(true);fin(false)
   curl(2,[[0,b,-.36,.17,c],[0,b+.17,-.87,.109,c],[0,b+.23,-1.21,.016,C]],8)
 }
 if(big)for(const side of S)for(let row=0;row<2;row++)for(let j=0;j<5;j++){
   const m=['#fffbd9','#c6faff','#fae2ff'][(j+row)%3]
   oval(0,m,side*(.286-.085*row),b+.067+.127*row,.086-.15*j-.058*row,.045,.068,.075,-side*.52,5)
 }
 oval(0,'#e3ffe4',0,b-.067,-.167,.264,.167,.548)
 for(let s of S)for(let j=0;j<2;j++)oval((s<0?5:7)+j,c,s*.294,.052,j?.352:-.441,.129,.052,.133)
 if(!k){
 const len=1.04,r=.237
 const rings=Array.from({length:13},(_,a)=>{
 const u=a/12,h=Math.sqrt(Math.max(0,1-(u*2-1)**2))
 return [0,u*len,.089*sin(u*3.92),.013+.068*h,.013+r*h,['#76d7c2','#a1efff','#c7b6ff'][Math.floor(a/5)]]})
 tube(2,c,0,b+.021,-.526,rings,0,-PI/2,8)
 }
 }
 if(gr){
 if(big)badge(0,last?G:C,0,b+.132,.614,last?.209:.154,bolt,0,0,.159)
 curl(1,[[0,y-.063,f-.081,.138,G],[0,y-.066,f+.086,.128,'#ffd353'],[0,y-.12,f+.202,.079,G],[0,y-.265,f+.204,0,'#ab5018']],9,8)
 for(let i=-1;i<=1;i++){
 leaf(1,W,i*.141,top-.122,z,.138,.39,-i*.531,-1.103)
 leaf(0,last?G:W,i*.133,b+.354,.482,.158,.41-Math.abs(i)*.081,PI+i*.304,-.307,W)}
 badge(0,C,0,b+.064,.518,.104,bolt,0,0,.185)
 curl(2,[[0,b,-.658,.082,fur],[0,b-.122,-1,.066,fur],[0,b+.23,-1.303,.067,fur],[0,b+.472,-1.12,.115,navy],[0,b+.306,-1.02,0,C]],14)
 if(last)for(let a of S)leaf(2,navy,0,b+.372,-1.159,.132,.39,a*.452,-1.798,C)
 }
 if(uni){
 const h=.363+.092*k
 tube(1,G,0,top-.044,z+.219,Array.from({length:9},(_,i)=>[0,h*i/8,0,.102-.012*i,.102-.012*i,i%2?Y:G]),0,.295,8)
 for(let i=0;i<6;i++){
 let m=rainbow[i],a=.097*i
 curl(2,[[0,b+.068,-.569,.109,m],[-.117,b+.291-a*.626,-.961,.136,m],[-.246,b+.132-a*.81,-1.21,.119,m],[-.389,b+.073-a,-1.378-.071*k,.099,m],[-.528,b+.223-a,-1.526-.071*k,0,m]],7,6)
 curl(1,[[0,top-.014,z-.036,.12,m],[-.257,top-.073-a*.411,z-.188,.128,m],[-.495-a*.27,y+.114-a*.566,z-.056,.122,m],[-.458-a*.421,y-.201-.127*k+.125*a,z+.119,.113,m],[-.618-a*.364,y-.341-.113*k+.138*a,z+.173,.081,m],[-.751-a*.34,y-.219-.111*k+.23*a,z+.189,.056,m],[-.658-a*.18,y-.164-.117*k+.21*a,z+.196,0,m]],10,5)
 }
 curl(1,[[.156,top-.105,z+.189,.118,G],[-.081,top-.041,z+.27,.139,P],[-.319,top-.137,z+.321,.101,P],[-.474,top-.066,z+.329,0,P]],10)
 if(last){
 oval(2,Y,-.651,b+.065,-1.537,.088,.088,.087)
 badge(1,V,0,top+.156,z+.316,.073,diamond)
 jewel(0,0,b+.162,.634,.216,V)
 for(let i=-1;i<=1;i++)badge(1,G,i*.159,top+.096,z+.255,.219,[-.68,-.76,.68,-.76,.38,.34,0,1,-.38,.34])
 for(let a=0;a<5;a++)oval(2,P,-.576,b+.065+.109*sin(a*1.257),-1.537+.106*cos(a*1.257),.092,.095)
 }
 }
 if(lion){
 if(!k)for(let s of S)oval(0,W,s*.229-.145,.584,.74,.128,.116)
 const n=k?8:7
 for(let i=0;i<n;i++){
 let a=i*2*PI/n,x=.513*sin(a),v=y+.474*cos(a),m=i%3||!k?red:G
 if(!k||i%2===0)oval(1,red,x,v,z+.071,.284,.267,.229)
 spiral(1,m,x,v,z+.289,.193)}
 for(let s of S){
 oval(1,W,s*.213,y+.193,f-.039,.153,.069,.075,-s*.381)
 if(big)feather(1,s*.108,y+.228,f-.015,-s*1.317,.358,.166,.096,V,V,W)
 if(last)spiral(1,G,s*.431,y-.314,f-.019,.173)}
 if(last){
 for(let s of S){
 spiral(1,G,s*.643,y-.317,z+.293,.156)
 oval(0,s<0?M:V,-.274+s*.156,.319,1.059,.068,.071)
 rod(0,G,s*.464,b-.045,-.27,0,-.214,0,.04)
 }
 badge(0,G,-.274,.295,1.094,.074,diamond)
 }
 if(last){
 for(let s of S)spiral(1,G,s*.281,y-.424,f-.023,.164)
 oval(0,B,-.274,.461,1.056,.067,.066,.062)
 }
 if(last)badge(1,G,0,top+.151,z+.412,.301,[-1,.56,-.51,.16,0,1,.51,.16,1,.56,.76,-.49,-.76,-.49])
 if(k)jewel(1,0,top-.064,f-.129,.102,red)
 if(big){
 oval(1,G,0,top+.062,z+.366,.109,.111)
 oval(1,red,0,top+(last?.198:.068),z+.486,last?.122:.081,last?.137:.078)
 for(let s of S){
 oval(0,last?red:"#8537bc",s*.341,b+.159,-.353,.164,.254,.371)
 badge(0,G,s*.481,b+.161,-.32,.154,star,0,s*PI/2)
 leaf(0,red,s*.447,b-.046,-.476,.092,.32,PI,0,G)}
 }
 curl(2,[[0,b,-.586,.103,c],[0,b,-.96,.085,c],[0,b+.228,-1.09,.19,red],[0,b+.271,-.951,0,G]],9)
 if(!last)spiral(2,G,-.116,b+.204,-1.028,.115)
 const ball=A.tube([[0,-.301,0,.101,.101],[0,-.18,0,.264,.264],[0,0,0,.31,.31],[0,.18,0,.264,.264],[0,.301,0,.101,.101]],'y',16)
 ball.position.set(-.274,.301,.762);ball.tintAt=(x,y,z)=>(last?[red,G,red,R,G,red,R,G]:[red,G,M,red,V,G,red,G])[Math.floor((Math.atan2(x+.274,z-.762)+PI)*4/PI)%8];A.add(ball,0,red)
 const flower=Array.from({length:48},(_,i)=>{let a=(i>>1)*PI/12,r=[.46,.91,1,.91][(i>>1)%4];return r*(i%2?sin(a):cos(a))})
 badge(0,G,-.274,.301,1.067,.164,flower)
 oval(0,last?M:R,-.274,.301,1.127,.065,.065,.04)
 for(let s of S)badge(0,s<0?R:G,-.274+s*.068,.189,1.063,.122,[-.33,.97,.33,.97,.45,-1,0,-.66,-.44,-1],s*.395)
 }
 return rig
}

'use strict'
function petPage(){
const cache=new Map(), ink='#392036', ivory='#fff7e9', lemon='#fff081'
let atlas,mat,slots=[]
function paintFace(d,k,closed,slot){
 const g=atlas.image.getContext('2d'),{coat,bib,face,mouth,iris}=d
 g.save();g.translate(slot%8*128,Math.floor(slot/8)*128);g.scale(1.28,1.28)
 g.beginPath();g.rect(0,0,100,100);g.clip()
 const fill=(c,p)=>{g.fillStyle=c;g.fill(new Path2D(p))}
 function oval(c,x,y,a,b,angle=0){g.beginPath();g.ellipse(x,y,a,b,angle,0,2*PI);g.fillStyle=c;g.fill()}
 function line(p,w,c=ink){g.lineWidth=w;g.lineCap='round';g.strokeStyle=c;g.stroke(new Path2D(p))}
 g.fillStyle=coat;g.fillRect(0,0,100,100)
 if(face==='metal'&&!k)fill('#4098df','M24 0 H76 Q50 51 24 0')
 if(d.shape==='fox'&&k){
 const r=k===2?1.32:.84
 for(let s of [-1,1]){
 oval('#ffa728',50+s*7*r,25,2.45*r,5.8*r,s*.78)
 if(k===2)oval('#ffbe39',50+s*15,19,1.91,4,s*.58)}
 oval('#ffae21',50,19,3.3*r,7*r);oval('#ffe47d',49,17,1.28*r,4*r)
 }
 if(d.shape==='otter')for(let s of [-1,1]){
 oval('#ffe6cb',50+s*18,31,5,2.7,s*.27)
 oval('#ffe8cd',50+s*23,69,15,10,-s*.315)}
 if(face==='mask')for(let s of [-1,1])oval('#45383c',50+s*20,51,14,18,s*-.52)
 if(face==='ink')for(let i=0;i<4;i++)oval(k===2?['#ff646b','#ffca44','#96dd48','#42beff'][i]:'#efc0ff',29+i*14,21+3*cos(i*2),5,6)
 if(d.shape==='hedgehog'&&k===2)for(let s of [-1,1])oval('#873924',50+s*18,32,7,2,-s*.57)
 if(d.paint)d.paint({g,k,oval,line,fill})
 if(face==='heart')fill(bib,'M50 44 C28 -1 2 44 9 73 Q14 99 50 100 Q86 99 91 73 C98 44 72 -1 50 44')
 if(face==='cheeks')fill(bib,'M11 81 Q11 63 33 64 Q46 65 50 56 Q54 65 67 64 Q89 63 89 81 Q52 109 11 81')
 if(face==='jaw')fill(bib,'M11 70 Q50 55 89 70 Q90 96 50 98 Q11 98 11 70')
 if(face==='muzzle')oval(bib,50,68,18,21)
 if(face==='gloss'){
 
 
 g.clearRect(0,0,100,100)
 oval(ivory,33,20,9,4,-.51);oval(ivory,21,30,2,2)
 }
 if(d.mark?.[k]==='moon'){oval(lemon,50,21,7.5,10);oval(coat,53,18,6.6,8)}
 for(let s of [-1,1]){
 const [dx,a,b]=d.eyes,x=50+s*dx,y=face==='heart'?54:50
 if(d.patch==='stripe'||mouth==='dog'&&!d.layout||mouth==='bear')oval(mouth==='bear'?bib:d.accent||'#ec7735',x-s*2,32,4,2.5,s*.39)
 if(mouth==='cat')oval(ivory,50+s*24,23,4.6,2.6,-s*.4)
 oval(face==='gloss'?'#ff9fc9':mouth==='bear'?'#ee9775':'#ff9990',50+s*28,y+12,6,3.7)
 if(closed){line('M'+(x-6)+' '+y+' q6 7 12 0',3.1);continue}
 if(mouth==='cat'||mouth==='roar')oval(ivory,x,y,a+2,b+1.4)
 oval(face==="metal"?"#0859b9":face==='gloss'||d.wing==='fin'?'#19255a':ink,x,y,a,b)
 if(face==='mask'){oval(iris,x,y,a*.963,b*.954);oval(ink,x,y-1,a*.631,b*.643)}
 else oval(iris,x,y+b*.49,a*.74,b*.43)
 oval('white',x-1.9,y-b*.42,a*.32,b*.28);oval('#fff4ca',x+2.6,y+b*.57,1.1,1.35)
 }
 if(mouth==='roar'){oval('#459573',47,56,1.1,1.4);oval('#459573',53,56,1.1,1.4)}
 if(['cat','dog','bear'].includes(mouth)){
 let w=mouth==='cat'?3:5
 oval(mouth==='cat'?'#9b4245':'#542d27',50,56,w,w*.66);oval('#ffc6ad',49,55,1.35,.75)
 line('M40 61 Q46 66 50 60 Q54 66 60 61',1.6)
 }
 if(mouth==='beak'){
 fill('#ba5218','M40 63 Q50 47 60 63 Q50 79 40 63')
 fill('#ffb31e','M41 62 Q50 49 59 62 Q50 65 41 62')
 }
 if(!closed){
 fill(ink,'M42 62 Q50 66 58 62 C57 81 43 81 42 62')
 oval('#ff7f86',50,72,5.1,3.7)
 }else if(!['cat','dog','bear','beak'].includes(mouth))line('M46 65 q4 4 8 0',2)
 g.restore()
}
function init(){
 const c=document.createElement('canvas');c.width=c.height=1024
 atlas=new T.CanvasTexture(c);atlas.colorSpace=T.SRGBColorSpace
 atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter
 mat=new T.ShaderMaterial({uniforms:{skyTint:{value:new T.Vector3(1,1,1)},limits:{value:null},fade:{value:1},tone:{value:0},skin:{value:atlas},bones:{value:null},blink:{value:0}},
 vertexShader:`
 attribute vec3 tint;
 attribute float joint;
 uniform vec4 limits;
 uniform mat4 bones[10];
 uniform float blink;
 varying float light; varying vec3 shade;
 varying vec2 tex;
 varying float dist;
 void main(){
 mat4 m=bones[int(joint)];
 vec3 n=normalize(mat3(modelMatrix)*mat3(m)*normal);
 float sun=max(0.,dot(n,normalize(vec3(-6.,10.,5.))));
 light=.674+.66*sun+.17*n.y;shade=tint*(vec3(.68,.626,.651)+vec3(.66,.62,.57)*sun+.17*n.y);
 tex=uv+vec2(blink*.125,0.);
 vec4 world=modelMatrix*m*vec4(position,1.);
 vec2 inset=clamp(world.xz,limits.xy+.14,limits.zw-.14);
 world.xz=inset+.15*(world.xz-inset);
 vec4 p=viewMatrix*world;
 dist=-p.z;
 gl_Position=projectionMatrix*p;
 }`,fragmentShader:`uniform vec3 skyTint;

 uniform float fade; uniform float tone; uniform sampler2D skin;
 varying float light; varying vec3 shade;
 varying vec2 tex;
 varying float dist;
 void main(){
 if(fade<1.&&fract(dot(floor(gl_FragCoord.xy),vec2(.754877,.56984)))>fade)discard;
 vec3 c=shade;
 if(tex.x>=0.){vec4 t=texture2D(skin,tex);c=mix(c,t.rgb*light,t.a);}
 // Apply the platform hue, saturation and brightness in display space.
 if(tone>0.5){
   c=sqrt(max(vec3(0.),c));
   if(tone>3.5)c=mix(c,mat3(.393,.349,.272,.769,.686,.534,.189,.168,.131)*c,.6);
   float angle=radians(tone<1.5?-28.:tone<2.5?80.:tone<3.5?205.:-12.);
   float sat=tone<1.5?1.25:tone<2.5?1.05:tone<3.5?.95:2.2;
   vec3 lum=vec3(dot(c,vec3(.213,.715,.072)));
   vec3 spin=mat3(-.213,.143,-.787,-.715,.140,.715,.928,-.283,.072)*c;
   c=max(vec3(0.),lum+sat*(cos(angle)*(c-lum)+sin(angle)*spin));
   c*=tone<2.5?1.:tone<3.5?.96:1.08;
   c*=c;
 }
 gl_FragColor=vec4(mix(c,vec3(.66,.93,1.),smoothstep(18.,42.,dist)),1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb*=skyTint;
 }`})
}
function build(d,k){
 if(d.coats)d={...d,coat:d.coats[k]}
 const slot=slots.indexOf(false)<0?slots.length:slots.indexOf(false)
 if(slot>=32)throw Error('Face atlas full')
 slots[slot]=true
 for(let j=0;j<2;j++)paintFace(d,k,j,slot*2+j)
 atlas.needsUpdate=true
 const pos=[],nor=[],tint=[],uv=[],indices=[],joint=[]
 const group=new T.Group(),dummy=new T.MeshBasicMaterial()
 function rainbow(y,x){
 if(k===2){
 const colors=['#af70ff','#50ddff','#ff98dc','#ffeb65','#4aeaff','#aa83ff','#ff88d3']
 const t=Math.max(0,Math.min(5.99,(y+.15*sin(4*x+4*y))*4.6)),i=Math.floor(t)
 return new T.Color(colors[i]).lerp(new T.Color(colors[i+1]),t-i).toArray()
 }
 
 const palette=k===2?['#5cefff','#7dfaff','#ffe578','#f4a7ff']:k?['#a0ecff','#bba6ff','#e398ff']:['#8cffff','#49caff','#3bb3ff']
 let t=Math.max(0,Math.min(.999,(y-.362*k)/(1.14-.167*k)))*(palette.length-1),i=Math.floor(t)
 return new T.Color(palette[i]).lerp(new T.Color(palette[i+1]),t-i).toArray()
 }
 const api={
 box:(c,x,y,z,w,h,b,r,n=3)=>box(group,dummy,x,y,z,w,h,b,r,n),
 tube:(points,axis='y',n=8)=>sweep(group,dummy,points,axis,n),
 plate:(path,r,b)=>{let shape=new T.Shape()
 for(let i=0;i<path.length;i+=2)shape[i?'lineTo':'moveTo'](path[i]*r,path[i+1]*r)
 let geo=new T.ExtrudeGeometry(shape,{depth:b,bevelEnabled:false})
 geo.translate(0,0,-b/2);return new T.Mesh(geo,dummy)},
 add(o,id,color,rx=0,ry=0,rz=0,mirror=1){
 o.rotation.set(rx,ry,rz);o.scale.x=mirror;o.updateMatrix()
 const geo=o.geometry.applyMatrix4(o.matrix),a=geo.attributes,off=pos.length/3
 const c=new T.Color(color==='face'?d.coat:color)
 for(let i=0;i<a.position.count;i++){
 pos.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i))
 nor.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));joint.push(id)
 const u=a.uv?.getX(i)*2
 if(color==='face'&&u<=1.001){
 uv.push(((slot*2)%8+.01+u*.98)/8,1-(Math.floor(slot/4)+.99-a.uv.getY(i)*.98)/8)
 tint.push(...(d.shape==="jelly"?rainbow(a.position.getY(i),a.position.getX(i)): [1,1,1]))
 }else{
 uv.push(-1,-1)
 if(o.tintAt)c.set(o.tintAt(a.position.getX(i),a.position.getY(i),a.position.getZ(i)))
 else if(o.colors)c.set(o.colors[Math.floor(i/o.ring)])
 if((color==="face"||o.rainbow)&&d.shape==="jelly")tint.push(...rainbow(a.position.getY(i),a.position.getX(i)));else tint.push(c.r,c.g,c.b)
 }}
 const idx=geo.index?.array
 for(let i=0;i<(idx?.length||a.position.count);i+=3)
 for(const j of mirror<0?[0,2,1]:[0,1,2])indices.push(off+(idx?idx[i+j]:i+j))
 geo.dispose();parts++
 }}
 let parts=0
 const rig=assemble(d,k,api)
 dummy.dispose()
 const geo=new T.BufferGeometry()
 for(const [key,array,n] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['joint',joint,1],['tint',tint,3]])geo.setAttribute(key,new T.Float32BufferAttribute(array,n))
 geo.setIndex(indices)
 const height=Math.max(...pos.filter((v,i)=>i%3===1))
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,height*.5,0),2.6)
 return {parts,triangles:indices.length/3,height,rig,geo,slot,refs:0}
}
function create(id,k,color=0){
 const d=species[id],key=id+'-'+k
 if(!mat)init()
 if(!cache.has(key))cache.set(key,build(d,k))
 const item=cache.get(key),{rig,geo,parts,triangles,height}=item
 item.refs++
 const root=new T.Mesh(geo,mat),bones=Array.from({length:10},()=>new T.Matrix4())
 const size=(d.heights||[.9,1.25,1.635])[k]
 root.scale.setScalar(size/height)
 // Raycast the posed mesh only on a tap. The vertex shader does this during rendering.
 root.getVertexPosition=(i,out)=>out.fromBufferAttribute(geo.attributes.position,i)
   .applyMatrix4(bones[geo.attributes.joint.getX(i)])
 let blink=0,far=false,disposed=false
 const pet={root,parts,triangles,size,pose,dispose,limits:new T.Vector4(-200,-200,200,200),fade:1}
 root.onBeforeRender=()=>{terrain.lighting.actor(root.position,mat.uniforms.skyTint.value);mat.uniforms.limits.value=pet.limits;mat.uniforms.fade.value=pet.fade;mat.uniforms.tone.value=color;mat.uniforms.bones.value=bones;mat.uniforms.blink.value=blink;mat.uniformsNeedUpdate=true}
 function pose(mode,t,distance=0){
 if(distance>=18){if(far)return;far=true;mode='idle';t=0}else far=false
 const walk=mode==='walk',sleep=mode==='sleep',joy=mode==='happy',beat=d.shape==="robot"?Math.round(t*14)*.5:t*7,b=sin(beat),a=sin(2.6*t)
 blink=+(sleep||(!far&&t%3.73>3.58))
 const {y,z,wy,wz}=rig,jelly=d.shape==='jelly',bird=d.shape==='bird',sway=d.wing==='fin'
 let sy=sleep?(jelly?.5:bird||rig.swim?.48:.53)+.012*a:joy?1+.038*b:1+.018*a
 if(jelly&&walk)sy=1+.085*b
 const sx=jelly?1/Math.sqrt(sy):1
 bones[0].makeScale(sx,sy,sx)
 if(jelly&&walk){bones[0].elements[13]=.115*Math.max(0,b)}
 if(walk&&bird)bones[0].elements[12]=b*(sway?.105:.045)
 function pivot(i,parent,x,y,z,rx,ry,rz){
 const m=bones[i];m.makeRotationFromEuler(euler.set(rx,ry,rz))
 const v=m.elements
 v[12]=x-v[0]*x-v[4]*y-v[8]*z;v[13]=y-v[1]*x-v[5]*y-v[9]*z;v[14]=z-v[2]*x-v[6]*y-v[10]*z
 m.premultiply(parent)
 }
 if(rig.swim){
 const wave=walk?b:a
 bones[0].elements[13]=sleep?.008*a:.042*wave
 pivot(1,bones[0],0,y,z,rig.pitch+(walk?.061*b:joy?-.128:0),0,.038*wave)
 pivot(2,bones[0],0,y,-.48,walk?.209*b:.084*a,0,0)
 for(let i=0;i<2;i++)pivot(3+i,bones[0],i?.4:-.4,wy,wz,0,0,(i?1:-1)*(sleep?-.042:joy?.47:walk?.21*b:.067*a))
 return
 }
 if(jelly)bones[1].copy(bones[0]);else pivot(1,bones[0],0,y,z,sleep?(jelly?0:.19):joy?-.18:walk?.06*b:.02*a,0,sleep?-.12:joy?.19*b:walk&&sway?-.16*b:d.shape==="mushroom"?(walk?.146*b:.056*a):0)
 pivot(2,bones[0],0,.5,-.45,0,sleep?-.5:(joy?.54:walk?.35:.13)*b,0)
 for(let j=0;j<2;j++){
 let s=j*2-1
 pivot(3+j,bones[0],s*.36,wy,wz,0,d.wing==='bat'?s*(sleep?1.28:.15+.18*b):0,s*(sleep?(sway?-.105:-.33):joy?(rig.fan?.14:d.wing==="bat"?.26:bird&&d.wing==="feather"?.23:.76)+(rig.fan?.116:.24)*b:walk?(sway?.202:bird?.58:.26)*b:.07*a))
 for(let f=0;f<2;f++){
 const step=s*(f?1:-1),lift=walk?Math.max(0,step*cos(beat)):0
 bones[5+j*2+f].makeScale(1,sleep?.36:1,1).setPosition(0,.125*lift,walk?-.128*step*b:0)
 }}
 if(d.shape==="octopus")for(let i=0;i<4;i++){
 let wave=sin(beat+i*PI/2)
 bones[5+i].makeScale(1,sy,1).setPosition(.049*wave,walk?.099*Math.max(0,wave):0,.048*cos(beat+i*PI/2))
 }
 }
 const euler=new T.Euler()
 pose('idle',0)
 function dispose(){
 if(disposed)return;disposed=true;root.removeFromParent()
 if(!--item.refs){slots[item.slot]=false;geo.dispose();cache.delete(key)}
 if(!cache.size){mat.dispose();atlas.dispose();mat=atlas=null;slots=[]}
 }
 return pet
}
return {create,cache}
}
const E3=(()=>{
 const pages=[]
 return {create(id,k,color=0){
 if(!Object.prototype.hasOwnProperty.call(species,id)||!Number.isInteger(k)||k<0||k>=species[id].forms.length)throw RangeError(id+' / '+k)
 let page=pages.find(p=>p.cache.has(id+'-'+k))||pages.find(p=>p.cache.size<32)
 if(!page){page=petPage();pages.push(page)}
 return page.create(id,k,color)
 }}
})()

export {E3}
