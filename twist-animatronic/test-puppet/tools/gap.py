import sys;sys.argv=['x','0']
from sweep import *
print('rest',test((0,)*7),dict(C));C.clear()
import itertools
best={}

def cmof(ns):
    cm=CollisionManager()
    for n in ns:cm.add_object(n,B[n])
    return cm
A_={'body':cmof(['hover_body','band_upper','band_lower']),'neck guard':cmof(['gorget','throat_plate']),'neck clamp/fork':cmof(['neck_base'])}
NT=cmof(['neck_top']);NC=cmof(['neck_cross'])
mv={'head guard':cmof(['head_guard']),'jaw':cmof(['jaw']),'jaw_frame':cmof(['jaw_frame']),'face/back':cmof(['face','back','eyes[0]','eyes[1]'])}
names={'head guard':['head_guard'],'jaw':['jaw'],'jaw_frame':['jaw_frame'],'face/back':['face','back','eyes[0]','eyes[1]']}
def rec(k,v,q):
    if v<best.get(k,(999,))[0]:best[k]=(v,q)
for n in(-28,-20,-10,0,28):
 for t in(-25,0,25):
  for h in(-80,-60,-40,-20,0,20,40,60,80):
   for m in(0,20,40):
    H=R('nod',n)@R('tilt',t)@R('head_turn',h);J_=H@R('mouth',m)
    NT.set_transform('neck_top',R('nod',n)@R('tilt',t))
    for g,T in(('head guard',H),('jaw',J_),('jaw_frame',J_),('face/back',H)):
        if g in('face/back','scarf') and m: continue
        for x in names[g]: mv[g].set_transform(x,T)
        for k,cm in list(A_.items())+[('neck_top',NT)]:
            rec((g,k),mv[g].min_distance_other(cm),(n,t,h,m))
for k,v in best.items():print(k,round(v[0],1),v[1])

sc=cmof(['head_guard'])
for m in range(0,41,5):
    for x in('jaw','jaw_frame'):
        cm=cmof([x]);cm.set_transform(x,R('mouth',m));print('guard',x,m,round(sc.min_distance_other(cm),1)) if m in(0,20,40) else None
