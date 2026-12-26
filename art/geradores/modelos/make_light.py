"""Gera as versões leves de public/models em public/models-light.

Mesmos nomes, partes, encaixes, medidas e paleta dos originais. Só muda a quantidade de triângulos.
Uso: python art/geradores/modelos/make_light.py [parte-do-nome ...]
"""
from lib import *
import glob
import shutil
import bmesh
from mathutils.bvhtree import BVHTree

SRC = os.environ.get('SRC') or os.path.join(HERE, '..', 'public', 'models')
DST = os.environ.get('OUT_LIGHT') or os.path.join(HERE, '..', 'public', 'models-light')

# Alvo de triângulos por modelo. O que não está aqui usa o alvo da pasta.
TARGET = {
    # lotes 9 e 10
    'kit/shop-bakery': 1300, 'kit/shop-pharmacy': 1300, 'kit/shop-market': 1900, 'kit/shop-bar': 1300, 'kit/shop-icecream': 1300,
    'kit/shop-barber': 1300, 'kit/shop-florist': 1800, 'kit/shop-bookstore': 1500, 'kit/shop-closed': 1500,
    'props/bench-broken': 800, 'props/lamp-post-broken': 900, 'props/fountain-broken': 750, 'props/swing-broken': 600, 'props/bus-stop-broken': 700,
    'props/popcorn-cart-broken': 700, 'props/planter-square-broken': 600, 'props/cafe-table-broken': 450,
    'props/stall-fruit': 3000, 'props/stall-fish': 2300, 'props/stall-pastel': 1600, 'props/crate-wood': 500, 'props/crate-tomato': 1100,
    'props/market-scale': 650, 'props/grain-sacks': 1100, 'props/shopping-trolley': 900,
    'big/piano': 1300, 'big/vending-machine': 1500, 'big/rowboat': 800, 'big/kiddie-pool': 1100, 'big/filing-cabinet': 700,
    'big/concrete-mixer': 1300, 'big/water-tank': 900, 'big/pool-table': 1900, 'big/arcade': 850,
    # lote 8
    'piles/tires-stacks': 4400, 'piles/tires-row': 4400, 'piles/metal-tall': 4000, 'piles/metal-long': 3000,
    'piles/bottles-long': 3000, 'piles/bottles-crates': 3000, 'piles/leaves-long': 2600, 'piles/leaves-tall': 2600, 'piles/leaves-garden': 2600,
    'trash/fruit-net': 600, 'trash/bike-wheel': 420,
    'clog/drain': 1800, 'clog/pipe': 1200, 'clog/final-plug': 1500,
    'rares/fossil': 1200, 'scenery/building-a': 1400, 'scenery/building-b': 1000, 'scenery/building-c': 1000,
    'scenery/newsstand': 5000, 'scenery/car': 3800, 'scenery/vacuum-truck': 4200,
    'scenery/platform': 8600, 'scenery/plaza-floor': 3800, 'scenery/sidewalk': 5800,
    'scenery/lamp-post': 1500, 'scenery/tree': 2000, 'scenery/planter': 1600,
    'scenery/bench': 900, 'scenery/bicycle': 1500, 'scenery/cone': 300, 'scenery/trash-bin': 700,
    'stations/dumpster': 2600, 'stations/shelf': 2600, 'stations/shop': 5000,
    'tools/hand': 2400, 'tools/suction': 3200, 'tools/hook': 1500, 'tools/hose': 1300, 'tools/shovel': 1000,
    'trash/can': 420, 'trash/bottle': 420, 'trash/bottle-crushed': 420, 'trash/jug': 400, 'trash/gear': 420,
    'trash/tire-car': 420, 'trash/tire-motorcycle': 520, 'kit/floor-center': 1600, 'piles/tires': 2600, 'piles/metal': 2200, 'piles/mud': 1800, 'piles/leaves-large': 3600, 'piles/leaves-medium': 2700, 'props/gazebo': 1300, 'props/fountain': 900, 'props/palm': 900, 'props/flower-bed': 700, 'props/popcorn-cart': 700,
    'drains/clog-leaves': 1500, 'drains/clog-trash': 1000, 'piles/leaves-small': 1700, 'trash/leaf-wide': 120, 'trash/leaf-thin': 120, 'trash/twig-leaves': 150,
}
FOLDER_TARGET = {'clog': 9500, 'rares': 700, 'trash': 290, 'tools': 2000, 'scenery': 1500, 'stations': 3000,
                 'kit': 500, 'props': 480, 'big': 420, 'piles': 1800, 'dirt': 200, 'drains': 400, 'people': 1500}
