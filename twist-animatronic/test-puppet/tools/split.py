import sys; sys.path.insert(0,'/home/claude/davpaul/blepo-assets/twist-animatronic/cad')
import cadquery as cq, assembly as A, trimesh, base64, re
from cadquery import Location as L, Vector as V
FL=L(V(0,0,0),V(0,0,1),180)
P='/home/claude/cad-aa86/project/'
sep={'pole_cap','lean_bracket_L','lean_roll_yoke','lean_pitch_yoke','carriage','pipe_pole','pipe_entry','counterweight','deck_fixed','turn_beam'}
g={}
for n,s,c,l in A.build(25.0):
    if n in sep: continue
    k=None; side=n[-1]; S={'r':'right','l':'left'}.get(side)
    sv=n.startswith('servo')
    if n=='twist_pulley_servo': k='rig_twist_pulley'
    elif n.startswith('drum_'): k='rig_drum_'+{'nod':'nod','tilt':'tilt','jaw':'mouth'}[n[5:]]
    elif n.startswith('arm_pinion'): k=f'rig_{S}_pinion'
    elif l=='base':
        arm=re.match(r'(post_foot|pipe_post|post_top|arm_base|servo_pan)_[rl]$',n)
        k=None if not arm and False else ('rig_arms_servos' if arm and sv else 'rig_arms' if arm else 'rig_base_servos' if sv else 'rig_base')
    elif l=='turn': k='rig_turn_servos' if sv else 'rig_turn'
    elif l[:4] in('pan_','tilt','ext_'): k=f'rig_{S}_'+{'pan_':'swing','tilt':'reach','ext_':'rack'}[l[:4]]+('_servo' if sv else '')
    if not k: continue
    v,t=s.moved(FL).tessellate(0.15,0.5)
    g.setdefault(k,[]).append(trimesh.Trimesh([p.toTuple() for p in v],t)); print(k,n) if len(sys.argv)>1 else 0
for k,ms in g.items():
    m=trimesh.boolean.union(ms,engine='manifold') if len(ms)>1 else ms[0]
    b=m.export(file_type='stl'); open(P+k+'.stl.txt','w').write(base64.b64encode(b).decode()); print(k,len(ms),len(m.faces),m.is_watertight,m.bounds.round(1).tolist())
