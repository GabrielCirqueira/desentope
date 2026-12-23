from lib import *
from mathutils import noise as N
# blocos de camada: disco de 8 m x 0,5 m com superficie irregular e pecas presas
import trash
MODELS_T=dict(MODELS); random.seed(21)
def base(m,amp=.1,top=.5,v=64,rings=9,seed=0,edge=.13):
    vs=[];fs=[]; Rr=[4.0*(k/rings)**.8 for k in range(1,rings+1)]
    def h(x,y,r): return top+amp*N.noise(Vector((x*.8+seed,y*.8,seed)))*1.5-.16*(r/4)**4
    vs.append((0,0,h(0,0,0)))
    for r in Rr:
        for k in range(v):
            a=TAU*k/v; q=r*(1+(.035*N.noise(Vector((cos(a)*3+seed,sin(a)*3,1)))if r>3.4 else 0)); x,y=q*cos(a),q*sin(a); vs.append((x,y,h(x,y,r)))
    for (dr,z) in((.07,.3),(.04,.12),(-.02,0)):
        for k in range(v):
            a=TAU*k/v; q=(4+dr+edge*N.noise(Vector((cos(a)*6+seed,sin(a)*6,z*7)))); vs.append((q*cos(a),q*sin(a),z))
    for k in range(v): fs.append((0,1+k,1+(k+1)%v))
    for j in range(rings+2):
        for k in range(v): a=1+j*v+k; b_=1+j*v+(k+1)%v; fs.append((a,a+v,b_+v,b_))
    mesh(vs,fs,m,ang=.9,fix=False); return h
def stamp(name,l,rot,s):
    o=MODELS_T[name][0]; d=o.data.copy(); c=bpy.data.objects.new('st',d); S.collection.objects.link(c)
    c.matrix_basis=Matrix.Translation(l)@Euler(rot).to_matrix().to_4x4()@Matrix.Scale(s,4); STAMPS.append(c)
STAMPS=[]
def scatter(h,items,n,ne,s=(1,1.5),tilt=.5,sink=.35):
    k=0; ga=2.39996
    for i in range(n):
        r=3.75*((i+.5)/n)**.5; a=i*ga+R(-.15,.15); x,y=r*cos(a),r*sin(a); nm=random.choice(items); sc=R(*s); d=MODELS_T[nm][2]
        stamp(nm,(x,y,h(x,y,r)-sink*min(d[2],.3)*sc),(R(-tilt,tilt),R(-tilt,tilt),R(0,TAU)),sc)
    for i in range(ne):
        a=TAU*i/ne+R(-.05,.05); nm=random.choice(items); sc=R(*s)*.95; q=R(3.72,3.92); stamp(nm,(q*cos(a),q*sin(a),R(.0,.25)),(R(-tilt,tilt),R(-tilt,tilt),R(0,TAU)),sc)
def renorm(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    bpy.ops.mesh.customdata_custom_splitnormals_clear(); bpy.ops.object.shade_smooth_by_angle(angle=.65)
    q=o.modifiers.new('wn','WEIGHTED_NORMAL'); q.keep_sharp=True; bpy.ops.object.modifier_apply(modifier='wn')
def fin_layer(name):
    # junta base (paleta) com as pecas ja prontas
    main=_J(cur[:],name); cur.clear()
    bpy.ops.object.select_all(action='DESELECT')
    for c in STAMPS: c.hide_render=False; c.select_set(True)
    main.select_set(True); bpy.context.view_layer.objects.active=main; bpy.ops.object.join(); STAMPS.clear()
    # tira o que passou para baixo do disco
    for v in main.data.vertices: v.co.z=max(v.co.z,0)
    main.data.calc_loop_triangles(); n=len(main.data.loop_triangles); lim=38000
    if n>lim: 
        q=main.modifiers.new('d','DECIMATE'); q.ratio=lim/n; bpy.ops.object.modifier_apply(modifier='d'); renorm(main); main.data.calc_loop_triangles(); n=len(main.data.loop_triangles)
    p=f'{OUT}/clog/{name}.glb'; os.makedirs(os.path.dirname(p),exist_ok=True); bpy.ops.object.select_all(action='DESELECT'); main.select_set(True); bpy.ops.export_scene.gltf(filepath=p,use_selection=True,export_yup=True); main.hide_render=True
    dim=[round(x,2) for x in main.dimensions]; REP.append(('clog/'+name,n,40000,dim)); MODELS['clog/'+name]=(main,[],dim); print('MODEL','clog/'+name,n,dim); sys.stdout.flush()
import lib
_J=lambda ob,n: lib._join(ob,n,(0,0,0))
L=[('layer-1-leaves','leaf2',['leaf-wide']*5+['leaf-thin']*2+['twig-leaves']*2,170,46,(2.3,3.6),.4,.0,.2),
('layer-2-bags','black',['bag-black','bag-black','bag-black','bag-white','bag-torn'],74,26,(1.6,2.35),.7,.55,.22),
('layer-3-bottles','green3',['bottle','bottle','bottle-crushed','can','jug','jug'],120,34,(2.3,3.3),1.5,.35,.2),
('layer-4-mud','mud2',['mud-small','mud-big','mud-big','mud-big','mud-slab','twig-leaves'],84,30,(1.8,2.9),.35,.55,.26),
('layer-5-wood','bark',['plank','plank','plank','crate-broken','log','log'],92,32,(1.7,2.5),.5,.2,.2),
('layer-6-tires','rubber',['tire-car','tire-car','tire-car','tire-motorcycle'],62,24,(1.7,2.3),.7,.3,.2),
('layer-7-metal','rust2',['metal-pipe','metal-sheet','metal-sheet','gear','hubcap'],100,32,(1.8,2.8),.6,.1,.2),
('layer-8-concrete','stone2',['concrete-block','concrete-block','concrete-rebar','stone','stone'],100,34,(1.8,2.8),.6,.35,.24)]
for i,(n,m,it,a,b_,s,t,sk,am) in enumerate(L):
    h=base(C(m),am,seed=i*7.3); scatter(h,['trash/'+x for x in it],a,b_,s,t,sk); fin_layer(n)
save_pal()
if len(sys.argv)>1: sheet(['clog/'+x[0] for x in L],'layers.png',4,rx=1600,smp=20,vs=.85,elev=.7,fit=.9)
