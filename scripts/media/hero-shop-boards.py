import cv2,numpy as np
S='/private/tmp/claude-501/s/888857522872/scratchpad/shop/'; LIB="/Users/younusali/Desktop/Work/HM Data /HM pictures/Shop and Godown/"
K=1.7
a0=cv2.imread(S+'13.webp'); b=cv2.imread(S+'14.webp').astype(np.float32); old=cv2.imread(LIB+'Shop front with signboard.jpg').astype(np.float32)
a=cv2.resize(a0,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4).astype(np.float32); a=np.clip(a+.35*(a-cv2.GaussianBlur(a,(0,0),1.6)),0,255); H,W=a.shape[:2]
def paste(src,sq,dq,strength,grow=0,feather=.9):
    sq=np.float32(sq); dq=(np.float32(dq)+.5)*K-.5; M=cv2.getPerspectiveTransform(np.float32(sq),np.float32(dq)); w=cv2.warpPerspective(src,M,(W,H),flags=cv2.INTER_CUBIC)
    m=np.zeros((H,W),np.float32); cv2.fillPoly(m,[np.int32(dq*16)],1.,cv2.LINE_8,4)
    if strength:
        k=cv2.erode(m,np.ones((9,9)))>.5; x=cv2.GaussianBlur(w,(0,0),9)[k][::7]; y=cv2.GaussianBlur(a,(0,0),9)[k][::7]
        g=np.array([np.polyfit(x[:,c],y[:,c],1) for c in range(3)]); g[:,0]=np.clip(g[:,0],.9,1.2); g[:,1]=y.mean(0)-g[:,0]*x.mean(0); print(np.round(g,2)); w=w*(1-strength)+(w*g[:,0]+g[:,1])*strength
    m=cv2.GaussianBlur(m,(0,0),feather)[...,None]; a[:]=a*(1-m)+np.clip(w,0,255)*m
def edge(ys,test):
    xs=np.arange(110,1935,15); e=[]
    for x in xs:
        col=cv2.GaussianBlur(b,(0,0),1.2)[ys[0]:ys[1],x]; k=np.where(test(col))[0]; e.append(ys[0]+(k[0] if len(k) else np.nan))
    e=np.float32(e); ok=~np.isnan(e); p=np.polyfit(xs[ok],e[ok],4)
    for _ in range(3): r=np.abs(np.polyval(p,xs)-e); ok=ok&(r<4); p=np.polyfit(xs[ok],e[ok],4)
    print('edge',np.round(np.polyval(p,[110,500,1000,1500,1935]),1),ok.sum(),len(xs)); return p
blue=lambda c:(c[:,0]>150)&(c[:,0]-c[:,2]>90)&(c[:,0]-c[:,1]>40)
dark=lambda c:c.max(1)<48
pt=edge((345,400),blue); pb=edge((672,712),dark)
X,Y=np.meshgrid(np.arange(b.shape[1],dtype=np.float32),np.arange(b.shape[0],dtype=np.float32)); T=np.polyval(pt,np.clip(X,92,1950))+1.5; B=np.polyval(pb,np.clip(X,92,1950))-1.5
u=(Y-360)/(690-360); board=cv2.remap(b,X,(T+u*(B-T)).astype(np.float32),cv2.INTER_CUBIC); cv2.imwrite(S+'board.png',board)
# Tata hoarding first, the shop's own board stands in front of it
paste(b,[(1032,138),(1660,140),(1660.5,365),(1030.5,366.5)],[(610.5,169.5),(990,171),(990,304.8),(611,305.5)],.7)
paste(board,[(92,360),(1950,360),(1973.5,690),(66,690)],[(47,304),(1167,304),(1177.5,500.5),(35,500.5)],.7)
# Tata Wiron board inside, from the older real photo
paste(np.clip(old*1.75+6,0,255),[(904,375.7),(1086.5,375.7),(1088.5,492.5),(904,493)],[(625.8,530),(753.7,530),(754.2,604.5),(625.8,605)],0)
# made-up panel beside SR: plain red board
x0,x1,y0,y1=[int(v*K) for v in (434.3,476.3,545.8,615)]
ref=cv2.GaussianBlur(a[y0:y1,int(478*K):int(484*K)].mean(1).reshape(-1,1,3),(1,41),0); xx=np.arange(x1-x0+12)
fill=np.repeat(ref,len(xx),1)*np.interp(xx,[0,len(xx)],[.93,1.])[None,:,None]; fill=fill+cv2.GaussianBlur(np.random.default_rng(1).normal(0,5,fill.shape[:2]).astype(np.float32),(0,0),1.1)[...,None]
al=np.clip((len(xx)-xx)/12,0,1)[None,:,None]; reg=a[y0:y1,x0:x0+len(xx)]; reg[:]=reg*(1-al)+fill*al
# Border rolls: the real label (blue panel) from the clean product photo, so the brand is spelled right
bl=cv2.imread("/Users/younusali/Desktop/Work/HM Data /HM pictures/Product Photos/Clean Product Photos/Barbed Wire/CM Border and Tata barbed wire rolls.png").astype(np.float32)
sq=np.float32([(508,492),(1002,412),(992,985),(452,1032)])/2.4+[777,677]
def label(dq,clip,g=.88,o=6,blur=.55):
    dq=np.float32(dq); hs=np.linalg.norm(sq[1]-sq[0])/np.linalg.norm(dq[1]-dq[0]); src=cv2.GaussianBlur(bl,(0,0),max(.3,hs*blur)); M=cv2.getPerspectiveTransform(np.float32(sq),np.float32(dq)); w=cv2.warpPerspective(src,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)*g+o
    c=np.float32(clip); mid=(c[:,0].min()+c[:,0].max())/2; half=(c[:,0].max()-c[:,0].min())/2; xs=np.arange(W,dtype=np.float32); w*=(1-.16*np.clip(np.abs(xs-mid)/half,0,1)**2)[None,:,None]
    k=np.zeros((H,W),np.float32); cv2.fillPoly(k,[np.int32(c*16)],1.,cv2.LINE_8,4); k=cv2.GaussianBlur(k,(0,0),.8)[...,None]; a[:]=a*(1-k)+np.clip(w,0,255)*k
z=lambda pts:[(1320+x/4,1420+y/4) for x,y in pts]
label(z([(803,600),(1133,600),(1133,882),(800,882)]),z([(803,604),(970,609),(1133,602),(1133,872),(970,882),(800,878)]))
label(z([(806,980),(1135,975),(1135,1252),(803,1258)]),z([(808,985),(970,987),(1135,972),(1135,1232),(1090,1246),(1052,1250),(1000,1228),(940,1212),(870,1205),(803,1206)]))
y5=lambda pts:[(1460+x/5,1160+y/5) for x,y in pts]
for q in ([(207,95),(487,55),(490,322),(212,338)],[(213,430),(505,402),(515,662),(218,682)]): label(y5(q),y5(q),g=.7)
cv2.imwrite(S+'full.png',np.clip(a,0,255).astype(np.uint8))
