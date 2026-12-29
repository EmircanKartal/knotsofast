import sys,glob
from PIL import Image
d,out,cols,*ks=sys.argv[1:];cols=int(cols);im=[]
for k in ks: im+=[Image.open(f) for f in sorted(glob.glob(f'{d}/{k}-*.png'))]
w,h=im[0].size;s=min(1,2000/(w*cols));w=int(w*s);h=int(h*s)
S=Image.new('RGB',(w*cols,h*-(-len(im)//cols)))
for i,x in enumerate(im): S.paste(x.convert('RGB').resize((w,h)),(i%cols*w,i//cols*h))
S.save(out)
