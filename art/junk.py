"""Itens das atividades: objetos grandes de arrancar, montes de juntar, sujeira de lavar, ralos, lixos e ferramentas novas."""
from lib import *
random.seed(13)
import trash
BASES = dict(MODELS)
random.seed(14)


def big(name): done('big/' + name, 5000)


# ---------- objetos grandes (arrancar) ----------
box((.75, .7, 1.75), (0, 0, .9), C('cream'), .05, seg=2); box((.755, .02, .02), (0, -.35, 1.22), C('dark')); box((.7, .05, .5), (0, -.365, 1.48), C('cream'), .025); box((.7, .05, 1.08), (0, -.365, .66), C('cream'), .025)
for z, h in ((1.4, .22), (1.0, .35)): box((.035, .05, h), (-.27, -.41, z), C('steel'), .01)
for (x, z, s) in ((.2, .3, .1), (-.15, .55, .06), (.28, 1.6, .08)): extr([(-s, -s * .7), (s * .8, -s), (s, s * .6), (-s * .3, s)], .008, C('rust'), (x, -.394, z))
[cyl(.03, .05, (sx * .3, sy * .27, .02), C('dark'), v=6) for sx in (-1, 1) for sy in (-1, 1)]; box((.1, .012, .08), (.1, -.395, 1.55), C('red'), .004); big('fridge')
box((2.0, .85, .3), (0, 0, .27), C('red2'), .05); box((2.0, .28, .75), (0, .36, .6), C('red'), .08, (-.12, 0, 0), seg=2)
for s in (-1, 1): box((.26, .9, .6), (s * .98, 0, .38), C('red'), .08, seg=2); box((.8, .6, .18), (s * .42, -.08, .48), C('red'), .06, (0, 0, s * .03), seg=2)
extr([(-.16, -.05), (.02, -.09), (.17, .02), (.04, .1), (-.1, .07)], .1, C('cream'), (-.45, -.12, .56), (X, 0, 0)); torus(.05, .01, (-.42, -.12, .62), C('steel'), 10, 4); [box((.08, .08, .13), (sx * .85, sy * .3, .065), C('wood2')) for sx in (-1, 1) for sy in (-1, 1)]; big('sofa')
box((.6, .6, .85), (0, 0, .44), C('white'), .02); box((.62, .62, .04), (0, 0, .87), C('graphite'), .01); box((.6, .04, .25), (0, .29, 1.0), C('white'), .015); box((.46, .03, .42), (0, -.31, .36), C('dark'), .01); box((.42, .035, .03), (0, -.335, .62), C('steel'))
for sx in (-1, 1):
    for sy in (-1, 1): torus(.09, .015, (sx * .15, sy * .14, .9), C('iron'), 10, 4); cyl(.04, .03, (sx * .15, sy * .14, .9), C('dark'), v=8)
[cyl(.028, .04, (-.2 + k * .1, -.32, .77), C('red'), v=8, r=(X, 0, 0)) for k in range(5)]; big('stove')
i = mark(); box((1.35, .2, 1.85), (0, 0, .93), C('cream'), .07, seg=2)
for s in (-1, 1): box((1.37, .02, 1.87), (0, s * .085, .93), C('blue3'), .05)
[sph(.025, (x, -.1, z), C('blue2'), 6, 4) for x in (-.4, 0, .4) for z in (.35, .75, 1.15, 1.55)]; extr([(-.2, -.12), (.18, -.2), (.25, .12), (-.1, .18)], .012, C('mud3'), (.25, -.105, .5)); xf(i, (0, 0, 0), (-.12, .0, 0)); big('mattress')
box((.62, .6, .85), (0, 0, .45), C('white'), .03); box((.62, .04, .13), (0, -.3, .81), C('steel'), .01); torus(.19, .03, (0, -.31, .43), C('steel'), 18, 6, (X, 0, 0)); cyl(.175, .02, (0, -.315, .43), C('window'), v=18, r=(X, 0, 0)); cyl(.04, .03, (.2, -.33, .81), C('graphite'), v=10, r=(X, 0, 0)); box((.18, .02, .06), (-.17, -.325, .81), C('blue')); tube([(.1, .3, .3), (.25, .42, .2), (.4, .3, .08), (.55, .1, .03)], .03, C('steel2'), v=6, res=3); big('washing-machine')
box((.75, .5, .58), (0, .05, .33), C('wood2'), .03); box((.5, .3, .42), (0, .35, .33), C('dark'), .04); box((.52, .03, .42), (-.07, -.2, .34), C('graphite'), .04); sph(.24, (-.07, -.16, .34), C('screen'), 12, 8, (1, .25, .78)); [cyl(.03, .03, (.28, -.215, .46 - k * .1), C('steel'), v=8, r=(X, 0, 0)) for k in range(2)]; [box((.1, .02, .015), (.28, -.205, .27 - k * .035), C('dark')) for k in range(4)]
[rod((0, .1, .62), (s * .3, .15, 1.1), .008, C('steel'), 4) for s in (-1, 1)]; cyl(.05, .03, (0, .1, .63), C('dark'), v=8); big('old-tv')
P = [(-.28, -.42), (.28, -.42), (.24, .42), (-.24, .42)]
for z, s in ((.95, 1.1), (.78, 1.0), (.62, .93), (.48, .86)):
    q = [(x * s, y * s, z + .05 * (y > 0)) for x, y in P]; [rod(q[k], q[(k + 1) % 4], .012, C('steel'), 4) for k in range(4)]
