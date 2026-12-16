#!/usr/bin/env python3
# مولّد أشجار الصفصاف (v63): يقرأ أشكال الأشجار التسعة من الصورة المرجعية tools/ref/willow_shapes.png
# ويرسم كل شجرة بكسلًا بكسلًا بدقة البيوت والعشب (بكسل = نصف وحدة عالم): تاج من خيوط متدلية منفصلة
# عليها أوراق صغيرة، ستائر مضاءة من اليمين، جذع وأغصان من المرجع.
# المخرجات: Thornfield/trees/<state>.png (أطلس: الأشكال التسعة جنبًا إلى جنب) و<state>_w1/_w2 لإطاري الرياح،
# وجدول المواضع يُطبع JSON لينسخ إلى TREE_SHAPES في اللعبة.
# التشغيل: python3 tools/gen_trees.py   (يحتاج numpy و Pillow)
import numpy as np, json, os, sys
from collections import deque
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF=os.path.join(ROOT,'tools','ref','willow_shapes.png')
OUT=os.path.join(ROOT,'Thornfield','trees')
S=0.75   # بكسل المرجع -> بكسل اللعبة

def blur(a,s):
    r=int(s*3)+1; k=np.exp(-np.arange(-r,r+1)**2/(2*s*s)); k/=k.sum()
    a=np.apply_along_axis(lambda v:np.convolve(np.pad(v,r,mode='edge'),k,'valid'),0,a)
    return np.apply_along_axis(lambda v:np.convolve(np.pad(v,r,mode='edge'),k,'valid'),1,a)
def down(a,W,H):
    # area average from ref grid to game grid
    h,w=a.shape; out=np.zeros((H,W))
    ys=np.linspace(0,h,H+1); xs=np.linspace(0,w,W+1)
    ci=np.cumsum(np.cumsum(np.pad(a,((1,0),(1,0))),0),1)
    def S_(y0,x0,y1,x1):
        return ci[y1,x1]-ci[y0,x1]-ci[y1,x0]+ci[y0,x0]
    yi=np.round(ys).astype(int); xi=np.round(xs).astype(int)
    for j in range(H):
        for i in range(W):
            y0,y1,x0,x1=yi[j],max(yi[j+1],yi[j]+1),xi[i],max(xi[i+1],xi[i]+1)
            out[j,i]=S_(y0,x0,y1,x1)/((y1-y0)*(x1-x0))
    return out
def rng(seed): return np.random.default_rng(seed)
def vnoise(W,H,cell,seed):
    r=rng(seed); gw=W//cell+3; gh=H//cell+3; G=r.random((gh,gw))
    y,x=np.mgrid[0:H,0:W]/cell; x0=x.astype(int); y0=y.astype(int); fx=x-x0; fy=y-y0
    fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy)
    a=G[y0,x0]; b=G[y0,x0+1]; c=G[y0+1,x0]; d=G[y0+1,x0+1]
    return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy
def prep(o):
    g=o['g'].astype(float); F=o['F'].copy(); yb=o['yb']
    # inside the crown only the darkest core counts as branch (dense leaf overlaps are not bark)
    core=g<38
    # keep only sizeable core components as seeds, then grow 2px into the antialiased rim (g<46)
    lab=np.zeros(core.shape,int); n=0; hh,ww=core.shape
    for y0_ in range(hh):
        for x0_ in range(ww):
            if core[y0_,x0_] and not lab[y0_,x0_]:
                n+=1; st=[(y0_,x0_)]; lab[y0_,x0_]=n; pts=[]
                while st:
                    a,b=st.pop(); pts.append((a,b))
                    for da,db in ((1,0),(-1,0),(0,1),(0,-1)):
                        na,nb=a+da,b+db
                        if 0<=na<hh and 0<=nb<ww and core[na,nb] and not lab[na,nb]: lab[na,nb]=n; st.append((na,nb))
                if len(pts)<30:
                    for a,b in pts: core[a,b]=False
    trunk=core.copy(); rim=g<46
    for _ in range(2):
        gr=trunk.copy(); gr[1:]|=trunk[:-1]; gr[:-1]|=trunk[1:]; gr[:,1:]|=trunk[:,:-1]; gr[:,:-1]|=trunk[:,1:]
        trunk=gr&rim
    # ground blob removal: below yb keep a flaring cone of the trunk at yb
    cols=np.nonzero(trunk[yb])[0]
    for r in range(yb+1,trunk.shape[0]):
        d=r-yb
        keep=np.zeros(trunk.shape[1],bool)
        if d<=4 and len(cols):
            lo=max(cols.min()-d,0); hi=cols.max()+d+1; keep[lo:hi]=True
        trunk[r]&=keep
        F[r]=np.where(keep,F[r],0)
    fol=np.where(trunk,0,F)
    # crop vertical extent
    h,w=g.shape
    W=int(round(w*S)); H=int(round(h*S))
    nt=down((~trunk).astype(float),W,H)
    Tf=down(trunk.astype(float),W,H)
    C=down(fol,W,H)/np.maximum(nt,0.05)
    return C,Tf,W,H,yb


