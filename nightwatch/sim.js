'use strict'
// Each game owns its PRNG and can be restored with JSON.parse.
const NW=(()=>{
  const {sin,cos,hypot,atan2,min,max,abs,round}=Math
  const origin={x:0,z:0}, dist=(a,structure=origin)=>hypot(a.x-structure.x,a.z-structure.z),angle=(a,structure)=>atan2(structure.x-a.x,structure.z-a.z)
  
  function move(actor,a,d){actor.x+=sin(a)*d;actor.z+=cos(a)*d}
  
  function random(state){return (state.seed=(Math.imul(state.seed,1664525)+1013904223)>>>0)/4294967296}
  
  function start(seed=1,difficulty=0){
    let nodes=[]
    for(let j=0;j<12;j++){let n={x:0,z:0,k:j%2,hp:6};move(n,j*Math.PI/6,7+j%3);nodes.push(n)}
    let chest={x:0,z:0,wood:seed%2===0}
    move(chest,seed%97*.39,5.5)
    return {difficulty,chest,batch:0,next:90,bonus:0,nodes,wood:10,rock:6,seed,t:0,time:0,wave:0,id:0,camp:610,p:{x:0,z:4,a:Math.PI,hp:100,energy:0,shield:0,dash:0,cd:0,guard:0,inv:0,dead:0},m:[],build:[],fx:[],zones:[],ups:Array(10).fill(0),kills:0,best:0,hit:0,combo:0,last:-99,damage:0}
  }
  
  // Monster kinds: runner, bruiser, antler king, caster, tunneller.
  // Positions use the XZ plane. Timers and cooldowns are measured in simulation ticks.
  function spawn(state,x,z,k=0){
    let hp=[42,220,6700,56,32][k];hp=round(hp*[1,1.45,1.70][state.difficulty])
    state.m.push({id:++state.id,k,x,z,hp,max:hp,a:angle({x,z},origin),cd:0,ice:0,flash:0})
  }
  
  function near(state,actor,range,a,cone=-2){
    let target
    for(let monster of state.m){
      let d=dist(monster,actor)
      if(!monster.delay&&monster.hp>0&&d<range&&(cone===-2||cos(angle(actor,monster)-a)>cone)){range=d;target=monster}
    }
    return target
  }
  
  function fx(state,type,actor,n=0,targetUnit=actor){state.fx.push({type,x:actor.x,z:actor.z,n,target:actor.id,kind:actor.k,facing:actor.a,X:targetUnit.x,Z:targetUnit.z})}
  
  function hurt(state,monster,damage,a,crit=false){
    if(monster.hp<=0||monster.delay)return
    monster.hp-=damage;monster.flash=3
    if(monster.k!==2)move(monster,a,monster.k?.04:.32)
    fx(state,crit?'crit':'hit',monster,damage)
    state.hit=max(state.hit,damage);state.best=max(state.best,++state.combo);state.last=state.t
    if([10,30,60,100].includes(state.combo))fx(state,'tier',state.p,state.combo)
    if(state.combo===100)state.shock=true
    if(monster.hp<=0){state.kills++;fx(state,'pop',monster);state.p.energy=min(100,state.p.energy+6);if(monster.k===2)state.end='守住了！'}
  }
  
  // Resolve hits in ray order. The renderer interpolates each bolt independently.
  function shoot(state,actor,direction,baseDamage){
    let end={x:actor.x,z:actor.z},len=18
    move(end,direction,len)
    let hits=[],pierce=state.ups[1]*2
    for(let monster of state.m){
      let x=monster.x-actor.x,z=monster.z-actor.z,alongRay=x*sin(direction)+z*cos(direction),offset=abs(x*cos(direction)-z*sin(direction))
      if(!monster.delay&&monster.hp>0&&alongRay>=0&&alongRay<len&&offset<[.68,1.25,1.85,.85,.7][monster.k])hits.push({monster,alongRay,offset})
    }
    hits.sort((left,right)=>left.alongRay-right.alongRay)
    for(let {monster,offset} of hits){
      let crit=monster.k===2?offset<.56&&cos(monster.a-direction)<-.35:random(state)<.14
      hurt(state,monster,baseDamage*(crit?2:1),direction,crit)
      let upgrades=state.ups
      if(upgrades[2]){monster.ice=45*upgrades[2];for(let o of state.m)if(dist(o,monster)<2.6)o.ice=32}
      if(upgrades[3]){let other=nearOther(state,monster,5);if(other){fx(state,'zap',monster,0,other);hurt(state,other,17*upgrades[3],direction)}}
      if(upgrades[4]){fx(state,'blast',monster);for(let o of state.m)if(o!==monster&&dist(o,monster)<2.7)hurt(state,o,12*upgrades[4],angle(monster,o))}
      if(upgrades[5])state.p.hp=min(100,state.p.hp+1*upgrades[5])
      if(!pierce--){end=monster;break}
    }
    fx(state,'beam',actor,actor===state.p?1:actor.k===2?2:3,end)
    if(actor.k===2&&hits.length){
      const target=hits[0].monster,bolt=state.fx[state.fx.length-1]
      bolt.X=target.x;bolt.Z=target.z;bolt.aimId=target.id
    }
  }
  
  function updatePlayer(state,input){
    let actor=state.p
    for(let key of ['shield','dash','cd','guard','inv'])if(actor[key])actor[key]--
    if(actor.dead){if(!--actor.dead)Object.assign(actor,{x:0,z:2,hp:100,inv:90});return}
    let x=input.x||0,z=input.z||0,h=hypot(x,z)
    if(input.guard&&!actor.shield){actor.guard=75;actor.shield=210;fx(state,'guard',actor)}
    if(input.dash&&!actor.dash){actor.dash=90;actor.inv=14;actor.dir=h?atan2(x,z):actor.a;fx(state,'dash',actor)}
    if(actor.dash>81)move(actor,actor.dir,.46)
    else if(h)move(actor,atan2(x,z),.19*min(h,1))
    if(dist(actor)>13)move(actor,angle(actor,origin),dist(actor)-13)
    if(input.a!=null)actor.a=input.a
    else if(h&&!input.fire)actor.a=atan2(x,z)
    if(!state.wave){
      if(state.chest&&dist(actor,state.chest)<1.5){
        state[state.chest.wood?'wood':'rock']+=8;fx(state,'loot',actor,+!state.chest.wood);state.chest=null
      }
      if(input.place&&valid(state,input.place)){
        let {x,z,k}=input.place,[w,r]=cost[k]
        state.wood-=w;state.rock-=r;state.build.push({x,z,k,hp:[200,999,100][k],cd:0});fx(state,'build',input.place)
      }
      if((input.fire||input.tap)&&!actor.cd){
        let n=state.nodes.filter(n=>n.hp&&dist(actor,n)<3.6).sort((a,structure)=>dist(actor,a)-dist(actor,structure))[0]
        actor.cd=9;fx(state,'swing',actor)
        if(n){actor.a=angle(actor,n);n.hp--;let perfect=input.tap&&state.t%24<7;state[n.k?'rock':'wood']+=perfect?5:2;fx(state,perfect?'perfect':'mine',n,n.k)}
      }
      return
    }
    if(input.fire&&!actor.cd){
      let monster=near(state,actor,13,actor.a,input.a==null?.1:.988)
      if(!monster&&input.a==null)monster=near(state,actor,13)
      if(monster)actor.a=angle(actor,monster)
      let upgrades=state.ups,power=actor.energy>=100
      if(power){actor.energy=0;fx(state,'blast',actor)}
      actor.cd=6-upgrades[6]
      let d=22+upgrades[1]*3+upgrades[2]*6+upgrades[5]*4+upgrades[9]*10+upgrades[6]*4
      shoot(state,actor,actor.a,power?d*3:d)
      for(let j=1;j<=upgrades[0]+power;j++)for(let sign of [-1,1])shoot(state,actor,actor.a+j*sign*.34,6)
    }
  }
  const cost=[[4,0],[2,3],[6,5]]
  const cards=['散射｜左右各加一道光箭','穿透｜多穿兩隻，傷害加 3','霜箭｜緩速，傷害加 6','連鎖閃電｜跳電再打 17','爆裂｜周圍敵人受傷 12','吸血｜命中回血 1，傷害加 4','疾速｜連射與弩砲加速','炎環｜每秒灼燒附近敵人','星靈｜召喚浮游弩助戰','烈焰衝刺｜震燃周圍並留火，傷害加 10']
  
  function valid(state,structure){return cost[structure.k]&&state.wood>=cost[structure.k][0]&&state.rock>=cost[structure.k][1]&&dist(structure)>1.4&&dist(structure)<10&&dist(structure,state.p)<5&&!state.build.some(o=>dist(o,structure)<1.9)&&!state.nodes.some(o=>o.hp&&dist(o,structure)<1.6)}
  
  function nearOther(state,monster,r){let o;for(let m of state.m)if(m!==monster&&m.hp>0&&dist(m,monster)<r){o=m;r=dist(m,monster)}return o}
  
  function strike(state,targetUnit,monster,damage){
    damage=round(damage*[.88,1.34,1.50][state.difficulty]);if(targetUnit===origin){state.camp-=damage;fx(state,'camp',targetUnit,damage,monster)}
    else if(targetUnit===state.p){
      if(targetUnit.inv||targetUnit.dead)return
      if(targetUnit.guard){targetUnit.guard=0;targetUnit.inv=32;move(monster,angle(targetUnit,monster),3);fx(state,'guard',targetUnit);hurt(state,monster,60,angle(targetUnit,monster));return}
      state.damage+=damage;targetUnit.hp-=damage;targetUnit.inv=18;fx(state,'ouch',targetUnit,damage,monster)
      if(targetUnit.hp<=0){targetUnit.dead=300;state.camp-=65}
    }else {targetUnit.shake=7;targetUnit.hp-=damage;fx(state,'chip',targetUnit,damage)}
  }
  
  function warning(state,targetUnit,r,d,monster){state.zones.push({x:targetUnit.x,z:targetUnit.z,r,d,t:33,id:monster.id});fx(state,'warn',targetUnit)}
  
  function updateMonster(state,monster){
    if(monster.hp<=0)return
    let actor=state.p,kind=monster.k
    if(monster.delay){monster.delay--;return}
    if(kind!==2&&dist(monster)>2.2){
      for(const other of state.m){
        if(other.id===monster.id||other.delay)continue
        const dx=monster.x-other.x,dz=monster.z-other.z
        const gap=kind===1||other.k===1?2.65:1.86
        if(abs(dx)>gap||abs(dz)>gap)continue
        const separation=Math.sqrt(dx*dx+dz*dz)
        if(separation<gap)move(monster,atan2(dx,dz),min(.046,(gap-separation)*.08))
      }
    }
    if(monster.pounce)monster.pounce--;if(monster.cd)monster.cd--
    if(monster.flash)monster.flash--
    if(monster.ice)monster.ice--
    if(monster.lift){monster.lift--;return}
    let targetUnit=!actor.dead&&dist(monster,actor)<(kind===2?16:5)&&monster.id%3!==0?actor:origin
    if(kind===2){
      monster.a=angle(monster,actor)
      if(monster.arrival){monster.arrival--;move(monster,angle(monster,origin),.067);return}
      if(!monster.summon&&monster.hp<monster.max*.5){monster.summon=true;monster.roar=44;monster.cast=5;monster.cd=64;fx(state,'boss',monster)}
      if(monster.roar){if(!--monster.roar)pack(state,10,0);return}
      if(!monster.cd){
        monster.cd=monster.summon?91:128
        monster.cast=(monster.sequence||0)%4+1
        monster.sequence=(monster.sequence||0)+1
        monster.lift=33
        const mark=(at,radius,damage,extra={})=>{
          warning(state,at,radius,damage,monster)
          Object.assign(state.zones[state.zones.length-1],extra)
        }
        switch(monster.cast){
          case 1:
            for(let j=-1;j<=1;j++)mark({x:actor.x+4*j,z:actor.z},2.25,32)
            break
          case 2:mark(monster,9,28,{ring:true,struck:[]});break
          case 3:mark(monster,1.3,34,{beam:true,aim:monster.a});break
          case 4:mark(origin,3.4,34);mark(actor,2.6,27);break
        }
      }
      if(dist(monster)>4)move(monster,angle(monster,origin),.044)
      return
    }
    if(kind===4)targetUnit=origin
    if(kind===3&&dist(monster)<8){
      monster.a=angle(monster,origin)
      if(!monster.cd){monster.cd=85;warning(state,origin,1.8,15,monster);Object.assign(state.zones[state.zones.length-1],{orb:true,fromX:monster.x,fromZ:monster.z})}
      return
    }
    if(kind!==4)for(let structure of state.build)if(structure.hp>0&&structure.k!==1&&dist(monster,structure)<1.65){targetUnit=structure;break}
    monster.a=angle(monster,targetUnit)
    if(dist(monster,targetUnit)>(targetUnit===actor?1.05:1.48)+(kind===1?.4:0))move(monster,monster.a+(dist(monster)>6?.38*sin(monster.id*5+state.t*.031):0),(kind===1?.047:kind===4?.122:.084)*(monster.ice?.35:1))
    else if(!monster.cd){
      monster.cd=kind===1?66:39
      if(kind===1){warning(state,targetUnit,2, targetUnit===actor?25:48,monster);monster.lift=33}
      else {monster.pounce=10;strike(state,targetUnit,monster,8)}
    }
  }
  
  function pack(state,n,big){
    for(let j=0;j<n;j++){
      let a=Math.PI+(j%2?1:-1)*(.08+((j*.618+random(state)*.19)%1)*1.94)
      if(state.wave>1&&j%5===0)a=random(state)*1.8-.9
      let r=13+random(state)*5
      spawn(state,sin(a)*r,cos(a)*r,j<big?1:state.wave===2&&j===2?3:state.wave===3&&j%7===4?4:0)
      state.m[state.m.length-1].delay=Math.floor(j/9)*7
      if(state.wave===3&&j===0){let elite=state.m[state.m.length-1];elite.elite=true;elite.hp=elite.max*=1.5}
    }
  }
  
  // The only authoritative transition. A card choice consumes no game time.
  function step(state,input={}){
    state.fx=[]
    if(state.end)return
    if(state.choice){
      if(state.choice.includes(input.pick)){state.ups[input.pick]++;state.choice=null;state.wave++;state.time=0;state.batch=0;state.next=90}
      return
    }
    if(!state.wave&&[0,1,2].includes(input.difficulty))state.difficulty=input.difficulty
    state.t++;state.time++;if(state.bonus)state.bonus--
    if(!state.wave&&(input.night||state.time>=1200)){state.wave=1;state.time=0}
    let tick=state.time,wave=state.wave,actor=state.p,upgrades=state.ups
    if(wave&&wave<4&&state.batch<4&&tick>=state.next){
      pack(state,wave===3&&!state.batch?36:4+wave*2,wave===1?0:wave-1)
      state.batch++;state.next=tick+225
    }
    if(wave===4&&tick===1){spawn(state,0,-16,2);state.m[state.m.length-1].arrival=76;fx(state,'boss',origin)}
    if(state.t-state.last>48)state.combo=0
    updatePlayer(state,input)
    if(!wave)return
    for(let structure of state.build){
      if(structure.shake)structure.shake--;if(structure.cd){structure.cd--;continue}
      if(structure.k===2){let monster=near(state,structure,10);if(monster){structure.a=angle(structure,monster);shoot(state,structure,structure.a,15);structure.cd=29-upgrades[6]*6}}
      if(structure.k===1)for(let monster of state.m)if(dist(structure,monster)<1.5){hurt(state,monster,32,angle(structure,monster));structure.cd=20}
    }
    if(!actor.dead){
      if(upgrades[8]&&tick%19===0){let pet={x:actor.x+1,z:actor.z},monster=near(state,pet,14);if(monster)shoot(state,pet,angle(pet,monster),15*upgrades[8])}
      if(upgrades[7]&&tick%30===0){fx(state,'ring',actor);for(let monster of state.m)if(dist(monster,actor)<5)hurt(state,monster,21*upgrades[7],angle(actor,monster))}
      if(upgrades[9]&&(actor.dash===90||actor.guard===75)){fx(state,'ring',actor);for(let monster of state.m)if(dist(monster,actor)<5)hurt(state,monster,55*upgrades[9],angle(actor,monster))}
      if(upgrades[9]&&actor.dash>81&&tick%3===0)state.zones.push({x:actor.x,z:actor.z,t:90,fire:true,r:1.5})
    }
    if(state.shock){state.shock=false;fx(state,"nova",actor);for(let monster of state.m)hurt(state,monster,80,angle(actor,monster))}
    for(let monster of state.m)updateMonster(state,monster)
    for(let zone of state.zones){
      zone.t--
      if(zone.fire){if(zone.t%15===0)for(let monster of state.m)if(dist(monster,zone)<zone.r)hurt(state,monster,16*upgrades[9],angle(zone,monster));continue}
      let monster=state.m.find(m=>m.id===zone.id&&m.hp>0)
      if(!monster){zone.t=0;continue}
      if(zone.ring||zone.beam){
        if(zone.t<=0){
          if(!zone.t)fx(state,'slam',zone,zone.r)
          for(const [index,target] of [origin,actor,...state.build].entries()){
            if(target.k===1)continue
            const distance=dist(target,zone),offset=angle(zone,target)-zone.aim
            if(zone.ring){
              if(zone.struck.includes(index)||abs(distance+zone.t*.42)>.65)continue
              zone.struck.push(index)
            }else if(cos(offset)<0||abs(sin(offset)*distance)>zone.r)continue
            strike(state,target,monster,zone.d)
          }
        }
        continue
      }
      if(!zone.t){
        fx(state,'slam',zone,zone.r)
        for(let targetUnit of [origin,actor,...state.build])if(dist(zone,targetUnit)<zone.r&&targetUnit.k!==1)strike(state,targetUnit,monster,zone.d)
      }
    }
    state.zones=state.zones.filter(zone=>zone.ring?zone.t> -22:zone.t>0)
    state.build=state.build.filter(structure=>structure.hp>0)
    state.m=state.m.filter(monster=>monster.hp>0)
    if(state.camp<=0)state.end='營火熄滅'
    if(wave<4&&state.batch&&!state.m.length&&!state.end){
      if(tick+90<state.next){state.next=tick+90;state.bonus=40;actor.energy=min(100,actor.energy+18)}
      if(state.batch<4)return
      state.choice=[]
      while(state.choice.length<3){let k=Math.floor(random(state)*10);if(!state.choice.includes(k))state.choice.push(k)}
    }
  }
  return {start,spawn,step,near,dist,angle,valid,cards,cost}
})()
if(typeof module!=='undefined')module.exports=NW
