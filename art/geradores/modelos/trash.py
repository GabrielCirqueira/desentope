from lib import *
random.seed(3)
done900=lambda n: done(n,900)
def leaf(L,Wd,m,vein,N=9,curl=.25,lob=0,cup=.25,stem=.25,sol=.006):
    vs=[];fs=[]
    for j in range(N):
        t=j/(N-1); w=Wd*(sin(PI*t**.75))**.8*(1+lob*(j%2)); w=max(w,.002); x=L*t; z=curl*L*sin(t*PI*.9)*.5
        vs+=[(x-L/2,-w,z+cup*w),(x-L/2,-w*.5,z+cup*w*.3),(x-L/2,0,z),(x-L/2,w*.5,z+cup*w*.3),(x-L/2,w,z+cup*w)]
    for j in range(N-1):
        for k in range(4): a=j*5+k; fs.append((a,a+1,a+6,a+5))
    mesh(vs,fs,m,sol)
    zz=lambda t:curl*L*sin(t*PI*.9)*.5+.004
    tube([(L*t-L/2,0,zz(t) if t>0 else -.0) for t in(-stem,0,.33,.66,.95)],.006*L/.3,vein,v=4,poly=True)
    for t in(.25,.45,.65):
        for s in(-1,1): w=Wd*(sin(PI*(t+.1)**.75))**.8*.75; rod((L*t-L/2,0,zz(t)),(L*(t+.14)-L/2,s*w,zz(t+.14)+cup*w*.75),.003*L/.3,vein,3)
leaf(.34,.12,C('leaf'),C('leaf2'),lob=.22); done900('trash/leaf-wide')
leaf(.36,.05,C('olive'),C('green3'),curl=.35); done900('trash/leaf-thin')
tube([(-.3,0,.03),(-.1,.03,.06),(.12,-.02,.05),(.33,.02,.1)],.013,C('bark'),v=6,res=3,taper=[1.2,1,.8,.4])
tube([(-.02,.01,.055),(.08,.12,.08),(.16,.19,.07)],.008,C('bark'),v=4,res=3)
for (x,y,z,a,m) in[(-.12,.09,.06,1.9,'olive'),(.1,-.1,.07,-1.2,'leaf'),(.22,.24,.08,.8,'green2'),(.4,.03,.11,.1,'olive'),(.24,-.08,.09,-.9,'leaf2')]:
    i=mark(); vs=[(0,0,0),(.06,-.03,.012),(.13,-.034,.02),(.2,0,.0),(.13,.034,.02),(.06,.03,.012),(.1,0,.03)]; mesh(vs,[(0,1,6),(1,2,6),(2,3,6),(3,4,6),(4,5,6),(5,0,6)],C(m),.005); xf(i,(x-.06*cos(a),y-.06*sin(a),z),(0,0,a),.95)
done900('trash/twig-leaves')
# sacos
def bag(m,m2,tie,sc=(1,1,.92),j=.055,torn=False):
    o=blob(.3,(0,0,.27),m,sc,j,3,ang=.5)
    def f(v):
        a=math.atan2(v.y,v.x); r=(v.x**2+v.y**2)**.5; k=1+.07*sin(a*7+v.z*6)*(.4+max(0,v.z)*2.2); z=max(v.z,-.24)
        t=max(0,(v.z-.12)/.18); q=1-.55*t**1.3; return (v.x*k*q,v.y*k*q,z+.05*t)
    deform(o,f)
