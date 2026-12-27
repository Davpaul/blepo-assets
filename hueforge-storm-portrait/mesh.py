import numpy as np,zipfile,cv2,struct
F0,LH,BL=.16,.08,11
z=lambda lev:np.round(F0+(BL-1+lev.astype(np.float64))*LH,3)
def grid(Z,dx):
    ny,nx=Z.shape;Y,X=np.mgrid[0:ny,0:nx]
    top=np.c_[X.ravel()*dx,(ny-1-Y.ravel())*dx,Z.ravel()];bot=top.copy();bot[:,2]=0;n=nx*ny
    i=(Y[:-1,:-1]*nx+X[:-1,:-1]).ravel();a,b,c,d=i,i+1,i+nx,i+nx+1
    T=np.r_[np.c_[a,c,b],np.c_[b,c,d]]
    ring=np.r_[np.arange(nx-1),np.arange(ny-1)*nx+nx-1,(ny*nx-1)-np.arange(nx-1),((ny-1)-np.arange(ny-1))*nx]
    nxt=np.roll(ring,-1);m=len(ring)
    # floor: border ring + centre point
    V=np.r_[top,bot[ring],[[ (nx-1)*dx/2,(ny-1)*dx/2,0]]]
    br=n+np.arange(m);bn=np.roll(br,-1);cen=np.full(m,n+m)
    S=np.r_[np.c_[ring,nxt,br],np.c_[nxt,bn,br],np.c_[bn,cen,br]]
    return V,np.r_[T,S]
def check(V,T):
    e=np.sort(np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]],1);k=e[:,0].astype(np.int64)*len(V)+e[:,1]
    print('watertight',(np.unique(k,return_counts=True)[1]==2).all());p=V[T]
    print('volume cm3',(np.einsum('ij,ij->i',p[:,0],np.cross(p[:,1],p[:,2])).sum()/6000).round(2))
def w3mf(fn,V,T):
    head='<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><object id="1" type="model"><mesh><vertices>'
    vs=''.join('<vertex x="%.2f" y="%.2f" z="%.2f"/>'%tuple(v) for v in V);ts=''.join('<triangle v1="%d" v2="%d" v3="%d"/>'%tuple(t) for t in T.tolist())
    with zipfile.ZipFile(fn,'w',zipfile.ZIP_DEFLATED) as q:
        q.writestr('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>')
        q.writestr('_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>')
        q.writestr('3D/3dmodel.model',head+vs+'</vertices><triangles>'+ts+'</triangles></mesh></object></resources><build><item objectid="1"/></build></model>')
lev=np.load('lev_crop.npy');ys=np.minimum(np.arange(751)*2,1499);xs=np.minimum(np.arange(1001)*2,1999)
V,T=grid(z(lev[np.ix_(ys,xs)]),.2);check(V,T);print(V.max(0));w3mf('storm-portrait-200x150.3mf',V,T)
x=np.minimum(np.arange(851)*.2//10,16)[None].repeat(76,0)
V,T=grid(z(x),.2);check(V,T);w3mf('colour-test-strip.3mf',V,T)
