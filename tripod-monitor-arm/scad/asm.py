import numpy as np, re, sys, json
def load(f):
    b=open(f,'rb').read()
    if b[:5]==b'solid' and b'facet' in b[:400]: return np.array(re.findall(rb'vertex\s+(\S+)\s+(\S+)\s+(\S+)',b),dtype=float).reshape(-1,3,3)
    n=int.from_bytes(b[80:84],'little'); return np.frombuffer(b[84:84+n*50],dtype=np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]))['v'].astype(float)
def T(x,y,z): m=np.eye(4); m[:3,3]=[x,y,z]; return m
def R(ax,deg):
    a=np.radians(deg); c,s=np.cos(a),np.sin(a); m=np.eye(4)
    i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax]; m[i,i]=c; m[i,j]=-s; m[j,i]=s; m[j,j]=c; return m
def ap(M,t): v=t.reshape(-1,3); v=v@M[:3,:3].T+M[:3,3]; return v.reshape(-1,3,3)
# knuckle STL is print oriented: recover native (tube along X, bolt along Z at y=c, tooth base z=zt)
K=load('knuckle.stl'); v=K.reshape(-1,3); K=np.stack([v[:,2]-18.105, v[:,1]+9.0, 0.78-v[:,0]],1).reshape(-1,3,3)
d=25.0; ro=d/2+6.2; c=ro+14.0; zt=ro+0.25; zp=zt+0.7
def M(th): return T(0,c,zp)@R('z',th)@R('y',180)@T(0,-c,-zp)
def tube(L, x0, od=25.0, idd=22.0, n=32):
    a=np.linspace(0,2*np.pi,n+1); tris=[]
    for r,sgn in ((od/2,1),(idd/2,-1)):
        for i in range(n):
            p=lambda k,x:[x, r*np.cos(a[k]), r*np.sin(a[k])]
            q=[p(i,x0),p(i+1,x0),p(i+1,x0+L),p(i,x0+L)]
            tris+= [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
    return np.array(tris,dtype=float)
def build(P, L=150.0):
    parts={}
    for n in ['clamp_jaw','clamp_knob','clamp_paddle','clamp_bolts','leg_ref']: parts[n]=load(f'../pipe/a_{n}.stl')
    parts['clamp_body']=load('body_native.stl')
    WA=T(0,50,25)@R('z',90)@R('x',P['p1']); parts['kn1']=ap(WA,K)
    WB=WA@M(P['t1']); parts['kn2']=ap(WB,K); parts['conduit_lower']=ap(WB,tube(L,-18))
    WC=WB@T(L-36,0,0)@R('x',P['p2']); parts['kn3']=ap(WC,K)
    WD=WC@M(P['t2']); parts['kn4']=ap(WD,K); parts['conduit_upper']=ap(WD,tube(L,-18))
    WE=WD@T(L-36,0,0)@R('x',P['p3']); parts['kn5']=ap(WE,K)
    WF=WE@M(P['t3']); parts['kn6']=ap(WF,K)
    WS=WF@R('x',P['p4'])@R('y',-90)@T(0,0,27)
    parts['spine']=ap(WS,load('spine_native.stl'))
    parts['bar_b']=ap(WS@T(0,-125,8.5),load('bar_b.stl')); parts['bar_t']=ap(WS@T(0,125,8.5),load('bar_t.stl'))
    sc=np.array([[-215,-132.5,15],[215,-132.5,15],[215,132.5,15],[-215,132.5,15],[-215,-132.5,27],[215,-132.5,27],[215,132.5,27],[-215,132.5,27]])
    f=[[0,1,2],[0,2,3],[4,6,5],[4,7,6],[0,4,5],[0,5,1],[1,5,6],[1,6,2],[2,6,7],[2,7,3],[3,7,4],[3,4,0]]
    parts['screen_ref']=ap(WS,sc[f].astype(float))
    info=dict(centre=(WS@np.array([0,0,21,1]))[:3].round(0).tolist(), normal=(WS[:3,:3]@[0,0,1]).round(2).tolist(), up=(WS[:3,:3]@[0,1,0]).round(2).tolist())
    return parts, info
def render(parts, fn, views=((15,-60),(10,30),(80,-90))):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    from mpl_toolkits.mplot3d.art3d import Poly3DCollection
    col=lambda k:'#bbbbbb' if 'ref' in k else '#e8e8e8' if 'conduit' in k else '#d9822b' if k.startswith('kn') else '#2e8b57' if ('knob' in k or 'paddle' in k) else '#3a6ea5'
    allv=np.concatenate([p.reshape(-1,3) for p in parts.values()]); m,Mx=allv.min(0),allv.max(0); cc=(m+Mx)/2; r=(Mx-m).max()/2
    fig=plt.figure(figsize=(5*len(views),5))
    for i,(el,az) in enumerate(views):
        ax=fig.add_subplot(1,len(views),i+1,projection='3d')
        for k,t in parts.items():
            s=t[::max(1,len(t)//3000)]
            ax.add_collection3d(Poly3DCollection(s,facecolor=col(k),edgecolor='none',alpha=0.35 if 'ref' in k else 0.95))
        ax.set_xlim(cc[0]-r,cc[0]+r); ax.set_ylim(cc[1]-r,cc[1]+r); ax.set_zlim(cc[2]-r,cc[2]+r); ax.view_init(el,az); ax.set_axis_off()
    plt.tight_layout(); plt.savefig(fn,dpi=70)
if __name__=='__main__':
    P=json.loads(sys.argv[1]); parts,info=build(P); print(info); render(parts,sys.argv[2])
