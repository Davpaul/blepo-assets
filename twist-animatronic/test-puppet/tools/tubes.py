import pickle,numpy as np,re
P='/home/claude/cad-aa86/project/'
body=pickle.load(open('/home/claude/body_routesa.pkl','rb'));free,neck=pickle.load(open('/home/claude/free_routes.pkl','rb'))
K=['nod_front','nod_back','tilt_right','tilt_left','jaw']
def resamp(p,a,b,n):
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];s/=s[-1]
    return np.stack([np.interp(np.linspace(a,b,n),s,p[:,k]) for k in range(3)],1)
pt=lambda q:'['+', '.join('[%.2f mm, %.2f mm, %.2f mm]'%tuple(v) for v in q)+']'
HEAD='''  material "PTFE" (density: 1650 kg/m3)
  color "#46b4dc"
  bought
  designation "%s"
'''
NS,NL=8,8;N=NS+NL
s='partdown 3\npart "Pull tubes, slack loop" {\n'+HEAD%''+'''  // rough: one slice of the five tubes where they pass the lean. The slices share out the lean, to show the tubes flexing.
  param slice: count = 0 in 0..%d "Which slice"
'''%(N-1)
for k in K:
    s+=f'  let {k}_points = [\n'+',\n'.join('    '+pt(resamp(free[k][0],i/N,(i+1)/N,4)) for i in range(N))+'\n  ]\n'
for k in K: s+=f'  {k} = tube(along: spline({k}_points[slice]), d: 4 mm)\n'
s+='''  frame roll = place(origin: [0, 160 mm, 308 mm], z: [0, -1, 0], x: [1, 0, 0])
  frame lean = place(origin: [0, 155.25 mm, 349 mm], z: [-1, 0, 0], x: [0, 1, 0])
}
'''
open(P+'tubes_loop.part.txt','w').write(s)
s='partdown 3\npart "Pull tubes, 4 mm PTFE" {\n'+HEAD%'PTFE tube, 2 mm inside, 4 mm outside, about 3 m'+'  // Five tubes run beside the slanted pipe, through the back of the body, to the sockets under the neck joint.\n'
for k in K: s+=f'  {k} = tube(along: spline({pt(resamp(body[k][0],0,1,12))}), d: 4 mm)\n'
s+='''  frame lean = place(origin: [0, 155.25 mm, 349 mm], z: [-1, 0, 0], x: [0, 1, 0])
}
'''
open(P+'tubes_body.part.txt','w').write(s)
A,Bn,Cn=3,2,8;M=A+Bn+Cn
cuts=np.r_[np.linspace(0,.28,A+1),np.linspace(.28,.42,Bn+1)[1:],np.linspace(.42,1,Cn+1)[1:]]
s='partdown 3\npart "Mouth tube, neck loop" {\n'+HEAD%''+f'''  // rough: one slice of the mouth tube's loop into the head. The slices share out the nod, tilt and turn.
  param slice: count = 0 in 0..{M-1} "Which slice"
  let points = [
'''+',\n'.join('    '+pt(resamp(neck[0],cuts[i],cuts[i+1],4)) for i in range(M))+'''
  ]
  mouth = tube(along: spline(points[slice]), d: 4 mm)
  frame nod = place(origin: [0, -23.605 mm, 604.819 mm], z: [-1, 0, 0], x: [0, 1, 0])
  frame tilt = place(origin: [0, 0, 611.819 mm], z: [0, -1, 0], x: [1, 0, 0])
  frame head_axis = place(origin: [0, -23.605 mm, 0], z: [0, 0, 1], x: [1, 0, 0])
}
'''
open(P+'tubes_neck.part.txt','w').write(s)
Z={'nod_front':(71.45,151.3),'nod_back':(71.45,176.7),'tilt_right':(-91.95,151.3),'tilt_left':(-91.95,176.7),'mouth':(2.45,245.7)}
s='partdown 3\npart "Pull lines" {\n  material "Braided line" (density: 950 kg/m3)\n  color "#ff7f5c"\n  bought\n  designation "Braided fishing line, 0.5 mm, 50 lb, about 5 m"\n  // Drawn thicker than they are. Each comes off its drum and up into its tube.\n'
for k,(x,y) in Z.items(): s+=f'  {k} = tube(along: [[{x} mm, {y} mm, 148.25 mm], [{x} mm, {y} mm, 186 mm]], d: 1.2 mm)\n'
s+='  frame yaw = place(origin: [0, 0, 60 mm], z: [0, 0, 1], x: [1, 0, 0])\n'
for k,(x,y) in Z.items(): s+=f'  frame {k}_mark = place(origin: [{x} mm, {y} mm, {165 if k=="mouth" else 171.5} mm], z: [0, 0, 1], x: [1, 0, 0])\n'
open(P+'pull_lines.part.txt','w').write(s+'}\n')
open(P+'line_mark.part.txt','w').write('''partdown 3
part "Line marker" {
  material "Braided line" (density: 950 kg/m3)
  color "#ff3d2e"
  bought
  designation ""
  // rough: not a real part. A dab of colour on the line, to show it running in and out.
  sketch half on xz { h = path([0, -2.2 mm], arc([0, 2.2 mm], through: [2.2 mm, 0])) }
  bead = revolve(half, axis: y)
  frame middle = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])
}
''')
m=open('/home/claude/saved_art/main.asm.txt').read()
u='''
  // The pull tubes and lines.
  use pull_lines = part("pull_lines.part")
'''+f'''  use tubes_body = part("tubes_body.part")
'''+''.join(f'  use loop_{i} = part("tubes_loop.part", slice: {i})\n' for i in range(N))+''.join(f'  use neck_loop_{i} = part("tubes_neck.part", slice: {i})\n' for i in range(M))+''.join(f'  use {k}_mark = part("line_mark.part")\n' for k in Z)
m=m.replace('\n  joint j_servo',u+'\n  joint j_servo',1)
j='''
  // Where the tubes flex, each slice takes its share of the movement: side lean first, then forward lean.
  joint j_lines = fixed(turning.yaw, pull_lines.yaw, same_way: true)
  joint j_tubes = fixed(pitch_yoke.lean, tubes_body.lean, same_way: true)
'''
for i in range(NS):
    j+=f'  joint flex_side_{i} = revolute(turning.roll, loop_{i}.roll, same_way: true, follows: side_lean, ratio: {(i+.5)/NS:.4f})\n'
