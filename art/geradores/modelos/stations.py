from lib import *
import tools
random.seed(17); T=dict(MODELS); B=20000; G_=C('graphite')
def stampcur(name,l,rot,s,ratio):
    "copia um modelo pronto, simplificado"
    ob,ks,_=T[name]
    for o in [ob]+ks:
        d=o.data.copy(); c=bpy.data.objects.new('st',d); S.collection.objects.link(c); c.matrix_basis=Matrix.Translation(l)@Euler(rot).to_matrix().to_4x4()@Matrix.Scale(s,4)@o.matrix_world; ST.append((c,ratio))
ST=[]
def glue(name):
    import lib
    main=MODELS[name][0]; bpy.ops.object.select_all(action='DESELECT')
    for c,ra in ST:
        bpy.context.view_layer.objects.active=c; q=c.modifiers.new('d','DECIMATE'); q.ratio=ra; bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.select_all(action='DESELECT'); c.hide_render=False; c.select_set(True); bpy.ops.mesh.customdata_custom_splitnormals_clear(); bpy.ops.object.shade_smooth_by_angle(angle=.65)
    bpy.ops.object.select_all(action='DESELECT')
    for c,_ in ST: c.hide_render=False; c.select_set(True)
    main.hide_render=False; main.select_set(True); bpy.context.view_layer.objects.active=main; bpy.ops.object.join(); ST.clear()
    bpy.ops.object.select_all(action='DESELECT'); main.select_set(True)
    for k in main.children: k.select_set(True)
    bpy.context.view_layer.objects.active=main; bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb',use_selection=True,export_yup=True)
    main.data.calc_loop_triangles(); n=len(main.data.loop_triangles); main.hide_render=True; i=[x[0] for x in REP].index(name); REP[i]=(name,n,B,REP[i][3]); print('  com ferramentas:',n)
# ===== COLETA: cacamba sobre balanca, com visor
box((3.3,2.3,.10),(0,0,.05),G_,.03); box((3.1,2.1,.06),(0,0,.13),C('steel2'),.015)
for k in range(9): box((.10,2.0,.012),(-1.4+k*.35,0,.165),C('steel'),0,(0,0,.0))
for s in(-1,1):
    for k in range(12): j=mark(); extr([(-.07,-.05),(.03,-.05),(.07,.05),(-.03,.05)],.006,C('yellow' if k%2 else 'ink')) if 0 else box((.27,.016,.08),(-1.485+k*.27,s*1.158,.05),C('yellow' if k%2 else 'ink'),0)
box((1.2,.5,.05),(0,-1.38,.035),C('steel2'),.01,(.14,0,0))
# visor
rod((1.42,.85,.15),(1.42,.85,2.15),.05,G_,14); lathe([(.14,.16),(.15,.18),(.07,.24)],C('steel2'),v=18,l=(1.42,.85,0)); box((1.15,.16,.62),(1.22,.80,2.38),C('yellow'),.05); box((1.0,.03,.44),(1.22,.715,2.40),C('screen'),.012); text('$',(.86,.695,2.395),.30,C('screen2'),ext=.004)
for k in range(3): box((.17,.006,.30),(1.10+k*.21,.698,2.40),G_,0); 
for k in range(3): cyl(.022,.02,(.80+k*.075,.715,2.135),C(['red','green2','white'][k]),v=12,r=(X,0,0))
box((.7,.12,.16),(1.22,.80,2.78),C('orange'),.03); text('COLETA',(1.22,.735,2.78),.115,C('white'),ext=.004); 
cyl(.24,.07,(.42,.86,2.30),C('white'),v=30,r=(X,0,0),bev=.012); torus(.24,.022,(.42,.83,2.30),C('steel'),30,6,(X,0,0)); rod((.42,.86,2.3),(.75,.82,2.3),.03,G_,8)
for k in range(9): a=-.7+k*(PI+1.4)/8; box((.012,.01,.05 if k%2 else .075),(.42+.185*cos(a),.822,2.30+.185*sin(a)),C('ink'),0,(0,-(a-X),0))
part('_') if 0 else None; keep=cur[:]; cur.clear()
box((.016,.012,.19),(.42,.812,2.37),C('red'),.003); cyl(.02,.02,(.42,.812,2.30),G_,v=12,r=(X,0,0)); part('needle',(.42,.812,2.30))
# cacamba (balanca ao receber)
bz=.24; vo=[(-1.25,-.55),(1.05,-.55),(1.32,.98),(-1.32,.98)] 
def wall(y): 
    j=mark(); extr([(-1.12,0),(1.12,0),(1.36,1.02),(-1.36,1.02)],.045,C('yellow')); xf(j,(0,y,bz),(0,0,0))
