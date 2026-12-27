import cv2,numpy as np,sys
src=cv2.imread('source.jpg')   # the original artwork, not in this repo
F0,LH=.16,.08
# name, sRGB hex, transmission distance guess, layers
FIL=[('black','141416',.4,11),('blue','1F56B0',3.,5),('ice','9BE3E6',4.,4),('white','F0EFE9',5.,4),('gold','C9983A',2.5,3)]
hx=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)])/255.
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,1)**(1/2.4)-.055)
def stack():
    c=lin(hx(FIL[0][1]));cols=[c]
    for n,h,td,k in FIL[1:]:
        for _ in range(k):
            a=1-10**(-LH/(td/10));c=c*(1-a)+lin(hx(h))*a;cols.append(c)
    return (srgb(np.array(cols))*255).round().astype(np.uint8)      # level 0 = bare black
COL=stack()
def build(crop,wmm):
    x0,y0,w=crop;h=int(w*.75);im=src[y0:y0+h,x0:x0+w]
    W=int(wmm*10);H=int(W*.75)
    im=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC if W>w else cv2.INTER_AREA)
    im=cv2.bilateralFilter(im,9,28,6);im=cv2.GaussianBlur(im,(0,0),1.4)
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);L,b=lab[...,0],lab[...,2]-128
    s=W/w;yy,xx=np.mgrid[0:H,0:W];ex=lambda X,Y,rx,ry:((xx-(X-x0)*s)/(rx*s))**2+((yy-(Y-y0)*s)/(ry*s))**2
    Ls=cv2.addWeighted(L,1.3,cv2.GaussianBlur(L,(0,0),12),-.3,0)
    t=np.interp(Ls,[34,58,92,120,150,185,212,238],[0,.8,3.2,5,7,9.5,11.5,13])
    f=np.clip((1.25-ex(826,432,112,148))/.35,0,1)                    # face gets its own contrast
    tf=np.interp(cv2.addWeighted(L,1.7,cv2.GaussianBlur(L,(0,0),14),-.7,0),[28,55,85,110,135,165,200],[0,1.2,3.5,6,8.3,9.6,11])
    iris=cv2.GaussianBlur(((b>4)&(f>.5)&(yy<(440-y0)*s)&(yy>(375-y0)*s)).astype(np.float32),(0,0),1.5);tf=np.where(iris>.45,np.where(L>150,5,1),tf)
    t=t*(1-f)+tf*f
    lev=cv2.medianBlur(np.round(t).astype(np.uint8),5)
    g=(b>17)&(L>118)&(f<.5)
    g=cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    g=(cv2.GaussianBlur(g*255,(0,0),1.8)>105).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(g);ok=st[:,4]>=60;ok[0]=False;g=ok[l]
    lev[g]=16
    out=np.zeros_like(lev)
    for k in range(1,17):
        m=(lev>=k).astype(np.uint8)
        for inv in(0,1):
            q=1-m if inv else m
            n,l,st,_=cv2.connectedComponentsWithStats(q,connectivity=4);bad=st[:,4]<30;bad[0]=False;m[bad[l]]=1 if inv else 0
        out+=m
    lev=out
    print(crop,wmm,'share',{n:round(float(m.mean())*100,1) for n,m in dict(black=lev==0,blue=(lev>0)&(lev<6),ice=(lev>5)&(lev<10),white=(lev>9)&(lev<14),gold=lev>13).items()})
    return lev
if __name__=='__main__':
    print(COL.tolist())
    for n,c,w in (('full',(0,0,2336),280),('crop',(330,150,1560),200)):
        lev=build(c,w);np.save(f'lev_{n}.npy',lev);o=COL[lev][...,::-1]
        cv2.imwrite(f'st_{n}.png',o);cv2.imwrite(f'st_{n}.jpg',cv2.resize(o,(1400,1050),interpolation=cv2.INTER_AREA))
