import json,re
P='/home/claude/cad-aa86/project/'
asm=open(P+'main.asm.txt').read()
parts=re.findall(r'^  use (\w+) =',asm,re.M)
J={'twist':(-48,48,'Twist body',120),'side_lean':(-18,18,'Lean sideways',60),'lean':(-18,18,'Lean back',60),
 'head_turn':(-80,80,'Turn head',240),'tilt':(-25,25,'Tilt head',180),'nod':(-28,28,'Nod',180),'mouth':(0,40,'Mouth',600),
 'right_arm_swing':(-80,80,'Right arm out',180),'right_arm_reach':(-48,48,'Right arm forward',180),'right_arm_extend':(-40,90,'Right arm up',150),
 'left_arm_swing':(-80,80,'Left arm out',180),'left_arm_reach':(-48,48,'Left arm forward',180),'left_arm_extend':(-40,90,'Left arm up',150)}
ext=lambda j:j.endswith('extend')
u=lambda j,v:0 if v==0 else f"{v} {'mm' if ext(j) else 'deg'}"
most=lambda j:'80 N' if ext(j) else '6 N·m'
def hold(): return [{"t":0,"for":"0.1 s","drive":j,"to":0,"most":most(j),"hold":"999 s"} for j in J]
def drv(t,d,j,v,b=None):
    s={"t":f"{t} s","for":f"{d} s","drive":j,"to":u(j,v),"most":most(j),"hold":"999 s"}
    if b:s["button"]=b
    return s
def sliders(js,title,cam,extra=(),steps=(),props=None):
    sl=[];out=[]
    for j,(a,b,n,sp) in J.items():
        if j in js:
            i='set_'+j; sl.append({"name":n,"id":i,"range":[u(j,a),u(j,b)],"value":u(j,0),"step":"1 mm" if ext(j) else "1 deg","shownAs":"length (mm)" if ext(j) else "angle (deg)"})
            out.append({"motor":j,"to":i,"speed":f"{sp} {'mm/s' if ext(j) else 'deg/s'}","most":most(j)})
        else: out.append({"motor":j,"to":0,"speed":"60 mm/s" if ext(j) else "60 deg/s","most":most(j)})
    for e in extra: sl.append(e[0]);out.append(e[1])
    if not extra: out.append({"motor":"bands","speed":0,"most":"1 N·m"})
    return {"title":title,"duration":"4 s","expect":["design stays upright"],"inputs":[],"camera":cam,"sliders":sl,"electronics":{"outputs":out},"steps":list(steps),**(props or {})}
band=({"name":"Spin bands","id":"band_speed","range":["-20 rpm","20 rpm"],"value":"8 rpm","step":"1 rpm","shownAs":"spin (rpm)"},{"motor":"bands","speed":"band_speed","most":"1 N·m"})
s=hold()
s+=[{"t":0,"for":"0.1 s","drive":"bands","to":0,"most":"1 N·m"}]
# each movement in turn, then all together
D=[(.4,.7,'twist',30,'Run every movement'),(1.2,1.1,'twist',-30),(2.4,.6,'right_arm_swing',25),(2.4,.6,'left_arm_swing',25),(2.4,.7,'twist',0),
 (3.0,.6,'side_lean',14),(3.8,1,'side_lean',-14),(4.9,.6,'side_lean',0),(5.4,.6,'right_arm_swing',0),(5.4,.6,'left_arm_swing',0),
 (5.4,.6,'lean',14),(6.2,1,'lean',-14),(7.3,.6,'lean',0),
 (7.9,.6,'head_turn',60),(8.7,.9,'head_turn',-60),(9.7,.6,'head_turn',0),
 (10.2,.4,'tilt',22),(10.8,.7,'tilt',-22),(11.6,.4,'tilt',0),
 (12.0,.5,'nod',-26),(12.7,.7,'nod',20),(13.5,.4,'nod',0),
 (13.9,.25,'mouth',38),(14.25,.25,'mouth',0),(14.6,.25,'mouth',38),(14.95,.25,'mouth',0),
 (15.4,.7,'right_arm_swing',45),(15.4,.7,'left_arm_swing',45),(16.3,.7,'right_arm_swing',0),(16.3,.7,'left_arm_swing',0),
 (17.1,.6,'right_arm_reach',35),(17.1,.6,'left_arm_reach',-35),(17.9,.9,'right_arm_reach',-35),(17.9,.9,'left_arm_reach',35),(19,.6,'right_arm_reach',0),(19,.6,'left_arm_reach',0),
 (19.7,.7,'right_arm_extend',80),(19.7,.7,'left_arm_extend',-38),(20.6,1,'right_arm_extend',-38),(20.6,1,'left_arm_extend',80),(21.8,.6,'right_arm_extend',0),(21.8,.6,'left_arm_extend',0)]
