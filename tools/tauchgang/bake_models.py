# GLB/Aquarium-Modelle -> raw/*.npz-artige Rohdaten + app/mod/*.webp
import sys;sys.path.insert(0,'/home/user/dive/tools')
from extract import *
D='/tmp/dl/bab/';AQ='/home/user/webglsamples/webglsamples.github.io/aquarium/assets/';O='/home/user/dive/';out={}
def save(img,name,sz,q=86,alpha=False):
  im=img.convert('RGBA' if alpha else 'RGB');s=min(sz,max(im.size));im=im.resize((s,s),Image.LANCZOS);im.save(O+f'app/mod/{name}.webp',quality=q,method=5)
def geo(name,P,N,uv,I,rot=0,norm=True,tex=None):
  P=P.copy();N=N.copy()
  if rot: c,s=np.cos(rot),np.sin(rot);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);P=P@R.T;N=N@R.T
  if norm: lo,hi=P.min(0),P.max(0);L=(hi-lo)[2];P=(P-(lo+hi)/2)/L
  A=np.concatenate([P,N,uv],1).astype('f4');_,k,v=np.unique(A.round(5),axis=0,return_index=True,return_inverse=True);v=v.ravel();P,N,uv,I=P[k],N[k],uv[k],v[I.astype(int)]
  out[name]=dict(tex=tex or name,n=len(P));np.concatenate([P,N,uv],1).astype('f4').tofile(O+f'raw/{name}.v');I.astype('u4').tofile(O+f'raw/{name}.i')
  print(name,len(P),len(I)//3,P.min(0).round(2),P.max(0).round(2))
def ao(a,o): return Image.composite(a.convert('RGB'),Image.new('RGB',a.size),o.convert('RGB').split()[0].resize(a.size).point(lambda v:int(90+v*.647)))
g=G(D+'m_fish.glb');ps=g.parts()
for p,(n,d,o,nm) in zip(ps,[('clown',0,2,3),('tang',5,7,8),('moor',14,16,17),('yellow',9,11,12)]):
  a=g.img(d);print(n,a.mode,a.size);al=a.convert('RGBA').split()[3];b=ao(a,g.img(o));b.putalpha(al);save(b,n,1024,86,al.getextrema()[0]<250);save(g.img(nm),n+'_n',1024)
  # je Datei zwei gleiche Fische nebeneinander: nur den linken behalten
  x=p['P'][:,0];I=p['I'].reshape(-1,3).astype(int);cx=x[I].mean(1);h=np.sort(cx);gap=h[np.argmax(np.diff(h)[len(h)//4:3*len(h)//4])+len(h)//4];I=I[cx<=gap+1e-6].ravel();u,v=np.unique(I,return_inverse=True)
  geo(n,p['P'][u],p['N'][u],p['uv'][u],v.ravel())
g=G(D+'m_shark.glb');p=g.parts()[0];save(ao(g.img(0),g.img(2)),'shark',2048);save(g.img(3),'shark_n',1024);geo('shark',p['P'],p['N'],p['uv'],p['I'])
g=G(D+'m_octopus_customRig.glb');p=g.parts()[0];save(ao(g.img(2),g.img(1)),'octo',2048);save(g.img(0),'octo_n',1024);geo('octo',p['P'],p['N'],p['uv'],p['I'])
g=G(D+'ScatterAnemone.glb');ps=g.parts(0);save(g.img(0),'anem',1024);save(g.img(1),'anem_n',1024);geo('anem',ps[0]['P'],ps[0]['N'],ps[0]['uv'],ps[0]['I'])
g=G(D+'BarramundiFish.glb');p=g.parts()[0];save(g.img(0),'barra',1024);save(g.img(2),'barra_n',1024);geo('barra',p['P'],p['N'],p['uv'],p['I'])
g=G(D+'fish_greySnapper_vertColor.glb');p=g.parts()[0];save(g.img(2),'snap',1024);save(g.img(0),'snap_n',1024);geo('snap',p['P'],p['N'],p['uv'],p['I'])
def aq(f,n,norm,mi=0,alpha=False,tex=None):
  m=json.load(open(AQ+f+'.js'))['models'][mi];F=m['fields'];q=lambda k,c:np.array(F[k]['data'],'f4').reshape(-1,c)
  uv=q('texCoord',2);uv[:,1]=1-uv[:,1]
  if not tex:
    save(Image.open(AQ+m['textures']['diffuse']),n,1024,86,alpha)
    if not alpha: save(Image.open(AQ+m['textures']['normalMap']),n+'_n',1024)
  geo(n,q('position',3),q('normal',3),uv,np.array(F['indices']['data']),norm=norm,tex=tex)
for f,n in [('BigFishA','bigA'),('BigFishB','bigB'),('MediumFishA','medA'),('MediumFishB','medB'),('SmallFishA','small')]: aq(f,n,True)
for f,n,t in [('Coral','coral',None),('CoralStoneA','cstA',None),('CoralStoneB','cstB','cstA'),('RockA','rockA',None),('RockB','rockB','rockA'),('RockC','rockC','rockA'),('TreasureChest','chest',None),('SunknSub','subw',None)]: aq(f,n,False,tex=t)
aq('SeaweedA','weedA',False,alpha=True);aq('SeaweedB','weedB',False,alpha=True,tex='weedA')
g=G(D+'underwaterScene.glb');ps=g.parts();p=[q for q in ps if q['name']=='grass'][0];print('grass',p['P'].min(0),p['P'].max(0))
json.dump(out,open(O+'raw/list.json','w'))
