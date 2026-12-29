// Bug der Titanic auf 3.800 m Tiefe, frei nachgebaut. s = Meter vom Vordersteven nach achtern, Welt-z = -s
import * as T from './three.module.min.js';
import {V,U,mat,tex,rng} from './water.js';
import {Builder,glowSprite} from './fauna.js';
import {TT,fbm,vn,ground} from './reef.js';
const {lerp,clamp,smoothstep:ss}=T.MathUtils;
export const YF=17,YW=14.2,YB=17,YA=19.8,YT=22.6,END=132;
export const deckY=s=>s<39?YF+1.1*(1-ss(s,0,30)):s<54?YW:YB;
export const hb=(s,y)=>{const t=clamp(y/17,0,1),L=lerp(66,46,t),f=1-(1-clamp(s/L,0,1))**2;return Math.max(.16,14.1*Math.pow(f,lerp(.92,.70,t))*(1-.06*(1-t)))};
export const HOLE={x:3.1,s0:85,s1:92},HALL={x:7.4,s0:81,s1:96,y0:9.2};
export const LAND=V(17,0,30);
export const floorH=(x,z)=>{const s=-z,n=fbm(x*.05+40,z*.05+40,4)*1.8+fbm(x*.4,z*.4,2)*.22-1.3;let b=0;if(s>-14){const e=Math.max(0,Math.abs(x)-hb(clamp(s,0,140),2)),d=s<0?Math.hypot(e,s):e;b=2.6*Math.exp(-d*d/60)*ss(s,-14,4)}const dl=Math.hypot(x-LAND.x,z-LAND.z);return lerp(n*.25,n+b,ss(dl,5,14))};
export function topAt(x,s){const ax=Math.abs(x);if(s<0||s>END)return-9;if(s>=55&&s<END-8&&ax<hb(s,17)-.2)return ax<5.2&&s>57&&s<82?YT+2.7:YT;return ax<hb(s,17)?deckY(s):-9}
export function makeTitanic(){
  const g=new T.Group(),r=rng(77),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),I=new T.Matrix4();
  const rust=mat({tri:true,map:TT.rust,nmap:TT.rust_n,tile:.115,ns:1.1,vc:true,gloss:.10,side:T.DoubleSide,frag:`float hq=n3(vW*.35)*.6+n3(vW*1.7)*.4;alb=mix(alb,vec3(.23,.135,.08),.38);alb*=.74+.55*hq;alb=mix(alb,alb*vec3(.55,.75,.85)+.012,smoothstep(.55,.75,n3(vW*.21+9.)));float mud=smoothstep(.55,.95,N.y);alb=mix(alb,vec3(.30,.245,.19),mud*.45);`});
  const wood=mat({map:TT.boards,nmap:TT.boards_n,ns:.9,vc:true,gloss:.06,side:T.DoubleSide,frag:`alb*=.7+.6*n3(vW*.5);alb=mix(alb,vec3(.33,.27,.21),smoothstep(.45,.8,n3(vW*.9+4.))*.7);`});
  const dark=mat({color:'#050403',side:T.DoubleSide,gloss:.0}),h=new Builder(),d=new Builder(),c1=[.9,.9,.9],c2=[.62,.6,.6],blk=[.35,.34,.34];
  const box=(b,x,y,s,w,H,l,c=c1,rx=0,ry=0,rz=0)=>{M.compose(V(x,y,-s),Q.setFromEuler(E.set(rx,ry,rz)),V(w,H,l));b.add(new T.BoxGeometry(1,1,1),M,c)},cyl=(b,a,e,r0,r1=r0,n=10,c=c1)=>b.tube([a,a.clone().lerp(e,.5),e],u=>lerp(r0,r1,u),n,()=>c);
  // ---- Rumpf ----
  const grid=(b,ns,ny,f,c)=>{const o=b.p.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=ns;i++){const p=f(i/ns,j/ny);b.p.push(p[0],p[1],p[2]);b.c.push(...(typeof c==='function'?c(i/ns,j/ny,p):c))}for(let j=0;j<ny;j++)for(let i=0;i<ns;i++){const a=o+j*(ns+1)+i,q=a+ns+1;b.i.push(a,a+1,q,a+1,q+1,q)}};
  const brk=(s,y)=>ss(s,END-14,END)*(3*fbm(y*.7,s*.5,3)+2);
  for(const S of[-1,1])grid(h,220,26,(u,v)=>{const s=END*(u*.55+.45*u*u)+(u>.97?(fbm(v*9,S*4+8,3)-.4)*9:0),yt=(s<39?deckY(s)+1.15:s<54?YW+1.15:YB)-brk(s,v*9)*v,y=lerp(-5,yt,v),w=hb(s,y)+.10*(fbm(s*.22+S*9+20,y*.35+9,3)-.45)*Math.min(1,s*.3);return[S*w,y,-s]},(u,v)=>{const k=v>.97?.6:.95;return[k,k,k]});
  cyl(h,V(0,-5,.02),V(0,deckY(0)+1.2,.10),.24,.2,10,c2);
  // Schandeckel und Scheuerleisten
  for(const S of[-1,1])for(const[y0,w,s0,s1]of[[1.2,.13,0,54],[-1.6,.06,0,118],[-4.4,.05,0,118]]){const p=[];for(let i=0;i<=80;i++){const s=lerp(s0,s1,i/80),y=(y0>0?deckY(s)+y0:YB+y0);p.push(V(S*(hb(s,y)+.02),y,-s))}h.tube(p,()=>w,6,()=>c2)}
  // ---- Decks aus Holz ----
  const deck=(s0,s1,y,xf,ns=40,nx=14,c=[1,1,1],sag=0)=>{const o=d.p.length/3;const uv=d.uv||(d.uv=[]);for(let j=0;j<=ns;j++)for(let i=0;i<=nx;i++){const s=lerp(s0,s1,j/ns),[a,b]=xf(s),x=lerp(a,b,i/nx),Y=(typeof y==='function'?y(s):y)-sag*(fbm(x*.25+9,s*.25+5,3)-.3);d.p.push(x,Y,-s);d.c.push(...c);uv.push(x*.42,s*.42)}for(let j=0;j<ns;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i,q=a+nx+1;d.i.push(a,a+1,q,a+1,q+1,q)}};
  const full=k=>s=>[-hb(s,17)+k,hb(s,17)-k];
  deck(.3,39,deckY,full(.05),60,16,[1,1,1],.12);deck(39,54.2,YW,full(.05),24,16,[1,1,1],.2);deck(54,END-6,YB,full(.05),70,14,[.8,.8,.8],.3);deck(56,END-9,YA,full(.4),60,14,[.85,.85,.85],.3);
  deck(55,HOLE.s0,YT,full(.2),44,16,[1,1,1],.35);deck(HOLE.s1,END-11,YT,full(.2),40,16,[1,1,1],.6);for(const S of[-1,1])deck(HOLE.s0,HOLE.s1,YT,s=>S<0?[-hb(s,17)+.2,-HOLE.x]:[HOLE.x,hb(s,17)-.2],10,8,[1,1,1],.2);
  // Kante Back/Welldeck, Brückenfront
  const wall=(s,y0,y1,w,win,cw=c1)=>{grid(h,30,6,(u,v)=>[lerp(-w,w,u),lerp(y0,y1,v),-s-.03*Math.sin(u*40)],cw);if(win)for(let x=-w+1.4;x<=w-1.2;x+=win){box(h,x,(y0+y1)/2+.15,s-.06,1.25,1.5,.12,c2);W.push([x,(y0+y1)/2+.15,s-.14,0])}},W=[];
  wall(39,YW,YF,hb(39,17)-.1);wall(54,YW,YB+.1,hb(54,17)-.1,0);wall(55,YB,YA,hb(55,17)-.4,2.5);wall(55.2,YA,YT,hb(55,17)-.5,2.5);
  // Brückenreling und Ruderhaus-Reste
  for(const S of[-1,1]){box(h,S*8.5,YT+.6,55.2,10,1.2,.12);box(h,S*13.2,YT+.6,57.4,.12,1.2,4.4)}box(h,0,YT+.10,58,8,.2,3.4,c2);
  cyl(h,V(0,YT,-57.6),V(0,YT+1.05,-57.6),.17,.12,14,[1.5,1.35,.8]);cyl(h,V(-.28,YT+1.05,-57.6),V(.28,YT+1.05,-57.6),.17,.17,14,[1.6,1.4,.8]);
  // Offiziersquartiere, Häuser, Schornsteinschächte
  const house=(s0,s1,w,y,H,win=2.4)=>{for(const S of[-1,1]){grid(h,26,5,(u,v)=>[S*w+.06*Math.sin(u*31),lerp(y,y+H,v)-(v>.8?.25*fbm(u*9+s0,S+3,2):0),-lerp(s0,s1,u)],c1);for(let s=s0+1.3;s<s1-1;s+=win){box(h,S*(w+.03),y+1.55,s,.12,1.05,.95,c2);W.push([S*(w+.11),y+1.55,s,S])}}grid(h,8,5,(u,v)=>[lerp(-w,w,u),lerp(y,y+H,v),-s0],c1);grid(h,8,5,(u,v)=>[lerp(-w,w,u),lerp(y,y+H,v),-s1],c1);grid(h,20,8,(u,v)=>[lerp(-w,w,v),y+H-.5*fbm(u*7+s0,v*4,3)*ss(u,.1,.5),-lerp(s0,s1,u)],[.8,.8,.8])};
  house(60.5,70,5,YT,2.6);house(78,83.5,5,YT,2.6);house(97,104,5.5,YT,2.6);
  for(const s of[74,110]){const p=[];for(let i=0;i<=30;i++){const a=i/30*6.283;p.push(V(Math.cos(a)*3.1,YT+.55+.12*Math.sin(a*5),-s-Math.sin(a)*3.9))}h.tube(p,()=>.22,7,()=>c2);const dg=new T.Mesh(new T.CircleGeometry(1,32).rotateX(-Math.PI/2).scale(3,1,3.8),dark);dg.position.set(0,YT+.42,-s);g.add(dg)}
  // Seitenwände A- und B-Deck mit Fenstern
  for(const S of[-1,1]){grid(h,80,8,(u,v)=>{const s=lerp(55,END-8,u);return[S*(hb(s,17)-.25-.5*v),lerp(YB,YT-.15,v)-brk(s,v)*v*.7,-s]},c1);for(let s=57;s<END-16;s+=1.75){W.push([S*(hb(s,17)-.30),YB+1.5,s,S]);if(s%3.5<1.75)W.push([S*(hb(s,17)-.52),YA+1.5,s,S])}
    for(let s=56;s<END-14;s+=5.2)cyl(h,V(S*(hb(s,17)-.15),YB,-s),V(S*(hb(s,17)-.6),YT,-s),.09,.09,6,c2)}
  // ---- Reling ----
  const rail=(f,s0,s1,st,H,gap)=>{let on=[];const fl=()=>{if(on.length>1)for(const k of[1,.68,.36])h.tube(on.map(p=>p.clone().add(V(0,H*k,0))),()=>k===1?.045:.026,5,()=>c1);on=[]};for(let s=s0;s<=s1;s+=st){const p=f(s);if(gap(s)){fl();continue}const b=V((r()-.5)*.08,0,(r()-.5)*.05);on.push(p.clone().add(b));cyl(h,p,p.clone().add(V(b.x,H+.04,b.z)),.038,.032,5,c1)}fl()};
  for(const S of[-1,1]){rail(s=>V(S*(hb(s,17)-.5),YT,-s),62,112,1.5,1.1,s=>(s*7%23)<7||S>0&&s>84&&s<91)}
  // eine echte Schrittweite für die vordere Reling
  for(const S of[-1,1])for(let s=0;s<=36;s+=1.15){if(S>0&&s>20&&s<26||S<0&&s>29&&s<33)continue;const p=V(S*(hb(s,17)-.1),deckY(s)+1.15,-s);cyl(h,p,p.clone().add(V((r()-.5)*.07,1.05,0)),.038,.032,5,c1)}
  for(const S of[-1,1])for(const k of[1,.68,.36])for(const[a,b]of S>0?[[0,20],[26,37]]:[[0,29],[33,37]]){const p=[];for(let i=0;i<=30;i++){const s=lerp(a,b,i/30);p.push(V(S*(hb(s,17)-.1+.03*Math.sin(s*2.1)),deckY(s)+1.15+1.05*k+.04*Math.sin(s*1.3+k),-s))}h.tube(p,()=>k===1?.05:.028,6,()=>c1)}
  // ---- Vordeck ----
  cyl(h,V(0,YF+1,-4.2),V(0,YF+4.2,-4.6),.26,.2,12);cyl(h,V(0,YF+4.1,-4.6),V(.2,YF+5.0,1.6),.17,.10,9);cyl(h,V(0,YF+1.8,-4.4),V(.1,YF+4.6,-1.4),.07,.07,6,c2);
  const anchor=(P,rot,k=1)=>{const b=new Builder();b.tube([V(0,0,0),V(0,2.9,0)],()=>.17,8,()=>c1);b.tube([V(-1.25,.95,0),V(-.95,.15,0),V(0,-.15,0),V(.95,.15,0),V(1.25,.95,0)],u=>.15+.10*Math.sin(u*3.14),8,()=>c1);b.tube([V(-.9,2.75,0),V(.9,2.75,0)],()=>.10,7,()=>c1);const G=b.geo(),q=new T.Matrix4().compose(P,new T.Quaternion().setFromEuler(new T.Euler(...rot)),V(k,k,k));h.add(G,q,c1)};
  anchor(V(0,deckY(8)+.35,-9.6),[-Math.PI/2+.06,0,0],1.15);for(const S of[-1,1]){const s=9.5,y=12.4;anchor(V(S*(hb(s,y)+.25),y-1.2,-s),[0,S*1.05,0],1.0);cyl(h,V(S*(hb(s,y+1.9)-.4),y+1.9,-s),V(S*(hb(s,y+1.9)+.30),y+1.8,-s),.62,.75,16,c2)}
  for(const S of[-1,1]){cyl(h,V(S*2.6,YF+.1,-24),V(S*2.6,YF+1.3,-24),.75,.5,18);cyl(h,V(S*2.6,YF+1.3,-24),V(S*2.6,YF+1.5,-24),.72,.66,18,c2);cyl(h,V(S*4.4,YF+.1,-18),V(S*4.4,YF+1.0,-18),.5,.36,14);for(const s of[14,28,35]){for(const e of[0,.9]){const x=S*(hb(s,17)-1.5);cyl(h,V(x,YF+.1,-s-e),V(x,YF+.85,-s-e),.2,.23,10);}}box(h,S*2.4,YF+.45,20.8,1.5,.9,1.2,c2);
    // Ladekräne im Welldeck
    cyl(h,V(S*8.2,YW,-47),V(S*8.2,YW+4.6,-47),.42,.3,12);cyl(h,V(S*8.2,YW+3.9,-47),V(S*6.2,YW+7.6,-39.5),.2,.1,8);box(h,S*8.2,YW+1.2,47,1.5,1.7,1.6,c2)}
  // Wellenbrecher, Luken
  for(const S of[-1,1])box(h,S*4.2,YF+.75,28.2,9.2,1.3,.12,c1,0,S*.42,0);
  const hatch=(y,s,w,l)=>{for(const S of[-1,1]){box(h,S*w/2,y+.45,s,.16,.95,l,c2);box(h,0,y+.45,s+S*l/2,w,.95,.16,c2)}const m=new T.Mesh(new T.PlaneGeometry(w,l).rotateX(-Math.PI/2),dark);m.position.set(0,y+.22,-s);g.add(m)};hatch(YF,33.8,4.6,4.8);hatch(YW,46.5,5.4,5.6);
  // Ketten: von der Winde zu den Klüsen
  const lk=new T.TorusGeometry(.20,.065,6,12);lk.scale(.72,1,1);lk.rotateX(Math.PI/2);const ch=[];for(const S of[-1,1])for(let i=0;i<40;i++){const u=i/39,s=lerp(23,7.6,u),x=S*(lerp(2.6,3.3,u)+.22*Math.sin(u*7+S));ch.push([V(x,deckY(s)+.17+.02*Math.sin(i*2.1),-s),i%2*1.35])}const cm=new T.InstancedMesh(lk,mat({tri:true,map:TT.rust,tile:.5,gloss:.1}),ch.length);ch.forEach(([p,a],i)=>cm.setMatrixAt(i,M.compose(p,Q.setFromEuler(E.set(0,.05*Math.sin(i),a)),V(1,1,1))));cm.computeBoundingSphere();g.add(cm);
  // Umgestürzter Mast mit Krähennest
  const m0=V(.4,YW+2.2,-41.5),m1=V(-1.2,YT+4.2,-70);cyl(h,V(0,YW,-41),m0,.55,.5,14);{const p=[];for(let i=0;i<=20;i++){const u=i/20;p.push(m0.clone().lerp(m1,u).add(V(0,-1.1*Math.sin(u*3.14),0)))}h.tube(p,u=>.48-.26*u,14,()=>c1);const n=p[9],q=p[10].clone().sub(p[9]).normalize();const cn=[];for(let i=0;i<3;i++)cn.push(n.clone().addScaledVector(q,i*.62).add(V(0,.62,0)));h.tube(cn,()=>.72,16,()=>c2)}
  // Bootsdavits
  for(const S of[-1,1])for(const s of[63,67,71,75,99,103,107]){const x=S*(hb(s,17)-.9),p=[];for(let i=0;i<=10;i++){const a=i/10;p.push(V(x+S*(.1+1.35*a*a),YT+3.3*Math.sin(a*1.75),-s))}if((s*3+S)%5>0)h.tube(p,u=>.16-.05*u,7,()=>c1);box(h,x-S*.3,YT+.25,s,1.2,.5,.6,c2)}
  // Abrisskante: Platten, Träger, Kabel
  for(let i=0;i<120;i++){const u=r(),s=END-12+u*16,x=(r()*2-1)*13,y=lerp(YT-1,-1,ss(u,.1,1))*(.35+.65*r());box(h,x,y,s,.4+r()*r()*5,.05+.2*r(),.6+r()*4.5,r()<.5?c1:c2,(r()-.3)*1.5,r()*3,(r()-.5)*1.4)}
  for(let i=0;i<5;i++)grid(h,14,10,(u,v)=>{const s=END-15+u*(13+i*1.6),x=lerp(-12.5,12.5,v);return[x,[YT,YA,YB,13.6,10.4][i]-u*u*(9+i)-fbm(v*5+i*3,u*4,3)*3.2*u,-s]},c2);
  // ---- Treppenhaus ----
  const HL=[YT-.3,YA,YB,14.2,11.4];for(let i=1;i<5;i++){const y=HL[i];const k=[.7,.62,.55];for(const S of[-1,1]){box(h,S*(HALL.x+HOLE.x)/2,y-.12,88.5,HALL.x-HOLE.x,.22,15,k);box(h,0,y-.12,S<0?HALL.s0+2:HALL.s1-2,HOLE.x*2,.22,4,k);for(let s=HOLE.s0;s<=HOLE.s1+.1;s+=3.5){cyl(h,V(S*HOLE.x,y,-s),V(S*HOLE.x,(HL[i-1])-.1,-s),.17,.17,10,[1.1,.95,.7]);box(h,S*HOLE.x,HL[i-1]-.3,s,.55,.3,.55,[1.1,.95,.7])}
      for(let s=HOLE.s0;s<HOLE.s1;s+=.5)if(r()<.75)cyl(h,V(S*HOLE.x,y,-s),V(S*HOLE.x,y+.95,-s),.028,.028,4,c1);if(i<4)cyl(h,V(S*HOLE.x,y+.97,-HOLE.s0),V(S*HOLE.x,y+.97,-HOLE.s1),.06,.06,6,[1,.8,.5])}}
  for(const S of[-1,1]){grid(h,18,16,(u,v)=>[S*(HALL.x+.1*Math.sin(u*30)),lerp(8.6,YT-.2,v),-lerp(HALL.s0,HALL.s1,u)],[.75,.6,.45]);grid(h,18,16,(u,v)=>[lerp(-HALL.x,HALL.x,u),lerp(8.6,YT-.2,v),-(S<0?HALL.s0:HALL.s1)],[.75,.6,.45])}
  grid(h,14,14,(u,v)=>[lerp(-HALL.x,HALL.x,u),8.6+1.1*fbm(u*7,v*7,4),-lerp(HALL.s0,HALL.s1,v)],[.8,.75,.7]);
  const lam=[];for(const[x,y,s]of[[-5,YA-.2,84],[5.1,YA-.2,90],[-5.2,YB-.2,92],[4.9,YB-.2,85],[-4.8,14,86]]){cyl(h,V(x,y,-s),V(x+.1,y-.8,-s),.02,.02,4,c2);h.add(new T.SphereGeometry(.24,14,8,0,6.3,1.4,1.75),M.makeTranslation(x+.1,y-.75,-s),[1.7,1.5,1.0]);lam.push(V(x+.1,y-1,-s))}
  const HM=new T.Mesh(h.geo(),rust);g.add(HM);const dg=d.geo();dg.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.add(new T.Mesh(dg,wood));
  // ---- Bullaugen und Fenster ----
  const pg=new Builder();pg.tube([V(0,0,-.05),V(0,0,.05)],()=>.27,14,()=>[1.5,1.2,.7]);const inn=new T.CircleGeometry(.24,14);pg.add(inn,M.makeTranslation(0,0,.03),[.02,.03,.035]);const ps=[];for(const S of[-1,1])for(const[y,s0,s1,st]of[[15.0,13,38,2.1],[12.3,16,120,2.35],[9.6,20,120,2.35],[6.9,26,120,2.6]])for(let s=s0;s<s1;s+=st)if(r()>.06)ps.push([S,y,s]);
  const pm=new T.InstancedMesh(pg.geo(),mat({vc:true,gloss:1.6,side:T.DoubleSide}),ps.length);ps.forEach(([S,y,s],i)=>{const n=V(S,-(hb(s,y+.3)-hb(s,y-.3))/.6,(hb(s+.4,y)-hb(s-.4,y))/.8).normalize();pm.setMatrixAt(i,M.compose(V(S*(hb(s,y)+.05),y,-s),Q.setFromUnitVectors(V(0,0,1),n),V(1,1,1)))});pm.computeBoundingSphere();g.add(pm);
  const wm=new T.InstancedMesh(new T.PlaneGeometry(.86,1.15),mat({color:'#080c0d',gloss:1.5,side:T.DoubleSide}),W.length);W.forEach(([x,y,s,S],i)=>wm.setMatrixAt(i,M.compose(V(x+(S||0)*.05,y,-s),Q.setFromEuler(E.set(0,S*Math.PI/2,0)),V(1,1,1))));wm.computeBoundingSphere();g.add(wm);
  // ---- Rostzapfen ----
  const ic=new T.ConeGeometry(.5,1,7,8,true).rotateX(Math.PI).translate(0,-.5,0),rs=[];const R=(x,y,s,l,w)=>rs.push([V(x,y,-s),l,w]);
  for(let i=0;i<2300;i++){const S=r()<.5?-1:1,s=r()**1.25*118,k=r();let y=k<.42?deckY(s)+1.1:k<.6?15.4:k<.78?12.6:k<.9?YB-4.4:YB-1.6;if(vn(s*.6,y+S*3)<.35)continue;if(s>54&&y>YB)y=YT-.05;R(S*(hb(s,Math.min(y,17))+(y>YT-1?-.35:.05)),y,s,.35+2.3*r()**3,.07+.12*r())}
  for(let i=0;i<260;i++){const u=r();R(lerp(.4,-1.2,u)+(r()-.5)*.2,lerp(YW+2.2,YT+4.2,u)-1.1*Math.sin(u*3.14)-.44+.26*u,lerp(41.5,70,u),.4+1.5*r()**2,.06+.09*r())}
  for(let i=0;i<150;i++){const S=r()<.5?-1:1,s=9.5+(r()-.5)*2.6;R(S*(hb(s,12)+.25),13.4-r()*2.6,s,.4+1.2*r(),.07+.08*r())}
  for(let i=0;i<420;i++){const e=r(),y=HL[(r()*4)|0]-.24,a=r()<.5;R(a?(r()<.5?-1:1)*(HOLE.x+r()*r()*4):(r()*2-1)*HOLE.x,y,a?lerp(HALL.s0,HALL.s1,e):(r()<.5?HOLE.s0-r()*3:HOLE.s1+r()*3),.2+1.3*r()**2,.05+.08*r())}
  for(let i=0;i<60;i++){const u=r();R(.2*u,YF+4.0+.9*u,4.6-u*6.2,.3+.9*r(),.05+.05*r())}
  const rm=new T.InstancedMesh(ic,mat({tri:true,map:TT.rust,nmap:TT.rust_n,tile:.45,gloss:.12,side:T.DoubleSide,vert:`{float y=-p.y;float k=sin(y*9.+seed.x*5.)*.16+sin(y*23.+seed.z*9.)*.10;p.xz*=1.+k;p.x+=sin(y*5.+seed.z*3.)*.22*y;p.z+=cos(y*4.+seed.x*7.)*.22*y;}`,frag:`alb=alb*vec3(1.35,1.05,.85)+vec3(.05,.02,.005);`}),rs.length);rs.forEach(([p,l,w],i)=>rm.setMatrixAt(i,M.compose(p,Q.identity(),V(w*2,l,w*2))));rm.computeBoundingSphere();rm.frustumCulled=false;g.add(rm);
  // ---- Name am Bug ----
  const cv=document.createElement('canvas');cv.width=1024;cv.height=160;const x=cv.getContext('2d');x.clearRect(0,0,1024,160);x.font='700 128px Georgia,"Times New Roman",serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';const ts='TITANIC';for(let i=0;i<7;i++)x.fillText(ts[i],90+i*140,84);x.globalCompositeOperation='destination-out';for(let i=0;i<420;i++){x.globalAlpha=.25+.6*r();x.beginPath();x.arc(r()*1024,r()*160,1+r()*r()*13,0,7);x.fill()}const nt=new T.CanvasTexture(cv);nt.colorSpace=T.SRGBColorSpace;nt.anisotropy=8;
  const nm=mat({map:nt,alpha:'0.35',color:'#c9b48a',side:T.DoubleSide,gloss:.2,frag:'alb=col*(.55+.6*n3(vW*3.));'});for(const S of[-1,1]){const p=[],u=[],ix=[];for(let i=0;i<=24;i++)for(let j=0;j<2;j++){const s=lerp(3.4,13.4,i/24),y=j?16.75:15.45;p.push(S*(hb(s,y)+.09),y,-s);u.push(S>0?i/24:1-i/24,j)}for(let i=0;i<24;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));G.setIndex(ix);G.computeVertexNormals();g.add(new T.Mesh(G,nm))}
  return g}
