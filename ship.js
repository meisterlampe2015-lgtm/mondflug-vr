// Raumschiff: Glaskanzel, Instrumente, Landestufe, Rakete
import * as T from './three.module.min.js';
import {puffT} from './scenery.js';
const S=(c,r=.6,m=.1,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const mesh=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o};
export const EYE=1.15;
export function makeShip(){
  const ship=new T.Group(),cab=new T.Group();ship.add(cab);ship.cab=cab;
  const white=S('#dfe3e4'),dark=S('#23292f',.7),frame=S('#b9c0c4',.45,.3),orange=S('#d9722c'),gold=S('#d99a2b',.32,.55,{flatShading:true,emissive:'#3a2203'}),R=1.75;
  // Kanzel
  for(const a of[.62,-.62,1.75])mesh(cab,new T.TorusGeometry(R,.028,8,64),frame,0,EYE,0,0,a+Math.PI/2,0);
  mesh(cab,new T.TorusGeometry(Math.sqrt(R*R-.36),.03,8,64),frame,0,EYE-.6,0,Math.PI/2);
  mesh(cab,new T.TorusGeometry(Math.sqrt(R*R-1.44),.035,8,48),frame,0,EYE+1.2,0,Math.PI/2);
  const glass=mesh(cab,new T.SphereGeometry(R,40,28),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=p.xyz;gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(.5,.7,.9)*(pow(f,3.)*.3+.004),1.);}`}),0,EYE,0);glass.renderOrder=20;
  // Boden: vorn offen für den Blick nach unten
  const sh=new T.Shape();sh.absarc(0,0,1.3,Math.PI*.93,Math.PI*2.07,false);sh.closePath();
  mesh(cab,new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}),dark,0,0,.0,Math.PI/2+Math.PI,0,0);
  for(const x of[-.5,.5])mesh(cab,new T.BoxGeometry(.05,.05,1.1),frame,x,-.03,-.75);
  // Sitz
  mesh(cab,new T.BoxGeometry(.52,.12,.5),orange,0,.4,.12);mesh(cab,new T.BoxGeometry(.5,.8,.12),orange,0,.82,.42,-.12);mesh(cab,new T.BoxGeometry(.3,.2,.1),white,0,1.32,.5,-.12);mesh(cab,new T.CylinderGeometry(.08,.2,.36,12),dark,0,.18,.15);
  // Armlehnen und Steuerknüppel
  ship.sticks=[];
  for(const x of[-.4,.4]){mesh(cab,new T.BoxGeometry(.1,.06,.52),dark,x,.66,-.02);mesh(cab,new T.BoxGeometry(.06,.64,.06),dark,x,.33,.15);const s=new T.Group();s.position.set(x,.69,-.24);mesh(s,new T.CylinderGeometry(.018,.024,.12,10),dark,0,.06);mesh(s,new T.SphereGeometry(.03,16,12),orange,0,.13);cab.add(s);ship.sticks.push(s)}
  // Pult mit Bildschirm
  const con=new T.Group();con.position.set(0,.47,-.72);con.rotation.x=-.85;con.scale.setScalar(.84);cab.add(con);
  mesh(con,new T.BoxGeometry(1.24,.44,.07),dark,0,0,-.045);mesh(con,new T.BoxGeometry(1.28,.02,.09),frame,0,.225,-.04);mesh(con,new T.BoxGeometry(1.28,.02,.09),frame,0,-.225,-.04);
  mesh(cab,new T.BoxGeometry(.9,.1,.12),dark,0,.3,-.74);for(const x of[-.36,.36])mesh(cab,new T.BoxGeometry(.06,.4,.06),frame,x,.17,-.72);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=340;const ct=new T.CanvasTexture(cv);ct.colorSpace=T.SRGBColorSpace;ct.generateMipmaps=false;ct.minFilter=T.LinearFilter;
  mesh(con,new T.PlaneGeometry(1.18,.39),new T.MeshBasicMaterial({map:ct}),0,0,-.006);ship.cv=cv;ship.ct=ct;
  // Deckenpult
  const top=new T.Group();top.position.set(0,EYE+.98,-.55);top.rotation.x=.75;cab.add(top);mesh(top,new T.BoxGeometry(.62,.2,.05),dark);
  const cols=['#58d08a','#ffb14a','#e8544a','#7fc4ff'];for(let i=0;i<14;i++)mesh(top,new T.BoxGeometry(.025,.025,.02),new T.MeshBasicMaterial({color:cols[i*7%4]}),-.27+(i%7)*.09,i<7?.04:-.04,.03);
  // Landestufe
  const L=ship.lander=new T.Group();ship.add(L);
  mesh(L,new T.CylinderGeometry(1.15,1.3,1.15,8),gold,0,-1.02,.45);mesh(L,new T.CylinderGeometry(1.05,1.15,.36,8),dark,0,-.28,.42);
  mesh(L,new T.CylinderGeometry(.22,.62,.6,20,1,true),S('#55504b',.5,.5,{side:T.DoubleSide}),0,-1.88,.45);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,g=new T.Group();g.position.set(0,0,.45);g.rotation.y=a;L.add(g);
    const leg=(x1,y1,z1,x2,y2,z2,w)=>{const d=new T.Vector3(x2-x1,y2-y1,z2-z1),l=d.length(),o=mesh(g,new T.CylinderGeometry(w,w,l,8),frame,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())};
    leg(1.15,-.6,0,2.7,-3.5,0,.075);leg(1.1,-1.5,.5,2.25,-2.65,0,.04);leg(1.1,-1.5,-.5,2.25,-2.65,0,.04);mesh(g,new T.CylinderGeometry(.42,.34,.12,20),frame,2.7,-3.54,0)}
  for(let i=0;i<8;i++)mesh(L,new T.BoxGeometry(.5,.035,.05),frame,0,-3.2+i*.37,1.98+.02*i);for(const x of[-.25,.25])mesh(L,new T.BoxGeometry(.04,3.1,.05),frame,x,-1.95,2.05,.05);
  for(const x of[-1.1,1.1]){mesh(L,new T.SphereGeometry(.4,20,14),white,x,-.55,1.15);mesh(L,new T.CylinderGeometry(.015,.015,1.6,6),frame,x*.9,.9,1.35)}
  mesh(L,new T.SphereGeometry(.42,24,8,0,6.3,0,1),white,.95,1.85,1.35,-2.2);
  // Trägerrakete
  const K=ship.rocket=new T.Group();ship.add(K);mesh(K,new T.CylinderGeometry(1.35,1.75,1.4,40),white,0,-.95,0);mesh(K,new T.CylinderGeometry(1.75,1.75,34,40),white,0,-18.6,0);
  for(const y of[-6,-20,-33])mesh(K,new T.CylinderGeometry(1.765,1.765,1.2,40),y==-20?orange:dark,0,y,0);mesh(K,new T.CylinderGeometry(1.75,2.3,4,40),dark,0,-37.5,0);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;mesh(K,new T.CylinderGeometry(.9,.9,24,20),white,Math.cos(a)*2.6,-26,Math.sin(a)*2.6);mesh(K,new T.ConeGeometry(.9,2.4,20),orange,Math.cos(a)*2.6,-12.8,Math.sin(a)*2.6);mesh(K,new T.CylinderGeometry(.4,.85,1.6,16),dark,Math.cos(a)*2.6,-38.8,Math.sin(a)*2.6)}
  // Triebwerksflammen
  const fm=(h,w)=>new T.Mesh(new T.CylinderGeometry(w*.55,w*.12,h,20,8,true).translate(0,-h/2,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0},t:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;uniform float k,t;void main(){float a=pow(v.y,1.6)*(.8+.2*sin(v.y*40.+t*60.));gl_FragColor=vec4(mix(vec3(1.,.35,.08),vec3(1.,.9,.7),v.y*v.y)*a*k,1.);}`}));
  ship.f1=fm(26,5.5);ship.f1.position.y=-39;K.add(ship.f1);ship.f2=fm(3.6,1.1);ship.f2.position.set(0,-2.1,.45);L.add(ship.f2);
  return ship;
}
// Schwebende Gegenstände
export function makeToys(){
  const g=new T.Group(),t=[];const A=(o,x,y,z)=>{o.position.set(x,y,z);o.userData={v:new T.Vector3((x*7%1)*.02,.015,-.01),w:new T.Vector3(.2+x*.2,.3,.15*z)};g.add(o);t.push(o)};
  const pen=new T.Group();mesh(pen,new T.CylinderGeometry(.007,.007,.13,10),S('#2f6fb0'));mesh(pen,new T.ConeGeometry(.007,.02,10),S('#ddd'),0,.075);A(pen,-.32,1.02,-.55);
  const duck=new T.Group(),y=S('#f4c22b',.5),o=S('#e8742a');mesh(duck,new T.SphereGeometry(.055,24,16),y).scale.set(.85,.75,1.15);mesh(duck,new T.SphereGeometry(.036,20,14),y,0,.055,-.035);mesh(duck,new T.SphereGeometry(.014,12,8),o,0,.05,-.072).scale.set(1.3,.5,1);for(const x of[-.014,.014])mesh(duck,new T.SphereGeometry(.005,8,6),S('#111'),x,.066,-.066);A(duck,.3,1.12,-.6);
  const cup=new T.Group();mesh(cup,new T.BoxGeometry(.08,.12,.025),S('#cfd6da',.35,.4));mesh(cup,new T.CylinderGeometry(.006,.006,.06,8),S('#e8544a'),.015,.085);mesh(cup,new T.BoxGeometry(.06,.035,.027),S('#6b3f22'),0,0,0);A(cup,-.52,1.3,-.35);
  const ball=new T.Group();mesh(ball,new T.IcosahedronGeometry(.045,2),S('#8a8780',.9,0,{flatShading:true}));A(ball,.55,.95,-.3);
  g.items=t;g.visible=false;return g;
}
export function makeFlag(){
  const g=new T.Group(),m=S('#d8dcde',.4,.4);mesh(g,new T.CylinderGeometry(.018,.018,2.1,10),m,0,1.05);mesh(g,new T.CylinderGeometry(.01,.01,1.05,8),m,.52,2.06,0,0,0,Math.PI/2);
  const c=document.createElement('canvas');c.width=512;c.height=320;const x=c.getContext('2d');x.fillStyle='#12304f';x.fillRect(0,0,512,320);x.fillStyle='#ffb14a';x.fillRect(0,262,512,58);x.fillStyle='#eceae4';x.beginPath();x.arc(190,132,86,0,7);x.fill();x.fillStyle='#c3bfb5';for(const[a,b,r]of[[160,100,20],[215,150,27],[170,175,12],[225,90,10]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}
  x.strokeStyle='#ffb14a';x.lineWidth=9;x.beginPath();x.ellipse(256,140,205,52,-.35,0,6.3);x.stroke();x.fillStyle='#12304f';x.textAlign='center';x.font='bold 40px sans-serif';x.fillText('MONDFLUG',256,306);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const p=new T.PlaneGeometry(1,.63,24,8),a=p.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*13+a.getY(i)*3)*.028);p.computeVertexNormals();
  mesh(g,p,new T.MeshLambertMaterial({map:t,side:T.DoubleSide,emissive:'#222',emissiveMap:t}),.53,1.73);return g;
}
