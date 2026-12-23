from lib import *
from mathutils import noise as N
random.seed(5)
# ===== FERRAMENTAS: ponta para +Y (frente, longe da camera), cabo perto da origem; aqui em pe para apresentar
def hand():
    g=C('yellow'); g2=C('yellow2')
    # palma aberta, dorso para cima, dedos levemente fechados para +Y
    vs=[];fs=[];v=16
    sec=[(-.10,.042,.034),(-.06,.040,.031),(-.03,.041,.029),(0,.050,.028),(.035,.056,.028),(.07,.057,.026),(.092,.053,.022)]
    for (y,a,b) in sec:
        for k in range(v): t=TAU*k/v; vs.append((a*(abs(cos(t))**.8)*(1 if cos(t)>0 else -1),y,b*(abs(sin(t))**.85)*(1 if sin(t)>0 else -1)))
    for j in range(len(sec)-1):
        for k in range(v): q=(k+1)%v; fs.append((j*v+k,j*v+q,(j+1)*v+q,(j+1)*v+k))
    fs+=[tuple(range(v)),tuple((len(sec)-1)*v+k for k in range(v))]; mesh(vs,fs,g,ang=PI)
    for k,(x,L,sp) in enumerate([(-.041,.078,-.10),(-.014,.092,-.02),(.014,.088,.05),(.040,.068,.14)]):
        p=[(x,.075,.002)]; a=-.12-.03*k; y,z=.09,.002; xx=x
        for f in(.42,.33,.25): 
            y+=L*f*cos(a); z+=L*f*sin(a); xx+=L*f*sin(sp); p.append((xx,y,z)); a-=.42
        tube(p,1,g,v=10,res=4,taper=[.0165,.0165,.0155,.0125]); sph(.0125,p[-1],g,10,6); sph(.0175,(x,.082,.006),g,10,6)
    p=[(-.036,-.02,-.004),(-.066,.012,-.012),(-.083,.046,-.02),(-.086,.074,-.03)]; tube(p,1,g,v=10,res=4,taper=[.022,.021,.0175,.0135]); sph(.0135,p[-1],g,10,6)
    i=mark(); lathe([(.034,0),(.04,.02),(.046,.05)],g,v=20); xf(i,(0,-.07,0),(X,0,0)); fuse(0,g,.0036,5,4200)
    lathe([(.041,0),(.046,-.03),(.052,-.085),(.056,-.12),(.059,-.125),(.059,-.142),(.052,-.146),(.05,-.12)],g,v=20,l=(0,-.075,0),rot=(-X,0,0)) if 0 else None
    i=mark(); lathe([(.039,.0),(.045,.03),(.05,.08),(.054,.11),(.06,.114),(.061,.132),(.055,.137),(.049,.125)],g,v=20); 
    for z in(.03,.05,.07): torus(.0445+z*.06,.0028,(0,0,z),g2,20,4)
    lathe([(.043,.10),(.043,.24)],C('blue2'),v=16); xf(i,(0,-.085,0),(X,0,0))
    # textura antiderrapante na palma e costuras nos nos dos dedos
    for a in range(3):
        for b in range(3): sph(.0055,(-.026+a*.026,.012+b*.024,-.0265),g2,6,4,sc=(1,1,.5))
    for x in(-.028,0,.028): tube([(x,.02,.0275),(x,.05,.0285),(x,.07,.026)],.0022,g2,v=4,res=3)
hand(); done('tools/hand',10000)
# pa
i=mark(); rod((0,0,.34),(0,0,1.12),.017,C('wood'),14); torus(.018,.004,(0,0,.62),C('yellow'),14,5); torus(.018,.004,(0,0,.9),C('yellow'),14,5)
lathe([(.024,.22),(.028,.25),(.026,.4),(.02,.44)],C('steel2'),v=14)
for z in(.29,.36): cyl(.006,.06,(0,0,z),C('steel'),v=8,r=(X,0,0))
nx,nz=9,11; vs=[];fs=[]
for j in range(nz):
    t=j/(nz-1); w=.115*(1 if t>.45 else (t/.45)**.55*.98+.02); z=.0+.31*t
    for k in range(nx): u=2*k/(nx-1)-1; vs.append((w*u,.03*(u*u)-.05*(1-t)**2+.0,z))
for j in range(nz-1):
    for k in range(nx-1): a=j*nx+k; fs.append((a,a+1,a+nx+1,a+nx))