o_=0
bag(C('black'),0,0)
lathe([(.075,.5),(.05,.545),(.052,.56),(.085,.6),(.12,.65),(.1,.655),(.045,.6)],C('black'),v=10); torus(.056,.014,(0,0,.552),C('red'),12,5)
for s in(-1,1): tube([(0,-.055,.553),(s*.05,-.09,.58),(s*.09,-.085,.545),(s*.05,-.07,.53)],.008,C('red'),v=4,res=2)
done900('trash/bag-black')
bag(C('white'),0,0)
for s in(-1,1): tube([(s*.05,-.02,.5),(s*.1,-.02,.62),(s*.17,0,.66),(s*.2,.02,.56),(s*.13,.02,.49)],.022,C('white'),v=6,res=3)
sph(.055,(0,0,.53),C('white'),8,6); 
for k in range(3): extr([(-.07+.02*k,-.012),(.07-.02*k,-.012),(.07-.02*k,.012),(-.07+.02*k,.012)],.004,C('green'),(0,-.318+.003*k,.33-k*.045),(-.05,0,0))
done900('trash/bag-white')
bag(C('blue3'),0,0)
extr([(-.12,-.08),(-.04,-.02),(.02,-.1),(.1,-.03),(.13,.07),(.03,.05),(-.03,.12),(-.09,.04)],.012,C('dark'),(0,-.292,.27),(-.05,0,0))
for (x,z,a) in[(-.12,.2,.6),(.13,.33,-.7),(-.04,.4,.2)]: extr([(-.035,0),(.035,0),(.0,.08)],.006,C('blue3'),(x,-.31,z),(-.5,a,0))
lathe([(.05,.0),(.05,.13),(.02,.17),(.02,.2)],C('green'),v=8,l=(.03,-.27,.2),rot=(1.2,.3,0)); box((.12,.05,.09),(-.05,-.3,.23),C('orange'),.008,(.2,.4,.3)); blob(.045,(.09,-.33,.03),C('red'),j=.05,sub=1); box((.13,.09,.012),(-.1,-.4,.01),C('cream'),0,(0,0,.5))
torus(.05,.013,(0,0,.53),C('yellow'),10,5); lathe([(.06,.5),(.045,.53),(.1,.61),(.085,.615)],C('blue3'),v=9); done900('trash/bag-torn')
# garrafas
bp=[(.05,.004),(.075,0),(.085,.02),(.08,.05),(.085,.08),(.085,.24),(.08,.27),(.085,.3),(.07,.36),(.035,.42),(.03,.44)]
def bottle(m=C('petg')):
    lathe(bp,m,v=14); lathe([(.034,.44),(.038,.442),(.038,.475),(.034,.48)],C('red'),v=14); lathe([(.0865,.115),(.0865,.215)],C('white'),v=14); lathe([(.0875,.14),(.0875,.19)],C('orange'),v=14); torus(.037,.004,(0,0,.438),m,14,4)
