from lib import *
random.seed(13); B=20000
# ===== PISO: quadrado de 36 m, furo do bueiro no centro, patamares nas alturas do documento
def ringquads(r0,r1,n,z,ms,gap=.03,off=0):
    V={m:([],[]) for m in set(ms)}
    for k in range(n):
        a0=TAU*(k+off)/n+gap/r1; a1=TAU*(k+1+off)/n-gap/r1; am=(a0+a1)/2; m=ms[k%len(ms)]; v,f=V[m]; q=len(v)
        v+=[(r*cos(a),r*sin(a),z) for r,a in((r0+gap,a0),(r1-gap,a0),(r1-gap,am),(r1-gap,a1),(r0+gap,a1),(r0+gap,am))]; f+=[(q,q+1,q+2,q+5),(q+5,q+2,q+3,q+4)]
    for m,(v,f) in V.items(): mesh(v,f,C(m),fix=False)
n=96; vs=[];fs=[]
for k in range(n):
    a=TAU*k/n; c,s=cos(a),sin(a); q=18/max(abs(c),abs(s)); vs+=[(2.9*c,2.9*s,-.02),(q*c,q*s,-.02),(2.9*c,2.9*s,-.3)]
for k in range(n): j=(k+1)%n; fs+=[(3*k,3*k+1,3*j+1,3*j),(3*k,3*j,3*j+2,3*k+2)]
mesh(vs,fs,C('concrete2'),fix=False)
rs=[3.0,3.6,4.6,5.6,6.6,7.0,8.1,9.2,10.3,10.7,12.0,13.3,14.6,15.0]
pat=[['blue2'],['paving','concrete3'],['paving2','paving'],['paving','concrete3'],['blue3'],['paving','paving'],['paving3','paving'],['paving','concrete3'],['blue2'],['paving','paving2'],['paving','concrete3'],['paving3','paving'],['blue3']]
for i in range(len(rs)-1): ringquads(rs[i],rs[i+1],[24,30,36,42,60,48,54,60,84,66,72,78,120][i],0,pat[i],.025,.5*(i%2))
# cantos: lajotas quadradas fora do circulo
V={m:([],[]) for m in('paving','concrete3','paving2')}
for i in range(24):
    for j in range(24):
        x,y=-17.25+i*1.5,-17.25+j*1.5
        if math.hypot(x,y)<15.9: continue
        m=random.choice(['paving','paving','concrete3','paving2']); v,f=V[m]; q=len(v); d=.72; v+=[(x-d,y-d,0),(x+d,y-d,0),(x+d,y+d,0),(x-d,y+d,0)]; f.append((q,q+1,q+2,q+3))
for m,(v,f) in V.items(): mesh(v,f,C(m),fix=False)
def terrace(cx,cy,w,d,h,side):
    box((w,d,h),(cx,cy,h/2),C('concrete'),.0); 
    for sx,sy,L in((1,0,d),(-1,0,d),(0,1,w),(0,-1,w)): box(((.3 if sx else w+.1),(.3 if sy else d-.5),.1),(cx+sx*(w/2-.1),cy+sy*(d/2-.1),h+.03),C('concrete3'),.02)
    nx,ny=int((w-.5)/.9),int((d-.5)/.9); tx,ty=(w-.5)/nx,(d-.5)/ny
    V={m:([],[]) for m in('paving','paving2')}
    for i in range(nx):
        for j in range(ny): m='paving2' if (i+j)%2 else 'paving'; v,f=V[m]; q=len(v); x=cx-(w-.5)/2+tx*(i+.5); y=cy-(d-.5)/2+ty*(j+.5); a,b=tx/2-.02,ty/2-.02; v+=[(x-a,y-b,h+.012),(x+a,y-b,h+.012),(x+a,y+b,h+.012),(x-a,y+b,h+.012)]; f.append((q,q+1,q+2,q+3))
    for m,(v,f) in V.items(): mesh(v,f,C(m),fix=False)
    ns=max(1,round(h/.2)-1)
    for k in range(ns):
        z=h-(k+1)*h/(ns+1); o=.32*(k+1)
        if side=='y-': box((2.4,.34,z),(cx,cy-d/2-o+.17,z/2),C('concrete3'),.015)
        if side=='x+': box((.34,2.4,z),(cx+w/2+o-.17,cy,z/2),C('concrete3'),.015)
        if side=='x-': box((.34,2.4,z),(cx-w/2-o+.17,cy,z/2),C('concrete3'),.015)