def extract():
    """يفصل الأشجار التسع عن خلفية المرجع: F = كثافة الورق (0..1)، g = الرمادي (الجذع أسود)"""
    g=np.asarray(Image.open(REF).convert('L')).astype(float); h,w=g.shape
    yy,xx=np.mgrid[0:h,0:w]; X=xx/w-0.5; Y=yy/h-0.5
    A=np.stack([np.ones_like(X),X,Y,X*X,Y*Y,X*Y,X**4,Y**4,X*X*Y*Y],-1).reshape(-1,9)
    v=g.reshape(-1); keep=np.ones_like(v,bool)
    for _ in range(8):
        c,*_=np.linalg.lstsq(A[keep],v[keep],rcond=None); keep=v>A@c-4
    bg=(A@c).reshape(h,w); F=np.clip((bg-g)/(bg-28),0,1)
    m=F>0.06; lab=np.zeros((h,w),int); n=0; comps=[]
    for y in range(h):
        for x in range(w):
            if m[y,x] and not lab[y,x]:
                n+=1; q=deque([(y,x)]); lab[y,x]=n; cnt=0; x0=x1=x; y0=y1=y
                while q:
                    a,b=q.popleft(); cnt+=1; x0=min(x0,b); x1=max(x1,b); y0=min(y0,a); y1=max(y1,a)
                    for da,db in ((1,0),(-1,0),(0,1),(0,-1)):
                        na,nb=a+da,b+db
                        if 0<=na<h and 0<=nb<w and m[na,nb] and not lab[na,nb]: lab[na,nb]=n; q.append((na,nb))
                comps.append((n,cnt,x0,y0,x1,y1))
    big=[c for c in comps if c[1]>3000 and c[3]<480]   # بلا شريط التظليل أسفل الصورة
    big.sort(key=lambda c:(round(c[3]/150),c[2]))
    trees=[]
    for (n,cnt,x0,y0,x1,y1) in big:
        if x1-x0>300:  # الشجرتان 6 و9 متلامستان في المرجع: نفصلهما بخط
            lim=np.where(xx<530,10**6,np.where(xx<600,310-(xx-530)*42/70,268))
            m6=(lab==n)&(yy<lim)&(yy<325); m9=(lab==n)&~(yy<lim)
            for mm in (m6,m9):
                ys,xs=np.nonzero(mm); trees.append((mm,xs.min(),ys.min(),xs.max(),ys.max()))
        else: trees.append((lab==n,x0,y0,x1,y1))
    order=[0,1,2,3,4,5,7,8,6]   # بترقيم المرجع 1..9
    out=[]
    for k in order:
        mm,x0,y0,x1,y1=trees[k]; sl=(slice(y0-3,y1+4),slice(x0-3,x1+4))
        o=dict(F=np.where(mm[sl],F[sl],0),g=np.where(mm[sl],g[sl],255))
        t=o['g']<45; wid=t.sum(1); yl=np.nonzero(t.any(1))[0].max(); ref=np.median(wid[yl-26:yl-15]); yb=yl
        for r in range(yl-14,yl+1):
            if wid[r]>1.6*ref: yb=r-1; break
        o['yb']=int(yb); out.append(o)
    return out
