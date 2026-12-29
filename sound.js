// Alle Klänge entstehen live, ohne Audiodateien
let c,rum,rf,hiss,pad,br;
export function start(){
  if(c){c.resume();return}
  try{c=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=(l+.03*w)/1.03;d[i]=l*3+w*.12}
  const src=()=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.start(0,Math.random()*3);return s},G=v=>{const g=c.createGain();g.gain.value=v;g.connect(c.destination);return g};
  rum=G(0);rum._b=b;rf=c.createBiquadFilter();rf.type='lowpass';rf.frequency.value=180;src().connect(rf).connect(rum);
  hiss=G(.012);const h=c.createBiquadFilter();h.type='bandpass';h.frequency.value=420;h.Q.value=.6;src().connect(h).connect(hiss);
  pad=G(0);const pf=c.createBiquadFilter();pf.type='lowpass';pf.frequency.value=700;pf.connect(pad);for(const f of[65.4,98,130.8,164.8,196,246.9])for(const k of[-3,3]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=k*(1+f/90);const g=c.createGain();g.gain.value=.09;o.connect(g).connect(pf);o.start();const q=c.createOscillator(),qg=c.createGain();q.frequency.value=.03+f/3000;qg.gain.value=.06;q.connect(qg).connect(g.gain);q.start()}
  br=G(0);const bf=c.createBiquadFilter();bf.type='bandpass';bf.frequency.value=900;bf.Q.value=.9;const bg=c.createGain();bg.gain.value=.5;src().connect(bf).connect(bg).connect(br);const lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=.27;lg.gain.value=.5;lf.connect(lg).connect(bg.gain);lf.start();
}
const to=(g,v,t=.25)=>g&&g.gain.setTargetAtTime(v,c.currentTime,t);
export const engine=k=>{if(!c)return;to(rum,k*.9,.15);rf.frequency.setTargetAtTime(90+k*520,c.currentTime,.2)};
export const music=v=>c&&to(pad,v*.1,2);export const breath=v=>c&&to(br,v*.05,1);
export function beep(f=880,d=.12,v=.08){if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start();o.stop(t+d)}
export function thud(v=.5){if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(28,t+.5);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.7);o.connect(g).connect(c.destination);o.start();o.stop(t+.8)}
export function whoosh(){if(!c)return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=rum._b;s.loop=true;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(140,t);f.frequency.exponentialRampToValueAtTime(1500,t+2.4);f.frequency.exponentialRampToValueAtTime(160,t+6.5);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.35,t+1.6);g.gain.linearRampToValueAtTime(.0001,t+6.6);s.connect(f).connect(g).connect(c.destination);s.start();s.stop(t+6.7)}
export const stop=()=>c&&c.suspend();