for s in(-1,1): 
    wall(s*.72)
    for k in range(6): x=-1.0+k*.4; j=mark(); box((.07,.05,1.0),(0,0,.5),C('yellow2'),.012,(0,x*.20,0)); xf(j,(x*1.05,s*.765,bz)); 
    j=mark(); box((.045,1.44,1.05),(0,0,.51),C('yellow'),0,(0,s*.231,0)); xf(j,(s*1.24,0,bz)); j=mark()
    for y in(-.4,0,.4): box((.05,.07,1.03),(0,y,.51),C('yellow2'),.012,(0,s*.231,0))
    xf(j,(s*1.285,0,bz)); 
    box((.07,1.62,.10),(s*1.38,0,bz+1.03),C('yellow2'),.02); box((2.84,.10,.10),(0,s*.745,bz+1.03),C('yellow2'),.02)
    cyl(.05,.2,(s*1.43,-.45,bz+.62),C('steel2'),v=14,r=(0,X,0)); cyl(.05,.2,(s*1.43,.45,bz+.62),C('steel2'),v=14,r=(0,X,0))
box((2.24,1.44,.05),(0,0,bz+.02),C('yellow2'),.01); box((2.42,1.38,.02),(0,0,bz+.62),C('mud2'),0)
for s in(-1,1): 
    for x in(-.85,.85): box((.16,.12,.10),(x,s*.55,bz-.04),G_,.02)
box((1.15,.012,.40),(-.05,-.796,bz+.55),C('white'),.01); 
for k in range(3): a=k*TAU/3+.5; j=mark(); extr([(-.085,-.026),(.035,-.026),(.035,-.062),(.10,0),(.035,.062),(.035,.026),(-.085,.026)],.012,C('green')); xf(j,(-.38+.11*cos(a),-.806,bz+.55+.11*sin(a)),(0,-a-X,0))
text('LIXO',(.18,-.806,bz+.55),.24,C('ink'),ext=.004)
for (x,y,m) in((-.7,.1,'black'),(-.15,-.2,'black2'),(.35,.15,'blue3'),(.8,-.1,'black'),(.05,.35,'white')): noise(blob(.32,(x,y,bz+.72),C(m),(1,1,.85),.05,2),.03,5); lathe([(.05,.0),(.04,.05),(.09,.12)],C(m),v=9,l=(x,y,bz+.97))
for (x,y,a) in((-.95,-.3,.5),(.62,.42,-.6)): box((.7,.09,.03),(x,y,bz+.85),C('wood'),.006,(.3,a,.7))
part('bin',(0,0,bz)); cur.extend(keep)
done('stations/dumpster',B,ground=False,slots=[('drop-point',(0,0,1.1)),('display',(1.31,.69,2.40)),('stand',(0,-1.9,0))])
# ===== LOJA: barraca com ferramentas
W=3.4;D_=1.9; F=-D_/2
box((W+.2,D_+.2,.10),(0,0,.05),C('concrete'),.02)
for k in range(12): box(((W)/12*.95,D_,.03),(-W/2+W/12*(k+.5),0,.115),C(['wood','wood3','wood2'][k%3]),0)
for sx in(-1,1):
    for y in(F+.06,-F-.06): box((.11,.11,2.45),(sx*(W/2-.05),y,1.3),C('wood2'),.015); box((.16,.16,.07),(sx*(W/2-.05),y,.16),G_,.012)
box((W-.1,.05,1.75),(0,-F-.04,1.28),C('wood3'),.0)
for k in range(9): box((.012,.056,1.75),(-1.5+k*.375,-F-.04,1.28),C('wood2'),0)
box((2.7,.03,1.12),(-.2,-F-.085,1.55),C('blue2'),.012)
for k in range(11):
    for z in range(5): cyl(.011,.01,(-1.45+k*.25,-F-.103,1.10+z*.225),C('dark'),v=5,r=(X,0,0))
