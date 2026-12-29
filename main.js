import * as T from './three.module.min.js';
import {makeStars,makeSun,makePad,makeEarth,makeMoon,makeGround,latlon,orient,tex,puffT,loader} from './scenery.js';
import {makeShip,makeToys,makeFlag,EYE} from './ship.js';
import {makeTour} from './tour.js';
import * as A from './sound.js';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{clamp,lerp,smoothstep:sst}=T.MathUtils,D2=Math.PI/180;
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.xr.enabled=true;R.xr.setReferenceSpaceType('local');R.xr.setFramebufferScaleFactor(1.15);document.body.prepend(R.domElement);
const scene=new T.Scene();scene.background=new T.Color(0);
const cam=new T.PerspectiveCamera(75,1,.1,70000),rig=new T.Group();rig.add(cam);scene.add(rig);
const SUN1=V(-.62,.5,.6).normalize(),SUN2=V(-.86,.3,.4).normalize(),sun=SUN1.clone();
const key=new T.DirectionalLight('#fff4e2',2.6),fill=new T.HemisphereLight('#bcd6f5','#6b6a66',1);scene.add(key,key.target,fill);
const sky=new T.Group();scene.add(sky);const stars=makeStars(),sunS=makeSun();sky.add(stars,sunS);
const dn=tex('dust_n.jpg',false,true);
const pad=makePad(sun),earth=makeEarth(sun),moon=makeMoon(sun,dn),ground=makeGround(SUN2,dn);scene.add(pad,earth,earth.atm,moon,ground);
const tour=makeTour(sun,R);scene.add(tour.root);
const ship=makeShip(),toys=makeToys(),flag=makeFlag();scene.add(ship,flag);ship.cab.add(toys);flag.visible=false;
// Vorbeiziehender Staub im Flug, Staub bei der Landung
const streak=(()=>{const n=260,p=new Float32Array(n*6);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=6+Math.random()*50,z=-Math.random()*300;p.set([Math.cos(a)*r,Math.sin(a)*r,z,Math.cos(a)*r,Math.sin(a)*r,z-2.5],i*6)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
  const o=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{s:{value:0},a:{value:0}},vertexShader:`uniform float s;varying float f;void main(){vec3 p=position;float z=mod(p.z+s+300.,300.)-260.;f=smoothstep(-260.,-150.,z)*smoothstep(40.,10.,z);p.z=z;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying float f;uniform float a;void main(){gl_FragColor=vec4(vec3(.6,.75,1.)*f*a,1.);}`}));o.frustumCulled=false;scene.add(o);return o})();
