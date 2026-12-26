import bpy, math, random, os, json, sys, tempfile
from mathutils import Vector, Matrix, Euler
# HERE é a pasta art/; a paleta mora ao lado deste arquivo.
HERE=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
# Pasta de saída dos .glb. OUT=/outra/pasta permite testar sem mexer nos modelos do jogo.
OUT=os.environ.get('OUT') or os.path.join(HERE,'..','public','models'); PJ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'palette.json')
PREVIEWS=os.path.join(HERE,'previews')
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; X=math.pi/2; PI=math.pi; TAU=2*PI
sin,cos=math.sin,math.cos
R=random.uniform
PAL=json.load(open(PJ)) if os.path.exists(PJ) else {}
G=16; PX=4
M={}
def mat(n,hexc,rough=.7,metal=0,emit=0,alpha=1):
    if n in M: return M[n]
    e=dict(hex=hexc,r=rough,m=metal,e=emit,a=alpha)
    if n in PAL: e['i']=PAL[n]['i']
    else: e['i']=len(PAL)
    assert e['i']<G*G; PAL[n]=e
    m=bpy.data.materials.new('c_'+n); m['cell']=e['i']; m['alpha']=alpha; M[n]=m; return m
def rgb(h): return [int(h[i:i+2],16)/255 for i in(0,2,4)]
FINAL={}
def final_mats():
    W=G*PX; base=[0,0,0,1]*(W*W); orm=[1,.7,0,1]*(W*W); em=[0,0,0,1]*(W*W)
    for e in PAL.values():
        cx,cy=e['i']%G,e['i']//G; c=rgb(e['hex'])
        for y in range(PX):
            for x in range(PX):
                k=((cy*PX+y)*W+cx*PX+x)*4
                base[k:k+3]=c; orm[k:k+3]=[1,e['r'],e['m']]
                if e['e']: em[k:k+3]=c
    def img(n,d,cs):
        i=bpy.data.images.new(n,W,W); i.colorspace_settings.name=cs; i.pixels=d; i.filepath_raw=os.path.join(tempfile.gettempdir(),f'{n}.png'); i.file_format='PNG'; i.save(); i.pack(); return i
    I=[img('palette_color',base,'sRGB'),img('palette_orm',orm,'Non-Color'),img('palette_glow',em,'sRGB')]
    m=bpy.data.materials.new('palette'); m.use_nodes=True; t=m.node_tree; b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED')
    def tex(i):
        n=t.nodes.new('ShaderNodeTexImage'); n.image=i; n.interpolation='Closest'; return n
    a,o,g=[tex(i) for i in I]; t.links.new(a.outputs['Color'],b.inputs['Base Color'])
    sp=t.nodes.new('ShaderNodeSeparateColor'); t.links.new(o.outputs['Color'],sp.inputs[0]); t.links.new(sp.outputs[1],b.inputs['Roughness']); t.links.new(sp.outputs[2],b.inputs['Metallic'])
    t.links.new(g.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.6
    m.use_backface_culling=False; FINAL['p']=m
    v=bpy.data.materials.new('glass'); v.use_nodes=True; b=next(x for x in v.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(.7,.88,.95,1); b.inputs['Roughness'].default_value=.05; b.inputs['Alpha'].default_value=.3; v.surface_render_method='BLENDED'; FINAL['g']=v
cur=[]
def fin(o,m,bev=0,seg=None,ang=.61):
    o.data.materials.clear(); o.data.materials.append(m); bpy.context.view_layer.objects.active=o
    if bev:
        d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=seg or (1 if bev<.0115 else 2); d.limit_method='ANGLE'; bpy.ops.object.modifier_apply(modifier='b')
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.object.shade_smooth_by_angle(angle=ang)
    cur.append(o); return o
def box(s,l,m,bev=0,r=(0,0,0),seg=None,taper=None):
    x,y,z=[a/2 for a in s]; k=taper or 1
    vs=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x*k,-y*k,z),(x*k,-y*k,z),(x*k,y*k,z),(-x*k,y*k,z)]
    o=mesh_raw(vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); o.location=l; o.rotation_euler=r; return fin(o,m,bev,seg)
