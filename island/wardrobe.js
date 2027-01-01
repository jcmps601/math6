'use strict'
const outfitSlots=IslandStyles.slots
const outfitNames=['脫下','雙芽盆栽','玉兔耳機','日出王冠','深海蛙鏡','莓果星鏡','晴空飛翼','夕陽蝶翼','小小火箭','檸檬雨衣','海灣水手','冰棒隊長','星光魔杖','虎斑貓耳','鯊魚鰭','荷包蛋','法師尖帽','消防帽','棒球帽','聖誕帽','鹿角樹','杯麵頭','圓框眼鏡','海盜眼罩','八字鬍','閃電面紋','貓掌背包','恐龍背刺','潛水氣瓶','彩虹披風','太空衛星','黃蜂條紋','西瓜背心','企鵝禮服','太空裝','籃球球衣','森林吊帶','蘿蔔棒','網球拍','海王三叉戟','小紅傘']
for(const row of IslandStyles.themes)outfitNames.push(...row.slice(1))
outfitNames.push(...IslandStyles.names)
const fabric=[null,0xf44352,0xff8a27,0xffce38,0x7ebc35,0x15b793,0x37ceee,0x3475e0,0x8352d8,0xf665ad,0x915634,0xfffaf0,0x273450]
const skinTones=[null,0xffe6d1,0xfbc999,0xdf9b6c,0xb9724c,0x854d36]
function cleanOutfit(items){
  return outfitSlots.map((ids,i)=>Array.isArray(items)&&ids.includes(items[i])?items[i]:0)
}
// Bake painted boxes into one vertex-coloured mesh per occupied slot.
const outfitCube=new T.BoxGeometry().toNonIndexed()
// One baked mesh per slot. Bright inlays use unlit vertex colours.
const battleColors=[
  [0x15192a,0x444e67,0xff204a],[0xf2f7ff,0x435474,0x27baff],
  [0x294739,0x996337,0x52ff95],[0x324453,0xd78138,0x65faff],
  [0x221d33,0xd29b43,0xff3640],[0xfff6df,0xc48a2c,0x4acfff],
  [0x211938,0x7944a9,0xfa5284],[0x2245a3,0xe6efff,0x26ffef]
]
function battlePiece(a,n,box){
  const k=Math.floor(n/7),slot=n%7,[m,b,l]=battleColors[k],dark=0x0c1221
  const {head,body,rightHand,leftFoot}=a.joints
  const p=[head,head,body,body,k===7||k===3?rightHand:a.joints.leftHand,leftFoot.leg,leftFoot][slot]
  const part=(...args)=>box(p,...args)
  const sides=fn=>{for(const s of [-1,1])fn(s)}
  const pair=(c,x,y,z,w,h,d,r=0)=>sides(s=>part(c,x*s,y,z,w,h,d,s*r))
  if(slot===0){
    // Wrap the hood on five sides, leaving a window for interchangeable masks.
    part(m,0,-.392,0,1.083,.149,.987)
    part(m,0,.03,-.28,1.12,.9,.48)
    part(m,0,.405,0,1.09,.19,1.01)
    pair(m,.49,.015,.16,.15,.79,.71)
    part(b,0,.305,.501,1.04,.085,.09)
    if(k!==2&&k!==6){
      pair(b,.561,.03,-.07,.095,.33,.34)
      pair(l,.613,.03,-.06,.022,.17,.16)
    }
    if(k===0){
      pair(b,.32,.46,-.04,.14,.16,.8)
      pair(m,.54,.38,-.27,.14,.43,.24,-.29)
      pair(l,.26,.13,-.533,.36,.052,.03,.18)
    }else if(k===1){
      part(b,0,.5,-.01,.24,.08,.93)
      pair(m,.565,.2,-.32,.155,.55,.2,-.44)
      part(l,0,.12,-.53,.1,.53,.04)
    }else if(k===2){
      part(m,0,.54,-.04,.82,.17,.93)
      part(m,0,.66,-.19,.49,.13,.61);part(m,0,.73,-.31,.26,.13,.34);part(b,0,.45,-.51,.14,.6,.12);part(l,0,.21,-.58,.135,.135,.04,.785)
      pair(b,.51,.04,.518,.084,.71,.06)
      part(b,0,.43,.51,1.13,.12,.09)
    }else if(k===3){
      part(b,0,.47,-.03,.61,.16,.88)
      part(dark,.54,.49,0,.065,.71,.07)
      part(l,.54,.83,0,.13,.13,.13)
      pair(b,.27,-.295,.475,.35,.15,.15)
    }else if(k===4||k===5){
      part(m,0,.53,-.015,.76,.18,.74)
      part(b,0,.32,.58,.19,.19,.12,.785)
      for(let j=0;j<3;j++)pair(j===1?b:m,.56+j*.035,.07-j*.19,-.14,.18,.183,.73)
      if(k===4){
        pair(b,.31,.46,.56,.55,.14,.12,.44)
        pair(b,.57,.72,.56,.12,.47,.12,-.26)
        pair(b,.61,.975,.56,.074,.16,.09,.25)
      }else for(let j=0;j<3;j++)pair(b,.34+j*.12,.61-j*.055,.56-j*.07,.105,.68,.11,-.56-j*.19)
      part(l,0,.32,.649,.09,.09,.025,.785)
    }else if(k===6){
      part(b,0,.23,0,1.16,.19,1.09)
      part(dark,0,.23,.557,.46,.16,.04)
      part(l,0,.23,.59,.11,.11,.04,.78)
      pair(b,.2,.3,-.65,.38,.14,.17,.5)
    }else{
      pair(b,.5,.38,.15,.13,.67,.23,-.35)
      pair(m,.56,-.12,.15,.19,.34,.51)
      part(b,0,.48,0,.29,.18,.97)
      part(l,0,.33,.552,.13,.19,.06)
    }
  }else if(slot===1){
    if(k!==2&&k!==6){
      part(m,0,-.035,.5,.93,.63,.094)
      part(dark,0,.064,.562,.93,.215,.045)
      if(k===3)part(dark,0,-.088,.586,.19,.4,.061)
      if(k===0||k===1||k===3)part(l,0,k===1?-.021:.064,.595,.86,k===1?.035:.069,.029)
      else pair(l,.219,.062,.599,.348,.072,.03,.17)
      pair(b,.266,-.211,.56,.26,.076,.069,.25)
      part(dark,0,-.207,.574,.185,.2,.065)
      if(k===4||k===5)pair(b,.14,-.12,.622,.055,.17,.06,.35)
    }else{
      part(m,0,-.196,.498,.94,.321,.096)
      part(b,0,-.304,.557,.9,.086,.044)
      part(l,-.31,-.19,.55,.066,.066,.03,.785)
    }
  }else if(slot===2){
    if(k<=2){
      part(b,0,-.04,.066,.72,.1,.177)
      for(let i=0;i<3;i++)part(m,0,-.134-i*.245,0,.78+i*.105,.25,.086)
      pair(b,.315,-.37,-.049,.054,.67,.03,k===1?.09:.0)
      if(k===0){pair(l,.136,-.26,-.07,.32,.051,.042,.59);part(b,0,-.47,-.06,.065,.31,.03)}
      if(k===1){pair(l,.124,-.39,-.065,.065,.36,.042,.72);part(b,0,-.69,-.06,.98,.06,.04)}
      if(k===2){part(b,0,-.27,-.075,.245,.245,.045,.785);part(l,0,-.27,-.108,.13,.13,.027,.785)}
    }else if(k===3){
      part(b,0,.24,-.38,1.18,.17,.29)
      pair(dark,.306,.02,-.56,.382,.74,.38)
      pair(b,.306,.04,-.57,.406,.48,.402)
      pair(m,.306,.314,-.56,.332,.19,.348)
      pair(l,.306,.04,-.784,.089,.32,.038)
      pair(dark,.306,-.341,-.57,.29,.159,.302)
      pair(l,.306,-.426,-.57,.206,.064,.216)
    }else if(k===4||k===5){
      const x=k===5?.59:0
      part(dark,x/2,.04,-.461,x+.13,.15,.46)
      part(b,x,.73,-.67,.049,1.79,.052)
      part(m,x,1,-.72,k===4?.39:.281,1.15,.062)
      part(b,x,1.566,-.74,.435,.064,.085)
      for(let j=0;j<3;j++)part(j===1?l:b,x,1.24-j*.22,-.756,.16,.16,.04,.785)
    }else if(k===6){
      part(b,0,.09,-.48,.34,.19,.47)
      pair(dark,0,.13,-.69,.094,1.46,.085,-.87)
      pair(b,.53,.54,-.69,.115,.34,.12,-.87)
      pair(l,.424,.448,-.69,.27,.056,.14,.7)
    }else{
      part(dark,0,.04,-.5,.74,.48,.52)
      for(let i=0;i<3;i++)pair(i===1?b:m,.73-i*.04,.42-i*.265,-.73-i*.032,.21,1.16-i*.21,.16,-.83)
      pair(l,.8,.42,-.828,.065,.85,.045,-.83)
    }
  }else if(slot===3){
    part(m,0,.074,0,.713,.61,.57)
    part(b,0,-.11,0,.75,.105,.604)
    part(dark,0,-.107,.32,.21,.13,.05)
    part(l,0,-.107,.35,.108,.054,.017)
    if(k===2||k===6)pair(b,.127,.14,.298,.11,.39,.042,.52)
    else{
      pair(b,.163,.19,.301,.316,.134,.069,.24)
      part(dark,0,.124,.36,.21,.21,.08,.785)
      part(l,0,.124,.412,.137,.137,.033,.785)
      if(!k)for(let j=0;j<3;j++)part(l,-.26+j*.054,.05,.34,.03,.042,.04)
    }
    if(k===6)part(b,0,.298,.019,.92,.145,.72)
    else if(k===4||k===5)for(let j=0;j<3;j++){
      pair(m,.51+j*.039,.267-j*.12,0,.31,.107,.61,-.11)
      pair(b,.51+j*.039,.241-j*.12,.31,.302,.034,.026,-.11)
    }else if(k!==2){
      pair(m,.5,.22,0,k===7?.47:.33,.237,.49)
      pair(b,.52,.29,0,k===7?.47:.33,.11,.52)
      pair(l,.56,.213,.255,.146,.038,.033)
    }
  }else if(slot===4){
    // The grip origin is the centre of the palm, the blade projects outboard.
    part(dark,.07,0,0,.34,.085,.089)
    part(b,.212,0,0,.069,.19,.17)
    if(k===7){
      part(m,.31,0,.21,.13,.83,.67)
      part(b,.39,0,.21,.055,.64,.54)
      part(l,.44,0,.21,.05,.42,.33)
    }else if(k===3||k===6){
      part(m,.26,0,0,.145,.28,.25)
      if(k===6)for(let i=0;i<4;i++)part(b,.26,0,.14,.082,.54,.061,i*.785)
      part(l,.26,0,.19,.12,.12,.06,.785)
    }else{
      part(b,.235,0,.09,.106,.12,.27)
      part(k<3?l:0xe8efff,.235,0,.72,.104,.105,1.09)
      part(k<3?0xfffaff:l,.235,.001,.72,.112,.042,1.04)
      if(k>=4)part(b,.235,0,.19,.32,.07,.09)
    }
  }else if(slot===5){
    part(m,0,0,0,.28,.344,.32)
    part(b,0,-.02,.171,.21,.123,.041)
  }else{
    part(m,0,.118,.043,.32,.218,.45)
    part(dark,0,.032,.043,.332,.064,.46)
    part(b,0,.154,.212,.319,.106,.135)
    part(l,0,.094,-.19,.16,.04,.029)
  }
}
function accessory(a,i,dye,hatOn){
  const {body:B,head:H,crown:C,rightHand:R}=a.joints
  const gold=0xffb317,cream=0xfff7e0,ink=0x203054,red=0xff3449,ice=0x40e6ec,pink=0xff5693
  let parent
  const xyz=[],rgb=[]
  function box(p,c,x,y,z,w,h,d,r=0){
    parent=p
    const color=new T.Color(c),v=new T.Vector3(),pos=outfitCube.attributes.position
    for(let j=0;j<pos.count;j++){
      v.fromBufferAttribute(pos,j)
      xyz.push(x+v.x*w*Math.cos(r)-v.y*h*Math.sin(r),y+v.x*w*Math.sin(r)+v.y*h*Math.cos(r),z+v.z*d)
      rgb.push(color.r,color.g,color.b)
    }
  }
  function star(p,x,y,z,k,c){for(let j=0;j<3;j++)box(p,c,x,y,z,.54*k,.19*k,.1*k,j*Math.PI/3);box(p,0xffed88,x,y,z+.055*k,.2*k,.2*k,.04*k,.78)}
  if(i===0){box(C,0xb64e2f,0,.08,0,.46,.2,.44);box(C,0xf47b42,0,.19,0,.56,.09,.52);box(C,0x28834a,0,.32,0,.07,.24,.07)}
  if(i===2){box(C,gold,0,.065,0,.85,.15,.66);box(C,gold,0,.27,0,.21,.38,.54);box(C,red,0,.2,.344,.18,.18,.1,.785)}
  if(i===3)box(H,ink,0,.05,.51,.3,.08,.08)
  if(i===4)box(H,0x861254,0,.03,.52,.2,.045,.08)
  if(i>=5&&i<=7)box(B,ink,0,.16,-.41,.45,.32,.38)
  if(i===7)box(B,ink,0,.16,-.66,1.2,.16,.16)
  if(i===5)box(B,0x18cdeb,0,.27,-.61,.38,.38,.2,.785)
  if(i===6)box(B,0x6b266a,0,.245,-.61,1.25,.16,.14)
  if(i===6)box(B,ink,0,.27,-.61,.17,.75,.16)
  for(let l of [-1,1]){
  if(i===0)box(C,l===1?0x76da32:0x21ad55,l*.21,.43+l*.04,0,.47,.19,.22,l*.52)
  if(i===1){box(H,cream,l*.27,.70,0,.23,.64,.21,-l*.21);box(H,pink,l*.28,.73,.11,.12,.41,.035,-l*.21);box(H,ice,l*.53,0,0,.21,.44,.41);box(H,cream,l*.63,0,0,.08,.25,.23)}
  if(i===2){box(C,gold,l*.33,.2,0,.19,.28,.58);box(C,0xffe25b,l*.33,.37,0,.19,.1,.58)}
  if(i===3){box(H,ink,l*.23,.05,.52,.43,.32,.11);box(H,0x118dc6,l*.23,.05,.585,.34,.23,.04);box(H,ice,l*.23-.045,.09,.612,.16,.06,.025,.6)}
  if(i===4)star(H,l*.245,.04,.56,.84,pink)
  if(i===5)for(let j=0;j<3;j++){box(B,cream,l*(.53+j*.09),.08+j*.19,-.58,.64+j*.18,.2,.14,l*.43);box(B,gold,l*(.8+j*.18),.22+j*.23,-.58,.16,.2,.15,l*.43)}
  if(i===6)for(let j of [-1,1]){let x=l*(j===1?.81:.65),y=.28+j*.34;box(B,0x6b266a,x,y,-.61,.72,j===1?.86:.57,.16,l*-.48);box(B,j===1?0xff6733:gold,x,y,-.61,.56,j===1?.69:.42,.19,-l*.48);box(B,cream,x+l*.13,y+.06,-.61,.16,.16,.22)}
  if(i===7){let x=l*.62;for(let [y,w,h,c] of [[.32,.39,.79,cream],[.8,.31,.18,red],[.945,.18,.12,red],[-.11,.33,.13,ink],[-.25,.2,.19,gold],[.35,.41,.15,0x198ddd]])box(B,c,x,y,-.71,w,h,w)}
  if(i===8){box(B,gold,l*.31,.08,0,.11,.31,.55);box(B,0xff7d09,0,l*.094,.33,.083,.08,.06)}
  if(i===9){box(B,cream,l*.31,.08,0,.11,.31,.55);box(B,0x2359c5,l*.17,.19,.327,.37,.12,.04,l*.51)}
  }
  if(i===8){box(B,0xffcf02,0,.03,0,.73,.56,.62);box(B,0xffae00,0,-.22,0,.88,.13,.65);box(B,gold,0,.28,0,.83,.13,.69)}
  if(i===9){box(B,cream,0,.04,0,.72,.55,.59);box(B,0x2359c5,0,-.18,0,.75,.11,.61);box(B,red,0,.02,.36,.15,.22,.07,.45);box(B,red,0,.12,.37,.14,.14,.08,.78)}
  if(i===10||i===11){box(R,i===10?0xc17a42:gold,.14,-.26,.09,.08,.85,.09,-.9)
  let x=.50,y=.025;if(i===10){box(R,ice,x,y,.09,.35,.54,.19,-.9);box(R,pink,x+.15,y+.12,.09,.36,.22,.2,-.9);box(R,cream,x+.06,y+.13,.20,.08,.09,.04,-.9)}else star(R,x+.04,y+.04,.09,1.3,gold)}

  // All pieces of each accessory share a single joint and draw call.
  const id=i+1,green=0x49bd58,blue=0x1567b3,plum=0x642b9c,orange=0xff7c19,white=0xffffff
  const hat=(...v)=>box(C,...v),face=(...v)=>box(H,...v)
  const shell=(...v)=>box(B,...v),tool=(...v)=>box(R,...v)
  const pair=fn=>{fn(-1);fn(1)}
  switch(id){
    case 13:
      pair(s=>{hat(ink,s*.33,.107,0,.35,.35,.24,.785);hat(pink,s*.33,.1,.13,.17,.18,.03,.785)})
      break
    case 14:
      hat(blue,0,.03,0,.76,.11,.72)
      for(let j=0;j<4;j++)hat(0x4298db,0,.13+j*.105,-j*.065,.17,.13,.59-.12*j)
      break
    case 15:
      hat(white,0,.035,0,1,.095,.58);hat(white,0,.035,0,.72,.1,.84)
      hat(gold,0,.17,0,.43,.2,.4);hat(0xffe568,0,.29,0,.29,.06,.28)
      break
    case 16:
      hat(plum,0,0,0,1.29,.1,1.1)
      for(let j=0;j<5;j++)hat(j===0?gold:plum,.012*j*j,.105+j*.105,0,.74-.12*j,.12,.74-.12*j)
      hat(gold,.29,.595,0,.15,.15,.15,.78)
      break
    case 17:
      hat(red,0,0,0,1.2,.11,1);hat(red,0,.16,0,.94,.27,.77)
      hat(gold,0,.29,0,.12,.14,.84);hat(gold,0,.16,.42,.25,.25,.09,.785)
      break
    case 18:
      hat(blue,0,.08,0,.97,.21,.81);hat(ice,0,-.005,.44,.96,.08,.49)
      hat(white,0,.13,.405,.14,.14,.04,.78);hat(ice,0,.21,0,.14,.08,.14)
      break
    case 19:
      hat(white,0,.025,0,1.06,.17,.91);hat(red,0,.2,0,.82,.22,.69)
      hat(red,.13,.37,0,.6,.19,.52,-.28);hat(white,.48,.32,0,.24,.24,.25)
      break
    case 20:
      pair(s=>{hat(0x965444,.26*s,.21,0,.11,.55,.14,-s*.38);hat(0x965444,.45*s,.29,0,.34,.105,.13,s*.31)
        hat(0x965444,.57*s,.41,0,.10,.22,.13);hat(gold,.59*s,.55,0,.12,.12,.14,.7)})
      break
    case 21:
      hat(red,0,.12,0,.69,.29,.59);hat(cream,0,.26,0,.78,.08,.69)
      hat(gold,0,.33,0,.63,.1,.55);hat(cream,0,.1,.3,.42,.105,.04)
      pair(s=>hat(ink,.13+s*.09,.46,0,.044,.4,.05,-.33+s*.15))
      break
    case 22:
      face(ink,0,.03,.53,.18,.045,.04)
      pair(s=>{for(let j=0;j<8;j++){
        const t=j*Math.PI/4
        face(ink,s*.20+.16*Math.sin(t),.023+.16*Math.cos(t),.53,.15,.045,.044,-t)
      }})
      break
    case 23:
      face(ink,0,.15,.525,.83,.06,.04,-.48);face(ink,.19,.02,.55,.28,.245,.06,.12)
      face(cream,.19,.02,.59,.10,.10,.025,.785)
      break
    case 24:
      pair(s=>{face(0x452935,s*.147,-.133,.531,.31,.086,.071,s*.18);face(0x452935,s*.327,-.088,.53,.12,.09,.07,s*.85)})
      break
    case 25:
      pair(s=>{face(gold,s*.36,.095,.5,.075,.18,.052,-.52);face(orange,s*.36,.015,.51,.12,.055,.05)
        face(gold,s*.36,-.05,.51,.064,.16,.051,-.5)})
      break
    case 26:
      shell(0x974283,0,.01,-.43,.78,.73,.37)
      shell(pink,0,-.055,-.64,.36,.25,.08)
      for(let j=-1;j<=1;j++)shell(cream,j*.19,.16-Math.abs(j)*.05,-.64,.13,.14,.07)
      pair(s=>shell(pink,.27*s,.38,-.48,.2,.2,.22,.785))
      break
    case 27:
      shell(green,0,.1,-.43,.5,.82,.36)
      for(let j=0;j<3;j++)shell(orange,0,.42-.31*j,-.69,.23,.28,.28,.785)
      break
    case 28:
      shell(ink,0,.12,-.38,.89,.46,.28)
      pair(s=>{shell(gold,s*.25,.14,-.58,.36,.89,.36);shell(ink,s*.25,.19,-.58,.38,.15,.38)
        shell(ice,s*.25,.65,-.59,.14,.16,.15)})
      break
    case 29:
      shell(ink,0,.28,-.4,.87,.12,.33)
      ;[red,orange,gold,green,ice,plum].forEach((c,j)=>shell(c,0,.18-j*.11,-.52-j*.046,.79+j*.089,.122,.12))
      break
    case 30:
      shell(ink,0,.22,-.46,.4,.45,.46);shell(ice,0,.22,-.73,.25,.25,.12)
      shell(gold,0,.27,-.55,1.8,.1,.1)
      pair(s=>{shell(blue,s*.8,.27,-.57,.8,.63,.12)
        for(let j=-1;j<=1;j++)shell(ice,s*.8+j*.22,.27,-.64,.023,.62,.024)
        shell(ice,s*.8,.27,-.64,.78,.025,.024)})
      break
    case 31:case 32:case 33:case 34:case 35:case 36:{
      const c=[gold,red,ink,white,0xea3524,green][id-31]
      shell(c,0,.035,0,.71,.55,.569)
      const patch=(color,x,y,w,h,r=0)=>shell(color,x,y,.3,w,h,.023,r)
      if(id===31)pair(s=>shell(ink,0,.03+s*.136,0,.72,.115,.59))
      if(id===32){shell(green,0,-.18,0,.73,.13,.59);pair(s=>patch(ink,s*.18,.1,.064,.1,s*.38));patch(ink,0,-.02,.06,.09)}
      if(id===33){patch(cream,0,.04,.39,.43);pair(s=>shell(red,s*.08,.18,.33,.15,.11,.06,s*.3))}
      if(id===34){shell(blue,0,-.163,0,.73,.09,.59);patch(ink,0,.07,.48,.23);pair(s=>shell(s>0?red:ice,s*.12,.07,.33,.12,.11,.04))}
      if(id===35){pair(s=>patch(white,s*.28,.03,.05,.52));patch(white,0,.17,.26,.065);patch(white,.033,0,.07,.34,-.39)}
      if(id===36){pair(s=>{patch(0xb56d33,s*.21,.1,.095,.4);shell(gold,s*.21,.02,.325,.075,.075,.03)});patch(0xf4b951,0,-.11,.43,.14)}
      break
    }
    case 37:case 38:case 39:case 40:{
      tool(id===39?gold:ink,.14,-.26,.09,.07,.79,.08,-.9)
      if(id===37){
        tool(orange,.46,0,.09,.29,.52,.26,-.9)
        pair(s=>tool(green,.72,.21+s*.074,.09,.29,.11,.12,.65+s*.55))
      }
      if(id===38){
        for(let j=0;j<8;j++){const t=Math.PI*j/4;tool(green,.54+.24*Math.sin(t),.05+.24*Math.cos(t),.09,.22,.068,.08,-t)}
        for(let j=-1;j<=1;j++){tool(white,.54+j*.09,.05,.09,.023,.43,.04);tool(white,.54,.05+j*.09,.09,.43,.023,.04)}
      }
      if(id===39){
        tool(gold,.46,.015,.09,.51,.078,.085,0)
        for(let j=-1;j<=1;j++)tool(gold,.46+j*.2,.13+(j===0?.043:0),.09,.072,j===0?.39:.29,.09)
      }
      if(id===40){tool(red,.59,.065,.09,.65,.115,.48);tool(white,.51,.16,.09,.47,.097,.43);tool(red,.51,.23,.09,.22,.065,.18)}
      break
    }
  }
  if(id>40&&id<=100){
    const k=Math.floor((id-41)/5),slot=(id-41)%5
    const main=[cream,0xd59a4b,gold,0x16bfae,white,0x313260,0x8354dc,0xb76a36,red,0x30344e,0x439ae7,0x146baa][k]
    const trim=[red,0x347355,ink,pink,blue,red,gold,0xffca58,white,0xff4dba,cream,ice][k]
    const band=(c,w,h,y,d=.84)=>hat(c,0,y,0,w,h,d)
    const badge=(c,x,y,w,h,r=0)=>shell(c,x,y,.327,w,h,.045,r)
    const back=(c,x,y,w,h,r=0,z=-.53,d=.12)=>shell(c,x,y,z,w,h,d,r)
    const gem=(c,x,y,z,w)=>hat(c,x,y,z,w,w,.08,.785)
    const lens=(c,x,y,w,h,r=0)=>face(c,x,y,.54,w,h,.054,r)
    const prop=(c,x,y,w,h,r=0,d=.17,z=.09)=>tool(c,.49+x,y,z,w,h,d,r)
    if(slot===0)switch(k){
      case 0:
        band(cream,.81,.26,.12,.7);band(red,.84,.07,.04,.73)
        for(let j=-1;j<=1;j++)hat(white,j*.32,.35-.055*Math.abs(j),0,.39,.29,.77,j*-.13)
        break
      case 1:
        band(main,1.35,.08,0,1.16);band(main,.88,.29,.17);band(trim,.92,.1,.1,.88)
        hat(green,.39,.29,.41,.12,.39,.08,-.55);break
      case 2:
        band(main,1.1,.09,0,1);band(main,.96,.26,.16);band(orange,.68,.08,.32,.68)
        hat(ink,0,.17,.49,.34,.28,.19);hat(cream,0,.17,.6,.23,.19,.06);break
      case 3:
        band(gold,.96,.08,.04,.72)
        for(let j=-2;j<=2;j++)hat(j%2?cream:pink,.135*j,.19-.04*Math.abs(j),.29,.13,.36-.045*Math.abs(j),.13,-j*.32)
        gem(ice,0,.11,.4,.15);break
      case 4:
        band(main,1.04,.19,.06,.96);band(trim,.78,.07,.18,.72)
        pair(s=>hat(white,s*.53,-.25,0,.15,.55,.53))
        hat(ink,.49,.23,0,.055,.38,.06);hat(red,.49,.44,0,.135,.135,.135);break
      case 5:
        band(main,1.07,.17,-.09,.96);gem(trim,0,-.09,.5,.12)
        pair(s=>hat(trim,-.61,.06+s*.11,-.3,.52,.1,.15,-.4+s*.36));break
      case 6:
        band(gold,.96,.1,.04,.74)
        pair(s=>{hat(gold,s*.31,.17,.28,.14,.34,.14,-s*.4);gem(ice,s*.38,.34,.29,.11)})
        gem(gold,0,.24,.36,.37);gem(blue,0,.24,.42,.23);break
      case 7:
        pair(s=>{hat(main,s*.4,.1,0,.35,.34,.24);hat(trim,s*.4,.1,.13,.2,.18,.04)});break
      case 8:
        band(main,1.07,.14,-.12,.98);band(trim,1.08,.035,-.09,.99)
        pair(s=>hat(gold,s*.075,-.11,.51,.15,.05,.04,s*.65));break
      case 9:
        band(main,1.05,.1,.03,.25)
        pair(s=>{hat(main,s*.53,-.22,0,.1,.54,.24);hat(trim,s*.58,-.4,0,.19,.42,.4);star(C,s*.58,-.38,.21,.42,gold)});break
      case 10:
        band(cream,1.12,.16,.02,.99);band(main,.98,.19,.18);band(main,.69,.12,.32,.6)
        hat(cream,0,.46,0,.23,.23,.23);pair(s=>hat(trim,s*.28,.18,.43,.08,.18,.03));break
      case 11:
        band(ice,1.16,.11,.03,1);band(0x957aff,.97,.2,.17);band(pink,.68,.1,.31,.65)
        pair(s=>{hat(ink,.16*s,.17,.43,.07,.1,.04);hat(ice,.55*s,-.22,-.26,.08,.48,.09,s*.12)})
    }
    if(slot===1)switch(k){
      case 0:pair(s=>{lens(red,s*.31,-.095,.13,.05,s*.43);lens(gold,s*.34,-.03,.06,.035)});break
      case 1:
        for(let j=0;j<8;j++)lens(gold,.18+.166*Math.sin(j*.785),.166*Math.cos(j*.785),.15,.04,-j*.785)
        lens(red,.37,-.13,.06,.2,.45);break
      case 2:pair(s=>{lens(ink,s*.32,-.09,.15,.04,s*.2);lens(ink,s*.3,-.16,.11,.035,s*.2)});break
      case 3:pair(s=>{for(let j=0;j<4;j++)face(j===3?pink:cream,.49*s,.09-j*.099,.35,.1,.1,.11,.785)});break
      case 4:lens(ink,0,.02,.94,.35);lens(ice,0,.035,.84,.25);pair(s=>face(white,s*.27,.065,.58,.14,.04,.032,.69));break
      case 5:lens(main,0,-.187,.87,.21);lens(trim,.26,-.19,.13,.045,.7);break
      case 6:pair(s=>{face(gold,s*.52,-.12,.28,.075,.22,.1);face(ice,s*.52,-.265,.28,.15,.15,.1,.78)});break
      case 7:lens(cream,0,-.12,.31,.18);face(ink,0,-.075,.58,.135,.08,.055);break
      case 8:pair(s=>{lens(red,s*.32,-.06,.055,.16,-.35);lens(white,s*.405,-.06,.055,.16,-.35)});break
      case 9:face(ink,-.52,-.09,.17,.08,.1,.69);lens(ink,-.35,-.14,.36,.04,-.25);face(trim,-.17,-.18,.54,.12,.1,.12);break
      case 10:lens(ink,0,0,.89,.16);pair(s=>{lens(cream,s*.21,.015,.44,.31,-s*.11);face(blue,s*.21,.015,.58,.35,.23,.04,-s*.11);face(ice,s*.21,.03,.61,.13,.045,.025,.7)});break
      case 11:face(gold,.49,.11,.41,.09,.65,.1);face(orange,.49,.41,.41,.13,.12,.14);lens(ink,.24,-.16,.55,.086);lens(ice,0,-.16,.21,.15)
    }
    if(slot===2){
      back(k===3?green:k===10?ink:main,0,.02,k===10?.5:.65,k===10?.22:.58,0,-.38,.28)
      switch(k){
        case 0:
          back(pink,0,0,.74,.19);back(cream,0,.16,.78,.13)
          pair(s=>back(red,s*.18,.28,.14,.16,.78));break
        case 1:
          back(trim,0,.26,.96,.22,0,-.5,.25)
          pair(s=>back(0x743f25,s*.23,.07,.08,.63,0,-.64));back(gold,0,-.08,.26,.18);break
        case 2:
          for(let j=-1;j<=1;j++){back(j?ice:plum,j*.21,.19,.19,.51,-j*.37);back(0x915231,0,-.19+.117*(j+1),.78,.09,0,-.62)}
          break
        case 3:pair(s=>{back(main,s*.37,.06,.32,.19,s*.47);back(main,s*.33,-.21,.22,.12,-s*.53)})
          back(cream,0,.02,.43,.43,.785);back(green,0,.02,.34,.34,.785,-.61);break
        case 4:pair(s=>{back(white,s*.34,.02,.27,.6,0,-.5,.28);back(trim,s*.34,-.19,.29,.1,0,-.5,.32);back(ink,0,.09,.23,.25);back(ice,0,.1,.13,.12,0,-.61);back(orange,s*.34,-.35,.13,.21)});break
        case 5:back(cream,0,.05,.96,.24,.32);pair(s=>back(red,s*.31,.05+.1*s,.08,.27,.32,-.53,.16));break
        case 6:pair(s=>{back(pink,s*.38,.1,.56,.43,s*.33);back(plum,s*.27,-.26,.21,.59,s*.48)})
          back(gold,0,.04,.27,.27,.78,-.64);break
        case 7:back(gold,0,.02,.72,.54);back(cream,0,.02,.41,.25,0,-.62);back(main,0,.34,.62,.11);break
        case 8:back(ink,0,-.13,.78,.25);pair(s=>back(white,s*.23,.04,.075,.51,0,-.63));break
        case 9:
          back(ink,0,.02,1.15,.47)
          for(let j=-4;j<=4;j++){back(white,j*.115,-.02,.103,.29,0,-.61);if(j%3)back(ink,j*.115+.05,.05,.05,.16,0,-.68)}
          break
        case 10:pair(s=>{back(main,s*.23,.03,.18,1.1,-s*.46);back(cream,s*.4,.38,.2,.09,-s*.46,-.61)});break
        case 11:pair(s=>{for(let j=0;j<3;j++)back(j===2?ice:main,s*(.43+j*.18),.03+j*.075,.26,.61-.155*j,-s*.38)})
          back(ice,0,-.31,.077,.4);break
      }
    }
    if(slot===3){
      shell(dye||main,0,.035,0,.73,.56,.59)
      shell(trim,0,-.207,0,.76,.085,.61)
      switch(k){
        case 0:pair(s=>{for(let j=0;j<3;j++)badge(ink,s*.12,.16-.125*j,.059,.06)});break
        case 1:pair(s=>{badge(trim,s*.19,.02,.24,.21);badge(gold,s*.19,.12,.26,.058)});break
        case 2:pair(s=>badge(cream,s*.21,.04,.09,.52));badge(orange,0,-.065,.72,.085);break
        case 3:for(let j=-2;j<=2;j++)badge(j%2?ice:cream,j*.14,.055,.18,.083,j%2?.52:-.52);break
        case 4:badge(blue,0,.05,.18,.41);star(B,.02,.08,.39,.56,gold);break
        case 5:pair(s=>badge(s?red:cream,.11*s,.1,.06,.45,s*.64));break
        case 6:pair(s=>badge(gold,s*.18,.15,.35,.085,s*.45));badge(ice,0,.055,.14,.14,.78);shell(trim,0,-.275,0,.84,.08,.65);break
        case 7:badge(cream,0,-.043,.25,.16);for(let j=-1;j<=1;j++)badge(cream,j*.139,.14-Math.abs(j)*.044,.095,.097);break
        case 8:pair(s=>badge(white,s*.21,.04,.04,.48));badge(white,0,.04,.08,.31);badge(white,-.04,.16,.15,.064);break
        case 9:for(let j=-2;j<=2;j++)badge(j%2?ice:pink,j*.113,0,.073,[.18,.32,.14,.28,.1][j+2]);break
        case 10:for(let j=0;j<3;j++)badge(white,0,.04,.42,.056,j*Math.PI/3);break
        case 11:pair(s=>{badge(ice,s*.25,.04,.085,.5,s*.23);badge(ink,s*.11,.04,.066,.48)});break
      }
    }
    if(slot===4){
      tool(k===0?red:ink,.17,-.245,.09,.086,.75,.09,-.9)
      switch(k){
        case 0:for(let j=-1;j<=1;j++)prop(0xb0ccdc,.06*j,-.06*j,.055,.43,-.9)
          prop(ink,.17,.14,.21,.045,-.9);break
        case 1:prop(cream,0,0,.43,.47);pair(s=>prop(main,.22*s,0,.1,.53));prop(red,0,0,.14,.14,.78,.04,.19);break
        case 2:prop(gold,0,0,.32,.35,0,.31);pair(s=>prop(ink,0,s*.21,.42,.09,0,.39));prop(cream,0,0,.18,.25,0,.035,.25);break
        case 3:
          prop(pink,0,.08,.09,.42,-.17)
          pair(s=>{
            prop(red,s*.12,.08,.26,.075,s*.52)
            prop(pink,s*.22,.18+s*.05,.075,.21,-s*.32)
            prop(orange,s*.26,.29+s*.05,.11,.1,.78)
          })
          prop(cream,.045,.31,.12,.12,.78);break
        case 4:prop(blue,0,.06,.4,.4,.34,.36);prop(gold,0,.06,.69,.074,-.42,.43);break
        case 5:for(let j=-2;j<=2;j++)prop(j%2?red:cream,.19*Math.sin(j*.45),.19*Math.cos(j*.45),.18,.41,-j*.45);break
        case 6:for(let j=0;j<4;j++)prop(pink,0,.08,.53,.16,j*.785)
          prop(gold,0,.08,.17,.17,.78,.2);break
        case 7:for(let j=0;j<8;j++)prop(j%2?pink:main,.2*Math.sin(j*.785),.2*Math.cos(j*.785),.2,.14,-j*.785);break
        case 8:prop(red,.01,.03,.18,.59,-.9);pair(s=>prop(white,.01+s*.14,.03+s*.11,.19,.06,-.9,.19));break
        case 9:prop(trim,0,.03,.32,.43,-.9,.32);prop(gold,0,.03,.34,.11,-.9,.34);break
        case 10:prop(white,0,0,.34,.36,0,.32);prop(white,0,.28,.28,.26,0,.26);prop(red,0,.15,.36,.08,0,.34)
          pair(s=>prop(ink,s*.071,.3,.042,.05,0,.04,.23));break
        case 11:prop(orange,0,.05,.47,.28);prop(orange,-.28,.05,.21,.21,.78);pair(s=>prop(white,.1*s,.05,.063,.29,0,.18));prop(ink,.18,.1,.05,.05,0,.03,.18);break
      }
    }
  }
  if(i>=100&&i<110){
    const k=i-100,c=dye||0x613928
    const hair=(x,y,z,w,h,d,r)=>box(H,c,x,y,z,w,h,d,r)
    if(!hatOn){
      hair(0,.39,-.01,1.04,.22,.91)
      hair(0,.3,.41,.94,.14,.17)
      if(k===0)for(let j=-2;j<=2;j++)hair(j*.18,.25,.45,.16,.18,.12)
      if(k===1)hair(-.06,.31,.48,.82,.24,.14,.28)
      if(k===2)for(let j=-2;j<=2;j++)hair(j*.19,.56,-.05,.16,.2+.14*(j%2===0),.6,j*.13)
      if(k===3)hair(0,.65,-.25,.44,.38,.44)
      if(k===4)hair(0,.53,-.53,.4,.39,.46)
      if(k===5)for(const s of [-1,1])hair(s*.44,.53,-.03,.37,.36,.44)
      if(k===6){hair(0,.53,.12,.52,.32,.71);for(const s of [-1,1])hair(s*.39,.38,.15,.38,.4,.68)}
      if(k===7)for(const s of [-1,1]){hair(s*.29,.3,.44,.45,.22,.15,-s*.21);hair(s*.47,-.04,-.12,.18,.94,.65)}
      if(k===8)for(const s of [-1,1])hair(s*.51,.26,-.34,.32,.36,.32)
      if(k===9){hair(0,.55,-.08,.32,.29,.74);hair(0,.47,.35,.32,.19,.2);box(H,gold,.54,.15,.04,.035,.1,.42)}
    }
    for(const s of [-1,1]){
      if(!hatOn&&k!==7)hair(s*.46,.105,.23,.15,k===7?.86:.4,.39)
      if(k===8&&!hatOn){
        for(let j=0;j<4;j++)hair(s*(.57+j*.035),.04-j*.18,-.26,.18,.22,.22,j%2?.32:-.32)
        box(H,ice,s*.67,-.41,-.26,.23,.07,.24)
      }
    }
    if(k===4&&!hatOn){hair(0,.04,-.64,.36,.94,.4);box(H,gold,0,.37,-.64,.39,.085,.42)}
    hair(0,-.2,-.41,.84,k===7?.68:.29,.15)
  }
  if(i>=110&&i<126){
    const shoes=i>=118,k=i-(shoes?118:110),foot=a.joints.leftFoot
    const p=shoes?foot:foot.leg
    const main=(shoes?[red,0xffba20,ink,0x1588eb,0xf976b2,0x0fb375,0x945030,0x864bce]:
      [0x2675bf,0x354160,0x71a63d,0xffad29,0xcd4758,0x8142b3,0x36c5cf,0x303247])[k]
    const trim=[cream,gold,cream,ink,cream,pink,cream,ice][k]
    if(shoes){
      box(p,main,0,.112,.045,.32,.19,.43)
      box(p,trim,0,.033,.045,.33,.06,.44)
      if(k===1||k===6)box(p,main,0,.24,0,.32,.17,.32)
      if(k===0||k===3)for(let j=0;j<2;j++)box(p,trim,0,.21,.08+j*.073,.2,.02,.04)
      if(k===2||k===7)box(p,trim,0,.135,.262,.25,.045,.02,k===2?.22:0)
      if(k===4)box(p,trim,0,.22,.15,.19,.07,.09,.18)
      if(k===5)box(p,cream,0,.141,.21,.32,.16,.125)
      if(k===6)box(p,gold,0,.26,.16,.13,.065,.03)
    }else{
      box(p,main,0,0,0,.27,.339,.31)
      box(p,k===1||k===7?main:trim,0,-.12,0,.281,.062,.32)
      if(k===0||k===2)box(p,k?0x476a31:0x174881,0,.053,.16,.17,.135,.025)
      if(k===1||k===7)for(const s of [-1,1])box(p,trim,.137*s,0,0,.015,.32,.065)
      if(k===3||k===6)for(let j=0;j<2;j++)box(p,trim,0,.02+j*.08,0,.28,.036,.32)
      if(k===4)for(let j=-1;j<=1;j++)box(p,ink,j*.085,0,.16,.028,.32,.02)
      if(k===5)box(p,cream,0,.03,.16,.1,.1,.02,.785)
      if(k===7)box(p,ice,0,0,.16,.15,.04,.02,.45)
    }
  }
  if(i>=126)battlePiece(a,i-126,box)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.computeVertexNormals()
  const battle=i>=126,kind=Math.floor((i-126)/7),slot=(i-126)%7
  if(battle){
    if(slot===4&&[0,1,2,4,5].includes(kind)){
      const v=geometry.attributes.position
      for(let j=0;j<v.count;j++)v.setX(j,v.getX(j)+.39*Math.max(0,v.getZ(j)))
      geometry.computeVertexNormals()
    }
    const normal=geometry.attributes.normal,color=geometry.attributes.color
    const light=new T.Color(battleColors[kind][2])
    for(let j=0;j<color.count;j++){
      const v=new T.Color().fromBufferAttribute(color,j)
      const glow=Math.abs(v.r-light.r)+Math.abs(v.g-light.g)+Math.abs(v.b-light.b)<.001
      v.multiplyScalar(glow?1.65:.78+.21*normal.getY(j)-.16*normal.getX(j)+.117*normal.getZ(j))
      color.setXYZ(j,v.r,v.g,v.b)
    }
  }
  const mesh=new T.Mesh(geometry,battle?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true}))
  if(battle&&kind===3&&slot===3){
    mesh.bracers=[a.joints.leftHand,a.joints.rightHand].map(hand=>{
      const cuff=new T.Mesh(new T.BoxGeometry(.24,.18,.32),new T.MeshBasicMaterial({color:0xb9662d}))
      cuff.position.y=-.274;hand.add(cuff);return cuff
    })
  }
  if(battle&&slot===4){if(kind===7)mesh.rotation.y=-.81;else if(kind!==3)mesh.scale.x=-1;mesh.position.set(0,-.37,0);mesh.rotation.x=-.42}
  if(battle&&slot===2){
    if(kind===3){
      mesh.jets=[-1,1].map(sign=>{
        const jet=new T.Mesh(new T.BoxGeometry(.169,.33,.172),new T.MeshBasicMaterial({color:0x69ffff}))
        jet.position.set(sign*.306,-.595,-.57);jet.visible=false;mesh.add(jet);return jet
      })
    }
    if(kind<3){mesh.position.set(0,.24,-.386);mesh.cloth=true}
    if(kind===6){
      mesh.tails=new T.Group();mesh.add(mesh.tails);mesh.tails.position.set(0,.26,-.78)
      for(const sign of [-1,1]){
        const ribbon=new T.Mesh(new T.BoxGeometry(.142,.737,.059),new T.MeshBasicMaterial({color:0xe13772}))
        ribbon.position.set(sign*.167,-.31,0);ribbon.rotation.z=sign*.43;mesh.tails.add(ribbon)
      }
    }
  }
  if(a.opacity<1){mesh.material.transparent=true;mesh.material.opacity=a.opacity}
  if(!battle&&a.root.userData.nightTint)islandNight.tint(mesh.material,a.root.userData.nightTint)
  parent.add(mesh);a.materials?.add(mesh.material)
  if(i>=110&&i<126||i>=126&&(i-126)%7>=5){
    mesh.mate=mesh.clone()
    const right=a.joints.rightFoot
    ;(i>=126?(i-126)%7===6?right:right.leg:i>=118?right:right.leg).add(mesh.mate)
  }
  return mesh
}
function dress(a,items,dyes=[0,0,0]){
  const next=cleanOutfit(items)
  a.tint(fabric[dyes[0]],fabric[dyes[1]]||(next[5]?0x613928:null),skinTones[dyes[2]])
  if(!a.gear)a.gear=[]
  next.forEach((id,j)=>{
    if(!(j===5&&(a.hairTint!==dyes[1]||!!next[0]!==!!a.outfit?.[0]))&&id===(a.outfit?.[j]||0)&&!(j===3&&id>40&&a.shade!==dyes[0]))return
    const old=a.gear[j]
    if(old){
      a.materials?.delete(old.material);old.removeFromParent();old.mate?.removeFromParent()
      old.bracers?.forEach(o=>{o.removeFromParent();o.geometry.dispose();o.material.dispose()})
      old.jets?.forEach(o=>{o.geometry.dispose();o.material.dispose()})
      old.tails?.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
      old.geometry.dispose();old.material.dispose()
    }
    a.gear[j]=id?accessory(a,id-1,fabric[j===5?dyes[1]:dyes[0]],!!next[0]):null
  })
  if(a.gear[5])a.gear[5].scale.setScalar(next[0]>=127?.001:1)
  const suit=next[3]>=127?battleColors[Math.floor((next[3]-127)/7)]:null
  const helmet=next[0]>=127?battleColors[(next[0]-127)/7]:null
  if(suit||helmet)a.tint(suit?.[0]||fabric[dyes[0]],helmet?.[0]||fabric[dyes[1]]||(next[5]?0x613928:null),skinTones[dyes[2]])
  a.hairTint=dyes[1];a.shade=dyes[0];a.outfit=next
}
function createWardrobe(){
  let dyes=[0,0,0],storageKey='',items=cleanOutfit(),preview,modal,scene3,cam,gl
  let state=null,generation=0,queue=Promise.resolve(),refresh,notice,opening
  function makeDialog(){
    const el=document.createElement('dialog')
    if(el.showModal)return el
    const shade=document.createElement('div')
    shade.className='islandShade';shade.hidden=true;shade.append(el);document.body.append(shade)
    el.showModal=()=>{shade.hidden=false;el.open=true;el.setAttribute('open','')}
    el.close=()=>{
      if(!el.open)return
      shade.hidden=true;el.open=false;el.removeAttribute('open');el.dispatchEvent(new Event('close'))
    }
    return el
  }
  function close(){opening=null;dismiss();modal?.close();notice?.close()}
  function clear(){generation++;state=null;earned=[];badge();close();storageKey='';dyes=[0,0,0];items=cleanOutfit();dress(avatar,items)}
  function load(seat){
    storageKey='island-fitting-v1-'+seat
    try{items=cleanOutfit(JSON.parse(localStorage.getItem(storageKey)))}catch{items=cleanOutfit()}
    dyes=[0,0,0]
    try{
      const v=JSON.parse(localStorage.getItem(storageKey+'-colors'))
      if(IslandStyles.valid(v))dyes=v
    }catch{}
    dress(avatar,items,dyes)
  }
  function studio(){
    if(gl)return
    preview=createAvatar()
    cam=new T.OrthographicCamera(-2,2,1.55,-1.55,.1,30)
    cam.position.set(0,3,9);cam.lookAt(0,1.16,0)
    scene3=new T.Scene()
    const light=new T.DirectionalLight(0xfff6ee,2.25);light.position.set(-3,6,4)
    scene3.add(preview.root,light,new T.HemisphereLight(0xfffbf5,0xffe2ed,1.85))
    gl=new T.WebGLRenderer({alpha:true,antialias:true})
  }
  function icon(id,size,set){
    studio()
    preview.setColor(room.baseColor())
    dress(preview,set||outfitSlots.map(ids=>ids.includes(id)?id:0))
    preview.root.rotation.y=outfitSlots[2].includes(id)||id===109?2.65:id===105?1.22:.25
    const zoom=id>=127?1.64:id>110?.68:id>100?.91:1.55,offset=id>=127?0:id>110?-.8:id>100?.32:0
    cam.left=-zoom*1.065;cam.right=zoom*1.065;cam.top=zoom+offset;cam.bottom=-zoom+offset;cam.updateProjectionMatrix()
    const thumb=document.createElement('canvas')
    thumb.width=size;thumb.height=Math.round(size*136/144)
    gl.setSize(thumb.width,thumb.height,false);gl.render(scene3,cam)
    thumb.getContext('2d').drawImage(gl.domElement,0,0)
    return thumb
  }
  let toast,hideTimer,enableTimer,guard,pendingSeat,earned=[]
  function badge(button){
    if(button)button.dataset.closet=''
    const waiting=!!state?.offer||earned.length>0||!!pendingSeat&&pendingSeat===room.shop()?.seat()
    for(const el of document.querySelectorAll('#look,[data-closet]'))el.classList.toggle('hasGift',waiting)
  }
  function dismiss(){
    clearTimeout(hideTimer);clearTimeout(enableTimer);toast?.remove();toast=null
  }
  // Let rapid taps continue to reach the world until the player pauses.
  function deferButton(){
    if(!toast)return
    clearTimeout(enableTimer)
    const b=toast.querySelector('button')
    b.disabled=true
    enableTimer=setTimeout(()=>{b.disabled=false},600)
  }
  view.addEventListener('pointerdown',deferButton)
  function hint(id,furniture=false){
    dismiss()
    fx('lamp')
    toast=document.createElement('div');toast.id='islandFind'
    const b=document.createElement('button')
    b.textContent='打開看看'
    b.onclick=()=>{
      dismiss()
      if(furniture)announce([],null,id)
      else pending()
    }
    toast.append(furniture?cubeIcon(id):icon(id,96),furniture?'發現家具！':'造型驚喜！',b)
    document.body.append(toast);deferButton()
    hideTimer=setTimeout(dismiss,6500)
  }
  function pending(){
    dismiss()
    if(state?.offer)announce([-state.offer[0]],state.offer)
    else if(earned.length){announce(earned);earned=[];badge()}
  }
  function announce(ids,offer,furniture){
    const epoch=generation
    if(!notice){
      notice=makeDialog();notice.id='islandGift'
      if(!notice.parentNode)document.body.append(notice)
    }
    const id=ids[0]
    notice.textContent=''
    function add(tag,text=''){
      const el=document.createElement(tag);el.textContent=text;notice.append(el);return el
    }
    const title=add('p',offer?'選一個驚喜':furniture?'發現新家具！':'得到新造型！')
    let busy=false,chosen=null,confirm
    const until=performance.now()+600
    function action(label,run){
      const b=add('button',label)
      b.onclick=async()=>{
        if(busy||performance.now()<until||epoch!==generation)return
        busy=true
        const done=await run()
        busy=false
        if(epoch!==generation||!notice.open)return
        if(!done){title.textContent='請重新連線再試';return}
        if(done==='stay')return
        if(done==='next'&&(state?.offer||earned.length))pending()
        else notice.close()
      }
      return b
    }
    if(offer){
      const cards=add('div');cards.className='giftCards'
      for(const value of offer){
        const card=action('',()=>{
          chosen=value
          for(const el of cards.children)el.setAttribute('aria-pressed',el===card)
          confirm.disabled=false
          return 'stay'
        })
        card.setAttribute('aria-pressed','false')
        card.append(value<0?icon(-value,300):cubeIcon(value),value<0?outfitNames[-value]:list[value].name)
        cards.append(card)
      }
      if(offer.length>1)add('p','另一個以後還有機會遇到')
      confirm=action('領這個',async()=>{
        if(!chosen||!await sync(null,null,chosen))return false
        if(chosen<0){announce([-chosen]);return 'stay'}
        return 'next'
      })
      confirm.className='primary'
      action('下次再選',()=>true)
    }else{
      notice.append(furniture?cubeIcon(furniture):icon(id,360))
      add('p',furniture?list[furniture].name:ids.map(n=>outfitNames[n]).join('、'))
      if(furniture&&available(furniture))action('放進攜帶列',()=>{select(furniture);return true}).className='primary'
      if(id>40)action('馬上穿',async()=>{
        const next=items.slice()
        next[(id-41)%5]=id
        if(!await sync(next,dyes))return false
        modal?.close()
        return 'next'
      }).className='primary'
      action('收下',()=>furniture?true:'next')
    }
    const buttons=notice.querySelectorAll('button')
    buttons.forEach(b=>b.disabled=true)
    clearTimeout(guard)
    guard=setTimeout(()=>buttons.forEach(b=>b.disabled=b===confirm),600)
    notice.oncancel=e=>{if(busy||performance.now()<until)e.preventDefault()}
    if(!notice.open){clearInput();notice.showModal()}
  }
  function sync(wear,tints,claim){
    const school=room.shop(),epoch=generation
    if(school&&!school.seat()&&!school.teacher())return Promise.resolve(false)
    if(!school||school.trial()){
      if(school&&!storageKey)load(school.seat())
      if(wear){
        items=wear.slice();dyes=tints.slice()
        try{localStorage.setItem(storageKey,JSON.stringify(items));localStorage.setItem(storageKey+'-colors',JSON.stringify(dyes))}catch{say('這次穿搭只保留到離島。')}
        if(room.active)room.wear(world.g431?items:items.slice(0,5).map(n=>n<=100?n:0),dyes)
      }
      state={free:true,own:school?outfitSlots.flat():trialProps?[...IslandStyles.free,...IslandStyles.rare.filter(n=>n>100)]:IslandStyles.free}
      if(!school||room.active)dress(avatar,items,dyes)
      return Promise.resolve(true)
    }
    async function run(){
      if(epoch!==generation)return false
      const w=school.wallet()
      if(!w)return false
      const profile=await school.closet({own:w.own,harvest:w.harvest,code:room.shopCode(),claim,...(wear?{wear:state?.g===431?wear:wear.slice(0,5),dye:tints}:{})})
      if(epoch!==generation)return false
      items=cleanOutfit(profile.wear)
      dyes=IslandStyles.valid(profile.dye)?profile.dye:[0,0,0]
      if(room.active)dress(avatar,items,dyes)
      const previous=state?.offer?.[0]
      state={...w,...profile,own:profile.own.concat(profile.extras||[])}
      pendingSeat=profile.offer?school.seat():null
      badge()
      if(claim>0&&!room.active)say('得到'+list[claim].name+'！')
      if(!claim&&profile.offer&&previous!==profile.offer[0]&&!notice?.open&&!modal?.open)hint(-profile.offer[0])
      const gifts=profile.own.filter(id=>!w.prices[id]&&!w.own.includes(id))
      if(gifts.length&&await school.grant(gifts)&&epoch===generation){
        earned.push(...gifts);badge()
        if(!profile.offer&&!notice?.open&&!modal?.open)hint(gifts[0])
      }
      if(modal?.open)refresh?.()
      return true
    }
    queue=queue.then(run).catch(()=>false)
    return queue
  }
  function progress(id){
    if(!id||state.own.includes(id))return '已擁有'
    if(state.free)return '這款只能試穿'
    if(id>40)return '挖地、蓋東西、一起玩都有機會！'
    if(state.prices[id])return state.prices[id]+' 金幣'
    const goal=(s,n,total)=>s+' '+Math.min(n||0,total)+'／'+total
    const team={7:[2,10],17:[2,20],29:[4,25],34:[3,30]}[id]
    if(team)return goal(team[0]+' 人一起蓋，各留 ',state.coop[id],team[1])
    return ({5:goal('累積新格',state.total,100),20:goal('收集造型',state.own.filter(n=>n<=40).length,10),
      25:goal('穿上不同的兩件以上搭配',state.mixes,5),36:goal('農場收成',state.harvest,30)})[id]||
      '建造驚喜 · 已蓋 '+state.total+' 個新格'
  }
  async function open(resume){
    const school=room.shop()
    const epoch=generation
    if(modal?.open||opening)return
    const request=opening={}
    clearInput();walk=jumpUntil=0
    const synced=resume===true||await sync()
    if(opening!==request)return
    if(!synced&&!state){opening=null;say('請連線後再打開衣櫃。');return}
    if(resume!==true&&!notice?.open)pending()
    if(notice?.open){
      notice.addEventListener('close',()=>{
        if(opening!==request)return
        opening=null
        if(!notice.open&&state)open(true)
      },{once:true})
      return
    }
    opening=null
    clearInput()
    if(!modal){
      modal=makeDialog();modal.id='fitting'
      if(!modal.parentNode)document.body.append(modal)
      studio()
    }
    let draft=items.slice(),tints=dyes.slice(),slot=0,angle=.32,x
    preview.setColor(room.baseColor())
    modal.textContent=''
    function add(tag,parent=modal,text=''){
      const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
    }
    function button(parent,label,fn){
      const b=add('button',parent,label);b.onclick=fn;return b
    }
    const top=add('div')
    button(top,'返回',()=>modal.close());add('strong',top,'小島衣櫃')
    button(top,'全脫下',()=>{draft=cleanOutfit();tints=[0,0,0];update()})
    const status=add('small')
    function clock(){
      if(epoch!==generation)return
      if(!school)status.textContent=room.active?'舊房號只能試穿，夥伴看到的是原色':'自己玩 · 穿搭存在這台裝置'
      else status.textContent=(state.free?'自由試穿':state.coins+' 金幣')+'　·　'+(room.active?(school.clock()?'剩下'+school.clock():'免計時'):'大廳不計時')
    }
    clock()
    const timer=setInterval(clock,1000)
    const tabs=add('nav'),stage=add('section'),panel=add('div')
    stage.append(gl.domElement)
    add('small',stage,'試穿中　左右拖動轉一圈')
    const title=add('strong',panel)
    button(panel,'下排 ↓',()=>{
      const end=choices.scrollTop+choices.clientHeight>=choices.scrollHeight-2
      choices.scrollTo({top:end?0:choices.scrollTop+choices.clientHeight,behavior:'smooth'})
    })
    button(panel,'回正面',()=>{angle=0;draw()})
    const choices=add('aside')
    const description=add('small'),actions=add('footer')
    let busy=false
    const thumbnails=new Map()
    function controls(){
      clock()
      const id=draft[slot],locked=draft.some(n=>n&&!state.own.includes(n))
      const price=state.prices?.[id]||0,balance=state.coins
      const buying=price&&!state.own.includes(id)
      description.textContent=slot===8?(locked?'還有驚喜款沒解鎖，可以先試穿':'整套穿上，也可以再換單件'):slot===9?'選一種顏色試試看':!id?'這個位置先空著':progress(id)
      actions.textContent=''
      if(!school&&room.active){button(actions,'試穿完畢',()=>modal.close()).className='primary';return}
      if(buying&&price>balance)description.textContent+=' · 還差 '+(price-balance)+' 金幣'
      if(buying&&!school.wallet()?.online)description.textContent+=' · 連線後才能購買'
      const btn=button(actions,buying?'購買':locked?'有未擁有的造型':'穿上',async()=>{
        if(busy)return
        if(buying){
          description.textContent='花 '+price+' 金幣，買完剩 '+(balance-price)+' 金幣'
          actions.textContent=''
          button(actions,'取消',controls)
          button(actions,'確認購買',async()=>{
            if(busy)return
            busy=true;actions.textContent='';description.textContent='確認中…'
            let failure
            try{
              const done=await school.buy(id,balance)
              if(epoch!==generation)return
              const synced=await sync()
              if(!done||!synced)failure='請重新打開衣櫃核對餘額和造型。'
            }catch{failure='請連線後再確認。'}
            finally{busy=false;if(modal.open&&epoch===generation){update();if(failure)description.textContent=failure}}
          }).className='primary'
          return
        }
        busy=true;btn.disabled=true
        const saved=await sync(draft.slice(),tints.slice())
        if(epoch!==generation||!modal.open)return
        if(saved){
          modal.close()
        }else{busy=false;controls();description.textContent='穿搭還沒存好，請稍後再試。'}
      })
      btn.className='primary'
      btn.disabled=busy||(buying?(balance<price||!school.wallet()?.online):locked)
    }
    function draw(){
      const w=stage.clientWidth,h=stage.clientHeight-30
      if(!w||h<=0)return
      const half=Math.max(1.64,1.67*h/w)
      cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
      preview.root.rotation.y=angle
      gl.setSize(w*1.5,h*1.5,false);gl.render(scene3,cam)
    }
    const parts=['衣服','髮色','膚色']
    const labels=['原色','紅','橙','黃','草綠','薄荷','晴空','海藍','紫','粉','棕','白','墨藍']
    const seenKey='island-seen-412'
    const seen=new Set()
    try{for(const n of JSON.parse(localStorage.getItem(seenKey)||'[]'))seen.add(n)}catch{}
    function rank(id){return state.own.includes(id)?0:state.prices?.[id]?1:2}
    const skinNames=['原色','杏白','淺杏','蜜桃','琥珀','棕褐']
    let channel=0
    function update(){
      const offset=choices.scrollTop
      const setIndex=IslandStyles.sets.findIndex(set=>set.every((n,j)=>n===draft[j]))
      title.textContent=slot===9?parts[channel]+'配色':slot===8?(IslandStyles.themes[setIndex]?.[0]||'自由搭配'):outfitNames[draft[slot]]+(draft[slot]?'':'這一件')
      Array.from(tabs.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===slot))
      choices.textContent=''
      function tile(key,id,name,on,pick,set){
        const b=button(choices,'',()=>{
          for(const n of set||[id])if(n>40)seen.add(n)
          try{localStorage.setItem(seenKey,JSON.stringify([...seen]))}catch{}
          pick()
        })
        if(id>40&&(set||[id]).some(n=>!seen.has(n)))add('em',b,'新')
        const locked=set?set.some(n=>!state.own.includes(n)):id&&!state.own.includes(id)
        if(id){
          if(!thumbnails.has(key))thumbnails.set(key,icon(id,144,set))
          b.append(thumbnails.get(key))
        }
        add('span',b,name)
        if(locked&&!state.prices?.[id])b.className='locked'
        if(id)add('small',b,!locked?(id>40&&IslandStyles.free.includes(id)&&!set?'直接穿':'已擁有'):state.prices?.[id]?progress(id):id>40?'驚喜款':'怎麼拿')
        b.setAttribute('aria-pressed',on)
      }
      choices.classList.toggle('palette',slot===9)
      if(slot===9){
        parts.forEach((name,j)=>button(choices,name,()=>{channel=j;choices.scrollTop=0;update()}).setAttribute('aria-pressed',j===channel))
        const row=channel===2?skinTones:fabric
        row.forEach((c,j)=>{
          const b=button(choices,'',()=>{tints[channel]=j;update()});b.className='swatch'
          add('i',b).style.background=c?'#'+c.toString(16).padStart(6,'0'):channel===2?'#fff2cf':colors[room.baseColor()]
          add('span',b,channel===2?skinNames[j]:labels[j])
          b.setAttribute('aria-pressed',tints[channel]===j)
        })
      }else if(slot===8){
        const order=IslandStyles.sets.slice(0,extended?20:12).map((set,k)=>({set,k,rank:Math.max(...set.filter(Boolean).map(rank))}))
        order.sort((a,b)=>a.rank-b.rank||Number(b.k>=12)-Number(a.k>=12)).forEach(({set,k})=>tile('s'+k,set[0],IslandStyles.themes[k][0],setIndex===k,()=>{draft=set.length===8?set.map(n=>n):[...set,...draft.slice(5)];if(set.length===8)draft[5]=0;update()},set))
      }else{
        for(const id of [...outfitSlots[slot].filter(id=>(id<=100||extended)&&(id<=40||state.free||state.extras)).sort((a,b)=>rank(a)-rank(b)),0])tile(id,id,outfitNames[id],draft[slot]===id,()=>{draft[slot]=id;update()})
      }
      choices.scrollTop=offset
      dress(preview,draft,tints);draw();controls()
    }
    const extended=state.free?world.localPlay||world.g431:state.g===431
    const names=['頭飾','臉部','背部','服裝','手拿','髮型','褲子','鞋子']
    if(state.free||state.extras)names.push('整套','配色')
    names.forEach((label,j)=>button(tabs,label,()=>{
      slot=j;angle=j===2?2.65:.32;choices.scrollTop=0;update()
    }))
    if(!extended)for(const i of [5,6,7])tabs.children[i].style.display='none'
    refresh=()=>{clock();update()}
    stage.onpointerdown=e=>{x=e.clientX;stage.setPointerCapture(e.pointerId)}
    stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId)){angle+=(e.clientX-x)*.021;x=e.clientX;draw()}}
    modal.showModal();update()
    const observer=new ResizeObserver(draw);observer.observe(stage);modal.addEventListener('close',()=>{clearInterval(timer);observer.disconnect();refresh=null},{once:true})
  }
  return {load,clear,open,sync,close,badge,hint,get showing(){return !!opening||modal?.open||notice?.open},current:()=>[items,dyes]}
}