bottle(); done900('trash/bottle')
i=mark(); bottle(C('petb'))
def cr(v): t=v.z/.48; k=1-.5*math.exp(-((t-.42)/.17)**2)*(1+.35*sin(3*math.atan2(v.y,v.x)+9*t)); return (v.x*k+.05*sin(t*4),v.y*(k if k>.6 else k*1.15)+.02*sin(t*9),v.z*.82)
for o in cur[i:]: bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.transform_apply(); deform(o,cr)
xf(i,(0,0,.06),(X,0,.5)); done900('trash/bottle-crushed')
lathe([(.045,.0),(.052,.006),(.062,.03),(.062,.19),(.05,.215),(.05,.222),(.046,.222),(.044,.212)],C('steel'),v=18); lathe([(.0632,.035),(.0632,.185)],C('red'),v=18); lathe([(.0641,.08),(.0641,.14)],C('white'),v=18); torus(.012,.003,(0,-.016,.216),C('steel2'),8,4); box((.02,.03,.003),(0,.005,.217),C('steel2')); done900('trash/can')
box((.26,.17,.27),(0,0,.14),C('petb'),.035,seg=2); lathe([(.09,.27),(.06,.31),(.036,.33),(.036,.345)],C('petb'),v=12,l=(-.05,0,0)); lathe([(.046,.345),(.046,.385),(.04,.39)],C('blue2'),v=12,l=(-.05,0,0)); tube([(.0,0,.31),(.06,0,.345),(.1,0,.33),(.105,0,.26)],.017,C('petb'),v=8,res=3)
box((.2,.004,.13),(0,-.087,.14),C('white'),.0); box((.2,.005,.035),(0,-.088,.18),C('blue'),.0)
for z in(.05,.235): box((.266,.176,.012),(0,0,z),C('blue3'),.004)
done900('trash/jug')
# lama
o=noise(blob(.14,(0,0,.07),C('mud'),(1.15,1,.62),.05,3),.035,9); 
for (x,y,z,r) in[(.05,-.08,.12,.02),(-.07,-.05,.12,.016),(.0,.06,.14,.018)]: blob(r,(x,y,z),C('stone'),j=.2,sub=1)
leafs=mesh([(-.09,-.1,.115),(-.02,-.13,.12),(.0,-.1,.135),(-.05,-.075,.14)],[(0,1,2,3)],C('leaf'),.004); done900('trash/mud-small')
noise(blob(.27,(0,0,.14),C('mud2'),(1.1,1.05,.62),.05,3),.06,5,3)
for k in range(5): a=k*1.3; blob(R(.02,.035),(.2*cos(a),.2*sin(a),.17+R(-.03,.03)),C('stone' if k%2 else 'mud3'),j=.2,sub=1)
rod((-.1,-.2,.15),(.12,-.14,.27),.012,C('bark'),5); box((.05,.09,.004),(.12,-.12,.24),C('leaf2'),0,(.5,.3,.4)); done900('trash/mud-big')
pts=[]
for k in range(6):
    a0=k*TAU/6+.08; a1=(k+1)*TAU/6-.08; i=mark(); q=[(.045*cos((a0+a1)/2),.045*sin((a0+a1)/2)),(.27*cos(a0)*R(.85,1.1),.27*sin(a0)*R(.85,1.1)),(.31*cos((a0+a1)/2),.29*sin((a0+a1)/2)),(.27*cos(a1)*R(.85,1.1),.27*sin(a1)*R(.85,1.1))]
    extr([(x,y) for x,y in q],.055,C('mud3'),bev=.012); xf(i,(0,0,.035+.008*(k%3)),(X+R(-.06,.06),0,0))
cyl(.26,.02,(0,0,.012),C('mud2'),v=12); blob(.02,(.1,.05,.07),C('stone'),sub=1); done900('trash/mud-slab')
# madeira
box((.9,.13,.035),(0,0,.0175),C('wood'),.006)
for y in(-.035,.005,.04): box((.84,.004,.003),(R(-.02,.02),y,.036),C('wood2'))
for (x,y) in[(-.18,.02),(.25,-.03)]: torus(.018,.004,(x,y,.036),C('wood2'),10,3); cyl(.011,.004,(x,y,.036),C('bark'),v=8)
for x in(-.39,-.36,.38): cyl(.009,.012,(x,R(-.03,.03),.04),C('steel2'),v=8)
extr([(.45,-.0175),(.5,-.01),(.46,0),(.49,.008),(.45,.0175)],.12,C('wood3'),(0,0,.0175)); done900('trash/plank')
i=mark()
for s in(-1,1):
    for k in range(3): 
        if s==1 and k==2: continue
        box((.5,.018,.085),(0,s*.17,.06+k*.115),C('wood' if k%2 else 'wood3'),.004)
for s in(-1,1):
    for k in range(3):
        if s==-1 and k==1: continue
        box((.018,.32,.085),(s*.24,0,.06+k*.115),C('wood3' if k%2 else 'wood'),.004)
for sx in(-1,1):
    for sy in(-1,1): box((.035,.035,.36),(sx*.215,sy*.145,.18),C('wood2'),.004)
for k in range(4): box((.48,.065,.016),(0,-.12+k*.08,.012),C('wood'),0)
box((.36,.018,.085),(.08,-.215,.05),C('wood'),.004,(1.2,.1,.3)); box((.26,.016,.08),(-.12,.17,.31),C('wood3'),.004,(0,-.4,0))
for s in(-1,1):
    for k in range(3): cyl(.007,.006,(s*.215,-.181,.06+k*.115),C('steel2'),v=6,r=(X,0,0))