# balcao
for k in range(9): box((W/9*.94,.05,.80),(-W/2+W/9*(k+.5),F+.05,.52),C('blue' if k%2 else 'blue3'),.008)
for i in range(3): box((W+.16,.16,.05),(0,F-.10+i*.168,.955),C(['wood','wood3','wood'][i]),.01)
box((W+.2,.025,.07),(0,F-.19,.95),C('steel'),.006); box((W-.1,.03,.06),(0,F+.015,.88),C('blue2'),0); box((W-.1,.03,.06),(0,F+.015,.17),C('blue2'),0)
# lona
n=14; w=(W+.5)/n
for i in range(n):
    x=-(W+.5)/2+w*(i+.5); m=C('blue' if i%2 else 'white'); prof=[(-F+.18,2.50),(0.2,2.95),(F-.05,2.62),(F-.55,2.28)]; vs=[]; fs=[]
    q=[]; 
    for a,b in zip(prof,prof[1:]): q+=[(a[0]+(b[0]-a[0])*t/3,a[1]+(b[1]-a[1])*t/3-.05*sin(PI*t/3)) for t in range(3)]
    q.append(prof[-1])
    for (y,z) in q: vs+=[(x-w/2,y,z),(x,y,z+.012),(x+w/2,y,z)]
    for k in range(len(q)-1): fs+=[(3*k,3*k+1,3*k+4,3*k+3),(3*k+1,3*k+2,3*k+5,3*k+4)]
    mesh(vs,fs,m,.016); pts=[(-w/2,0),(w/2,0),(w/2,-.09)]+[(w/2*cos(t*PI/8),-.09-.07*sin(t*PI/8)) for t in range(1,8)]+[(-w/2,-.09)]; extr(pts,.014,m,(x,F-.555,2.285))
rod((-(W+.5)/2,F-.55,2.28),((W+.5)/2,F-.55,2.28),.022,C('steel'),10); rod((-(W+.5)/2,.2,2.95),((W+.5)/2,.2,2.95),.03,C('wood2'),8)
for s in(-1,1): rod((s*(W/2-.05),F+.02,1.75),(s*(W/2+.12),F-.52,2.27),.016,G_,8)
# placa
box((1.9,.08,.42),(0,F-.30,2.80),C('wood2'),.03); box((1.76,.04,.31),(0,F-.35,2.80),C('yellow'),.012); text('MELHORIAS',(0,F-.375,2.80),.225,C('blue2'),ext=.008)
for s in(-1,1): rod((s*.75,F-.28,2.62),(s*.75,F-.1,2.55),.014,G_,6)
# luminarias
for x in(-1.1,1.1): rod((x,F+.25,2.62),(x,F+.25,2.25),.007,G_,5); lathe([(.12,-.06),(.115,-.05),(.04,.03),(.02,.05)],C('orange'),v=18,l=(x,F+.25,2.22),cap=False); sph(.045,(x,F+.25,2.16),C('lamp'),10,7)
# itens de balcao: botas, mochila, etiquetas de preco
for s in(-1,1):
    j=mark(); lathe([(.052,.0),(.05,.05),(.052,.18),(.062,.24),(.066,.245),(.058,.25)],C('green3'),v=14); loft([(-.055,.045,-.0,.10,3),(.02,.05,0,.10,3),(.09,.048,0,.075,3),(.135,.03,.005,.05,3)],C('green3'),14); loft([(-.06,.05,-.02,.008,4),(.09,.053,-.02,.008,4),(.143,.034,-.018,.006,4)],G_,12); torus(.063,.007,(0,0,.236),C('yellow'),14,4); xf(j,(-1.25+s*.075,F-.02,1.0),(0,0,-X+s*.12))
j=mark(); box((.32,.17,.38),(0,0,.19),C('orange'),.05); box((.24,.07,.18),(0,-.11,.13),C('red'),.03); box((.33,.18,.12),(0,-.005,.35),C('red2'),.04); tube([(-.05,0,.4),(0,0,.45),(.05,0,.4)],.012,G_,v=6,res=4); box((.03,.02,.08),(0,-.1,.31),C('steel'),.004)
for s in(-1,1): cyl(.035,.15,(s*.185,-.01,.13),C('yellow'),v=12)
cyl(.045,.36,(0,.0,.44),C('green'),v=14,r=(0,X,0)); xf(j,(-.72,F+.0,.98),(0,0,.25))
j=mark(); box((.26,.2,.09),(0,0,.045),G_,.015); box((.22,.13,.02),(0,-.03,.105),C('steel'),.005,(.35,0,0)); box((.17,.03,.10),(0,.075,.17),G_,.01); box((.14,.006,.06),(0,.058,.175),C('screen2'),0)
for i in range(4):
    for k in range(2): box((.032,.028,.012),(-.07+i*.047,-.055+k*.045,.108+k*.017),C('white' if i<3 else 'red'),0,(.35,0,0))
