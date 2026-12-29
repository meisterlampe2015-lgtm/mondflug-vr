import * as T from './three.module.min.js';
import {U,V,makeWater,setDepth,rng} from './water.js';
import {loadModels} from './models.js';
import {loadTex} from './reef.js';
import {makeDive} from './dive.js';
import {makeSub,makeRov,EYE} from './sub.js';
import {hb,topAt,floorH,HOLE,HALL,LAND,END,YT} from './titanic.js';
import * as A from './sound.js';
const $=i=>document.getElementById(i),{clamp,lerp,smoothstep:sst}=T.MathUtils,D2=Math.PI/180;
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.domElement.addEventListener('webglcontextlost',()=>window.__fail?.('Die Grafik wurde vom Gerät gestoppt, vermutlich wegen zu wenig Speicher.'));R.xr.enabled=true;R.xr.setReferenceSpaceType('local');R.xr.setFramebufferScaleFactor(1);document.body.prepend(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(75,1,.08,950),rig=new T.Group();rig.add(cam);scene.add(rig);
const key=new T.DirectionalLight('#fff',2),fill=new T.HemisphereLight('#bfe6f2','#33505c',1),cabL=new T.PointLight('#ffd9a8',.6,4,1.5);scene.add(key,key.target,fill);
const water=makeWater(scene),sub=makeSub(),rov=makeRov();scene.add(sub);sub.cab.add(cabL);cabL.position.set(0,1.9,.5);cam.add(rov);rov.visible=false;
const fadeM=new T.MeshBasicMaterial({color:0,transparent:true,opacity:0,side:T.BackSide,depthTest:false,depthWrite:false}),fade=new T.Mesh(new T.SphereGeometry(.5,16,12),fadeM);fade.renderOrder=999;cam.add(fade);
// ---------- Textanzeige ----------
const cc=document.createElement('canvas');cc.width=1024;cc.height=256;const cx=cc.getContext('2d'),ctx=new T.CanvasTexture(cc);ctx.colorSpace=T.SRGBColorSpace;ctx.generateMipmaps=false;ctx.minFilter=T.LinearFilter;
const cap=new T.Mesh(new T.PlaneGeometry(1.2,.3),new T.MeshBasicMaterial({map:ctx,transparent:true,depthTest:false,depthWrite:false}));cap.renderOrder=900;scene.add(cap);let capKey='',capA=0,capT=0,capHold=0;
function say(t,sub='',hold=7,speak=true){const k=t+'|'+sub;capHold=hold;if(k===capKey){capT=0;return}capKey=k;capT=0;cx.clearRect(0,0,1024,256);cx.textAlign='center';cx.fillStyle='rgba(4,20,30,.66)';cx.beginPath();cx.roundRect(12,12,1000,232,26);cx.fill();
  const fit=(s,w,y,z,f)=>{do{cx.font=w+' '+z+'px "Segoe UI",Roboto,sans-serif';z-=2}while(cx.measureText(s).width>940&&z>20);cx.fillStyle=f;cx.fillText(s,512,y)};fit(t,'700',sub?112:146,62,'#fff');if(sub)fit(sub,'500',190,42,'#ffd98a');ctx.needsUpdate=true;
  if(speak&&playing)try{const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));if(v){u.voice=v;u.lang='de-DE';u.rate=.98;speechSynthesis.cancel();speechSynthesis.speak(u)}}catch{}}
// ---------- Eingabe ----------
const inp={mx:0,my:0,rx:0,ry:0,hold:false},ui={mx:0,my:0,hold:false,keys:{}},ctl=[];let yaw=0,pitch=0,playing=false,isXR=false;
for(let i=0;i<2;i++){const c=R.xr.getController(i),g=R.xr.getControllerGrip(i),h=R.xr.getHand(i);rig.add(c,g,h);const o={c,g,h,sel:false,src:null,b:[]};ctl.push(o);
  const gm=new T.MeshStandardMaterial({color:'#1d2a30',roughness:.8}),gl=new T.Group(),m=new T.Mesh(new T.CapsuleGeometry(.036,.06,6,14),gm);m.rotation.x=.9;gl.add(m);const f=new T.Mesh(new T.TorusGeometry(.043,.011,8,20),new T.MeshStandardMaterial({color:'#f0c530'}));f.position.set(0,-.018,.05);f.rotation.x=-.2;gl.add(f);g.add(gl);o.gl=gl;
  o.hm=new T.InstancedMesh(new T.SphereGeometry(1,10,8),gm,25);o.hm.frustumCulled=false;o.hm.visible=false;scene.add(o.hm);
  c.addEventListener('connected',e=>{o.src=e.data});c.addEventListener('disconnected',()=>{o.src=null;o.sel=false});c.addEventListener('selectstart',()=>{o.sel=true;action()});c.addEventListener('selectend',()=>o.sel=false)}