done900('trash/crate-broken')
i=mark(); o=lathe([(.115,0),(.125,.02),(.12,.3),(.128,.6),(.118,.72)],C('bark'),v=14); noise(o,.012,9)
for z,s in((-.001,-1),(.721,1)):
    cyl(.108,.006,(0,0,z),C('wood3'),v=14)
    for r_ in(.075,.035): torus(r_,.004,(0,0,z+s*.004),C('wood2'),12,3)
rod((.1,0,.45),(.2,.02,.56),.035,C('bark'),8); rod((.198,.02,.558),(.202,.0205,.563),.03,C('wood3'),8)
for k in range(5): a=k*1.4; box((.006,.02,.18),(.123*cos(a),.123*sin(a),.15+k*.1),C('bark'),0,(0,0,a))
xf(i,(-.36,0,.125),(0,X,0)); 
for (x,a) in((-.1,.4),(.1,-.3)): blob(.045,(x,sin(a)*.1,.23),C('green2'),(1.4,1,.4),.15,1)
done900('trash/log')
# pneus
def tire(Ro,w,hub,n,rim=False,thin=False):
    i=mark(); prof=[(Ro*.62,-w*.42),(Ro*.78,-w*.5),(Ro*.93,-w*.46),(Ro,-w*.33),(Ro,w*.33),(Ro*.93,w*.46),(Ro*.78,w*.5),(Ro*.62,w*.42),(Ro*.64,w*.3),(Ro*.64,-w*.3),(Ro*.62,-w*.42)]
    vs=[];fs=[];v=20;P=len(prof)-1
    for k in range(v):
        a=TAU*k/v
        for (r,z) in prof[:-1]: vs.append((r*cos(a),r*sin(a),z))
    for k in range(v):
        for q in range(P): a=k*P+q;b_=k*P+(q+1)%P;c=((k+1)%v)*P+(q+1)%P;d=((k+1)%v)*P+q; fs.append((a,b_,c,d))
    mesh(vs,fs,C('rubber'),fix=True)
    for k in range(n):
        a=TAU*k/n; box((Ro*.035,Ro*TAU/n*.5,w*.3),(Ro*1.0*cos(a),Ro*1.0*sin(a),(w*.17)*(1 if k%2 else -1)),C('rubber2'),0,(0,0,a))
    for s in(-1,1): torus(Ro*.8,Ro*.012,(0,0,s*w*.5),C('rubber2'),14,3)
    return i
i=tire(.32,.2,0,14); xf(i,(0,0,.1),(0,0,0)); done900('trash/tire-car')
i=tire(.27,.09,0,8); torus(.17,.012,(0,0,0),C('steel2'),14,3); lathe([(.028,-.04),(.028,.04)],C('steel2'),v=8)
for k in range(6): a=k*TAU/6; rod((.02*cos(a),.02*sin(a),.02*(-1)**k),(.168*cos(a+.2),.168*sin(a+.2),0),.004,C('steel'),3)
xf(i,(0,0,.27),(X,0,.3)); done900('trash/tire-motorcycle')
# metal
i=mark(); lathe([(.045,0),(.045,.6)],C('steel2'),v=12)
for z in(.02,.56): lathe([(.062,z-.02),(.066,z-.012),(.066,z+.025),(.06,z+.03)],C('iron'),v=12)
lathe([(.034,.601),(.034,.603)],C('dark'),v=12); lathe([(.034,-.003),(.034,-.001)],C('dark'),v=12); xf(i,(-.3,0,.066),(0,X,0))
for (x,a) in((-.12,.3),(.08,-.5),(.16,.6)): blob(.03,(x,sin(a)*.03,.108),C('rust'),(1.6,1,.25),.2,1)
tube([(.3,0,.066),(.37,0,.066),(.39,0,.1),(.39,0,.17)],.045,C('steel2'),v=10,res=3); lathe([(.06,.15),(.064,.16),(.064,.19),(.058,.195)],C('iron'),v=12,l=(.39,0,0)); done900('trash/metal-pipe')
n=19; vs=[];fs=[]
for j in range(6):
    for k in range(n): x=-.34+.68*k/(n-1); y=-.24+.48*j/5; vs.append((x,y,.09+.018*cos(k*TAU/4)+.12*(x+.1)**2*2-.06*y*x*4+(.09*(max(0,x-.15)+max(0,y-.08)) if j>3 else 0)))
