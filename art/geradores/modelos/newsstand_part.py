random.seed(11); W,D=2.4,1.5; F=-D/2
conc=C('concrete'); br=C('white'); am=C('yellow'); verm=C('red'); lar=C('orange'); VIDR=C('glass')
A1=mat('azul_banca','2f7fd1',.38); A2=mat('azul_escuro','1c4f8c',.42); A3=mat('azul_claro','6fb0ea',.45); INT=mat('interior','c9a878',.85)
MD=mat('madeira_clara','b98350',.6); MD2=mat('madeira_escura','8a5a34',.65); ACO=mat('aco','aeb6bf',.28,.85); GRA=mat('grafite','363b43',.45,.5)
CRE=mat('papel','ece5d3',.9); TIN=mat('tinta','4a4a4e',.9); VD=mat('verde','4f9a4a',.65); VD2=mat('verde_claro','86bf5a',.65); ROS=mat('rosa','e58aa6',.5); DOU=mat('dourado','f7c948',.35); BRR=mat('barro','bf5f3c',.8); LAM=mat('lampada','ffe9ad',.3,0,2.5); TER=mat('terra','4a3325',.95); ROX=mat('roxo','7a5bb5',.5)
capas=[verm,am,VD,ROS,lar,A1,ROX,DOU,A2]
# --- base e estrutura
box((W+.2,D+.2,.07),(0,0,.035),conc,.015); box((W+.1,D+.1,.05),(0,0,.095),GRA,.012)
box((W-.12,.05,1.68),(0,D/2-.045,.95),A1); box((W-.12,.02,1.64),(0,D/2-.08,.97),INT)
for s in(-1,1): box((.05,D-.12,1.68),(s*(W/2-.045),0,.95),A1); box((.02,D-.14,1.64),(s*(W/2-.08),0,.97),INT)
box((W-.12,.05,.8),(0,F+.045,.51),A1); box((W-.16,D-.16,.03),(0,0,.14),MD2)
for sx in(-1,1):
    for sy in(-1,1):
        box((.1,.1,1.7),(sx*(W/2-.03),sy*(D/2-.03),.96),A2,.018); box((.13,.13,.06),(sx*(W/2-.03),sy*(D/2-.03),.15),GRA,.012)
# ripas nas costas e no lado esquerdo
for i in range(14): box((.05,.02,1.5),(-1.04+i*.16,D/2-.012,.95),A3 if 0 else A1,.008,)
for i in range(8): box((.02,.05,1.5),(-W/2+.012,-.56+i*.16,.95),A1,.008)
# --- frente baixa: porta-jornais e grelha
for k,x in enumerate((-.74,0,.74)):
    for dx in(-1,1): box((.035,.03,.6),(x+dx*.31,F+.008,.5),A2,.008)
    for z in(.215,.785): box((.655,.03,.035),(x,F+.008,z),A2,.008)
    for dx in(-1,1):
        for z in(.215,.785): sph(.011,(x+dx*.31,F-.01,z),ACO,6,4)
    if k==1:
        for i in range(8): box((.575,.022,.045),(x,F+.004,.275+i*.064),A3,.006,(.5,0,0))
    else:
        for j,z in enumerate((.27,.53)):
            box((.57,.075,.02),(x,F-.025,z),ACO,.005); rod((x-.28,F-.06,z+.075),(x+.28,F-.06,z+.075),.006,ACO,6)
            for dx in(-1,1): rod((x+dx*.28,F-.06,z),(x+dx*.28,F-.06,z+.075),.006,ACO,6)
            for i in range(3):
                xx=x-.185+i*.185; m=CRE if (i+j)%2==0 else random.choice(capas)
                box((.155,.022,.2),(xx,F-.022,z+.115),m,.004,(-.1,0,0))
                if m is CRE:
                    box((.125,.004,.022),(xx,F-.0405,z+.188),TIN,0,(-.1,0,0)); box((.06,.004,.05),(xx-.032,F-.037,z+.14),random.choice([A3,ROS,VD2]),0,(-.1,0,0))
                    for q in range(3): box((.05,.004,.007),(xx+.035,F-.037,z+.158-q*.017),TIN,0,(-.1,0,0))
                else: box((.12,.004,.03),(xx,F-.0405,z+.185),br,0,(-.1,0,0)); cyl(.035,.004,(xx,F-.037,z+.13),br,v=14,r=(X-.1,0,0))