for k in range(4):
    a, b = P[k], P[(k + 1) % 4]
    for t in (0, .2, .4, .6, .8): x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; rod((x * 1.1, y * 1.1, .97), (x * .86, y * .86, .5), .007, C('steel2'), 3)
for k in range(6): y = -.35 + k * .14; rod((-.23, y, .49), (.23, y, .49), .007, C('steel2'), 3)
for s in (-1, 1): tube([(s * .24, .4, .97), (s * .22, .38, .5), (s * .24, .35, .14), (s * .26, -.42, .12)], .014, C('steel'), v=5, res=3); [cyl(.06, .035, (s * .25, y, .06), C('rubber'), v=8, r=(0, X, 0)) for y in (-.36, .34)]
rod((-.27, .5, 1.03), (.27, .5, 1.03), .022, C('red'), 6); big('shopping-cart')
i = mark(); loft([(-.8, .22, .16, .58, 3), (-.78, .33, .12, .6, 3), (-.6, .38, .08, .6, 3), (.6, .38, .08, .6, 3), (.78, .33, .12, .6, 3), (.8, .22, .16, .58, 3)], C('white'), v=16); box((1.4, .56, .04), (0, 0, .585), C('blue3'), .1); torus(.5, .035, (0, 0, .6), C('white'), 20, 5); cur[-1].scale = (1.62, .76, 1)
[cyl(.05, .12, (sx * .55, sy * .22, .06), C('gold2'), v=8) for sx in (-1, 1) for sy in (-1, 1)]; tube([(.72, 0, .6), (.72, 0, .85), (.58, 0, .85), (.56, 0, .76)], .022, C('gold'), v=6, res=3); [cyl(.035, .04, (.72, s * .1, .68), C('gold'), v=6) for s in (-1, 1)]; big('bathtub')
box((1.1, .55, 1.8), (0, 0, .95), C('wood2'), .015); box((1.2, .62, .08), (0, 0, 1.88), C('wood'), .015); box((1.16, .6, .1), (0, 0, .05), C('wood'), .01)
box((.5, .04, 1.6), (.265, -.28, .95), C('wood3'), .01); i = mark(); box((.5, .04, 1.6), (-.25, 0, 0), C('wood3'), .01); sph(.03, (-.44, -.03, 0), C('gold'), 8, 5); xf(i, (.0, -.29, .95), (0, 0, .75)); box((.5, .02, 1.6), (-.265, -.27, .95), C('dark')); sph(.03, (.06, -.32, .95), C('gold'), 8, 5); box((.42, .04, .5), (.265, -.3, 1.4), C('wood'), .01); box((.42, .04, .5), (.265, -.3, .55), C('wood'), .01); big('wardrobe')
lathe([(.17, 0), (.14, .1), (.12, .2), (.2, .34), (.23, .4), (.17, .4), (.1, .28)], C('white'), v=16); cur[-1].scale = (.9, 1.2, 1); torus(.19, .028, (0, -.0, .42), C('cream'), 16, 5); cur[-1].scale = (.92, 1.2, 1); box((.42, .19, .36), (0, .3, .58), C('white'), .03); box((.45, .22, .04), (0, .3, .78), C('white'), .01); cyl(.02, .02, (0, .3, .81), C('steel'), v=8); box((.36, .03, .42), (0, .2, .62), C('cream'), .03, (-.15, 0, 0)); big('toilet')
torus(.62, .24, (0, 0, .25), C('rubber'), 20, 8); torus(.62, .05, (0, 0, .47), C('rubber2'), 20, 4)
for k in range(16): a = TAU * k / 16; box((.1, .2, .3), (.86 * cos(a), .86 * sin(a), .25), C('rubber2'), 0, (0, 0, a))
big('tractor-tire')

