// Vereinfachen (LOD), packen: app/mod/models.bin + models.json
import {MeshoptSimplifier as S,MeshoptEncoder as E} from 'meshoptimizer';import fs from 'fs';await S.ready;await E.ready;
const O='/home/user/dive/',L=JSON.parse(fs.readFileSync(O+'raw/list.json')),T={shark:[14000,2500],octo:[9000],anem:[5000,1200],clown:[1600,450],tang:[1100,350],moor:[1100,350],yellow:[1100,350],snap:[2754,400],barra:[3864,500],bigA:[4000,500],bigB:[4000,500],medA:[800,250],medB:[620,220],small:[250]};
const parts=[],J={};let off=0;const put=b=>{const o=off;parts.push(Buffer.from(b.buffer,b.byteOffset,b.byteLength));off+=b.byteLength;const pad=(4-off%4)%4;if(pad){parts.push(Buffer.alloc(pad));off+=pad}return o};
for(const n in L){const vb=fs.readFileSync(O+`raw/${n}.v`),ib=fs.readFileSync(O+`raw/${n}.i`),V=new Float32Array(new Uint8Array(vb).buffer),I=new Uint32Array(new Uint8Array(ib).buffer);const At=new Float32Array(V.length/8*5);for(let k=0;k<V.length/8;k++)At.set(V.subarray(k*8+3,k*8+8),k*5);J[n]={tex:L[n].tex,lod:[]};
 for(const t of T[n]||[1e9]){let i=I;if(I.length/3>t*1.05){i=S.simplifySloppy&&t<600&&0?0:S.simplifyWithAttributes(I,V,8,At,5,[.3,.3,.3,.2,.2],null,t*3,1,['LockBorder'].slice(1))[0];if(i.length/3>t*1.6)i=S.simplifySloppy(I,V,8,null,t*3,1)[0]}
  i=new Uint32Array(i);const[re,c]=E.reorderMesh(i,true,true),v=new Float32Array(c*8);for(let k=0;k<re.length;k++)if(re[k]!==0xffffffff)v.set(V.subarray(k*8,k*8+8),re[k]*8);
  const pos=new Float32Array(c*3),nr=new Int8Array(c*4),uv=new Float32Array(c*2);for(let k=0;k<c;k++){pos.set(v.subarray(k*8,k*8+3),k*3);for(let q=0;q<3;q++)nr[k*4+q]=Math.round(v[k*8+3+q]*127);uv.set(v.subarray(k*8+6,k*8+8),k*2)}
  J[n].lod.push({n:c,i:i.length,p:put(pos),N:put(nr),u:put(uv),x:put(new Uint16Array(i))});console.log(n,c,i.length/3)}}
fs.writeFileSync(O+'app/mod/models.bin',Buffer.concat(parts));fs.writeFileSync(O+'app/mod/models.json',JSON.stringify(J));console.log(off);
