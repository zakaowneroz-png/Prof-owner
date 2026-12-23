import cv2,numpy as np,os,subprocess,sys
import comp
N=210; out='example-raw.mp4'
def src(f): return f'f/{f:04d}.png'
def base(f):
    if f<12: return comp.frame(None)
    if os.path.exists(src(f)): return comp.frame(src(f),f'fm/{f:04d}.png')
    return (base(f-1)+base(f+1))/2
L=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else range(N)
p=None if len(sys.argv)>1 else subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 30 -i - -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p {out}'.split(),stdin=subprocess.PIPE)
T=[]
for f in L:
    im=base(f).astype(np.float32); z=1+.035*f/N; M=cv2.getRotationMatrix2D((540,1250),0,z); im=cv2.warpAffine(im,M,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    c=f'cap/c{f:04d}.png'
    if os.path.exists(c):
        k=cv2.imread(c,-1).astype(np.float32)/255; a=k[...,3:]; im[780:1280]=im[780:1280]*(1-a)+k[...,:3]*a
    im=(np.clip(im,0,1)*255+np.random.rand(1920,1080,1)*.99).astype(np.uint8)
    p.stdin.write(im.tobytes()) if p else T.append(im)
if p: p.stdin.close(); p.wait()
else: cv2.imwrite('t.jpg',cv2.resize(np.hstack(T),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