# 7-step ramps measured from willow photos (muted yellow-green), hue-shifted: cool darks, warm lights
R={
 'summer': [(20,34,32),(32,50,36),(52,74,40),(88,112,50),(124,148,66),(160,180,88),(194,206,124)],
 'spring': [(24,40,36),(38,60,40),(62,90,44),(104,134,56),(142,170,72),(180,202,96),(212,226,136)],
 'autumn': [(48,38,34),(74,56,36),(108,82,40),(152,118,48),(188,150,60),(216,182,84),(238,212,126)],
 'kautumn':[(28,38,34),(44,56,38),(68,80,42),(108,116,54),(144,146,70),(176,174,92),(204,200,124)],
 'kwinter':[(22,32,36),(34,48,46),(50,66,54),(76,96,68),(104,124,86),(134,152,108),(166,180,136)],
}
BARK=[(38,29,30),(58,43,36),(82,62,45),(112,88,60)]
TWIG=[(66,54,42),(98,82,58),(136,116,76)]
SNOW=[(176,186,206),(212,220,232),(240,244,250)]

def skeleton(idx):
    global TT
    o=TT[idx]; C,Tf,W,H,yb=prep(o)
    seed=idx*101+7
    trunk=Tf>0.42
    fol=(C>0.2)&~trunk
    for _ in range(2): fol|=(blur(fol.astype(float),1.4)>0.55)&~trunk
    env=fol|trunk
    # keep only the trunk part connected to the base (drop floating bits)
    tl=trunk.copy(); keep=np.zeros_like(tl)
    yb_=np.nonzero(tl)[0].max(); st=[(yb_,np.nonzero(tl[yb_])[0][0])]; keep[st[0]]=True
    while st:
        a,b=st.pop()
        for da in (-1,0,1):
            for db in (-1,0,1):
                na,nb=a+da,b+db
                if 0<=na<H and 0<=nb<W and tl[na,nb] and not keep[na,nb]: keep[na,nb]=True; st.append((na,nb))
    tl=keep
    anyc=fol.any(0); top=np.where(anyc,fol.argmax(0),H); bot=np.where(anyc,H-1-fol[::-1].argmax(0),0)
    ys=np.arange(H)[:,None]; ctop=top.min(); cbot=bot.max()
    depth=(ys-ctop)/max(cbot-ctop,1)
    # coarse light from top-right on the envelope
    def litf(sg):
        gy,gx=np.gradient(blur(np.where(env,np.maximum(C,0.2),0),sg))
        l=-(gx*0.7-gy*0.7); return l/(np.percentile(np.abs(l[fol]),92)+1e-6)
    lit=0.55*litf(1.2)+0.45*litf(3.5)
    Cb=blur(C,1.5)
    # bark shading: left edge dark, right edge lit
    bi=np.ones((H,W),int)
    for y in range(H):
        xs=np.nonzero(tl[y])[0]
        if not len(xs): continue
        for rn in np.split(xs,np.nonzero(np.diff(xs)>1)[0]+1):
            wd=len(rn)
            for k,x in enumerate(rn):
                t=(k+0.5)/wd
                bi[y,x]=0 if (k==0 and wd>2) else (3 if k==wd-1 and wd>1 else (2 if t>0.62 else 1))
    g_=vnoise(W,H,3,seed+9); bi=np.where(tl&(bi==1)&(g_>0.72),0,bi)
    # branch arches from trunk to crown dome
    r=rng(seed+5); ty,tx=np.nonzero(tl); brw=np.zeros((H,W),int)
    xsel=[x for x in range(W) if anyc[x]]
    for x in xsel[r.integers(0,4)::5]:
        yT=top[x]+2; cand=ty>yT+6
        if not cand.any(): continue
        d=(tx[cand]-x)**2+(ty[cand]-yT)**2*0.5; k=np.argmin(d); sx,sy=tx[cand][k],ty[cand][k]
        cx,cy=sx+(x-sx)*0.15,yT-2; L_=int(abs(x-sx)+abs(yT-sy))*2+2
        for i in range(L_+1):
            t=i/L_
            px=(1-t)**2*sx+2*(1-t)*t*cx+t*t*x; py=(1-t)**2*sy+2*(1-t)*t*cy+t*t*yT
            xi,yi=int(round(px)),int(round(py))
            if 0<=xi<W and 0<=yi<H:
                wd=2 if t<0.45 else 1; brw[yi,xi]=max(brw[yi,xi],wd)
                if wd==2 and xi+1<W: brw[yi,xi+1]=max(brw[yi,xi+1],1)
    br=(brw>0)&~tl
    # curtains: each hump of the crown top is one hanging curtain; u = 0 (left edge) .. 1 (right edge)
    tt=np.where(anyc,top,np.nan); idxs=np.nonzero(anyc)[0]
    ts=np.interp(np.arange(W),idxs,tt[idxs]); k_=np.exp(-np.arange(-6,7)**2/8.0); k_/=k_.sum()
    ts=np.convolve(np.pad(ts,6,mode='edge'),k_,'valid')
    val=[idxs[0]]+[x for x in range(idxs[0]+2,idxs[-1]-1) if ts[x]>=ts[x-1] and ts[x]>ts[x+1] and x-0>0]+[idxs[-1]]
    vv=[val[0]]
    for x in val[1:]:
        if x-vv[-1]>=7: vv.append(x)
    vv[-1]=idxs[-1]
    u=np.zeros(W)
    for a_,b_ in zip(vv[:-1],vv[1:]): u[a_:b_+1]=(np.arange(a_,b_+1)-a_)/max(b_-a_,1)
    return dict(u=u,Cb=Cb,W=W,H=H,seed=seed,fol=fol,tl=tl,bi=bi,br=br,anyc=anyc,top=top,bot=bot,depth=depth,lit=lit,cx=(np.nonzero(tl)[1].mean()))

