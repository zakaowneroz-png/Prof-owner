# Grade a Gemini image to the brand: neutral greys, #FFC400 accent, #0B0B0C ground. Usage: cover4-grade.py <in> <out.png>
import sys
import numpy as np
from PIL import Image, ImageFilter
im=Image.open(sys.argv[1]).convert('RGB')
im=im.resize((1080,1920),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,60,2))
a=np.asarray(im).astype(float)/255
lum=(a*[.2126,.7152,.0722]).sum(2,keepdims=True)
warm=np.clip((a[...,0:1]-a[...,2:3]-.06)/.14,0,1)      # yellow line
neutral=np.repeat(lum,3,2)*1.06                          # blue/teal -> neutral grey
yel=np.array([1,196/255,0])
v=a.max(2,keepdims=True)
line=np.where(v>.9, yel+(1-yel)*np.clip((lum-.72)/.28,0,1)*.75, yel*v)
out=neutral*(1-warm)+line*warm
out=np.clip((out-.035)/.965,0,1)                        # crush JPEG noise in the black
g=np.array([11,11,12])/255
out=np.clip(g+out*(1-g),0,1)                             # lift black to brand ground
Image.fromarray((out*255+.5).astype('uint8')).save(sys.argv[2])