mesh(vs,fs,C('steel'),.007,ang=1); 
for s in(-1,1): box((.075,.04,.012),(s*.072,.012,.312),C('steel2'),.004)
extr([(-.022,.1),(.022,.1),(.028,.3),(-.028,.3)],.016,C('steel2'),(0,-.004,0),(-.06,0,0),bev=.004)
rod((-.0,0,1.1),(0,0,1.15),.022,C('red2'),14); tube([(-.02,0,1.13),(-.068,0,1.17),(-.066,0,1.235)],.012,C('red'),v=8,res=4); tube([(.02,0,1.13),(.068,0,1.17),(.066,0,1.235)],.012,C('red'),v=8,res=4); cyl(.0175,.15,(0,0,1.238),C('red'),v=14,r=(0,X,0),bev=.004)
for k in range(5): torus(.0175,.002,(-.04+k*.02,0,1.238),C('red2'),12,4,(0,X,0))
for k in range(5): blob(.012,(R(-.08,.08),-.03,R(.03,.12)),C('mud'),(1.4,.4,1),.2,1)
done('tools/shovel',10000)
# gancho de garra tripla
rod((0,0,.36),(0,0,1.35),.015,C('steel2'),14); lathe([(.022,.95),(.024,.96),(.024,1.33),(.02,1.345)],C('rubber'),v=16)
for k in range(9): torus(.0235,.0025,(0,0,.98+k*.038),C('rubber2'),16,4)
lathe([(.022,.66),(.026,.67),(.026,.72),(.022,.73)],C('orange'),v=14); lathe([(.016,.355),(.034,.36),(.036,.42),(.024,.45),(.016,.455)],C('yellow'),v=16)
for k in range(3):
    a=k*TAU/3+.52; i=mark()
    tube([(.02,0,.4),(.07,0,.35),(.115,0,.24),(.10,0,.12),(.045,0,.055)],1,C('steel'),v=10,res=5,taper=[.013,.014,.014,.012,.004])
    cyl(.012,.036,(.05,0,.378),C('iron'),v=10,r=(X,0,0)); box((.05,.018,.02),(.034,0,.386),C('yellow2'),.004,(0,.5,0)); rod((.03,0,.45),(.085,0,.31),.005,C('iron'),6); xf(i,(0,0,0),(0,0,a))
torus(.028,.006,(0,0,1.378),C('steel'),18,6,(X,0,0)); cyl(.009,.03,(0,0,1.35),C('steel2'),v=8)
box((.022,.05,.06),(0,.03,.9),C('orange'),.006); box((.012,.012,.09),(0,.055,.87),C('graphite'),.004,(.3,0,0)); done('tools/hook',10000)
# mangueira com bico
i=mark(); lathe([(.016,0),(.02,.012),(.028,.02),(.031,.05),(.026,.09),(.022,.14),(.027,.19),(.034,.21),(.034,.235)],C('orange'),v=20); lathe([(.012,-.001),(.012,-.0005)],C('dark'),v=12)
for k in range(10): a=k*TAU/10; box((.007,.007,.05),(.031*cos(a),.031*sin(a),.055),C('red2'),0,(0,0,a))
lathe([(.036,.235),(.038,.24),(.038,.29),(.03,.3)],C('graphite'),v=20); lathe([(.026,.3),(.028,.31),(.028,.46),(.024,.47)],C('yellow'),v=20)
box((.03,.13,.045),(0,-.065,.38),C('graphite'),.012,(.25,0,0)); 
for k in range(4): box((.034,.012,.047),(0,-.045-.022*k,.372-.005*k),C('rubber2'),.003,(.25,0,0))
box((.014,.05,.075),(0,-.045,.325),C('red'),.005,(-.35,0,0)); rod((-.02,0,.42),(.02,0,.42),.034,C('graphite'),12); torus(.03,.005,(0,.036,.4),C('steel'),14,5,(X,0,0)); cyl(.027,.008,(0,.036,.4),C('white'),v=16,r=(X,0,0)); box((.003,.003,.02),(0,.042,.404),C('red'),0,(0,.6,0))
lathe([(.024,.47),(.032,.475),(.032,.51),(.026,.515)],C('steel'),v=8); xf(i,(0,.0,0))
hp=[(0,0,.51),(0,0,.6),(.02,-.03,.72),(.1,-.1,.84),(.2,-.16,.86),(.29,-.2,.78)]
tube(hp,.021,C('red'),v=12,res=6); 
for s in(-1,1): tube([(x+s*.0,y,z) if 0 else (x+s*.019,y-.004,z) for x,y,z in hp],.0045,C('white'),v=4,res=6)
done('tools/hose',10000)
# succao industrial: bocal + tubo sanfonado (mao) e motor nas costas (parte separada)
i=mark(); lathe([(.105,0),(.11,.01),(.11,.05),(.085,.12),(.075,.16),(.075,.2)],C('yellow'),v=26); lathe([(.112,-.002),(.116,.004),(.116,.03),(.112,.034)],C('rubber'),v=26); lathe([(.097,-.001),(.07,.1),(.001,.101)],C('dark'),v=24)
for k in range(12): a=k*TAU/12; cyl(.006,.01,(.112*cos(a),.112*sin(a),.045),C('steel'),v=6,r=(0,X,a))
lathe([(.08,.2),(.084,.205),(.084,.235),(.08,.24)],C('steel'),v=24); box((.03,.03,.02),(.09,0,.22),C('steel2'),.004)
P=[(0,0,.24),(0,0,.42),(.01,-.0,.6),(.05,-.02,.8),(.14,-.06,.95),(.28,-.1,1.0),(.42,-.1,.95)]
tube(P,.068,C('rubber'),v=16,res=6)
from mathutils.geometry import interpolate_bezier
def along(P,n):
    o=[];m=len(P)
    for s in range(m-1):
        p0,p1=Vector(P[s]),Vector(P[s+1]); a=Vector(P[max(0,s-1)]); b=Vector(P[min(m-1,s+2)]); o+=interpolate_bezier(p0,p0+(p1-a)/6,p1-(b-p0)/6,p1,n)[:-1]
    return o
