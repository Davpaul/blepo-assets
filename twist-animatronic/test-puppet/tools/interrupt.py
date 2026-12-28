# pressing a key half way through another feeling: every joint runs at its top speed to the new move
from democol import *; from emo import *
arms=[l for l in link if l[:4] in('righ','left')]
pairs=[(a,b) for a in arms for b in('head','jaw','body','tilt')]+[(a,b) for a in arms for b in arms if a[:4]<b[:4]]+[('head','body'),('jaw','body')]
H={};n=0
for a in NAMES:
  La=E[a][0]
  for f in(.3,.45,.6):
    i0=int(La*f/DT)
    for b in NAMES:
        q={c:D[a][c][i0] for c in CH}
        for i in range(0,40):
            for c in CH:
                t=D[b][c][min(i,len(TT)-1)]; m=CAP[c]*DT; q[c]+=np.clip(t-q[c],-m,m)
            if i%4: continue
            o=T({CH[c]:q[c] for c in CH}); n+=1
            for l,cm in C.items():
                if l in('base','turn','roll'): continue
                for x in link[l].split(): cm.set_transform(x,o[l])
            for x,y in pairs:
                if C[x].in_collision_other(C[y]): H.setdefault((a,b,f),set()).add((x,y,round(i*DT,2)))
print(n,'poses',len(H),'bad'); [print(k,v) for k,v in list(H.items())[:25]]
