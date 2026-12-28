import trimesh,numpy as np,subprocess,re,zipfile,os
S='/home/claude/cad-aa86/stl/'; O='/home/claude/twist-print/'; INI='/home/claude/davpaul/blepo-assets/twist-animatronic/print/artillery_x1_PETG_parts.ini'
def run(tag,items,out=O):
    objs,build,cfg='','',''
    for k,(n,(x,y,r,w,i)) in enumerate(items.items(),1):
        m=trimesh.load(S+n+'.stl'); m.apply_transform(trimesh.transformations.rotation_matrix(np.radians(r),[0,0,1])); b=m.bounds
        m.apply_translation([x-(b[0][0]+b[1][0])/2,y-(b[0][1]+b[1][1])/2,-b[0][2]])
        v=''.join('<vertex x="%.4f" y="%.4f" z="%.4f"/>'%tuple(p) for p in m.vertices); f=''.join('<triangle v1="%d" v2="%d" v3="%d"/>'%tuple(t) for t in m.faces)
        objs+=f'<object id="{k}" type="model" name="{n}"><mesh><vertices>{v}</vertices><triangles>{f}</triangles></mesh></object>'; build+=f'<item objectid="{k}"/>'
        md=lambda a,b:f'<metadata type="object" key="{a}" value="{b}"/>'
        cfg+=f'<object id="{k}" instances_count="1">'+md('name',n)+md('perimeters',w)+md('fill_density',f'{i}%')+md('fill_pattern','rectilinear' if i==100 else 'gyroid')+f'<volume firstid="0" lastid="{len(m.faces)-1}"><metadata type="volume" key="name" value="{n}"/><metadata type="volume" key="volume_type" value="ModelPart"/></volume></object>'
    H='<?xml version="1.0" encoding="UTF-8"?>\n'; p=out+tag+'.3mf'
    with zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>')
        z.writestr('_rels/.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>')
        z.writestr('3D/3dmodel.model',H+'<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:slic3rpe="http://schemas.slic3r.org/3mf/2017/06"><metadata name="slic3rpe:Version3mf">1</metadata><metadata name="Application">PrusaSlicer-2.7.2</metadata><resources>'+objs+'</resources><build>'+build+'</build></model>')
        z.writestr('Metadata/Slic3r_PE_model.config',H+'<config>'+cfg+'</config>')
    r=subprocess.run(['xvfb-run','-a','prusa-slicer','--export-gcode','--dont-arrange','--load',INI,'--output',out+tag+'.gcode',p],capture_output=True,text=True)
    if not os.path.exists(out+tag+'.gcode'): print(r.stdout[-600:],r.stderr[-600:]); return
    g=open(out+tag+'.gcode').read(); one=lambda k:re.search(k,g).group(1)
    xs=[tuple(map(float,q)) for q in re.findall(r'^G1 X([-\d.]+) Y([-\d.]+) E',g,re.M)]
    print(tag,one(r'normal mode\) = (.*)'),one(r'filament used \[g\] = (.*)'),'g; x',min(a for a,_ in xs),max(a for a,_ in xs),'y',min(a for _,a in xs),max(a for _,a in xs),'z',max(float(z) for z in re.findall(r'^G1 Z([\d.]+)',g,re.M)),'supports',g.count(';TYPE:Support material\n'),'solid',g.count(';TYPE:Solid infill'))
