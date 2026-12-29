# Texturen fuer den Rundflug. Quelle: Solar System Scope (CC BY 4.0), Nebel selbst erzeugt
import numpy as np, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
I=sys.argv[1]+'/'; O='app/tex/'
for s,d,w,q in(('8k_jupiter.jpg','jupiter',4096,82),('8k_mars.jpg','mars',4096,80),('2k_mercury.jpg','mercury',2048,80),('2k_venus_atmosphere.jpg','venus',2048,85),('2k_saturn.jpg','saturn',2048,88),('2k_uranus.jpg','uranus',1024,88),('2k_neptune.jpg','neptune',2048,85)):
    Image.open(I+s).convert('RGB').resize((w,w//2),3).save(O+d+'.jpg',quality=q)
Image.open(I+'2k_saturn_ring_alpha.png').convert('RGBA').resize((2048,125)).crop((0,60,2048,64)).save(O+'ring.png')
r=np.random.default_rng(4); W,H=2048,1024
u,v=np.meshgrid((np.arange(W)+.5)/W*2*np.pi,(np.arange(H)+.5)/H*np.pi)
P=np.stack([np.sin(v)*np.cos(u),np.cos(v),np.sin(v)*np.sin(u)],-1).astype('f4')
G=r.random((64,64,64)).astype('f4')
def n3(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                w=(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
                o=o+w*G[(i[...,0]+a)%64,(i[...,1]+b)%64,(i[...,2]+c)%64]
    return o
def fbm(p,o=6):
    s=0;a=.5
    for k in range(o): s=s+a*n3(p); p=p*2.03+7.1; a*=.52
    return s
w=np.stack([fbm(P*2+k*9.7,4) for k in range(3)],-1)-.5
q=P*2.1+w*2.6
d=np.clip((fbm(q+20)-.40)*3.2,0,1); f=1-np.abs(fbm(q*1.7+3,7)*2-1); f=np.clip((f-.72)*3.6,0,1)
m=np.clip((fbm(P*1.4+w*1.5+40,4)-.32)*2.8,0,1); dark=np.clip((fbm(q*1.3+60,7)-.46)*5,0,1)
def C(*c): return np.array(c,'f4')
col=d[...,None]**1.5*(C(.85,.16,.24)*(1-m[...,None])+C(.10,.42,.72)*m[...,None])*.95
col+=(f*d)[...,None]*C(1,.62,.36)*.75
core=np.exp(-((P-np.array([-.25,.12,-.96]))**2).sum(-1)*4.5); col+=core[...,None]*C(1,.78,.66)*(.35+.6*d[...,None])
col*=1-.82*(dark*np.clip(d*1.6,0,1))[...,None]; col+=C(.012,.01,.025)
Image.fromarray((np.clip(1-np.exp(-col*1.35),0,1)**.8*255).astype('uint8')).save(O+'nebula.jpg',quality=84)

# Milchstrasse als weiches Band
pole=C(.5,.6,.62); pole/=np.linalg.norm(pole); h=(P*pole).sum(-1); g=(P*C(.75,-.1,-.65)).sum(-1)
b=np.exp(-(h/.2)**2)*(.45+.55*np.clip(g,0,1)); t=fbm(P*5+3,7); du=np.clip((fbm(P*3.2+w*.8+11,7)-.46)*5,0,1)*np.exp(-((h-.015)/.09)**2)
L=b*(.35+1.1*t)*(1-.8*du)+np.exp(-((P-C(.75,-.1,-.65))**2).sum(-1)*14)*.35*(1-.6*du)
mc=L[...,None]*(C(.78,.80,1)*(1-b[...,None]*.5)+C(1,.8,.6)*b[...,None]*.5)*.30
Image.fromarray((np.clip(mc,0,1)**.75*255).astype('uint8')).save(O+'milky.jpg',quality=86)