# --- balcao de madeira
for i in range(4): box((W+.1,.112,.045),(0,F-.23+i*.117,.935),MD if i%2 else mat('madeira_media','a97343',.6),.01)
box((W+.13,.02,.06),(0,F-.295,.932),ACO,.006)
for x in(-.95,0,.95): rod((x,F-.02,.72),(x,F-.22,.91),.014,GRA); box((.05,.02,.12),(x,F-.022,.74),GRA,.005)
# --- interior
for z in(1.1,1.42):
    box((W-.2,.2,.025),(0,D/2-.19,z),MD,.006); rod((-1.08,D/2-.3,z+.05),(1.08,D/2-.3,z+.05),.006,ACO,6)
    x=-1.0
    while x<1.0:
        w=R(.15,.19); m=random.choice(capas); h=R(.23,.27)
        box((w,.02,h),(x+w/2,D/2-.2,z+.02+h/2),m,.004,(-.14,0,0)); box((w*.8,.004,.035),(x+w/2,D/2-.232,z+h*.86),br,0,(-.14,0,0)); cyl(w*.27,.004,(x+w/2,D/2-.218,z+h*.48),random.choice([br,am,A3,ROS]),v=12,r=(X-.14,0,0))
        x+=w+.025
rod((.1,.05,1.8),(.1,.05,1.66),.006,GRA,6); cyl(.11,.08,(.1,.05,1.64),GRA,.03,16); sph(.045,(.1,.05,1.595),LAM,12,8)
# --- lateral direita: expositor
box((.03,1.2,1.24),(W/2-.012,0,1.13),MD2,.008)
for s in(-1,1): box((.06,.035,1.28),(W/2+.01,s*.6,1.13),MD,.008)
for z in(.5,1.77): box((.06,1.235,.035),(W/2+.01,0,z),MD,.008)
rot=(0,.1,0)
for r_ in range(3):
    z0=.56+r_*.4; box((.085,1.15,.018),(W/2+.035,0,z0),MD,.005); rod((W/2+.07,-.56,z0+.07),(W/2+.07,.56,z0+.07),.006,ACO,6)
    for i in range(5):
        y=-.46+i*.23; m=capas[(i*4+r_*7)%9]; a=[br,am,A3,ROS,VD2][(i+r_*2)%5]; X0=W/2+.032
        box((.02,.185,.29),(X0,y,z0+.155),m,.004,(0,-.09,0))
        def p(sy,sz,dy,z,mm): box((.004,sy,sz),(X0+.0115-(z-.155)*.09,y+dy,z0+z),mm,0,(0,-.09,0))
        p(.155,.045,0,.262,br if m is not br else TIN)
        k=(i+r_)%3
        if k==0: cyl(.052,.004,(X0+.013,y,z0+.165),a,v=18,r=(0,X-.09,0)); cyl(.03,.005,(X0+.0135,y,z0+.165),m,v=14,r=(0,X-.09,0))
        elif k==1: p(.15,.1,0,.17,a); p(.06,.06,-.03,.165,m)
        else:
            for q in range(3): p(.15-.03*q,.022,-.015*q,.205-q*.035,a)
        p(.09,.01,-.03,.075,br); p(.06,.01,-.045,.055,br); p(.035,.03,.055,.06,br)
# --- telhado ondulado
box((W+.2,D+.2,.05),(0,0,1.83),A2,.015); box((W+.26,.05,.07),(0,F-.115,1.845),ACO,.012)
nx=61; ys=[-D/2-.09,D/2+.09]; vs=[];fs=[]
for j,y in enumerate(ys):
    for i in range(nx):
        x=-(W+.14)/2+(W+.14)*i/(nx-1); vs.append((x,y,1.895+.02*math.cos(i*2*math.pi/6)+(.03 if j else 0)))
for i in range(nx-1): fs.append((i,i+1,nx+i+1,nx+i))
mesh(vs,fs,A3,.012)
box((W+.1,.03,.05),(0,D/2+.07,1.87),A2,.006); 
cyl(.07,.14,(.8,.35,1.97),ACO,v=16); cyl(.12,.05,(.8,.35,2.06),ACO,.03,16)
# --- toldo curvo com babado
n=12; tw=W+.24; w=tw/n; K=7
prof=[(F-.03-.72*t,1.79-.10*t-.24*t**2.1) for t in[i/(K-1) for i in range(K)]]
for i in range(n):
    x0=-tw/2+i*w; m=lar if i%2==0 else br; q=4; vs=[];fs=[]
    for (y,z) in prof:
        for j in range(q): vs.append((x0+w*j/(q-1),y,z+.012*math.sin(math.pi*j/(q-1))))
    for a in range(K-1):
        for j in range(q-1): fs.append((a*q+j,a*q+j+1,(a+1)*q+j+1,(a+1)*q+j))
    mesh(vs,fs,m,.014)
    y,z=prof[-1]; pts=[(x0,y,z),(x0+w,y,z),(x0+w,y,z-.06)]+[(x0+w/2+w/2*math.cos(t*math.pi/12),y-.004,z-.06-.075*math.sin(t*math.pi/12)) for t in range(1,12)]+[(x0,y,z-.06)]
    mesh(pts,[tuple(range(len(pts)))],m,.014)
