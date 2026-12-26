"""Ferramentas de chão do lote 6 e o placar da praça.
Uso: OUT=/pasta python art/geradores/modelos/floor_tools.py [previa]

Peça principal: a cabeça. Origem no meio da borda que toca o chão. Largura em X.
Lado que a pessoa vê: -Y aqui, +Z no jogo.
Parte `handle`: o cabo, com 1 m, origem no encaixe. O jogo gira e estica até a mão. As máquinas têm guidão fixo.
"""
from lib import *
random.seed(66)
def T(n, lim=3000):
    done('tools/' + n, lim, ground=False)
    for k in MODELS['tools/' + n][1]: k.name = n + '-' + k.name  # libera o nome da parte para o próximo
def handle(at, m='wood', r=.02, tip='graphite'):
    head = cur[:]; cur.clear()
    rod((at[0], at[1], at[2]), (at[0], at[1], at[2] + 1), r, C(m), 10)
    cyl(r * 1.35, .1, (at[0], at[1], at[2] + .05), C(tip), v=10); part('handle', at); cur.extend(head)
def bristles(w, d, n, rows, h, a, b, r=.012, lean=.018):
    for j in range(rows):
        for i in range(n):
            x = -w / 2 + w * (i + .5) / n; y = -d / 2 + d * (j + .5) / rows
            rod((x, y, h), (x + R(-lean, lean) + x * .05, y * 1.35 + R(-lean, lean), 0), r, C(a if (i + j) % 3 else b), 5, r2=r * 1.45)

# 0 — escovinha, 0,55 m: escova de roupa num cabo, meio ridícula
i = mark(); loft([(-.25, .02, .085, .12, 3), (-.23, .055, .07, .135, 3), (-.1, .066, .07, .15, 3), (0, .06, .07, .155, 3), (.1, .066, .07, .15, 3), (.23, .055, .07, .135, 3), (.25, .02, .085, .12, 3)], C('yellow'), v=14)
bristles(.5, .1, 19, 4, .08, 'white', 'blue3', .0105); sph(.014, (.2, -.0, .145), C('dark'), 8, 5)
cyl(.032, .05, (0, 0, .165), C('red'), v=12, bev=.006); handle((0, 0, .18), 'wood3', .016, tip='red'); T('hand-brush')

# 1 e 2 — vassoura larga, 0,68 m
box((.64, .1, .06), (0, 0, .17), C('red'), .02, seg=2); box((.6, .012, .018), (0, -.052, .175), C('white'), .004)
bristles(.64, .1, 19, 4, .15, 'leaf', 'rope', .013, .03)
cyl(.03, .07, (0, 0, .22), C('graphite'), v=12); [rod((s * .2, 0, .195), (s * .02, 0, .3), .009, C('steel'), 6) for s in (-1, 1)]; handle((0, 0, .25)); T('push-broom')

# 3 e 4 — esfregão, 1,05 m: fios brancos que se espalham
for k in range(46):
    a = TAU * k / 46 + R(-.05, .05); q = .86 + .14 * R(0, 1); L = .535 * q; ry = .24 * q
    x, y = cos(a), sin(a); z0 = R(.13, .17)
    tube([(x * .05, y * .04, z0), (x * L * .5, y * ry * .55, z0 * .75 + .02), (x * L * .85, y * ry * .95, .03), (x * L + R(-.02, .02), y * ry, .016)], .0165, C('white' if k % 5 else 'cream'), v=5, res=2)
cyl(.075, .05, (0, 0, .175), C('yellow'), .055, v=14, bev=.01); sph(.052, (0, 0, .215), C('yellow'), 12, 7); handle((0, 0, .24), 'blue', .021, tip='yellow'); T('mop')