# Peça solta menor que isto (em metros) some. Vale só para o que nunca chega perto da câmera.
MIN_PART = {'scenery': .035, 'stations': .03, 'clog': .05}
# Modelos com faixas de cor em superfície lisa: a divisa entre cores é tratada como borda, para não serrilhar.
KEEP_BANDS = {'trash/can', 'trash/bottle', 'trash/bottle-crushed', 'trash/jug'}
# Estas pastas giram ou voam: precisam ficar inteiras por todos os lados.
ALL_SIDES = {'trash', 'rares', 'tools', 'big', 'people'}


def tri_count(o):
    o.data.calc_loop_triangles()
    return len(o.data.loop_triangles)


def color_key(uv):
    return (round(uv[0] * 16 - .5), round(uv[1] * 16 - .5))


def view_dirs(all_sides):
    n, out = 160, []
    for i in range(n):
        z = 1 - 2 * (i + .5) / n
        r, a = math.sqrt(1 - z * z), i * 2.39996
        if all_sides or z > -.12:
            out.append(Vector((r * cos(a), r * sin(a), z)))
    return out


def hidden_faces(bm, all_sides):
    """Faces que não aparecem de nenhum ângulo."""
    bm.faces.ensure_lookup_table()
    tree, dirs, dead = BVHTree.FromBMesh(bm), view_dirs(all_sides), []
    for f in bm.faces:
        if f.calc_area() > .25:  # face grande custa pouco e pode aparecer por uma fresta
            continue
        c = f.calc_center_median()
        pts = [c] + [c.lerp(v.co, .8) for v in f.verts]
        order = sorted(dirs, key=lambda d: -abs(d.dot(f.normal)))
        if not any(tree.ray_cast(p + d * .0015, d)[0] is None for d in order for p in pts):
            dead.append(f)
    return dead