Q=along(P,7)
for k in range(1,len(Q)-1): d=(Q[k+1]-Q[k-1]).to_track_quat('Z','Y').to_euler(); torus(.07,.0075,Q[k],C('rubber2'),16,3,d)
tube([(0,-.08,.3),(0,-.15,.31),(0,-.17,.38),(0,-.15,.46),(0,-.075,.47)],.015,C('orange'),v=10,res=4); box((.03,.03,.04),(0,-.13,.33),C('red'),.008)
lathe([(.074,.29),(.079,.295),(.079,.32),(.074,.325)],C('orange'),v=22); lathe([(.074,.45),(.079,.455),(.079,.49),(.074,.495)],C('orange'),v=22)
part('nozzle')
box((.36,.2,.46),(.55,0,.75),C('yellow'),.04); box((.3,.03,.12),(.55,-.105,.87),C('graphite'),.012); lathe([(.085,0),(.09,.01),(.09,.03),(.08,.035)],C('graphite'),v=24,l=(.55,-.095,.68),rot=(X,0,0))
for k in range(5): box((.14-.02*abs(k-2),.012,.012),(.55,-.133,.63+k*.025),C('steel'),.003)
cyl(.085,.4,(.55,.02,1.03),C('graphite'),v=22,r=(0,X,0),bev=.02); 
for s in(-1,1): cyl(.06,.02,(.55+s*.205,.02,1.03),C('orange'),v=20,r=(0,X,0),bev=.005)
box((.05,.012,.03),(.46,-.125,.88),C('green2'),.004); box((.05,.012,.03),(.55,-.125,.88),C('red'),.004); cyl(.016,.014,(.63,-.125,.88),C('steel'),v=14,r=(X,0,0))
rod((.68,.03,1.05),(.68,.03,1.22),.02,C('steel2'),12); lathe([(.02,1.2),(.03,1.21),(.03,1.24),(.012,1.26)],C('graphite'),v=12,l=(.68,.03,0))
for s in(-1,1): tube([(.55+s*.11,.1,.94),(.55+s*.12,.2,.98),(.55+s*.12,.24,.8),(.55+s*.12,.2,.6),(.55+s*.11,.1,.56)],.018,C('graphite'),v=8,res=4); box((.05,.02,.09),(.55+s*.12,.242,.82),C('orange'),.006)
lathe([(.075,-.02),(.08,-.01),(.08,.03),(.07,.04)],C('steel'),v=20,l=(.4,-.1,.94),rot=(0,.5,0)); box((.3,.16,.03),(.55,0,.51),C('graphite'),.01)
done('tools/suction',10000)
# ===== ENTUPIMENTO
# bueiro gigante: aro de concreto, moldura de ferro e grade (parte separada)
Ro=2.9; prof=[(2.42,-.02),(2.42,.16),(2.5,.2),(2.86,.2),(2.94,.14),(2.98,-.0)]; o=lathe(prof[::-1],C('concrete'),v=72,cap=False)
for k in range(24): a=k*TAU/24; box((.5,.02,.012),(2.68*cos(a),2.68*sin(a),.2),C('concrete2'),0,(0,0,a))
lathe([(2.24,.02),(2.24,.21),(2.28,.23),(2.42,.23),(2.46,.21),(2.46,.1)],C('iron'),v=72,cap=False)
for k in range(24): a=k*TAU/24+.13; cyl(.038,.035,(2.35*cos(a),2.35*sin(a),.235),C('steel2'),v=6,bev=.006)
for (x,y) in((2.7,.5),(-2.5,1.1),(1.2,-2.5)): blob(.14,(x,y,.2),C('green3'),(1.5,1.2,.12),.2,2)
part('grate')
for k in range(-12,13):
    x=k*.175; L=(2.24**2-x*x)**.5
    if L>.15: box((.075,2*L,.12),(x,0,.14),C('iron'),.014,seg=1)