// ---------- Meeresboden mit Trümmerfeld ----------
export function makeField(){
  const g=new T.Group(),r=rng(31),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler();g.add(ground(floorH,-62,62,-150,130,1.15,{sand:'#c9bba4',tile:.3}));
  const rust=mat({tri:true,map:TT.rust,nmap:TT.rust_n,tile:.25,vc:true,gloss:.12,side:T.DoubleSide}),b=new Builder(),c=[.9,.9,.9],k=[.6,.6,.6];
  const boiler=(x,z,ry,tilt)=>{const q=new Builder(),R=2.35;q.tube([V(0,0,-3),V(0,0,-1),V(0,0,1),V(0,0,3)],()=>R,36,()=>c);for(const s of[-1,1])q.add(new T.CircleGeometry(R,36),new T.Matrix4().makeRotationY(s<0?Math.PI:0).setPosition(0,0,s*3),k);for(const z0 of[-3,-1.5,0,1.5,3]){const p=[];for(let i=0;i<=36;i++){const a=i/36*6.283;p.push(V(Math.cos(a)*R,Math.sin(a)*R,z0))}q.tube(p,()=>.07,5,()=>c)}for(const[a,h]of[[-1.15,-.75],[1.15,-.75],[0,-1.25]]){q.tube([V(a,h,2.9),V(a,h,3.25)],()=>.56,18,()=>c);q.add(new T.CircleGeometry(.5,18),new T.Matrix4().setPosition(a,h,3.2),[.04,.04,.04])}for(let i=0;i<40;i++){const a=r()*6.28,d=Math.sqrt(r())*1.3;q.add(new T.CircleGeometry(.05,6),new T.Matrix4().setPosition(Math.cos(a)*d*1.2,.75+Math.sin(a)*d*.8,3.03),[.05,.05,.05])}
    b.add(q.geo(),new T.Matrix4().compose(V(x,floorH(x,z)+1.75,z),new T.Quaternion().setFromEuler(new T.Euler(tilt,ry,.4)),V(1,1,1)),c)};
  boiler(-9.5,96,.5,.05);boiler(9,84,-.7,-.12);boiler(-13,70,1.3,.1);boiler(12.5,64,.35,0);
  for(let i=0;i<170;i++){const x=(r()*2-1)*44,z=lerp(125,16,r());if(Math.abs(x)<4.5||Math.hypot(x-LAND.x,z-LAND.z)<8)continue;const s=r()**3*3.4+.25;M.compose(V(x,floorH(x,z)+.02+s*.07,z),Q.setFromEuler(E.set((r()-.5)*.7,r()*6,(r()-.5)*.7)),V(s,.03+.05*r(),s*(.4+r())));b.add(new T.BoxGeometry(1,1,1),M,r()<.5?c:k)}
  for(let i=0;i<26;i++){const x=(r()*2-1)*38,z=lerp(120,20,r()),a=r()*6,l=1+r()*4;if(Math.abs(x)<4||Math.hypot(x-LAND.x,z-LAND.z)<8)continue;const y=floorH(x,z);b.tube([V(x,y,z),V(x+Math.cos(a)*l*.5,y+.35,z+Math.sin(a)*l*.5),V(x+Math.cos(a)*l,y+.5*r(),z+Math.sin(a)*l)],()=>.06+.06*(i%3),7,()=>c)}
  g.add(new T.Mesh(b.geo(),rust));
  // Porzellan, Flaschen, Koffer, Kohle
  const at=(geo,m,list)=>{const im=new T.InstancedMesh(geo,m,list.length),C=new T.Color();list.forEach((e,i)=>{M.compose(e.p,Q.setFromEuler(E.set(e.a||0,e.r||0,e.b||0)),e.s);im.setMatrixAt(i,M);im.setColorAt(i,C.set(e.c||'#fff'))});im.computeBoundingSphere();g.add(im)};
  const L=(n,sp,f)=>{const o=[];for(let i=0;i<n;i++){const cx=[[-4.5,88],[5.2,74],[-5,60],[6,50],[-7,44]][i%5],x=cx[0]+(r()+r()-1)*sp,z=cx[1]+(r()+r()-1)*sp*1.6;o.push(f(x,floorH(x,z),z))}return o},lathe=(p,n=24)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n);
  const china=mat({gloss:1.2,side:T.DoubleSide,frag:'alb*=.75+.3*n3(vW*9.);float rr=length(vO.xz);alb=mix(alb,vec3(.10,.16,.38),smoothstep(.012,.0,abs(rr-.128))*.8);'});
  at(lathe([[0,.012],[.08,.012],[.10,.02],[.14,.035],[.142,.03],[.10,.012],[.07,0]]),china,L(90,3.2,(x,y,z)=>({p:V(x,y+.03,z),a:(r()-.5)*.7,b:(r()-.5)*.7,r:r()*6,s:V(1.2,1.2,1.2),c:'#e9e6dc'})));
  at(lathe([[0,0],[.03,0],[.035,.01],[.05,.05],[.053,.085],[.049,.085],[.045,.05],[.02,.012]]),china,L(40,3,(x,y,z)=>({p:V(x,y+.02,z),a:r()*1.6,b:r()*1.6,s:V(1.3,1.3,1.3),c:'#ece8dc'})));
  at(lathe([[0,0],[.042,.0],[.044,.02],[.044,.19],[.016,.25],[.015,.32],[.018,.325]],14),mat({gloss:1.5}),L(40,3.4,(x,y,z)=>({p:V(x,y+.04,z),a:1.4+r()*.3,r:r()*6,s:V(1,1,1),c:r()<.5?'#1f3a24':'#3a2a16'})));
  at(new T.IcosahedronGeometry(1,1),mat({color:'#0b0b0c',gloss:.7}),L(420,9,(x,y,z)=>{const s=.03+.12*r()**3;return{p:V(x,y+s*.4,z),a:r()*6,r:r()*6,s:V(s,s*.8,s)}}));
  at(new T.BoxGeometry(.75,.24,.5,6,3,6),mat({color:'#5a3a22',gloss:.1,frag:'alb*=.4+1.1*n3(vW*7.);alb=mix(alb,vec3(.55,.40,.18),step(.44,abs(vO.x*1.25))*.4);'}),L(6,3,(x,y,z)=>({p:V(x,y+.10,z),a:(r()-.5)*.3,b:(r()-.5)*.4,r:r()*6,s:V(1,1,1)})));
  // Landeplatz: Ring aus kleinen Leuchten
  const mk=new T.Group();mk.position.copy(LAND);for(let i=0;i<12;i++){const a=i/12*6.283,x=Math.cos(a)*5.2,z=Math.sin(a)*5.2,o=glowSprite('#ffb14a',.9);o.position.set(x,floorH(LAND.x+x,LAND.z+z)+.18,z);mk.add(o)}g.add(mk);g.mark=mk;return g}