for j in range(5):
    for k in range(n-1): a=j*n+k; fs.append((a,a+1,a+n+1,a+n))
mesh(vs,fs,C('steel2'),.008)
for (x,y) in((-.2,.1),(.1,-.12),(.2,.14)): blob(.05,(x,y,.115+.24*(x+.1)**2-.24*x*y),C('rust'),(1.3,.9,.16),.2,1)
done900('trash/metal-sheet')
pts=[];T_=12
for k in range(T_):
    for (da,r) in((-.13,.16),(-.085,.205),(.085,.205),(.13,.16)): a=TAU*k/T_+da; pts.append((r*cos(a),r*sin(a)))
i=mark(); extr(pts,.05,C('iron')); xf(i,(0,0,0),(X,0,0)); 
for s in(-1,1): torus(.125,.01,(0,0,s*.025),C('steel2'),16,3); lathe([(.06,s*.02),(.06,s*.045),(.05,s*.05)],C('steel2'),v=12); lathe([(.028,s*.0505),(.028,s*.0515)],C('dark'),v=10)
for k in range(5): a=k*TAU/5; cyl(.017,.056,(.092*cos(a),.092*sin(a),0),C('rust'),v=8)
xf(i,(0,0,.05)); done900('trash/gear')
lathe([(.2,0),(.215,.008),(.21,.03),(.17,.045),(.15,.035),(.06,.05),(.05,.07),(.03,.078),(.001,.08)],C('steel'),v=22)
for k in range(8): a=k*TAU/8; box((.075,.028,.012),(.107*cos(a),.107*sin(a),.047),C('dark'),0,(0,.14,a))
for k in range(4): a=k*TAU/4+.4; cyl(.008,.012,(.04*cos(a),.04*sin(a),.074),C('steel2'),v=6)
torus(.19,.005,(0,0,.043),C('steel2'),16,3); done900('trash/hubcap')
# concreto
box((.39,.19,.03),(0,0,.015),C('concrete'),.005)
for s in(-1,1): box((.39,.035,.19),(0,s*.0775,.095),C('concrete'),.006)
for x in(-.1775,0,.1775): box((.035,.13,.19),(x,0,.095),C('concrete'),.004)
for k in range(6): blob(.012,(R(-.17,.17),-.095,R(.03,.17)),C('concrete2'),(1.4,.3,1),.2,1)
extr([(-.195,.19),(-.13,.19),(-.16,.15),(-.195,.13)],.045,C('concrete2'),(0,-.0775,.002)); done900('trash/concrete-block')
o=noise(box((.36,.26,.2),(0,0,.1),C('concrete'),.05,seg=1),.03,6)
for (x,y,a) in((-.08,-.05,.2),(.03,.05,-.25),(.1,-.06,.5)): tube([(x,y,.12),(x,y,.24),(x+.05*cos(a*5),y+.03,.33),(x+.13*cos(a*5),y+.05,.38)],.009,C('rust'),v=5,res=3)
tube([(.15,0,.1),(.25,.02,.1),(.32,.05,.07)],.009,C('rust2'),v=5,res=3)
for k in range(7): a=k*.9; blob(R(.018,.032),(.17*cos(a),.12*sin(a),R(.05,.16)),C('concrete2' if k%2 else 'stone2'),j=.25,sub=1)
done900('trash/concrete-rebar')
noise(blob(.17,(0,0,.11),C('stone'),(1.2,1,.72),.07,3,ang=.35),.03,6)
for k in range(5): a=k*1.26+.3; blob(.045,(.15*cos(a),.12*sin(a),.13),C('stone2'),(1.2,1,.35),.2,1)
blob(.05,(-.06,-.03,.215),C('green2'),(1.5,1.1,.3),.2,1); done900('trash/stone')
save_pal()
names=list(MODELS)
if __name__=="__main__" and len(sys.argv)>1: sheet(names,'trash.png',7,rx=1600,smp=20)