# ---------- montes (juntar) ----------
STAMPS = []


def stamp(name, l, rot, s):
    d = BASES['trash/' + name][0].data.copy(); c = bpy.data.objects.new('st', d); S.collection.objects.link(c)
    c.matrix_basis = Matrix.Translation(l) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Scale(s, 4); STAMPS.append(c)


import lib
_old = lib._join


def heap(name, r, h, m, items, n, sc, limit, tilt=.7):
    V = 18; prof = [(1, 0), (.93, .22), (.72, .6), (.42, .88), (.15, 1)]; vs = []; fs = []
    for q, z in prof:
        for k in range(V): a = TAU * k / V; w = r * q * R(.93, 1.07); vs.append((w * cos(a), w * sin(a), h * z * R(.95, 1.05) if z else 0))
    for j in range(4):
        for k in range(V): fs.append((j * V + k, j * V + (k + 1) % V, (j + 1) * V + (k + 1) % V, (j + 1) * V + k))
    fs.append(tuple(4 * V + k for k in range(V))); mesh(vs, fs, C(m), ang=.9)
    for i in range(n):
        q = ((i + .4) / n) ** .5 * .95; a = i * 2.39996; z = h * max(0, 1 - q ** 2.2)
        nm = random.choice(items); stamp(nm, (r * q * cos(a), r * q * sin(a), z - .02), (R(-tilt, tilt) - q * .5 * sin(a), R(-tilt, tilt) + q * .5 * cos(a), R(0, TAU)), R(*sc))
    objs = cur[:]; cur.clear(); main = _old(objs, name.split('/')[-1], (0, 0, 0))
    bpy.ops.object.select_all(action='DESELECT'); [c.select_set(True) for c in STAMPS]; main.select_set(True); bpy.context.view_layer.objects.active = main; bpy.ops.object.join(); STAMPS.clear()
    for v in main.data.vertices: v.co.z = max(v.co.z, 0)
    main.data.calc_loop_triangles(); k = len(main.data.loop_triangles)
    if k > limit:
        d = main.modifiers.new('d', 'DECIMATE'); d.ratio = limit / k; bpy.context.view_layer.objects.active = main; bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.mesh.customdata_custom_splitnormals_clear(); bpy.ops.object.shade_smooth_by_angle(angle=.65)
    p = f'{OUT}/{name}.glb'; os.makedirs(os.path.dirname(p), exist_ok=True); bpy.ops.object.select_all(action='DESELECT'); main.select_set(True); bpy.ops.export_scene.gltf(filepath=p, use_selection=True, export_yup=True); main.hide_render = True
    main.data.calc_loop_triangles(); dim = [round(x, 2) for x in main.dimensions]; MODELS[name] = (main, [], dim); print('MODEL', name, len(main.data.loop_triangles), dim)


L = ['leaf-wide', 'leaf-wide', 'leaf-thin', 'twig-leaves']
heap('piles/leaves-small', .45, .22, 'leaf2', L, 24, (.7, 1), 2600); heap('piles/leaves-medium', .85, .45, 'leaf2', L, 44, (.9, 1.2), 4200); heap('piles/leaves-large', 1.4, .8, 'leaf2', L, 70, (1.1, 1.5), 6000)
heap('piles/bags', .95, .5, 'black', ['bag-black', 'bag-black', 'bag-white', 'bag-torn'], 17, (.95, 1.25), 5000, .35); heap('piles/bottles', .8, .32, 'mud2', ['bottle', 'can', 'bottle-crushed', 'jug'], 40, (.85, 1.1), 6000, 1.3)
heap('piles/wood', .95, .4, 'mud2', ['plank', 'crate-broken', 'log', 'plank', 'plank'], 30, (.8, 1), 6000, .45); heap('piles/rubble', .95, .45, 'stone2', ['concrete-block', 'stone', 'concrete-rebar'], 30, (.9, 1.2), 6000, .5); heap('piles/mixed', 1.1, .55, 'mud2', ['bag-black', 'bottle', 'can', 'plank', 'tire-car', 'jug', 'bag-white', 'crate-broken'], 36, (.8, 1), 6500, .8)


