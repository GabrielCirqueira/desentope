"""Nivel detalhado: pecas feitas com nucleo.Peca, gravadas com a paleta do jogo (1 material + vidro) e a cor no vertice."""
import sys; sys.path.insert(0,'/home/claude/projeto/art')
import lib as LB
from nucleo import *
from mathutils import noise as NO
import json,struct,glob,zlib
SAI='/home/claude/det/novo'; LIMPA=[0]
CEL={k:(v['i'],hexa(v['hex'])) for k,v in LB.PAL.items()}
# acabamento de cada materia -> celula da paleta que tem a aspereza e o brilho certos
AC=dict(fosco='cream',acetinado='white',metal='steel',ouro='gold',brilho='black',luz='lamp',vidro='glass',plastico='white')
MAPA=dict(reboco='fosco',madeira='fosco',pintada='acetinado',lona='fosco',pedra='fosco',tijolo='fosco',metal='metal',pao='acetinado',vime='fosco',terra='fosco',ouro='ouro',terracota='fosco',folhalisa='fosco',galho='fosco',lampada='luz',vidro='vidro',letra='fosco',tinta_='fosco',saco='brilho')
def caixa_velha(nome):
    for r in ('/home/claude/projeto/public/models','/home/claude/lote9m/z/public/models','/home/claude/lote8m/z/public/models','/home/claude/lote10/z/public/models'):
        f=f'{r}/{nome}.glb'
        if os.path.exists(f):
            b=open(f,'rb').read(); L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L]); lo=[9e9]*3; hi=[-9e9]*3
            def anda(i,T):
                n=j['nodes'][i]; M=Matrix(np.array(n['matrix']).reshape(4,4).T.tolist()) if 'matrix' in n else Matrix.LocRotScale(Vector(n.get('translation',(0,0,0))),__import__('mathutils').Quaternion([n.get('rotation',(0,0,0,1))[k] for k in (3,0,1,2)]),Vector(n.get('scale',(1,1,1)))); T=T@M
                if 'mesh' in n:
                    for p in j['meshes'][n['mesh']]['primitives']:
                        a=j['accessors'][p['attributes']['POSITION']]
                        for c in range(8):
                            q=T@Vector([(a['min'],a['max'])[c>>k&1][k] for k in range(3)])
                            for k in range(3): lo[k]=min(lo[k],q[k]); hi[k]=max(hi[k],q[k])
                for c in n.get('children',[]): anda(c,T)
            for i in j['scenes'][0]['nodes']: anda(i,Matrix())
            return Vector((lo[0],-hi[2],lo[1])),Vector((hi[0],-lo[2],hi[1])),j
