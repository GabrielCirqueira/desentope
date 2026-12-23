"""Enfeites da praça. Origem na base, frente para -Y. Todos soltos: dá para repetir e mudar de lugar."""
from lib import *
random.seed(12)


def prop(name, limit=6000): done('props/' + name, limit)


def crown(l, r, m, sc=(1, 1, .85), n=14):
    noise(blob(r, l, C(m), sc, .06, 2, ang=.9), .05, 3)
    # folhas soltas por cima, como na árvore original
    for k in range(n):
        a, z = R(0, TAU), R(-.35, .95); q = (1 - z * z) ** .5; d = Vector((q * cos(a), q * sin(a), z))
        i = mark(); w = min(.13, r * .22)
        mesh([(-w, 0, 0), (0, -w * .5, .02), (w, 0, 0), (0, w * .5, .02)], [(0, 1, 2), (0, 2, 3)], C({'green': 'green2', 'green2': 'green', 'green3': 'green'}[m]), fix=False)
        xf(i, Vector(l) + Vector([d[c] * r * sc[c] * 1.03 for c in range(3)]), (d.to_track_quat('Z', 'Y') @ Euler((R(-.5, .5), R(-.5, .5), R(0, 3))).to_quaternion()).to_euler())


# árvores e plantas
tube([(0, 0, 0), (.05, 0, 1.2), (-.05, .05, 2.4), (.05, 0, 3.2)], 1, C('bark'), v=8, res=3, taper=[.26, .19, .16, .12])
for a, h in ((.4, 2.3), (2.6, 2.5), (4.4, 2.2)): rod((0, 0, h - .4), (.9 * cos(a), .9 * sin(a), h + .5), .07, C('bark'), 6)
for (x, y, z, r, m) in ((0, 0, 4.1, 1.25, 'green'), (1.05, .4, 3.3, .95, 'green3'), (-1.0, .5, 3.4, 1.0, 'green'), (.1, -1.0, 3.3, .9, 'green2'), (-.4, .9, 3.8, .85, 'green3')): crown((x, y, z), r, m)
prop('tree-large')
crown((0, 0, .32), .42, 'green', (1.1, 1, .85)); crown((.32, .1, .24), .28, 'green2'); crown((-.3, -.08, .24), .3, 'green3'); prop('bush')
tube([(0, 0, 0), (.12, 0, 1.4), (.1, 0, 2.8), (.3, 0, 4.0)], 1, C('bark'), v=8, res=4, taper=[.2, .15, .13, .11])
for k in range(5): torus(.155 - .008 * k, .018, (.05 + .02 * k, 0, .5 + k * .6), C('wood2'), 10, 4)
for k in range(9):
    a = TAU * k / 9 + .2; L = 1.5 + .2 * (k % 2); i = mark(); vs = []; fs = []; N = 7
    for j in range(N):
        t = j / (N - 1); w = .22 * sin(PI * (t * .9 + .08)); z = .35 * sin(t * 2.2) - .75 * t * t
        vs += [(L * t, -w, z - w * .5), (L * t, 0, z), (L * t, w, z - w * .5)]
    for j in range(N - 1):
        for q in (0, 1): b = j * 3 + q; fs.append((b, b + 1, b + 4, b + 3))
    mesh(vs, fs, C(['green', 'green3', 'green2'][k % 3]), .015); xf(i, (.3, 0, 4.0), (0, 0, a))
for k in range(4): a = k * X; sph(.1, (.3 + .15 * cos(a), .15 * sin(a), 3.88), C('wood2'), 8, 6)
prop('palm')


def flowers(n, w, d, z):
    for k in range(n):
        x, y, h = R(-w, w), R(-d, d), R(.12, .22)
        rod((x, y, z), (x, y, z + h), .008, C('green'), 3); cyl(.045, .02, (x, y, z + h), C(random.choice(['red', 'yellow', 'pink', 'white', 'purple'])), v=6); cyl(.018, .025, (x, y, z + h + .004), C('gold'), v=5)


