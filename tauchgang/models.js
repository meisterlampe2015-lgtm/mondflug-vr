// Lädt die gepackten Tier- und Riffmodelle
import * as T from './three.module.min.js';
let J,B;
export async function loadModels(){[J,B]=await Promise.all([fetch('./mod/models.json').then(r=>r.json()),fetch('./mod/models.bin').then(r=>r.arrayBuffer())])}
export function geoOf(n,lod=0){const m=J[n],l=m.lod[Math.min(lod,m.lod.length-1)],g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(B,l.p,l.n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(B,l.N,l.n*4),4,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(B,l.u,l.n*2),2));g.setIndex(new T.BufferAttribute(new Uint16Array(B,l.x,l.i),1));g.userData.tex=m.tex;return g}
