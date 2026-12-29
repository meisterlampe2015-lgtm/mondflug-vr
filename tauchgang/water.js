// Wasser: gemeinsames Licht, Sichtweite, Kaustik, Oberfläche, Schwebstoffe
import * as T from './three.module.min.js';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const L=new T.TextureLoader();
export function tex(f,srgb=true,rep=true,flip=true){const t=L.load('./'+f+'.webp');if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.flipY=flip;return t}
const C=c=>new T.Color(c);
export const U={time:{value:0},up:{value:C('#58c3d6')},mid:{value:C('#1f7fa0')},low:{value:C('#0b3f5c')},fog:{value:.03},sunC:{value:C('#fff')},sunD:{value:V(.35,.88,-.32).normalize()},ca:{value:tex('tex/caustic',false)},lp:{value:V()},ld:{value:V(0,-.1,-1).normalize()},li:{value:0},amb:{value:1},sub:{value:V()},feed:{value:0},rep:{value:2.3},px:{value:1}};
export const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export const OUT='\n#include <colorspace_fragment>\n';
export const WATER=`uniform vec3 up,mid,low,sunC,sunD;uniform float fog;vec3 water(vec3 d){vec3 c=d.y>0.?mix(mid,up,pow(d.y,.85)):mix(mid,low,pow(-d.y,.6));float s=max(dot(d,sunD),0.);return c+sunC*(pow(s,7.)*.10+pow(s,60.)*.22);}`;
const VS=(def,dec)=>`uniform float time;uniform vec3 sub;varying vec3 vW,vN,vC,vO;varying vec2 vU;${dec}
void main(){vec3 p=position,n=normal;vU=uv;vO=position;vC=vec3(1.);
#ifdef USE_COLOR
vC=color;
#endif
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
vec3 seed=vec3(0.);
#ifdef USE_INSTANCING
seed=instanceMatrix[3].xyz;
#endif
${def}
#ifndef FREE
#ifdef USE_INSTANCING
p=(instanceMatrix*vec4(p,1.)).xyz;n=mat3(instanceMatrix)*n;
#endif
vec4 w=modelMatrix*vec4(p,1.);n=mat3(modelMatrix)*n;
#else
vec4 w=vec4(p,1.);
#endif
vN=n;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// Ein Material für alles unter Wasser. o.vert verformt, o.frag verändert alb/N/gl/em
export const MODE={shallow:true};
export function mat(o={}){
  const u={...Object.fromEntries(['time','up','mid','low','fog','sunC','sunD','ca','lp','ld','li','amb','sub'].map(k=>[k,U[k]])),col:{value:C(o.color||'#fff')},gloss:{value:o.gloss??.25},...(o.map?{map:{value:o.map}}:{}),...(o.nmap?{nmap:{value:o.nmap},ns:{value:o.ns??1}}:{}),tile:{value:o.tile||1},...(o.uniforms||{})};
  const d={};if(o.map)d.MAP=1;if(o.nmap)d.NMAP=1;if(o.tri)d.TRI=1;if(o.alpha)d.ALPHA=o.alpha===true?'0.45':o.alpha;if(o.free)d.FREE=1;if(o.sss)d.SSS=1;if(MODE.shallow)d.SHALLOW=1;
  return new T.ShaderMaterial({uniforms:u,defines:d,side:o.side??T.FrontSide,vertexColors:!!o.vc,transparent:!!o.transparent,depthWrite:o.depthWrite??true,blending:o.blending||T.NormalBlending,vertexShader:VS(o.vert||'',o.dec||''),fragmentShader:`varying vec3 vW,vN,vC,vO;varying vec2 vU;uniform sampler2D ca;uniform vec3 lp,ld,col;uniform float time,li,amb,gloss,tile;
