// Landschaften: Startplatz, Himmelskörper, Mondgelände
import * as T from './three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export const loader=new T.TextureLoader();
export function tex(f,srgb,rep){const t=loader.load('./tex/'+f);if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const OUT='\n#include <colorspace_fragment>\n';
const VS=`varying vec3 vW,vN;varying vec2 vU;void main(){vU=uv;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const puffT=tex('puff.png',true);

export function makeStars(){
  const r=rng(3),n=5200,p=new Float32Array(n*3),c=new Float32Array(n*3),s=new Float32Array(n),pole=V(.5,.6,.62).normalize(),v=V(0,0,0);
  for(let i=0;i<n;i++){
    v.set(r()*2-1,r()*2-1,r()*2-1);if(v.lengthSq()>1||v.lengthSq()<.01){i--;continue}
    v.normalize();if(i>2200){v.addScaledVector(pole,-v.dot(pole)*(.75+.25*r())).normalize()}
    v.toArray(p,i*3);const b=i>2200?.12+.3*r():.25+.75*Math.pow(r(),3),h=r();
    c[i*3]=b*(h<.3?.75:1);c[i*3+1]=b*.9;c[i*3+2]=b*(h>.75?.7:1);s[i]=i>2200?1.6:1.8+2.6*Math.pow(r(),6);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('s',new T.BufferAttribute(s,1));
  const m=new T.ShaderMaterial({uniforms:{a:{value:1},px:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 color;attribute float s;varying vec3 c;uniform float px;void main(){c=color;gl_PointSize=s*px;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*30000.,1.);}`,
    fragmentShader:`varying vec3 c;uniform float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,a*smoothstep(.5,.15,d));}`});
  const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=-20;return o;
}
export function makeSun(){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);
  g.addColorStop(0,'#fff');g.addColorStop(.09,'#fff');g.addColorStop(.13,'rgba(255,240,205,.5)');g.addColorStop(.4,'rgba(255,225,170,.1)');g.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false}));s.scale.setScalar(7000);s.renderOrder=-15;return s;
}
// ---------- Startplatz ----------
export function makePad(sun){
  const g=new T.Group(),r=rng(11);
  const sky=new T.Mesh(new T.SphereGeometry(25000,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{h:{value:0},sun:{value:sun}},vertexShader:VS,
    fragmentShader:`varying vec3 vW;uniform float h;uniform vec3 sun;void main(){vec3 d=normalize(vW-cameraPosition);float y=max(d.y,0.);
    vec3 z=mix(vec3(.07,.23,.56),vec3(.02,.08,.32),h),k=vec3(.55,.72,.88);vec3 c=mix(k,z,pow(y,.45));float s=max(dot(d,sun),0.);c+=vec3(1.,.75,.45)*(pow(s,8.)*.18+pow(s,300.)*.8);gl_FragColor=vec4(c,1.);${OUT}}`}));
  sky.renderOrder=-10;sky.frustumCulled=false;g.add(sky);g.sky=sky;
  const gr=tex('grass.jpg',true,true),gm=new T.ShaderMaterial({uniforms:{t:{value:gr},sun:{value:sun}},vertexShader:VS,
    fragmentShader:`varying vec3 vW;uniform sampler2D t;uniform vec3 sun;
    void main(){vec2 p=vW.xz;float D=distance(vW,cameraPosition);vec3 a=texture2D(t,p/1900.).rgb,b=texture2D(t,p/90.).rgb,f=texture2D(t,p/7.).rgb;
    vec3 c=a*b*f*62.;c=mix(c,a*b*10.,smoothstep(150.,900.,D));
    float n=(a.g-.09)*2600.,co=p.y+850.+n+240.*sin(p.x/900.);
    c=mix(c,vec3(.62,.52,.35),smoothstep(70.,40.,co));
    vec3 V=normalize(cameraPosition-vW);float w=smoothstep(4.,-4.,co);vec3 sea=mix(vec3(.02,.2,.26),vec3(.01,.07,.17),smoothstep(0.,-900.,co));
    vec3 H=normalize(V+sun);sea+=vec3(1.,.85,.6)*pow(max(H.y,0.),60.)*.5+vec3(.2,.3,.4)*pow(1.-max(V.y,0.),5.);
    sea=mix(sea,vec3(.8),smoothstep(10.,0.,abs(co+14.+6.*sin(p.x/23.)))*.6);c=mix(c,sea,w);
    float rd=length(p);float con=smoothstep(46.,45.,rd);float ro=step(abs(p.x+4.),6.)*step(0.,p.y)*step(p.y,1500.);
    vec3 cc=vec3(.36)*(b.g*3.+.65);cc=mix(cc,vec3(.8,.35,.05),smoothstep(.5,.3,abs(rd-38.)));cc=mix(cc,vec3(.75),smoothstep(.4,.2,abs(rd-20.)));
    c=mix(c,vec3(.2)*(b.g*3.+.65),ro);c=mix(c,cc,con);
    c=mix(c,vec3(.55,.72,.88),1.-exp(-D/9000.));gl_FragColor=vec4(c,1.);${OUT}}`});
  const gd=new T.Mesh(new T.PlaneGeometry(50000,50000).rotateX(-Math.PI/2),gm);g.add(gd);
  const L=(c)=>new T.MeshLambertMaterial({color:c}),red=L('#b8442e'),grey=L('#8d969c'),white=L('#e8eaea');
  const add=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
  // Startturm aus Trägern, als eine Instanz-Geometrie
  const beams=[],B=(a,b,w)=>beams.push([a,b,w]),tx=7,tw=3.2;
  for(const x of[0,1])for(const z of[-1,1])B(V(tx+x*tw*1.4,0,z*tw/1.4),V(tx+x*tw*1.4,60,z*tw/1.4),.34);
  for(let y=0;y<60;y+=4){const q=[V(tx,y,-tw/1.4),V(tx+tw*1.4,y,-tw/1.4),V(tx+tw*1.4,y,tw/1.4),V(tx,y,tw/1.4)];for(let i=0;i<4;i++){B(q[i],q[(i+1)%4],.18);B(q[i],q[(i+1)%4].clone().setY(y+4),.12)}}
  for(const y of[16,32,43])B(V(tx,y,0),V(1.7,y,0),.7);
  const im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),red,beams.length),mt=new T.Matrix4(),q=new T.Quaternion(),up=V(0,1,0);
  beams.forEach(([a,b,w],i)=>{const d=b.clone().sub(a),l=d.length();q.setFromUnitVectors(up,d.normalize());mt.compose(a.clone().add(b).multiplyScalar(.5),q,V(w,l,w));im.setMatrixAt(i,mt)});im.frustumCulled=false;g.add(im);
  for(const [x,z] of[[-55,-50],[60,-55],[-60,60]]){add(new T.CylinderGeometry(.5,1.6,95,8),grey,x,47,z);add(new T.CylinderGeometry(.1,.1,14,5),white,x,101,z)}
  add(new T.SphereGeometry(9,24,16),white,-110,15,-40);add(new T.CylinderGeometry(5,6,9,12),grey,-110,4,-40);add(new T.SphereGeometry(7,24,16),white,-135,12,-15);
  add(new T.BoxGeometry(130,120,110),white,-420,60,300);add(new T.BoxGeometry(30,100,2),grey,-420,50,244);add(new T.BoxGeometry(90,28,70),grey,-300,14,330);
  for(let i=0;i<16;i++)add(new T.BoxGeometry(20+r()*50,6+r()*14,20+r()*40),i%3?white:grey,250+r()*500,5,-250+r()*700);
  const tn=900,tr=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),L('#3c5a2c'),tn);
  for(let i=0,k=0;k<tn&&i<9000;i++){const a=r()*6.283,d=130+2300*r()*r(),x=Math.cos(a)*d,z=Math.sin(a)*d;if(z<-520||(Math.abs(x+4)<16&&z>0)||(x<-220&&x>-520&&z>200&&z<400)||(x>220&&x<800&&z<500))continue;const s=3+r()*4;mt.compose(V(x,s*.6,z),q.identity(),V(s,s*(.8+r()*.5),s));tr.setMatrixAt(k++,mt)}
  tr.frustumCulled=false;g.add(tr);
  g.clouds=[];for(let i=0;i<46;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffT,depthWrite:false,transparent:true,opacity:.85,rotation:r()*6}));const a=r()*6.283,d=i<6?150+r()*500:900+r()*9000;s.position.set(Math.cos(a)*d,1750+r()*500,Math.sin(a)*d);s.scale.setScalar(i<6?900:900+r()*1700);g.add(s);g.clouds.push(s)}
  g.smoke=[];for(let i=0;i<34;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffT,depthWrite:false,transparent:true,opacity:0,rotation:r()*6,color:i%4?'#f3efe9':'#ffd9a8'}));s.userData={a:i/34*6.283*3,d:.4+r()*.8,r:r()};s.visible=false;g.add(s);g.smoke.push(s)}
  return g;
}
// ---------- Erde ----------
export function makeEarth(sun){
  const u={day:{value:tex('earth.jpg',true)},nig:{value:tex('lights.jpg',true)},cl:{value:tex('clouds.jpg',false,true)},sun:{value:sun},haze:{value:0},drift:{value:0}};
  const e=new T.Mesh(new T.SphereGeometry(1,192,128),new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:`varying vec3 vW,vN;varying vec2 vU;uniform sampler2D day,nig,cl;uniform vec3 sun;uniform float haze,drift;
  void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float d=dot(N,sun),l=smoothstep(-.12,.35,d);vec3 a=texture2D(day,vU).rgb;vec2 cu=vU+vec2(drift,0.);
  float c=texture2D(cl,cu).r,cs=texture2D(cl,cu+vec2(.0012,.0012)).r;float sea=smoothstep(.0,.05,a.b-a.r*1.15);
  a=a*1.55+vec3(.008,.022,.05);vec3 k=a*(1.-.45*cs)*l;k+=sea*vec3(1.,.9,.7)*pow(max(dot(N,normalize(V+sun)),0.),70.)*.55*(1.-c);
  k=mix(k,vec3(.95,.97,1.)*(l*.95+.004),c*.8);k+=texture2D(nig,vU).r*vec3(1.,.72,.38)*smoothstep(.08,-.12,d)*(1.-c*.7)*.9;
  float f=pow(1.-max(dot(N,V),0.),3.);k=mix(k,vec3(.25,.5,1.)*l,clamp(f*.5+haze,0.,.9));gl_FragColor=vec4(k,1.);${OUT}}`}));
  e.renderOrder=-8;
  const au={C:{value:V(0,0,0)},R:{value:1},sun:{value:sun},k:{value:1}};
  const a=new T.Mesh(new T.SphereGeometry(28000,48,32),new T.ShaderMaterial({uniforms:au,side:T.BackSide,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,vertexShader:VS,
   fragmentShader:`varying vec3 vW;uniform vec3 C,sun;uniform float R,k;void main(){vec3 d=normalize(vW-cameraPosition),o=C-cameraPosition;float t=dot(o,d),L=length(o);vec3 p=cameraPosition+d*max(t,0.)-C;float b=length(p);
   float h=(b-R)/R;float g=h<0.?0.:exp(-h/.0075);float s=smoothstep(-.25,.4,dot(p/b,sun));gl_FragColor=vec4(mix(vec3(.12,.32,1.),vec3(.5,.75,1.),g)*g*s*k,1.);${OUT}}`}));
  a.renderOrder=-9;a.frustumCulled=false;e.u=u;e.atm=a;
  e.put=(c,R)=>{e.position.copy(c);e.scale.setScalar(R);au.C.value.copy(c);au.R.value=R};
  return e;
}
export const latlon=(la,lo)=>{la*=Math.PI/180;const p=(lo+180)*Math.PI/180;return V(-Math.cos(p)*Math.cos(la),Math.sin(la),Math.sin(p)*Math.cos(la))};
// Kugel so drehen, dass "from" oben liegt und "to" voraus (-z)
export function orient(from,to){const y=from.clone(),z=to.clone().addScaledVector(y,-to.dot(y)).normalize().negate(),x=V(0,0,0).crossVectors(y,z);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)).invert()}
// ---------- Mondkugel ----------
export function makeMoon(sun,dn){
  const u={a:{value:tex('moon.jpg',true)},n:{value:tex('moon_n.jpg')},t:{value:dn},sun:{value:sun},near:{value:0}};
  const m=new T.Mesh(new T.SphereGeometry(1,192,128),new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec3 vL;`+VS.replace('{vU','{vL=position;vU'),fragmentShader:`varying vec3 vW,vN,vL;varying vec2 vU;uniform sampler2D a,n,t;uniform vec3 sun;uniform float near;uniform mat4 modelMatrix;
  void main(){vec3 l=normalize(vL),E=normalize(vec3(l.z,0.,-l.x)+1e-5),U=cross(l,E);vec3 q=texture2D(n,vU).xyz*2.-1.;q.xy*=1.25;
  q.xy+=near*((texture2D(t,vU*vec2(60.,30.)).xy*2.-1.)*.9+(texture2D(t,vU*vec2(214.,107.)).xy*2.-1.)*.6);
  vec3 N=normalize(mat3(modelMatrix)*(E*q.x+U*q.y+l*q.z));float d=max(dot(N,sun),0.)*smoothstep(-.05,.1,dot(normalize(vN),sun));
  vec3 c=texture2D(a,vU).rgb*vec3(1.75,1.7,1.62);gl_FragColor=vec4(c*(pow(d,.8)+.006),1.);${OUT}}`}));
  m.renderOrder=-7;return m;
}
// ---------- Mondgelände ----------
const hash=(x,y,k)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(k,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y,k)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hash(i,j,k),b=hash(i+1,j,k),c=hash(i,j+1,k),d=hash(i+1,j+1,k);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v-.5};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const SC=[[5200,.55],[1500,.6],[420,.6],[120,.6],[34,.55],[13,.5]];
const NR=190,NS=288,R1=27000,RC=250000;
export const cell=r=>Math.max(.5,r*2*Math.PI/NS);
export function height(x,z){
  const r=Math.hypot(x,z),ce=cell(r);let h=0;
  for(let i=0;i<SC.length;i++){const[s,p]=SC[i],w=1-ss(s/14,s/7,ce);if(w<=0)continue;const cx=Math.floor(x/s),cz=Math.floor(z/s);
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=cx+a,Z=cz+b;if(hash(X,Z,i*4+1)>p)continue;const q=hash(X,Z,i*4+2),R=s*(.12+.3*q*q),dx=x-(X+.2+.6*hash(X,Z,i*4+3))*s,dz=z-(Z+.2+.6*hash(X,Z,i*4+4))*s,d=Math.sqrt(dx*dx+dz*dz)/R;
      if(d<2.2)h+=w*R*.2*(d<1?(d*d-1)+.28*d**6:.28*Math.exp(-(((d-1)/.4)**2)))}}
  h*=.12+.88*ss(20,320,r);
  h+=vn(x/160,z/160,91)*9*ss(15,250,r)+vn(x/28,z/28,92)*.8;
  const m=ss(2600,9000,r);if(m>0){let k=vn(x/5200,z/5200,93)*1.5+vn(x/2100,z/2100,94)*.7+vn(x/800,z/800,95)*.25;h+=m*Math.max(0,k+.28)*1900}
  return h-r*r/(2*RC);
}
export function makeGround(sun,dn){
  const g=new T.Group(),n=NR*NS+1,pos=new Float32Array(n*3),nor=new Float32Array(n*3),sh=new Float32Array(n),rad=[0];
  for(let i=1,r=0;i<=NR;i++){r=.55*i+(R1-.55*NR)*(Math.exp(8.6*i/NR)-1)/(Math.exp(8.6)-1);rad.push(r)}
  pos[1]=height(0,0);const at=(i,j)=>i<=0?0:1+(i-1)*NS+((j%NS)+NS)%NS;
  for(let i=1;i<=NR;i++)for(let j=0;j<NS;j++){const a=j/NS*6.28318,k=at(i,j)*3,x=Math.cos(a)*rad[i],z=Math.sin(a)*rad[i];pos[k]=x;pos[k+2]=z;pos[k+1]=height(x,z)}
  const idx=[];for(let j=0;j<NS;j++)idx.push(0,at(1,j+1),at(1,j));
  for(let i=1;i<NR;i++)for(let j=0;j<NS;j++)idx.push(at(i,j),at(i,j+1),at(i+1,j),at(i+1,j),at(i,j+1),at(i+1,j+1));
  const H=(x,z)=>{const r=Math.hypot(x,z);if(r>=R1)return-1e9;let lo=0,hi=NR;while(hi-lo>1){const m=lo+hi>>1;rad[m]<=r?lo=m:hi=m}const f=(r-rad[lo])/(rad[hi]-rad[lo]),A=(Math.atan2(z,x)/6.28318+1)*NS,j=Math.floor(A),e=A-j,y=(i,j)=>pos[at(i,j)*3+1];return(y(lo,j)*(1-e)+y(lo,j+1)*e)*(1-f)+(y(hi,j)*(1-e)+y(hi,j+1)*e)*f};
  const sl=Math.hypot(sun.x,sun.z),ux=sun.x/sl,uz=sun.z/sl,tan=sun.y/sl;
  for(let k=0;k<n;k++){const x=pos[k*3],y=pos[k*3+1],z=pos[k*3+2],ce=cell(Math.hypot(x,z));let s=1;for(let d=ce*1.5,i=0;i<26;i++,d*=1.3){const e=H(x+ux*d,z+uz*d)-(y+tan*d);s=Math.min(s,1-ss(-.03*d,.05*d,e));if(s<=0)break}sh[k]=s}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('sh',new T.BufferAttribute(sh,1));geo.setIndex(idx);geo.computeVertexNormals();
  const u={a:{value:tex('dust.jpg',true,true)},n:{value:dn},sun:{value:sun},ship:{value:V(0,900,0)},fire:{value:0}};
  const mat=new T.ShaderMaterial({uniforms:u,vertexShader:`attribute float sh;varying float vS;`+VS.replace('{vU','{vS=sh;vU'),fragmentShader:`varying vec3 vW,vN;varying float vS;uniform sampler2D a,n;uniform vec3 sun,ship;uniform float fire;
  void main(){float D=distance(vW,cameraPosition);vec2 p=vW.xz;float f1=smoothstep(60.,8.,D),f2=smoothstep(900.,60.,D),f3=smoothstep(9000.,700.,D);
  vec2 m=(texture2D(n,p/3.1).xy*2.-1.)*f1*.6+(texture2D(n,p.yx/37.+.3).xy*2.-1.)*f2*.42+(texture2D(n,p/530.).xy*2.-1.)*f3*.42;
  vec3 N=normalize(normalize(vN)+vec3(m.x,0.,-m.y));float al=texture2D(a,p/11.).r*mix(1.,texture2D(a,p/1.7).r*4.4,f1*.7)*(texture2D(a,p/290.).r*2.2+.5)*(texture2D(a,p/6100.).r*3.4+.25);
  vec3 q=vW-ship;q-=sun*dot(q,sun);float S=mix(1.,smoothstep(1.7,2.5+max(ship.y-vW.y,0.)*.02,length(q*vec3(1.,.8,1.))),step(dot(vW-ship,sun),0.));
  float d=max(dot(N,sun),0.)*vS*S;vec3 V=normalize(cameraPosition-vW);d*=.85+.7*pow(max(dot(V,sun),0.),6.);
  float e=length(vW-ship+vec3(0.,3.,0.));vec3 c=vec3(1.,.97,.92)*al*(d*2.3+.012)+al*vec3(1.,.6,.28)*fire*24./(e*e+14.);gl_FragColor=vec4(c,1.);${OUT}}`});
  const M=new T.Mesh(geo,mat);M.frustumCulled=false;g.add(M);g.u=u;g.H=H;
  // Felsen mit Schatten
  const r=rng(5),N=520,rg=new T.IcosahedronGeometry(1,1),pp=rg.attributes.position;
  for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i),f=1+.55*vn(x*1.6+9,y*1.6+z*1.9,7)+.3*vn(x*4+3,y*4-z*3.1,8);pp.setXYZ(i,x*f,y*f*.72,z*f)}rg.computeVertexNormals();
  const ri=new T.InstancedMesh(rg,new T.MeshLambertMaterial({color:'#8b8781'}),N),sg=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
   si=new T.InstancedMesh(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.93*smoothstep(1.,.55,length(v)));}`}),N),
   mt=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),ya=Math.atan2(-uz,ux);
  for(let i=0;i<N;i++){const a=r()*6.283,d=8+240*r()**1.7,x=Math.cos(a)*d,z=Math.sin(a)*d,s=.1+(d>22?1.5*r()**9:.12*r())+.18*r()*r(),y=H(x,z);
    q.setFromEuler(e.set(r()*.6,r()*6.28,r()*.6));mt.compose(V(x,y+s*.25,z),q,V(s,s,s));ri.setMatrixAt(i,mt);
    const l=s*2.6;q.setFromEuler(e.set(0,ya,0));mt.compose(V(x-ux*l*.62,Math.max(H(x-ux*l,z-uz*l),H(x-ux*l*.5,z-uz*l*.5),y)+.015,z-uz*l*.62),q,V(l*1.5,1,s*1.9));si.setMatrixAt(i,mt)}
  ri.frustumCulled=si.frustumCulled=false;g.add(ri,si);
  // Landemarkierung
  g.mark=new T.Group();const bl=new T.MeshBasicMaterial({color:'#ffb14a'}),ps=new T.MeshLambertMaterial({color:'#999'});
  for(let i=0;i<10;i++){const a=i/10*6.283,x=Math.cos(a)*13,z=Math.sin(a)*13,y=H(x,z),b=new T.Mesh(new T.SphereGeometry(.16,12,8),bl),t=new T.Mesh(new T.CylinderGeometry(.04,.12,.5,6),ps);b.position.set(x,y+.6,z);t.position.set(x,y+.25,z);g.mark.add(b,t)}g.lamp=bl;
  const hu=[];for(let i=0;i<=72;i++){const a=i/72*6.28318;for(const R of[12.2,12.6])hu.push(Math.cos(a)*R,H(Math.cos(a)*R,Math.sin(a)*R)+.08,Math.sin(a)*R)}
  const hg=new T.BufferGeometry(),hi=[];hg.setAttribute('position',new T.Float32BufferAttribute(hu,3));for(let i=0;i<72;i++){const k=i*2;hi.push(k,k+1,k+2,k+1,k+3,k+2)}hg.setIndex(hi);
  g.ring=new T.Mesh(hg,new T.MeshBasicMaterial({color:'#ffb14a',transparent:true,opacity:.8,side:T.DoubleSide,depthTest:true}));g.mark.add(g.ring);g.add(g.mark);
  return g;
}