# ---------- sujeira (lavar): finas, colam em piso, parede ou objeto ----------
def splat(name, m, r, seed, wet=None, h=.03):
    random.seed(seed); V = 26; ph = [R(0, TAU) for _ in range(3)]
    f = lambda a: r * (1 + .22 * sin(3 * a + ph[0]) + .16 * sin(5 * a + ph[1]) + .1 * sin(8 * a + ph[2]))
    vs = [(0, 0, h)]
    for q, z in ((.55, h * .95), (.85, h * .7), (1, 0)): vs += [(q * f(TAU * k / V) * cos(TAU * k / V), q * f(TAU * k / V) * sin(TAU * k / V), z) for k in range(V)]
    fs = [(0, 1 + k, 1 + (k + 1) % V) for k in range(V)] + [(1 + j * V + k, 1 + (j + 1) * V + k, 1 + (j + 1) * V + (k + 1) % V, 1 + j * V + (k + 1) % V) for j in range(2) for k in range(V)]
    mesh(vs, fs, C(m), ang=1.2)
    for k in range(6): a = R(0, TAU); q = f(a) * R(1.12, 1.4); blob(r * R(.05, .11), (q * cos(a), q * sin(a), 0), C(m), (1, 1, .3), .1, 1)
    if wet:
        for k in range(4): a = R(0, TAU); q = r * R(.1, .6); blob(r * R(.08, .15), (q * cos(a), q * sin(a), h), C(wet), (1.2, 1, .25), .15, 1)
    done('dirt/' + name, 900, ground=False)


splat('mud-splat-a', 'mud', .5, 1, 'mud2'); splat('mud-splat-b', 'mud2', .75, 2, 'mud'); splat('mud-splat-c', 'mud', 1.15, 3, 'mud3'); splat('moss-patch', 'olive', .6, 4, 'green3', .025); splat('oil-stain', 'black', .6, 5, None, .012); splat('puddle', 'window', .9, 6, None, .01)
random.seed(15)
for k in range(9): a = k * TAU / 9 + R(-.2, .2); L0 = R(.35, .75); tube([(.05 * cos(a), .05 * sin(a), .02), (L0 * .5 * cos(a + .2), L0 * .5 * sin(a + .2), .05), (L0 * cos(a), L0 * sin(a), .015)], 1, C(random.choice(['green3', 'olive', 'green'])), v=5, res=3, taper=[.03, .022, .006])
done('dirt/weeds', 900, ground=False)

# ---------- ralos ----------
box((1.0, 1.0, .16), (0, 0, -.1), C('iron'), .0) if 0 else None
for (w, d, x, y) in ((1, .12, 0, -.44), (1, .12, 0, .44), (.12, .76, -.44, 0), (.12, .76, .44, 0)): box((w, d, .2), (x, y, -.085), C('concrete2'), .01)
box((.76, .76, .02), (0, 0, -.6), C('dark')); [box((.76, .02, .5), (0, s * .38, -.35), C('concrete'), 0) for s in (-1, 1)]; [box((.02, .76, .5), (s * .38, 0, -.35), C('concrete'), 0) for s in (-1, 1)]
k0 = cur[:]; cur.clear()
for k in range(8): box((.045, .74, .05), (-.33 + k * .094, 0, -.02), C('iron'), .008)
[box((.75, .045, .04), (0, y, -.03), C('iron')) for y in (-.35, 0, .35)]; torus(.05, .012, (0, 0, .01), C('steel2'), 10, 4)
part('grate', (0, .37, 0)); cur.extend(k0); done('drains/drain-small', 2000, ground=False)
box((2, .12, .16), (0, -.24, -.07), C('concrete2')); box((2, .12, .16), (0, .24, -.07), C('concrete2')); box((2, .36, .02), (0, 0, -.25), C('dark')); [box((2, .02, .2), (0, s * .18, -.16), C('concrete')) for s in (-1, 1)]
[box((.05, .37, .03), (-.95 + k * .1, 0, -.01), C('iron')) for k in range(20)]; done('drains/drain-gutter', 2000, ground=False)
random.seed(16)
heap('drains/clog-leaves', .55, .2, 'mud2', L + ['bag-torn'], 20, (.7, 1), 2600); heap('drains/clog-trash', .58, .26, 'mud2', ['bottle', 'can', 'bag-black', 'jug', 'bottle-crushed'], 20, (.6, .8), 3600, .9)


