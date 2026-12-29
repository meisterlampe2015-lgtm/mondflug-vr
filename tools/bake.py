import numpy as np, glob, os
from PIL import Image
D=os.path.expanduser('~/dl/'); O='app/tex/'
g=glob.glob(D+'x_three-globe*/package/example/img/')[0]
Image.open(g+'earth-blue-marble.jpg').convert('RGB').resize((4096,2048),3).save(O+'earth.jpg',quality=86)
Image.open(D+'earth_lights_2048.png').convert('L').save(O+'lights.jpg',quality=82)
c=Image.open(D+'earth_clouds_1024.png'); print(c.mode,c.size)
c=c.convert('RGBA').split()[3]
c.resize((2048,1024),3).save(O+'clouds.jpg',quality=85)
r=np.random.default_rng(7)
def stamp(H,x,y,rad,dep,wx=1.0,wrapy=False):
    h,w=H.shape; R=rad*1.9; ry=int(R)+1; rx=int(R*wx)+1
    ys=np.arange(int(y)-ry,int(y)+ry+1); xs=np.arange(int(x)-rx,int(x)+rx+1)
    if wrapy: yi=ys%h
    else:
        k=(ys>=0)&(ys<h); ys=ys[k]; yi=ys
    if len(xs)>w or not len(ys): return
    d=np.hypot((xs[None]-x)/wx,ys[:,None]-y)/rad
    p=np.where(d<1,(d*d-1)*1.0+0.25*d**6,0.25*np.exp(-((d-1)/.28)**2)*np.clip((1.9-d)/.9,0,1))
    H[np.ix_(yi,xs%w)]+=dep*p
def normal(H,s,wrapy):
    dx=(np.roll(H,-1,1)-np.roll(H,1,1))*s
    dy=(np.roll(H,-1,0)-np.roll(H,1,0))*s
    if not wrapy: dy[0]=dy[-1]=0
    n=np.stack([-dx,dy,np.ones_like(H)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    return Image.fromarray(((n*.5+.5)*255).astype('uint8'))
# Mondkugel: echtes Albedo + erzeugtes Kraterrelief
W,Hh=4096,2048
alb=Image.open(D+'moon_1024.jpg').convert('L').resize((W,Hh),3); a=np.asarray(alb).astype('f4')/255
H=np.zeros((Hh,W),'f4')
for n,lo,hi in((500,14,45),(5000,5,14),(26000,2,5)):
    for _ in range(n):
        v=np.arccos(1-2*r.random())/np.pi; x=r.random()*W; y=v*Hh
        rad=lo*(hi/lo)**(r.random()**2)
        if a[int(min(y,Hh-1)),int(x)]<.42 and r.random()<.75: continue
        stamp(H,x,y,rad,rad*.16,min(1/max(np.sin(v*np.pi),.12),8))
normal(H,1.6,False).save(O+'moon_n.jpg',quality=84)
sh=np.clip(a+ (H-np.roll(H,3,1))*.012,0,1)
Image.fromarray((sh*255).astype('uint8')).save(O+'moon.jpg',quality=86)
# Bodenkachel (Mondstaub), kachelbar
N=1024
def noise(f):
    F=np.fft.rfft2(r.normal(size=(N,N))); k=np.hypot(np.fft.fftfreq(N)[:,None],np.fft.rfftfreq(N)[None])*N; k[0,0]=1
    z=np.fft.irfft2(F*k**-f*(k>2),s=(N,N)); return (z/z.std()).astype('f4')
H=noise(1.5)*1.6+noise(.8)*.35
for n,lo,hi in((10,40,85),(130,10,38),(1800,3,10)):
    for _ in range(n):
        rad=lo*(hi/lo)**(r.random()**2); stamp(H,r.random()*N,r.random()*N,rad,rad*.14,1,True)
normal(H,.45,True).save(O+'dust_n.jpg',quality=88)
al=.5+noise(1.2)*.055+noise(.4)*.035
Image.fromarray((np.clip(al,0,1)*255).astype('uint8')).save(O+'dust.jpg',quality=85)
# Startgelände 1024
s=1024; n1=noise(1.8); n2=noise(1.1)
gcol=np.stack([.26+.035*n1+.02*n2,.33+.035*n1+.02*n2,.17+.02*n1],-1)
Image.fromarray((np.clip(gcol,0,1)*255).astype('uint8')).save(O+'grass.jpg',quality=82)
# Wolkenpuff
y,x=np.mgrid[-1:1:512j,-1:1:512j]; d=np.hypot(x,y)
z=(noise(1.7)[:512,:512]*.16+1.0-d*1.35); al=np.clip(z,0,1)**1.3*np.clip((1-d)*3,0,1)
im=np.dstack([np.full((512,512,3),255),al*255]).astype('uint8'); Image.fromarray(im).resize((256,256)).save(O+'puff.png')