for y in(-1.2,0,1.2): box((2*(2.24**2-y*y)**.5,.1,.09),(0,y,.12),C('steel2'),.012,seg=1)
torus(.34,.05,(0,0,.21),C('steel2'),30,8); lathe([(.28,.18),(.28,.22),(.2,.235),(.001,.24)],C('iron'),v=28); torus(.13,.022,(0,0,.27),C('steel'),20,6)
o=cur[:]; done('clog/drain',20000,ground=False)
# cano: 3 m de profundidade, visto por dentro
lathe([(2.42,0),(2.42,-3.0)],C('concrete2'),v=56,cap=False); lathe([(2.24,0),(2.24,-3.0)],C('concrete3'),v=56,cap=False); lathe([(2.24,-2.99),(.001,-3.0)],C('dark'),v=40,cap=False); lathe([(2.24,0),(2.42,0)],C('concrete'),v=56,cap=False)
for z in(-.5,-1.2,-1.9,-2.6): torus(2.24,.05,(0,0,z),C('concrete2'),56,6)
for k in range(8): z=-.35-k*.32; tube([(-.2,2.24,z),(-.2,2.05,z),(.2,2.05,z),(.2,2.24,z)],.025,C('rust'),v=6,poly=True)
for k in range(9): a=k*.77; blob(.22,(2.2*cos(a),2.2*sin(a),-.5-R(0,2)),C('green3' if k%2 else 'mud2'),(1,1,1.9),.2,2)
lathe([(.5,0),(.5,.3),(.42,.3),(.42,0)],C('iron'),v=24,l=(2.0,-1.0,-2.2),rot=(0,-X,-.46)); lathe([(.41,.29),(.001,.29)],C('dark'),v=20,l=(2.0,-1.0,-2.2),rot=(0,-X,-.46)); done('clog/pipe',6000,ground=False)
# tampao final: 3 pedacos que se soltam
def slab(a0,a1,m):
    n=14; pts=[(0,0)]+[(2.2*cos(a0+(a1-a0)*k/n)*R(.985,1),2.2*sin(a0+(a1-a0)*k/n)*R(.985,1)) for k in range(n+1)]; i=mark(); 
    ce=[sum(p[0] for p in pts)/len(pts)*.03,sum(p[1] for p in pts)/len(pts)*.03]; o=extr([(x*.985+ce[0],y*.985+ce[1]) for x,y in pts],.5,m,bev=.04); xf(i,(0,0,.3),(X,0,0))
for k,(a0,a1) in enumerate([(.2,2.3),(2.3,4.5),(4.5,6.48)]):
    slab(a0,a1,C(['concrete','concrete3','concrete'][k])); am=(a0+a1)/2
    for q in range(7): a=R(a0+.2,a1-.2); r=R(.6,1.9); blob(R(.08,.17),(r*cos(a),r*sin(a),.55),C(random.choice(['stone','stone2','concrete2'])),(1.2,1,.7),.2,2)
    for q in range(2): a=R(a0+.3,a1-.3); r=R(.8,1.7); tube([(r*cos(a),r*sin(a),.45),(r*cos(a),r*sin(a),.8),(r*cos(a)+.2,r*sin(a)+.1,1.0),(r*cos(a)+.4,r*sin(a)+.05,.98)],.03,C('rust'),v=7,res=4)
    i=mark(); tyre=torus(.27,.1,(1.45*cos(am),1.45*sin(am),.6),C('rubber'),22,9,(.3,.2,0)) if k==1 else box((.9,.16,.07),(1.3*cos(am),1.3*sin(am),.6),C('wood2'),.012,(.1,.12,am+1)) if k==0 else lathe([(.09,-.5),(.09,.5)],C('steel2'),v=14,l=(1.3*cos(am),1.3*sin(am),.62),rot=(0,X,am))
    if k<2: part('piece-%d'%(k+1),(1.2*cos(am),1.2*sin(am),0))
rod((0,0,.5),(0,0,.75),.09,C('steel2'),14); torus(.2,.045,(0,0,.93),C('yellow'),24,8,(X,0,0)); done('clog/final-plug',12000)
save_pal()
if __name__=='__main__' and len(sys.argv)>1:
    stage()
    put('tools/hand',(-.75,0,.35),s=2.2,rot=(.35,.0,.25)); put('tools/hand',(.1,.1,.33),s=2.2,rot=(-1.1,.0,2.7)); put('tools/suction',(.75,.2,0),rz=.35,s=.85); put('clog/pipe',(2.4,.6,0.36*0),s=.0001)
    shot('hand.png',(0,-3.6,1.6),(0.15,0,.42),44,1500,820,24)