# ---------- lixos pequenos novos (catar) ----------
def t(name): done('trash/' + name, 900)


box((.36, .36, .045), (0, 0, .025), C('cream'), .004); i = mark(); box((.36, .36, .03), (0, 0, 0), C('cream'), .004); box((.24, .24, .004), (0, 0, .017), C('red')); xf(i, (0, .21, .2), (1.15, 0, 0)); box((.3, .3, .006), (0, 0, .048), C('leaf')); extr([(-.09, 0), (.09, 0), (0, .22)], .015, C('yellow'), (.02, -.1, .06), (-X, 0, 0)); [cyl(.02, .008, (x, y, .07), C('red'), v=6) for x, y in ((0, -.05), (.05, -.06), (.02, .02))]; t('pizza-box')
i = mark(); lathe([(.035, 0), (.05, .13)], C('white'), v=12); lathe([(.041, .035), (.047, .095)], C('green'), v=12, cap=False); cur[-1].scale = (1.03, 1.03, 1); lathe([(.053, .128), (.053, .14), (.045, .146)], C('white'), v=12); rod((0, 0, .1), (.03, 0, .24), .005, C('red'), 5); xf(i, (0, 0, .05), (0, 1.4, .3)); t('paper-cup')
i = mark(); box((.32, .24, .012), (0, 0, .01), C('cream')); box((.31, .23, .012), (.015, .01, .022), C('white'), 0, (0, 0, .08)); box((.22, .03, .003), (0, .08, .03), C('ink'), 0, (0, 0, .08)); [box((.1, .008, .003), (x, .03 - k * .025, .03), C('ink'), 0, (0, 0, .08)) for x in (-.07, .07) for k in range(5)]; t('newspaper')
for k in range(4):
    a = k * X + .3; vs = []
    for j in range(5): s = j / 4; w = .028 * (1 - s * .8); r = .16 * s; z = .055 * (1 - s) ** 1.5 + .012; vs += [(r, -w, z), (r, w, z)]
    i = mark(); mesh(vs, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(4)], C('yellow'), .008); xf(i, (0, 0, 0), (0, 0, a))
