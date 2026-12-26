"""Desenha os ícones a partir dos modelos 3D.
Uso: python art/geradores/icones/icons_3d.py [filtro]      Ex.: python art/geradores/icones/icons_3d.py tools/hand
Depois: python art/geradores/icones/icons_finish.py"""
from lib import *

ONLY = sys.argv[1] if len(sys.argv) > 1 else ''
RAW = os.environ.get('RAW') or os.path.join(tempfile.gettempdir(), 'icones-brutos')
ROOT = os.path.join(HERE, '..', 'public', 'models'); UP = os.environ.get('UPGRADES') or os.path.join(tempfile.gettempdir(), 'melhorias')
PX_ = int(os.environ.get('PX', 384))
# giro do modelo (graus), altura da câmera (graus), inclinação na tela (graus; None = automática)
VIEW = json.load(open(os.path.join(HERE, 'geradores', 'icones', 'icons_3d.json')))

stage(None, sun=(.75, -.25, .35), e=3.3, amb=.95)
S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'; S.cycles.samples = int(os.environ.get('SMP', 32))
S.render.resolution_x = S.render.resolution_y = PX_
sun = next(o for o in S.collection.objects if o.type == 'LIGHT')
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.clip_end = 500; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co


def icon(src, out, key):
    v = {**VIEW['padrao'], **VIEW.get(key.split('/')[0], {}), **VIEW.get(key, {})}
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=src); new = [o for o in bpy.data.objects if o not in old]
    bpy.context.view_layer.update()
    top = [o for o in new if o.parent is None]; piv = bpy.data.objects.new('p', None); S.collection.objects.link(piv)
    for o in top: o.parent = piv
    piv.rotation_euler = [math.radians(a) for a in v['giro']]; bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); P = [o.matrix_world @ q.co for o in new if o.type == 'MESH' for q in o.data.vertices]
    el = math.radians(v['altura']); d = Vector((0, -cos(el), sin(el))); q = d.to_track_quat('Z', 'Y'); r, u = q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0))
    A = [(p.dot(r), p.dot(u)) for p in P]
    # peça comprida: gira na tela até ficar na diagonal, que aproveita melhor o quadrado
    roll = v.get('tela')
    if roll is None:
        mx, my = sum(a for a, _ in A) / len(A), sum(b for _, b in A) / len(A); sxx = sum((a - mx) ** 2 for a, _ in A); syy = sum((b - my) ** 2 for _, b in A); sxy = sum((a - mx) * (b - my) for a, b in A)
        t = .5 * math.atan2(2 * sxy, sxx - syy); w = [((a - mx) * cos(t) + (b - my) * sin(t), -(a - mx) * sin(t) + (b - my) * cos(t)) for a, b in A]
        el_ = (max(a for a, _ in w) - min(a for a, _ in w)) / max(1e-6, max(b for _, b in w) - min(b for _, b in w))
        roll = 0
        if el_ > 2.1:
            roll = 45 - math.degrees(t)
            while roll > 90: roll -= 180
            while roll < -90: roll += 180
    ro = math.radians(roll); B = [(a * cos(ro) - b * sin(ro), a * sin(ro) + b * cos(ro)) for a, b in A]
    x0, x1, y0, y1 = min(a for a, _ in B), max(a for a, _ in B), min(b for _, b in B), max(b for _, b in B)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; c = (cx * cos(ro) + cy * sin(ro), -cx * sin(ro) + cy * cos(ro)); size = max(x1 - x0, y1 - y0)
    co.rotation_euler = (q @ Euler((0, 0, -ro)).to_quaternion()).to_euler(); co.location = r * c[0] + u * c[1] + d * 100
    # a luz vem sempre do alto, à esquerda de quem olha o ícone
    sun.rotation_euler = (co.rotation_euler.to_quaternion() @ Euler((-.62, -.55, 0)).to_quaternion()).to_euler()
    cam.ortho_scale = size / .86
    p = os.path.join(RAW, out + '.png'); os.makedirs(os.path.dirname(p), exist_ok=True); S.render.filepath = p; bpy.ops.render.render(write_still=True)
    for o in new + [piv]: bpy.data.objects.remove(o)
    print('ICONE', out, 'inclinacao', round(roll)); sys.stdout.flush()


VIEW['people']={'giro':[0,0,-18],'altura':12,'tela':0}; VIEW['shops']={'giro':[0,0,-20],'altura':16,'tela':0}
for k in ('dog','cat'): VIEW['people/'+k]={'giro':[0,0,-40],'altura':18,'tela':0}
big='piano vending-machine rowboat kiddie-pool filing-cabinet concrete-mixer water-tank pool-table arcade'.split()
Z=ROOT+'/'
J=[(Z+'big/'+n,'big/'+n) for n in big]+[(Z+'people/'+n,'people/'+n) for n in 'grandma man baker kid dog cat'.split()]+[(Z+'kit/shop-'+n,'shops/'+n) for n in 'bakery pharmacy market bar icecream barber florist bookstore'.split()]
for m,o in J: icon(m+'.glb',o,o)
