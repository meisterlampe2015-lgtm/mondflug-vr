// Stationen der Tauchfahrt
import * as T from './three.module.min.js';
import {V,U,mat,tex,rng,MODE} from './water.js';
import * as F from './fauna.js';
import * as R from './reef.js';
import * as TI from './titanic.js';
import * as A from './sound.js';
import {geoOf} from './models.js';
const {lerp,clamp,smoothstep:ss}=T.MathUtils,{school}=F;
export const LAMP={v:1};
export async function makeDive(scene,tick=()=>{}){
  const S=[];const add=o=>{o.g.visible=false;scene.add(o.g);S.push(o);return o};
  const follow=(m,f,t,s=1)=>{const a=f(t),b=f(t+.05);m.C.copy(a);m.Vel.copy(b.sub(a).multiplyScalar(20))};
  const sk=k=>F.SKIN.replace(/SC/g,k.toFixed(1));
  // Hintergrundtiere haben eine helle Haut unter wenig Licht
  // ============ 1 Korallenriff ============
  {const g=new T.Group(),L=170,cx=z=>4.2*Math.sin(z*.043),H=(x,z)=>{const d=Math.abs(x-cx(z)),w=ss(d,4.5,16),n=R.fbm(x*.11+50,z*.11+90,4),m=R.fbm(x*.045+9,z*.05+30,3);const h=-4.5+w*(2.4+8.5*m)+n*3.2*(.35+.65*w)-1.0;return lerp(Math.min(h,-3.1),h,ss(d,3,6))};
   g.add(R.ground(H,-34,34,-L-25,22,.8,{sandAt:(x,z)=>ss(R.fbm(x*.12+5,z*.12+70,3),.38,.55)*(1-ss(Math.abs(x-cx(z)),8,14))+.12}));
   const r=rng(5),B={stag:[],brain:[],lump:[],table:[],tubes:[],fan:[],grass:[],anem:[]},homes=[];
   for(let i=0;i<6200;i++){const z=18-r()*(L+30),sd=r()<.5?-1:1,d=1.6+r()**.8*20,x=cx(z)+sd*d,n=R.fbm(x*.15+80,z*.15+20,3),k=r();if(n<.36+.1*r()||d>17&&r()<.5)continue;const e={x,z};
     if(k<.24){if(d>3)B.stag.push(e)}else if(k<.36){if(d>3)B.brain.push(e)}else if(k<.55)B.lump.push(d<3.5?{...e,s:.5}:e);else if(k<.67){if(d>4.5)B.table.push(e)}else if(k<.78)B.tubes.push(d<3.5?{...e,s:.6}:e);else if(k<.89){if(d>3.5)B.fan.push({...e,r:r()*.9-.4})}else B.grass.push(e)}
   for(let i=0;i<20;i++){const z=-6-i*7.6,x=cx(z)+(i%2?1:-1)*(3.0+r()*1.6),n=2+(i%3);for(let j=0;j<n;j++){const X=x+(r()-.5)*1.1,Z=z+(r()-.5)*1.1,s=.45+.35*r();B.anem.push({x:X,z:Z,s})}homes.push(V(x,H(x,z)+.95,z))}
   R.scatter(g,H,B,3);
   const fish=[school({m:'clown',n:64,size:[.13,.24],spread:[.55,.28,.55],homes,L:[.32,.14,.32],w:[.9,1.7],amp:.22,freq:11,seed:2}),
    school({m:'yellow',lod:1,n:110,size:[.2,.34],spread:[3.4,1.6,7],homes:[V(cx(-28)-5,-.2,-28),V(cx(-85)+5,.6,-85),V(cx(-135)-4,0,-135)],L:[1.1,.4,1.6],w:[.3,.6],feed:.55,seed:3}),
    school({m:'tang',lod:1,n:120,size:[.22,.36],spread:[3,1.4,6],homes:[V(cx(-14)+5,-.6,-14),V(cx(-62)-5,.4,-62),V(cx(-112)+4.5,0,-112)],L:[1.3,.4,1.8],w:[.3,.6],feed:.55,seed:4}),
    school({m:'moor',n:36,size:[.2,.32],spread:[2.4,1.2,4],homes:[V(cx(-20)-3.4,-1.2,-20),V(cx(-50)+4,-.6,-50),V(cx(-98)-4,-.4,-98)],L:[.8,.3,1],w:[.3,.5],feed:.5,seed:5}),
    school({m:'medB',n:60,size:[.42,.7],spread:[3,1.6,7],homes:[V(5,2.4,-46),V(-5,2.8,-122)],L:[1.5,.5,3],w:[.18,.32],freq:6,feed:.15,seed:6}),
    school({m:'snap',n:14,size:[.5,.8],spread:[5,1,40],C:[0,-1.2,-90],L:[1.6,.4,3],w:[.15,.3],freq:5,seed:7}),
    school({m:'small',n:900,size:[.14,.24],spread:[9,2,17],homes:[V(2,6.5,-30),V(-4,6,-75),V(4,7,-125)],L:[3,.5,5],w:[.42,.48],phase:.18,freq:14,gloss:1.4,seed:8})];
   const tg=F.turtle(),turt=[0,1].map(i=>school({geo:tg,size:[1.35-.2*i,1.35-.2*i],def:F.DEF.turtle,frag:sk(9),freq:1.9,gloss:.35,rep:0,seed:i}));
   const oc=(()=>{const k=mat({map:tex('mod/octo',true,false,false),nmap:tex('mod/octo_n',false,false,false),ns:1,gloss:.6,vert:`{float d=length(p.xz);p.y-=smoothstep(.1,.5,d)*.02;p.x+=sin(time*1.1+d*16.+p.z*6.)*d*d*.16;p.z+=cos(time*.9+d*14.+p.x*6.)*d*d*.16;p.y+=max(0.,sin(time*.8+d*13.+atan(p.z,p.x)*2.))*d*.10;float m=smoothstep(.0,.2,p.y);p.xz*=1.+.06*sin(time*2.)*m;}`}),o=new T.Mesh(geoOf('octo'),k);o.scale.setScalar(1.7);const z=-40,x=cx(z)+3.1;o.position.set(x,H(x,z)+.62,z);o.rotation.y=-.9;const rk=new T.Mesh(R.rockGeo(4,16),R.rockMat({tile:.5}));rk.scale.set(1.15,.55,1.1);rk.position.set(x,H(x,z)+.02,z);g.add(rk,o);return o})();
   {const c=new T.Mesh(geoOf('chest'),mat({map:tex('mod/chest',true,false,false),nmap:tex('mod/chest_n',false,false,false),gloss:.4,color:'#d8b48a'}));const z=-70,x=cx(z)-2.6;c.scale.setScalar(.55);c.position.set(x,H(x,z)-.08,z);c.rotation.set(.12,.7,-.1);g.add(c)}
   g.add(...fish,...turt);
   add({g,name:'Korallenriff',dur:135,d:[12,17],surf:13.5,H,rays:.9,path:t=>{const z=-t*1.12;return V(cx(z)*.8,-1.1+.35*Math.sin(t*.13),z)},say:[[2,'Das Korallenriff','Knopf halten lockt die Fische an'],[24,'Clownfische','Sie wohnen in den Anemonen'],[30,'Voraus rechts: ein Oktopus','Drei Herzen und acht Arme'],[62,'Eine Meeresschildkröte','Sie schwimmt neben uns her'],[92,'Doktorfische und Halfterfische','Riffe bergen ein Viertel aller Meeresarten'],[120,'Weiter in den Tangwald','']],
     up(t){R.lodUp(g,-t*1.12);follow(turt[0],q=>{const u=clamp((q-52)/42,0,1),z=-q*1.12;return V(cx(z)*.8+lerp(-9,-3.0,ss(u,0,.35))-7*ss(u,.75,1),1.4+.4*Math.sin(q*.3)+3*ss(u,.7,1),z+lerp(5,-5.5,ss(u,0,.6)))},t);turt[0].visible=t>50&&t<96;follow(turt[1],q=>V(7-q*.12,4.6+.3*Math.sin(q*.4),-150+q*.42),t)}})}
  await tick('Riff');
  // ============ 2 Tangwald ============
  {const g=new T.Group(),L=96,H=(x,z)=>-5.2+R.fbm(x*.07+12,z*.07+8,4)*3.2-1.2+ss(Math.abs(x),9,26)*3;
   g.add(R.ground(H,-32,32,-L-26,18,1,{sand:'#e4e0c8',sandAt:(x,z)=>.55+.45*ss(R.vn(x*.2,z*.2),.3,.6)}));
   const r=rng(15),geos=[1,2,3].map(R.kelpGeo),km=R.kelpMat(),M=new T.Matrix4(),q=new T.Quaternion();const pts=[[],[],[]],kl=[];for(let i=0;i<330;i++){const z=14-r()*(L+34),d=3.4+r()**1.2*23,x=(r()<.5?-1:1)*d+1.2*Math.sin(z*.08);if(R.fbm(x*.12,z*.12+44,2)<.33)continue;pts[i%3].push([x,z])}
   pts.forEach((l,k)=>{for(let s=0;s<6;s++){const a=l.filter(p=>Math.min(5,Math.floor(-(p[1]-14)/(L+34)*6))===s);if(!a.length)continue;const im=new T.InstancedMesh(geos[k],km,a.length);a.forEach(([x,z],i)=>{q.setFromAxisAngle(V(0,1,0),r()*6);const h=.72+.25*r();im.setMatrixAt(i,M.compose(V(x,H(x,z)-.1,z),q,V(1.15,h,1.15)))});im.computeBoundingSphere();g.add(im);kl.push([im,14-(s+.5)*(L+34)/6])}});
   const B={grass:[],lump:[],fan:[],tubes:[]};for(let i=0;i<300;i++){const z=12-r()*(L+20),x=(r()<.5?-1:1)*(1.8+r()*15),k=r();(k<.6?B.grass:k<.8?B.lump:k<.9?B.fan:B.tubes).push({x,z})}R.scatter(g,H,B,9);
   const rg=[R.rockGeo(1,14),R.rockGeo(2,14)],rm=R.rockMat();for(let i=0;i<16;i++){const z=6-i*7,x=(i%2?1:-1)*(5+r()*8),m=new T.Mesh(rg[i%2],rm),s=.9+r()*1.8;m.scale.set(s,s*.75,s);m.position.set(x,H(x,z)+.1,z);m.rotation.y=r()*6;g.add(m)}
   const mg=F.manta(),rays=school({geo:mg,n:4,size:[1.2,1.6],spread:[3,.15,18],C:[0,-2.6,-46],L:[2.5,.1,5],w:[.16,.22],def:F.DEF.manta,frag:`alb=mix(alb,vec3(.42,.34,.22),.75)*(.6+.7*n3(vO*22.));`,freq:2.6,rep:0,seed:3});
   g.add(rays,school({m:'barra',n:16,size:[.8,1.35],spread:[6,2,32],C:[0,.6,-48],L:[1.6,.3,3],w:[.12,.24],freq:4.5,amp:.13,feed:.2,seed:21}),school({m:'snap',n:26,size:[.45,.8],spread:[5,2.4,30],C:[0,1.4,-46],L:[1.6,.5,3],w:[.16,.3],freq:5,feed:.3,seed:22}),school({m:'small',n:1300,size:[.16,.26],spread:[3.4,1.5,8],homes:[V(0,3.6,-34),V(0,2.6,-70)],L:[9,1.1,8],w:[.21,.225],phase:.16,freq:14,gloss:1.5,amp:.2,seed:23}),school({m:'yellow',lod:1,n:30,size:[.2,.3],spread:[4,1.4,20],C:[0,-1.4,-50],L:[1,.3,1.6],w:[.3,.5],feed:.6,seed:24}));
   add({g,name:'Tangwald',dur:80,d:[17,24],surf:15,H,rays:1.25,path:t=>V(1.2*Math.sin(-t*1.12*.08),-.6+.3*Math.sin(t*.12),-t*1.12),say:[[2,'Der Tangwald','Tang wächst bis zu 50 cm am Tag'],[22,'Ein Sardinenschwarm','Über tausend Fische bewegen sich wie einer'],[44,'Schau nach unten','Rochen gleiten über den Sand'],[68,'Jetzt geht es ins offene Meer','']],up(t){R.lodUp(g,-t*1.12);for(const[m,z]of kl)m.visible=-t*1.12-z>-20&&-t*1.12-z<62}})}
  await tick('Tangwald');
  // ============ 3 Haie ============
  {const g=new T.Group(),bc=V(7.5,1,-40);
   const ball=school({m:'small',n:1900,size:[.3,.46],spread:[1.7,2.6,1.7],C:bc.toArray(),L:[4.2,.8,4.2],w:[.5,.62],freq:15,gloss:1.6,amp:.2,seed:31}),tuna=school({m:'medA',n:26,size:[1.2,1.9],spread:[2,2.4,2],C:bc.toArray(),L:[11,1.6,11],w:[.36,.46],freq:9,amp:.12,gloss:1.2,seed:32}),
    circ=school({m:'bigA',n:4,size:[3.2,4],spread:[2,2,2],C:bc.toArray(),L:[14,2,14],w:[.16,.2],freq:3,amp:.2,seed:33,rep:0}),ham=school({m:'bigB',n:34,size:[2.3,3.2],spread:[9,2.4,13],C:[0,9,-140],V:[0,0,1.7],L:[.8,.3,.8],w:[.2,.4],freq:3.2,amp:.22,seed:34,rep:0}),
    sh=school({m:'shark',size:[4.6,4.6],freq:2.6,amp:.24,gloss:.35,ns:1,rep:0}),sh2=school({m:'shark',size:[4,4],freq:2.9,amp:.24,gloss:.35,rep:0});
   g.add(ball,tuna,circ,ham,sh,sh2);
   add({g,name:'Haie im Freiwasser',dur:100,d:[42,68],rays:.7,path:t=>V(0,.3*Math.sin(t*.1),-t*.85),say:[[2,'Offenes Meer','Unter uns sind Tausende Meter Wasser'],[14,'Ein Fischball','Die Thunfische treiben ihn zusammen'],[44,'Links: ein Weißer Hai','Keine Angst, er ist nur neugierig'],[74,'Schau nach oben!','Eine Schule Hammerhaie']],
    up(t){const y=t*.85;follow(sh,q=>{const u=(q-40)/34,z=-q*.85;return V(lerp(-13,-3.6,Math.sin(clamp(u,0,1)*3.14)**.8)*(u>0&&u<1?1:1),.9+.5*Math.sin(u*4),z+lerp(-24,17,u))},t);sh.visible=t>36&&t<82;follow(sh2,q=>{const u=(q-56)/32;return V(lerp(16,-16,u),-3.4+u*1.5,-q*.85-9-3*Math.sin(u*3.1))},t);sh2.visible=t>54&&t<92;ham.C.set(1,8,-150+Math.max(0,t-52)*1.7);ham.Vel.set(0,0,1.7)}})}
  await tick('Haie');
  // ============ 4 Wale ============
  const hg=F.humpback();
  {const g=new T.Group(),w1=school({geo:hg,size:[14,14],undul:1,freq:.95,amp:.34,gloss:.3,rep:0,frag:sk(26)}),calf=school({geo:hg,size:[5.6,5.6],undul:1,freq:1.4,amp:.34,gloss:.3,rep:0,frag:sk(18),seed:2}),w2=school({geo:hg,size:[13,13],undul:1,freq:.85,amp:.34,gloss:.3,rep:0,frag:sk(26),seed:5}),
    mg=F.manta(),man=school({geo:mg,n:7,size:[2.2,3],spread:[7,2,10],C:[0,5,0],V:[0,0,1.1],L:[.8,.4,.8],w:[.1,.2],def:F.DEF.manta,freq:1.5,rep:0,seed:4,frag:`alb*=.85+.3*n3(vO*30.);`});g.add(w1,calf,w2,man,school({m:'medA',n:30,size:[.9,1.3],spread:[16,5,30],C:[0,-6,-60],V:[.0,0,-.1],L:[4,1,6],w:[.2,.3],freq:8,seed:44}));let nx=0;
   add({g,name:'Wale',dur:95,d:[85,150],rays:.4,path:t=>V(0,.3*Math.sin(t*.1),-t*.7),start(){nx=1},say:[[2,'Hörst du das?','Walgesang reicht viele Kilometer weit'],[20,'Links: ein Buckelwal','14 Meter lang und 30 Tonnen schwer'],[36,'Sie hat ihr Kalb dabei','Es trinkt am Tag über 100 Liter Milch'],[66,'Mantarochen über uns','Sie sind harmlos und sehr klug']],
    up(t){const f=q=>{const u=(q-10)/62;return V(lerp(-26,-7.2,ss(u,0,.45))-9*ss(u,.65,1),-3.4+6.5*ss(u,.1,1.0),-q*.7+lerp(-52,34,u))};follow(w1,f,t);w1.visible=t>6&&t<78;follow(calf,q=>f(q-1.8).add(V(4.0,2.3+.5*Math.sin(q*.5),-1)),t);calf.visible=w1.visible;follow(w2,q=>V(26-q*.1,-12+q*.07,-78+q*.9-q*.7),t);man.C.set(0,5.2,-t*.7-46+Math.max(0,t-48)*1.65);man.Vel.set(0,0,1);if(t>nx){A.whale(t<40?-.7:.5);nx=t+4+Math.random()*4}}})}
  await tick('Wale');
  MODE.shallow=false;
  // ============ 5 Zwielicht ============
  {const g=new T.Group(),sp=school({geo:F.sperm(),size:[16,16],undul:1,freq:.8,amp:.3,gloss:.25,rep:0,frag:sk(24)}),j=F.jellies({n:52,spread:[15,8,72],size:[.4,2.6],C:[0,0,6],glow:.05,seed:4}),j2=F.jellies({n:3,spread:[3,2,30],size:[2.6,3.4],C:[5,1,-14],glow:.05,cols:['#ffb08a','#ff8ab0'],seed:8});g.add(sp,j,j2);let nx=0;
   add({g,name:'Zwielichtzone',dur:80,d:[420,900],rays:0,lamp:.8,glow:.35,path:t=>V(0,.3*Math.sin(t*.1),-t*.75),start(){nx=30},say:[[2,'Die Zwielichtzone','Hier kommt kaum noch Sonnenlicht an'],[14,'Quallen','Es gab sie schon vor den Dinosauriern'],[38,'Klickgeräusche: ein Pottwal','Er taucht über 1.000 Meter tief'],[62,'Er jagt hier Tintenfische','Mit dem größten Gehirn der Erde']],
    up(t){follow(sp,q=>{const u=(q-34)/44;return V(lerp(17,7.4,ss(u,0,.5))+4*ss(u,.6,1),5.5-9.5*u,-q*.75+lerp(-44,30,u))},t);sp.visible=t>30&&t<80;if(t>nx&&t<72){A.clicks(8);nx=t+5}}})}
  await tick('Tiefsee');
  // ============ 6 Tiefsee ============
  {const g=new T.Group(),ag=F.angler(),an=school({geo:ag,size:[1.5,1.5],def:F.DEF.angler,freq:2.6,gloss:.5,rep:0,frag:sk(11)+'alb=mix(alb,vec3(.012,.002,.002),smoothstep(.17,.23,vO.z)*step(vO.y,.045)*step(-.12,vO.y)*step(alb.r,.3));'}),lure=F.glowSprite('#7fffe0',.9),sq=school({geo:F.squid(),size:[10,10],def:F.DEF.squid,freq:1.3,gloss:.7,rep:0,frag:sk(20)}),ch=[['#4aa8ff',V(-3,2,-16)],['#ff5a8a',V(9,-2,-34)],['#5affc0',V(-10,4,-50)],['#b080ff',V(6,5,-66)]].map(([c,p],i)=>{const o=F.chain(420,c,i*2.3);o.C.copy(p);return o}),jl=F.jellies({n:16,spread:[12,6,62],size:[.3,1.1],C:[0,0,-8],glow:.42,cols:['#3a7aff','#30ffc8','#ff4a6a'],seed:11});
   g.add(an,lure,sq,...ch,jl,school({geo:F.rattail(),n:14,size:[.4,.8],spread:[7,3,30],C:[0,-1,-40],L:[1,.3,2],w:[.1,.2],freq:4,seed:6,frag:sk(20)}));
   add({g,name:'Tiefsee',dur:95,d:[1700,2600],rays:0,glow:1,lampAt:t=>ss(t,21,25)*(1-.55*ss(t,82,92)),path:t=>V(0,.25*Math.sin(t*.1),-t*.7),say:[[2,'Scheinwerfer aus','Schau dich um: Tiere machen ihr eigenes Licht'],[21,'Scheinwerfer an','Der Druck ist 200-mal so hoch wie oben'],[30,'Ein Anglerfisch','Mit der Leuchtangel lockt er Beute an'],[58,'Ein Riesenkalmar!','Seine Augen sind so groß wie Fußbälle'],[84,'Weiter zu den heißen Quellen','']],
    up(t){const f=q=>{const u=(q-24)/32;return V(lerp(2.6,1.35,ss(u,0,.4))+5*ss(u,.75,1),.75+.12*Math.sin(q*.6),-q*.7+lerp(-13,-2.9,ss(u,0,.5))+7*ss(u,.75,1))};follow(an,f,t);
      // der Anglerfisch schaut schräg zu uns
      const k=ss(t,46,54);an.Vel.set(lerp(-.42,1,k),0,1);an.visible=lure.visible=t>12&&t<60;const d=an.Vel.clone().normalize(),l=ag.userData.lure;lure.position.copy(an.C).addScaledVector(V(d.z,0,-d.x),l.x*1.5).addScaledVector(d,l.z*1.5).add(V(0,l.y*1.5,0));lure.scale.setScalar(.65+.25*Math.sin(t*3));
      follow(sq,q=>{const u=(q-52)/40;return V(lerp(-15,9,u),1.8+1.2*Math.sin(u*4),-q*.7-10.5+4.5*Math.sin(u*3.14))},t);sq.visible=t>50&&t<94}})}
  await tick('Tiefseetiere');
  // ============ 7 Schwarze Raucher ============
  {const g=new T.Group(),L=80,sm=[[7.6,-24,8.5],[-6.8,-37,11],[7.4,-54,9.5],[-6.4,-68,7.5],[12.5,-38,6.5]],H=(x,z)=>{let h=-4.6+R.fbm(x*.10+3,z*.10+60,5)*4.4-1.6+ss(Math.abs(x),8,24)*5;for(const[a,b]of sm)h+=1.9*Math.exp(-((x-a)**2+(z-b)**2)/7);return lerp(Math.min(h,-3.2),h,ss(Math.abs(x),2.2,4.4))};
   g.add(R.ground(H,-28,28,-L-24,14,.8,{sand:'#5a5046',ns:1.2,grey:1,sandAt:(x,z)=>.3+.5*R.vn(x*.3,z*.3)}));const vm=mat({tri:true,map:R.TT.rock,nmap:R.TT.rock_n,tile:.42,ns:1.3,vc:true,gloss:.12,frag:`float hp=smoothstep(.55,.8,n3(vW*vec3(1.1,2.2,1.1)));alb=mix(alb,vec3(.62,.36,.10)*(.6+.6*m0.g*2.),hp*.75);`}),r=rng(8),tops=[],wp=[],cp=[];
   sm.forEach(([x,z,h],i)=>{const q=R.smoker(i+2,h),m=new T.Mesh(q,vm),y=H(x,z)-.5;m.position.set(x,y,z);g.add(m);for(const p of q.userData.tops){const w=p.clone().add(m.position);tops.push(w);const s=F.glowSprite('#ff7a2a',.9);s.position.copy(w);s.material.opacity=.7;g.add(s)}for(let k=0;k<34;k++){const a=r()*6.28,d=1.7+r()*2.6;wp.push([x+Math.cos(a)*d,z+Math.sin(a)*d])}for(let k=0;k<9;k++){const a=r()*6.28,d=1.7+r()*3;cp.push([x+Math.cos(a)*d,z+Math.sin(a)*d])}});
   g.add(R.smoke(tops));const inst=(geo,mt,l,s0,s1)=>{const im=new T.InstancedMesh(geo,mt,l.length),M=new T.Matrix4(),q=new T.Quaternion();l.forEach(([x,z],i)=>{const s=lerp(s0,s1,r());im.setMatrixAt(i,M.compose(V(x,H(x,z)-.03,z),q.setFromAxisAngle(V(0,1,0),r()*6.28),V(s,s,s)))});im.frustumCulled=false;g.add(im);return im};
   inst(R.wormGeo(),mat({vc:true,gloss:.4,vert:`{float y=max(p.y,0.);p.x+=sin(time*1.1+seed.x*4.+p.z*8.)*y*y*.06;p.z+=cos(time*.9+seed.z*4.)*y*y*.05;}`}),wp,.8,1.5);inst(R.crabGeo(),mat({vc:true,gloss:.5,vert:`{float l=smoothstep(.10,.3,length(p.xz));p.y+=max(0.,sin(time*4.+seed.x*9.+p.z*40.))*.03*l;p.x+=sin(time*.5+seed.z*5.)*.12;}`}),cp,.9,1.5);
   g.add(school({geo:F.rattail(),n:16,size:[.5,.9],spread:[6,1.2,28],C:[0,-1.8,-42],L:[1.2,.2,2],w:[.1,.2],freq:3.5,seed:61,frag:sk(20)}));
   add({g,name:'Schwarze Raucher',dur:80,d:[3000,3200],H,rays:0,glow:.25,path:t=>V(.6*Math.sin(t*.07),-.1+.25*Math.sin(t*.12),-t*.95),say:[[2,'Heiße Quellen am Meeresgrund','Das Wasser ist hier bis zu 400 °C heiß'],[20,'Schwarze Raucher','Schornsteine aus Mineralien'],[40,'Röhrenwürmer und weiße Krabben','Sie leben ganz ohne Sonnenlicht'],[66,'Letzte Etappe','Unser Ziel liegt auf 3.800 Metern']],up(){}})}
  await tick('Heiße Quellen');
  // ============ 8 Titanic ============
  {const g=new T.Group(),ship=TI.makeTitanic();await tick('Titanic');const field=TI.makeField();g.add(ship,field);
   const rt=F.rattail();g.add(school({geo:rt,n:26,size:[.6,1.1],spread:[13,1.5,60],C:[0,3.4,40],L:[1.6,.2,3],w:[.08,.16],freq:3.2,seed:71,frag:sk(20)}),school({geo:rt,n:12,size:[.6,1],spread:[8,1,20],C:[0,19.6,-22],L:[2,.3,3],w:[.08,.16],freq:3.2,seed:72,frag:sk(20)}),school({geo:rt,n:5,size:[.5,.8],spread:[2,3,2],C:[0,16,-88.5],L:[1,.3,1],w:[.1,.2],freq:3.2,seed:73,frag:sk(20)}));
   const r=rng(5),l=[];for(let i=0;i<26;i++){const s=r()*36,x=(r()*2-1)*(TI.hb(s,17)-1.2);l.push(V(x,TI.deckY(s)+.05,-s))}for(let i=0;i<14;i++){const x=(r()*2-1)*20,z=20+r()*70;l.push(V(x,TI.floorH(x,z),z))}const im=new T.InstancedMesh(R.crabGeo(),mat({vc:true,gloss:.5}),l.length),M=new T.Matrix4(),q=new T.Quaternion();l.forEach((p,i)=>im.setMatrixAt(i,M.compose(p,q.setFromAxisAngle(V(0,1,0),r()*6),V(1,1,1))));im.frustumCulled=false;g.add(im);
   add({g,name:'Titanic',dur:104,d:[3780,3800],H:TI.floorH,rays:0,glow:.12,titanic:1,path:t=>{const u=clamp(t/104,0,1),e=u*u*(3-2*u)*.45+u*.55;return V(1.5*Math.sin(e*5),lerp(3.6,17.2,ss(e,.42,.97)),lerp(122,21,e))},say:[[3,'3.800 Meter: der Meeresgrund','Hier liegt das Trümmerfeld der Titanic'],[22,'Geschirr, Flaschen, Kohle','Sie liegen hier seit April 1912'],[42,'Links und rechts: Dampfkessel','Jeder ist fast fünf Meter hoch'],[66,'Da vorne …','Etwas Großes taucht aus dem Dunkel auf'],[84,'Der Bug der Titanic','Über 1.500 Menschen verloren hier ihr Leben']],up(t){}})}
  await tick('Fertig');
  let cur=null;return{S,show(i){if(cur)cur.g.visible=false;cur=S[i]||null;if(cur){cur.g.visible=true;cur.start?.()}},get cur(){return cur}};
}