function pulse(k,ms){for(const o of ctl)try{o.src?.gamepad?.hapticActuators?.[0]?.pulse(k,ms)}catch{}}
function readXR(){inp.mx=inp.my=inp.rx=inp.ry=0;inp.hold=false;for(const o of ctl){const g=o.src?.gamepad;if(o.sel)inp.hold=true;if(!g||o.src.hand)continue;const x=g.axes[2]||0,y=g.axes[3]||0,dz=v=>Math.abs(v)<.15?0:v;if(o.src.handedness==='left'){inp.mx=dz(x);inp.my=dz(y)}else{inp.rx=dz(x);inp.ry=dz(y)}
    [4,5].forEach(b=>{const p=!!g.buttons[b]?.pressed;if(p&&!o.b[b])b===5?skip():action();o.b[b]=p})}}
function readFlat(){const k=ui.keys,ax=(a,b)=>(k[a]?1:0)-(k[b]?1:0);inp.mx=clamp(ui.mx+ax('KeyD','KeyA'),-1,1);inp.my=clamp(ui.my+ax('KeyS','KeyW'),-1,1);inp.rx=ax('ArrowRight','ArrowLeft');inp.ry=ax('ArrowDown','ArrowUp')+ax('KeyF','KeyR');inp.hold=ui.hold||!!k.Space}
const bare=()=>isXR&&ctl.some(o=>o.src?.hand),press=()=>bare()?'Daumen und Zeigefinger zusammendrücken':isXR?'Trigger drücken':'Knopf drücken';
// ---------- Ablauf ----------
let dive,ti=0,P='top',t=0,tN=0,said={},depth=0,vd=0,murk=0,auto=true,score='',idle=0,thr=0,hdg=0,sinkF=0,feedA=0,nextPing=9,creakT=8,hintT=0;const vel=V(),pos=sub.position,base=V();
const once=(k,f)=>{if(!said[k]){said[k]=1;f()}};
function go(p){P=p;t=0;said={};thr=0;const st=dive.S[ti],top=p==='top'||p==='under';if(p==='free'||p==='landed'||p==='rov')if(dive.cur!==st)dive.show(ti);
  if(top){dive.show(-1);ti=0;pos.set(0,-.55,0);hdg=0;vel.set(0,0,0);yaw=pitch=0}
  if(p==='dive'){dive.show(ti);const q=st.path(0);pos.copy(q);hdg=0;const n=st.say[0];A.music(st.titanic?.5:.9)}
  if(p==='sink'){sinkF=dive.S[ti]?depth:0;A.bubbles(3);A.whoosh();const n=dive.S[ti];say(ti===0?'Wir tauchen ab':'Tiefer hinab',n.name,5,false)}
  if(p==='top'){depth=0;rov.visible=false;sub.visible=true;A.music(.5);say('Bereit zum Tauchgang?',press(),1e9);murk=0}
  if(p==='under'){say('Luken dicht. Wir tauchen ab.','Schau zu, wie das Wasser steigt',7)}
  if(p==='free'){vel.set(0,0,0);auto=true;idle=0;say('Du steuerst jetzt selbst',bare()?'Der Autopilot fliegt, Finger zusammendrücken landet':isXR?'Links: fahren · Rechts: drehen und Höhe':'Stick: fahren · Ziehen: umsehen',10)}
  if(p==='landed'){thr=0;A.thud(.6);pulse(1,220);A.creak(.05);say('Aufgesetzt!',score,5)}
  if(p==='rov'){rov.visible=true;sub.visible=true;base.copy(pos);hdg=0;yaw=pitch=0;vel.set(0,0,0);pos2.set(LAND.x-4,5,LAND.z-9);hdg=.45;idle=0;say('Du steuerst den Tauchroboter',bare()?'Finger zusammendrücken: in Blickrichtung fahren':isXR?'Links: fahren · Rechts: drehen und Höhe':'Stick: fahren in Blickrichtung',10)}else{rov.visible=false}
  water.surf.visible=top||!!(p==='dive'&&st.surf);water.surf.position.y=top?0:(st?.surf||0);water.rays.visible=top&&false;water.sky.visible=p==='top'||p==='under';
  $('act').textContent={top:'Abtauchen',dive:'Futter',free:'Landen',landed:'Roboter starten'}[p]||'';$('act').hidden=!$('act').textContent||(p==='dive'&&!FEED.has(ti));$('stick').style.visibility=p==='free'||p==='rov'?'visible':'hidden';$('skip').textContent=p==='rov'?'Neu starten':'Überspringen';place()}
