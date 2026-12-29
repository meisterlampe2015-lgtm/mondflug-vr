# GLB -> raw arrays (rest pose or animation frame baked) + images
import sys,json,struct,numpy as np,io
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
CT={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class G:
  def __init__(s,f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+n]);s.b=b[28+n:]
  def acc(s,i):
    a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];t=np.dtype(CT[a['componentType']]);c=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0) or t.itemsize*c
    r=np.lib.stride_tricks.as_strided(np.frombuffer(s.b,np.uint8,offset=o,count=st*(a['count']-1)+t.itemsize*c),(a['count'],t.itemsize*c),(st,1)).copy().view(t)
    if a.get('normalized'): r=r/np.iinfo(t).max
    return r
  def img(s,i):
    v=s.j['bufferViews'][s.j['images'][s.j['textures'][i]['source']]['bufferView']];return Image.open(io.BytesIO(s.b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]))
  def world(s,anim=None,t=0):
    N=s.j['nodes'];L=[{ 't':np.array(n.get('translation',[0,0,0]),float),'r':np.array(n.get('rotation',[0,0,0,1]),float),'s':np.array(n.get('scale',[1,1,1]),float),'m':n.get('matrix')} for n in N]
    if anim is not None:
      A=s.j['animations'][anim]
      for c in A['channels']:
        S=A['samplers'][c['sampler']];T=s.acc(S['input'])[:,0];V=s.acc(S['output']);k={'translation':'t','rotation':'r','scale':'s'}.get(c['target']['path'])
        if not k: continue
        L[c['target']['node']][k]=np.array([np.interp(t,T,V[:,q]) for q in range(V.shape[1])]);L[c['target']['node']]['m']=None
    W=[None]*len(N)
    def mat(l):
      if l['m']: return np.array(l['m'],float).reshape(4,4).T
      x,y,z,w=l['r']/np.linalg.norm(l['r']);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
      M=np.eye(4);M[:3,:3]=R*l['s'];M[:3,3]=l['t'];return M
    def go(i,P): 
      W[i]=P@mat(L[i])
      for c in N[i].get('children',[]): go(c,W[i])
    for r in s.j['scenes'][s.j.get('scene',0)]['nodes']: go(r,np.eye(4))
    return W
  def parts(s,anim=None,t=0):
    W=s.world(anim,t);o=[]
    for i,n in enumerate(s.j['nodes']):
      if 'mesh' not in n or W[i] is None: continue
      for p in s.j['meshes'][n['mesh']]['primitives']:
        A=p['attributes'];P=s.acc(A['POSITION']).astype(float);Nn=s.acc(A['NORMAL']).astype(float);uv=s.acc(A['TEXCOORD_0']).astype('f4') if 'TEXCOORD_0' in A else np.zeros((len(P),2),'f4')
        H=np.c_[P,np.ones(len(P))]
        if 'skin' in n:
          S=s.j['skins'][n['skin']];I=s.acc(S['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);M=np.stack([W[j]@I[k] for k,j in enumerate(S['joints'])])
          J=s.acc(A['JOINTS_0']).astype(int);w=s.acc(A['WEIGHTS_0']).astype(float)
          if 'JOINTS_1' in A: J=np.c_[J,s.acc(A['JOINTS_1']).astype(int)];w=np.c_[w,s.acc(A['WEIGHTS_1'])]
          X=np.einsum('vk,vkij->vij',w/w.sum(1,keepdims=True),M[J])
        else: X=np.repeat(W[i][None],len(P),0)
        P=np.einsum('vij,vj->vi',X,H)[:,:3];Nn=np.einsum('vij,vj->vi',X[:,:3,:3],Nn);Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
        o.append(dict(name=s.j['meshes'][n['mesh']].get('name'),P=P.astype('f4'),N=Nn.astype('f4'),uv=uv,I=s.acc(p['indices']).ravel().astype('u4') if 'indices' in p else np.arange(len(P),dtype='u4'),mat=p.get('material')))
    return o
