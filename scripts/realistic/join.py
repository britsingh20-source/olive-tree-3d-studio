# the sharp band and the softer floor and ceiling become one round picture
import sys,os; from PIL import Image; import numpy as np
Image.MAX_IMAGE_PIXELS=None
for n in sys.argv[1:]:
    R=os.path.join(os.environ['WORK'],n); b=Image.open(R+'_band.jpg').convert('RGB'); W=b.size[0]; H=W//2; a=np.asarray(Image.open(R+'_low.jpg').convert('RGB').resize((W,H),3)).astype('f4'); B=np.asarray(b).astype('f4'); y=(H-B.shape[0])//2; f=np.ones(B.shape[0],'f4'); k=90; f[:k]=np.linspace(0,1,k); f[-k:]=np.linspace(1,0,k); f=f[:,None,None]; a[y:y+B.shape[0]]=a[y:y+B.shape[0]]*(1-f)+B*f; Image.fromarray(a.clip(0,255).astype('u1')).save(R+'_pano.jpg',quality=88,subsampling=0); print(n,W,H,B.shape)
