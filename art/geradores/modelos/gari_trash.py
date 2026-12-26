"""Lixos novos (3 por área) e formatos novos de monte do lote 8.
Uso: OUT=/tmp/m python art/geradores/modelos/gari_trash.py"""
from lib import *
import trash
OLD = set(MODELS)
random.seed(82)


def t(n): done('trash/' + n, 900)


# ---------- folhas ----------
i = mark()
for k in range(7):  # pinha
    for j in range(7): a = j * TAU / 7 + k * .45; r = .052 * sin(PI * (k + 1.4) / 9.4); o = box((.036, .034, .01), (r + .012, 0, .02 + k * .021), C('wood2' if k % 2 else 'bark'), 0, (0, -.55, 0)); xf(len(cur) - 1, rot=(0, 0, a))
lathe([(.02, .0), (.045, .05), (.035, .13), (.005, .175)], C('bark'), v=8); xf(i, (0, 0, .055), (1.25, 0, .4)); t('pine-cone')
i = mark(); tube([(-.42, 0, .02), (-.1, 0, .07), (.2, 0, .06), (.45, 0, .02)], 1, C('olive'), v=5, res=3, taper=[.016, .014, .01, .004])  # palha de palmeira
for k in range(11):
    x = -.3 + k * .066; L0 = .22 * sin(PI * (k + 2) / 14) + .05; z = .055 - .3 * (x - .05) ** 2
    for s in (-1, 1): mesh([(x, 0, z), (x + .03, 0, z), (x + .1, s * L0, z - .035), (x + .085, s * L0 * .98, z - .035)], [(0, 1, 2, 3)], C('green2' if (k + s) % 3 else 'leaf'), .005)
t('palm-leaf')
i = mark(); [rod((0, 0, 0), (.2 + .05 * k, -.06 + .06 * k, .02), .006, C('green3'), 5) for k in range(3)]  # buquê murcho
for k in range(3):
    x, y = .22 + .05 * k, -.066 + .066 * k; m = ['pink', 'red', 'purple'][k]
    for j in range(6): a = j * TAU / 6; sph(.024, (x + .028 * cos(a), y + .028 * sin(a), .035), C(m), 6, 4, (1, 1, .5))
    sph(.018, (x, y, .045), C('yellow'), 6, 4)