s+=[drv(*d) for d in D]
s+=[drv(*d) for d in [(23,.7,'right_arm_swing',30,'Wave hello'),(23,.7,'right_arm_extend',60),(23,.5,'head_turn',-15),(23,.5,'tilt',10),
 (23.8,.3,'right_arm_swing',50),(24.15,.3,'right_arm_swing',22),(24.5,.3,'right_arm_swing',50),(24.85,.3,'right_arm_swing',22),(25.2,.3,'right_arm_swing',50),
 (23.8,.2,'mouth',30),(24.05,.2,'mouth',5),(24.3,.2,'mouth',34),(24.6,.2,'mouth',0),(24,.6,'nod',-10),(24.8,.5,'nod',0),
 (26,.7,'right_arm_swing',0),(26,.7,'right_arm_extend',0),(26,.5,'head_turn',0),(26,.5,'tilt',0)]]
dem={"title":"Everything moves","duration":"27 s","expect":[f"joint of {j} under 3 {'mm' if ext(j) else 'deg'}" for j in('twist','lean','nod','right_arm_swing','left_arm_extend')],"inputs":[],"steps":s,
 "electronics":{"outputs":[{"motor":"bands","speed":"8 rpm","most":"1 N·m"}]}}
s[:]=[x for x in s if x['drive']!='bands']
wide={"from":["-28 deg","8 deg"],"at":[0,0,"440 mm"],"span":"1420 mm"}
head={"from":["-28 deg","6 deg"],"at":[0,0,"610 mm"],"span":"800 mm"}
L=lambda a,b,c='#ff7f5c':{"path":[a,b],"color":c,"d":"1.2 mm","stiffness":"0.0005 N/mm"}
mm=lambda *v:[f"{x} mm" for x in v]
arms=sliders([],'Work his arms',wide)
arms['sliders']=[{"name":"Arm out","id":"arm_out","range":["-80 deg","80 deg"],"value":0,"step":"1 deg","shownAs":"angle (deg)"},
 {"name":"Arm forward","id":"arm_fwd","range":["-48 deg","48 deg"],"value":0,"step":"1 deg","shownAs":"angle (deg)"},
 {"name":"Hand up","id":"arm_up","range":["-40 mm","90 mm"],"value":0,"step":"1 mm","shownAs":"length (mm)"},
 {"name":"1 right, 2 both, 3 left","id":"which","range":[1,3],"value":2,"step":1,"unit":""}]
for o in arms['electronics']['outputs']:
    m=re.match(r'(right|left)_arm_(\w+)',o.get('motor',''))
    if m:
        o['to']={'swing':'arm_out','reach':'arm_fwd','extend':'arm_up'}[m[2]]+(' * (which < 2.5)' if m[1]=='right' else ' * (which > 1.5)'); o['speed']='120 mm/s' if m[2]=='extend' else '150 deg/s'
ropes=[L(["neck_base",*mm(x,y,580.8)],["neck_top",*mm(x,y,608)]) for x,y in((0,-49.6),(0,2.4),(-26,-23.6),(26,-23.6))]+[L(["head_frame",*mm(-18.2,.4,654.8)],["jaw_frame",*mm(-18,-45.6,652.8)])]
see=[{"t":0,"for":"0.1 s","change":p,"opacity":o} for p,o in(('neck_sock',.12),('gorget',.2),('throat_plate',.2),('head_guard',.2),('hover_body',.2),('back',.2),('face',.35))]
lines=sliders(['nod','tilt','mouth','side_lean'],'See the lines',{"from":["118 deg","9 deg"],"at":[0,"60 mm","450 mm"],"span":"1330 mm"},steps=see,props={"ropes":ropes})
tab={"title":"Try it","show":"world","format":"4.160","physics":8,"result":"simulated","place":"workbench",
 "design":{"fixed":True,"flexible":parts},"joints":{**{j:{"sound":"motor"} for j in J},"bands":{"sound":"plain"}},"camera":wide,
 "scenes":[dem,sliders(['head_turn','tilt','nod','mouth'],'Work his head',head),
  sliders(['twist','side_lean','lean'],'Work his body',{**wide},[band]),
  lines,
  arms]}
if __name__=='__main__': json.dump(tab,open(P+'try_it.tab.txt','w'),indent=1,ensure_ascii=False)