# 5 e 6 — rodo largo, 1,61 m
box((1.58, .035, .09), (0, .0, .1), C('blue'), .014, seg=2); box((1.61, .014, .075), (0, .02, .037), C('rubber'), .003); box((1.61, .014, .07), (0, -.012, .035), C('rubber2'), .003)
[box((.05, .06, .11), (s * .785, 0, .1), C('yellow'), .015) for s in (-1, 1)]; [cyl(.014, .012, (x, -.022, .1), C('steel'), v=8, r=(X, 0, 0)) for x in (-.6, -.36, .36, .6)]
box((.2, .07, .1), (0, 0, .16), C('blue2'), .02, seg=2); [rod((s * .42, 0, .14), (s * .05, 0, .33), .012, C('steel'), 8) for s in (-1, 1)]; cyl(.034, .1, (0, 0, .29), C('graphite'), v=12)
handle((0, 0, .33), 'steel', .02, tip='graphite'); T('squeegee')

def wheel(x, y, r, w, m='yellow'):
    cyl(r, w, (x, y, r), C('rubber'), v=18, r=(0, X, 0), bev=.012, seg=1); cyl(r * .55, w + .012, (x, y, r), C(m), v=12, r=(0, X, 0))
def bars(w, y, z, up, back, red=True):
    for s in (-1, 1): tube([(s * w, y, z), (s * w, y - back * .5, z + up * .7), (s * w * .92, y - back, z + up)], .02, C('graphite'), v=7, res=4); rod((s * w * .92, y - back, z + up), (s * w * .5, y - back - .02, z + up + .01), .027, C('rubber'), 9)
    rod((-w * .5, y - back - .02, z + up + .01), (w * .5, y - back - .02, z + up + .01), .017, C('steel'), 8)
    if red: box((.12, .05, .06), (0, y - back - .02, z + up + .02), C('red'), .015)

# 7 e 8 — lavadora de piso, 2,48 m
box((2.4, .34, .16), (0, .06, .17), C('orange'), .05, seg=2); box((2.44, .4, .035), (0, .06, .09), C('graphite'), .01)
for s in (-1, 0, 1): cyl(.19, .07, (s * .79, .06, .036), C('blue3'), .165, v=20)
box((2.48, .05, .07), (0, -.2, .035), C('rubber'), .01); box((2.3, .03, .05), (0, -.2, .09), C('steel2'), .008)
loft([(-.42, .2, .24, .5, 4), (-.38, .25, .2, .56, 4), (.38, .25, .2, .56, 4), (.42, .2, .24, .5, 4)], C('orange'), v=18); box((.5, .3, .05), (0, .0, .575), C('white'), .02, seg=2); box((.26, .02, .12), (0, -.25, .43), C('dark'), .008); box((.2, .01, .07), (0, -.262, .435), C('screen2'), .002)
[box((.36, .012, .03), (s * .8, -.115, .19), C('white'), .004) for s in (-1, 1)]; cyl(.05, .04, (.25, .05, .61), C('blue'), v=12)
tube([(-.3, -.12, .5), (-.46, -.2, .36), (-.62, -.21, .2), (-.66, -.2, .11)], .026, C('graphite'), v=8, res=4); [wheel(s * .5, -.08, .11, .07) for s in (-1, 1)]; bars(.3, -.16, .5, .42, .34); T('floor-scrubber')

# 9 — máquina gigante, 3,81 m
box((3.6, .5, .2), (0, .16, .24), C('red'), .06, seg=2); box((3.72, .58, .045), (0, .16, .13), C('graphite'), .012)
for k in range(5): cyl(.33, .1, ((k - 2) * .72, .18, .05), C('yellow' if k % 2 else 'blue3'), .29, v=16)
box((3.81, .06, .1), (0, -.2, .05), C('rubber'), .012); box((3.6, .04, .06), (0, -.2, .12), C('steel2'), .01)
loft([(-.72, .26, .34, .66, 4), (-.66, .34, .3, .74, 4), (.66, .34, .3, .74, 4), (.72, .26, .34, .66, 4)], C('red'), v=16)
for s in (-1, 1): cyl(.2, .5, (s * .36, .04, .86), C('blue3'), v=16, r=(0, X, 0), bev=.03, seg=1); [cyl(.206, .035, (s * .36 + q, .04, .86), C('white'), v=18, r=(0, X, 0)) for q in (-.15, .15)]
box((.34, .03, .16), (0, -.335, .56), C('dark'), .01); box((.27, .012, .1), (0, -.352, .565), C('screen2'), .002); [cyl(.022, .02, (s * .23, -.34, .56), C('yellow'), v=8, r=(X, 0, 0)) for s in (-1, 1)]
for s in (-1, 1):
    tube([(s * .55, -.2, .6), (s * .8, -.24, .5), (s * 1.02, -.22, .3), (s * 1.06, -.2, .14)], .035, C('graphite'), v=8, res=4); box((.5, .014, .06), (s * 1.35, -.096, .25), C('white'), .004); wheel(s * .62, -.1, .16, .1)
