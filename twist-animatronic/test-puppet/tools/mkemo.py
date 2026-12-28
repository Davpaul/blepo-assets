import json,sys
import mktab
from mktab import tab,most,ext,J,head
from emo import *
OUT=sys.argv[1]; TEST=sys.argv[2:] 

def rdp(x,y,tol):
    if len(x)<3: return [0,len(x)-1]
    keep={0,len(x)-1}; st=[(0,len(x)-1)]
    while st:
        a,b=st.pop()
        if b-a<2: continue
        l=y[a]+(y[b]-y[a])*(x[a:b+1]-x[a])/(x[b]-x[a]); d=np.abs(y[a:b+1]-l); i=int(d.argmax())
        if d[i]>tol: keep.add(a+i); st+=[(a,a+i),(a+i,b)]
    return sorted(keep)
F={}   # one formula for each feeling and channel: straight pieces close to the eased curve
for e in NAMES:
    for c in list(CH)+EY:
        if c not in E[e][1]: continue
        y=D[e][c]-EY0.get(c,0); span=np.ptp(y)
        if span==0: continue
        n=int(E[e][0]/DT)+1; x=TT[:n]; tol=max(span*.028,.02 if c in EY else .5)
        while True:
            ks=rdp(x,y[:n],tol); f='0'; prev=0
            for a_,b_ in zip(ks,ks[1:]+[None]):
                sl=0 if b_ is None else round((y[b_]-y[a_])/(x[b_]-x[a_]),2 if c in EY else 1)
                d=round(sl-prev,2); prev=sl
                if d: f+=f"{d:+g}*max(0,c-{x[a_]:g})" if x[a_]>0 else f"{d:+g}*c"
            if len(f)<930: break
            tol*=1.25
        F[e,c]=f.removeprefix('0+').removeprefix('0')
C1,C2='#c9b8f2','#5b3f96'
W,Hh,GX,GZ=130,56,139,66
props={}; sens={}
def slab(i): return 'key_'+NAMES[i].lower()
# a control desk of twelve big keys, in front of the works that the camera would crop out
for i,n in enumerate(NAMES):
    c,rw=i%6,i//6
    props[slab(i)]={"at":[f"{(c-2.5)*GX} mm",f"{-232-rw*11.5:.1f} mm",f"{322-rw*GZ} mm"],"turn":["80 deg",0,0],"fixed":True,
      "shapes":[{"box":[f"{W} mm",f"{Hh} mm","14 mm"],"round":"7 mm","color":C2,"finish":"matte","text":n,"ink":"#ffffff"}]}
    sens['tap_'+n.lower()]={"touch":slab(i)}