terrace(-11.7,12.9,7,6.4,1.2,'y-'); terrace(11.7,12.9,7,7.2,1.2,'y-'); terrace(-14.9,0,4.4,5,.8,'x+'); terrace(14.9,0,4.4,5,.8,'x-'); terrace(12.2,-12.2,5.5,5.5,.4,'x-')
for k in range(40):
    a=R(0,TAU); r=R(5,15); x,y=r*cos(a),r*sin(a); o=blob(R(.12,.3),(x,y,0),C(random.choice(['green3','mud3','olive'])),(1.6,1,.04),.25,1)
done('scenery/plaza-floor',B,ground=False,slots=[('slot-newsstand',(-11.7,13.2,1.23)),('slot-car',(11.7,12.7,1.23)),('slot-bench-left',(-15,0,.83)),('slot-bench-right',(15,0,.83)),('slot-bicycle',(12.2,-12.2,.43)),('slot-planter',(-11.5,-11.5,0)),('slot-lamp-post',(0,15.5,0)),('slot-drain',(0,0,0))])
# ===== CALCADA: muro de arrimo + passeio a 4,5 m
Z=4.5; I=18; O=24
for rot in range(4):
    j=mark()
    box((2*I+.4,.4,Z),(-.2,I+.2,Z/2),C('concrete'),0); box((2*I+.36,.55,.22),(-.275,I+.18,Z-.02),C('concrete3'),.03)
    for k in range(9): x=-16+k*4; box((.5,.3,Z-.2),(x,I-.08,(Z-.2)/2),C('concrete2'),.03); 
    for z in(1.0,2.0,3.0): box((2*I,.03,.05),(0,I-.005,z),C('concrete2'),0)
    for k in range(3): x=-10+k*8+1; lathe([(.22,0),(.22,.18),(.16,.18),(.16,.02)],C('iron'),v=16,l=(x,I+.05,1.45),rot=(X,0,0)); lathe([(.155,.12),(.001,.12)],C('dark'),v=14,l=(x,I+.05,1.45),rot=(X,0,0),cap=False); box((.2,.012,1.35),(x,I-.012,.68),C('mud3'),0); 
    box((O+I+.4,O-I-.4,.3),(-(O-I-.4)/2,(O+I+.4)/2,Z-.15),C('concrete2'),0); box((2*O+.04,.22,.36),(-.11,O+.02,Z-.16),C('concrete3'),.03)
    xf(j,(0,0,0),(0,0,rot*X))
V={m:([],[]) for m in('paving','concrete','concrete3')}
for i in range(32):
    for j_ in range(32):
        x,y=-23.25+i*1.5,-23.25+j_*1.5
        if max(abs(x),abs(y))<18.6: continue
        w=sin(x*1.1)+sin(y*1.1); m='concrete' if abs(w)<.45 else 'paving' if (i+j_)%5 else 'concrete3'; v,f=V[m]; q=len(v); d=.725; v+=[(x-d,y-d,Z+.012),(x+d,y-d,Z+.012),(x+d,y+d,Z+.012),(x-d,y+d,Z+.012)]; f.append((q,q+1,q+2,q+3))
for m,(v,f) in V.items(): mesh(v,f,C(m),fix=False)
def rail(a,b):
    a,b=Vector(a),Vector(b); L=(b-a).length; n=max(1,round(L/2.25))
    for z,r_ in((1.02,.032),(.55,.018),(.15,.018)): rod(a+Vector((0,0,z)),b+Vector((0,0,z)),r_,C('green3'),8)
    for k in range(n+1): p=a.lerp(b,k/n); rod(p,p+Vector((0,0,1.02)),.034,C('green3'),8); sph(.05,p+Vector((0,0,1.08)),C('gold2'),8,6)
    m=int(L/.45)
    for k in range(1,m): p=a.lerp(b,k/m); rod(p+Vector((0,0,.15)),p+Vector((0,0,.55)),.009,C('green3'),3)
