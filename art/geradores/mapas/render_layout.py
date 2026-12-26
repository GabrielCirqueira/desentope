"""Desenha um layout. Uso: python art/geradores/mapas/render_layout.py plaza-base saida.png [agua] [olho]"""
from lib import *

# plaza-base fica no jogo (src/configuracao/regioes/mapas); plaza-large é só a prova de expansão (art/layouts).
GAME = os.path.join(HERE, '..', 'src', 'configuracao', 'regioes', 'mapas'); PROOF = os.path.join(HERE, 'layouts'); ROOT = os.environ.get('MODELS') or os.path.join(HERE, '..', 'public', 'models')
name, png, flags = sys.argv[1], sys.argv[2], sys.argv[3:]
L = GAME if os.path.exists(os.path.join(GAME, name + '.json')) else PROOF
data = json.load(open(os.path.join(os.environ.get('LAYOUT_OUT') or L, name + '.json')))
cache = {}; tris = 0


def load(m):
    if m not in cache:
        old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, m + '.glb')); new = [o for o in bpy.data.objects if o not in old]
        bpy.context.view_layer.update(); ms = [(o, o.matrix_world.copy()) for o in new if o.type == 'MESH']
        for o in new: o.hide_render = True
        n = 0
        for o, _ in ms: o.data.calc_loop_triangles(); n += len(o.data.loop_triangles)
        cache[m] = (ms, n)
    return cache[m]


stage(None, sun=(.75, .15, .5), e=3.0, amb=.75)
for it in data['items'] + data.get('exampleTrash', []):
    ms, n = load(it['model']); tris += n; x, y, z = it['position']
    T = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(it['rotationY'], 4, 'Z')
    for o, mw in ms: c = o.copy(); c.parent = None; S.collection.objects.link(c); c.matrix_world = T @ mw; c.hide_render = False
print('CENA', name, len(data['items']), len(data.get('exampleTrash', [])), 'triangulos', tris, 'modelos', len(cache))
W, H_ = len(data['map'][0]) * 4, len(data['map']) * 4
if 'agua' in flags:
    m = bpy.data.materials.new('water'); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (.045, .2, .2, 1); b.inputs['Roughness'].default_value = .12; b.inputs['Alpha'].default_value = .72
    o = mesh_raw([(-W / 2 + 6, -H_ / 2 + 14, .4), (W / 2 - 6, -H_ / 2 + 14, .4), (W / 2 - 6, H_ / 2 - 6, .4), (-W / 2 + 6, H_ / 2 - 6, .4)], [(0, 1, 2, 3)]); o.data.materials.append(m)
if 'olho' in flags: shot(png, (-7, -13.5, 2.0), (4, 6, 1.0), 20, 1600, 900, 20)
else: shot(png, (-W * .22, -H_ * 1.08, W * .55 + 12), (0, -H_ * .04, 0), 30 if W < 60 else 31, 1700, 1050, 20)
