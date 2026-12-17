'use strict';
(() => {
  // Traditional tunes in eighth notes. A token is scale degree[:eighths], or r (rest).
  // Jingle Bells includes the complete verse and both halves of the familiar refrain.
  const dash = [
    '-3:2 2:2 1:2 0:2', '-3:6 -3 -3', '-3:2 2:2 1:2 0:2', '-2:8',
    '-2:2 3:2 2:2 1:2', '-1:6 r -1', '4:2 4:2 3:2 1:2', '2:6 r -3',
    '-3:2 2:2 1:2 0:2', '-3:6 r -3', '-3:2 2:2 1:2 0:2', '-2:6 r -2',
    '-2:2 3:2 2:2 1:2', '4:2 4:2 4:2 4:2', '5:2 4:2 3:2 1:2', '0:4 4:4'
  ];
  const jingleHook = [
    '2:2 2:2 2:4', '2:2 2:2 2:4', '2:2 4:2 0:3 1', '2:8',
    '3:2 3:2 3:3 3', '3:2 2:2 2:2 2 2'
  ];
  // Deck the Halls (Nos Galan), all four phrases including the sung fa-la refrains.
  const holly = ['4:3 3 2:2 1:2', '0:2 1:2 2:2 0:2', '1 2 3 1 2:3 1', '0:2 -1:2 0:4'];
  const scores = [
    {
      title:'Jingle Bells', key:67, bpm:124, beats:4, lead:'keys', bell:.020, gain:.78,
      sections:[
        {name:'verse', bars:dash},
        {name:'refrain', bars:[...jingleHook, '2:2 1:2 1:2 2:2', '1:4 4:4',
          ...jingleHook, '4:2 4:2 3:2 1:2', '0:4 r:4']}
      ],
      roots:[0,0,0,3,1,4,4,0,0,0,0,3,1,0,4,0,0,0,0,0,3,0,1,4,0,0,0,0,3,0,4,0]
    },
    {
      title:'Deck the Halls', key:65, bpm:112, beats:4, lead:'flute', bell:.027, gain:.64,
      sections:[
        {name:'verse-and-refrain',bars:[...holly,...holly]},
        {name:'bridge',bars:['1:3 2 3:2 1:2','2:3 3 4:2 1:2','2 3 4:2 5 6 7:2','6:2 5:2 4:4']},
        {name:'final-refrain',bars:['4:3 3 2:2 1:2','0:2 1:2 2:2 0:2','5 5 5 5 4:3 3','2:2 1:2 0:4']}
      ],
      roots:[0,0,4,0,0,0,4,0,4,0,3,0,0,0,3,0]
    }
  ];

  function compile(score,scale){
    const subdivision=30/score.bpm, barTicks=score.beats*2;
    const notes=[], events=[];
    let bar=0;
    const pitch=(degree,octaves=0)=>score.key+scale[(degree%7+7)%7]+12*(Math.floor(degree/7)+octaves);
    const add=(tick,i,m,l,v)=>events.push({time:tick*subdivision,i,m,l,v:v*score.gain});
    for(const section of score.sections){
      for(const line of section.bars){
        const base=bar*barTicks,root=score.roots[bar++];
        let tick=0;
        for(const token of line.split(' ')){
          const [degree,length='1']=token.split(':'),dur=Number(length);
          if(degree!=='r'){
            const m=pitch(Number(degree));
            notes.push({tick:base+tick,dur,m,section:section.name});
            add(base+tick,score.lead,m,dur*.94,tick===0?.095:.08);
            if(tick===0)add(base+tick,'bell',m+12,1,score.bell);
          }
          tick+=dur;
        }
        if(tick!==barTicks)throw new Error(score.title+' bar '+bar+' has '+tick+' ticks');
        add(base,'bass',pitch(root,-2),3,.084);
        add(base+4,'bass',pitch(root+4,-2),3,.069);
        for(const off of [2,6]){
          add(base+off,'pluck',pitch(root+2,-1),1,.027);
          add(base+off,'pluck',pitch(root+4,-1),1,.022);
        }
        if(score.lead==='keys')for(const off of [1,3,5,7])add(base+off,'shaker',0,1,.013);
      }
    }
    if(bar!==score.roots.length)throw new Error(score.title+' incomplete harmony');
    return {title:score.title,subdivision,barTicks,bars:bar,ticks:bar*barTicks,notes,
      duration:bar*barTicks*subdivision,events:events.sort((a,b)=>a.time-b.time)};
  }

  const tracks=g=>scores.map(score=>compile(score,g.scales.maj));
  function playlist(tracks){
    let duration=0;
    const events=[];
    for(const [track,song] of tracks.entries()){
      for(const event of song.events)events.push({...event,track,time:duration+event.time,subdivision:song.subdivision});
      duration+=song.duration+.8;
    }
    return {duration,events};
  }

  function music({platform,playing,paused=()=>false,context}){
    const synth=window.BGM_AUDIO;
    if(!synth)return null;
    let arrangement, ac, bus, interval=0, timeOrigin=null, offset=0, index=0, round=0, level=1;
    const bank=.5, lookahead=.23;
    const eligible=()=>{
      const p=platform();
      return playing()&&!document.hidden&&p?.xmasOn?.()===true;
    };
    const muted=()=>{if(platform()?.snd?.()===false)return true;try{return localStorage.getItem('cg601_bgmOff')==='1'}catch(e){return false}};
    function disconnect(){
      if(timeOrigin!==null){
        offset=Math.max(0,ac.currentTime-timeOrigin)%arrangement.duration;
        timeOrigin=null;
      }
      if(bus){bus.disconnect();bus=null}
    }
    function stop(){
      clearInterval(interval);interval=0;disconnect();
    }
    function tick(){
      if(!eligible()){stop();return}
      if(ac.state!=='running'||muted()||paused()){disconnect();return}
      arrangement ||= playlist(tracks(synth));
      if(!bus){
        bus=ac.createGain();bus.gain.value=bank*level;bus.connect(ac.destination);
        timeOrigin=ac.currentTime+.04-offset;
        index=arrangement.events.findIndex(e=>e.time>=offset);
        round=0;
        if(index<0){index=0;round=1}
      }
      const horizon=ac.currentTime+lookahead;
      while(true){
        const event=arrangement.events[index],at=timeOrigin+round*arrangement.duration+event.time;
        if(at>=horizon)return;
        if(at>=ac.currentTime-.015)synth.play(ac,bus,event,Math.max(at,ac.currentTime),event.subdivision);
        if(++index===arrangement.events.length){index=0;round++}
      }
    }
    function start(){
      if(interval||!eligible()||muted()&&!ac)return;
      try{
        const AC=window.AudioContext||window.webkitAudioContext;
        ac ||= context?context():AC?new AC():null;
        if(!ac)return;
        if(ac.state==='suspended')ac.resume().catch(()=>{});
        interval=setInterval(tick,50);
        tick();
      }catch(e){stop()}
    }
    function duck(value){
      level=value;
      if(bus)bus.gain.setTargetAtTime(bank*value,ac.currentTime,.075);
    }
    document.addEventListener('pointerdown',start);
    document.addEventListener('keydown',start);
    document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
    window.addEventListener('storage',e=>{
      if(e.key==='cg601_bgmOff')muted()?stop():start();
    });
    window.addEventListener('pagehide',()=>{
      stop();
      if(!context&&ac)ac.close().catch(()=>{});
      ac=null;
    });
    window.addEventListener('pageshow',start);
    return {start,stop,duck};
  }
  window.XMAS_CAROLS=Object.freeze({tracks,playlist,music});
})();
