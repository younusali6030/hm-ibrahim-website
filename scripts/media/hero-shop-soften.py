import cv2,numpy as np
S='/private/tmp/claude-501/s/888857522872/scratchpad/shop/'; OX,OY=49,200
a=cv2.imread(S+'full.png').astype(np.float32); H,W=a.shape[:2]; rng=np.random.default_rng(5)
def poly(p,blur=0,off=(OX,OY)):
    m=np.zeros((H,W),np.float32); cv2.fillPoly(m,[np.int32((np.float32(p)+off)*16)],1.,cv2.LINE_8,4); return cv2.GaussianBlur(m,(0,0),blur) if blur else m
def G(x,s): return cv2.GaussianBlur(x,(0,0),s)
# 1a yellow blocks: the green net above carries on down
m=poly([(1592,898),(1697,898),(1697,996),(1592,996)],3)[...,None]; up=np.roll(a,112,0); a=a*(1-m)+up*m
# 1b the yellow sheet, rail and tarp edge from the owner's real photo
b=cv2.imread(S+'14.webp').astype(np.float32); M=cv2.getPerspectiveTransform(np.float32([(557,235),(975,235),(968,368),(553,368)]),np.float32([(500,182),(932,187),(930,317),(500,317)])+np.float32([OX,OY]))
w=cv2.warpPerspective(b,M,(W,H),flags=cv2.INTER_CUBIC); p=[(424,317),(478,228),(536,152),(560,163),(600,190),(640,215),(672,240),(676,285),(668,317)]; q=poly(p)>.5
ye=lambda im:q&(im[...,2]>150)&(im[...,0]<90); g=np.median(a[ye(a)],0)/np.median(w[ye(w)],0); g=np.clip(g,.8,1.35); print('sheet',g)
m=poly(p,1.6)[...,None]; a=a*(1-m)+np.clip(w*g,0,250)*m
a=np.clip(a,0,255).astype(np.float32); clean=a.copy()
# boards keep their sharp, real writing
B=np.maximum(poly([(30,316),(1937,316),(1953,652),(10,652)],2),poly([(988,86),(1636,88),(1636,318),(990,318)],2)); B=np.maximum(B,poly([(1015,702),(1233,702),(1234,829),(1015,829)],2))[...,None]
# 2 less HDR: calm the mid-size contrast, slight lens softness, quieter colour
lab=cv2.cvtColor(a/255,cv2.COLOR_BGR2Lab); L=lab[...,0]; base=cv2.bilateralFilter(L,0,22,9); fine=G(L,.95); d=fine-base; L2=base+d*.78
L2=np.where(L2<50,50*(np.clip(L2,0,50)/50)**1.18,L2); L2=np.where(L2>82,82+(L2-82)*.85,L2)
hue=np.arctan2(lab[...,2],lab[...,1]); green=np.exp(-((np.abs(hue-2.4))/.5)**2); sat=.9-.17*green
soft=cv2.cvtColor(np.dstack([L2,G(lab[...,1],1.2)*sat,G(lab[...,2],1.2)*sat]).astype(np.float32),cv2.COLOR_Lab2BGR)*255
lb=lab.copy(); lb[...,1:]*=.9; lb[...,0]*=.97; bd=cv2.cvtColor(lb.astype(np.float32),cv2.COLOR_Lab2BGR)*255; a=soft*(1-B)+bd*B
# 3 shade: under the signboard, deeper into the shop, and where the stock stands on the ground
yy=np.arange(H,dtype=np.float32)-OY; opening=poly([(120,655),(1850,655),(1850,1130),(1000,1130),(1000,1300),(120,1130)],22)
sh=1-opening*(.27*np.exp(-np.clip(yy-655,0,None)/130))[:,None]; deep=poly([(590,720),(925,860),(925,1390),(590,1390)],25)*.16+poly([(1015,840),(1590,700),(1590,1240),(1015,1240)],30)*.2; sh*=1-deep
ob=np.zeros((H,W),np.float32)
for cx,cy,rx,ry in [(145,1694,84,84),(311,1694,84,84),(494,1683,94,95),(1316,1685,109,106),(1514,1686,100,100),(1710,1686,99,100)]: cv2.ellipse(ob,(cx+OX,cy+OY),(rx,ry),0,0,360,1.,-1,cv2.LINE_AA)
for x0,x1,y in [(40,205,1748),(590,905,1742),(850,925,1728),(921,976,1776),(980,1036,1778),(1040,1096,1777),(1099,1154,1779),(1158,1211,1777),(1803,1866,1773),(1864,1994,1784)]: cv2.rectangle(ob,(x0+3+OX,1500+OY),(x1-3+OX,y-14+OY),1.,-1); cv2.ellipse(ob,((x0+x1)//2+OX,y-14+OY),((x1-x0)//2-3,12),0,0,360,1.,-1,cv2.LINE_AA)
g=np.clip((yy-1690)/40,0,1)[:,None]*(1-G(ob,.8)); M=lambda dx,dy:cv2.warpAffine(ob,np.float32([[1,0,dx],[0,1,dy]]),(W,H)); con=np.clip(G(M(0,3),5)*.62+G(M(8,16),16)*.42,0,.8)*g; sh*=1-con
# gaps between the rolls near the ground, and rolls slightly darker towards their feet
sh*=1-.13*np.clip((yy-1480)/300,0,1)[:,None]*ob
a=a*sh[...,None]
# 4 one camera: faint warm haze, gentle falloff at the corners, fine grain
a=a*1.035+np.float32([.5,1.2,1.8]); X=(np.arange(W)-W/2)/(W/2); Y=(np.arange(H)-H/2)/(H/2); a*=(1-.10*np.clip(X[None]**2+Y[:,None]**2-.5,0,1))[...,None]
n=G(rng.normal(0,1,(H,W)).astype(np.float32),.8); n/=n.std(); a+=(n*2.2)[...,None]*(1-.5*B)
crop=lambda i:np.uint8(np.clip(i,0,255))[OY:OY+1826,OX:OX+1996]
cv2.imwrite(S+'soft.png',crop(a)); cv2.imwrite(S+'softfull.png',np.uint8(np.clip(a,0,255)))
o=cv2.imread(S+'crop.png'); s=crop(a)
cv2.imwrite(S+'cmp.png',cv2.resize(np.hstack([o,s]),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
cv2.imwrite(S+'det.png',np.vstack([np.hstack([s[60:380,350:1050],s[720:1040,1296:1996]]),np.hstack([s[1420:1826,0:700],s[1420:1826,1150:1850]])]))
