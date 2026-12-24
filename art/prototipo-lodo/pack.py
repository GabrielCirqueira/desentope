import json,struct,base64,numpy as np
R='/home/claude/projeto/'
L=json.load(open(R+'public/layouts/plaza-base.json'));PAL=json.load(open(R+'art/palette.json'))
EXTRA=['tools/hand','trash/bottle','trash/can','trash/leaf-wide','big/sofa','big/fridge','big/washing-machine','big/wardrobe','piles/leaves-large','piles/bags','piles/bottles','piles/wood','piles/tires','piles/metal','piles/mud','piles/rubble','props/fountain','props/pigeon','props/bandstand','scenery/bench','props/bush','props/flower-bed','props/planter-square','props/potted-plant','props/flag-line','props/palm','props/tree-large','props/gazebo','props/lamp-globe','props/bike-rack','props/monument','big/mattress','big/old-tv','piles/mixed']
import os
ms=sorted({i['model'] for i in L['items']+L['exampleTrash']}|{m for m in EXTRA if os.path.exists(R+'public/models/'+m+'.glb')})
print('extra sem', [m for m in EXTRA if m not in ms]); print(sorted(os.listdir(R+'public/models/props')),sorted(os.listdir(R+'public/models/big')))
T={5126:('f4',4),5123:('u2',2),5125:('u4',4),5121:('u1',1),5120:('i1',1),5122:('i2',2)};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def load(m):
    b=open(R+'public/models/'+m+'.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t,s=T[a['componentType']];k=N[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0) or s*k
        x=np.ndarray((a['count'],k),'<'+t,B,o,(st,s)).astype(float)
        return x/(65535 if t=='u2' else 255) if a.get('normalized') else x
    out=[[],[],[],[]];base=0
    def rec(i,M):
        nonlocal base
        nd=j['nodes'][i];W=np.eye(4)
        if 'matrix' in nd:W=np.array(nd['matrix']).reshape(4,4).T
        else:
            q=nd.get('rotation',[0,0,0,1]);x,y,z,w=q;s=nd.get('scale',[1,1,1])
            W[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(s);W[:3,3]=nd.get('translation',[0,0,0])
        W=M@W
        if 'mesh' in nd:
            for p in j['meshes'][nd['mesh']]['primitives']:
                P=acc(p['attributes']['POSITION'])@W[:3,:3].T+W[:3,3];Q=acc(p['attributes']['NORMAL'])@W[:3,:3].T;U=acc(p['attributes']['TEXCOORD_0'])
                out[0].append(P);out[1].append(Q/np.maximum(1e-9,np.linalg.norm(Q,axis=1,keepdims=True)));out[2].append(U);out[3].append(acc(p['indices']).ravel()+base);base+=len(P)
        for c in nd.get('children',[]):rec(c,W)
    for r in j['scenes'][0]['nodes']:rec(r,np.eye(4))
    return [np.concatenate(o) for o in out]
G=int(os.environ.get('GRID','16'))
H={};BIN=b''
for m in ms:
    P,Q,U,I=load(m);k=(np.floor((1-U[:,1])*G)*G+np.floor(U[:,0]*G)).astype(int)
    a=np.round(P*1000).astype('<i2').tobytes()+np.round(Q*127).astype('i1').tobytes()+k.astype('u1').tobytes()
    a+=b'\0'*(-len(a)%4)+I.astype('<u4').tobytes() if len(P)>65535 else b'\0'*(-len(a)%4)+I.astype('<u2').tobytes();a+=b'\0'*(-len(a)%4)
    H[m]=[len(BIN),len(P),len(I)];BIN+=a
    if m in('kit/floor-plain','scenery/tree'):print(m,{n:int((k==v['i']).sum()) for n,v in PAL.items() if (k==v['i']).any()},'fora',int((~np.isin(k,[v['i'] for v in PAL.values()])).sum()))
json.dump(dict(pal=[[v['hex'],v['r'],v['m'],v['e'],v['a'],n] for n,v in sorted(PAL.items(),key=lambda t:t[1]['i'])],models=H,items=[[i['model'],*i['position'],i['rotationY']] for i in L['items']],trash=[[i['model'],*i['position'],i['rotationY']] for i in L['exampleTrash']],bin=base64.b64encode(BIN).decode()),open('/home/claude/proto/www/praca.json','w'),separators=(',',':'))
print(len(ms),len(BIN)/1e6,'MB')