const FEED=new Set([0,1]),pos2=V();
let cut=null;function trans(f,col=0){if(!cut)cut={f,k:0,col,done:false}}
function skip(){if(!playing||cut)return;A.beep(500,.08);
  if(P==='top'||P==='under')trans(()=>{ti=0;depth=10;go('dive')},0x0c5470);else if(P==='sink')t=99;else if(P==='dive'){if(ti<dive.S.length-1){ti++;go('sink')}else trans(()=>{go('free')})}else if(P==='free'){pos.set(LAND.x,floorH(LAND.x,LAND.z)+1.4,LAND.z);land(0)}else if(P==='landed')trans(()=>go('rov'));else if(P==='rov')trans(()=>go('top'),0xcfe8f0)}
function action(){if(!playing||cut)return;if(P==='top'&&t>.5){A.beep(900,.15);go('under')}else if(P==='landed'&&t>3)trans(()=>go('rov'));else if(P==='free'&&t>4){auto='land';once('L',()=>say('Autopilot landet','Lenken übernimmt wieder die Steuerung',5))}else if(P==='dive'&&FEED.has(ti))once('fd',()=>A.bubbles(1.2))}
function land(v){const d=Math.hypot(pos.x-LAND.x,pos.z-LAND.z);score=d<5.5?'Genau im Lichterkreis gelandet':'Sanft auf dem Meeresgrund, '+Math.round(d)+' m neben dem Kreis';go('landed')}
function place(){if(P==='rov'){rig.position.copy(pos2);rig.rotation.y=hdg}else{rig.position.set(pos.x,pos.y+EYE,pos.z);rig.rotation.y=hdg;sub.rotation.y=hdg;if(EYE)rig.position.set(pos.x,pos.y+EYE,pos.z)}}
// Kollision mit Wrack und Boden
function collide(p,r,small){const s=-p.z;let hit=false;
  if(small&&s>HALL.s0&&s<HALL.s1&&Math.abs(p.x)<HALL.x&&p.y<YT+.2&&p.y>HALL.y0-1.5&&p.inHall!==false){const X=HALL.x-r;p.inHall=true;p.y=Math.max(p.y,HALL.y0+r);if(p.y>YT-1.0){p.x=clamp(p.x,-HOLE.x+r,HOLE.x-r);p.z=clamp(p.z,-HOLE.s1+r,-HOLE.s0-r)}else{p.x=clamp(p.x,-X,X);p.z=clamp(p.z,-HALL.s1+r,-HALL.s0-r)}return false}
  if(small)p.inHall=undefined;
  const ov=small&&Math.abs(p.x)<HOLE.x&&s>HOLE.s0&&s<HOLE.s1;
  if(s>-r&&s<END+4+r&&!ov){const w=hb(clamp(s,0,END),clamp(p.y,0,17)),ax=Math.abs(p.x);if(ax<w+r){const tp=topAt(clamp(ax,0,w-.4),clamp(s,.6,END-.5))+r*.8;const dy=tp-p.y,dx=w+r-ax,dz=s<8?r+s:99;if(dy>0){hit=true;if(dy<=dx&&dy<=dz)p.y+=dy;else if(dz<dx)p.z=r;else p.x=(p.x<0?-1:1)*(w+r)}}}
  p.x=clamp(p.x,-52,52);p.z=clamp(p.z,-138,118);p.y=Math.min(p.y,46);const f=floorH(p.x,p.z)+(small?.6:1.35);if(p.y<f){p.y=f;return'floor'}return hit?'hull':false}