box((3.6, .9, .3), (0, 0, .15), C('concrete'), .02); box((3.7, 1, .08), (0, 0, .31), C('concrete3'), .015); box((3.4, .7, .06), (0, 0, .34), C('soil')); flowers(26, 1.6, .28, .36)
for x in (-1.3, -.2, 1.0): blob(.17, (x, .1, .45), C('green'), (1.2, 1, .8), .12, 1)
prop('flower-bed')
box((1.3, 1.3, .55), (0, 0, .275), C('concrete'), .025); box((1.42, 1.42, .1), (0, 0, .56), C('concrete3'), .02); box((1.12, 1.12, .06), (0, 0, .6), C('soil')); crown((0, 0, 1.0), .5, 'green', (1, 1, 1)); flowers(8, .5, .5, .62); prop('planter-square')

# fonte e coreto: peças grandes de praça
lathe([(2.0, 0), (2.0, .4), (2.08, .42), (2.08, .52), (1.78, .52), (1.78, .2)], C('concrete3'), v=24, cap=False); cyl(1.8, .05, (0, 0, .33), C('blue3'), v=24)
lathe([(.45, .2), (.35, .5), (.2, .7), (.2, 1.0), (.95, 1.22), (1.0, 1.32), (.9, 1.32), (.2, 1.2), (.14, 1.6), (.5, 1.78), (.54, 1.86), (.46, 1.86), (.1, 1.78), (.07, 2.0), (.0, 2.12)], C('concrete'), v=20)
cyl(.88, .03, (0, 0, 1.29), C('blue3'), v=20); cyl(.44, .03, (0, 0, 1.84), C('blue3'), v=16)
for k in range(8): a = k * TAU / 8; tube([(.95 * cos(a), .95 * sin(a), 1.32), (1.15 * cos(a), 1.15 * sin(a), 1.2), (1.25 * cos(a), 1.25 * sin(a), .34)], .025, C('petb'), v=5, res=3)
prop('fountain', 20000)
N8 = 8
cyl(2.6, .6, (0, 0, .3), C('concrete'), v=N8, r=(0, 0, PI / 8)); cyl(2.72, .1, (0, 0, .58), C('concrete3'), v=N8, r=(0, 0, PI / 8)); cyl(2.35, .02, (0, 0, .64), C('wood3'), v=N8, r=(0, 0, PI / 8))
for k in range(N8):
    a = TAU * (k + .5) / N8; x, y = 2.35 * cos(a), 2.35 * sin(a); rod((x, y, .6), (x, y, 3.2), .07, C('white'), 8); cyl(.12, .12, (x, y, .7), C('white'), v=8); cyl(.11, .1, (x, y, 3.1), C('white'), v=8)
    b = TAU * (k + 1.5) / N8; p, q = Vector((x, y, 0)), Vector((2.35 * cos(b), 2.35 * sin(b), 0))
    if k != 5:
        for z in (.85, 1.45): rod(p + Vector((0, 0, z)), q + Vector((0, 0, z)), .03, C('white'), 5)
        for t in (.17, .33, .5, .67, .83): c = p.lerp(q, t); rod(c + Vector((0, 0, .85)), c + Vector((0, 0, 1.45)), .017, C('white'), 4)
    rod(p + Vector((0, 0, 3.12)), q + Vector((0, 0, 3.12)), .05, C('white'), 5)
cyl(2.85, 1.1, (0, 0, 3.7), C('red'), r2=.35, v=N8, r=(0, 0, PI / 8)); cyl(2.92, .1, (0, 0, 3.17), C('white'), v=N8, r=(0, 0, PI / 8)); cyl(.36, .35, (0, 0, 4.4), C('white'), v=N8); cyl(.48, .4, (0, 0, 4.75), C('red'), r2=.03, v=N8); sph(.09, (0, 0, 5.0), C('gold'), 10, 6)
for k in range(3): box((1.6, .32, .2 * (3 - k)), (0, -2.5 - .32 * k, .1 * (3 - k)), C('concrete3'), .01)
prop('gazebo', 20000)
box((1.3, 1.3, .25), (0, 0, .125), C('concrete2'), .02); box((1.0, 1.0, 1.1), (0, 0, .8), C('concrete'), .03); box((1.15, 1.15, .12), (0, 0, 1.4), C('concrete3'), .02); box((.6, .03, .35), (0, -.505, .85), C('gold2'), .01)
lathe([(.3, 1.46), (.34, 1.6), (.22, 2.1), (.24, 2.4), (.3, 2.65), (.12, 2.8), (.1, 2.86)], C('steel2'), v=12); sph(.16, (0, 0, 3.0), C('steel2'), 12, 8); cyl(.2, .02, (0, 0, 3.08), C('steel2'), v=12); cyl(.12, .12, (0, 0, 3.14), C('steel2'), v=12)
tube([(.27, 0, 2.58), (.5, -.15, 2.45), (.45, -.35, 2.75)], .065, C('steel2'), v=7, res=3); tube([(-.27, 0, 2.58), (-.42, -.05, 2.3), (-.3, -.2, 2.1)], .065, C('steel2'), v=7, res=3); prop('monument')