const dust=[];for(let i=0;i<30;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffT,transparent:true,depthWrite:false,opacity:0,color:'#b5afa6',rotation:i}));s.userData={a:i*2.4,p:i/30};s.visible=false;scene.add(s);dust.push(s)}
// Fußspuren
const FN=160,foot=new T.InstancedMesh(new T.PlaneGeometry(.15,.36).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;void main(){vec2 q=v*2.-1.;q.x/=.78+.22*smoothstep(-.6,.5,q.y);float e=smoothstep(1.,.86,pow(abs(q.x),3.)+pow(abs(q.y),4.));gl_FragColor=vec4(0.02,.02,.02,e*(.5+.3*step(.5,fract(v.y*7.))));}`}),FN);foot.count=0;foot.frustumCulled=false;scene.add(foot);let fi=0;
// Blende
const fadeM=new T.MeshBasicMaterial({color:0,transparent:true,opacity:0,side:T.BackSide,depthTest:false,depthWrite:false}),fade=new T.Mesh(new T.SphereGeometry(.6,16,12),fadeM);fade.renderOrder=999;cam.add(fade);
// Textanzeige
const cc=document.createElement('canvas');cc.width=1024;cc.height=256;const cx=cc.getContext('2d'),ctx=new T.CanvasTexture(cc);ctx.colorSpace=T.SRGBColorSpace;ctx.generateMipmaps=false;ctx.minFilter=T.LinearFilter;
const cap=new T.Mesh(new T.PlaneGeometry(1.2,.3),new T.MeshBasicMaterial({map:ctx,transparent:true,depthTest:false,depthWrite:false}));cap.renderOrder=900;scene.add(cap);let capKey='',capA=0,capT=0,capHold=0;
function say(t,sub='',hold=7,speak=true){const k=t+'|'+sub;capHold=hold;if(k===capKey){capT=0;return}capKey=k;capT=0;cx.clearRect(0,0,1024,256);cx.textAlign='center';cx.shadowColor='#000';cx.shadowBlur=14;cx.fillStyle='rgba(8,16,26,.62)';cx.beginPath();cx.roundRect(12,12,1000,232,26);cx.fill();cx.shadowBlur=0;
  const fit=(s,w,y,z,f)=>{do{cx.font=w+' '+z+'px "Segoe UI",Roboto,sans-serif';z-=2}while(cx.measureText(s).width>940&&z>20);cx.fillStyle=f;cx.fillText(s,512,y)};fit(t,'700',sub?112:146,62,'#fff');if(sub)fit(sub,'500',190,42,'#ffcf8f');ctx.needsUpdate=true;
  if(speak&&playing)try{const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));if(v){u.voice=v;u.lang='de-DE';u.rate=.98;speechSynthesis.cancel();speechSynthesis.speak(u)}}catch{}}
// ---------- Eingabe ----------
const inp={mx:0,my:0,rx:0,ry:0,hold:false},ui={mx:0,my:0,hold:false,keys:{}},ctl=[];let yaw=0,pitch=0,playing=false,isXR=false;
for(let i=0;i<2;i++){const c=R.xr.getController(i),g=R.xr.getControllerGrip(i),h=R.xr.getHand(i);rig.add(c,g,h);const o={c,g,h,sel:false,grab:null,src:null,snap:false,b:[]};ctl.push(o);
  const gm=new T.MeshStandardMaterial({color:'#e7e9ea',roughness:.7}),gl=new T.Group();const m=new T.Mesh(new T.CapsuleGeometry(.036,.06,6,14),gm);m.rotation.x=.9;gl.add(m);const f=new T.Mesh(new T.TorusGeometry(.043,.011,8,20),new T.MeshStandardMaterial({color:'#d9722c'}));f.position.set(0,-.018,.05);f.rotation.x=-.2;gl.add(f);g.add(gl);o.gl=gl;
  o.hm=new T.InstancedMesh(new T.SphereGeometry(1,10,8),gm,25);o.hm.frustumCulled=false;o.hm.visible=false;scene.add(o.hm);
  c.addEventListener('connected',e=>{o.src=e.data});c.addEventListener('disconnected',()=>{o.src=null;o.sel=false;o.grab=null});
  c.addEventListener('selectstart',()=>{o.sel=true;if(grab(o))return;if(P==='eva'&&o.src?.hand&&o.src.handedness==='left')plant();else action()});c.addEventListener('selectend',()=>{o.sel=false;drop(o)});
  c.addEventListener('squeezestart',()=>{if(!grab(o)&&P==='eva')plant()});c.addEventListener('squeezeend',()=>drop(o))}
const handPos=o=>{const j=o.src?.hand&&o.h.joints?.['index-finger-tip'];return(j||o.g).getWorldPosition(V())};
function grab(o){if(!toys.visible)return false;const p=handPos(o);let b=null,d=.16;for(const t of toys.items){const k=t.getWorldPosition(V()).distanceTo(p);if(k<d){d=k;b=t}}if(!b)return false;o.grab=b;o.last=p;o.off=b.getWorldPosition(V()).sub(p);o.vel=V();pulse(.3,40);return true}
function drop(o){if(o.grab){o.grab.userData.v.copy(o.vel).clampLength(0,1.2);o.grab=null}}
function pulse(k,ms){for(const o of ctl)try{o.src?.gamepad?.hapticActuators?.[0]?.pulse(k,ms)}catch{}}
function readXR(dt){inp.mx=inp.my=inp.rx=inp.ry=0;inp.hold=false;
  for(const o of ctl){const g=o.src?.gamepad;if(o.sel&&!o.grab)inp.hold=true;if(!g||o.src.hand)continue;const x=g.axes[2]||0,y=g.axes[3]||0,dz=v=>Math.abs(v)<.15?0:v;if(o.src.handedness==='left'){inp.mx=dz(x);inp.my=dz(y)}else{inp.rx=dz(x);inp.ry=dz(y)}
    [4,5].forEach(b=>{const p=!!g.buttons[b]?.pressed;if(p&&!o.b[b])b===5?skip():action(true);o.b[b]=p})}}
function readFlat(){const k=ui.keys,ax=(a,b)=>(k[a]?1:0)-(k[b]?1:0);inp.mx=clamp(ui.mx+ax('KeyD','KeyA')+ax('ArrowRight','ArrowLeft'),-1,1);inp.my=clamp(ui.my+ax('KeyS','KeyW')+ax('ArrowDown','ArrowUp'),-1,1);inp.rx=0;inp.ry=ax('KeyF','KeyR');inp.hold=ui.hold||!!k.Space}
// ---------- Ablauf ----------
let ti=0,P='pad',t=0,alt=0,vy=0,thr=0,shake=0,orb=0,auto=true,vh=V(),score='',jumpV=0,air=0,stepD=0,steps=0,tN=0,lastCount=99,flown=0,said={};
const E0=latlon(28.5,-80.6),E1=latlon(50.5,9),qE=orient(E0,E1),arc=Math.acos(E0.dot(E1)),qM=orient(latlon(-18,-45),latlon(8,30)),XA=V(1,0,0),qx=new T.Quaternion();
const once=(k,f)=>{if(!said[k]){said[k]=1;f()}};
const bare=()=>isXR&&ctl.some(o=>o.src?.hand),press=()=>bare()?'Daumen und Zeigefinger zusammendrücken':isXR?'Trigger drücken':'Knopf drücken';
function go(p){if(p==='warp'){if(P==='tour')ti++;else if(P==='orbit')ti=0}P=p;t=0;said={};shake=0;thr=0;
  const st={pad:'A',count:'A',ascent:'A',space:'B',orbit:'B',warp:'W',tour:'T',cruise:'C',lunar:'M',land:'D',landed:'D',eva:'D'}[p];
  pad.visible=st==='A';tour.sky.visible=st!=='A'&&!(st==='T'&&tour.S[ti].noStars);tour.sky.material.color.setScalar(st==='D'?.25:1);tour.tun.visible=st==='W';tour.iss.visible=p==='orbit';
  earth.visible='BCD'.includes(st);earth.atm.visible=earth.visible;moon.visible=st==='C'||st==='M';ground.visible=st==='D';
  sun.copy(st==='D'?SUN2:SUN1);tour.show(st==='T'?ti:-1);if(st==='W')tour.preload(ti);sunS.position.copy(sun).multiplyScalar(29000);sunS.visible=st!=='A'&&st!=='W'&&!(st==='T'&&(tour.S[ti].hot||tour.S[ti].noStars));stars.visible=st!=='A'&&st!=='W'&&!(st==='T'&&tour.S[ti].noStars);key.color.set(st==='T'&&tour.S[ti].hot?'#ffb070':'#fff4e2');stars.material.uniforms.a.value=st==='D'?.35:st==='B'?0:1;
  fill.intensity=st==='A'?1.1:st==='D'?.28:.45;key.intensity=st==='D'?3:2.6;
  ship.rocket.visible=st==='A'||p==='space';ship.rocket.position.set(0,0,0);ship.rocket.rotation.set(0,0,0);ship.lander.visible=!ship.rocket.visible;if(p!=='landed'&&p!=='eva')ship.position.set(0,0,0);
  toys.visible=st==='C'||st==='T'||st==='W'||p==='orbit'||st==='M';streak.visible=st==='C'||st==='T';ground.mark.visible=true;
  if(st!=='D'||p==='land'){flag.visible=false;foot.count=0;fi=0;dust.forEach(d=>d.visible=false)}
  if(st==='A'){ship.position.y=40;pad.smoke.forEach(s=>s.visible=false)}
  if(p==='pad'){alt=0;yaw=pitch=0;rig.rotation.y=0;lastCount=99;A.music(0);A.breath(0);say('Willkommen an Bord',press()+' für den Countdown',1e9)}
  if(p==='count'){say('Alle Systeme bereit','Lehn dich zurück',6)}
  if(p==='space'){say('Wir sind über den Wolken','Schau nach unten und zum Horizont')}
  if(p==='orbit'){alt=400;ti=0;say('Triebwerk aus. Schwerelos.','Greif dir die Ente');A.music(1)}
  if(p==='warp'){alt=0;A.music(1);A.whoosh();say(ti<tour.S.length?'Sprung: '+tour.S[ti].name:'Sprung: zurück zur Erde','',5,false)}
  if(p==='tour'){A.music(1);const n=tour.S[ti].say[0];say(n[1],n[2],8)}
  if(p==='cruise'){say('Wieder zu Hause. Kurs auf den Mond','384.400 km liegen vor uns');A.music(1)}
  if(p==='lunar'){say('Mondumlauf erreicht','Unter dir liegen die Krater');A.music(.7)}
  if(p==='land'){A.music(.25);ship.position.set(90,950,820);vy=-24;vh.set(0,0,-16);auto=true;say('Landeanflug',bare()?'Autopilot lenkt, Finger zusammendrücken bremst':isXR?'Linker Stick lenkt, Trigger bremst':'Stick lenkt, Knopf halten bremst',9)}
  if(p==='landed'){thr=0;A.music(.5);alt=0}
  if(p==='eva'){A.breath(1);A.music(.35);const s=ship.position;rig.rotation.y=0;yaw=pitch=0;let x=s.x+2.6,z=s.z+9;rig.position.set(x,ground.H(x,z)+1.65,z);air=0;jumpV=0;steps=0;say('Du stehst auf dem Mond',bare()?'Finger zusammendrücken: rechts springen, links Fahne':isXR?'Stick: gehen · Trigger: springen · Greiftaste: Fahne':'Stick: gehen · Knöpfe: springen und Fahne',12)}
  $('act').textContent={pad:'Countdown starten',orbit:'Zur großen Reise',land:'Bremsen',landed:'Aussteigen',eva:'Springen'}[p]||'';$('act').hidden=!$('act').textContent;$('flag').hidden=p!=='eva';$('stick').style.visibility=p==='land'||p==='eva'?'visible':'hidden';$('skip').textContent=p==='eva'?'Neu starten':'Überspringen';placeShip();
}
const NEXT={pad:'count',count:'ascent',ascent:'space',space:'orbit',cruise:'lunar',lunar:'land',land:'landed',landed:'eva',eva:'pad'};
const next=()=>{if(P==='orbit')return'warp';if(P==='warp')return ti<tour.S.length?'tour':'cruise';if(P==='tour')return'warp';return NEXT[P]};
let cut=null;function trans(p,col=0){if(cut)return;cut={p,k:0,col,done:false}}
function skip(){if(!playing||cut)return;if(P==='land'){ship.position.set(0,0,0);settle(1);return}A.beep(500,.08);trans(next(),P==='orbit'||P==='tour'?0xcfe2ff:0)}
function action(btn){if(!playing||cut)return;
  if(P==='pad'){A.beep(1200,.15);go('count')}else if(P==='orbit'&&t>4)trans(next(),0xcfe2ff);else if(P==='landed'&&t>3)trans('eva');else if(P==='eva'&&air<=0){jumpV=2.5;air=.001}}
function plant(){if(P!=='eva')return;const d=cam.getWorldDirection(V()).setY(0).normalize(),p=cam.getWorldPosition(V()).addScaledVector(d,1.9);p.y=ground.H(p.x,p.z)-.12;flag.position.copy(p);flag.rotation.y=Math.atan2(d.x,d.z)+Math.PI;flag.position.addScaledVector(V(Math.cos(flag.rotation.y),0,-Math.sin(flag.rotation.y)),-.4);flag.visible=true;A.thud(.35);pulse(.7,120);say('Deine Fahne steht!','',5)}
function settle(v){const p=ship.position,off=Math.hypot(p.x,p.z);p.y=ground.H(p.x,p.z)+3.55;go2landed(v,off)}
function go2landed(v,off){const p=ship.position.clone();go('landed');ship.position.copy(p);placeShip();A.thud(v>3?1:.5);pulse(1,250);shake=v>3?.02:.008;score=v>3?'Harte Landung, aber alles heil':off<13?'Perfekt im Zielkreis gelandet!':'Sanft gelandet, '+Math.round(off)+' m vom Ziel';say('Kontakt! Triebwerk aus.',score,5)}
function placeShip(){if(P!=='eva')rig.position.set(ship.position.x,ship.position.y+EYE,ship.position.z)}
const footM=new T.Matrix4(),footQ=new T.Quaternion();
function footprint(x,z,a){const s=(fi%2?1:-1)*.13,px=x+Math.cos(a)*s,pz=z-Math.sin(a)*s;footQ.setFromAxisAngle(V(0,1,0),a);footM.compose(V(px,ground.H(px,pz)+.012,pz),footQ,V(1,1,1));foot.setMatrixAt(fi%FN,footM);fi++;foot.count=Math.min(fi,FN);foot.instanceMatrix.needsUpdate=true}
function update(dt){
  t+=dt;tN+=dt;tour.tick(dt);if(isXR)readXR(dt);else readFlat();
  if(cut){cut.k+=dt/(cut.done?.9:.7);fadeM.color.set(cut.col);if(!cut.done&&cut.k>=1){go(cut.p);cut.done=true;cut.k=0}fadeM.opacity=cut.done?1-cut.k:cut.k;if(cut.done&&cut.k>=1)cut=null}else if(P!=='ascent')fadeM.opacity=0;
  const S=ship.position;let speed=0;
  if(P==='pad'||P==='count'){
    if(P==='count'){const n=Math.ceil(11-t);if(n!==lastCount&&n<=10&&n>0){lastCount=n;say(String(n),n<=3?'Zündung':'',2);A.beep(n<=3?1100:800)}
      if(t>8){thr=clamp((t-8)/3,0,1)*.8;shake=thr*.0035;smoke(t-8)}if(t>=11){lastCount=99;const sm=t-8;go('ascent');pad.t0=sm;say('Abheben!','',5)}}}
  else if(P==='ascent'){const a=Math.min(3+t*.35,9);thr=1;speed=3*t+.175*t*t;S.y=40+1.5*t*t+.0583*t**3;alt=S.y-40;shake=.004;smoke(3+t);if(alt>220)once('a',()=>say('Der Turm liegt unter uns','Schau nach unten!',5));
    pad.sky.position.y=S.y;pad.sky.material.uniforms.h.value=clamp(alt/2200,0,1);if(!cut){fadeM.color.set('#eef3f7');fadeM.opacity=sst(alt,1450,2050)}if(alt>2080&&!cut){cut={p:'space',k:1,col:0xeef3f7,done:false}}}
  else if(P==='space'){const k=clamp(t/36,0,1);alt=14+(400-14)*k*k*(3-2*k);orb=k*k*.16;thr=t<17?.75:t<20?0:.45*(1-sst(t,31,35));shake=thr*.002;speed=2500+5180*k;
    stars.material.uniforms.a.value=sst(alt,40,220);earth.u.haze.value=.5*(1-sst(alt,14,150));
    if(t>18){once('s',()=>{say('Stufentrennung','Die Rakete fällt zurück');A.thud(.9);pulse(.9,200);ship.lander.visible=true});const q=t-18;ship.rocket.position.set(q*.35,-1.2-q*2-q*q*1.6,-q*.6);ship.rocket.rotation.z=q*.04;ship.rocket.visible=q<14}
    if(t>27)once('e',()=>say('Das ist die Erde','So sieht sie aus 400 km Höhe aus'));if(t>=36)go('orbit')}
  else if(P==='orbit'){speed=7680;orb=.16+(arc-.16)*(1-Math.exp(-t/16));if(t>9)once('i',()=>say('Rechts: die Raumstation ISS','Sie ist so groß wie ein Fußballfeld'));if(t>23)once('d',()=>say('Unter uns: Europa','Wir fliegen auf Deutschland zu'));if(t>34)once('g',()=>say('Bereit für die große Reise?',press(),1e9));
    const q=clamp((t-5)/26,0,1);tour.iss.position.set(75,-6,lerp(-700,260,q));tour.iss.rotation.set(.15,.5,.1);tour.iss.visible=q>0&&q<1;if(t>50&&!cut)trans(next(),0xcfe2ff)}
  else if(P==='warp'){thr=.55*Math.min(1,t);shake=.0015;speed=0;tour.tun.material.uniforms.a.value=Math.min(1,t);if(t>5.5&&!cut)trans(next(),0xcfe2ff)}
  else if(P==='tour'){const s=tour.S[ti];thr=0;speed=0;tour.update(ti,t,dt);for(const n of s.say)if(t>n[0])once('y'+n[0],()=>say(n[1],n[2],8));streak.material.uniforms.s.value+=dt*60;streak.material.uniforms.a.value=.22;if(t>=s.dur&&!cut)trans(next(),0xcfe2ff)}
  else if(P==='cruise'){const k=clamp(t/36,0,1),e=k*k*(3-2*k);thr=t<7?1-sst(t,5,7):0;shake=thr*.002;speed=10800*(1-e*.75);flown=e;
    streak.material.uniforms.s.value+=dt*lerp(150,40,k);streak.material.uniforms.a.value=.5*(1-sst(t,29,36));
    if(t>10)once('b',()=>say('Triebwerk aus','Rechts hinter uns wird die Erde kleiner'));if(t>21)once('m',()=>say('Der Mond kommt näher','Noch 60.000 km'));
    const ea=Math.asin(1)*.62*Math.pow(1-e,2.2)+.028;earth.put(V(.78,-.3,-.5).normalize().multiplyScalar(22000),22000*Math.sin(ea));earth.quaternion.copy(qE).premultiply(qx.setFromAxisAngle(XA,1.2+t*.004));
    const ma=.012+.62*Math.pow(e,2.6);moon.position.copy(V(-.12,.1,-1).normalize().multiplyScalar(24000));moon.scale.setScalar(24000*Math.sin(ma));moon.rotation.set(0,-1.35+t*.002,0);moon.material.uniforms.near.value=0;if(k>=1)trans('lunar')}
  else if(P==='lunar'){const k=clamp(t/24,0,1);alt=lerp(190,70,k);speed=1680;moon.scale.setScalar(1737);moon.position.set(0,-1737-alt,0);moon.quaternion.copy(qM).premultiply(qx.setFromAxisAngle(XA,t*.022));moon.material.uniforms.near.value=.3;thr=t>18?.4*sst(t,18,20):0;shake=thr*.0015;if(t>12)once('q',()=>say('Wir bremsen ab','Gleich übernimmst du die Landung'));if(k>=1)trans('land')}
  else if(P==='land'){const gy=ground.H(S.x,S.z)+3.55;alt=S.y-gy;const mv=Math.hypot(inp.mx,inp.my);if(mv>.2&&auto){auto=false;say('Du steuerst','Ziel: der orange Ring',4)}
    let c=-clamp(alt*.075+1,1.2,26);if(inp.hold)c*=.3;c+=-inp.ry*(inp.ry>0?9:16);c=clamp(c,-32,6);if(alt>1000)c=Math.min(c,-2);
    const mh=lerp(4,22,clamp(alt/250,0,1)),w=auto?V(-S.x*.11,0,-S.z*.11).clampLength(0,20):V(inp.mx*mh,0,inp.my*mh);
    vh.lerp(w,1-Math.exp(-dt*1.4));const o=vy;vy=lerp(vy,c,1-Math.exp(-dt*1.8));thr=clamp(.35+(vy-o)/dt*.12+(inp.hold?.25:0),.12,1);
    S.x+=vh.x*dt;S.z+=vh.z*dt;S.y+=vy*dt;const r=Math.hypot(S.x,S.z),lim=140+alt*1.2;if(r>lim){S.x*=lim/r;S.z*=lim/r}
    ship.cab.rotation.set(0,0,0);speed=Math.hypot(vy,vh.x,vh.z)*3.6;shake=thr*.0012;for(const s of ship.sticks)s.rotation.set(inp.my*.35,0,-inp.mx*.35);
    if(alt<300)once('3',()=>say('300 Meter','',3));if(alt<100)once('1',()=>say('100 Meter',Math.hypot(S.x,S.z)<14?'Genau über dem Ziel':'',3));if(alt<28)once('0',()=>say('Staub wirbelt auf','',3));
    dustUp(alt<32?1-alt/36:0,gy-3.4);if(S.y<=ground.H(S.x,S.z)+3.55)settle(-vy)}
  else if(P==='landed'){dustUp(Math.max(0,1-t/3),S.y-3.4);shake*=Math.exp(-dt*3);if(t>5)once('o',()=>say('Willkommen auf dem Mond',press()+' zum Aussteigen',1e9))}
  else if(P==='eva')walk(dt);
  // Erde je nach Abschnitt
  if(P==='space'||P==='orbit'){earth.put(V(0,-6371-alt,0),6371);earth.quaternion.copy(qE).premultiply(qx.setFromAxisAngle(XA,orb));if(P==='orbit'){earth.u.haze.value=0;stars.material.uniforms.a.value=1}tour.sky.material.color.setScalar(stars.material.uniforms.a.value);earth.atm.material.uniforms.k.value=1}
  if(ground.visible){earth.put(V(.36,.42,-.8).normalize().multiplyScalar(24000).add(V(S.x,0,S.z)),24000*Math.sin(.062));earth.u.haze.value=0;earth.quaternion.setFromEuler(new T.Euler(.3,-1.9+tN*.004,.2));ground.u.ship.value.set(S.x,S.y-1,S.z+.3);ground.u.fire.value=P==='land'?thr:0;ground.lamp.color.setHSL(.09,1,.35+.35*Math.abs(Math.sin(tN*2.2)))}
  if(P==='cruise')earth.u.haze.value=0;earth.u.drift.value=tN*.00008;
  ship.cab.position.set((Math.random()-.5)*shake,(Math.random()-.5)*shake,0);
  for(const f of[ship.f1,ship.f2]){f.material.uniforms.k.value=thr*(f===ship.f1&&P==='space'&&t>17?0:1);f.material.uniforms.t.value=tN;f.scale.set(1,.5+thr*.6+Math.random()*.1,1)}
  A.engine(P==='eva'?0:thr);if(thr>.3&&isXR&&Math.random()<dt*12)pulse(thr*.35,60);
  placeShip();const hp=rig.position;key.position.copy(hp).addScaledVector(sun,50);key.target.position.copy(hp);sky.position.copy(hp);tour.sky.position.copy(hp);earth.atm.position.copy(hp);streak.position.copy(hp);
  toyStep(dt);hands();caption(dt);dash(speed);
}
function smoke(q){for(const s of pad.smoke){const u=s.userData,k=Math.max(0,q-u.r*1.6);s.visible=k>0&&k<22;if(!s.visible)continue;const d=(6+75*u.d*(1-Math.exp(-k*.35)));s.position.set(Math.cos(u.a)*d,4+k*1.6*u.r+u.r*8,Math.sin(u.a)*d);s.scale.setScalar(14+k*4.5);s.material.opacity=Math.min(1,k*1.5)*Math.max(0,1-k/22)*.8}}
function dustUp(k,y){for(const s of dust){const u=s.userData;u.p=(u.p+.011*(.6+k))%1;s.visible=k>.01;s.position.set(ship.position.x+Math.cos(u.a)*(2+u.p*26),y+.4+u.p*2.2,ship.position.z+.45+Math.sin(u.a)*(2+u.p*26));s.scale.setScalar(3+u.p*12);s.material.opacity=k*.4*Math.sin(u.p*3.14)}}
function walk(dt){
  const f=cam.getWorldDirection(V()).setY(0).normalize(),r=V(-f.z,0,f.x),p=rig.position,h=cam.getWorldPosition(V()),hx=h.x-p.x,hz=h.z-p.z;
  const d=f.multiplyScalar(-inp.my).addScaledVector(r,inp.mx).clampLength(0,1);let sp=air>0?2.6:1.9;
  const hand=isXR&&ctl.some(o=>o.src?.hand);if(hand&&air>0)d.copy(cam.getWorldDirection(V()).setY(0).normalize()),sp=1.6;
  let nx=h.x+d.x*sp*dt,nz=h.z+d.z*sp*dt;const S=ship.position,dx=nx-S.x,dz=nz-S.z-.45,q=Math.hypot(dx,dz);if(q<3.7){nx=S.x+dx/q*3.7;nz=S.z+.45+dz/q*3.7}const o=Math.hypot(nx,nz);if(o>230){nx*=230/o;nz*=230/o}
  if(air<=0&&d.length()>.1){stepD+=Math.hypot(nx-h.x,nz-h.z);if(stepD>.62){stepD=0;footprint(nx,nz,Math.atan2(-d.x,-d.z));A.thud(.06)}}
  if(air>0||jumpV>0){air+=jumpV*dt;jumpV-=1.62*dt;if(air<=0){air=0;jumpV=0;A.thud(.2);pulse(.4,60);const a=Math.atan2(-d.x,-d.z);footprint(nx,nz,a);footprint(nx,nz,a)}}
  p.x=nx-hx;p.z=nz-hz;p.y=lerp(p.y-air0,ground.H(nx,nz)+1.65,1-Math.exp(-dt*12))+air;air0=air;
  if(isXR&&!hand){if(Math.abs(inp.rx)>.6&&!walk.s){walk.s=1;const a=-Math.sign(inp.rx)*30*D2;p.sub(V(nx,p.y,nz)).applyAxisAngle(V(0,1,0),a).add(V(nx,p.y,nz));rig.rotation.y+=a}else if(Math.abs(inp.rx)<.3)walk.s=0}
  if(t>14)once('h',()=>say('Über dem Mondlander steht die Erde',isXR&&!bare()?'Taste B startet den Flug neu':'',8));
}
let air0=0;
function toyStep(dt){if(!toys.visible)return;const M=V(0,EYE,0);for(const o of ctl)if(o.grab){const p=handPos(o);o.vel.lerp(p.clone().sub(o.last).divideScalar(Math.max(dt,.004)),.3);o.last=p;o.grab.position.copy(ship.cab.worldToLocal(p.add(o.off.multiplyScalar(.9))))}
  for(const q of toys.items){if(ctl.some(o=>o.grab===q))continue;const u=q.userData;q.position.addScaledVector(u.v,dt);q.rotation.x+=u.w.x*dt;q.rotation.y+=u.w.y*dt;q.rotation.z+=u.w.z*dt;const d=q.position.clone().sub(M),l=d.length();if(l>1.45||q.position.y<.65){const n=l>1.45?d.divideScalar(-l):V(0,1,0);if(u.v.dot(n)<0)u.v.reflect(n).multiplyScalar(.7);q.position.addScaledVector(n,.004)}if(u.v.length()>.03)u.v.multiplyScalar(1-.15*dt)}}
const jm=new T.Matrix4(),jq=new T.Quaternion();
function hands(){for(const o of ctl){const h=isXR&&o.src?.hand&&o.h.joints;o.hm.visible=!!h;o.gl.visible=!h&&isXR;if(!h)continue;let i=0;for(const k in o.h.joints){const j=o.h.joints[k];if(i<25){const r=(j.jointRadius||.008)*1.15;jm.compose(j.getWorldPosition(V()),jq,V(r,r,r));o.hm.setMatrixAt(i++,jm)}}o.hm.count=i;o.hm.instanceMatrix.needsUpdate=true}}
const cw=V(),cd=V();let cy=0;
function caption(dt){capT+=dt;const want=playing&&capT<capHold?1:0;capA+=clamp(want-capA,-dt*2,dt*4);cap.material.opacity=capA;cap.visible=capA>.01;
  cam.getWorldPosition(cw);if(P==='eva'){cam.getWorldDirection(cd);const a=Math.atan2(-cd.x,-cd.z);let d=a-cy;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>.45)cy+=d*(1-Math.exp(-dt*3))}else cy=rig.rotation.y;
  const n=!isXR&&cam.aspect<1?.72:1;cap.scale.setScalar(n);cap.position.set(cw.x-Math.sin(cy)*1.6,(P==='eva'?cw.y:rig.position.y)-(P==='eva'?.42:P==='tour'?.42:.2),cw.z-Math.cos(cy)*1.6);cap.rotation.set(-.12,cy,0,'YXZ')}
const dx=ship.cv.getContext('2d');let dT=0;const NAME={pad:'Startplatz',count:'Countdown',ascent:'Aufstieg',space:'Aufstieg',orbit:'Erdumlauf',warp:'Sprung',cruise:'Flug zum Mond',lunar:'Mondumlauf',land:'Landung',landed:'Gelandet',eva:'Ausstieg'};
function dash(v){if(performance.now()-dT<160||P==='eva')return;dT=performance.now();const g=dx,n=(x,d=0)=>x.toLocaleString('de-DE',{maximumFractionDigits:d,minimumFractionDigits:d});g.fillStyle='#08131d';g.fillRect(0,0,1024,340);g.textAlign='left';const T1=(s,x,y,z,c='#dff0fb',w=600)=>{g.font=w+' '+z+'px "Segoe UI",Roboto,sans-serif';g.fillStyle=c;g.fillText(s,x,y)};
  const W=P==='warp'||P==='tour',ts=W&&tour.S[ti];T1(P==='tour'?ts.name:NAME[P],40,66,44,'#ffb14a',700);const km=P==='space'||P==='orbit'||P==='lunar';T1(W?'Von der Erde':P==='cruise'?'Bis zum Mond':'Höhe',40,124,26,'#86a7bd');T1(W?(ts?ts.km:'384.400 km'):P==='cruise'?n(384400*(1-flown))+' km':n(Math.max(0,alt))+(km?' km':' m'),40,182,W?44:58);T1('Tempo',40,234,26,'#86a7bd');T1(W?(P==='warp'?'Sprungantrieb':'Vorbeiflug'):n(v)+(km||P==='cruise'?(P==='lunar'?' m/s':P==='cruise'?' m/s':' m/s'):' km/h'),40,292,W?44:58);
  if(P==='land'){g.save();g.translate(520,176);g.strokeStyle='#2c556f';g.lineWidth=2;for(const r of[45,90,135]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.beginPath();g.moveTo(-140,0);g.lineTo(140,0);g.moveTo(0,-140);g.lineTo(0,140);g.stroke();const s=ship.position,r=Math.hypot(s.x,s.z),k=r?Math.min(130,Math.sqrt(r)*7)/r:0;g.strokeStyle='#ffb14a';g.lineWidth=6;g.beginPath();g.arc(-s.x*k,-s.z*k,14,0,7);g.stroke();g.fillStyle='#dff0fb';g.beginPath();g.arc(0,0,7,0,7);g.fill();g.restore();T1('Ziel '+n(r)+' m',710,66,34,'#ffb14a');T1('Sinken '+n(-vy,1)+' m/s',710,116,34,-vy>3&&alt<20?'#ff7468':'#dff0fb')}
  else{const M=tour.S.length+4,i=W?3+Math.min(ti,M-5):{pad:0,count:0,ascent:1,space:1,orbit:2}[P]??M-1,X=j=>410+j*254/(M-1);g.strokeStyle='#2c556f';g.lineWidth=5;g.beginPath();g.moveTo(X(0),170);g.lineTo(X(M-1),170);g.stroke();for(let j=0;j<M;j++){g.fillStyle=j<=i?'#ffb14a':'#2c556f';g.beginPath();g.arc(X(j),170,j===i?13:5,0,7);g.fill()}T1('Erde',X(0)-24,226,26,'#86a7bd');T1('Mond',X(M-1)-40,226,26,'#86a7bd');T1('Kabine 21 °C',710,66,34);T1('Sauerstoff 98 %',710,116,34)}
  T1('Schub',710,188,26,'#86a7bd');g.fillStyle='#17303f';g.fillRect(710,204,270,28);g.fillStyle='#ffb14a';g.fillRect(710,204,270*clamp(thr,0,1),28);T1(P==='land'?(auto?'Autopilot aktiv':'Handsteuerung'):'Systeme normal',710,288,32,'#6fdc9c');ship.ct.needsUpdate=true}
// ---------- Rahmen ----------
function size(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?88:72;cam.updateProjectionMatrix();stars.material.uniforms.px.value=Math.min(devicePixelRatio,2)*.85}addEventListener('resize',()=>isXR||size());size();
let last=0;function frame(now){const dt=Math.min((now-last)/1000||.016,.05);last=now;if(!isXR){cam.position.set(0,0,0);cam.rotation.set(pitch,yaw,0,'YXZ')}if(!frame.hold)update(dt);R.render(scene,cam)}
R.setAnimationLoop(frame);
let pid=null,lx,ly;R.domElement.addEventListener('pointerdown',e=>{pid=e.pointerId;lx=e.clientX;ly=e.clientY});addEventListener('pointermove',e=>{if(e.pointerId!==pid||!playing)return;yaw+=(e.clientX-lx)*.004;pitch=clamp(pitch+(e.clientY-ly)*.004,-1.45,1.45);lx=e.clientX;ly=e.clientY});addEventListener('pointerup',e=>{if(e.pointerId===pid)pid=null});
const st=$('stick'),mvS=e=>{const b=st.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/42,y=(e.clientY-b.top-b.height/2)/42;const l=Math.max(1,Math.hypot(x,y));ui.mx=x/l;ui.my=y/l;$('knob').style.transform=`translate(${ui.mx*32}px,${ui.my*32}px)`};st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);mvS(e)};st.onpointermove=e=>{if(st.hasPointerCapture(e.pointerId))mvS(e)};st.onpointerup=st.onpointercancel=()=>{ui.mx=ui.my=0;$('knob').style.transform=''};
$('act').onpointerdown=e=>{ui.hold=true;$('act').setPointerCapture(e.pointerId);action()};$('act').onpointerup=$('act').onpointercancel=()=>ui.hold=false;$('act').onclick=e=>{if(e.detail===0)action()};$('skip').onclick=skip;$('flag').onclick=()=>plant();
addEventListener('keydown',e=>{if(!playing||e.target.tagName==='BUTTON'&&e.code==='Space')return;ui.keys[e.code]=true;if(!e.repeat){if(e.code==='Space')action();if(e.code==='KeyN')skip();if(e.code==='KeyF')plant()}});addEventListener('keyup',e=>ui.keys[e.code]=false);
function begin(){playing=true;$('start').hidden=true;A.start();go('pad')}
$('flat').onclick=()=>{begin();$('play').hidden=false;go('pad')};
let ses=null;$('vr').onclick=async()=>{A.start();try{ses=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['hand-tracking']});isXR=true;await R.xr.setSession(ses);R.xr.setFoveation(.7);stars.material.uniforms.px.value=1.5;cam.position.set(0,0,0);ses.addEventListener('end',()=>{isXR=false;ses=null;playing=false;$('start').hidden=false;$('play').hidden=true;A.stop();try{speechSynthesis.cancel()}catch{}go('pad');size()});ses.addEventListener('visibilitychange',()=>ses&&(ses.visibilityState==='hidden'?A.stop():A.start()));begin()}catch(e){isXR=false;$('hint').textContent='VR ließ sich nicht starten: '+e.message}};
go('pad');cap.visible=false;
const ready=async()=>{$('flat').disabled=false;let ok=false;try{ok=!!navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr')}catch{}$('vr').textContent=ok?'In VR starten':'VR nicht verfügbar';$('vr').disabled=!ok;
  $('hint').textContent=ok?'Am besten im Sitzen. Controller oder bloße Hände, beides geht.':'Hier siehst du die Vorschau. Für VR öffnest du die Seite im Browser deiner Quest.';window.__ready=true};
let once1=false;T.DefaultLoadingManager.onLoad=()=>{if(!once1){once1=true;ready()}};T.DefaultLoadingManager.onError=u=>{$('hint').textContent='Datei fehlt: '+u};
window.__m={tour,go(p,i=0){ti=i;playing=true;$('start').hidden=true;$('play').hidden=false;cut=null;go(p)},run(s){for(let i=0;i<s*30;i++)update(1/30)},look(y,p){yaw=y;pitch=p},frame,ship,ground,rig,plant,inp:ui,info:()=>({P,t,alt,vy,score,auto,calls:R.info.render.calls,tris:R.info.render.triangles})};