box((.1, .07, .03), (.03, 0, .015), C('cream'), .008); torus(.03, .006, (.05, 0, .016), C('red'), 8, 3, (0, X, 0)); t('old-flowers')
# ---------- sacolas ----------
trash.bag(C('blue'), 0, 0); [tube([(s * .05, -.02, .5), (s * .1, -.02, .62), (s * .17, 0, .66), (s * .2, .02, .56), (s * .13, .02, .49)], .022, C('blue'), v=5, res=2) for s in (-1, 1)]; sph(.055, (0, 0, .53), C('blue'), 8, 5)
for k in range(3): i = mark(); extr([(-.05, -.015), (.02, -.015), (.02, -.035), (.06, 0), (.02, .035), (.02, .015), (-.05, .015)], .005, C('white'), (0, 0, .062)); xf(i, (0, -.318, .27), (-.05, k * TAU / 3, 0))
t('bag-recycle')
o = blob(.3, (0, 0, .25), C('wood3'), (1, .85, .95), .04, 3, ang=.6); deform(o, lambda v: (v.x * (1 - .5 * max(0, (v.z - .1) / .19) ** 1.4), v.y * (1 - .5 * max(0, (v.z - .1) / .19) ** 1.4), max(v.z, -.23) + .1 * max(0, v.z - .1) * 3))
lathe([(.09, .5), (.07, .535), (.12, .61), (.105, .615), (.055, .54)], C('wood3'), v=10); torus(.078, .013, (0, 0, .535), C('rope'), 12, 5); [box((.14, .006, .012), (0, -.263 + .004 * k, .3 - k * .035), C('wood2'), 0, (-.1, 0, 0)) for k in range(3)]; box((.1, .01, .09), (.1, -.245, .15), C('red2'), 0, (.1, .2, .1)); t('sack-burlap')
i = mark()  # rede de laranjas
for (x, y, z) in ((0, 0, .06), (.11, .02, .06), (-.1, .04, .06), (.04, -.1, .06), (-.07, -.08, .06), (.05, .1, .07), (0, 0, .15), (.08, -.04, .15), (-.06, .03, .15)): sph(.062, (x, y, z), C('orange'), 7, 4)
for k in range(6): a = k * TAU / 6; tube([(.19 * cos(a), .17 * sin(a), .04), (.18 * cos(a + .3), .16 * sin(a + .3), .14), (.03 * cos(a + .5), .03 * sin(a + .5), .26)], .004, C('red'), v=4, res=2)
[torus(r, .004, (0, 0, z), C('red'), 14, 3) for r, z in ((.19, .07), (.17, .15))]; lathe([(.02, .25), (.03, .3), (.05, .32)], C('red'), v=8); t('fruit-net')
# ---------- garrafas ----------
lathe([(.045, 0), (.052, .008), (.052, .17), (.045, .21), (.02, .255), (.018, .31)], C('green3'), v=14); lathe([(.022, .3), (.022, .315)], C('gold2'), v=12); lathe([(.0535, .05), (.0535, .14)], C('cream'), v=14, cap=False); lathe([(.054, .075), (.054, .11)], C('red2'), v=14, cap=False); xf(0, (0, 0, .053), (X, 0, .3)); t('glass-bottle')
lathe([(.052, 0), (.06, .01), (.06, .12), (.045, .14)], C('petb'), v=14); lathe([(.05, .135), (.05, .165), (.045, .17)], C('red'), v=14); lathe([(.061, .03), (.061, .1)], C('cream'), v=14, cap=False); lathe([(.0615, .05), (.0615, .08)], C('orange'), v=14, cap=False); t('jar')
i = mark(); box((.11, .06, .19), (0, 0, .1), C('pink'), .02, seg=2); box((.075, .062, .09), (0, 0, .1), C('white'), .004); lathe([(.024, .19), (.024, .225), (.02, .23)], C('white'), v=10); cyl(.008, .03, (0, 0, .24), C('white'), v=8); box((.06, .03, .016), (.018, 0, .258), C('white'), .004); xf(i, (0, 0, .031), (X, 0, -.5)); t('shampoo')
# ---------- lama ----------
i = mark(); lathe([(.062, .1), (.066, .2), (.075, .34), (.07, .34), (.058, .2)], C('yellow'), v=12); torus(.074, .009, (0, 0, .335), C('yellow2'), 12, 4)
loft([(-.07, .05, 0, .13, 3), (0, .058, 0, .14, 3), (.09, .052, 0, .1, 2.5), (.15, .045, 0, .07, 2.5), (.175, .02, .01, .045, 2.5)], C('yellow'), v=12); box((.25, .115, .022), (.05, 0, .008), C('wood2'), .006); noise(blob(.07, (.1, .01, .05), C('mud'), (1.3, 1, .7), .1, 2), .02, 9); blob(.05, (0, -.05, .22), C('mud2'), (1, .5, 1.2), .15, 1); xf(i, (0, 0, .0), (0, 0, .3)); t('rain-boot')
noise(blob(.17, (0, 0, .1), C('mud'), (1.1, 1, .7), .06, 3), .05, 6, 4)  # torrão com raiz
for k in range(7): a = k * .9; tube([(.1 * cos(a), .1 * sin(a), .12), (.19 * cos(a + .2), .19 * sin(a + .2), .16 - .02 * (k % 3)), (.27 * cos(a + .1), .27 * sin(a + .1), .05)], 1, C('wood3'), v=4, res=2, taper=[.013, .009, .003])
[tube([(0, 0, .19), (.03 * cos(a), .03 * sin(a), .28), (.12 * cos(a), .12 * sin(a), .31)], .007, C('green2'), v=4, res=2) for a in (.5, 2.4, 4.4)]; t('mud-roots')
i = mark(); lathe([(.1, 0), (.15, .2), (.165, .2), (.165, .235), (.145, .235), (.14, .2), (.09, .03)], C('leaf2'), v=14); xf(i, (0, 0, .12), (1.3, 0, .5)); noise(blob(.13, (.1, -.12, .07), C('mud2'), (1.2, 1.1, .6), .08, 2), .03, 7); [tube([(.1, -.14, .1), (.16 + .04 * k, -.2, .16), (.2 + .05 * k, -.24, .08)], .007, C('green'), v=4, res=2) for k in range(2)]; t('flower-pot')
# ---------- madeira ----------
box((.4, .4, .035), (0, 0, .32), C('wood'), .01, (.12, 0, 0)); [box((.04, .04, .33), (x, y, .155), C('wood2'), .006, (y * .3, -x * .3, 0)) for x, y in ((-.16, -.16), (.16, -.16), (-.16, .16))]; box((.04, .04, .16), (.18, .17, .25), C('wood2'), .006, (.2, .1, 0))
for s in (-1, 1): box((.04, .035, .42), (s * .17, .2, .53), C('wood2'), .006, (-.12, 0, 0))
box((.36, .025, .07), (0, .22, .68), C('wood'), .006, (-.12, 0, 0)); box((.3, .02, .06), (-.05, .2, .52), C('wood3'), .005, (-.12, .5, 0)); rod((.3, -.2, .02), (.55, -.05, .02), .02, C('wood2'), 6); t('chair-broken')
[box((.1, .7, .03), (-.36 + k * .145, R(-.02, .02), .125), C('wood3' if k % 2 else 'wood'), .004, (0, 0, R(-.03, .03))) for k in range(6) if k != 4]; [box((.86, .08, .08), (0, y, .06), C('wood2'), .004) for y in (-.29, 0, .29)]; box((.1, .34, .03), (.23, -.2, .125), C('wood'), .004, (0, 0, .1)); t('pallet')
tube([(-.5, 0, .05), (-.15, .05, .09), (.2, -.03, .06), (.52, .08, .12)], 1, C('bark'), v=7, res=3, taper=[.04, .035, .026, .01]); tube([(-.1, .05, .09), (.02, .2, .14), (.14, .33, .1)], 1, C('bark'), v=6, res=3, taper=[.026, .018, .006]); tube([(.15, -.02, .06), (.27, -.17, .1), (.42, -.24, .06)], 1, C('bark'), v=6, res=3, taper=[.02, .014, .005]); cyl(.037, .005, (-.502, 0, .05), C('wood3'), v=8, r=(0, X, 0))
for (x, y, z, a) in ((.14, .33, .1, 1), (.42, -.24, .07, -.6), (.52, .08, .12, .2), (.3, .02, .1, .9)): i = mark(); mesh([(0, 0, 0), (.06, -.035, .01), (.14, 0, .0), (.06, .035, .01)], [(0, 1, 2, 3)], C('olive'), .005); xf(i, (x, y, z), (0, 0, a))
t('branch')
# ---------- pneus ----------
torus(.31, .024, (0, 0, .026), C('rubber'), 26, 6); torus(.285, .012, (0, 0, .026), C('steel'), 26, 4); [rod((0, 0, .03), (.28 * cos(a), .28 * sin(a), .026), .0035, C('steel2'), 3) for a in [k * TAU / 10 for k in range(10)]]; cyl(.024, .07, (0, 0, .035), C('steel'), v=8); t('bike-wheel')
vs = []; fs = []; V = 26  # câmara murcha
for k in range(V):
    a = TAU * k / V; r = .27 + .03 * sin(3 * a); w = .055 + .02 * sin(5 * a)
    for j in range(6): b = TAU * j / 6; vs.append(((r + w * cos(b)) * cos(a), (r + w * cos(b)) * sin(a) * .85, .035 + .03 * sin(b) + .02 * max(0, sin(2 * a))))
