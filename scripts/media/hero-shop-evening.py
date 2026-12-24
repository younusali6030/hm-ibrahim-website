# The home page opening: the shop cut out of its street and lit like evening, on the page's own dark (#10171c).
import cv2,numpy as np
S='/private/tmp/claude-501/s/888857522872/scratchpad/shop/'
PL,PR,Y0=420,60,277                      # dark added left and right; everything above the signboard goes
BG=np.float32([0x1c,0x17,0x10])          # BGR
im=cv2.imread(S+'soft.png').astype(np.float32); H,W=im.shape[:2]
op=cv2.imread(S+'mask.png',0).astype(np.float32)/255
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
sm=lambda a,b,v: (lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def poly(p,f=1.1):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32(np.float32(p)*16)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m,(0,0),f).astype(np.float32)/255
board=poly([(32,319),(1935,319),(1952,651),(12,651)],.7)
body=poly([(104,640),(104,1120),(110,1128),(110,1222),(62,1236),(46,1500),(40,1700),(62,1745),(62,1826),(1996,1826),(1990,1770),(1984,1162),(1960,1150),(1870,1150),(1868,640)])
# ---- light
g=lambda cx,cy,sx,sy: np.exp(-((xx-cx)/sx)**2-((yy-cy)/sy)**2)
x=im/255
x=np.clip(x,0,1); x=x*(1-.22)+.22*(x*x*(3-2*x))                         # a little more contrast
lum=.56+.42*g(1010,1330,900,520)+.10*g(1440,1500,560,330)                 # falls off towards the ends
lum*=1-.42*(1-sm(40,330,xx))*(1-board)-.40*sm(1700,1990,xx)*(1-board)
lit=x*lum[...,None]*np.float32([.97,.985,1.0])
inside=cv2.GaussianBlur(op,(0,0),5)[...,None]
warm=x*np.float32([.90,1.06,1.20])*(1.10+.16*g(1300,900,520,330)[...,None]) # the shop's own light
lit=lit*(1-inside)+warm*inside
# under the board: the shade of the canopy
lit*=(1-.45*(1-sm(652,730,yy))*(yy>640)*(1-board)*(1-op))[...,None]
# the signboard, floodlit from above
bl=x*(1.02+.12*g(990,420,900,260)-.20*(1-np.exp(-((xx-990)/1150)**2)))[...,None]
lit=lit*(1-board[...,None])+bl*board[...,None]
# light spilling out of the shop onto what stands in front of it
sp=cv2.GaussianBlur(np.clip(warm*inside,0,1),(0,0),70); lit+=sp*np.float32([.05,.09,.13])*(1-inside)*(1-board[...,None])
lit=np.clip(lit,0,1.0)*255
# ---- ground: patch without the sun spots, faded out in a pool
al=np.maximum(board,body)
PB=54; CW=PL+W+PR; ch=H-Y0+PB
out=np.empty((ch,CW,3),np.float32); out[:]=BG
G0=1742
gx=np.arange(-PL,W+PR); 
src=cv2.GaussianBlur(im[G0+8:H,600:900],(0,0),1.0); src=cv2.resize(src,(300,H+PB-G0)); src=src/ (cv2.GaussianBlur(src,(0,0),40)+1e-3)*np.float32([96,102,108])
idx=np.abs(((gx-600)%598)-299).astype(int).clip(0,299); gr=src[:,idx]*.80
gyy=np.arange(G0,H+PB)[:,None].astype(np.float32)
pool=np.exp(-((gx[None]-1010)/760.)**4)*sm(G0,G0+22,gyy)*(1-sm(1786,H+PB-4,gyy))
gr=gr*(1+np.float32([.10,.42,.72])*np.exp(-((gx[None]-770)/330.)**2)[...,None])*1.12
gb=out[G0-Y0:]; gb[:]=gb*(1-pool[...,None])+gr*pool[...,None]
# in front of the stock the photo's own ground carries the contact shadows
grd=sm(1738,1752,yy)*(1-poly([(60,1500),(590,1500),(585,1740),(540,1779),(110,1779),(60,1735)],2)-0*xx)
stock=np.zeros((H,W),np.uint8)
for cx,cy,rx,ry in [(145,1694,86,86),(311,1694,86,86),(494,1683,97,98),(1316,1685,110,107),(1514,1686,102,102),(1710,1686,101,102)]: cv2.ellipse(stock,(cx,cy),(rx,ry),0,0,360,255,-1,cv2.LINE_AA)
for x0,x1,y1 in [(900,922,1758),(920,977,1776),(979,1037,1776),(1040,1094,1776),(1096,1154,1779),(1156,1209,1778),(1806,1866,1772),(1868,1994,1784)]: cv2.rectangle(stock,(x0,1600),(x1,y1),255,-1)
stock=cv2.GaussianBlur(stock,(0,0),1.2).astype(np.float32)/255
low=sm(1742,1750,yy)
shadow=cv2.GaussianBlur(np.roll(stock,9,0),(0,0),9)
a=al*(1-low*(1-stock))
view=out[:H-Y0,PL:PL+W]
view*=(1-.72*shadow[Y0:]*low[Y0:])[...,None]
view[:]=view*(1-a[Y0:,:,None])+lit[Y0:]*a[Y0:,:,None]
# bloom from the tubes and the board
br=np.clip(out-205,0,None); out+=cv2.GaussianBlur(br,(0,0),16)*.5+cv2.GaussianBlur(br,(0,0),60)*.45
rng=np.random.default_rng(4); out+=rng.normal(0,1.0,out.shape[:2])[...,None]*(np.abs(out-BG).max(2,keepdims=True)>6)
# every outer edge ends on exactly the page's colour
Y,X=np.mgrid[0:ch,0:CW].astype(np.float32); e=sm(0,38,Y)*sm(0,30,ch-1-Y)*sm(0,200,X)*sm(0,56,CW-1-X); out=BG+(out-BG)*e[...,None]
out=np.uint8(np.clip(out+.5,0,255)); cv2.imwrite(S+'scene.png',out)
m=np.zeros((ch,CW),np.uint8); m[:H-Y0,PL:PL+W]=np.uint8(op[Y0:]*255); cv2.imwrite(S+'scene-mask.png',m); print(CW,ch,out[0,0],out[-1,0])