// Rundfahrt des Autopiloten um das Wrack
const TOUR=[[0,20.5,14],[-9,22,-2],[-20,21.5,-24],[-21,25.5,-48],[-10,30,-68],[0,29.5,-88],[12,29,-78],[21,24,-52],[22,18,-24],[19,12,2],[17,7,22]].map(a=>V(...a)),curve=new T.CatmullRomCurve3(TOUR);
function free(dt){const m=Math.abs(inp.mx)+Math.abs(inp.my)+Math.abs(inp.ry)+Math.abs(inp.rx);if(m>.2){if(auto===true||auto==='land')auto=false;idle=0}else idle+=dt;if(auto===false&&idle>25)auto=true;
  hdg-=inp.rx*22*D2*dt*(Math.abs(inp.rx)>.2);const want=V();
  if(auto===true){let u=free.u??0;const q=curve.getPointAt(u),d=pos.distanceTo(q);if(d<2.5)free.u=u=Math.min(1,u+dt*1.5/curve.getLength());want.copy(curve.getPointAt(Math.min(1,u+.012))).sub(pos).clampLength(0,1.75);const tg=Math.abs(pos.z+40)<34||pos.z<-60?V(0,16,clamp(pos.z,-95,-10)):V(0,14,-14),h=Math.atan2(-(tg.x-pos.x),-(tg.z-pos.z));let e=h-hdg;e=Math.atan2(Math.sin(e),Math.cos(e));if(pos.z<8)hdg+=clamp(e*.12,-7*D2,7*D2)*dt;if(u>=1)auto='land';
    if(pos.z<-4)once('n',()=>say('Reling, Anker und Ketten','Am Bug hängen rostige Eiszapfen: Rusticles',8));if(pos.z<-38&&u<.6)once('m',()=>say('Der umgestürzte Mast','Von hier wurde der Eisberg gemeldet',8));if(pos.z<-74)once('g',()=>say('Unter uns: die Große Treppe','Hier kannst du später hineintauchen',8))}
  else if(auto==='land'){const a=V(LAND.x,0,LAND.z),d=Math.hypot(pos.x-a.x,pos.z-a.z),low=floorH(pos.x,pos.z);want.set(a.x-pos.x,0,a.z-pos.z).clampLength(0,2.4);const near=Math.abs(pos.x)<hb(clamp(-pos.z,0,END),17)+5&&pos.z<4;want.y=near&&d>12?clamp(27-pos.y,-1,1.6):d>6?clamp(low+7-pos.y,-1.4,1.2):-clamp((pos.y-low)*.28,.4,1.0);if(near&&d>12&&pos.y<25)want.x=want.z=0}
  else{const f=V(-Math.sin(hdg),0,-Math.cos(hdg)),r=V(-f.z,0,f.x);want.addScaledVector(f,-inp.my*3.2).addScaledVector(r,inp.mx*2.2);want.y=-inp.ry*1.9}
  if(auto!==false&&t<3)want.multiplyScalar(t/3);vel.lerp(want,1-Math.exp(-dt*1.1));pos.addScaledVector(vel,dt);thr=clamp(vel.length()/3.2,0,1);const sp=vel.y,h=collide(pos,2.7);if(h==='hull'){once('hu'+Math.floor(t/12),()=>{A.creak(.1);pulse(.6,150);say('Vorsicht, Abstand halten','',3)});vel.multiplyScalar(.6)}else if(h==='floor'&&t>5&&(auto==='land'||sp<-.15))land(-sp)}
function robot(dt){const m=Math.abs(inp.mx)+Math.abs(inp.my)+Math.abs(inp.ry);const d=cam.getWorldDirection(V()),r=V(-d.z,0,d.x).normalize(),want=V();if(isXR&&!bare()){if(Math.abs(inp.rx)>.6&&!robot.s){robot.s=1;const a=-Math.sign(inp.rx)*30*D2;hdg+=a}else if(Math.abs(inp.rx)<.3)robot.s=0}else if(!isXR)hdg-=inp.rx*50*D2*dt;
  want.addScaledVector(d,-inp.my*3.4).addScaledVector(r,inp.mx*2.4);want.y-=inp.ry*2;if(bare()&&inp.hold||!isXR&&inp.hold)want.addScaledVector(d,3);vel.lerp(want,1-Math.exp(-dt*2.2));
  // Körperbewegung des Kopfes gegenüber dem Mittelpunkt berücksichtigen
  const hd=cam.getWorldPosition(V()).sub(rig.position);if(P!==robot.p){hd.set(0,0,0)}robot.p=P;const e=pos2.clone().add(hd);e.inHall=pos2.inHall;e.addScaledVector(vel,dt);collide(e,.55,true);pos2.inHall=e.inHall;pos2.copy(e.sub(hd));thr=clamp(vel.length()/3.4,0,1)*.6;
  if(t>16)once('a',()=>say('Tipp: Die Große Treppe','Öffnung auf dem Bootsdeck, 88 m hinter dem Bug',9));if(pos2.inHall)once('b',()=>{say('Im Treppenhaus der ersten Klasse','Einst lag hier eine Glaskuppel darüber',9);A.creak()});if(t>150)once('c',()=>say('Danke fürs Mittauchen',isXR&&!bare()?'Taste B taucht auf und startet neu':'„Neu starten“ taucht wieder auf',9))}
