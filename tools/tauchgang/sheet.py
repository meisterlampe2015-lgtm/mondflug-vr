import sys
from PIL import Image
n=sys.argv[2:];c=2;W,H=900,600;a=Image.new('RGB',(W*c,H*((len(n)+1)//2)))
for i,k in enumerate(n): a.paste(Image.open(f'/tmp/s_{k}.png').convert('RGB').resize((W,H)),(i%c*W,i//c*H))
a.save(sys.argv[1])