xf(j,(1.05,F-.02,.98),(0,0,-.15))
for (x,c) in((-.25,'green2'),(.02,'gold'),(.29,'pink')): j=mark(); box((.2,.012,.16),(0,0,.09),C('white'),.006,(-.25,0,0)); box((.12,.014,.05),(0,-.004,.115),C(c),0,(-.25,0,0)); box((.10,.014,.014),(0,.004,.06),C('ink'),0,(-.25,0,0)); xf(j,(x,F-.05,.98))
# prateleira lateral com caixas
box((.42,.34,.03),(1.42,-F-.26,1.25),C('wood'),.006); box((.42,.34,.03),(1.42,-F-.26,1.7),C('wood'),.006)
for (x,z,s,c) in((1.33,1.265,.17,'paving2'),(1.52,1.265,.13,'paving2'),(1.4,1.715,.2,'paving2')): box((s,s,s),(x,-F-.25,z+s/2),C('wood3'),.008); box((s*1.01,s*.2,s*.3),(x,-F-.25,z+s*.86),C('cream'),0)
wy=-F-.13
stampcur('tools/shovel',(-1.25,wy,.82),(0,0,0),1.0,.55); stampcur('tools/hook',(-.78,wy-.04,.78),(0,0,.5),1.0,.40); stampcur('tools/hose',(-.32,wy,1.12),(0,0,0),.95,.45)
for x in(-1.25,-.78,-.32,.3): cyl(.012,.09,(x,wy,1.98),C('steel'),v=6,r=(X,0,0)) 
stampcur('tools/suction',(-.05,wy-.12,.93),(0,0,0),.92,.26)
done('stations/shop',B,ground=False,slots=[('stand',(0,-2.0,0)),('camera-shop',(0,-2.3,1.6))]); glue('stations/shop')
# ===== PRATELEIRA: 24 nichos (6 x 4), cada um com ponto de encaixe
cols,rows=6,4; cw,ch=.56,.56; W=cols*cw+.10; H=rows*ch+.08; z0=.42; dp=.46
box((W+.24,dp+.16,.10),(0,0,.05),C('concrete'),.02); box((W+.06,dp,.28),(0,0,.24),C('wood2'),.02)
for k in range(4): x=(k-1.5)*(W/4); box((W/4-.09,.03,.18),(x,-dp/2-.012,.24),C('wood'),.012); sph(.02,(x,-dp/2-.035,.24),C('gold2'),10,6)
box((W,.04,H),(0,dp/2-.02,z0+H/2),C('blue2'),0)
for i in range(cols+1): box((.045,dp,H),(-W/2+.05+i*cw,0,z0+H/2),C('wood'),.008)
for j in range(rows+1): box((W,dp+.01,.045),(0,0,z0+.04+j*ch),C('wood3'),.008)
sl=[]
for r_ in range(rows):
    for c in range(cols):
        x=-W/2+.05+(c+.5)*cw; z=z0+.0625+(rows-1-r_)*ch; n=r_*cols+c+1; sl.append((f'slot-{n:02d}',(x,.02,z+.03)))
        lathe([(.17,0),(.175,.01),(.165,.03),(.001,.03)],C('gold2'),v=20,l=(x,.02,z)); box((.18,.012,.05),(x,-dp/2-.008,z-.022),C('gold'),.004)
        sph(.012,(x,dp/2-.06,z+ch-.075),C('lamp'),6,4)
box((W+.16,dp+.10,.07),(0,0,z0+H+.03),C('wood2'),.02); extr([(-W/2-.02,0),(W/2+.02,0),(W/2-.3,.18),(.55,.24),(.35,.36),(-.35,.36),(-.55,.24),(-W/2+.3,.18)],.12,C('wood'),(0,0,z0+H+.06),bev=.015)
text('RAROS',(0,-.07,z0+H+.215),.22,C('gold'),ext=.012); 
for s in(-1,1): j=mark(); pts=[((.075 if k%2==0 else .032)*sin(k*PI/5),(.075 if k%2==0 else .032)*cos(k*PI/5)) for k in range(10)]; extr(pts,.03,C('gold')); xf(j,(s*.72,-.06,z0+H+.17))
done('stations/shelf',B,ground=False,slots=sl+[('stand',(0,-1.5,0))])
save_pal()
if __name__=='__main__' and len(sys.argv)>1:
    stage(); put('stations/dumpster',(-3.9,0,0),rz=.25); put('stations/shop',(0,.2,0),rz=.0); put('stations/shelf',(4.0,.1,0),rz=-.3)
    shot('stations.png',(0,-11.5,4.2),(0,0,1.35),38,1800,860,26)
