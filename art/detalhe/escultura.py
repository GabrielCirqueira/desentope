"""Escultura por volumes que se fundem (distancia com sinal): corpo continuo, sem emenda de boneco de encaixe."""
from praca3d import *
from skimage.measure import marching_cubes
from mathutils.geometry import delaunay_2d_cdt
A3=lambda p:np.asarray(p,np.float64)
def rot(r): return np.array(Euler(r).to_matrix(),np.float64)
def un(k,*F):
    def f(P):
        d=F[0](P)
        for g in F[1:]:
            e=g(P); h=np.clip(.5+.5*(e-d)/k,0,1) if k else None; d=(e*(1-h)+d*h-k*h*(1-h)) if k else np.minimum(d,e)
        return d
    return f
def tira(a,b,k=.004): return lambda P:-un(k,lambda Q:-a(Q),b)(P)
def cruza(k,*F): return lambda P:-un(k,*[lambda Q,g=g:-g(Q) for g in F])(P)
def mais(f,e): return lambda P:f(P)-e
def cap(a,b,ra,rb=None):
    a,b=A3(a),A3(b); rb=ra if rb is None else rb; ab=b-a; L=max(1e-12,ab@ab)
    def f(P): t=np.clip(((P-a)@ab)/L,0,1); return np.linalg.norm(P-a-t[:,None]*ab,axis=1)-(ra+(rb-ra)*t)
    return f
def cadeia(pts,rs,k=.02): rs=rs if hasattr(rs,'__len__') else [rs]*len(pts); return un(k,*[cap(p,q,a,b) for p,q,a,b in zip(pts,pts[1:],rs,rs[1:])]) if len(pts)>2 else cap(pts[0],pts[1],rs[0],rs[1])
def suave(pts,n=4):
    'curva macia pelos pontos'
    P=[A3(p) for p in pts]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o=[]
    for i in range(1,len(P)-2):
        for j in range(n): t=j/n; a,b,c,d=P[i-1:i+3]; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[P[-2]]
def fio(pts,rs,n=4,k=.006): q=suave(pts,n); x=np.linspace(0,1,len(pts)); return cadeia(q,list(np.interp(np.linspace(0,1,len(q)),x,rs)),k)
def el(c,r,ro=None):
    c,r=A3(c),A3(r); M=rot(ro) if ro else None
    def f(P): Q=P-c; Q=Q@M if M is not None else Q; a=np.linalg.norm(Q/r,axis=1); b=np.linalg.norm(Q/r**2,axis=1)+1e-9; return np.where(a<1e-3,-min(r),a*(a-1)/b)
    return f
def cxa(c,d,r=.01,ro=None):
    c=A3(c); d=A3(d)/2-r; M=rot(ro) if ro else None
    def f(P): Q=P-c; Q=np.abs(Q@M if M is not None else Q)-d; return np.linalg.norm(np.maximum(Q,0),axis=1)+np.minimum(Q.max(1),0)-r
    return f
def plano(p,n): n=A3(n); n=n/np.linalg.norm(n); p=A3(p); return lambda P:(P-p)@n   # fora = para onde n aponta
def pol(pts,ax=(1,2),r=0):
    'poligono 2D esticado no outro eixo'
    V_=A3(pts); 
    def f(P):
        p=P[:,ax]; d=np.full(len(p),1e9); s=np.ones(len(p)); n=len(V_)
        for i in range(n):
            a,b=V_[i],V_[i-1]; e=b-a; w=p-a; t=np.clip(w@e/(e@e),0,1); q=w-t[:,None]*e; d=np.minimum(d,(q*q).sum(1)); c=np.stack([p[:,1]>=a[1],p[:,1]<b[1],e[0]*w[:,1]>e[1]*w[:,0]]); s=np.where(c.all(0)|(~c).all(0),-s,s)
        return s*np.sqrt(d)-r
    return f
def cil(c,ax,r,h): 
    c=A3(c); o=[i for i in range(3) if i!=ax]
    def f(P): Q=P-c; a=np.hypot(Q[:,o[0]],Q[:,o[1]])-r; b=np.abs(Q[:,ax])-h; return np.minimum(np.maximum(a,b),0)+np.hypot(np.maximum(a,0),np.maximum(b,0))
    return f