desk={"desk":{"at":[0,"-237.7 mm","289 mm"],"turn":["80 deg",0,0],"fixed":True,"shapes":[{"box":["850 mm","144 mm","10 mm"],"round":"5 mm","color":"#23212e","at":[0,0,"-14 mm"]}]}}
props.update(desk)
props["lit"]={"at":[f"{-2.5*GX} mm","-202 mm","317 mm"],"turn":["80 deg",0,0],"shapes":[{"box":[f"{W+9} mm",f"{Hh+9} mm","9 mm"],"round":"4 mm","color":"#ff7f5c","finish":"glow","ghost":True}]}
# eyes drawn as the real screens would show them, behind the round windows
CY='#5ff0dc';BK='#0d1022'
Yf=lambda y:f"{y} mm"
eyes={}
def disc(d,h=.4): return {"cylinder":[f"{d} mm",f"{h} mm"],"turn":["90 deg",0,0],"ghost":True}
for s,x,m in(('l',-31,-1),('r',31,1)):
    eyes['glass_'+s]={"on":"face","at":[f"{x} mm",Yf(-175.5),"713 mm"],"shapes":[{**disc(33,.6),"color":BK,"finish":"gloss"}]}
    eyes['iris_'+s]={"on":"face","at":[f"{x} mm",Yf(-176.6),"713 mm"],"shapes":[{**disc(24,.4),"color":CY,"finish":"glow"},{**disc(11.5,.4),"at":[0,"-0.6 mm",0],"color":BK,"finish":"matte"},{**disc(4.8,.4),"at":["3.7 mm","-1.2 mm","3.9 mm"],"color":"#ffffff","finish":"glow"}]}
    lid=lambda sh,y,z:{"on":"face","at":[f"{x} mm",Yf(y),f"{713+z} mm"],"shapes":[{**sh,"color":BK,"finish":"matte","ghost":True}]}
    box={"box":["29 mm","0.4 mm","27.5 mm"]}
    eyes['lid_'+s]=lid(box,-178.7,27.6)
    eyes['smile_'+s]=lid(disc(34),-179.6,-31)
    eyes['cross_'+s]=lid({"box":["30 mm","0.4 mm","18 mm"],"turn":[0,f"{24*-m} deg",0]},-180.0,33);eyes['cross_'+s]['opacity']=0
    eyes['sad_'+s]=lid({"box":["30 mm","0.4 mm","18 mm"],"turn":[0,f"{24*m} deg",0]},-180.3,33);eyes['sad_'+s]['opacity']=0
props.update(eyes)
loop={}
pick='0'
for i in range(len(NAMES)-1,-1,-1): pick=f"if(rose(tap_{NAMES[i].lower()}), {i+1}, {pick})"
loop["picked"]='+'.join(f"{i+1} * rose(tap_{n.lower()})" for i,n in enumerate(NAMES))+("" if TEST else " + rose(time > 0.8 s) + alone * (since(on) > 1.4 s) * (time > 7 s) * (1 + floor(11.99 * random))")
ends='0'
for i in range(len(NAMES)-1,-1,-1): ends=f"if(mood < {i+1.5}, {E[NAMES[i]][0]} s, {ends})" if ends!='0' else f"{E[NAMES[i]][0]} s"
loop["started"]="if(picked, time, started)"
loop["mood"]="if(picked, min(picked, 12), mood * (time - started < length_))"
loop["length_"]=ends
loop["clock"]="time - started"
loop["on"]="mood > 0"
loop["m"]="mood"
loop["c"]="clock / 1 s"
V={}
def pack(c):
    items=sorted([f"if(is(m,{i+1}),{F[e,c]},0)" for i,e in enumerate(NAMES) if (e,c) in F],key=len,reverse=True); bins=[]
    for it in items:
        for bn in bins:
            if len('+'.join(bn+[it]))<900: bn.append(it); break
        else: bins.append([it])
    bins.sort(key=lambda b_:len('+'.join(b_)))
    names=[f"V{j}_{c}" for j in range(1,len(bins))]
    for n_,b_ in zip(names,bins[1:]): loop[n_]='+'.join(b_)
    V[c]=('+'.join(bins[0]+names)); 
for c in list(CH)+EY: pack(c)
for c in EY: loop["V_"+c]=f"smooth({V[c]},0.05 s)"
# gentle idle: breathing, and a slow look round when nobody has asked for anything
loop["calm"]="smooth(1 - 0.65 * on, 0.5 s)"
loop["breath"]="sin(time * 95 deg/s)"
loop["drift"]="(sin(time * 41 deg/s) + 0.6 * sin(time * 67 deg/s)) * calm"
idle=dict(tw='2.2 deg * drift',sl='0 deg',ln='1.1 deg * breath * calm',ht='6 deg * drift',ti='2 deg * sin(time * 53 deg/s) * calm',nd='1.6 deg * sin(time * 95 deg/s - 50 deg) * calm',mo='0 deg',
 rs='3 deg * calm',ls='3 deg * calm',rr='0 deg',lr='0 deg',re='5 mm * sin(time * 95 deg/s - 70 deg) * calm',le='5 mm * sin(time * 95 deg/s - 90 deg) * calm')