# iluminação, placas e serviço
cyl(.14, .2, (0, 0, .1), C('graphite'), v=10); rod((0, 0, .2), (0, 0, 2.9), .045, C('graphite'), 8); sph(.2, (0, 0, 3.1), C('lamp'), 14, 9); cyl(.1, .1, (0, 0, 2.92), C('graphite'), v=10); prop('lamp-globe')
rod((0, 0, 0), (0, 0, 2.6), .035, C('steel2'), 8); box((1.1, .03, .26), (.35, 0, 2.45), C('blue'), .01); box((.03, 1.1, .26), (0, .35, 2.15), C('blue'), .01); box((.8, .035, .07), (.35, 0, 2.45), C('white')); box((.035, .8, .07), (0, .35, 2.15), C('white')); prop('street-sign')
rod((0, 0, 0), (0, 0, 2.3), .035, C('steel2'), 8); cyl(.36, .03, (0, -.04, 2.2), C('red'), v=8, r=(X, 0, PI / 8)); cyl(.33, .032, (0, -.043, 2.2), C('white'), v=8, r=(X, 0, PI / 8)); cyl(.3, .034, (0, -.046, 2.2), C('red'), v=8, r=(X, 0, PI / 8)); prop('stop-sign')
cyl(.12, .15, (0, 0, .075), C('graphite'), v=10); rod((0, 0, 0), (0, 0, 3.0), .055, C('graphite'), 8); box((.32, .24, .95), (0, -.12, 2.75), C('black'), .03)
for k, m in enumerate(('green', 'yellow', 'taillight')): cyl(.1, .03, (0, -.25, 2.46 + k * .29), C(m), v=12, r=(X, 0, 0)); box((.24, .12, .02), (0, -.3, 2.58 + k * .29), C('black'))
prop('traffic-light')
for k, m in enumerate(('blue', 'red', 'yellow', 'green')):
    x = -.96 + k * .64; box((.56, .56, .85), (x, 0, .47), C(m), .03); box((.6, .6, .14), (x, 0, .96), C(m), .04); box((.36, .02, .16), (x, -.29, .8), C('dark')); extr([(-.09, -.08), (.09, -.08), (0, .09)], .012, C('white'), (x, -.29, .45))