for k in range(V):
    for j in range(6): q = (k + 1) % V; p = (j + 1) % 6; fs.append((k * 6 + j, q * 6 + j, q * 6 + p, k * 6 + p))
mesh(vs, fs, C('rubber2'), ang=PI); rod((.2, 0, .06), (.12, 0, .075), .009, C('gold2'), 6); box((.07, .05, .006), (-.26, .03, .071), C('red'), 0, (0, 0, .3)); t('inner-tube')
i = mark(); prof = [(.21, -.085), (.27, -.1), (.32, -.09), (.345, -.06), (.345, .06), (.32, .09), (.27, .1), (.21, .085), (.225, .055), (.225, -.055)]; vs = []; fs = []; n = 13; P = len(prof)  # meio pneu
for k in range(n):
    a = PI * k / (n - 1)
    for r, z in prof: vs.append((r * cos(a), z, r * sin(a)))
for k in range(n - 1):
    for j in range(P): q = (j + 1) % P; fs.append((k * P + j, k * P + q, (k + 1) * P + q, (k + 1) * P + j))
fs += [tuple(range(P)), tuple((n - 1) * P + j for j in range(P))]; mesh(vs, fs, C('rubber')); [box((.05, .07, .014), (.347 * cos(a), .035 * (1 if k % 2 else -1), .347 * sin(a)), C('rubber2'), 0, (0, -a + X, 0)) for k, a in enumerate([PI * (k + .5) / 12 for k in range(12)])]; t('tire-half')
# ---------- metal ----------
lathe([(.105, 0), (.11, .006), (.11, .2), (.105, .206)], C('steel'), v=16); lathe([(.1115, .03), (.1115, .17)], C('blue'), v=16, cap=False); lathe([(.095, .2), (.095, .203)], C('yellow'), v=16); [box((.03, .012, d), (.112 * cos(a), .112 * sin(a), .2 - d / 2), C('yellow'), .003, (0, 0, a + X)) for a, d in ((-1.3, .11), (-.9, .07), (-1.7, .05), (.8, .09))]; tube([(-.11, 0, .19), (-.09, .0, .28), (.09, 0, .28), (.11, 0, .19)], .005, C('steel2'), v=4, res=4); t('paint-can')
i = mark(); lathe([(.1, 0), (.15, .24), (.158, .245), (.158, .255), (.143, .25), (.095, .015)], C('steel'), v=16); torus(.13, .006, (0, 0, .13), C('steel2'), 16, 3); tube([(-.155, 0, .24), (-.16, -.12, .27), (.16, -.12, .27), (.155, 0, .24)], .006, C('iron'), v=4, res=4); [extr([(-.03, -.02), (.03, -.025), (.02, .03), (-.02, .02)], .006, C('rust'), (x, -.128, z)) for x, z in ((-.03, .12), (.04, .19))]; xf(i, (0, 0, .13), (1.35, 0, .4)); t('bucket')
i = mark(); lathe([(.12, 0), (.14, .012), (.155, .045), (.16, .05), (.15, .05), (.133, .016), (.0, .01)], C('graphite'), v=18); rod((.15, 0, .043), (.36, 0, .075), .013, C('rust2'), 8); cyl(.006, .03, (.35, 0, .074), C('dark'), v=6); blob(.03, (-.03, .04, .015), C('rust'), (1.4, 1, .2), .2, 1); t('frying-pan')
# ---------- concreto ----------
box((.24, .115, .075), (0, 0, .038), C('paving2'), .006, (0, 0, .2)); [cyl(.018, .003, (x * cos(.2), x * sin(.2), .0765), C('dark'), v=8) for x in (-.07, 0, .07)]; box((.13, .112, .07), (.02, .2, .036), C('leaf2'), .006, (0, 0, -.5)); blob(.03, (-.12, .17, .015), C('paving2'), j=.2, sub=1); box((.08, .06, .02), (-.05, -.0, .08), C('concrete'), .004, (0, 0, .4)); t('bricks')
for k, (x, y, a, z) in enumerate(((0, 0, .1, .012), (.2, .12, .7, .014), (-.16, .16, -.4, .02), (.05, .24, .3, .04))): i = mark(); extr([(-.13, -.12), (.1, -.13), (.13, .02), (.02, .06), (-.02, .13), (-.13, .11)], .022, C(['white', 'blue3', 'white', 'cream'][k])); extr([(-.05, -.05), (.05, -.05), (.05, .05), (-.05, .05)], .025, C(['blue2', 'white', 'blue2', 'blue'][k]), r=(0, .78, 0)); xf(i, (x, y, z), (X + .06 * k, 0, a), .85)
t('tile-shards')
lathe([(.15, -.22), (.165, -.21), (.165, .2), (.15, .23), (.115, .22), (.11, -.215)], C('concrete3'), v=14, l=(0, 0, .166), rot=(0, X, .3)); lathe([(.1155, -.21), (.1155, .21)], C('concrete2'), v=14, l=(0, 0, .166), rot=(0, X, .3), cap=False); [blob(.045, (x, y, .03), C('concrete'), j=.2, sub=1) for x, y in ((.27, .02), (.22, .2), (-.25, -.14))]; t('concrete-pipe')
TRASH = [n for n in MODELS if n not in OLD]

