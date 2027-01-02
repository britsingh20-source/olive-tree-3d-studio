# one room of the home as a round picture: WORK=<dir> python3 room.py "<Room>" [--fast] [--at x,y,z] [--look x,y,z] [--exp .35]   (inches in the room; y is the height)
# Without --at it stands where there is most free floor. Nothing is added to the design: only the materials and the light are made real.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from lib import *
A=sys.argv; who=A[1]; opt=lambda k,d:A[A.index(k)+1] if k in A else d; SZ=json.load(open(R+'rooms.json')); load(); l,w=SZ[who]
inv=Matrix([MT[who][i::4] for i in range(4)]).inverted(); B=[]; top=132
for o in json.load(gzip.open(R+'scene.json.gz','rt')):
    if not o['v'] or o['ud']['room']!=who: continue
    M=inv@Matrix([o['m'][i::4] for i in range(4)]); q=[M@V(o['p'][i:i+3]) for i in range(0,len(o['p']),3)]; B.append([f(v[k] for v in q) for k in(0,2) for f in(min,max)]+[min(v.y for v in q),max(v.y for v in q)])
B=[b for b in B if b[5]>6]
def free(x,z): return min([x,l-x,z,w-z]+[math.hypot(max(b[0]-x,0,x-b[1]),max(b[2]-z,0,z-b[3])) for b in B])
x,z=max(((i,j) for i in range(6,int(l),4) for j in range(6,int(w),4)),key=lambda p:min(free(*p),42)-.06*math.hypot(p[0]-l/2,p[1]-w/2))
at=[float(v) for v in opt('--at','%s,58,%s'%(x,z)).split(',')]
ar=[((b[1]-b[0]+b[3]-b[2])*(b[5]-b[4]),(b[0]+b[1])/2,(b[2]+b[3])/2) for b in B] or [(1,l/2,0)]; t=sum(a[0] for a in ar) or 1
to=[float(v) for v in opt('--look','%s,58,%s'%(sum(a[0]*a[1] for a in ar)/t,sum(a[0]*a[2] for a in ar)/t)).split(',')]
if math.hypot(to[0]-at[0],to[2]-at[2])<4: to=[at[0],at[1],0]
for n,(a,b) in SZ.items(): area(W(n,a/2,116,b/2),W(n,a/2,0,b/2),min(a,b)*IN*.5,a*b/204/192*60+6,'#fff0dc')
print(who,'stands',at,'looks',[round(v) for v in to]); a,b=W(who,*at),W(who,*to); e=float(opt('--exp','.35')); n=R+who.replace(' ','_')
win=opt('--win','') # only a part of the picture again: left,right,bottom,top from 0 to 1 -> <Room>_part.jpg
if win: pano(n+'_part.jpg',a,b,1800 if '--fast' in A else 5120,16 if '--fast' in A else 24,e,win=[float(v) for v in win.split(',')])
elif '--fast' in A: pano(n+'_fast.jpg',a,b,1280,16,e)
else: pano(n+'_low.jpg',a,b,2048,16,e); pano(n+'_band.jpg',a,b,5120,24,e,band=42)