def strands(S,dens,seed):
    """per column a few strands hanging from the local crown top, lengths random -> dense top, airy tips"""
    r=rng(seed); out=[]
    W,H,top,bot,anyc=S['W'],S['H'],S['top'],S['bot'],S['anyc']
    for layer,n in ((0,dens[0]),(1,dens[1])):
        for x in range(W):
            if not anyc[x]: continue
            span=bot[x]-top[x]
            if span<3: continue
            for _ in range(int(n)+(1 if r.random()<n-int(n) else 0)):
                y0=top[x]+int(r.integers(0,3))+(1 if layer==0 else 0)
                L=r.uniform(0.18,1.0)**0.8
                y1=min(bot[x], y0+int(span*L))
                out.append(dict(x=x,y0=y0,y1=y1,drift=(1 if x>S['cx'] else -1)*r.uniform(0,1.2),
                    layer=layer,tone=r.normal(0,0.4),sway=r.uniform(0.6,1.4),node=int(r.integers(0,3)),side=int(r.choice([-1,1]))))
    r.shuffle(out)
    return out

# إطارات الرياح: سعة ميل أطراف الخيوط (1 يمين كامل، 2 يسار كامل، 3 و4 نصف ميل) — اللعبة تمرّ عليها بموجة جيبية بطيئة
WIND_A={1:1.0,2:-1.0,3:0.5,4:-0.5}
def draw_strands(img,S,sts,ramp,frame,leafy=True,leafp=0.42,twig=False,drop=None):
    W,H=S['W'],S['H']; P=np.array(ramp,np.uint8) if ramp is not None else None
    fol=S['fol']; lit=S['lit']; depth=S['depth']
    for s in sts:
        n=s['y1']-s['y0']
        if n<1: continue
        for k in range(n+1):
            y=s['y0']+k; f=k/max(n,1)
            x=s['x']+int(round(s['drift']*f**1.6))
            if frame: x+=int(round(WIND_A[frame]*s['sway']*max(0,f-0.25)/0.75))
            if not (0<=x<W and 0<=y<H): continue
            if not fol[y,min(max(x,0),W-1)] and not (k<n*0.85): continue
            if twig:
                img[y,x,:3]=TWIG[2 if (k%6==0) else 1] if s['layer'] else TWIG[0 if k%5 else 1]; img[y,x,3]=255
                continue
            uu=S['u'][x]; base=(3.3 if s['layer'] else 1.4)+s['tone']+0.9*np.clip(lit[y,x],-1,1)+0.8*(0.45-depth[y,0])+1.6*(uu-0.45)-(1.0 if min(uu,1-uu)<0.08 else 0)
            node=((k+s['node'])%3==0)
            t=base+(0.8 if node else 0)+(0.8 if (k<3 and lit[y,x]>0) else 0)-(0.6*f if s['layer']==0 else 0)+(0.5 if k>n-3 else 0)
            img[y,x,:3]=P[int(np.clip(round(t),0,6))]; img[y,x,3]=255
            # small leaves on alternating sides at nodes
            if node and leafy:
                sd=s['side'] if ((k+s['node'])//3)%2 else -s['side']
                xx=x+sd
                rr=((s['x']*31+k*17)%100)/100
                if 0<=xx<W and rr<leafp*2 and (fol[y,xx] or rr<0.2):
                    img[y,xx,:3]=P[int(np.clip(round(t-0.6+(0.8 if sd>0 else 0)),0,6))]; img[y,xx,3]=255

def render(idx,state,frame=0):
    S=skeleton(idx); W,H,seed=S['W'],S['H'],S['seed']
    img=np.zeros((H,W,4),np.uint8)
    ramp={'autumn_half':R['autumn'],'kwinter_snow':R['kwinter']}.get(state,R.get(state))
    sts=strands(S,(1.3,0.85),seed+1)
    back=[s for s in sts if s['layer']==0]; front=[s for s in sts if s['layer']==1]
    def bark():
        tl,bi,br=S['tl'],S['bi'],S['br']
        BP=np.array(BARK,np.uint8)
        img[tl,:3]=BP[bi[tl]]; img[tl,3]=255
        brl=br.copy(); brl[:,:-1]&=~br[:,1:]
        img[br,:3]=BP[1]; img[br&brl,:3]=BP[2]; img[br,3]=255
    if state in ('bare','bare_snow'):
        r=rng(seed+3)
        draw_strands(img,S,[s for s in back if r.random()<0.35],None,frame,twig=True)
        bark()
        draw_strands(img,S,[s for s in front if r.random()<0.35],None,frame,twig=True)
    elif state=='autumn_half':
        r=rng(seed+3); kb=[s for s in back if r.random()<0.4]; kf=[s for s in front if r.random()<0.4]
        dropped=[s for s in front if s not in kf and r.random()<0.5]
        draw_strands(img,S,kb,ramp,frame,leafp=0.25)
        bark()
        draw_strands(img,S,dropped,None,frame,twig=True)
        for s in kf: s['y1']=s['y0']+int((s['y1']-s['y0'])*r.uniform(0.4,1))
        draw_strands(img,S,kf,ramp,frame,leafp=0.25)
    else:
        # shaded inner crown seen between the curtains
        P=np.array(ramp,np.uint8); top,bot=S['top'],S['bot']
        ysg=np.arange(H)[:,None]; rel=(ysg-top[None,:])/np.maximum(bot-top,1)[None,:]
        Nb=vnoise(W,H,3,seed+31)
        bd=S['fol']&(S['Cb']>0.45)&(rel>0.04)&(rel<0.8)&(Nb>0.3-0.3*(0.8-rel))
        bidx=np.where(S['lit']>0.4,1,0)
        img[bd,:3]=P[bidx[bd]]; img[bd,3]=255
        draw_strands(img,S,back,ramp,frame)
        bark()
        draw_strands(img,S,front,ramp,frame)
    if state in ('bare_snow','kwinter_snow'):
        al=img[...,3]>0; N=vnoise(W,H,4,seed+21)
        run=np.zeros(al.shape,int)
        for y in range(H): run[y]=np.where(al[y],(run[y-1] if y else 0)+1,0)
        SP=np.array(SNOW,np.uint8)
        if state=='bare_snow':
            tl=S['tl']|S['br']
            c1=tl&(run==1); c2=S['tl']&(run==2)&(N>0.45)
            img[c1,:3]=SP[2]; img[c2,:3]=SP[1]
        else:
            top,bot=S['top'],S['bot']
            rel=(np.arange(H)[:,None]-top[None,:])/np.maximum(bot-top,1)[None,:]
            # thick cap on each curtain hump, lit side brightest
            up=al&(run<=2+(N>0.45))&(rel<0.35)
            sidx=np.where(run==1,2,np.where(S['u'][None,:]>0.45,1,0)*np.ones((H,1),int))
            img[up,:3]=SP[sidx[up]]
            # snow caught on the strands below: sparse dabs, thinning downwards
            hsh=((np.arange(W)[None,:]*73+np.arange(H)[:,None]*151)%97)/97
            dab=al&~up&(hsh<0.28*(1-rel))&(rel<0.8)&(N>0.35)
            img[dab,:3]=SP[np.where(hsh<0.12*(1-rel),2,1)[dab]]
    return img


def save_indexed(A,path):
    """PNG مفهرس (لوحة ألوان + شفافية): نفس الألوان بالضبط وحجم أصغر بكثير"""
    op=A[...,3]>0; cols=np.unique(A[op][:,:3],axis=0); assert len(cols)<255,len(cols)
    lut={tuple(c):i+1 for i,c in enumerate(cols)}
    idx=np.zeros(A.shape[:2],np.uint8); ys,xs=np.nonzero(op)
    idx[ys,xs]=[lut[tuple(c)] for c in A[ys,xs,:3]]
    im=Image.fromarray(idx,'P'); pal=[0,0,0]+[int(v) for c in cols for v in c]
    im.putpalette(pal+[0]*(768-len(pal))); im.info['transparency']=0
    im.save(path,optimize=True,transparency=0)

LEAFY=['spring','summer','autumn','autumn_half','kautumn','kwinter','kwinter_snow']
STATES=LEAFY+['bare','bare_snow']
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
SHX,SHY,SHD=-0.45,0.10,0.45   # الظل: لكل وحدة ارتفاع ينزاح لليسار 0.45 ولتحت 0.10 (الشمس من اليمين مثل ظلال البيوت)، وعمق التاج 0.45 من نصف عرضه
BARKC=set(tuple(c) for c in BARK+TWIG+SNOW)
def shadow(im,ax,dref=None):
    """ظل الشجرة على الأرض من رسمها نفسه (الشمس من اليمين مثل ظلال البيوت).
    الجذع والأغصان: كل بكسل على ارتفاع z يقع ظله عند (x+SHX*z, القاعدة+SHY*z).
    التاج: بقعة بيضاوية تحت التاج منزاحة لليسار، كثافتها من كثافة خيوط العمود نفسه في الرسم
    (dref: كثافة الصيف المرجعية، فالتساقط يعطي ظلًا مخرّمًا أخف)، وبقع ضوء ناعمة بين الخيوط."""
    A=im[...,3]>0; h,w=A.shape; base=h-1
    bark=np.zeros_like(A)
    ys,xs=np.nonzero(A)
    for y,x in zip(ys,xs): bark[y,x]=tuple(im[y,x,:3]) in BARKC
    leaf=A&~bark
    mx=int(abs(SHX)*h)+6; my=int(SHD*w)+6
    H2,W2=h+2*my,w+mx+6
    S_=np.zeros((H2,W2))
    # التاج
    ly,lx=np.nonzero(leaf)
    if len(lx)>8:
        zc=base-np.mean(ly)                        # ارتفاع مركز التاج
        xl,xr=np.percentile(lx,2),np.percentile(lx,98)
        col=np.bincount(lx,minlength=w).astype(float)
        col=np.convolve(col,np.ones(5)/5,'same')
        ref=dref if dref is not None else col
        cx=(xl+xr)/2+SHX*zc; rx=(xr-xl)/2+1; ry=rx*SHD
        cy=base+SHY*zc+my-ry*0.25
        Y,X=np.mgrid[0:H2,0:W2]
        u=(X-mx-cx)/rx; v=(Y-cy)/ry; r2=u*u+v*v
        xsrc=np.clip(np.round(X-mx-SHX*zc).astype(int),0,w-1)   # العمود المصدر في الرسم
        dens=np.clip(col[xsrc]/max(1,np.percentile(ref[ref>0],70)),0,1)**0.6
        N=vnoise(W2,H2,3,int(w*7+h))
        lump=np.clip((r2<1)*(1-r2**3),0,1)
        S_=np.maximum(S_,lump*dens*(0.55+0.6*N))
    # الجذع والأغصان
    BK=set(map(tuple,BARK))
    for y,x in zip(*np.nonzero(bark)):
        z=base-y; sx=int(round(x+SHX*z))+mx; sy=int(round(base+SHY*z))+my
        if tuple(im[y,x,:3]) in BK:
            S_[sy,sx]=1
            if z<4: S_[sy+1,sx]=1
        else: S_[sy,sx]+=0.3   # الأغصان الرفيعة: ظل خفيف لا يظهر إلا حيث تتراكم
    th=B4[np.arange(H2)[:,None]%4,np.arange(W2)[None,:]%4]
    M=S_>0.5+0.18*(th-0.5)
    return M,mx,my,col if len(lx)>8 else None

def trunk_runs(im,ax):
    """الجذع عند الأرض (لصدّ المشي): مقاطع البكسلات البنية في الصفوف الستة السفلى، مع اتساع القاعدة والجذور"""
    h=im.shape[0]; runs=[]
    cols=set()
    for y in range(h-6,h):
        for x in range(im.shape[1]):
            if im[y,x,3] and tuple(im[y,x,:3]) in set(map(tuple,BARK)): cols.add(x)
    cols=sorted(cols)
    for x in cols:
        if runs and x<=runs[-1][1]+3: runs[-1][1]=x   # فجوة 2 بكسل لا تُعبر
        else: runs.append([x,x])
    return [[int(a_-ax),int(b_-ax+1)] for a_,b_ in runs if b_-a_>=1]

if __name__=='__main__':
    TT=extract()
    os.makedirs(OUT,exist_ok=True)
    RECOLOR=['spring','autumn','kautumn','kwinter']   # نفس رسم الصيف بألوان أخرى: تُلوَّن في اللعبة من أطلس الصيف
    frames={}   # (state,frame) -> list of 9 images
    boxes=[]; shadows=[]; runs=[]
    for i in range(9):
        ims={}
        for s in STATES:
            if s in RECOLOR: continue
            for f in ((0,1,2,3,4) if s in LEAFY else (0,)):
                ims[(s,f)]=render(i,s,f)
        al=np.zeros(next(iter(ims.values())).shape[:2],bool)
        for im in ims.values(): al|=im[...,3]>0
        ys,xs=np.nonzero(al); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        bx=int(round(np.mean(np.nonzero(ims[('bare',0)][y1-1,:,3]>0)[0])))   # مرساة: منتصف قاعدة الجذع
        boxes.append(tuple(int(v) for v in (x0,y0,x1,y1,bx)))
        for k,im in ims.items(): frames.setdefault(k,[]).append(im[y0:y1,x0:x1])
        sh={}
        dref=None
        for k,st in (('leaf','summer'),('half','autumn_half'),('bare','bare')):
            r_=shadow(ims[(st,0)][y0:y1,x0:x1],bx-x0,dref); sh[k]=r_[:3]
            if k=='leaf': dref=r_[3]
        shadows.append(sh); runs.append(trunk_runs(ims[('bare',0)][y0:y1,x0:x1],bx-x0))
        print('shape',i+1,'size',x1-x0,y1-y0,'trunk',runs[-1],file=sys.stderr)
    Hh=max(b[3]-b[1] for b in boxes); xo=0; layout=[]
    for (x0,y0,x1,y1,bx) in boxes:
        w=x1-x0; h=y1-y0; layout.append(dict(x=xo,y=Hh-h,w=w,h=h,ax=bx-x0)); xo+=w+2
    W=xo-2
    for f_ in os.listdir(OUT):
        if f_.endswith('.png'): os.remove(os.path.join(OUT,f_))
    for (s,f),lst in frames.items():
        A=np.zeros((Hh,W,4),np.uint8)
        for L,im in zip(layout,lst): A[L['y']:L['y']+L['h'],L['x']:L['x']+L['w']]=im
        save_indexed(A,os.path.join(OUT,s+('' if f==0 else '_w%d'%f)+'.png'))
    # أطلس الظلال: نفس صندوق كل شكل في الثلاثة (ورق، تساقط، عارية). ox,oy = زاوية الظل نسبة لقاعدة الجذع
    sb=[]
    for i,sh in enumerate(shadows):
        U=None
        for k,(M,mx,my) in sh.items(): U=M.copy() if U is None else U|M
        ys,xs=np.nonzero(U); sb.append((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
    SH_=max(b[3]-b[1] for b in sb); xo=0; slay=[]
    for i,(a0,b0,a1,b1) in enumerate(sb):
        M,mx,my=shadows[i]['leaf']; L=layout[i]
        slay.append(dict(x=int(xo),y=0,w=int(a1-a0),h=int(b1-b0),ox=int(a0-mx-L['ax']),oy=int(b0-my-(L['h']-1))))
        xo+=a1-a0+2
    SW=int(xo-2)
    for k in ('leaf','half','bare'):
        A=np.zeros((SH_,SW,4),np.uint8)
        for i,(a0,b0,a1,b1) in enumerate(sb):
            M=shadows[i][k][0][b0:b1,a0:a1]; A[0:b1-b0,slay[i]['x']:slay[i]['x']+a1-a0][M]=(0,0,0,255)
        save_indexed(A,os.path.join(OUT,'shadow_'+k+'.png'))
    for L,S2,tr in zip(layout,slay,runs): L['s']=S2; L['tr']=tr
    print(json.dumps(dict(W=W,H=Hh,shapes=layout,ramps={k:[list(c) for c in R[k]] for k in ['summer']+RECOLOR})))
