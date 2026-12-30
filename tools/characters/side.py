"""الجسد من الجانب، ووجهه إلى يسار الصورة، لكل جسد أساسي: أجزاء بمنحنيات أمامية وخلفية على صفوف الواجهة نفسها. يستعمله make.py."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.interpolate import PchipInterpolator as PC, splprep, splev
W,H,AX=133,237,66.5
C4=ndi.generate_binary_structure(2,1);C8=np.ones((3,3))
# y: أمام، خلف (نحيل)
BODY=[(42,-4,10),(48,-5.6,9.6),(54,-6,9.2),(58,-6.4,9.8),(61,-7,10.8),(65,-9,12.6),(70,-11.5,14),(77,-13.5,15),(84,-13.5,14.5),(92,-12,12.5),(100,-11,10.5),(107,-10.5,9.5),(114,-10.5,10.5),(121,-10,13),(128,-9.5,14.5),(134,-9.5,14),(141,-10,11.5),(150,-10,10.5),(160,-9.5,9),(169,-8.5,7),(175,-8.8,6),(181,-7.5,6.5),(189,-6.2,8.6),(197,-5.4,9),(206,-4.6,7.6),(215,-3.8,5.6),(222,-4,5),(227,-6,5.6)]
Y=np.array([k[0] for k in BODY],float)
def bump(y,c,s,a,p=2): return a*np.exp(-np.abs((y-c)/s)**p)
# إضافات كل جسد: (أمام أو خلف، مركز، اتساع، مقدار)، وعرض الذراع، والرقبة
B={
1:dict(f=[(78,9,.8)],b=[],arm=1.0),
7:dict(f=[(100,14,-1.3),(150,20,-.8)],b=[(128,11,-1.5),(100,12,-.6),(197,14,-.8)],arm=.9),
10:dict(f=[(76,12,2.0,3),(152,16,.8)],b=[(74,12,1.4),(129,10,.8),(195,12,.8)],arm=1.12),
2:dict(f=[(76,12.5,3.7,3.2),(100,16,1),(152,17,2)],b=[(72,14,3),(129,11,2),(152,15,1.2),(195,12,1.8),(57,5,1.2)],arm=1.34),
4:dict(f=[(79,12,4.4),(107,17.5,14.2,2.4),(90,10,1.5),(150,20,2.5)],b=[(74,16,3.6),(100,14,3.2),(129,12,4),(152,16,2.6),(195,13,1.8),(57,6,2.2)],arm=1.3),
6:dict(f=[(79,12,5.6),(107,17.5,12.4,2.4),(90,10,1.5),(150,20,3)],b=[(72,16,5.4),(100,14,3.6),(129,12,3.6),(152,16,2.8),(195,13,2.2),(57,6,3)],arm=1.5),
9:dict(f=[(81,7,2.4),(100,12,-1.2),(78,20,-1)],b=[(74,14,-2),(103,10,-1.3),(130,10,1.2)],arm=.82),
3:dict(f=[(81,7,3),(100,12,-1),(78,20,-.8)],b=[(74,14,-1.6),(103,10,-1.4),(130,11,2.2),(150,14,.8)],arm=.85),
8:dict(f=[(81,8,3.9),(110,12,1.4),(150,20,1.2)],b=[(74,14,-1),(103,9,-1),(131,12,3.3),(152,14,2.4),(195,13,.8)],arm=.95),
5:dict(f=[(81,8,3.8),(112,12,3),(150,20,2)],b=[(74,14,-.6),(103,9,-.4),(131,13,4.4),(153,15,3.4),(195,13,1.4)],arm=1.0),
11:dict(f=[(78,20,-1.4),(106,10,.4),(150,24,-1)],b=[(74,18,-2),(128,12,-1.6),(195,14,-1)],arm=.84),
12:dict(f=[(78,16,1.2),(105,16,5.8,2.4),(150,20,1.4)],b=[(74,18,.4),(100,14,1.6),(129,12,1.6),(152,16,1.4),(195,13,.8)],arm=1.12),
}
def rows(yk,fk,bk,y0,y1):
    m=np.zeros((H,W),bool);f=PC(yk,fk);b=PC(yk,bk);x=np.arange(W)-AX
    for y in range(y0,y1+1):
        m[y]=(x>=f(y)-.01)&(x<=b(y)+.01)
    return m
def blob(pts):
    """منحنى مغلق ناعم يمر بالنقاط"""
    p=np.array(pts+[pts[0]],float);t,_=splprep([p[:,0]+AX,p[:,1]],s=0,per=1);u=np.linspace(0,1,400);X,Yy=splev(u,t)
    im=Image.new('L',(W*8,H*8));ImageDraw.Draw(im).polygon([(a*8+4,b*8+4) for a,b in zip(X,Yy)],fill=255)
    return np.array(im.resize((W,H),Image.BOX))>127
HEAD=[(-1,19),(-7.5,20.4),(-12.2,24),(-14.8,29.5),(-15,34),(-14.4,37.2),(-15.6,40.6),(-17,43),(-15,44.8),(-15,47),(-14.2,49.4),(-13.6,52.4),(-11,54.2),(-6.5,53.4),(-1.5,51),(4,49.5),(10,46.8),(14,40),(14.8,32),(12.5,24.5),(6.5,20)]
def smooth(m):
    for _ in range(3):
        n=ndi.convolve(m.astype(int),C4.astype(int)-np.pad([[1]],1),mode='constant');m=(m|(n>=3))&~(m&(n<=1))
    return m
def edges(m): return m&~ndi.binary_erosion(m,structure=C4)
def sh(m,dx,dy):
    o=np.zeros_like(m);ys,xs=np.where(m);ys=ys+dy;xs=xs+dx;k=(xs>=0)&(xs<W)&(ys>=0)&(ys<H);o[ys[k],xs[k]]=1;return o
def tone(m,back=2,line=1):
    """درجات الجزء: أساس، وظل على الظهر بدرجتين، كما في الواجهة"""
    a=np.full((H,W),-1,np.int8);a[m]=0;i=m&~edges(m)
    a[m&~sh(m,-(back+1),0)]=1;a[m&~sh(m,-line-1,0)]=2;return a
def foot(dx,lift):
    p=[(-5.5,221),(-8.5,225),(-14,228),(-19,230),(-20.5,232),(-19,233.4),(-8,233.4),(0,233.2),(5,233.4),(7.6,232),(7.6,228.5),(5.4,223),(0,220)]
    return blob([(x+dx,y-lift) for x,y in p])
def make(k,lay=None):
    """lay: قاموس يُملأ بالطبقات (البعيدة، والجسد بلا ذراع، والذراع، والرأس) لتقطيعها في bones.py"""
    q=B[k];fr=np.array([r[1] for r in BODY],float);bk=np.array([r[2] for r in BODY],float)
    yy=np.arange(42,228.);F=PC(Y,fr)(yy);K=PC(Y,bk)(yy)
    for t in q['f']:F-=bump(yy,*t)
    for t in q['b']:K+=bump(yy,*t)
    kid=k in(11,12)
    x=np.arange(W)-AX;body=np.zeros((H,W),bool)
    for i,y in enumerate(yy.astype(int)):body[y]=(x>=F[i])&(x<=K[i])
    leg=body.copy();leg[:124]=0
    near=smooth(body|foot(0,0));
    far=np.zeros_like(leg)
    for y in range(128,H):
        d=int(round(4*np.clip((y-128)/26,0,1)));far[y,:W-4]=leg[min(y+(y>190),H-1),d:W-4+d]
    far=smooth(far|foot(-4,2))
    head=smooth(blob(HEAD))
    # الذراع: من الكتف، والمرفق إلى الخلف قليلًا، والقبضة أمام الورك
    w=q['arm'];ya=np.array([63,67,73,80,88,97,103,110,118,126]);ce=np.array([1.5,1.6,1.8,2.2,2.7,3.0,2.6,1.4,-.4,-2.2]);hw=np.array([3.2,5.0,5.6,5.3,4.8,4.3,4.6,4.3,3.6,2.9])*w
    if k in(9,3,8,5,11):hw[:4]*=.93
    arm=rows(ya,ce-hw,ce+hw,63,126)
    hs=.92 if k in(9,3,11) else 1.0
    hand=blob([(-3.0+a*hs,134+b*hs) for a,b in[(-2.6,-9),(-4.6,-5),(-5.4,0),(-4.8,4.5),(-3.4,8),(-.6,9.6),(2.2,8.2),(3.6,3),(3.6,-3),(2.8,-9)]])
    arm=smooth(arm|hand)
    out=np.full((H,W),-1,np.int8)
    def put(a,ln=None):
        m=a>=0;e=edges(m)
        if ln is not None: # خط بين الجزء وما تحته
            hit=e&ndi.binary_dilation(out>=0,structure=C4);out[m]=a[m];out[hit]=ln[hit] if hasattr(ln,'shape') else ln
        else:out[m]=a[m]
    fa=tone(far,3,1);fa[fa>=0]+=1;fa[fa==1]=1;put(fa)
    t=tone(near,3,1);
    gap=far&~near&ndi.binary_dilation(near,structure=C4);put(t);out[gap&(np.arange(H)[:,None]>132)]=4
    # تفاصيل الجذع
    yl=lambda y:int(round(F[int(y)-42]+AX))
    yr=lambda y:int(round(K[int(y)-42]+AX))
    def ln(p,c):
        for (x0,y0),(x1,y1) in zip(p,p[1:]):
            n=int(max(abs(x1-x0),abs(y1-y0),1))
            for i in range(n+1):
                X,Yv=int(round(x0+(x1-x0)*i/n)),int(round(y0+(y1-y0)*i/n))
                if near[Yv,X]:out[Yv,X]=c
    b=yl(86)
    ln([(yl(63)+2,63),(yl(64)+5,62)],2)                       # الترقوة
    if k in(2,10,1,7): ln([(yl(85)+1,85),(yl(85)+5,86),(yl(84)+8,84)],3 if k==2 else 2)
    if k in(3,9,8,5): ln([(yl(87)+1,87),(yl(87)+4,88),(yl(86)+7,86)],3 if k in(8,5) else 2)
    if k in(4,6,12):
        ln([(yl(90)+1,90),(yl(90)+5,91),(yl(89)+8,89)],3 if k!=12 else 2)
        yb=121 if k!=12 else 119;ln([(yl(yb),yb),(yl(yb)+5,yb+1),(yl(yb)+10,yb),(yl(yb)+14,yb-2)],3 if k!=12 else 2)
    if k==7:
        for j,y in enumerate((87,90,93,96)):ln([(yl(y)+2,y+1),(yl(y)+7,y-1)],1 if j%2 else 2)
    if k==2:
        for y in(93,99,106):ln([(yl(y)+1,y),(yl(y)+4,y)],2)
        ln([(yl(150)+7,142),(yl(155)+8,158),(yl(166)+5,167)],1)
    if k==10:
        for y in(95,102):ln([(yl(y)+1,y),(yl(y)+3,y)],1)
    ln([(yl(128)+1,124),(yl(130)+5,129)],1 if kid else 2)       # ثنية الورك
    ln([(yr(141)-1,141),(yr(141)-5,142),(yr(140)-8,141)],3 if k in(4,6,5,8) else 2) # أسفل الإلية
    ln([(yl(171)+1,171),(yl(172)+3,173),(yl(178)+3,177),(yl(179)+1,179)],2);ln([(yl(178)+2,178),(yl(178)+5,177)],1) # الركبة
    ln([(yr(174)-1,174),(yr(175)-3,175)],2)
    ln([(yr(192)-4,188),(yr(200)-4,203)],1)
    ln([(int(AX)+1,223),(int(AX)+2,224)],2)                      # الكاحل
    for tx in(-17,-15): ln([(int(AX+tx),232),(int(AX+tx),232)],3)
    # الرأس فوق الرقبة، وظلّ الذقن
    a=np.full((H,W),-1,np.int8);a[head]=0;yy2,xx=np.mgrid[:H,:W]
    cap=head&~(((xx-(AX-3.5))/13.5)**2+((yy2-39)/14.5)**2<1)&(yy2<40);a[cap]=1
    a[head&(xx>AX+9)&(yy2>=30)]=1;a[head&(xx>AX+5)&(yy2>=46)]=1
    n=ndi.binary_dilation(head,structure=C4)&near&~head;out[head]=a[head];out[n&(xx<AX+6)]=4;out[n&(xx>=AX+6)]=2
    for y in range(50,60):
        for X in range(W):
            if near[y,X] and not head[y,X] and out[y,X] in(0,1,2) and X<AX+5 and y<57-((X-AX)>0)*2 and head[max(0,y-4):y,X].any():out[y,X]=3
    # الأذن
    ear=["..2222.","..2002.",".20042.",".20442.",".20342.",".2004..","..204..","...2..."]
    for j,r in enumerate(ear):
        for i,c in enumerate(r):
            if c!='.':out[34+j,int(AX)+1+i]=int(c)
    if lay is not None:lay.update(bare=out.copy(),far=fa,near=near,head=head,arm=arm)
    # الذراع
    t=tone(arm,2,0);t[(t>=0)&(np.arange(H)[:,None]>=0)&~sh(arm,-1,0)]=2
    e=edges(arm);out[arm]=t[arm];lin=e&(np.arange(H)[:,None]>=69)&near;out[lin]=4
    top=e&(np.arange(H)[:,None]<69)&(np.arange(H)[:,None]>=65)&near;out[top]=2
    top2=e&(np.arange(H)[:,None]<65)&near;out[top2]=0
    ys=int(np.clip(98,0,H));cx=int(AX+3)
    out[98,cx+1:cx+3]=2;out[99,cx+2]=2
    hx=int(round(AX-2.6))
    for y,d,c in[(129,-1,2),(130,-2,2),(131,-2,3),(132,-2,3),(133,-2,4),(134,-3,4),(135,-3,4),(136,-4,3),(137,0,2),(138,0,3),(139,0,3),(140,0,3),(141,0,2)]:out[y,hx+d]=c
    if k in(2,10,6): 
        for y,d in((78,-1),(79,0),(80,1)):out[y,int(AX+2)+d]=2 if k==2 else 1
    m=out>=0;out[edges(m)]=6
    return out