def delete_faces(bm, faces):
    bmesh.ops.delete(bm, geom=faces, context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')


def parts(bm):
    """Peças soltas, cada uma como lista de vértices."""
    bm.verts.index_update()
    bm.verts.ensure_lookup_table()
    seen = set()
    for v0 in bm.verts:
        if v0.index in seen:
            continue
        stack, part = [v0], []
        seen.add(v0.index)
        while stack:
            v = stack.pop()
            part.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if w.index not in seen:
                    seen.add(w.index)
                    stack.append(w)
        yield part


def drop_parts(bm, limit, hidden):
    """Remove peças pequenas demais e peças totalmente escondidas."""
    dead = []
    for part in parts(bm):
        size = max(max(v.co[k] for v in part) - min(v.co[k] for v in part) for k in range(3))
        if size < limit or all(f in hidden for v in part for f in v.link_faces):
            dead += part
    bmesh.ops.delete(bm, geom=dead, context='VERTS')


def simple_tires(bm):
    """Troca cada pneu do bloco por um anel de poucos lados, na mesma posição e tamanho."""
    import numpy as np
    dead, rings = [], []
    for part in parts(bm):
        P = np.array([v.co[:] for v in part])
        if len(part) < 60:  # frisos e cravos: não aparecem de longe
            dead += part
            continue
        c = (P.min(0) + P.max(0)) / 2
        for _ in range(3):
            w, V = np.linalg.eigh(np.cov((P - c).T))
            Q = (P - c) @ V
            c = c + V @ ((Q.min(0) + Q.max(0)) / 2)
        Q = (P - c) @ V
        rad = np.hypot(Q[:, 1], Q[:, 2])
        outer, inner, half = rad.max(), rad.min(), np.abs(Q[:, 0]).max()
        if not (.15 < outer < .8 and inner > outer * .3 and half < outer * .6):
            continue
        dead += part
        rings.append((c, V, outer, inner, half, part[0].link_faces[0].material_index))
    layer = bm.loops.layers.uv.active
    for c, V, outer, inner, half, mat_i in rings:
        N, grid = 10, []
        for k in range(N):
            a = TAU * k / N
            loop = []
            for h, q in ((-half, outer * .93), (half, outer * .93), (half * .8, inner), (-half * .8, inner)):
                loop.append(bm.verts.new(c + V @ np.array([h, q * cos(a), q * sin(a)])))
            grid.append(loop)
        for k in range(N):
            for j in range(4):
                f = bm.faces.new((grid[k][j], grid[(k + 1) % N][j], grid[(k + 1) % N][(j + 1) % 4], grid[k][(j + 1) % 4]))
                f.material_index, f.smooth = mat_i, True
    bmesh.ops.delete(bm, geom=dead, context='VERTS')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    print('PNEUS', len(rings))


def lighten(o, target, folder, name):
    """Simplifica uma malha. A cor vira material provisório, para nunca misturar entre faces."""
    me = o.data
    glass = {i for i, m in enumerate(me.materials) if m and m.name.startswith('glass')}
    originals = list(me.materials)
    bm = bmesh.new()
    bm.from_mesh(me)
    uv = bm.loops.layers.uv.active
    colors = {}
    for f in bm.faces:
        u = [sum(l[uv].uv[k] for l in f.loops) / len(f.loops) for k in (0, 1)]
        key = (f.material_index, color_key(u))
        if key not in colors:
            colors[key] = (len(colors), f.loops[0][uv].uv.copy())
        f.material_index = colors[key][0]
        f.smooth = True
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0002)
    if name in ('clog/layer-6-tires', 'piles/tires'):
        simple_tires(bm)
    # Esconder face antes de simplificar abriria buracos. Então só peças inteiras saem agora;
    # as faces escondidas saem no fim, e o alvo já conta com isso.
    cull = not glass and folder != 'tools'  # ferramenta fica colada na câmera: inteira
    hidden = set(hidden_faces(bm, folder in ALL_SIDES)) if cull else set()
    drop_parts(bm, MIN_PART.get(folder, 0), hidden)
    alive = [f for f in bm.faces]
    share = sum(1 for f in alive if f not in hidden) / max(1, len(alive))
    goal = target / max(share, .35)
    # A laje do prédio some ao simplificar, porque é quase plana com a mureta. Guarda e recoloca no fim.
    roof = []
    if name.startswith('scenery/building'):
        flat = [f for f in bm.faces if f.normal.z > .95 and f.calc_area() > 8]
        roof = [([v.co + Vector((0, 0, .02)) for v in f.verts], f.material_index) for f in flat]
    if name in KEEP_BANDS:
        bands = [e for e in bm.edges if len({f.material_index for f in e.link_faces}) > 1]
        bmesh.ops.split_edges(bm, edges=bands)
    me.materials.clear()
    for i in range(len(colors)):
        me.materials.append(bpy.data.materials.new(f'tmp{i}'))
    bm.to_mesh(me)
    bm.free()
    if me.has_custom_normals:
        bpy.context.view_layer.objects.active = o
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    for _ in range(4):
        n = tri_count(o)
        if n <= goal:
            break
        d = o.modifiers.new('d', 'DECIMATE')
        d.ratio = goal / n * .995
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier='d')
    if cull:
        bm = bmesh.new()
        bm.from_mesh(me)
        delete_faces(bm, hidden_faces(bm, folder in ALL_SIDES))
        for points, mat_i in roof:
            f = bm.faces.new([bm.verts.new(p) for p in points])
            f.material_index, f.smooth = mat_i, True
        bm.to_mesh(me)
        bm.free()
    back = {i: (mat_i, spot) for (mat_i, _), (i, spot) in colors.items()}
    layer = me.uv_layers.active.data
    mats = []
    for p in me.polygons:
        mat_i, spot = back[p.material_index]
        mats.append(mat_i)
        for li in p.loop_indices:
            layer[li].uv = spot
    me.materials.clear()
    for m in originals:
        me.materials.append(m)
    me.polygons.foreach_set('material_index', mats)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth_by_angle(angle=.7)


def convert(path):
    name = os.path.relpath(path, SRC)[:-4].replace(os.sep, '/')
    folder = name.split('/')[0]
    out = os.path.join(DST, name + '.glb')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(path, 'rb') as f:
        head = f.read(20)
        g = json.loads(f.read(int.from_bytes(head[12:16], 'little')))
    count = sum(g['accessors'][p['indices']]['count'] // 3 for m in g['meshes'] for p in m['primitives'])
    if count <= TARGET.get(name, FOLDER_TARGET[folder]):  # já é leve: usa o mesmo arquivo
        shutil.copyfile(path, out)
        print('IGUAL', name, count)
        return
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    objs = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in objs if o.type == 'MESH']
    total = sum(tri_count(o) for o in meshes)
    target = TARGET.get(name, FOLDER_TARGET[folder])
    for o in meshes:
        n = tri_count(o)
        lighten(o, max(24, int(target * n / total)), folder, name)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=out, use_selection=True, export_yup=True)
    print('LEVE', name, total, '->', sum(tri_count(o) for o in meshes))
    sys.stdout.flush()
    for o in objs:
        bpy.data.objects.remove(o)
    bpy.ops.outliner.orphans_purge(do_recursive=True)


if __name__ == '__main__':
    wanted = sys.argv[1:]
    for path in sorted(glob.glob(os.path.join(SRC, '*', '*.glb'))):
        if not wanted or any(w in path.replace(os.sep, '/') for w in wanted):
            convert(path)