cyl(.05, .05, (0, .04, 1.0), C('graphite'), v=12); lathe([(.075, 1.02), (.075, 1.09), (.05, 1.13), (.01, 1.145)], C('lamp'), v=14, l=(0, .04, 0)); box((.12, .16, .12), (0, .04, .93), C('graphite'), .01)
bars(.42, -.22, .62, .42, .36, False); T('mega-scrubber')

# placar: painel de 8 m com pés. A tela é a parte `screen`, plana, para a textura do jogo
box((8.3, .28, 3.3), (0, .16, 3.4), C('graphite'), .06, seg=2); box((8.5, .4, .18), (0, .16, 5.1), C('yellow'), .04); [box((.18, .4, 3.4), (s * 4.16, .16, 3.4), C('yellow'), .04) for s in (-1, 1)]; box((8.5, .4, .18), (0, .16, 1.7), C('yellow'), .04)
for s in (-1, 1):
    box((.22, .22, 1.75), (s * 2.6, .2, .87), C('iron'), .02); rod((s * 2.6, .25, 1.5), (s * 2.6, 1.2, .05), .05, C('iron'), 8); box((.6, .6, .06), (s * 2.6, .2, .03), C('steel2'), .01)
    for k in range(4): x = s * (.9 + k * .95); rod((x, .05, 5.17), (x, -.25, 5.36), .02, C('steel2'), 6); cyl(.075, .12, (x, -.28, 5.33), C('lamp'), .05, v=10, r=(-.9, 0, 0))
head = cur[:]; cur.clear(); mesh([(-3.95, 0, 1.9), (3.95, 0, 1.9), (3.95, 0, 4.9), (-3.95, 0, 4.9)], [(0, 1, 2, 3)], C('dark'), fix=False); part('screen', (0, 0, 3.4)); cur.extend(head); done('props/scoreboard', 3000)

if 'previa' in sys.argv:
    os.makedirs(PREVIEWS, exist_ok=True)
    stage(); x = 0
    ns = ['hand-brush', 'push-broom', 'mop', 'squeegee', 'floor-scrubber', 'mega-scrubber']
    pos = [(-2.6, -2.2), (-1.5, -2.2), (-.2, -2.2), (1.6, -2.2), (-1.9, .2), (1.75, .4)]
    for n, (a, b) in zip(ns, pos): put('tools/' + n, (a, b, 0))
    put('props/scoreboard', (0, 8, 0)); shot('floor_tools.png', (0, -8.6, 4.4), (0, .9, .9), 38, 1500, 1000, 24)

    for n in ns:
        w = MODELS['tools/' + n][2][0]; d = 1.75 + w * .12
        for o in list(S.collection.objects):
            if o.type == 'MESH' and not o.hide_render and o.name.split('.')[0] != 'm': o.hide_render = True
        for c in put('tools/' + n, (0, 0, 0)):
            if 'handle' in c.name:
                p = c.matrix_world.translation.copy(); q = Vector((.42, -d + .55, 1.1)) - p
                c.matrix_world = Matrix.Translation(p) @ q.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, q.length, 1))
        shot('olhos-' + n + '.png', (0, -d, 1.62), (0, .9, .55), 25, 900, 506, 12)