def mesh_raw(vs,fs):
    d=bpy.data.meshes.new('m'); d.from_pydata([tuple(v) for v in vs],[],fs); d.update(); o=bpy.data.objects.new('m',d); S.collection.objects.link(o); return o
def mesh(vs,fs,m,sol=0,bev=0,ang=.61,fix=True):
    o=mesh_raw(vs,fs); bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    if fix:
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    if sol: q=o.modifiers.new('s','SOLIDIFY'); q.thickness=sol; q.offset=0; bpy.ops.object.modifier_apply(modifier='s')
    return fin(o,m,bev,ang=ang)
def cyl(r1,h,l,m,r2=None,v=12,r=(0,0,0),bev=0,seg=None):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r1,radius2=r1 if r2 is None else r2,depth=h,location=l,rotation=r); return fin(bpy.context.object,m,bev,seg)
def sph(r,l,m,u=12,v=8,sc=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=u,ring_count=v,radius=r,location=l,rotation=rot,scale=sc); return fin(bpy.context.object,m,ang=PI)
def blob(rad,l,m,sc=(1,1,1),j=.1,sub=2,ang=.61):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=rad,location=l); o=bpy.context.object
    for p in o.data.vertices: p.co=Vector([p.co[i]*sc[i]*(1+random.uniform(-j,j)) for i in range(3)])
    return fin(o,m,ang=ang)
def rod(a,b,r,m,v=8,r2=None):
    a,b=Vector(a),Vector(b); q=(b-a).to_track_quat('Z','Y').to_euler(); return cyl(r,(b-a).length,(a+b)/2,m,v=v,r=q,r2=r2)
def torus(R_,r,l,m,u=24,v=8,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=r,major_segments=u,minor_segments=v,location=l,rotation=rot); return fin(bpy.context.object,m,ang=PI)
def lathe(prof,m,v=20,l=(0,0,0),rot=(0,0,0),ang=.61,cap=True):
    vs=[];fs=[];n=len(prof)
    for (r,z) in prof:
        for i in range(v):
            a=TAU*i/v; vs.append((max(r,1e-4)*cos(a),max(r,1e-4)*sin(a),z))
    for j in range(n-1):
        for i in range(v): k=(i+1)%v; fs.append((j*v+i,j*v+k,(j+1)*v+k,(j+1)*v+i))
    if cap and prof[0][0]>1e-3: fs.append(tuple(reversed(range(v))))
    if cap and prof[-1][0]>1e-3: fs.append(tuple((n-1)*v+i for i in range(v)))
    o=mesh(vs,fs,m,ang=ang); o.location=l; o.rotation_euler=rot; return o
def tube(pts,r,m,v=8,res=6,cyc=False,poly=False,taper=None):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1 if taper else r; cu.bevel_resolution=max(0,v//2-2) if v>4 else 0; cu.resolution_u=res; cu.use_fill_caps=True
    sp=cu.splines.new('POLY' if poly else 'BEZIER')
    if poly:
        sp.points.add(len(pts)-1)
        for i,(q,p) in enumerate(zip(sp.points,pts)): q.co=(*p,1); q.radius=taper[i]*r if taper else 1
    else:
        sp.bezier_points.add(len(pts)-1)
        for i,(q,p) in enumerate(zip(sp.bezier_points,pts)): q.co=p; q.handle_left_type=q.handle_right_type='AUTO'; q.radius=taper[i]*r if taper else 1
    sp.use_cyclic_u=cyc; o=bpy.data.objects.new('t',cu); S.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); return fin(bpy.context.object,m,ang=1.0)