e=I+.22
rail((-e,e,Z),(e,e,Z)); rail((-e,-e,Z),(-e,e,Z)); rail((e,-e,Z),(e,e,Z)); rail((-e,-e,Z),(-1.6,-e,Z)); rail((1.6,-e,Z),(e,-e,Z))
done('scenery/sidewalk',B,ground=False,slots=[('slot-dumpster',(2.9,-21.2,Z)),('slot-shop',(-5.6,-21.6,Z)),('slot-shelf',(8.6,-22.2,Z)),('slot-truck',(0,21.4,Z)),('ramp-top',(0,-18,Z)),('player-start',(0,-20.6,Z))])
# ===== PLATAFORMA flutuante (y=0 e a linha da agua)
Ri,Ro=4.75,6.9; N_=84
for k in range(N_):
    a=TAU*k/N_; w0=TAU*Ri/N_*.93; w1=TAU*Ro/N_*.95; j=mark(); t=.06; vs=[(Ri,-w0/2,0),(Ro,-w1/2,0),(Ro,w1/2,0),(Ri,w0/2,0)]; vs+=[(x,y,t) for x,y,_ in vs]
    mesh(vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],C(['wood','wood3','wood','wood2'][k%4 if k%7 else 3])); xf(j,(0,0,.22+R(-.004,.004)),(0,0,a))
    for r in(Ri+.2,Ro-.2): cyl(.018,.01,(r*cos(a),r*sin(a),.285),C('steel2'),v=4)
for r in(Ri+.15,Ro-.15): torus(r,.055,(0,0,.18),C('wood2'),60,4)
for r in(Ri,Ro): torus(r,.035,(0,0,.27),C('rope'),60,4)
for k in range(16):
    a=TAU*(k+.5)/16; j=mark(); lathe([(.12,-.42),(.24,-.40),(.27,-.34),(.27,.34),(.24,.40),(.12,.42)],C('orange'),v=14); 
    for z in(-.16,.16): torus(.272,.018,(0,0,z),C('red2'),14,3)
    xf(j,(5.95*cos(a),5.95*sin(a),-.06),(X,0,a))
an=[TAU*k/18 for k in range(18)]; op=-X; pts=[a for a in an if abs((a-op+PI)%TAU-PI)>.26]
def post(a,r=Ro-.12): 
    x,y=r*cos(a),r*sin(a); rod((x,y,.2),(x,y,1.2),.045,C('wood2'),8); lathe([(.05,1.2),(.055,1.22),(.03,1.26),(.001,1.27)],C('yellow'),v=10,l=(x,y,0)); torus(.052,.014,(x,y,1.02),C('white'),10,4)
gaps=[op-.27,op+.27]; AA=sorted([(a-op)%TAU for a in pts if .3<(a-op)%TAU<TAU-.3]+[.27,TAU-.27]); 
for a in AA: post(a+op)
for a0,a1 in zip(AA,AA[1:]):
    for z,s in((1.02,.10),(.62,.08)): r=Ro-.12; tube([(r*cos(op+a0+(a1-a0)*t),r*sin(op+a0+(a1-a0)*t),z-s*4*t*(1-t)) for t in(0,.25,.5,.75,1)],.018,C('rope'),v=5,poly=True)
for a in(.9,3.9): torus(.27,.07,((Ro-.02)*cos(a),(Ro-.02)*sin(a),.78),C('red'),24,8,(X,0,a+X)); 
for a in(.9,3.9):
    for q in range(4): b_=q*X+.4; c=Vector((-sin(a),cos(a),0)); p=Vector(((Ro-.02)*cos(a),(Ro-.02)*sin(a),.78))+c*.27*cos(b_)+Vector((0,0,.27*sin(b_))); sph(.078,p,C('white'),8,6)