rod((0, 0, .05), (.01, 0, .1), .012, C('wood2'), 5, r2=.007); t('banana-peel')
box((.4, .3, .28), (0, 0, .14), C('wood3')); box((.36, .26, .01), (0, 0, .281), C('wood2')); [box((.4, .13, .01), (0, s * .2, .32), C('wood'), 0, (s * .9, 0, 0)) for s in (-1, 1)]; [box((.01, .28, .12), (s * .24, 0, .31), C('wood'), 0, (0, s * .8, 0)) for s in (-1, 1)]; box((.402, .05, .16), (0, 0, .19), C('yellow2')); extr([(-.04, 0), (.04, 0), (0, .06)], .004, C('red'), (.1, -.152, .1)); t('cardboard-box')
o = box((.17, .035, .23), (0, 0, .115), C('orange'), .01); deform(o, lambda v: (v.x * (1 + .15 * sin(v.z * 30)), v.y * (1 + .6 * cos(v.z * 13)) + .02 * sin(v.x * 40), v.z)); box((.18, .012, .03), (0, 0, .235), C('yellow')); cyl(.05, .05, (0, 0, .12), C('yellow'), v=10, r=(X, 0, 0)); i = 0; xf(0, (0, .1, .03), (X * .92, 0, .4)); t('snack-bag')
rod((-.13, 0, .02), (.12, 0, .02), .007, C('bone'), 5); [rod((-.09 + k * .035, -.05 + .005 * k, .02), (-.09 + k * .035, .05 - .005 * k, .02), .005, C('bone'), 4) for k in range(6)]; extr([(0, 0), (.09, .045), (.1, 0), (.09, -.045)], .03, C('bone'), (.1, 0, .02), (X, 0, 0)); sph(.012, (.155, 0, .036), C('dark'), 6, 4); extr([(0, 0), (-.06, .05), (-.045, 0), (-.06, -.05)], .015, C('bone'), (-.12, 0, .02), (X, 0, 0)); t('fish-bone')
i = mark(); box((.14, .14, .24), (0, 0, .12), C('white'), .004); box((.142, .142, .08), (0, 0, .1), C('blue')); mesh([(-.07, -.07, .24), (.07, -.07, .24), (.07, .07, .24), (-.07, .07, .24), (-.07, 0, .31), (.07, 0, .31)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], C('blue')); box((.14, .01, .04), (0, 0, .32), C('white')); xf(i, (0, 0, .07), (X, 0, .6)); t('milk-carton')
i = mark(); loft([(-.15, .045, 0, .1, 3), (-.13, .055, 0, .13, 3), (-.02, .05, 0, .12, 3), (.06, .055, 0, .075, 3), (.14, .045, 0, .055, 3), (.16, .02, .01, .035, 3)], C('blue'), v=10); box((.32, .11, .025), (0, 0, .008), C('white'), .01); cyl(.04, .01, (-.09, 0, .128), C('dark'), v=10); [box((.012, .07, .008), (-.01 + k * .03, 0, .115 - k * .016), C('white')) for k in range(3)]; t('old-shoe')
lathe([(.055, 0), (.055, .13), (.052, .13), (.05, .02)], C('steel'), v=14); lathe([(.056, .025), (.056, .105)], C('red'), v=14, cap=False); [torus(.0555, .003, (0, 0, z), C('steel2'), 14, 3) for z in (.015, .115)]; cyl(.052, .006, (.05, 0, .17), C('steel'), v=14, r=(0, 1.1, 0)); t('tin-can')
lathe([(.02, .0), (.035, .012), (.018, .035), (.015, .055), (.033, .082), (.02, .092)], C('cream'), v=9); lathe([(.021, .083), (.036, .079), (.03, .093), (.01, .095)], C('red'), v=9); lathe([(.02, -.001), (.037, .012), (.022, .017)], C('red'), v=9); rod((0, 0, .09), (.01, 0, .12), .004, C('wood2'), 4); t('apple-core')
box((.3, .11, .035), (0, 0, .02), C('concrete2'), .008); [cyl(.024, .025, (-.12 + k * .048, s * .026, .045), C('concrete2'), v=7) for k in range(6) for s in (-1, 1)]; i = mark(); box((.3, .11, .03), (0, 0, 0), C('concrete2'), .008); xf(i, (0, .085, .075), (1.2, 0, 0)); [blob(.022, (-.12 + k * .096, -.026, .06), C('cream'), j=.05, sub=1) for k in range(2)]; t('egg-carton')


# ---------- ferramentas novas: ponta em z=0, cabo para cima, como as outras ----------
def tool(name): done('tools/' + name, 10000)


rod((0, 0, .1), (0, 0, 1.45), .016, C('wood'), 12); lathe([(.024, .1), (.028, .12), (.024, .2), (.018, .24)], C('green'), v=12); box((.1, .03, .04), (0, 0, .1), C('green'), .01)
for k in range(13):
    s = (k - 6) / 6; tube([(s * .04, 0, .1), (s * .2, .0, .02), (s * .27, -.03, -.06 + .03 * s * s), (s * .275, -.075, -.075 + .03 * s * s)], .0055, C('green2'), v=5, res=3)