rod((-tw/2,prof[-1][0],prof[-1][1]),(tw/2,prof[-1][0],prof[-1][1]),.017,ACO,10)
for s in(-1,1):
    x=s*(tw/2-.02); rod((x,F-.02,1.3),(x,prof[-1][0]+.03,prof[-1][1]-.012),.012,GRA); sph(.024,(x,F-.02,1.3),GRA,10,6); box((.05,.04,.12),(s*(W/2-.0),F-.075,1.3),GRA,.008)
# --- placa com moldura e luzes
box((1.62,.07,.32),(0,F+.0,2.06),GRA,.02); box((1.54,.04,.25),(0,F-.03,2.06),am,.012); text('BANCA',(0,F-.055,2.055),.235,A2,ext=.012,res=3)
for i in range(13):
    for z in(1.918,2.202): sph(.014,(-.75+i*.125,F-.038,z),LAM,6,4)
for s in(-1,1): rod((s*.6,F+.03,2.1),(s*.6,F+.35,1.93),.012,GRA)
# --- sobre o balcao
zc=.958
for (x,h) in((-.88,7),(-.52,4)):
    for i in range(h): box((.27,.2,.022),(x+R(-.008,.008),F-.13+R(-.006,.006),zc+.012+i*.023),CRE,.006,(0,0,R(-.05,.05)))
    zt=zc+.0235+(h-1)*.023+.001; box((.21,.03,.003),(x,F-.075,zt),TIN); box((.1,.075,.003),(x-.055,F-.145,zt),random.choice([A3,ROS]))
    for q in range(5): box((.085,.007,.003),(x+.06,F-.115-q*.017,zt),TIN)
    box((.014,.206,h*.0235+.004),(x+.1,F-.13,zc+h*.0117),verm)
def pote(x,cores):
    cyl(.066,.15,(x,F-.13,zc+.078),VIDR,v=20,bev=.012); cyl(.07,.028,(x,F-.13,zc+.165),verm,v=20,bev=.007); sph(.016,(x,F-.13,zc+.188),verm)
    for i in range(20): 
        a=i*2.4; r=.043*((i%5)/4)**.5; blob(.0165,(x+math.cos(a)*r,F-.13+math.sin(a)*r,zc+.026+(i//5)*.027),cores[i%len(cores)],j=0,sub=1)
pote(.12,[verm,am,VD,A1,ROS]); pote(.3,[lar,ROX,br])
cyl(.055,.1,(.93,F-.12,zc+.052),BRR,.075,18); cyl(.083,.022,(.93,F-.12,zc+.108),BRR,v=18,bev=.005); cyl(.068,.006,(.93,F-.12,zc+.118),TER,v=16)
for i in range(16):
    a=i*2.399; L=.13+.05*(i%3); el=.35+.075*(i%8); vs=[];N=5
    for j in range(N):
        t=j/(N-1); wd=.026*math.sin(math.pi*min(1,t*.9+.08)); rr=L*t*math.cos(el); hh=L*t*math.sin(el)+.05*t-.09*t*t
        c_,s_=math.cos(a),math.sin(a)
        for sg in(-1,1): vs.append((.93+c_*rr-s_*wd*sg,F-.12+s_*rr+c_*wd*sg,zc+.115+hh))
    mesh(vs,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(N-1)],VD if i%2 else VD2,.004)
# caixa registradora
box((.24,.2,.09),(.6,F-.02,zc+.045),GRA,.015); box((.22,.13,.02),(.6,F-.06,zc+.105),ACO,.005,(.35,0,0)); box((.16,.03,.075),(.6,F+.06,zc+.15),GRA,.01); box((.13,.004,.045),(.6,F+.043,zc+.155),VD2)
for i in range(4):
    for j in range(2): box((.03,.025,.012),(.535+i*.043,F-.085+j*.042,zc+.108+j*.0155),br if i<3 else verm,.003,(.35,0,0))
