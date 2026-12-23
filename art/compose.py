import bpy, sys, math, os
sys.argv=[sys.argv[0]]+sys.argv[1:]
from lib import *
ROOT=os.path.join(OUT,''); CACHE={}
def load(n):
    if n in CACHE: return CACHE[n]
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=ROOT+n+'.glb'); new=[o for o in bpy.data.objects if o not in b]
    bpy.context.view_layer.update(); CACHE[n]=[(o.name.split('.')[0],o,o.matrix_world.copy()) for o in new]
    for o in new: o.hide_render=True
    return CACHE[n]
def add(n,l=(0,0,0),rz=0,s=1,rot=None,skip=(),partrot={}):
    T=Matrix.Translation(l)@Euler(rot or (0,0,rz)).to_matrix().to_4x4()@Matrix.Scale(s,4)
    for nm,o,mw in load(n):
        if o.type!='MESH' or nm in skip: continue
        c=o.copy(); c.parent=None; S.collection.objects.link(c); m=mw
        if nm in partrot: p=mw.translation.copy(); m=Matrix.Translation(p)@Euler(partrot[nm]).to_matrix().to_4x4()@Matrix.Translation(-p)@mw
        c.matrix_world=T@m; c.hide_render=False
def slots(n): return {nm:mw.translation.copy() for nm,o,mw in load(n) if o.type=='EMPTY'}
mode=sys.argv[1]
if mode=='shelf':
    stage(); add('stations/shelf'); sl=slots('stations/shelf')
    order='clover nest kite wallet umbrella flip-flop message-bottle glasses old-phone watch old-coin rubber-duck guitar paddle beach-chair helmet skateboard soccer-ball trophy golden-bicycle safe garden-gnome statue fossil'.split()
    for i,n in enumerate(order):
        load('rares/'+n); me=[o for nm,o,m in CACHE['rares/'+n] if o.type=='MESH'][0]; pts=[me.matrix_world@v.co for v in me.data.vertices]; d=[max(p[k] for p in pts)-min(p[k] for p in pts) for k in range(3)]
        rz={'golden-bicycle':1.15,'skateboard':1.1,'flip-flop':.3}.get(n,.3); w=d[0]*abs(cos(rz))+d[1]*abs(sin(rz)); s=min(.40/max(w,.01),.43/d[2],.40/max(d[1]*abs(cos(rz))+d[0]*abs(sin(rz)),.01)); add('rares/'+n,sl[f'slot-{i+1:02d}'],rz,s)
    shot('shelf.png',(-.7,-6.6,2.1),(0,0,1.60),62,1600,1360,36)
else:
    cleared=8 if mode=='end' else 4; wz=4-.5*cleared; end=mode=='end'
    stage(None,sun=(.80,.12,.55) if not end else (1.10,.1,.75),e=3.0,amb=.7 if not end else .55)
    if end: next(l for l in bpy.data.lights).color=(1,.80,.55)
    add('scenery/plaza-floor'); add('scenery/sidewalk'); F=slots('scenery/plaza-floor'); W=slots('scenery/sidewalk')
    add('scenery/newsstand',F['slot-newsstand']); add('scenery/car',F['slot-car'],.5); add('scenery/bench',F['slot-bench-left'],X); add('scenery/bench',F['slot-bench-right'],-X); add('scenery/bicycle',F['slot-bicycle'],.9); add('scenery/planter',F['slot-planter']); p=F['slot-planter']; add('scenery/tree',(p.x,p.y,.66)); add('scenery/lamp-post',F['slot-lamp-post'])
    add('stations/dumpster',W['slot-dumpster'],PI); add('stations/shop',W['slot-shop'],PI); add('stations/shelf',W['slot-shelf'],PI); add('scenery/vacuum-truck',W['slot-truck'],-X)
    for x in(-5.2,4.6): add('scenery/cone',(x,20.2,4.52))
    add('scenery/trash-bin',(-19.6,8,4.52),X); add('scenery/trash-bin',(19.6,-6,4.52),-X)
    for i,(x,n) in enumerate([(-26,'c'),(-14.5,'a'),(-4,'b'),(7.5,'c'),(19,'a'),(29,'b')]): add('scenery/building-'+n,(x,28.8,4.35))
    for i,(y,n) in enumerate([(20,'b'),(9,'c'),(-3,'a'),(-14,'b')]): add('scenery/building-'+n,(-28.8,y,4.35),X); add('scenery/building-'+n,(28.8,y,4.35),-X)
    road=mesh_raw([(-80,-80,4.2),(80,-80,4.2),(80,80,4.2),(-80,80,4.2)],[(0,1,2,3)])
    vs=[];q=24.05
    road.data.clear_geometry(); road.data.from_pydata([(-90,-90,4.2),(90,-90,4.2),(90,90,4.2),(-90,90,4.2),(-q,-q,4.2),(q,-q,4.2),(q,q,4.2),(-q,q,4.2)],[],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    m=bpy.data.materials.new('road'); m.use_nodes=True; b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(.07,.08,.09,1); road.data.materials.append(m)
    ang=math.atan2(4.5-(max(wz,0)+.24),11.1); add('scenery/platform',(0,0,max(wz,.36)),partrot={'ramp':(-ang,0,0)})
    if not end:
        for i in range(cleared,8):
            n=['leaves','bags','bottles','mud','wood','tires','metal','concrete'][i]; add(f'clog/layer-{i+1}-{n}',(0,0,(7-i)*.5+.32))
        w=mesh_raw([(-18,-18,wz),(18,-18,wz),(18,18,wz),(-18,18,wz)],[(0,1,2,3)]); m=bpy.data.materials.new('water'); m.use_nodes=True; t=m.node_tree; b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(.07,.27,.27,1); b.inputs['Roughness'].default_value=.06; b.inputs['Alpha'].default_value=.80
        nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.6; nz.inputs['Detail'].default_value=3; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],nz.inputs['Vector']); bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.22; bp.inputs['Distance'].default_value=.3; t.links.new(nz.outputs[0],bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal']); w.data.materials.append(m)
        if mode=='mid': shot('scene_mid.png',(-13,-31,17),(0.6,-1.5,2.4),28,1700,1000,20)
        else: add('tools/hook',(1.66,-5.05,wz+1.50),rot=(1.36,0,.22),s=1); shot('scene_fp.png',(1.6,-6.35,wz+2.05),(.1,.8,wz+.85),20,1600,900,20)
    else:
        add('clog/drain'); add('clog/pipe'); shot('scene_end.png',(-13,-31,17),(0.6,-1.5,2.4),28,1700,1000,20)
