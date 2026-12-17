'use strict';
/* Shared synthesizer. The platform and seasonal arrangements use the same instruments. */
(() => {
const BGM_SC={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10],hmin:[0,2,3,5,7,8,11]};
const midiHz=m=>440*Math.pow(2,(m-69)/12);
let bgmNoise=null;
function bgmNoiseBuf(a){
  if(bgmNoise&&bgmNoise.sampleRate===a.sampleRate) return bgmNoise;
  const b=a.createBuffer(1,Math.round(a.sampleRate*0.5),a.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  return bgmNoise=b;
}
/* 一個音：起音 att 秒到 vol，維持到 hold，再 rel 秒淡掉 */
function bgmOsc(a,out,type,f,t,vol,att,hold,rel,o2){
  const o=a.createOscillator(), g=a.createGain(); o.type=type; o.frequency.setValueAtTime(f,t);
  if(o2&&o2.slide) { o.frequency.setValueAtTime(f*o2.slide,t); o.frequency.exponentialRampToValueAtTime(f,t+0.07); }
  if(o2&&o2.drop) o.frequency.exponentialRampToValueAtTime(o2.drop,t+(o2.dropT||0.12));
  if(o2&&o2.det) o.detune.setValueAtTime(o2.det,t);
  let node=o;
  if(o2&&o2.lp){ const fl=a.createBiquadFilter(); fl.type='lowpass'; fl.frequency.setValueAtTime(o2.lp,t); fl.Q.value=o2.q||0.7; o.connect(fl); node=fl; }
  node.connect(g); g.connect(out);
  const h=Math.max(t+att+0.001,t+hold);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+att);
  if(hold>att+0.01) g.gain.setValueAtTime(vol,h);
  g.gain.exponentialRampToValueAtTime(0.0001,h+rel);
  o.start(t); o.stop(h+rel+0.05);
}
function bgmNoiseHit(a,out,t,vol,dur,ftype,freq,q){
  const s=a.createBufferSource(), fl=a.createBiquadFilter(), g=a.createGain();
  s.buffer=bgmNoiseBuf(a); fl.type=ftype; fl.frequency.value=freq; fl.Q.value=q||0.7;
  s.connect(fl); fl.connect(g); g.connect(out);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.003); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.start(t); s.stop(t+dur+0.02);
}
/* 樂器（全部是簡單合成音色） */
function bgmPlay(a,out,e,t,sd){
  const f=e.m?midiHz(e.m):0, v=e.v, d=Math.max(0.06,(e.l||1)*sd);
  t+=e.off||0;
  switch(e.i){
    case 'bell': bgmOsc(a,out,'sine',f,t,v,0.004,0.004,1.1); bgmOsc(a,out,'sine',f*4,t,v*0.16,0.002,0.002,0.22); bgmOsc(a,out,'sine',f*2,t,v*0.22,0.003,0.003,0.5); break;
    case 'mallet': bgmOsc(a,out,'sine',f,t,v,0.003,0.003,0.42); bgmOsc(a,out,'sine',f*4,t,v*0.3,0.002,0.002,0.06); break;
    case 'steel': bgmOsc(a,out,'sine',f,t,v,0.004,0.004,0.5); bgmOsc(a,out,'triangle',f*2,t,v*0.25,0.003,0.003,0.25); bgmOsc(a,out,'sine',f*3.02,t,v*0.12,0.002,0.002,0.12); break;
    case 'pluck': bgmOsc(a,out,'triangle',f,t,v,0.003,0.003,Math.min(0.45,d+0.15)); bgmOsc(a,out,'sine',f*2,t,v*0.25,0.002,0.002,0.12); break;
    case 'keys': bgmOsc(a,out,'triangle',f,t,v,0.004,Math.min(d*0.7,0.25),0.35); bgmOsc(a,out,'sine',f*2,t,v*0.3,0.003,0.003,0.3); break;
    case 'chip': bgmOsc(a,out,'square',f,t,v*0.55,0.003,d*0.8,0.04); break;
    case 'brass': bgmOsc(a,out,'sawtooth',f,t,v*0.7,0.03,d*0.8,0.1,{lp:1600}); bgmOsc(a,out,'sawtooth',f,t,v*0.4,0.03,d*0.8,0.1,{lp:1600,det:9}); break;
    case 'flute': bgmOsc(a,out,'sine',f,t,v,0.06,d*0.85,0.15); bgmOsc(a,out,'triangle',f*2,t,v*0.08,0.06,d*0.85,0.12); break;
    case 'zheng': bgmOsc(a,out,'triangle',f,t,v,0.003,0.003,0.9,{slide:1.03}); bgmOsc(a,out,'sine',f*2,t,v*0.3,0.003,0.003,0.45); break;
    case 'bass': bgmOsc(a,out,'triangle',f,t,v,0.006,d*0.85,0.06); break;
    case 'sbass': bgmOsc(a,out,'sawtooth',f,t,v*0.75,0.005,d*0.75,0.06,{lp:520,q:2}); break;
    case 'pad': bgmOsc(a,out,'sawtooth',f,t,v,0.35,d-0.2,0.6,{lp:900,det:-7}); bgmOsc(a,out,'sawtooth',f,t,v,0.35,d-0.2,0.6,{lp:900,det:7}); break;
    case 'kick': bgmOsc(a,out,'sine',150,t,v,0.003,0.003,0.24,{drop:42,dropT:0.13}); break;
    case 'snare': bgmNoiseHit(a,out,t,v,0.16,'bandpass',1900,0.8); bgmOsc(a,out,'triangle',190,t,v*0.5,0.002,0.002,0.08); break;
    case 'clap': [0,0.012,0.026].forEach(k=>bgmNoiseHit(a,out,t+k,v,0.09,'bandpass',1300,1.2)); break;
    case 'hat': bgmNoiseHit(a,out,t,v,0.045,'highpass',7500); break;
    case 'shaker': bgmNoiseHit(a,out,t,v,0.08,'highpass',5200); break;
    case 'wood': bgmOsc(a,out,'sine',1050,t,v,0.002,0.002,0.07); bgmOsc(a,out,'sine',1600,t,v*0.4,0.002,0.002,0.035); break;
    case 'tick': bgmOsc(a,out,'square',2100,t,v*0.5,0.001,0.001,0.02); break;
    case 'tom': bgmOsc(a,out,'sine',200,t,v,0.003,0.003,0.3,{drop:95,dropT:0.25}); break;
  }
}
window.BGM_AUDIO = Object.freeze({scales:BGM_SC,play:bgmPlay,noiseHit:bgmNoiseHit});
})();