# ================= MONTES =================
import lib
STAMPS = []


def stamp(n, l, rot=(0, 0, 0), s=1):
    d = MODELS['trash/' + n][0].data.copy(); c = bpy.data.objects.new('st', d); S.collection.objects.link(c); c.matrix_basis = Matrix.Translation(l) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Scale(s, 4); STAMPS.append(c)


def mound(rx, ry, h, m):
    V = 20; vs = []; fs = []
    for q, z in ((1, 0), (.93, .22), (.72, .6), (.42, .88), (.15, 1)):
        for k in range(V): a = TAU * k / V; w = q * R(.93, 1.07); vs.append((rx * w * cos(a), ry * w * sin(a), h * z * R(.95, 1.05) if z else 0))
    for j in range(4):
        for k in range(V): fs.append((j * V + k, j * V + (k + 1) % V, (j + 1) * V + (k + 1) % V, (j + 1) * V + k))
    fs.append(tuple(4 * V + k for k in range(V))); mesh(vs, fs, C(m), ang=.9)


def scatter(items, n, rx, ry, h, sc, tilt, lift=-.02):
    for i in range(n): q = ((i + .4) / n) ** .5 * .96; a = i * 2.39996; stamp(random.choice(items), (rx * q * cos(a), ry * q * sin(a), h * max(0, 1 - q ** 2.2) + lift), (R(-tilt, tilt) - q * .5 * sin(a), R(-tilt, tilt) + q * .5 * cos(a), R(0, TAU)), R(*sc))