def extr(pts,t,m,l=(0,0,0),r=(0,0,0),bev=0,ang=.61):
    "contorno no plano XZ, espessura em Y"
    n=len(pts); vs=[(x,-t/2,z) for x,z in pts]+[(x,t/2,z) for x,z in pts]
    fs=[tuple(range(n)),tuple(reversed(range(n,2*n)))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    o=mesh(vs,fs,m,bev=bev,ang=ang); o.location=l; o.rotation_euler=r; return o
def text(s,l,size,m,rot=(X,0,0),ext=.01,bev=0,res=3,ax='CENTER'):
    bpy.ops.object.text_add(location=l,rotation=rot); t=bpy.context.object; t.data.body=s; t.data.size=size; t.data.extrude=ext; t.data.bevel_depth=bev; t.data.bevel_resolution=1; t.data.resolution_u=res; t.data.align_x=ax; t.data.align_y='CENTER'
    bpy.ops.object.convert(target='MESH'); return fin(bpy.context.object,m)
def mark(): return len(cur)
def xf(i0,loc=(0,0,0),rot=(0,0,0),s=1):
    T=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*( (s,)*3 if not hasattr(s,'__len__') else s),1))
    for o in cur[i0:]:
        o.matrix_basis=T@o.matrix_basis
def loft(st,m,v=24,ang=.7,cap=True):
    "secoes ao longo de X: (x, meia largura, z baixo, z alto, expoente)"
    vs=[];fs=[]
    for (x,w,z0,z1,e) in st:
        c=(z0+z1)/2;h=(z1-z0)/2
        for k in range(v):
            t=TAU*(k+.5)/v; a,b=cos(t),sin(t); vs.append((x,w*math.copysign(abs(a)**(2/e),a),c+h*math.copysign(abs(b)**(2/e),b)))
    for j in range(len(st)-1):
        for k in range(v): q=(k+1)%v; fs.append((j*v+k,j*v+q,(j+1)*v+q,(j+1)*v+k))
    if cap: fs+=[tuple(range(v)),tuple((len(st)-1)*v+k for k in range(v))]
    return mesh(vs,fs,m,ang=ang)
def deform(o,f):
    for v in o.data.vertices: v.co=Vector(f(v.co.copy()))
    o.data.update(); return o
def noise(o,a,sc=3,seed=0):
    from mathutils import noise as N
    for v in o.data.vertices: v.co+=N.noise_vector(v.co*sc+Vector((seed,seed*2,0)))*a
    o.data.update(); return o
PARTS=[]
def part(name,origin=(0,0,0)):
    "fecha a peca atual como parte separada, com eixo proprio"
    if cur: PARTS.append((name,cur[:],origin)); cur.clear()
