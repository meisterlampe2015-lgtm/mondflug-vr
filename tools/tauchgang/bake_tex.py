import numpy as np
from PIL import Image,ImageDraw,ImageFilter
O='/home/user/dive/app/tex/';D='/tmp/dl/bab/';r=np.random.default_rng(5)
def sv(a,n,q=86): Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(O+n+'.webp',quality=q,method=5)
def noise(N,f,lo=2,hi=1e9):
  F=np.fft.rfft2(r.normal(size=(N,N)));k=np.hypot(np.fft.fftfreq(N)[:,None],np.fft.rfftfreq(N)[None])*N;k[0,0]=1;z=np.fft.irfft2(F*k**-f*(k>=lo)*(k<=hi),s=(N,N));return z/z.std()
def normal(H,s):
  n=np.stack([-(np.roll(H,-1,1)-np.roll(H,1,1))*s,(np.roll(H,-1,0)-np.roll(H,1,0))*s,np.ones_like(H)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return n*.5+.5
# Kaustik: Licht durch eine gewellte Oberflaeche, kachelbar
N=512;h=noise(N,2.2,3,40);gy,gx=np.gradient(np.pad(h,2,mode='wrap'));gx,gy=gx[2:-2,2:-2],gy[2:-2,2:-2]
M=4;big=np.kron(np.ones((1,1)),h);acc=np.zeros((N,N));y,x=np.mgrid[0:N,0:N]
for sx in range(M):
  for sy in range(M):
    from_x=x+sx/M+gx*150;from_y=y+sy/M+gy*150;ix=np.floor(from_x).astype(int)%N;iy=np.floor(from_y).astype(int)%N;np.add.at(acc,(iy,ix),1/M/M)
f=np.fft.rfft2(acc);k=np.hypot(np.fft.fftfreq(N)[:,None],np.fft.rfftfreq(N)[None])*N;acc=np.fft.irfft2(f*np.exp(-(k/120)**2),s=(N,N));print('caustic',acc.min(),acc.mean(),acc.max(),np.percentile(acc,95));sv(np.clip(acc/3.6,0,1)**.9,'caustic',90)
sv(normal(noise(512,1.7,2,60),9*.35),'waves_n',90)
im=np.asarray(Image.open(D+'ground_baseColor.jpg').convert('RGB'),float)/255;g=im.mean(-1,keepdims=True);sv((g*.45+im*.55)*1.35*np.array([1.05,1.02,.95]),'sand');Image.open(D+'ground_normal.jpg').convert('RGB').save(O+'sand_n.webp',quality=86)
# Riffgestein: Hoehlen, Buckel, Kalkalgen (kachelbar)
N=1024;a_,b_,c_,e_=noise(N,1.6),noise(N,1.1),noise(N,.6),noise(N,1.5)
pit=np.zeros((N,N));yy,xx=np.mgrid[0:N,0:N]
im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im)
for _ in range(2600):
  q=r.random(2)*N;w=1.5+9*r.random()**4
  for ox in(-N,0,N):
    for oy in(-N,0,N): d.ellipse([q[0]+ox-w,q[1]+oy-w,q[0]+ox+w,q[1]+oy+w],fill=255)
pit=np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)),float)/255
H=a_*3+b_*2+c_*.5-pit*3.5;sv(normal(H,.22),'rock_n',86)
C=lambda *c:np.array(c);m=lambda v:np.clip(v,0,1)[...,None]
col=C(.40,.37,.31)*(1+.16*a_+.12*b_+.05*c_)[...,None]
for q,cc in((e_,(.50,.25,.36)),(noise(N,1.5),(.34,.38,.20)),(noise(N,1.6),(.60,.46,.26)),(noise(N,1.3),(.22,.22,.20))): w=m(q*.9-.75)*.8;col=col*(1-w)+C(*cc)*(1+.12*b_)[...,None]*w
sv(col*(1-.55*m(pit)),'rock')
# Holzplanken
n=16;pw=N//n;x_=np.arange(N)%pw;F=np.fft.rfft2(r.normal(size=(N,N)));ky=np.abs(np.fft.fftfreq(N)[:,None]*N);kx=np.fft.rfftfreq(N)[None]*N;gr=np.fft.irfft2(F*np.exp(-(ky/6)**2)*(kx>8)*(1+kx)**-.3,s=(N,N));gr/=gr.std()
gap=np.exp(-((np.minimum(x_,pw-x_))/2.2)**2)[None]*np.ones((N,1));to=r.random(n)[np.arange(N)//pw][None]*np.ones((N,1));ho=noise(N,1.4)
sv(normal(gr*.5-gap*7+ho,.2),'boards_n',86);co=(C(.36,.29,.22)*(.72+.45*to+.10*gr+.12*ho)[...,None]);w=m(noise(N,1.5)*.8-.4)*.7;co=co*(1-w)+C(.52,.33,.18)*w;sv(co*(1-.8*gap)[...,None],'boards')
# Rost mit Platten, Nieten, Laufspuren (kachelbar)
N=2048;lo=noise(N,1.7);mi=noise(N,1.1);fi=noise(N,.5)
F=np.fft.rfft2(r.normal(size=(N,N)));ky=np.abs(np.fft.fftfreq(N)[:,None]*N);kx=np.fft.rfftfreq(N)[None]*N;st=np.fft.irfft2(F*np.exp(-(ky/11)**2)*(kx>3)*(1+kx)**-1.1,s=(N,N));st/=st.std()
H=lo*1.2+mi*.8+st*1.0+fi*.25;im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im);pl=Image.new('L',(N,N),0);dp=ImageDraw.Draw(pl)
R=N//4
for j in range(4):
  dp.rectangle([0,j*R,N,j*R+7],fill=255)
  for i in range(0,N,32):
    for o in(20,40): d.ellipse([i+8,j*R+o-5,i+18,j*R+o+5],fill=255)
  for q in range(2):
    X=(q*N//2+(j%2)*N//4);dp.rectangle([X,j*R,X+6,j*R+R],fill=255)
    for i in range(0,R,32):
      for o in(-18,24): d.ellipse([X+o-5,j*R+i+8,X+o+5,j*R+i+18],fill=255)
riv=np.asarray(im.filter(ImageFilter.GaussianBlur(2)),float)/255;pla=np.asarray(pl.filter(ImageFilter.GaussianBlur(1.5)),float)/255
H2=H*1.1+riv*5-pla*5;sv(normal(H2,.16),'rust_n',84)
t=np.clip(.5+.22*lo+.16*st+.12*mi,0,1)[...,None];C=lambda *c:np.array(c)
col=np.where(t<.5,C(.10,.085,.075)*(1-t*2)+C(.33,.17,.085)*t*2,C(.33,.17,.085)*(2-t*2)+C(.66,.40,.20)*(t*2-1));p=np.clip(mi*.5+st*.6-1.1,0,1)[...,None];col=col*(1-p*.6)+C(.78,.56,.30)*p*.6
gr=np.clip(noise(N,1.4)*.6-.55,0,1)[...,None];col=col*(1-gr*.6)+C(.30,.36,.33)*gr*.6
col*=(1+fi*.05+riv*.15-pla*.45)[...,None] if False else (1+fi*.05+riv*.15-pla*.45).reshape(N,N,1);sv(col,'rust',84)