box((2.6, .62, .05), (0, 0, .03), C('concrete2')); prop('recycling-bins')
rod((0, .25, 0), (0, .25, 2.2), .05, C('steel2'), 8)
lathe([(.62, 1.35), (.66, 1.6), (.6, 1.95), (.42, 2.2), (.15, 2.32), (0, 2.34)], C('blue'), v=18, cap=False); lathe([(.0, 2.31), (.14, 2.29), (.4, 2.17), (.57, 1.94), (.63, 1.6), (.59, 1.35)], C('orange'), v=18, cap=False)
box((.34, .16, .5), (0, .14, 1.6), C('graphite'), .02); box((.22, .02, .2), (.03, .05, 1.55), C('steel')); box((.07, .07, .34), (-.12, .03, 1.62), C('black'), .02); tube([(-.12, .02, 1.45), (-.1, -.08, 1.2), (.05, 0, 1.25), (.1, .08, 1.38)], .012, C('steel2'), v=4, res=3)
cyl(.2, .06, (0, .25, .03), C('concrete2'), v=12); prop('phone-booth')
cyl(.17, .06, (0, 0, .03), C('red2'), v=12); cyl(.12, .55, (0, 0, .3), C('red'), v=12); cyl(.16, .05, (0, 0, .57), C('red2'), v=12); lathe([(.14, .59), (.13, .68), (.06, .76), (.05, .82)], C('red'), v=12)
for s in (-1, 1): cyl(.06, .12, (s * .15, 0, .42), C('red2'), v=8, r=(0, X, 0))
cyl(.08, .12, (0, -.15, .38), C('steel2'), v=8, r=(X, 0, 0)); prop('hydrant')
box((.5, .42, .8), (0, 0, .85), C('yellow'), .05, seg=2); box((.34, .02, .06), (0, -.215, 1.08), C('dark')); box((.3, .015, .2), (0, -.215, .85), C('blue')); box((.12, .12, .45), (0, 0, .23), C('graphite')); box((.4, .34, .05), (0, 0, .025), C('graphite')); prop('mailbox')
for s in (-1, 1): rod((s * 1.75, .5, 0), (s * 1.75, .5, 2.4), .045, C('graphite'), 6); rod((s * 1.75, -.45, 0), (s * 1.75, -.45, 2.3), .045, C('graphite'), 6)
box((3.9, 1.5, .1), (0, 0, 2.42), C('blue'), .03, (.06, 0, 0)); box((3.4, .04, 1.5), (0, .5, 1.35), C('petb')); box((2.6, .4, .07), (0, .22, .5), C('wood'), .015); [box((.07, .35, .48), (s * 1.0, .22, .24), C('graphite')) for s in (-1, 1)]
box((.9, .1, 1.4), (1.78, 0, 1.15), C('white'), .02, (0, 0, X)); box((.7, .11, 1.1), (1.78, 0, 1.15), C('orange'), .01, (0, 0, X)); prop('bus-stop')
for k in range(4): tube([(-.75 + k * .5, 0, 0), (-.75 + k * .5, 0, .75), (-.55 + k * .5, 0, .75), (-.55 + k * .5, 0, 0)], .025, C('steel2'), v=6, res=3)
box((2.0, .1, .04), (.1, 0, .02), C('steel2')); prop('bike-rack')

# mesas, carrinho e barraca
cyl(.42, .07, (0, 0, .74), C('concrete3'), v=16, bev=.01); cyl(.1, .7, (0, 0, .36), C('concrete'), v=10); cyl(.26, .06, (0, 0, .03), C('concrete2'), v=12)
for i in range(6):
    for j in range(6):
        if (i + j) % 2: box((.08, .08, .008), (-.2 + i * .08, -.2 + j * .08, .778), C('graphite'))
for a in range(4): x, y = .8 * cos(a * X), .8 * sin(a * X); cyl(.2, .07, (x, y, .44), C('concrete3'), v=12); cyl(.1, .42, (x, y, .21), C('concrete'), v=8)
prop('chess-table')
box((1.8, .75, .06), (0, 0, .75), C('wood'), .01); [box((1.8, .28, .05), (0, s * .72, .45), C('wood3'), .01) for s in (-1, 1)]
for x in (-.65, .65): [rod((x, s * .62, 0), (x, s * .2, .73), .035, C('wood2'), 5) for s in (-1, 1)]; box((.07, 1.6, .07), (x, 0, .4), C('wood2'))
prop('picnic-table')
cyl(.45, .04, (0, 0, .73), C('white'), v=14); rod((0, 0, 0), (0, 0, 2.5), .025, C('steel2'), 6); cyl(.25, .05, (0, 0, .025), C('graphite'), v=12)
for k in range(8):
    a, b = TAU * k / 8, TAU * (k + 1) / 8; r = 1.25; mesh([(0, 0, 2.55), (r * cos(a), r * sin(a), 2.05), (r * cos(b), r * sin(b), 2.05), (r * cos(b), r * sin(b), 1.93), (r * cos(a), r * sin(a), 1.93)], [(0, 1, 2), (1, 4, 3, 2)], C('red' if k % 2 else 'white'), .015)