for i in range(NL):
    j+=f'  joint flex_lean_{i} = revolute(roll_yoke.lean, loop_{NS+i}.lean, same_way: true, follows: lean, ratio: {(i+.5)/NL:.4f})\n'
for i in range(A): j+=f'  joint neck_flex_{i} = revolute(neck_base.nod, neck_loop_{i}.nod, same_way: true, follows: nod, ratio: {(i+.5)/A:.4f})\n'
for i in range(Bn): j+=f'  joint neck_flex_{A+i} = revolute(neck_cross.tilt, neck_loop_{A+i}.tilt, same_way: true, follows: tilt, ratio: {(i+.5)/Bn:.4f})\n'
for i in range(Cn): j+=f'  joint neck_flex_{A+Bn+i} = revolute(neck_top.head_axis, neck_loop_{A+Bn+i}.head_axis, same_way: true, follows: head_turn, ratio: {(i+.5)/Cn:.4f})\n'
j+='  // 12.7 mm from drum axle to line, so a degree of nod moves the line 0.432 mm.\n'
for k,(jn,r) in dict(nod_front=('nod',.4322),nod_back=('nod',-.4322),tilt_right=('tilt',-.4322),tilt_left=('tilt',.4322),mouth=('mouth',.3325)).items():
    j+=f'  joint {k}_line = prismatic(pull_lines.{k}_mark, {k}_mark.middle, same_way: true, follows: {jn}, ratio: {r} mm/deg)\n'
m=m.rstrip()[:-1].rstrip()+'\n'+j+'}\n'
for a in('nod_drum_turn','tilt_drum_turn'): m=re.sub(rf'(joint {a} = .*ratio: )1\.95',r'\1-1.95',m)
m=re.sub(r'(joint mouth_drum_turn = .*ratio: )1\.5',r'\1-1.5',m)
open(P+'main.asm.txt','w').write(m)