def ruga(f,a,freq,seed=0,esc=(1,1,1)):
    'dobras de pano ou mechas: onda somada na superficie'
    e=A3(esc)*freq; g=np.random.default_rng(seed); W=g.normal(size=(5,3)); W/=np.linalg.norm(W,axis=1)[:,None]; fa=g.uniform(0,6,5)
    return lambda P:f(P)-a*sum(np.sin((P*e)@w+q) for w,q in zip(W,fa))/2.2
def malha(f,lo,hi,h,tris,sim=False,dob=.35):
    lo,hi=A3(lo),A3(hi); n=np.ceil((hi-lo)/h).astype(int)+1; ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3); D=np.concatenate([f(G[i:i+400000]) for i in range(0,len(G),400000)]).reshape(n); D[1:-1,1:-1,1:-1]=D[1:-1,1:-1,1:-1]; D=np.pad(D,1,constant_values=h*.3); lo=lo-h
    v,t,_,_=marching_cubes(D,0,spacing=(h,)*3); v=v+lo
    for _ in range(2): # encosta o vertice na superficie exata
        d=f(v); g=np.stack([(f(v+e)-f(v-e))/(2e-4) for e in np.eye(3)*1e-4],1); g/=np.maximum(1e-6,(g*g).sum(1))[:,None]; v=v-np.clip(d[:,None]*g,-h*.5,h*.5)
    me=bpy.data.meshes.new('e'); me.from_pydata(v.tolist(),[],t[:,::-1].tolist()); me.update(); b0=bmesh.new(); b0.from_mesh(me); bmesh.ops.remove_doubles(b0,verts=b0.verts,dist=h*.22); bmesh.ops.dissolve_degenerate(b0,edges=b0.edges,dist=h*.05); bmesh.ops.triangulate(b0,faces=b0.faces); b0.to_mesh(me); b0.free(); o=bpy.data.objects.new('e',me); bpy.context.scene.collection.objects.link(o)
    if len(t)>tris: m=o.modifiers.new('d','DECIMATE'); m.ratio=tris/len(t); m.use_symmetry=sim; m.symmetry_axis='X'
    bpy.context.view_layer.update(); q=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm=bmesh.new(); bm.from_mesh(q); bpy.data.objects.remove(o); bpy.data.meshes.remove(q); bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=h*.08)
    for _ in range(14): # desfaz triangulo dobrado sobre o vizinho (risco na pele)
        bm.normal_update(); F_=[q for q in bm.faces]
        if not F_: break
        c=np.array([q.calc_center_median() for q in F_]); g=np.stack([(f(c+e)-f(c-e)) for e in np.eye(3)*h*.35],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-12; no=np.array([q.normal for q in F_]); no=no/(np.linalg.norm(no,axis=1)[:,None]+1e-12); d=(g*no).sum(1); d=d*np.sign(np.median(d)); ruim=[q for q,x in zip(F_,d) if x<dob]
        if not ruim: break
        us=set(); E_=[]
        for q in ruim:
            e=min(q.edges,key=lambda e:e.calc_length())
            if not us&set(e.verts): us|=set(e.verts); E_.append(e)
        bmesh.ops.collapse(bm,edges=E_); bmesh.ops.triangulate(bm,faces=[q for q in bm.faces if len(q.verts)>3])
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); return bm
LG=bool(os.environ.get('LONGE')); FAT=dict(v=float(os.environ.get('FAT','.150')))
ULT=float(os.environ.get('MAIS','1'))
class E(J):
    gasto=.0
    def add(s,bm,m,t='ffffff',T=None,*a,**k):
        if m=='fosco' and s.gasto and t!='ffffff':
            c=hexa(t) if isinstance(t,str) else tuple(t); l=.30*c[0]+.59*c[1]+.11*c[2]; t=tuple((x+(l-x)*s.gasto)*.93 for x in c)
        super().add(bm,m,t,T,*a,**k)
    def esc(s,f,lo,hi,h,tris,m,t,cor=None,sim=False,dob=.35):
        if LG: tris=int(max(44,tris*(FAT['v'] if dob>-1 else .45),getattr(s,'minimo',0),130 if 900<=tris<1700 else 0)); s.minimo=0; sim=False
        else: tris=int(tris*ULT)
        s.add(malha(f,lo,hi,h,tris,sim,dob),m,t,cor=cor)
    def bate(s,f,o,w,L=6.5):
        'anda do ponto o na direcao w ate encostar em f'
        P=A3(o).reshape(-1,3).copy(); w=A3(w); t=np.zeros(len(P))
        for _ in range(90): t+=f(P+t[:,None]*w)*.85
        if t.max()>L+.5: print('ERROU O ALVO',o if np.ndim(o)==1 else np.asarray(o)[t>L+.5][:2]); t=np.minimum(t,np.median(t[t<=L+.5]) if (t<=L+.5).any() else .3)
        return P+t[:,None]*w
    def adesivo(s,f,pts,O,u,v,m,t,sobe=.0015,passo=.02,cor=None,luz=0):
        if LG:
            d=np.ptp(A3(pts),0).max()
            if d<.032*getattr(s,'esq',1): return
            passo=max(passo*2,d/3); sobe=sobe*1.6+.0035*min(1,d/.12)
        'recorte colado na superficie: contorno (a,b) no plano O+u*a+v*b, projetado'
        O,u,v=A3(O),A3(u),A3(v); w=-np.cross(u,v); p=[A3(q) for q in pts]; B=[]
        for a,b in zip(p,p[1:]+p[:1]): k=max(1,int(np.linalg.norm(b-a)/passo)); B+=[a+(b-a)*i/k for i in range(k)]
        n=len(B); q=np.array(B); lo,hi=q.min(0),q.max(0); I=[]
        X=[(x,y) for x in np.arange(lo[0]+passo*.5,hi[0],passo) for y in np.arange(lo[1]+passo*.5,hi[1],passo)]
        if X: g=pol(q,(0,1)); Y=np.array([(x,y,0) for x,y in X]); I=[tuple(y[:2]) for y,d in zip(Y,g(Y)) if d<-passo*.45]
        r=delaunay_2d_cdt([Vector(b) for b in B]+[Vector(i) for i in I],[(i,(i+1)%n) for i in range(n)],[list(range(n))],1,1e-6); W=np.array([tuple(c) for c in r[0]]); P=s.bate(f,O+W[:,:1]*u+W[:,1:2]*v,w)-w*sobe
        bm=bmesh.new(); V_=[bm.verts.new(c) for c in P]
        for a in r[2]:
            c=[V_[i] for i in a]; no=(c[1].co-c[0].co).cross(c[2].co-c[0].co); c=c if no.dot(Vector(-w))>0 else c[::-1]
            try: bm.faces.new(c)
            except ValueError: pass
        l=s.luz; s.luz=luz; n0=len(s.F); s.add(bm,m,t,cor=cor,uv=None); s.luz=l
        # recalcular pode virar folha aberta: confere a direcao
        for i in range(n0,len(s.F)):
            a,b,c=[Vector(s.V[j]) for j in s.F[i][:3]]; W3=(s.B.to_3x3()@Vector(-w))
            if (b-a).cross(c-a).dot(W3)<0: s.F[i]=s.F[i][::-1]; s.C[i]=s.C[i][::-1]; s.UV[i]=s.UV[i][::-1]
        return P
    def risco(s,f,pts,O,u,v,r,m,t,sobe=.0,vv=5,n=3):
        if LG:
            if np.max(r)<.0038*getattr(s,'esq',1): return
            vv=3; n=1; sobe+=.002
        O,u,v=A3(O),A3(u),A3(v); w=-np.cross(u,v); q=np.array(suave([(a,b,0) for a,b in pts],n)); P=s.bate(f,O+q[:,:1]*u+q[:,1:2]*v,w)-w*sobe; rs=list(np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(r)),r)) if hasattr(r,'__len__') else r; s.tubo([tuple(p) for p in P],rs,m,t,vv)