PILES = []


def pile(name, limit):
    name = 'piles/' + name; objs = cur[:]; cur.clear(); main = lib._join(objs, name.split('/')[-1], (0, 0, 0))
    bpy.ops.object.select_all(action='DESELECT'); [c.select_set(True) for c in STAMPS]; main.select_set(True); bpy.context.view_layer.objects.active = main; bpy.ops.object.join(); STAMPS.clear()
    for v in main.data.vertices: v.co.z = max(v.co.z, 0)
    main.data.calc_loop_triangles(); k = len(main.data.loop_triangles)
    if k > limit: d = main.modifiers.new('d', 'DECIMATE'); d.ratio = limit / k; bpy.context.view_layer.objects.active = main; bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.mesh.customdata_custom_splitnormals_clear(); bpy.ops.object.shade_smooth_by_angle(angle=.65)
    p = f'{OUT}/{name}.glb'; os.makedirs(os.path.dirname(p), exist_ok=True); bpy.ops.object.select_all(action='DESELECT'); main.select_set(True); bpy.ops.export_scene.gltf(filepath=p, use_selection=True, export_yup=True); main.hide_render = True
    main.data.calc_loop_triangles(); dim = [round(x, 2) for x in main.dimensions]; MODELS[name] = (main, [], dim); PILES.append(name); print('MODEL', name, len(main.data.loop_triangles), dim); sys.stdout.flush()