for a in (.6, 2.7, 4.8): x, y = .85 * cos(a), .85 * sin(a); box((.38, .38, .04), (x, y, .44), C('yellow'), .01, (0, 0, a)); i = mark(); box((.04, .38, .42), (.18, 0, .67), C('yellow'), .01); [rod((sx * .16, sy * .16, 0), (sx * .16, sy * .16, .43), .014, C('steel2'), 4) for sx in (-1, 1) for sy in (-1, 1)]; xf(i, (x, y, 0), (0, 0, a))
prop('cafe-table')
box((1.1, .7, .55), (0, 0, .72), C('red'), .03); box((1.14, .74, .06), (0, 0, 1.0), C('gold'), .01); box((.9, .5, .55), (0, .02, 1.3), C('petb'), .01); [rod((sx * .5, sy * .3, 1.0), (sx * .5, sy * .3, 2.0), .02, C('gold'), 5) for sx in (-1, 1) for sy in (-1, 1)]
for k in range(16): blob(.06, (R(-.38, .38), R(-.18, .22), R(1.1, 1.3)), C(random.choice(['cream', 'white', 'yellow'])), j=.2, sub=1)
for k in range(6): x = -.6 + k * .24; mesh([(x - .12, -.5, 1.95), (x + .12, -.5, 1.95), (x + .12, 0, 2.2), (x - .12, 0, 2.2), (x + .12, .5, 1.95), (x - .12, .5, 1.95)], [(0, 1, 2, 3), (3, 2, 4, 5)], C('red' if k % 2 else 'white'), .02)
for s in (-1, 1): torus(.3, .03, (s * .6, .05, .33), C('rubber'), 16, 5, (0, X, 0)); [rod((s * .6, .05 - .28 * cos(a), .33 - .28 * sin(a)), (s * .6, .05 + .28 * cos(a), .33 + .28 * sin(a)), .01, C('steel2'), 3) for a in (0, .8, 1.57, 2.36)]
rod((-.6, .05, .33), (.6, .05, .33), .02, C('steel2'), 5); [rod((s * .4, .33, .85), (s * .4, .75, .95), .02, C('wood2'), 5) for s in (-1, 1)]; rod((-.42, .75, .95), (.42, .75, .95), .025, C('wood2'), 6); prop('popcorn-cart')

# parquinho
for x in (-.3, .3): [rod((x, y, 0), (x, y, 2.0), .04, C('blue'), 6) for y in (.6, 1.2)]
box((.7, .75, .06), (0, .9, 1.4), C('yellow'), .01); [rod((-.3, 1.3 + .1 * (4 - k) * .5, .25 + k * .28), (.3, 1.3 + .1 * (4 - k) * .5, .25 + k * .28), .022, C('red'), 5) for k in range(5)]
[rod((s * .3, 1.52, 0), (s * .3, 1.22, 1.5), .03, C('red'), 6) for s in (-1, 1)]
vs = []; P = [(.55, 1.42), (.2, 1.25), (-.5, .72), (-1.1, .32), (-1.5, .22)]
for y, z in P: vs += [(-.28, y, z + .16), (-.26, y, z), (.26, y, z), (.28, y, z + .16)]
mesh(vs, [(j * 4 + k, j * 4 + k + 1, j * 4 + k + 5, j * 4 + k + 4) for j in range(4) for k in range(3)], C('red'), .025); box((.5, .06, .22), (0, -1.4, .11), C('blue')); prop('slide')
for s in (-1, 1): [rod((s * 1.5, q * .7, 0), (s * 1.5, 0, 2.3), .045, C('blue'), 6) for q in (-1, 1)]
rod((-1.6, 0, 2.3), (1.6, 0, 2.3), .05, C('yellow'), 8)
for x in (-.7, .7): [rod((x + s * .2, 0, 2.28), (x + s * .2, 0, .5), .01, C('steel2'), 4) for s in (-1, 1)]; box((.5, .22, .05), (x, 0, .48), C('red'), .015)
prop('swing')
box((.3, .4, .5), (0, 0, .25), C('blue'), .02); i = mark(); box((3.0, .26, .07), (0, 0, 0), C('yellow'), .015)
for s in (-1, 1): box((.36, .3, .05), (s * 1.25, 0, .06), C('red'), .01); tube([(s * .95, -.1, .03), (s * .95, -.1, .25), (s * .95, .1, .25), (s * .95, .1, .03)], .018, C('steel2'), v=5, res=2)
xf(i, (0, 0, .55), (0, .16, 0)); prop('seesaw')
if len(sys.argv) > 1: sheet(list(MODELS), 'props.png', 7, rx=1800, smp=16, vs=1.1, fit=.8)