def oval(a,b,n=18,c=(0,0),k=2): return [(c[0]+a*abs(cos(tau*i/n))**(2/k)*math.copysign(1,cos(tau*i/n)),c[1]+b*abs(sin(tau*i/n))**(2/k)*math.copysign(1,sin(tau*i/n))) for i in range(n)]
FR=dict(u=(1,0,0),v=(0,0,1))   # de frente: u x v = -y, projeta para +y

class EL(E):
    ang=1.05
    def torno(s,pr,l,m,t='ffffff',v=16,*a,**k): Peca.torno(s,pr,l,m,t,min(v,12 if max(q[0] for q in pr)>.5 else 8),*a,**k)
    def anel(s,R_,r,l,m,t,u=20,v=8,*a,**k):
        if r>=.0035*getattr(s,'esq',1): super().anel(R_,r,l,m,t,min(u,20 if .2<R_<.5 else 12),4,*a,**k)
    def tubo(s,pts,r,m,t,v=8,*a,**k):
        if np.max(r)>=.0035*getattr(s,'esq',1): super().tubo(pts if len(pts)<9 else pts[::2]+([pts[-1]] if len(pts)%2==0 else []),r if not hasattr(r,'__len__') or len(pts)<9 else (list(r)[::2]+([r[-1]] if len(pts)%2==0 else [])),m,t,3 if np.max(r)<.012 else 5,*a,**k)
    def bolha(s,r,l,m,t,sc=(1,1,1),sub=2,*a,**k):
        if r>=.009: super().bolha(r,l,m,t,sc,1,*a,**k)
    def caixa(s,d,l,m,t='ffffff',b=0,r=(0,0,0),*a,**k):
        if max(d)>.03*getattr(s,'esq',1)**.8: super().caixa(d,l,m,t,0,r)