class J(Peca):
    def __init__(s,seed=1,q=1): super().__init__(1,seed); s.B=Matrix(); s.pil=[]; s.partes=[]; s.pt=0; s.PT=[]; s.q=q
    def add(s,bm,m,t='ffffff',T=None,*a,**k):
        n=len(s.F); Q=s.B@(T or Matrix()); super().add(bm,m,t,Q,*a,**k)
        if Q.determinant()<0:
            for i in range(n,len(s.F)): s.F[i]=s.F[i][::-1]; s.C[i]=s.C[i][::-1]; s.UV[i]=s.UV[i][::-1]
        s.PT+=[s.pt]*(len(s.F)-n)
    def caixa(s,d,l,m,t='ffffff',b=.006,r=(0,0,0),grao=None,seg=.5,var=0,bs=1): super().caixa(d,l,m,t,b if s.q else 0,r,grao,seg if s.q else 9,var,bs)
    def torno(s,pr,l,m,t='ffffff',v=16,*a,**k): super().torno(pr,l,m,t,v if s.q else min(v,9),*a,**k)
    def tubo(s,pts,r,m,t='ffffff',v=8,*a,**k): super().tubo(pts,r,m,t,v if s.q else min(v,4),*a,**k)
    def oculta(s):
        "tira o que ninguem ve: faces fechadas por todos os lados"
        V=[tuple(v) for v in s.V]; z=min(v[2] for v in V)-.001; b=len(V); V+=[(-9,-9,z),(9,-9,z),(9,9,z),(-9,9,z)]; T=BVHTree.FromPolygons(V,[f for f,m in zip(s.F,s.M) if s.mats[m]!='vidro']+[[b,b+1,b+2,b+3]]); k=np.arange(26)+.5; rr=np.sqrt(k/26); fi=k*2.399963; H=[(a*math.cos(f),a*math.sin(f),(1-a*a)**.5) for a,f in zip(rr*.985,fi)]; fica=[]
        for f in s.F:
            P=[Vector(V[i]) for i in f]; n=Vector((0,0,0)); [n.__iadd__(P[i].cross(P[(i+1)%len(P)])) for i in range(len(P))]; 
            if n.length<1e-12: fica.append(False); continue
            n.normalize(); a=n.orthogonal(); a.normalize(); bb=n.cross(a); c=sum(P,Vector())/len(P); L=0
            for q,n in [(c,n),(c,-n)]+[(c.lerp(p,.8),n) for p in P[:4]]:
                for h in H:
                    if T.ray_cast(q+n*.002,a*h[0]+bb*h[1]+n*h[2],6)[0] is None: L=1; break
                if L: break
            fica.append(bool(L))
        for k in ('F','UV','C','M','L','PT'): setattr(s,k,[x for x,y in zip(getattr(s,k),fica) if y])
        u=sorted({i for f in s.F for i in f}); d={v:i for i,v in enumerate(u)}; s.V=[s.V[i] for i in u]; s.F=[[d[i] for i in f] for f in s.F]
    def em(s,T): s.pil.append(s.B); s.B=s.B@T
    def sai(s): s.B=s.pil.pop()
    def parte(s,nome,org): s.partes.append((nome,Vector(org))); s.pt=len(s.partes)
    def corpo(s): s.pt=0
    def bolha(s,r,l,m,t,sc=(1,1,1),sub=2,amp=.12,f=1.6,rot=(0,0,0),chata=0,cor=None,bico=0):
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); k=R(0,99)
        for v in bm.verts:
            c=v.co.normalized(); a=NO.noise(c*f+Vector((k,0,0)))+.45*NO.noise(c*f*2.7+Vector((0,k,0)))+(.25*NO.noise(c*f*6+Vector((0,0,k))) if sub>2 else 0); q=c*(1+a*amp*1.6); v.co=Vector((q.x*sc[0],q.y*sc[1],q.z*sc[2]))*r
            if chata and v.co.z<-chata*r*sc[2]: v.co.z=-chata*r*sc[2]
        s.add(bm,m,t,s.T(l,rot),cor=cor)
    def forma(s,pts,esp,m,t,l=(0,0,0),r=(0,0,0),b=0,var=0,cor=None,dob=None):
        "contorno (x,y) com espessura em z"
        bm=bmesh.new(); n=len(pts); lo=[bm.verts.new((x,y,-esp/2)) for x,y in pts]; hi=[bm.verts.new((x,y,esp/2)) for x,y in pts]
        bm.faces.new(hi); bm.faces.new(lo[::-1]); [bm.faces.new((lo[i],lo[(i+1)%n],hi[(i+1)%n],hi[i])) for i in range(n)]
        if b: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6],offset=b,segments=1,affect='EDGES')
        if dob:
            bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=1,use_grid_fill=True)
            for v in bm.verts: v.co=dob(v.co.copy())
        s.add(bm,m,t,s.T(l,r),None,var,cor=cor)
    def anel(s,R_,r,l,m,t,u=20,v=8,rot=(0,0,0),f=None,arco=1,cor=None):
        bm=bmesh.new(); n=u if arco==1 else u+1; A=[]
        for i in range(n):
            a=tau*arco*i/u; A.append([])
            for k in range(v):
                b=tau*k/v; x=R_+r*cos(b); z=r*sin(b); 
                if f: x,z=f(a,b,x,z)
                A[i].append(bm.verts.new((x*cos(a),x*sin(a),z)))
        for i in range(n if arco==1 else n-1):
            for k in range(v): bm.faces.new((A[i][k],A[(i+1)%n][k],A[(i+1)%n][(k+1)%v],A[i][(k+1)%v]))
        if arco!=1: bm.faces.new(A[0]); bm.faces.new(A[-1])
        s.add(bm,m,t,s.T(l,rot),cor=cor)
    def torno2(s,pr,l,m,t,v=16,r=(0,0,0),f=None,cor=None):
        if not s.q: v=min(v,12); pr=pr if len(pr)<8 else [p for i,p in enumerate(pr) if i%2==0 or i==len(pr)-1]
        "torno com deformacao f(ang,z,raio)->raio; perfil sem tampa se raio>0 nas pontas"
        bm=bmesh.new(); A=[]
        for a in range(v):
            an=tau*a/v; A.append([bm.verts.new(((f(an,z,q) if f else q)*cos(an),(f(an,z,q) if f else q)*sin(an),z)) for q,z in pr])
        for a in range(v):
            for j in range(len(pr)-1): bm.faces.new((A[a][j],A[(a+1)%v][j],A[(a+1)%v][j+1],A[a][j+1]))
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); s.add(bm,m,t,s.T(l,r),cor=cor)
    def tabua(s,d,l,t='c99a63',r=(0,0,0),quebra=0,pregos=0):
        "tabua com ponta lascada, veio e pregos"
        L,w,h=d; n=5 if quebra else 1; bm=bmesh.new(); x1=[L/2+(R(-.09,.05)*quebra if quebra else 0) for _ in range(n+1)]; x0=[-L/2+(R(-.05,.07)*quebra if quebra>1 else 0) for _ in range(n+1)]
        G=[[[bm.verts.new((X[i],-w/2+w*i/n,z)) for z in (-h/2,h/2)] for i in range(n+1)] for X in (x0,x1)]
        for i in range(n): a,b,c,e=G[0][i],G[0][i+1],G[1][i+1],G[1][i]; bm.faces.new((a[1],e[1],c[1],b[1])); bm.faces.new((a[0],b[0],c[0],e[0])); bm.faces.new((a[0],a[1],b[1],b[0])); bm.faces.new((e[0],c[0],c[1],e[1]))
        for i,o in ((0,0),(n,1)): a,b=G[0][i],G[1][i]; bm.faces.new((a[0],b[0],b[1],a[1]) if not o else (a[0],a[1],b[1],b[0]))
        if not quebra and s.q: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(.006,h*.22),segments=1,affect='EDGES')
        s.add(bm,'madeira',t,s.T(l,r),0,.14)
        if s.q and pregos:
            T=s.T(l,r)
            for a in (-1,1):
                for k in range(pregos): p=T@Vector((a*(L/2-.035),(k-(pregos-1)/2)*w*.45,h/2+.001)); s.torno([(0,.0025),(.006,.002),(.007,0)],p,'metal','5d6064',6,r)
    def cor(s,m,t): return hexa(t) if isinstance(t,str) else tuple(t)
    def jogo(s,nome,ajusta=True,raios=28,alc=None,piso=.24,chao=None,forca=1.15,limite=0,manch=.05,luzmin=.0,escala=None):
        V=np.array([tuple(v) for v in s.V],np.float64); velha=caixa_velha(nome)
        if ajusta and velha:
            lo,hi,_=velha; a,b=V.min(0),V.max(0); d=np.array(hi-lo); e=b-a; k=float(np.max(d)/np.max(e)) if ajusta!='xyz' else d/np.maximum(e,1e-6); V=(V-(a+b)/2)*k; V=V+np.array((lo+hi)/2); 
            if ajusta!='xyz': V[:,2]+=lo[2]-V[:,2].min()
            for i,(n,o) in enumerate(s.partes): s.partes[i]=(n,Vector((np.array(o)-(a+b)/2)*k+np.array((lo+hi)/2)))
        me=bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V],[],s.F); me.update(); lo,hi=V.min(0),V.max(0); dim=float((hi-lo).max()); alc=alc or min(.6,max(.03,dim*.28))
        o=bpy.data.objects.new(nome.split('/')[-1],me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
        if not LB.FINAL: LB.final_mats()
        gl=[s.mats[m]=='vidro' for m in s.M]; me.materials.append(LB.FINAL['p']); 
        if any(gl): me.materials.append(LB.FINAL['g'])
        me.polygons.foreach_set('material_index',[int(g) for g in gl]); at=me.attributes.new('pt','INT','FACE'); at.data.foreach_set('value',s.PT)
        bpy.ops.object.shade_smooth_by_angle(angle=getattr(s,'ang',.62)); w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=True; bpy.ops.object.modifier_apply(modifier='w'); me=o.data
        n=len(me.loops); lv=np.zeros(n,np.int32); me.loops.foreach_get('vertex_index',lv); nr=np.zeros(n*3,np.float32); me.corner_normals.foreach_get('vector',nr); nr=nr.reshape(-1,3)
        fn=np.zeros(len(s.F)*3,np.float32); me.polygons.foreach_get('normal',fn); fn=fn.reshape(-1,3); pn=np.zeros((len(V),3)); cv=np.zeros(len(V)); ct=np.zeros(len(V))
        for f,q in zip(s.F,fn):
            for v in f: pn[v]+=q
        pn/=np.linalg.norm(pn,axis=1,keepdims=True)+1e-9
        for f in s.F:
            for a,b in zip(f,f[1:]+f[:1]): d=V[a]-V[b]; l=np.linalg.norm(d)+1e-9; cv[a]+=d@pn[a]/l; cv[b]-=d@pn[b]/l; ct[a]+=1; ct[b]+=1
        cv=np.clip(cv/np.maximum(ct,1)*2,-1,1); base=chao if chao is not None else nome.split('/')[0] not in('trash','tools','rares')
        VV=[tuple(v) for v in V]; op=[f for f,g,mm in zip(s.F,gl,s.M) if not g and s.mats[mm] not in('letra','tinta_')]
        if base: b=len(VV); VV+=[(lo[0]-9,lo[1]-9,lo[2]-.001),(hi[0]+9,lo[1]-9,lo[2]-.001),(hi[0]+9,hi[1]+9,lo[2]-.001),(lo[0]-9,hi[1]+9,lo[2]-.001)]; op.append([b,b+1,b+2,b+3])
        bvh=BVHTree.FromPolygons(VV,op); k=np.arange(raios)+.5; rr=np.sqrt(k/raios); fi=k*2.399963; H=[tuple(x) for x in np.stack([rr*np.cos(fi),rr*np.sin(fi),np.sqrt(1-rr**2)],1)]; dic={}; ao=np.ones(n,np.float32)
        for li in range(n):
            no=nr[li]; ch=(lv[li],int(no[0]*5),int(no[1]*5),int(no[2]*5))
            if ch in dic: ao[li]=dic[ch]; continue
            q=Vector(no); a=q.orthogonal().normalized(); bb=q.cross(a); p=Vector(V[lv[li]])+q*max(.001,alc*.01); oc=0
            for h in H:
                r=bvh.ray_cast(p,a*h[0]+bb*h[1]+q*h[2],alc)
                if r[0] is not None: oc+=1-(r[3]/alc)**1.4*.9
            z=NO.noise(Vector(V[lv[li]])*5/max(.4,min(2,dim))+Vector((7,3,1))); dic[ch]=ao[li]=(piso+(1-piso)*(1-oc/raios)**forca)*(1+manch*z*2)*(.93+.10*max(0,cv[lv[li]])+.07*min(0,cv[lv[li]]))
        C=np.array([c for f in s.C for c in f],np.float64); lz=np.array([l for f,l in zip(s.F,s.L) for _ in f]); ao=np.where(lz==1,.38+.62*ao,np.where(lz==2,.40+.60*ao,ao)); C=C*ao[:,None]; C=np.where(lz[:,None]==1,C*np.array([1.12,1,.82]),C)
        LEVE=bool(os.environ.get('LEVE')); K0=[k for k in CEL if k not in('glass','window','lamp','lampada','steel','steel2','aco','iron','gold','gold2','gold3','dourado','taillight','screen','screen2','rubber','petg','petb',*os.environ.get('SEMCOR','').split())]; KC=np.sqrt(np.array([CEL[k][1] for k in K0],float))
        UV=np.zeros((n,2),np.float32); OUTC=np.ones((n,4),np.float32); li=0; qf=0
        for f,m in zip(s.F,s.M):
            ac=MAPA.get(s.mats[m].replace('_in',''),s.mats[m]); j=slice(li,li+len(f)); cel=AC.get(ac,ac); c=C[j]
            if cel=='cream' and c[:,2].max()>.64: cel='white'
            if LEVE and cel not in('glass','lamp','gold'): cel=K0[int(np.argmin(((KC-np.sqrt(np.clip(np.mean(s.C[qf],0),0,1)))**2*np.array([.9,1.4,.7])).sum(1)))]
            qf+=1; i,base_=CEL[cel]; UV[j]=((i%16+.5)/16,(i//16+.5)/16); OUTC[j,:3]=1 if cel in('lamp','glass') else np.clip(c/np.array(base_),0,1); li+=len(f)
        u=me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv',UV.ravel()); ca=me.color_attributes.new('Color','BYTE_COLOR','CORNER')
        # a cor de byte do Blender guarda em sRGB: da mais precisao no escuro
        ca.data.foreach_set('color',OUTC.ravel()); me.color_attributes.active_color=ca; obs=[o]
        if LEVE: me.color_attributes.remove(ca)
        if s.partes:
            for i,(np_,org) in enumerate(s.partes,1):
                bm=bmesh.new(); bm.from_mesh(me); la=bm.faces.layers.int['pt']; bmesh.ops.delete(bm,geom=[f for f in bm.faces if f[la]!=i],context='FACES'); q=bpy.data.meshes.new(np_); bm.to_mesh(q); bm.free(); [q.materials.append(x) for x in me.materials]; q.transform(Matrix.Translation(-org)); old=bpy.data.objects.get(np_); 
                if old: old.name='x'+np_+str(R(0,9))
                b=bpy.data.objects.new(np_,q); bpy.context.scene.collection.objects.link(b); b.location=org; b.parent=o; obs.append(b)
            bm=bmesh.new(); bm.from_mesh(me); la=bm.faces.layers.int['pt']; bmesh.ops.delete(bm,geom=[f for f in bm.faces if f[la]!=0],context='FACES'); bm.to_mesh(me); bm.free()
        if velha:
            tem={x.name for x in obs}
            for nn in velha[2]['nodes']:
                if 'mesh' not in nn and nn.get('name') and nn['name'] not in tem and ('slot' in nn['name'] or 'stand' in nn['name'] or 'point' in nn['name']):
                    t=nn.get('translation',(0,0,0)); old=bpy.data.objects.get(nn['name']); 
                    if old: old.name='x'+nn['name']+str(R(0,9))
                    e=bpy.data.objects.new(nn['name'],None); bpy.context.scene.collection.objects.link(e); e.location=(t[0],-t[2],t[1]); q=nn.get('rotation'); 
                    if q: e.rotation_mode='QUATERNION'; e.rotation_quaternion=(q[3],q[0],-q[2],q[1])
                    e.parent=o; e['v']=1; obs.append(e)
        for b in obs:
            if b.type!='MESH': continue
            if 'pt' in b.data.attributes: b.data.attributes.remove(b.data.attributes['pt'])
            
            if not LEVE: b.data.color_attributes.active_color_index=0; b.data.color_attributes.render_color_index=0
        p=f'{SAI}/{nome}.glb'; os.makedirs(os.path.dirname(p),exist_ok=True); bpy.ops.object.select_all(action='DESELECT'); [b.select_set(True) for b in obs]; bpy.context.view_layer.objects.active=o; bpy.context.view_layer.update()
        bpy.ops.export_scene.gltf(filepath=p,use_selection=True,export_yup=True,export_vertex_color='NONE' if LEVE else 'ACTIVE',export_all_vertex_colors=False); t=sum(len(f)-2 for f in s.F); print('NOVO',nome,t,'PASSOU' if limite and t>limite else '',os.path.getsize(p)//1024,[round(float(x),2) for x in hi-lo]); sys.stdout.flush(); [bpy.data.objects.remove(b) for b in obs]
