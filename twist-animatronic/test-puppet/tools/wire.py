import re
P='/home/claude/cad-aa86/project/'
def part(f,title,mat,col,stl,frames,desc):
    open(P+f+'.part.txt','w').write(f'''partdown 3
part "{title}" {{
  material "{mat}"
  color "{col}"
  bought
  designation "Already printed or bought"
  // {desc}
  body = import("{stl}.stl")
'''+''.join(f'  frame {n} = place(origin: [{o[0]:g} mm, {o[1]:g} mm, {o[2]:g} mm], z: {z}, x: {x})\n' for n,o,z,x in frames)+'}\n')
G='#d5d8de';D='#3a3d45'
yaw=('yaw',(0,0,60),'[0, 0, 1]','[1, 0, 0]')
fr={}
for S,xs,s in(('right',(-192.95,-210.95,-196.95,-149.4),1),('left',(107.05,89.05,103.05,150.6),-1)):
    # swing: positive is outward on both sides
    fr[S]=dict(swing=(S+'_swing' ,(xs[0],0,300.4),'[0, -1, 0]' if s>0 else '[0, 1, 0]','[1, 0, 0]'),
     reach=('reach',(xs[1],-32.75,300.4),'[1, 0, 0]','[0, 1, 0]'),
     slide=('slide',(xs[2],-135.75,300.4),'[0, 0, 1]','[1, 0, 0]'),
     gear=('gear',(xs[2],-135.75,300.4),'[0, -1, 0]','[1, 0, 0]'),
     tip=('rod_tip',(xs[3],-143.95,562.5),'[0, 0, 1]','[1, 0, 0]' if S=='right' else '[-1, 0, 0]'))
    f=fr[S]; n=lambda k,nm:(nm,)+f[k][1:]
    T=S.capitalize()
    part(f'rig_{S}_swing',f'{T} arm swing bracket','PETG',G,f'rig_{S}_swing',[n('swing','swing'),f['reach']],'Turns on the swing servo at the top of the post.')
    part(f'rig_{S}_swing_servo',f'{T} arm reach servo','ABS',D,f'rig_{S}_swing_servo',[n('swing','swing')],'Rides on the swing bracket.')
    part(f'rig_{S}_reach',f'{T} arm slide stage','PETG',G,f'rig_{S}_reach',[f['reach'],f['slide'],f['gear']],'Tips the rod forward and back.')
    part(f'rig_{S}_reach_servo',f'{T} arm extend servo','ABS',D,f'rig_{S}_reach_servo',[f['reach']],'Turns the pinion.')
    part(f'rig_{S}_pinion',f'{T} arm pinion','PETG',G,f'rig_{S}_pinion',[f['gear']],'44 teeth, module 1.5, driving the rack.')
    part(f'rig_{S}_rack',f'{T} arm rack and rod','PETG',G,f'rig_{S}_rack',[f['slide'],f['tip']],'Slides up and down and carries the hand.')
part('rig_arms','Arm posts','PETG',G,'rig_arms',[yaw]+[fr[S]['swing'] for S in fr],'The fixed posts and servo bases of both arms.')
part('rig_arms_servos','Arm swing servos','ABS',D,'rig_arms_servos',[yaw],'Fixed in the servo bases.')
pul=('pulley_axis',(-96.995,-56,100.5),'[0, 0, 1]','[1, 0, 0]')
part('rig_twist_pulley','Twist servo pulley','PETG',G,'rig_twist_pulley',[pul],'40 teeth. The belt from it turns the 72 teeth on the turntable.')
s=open(P+'rig_base.part.txt').read(); 
def addf(f,fs):
    t=open(P+f).read().rstrip()[:-1]
    for n,o,z,x in fs:
        l=f'  frame {n} = place(origin: [{o[0]:g} mm, {o[1]:g} mm, {o[2]:g} mm], z: {z}, x: {x})\n'
        if f'frame {n} ' not in t: t+=l
    open(P+f,'w').write(t+'}\n')
addf('rig_base.part.txt',[pul])
dr={'nod':((66.45,164,148.25),'[1, 0, 0]','[0, 1, 0]'),'tilt':((-86.95,164,148.25),'[-1, 0, 0]','[0, 1, 0]'),'mouth':((-10.25,240.7,148.25),'[0, 1, 0]','[1, 0, 0]')}
for k,v in dr.items(): part('rig_drum_'+k,k.capitalize()+' line drum','PETG',G,'rig_drum_'+k,[('axle',)+v],'Winds the line that pulls the '+k+'.')
addf('rig_turn.part.txt',[(k+'_drum',)+v for k,v in dr.items()])
# assembly
m=open(P+'main.asm.txt').read()
use=''
for S in('right','left'):
    for k in('swing','swing_servo','reach','reach_servo','pinion','rack'): use+=f'  use {S}_{k} = part("rig_{S}_{k}.part")\n'
use+='  use twist_pulley = part("rig_twist_pulley.part")\n'+''.join(f'  use {k}_drum = part("rig_drum_{k}.part")\n' for k in dr)
m=m.replace('  use beam =',use+'  use beam =',1)
j='\n  // The arms. Swing goes outward, reach goes forward, and extend pushes the hand up its rod.\n'
for S in('right','left'):
    j+=f'''  joint {S}_arm_swing = revolute(arms.{S}_swing, {S}_swing.swing, same_way: true, limit: -80..80 deg, at: 0 deg)
  joint j_{S}_swing_servo = fixed({S}_swing.swing, {S}_swing_servo.swing, same_way: true)
  joint {S}_arm_reach = revolute({S}_swing.reach, {S}_reach.reach, same_way: true, limit: -48..48 deg, at: 0 deg)
  joint j_{S}_reach_servo = fixed({S}_reach.reach, {S}_reach_servo.reach, same_way: true)
  joint {S}_arm_extend = prismatic({S}_reach.slide, {S}_rack.slide, same_way: true, limit: -40..90 mm, at: 0 mm)
  // 44 teeth of module 1.5 roll 207.345 mm of rack a turn.
  joint {S}_pinion_turn = revolute({S}_reach.gear, {S}_pinion.gear, same_way: true, follows: {S}_arm_extend, ratio: 1.73623 deg/mm)
  joint j_hand_{S[0]} = fixed({S}_rack.rod_tip, hand_{S}.rod_tip, same_way: true)
'''
j+='''
  // Servo parts that turn with the joint they drive.
  joint twist_pulley_turn = revolute(rig_base.pulley_axis, twist_pulley.pulley_axis, same_way: true, follows: twist, ratio: 1.8)
  joint nod_drum_turn = revolute(turning.nod_drum, nod_drum.axle, same_way: true, follows: nod, ratio: 1.95)
  joint tilt_drum_turn = revolute(turning.tilt_drum, tilt_drum.axle, same_way: true, follows: tilt, ratio: 1.95)
  joint mouth_drum_turn = revolute(turning.mouth_drum, mouth_drum.axle, same_way: true, follows: mouth, ratio: 1.5)
}
'''
i=m.index('  frame rod_tip_right'); m=m[:i].rstrip()+'\n'+j
# hands: the puppet's right hand is at -x and is the mirrored-in-place one that was joined there
m=re.sub(r'(joint (?:side_lean|lean) = .*?limit: )-22\.\.22',r'\1-18..18',m)
open(P+'main.asm.txt','w').write(m)