def olho(s,c,r,ro,alvo,ri,cor,pele,abre=.62,cilio='1c120e',pupila=.55,fenda=1,branco='fbf8f0',ci=(1.25,.45),caido=.22,k=1,brilho=(-.36,.42),n=18,grosso=1):
    'olho inteiro: globo, iris em aneis (sem camada sobreposta), brilho, palpebra e cilio. alvo=(azimute,elevacao) da iris'
    M=Matrix.Translation(c)@Euler(ro).to_matrix().to_4x4()@Matrix.Diagonal((*r,1)); D=lambda a,e,q=1.0:V((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))*q
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=8 if LG else 16,v_segments=6 if LG else 10,radius=1); n=8 if LG else n; bm.transform(Matrix.Rotation(pi/2,4,'X')); s.add(bm,'acetinado',branco,M)
    t=V((sin(alvo[0]),-cos(alvo[0]),alvo[1])).normalized(); ux=V((0,0,1)).cross(t).normalized()*-1; uz=ux.cross(t).normalized(); uz=uz if uz.z>0 else -uz; ux=V((abs(ux.x),ux.y*math.copysign(1,ux.x),0)); ux=ux if ux.x>0 else -ux
    asp=r[0]/r[2]
    def p(q,a,h): d=ux*(ri*q*cos(a))+uz*(ri*q*sin(a)*asp*1.16); return (t*math.sqrt(max(0,1-d.length_squared))+d)*h
    def anel_(q0,q1,co,m='acetinado',h=1.05,fx=1,luz=0,n_=n):
        bm=bmesh.new(); f=lambda q,a:p(q,a,h) if fx==1 else (lambda d:(t*math.sqrt(max(0,1-d.length_squared))+d)*h)(ux*(ri*q*fx*cos(a))+uz*(ri*q*sin(a)*asp*1.16)); A=[[bm.verts.new(f(q,tau*i/n_)) for i in range(n_)] for q in(q0,q1) if q>0]
        if q0>0: [bm.faces.new((A[0][i],A[1][i],A[1][(i+1)%n_],A[0][(i+1)%n_])) for i in range(n_)]
        else: c0=bm.verts.new(p(0,0,h)); [bm.faces.new((c0,A[0][i],A[0][(i+1)%n_])) for i in range(n_)]
        n0=len(s.F); l=s.luz; s.luz=luz; s.add(bm,m,co,(M@Matrix.Scale(1.05,4)) if LG else M,uv='x' if 0 else None); s.luz=l; W=(s.B@M).to_3x3()@t
        for i in range(n0,len(s.F)):
            a,b,c_=[Vector(s.V[j]) for j in s.F[i][:3]]
            if (b-a).cross(c_-a).dot(W)<0: s.F[i]=s.F[i][::-1]; s.C[i]=s.C[i][::-1]; s.UV[i]=s.UV[i][::-1]
    esc=lambda q:tuple(min(1,v*q) for v in hexa(cor)); anel_(.80,1.0,esc(ci[1])); anel_(pupila,.80,esc(ci[0])); (anel_(pupila*.55,pupila,'0c0807'),anel_(0,pupila*.55,'0c0807'))if fenda==1 else (anel_(.40,.80,esc(ci[0])),anel_(0,.40,esc(ci[0]*.95)),anel_(.38,.76,'0c0807',h=1.095,fx=fenda),anel_(0,.38,'0c0807',h=1.095,fx=fenda))
    for (x,z),q in(((brilho,.17),) if brilho and not LG else ()):
        hh=1.06 if LG else 1; cc=ux*(ri*x)+uz*(ri*z*1.16*asp); o=(t*math.sqrt(1-cc.length_squared)+cc)*(1.075 if fenda==1 else 1.13)*hh; bm=bmesh.new(); vs=[bm.verts.new(o+ux*(ri*q*cos(tau*i/8))+uz*(ri*q*sin(tau*i/8)*asp*1.16)) for i in range(8)]; bm.faces.new(vs); n0=len(s.F); s.luz=1; s.add(bm,'acetinado','ffffff',M); s.luz=0; W=(s.B@M).to_3x3()@t
        a,b,c_=[Vector(s.V[j]) for j in s.F[n0][:3]]
        if (b-a).cross(c_-a).dot(W)<0: s.F[n0]=s.F[n0][::-1]; s.C[n0]=s.C[n0][::-1]; s.UV[n0]=s.UV[n0][::-1]
    if abre is not None and not LG:
        g=.0052/min(r)+1 if min(r)>.012 else 1.16; e0=lambda a:abre-caido*(a/1.7)**2; bm=bmesh.new(); A=[]
        for i in range(11):
            a=-1.7+3.4*i/10; e=e0(a); A.append([bm.verts.new(D(a,e,1.0)),bm.verts.new(D(a,e,g))]+[bm.verts.new(D(a,e+(pi/2-e)*j/3,g)) for j in(1,2)]+[bm.verts.new(D(a,pi/2-.02,g))])
        [bm.faces.new((a[j],b[j],b[j+1],a[j+1])) for a,b in zip(A,A[1:]) for j in range(4)]; bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.03); n0=len(s.F); s.add(bm,'acetinado',pele,M); O=s.B@M@V((0,0,0))
        for i in range(n0,len(s.F)):
            a,b,c_=[Vector(s.V[j]) for j in s.F[i][:3]]
            if (b-a).cross(c_-a).dot(a-O)<0: s.F[i]=s.F[i][::-1]; s.C[i]=s.C[i][::-1]; s.UV[i]=s.UV[i][::-1]
        if cilio: q=r[0]*.085*grosso; P=[M@D(a,e0(a)+.03,g+.02) for a in[-1.5+3.0*i/8 for i in range(9)]]; P=P+[P[-1]+V((k*r[0]*.16,.003,r[2]*.10))] if k>0 else [P[0]+V((k*r[0]*.16,.003,r[2]*.10))]+P; w=[q*(.55+.6*sin(pi*i/(len(P)-1))) for i in range(len(P))]; s.tubo([tuple(x) for x in P],w,'fosco',cilio,5)

import jogo as _j
def grava(n,f,oc=0,**k):
    'LONGE=1 gera a versao de longe, com rosto simples mas inteiro'
    _j.SAI=os.environ.get('SAIDA','/home/claude/det/novo'); 
    if LG: s=EL(7,0)
    else: s=E(7)
    f(s); oc and s.oculta(); s.jogo(n,**k)