# rampa: parte separada, eixo na borda da plataforma; aponta para -Y (12 m)
part('_deck') if 0 else None
main=cur[:]; cur.clear(); L=12.4; y0=-Ro
for k in range(44): y=y0-.14-k*(L/44); box((2.3,L/44*.93,.05),(0,y,.25),C(['wood','wood3','wood2','wood'][k%4]),.0); 
for k in range(11): box((2.2,.05,.03),(0,y0-.7-k*1.12,.29),C('wood2'),0)
for s in(-1,1):
    box((.12,L,.16),(s*1.0,y0-L/2,.15),C('wood2'),.012); 
    for k in range(7): y=y0-.3-k*(L-.6)/6; rod((s*1.1,y,.15),(s*1.1,y,1.15),.04,C('wood2'),8); lathe([(.05,1.15),(.03,1.2),(.001,1.21)],C('yellow'),v=8,l=(s*1.1,y,0))
    for z,d in((1.0,.08),(.62,.07)):
        for k in range(6): ya=y0-.3-k*(L-.6)/6; yb=ya-(L-.6)/6; tube([(s*1.1,ya+(yb-ya)*t,z-d*4*t*(1-t)) for t in(0,.25,.5,.75,1)],.017,C('rope'),v=5,poly=True)
box((2.4,.1,.07),(0,y0-L+.05,.26),C('steel'),.01); rod((-1.15,y0,.24),(1.15,y0,.24),.04,C('steel'),12)
part('ramp',(0,y0,.24)); cur.extend(main)
done('scenery/platform',B,ground=False,slots=[('stand-1',(0,-5.9,.28)),('stand-2',(5.9,0,.28)),('stand-3',(0,5.9,.28)),('stand-4',(-5.9,0,.28))])
# ===== PREDIOS (frente para -Y)
def window(x,z,w,h,y,fr,bal=0,ac=0,sh=0,cur_=None):
    box((w+.16,.08,h+.16),(x,y-.02,z),C(fr),0); box((w,.06,h),(x,y-.045,z),C('window'),0); box((.05,.05,h),(x,y-.08,z),C(fr),0); box((w,.05,.05),(x,y-.08,z+h*.18),C(fr),0); box((w+.3,.22,.08),(x,y-.1,z-h/2-.1),C('concrete3'),0)
    if sh: 
        for s in(-1,1):
            box((.34,.05,h+.1),(x+s*(w/2+.265),y-.05,z),C(sh),0)
            for q in range(4): box((.26,.03,.05),(x+s*(w/2+.265),y-.085,z-h*.36+q*h*.24),C('white'),0)
    if bal:
        box((w+1.0,.95,.12),(x,y-.46,z-h/2-.2),C('concrete3'),0); rod((x-w/2-.45,y-.9,z-h/2+.75),(x+w/2+.45,y-.9,z-h/2+.75),.035,C('graphite'),5)
        for q in range(int((w+.9)/.22)+1): xx=x-w/2-.45+q*.22; rod((xx,y-.9,z-h/2-.15),(xx,y-.9,z-h/2+.75),.014,C('graphite'),3)
        for s in(-1,1): rod((x+s*(w/2+.45),y-.9,z-h/2+.75),(x+s*(w/2+.45),y,z-h/2+.75),.03,C('graphite'),4)
        if random.random()<.6: 
            for q in range(3): blob(.17,(x-w/2+q*.4,y-.72,z-h/2+.1),C(random.choice(['green','green2'])),(1,.9,1),.15,1)
    if ac: box((.75,.38,.5),(x+w*.2,y-.28,z-h/2-.5),C('white'),0); cyl(.18,.02,(x+w*.1,y-.48,z-h/2-.5),C('steel2'),v=10,r=(X,0,0))
