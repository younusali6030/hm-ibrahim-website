import cv2,sys,os,heapq,numpy as np
L,O=sys.argv[1:3]; only=sys.argv[3].split(',') if len(sys.argv)>3 else None
os.makedirs(O,exist_ok=True)
def read(p): return cv2.imread(f'{L}/{p}')[...,:3]
def seam(cost,way):
    H,W=cost.shape; path=[]
    for s,t in zip(way,way[1:]):
        D=np.full((H,W),1e18); D[s[1],s[0]]=0; P={}; q=[(0,s)]
        while q:
            d,(x,y)=heapq.heappop(q)
            if (x,y)==t: break
            if d>D[y,x]: continue
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
                X,Y=x+dx,y+dy
                if 0<=X<W and 0<=Y<H:
                    e=d+cost[Y,X]*(1.41 if dx and dy else 1)
                    if e<D[Y,X]: D[Y,X]=e; P[X,Y]=(x,y); heapq.heappush(q,(e,(X,Y)))
        o=[t]
        while o[-1]!=s: o.append(P[o[-1]])
        path+=o[::-1]
    return path
def matte(im,div):
    f=im.astype(np.float32); a=np.clip((252-f.min(2))/div,0,1); return np.dstack([np.clip(f-(1-a[...,None])*254,0,255)*(a[...,None]>0),a])
def cut(im,hole=500,diff=2,dk=120):
    """Photo on white -> (premultiplied colour, alpha). Product opaque, floor shadow kept as a shadow, white dropped."""
    h,w=im.shape[:2]; g=cv2.GaussianBlur(im,(3,3),0); mask=np.zeros((h+2,w+2),np.uint8)
    dark=((g.min(2)<dk)|(g.max(2).astype(int)-g.min(2)>22)).astype(np.uint8); mask[1:-1,1:-1]=dark
    for x,y in [(x,y) for x in range(0,w,25) for y in (0,h-1)]+[(x,y) for y in range(0,h,25) for x in (0,w-1)]:
        if g[y,x].min()>225 and mask[y+1,x+1]==0: cv2.floodFill(g,mask,(x,y),0,(diff,)*3,(diff,)*3,4|cv2.FLOODFILL_MASK_ONLY|(2<<8))
    bg=mask[1:-1,1:-1]==2
    n,lab,st,_=cv2.connectedComponentsWithStats(((im.min(2)>238)&~bg).astype(np.uint8),connectivity=4)
    for i in range(1,n):
        if st[i,4]>hole: bg|=lab==i
    f=im.astype(np.float32); near=cv2.dilate(bg.astype(np.uint8),np.ones((3,3)),iterations=1).astype(bool)&~bg
    a=np.ones((h,w),np.float32); a[bg]=1-np.minimum(f.min(2)[bg]/252,1); e=np.clip((254-f.min(2))/75,0,1); a[near]=e[near]
    yy,xx=np.mgrid[:h,:w]; fe=np.clip(np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))/60,0,1); a[bg]*=fe[bg]
    p=f-(1-a[...,None])*254; p[bg]=0; deep=bg&(f.min(2)<115); a[deep]=1; p[deep]=f[deep]
    return np.dstack([np.clip(p,0,255),a])
def part(l,y0=None,y1=None,x0=None,x1=None):
    q=np.zeros_like(l); s=np.s_[y0:y1,x0:x1]; q[s]=l[s]; return q
