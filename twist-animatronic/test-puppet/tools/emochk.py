from democol import *
from emo import *
import sys
arms=[l for l in link if l[:4] in('righ','left')]
hd={'head','jaw','tilt'}
# arms against everything, and the head and jaw against the body
pairs=[(a,b) for a in arms for b in link if not(b==a or b[:4]==a[:4] or (b=='base' and a[-1]=='1')) and not(b in arms and a>b)]
pairs+=[('head','body'),('jaw','body'),('head','turn'),('jaw','turn'),('head','base'),('jaw','base'),('body','base'),('body','turn') ,('tilt','body')]
rest=T({}); 
def setp(o):
    for l,c in C.items():
        for n in link[l].split(): c.set_transform(n,o[l])
setp(rest); base=set()
for a,b in pairs:
    _,nm=C[a].in_collision_other(C[b],return_names=True); base|=set(nm)
print('touching at rest',base)
only=sys.argv[1:] or NAMES
for e in only:
    H={};best=(999,);bb=(999,)
    for i in range(0,int(E[e][0]/DT)+1,2):
        q={CH[c]:D[e][c][i] for c in CH}
        setp(T(q))
        for a,b in pairs:
            _,nm=C[a].in_collision_other(C[b],return_names=True)
            for x in set(nm)-base: H.setdefault(x,[]).append(float(TT[i]))
        if i%4==0:
            for s in('right3','left3'):
                for h in('head','jaw'): best=min(best,(C[s].min_distance_other(C[h]),float(TT[i]),s,h))
            for h in('head','jaw'): bb=min(bb,(C[h].min_distance_other(C['body']),float(TT[i]),h))
    print(e,'hand-head %.0f at %.1f %s %s'%best,'| head-body %.1f at %.1f %s'%bb,'| HITS' if H else '| clear',{k:(v[0],v[-1]) for k,v in H.items()},flush=True)