rod((-.13, -.0, .045), (.13, -.0, .045), .008, C('green'), 6); lathe([(.02, 1.2), (.022, 1.22), (.022, 1.44), (.018, 1.46)], C('rubber'), v=12); tool('rake')
rod((0, 0, .2), (0, 0, 1.45), .016, C('blue'), 12); box((.36, .07, .07), (0, 0, .2), C('blue2'), .015); lathe([(.02, .23), (.028, .24), (.02, .34)], C('blue2'), v=12)
for k in range(17):
    for y in (-.02, .02): x = -.165 + k * .0206; box((.017, .03, .18), (x + R(-.004, .004), y, .085), C('yellow' if (k // 2) % 2 else 'yellow2'), 0, (y * 4, (x) * .5, 0))
lathe([(.02, 1.2), (.022, 1.22), (.022, 1.44), (.018, 1.46)], C('rubber'), v=12); tool('broom')
rod((0, 0, .16), (0, 0, 1.0), .013, C('steel'), 10); lathe([(.018, .14), (.022, .15), (.022, .2), (.016, .22)], C('orange'), v=10)
for s in (-1, 1): tube([(s * .012, 0, .16), (s * .055, 0, .12), (s * .05, 0, .04), (s * .012, 0, .0)], .009, C('graphite'), v=6, res=4); box((.012, .045, .05), (s * .02, 0, .02), C('orange'), .004, (0, s * .5, 0))
box((.035, .05, .12), (0, 0, 1.05), C('orange'), .012); tube([(0, .02, 1.1), (0, .06, 1.13), (0, .06, 1.24), (0, -.0, 1.26)], .015, C('graphite'), v=8, res=4); tube([(0, -.03, 1.08), (0, -.05, 1.15), (0, -.02, 1.21)], .009, C('red'), v=6, res=3); tool('grabber')
i = mark(); lathe([(.05, 0), (.055, .01), (.05, .3), (.065, .55), (.07, .62)], C('graphite'), v=16); lathe([(.045, -.002), (.045, -.001)], C('dark'), v=14); lathe([(.073, .6), (.078, .61), (.078, .66), (.073, .67)], C('steel2'), v=16)
box((.2, .24, .3), (0, .02, .82), C('orange'), .05, seg=2); cyl(.09, .03, (.105, .02, .82), C('graphite'), v=16, r=(0, X, 0)); [box((.012, .14, .012), (.122, .02, .78 + k * .027), C('steel2')) for k in range(4)]; tube([(0, -.09, .72), (0, -.17, .78), (0, -.17, .9), (0, -.08, .96)], .02, C('graphite'), v=8, res=4); box((.02, .03, .05), (0, -.145, .78), C('red'), .005); box((.1, .1, .05), (-.05, .06, .99), C('white'), .015); tool('leaf-blower')
# carrinho de mão: ferramenta que anda no chão, frente para -Y
vs = [(-.24, -.42, .3), (.24, -.42, .3), (.27, .32, .3), (-.27, .32, .3), (-.36, -.66, .66), (.36, -.66, .66), (.38, .5, .62), (-.38, .5, .62)]
mesh(vs, [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], C('green'), .02); [rod(vs[4 + k], vs[4 + (k + 1) % 4], .016, C('green3'), 6) for k in range(4)]
for s in (-1, 1): tube([(s * .05, -.72, .2), (s * .2, -.3, .27), (s * .27, .4, .3), (s * .29, 1.0, .58)], .02, C('steel2'), v=7, res=3); rod((s * .29, .86, .515), (s * .29, 1.02, .59), .028, C('rubber'), 8); tube([(s * .24, .1, .28), (s * .26, .22, .02), (s * .26, .36, .02), (s * .26, .4, .3)], .016, C('steel2'), v=6, res=3)
torus(.16, .05, (0, -.72, .21), C('rubber'), 18, 7, (0, X, 0)); cyl(.11, .05, (0, -.72, .21), C('yellow'), v=12, r=(0, X, 0)); rod((-.07, -.72, .21), (.07, -.72, .21), .015, C('steel'), 6); tool('wheelbarrow')

if len(sys.argv) > 1:
    new = [n for n in MODELS if n not in BASES]
    sheet([n for n in new if n.split('/')[0] in ('big', 'piles')], 'big.png', 7, rx=1800, smp=16, vs=1.0, fit=.82)
    for o in list(S.collection.objects):
        if o.name not in [MODELS[k][0].name for k in MODELS] and o.type != 'EMPTY' and not any(o is q for k in MODELS for q in MODELS[k][1]): bpy.data.objects.remove(o)
    sheet([n for n in new if n.split('/')[0] in ('dirt', 'drains', 'trash', 'tools')], 'junk.png', 8, rx=1800, smp=16, vs=1.05, fit=.8)