LV = ['leaf-wide', 'leaf-wide', 'leaf-thin', 'twig-leaves']
mound(1.5, .6, .4, 'leaf2'); scatter(LV, 56, 1.5, .6, .4, (.9, 1.25), .7); pile('leaves-long', 5500)
mound(.8, .8, .85, 'leaf'); scatter(LV, 48, .8, .8, .85, (.9, 1.2), .7); pile('leaves-tall', 5500)
mound(1.05, .95, .45, 'olive'); scatter(['palm-leaf', 'palm-leaf', 'leaf-thin', 'branch', 'pine-cone'], 28, 1.05, .95, .45, (.95, 1.3), .5); pile('leaves-garden', 6000)
# sacolas: encostadas em fila, e pilha alta
mound(1.35, .55, .25, 'black'); [stamp(random.choice(['bag-black', 'bag-white', 'bag-recycle', 'bag-black']), (-1.15 + k * .46, R(-.08, .08), .0), (R(-.12, .12), R(-.12, .12), R(0, TAU)), R(1, 1.2)) for k in range(6)]; [stamp(random.choice(['bag-black', 'bag-recycle', 'bag-torn', 'sack-burlap']), (-.9 + k * .46, R(.0, .15), .4), (R(-.2, .2), R(-.2, .2), R(0, TAU)), R(.95, 1.1)) for k in range(5)]; [stamp('fruit-net', (x, -.5, 0), (0, 0, k), 1.2) for k, x in enumerate((-.7, .5))]; pile('bags-long', 6000)
mound(.75, .75, .6, 'black'); [stamp(random.choice(['bag-black', 'bag-white', 'bag-recycle', 'sack-burlap']), (r * cos(a), r * sin(a), z), (R(-.2, .2), R(-.2, .2), R(0, TAU)), R(1, 1.2)) for r, z, n in ((.68, 0, 7), (.42, .42, 5), (.1, .82, 1)) for a in [k * TAU / n + z for k in range(n)]]; pile('bags-tall', 6000)
# garrafas: caixotes, e vidro
mound(.75, .7, .16, 'mud2')
for x, y, z, a in ((-.3, .1, .0, .2), (.32, .05, .0, -.25), (.0, .08, .36, .5)):
    stamp('crate-broken', (x, y, z), (0, 0, a), 1.05); [stamp(random.choice(['bottle', 'glass-bottle', 'bottle', 'can']), (x + dx, y + dy, z + .1), (R(-.15, .15), R(-.15, .15), 0), 1) for dx in (-.13, 0, .13) for dy in (-.07, .07)]