flip=lambda l:l[:,::-1].copy()
def shade(l,k): q=l.copy(); q[...,:3]*=k; return q
class Pic:
    def __init__(s,w,h,bg=254): s.c=np.full((h,w,3),bg,np.float32) if np.isscalar(bg) else bg.astype(np.float32).copy()
    def put(s,l,x,y,k=1.0):
        if k!=1: l=cv2.resize(l,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
        x,y=int(x),int(y); H,W=s.c.shape[:2]; h,w=l.shape[:2]; x0,y0,x1,y1=max(x,0),max(y,0),min(x+w,W),min(y+h,H)
        if x1<=x0 or y1<=y0: return s
        q=l[y0-y:y1-y,x0-x:x1-x]; d=s.c[y0:y1,x0:x1]; d*=1-q[...,3:]; d+=q[...,:3]; return s
    def save(s,n): cv2.imwrite(f'{O}/{n}.png',np.clip(s.c,0,255).astype(np.uint8)); print(n,s.c.shape[1],'x',s.c.shape[0])
def want(n): return not only or n in only
if want('wires'):
    im=read('Binding Wire/Binding wire coils with Tata Wiron bundles.png'); b=cut(im,500,5,45)
    g=flip(cut(read('GI Wire/GI wire coils bulk.png'),300))
    r=cv2.imread(f'{L}/Wire Rope/Wire rope spools cutout.png',-1).astype(np.float32); ra=cv2.erode(r[...,3]/255,np.ones((3,3))); r=np.dstack([r[...,:3]*ra[...,None],ra])
    p=Pic(1600,1190); p.put(r,195,-120,1.0); p.put(g,-20,330,.72); p.put(b,640,372,.66); p.save('wires')
if want('wiremesh'):
    c=cut(read('Crimped Wire Mesh/Crimped wire mesh rolls bulk.png'),150); w=cut(read('SS Woven Wire Mesh/Silver woven wire mesh stock display.png'),400)
    p=Pic(1600,1190); p.put(w,15,40,.86); p.put(c,740,285,.68); p.save('wiremesh')
    p=Pic(2300,1000); p.put(w,60,20,.77); p.put(flip(w),1330,-4,.73); p.put(c,830,120,.7); p.save('wiremesh-wide')
if want('weldmesh'):
    l=cut(read('Welded Wire Mesh/Stepped display of welded mesh rolls.png'),4000); r=part(l,0,1057); sh=part(l,1059,None)
    b=np.zeros(l.shape[:2],np.float32); b[1035:1057]=r[1035:1057,:,3]; b=cv2.GaussianBlur(np.roll(b,8,0),(0,0),9)*.5*(1-r[...,3]); r=np.dstack([r[...,:3],np.maximum(r[...,3],b)])
    p=Pic(1600,1190); D=lambda q:shade(q,.9)
    for x,y,k,q in [(860,-5,.9,D(r)),(560,0,.9,D(flip(r))),(-300,0,.9,D(flip(r))),(300,40,.9,shade(r,.95)),(640,95,.86,flip(r)),(20,130,.86,r)]: p.put(q,x,y,k)
    p.put(sh,240,125,.84); p.save('weldmesh')
    p=Pic(2300,1000)
    for x,y,k,q in [(640,-5,.8,D(r)),(1490,-5,.8,D(r)),(-330,0,.8,D(flip(r))),(520,0,.8,D(flip(r))),(1380,0,.8,D(flip(r))),(250,35,.8,shade(r,.95)),(1130,35,.8,shade(r,.95)),(560,68,.78,flip(r)),(1390,68,.78,flip(r)),(20,92,.78,r),(860,92,.78,r)]: p.put(q,x,y,k)
    p.put(sh,850,379,.5); p.save('weldmesh-wide')
if want('nets'):
    ni=read('Safety Net/Teal and black safety net bundles.png'); n=matte(ni,105)
    v=ni.max(2).astype(np.float32)/255; way=[(1236,690),(1215,900),(1175,1080),(1096,1213)]; pa=seam(v**2*40+.3,way)
    k=np.zeros(ni.shape[:2],np.uint8); cv2.fillPoly(k,[np.array(pa+[(1096,1253),(0,1253),(0,0),(1253,0),(1253,690)],np.int32)],1); cv2.polylines(k,[np.array(pa,np.int32)],False,1,5); n*=k[...,None]; g=read('Pigeon Net/White knotted bird netting display.png')
    # the small white pile makes room for the bird spikes: empty studio background is painted where it stood
    e=np.zeros(g.shape[:2],np.float32); cv2.fillPoly(e,[np.int32([(1254,225),(985,235),(946,262),(930,290),(752,385),(738,450),(690,495),(664,545),(675,610),(672,650),(722,755),(800,848),(925,906),(1020,922),(1170,970),(1254,985)])],1.)
    e=np.maximum(cv2.GaussianBlur(e,(0,0),1.5),0); yy,xx=np.mgrid[:g.shape[0],:g.shape[1]].astype(np.float32); e*=np.where(xx>960,np.clip((yy-225)/45,0,1),1)
    s=np.clip((yy-380)/280,0,1); s=(s*s*(3-2*s))[...,None]; top=cv2.GaussianBlur(g[195:222].mean(0)[None].astype(np.float32),(0,0),40); top[:,:965]=top[:,965:966]
    fill=top*(1-s)+np.float32([218,213,214])*s; g=np.clip(g*(1-e[...,None])+fill*e[...,None],0,255).astype(np.uint8)
    si=read('Bird Spikes/Three-colour bird spike strips display.png'); sp=cut(si,60); sf=si.astype(np.float32); iv=np.clip((cv2.GaussianBlur(sf[...,2]-sf[...,0],(3,3),0)-4)/7,0,1); sa=np.maximum(sp[...,3],iv); sp=np.where((iv>sp[...,3])[...,None],np.dstack([sf*sa[...,None],sa]),sp).astype(np.float32); k=np.zeros(sp.shape[:2],np.uint8); cv2.fillPoly(k,[np.int32([(270,745),(285,690),(322,575),(375,440),(450,350),(520,270),(575,180),(625,90),(640,0),(1254,0),(1254,330),(1146,806),(1020,797),(905,787),(800,773),(690,766)])],1); sp*=k[...,None]
    sd=cv2.GaussianBlur(cv2.warpAffine(sp[...,3],np.float32([[1,0,-4],[0,1,20]]),sp.shape[1::-1]),(0,0),13)*.5; sd=sd+sp[...,3]*(1-sd); sp=np.dstack([sp[...,:3],sd]).astype(np.float32)
    def scene(W,H,gx,gy,gk,nx,ny,nk,r0,r1):
        q=cv2.resize(g,None,fx=gk,fy=gk,interpolation=cv2.INTER_AREA).astype(np.float32); h,w=q.shape[:2]
        ys=np.array([0,.2,.45,.6,.72,1])*h+gy; vs=np.float32([[246,244,245],[243,240,241],[232,227,228],[220,214,215],[214,208,209],[222,216,217]])
        base=np.stack([np.interp(np.arange(H),ys,vs[:,i]) for i in range(3)],1)[:,None,:].repeat(W,1).astype(np.float32)
        m=np.zeros((H,W),np.float32); full=base.copy(); y0,y1=max(gy,0),min(gy+h,H); x1=min(gx+w,W); full[y0:y1,gx:x1]=q[y0-gy:y1-gy,:x1-gx]; m[y0:y1,gx:x1]=1
        if gy>0:
            tr=cv2.GaussianBlur(q[:6].mean(0)[None],(0,0),40)[:,:x1-gx]; full[:gy,gx:x1]=tr; m[:gy,gx:x1]=1; ra=np.clip((np.arange(W)-gx-60)/420,0,1); m[:gy]*=ra; bl=np.clip((np.arange(H)-gy)/40,0,1)[:,None]; m=m*bl+m*(1-bl)*ra
        ry=np.clip((np.arange(H)-gy-.6*h)/(.12*h),0,1)[:,None]; m*=1-ry*(1-np.clip((np.arange(W)-gx-r0*w)/(r1*w),0,1))
        m[:,gx:gx+60]*=np.linspace(0,1,60)[None]
        p=Pic(W,H,base*(1-m[...,None])+full*m[...,None]); p.put(n,nx,ny,nk); return p
    scene(1600,1190,585,175,.81,-15,150,.83,.12,.22).put(sp,1066-.555*293,312,.555).save('nets'); scene(2300,1000,1080,20,.98,-12,-10,1.0,.02,.08).put(sp,1597-.73*293,250,.73).save('nets-wide')
if want('structural'):
    # Flats, angle and TMT on one floor, all running to the flats photo's own vanishing point (1411,-105 in that photo).
    SS=2; W,H=1600,1190; K,X0,Y0=.85,125,22; V=np.float32([X0+1411*K,Y0-105*K])*SS; FAR=.25; rng=np.random.default_rng(3)
    fl=read('MS Flat/Stacked MS flat bars.png'); f=cut(fl,2000)
    k=np.ones(fl.shape[:2],np.uint8); cv2.fillPoly(k,[np.int32([(634,1254),(634,916),(893,553),(1076,312),(1203,92),(1203,0),(1254,0),(1254,1254)])],0); yy,xx=np.mgrid[:k.shape[0],:k.shape[1]]; ks=np.where((f[...,3]<=.75)&(yy>860),k*np.clip((632-xx)/70,0,1),k).astype(np.float32); f*=ks[...,None]
    cv=np.full((H*SS,W*SS,3),254,np.float32)
    def lay(l,x,y,s):
        p=Pic(1,1); p.c=cv; p.put(l,x*SS,y*SS,s*SS)
    def shadow(poly,dx,dy,b,a):
        m=np.zeros(cv.shape[:2],np.float32); cv2.fillPoly(m,[np.int32(np.float32(poly)+[dx*SS,dy*SS])],1.); cv[:]=cv*(1-a*cv2.GaussianBlur(m,(0,0),b*SS)[...,None])
    lay(f,X0,Y0,K)
    # steel surface taken from the top of the first flat bar, evened out
    M=cv2.getPerspectiveTransform(np.float32([(48,682),(290,716),(650,432),(478,408)]),np.float32([(0,900),(300,900),(300,0),(0,0)]))
    tex=cv2.warpPerspective(fl,M,(300,900)).astype(np.float32); tex/=cv2.GaussianBlur(tex,(0,0),60)+1e-3; tex=tex[25:-25,12:-12]; tex=np.vstack([tex,tex[::-1]]); tex=np.hstack([tex,tex[:,::-1]]); th,tw=tex.shape[:2]
    # --- angle: the real bundle ends (mirrored so the bars run the same way as the flats), bars carried back to the vanishing point
    an=read('MS Angle/MS angle bars stacked 2.jpg')
    top=[(207,143),(264,59),(267,57),(323,111),(332,111),(381,57),(388,64),(402,66),(449,119),(454,120),(498,65),(503,60),(544,111),(553,109),(593,64),(600,70),(613,69),(651,117),(658,117),(696,71),(701,76),(683,104),(699,116),(700,124),(730,177),(722,181),(739,199),(740,206),(734,217),(751,250),(745,255),(728,232),(712,252),(727,264),(721,270),(706,256),(702,262),(718,284),(711,290),(696,272),(686,283),(697,293),(731,335),(726,341),(709,316),(708,322),(724,353),(717,357),(699,336),(690,347),(720,375),(714,380),(696,358),(692,369),(697,376),(725,410),(719,415),(697,388),(693,399),(711,423),(706,428),(689,410)]
    bot=[(650,451),(644,456),(638,457),(606,423),(560,475),(550,476),(507,438),(461,492),(448,491),(397,457),(345,511),(337,511),(318,497),(312,501),(267,458),(207,508),(200,511),(194,500),(199,480),(194,476),(217,432),(213,424),(216,370),(213,338),(214,313),(210,300),(224,292),(221,262),(206,222),(209,192),(202,184),(208,163),(205,152)]
    s=.8*SS; ax,ay=636*SS,(962-511*.8)*SS
    P=np.float32(top+bot); P[:,0]=751-P[:,0]; P=P*s+[ax,ay]
    shadow([(P[:,0].min(),P[:,1].max()-6*SS),(P[:,0].max(),P[:,1].max()-6*SS),V+(np.float32([P[:,0].max(),P[:,1].max()])-V)*FAR,V+(np.float32([P[:,0].min(),P[:,1].max()])-V)*FAR],8,6,14,.5)
    c=[]; 
    for a,b in zip(P,np.roll(P,-1,0)):
        Ln=np.linalg.norm(b-a); m=max(2,int(Ln*1.6)); u=np.linspace(0,1,m,endpoint=False)[:,None]; d=(b-a)/max(Ln,1e-6); n=np.float32([-d[1],d[0]])  # outward after mirroring
        q=a+(b-a)*u; ao=np.minimum(np.minimum(u,1-u)[:,0]*Ln/(12*SS),1)*.25+.75
        lum=(.30+.62*max(0,float(n@np.float32([-.45,-.89]))))*ao; c.append(np.column_stack([q,np.repeat(n[None],m,0),lum]))
    c=np.vstack(c); c=c[((V-c[:,:2])*c[:,2:4]).sum(1)>0]; idx=(np.arange(len(c))*.45).astype(int)%tw
    for t in np.linspace(FAR,1,2600):
        q=V+(c[:,:2]-V)*t; row=int((1/t)*620)%th; col=tex[row,idx]*(c[:,4]*150*(.8+.2*t))[:,None]*np.float32([1.02,1,.985]); x=np.round(q[:,0]).astype(int); y=np.round(q[:,1]).astype(int)
        for dx,dy in ((0,0),(1,0),(0,1),(1,1)):
            X,Y=np.clip(x+dx,0,W*SS-1),np.clip(y+dy,0,H*SS-1); cv[Y,X]=col
    shadow(P,0,0,5,.8); shadow(P,-12,-4,7,.8)
    A=np.float32([[-s,0,751*s+ax],[0,s,ay]]); fc=cv2.warpAffine(an,A,(W*SS,H*SS),flags=cv2.INTER_CUBIC).astype(np.float32); m=np.zeros((H*SS,W*SS),np.float32); cv2.fillPoly(m,[np.int32(P*16)],1.,cv2.LINE_8,4); m=cv2.GaussianBlur(m,(0,0),1.2)[...,None]
    fc=np.clip((fc-128)*.95+116,0,235); cv[:]=cv*(1-m)+fc*m
    # --- TMT: ribbed bars from the close-up photo, laid as a neat stack
    tm=read('TMT Bar/TMT bars close-up.jpg'); R=cv2.getRotationMatrix2D((500,500),31.3,1); R[:,2]+=[200,200]; tm=cv2.warpAffine(tm,R,(1400,1400),flags=cv2.INTER_CUBIC).astype(np.float32)
    strips=[]
    for x0,x1,ya,yb,h in [(130,1130,469,477,75),(115,1200,579,584,76),(235,1320,797,791,76),(355,1040,985,986,76)]:
        q=cv2.warpPerspective(tm,cv2.getPerspectiveTransform(np.float32([(x0,ya),(x1,yb),(x1,yb+h),(x0,ya+h)]),np.float32([(0,0),(x1-x0,0),(x1-x0,64),(0,64)])),(x1-x0,64)); strips.append(np.hstack([q,q[:,::-1][::-1]]) if False else q)
    r=22*SS; bx,by=1098*SS,972*SS; rows=[8,7,6,5,4,3]; bars=[]
    for i,n in enumerate(rows):
        for j2 in range(n): bars.append((bx+r+i*r+j2*2*r, by-r-i*r*1.732, i))
    xs0,xs1=bx,bx+16*r
    shadow([(xs0,by-4*SS),(xs1,by-4*SS),V+(np.float32([xs1,by])-V)*FAR,V+(np.float32([xs0,by])-V)*FAR],8,6,14,.5)
    core=np.float32([(xs0+r,by),(xs1-r,by),(xs1-6*r,by-r*9.6),(xs0+6*r,by-r*9.6)]); cv2.fillPoly(cv,[np.int32(np.vstack([core,(V+(core-V)*FAR)]))[cv2.convexHull(np.int32(np.vstack([core,(V+(core-V)*FAR)])),returnPoints=False)[:,0]]],(20,20,20))
    for (cx,cy,i) in bars:
        C=np.float32([cx,cy]); d=C-V; D=np.linalg.norm(d); a=d/D; nrm=np.float32([-a[1],a[0]]); F=V+d*FAR
        x0,x1=int(min(cx-r,F[0]-r))-4,int(max(cx+r,F[0]+r))+4; y0,y1=max(0,int(F[1]-r)-4),int(cy+r)+4
        yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32); px,py=xx-V[0],yy-V[1]; T=(px*a[0]+py*a[1])/D; v=(px*nrm[0]+py*nrm[1])/(r*np.maximum(T,.01)*1.03)
        st=strips[rng.integers(len(strips))]; Ln=st.shape[1]; off=rng.integers(Ln)
        T0=np.maximum(T,.05); lv=np.clip(np.log2(1250/(D*T0**2)*1.2),0,4); u=1250/T0+off; u=np.abs((u%(2*Ln-2))-(Ln-1)); vv=(v if nrm[0]<0 else v)
        if nrm[0]>0: vv=-v
        vv=-vv  # bright side of the photo strip faces up-left, like the light on the flats
        my=((vv*.88+1)*31.5).astype(np.float32); smp=0
        for q in range(5):
            w=np.clip(1-np.abs(lv-q),0,1)
            if w.max()>0: smp=smp+w[...,None]*cv2.remap(st if q==0 else cv2.GaussianBlur(st,(0,0),sigmaX=2**q*.7,sigmaY=.6),u.astype(np.float32),my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        lum=np.clip(1.0-.55*np.abs(v)**3,0,1)*(.56+.035*i); al=np.clip((1-np.abs(v))*r*T/1.5,0,1)*((T>=FAR)&(T<=1)); reg=cv[y0:y1,x0:x1]; reg[:]=reg*(1-al[...,None])+smp*lum[...,None]*np.float32([1.03,1,.98])*al[...,None]
    ends=cv2.warpPerspective(fl,cv2.getPerspectiveTransform(np.float32([(45,693),(285,729),(285,749),(45,711)]),np.float32([(0,0),(400,0),(400,120),(0,120)])),(400,120)).astype(np.float32)
    for (cx,cy,i) in bars:
        cv2.circle(cv,(int(cx),int(cy)),int(r*1.02),(38,38,38),-1,cv2.LINE_AA); q=int(r*.93); x0,y0=int(cx)-q,int(cy)-q; yy,xx=np.mgrid[0:2*q,0:2*q]; dd=np.hypot(xx-q,yy-q)/q
        ox,oy=rng.integers(400-2*q),rng.integers(120-2*q); e=ends[oy:oy+2*q,ox:ox+2*q]; e=e/e.mean()*(150-26*dd**2+10*(q-yy)/q)[...,None]*np.float32([.98,1,1.01]); al=np.clip((1-dd)*q/1.5,0,1)[...,None]
        reg=cv[y0:y0+2*q,x0:x0+2*q]; reg[:]=reg*(1-al)+e*al
    st=cv2.resize(cv,None,fx=.7/SS,fy=.7/SS,interpolation=cv2.INTER_AREA); p=Pic(W,H); a,b=st.shape[:2]; p.c[170:170+a,45:45+b]=st
    # FRP bars in the front row beside the steel, cover blocks behind them
    def fit(l,x,w,y):
        ys,xs=np.where(l[...,3]>.6); k=w/(xs.max()-xs.min()); p.put(l,x-xs.min()*k,y-ys.max()*k,k)
    fit(cut(read('Cement Cover Block/Concrete cover blocks bulk.png'),300),1122,300,468); fit(cut(read('FRP Bar/FRP rod bundles stacked.png'),300),1068,392,858); p.save('structural')
if want('tools'):
    # A 3 x 3 grid, nothing overlapping. The first two rows stay clear of the tile title; loose pieces sit in the last row.
    h=cut(read('Hoe/Colourful fawda with built-in handle display.png'),300); sh=cut(read('Shovel/Tata and SR shovels stock display.png'),300)
    pk=cut(read('Pickaxe/Pickaxe heads and handles wholesale display.png'),200); hm=cut(read('Sledge Hammer/SR blue sledge hammer heads wholesale display.png'),200); cb=cut(read('Crowbar/Black sabbal bars with orange tips bulk.png'),200)
    yy,xx=np.mgrid[:1254,:1254]
    def above(l,b,soft=16): return l*np.where(l[...,3]<.6,np.clip((b-yy)/soft,0,1),yy<b)[...,None]
    def below(l,b,soft=60): return l*np.where(l[...,3]<.6,np.clip((yy-b-6)/soft,0,1),yy>=b)[...,None]
    b1=np.interp(xx,[0,160,300,470,488,640,646,1254],[690,686,670,650,625,628,662,668]); b2=np.interp(xx,[69,660,1000,1070],[804,764,717,704])
    pks=above(pk,b1); one=above(below(pk,b1),b2); n,lb,st,_=cv2.connectedComponentsWithStats((one[...,3]>.6).astype(np.uint8)); m=cv2.dilate((lb==1+st[1:,4].argmax()).astype(np.uint8),np.ones((3,3))); one=one*((m>0)|((yy>715)&(one[...,3]<.6)))[...,None]; hd=below(pk,b2,14)
    b=np.where(xx<740,860,832); hms=above(hm,np.where(xx<700,845,826)); lo=below(hm,b)
    b=np.interp(xx,[0,900,980,1254],[1000,991,993,1015]); cbs=above(cb,b); bars=below(cb,b)
    p=Pic(1600,1190)
    def fit(l,x,w,y):
        ys,xs=np.where(l[...,3]>.6); k=w/(xs.max()-xs.min()); p.put(l,x-xs.min()*k,y-ys.max()*k,k)
    for l,x,w,y in [(h,152,445,462),(sh,612,405,462),(cbs,1034,412,462),(pks,152,430,750),(hms,612,405,750),(hd,1034,412,750),(one,160,420,1035),(lo,612,405,1035),(bars,1034,412,1035)]: fit(l,x,w,y)
    p.save('tools')
if want('perforated'):
    r=read('Perforated Sheet/Perforated steel rolls and sheet panels.png'); p=Pic(1720,1290); p.put(cut(r,300),233,8,1.0); p.save('perforated')
