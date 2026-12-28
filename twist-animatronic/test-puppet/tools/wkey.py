import json,csv
from emo import *
FW=dict(tw='yaw',sl='lean_roll',ln='lean_pitch',ht='head_yaw',ti='head_roll',nd='head_pitch',mo='jaw',rs='pan_r',rr='tilt_r',re='ext_r',ls='pan_l',lr='tilt_l',le='ext_l')
EN=dict(ex='look_x',ey='look_y',es='size',top='top',low='smile',cro='cross',sad='sad')
o={n:{"seconds":L,"joints":{FW[c]:k(v) for c,v in d.items() if c in FW},"eyes":{EN[c]:k(v) for c,v in d.items() if c in EN}} for n,(L,d) in E.items()}
json.dump(o,open('emotions/emotions.json','w'),indent=1)
w=csv.writer(open('emotions/emotions.csv','w')); w.writerow(['emotion','t','channel','value'])
for n,x in o.items():
    for t,c,v in sorted((t,c,v) for g in('joints','eyes') for c,ks in x[g].items() for t,v in ks): w.writerow([n,t,c,v])
# servo speed each joint needs, against an MG996R's no-load 60 deg in about 0.17 s at 4.8 V (353 deg/s)
G=dict(tw=1.8,ti=1.95,nd=1.95,mo=1.5,re=1.73623,le=1.73623)
for c in CH:
    b=max((np.abs(np.gradient(D[e][c],DT)).max(),e) for e in NAMES); print(FW[c],'joint',round(b[0]),'servo deg/s',round(b[0]*G.get(c,1)),b[1])
