"""Desenha original (atrás) e leve (na frente) lado a lado. Uso: python art/geradores/modelos/compare_light.py saida.png pasta/modelo ..."""
from lib import *

ROOTS = [os.path.join(HERE, '..', 'public', 'models'), os.environ.get('OUT_LIGHT') or os.path.join(HERE, '..', 'public', 'models-light')]
png, names = sys.argv[1], sys.argv[2:]
cols = len(names)
stage(sun=(.7, .15, .35), amb=.8)
for i, n in enumerate(names):
    scale = None
    for row, root in enumerate(ROOTS):
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(root, n + '.glb'))
        new = [o for o in bpy.data.objects if o not in before]
        bpy.context.view_layer.update()
        pts = [o.matrix_world @ v.co for o in new if o.type == 'MESH' for v in o.data.vertices]
        lo = [min(p[k] for p in pts) for k in range(3)]
        hi = [max(p[k] for p in pts) for k in range(3)]
        scale = scale or .86 / max(max(hi[0] - lo[0], hi[1] - lo[1]), (hi[2] - lo[2]) * .8)
        mid = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]))
        T = Matrix.Translation((i - (cols - 1) / 2, .62 - row * 1.24, 0)) @ Matrix.Rotation(.45, 4, 'Z') @ Matrix.Scale(scale, 4) @ Matrix.Translation(-mid)
        for o in [x for x in new if x.parent is None]:
            o.matrix_world = T @ o.matrix_world
d = max(cols, 2.6) * 2.4
shot(png, (0, -d * .8, d * .62), (0, -.02, .28), 36 * d / max(cols, 2.6) * .93, 1700, int(1700 * 2.1 / max(cols, 2.6)), 20)