function update(dt){
  t+=dt;tN+=dt;U.time.value=tN;if(isXR)readXR();else readFlat();
  if(cut){cut.k+=dt/(cut.done?.9:.7);fadeM.color.set(cut.col);if(!cut.done&&cut.k>=1){cut.f();cut.done=true;cut.k=0}fadeM.opacity=cut.done?1-cut.k:cut.k;if(cut.done&&cut.k>=1)cut=null}else fadeM.opacity=0;
  const S=dive.S[ti];let li=1,snow=1,glow=0,bub=.06,rays=0;murk=0;
  if(P==='top'){pos.y=-.42+.10*Math.sin(tN*.9);sub.rotation.z=.02*Math.sin(tN*.7);sub.rotation.x=.018*Math.sin(tN*.8);depth=0;li=0}
  else if(P==='under'){const k=t;sub.rotation.z*=.98;sub.rotation.x*=.98;pos.y=-.42-.20*k-.030*k*k*(k<20?1:1);depth=Math.max(0,-(pos.y+EYE));thr=.25;bub=lerp(1,.15,sst(k,6,16));li=sst(k,10,20)*.5;rays=sst(depth,1,5);murk=sst(k,16.5,20.5);
    if(depth>.05)once('u',()=>{A.bubbles(4,.09);pulse(.5,200);cut={f(){},k:0,col:0xbfe6ee,done:true}});if(k>11)once('v',()=>say('Druck stabil, Sauerstoff voll','Zuerst geht es zum Korallenriff'));if(k>=20.5){ti=0;go('dive');murk=1}}
  else if(P==='sink'){const T1=7.5,k=clamp(t/T1,0,1),e=k*k*(3-2*k);depth=lerp(sinkF,S.d[0],e);murk=sst(k,0,.34);pos.y-=dt*.9*(1-k*.4);thr=.35;bub=.5*(1-k)+.1;dive.cur?.up(Math.min(dive.cur.dur,ut+=dt),dt);if(k>.4)once('h',()=>dive.show(-1));if(k>=1){go('dive');murk=1}}
  else if(P==='dive'){const k=clamp(t/S.dur,0,1);pos.copy(S.path(t));depth=lerp(S.d[0],S.d[1],k)-(S.surf?pos.y-S.path(0).y:0);S.up(t,dt);ut=t;murk=1-sst(t,0,3.2);thr=.22;glow=S.glow||0;rays=S.rays;li=S.lampAt?S.lampAt(t):(S.lamp??1);for(const n of S.say)if(t>n[0])once('y'+n[0],()=>say(n[1],n[2],n[2]?7.5:4));if(t>=S.dur&&!cut){if(ti<dive.S.length-1){ti++;go('sink')}else{free.u=0;go('free')}}}
  else{glow=.12;depth=3800-Math.max(0,(P==='rov'?pos2.y:pos.y)-1);if(P==='free')free(dt);else if(P==='rov')robot(dt);else if(P==='landed'){murk=0;if(t>5)once('o',()=>say('Willkommen bei der Titanic',press()+' für den Tauchroboter',1e9))}}
  // Futter lockt Fische an
  const fd=playing&&P==='dive'&&FEED.has(ti)&&inp.hold;feedA=clamp(feedA+(fd?dt*.45:-dt*.12),0,1);U.feed.value=feedA*feedA*(3-2*feedA);if(fd&&Math.random()<dt*3)A.bubbles(.2,.04);
  setDepth(depth,murk);U.li.value*=li;U.amb.value*=P==='top'?1:1;
  const hp=P==='rov'?pos2:V(pos.x,pos.y+EYE,pos.z);U.sub.value.copy(hp);U.rep.value=P==='rov'?.9:2.35;
  if(P==='rov'){U.lp.value.copy(cam.getWorldPosition(V())).add(V(0,-.3,0));U.ld.value.copy(cam.getWorldDirection(V()));U.li.value*=.62}else{const f=V(-Math.sin(hdg),-.10,-Math.cos(hdg)).normalize();U.lp.value.copy(pos).addScaledVector(f,1.9).add(V(0,-.2,0));
    // Suchscheinwerfer folgt dem Blick ein Stück
    const g=cam.getWorldDirection(V());U.ld.value.lerp(f.lerp(g,depth>300?.72:.3).normalize(),1-Math.exp(-dt*2.5)).normalize()}
  water.g.position.set(0,0,0);water.bg.position.copy(hp);water.sky.position.copy(hp);water.surf.position.x=hp.x;water.surf.position.z=hp.z;const above=P==='top'||(P==='under'&&depth<=0);water.sky.visible=above;water.bg.visible=!above;water.snow.visible=!above;water.rays.visible=rays>.02&&!above;water.rays.material.uniforms.a.value=rays*(1-murk);water.snow.material.uniforms.k.value=snow*(murk>0?1+murk:1);water.glow.visible=glow>.02;water.glow.material.uniforms.k.value=glow*(1-murk);water.bub.material.uniforms.k.value=Math.max(bub,feedA*.35);water.bub.visible=!above&&P!=='rov';water.snow.material.uniforms.fl.value.y-=dt*(P==='sink'?2.2:.05);water.glow.material.uniforms.fl.value.y=water.snow.material.uniforms.fl.value.y;
  // Licht in der Kabine
  key.color.copy(above?fadeM.color.clone().set('#fff4e0'):U.sunC.value);key.intensity=above?2.6:1.9;key.position.copy(hp).addScaledVector(U.sunD.value,20);key.target.position.copy(hp);fill.color.copy(U.up.value);fill.groundColor.copy(U.low.value);fill.intensity=above?1.3:2.2;if(above){fill.color.set('#cfe6f5');fill.groundColor.set('#3a6a7a')}cabL.intensity=lerp(.25,1.1,sst(depth,60,500));for(const l of sub.lamps)l.material.color.setScalar(li>.05&&depth>3?1:.25);for(const p of sub.props)p.rotation.z+=dt*(1+thr*22);
  sub.cab.position.set(0,0,0);A.engine(P==='top'?.05:thr*.8+.12);
  if((nextPing-=dt)<0&&depth>250&&P!=='rov'){A.sonar();nextPing=13}if((creakT-=dt)<0){if(depth>900)A.creak(.035+.03*Math.random());creakT=14+Math.random()*18}
  place();if(P==='rov')sub.position.copy(base);hands();caption(dt);dash()}
