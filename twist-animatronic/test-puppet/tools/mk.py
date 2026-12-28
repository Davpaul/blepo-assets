W=lambda n,s:open('/home/claude/cad-aa86/project/'+n+'.part.txt','w').write(s)
H=lambda t,c,mat='PETG',by='print(walls: 3, infill: 15)':'partdown 3\npart "%s" {\n  material "%s"\n  color "%s"\n  made by %s\n'%(t,mat,c,by)
R='  // rough: outside form only, to choose the look. Clips, ribs and splits for printing come next.\n'
lean='  frame lean = place(origin: [0, 155.25 mm, 349 mm], z: [-1, 0, 0], x: [0, 1, 0])\n'
hub='  frame hub = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])\n'
P=lambda pts:', '.join('[%g mm, %g mm]'%p for p in pts)
def band(name,title,color,prof,flange,s,way,rmin,z0,z1):
    t=[(-1.7*0+w*0+0,0) for w in ()]
    tip,root,b=6.0,9.42,9.7
    hw=lambda z:0.93+ (abs(z)-7.5)*0.364
    tooth=[(-hw(tip),s*tip),(hw(tip),s*tip),(hw(root),s*root),(hw(root),s*b),(-hw(root),s*b),(-hw(root),s*root)]
    W(name,H(title,color,by='print(walls: 3, infill: 30)')+'''  // It turns on a printed track, and has a crown of teeth inside. The origin is where the motor's shaft meets the middle.
  param teeth: count = 54 in 40..80 "Teeth on the crown"
  sketch side on xz { o = polygon([%s]) + polygon([%s]) }
  ring = revolve(side, axis: y)
  sketch tooth_plan on yz(38.2 mm) { t = polygon([%s]) }
  tooth = extrude(tooth_plan, 4.6 mm)
  crown = spin(tooth, count: teeth, about: z)
  // Slanted flutes on the outside, so the turning shows.
  let sweep_line = formula(is: abs(zigzag(20 * atan2(y, x) / 360 deg + %d * z / 26 mm, 1)))
  flutes = cut(where: [sweep_line() < 0.2, inside < 1 mm, sqrt(x * x + y * y) > %g mm, z > %g mm, z < %g mm], detail: 0.45 mm)
%s}
'''%(P(prof),P(flange),P(tooth),way,rmin,z0,z1,hub))
band('band_upper','Upper band','#ff7f5c',[(67.6,15.2),(66.3,11),(63.4,5.6),(59.8,0.5),(57.4,0.9),(60.8,6),(63.8,11.4),(65.2,15.2)],[(30.7,9.4),(63,9.4),(64,11.5),(30.7,11.5)],1,1,56,2.2,13.6)
band('band_lower','Lower band','#5a4694',[(59.2,-0.4),(54,-6.4),(46.2,-13.4),(43.4,-12.2),(49.6,-6),(55,-0.4)],[(30.7,-11.5),(47,-11.5),(48.6,-9.4),(30.7,-9.4)],-1,-1,43,-12,-1.8)
W('pinion',H('Pinion','#f2f0ea',by='print(walls: 4, infill: 100)')+'''  // One gear between the two crowns drives them opposite ways.
  param teeth: count = 10 in 8..14 "Teeth"
  param shaft_d = 3 mm in 2..5 mm "Motor shaft"
  sketch plan on xy { g = gear(teeth, module: 1.5 mm, backlash: 0.3 mm, turn: 18 deg) - (circle(d: shaft_d + 0.15 mm) - rect(4 mm, 2 mm, center: [0, 2.05 mm])) }
  gear_body = extrude(plan, 6 mm)
  frame axle = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])
}
''')
W('gear_motor',H('Geared motor','#b9bcc4',mat='Geared motor (density: 3000 kg/m3)').replace('made by print(walls: 3, infill: 15)','bought\n  designation "N20 geared motor, 12 x 10 x 26 mm, 3 mm D shaft"')+'''  // rough: a guess at the common N20 size. Measure the real one.
  param wide = 12 mm in 10..20 mm "Width"
  param tall = 10 mm in 8..20 mm "Height"
  param long = 26 mm in 20..45 mm "Length without shaft"
  param shaft = 10 mm in 6..15 mm "Shaft length"
  sketch box_plan on xy { b = rect(wide, tall) }
  gearbox = extrude(box_plan, 9 mm, down: true)
  sketch can_plan on xy { c = circle(d: wide) & rect(wide, tall) }
  can = extrude(can_plan, long, down: true)
  sketch shaft_plan on xy { s = circle(d: 3 mm) - rect(4 mm, 2 mm, center: [0, 2.05 mm]) }
  axle_bar = extrude(shaft_plan, shaft)
  frame axle = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])
}
''')
W('spindle',H('Track and motor mount','#f2f0ea',by='print(walls: 4, infill: 40)')+'''  // The fixed core that both bands run on. Three M3 screws from below hold it, the ball and the bands to the body.
  sketch side on xz { o = polygon([%s]) }
  core = revolve(side, axis: y)
  // The motor drops in from above, shaft to the front.
  sketch pocket_plan on xy(12 mm) { p = rect(12.4 mm, 26.6 mm, center: [0, -20 mm]) + rect(7 mm, 12 mm, center: [0, -32 mm]) + rect(6 mm, 12 mm, center: [0, -2 mm]) }
  pocket = cut(pocket_plan, depth: 17.2 mm)
  // Cables for the ball run down here.
  sketch cable_plan on xy(12 mm) { c = circle(d: 10 mm, center: [0, 8 mm]) }
  cable_way = cut(cable_plan)
  sketch screws_plan on xy(12 mm) { s = circle(d: 3.4 mm, center: [0, 25 mm]) + circle(d: 3.4 mm, center: [21.65 mm, -12.5 mm]) + circle(d: 3.4 mm, center: [-21.65 mm, -12.5 mm]) }
  screw_ways = cut(screws_plan)
  frame hub = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])
  frame motor_seat = place(origin: [0, -33.2 mm, 0], z: [0, -1, 0], x: [1, 0, 0])
  frame pinion_seat = place(origin: [0, -37.5 mm, 0], z: [0, -1, 0], x: [1, 0, 0])
}
'''%P([(0,12),(30.2,12),(30.2,9.3),(34,9.3),(34,-9.2),(30.2,-9.2),(30.2,-11.6),(0,-11.6)]))
W('ball_cap',H('Ball holder','#5a4694',by='print(walls: 3, infill: 30)')+R+'''  sketch side on xz { o = path([0, -11.7 mm], line([42 mm, -11.7 mm]), line([42 mm, -12.6 mm]), spline([[37 mm, -16 mm], [30 mm, -18.6 mm], [25 mm, -19.4 mm]]), line([0, -19.4 mm]), line([0, -11.7 mm])) }
  plate = revolve(side, axis: y)
  sketch ways_plan on xy(0) { c = circle(d: 10 mm, center: [0, 8 mm]) + circle(d: 3.4 mm, center: [0, 25 mm]) + circle(d: 3.4 mm, center: [21.65 mm, -12.5 mm]) + circle(d: 3.4 mm, center: [-21.65 mm, -12.5 mm]) }
  ways = cut(ways_plan)
'''+hub+'}\n')
W('glow_ball',H('Glow ball','#7fe9ff')+R+'''  // Clear or white, with the light inside.
  sketch side on xz { o = path([0, -52 mm], arc([25.5 mm, -26.5 mm], center: [0, -26.5 mm], way: ccw), arc([24.52 mm, -19.5 mm], through: [25.255 mm, -22.97 mm]), line([0, -19.5 mm]), line([0, -52 mm])) }
  ball_form = revolve(side, axis: y)
  sketch in_side on xz { o = path([0, -50.4 mm], arc([23.9 mm, -26.5 mm], center: [0, -26.5 mm], way: ccw), line([23.2 mm, -18 mm]), line([0, -18 mm]), line([0, -50.4 mm])) }
  room = cut(in_side, axis: y)
'''+hub+'}\n')
G=lambda x,yf,yb,cf,cb,g=0:'polygon([[%g mm, %g mm], [%g mm, %g mm], [%g mm, %g mm], [%g mm, %g mm]], corner: [%g mm, %g mm, %g mm, %g mm])'%(-x+g,yb-g,-x+g,yf+g,x-g,yf+g,x-g,yb-g,cb-g,cf-g,cf-g,cb-g)
lv=[(503,50.6,-60.6,40.6,50,50),(512,43.6,-54.4,32,41,38),(524,38.8,-50.8,25.8,33,20),(540,36.6,-46,22.6,28.5,9.5),(566,36,-42,22,28,9),(592,37,-42,26,28,14)]
def loft(tag,g):
    o='';
    for i,(z,x,yf,yb,cf,cb) in enumerate(lv): o+='  sketch %s%d on xy(%g mm) { o = %s }\n'%(tag,i,z+(-1 if g and i==0 else 1 if g and i==len(lv)-1 else 0),G(x,yf,yb,cf,cb,g))
    return o
