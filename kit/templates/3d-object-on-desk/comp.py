import cv2,numpy as np
lin=lambda x:np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4).astype(np.float32); enc=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,0)**(1/2.4)-.055)
X0,X1,Y0,Y1=180,1010,1130,1920
PH=cv2.imread('photo.jpg').astype(np.float32)/255; PL=lin(PH)[Y0:Y1,X0:X1]
E0=lin(cv2.imread('empty/0001.png',-1)/65535.)
yy,xx=np.mgrid[0:Y1-Y0,0:X1-X0]; ed=np.minimum.reduce([xx,X1-X0-1-xx,yy,np.full_like(yy,999)])/40.; FE=np.clip(ed,0,1)[...,None].astype(np.float32)
def frame(path,mpath=None):
    o=PH.copy()
    if path:
        r=cv2.imread(path,-1)/65535.; r=cv2.resize(r,(X1-X0,Y1-Y0),interpolation=cv2.INTER_CUBIC); L=lin(np.clip(r,0,1)); d=L-E0; m=cv2.resize(cv2.imread(mpath or path.replace('/','/m'),-1)/65535.,(X1-X0,Y1-Y0))[...,:1].astype(np.float32)
        o[Y0:Y1,X0:X1]=enc(np.clip((PL+d*FE)*(1-m)+L*m,0,1))
    return o
if __name__=='__main__':
    import sys
    cv2.imwrite('t.jpg',(np.hstack([frame(p) for p in sys.argv[1:]])*255).astype(np.uint8)[900:])
