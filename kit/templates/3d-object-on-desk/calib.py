# make the empty 3D desk look exactly like the photo: albedo *= photo/render (linear)
import cv2,numpy as np,sys
lin=lambda x:np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4); enc=lambda x:np.where(x<=.0031308,x*12.92,1.055*x**(1/2.4)-.055)
ph=lin(cv2.imread('photo.jpg')/255.); al=lin(cv2.imread('albedo.png',-1).astype(float)/(65535 if cv2.imread('albedo.png',-1).dtype==np.uint16 else 255))
r=lin(cv2.imread('empty/0001.png',-1)/65535.); r=cv2.resize(r,(830,790)); P=ph[1130:1920,180:1010]
ra=cv2.GaussianBlur(P,(0,0),2)/np.maximum(cv2.GaussianBlur(r,(0,0),2),1e-3); d=slice(260,770)
print('mean abs err desk',np.abs(P-r)[d].mean(),'ratio',np.median(ra[d]))
R=np.full_like(al,np.median(ra[d])); R[1130+210:1920,180:1010]=ra[210:]
al=np.clip(al*R,0,.95); al[:1340]=lin(cv2.imread('photo.jpg')/255.)[:1340]
cv2.imwrite('albedo.png',(enc(al)*65535+.5).astype(np.uint16))