#ifdef MAP
uniform sampler2D map;
#endif
#ifdef NMAP
uniform sampler2D nmap;uniform float ns;
#endif
${WATER}${NOISE}${o.fdec||''}
vec3 bump(vec3 N,vec2 uv,vec3 m){vec3 a=dFdx(vW),b=dFdy(vW);vec2 s=dFdx(uv),t=dFdy(uv);vec3 A=cross(b,N),B=cross(N,a);vec3 Tn=A*s.x+B*t.x,Bn=A*s.y+B*t.y;float k=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-20));return normalize(mat3(Tn*k,Bn*k,N)*m);}
void main(){vec3 N=normalize(vN),E=cameraPosition-vW;float D=length(E);E/=D;
#ifndef FIXN
if(!gl_FrontFacing)N=-N;
#endif
vec3 alb=vC*col,em=vec3(0.);float gl=gloss,al=1.;
#ifdef TRI
vec3 q=vW*tile,w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;vec3 m0=texture2D(map,q.zy).rgb*w.x+texture2D(map,q.xz).rgb*w.y+texture2D(map,q.xy).rgb*w.z;alb*=m0;
#ifdef NMAP
vec3 a0=texture2D(nmap,q.zy).xyz*2.-1.,a1=texture2D(nmap,q.xz).xyz*2.-1.,a2=texture2D(nmap,q.xy).xyz*2.-1.;N=normalize(N+(vec3(0.,a0.y,a0.x)*w.x+vec3(a1.x,0.,a1.y)*w.y+vec3(a2.xy,0.)*w.z)*ns);
#endif
#else
#ifdef MAP
vec4 m0=texture2D(map,vU*tile);
#ifdef ALPHA
if(m0.a<ALPHA)discard;
#endif
alb*=m0.rgb;
#endif
#ifdef NMAP
vec3 a0=texture2D(nmap,vU*tile).xyz*2.-1.;a0.xy*=ns;N=bump(N,vU*tile,a0);
#endif
#endif
${o.frag||''}
vec3 A0=mix(low,up,N.y*.5+.5);A0=mix(vec3(dot(A0,vec3(.3,.45,.25))),A0,.55);vec3 li0=A0*amb*1.15;float cc=0.;
#ifdef SHALLOW
float sl=max(dot(N,sunD),0.);
#ifdef SSS
sl=mix(sl,.55,.5);
#endif
vec2 cq=vW.xz+sunD.xz/sunD.y*(20.-vW.y);float c1=texture2D(ca,cq*.115+time*vec2(.011,.017)).r,c2=texture2D(ca,cq*.097-time*vec2(.015,.008)+.37).r;cc=min(c1,c2);li0+=sunC*sl*(.42+cc*3.4);
#endif
vec3 l=lp-vW;float ll=length(l);l/=ll;float cone=smoothstep(.62,.94,dot(-l,ld))+.12*smoothstep(-.1,.7,dot(-l,ld));vec3 at=exp(-ll*vec3(.030,.013,.016))*li*cone/(1.+ll*ll*.0045);
li0+=at*(max(dot(N,l),0.)*.92+.08);
vec3 c=alb*li0;vec3 h=normalize(l+E);c+=gl*(at*pow(max(dot(N,h),0.),40.)*.55
#ifdef SHALLOW
+sunC*(.3+cc*2.)*pow(max(dot(N,normalize(sunD+E)),0.),30.)*.35
#endif
);
c+=em;float f=exp(-D*fog);c=mix(water(-E),c,f);gl_FragColor=vec4(c,al);${OUT}}`})}
const SM=o=>new T.ShaderMaterial(o);
const pick=(...k)=>Object.fromEntries(k.map(n=>[n,U[n]]));
export function makeWater(scene){
  const g=new T.Group();scene.add(g);
  const bg=new T.Mesh(new T.SphereGeometry(900,48,32),SM({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:pick('up','mid','low','sunC','sunD','fog'),vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 d;${WATER}void main(){vec3 c=water(normalize(d));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/300.;gl_FragColor=vec4(max(c,0.),1.);${OUT}}`}));bg.renderOrder=-50;bg.frustumCulled=false;g.add(bg);
  // Himmel über dem Meer
  const sky=new T.Mesh(new T.SphereGeometry(880,48,32),SM({side:T.BackSide,depthWrite:false,uniforms:pick('sunD','time'),vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 d;uniform vec3 sunD;uniform float time;${NOISE}void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(vec3(.62,.80,.92),vec3(.10,.30,.66),pow(y,.5));vec2 q=n.xz/(y+.09);vec3 a=vec3(q*1.1+time*.004,1.);float k=n3(a)*.5+n3(a*2.3)*.27+n3(a*5.1)*.14+n3(a*11.)*.09;k=smoothstep(.52,.80,k)*smoothstep(.02,.16,y);float s=max(dot(n,sunD),0.);c=mix(c,vec3(.97),k*.85);c+=vec3(1.,.9,.7)*(pow(s,10.)*.14+pow(s,900.)*3.);gl_FragColor=vec4(c,1.);${OUT}}`}));sky.renderOrder=-49;sky.frustumCulled=false;g.add(sky);
  // Wasseroberfläche, von oben und unten
  const wn=tex('tex/waves_n',false),surf=new T.Mesh(new T.PlaneGeometry(1600,1600,1,1).rotateX(-Math.PI/2),SM({side:T.DoubleSide,uniforms:{...pick('time','up','mid','low','fog','sunC','sunD'),wn:{value:wn}},vertexShader:`varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,fragmentShader:`varying vec3 w;uniform sampler2D wn;uniform float time;${WATER}
  void main(){vec3 E=cameraPosition-w;float D=length(E);E/=D;vec2 p=w.xz;vec2 n=(texture2D(wn,p*.022+time*vec2(.006,.009)).xy+texture2D(wn,p*.061-time*vec2(.014,.006)).xy+texture2D(wn,p*.19+time*vec2(.02,-.026)).xy*.7)*2.-2.7;n*=1./(1.+D*.012);
  vec3 c;if(cameraPosition.y>w.y){vec3 N=normalize(vec3(n.x*.42,1.,n.y*.42));float F=.03+.97*pow(1.-max(dot(N,E),0.),5.);vec3 r=reflect(-E,N);r.y=abs(r.y);vec3 s=mix(vec3(.62,.80,.92),vec3(.10,.30,.66),pow(r.y,.5));vec3 deep=mix(vec3(.01,.16,.24),vec3(.03,.36,.42),clamp(n.x+n.y+.4,0.,1.)*.5);c=mix(deep,s,F)+vec3(1.,.93,.8)*pow(max(dot(r,sunD),0.),180.)*3.;c=mix(c,vec3(.62,.80,.92),smoothstep(160.,760.,D));}
  else{vec3 N=normalize(vec3(n.x*.75,-1.,n.y*.75));float ct=dot(E,N);float win=smoothstep(.52,.80,ct);vec3 t=refract(-E,N,1.33);vec3 s=mix(vec3(.55,.85,.95),vec3(.85,.97,1.),max(t.y,0.));s+=sunC*2.2*pow(max(dot(normalize(t+vec3(0.,1e-4,0.)),sunD),0.),26.);vec3 r=mix(mid,up,.35+.5*clamp(n.x+n.y,-.6,.8));c=mix(r,s,win);c=mix(water(-E),c,exp(-D*fog*.62));}
  gl_FragColor=vec4(c,1.);${OUT}}`}));surf.frustumCulled=false;g.add(surf);
  // Sonnenstrahlen
  const rg=new T.InstancedMesh(new T.PlaneGeometry(1,1).translate(0,-.5,0),SM({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{...pick('time','sunD','sunC'),a:{value:1},sub:U.sub},vertexShader:`uniform vec3 sunD,sub;uniform float time;varying vec2 v;varying float s,f;void main(){v=uv;vec3 c=instanceMatrix[3].xyz;s=c.x*3.1+c.z*1.7;vec2 o=mod(c.xz-sub.xz+35.,70.)-35.;vec3 b=vec3(sub.x+o.x,sub.y+16.,sub.z+o.y);vec3 e=normalize(cameraPosition-b),r=normalize(cross(sunD,e));vec3 q=b+r*position.x*(1.6+2.5*fract(s))-sunD*(-position.y)*44.;f=smoothstep(3.,10.,length(o))*smoothstep(35.,22.,length(o))*(.45+.55*sin(time*.6*(.6+fract(s*.7))+s));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,fragmentShader:`varying vec2 v;varying float s,f;uniform float time,a;uniform vec3 sunC;void main(){float x=v.x*2.-1.;float k=exp(-x*x*5.)*(1.-x*x)*(.6+.4*sin(x*9.+s+time*.4));k*=smoothstep(0.,.55,v.y)*smoothstep(1.,.8,v.y);gl_FragColor=vec4(sunC*vec3(.55,.95,1.)*k*max(f,0.)*a*.13,1.);}`}),44);
  {const r=rng(4),m=new T.Matrix4();for(let i=0;i<44;i++){m.makeTranslation(r()*70,0,r()*70);rg.setMatrixAt(i,m)}}rg.frustumCulled=false;rg.renderOrder=30;g.add(rg);
  // Schwebstoffe und Leuchtfunken
  const pts=(n,box,vs,fs,un={},seed=9)=>{const r=rng(seed),a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=r()*box;const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(a,3));const o=new T.Points(q,SM({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...pick('time','sub','lp','ld','li','px','sunC','up','amb'),fl:{value:V()},k:{value:1},...un},vertexShader:`uniform float time,li,px,k,amb;uniform vec3 sub,lp,ld,fl,sunC,up;varying vec3 c;varying float a;void main(){vec3 p=mod(position-sub+fl+${(box/2).toFixed(1)},${box.toFixed(1)})-${(box/2).toFixed(1)};float d=length(p);vec3 w=sub+p;${vs}}`,fragmentShader:`varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;${fs}}`}));o.frustumCulled=false;o.renderOrder=31;g.add(o);return o};
  const snow=pts(2600,26,`vec4 e=viewMatrix*vec4(w,1.);float r=fract(position.x*7.13);gl_PointSize=clamp(px*(7.+16.*r*r)/max(-e.z,.4),1.2,9.);vec3 l=w-lp;float ll=length(l);float cn=smoothstep(.70,.95,dot(l/ll,ld));c=(sunC*.30+up*.5*amb+vec3(.8,.95,1.)*li*cn*.5/(1.+ll*ll*.02));a=smoothstep(1.9,2.4,d)*smoothstep(13.,7.,d)*(.35+.65*r)*k;gl_Position=projectionMatrix*e;`,`gl_FragColor=vec4(c*a*smoothstep(1.,.2,d)*.55,1.);`);
  const glow=pts(900,44,`vec4 e=viewMatrix*vec4(w,1.);float r=fract(position.x*3.71),q=fract(position.y*5.3);float s=pow(max(0.,sin(time*(.35+q*.8)+position.z*9.)),18.);gl_PointSize=clamp(px*(26.+40.*r)/max(-e.z,.6),2.,26.);c=mix(vec3(.08,.45,1.),vec3(.15,1.,.75),q);c=mix(c,vec3(.7,.3,1.),step(.93,r));a=s*k*smoothstep(2.,3.4,d)*smoothstep(22.,14.,d);gl_Position=projectionMatrix*e;`,`gl_FragColor=vec4(c*a*(exp(-d*d*5.)*.7+exp(-d*d*60.)*1.5)*step(d,1.),1.);`,{},12);
  // Blasen
  const BN=260,bub=(()=>{const a=new Float32Array(BN*3),s=new Float32Array(BN),r=rng(6);for(let i=0;i<BN;i++){a.set([r(),r(),r()],i*3);s[i]=r()}const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(a,3));q.setAttribute('s',new T.BufferAttribute(s,1));const o=new T.Points(q,SM({transparent:true,depthWrite:false,uniforms:{...pick('time','sub','px','up','sunC','li'),k:{value:0},v:{value:1}},vertexShader:`attribute float s;uniform float time,px,k,v;uniform vec3 sub;varying float a;void main(){float u=fract(position.y+time*v*(.10+.10*s));float an=position.x*6.283+u*2.;float r=2.0+position.z*4.5;vec3 w=sub+vec3(cos(an)*r+sin(u*30.+s*9.)*.08,-4.+u*12.,sin(an)*r);vec4 e=viewMatrix*vec4(w,1.);gl_PointSize=clamp(px*(14.+60.*s*s*s)/max(-e.z,.5),2.,46.);a=step(s,k)*smoothstep(0.,.08,u)*smoothstep(1.,.8,u);gl_Position=projectionMatrix*e;}`,fragmentShader:`varying float a;uniform vec3 up,sunC;uniform float li;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p);if(d>1.||a<.01)discard;float r=smoothstep(.55,.98,d);float h=smoothstep(.35,.0,length(p-vec2(-.3,-.4)));vec3 c=up*1.3+sunC*.35+li*.12;gl_FragColor=vec4(c*(r*.8+.2)+h*(.5*sunC+li*.2),a*(r*.75+h+.10));${OUT}}`}));o.frustumCulled=false;o.renderOrder=32;g.add(o);return o})();
  return{g,bg,sky,surf,rays:rg,snow,glow,bub};
}
// Farben je Tiefe
const K=[[0,'#7fd6e0','#2a98b4','#0c5470',.020,'#fff6e2',1.1,1.1,0],[18,'#5cd0ea','#1784b4','#0a4a70',.021,'#fff0d2',1.08,1.15,.25],[45,'#36a4d0','#0f6294','#06304e',.019,'#a8dcf0',.68,1.0,.7],[120,'#1f6fa8','#0a3c68','#03182f',.016,'#5fa6d8',.38,.72,1.3],[320,'#0c3563','#041a38','#010a18',.017,'#1f4a86',.10,.55,2.2],[700,'#04142c','#020a18','#00040a',.020,'#04102a',.02,.42,2.9],[1500,'#010409','#010307','#000204',.024,'#000',0,.30,3.2],[3000,'#010408','#010306','#000204',.021,'#000',0,.30,3.6],[3700,'#0b2c3c','#051a26','#020b12',.0125,'#000',0,.62,7.5],[3900,'#0b2c3c','#051a26','#020b12',.0125,'#000',0,.62,7.5]].map(k=>[k[0],C(k[1]),C(k[2]),C(k[3]),k[4],C(k[5]).multiplyScalar(k[6]),k[7],k[8]]);
export function setDepth(d,murk=0){let i=0;while(i<K.length-2&&d>K[i+1][0])i++;const a=K[i],b=K[i+1],t=T.MathUtils.clamp((d-a[0])/(b[0]-a[0]),0,1),m=T.MathUtils.lerp;U.up.value.lerpColors(a[1],b[1],t);U.mid.value.lerpColors(a[2],b[2],t);U.low.value.lerpColors(a[3],b[3],t);U.sunC.value.lerpColors(a[5],b[5],t);U.fog.value=m(a[4],b[4],t)+murk*.42;U.amb.value=m(a[6],b[6],t);U.li.value=m(a[7],b[7],t);if(murk>0){const k=murk*.8;U.up.value.lerp(U.mid.value,k);U.low.value.lerp(U.mid.value,k)}}