W('gorget',H('Neck guard','#43357a')+R+'''  // The lower armour plate. It stands on the body, low at the throat and high at the back.
'''+loft('a',0)+'  form = loft([a0, a1, a2, a3, a4, a5])\n'+loft('b',1.6)+'''  hollow = cut(loft: [b0, b1, b2, b3, b4, b5])
  // The rim sweeps up from the throat to the nape.
  sketch rim_side on yz { air = path([-70 mm, 620 mm], line([-70 mm, 556 mm]), line([-50 mm, 558 mm]), spline([[-30 mm, 564 mm], [-8 mm, 568 mm], [10 mm, 576 mm], [30 mm, 591 mm]]), line([30 mm, 620 mm]), line([-70 mm, 620 mm])) }
  rim_sweep = cut(rim_side, both: true)
  pipe_way = cut(along: [[0, 60 mm, 469.5 mm], [0, -40 mm, 527.2 mm]], d: 25.6 mm)
'''+lean+'}\n')
W('throat_plate',H('Throat plate','#c9b8f2')+R+'''  // The middle armour plate: a chevron over the front of the neck guard.
'''+loft('p',-1.9)+'  form = loft([p0, p1, p2, p3, p4, p5])\n'+loft('q',-0.3)+'''  hollow = cut(loft: [q0, q1, q2, q3, q4, q5])
  chevron = cut(where: [z < 511 mm + 0.8 * abs(x) + 0.75 * max(y + 45 mm, 0 mm)], detail: 0.5 mm)
  rim = cut(above: xy(557 mm))
'''+lean+'}\n')
s=open('/home/claude/cad-aa86/t/old/scarf.part.txt').read()
i=s.index('  param wall'); j=s.index('  // Squarer at the front'); k=s.index('  hollow =')
W('nape_guard',H('Head guard','#5a4694')+R+'''  param wall = 1.6 mm in 1..3 mm "Shell wall"
  // The upper armour plate. It hangs from the head and slides over the neck guard as the head moves, with a keel at the throat.
  sketch block_plan on xy(566 mm) { block = rect(230 mm, 230 mm, center: [0, 0]) }
  block = extrude(block_plan, 100 mm)
  // why: these slopes follow the space that the neck sweeps as the head nods, tilts and turns
  let side_r = formula(is: max(50 mm, 75.5 mm + 0.8 * max(604 mm - z, 0 mm) - 0.6 * max(z - 604 mm, 0 mm)))
  let rear_r = formula(is: side_r() + 2 mm)
  let keel = formula(is: max(1 - abs(x) / 42 mm, 0) * min(max((592 mm - z) / 22 mm, 0), 1) * 6 mm)
  let front_r = formula(is: 53 mm + 0.82 * max(593 mm - z, 0 mm) + keel())
'''+s[j:k]+'''  // The hem is a chevron: low at the throat, rising along the cheeks to the nape.
  let hem = formula(is: min(594 mm, 568 mm + max(0.24 * abs(x), 0.3 * (y + 82 mm))))
  hollow = cut(where: [max(abs(out() + wall / 2) - wall / 2, hem() - z) > 0 mm], detail: 0.6 mm)
  sketch chin_side on yz { chin = path([-46 mm, 670 mm], line([-46 mm, 612 mm]), spline([[-49 mm, 601 mm], [-58 mm, 594 mm]]), line([-120 mm, 594 mm]), line([-120 mm, 670 mm]), line([-46 mm, 670 mm])) }
  chin_room = cut(chin_side, both: true)
  frame head_axis = place(origin: [0, -23.605 mm, 0], z: [0, 0, 1], x: [1, 0, 0])
}
''')