scatter(['bottle', 'can', 'jar', 'shampoo'], 12, .8, .75, .02, (.9, 1.1), .9, .02); pile('bottles-crates', 6000)
mound(1.2, .55, .3, 'mud2'); scatter(['bottle', 'glass-bottle', 'jug', 'jar', 'shampoo', 'bottle-crushed', 'can'], 48, 1.2, .55, .3, (.95, 1.25), 1.3); pile('bottles-long', 6000)
# lama
mound(1.5, .7, .34, 'mud'); scatter(['mud-big', 'mud-roots', 'mud-small', 'mud-slab'], 20, 1.5, .7, .34, (1.1, 1.6), .4); pile('mud-long', 5500)
mound(.85, .85, .8, 'mud2'); scatter(['mud-big', 'mud-big', 'mud-roots', 'mud-small'], 18, .85, .85, .8, (1.1, 1.5), .4); [stamp(n, l, r, 1.2) for n, l, r in (('rain-boot', (.45, -.5, .42), (.5, .9, .3)), ('flower-pot', (-.55, -.35, .35), (.2, .3, 1)))]; pile('mud-tall', 5500)
# madeira: em pé como fogueira, e paletes
mound(.7, .7, .2, 'mud2')
for k in range(13): a = k * TAU / 13; stamp(random.choice(['plank', 'plank', 'branch']), (.42 * cos(a), .42 * sin(a), .42), (0, -1.05 + R(-.1, .1), a), R(1.05, 1.25))
scatter(['plank', 'log', 'branch'], 7, .85, .85, .03, (.8, 1), .15, .02); stamp('chair-broken', (.15, -.75, .02), (.2, .1, .6), 1); pile('wood-tepee', 6000)
[stamp('pallet', (R(-.05, .05), R(-.05, .05), k * .17), (0, 0, R(-.12, .12) + (k % 2) * .06), 1.15) for k in range(4)]; mound(.9, .8, .08, 'mud2'); stamp('pallet', (.62, .0, .05), (0, -1.15, .1), 1.1); stamp('chair-broken', (-.1, 0, .68), (.1, .3, .7), 1); [stamp('plank', (R(-.6, .6), -.62 + k * .05, .03 + k * .03), (0, 0, R(-.3, .3)), 1) for k in range(4)]; pile('wood-pallets', 6000)
# pneus: colunas, e fileira tombada
mound(.9, .75, .1, 'rubber2')
for x, y, n in ((-.38, .1, 4), (.36, .2, 3), (.0, -.42, 2)): [stamp('tire-car', (x + R(-.05, .05), y + R(-.05, .05), k * .2), (0, 0, R(0, 6)), 1.02) for k in range(n)]
stamp('tire-motorcycle', (.75, -.35, .12), (.5, .3, 0), 1.1); stamp('inner-tube', (-.6, -.55, .02), (0, 0, 1), 1.2); pile('tires-stacks', 6000)
mound(1.3, .45, .12, 'rubber2'); [stamp('tire-car', (-1.05 + k * .3, R(-.05, .05), .3), (0, 1.15, R(-.1, .1)), 1) for k in range(7)]; [stamp(n, l, (0, 0, k), 1.1) for k, (n, l) in enumerate((('tire-half', (.95, -.5, 0)), ('bike-wheel', (-.6, -.55, .02)), ('tire-motorcycle', (.2, .5, .02))))]; pile('tires-row', 6000)
# metal
mound(1.35, .55, .28, 'rust2'); scatter(['metal-pipe', 'metal-sheet', 'gear', 'paint-can', 'bucket', 'metal-pipe'], 28, 1.35, .55, .28, (.95, 1.25), .5); pile('metal-long', 6000)
mound(.75, .75, .55, 'rust2'); scatter(['metal-sheet', 'gear', 'hubcap', 'bucket', 'frying-pan', 'bike-wheel', 'paint-can'], 26, .75, .75, .6, (.95, 1.25), .7); [stamp('metal-pipe', (.25 * cos(a), .25 * sin(a), .55), (0, -1.1, a), 1.3) for a in (.4, 2.3, 4.1, 5.3)]; pile('metal-tall', 6000)
# concreto
mound(1.4, .6, .3, 'stone2'); scatter(['concrete-block', 'stone', 'bricks', 'bricks', 'tile-shards', 'concrete-rebar'], 32, 1.4, .6, .3, (.95, 1.3), .5); pile('rubble-long', 6000)
mound(.85, .85, .6, 'concrete2'); scatter(['concrete-block', 'concrete-rebar', 'concrete-pipe', 'bricks', 'stone'], 26, .85, .85, .62, (1, 1.35), .5); pile('rubble-tall', 6000)
print('LIXOS', len(TRASH), 'MONTES', len(PILES))
if len(sys.argv) > 1: sheet(PILES, sys.argv[1], 6, rx=1800, smp=12, vs=1.0, fit=.88)
