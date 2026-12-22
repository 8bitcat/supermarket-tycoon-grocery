# kontaktark: python tools/ark.py ut.png kol a.png b.png …  (bilderna i full skala bredvid varandra)
import sys
from PIL import Image
ut,k,*f=sys.argv[1:];k=int(k);im=[Image.open(x).convert('RGB') for x in f];w=max(i.width for i in im);h=max(i.height for i in im)
a=Image.new('RGB',(w*k,h*((len(im)+k-1)//k)),(20,16,24))
for n,i in enumerate(im):a.paste(i,(n%k*w,n//k*h))
a.save(ut)