let ut=0;
const jm=new T.Matrix4(),jq=new T.Quaternion();
function hands(){for(const o of ctl){const h=isXR&&o.src?.hand&&o.h.joints;o.hm.visible=!!h;o.gl.visible=!h&&isXR;if(!h)continue;let i=0;for(const k in o.h.joints){const j=o.h.joints[k];if(i<25){const r=(j.jointRadius||.008)*1.15;jm.compose(j.getWorldPosition(V()),jq,V(r,r,r));o.hm.setMatrixAt(i++,jm)}}o.hm.count=i;o.hm.instanceMatrix.needsUpdate=true}}
const cw=V(),cd=V();let cy=0;
function caption(dt){capT+=dt;const want=playing&&capT<capHold?1:0;capA+=clamp(want-capA,-dt*2,dt*4);cap.material.opacity=capA;cap.visible=capA>.01;cam.getWorldPosition(cw);if(P==='rov'){cam.getWorldDirection(cd);let d=Math.atan2(-cd.x,-cd.z)-cy;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>.35)cy+=d*(1-Math.exp(-dt*3))}else cy=rig.rotation.y;const n=!isXR&&cam.aspect<1?.72:1;cap.scale.setScalar(n);cap.position.set(cw.x-Math.sin(cy)*1.6,(P==='rov'?cw.y:rig.position.y)-.44,cw.z-Math.cos(cy)*1.6);cap.rotation.set(-.12,cy,0,'YXZ')}
const g=sub.cv.getContext('2d');let dT=0;const NAME={top:'Meeresoberfläche',under:'Abtauchen',sink:'Abstieg',free:'Titanic',landed:'Titanic',rov:'Titanic'};
function dash(){if(performance.now()-dT<160||P==='rov')return;dT=performance.now();const n=(x,d=0)=>x.toLocaleString('de-DE',{maximumFractionDigits:d,minimumFractionDigits:d});g.fillStyle='#05161d';g.fillRect(0,0,1024,340);g.textAlign='left';const W=(s,x,y,z,c='#dff6fb',w=600)=>{g.font=w+' '+z+'px "Segoe UI",Roboto,sans-serif';g.fillStyle=c;g.fillText(s,x,y)},Y='#ffd04a',B='#7fb0bd';
  W(P==='dive'?dive.S[ti].name:NAME[P],40,66,42,Y,700);W('Tiefe',40,124,26,B);W(n(Math.max(0,depth),0)+' m',40,186,62);W('Druck',40,238,26,B);W(n(1+depth/10)+' bar',40,294,46);
  if(P==='free'){g.save();g.translate(540,176);g.rotate(hdg);const k=1.15,sx=x=>(x-pos.x)*k,sz=z=>(z-pos.z)*k;g.beginPath();g.rect(-400,-400,800,800);g.fillStyle='#8a4a22';g.strokeStyle='#d98a4a';g.lineWidth=3;g.beginPath();for(let i=0;i<=24;i++){const s=i/24*130;g.lineTo(sx(hb(s,17)),sz(-s))}for(let i=24;i>=0;i--){const s=i/24*130;g.lineTo(sx(-hb(s,17)),sz(-s))}g.fill();g.stroke();g.strokeStyle=Y;g.lineWidth=5;g.beginPath();g.arc(sx(LAND.x),sz(LAND.z),9,0,7);g.stroke();g.restore();g.fillStyle='#05161d';g.fillRect(0,0,395,340);g.fillRect(690,0,340,340);W('Titanic',40,66,42,Y,700);W('Tiefe',40,124,26,B);W(n(depth)+' m',40,186,62);W('Druck',40,238,26,B);W(n(1+depth/10)+' bar',40,294,46);g.fillStyle='#fff';g.beginPath();g.moveTo(540,162);g.lineTo(550,190);g.lineTo(530,190);g.fill()}
  else{const X=470,h=270,L=v=>34+h*Math.pow(clamp(v/3800,0,1),.42);g.fillStyle='#0d3442';g.fillRect(X,34,16,h);g.fillStyle=Y;g.fillRect(X,34,16,L(depth)-34);for(const[v,s]of[[0,'0'],[70,'Riff und Haie'],[700,'Zwielicht'],[2200,'Tiefsee'],[3800,'Titanic']])W(s,X+34,L(v)+9,24,depth>=v-1?'#dff6fb':B);g.beginPath();g.arc(X+8,L(depth),13,0,7);g.fillStyle='#fff';g.fill()}
  W('Kabine 21 °C',720,66,32);W('Sauerstoff 97 %',720,112,32);W('Wasser '+(depth<30?24:depth<200?16:depth<1000?6:2)+' °C',720,158,32);W('Antrieb',720,212,26,B);g.fillStyle='#0d3442';g.fillRect(720,226,264,24);g.fillStyle=Y;g.fillRect(720,226,264*clamp(thr,0,1),24);W(P==='free'?(auto?'Autopilot aktiv':'Handsteuerung'):'Systeme normal',720,296,30,'#7fe0a8');sub.ct.needsUpdate=true}
