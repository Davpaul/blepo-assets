import json,base64,numpy as np,trimesh,itertools,sys,time
from trimesh.collision import CollisionManager
d=json.load(open('/home/claude/cad-aa86/t/built.json'))
def dec(s,t): return np.frombuffer(base64.b64decode(s),t)
B={}
for b in d['bodies']:
    n=b['id'].split('#')[1]; s=d['shapes'][b['shape']]
    v=dec(s['positions'],np.float32).reshape(-1,3); f=dec(s['indices'],np.uint32).reshape(-1,3)
    m=trimesh.Trimesh(v,f,process=True); M=np.array(b['matrix'],float).reshape(4,4)
    if abs(M[3,:3]).sum()>0: M=M.T
    m.apply_transform(M); B[n]=m
link=dict(base='rig_base base_servo plate arms arm_servos hand_left hand_right',turn='beam turning pull_servos pole pole_cap lean_bracket',roll='roll_yoke lean_servo side_brace',
 body='pitch_yoke forward_brace carriage entry_pipe neck_base hover_body gorget throat_plate band_upper band_lower ball_cap glow_ball cup lid',nod='neck_cross',tilt='neck_top',head='head_frame head_servo head_guard face back eyes[0] eyes[1]',jaw='jaw_frame jaw')
new={'side_brace','forward_brace','hover_body','gorget','throat_plate','band_upper','band_lower','ball_cap','glow_ball','head_guard','cup','lid','face','back','jaw'}
ax={j['name']:j for j in d['joints']}
def R(j,a):
    p,k=ax[j]['axis']; return trimesh.transformations.rotation_matrix(np.radians(a),k,p)
def poses(q):
    T={'base':np.eye(4)};T['turn']=R('twist',q[0]);T['roll']=T['turn']@R('side_lean',q[1]);T['body']=T['roll']@R('lean',q[2]);T['nod']=T['body']@R('nod',q[3]);T['tilt']=T['nod']@R('tilt',q[4]);T['head']=T['tilt']@R('head_turn',q[5]);T['jaw']=T['head']@R('mouth',q[6]);return T
cms={}
for l,ns in link.items():
    cm=CollisionManager()
    for n in ns.split():
        m=B[n]
        if len(m.faces)>30000:
            import fast_simplification as fs
            v,f=fs.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_count=30000); m=trimesh.Trimesh(v,f)
        cm.add_object(n,m)
    cms[l]=(cm,ns.split())
L=list(link); from collections import Counter
C=Counter();ex={}
def test(q):
    T=poses(q)
    for l,(cm,ns) in cms.items():
        for n in ns: cm.set_transform(n,T[l])
    hit=False
    for a,b in itertools.combinations(L,2):
        r,names=cms[a][0].in_collision_other(cms[b][0],return_names=True)
        for x,y in names:
            if x in new or y in new:
                k=(x,y);C[k]+=1;ex.setdefault(k,[]).append(q);hit=True
    return hit
if __name__=='__main__':
    print('rest',test((0,)*7),dict(C));C.clear();ex.clear()
    lim=[(-48,48),(-22,22),(-22,22),(-28,28),(-25,25),(-80,80),(0,40)]
    # each joint alone, then random corners
    for i,(a,b) in enumerate(lim):
        for v in np.linspace(a,b,9):
            q=[0]*7;q[i]=v
            if test(tuple(q)): print('single',ax and list(ax)[i],v,dict(C));C.clear()
    ex.clear();C.clear();t=time.time();rng=np.random.default_rng(1);N=0;h=0
    while time.time()-t<float(sys.argv[1]):
        q=tuple(float(rng.choice([a,b,(a+b)/2,rng.uniform(a,b)])) for a,b in lim);N+=1;h+=test(q)
    print(N,'poses',h,'hit')
    for k,v in C.most_common(): 
        Q=np.array(ex[k]);print(k,v,'min|q|',np.abs(Q).min(0).round(),'ex',np.round(Q[np.argmin(np.abs(Q/np.array([48,22,22,28,25,80,40])).sum(1))],0))
