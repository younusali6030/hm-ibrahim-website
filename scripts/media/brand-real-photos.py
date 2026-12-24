# Real CM and Border photos from the shop and godown: crop and grade only. Nothing is added, copied or redrawn.
import cv2,sys,numpy as np
from PIL import Image,ImageOps
P,O=sys.argv[1],sys.argv[2]
def load(f): return cv2.cvtColor(np.array(ImageOps.exif_transpose(Image.open(f)).convert('RGB')),cv2.COLOR_RGB2BGR)
def grade(im,box,W,ev=1.,wb=(1,1,1),lift=.0,sat=1.05,con=.12,sharp=.35,dn=0,wall=0):
    x0,y0,x1,y1=box; c=im[y0:y1,x0:x1]
    if dn: c=cv2.fastNlMeansDenoisingColored(c,None,dn,dn,5,15)
    k=W/c.shape[1]; c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_LANCZOS4)
    f=(c.astype(np.float32)/255)**2.2*np.float32(wb)*ev                       # exposure and white balance in linear light
    L=f@np.float32([.0722,.7152,.2126])
    if lift:                                                                   # open the shadows by region, keep the local contrast
        b=cv2.GaussianBlur(L,(0,0),W*.03); g=1+lift*np.clip(1-b/.22,0,1)**1.5; f*=g[...,None]
    f=np.where(f>.7,.7+.3*(1-np.exp(-(f-.7)/.3)),f)                              # soft highlight shoulder
    v=np.clip(f,0,1)**(1/2.2); v=v+con*(v-.5)*(1-np.abs(2*v-1))                  # gentle contrast
    m=v.mean(2,keepdims=True); v=m+(v-m)*sat
    v=v+sharp*(v-cv2.GaussianBlur(v,(0,0),1.3))
    return np.uint8(np.clip(v,0,1)*255+.5)
import os
BW,CL=P+'/Barbed Wire/',P+'/Chain Link Jali/'
g2=load(BW+'CM barbed wire rolls stacked in godown 2.jpg'); g3=load(BW+'CM barbed wire rolls stacked in godown.jpg'); g9=load(CL+'Chain link rolls stacked in godown.jpg')
c8=load(CL+'CM chain link rolls stacked.jpg'); b0=load(BW+'Border barbed wire rolls in shop.jpg'); b4=load(CL+'Border barbed wire and chain link rolls in shop.jpg'); b5=load(CL+'Border chain link roll outside shop.jpg'); b6=load(CL+'Border chain link roll.jpg')
os.makedirs(O+'/out',exist_ok=True)
def calm(i):
    """Same mood as the rest of the site: colour turned down (label reds, yellows and greens most), highlights held, slight cool slate in the shadows."""
    v=i.astype(np.float32)/255; m=(v@np.float32([.114,.587,.299]))[...,None]; c=v.max(2,keepdims=True)-v.min(2,keepdims=True)
    v=m+(v-m)*(.80-.26*np.clip(c*1.3,0,1)); v=np.where(v>.72,.72+(v-.72)*.8,v); v=np.clip(v,0,1)**1.14
    return np.uint8(np.clip(v+(1-m)**3*np.float32([.018,.010,0]),0,1)*255+.5)
def sv(n,*a,**k): cv2.imwrite(O+'/out/'+n+'.png',calm(grade(*a,**k)))
night=dict(wb=(1.05,1,.96),lift=.35,sat=1.08,con=.16,sharp=.25,dn=3); night2=dict(wb=(1.10,1,.93),lift=.5,sat=1.02,con=.14,sharp=.3,dn=3); day=dict(lift=.35,sat=1.02,con=.14,sharp=.2)
sv('cm-home-coils',g3,(42,340,792,1240),1000,1.12,**night)
sv('cm-home-rolls',c8,(1830,500,3933,3024),1200,1.9,(1.2,1.0,.88),.8,1.04,.22,.25)
sv('border-home-coils',g3,(836,120,1280,653),900,1.14,**night)
sv('border-home-rolls',b5,(250,560,3024,3888),1200,1.12,**day)
sv('cm-coils',g3,(0,300,1000,1250),1600,1.12,**night)
sv('cm-coils-stack',g2,(0,170,707,700),1200,1.55,**night2)
sv('cm-rolls',c8,(700,560,4032,3024),1600,1.9,(1.2,1.0,.88),.8,1.04,.22,.25)
sv('cm-heights',g9,(0,520,686,1343),1200,1.55,(.98,1,1.0),.6,1.02,.14,.2,3)
sv('cm-height-short',cv2.imread(O+'/s_15.png'),(110,670,1022,1810),1200,1.5,(1.04,1,.97),.8,1.0,.1,.25,3)
sv('border-coils',b0,(0,1150,3024,4032),1600,1.12,**day)
sv('border-coils-front',b4,(180,1900,3024,4032),1600,1.15,**day)
sv('border-rolls',b4,(700,330,3024,2073),1600,1.15,**day)
sv('border-height-short',b5,(0,520,3024,4032),1500,1.12,**day)
sv('border-height-tall',b6,(0,0,1322,2937),900,1.25,lift=.5,sat=1.02,con=.12,sharp=.2)