// ---------- Rahmen ----------
function size(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?88:72;cam.updateProjectionMatrix();U.px.value=innerHeight*Math.min(devicePixelRatio,2)/900}addEventListener('resize',()=>isXR||size());size();
let last=0;function frame(now){const dt=Math.min((now-last)/1000||.016,.05);last=now;if(!isXR){cam.position.set(0,0,0);cam.rotation.set(pitch,yaw,0,'YXZ')}if(dive&&!frame.hold)update(dt);R.render(scene,cam)}
let pid=null,lx,ly;R.domElement.addEventListener('pointerdown',e=>{pid=e.pointerId;lx=e.clientX;ly=e.clientY});addEventListener('pointermove',e=>{if(e.pointerId!==pid||!playing)return;yaw+=(e.clientX-lx)*.004;pitch=clamp(pitch+(e.clientY-ly)*.004,-1.45,1.45);lx=e.clientX;ly=e.clientY});addEventListener('pointerup',e=>{if(e.pointerId===pid)pid=null});
const st=$('stick'),mvS=e=>{const b=st.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/42,y=(e.clientY-b.top-b.height/2)/42;const l=Math.max(1,Math.hypot(x,y));ui.mx=x/l;ui.my=y/l;$('knob').style.transform=`translate(${ui.mx*32}px,${ui.my*32}px)`};st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);mvS(e)};st.onpointermove=e=>{if(st.hasPointerCapture(e.pointerId))mvS(e)};st.onpointerup=st.onpointercancel=()=>{ui.mx=ui.my=0;$('knob').style.transform=''};
$('act').onpointerdown=e=>{ui.hold=true;$('act').setPointerCapture(e.pointerId);action()};$('act').onpointerup=$('act').onpointercancel=()=>ui.hold=false;$('act').onclick=e=>{if(e.detail===0)action()};$('skip').onclick=skip;
addEventListener('keydown',e=>{if(!playing||e.target.tagName==='BUTTON'&&e.code==='Space')return;ui.keys[e.code]=true;if(!e.repeat){if(e.code==='Space')action();if(e.code==='KeyN')skip()}});addEventListener('keyup',e=>ui.keys[e.code]=false);
function begin(){playing=true;$('start').hidden=true;A.start();cut=null;ti=0;go('top')}
$('flat').onclick=()=>{begin();$('play').hidden=false};
let ses=null;$('vr').onclick=async()=>{A.start();try{ses=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['hand-tracking']});isXR=true;await R.xr.setSession(ses);R.xr.setFoveation(1);U.px.value=1.6;cam.position.set(0,0,0);ses.addEventListener('end',()=>{isXR=false;ses=null;playing=false;$('start').hidden=false;$('play').hidden=true;A.stop();try{speechSynthesis.cancel()}catch{}cut=null;go('top');size()});ses.addEventListener('visibilitychange',()=>ses&&(ses.visibilityState==='hidden'?A.stop():A.start()));begin()}catch(e){isXR=false;$('hint').textContent='VR ließ sich nicht starten: '+e.message}};
// ---------- Laden ----------
const pause=()=>new Promise(r=>setTimeout(r,0));let step=0;
try{loadTex();await loadModels();dive=await makeDive(scene,async n=>{$('vr').textContent='Lädt … '+Math.round(++step/10*100)+' %';await pause()});
  setDepth(20);
  // Grafikprogramme nach und nach vorbereiten, damit die Brille nicht einfriert
  {const kids=dive.S.map(s=>s.g);kids.forEach(k=>scene.remove(k));const lim=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);await lim(R.compileAsync(scene,cam),8000);let i=0;for(const k of kids){$('vr').textContent='Bereitet vor … '+Math.round(++i/kids.length*100)+' %';await pause();await lim(R.compileAsync(k,cam,scene),8000);}kids.forEach(k=>scene.add(k))}
  go('top');cap.visible=false;R.setAnimationLoop(frame);$('flat').disabled=false;let ok=false;try{ok=!!navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr')}catch{}$('vr').textContent=ok?'In VR abtauchen':'VR nicht verfügbar';$('vr').disabled=!ok;$('hint').textContent=ok?'Am besten im Sitzen. Controller oder bloße Hände, beides geht.':'Hier siehst du die Vorschau. Für VR öffnest du die Seite im Browser deiner Quest.';window.__ready=true}catch(e){$('hint').textContent='Laden fehlgeschlagen: '+e.message;console.error(e);window.__fail?.('Laden fehlgeschlagen: '+e.message)}
window.__m={progs:()=>R.info.programs.length,dive,sub,rig,go(p,i=0){ti=i;playing=true;$('start').hidden=true;$('play').hidden=false;cut=null;free.u=0;go(p)},run(s,h=1/30){for(let i=0;i<s/h;i++)update(h)},look(y,p){yaw=y;pitch=p;cam.rotation.set(p,y,0,'YXZ');cam.updateMatrixWorld(true)},put(x,y,z,h=0){(P==='rov'?pos2:pos).set(x,y,z);hdg=h;vel.set(0,0,0)},frame,inp:ui,U,pos2,info:()=>({P,st:dive.S[ti]?.name,t:+t.toFixed(1),depth:Math.round(depth),pos:(P==='rov'?pos2:pos).toArray().map(v=>+v.toFixed(1)),score,auto,calls:R.info.render.calls,tris:R.info.render.triangles,tex:R.info.memory.textures})};