def building(name,W,Dp,H,wall,trim,fl,cols,opt):
    y=-Dp/2; box((W,Dp,H),(0,0,H/2),C(wall),0); box((W+.3,Dp+.3,.35),(0,0,H-.05),C(trim),.03); box((W-.5,Dp-.5,.1),(0,0,H+.08),C('concrete2'),0); 
    box((W+.12,Dp+.12,.6),(0,0,.3),C('concrete2'),0); fh=(H-3.6)/fl
    for k in range(fl): box((W+.12,.14,.14),(0,y-.02,3.6+k*fh),C(trim),0)
    for k in range(fl):
        for c in range(cols):
            x=(c-(cols-1)/2)*(W-1.2)/cols; window(x,3.6+k*fh+fh*.54,1.35,1.5,y,'white',bal=opt=='bal' and (c+k)%2==0,ac=opt!='sh' and (c*3+k*5)%4==0,sh=['green3','green3'][0] if opt=='sh' else 0)
    # terreo: lojas
    ns=2; 
    for s in range(ns):
        x=(s-.5)*(W*.48); ww=W*.42; box((ww,.1,2.3),(x,y-.02,1.55),C('graphite'),0); box((ww-.3,.08,2.0),(x,y-.06,1.55),C('window'),0)
        for q in(-.25,.25): box((.08,.1,2.0),(x+q*ww,y-.08,1.55),C('graphite'),0)
        n=8; col=[('red','white'),('green3','cream'),('blue2','white'),('orange','white'),('purple','cream'),('yellow','white')][(s+opt.__len__()+int(W))%6]
        for q in range(n): w=(ww+.2)/n; j=mark(); box((w,1.1,.05),(0,0,0),C(col[q%2]),0); xf(j,(x-(ww+.2)/2+w*(q+.5),y-.55,2.82),(.35,0,0)); extr([(-w/2,0),(w/2,0),(w/2,-.12),(0,-.24),(-w/2,-.12)],.03,C(col[q%2]),(x-(ww+.2)/2+w*(q+.5),y-1.06,2.64))
        box((ww*.8,.12,.4),(x,y-.06,3.2),C(col[0]),.03); text(random.choice(opt_names),(x,y-.13,3.2),.27,C('white'),ext=.01,res=1)
    # topo
    if H>9: 
        lathe([(.9,0),(.95,.05),(.95,1.2),(1.0,1.22),(.7,1.5),(.001,1.55)],C('blue3'),v=20,l=(W*.22,.6,H+.55)); 
        for sx in(-1,1):
            for sy in(-1,1): rod((W*.22+sx*.6,.6+sy*.6,H),(W*.22+sx*.6,.6+sy*.6,H+.6),.05,C('steel2'),4)
    rod((-W*.3,.4,H),(-W*.3,.4,H+1.8),.03,C('steel2'),4); 
    for q in range(4): rod((-W*.3-.45+.06*q,.4,H+1.75-q*.18),(-W*.3+.45-.06*q,.4,H+1.75-q*.18),.015,C('steel2'),3)
    box((1.6,1.6,1.5),(-W*.08,1.2,H+.75),C(trim),0); rod((W/2-.2,y-.06,.4),(W/2-.2,y-.06,H-.3),.06,C('steel2'),6)
    done(name,12000)
opt_names=['PADARIA','CAFÉ','FLORES','LIVROS','MERCADO','FARMÁCIA']
random.seed(4); building('scenery/building-a',10,7,9.6,'wall_a','cream',2,4,'sh')
random.seed(6); building('scenery/building-b',9,7,12.8,'wall_b','white',3,3,'bal')
random.seed(9); building('scenery/building-c',12,7,15.8,'wall_c','concrete3',4,4,'ac')
save_pal()
if __name__=='__main__' and len(sys.argv)>1:
    stage(); put('scenery/plaza-floor'); put('scenery/sidewalk'); put('scenery/platform',(0,0,0))
    for i,(x,n) in enumerate([(-17,'a'),(-6,'b'),(6,'c'),(18,'a')]): put('scenery/building-'+n,(x,28.5,4.5))
    shot('plaza.png',(-15,-47,27),(0,2,2),38,1600,1000,20)