out=[]
for c,j in CH.items():
    out.append({"motor":j,"to":f"({V[c]}) * {'1 mm' if ext(j) else '1 deg'} + {idle[c]}","speed":f"{min(CAP[c],J[j][3] if c not in('re','le') else 195)} {'mm/s' if ext(j) else 'deg/s'}","most":'120 N' if ext(j) else '8 N·m'})
out.append({"motor":"bands","speed":"6 rpm + 10 rpm * on","most":"1 N·m"})
loop["blink"]="(mod(time, 3.7 s) < 0.14 s) + (mod(time + 1.3 s, 7.9 s) < 0.14 s)"
loop["ex"]="V_ex * 1 mm + not(on) * 2.2 mm * round(1.2 * drift)"
loop["ey"]="V_ey * 1 mm"
g=lambda n:f"V_{n}"
for s,x,m in(('l',-31,-1),('r',31,1)):
    out+=[{"change":"iris_"+s,"shift":["ex",0,"ey"],"scale":["1 + V_es",1,"1 + V_es"]},
     {"change":"lid_"+s,"shift":[0,0,f"-27.5 mm * max({g('top')}, min(blink, 1) * not(on))"],"opacity":f"max({g('top')}, blink * not(on)) > 0.03"},
     {"change":"smile_"+s,"shift":[0,0,f"17 mm * {g('low')}"],"opacity":"V_low > 0.03"},
     {"change":"cross_"+s,"shift":[0,0,f"-19 mm * {g('cro')}"],"opacity":"V_cro > 0.5"},{"change":"sad_"+s,"shift":[0,0,f"-17.5 mm * {g('sad')}"],"opacity":"V_sad > 0.4"}]
out.append({"change":"lit","shift":[f"{GX} mm * mod(max(m, 1) - 1, 6)",f"{-GZ/.9848:.2f} mm * floor((max(m, 1) - 1) / 6)","30 mm * on"]})
out+=[{"change":f"screens[{i}]","opacity":0} for i in(0,1)]
scr=[]
_=[{"t":0,"for":"0.1 s","change":f"screens[{i}]","opacity":0} for i in(0,1)]
import os
cam={"from":["0 deg","4 deg"],"at":[0,0,"495 mm"],"span":"1230 mm"}
if os.environ.get('NEAR'): cam={'from':['0 deg','2 deg'],'at':['face',0,'-190 mm','700 mm'],'span':'300 mm'}
def push(n,t): return {"t":f"{t} s","for":"0.15 s","push":[slab(NAMES.index(n)),0,0,"7 mm"],"force":[0,"4 N",0],"hand":False}
def scene(title,steps,dur,expect=("design stays upright",)):
    return {"title":title,"duration":f"{dur} s","expect":list(expect),"inputs":[],"camera":cam,"props":props,"steps":scr+steps,"electronics":{"sensors":sens,"loop":loop,"outputs":out}}
print(len(loop),'lines',len(out),'outputs',max(map(len,loop.values())))
if __name__=='__main__':
    if TEST:
        tab['scenes']=[scene('T '+a.split('@')[0],[push(a.split('@')[0],.3)],float(a.split('@')[1])+.35) for a in TEST]
        tab['electronics']=tab['scenes'][0]['electronics']; tab['props']=props
        for x in tab['scenes']: x.pop('electronics'); x.pop('props')
    else:
        sc=scene('Show his feelings',[],14,["design stays upright","joint of nod under 30 deg"])
        sc['sliders']=[{"name":"Let him act alone (0 off, 1 on)","id":"alone","range":[0,1],"value":0,"step":1,"unit":""}]
        tab['title']='His feelings'; tab['scenes']=[sc]
    json.dump(tab,open(OUT+('try_it.tab.txt' if TEST else 'feelings.tab.txt'),'w'),ensure_ascii=False)
