"""Calcula uma vez a luz da praça parada: sombra de contato por vértice e um mapa do chão.
Resultado: www/leve.json, que o jogo só lê. Nada disso é recalculado por quadro."""
import json,struct,base64,re,os,numpy as np,time
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
exec(open('pack.py').read().split("G=int(os.environ")[0].replace("print('extra sem'","(lambda *a:0)('x'"))
G=16; MAIN=open('src/main.js').read(); EX=json.loads(re.search(r'const EXTRA = (\[.*?\]);\n',MAIN,re.S)[1].replace("'",'"').replace('[-','[-').replace(' .',' 0.').replace('-.','-0.').replace(',.',',0.'))
R0=R
def kinds(U): return (np.floor((1-U[:,1])*G)*G+np.floor(U[:,0]*G)).astype(int)
def get(m,light):
    global R
    p=R0+'public/models-light/'+m+'.glb'
    if light and os.path.exists(p):
        src=open(p,'rb').read(); os.makedirs('/tmp/l/public/models/'+os.path.dirname(m),exist_ok=True); open('/tmp/l/public/models/'+m+'.glb','wb').write(src); R='/tmp/l/'
    P,Q,U,I=load(m); R=R0; return P,Q,kinds(U),I.astype(int)
def place(P,Q,x,y,z,r,s=1):
    c,n=np.cos(r),np.sin(r);M=np.array([[c,0,n],[0,1,0],[-n,0,c]]);return P*s@M.T+[x,y,z],Q@M.T
rng=np.random.default_rng(1)
def ao(scene,P,N,rays=40,far=3.2):
    out=np.zeros(len(P));t=np.where(np.abs(N[:,[1]])<.9,[[0,1,0]],[[1,0,0]]);T=np.cross(N,t);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;B=np.cross(N,T);O=(P+N*.012).astype('f4')
    for k in range(rays):
        u,v=(k+.5)/rays,(k*.618034)%1;ph=2*np.pi*((v+rng.random(len(P))*.15)%1);r=np.sqrt(u);D=T*(r*np.cos(ph))[:,None]+B*(r*np.sin(ph))[:,None]+N*np.sqrt(1-u);d=scene.run(O,D.astype('f4'),query='DISTANCE',dists=np.full(len(P),far,'f4'))
        out+=np.clip(d/far,0,1)**.6
    return out/rays
def vao(scene,P,N,I,rays,far,low):
    # mede dentro de cada triângulo e não no canto: canto encosta na peça vizinha e daria preto
    T=I.reshape(-1,3);C=P[T].mean(1);S=np.zeros(len(P));W=np.zeros(len(P))
    for j in range(3):
        v=T[:,j];p=P[v]*.62+C*.38;a=ao(scene,p,N[v],rays,far);np.add.at(S,v,a);np.add.at(W,v,1)
    return low+(1-low)*S/np.maximum(W,1)
def mk(tris):
    s=rs.EmbreeScene();TriangleMesh(s,tris.astype('f4'));return s
BIN=b''
def put(P,N,K,A,I):
    global BIN
    o=len(BIN);n=len(P);d=np.zeros(n,dtype=[('p','<i2',3),('k','u1'),('a','u1'),('n','i1',3),('r','u1')]);d['p']=np.clip(np.round(P*1000),-32767,32767);d['k']=K;d['a']=np.round(np.clip(A,0,1)*255);d['n']=np.round(N*127);d['r']=0
    BIN+=d.tobytes();BIN+=I.astype('<u4').tobytes();return [o,n,len(I)]
t0=time.time();LE=re.compile('tree|bush|planter|flower|palm');chunks={};allt=[]
items=[[i['model'],*i['position'],i['rotationY'],1] for i in L['items']]+EX
for m,x,y,z,r,s in items:
    P,Q,K,I=get(m,True);P,Q=place(P,Q,x,y,z,r,s);chunks.setdefault((int(x//14),int(z//14),bool(LE.search(m))),[]).append((P,Q,K,I));allt.append(P[I.reshape(-1,3)])
scene=mk(np.concatenate(allt));out=[];nt=0
for (cx,cz,leaf),l in chunks.items():
    o=np.cumsum([0]+[len(a[0]) for a in l]);P=np.concatenate([a[0] for a in l]);Q=np.concatenate([a[1] for a in l]);K=np.concatenate([a[2] for a in l]);I=np.concatenate([a[3]+b for a,b in zip(l,o)]);out.append(put(P,Q,K,vao(scene,P,Q,I,28,2.6,.3),I));nt+=len(I)//3
print('cenario',len(out),'blocos',nt,'triangulos',round(time.time()-t0,1),'s')
# chão: 512 x 512 sobre 60 x 60 m
S=512;g=(np.arange(S)+.5)/S*60-30;X,Z=np.meshgrid(g,g-4);low=(np.abs(X)<18)&(np.abs(Z+4)<18);top=np.where(low,.35,.95);O=np.stack([X,top,Z],-1).reshape(-1,3).astype('f4');dn=scene.run(O,np.tile(np.array([[0,-1,0]],'f4'),(len(O),1)),query='DISTANCE',dists=np.full(len(O),1.2,'f4')).reshape(S,S);y=np.where(dn<1.1,top-dn,np.where(low,0,.6));y=np.where(np.abs(y-np.where(low,0,.6))<.12,y,np.where(low,0,.6));FP=np.stack([X,y+.012,Z],-1).reshape(-1,3);fl=ao(scene,FP,np.tile([[0,1.,0]],(len(FP),1)),64,3.5).reshape(S,S)
from scipy.ndimage import gaussian_filter;fl=.22+.78*gaussian_filter(fl,.8);print('chao',fl.min().round(2),fl.max().round(2))
# lixo: normal e leve, com chão embaixo
M={}
g2=np.array([[[-9,0,-9],[9,0,9],[9,0,-9]],[[-9,0,-9],[-9,0,9],[9,0,9]]],float)
for m in ms:
    if not re.match('trash|big|piles|dirt|tools/hand',m):continue
    M[m]=[]
    for lt in(False,True):
        P,Q,K,I=get(m,lt);sc=mk(np.concatenate([P[I.reshape(-1,3)],g2-[0,.01 if m!='tools/hand' else 50,0]]));M[m].append(put(P,Q,K,vao(sc,P,Q,I,28,.9,.25),I))
PALS=sorted(PAL.items(),key=lambda t:t[1]['i'])
json.dump(dict(pal=[[v['hex'],v['r'],v['m'],v['e']] for n,v in PALS],chunks=[dict(d=c,leaf=k[2]) for c,k in zip(out,chunks)],models=M,floor=base64.b64encode(np.round(np.clip(fl,0,1)*255).astype('u1').tobytes()).decode(),bin=base64.b64encode(BIN).decode()),open('www/leve.json','w'),separators=(',',':'))
print(len(BIN)/1e6,'MB',round(time.time()-t0,1),'s')
