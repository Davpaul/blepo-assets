import re
P='/home/claude/cad-aa86/project/'
import pickle,numpy as np
q=pickle.load(open('/home/claude/body_routesa.pkl','rb'))['nod_front'][0]; k0=int(np.argmax(q[:,2]>526)); q=q[k0:]; q=q[np.linspace(0,len(q)-1,7).astype(int)]
TUBE='  %s\n  tube_groove = cut(along: spline(['+', '.join('[%.2f mm, %.2f mm, %.2f mm]'%tuple(v) for v in q)+']), d: 5.2 mm)\n'
frame='''  // Way in at the back for the slanted pipe, five 4 mm tubes beside it, and the electrical leads on top of it.
  frame pipe_in = place(origin: [0, %s mm, %s mm], z: [0, 0.8660254, -0.5], x: [1, 0, 0])
  sketch way_plan on pipe_in { way = circle(d: 25.6 mm) + rect(43 mm, 20 mm, center: [0, -2 mm], corner: 6 mm) + rect(22 mm, 24 mm, center: [0, -11 mm], corner: 6 mm) }
  pipe_way = cut(way_plan, depth: %s mm)
'''
s=open('/home/claude/projbackup_art/hover_body.part.txt').read()
s=re.sub(r'  pipe_way = cut\(along.*\n',frame%('124','432.5','164')+'',s); open(P+'hover_body.part.txt','w').write(s)
def front(s,names,sh):
    for n,d in sh.items():
        for p in names:
            m=re.search(rf'  sketch {p}{n} on .*\n',s); l=m.group(0)
            ys=[float(v) for v in re.findall(r', (-[\d.]+) mm\]',l)]; y=min(ys)
            s=s.replace(l,l.replace(f', {y:g} mm]',f', {y-d:.1f} mm]'))
    return s
g=open('/home/claude/projbackup_art/gorget.part.txt').read()
g=front(g,'ab',{})
g=re.sub(r'  pipe_way = cut\(along.*\n',(frame%('60','469.45','116'))+TUBE%'// Behind the throat plate, a groove for the front nod tube.',g)
open(P+'gorget.part.txt','w').write(g)
t=open('/home/claude/projbackup_art/throat_plate.part.txt').read()
open(P+'throat_plate.part.txt','w').write(t.replace('  hollow = cut(loft: [q0','''  // A keel down the middle, echoing the head guard's. The front nod tube runs up behind it.
  sketch k0 on xy(518 mm) { o = polygon([[-13 mm, -49 mm], [-3 mm, -54.2 mm], [3 mm, -54.2 mm], [13 mm, -49 mm], [0, -46 mm]]) }
  sketch k1 on xy(540 mm) { o = polygon([[-17 mm, -43 mm], [-6 mm, -51 mm], [6 mm, -51 mm], [17 mm, -43 mm], [0, -41 mm]]) }
  sketch k2 on xy(558 mm) { o = polygon([[-17 mm, -39 mm], [-5.5 mm, -51.6 mm], [5.5 mm, -51.6 mm], [17 mm, -39 mm], [0, -37 mm]]) }
  keel = loft([k0, k1, k2])
  hollow = cut(loft: [q0''',1).replace('  frame lean',TUBE%'// Room for the tube.'+'  frame lean',1))
b=open('/home/claude/projbackup_art/back.part.txt').read()
b=b.replace("  // The pegs' slots, with","""  // A window under the back of the head, hidden by the head guard. The jaw tube loops up through it.
  sketch loop_plan on xy(663 mm) { loop_room = rect(76 mm, 58 mm, center: [0, 27 mm], corner: 10 mm) }
  loop_window = cut(loop_plan, depth: 40 mm)
  // The pegs' slots, with""",1); assert 'loop_window' in b
open(P+'back.part.txt','w').write(b)
n=open('/home/claude/projbackup_art/nape_guard.part.txt').read()
n=n.replace("  frame head_axis","""  // Inside the head the guard is lower at the back, where the jaw tube loops over it.
  sketch loop_plan on xy(670 mm) { loop_room = rect(76 mm, 70 mm, center: [0, 27 mm]) }
  loop_gap = cut(loop_plan, depth: 44 mm)
  frame head_axis""",1); assert 'loop_gap' in n
open(P+'nape_guard.part.txt','w').write(n)
