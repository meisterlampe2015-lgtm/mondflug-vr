// Tauchboot: Glaskanzel, Instrumente, Rumpf, Scheinwerfer
import * as T from './three.module.min.js';
const S=(c,r=.6,m=.1,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const mesh=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o};
export const EYE=1.15;
export function makeSub(){
  const ship=new T.Group(),cab=new T.Group();ship.add(cab);ship.cab=cab;
  const white=S('#f0c530',.45),dark=S('#23292f',.7),frame=S('#c9ced0',.5,.2),orange=S('#d9722c',.8,0),R=1.75;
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
  // Schwimmkörper, Kufen, Antriebe, Lampenbügel
  const H=ship.hull=new T.Group();ship.add(H);
  for(const s of[-1,1]){const p=mesh(H,new T.CapsuleGeometry(.42,2.5,10,28),white,s*1.72,-.35,.75,Math.PI/2);p.scale.set(1,1,.9);mesh(H,new T.TorusGeometry(.425,.02,8,32),dark,s*1.72,-.35,-.2);mesh(H,new T.TorusGeometry(.425,.02,8,32),dark,s*1.72,-.35,1.6);
    mesh(H,new T.CapsuleGeometry(.07,3.0,6,12),dark,s*1.15,-1.18,.3,Math.PI/2);for(const z of[-.7,1.2])mesh(H,new T.CylinderGeometry(.045,.045,.95,8),frame,s*1.32,-.76,z,0,0,s*.38);
    mesh(H,new T.TorusGeometry(.33,.05,10,32),dark,s*2.0,.35,2.1);const pr=new T.Group();pr.position.set(s*2.0,.35,2.1);for(let i=0;i<4;i++)mesh(pr,new T.BoxGeometry(.09,.56,.02),frame,0,0,0,0,.5,i*Math.PI/4);H.add(pr);(ship.props||(ship.props=[])).push(pr);
    mesh(H,new T.CylinderGeometry(.035,.035,1.3,8),frame,s*1.45,-.35,-1.15,Math.PI/2-.12,s*-.12);
    for(const[x,y]of[[1.52,-.30],[1.30,-.46]]){mesh(H,new T.CylinderGeometry(.115,.075,.17,20),dark,s*x,y,-1.82,-Math.PI/2);const l=mesh(H,new T.CircleGeometry(.10,20),new T.MeshBasicMaterial({color:'#fff'}),s*x,y,-1.91,0,Math.PI);(ship.lamps||(ship.lamps=[])).push(l)}}
  mesh(H,new T.CylinderGeometry(1.1,1.35,.5,32),dark,0,-.55,.35);mesh(H,new T.CapsuleGeometry(.8,1.3,8,24),white,0,.35,2.55,Math.PI/2);
  // Greifarm
  const seg=(a,b,w)=>{const d=new T.Vector3().subVectors(b,a),o=mesh(H,new T.CylinderGeometry(w,w,d.length(),10),orange,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());mesh(H,new T.SphereGeometry(w*1.5,12,8),dark,b.x,b.y,b.z)},P=(x,y,z)=>new T.Vector3(x,y,z);seg(P(.75,-.75,-1.1),P(.95,-.62,-1.75),.045);seg(P(.95,-.62,-1.75),P(.6,-.80,-2.2),.038);for(const k of[-.05,.05])mesh(H,new T.BoxGeometry(.022,.022,.17),frame,.55+k,-.82,-2.33,0,k*4);
  return ship;
}
// Kleiner Tauchroboter: Rahmen im Blickfeld
export function makeRov(){const g=new T.Group(),y=S('#f0c530',.5,0,{emissive:'#4a3a08'}),d=S('#1b2024',.7);for(const s of[-1,1]){mesh(g,new T.CapsuleGeometry(.018,.9,5,10),y,s*.46,-.44,-.62,0,0,Math.PI/2-s*.0).scale.set(1,.5,1);mesh(g,new T.CylinderGeometry(.014,.014,.55,8),y,s*.62,-.36,-.42,Math.PI/2);mesh(g,new T.CylinderGeometry(.05,.035,.09,16),d,s*.5,-.36,-.74,-Math.PI/2);mesh(g,new T.CircleGeometry(.043,16),new T.MeshBasicMaterial({color:'#fff'}),s*.5,-.36,-.786,0,Math.PI)}mesh(g,new T.CapsuleGeometry(.02,.86,5,10),y,0,-.44,-.66,0,0,Math.PI/2);return g}