def _join(objs,name,origin):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1: bpy.ops.object.join()
    old=bpy.data.objects.get(name)
    if old and old is not bpy.context.object: old.name=name+'__antigo'
    o=bpy.context.object; o.name=name; o.data.name=name; S.cursor.location=origin; bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    d=o.data
    while d.uv_layers: d.uv_layers.remove(d.uv_layers[0])
    uv=d.uv_layers.new(name='UVMap').data; cells=[(m['cell'],m['alpha']<1) for m in d.materials]; idx=[]
    for p in d.polygons:
        c,g=cells[p.material_index]; u=((c%G)+.5)/G; w=((c//G)+.5)/G; idx.append(int(g))
        for li in p.loop_indices: uv[li].uv=(u,w)
    d.materials.clear(); has=1 in idx
    if not FINAL: final_mats()
    if 0 in idx: d.materials.append(FINAL['p'])
    if has: d.materials.append(FINAL['g'])
    sh=0 if 0 in idx else 1
    for p,g in zip(d.polygons,idx): p.material_index=g-sh
    q=o.modifiers.new('wn','WEIGHTED_NORMAL'); q.keep_sharp=True; bpy.ops.object.modifier_apply(modifier='wn')
    return o
def fuse(i0,m,vox=.004,smooth=6,tris=4000):
    "funde varias formas numa so, sem emendas"
    obs=cur[i0:]; del cur[i0:]
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply()
    q=o.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=vox; bpy.ops.object.modifier_apply(modifier='r')
    q=o.modifiers.new('s','SMOOTH'); q.factor=.5; q.iterations=smooth; bpy.ops.object.modifier_apply(modifier='s')
    o.data.calc_loop_triangles(); n=len(o.data.loop_triangles)
    if n>tris: q=o.modifiers.new('d','DECIMATE'); q.ratio=tris/n; bpy.ops.object.modifier_apply(modifier='d')
    return fin(o,m,ang=PI)
MODELS={}; REP=[]
def done(name,limit=800,ground=True,slots=()):
    objs=cur[:]; cur.clear(); pr=PARTS[:]; PARTS.clear()
    main=_join(objs,name.split('/')[-1],(0,0,0)); kids=[]
    for (n,ob,org) in pr:
        k=_join(ob,n,org); k.parent=main; kids.append(k)
    emp=[]
    for (n,l) in slots:
        if bpy.data.objects.get(n): bpy.data.objects[n].name=n+'__antigo'
        e=bpy.data.objects.new(n,None); S.collection.objects.link(e); e.location=l; e.parent=main; emp.append(e)
    bpy.context.view_layer.update()
    allv=[o.matrix_world@v.co for o in [main]+kids for v in o.data.vertices]
    lo=[min(v[i] for v in allv) for i in range(3)]; hi=[max(v[i] for v in allv) for i in range(3)]
    if ground and abs(lo[2])>1e-4:
        for v in main.data.vertices: v.co.z-=lo[2]
        for k in kids+emp: k.location.z-=lo[2]
    p=f'{OUT}/{name}.glb'; os.makedirs(os.path.dirname(p),exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in [main]+kids+emp: o.select_set(True)
    bpy.context.view_layer.objects.active=main
    bpy.ops.export_scene.gltf(filepath=p,use_selection=True,export_yup=True)
    n=0
    for o in [main]+kids: o.data.calc_loop_triangles(); n+=len(o.data.loop_triangles); o.hide_render=True
    dim=[round(hi[i]-lo[i],2) for i in range(3)]; REP.append((name,n,limit,dim)); MODELS[name]=(main,kids,dim)
    print('MODEL',name,n,'LIMITE!' if n>limit else '',dim, 'partes:'+','.join(k.name for k in kids) if kids else ''); sys.stdout.flush()
def save_pal(): json.dump(PAL,open(PJ,'w'),indent=0)
def put(name,l=(0,0,0),rz=0,s=1,rot=None):
    m,ks,_=MODELS[name]; out=[]; T=Matrix.Translation(l)@Euler(rot or (0,0,rz)).to_matrix().to_4x4()@Matrix.Scale(s,4)
    for o in [m]+ks:
        c=o.copy(); c.parent=None; S.collection.objects.link(c); c.matrix_world=T@o.matrix_world; c.hide_render=False; out.append(c)
    return out
def stage(floor='d9d3c6',sun=(.85,.1,.25),e=2.9,amb=.65):
    if floor:
        m=bpy.data.materials.new('floor'); m.use_nodes=True; b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); c=rgb(floor); b.inputs['Base Color'].default_value=[x**2.2 for x in c]+[1]; b.inputs['Roughness'].default_value=.95
        o=mesh_raw([(-300,-300,0),(300,-300,0),(300,300,0),(-300,300,0)],[(0,1,2,3)]); o.data.materials.append(m); o.location.z=-.002
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); b.inputs[0].default_value=(.6,.78,1,1); b.inputs[1].default_value=amb
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=.06; l.color=(1,.92,.78); lo=bpy.data.objects.new('s',l); lo.rotation_euler=sun; S.collection.objects.link(lo)
    S.render.engine='CYCLES'; S.cycles.use_denoising=True; S.cycles.max_bounces=4; S.cycles.transparent_max_bounces=6; S.view_settings.view_transform='Standard'
def shot(n,loc,aim,lens,rx=1500,ry=1000,smp=24):
    c=bpy.data.cameras.new('c'); c.clip_end=500; co=bpy.data.objects.new('c',c); S.collection.objects.link(co); S.camera=co; co.location=loc; co.rotation_euler=(Vector(aim)-co.location).to_track_quat('-Z','Y').to_euler(); c.lens=lens
    S.cycles.samples=smp; S.render.resolution_x=rx; S.render.resolution_y=ry; S.render.filepath=os.path.join(PREVIEWS,n); bpy.ops.render.render(write_still=True)
def sheet(names,png,cols,cell=1.0,fit=.78,elev=.75,rx=1500,smp=24,rz=.45,rots={},vs=1.25):
    "folha de contato: cada modelo na mesma escala visual"
    rows=math.ceil(len(names)/cols); stage()
    for i,n in enumerate(names):
        d=MODELS[n][2]; s=cell*fit/max(max(d[0],d[1]),d[2]*.9); put(n,((i%cols-(cols-1)/2)*cell,-(i//cols-(rows-1)/2)*cell*vs,0),rz=rots.get(n,rz),s=s)
    w=cols*cell; h=rows*cell*vs; dist=max(w,h*1.4)*2.2; ry=int(rx*(h*sin(elev)+cell*.75*cos(elev)*1.0+.1*cell)/w)
    shot(png,(0,-dist*cos(elev),dist*sin(elev)+.2*cell),(0,-.0*cell,.25*cell),36*dist/w*.96,rx,ry,smp)
# cores comuns
C=lambda n:M[n]
for a in [('concrete','b9b5aa',.9),('concrete2','9d998f',.92),('concrete3','cfcabd',.88),('paving','d3cdbf',.9),('paving2','b98f6f',.88),('paving3','8f8a80',.92),('asphalt','4b5059',.9),
 ('graphite','363b43',.45,.5),('dark','14171c',1),('steel','aeb6bf',.28,.85),('steel2','7d8791',.35,.8),('iron','4a5059',.5,.65),('rust','9a5a34',.85,.25),('rust2','6f3f28',.9,.15),
 ('yellow','f5b52e',.4),('yellow2','d9942a',.5),('orange','f2652b',.45),('red','d8413a',.45),('red2','9c2b2b',.5),('blue','2f7fd1',.38),('blue2','1c4f8c',.42),('blue3','6fb0ea',.45),
 ('white','f3f1ea',.55),('cream','ece5d3',.85),('ink','4a4a4e',.9),('pink','e58aa6',.5),('purple','7a5bb5',.5),('green','4f9a4a',.65),('green2','86bf5a',.65),('green3','2f6b3c',.7),('olive','7da23c',.75),('leaf','c98a2b',.75),('leaf2','a85a2a',.78),
 ('wood','b98350',.6),('wood2','8a5a34',.65),('wood3','d3a56c',.6),('bark','6a4a34',.9),('soil','4a3325',.95),('mud','6b4a32',.55),('mud2','54382a',.5),('mud3','8a6a4c',.9),
 ('rubber','24272c',.85),('rubber2','3a3f46',.8),('black','2a2d36',.3),('black2','454a58',.35),('lamp','ffe9ad',.3,0,1),('taillight','e0362f',.3,0,1),('petg','58c48a',.2),('petb','6fb9dd',.2),
 ('gold','ffcf4a',.24,.9),('gold2','d99a26',.32,.9),('gold3','ffe59a',.3,.75),('glass','d8f1f7',.05,0,0,.28),('window','7fb6d6',.12,.3),('skin','e8b48c',.6),('stone','8d9298',.92),('stone2','71767d',.94),('bone','e9dcc0',.8),('rope','d9c08f',.9),('wall_a','e8a07a',.9),('wall_b','8fc0b5',.9),('wall_c','ecd28b',.9),('screen','1d3b2a',.3),('screen2','8df06a',.4,0,1)]: mat(*a)
