"""Lote 9: lojas que reabrem, peças quebradas para consertar, moradores e bichos.
Uso: OUT=/tmp/m python art/geradores/modelos/gari_plaza.py"""
from lib import *
random.seed(91)


def tile(n): done('kit/' + n, 6000, ground=False)


# ---------- lojas: mesma medida dos building-shop-*, 4 m de frente, 3,5 m de altura ----------
def front(wall, trim, door='window', win=(-.6, 2.2)):
    box((4, 4, 3.5), (0, 2, 1.75), C(wall)); box((4.02, .1, .12), (0, -.01, .06), C('concrete3')); box((3.6, .1, 2.5), (0, -.02, 1.35), C(trim))
    x, w = win; box((w, .03, 1.75), (x, -.075, 1.6), C('window')); box((w + .06, .06, .06), (x, -.09, .7), C(trim)); box((w + .05, .05, .5), (x, -.07, .4), C(trim))
    for k in (-1, 1): box((.05, .04, 1.75), (x + k * w / 6, -.09, 1.6), C(trim))
    box((.95, .03, 2.25), (1.15, -.075, 1.22), C('window')); box((.95, .05, .35), (1.15, -.08, .3), C(trim)); box((.05, .06, .5), (.8, -.12, 1.2), C('gold'))


def sign(t, m, tm='white', size=.34, y=-.13): box((3.7, .14, .54), (0, -.06, 3.12), C(m), .025); text(t, (0, y - .012, 3.12), size, C(tm), ext=.012, res=2)


def awning(m1, m2, n=9, z=2.82, d=1.0, x0=-1.6, w=.4, round_=True):
    for k in range(n):
        x = x0 + k * w; h = w / 2; m = C(m1 if k % 2 == 0 else m2); b = [(x - h, -.08 - d, z - .38), (x + h, -.08 - d, z - .38), (x + h * .85, -.09 - d, z - .56), (x, -.09 - d, z - .61), (x - h * .85, -.09 - d, z - .56)]
        mesh([(x - h, -.08, z), (x + h, -.08, z)] + b, [(0, 1, 3, 2), (2, 3, 4, 5, 6)], m, .025)


def lampw(x, z=2.55): rod((x, -.05, z + .12), (x, -.3, z + .12), .014, C('graphite'), 5); lathe([(.11, 0), (.05, .1), (.02, .12)], C('graphite'), v=10, l=(x, -.3, z)); sph(.045, (x, -.3, z), C('lamp'), 8, 5)


def shelf(x, z, w): box((w, .1, .03), (x, -.12, z), C('wood'), .005)


def loaf(x, z, m='wood3', s=1): sph(.1 * s, (x, -.13, z + .05 * s), C(m), 8, 5, (1.4, .5, .6))


front('wall_c', 'wood2'); sign('PADARIA', 'wood2', 'yellow'); awning('red2', 'cream')
for z in (.92, 1.42): shelf(-.6, z, 2.05); [loaf(-1.4 + k * .27, z + .015, ['wood3', 'wood', 'gold2'][k % 3], R(.85, 1.1)) for k in range(7)]
for k in range(3): torus(.1, .032, (-1.2 + k * .6, -.13, 2.03), C('wood'), 12, 5, (X, 0, 0))
i = mark(); sph(.3, (0, 0, 0), C('wood3'), 12, 7, (1.5, .35, .75)); [box((.05, .06, .3), (-.2 + k * .2, -.09, .03), C('wood2'), .01, (0, .5, 0)) for k in range(3)]; xf(i, (1.15, -.22, 2.0), s=.8); tile('shop-bakery')

front('white', 'green'); sign('FARMÁCIA', 'white', 'green'); awning('green', 'white')
box((.62, .1, .2), (1.15, -.17, 2.05), C('green'), .01); box((.2, .1, .62), (1.15, -.17, 2.05), C('green'), .01); box((.5, .02, .1), (1.15, -.225, 2.05), C('screen2')); box((.1, .02, .5), (1.15, -.225, 2.05), C('screen2'))
for z in (.92, 1.36, 1.8):
    shelf(-.6, z, 2.05)
    for k in range(9): h = R(.13, .22); box((.12, .07, h), (-1.5 + k * .225, -.13, z + .015 + h / 2), C(['white', 'blue3', 'red', 'pink', 'yellow'][(k * 2 + int(z * 10)) % 5]), .006)
tile('shop-pharmacy')

front('wall_a', 'green3'); sign('MERCADO', 'orange'); awning('orange', 'white')
for j, (x, m) in enumerate(((-1.45, 'red'), (-.9, 'orange'), (-.35, 'green2'), (.2, 'yellow'))):
    box((.5, .42, .22), (x, -.38, .55), C('wood3'), .01, (.3, 0, 0)); box((.44, .36, .02), (x, -.42, .65), C('dark'), 0, (.3, 0, 0)); [sph(.075, (x - .15 + .15 * (k % 3), -.5 + .13 * (k // 3), .67 + .04 * (k // 3)), C(m), 7, 5) for k in range(9)]; box((.05, .3, .45), (x - .2, -.35, .22), C('wood2')); box((.05, .3, .45), (x + .2, -.35, .22), C('wood2'))
    box((.2, .01, .13), (x, -.6, .58), C('cream')); box((.12, .012, .03), (x, -.604, .59), C('red'))
box((.7, .012, .5), (-1.1, -.095, 1.95), C('yellow')); text('OFERTA', (-1.1, -.105, 1.98), .16, C('red'), ext=.004, res=1); box((.6, .012, .4), (-.05, -.095, 1.8), C('red')); text('2X1', (-.05, -.105, 1.8), .22, C('white'), ext=.004, res=1); tile('shop-market')

front('wall_b', 'blue2'); sign('BAR DO ZÉ', 'blue2', 'yellow'); awning('blue2', 'yellow')
shelf(-.6, .95, 2.05); [lathe([(.04, 0), (.04, .16), (.015, .24), (.015, .3)], C(['green3', 'gold2', 'petg', 'red2'][k % 4]), v=7, l=(-1.45 + k * .19, -.13, .965)) for k in range(10)]
box((1.0, .02, .55), (-.95, -.1, 1.85), C('dark')); box((1.06, .015, .61), (-.95, -.092, 1.85), C('wood')); [box((R(.4, .7), .01, .03), (-1.0, -.115, 2.02 - k * .1), C('cream')) for k in range(4)]
for x in (-1.45, .15):  # mesinha e banquetas na calçada
    cyl(.24, .035, (x, -.72, .72), C('yellow'), v=12); rod((x, -.72, .02), (x, -.72, .7), .025, C('steel2'), 6); cyl(.16, .025, (x, -.72, .013), C('steel2'), v=10); lathe([(.035, 0), (.035, .13), (.013, .19), (.013, .25)], C('gold2'), v=8, l=(x + .06, -.72, .737)); lathe([(.025, 0), (.032, .1)], C('petb'), v=8, l=(x - .08, -.75, .737)); cyl(.14, .04, (x + .42, -.72, .46), C('red'), v=10); [rod((x + .42 + .1 * cos(a), -.72 + .1 * sin(a), .45), (x + .42 + .15 * cos(a), -.72 + .15 * sin(a), 0), .013, C('steel2'), 4) for a in (0, 2.1, 4.2)]
tile('shop-bar')

front('pink', 'white'); sign('SORVETE', 'blue3', 'white'); awning('pink', 'white')
i = mark(); lathe([(.01, 0), (.24, .6)], C('wood3'), v=14); torus(.24, .03, (0, 0, .6), C('wood'), 16, 5); sph(.27, (0, 0, .74), C('pink'), 12, 8); sph(.23, (.03, 0, 1.03), C('cream'), 12, 8); sph(.18, (-.01, 0, 1.26), C('wood2'), 12, 8); sph(.055, (0, 0, 1.46), C('red'), 8, 5); [box((.02, .02, .07), (.25 * cos(a) * .9, .25 * sin(a) * .9, .8 + .05 * (k % 3)), C(['yellow', 'blue', 'green2'][k % 3]), 0, (.5, .5, a)) for k, a in enumerate([j * .8 for j in range(8)])]; xf(i, (1.62, -.45, .12), s=.95); cyl(.24, .12, (1.62, -.45, .06), C('blue3'), v=14)
box((1.9, .3, .98), (-.6, -.25, .51), C('white'), .02); box((1.8, .24, .02), (-.6, -.27, 1.005), C('steel')); [cyl(.09, .03, (-1.35 + k * .25, -.27, 1.02), C(['pink', 'wood2', 'cream', 'green2', 'yellow', 'purple', 'red'][k]), v=10) for k in range(7)]; [box((.3, .012, .3), (-1.35 + k * .5, -.1, 1.9), C(['pink', 'yellow', 'blue3', 'white'][k]), .004, (0, X / 2, 0)) for k in range(4)]; tile('shop-icecream')

front('cream', 'red2'); sign('BARBEARIA', 'graphite', 'white', .32); awning('graphite', 'red2')
i = mark(); cyl(.085, .9, (0, 0, 0), C('white'), v=14)
for m, o in (('red', 0), ('blue', PI)): tube([(.09 * cos(o + t * .8), .09 * sin(o + t * .8), -.42 + t * .84 / 14) for t in range(15)], .026, C(m), v=5, poly=True)
[lathe([(.1, 0), (.12, .03), (.12, .09), (.07, .13)], C('steel'), v=14, l=(0, 0, z), rot=(r, 0, 0)) for z, r in ((.43, 0), (-.43, PI))]; sph(.08, (0, 0, .62), C('lamp'), 10, 6); xf(i, (1.8, -.2, 1.6))
for x in (-1.15, -.1):  # espelho e cadeira na vitrine
    box((.62, .02, .8), (x, -.1, 1.85), C('gold2'), .01); box((.54, .012, .72), (x, -.112, 1.85), C('blue3')); box((.4, .12, .1), (x, -.15, 1.1), C('red'), .02); box((.4, .08, .42), (x, -.12, 1.33), C('red'), .03); rod((x, -.15, .72), (x, -.15, 1.05), .035, C('steel'), 8)
tile('shop-barber')

front('green2', 'wood2'); sign('FLORES', 'pink', 'white'); awning('white', 'green')
random.seed(92)
for x, y, h in ((-1.55, -.5, .3), (-1.15, -.42, .42), (-.75, -.55, .28), (-.3, -.42, .42), (.12, -.52, .3)):
    lathe([(.1, 0), (.15, h)], C(random.choice(['steel', 'leaf2', 'blue3'])), v=10, l=(x, y, 0)); m = random.choice(['red', 'yellow', 'pink', 'purple', 'white', 'orange'])
    for k in range(7): a = k * .9; r = .13 * (k % 3) / 2; p = (x + r * cos(a) * 1.4, y + r * sin(a) * 1.4, h + R(.2, .32)); rod((x + r * cos(a) * .5, y + r * sin(a) * .5, h - .02), p, .008, C('green'), 3); sph(.052, p, C(m), 6, 4, (1, 1, .7))
for x in (-1.2, -.6, 0): rod((x, -.4, 2.5), (x, -.4, 2.15), .008, C('graphite'), 3); blob(.15, (x, -.4, 2.08), C('green'), (1, 1, .7), .12, 1); [sph(.04, (x + .13 * cos(a), -.4 + .13 * sin(a), 2.08), C('pink'), 5, 4) for a in (3.5, 4.4, 5.3)]
shelf(-.6, .95, 2.05); [lathe([(.05, 0), (.07, .1)], C('leaf2'), v=8, l=(-1.4 + k * .4, -.13, .965)) for k in range(5)]; [blob(.09, (-1.4 + k * .4, -.13, 1.13), C(['green', 'green3', 'olive'][k % 3]), (1, .6, 1.1), .15, 1) for k in range(5)]; tile('shop-florist')

front('wall_b', 'purple'); sign('LIVRARIA', 'purple', 'yellow'); awning('purple', 'cream')
for z in (.8, 1.22, 1.64, 2.06):
    shelf(-.6, z, 2.05); x = -1.55
    while x < .32: w = R(.045, .085); h = R(.22, .32); box((w, .07, h), (x + w / 2, -.13, z + .015 + h / 2), C(random.choice(['red', 'blue', 'green', 'yellow', 'orange', 'cream', 'blue2', 'red2', 'pink'])), 0, (0, R(-.05, .05) if random.random() < .25 else 0, 0)); x += w + .006
box((.6, .4, .08), (1.62, -.5, .42), C('wood'), .01); [box((.05, .05, .4), (1.62 + sx * .25, -.5 + sy * .15, .2), C('wood2')) for sx in (-1, 1) for sy in (-1, 1)]; [box((.26, .19, .045), (1.6 + R(-.04, .04), -.5, .485 + k * .046), C(['red', 'cream', 'blue', 'green'][k]), .004, (0, 0, R(-.4, .4))) for k in range(4)]; tile('shop-bookstore')

# porta por cima de qualquer loja fechada: a porta sobe, as tábuas e o cartaz caem, a lama sai
for k, (x, zz, a, L) in enumerate(((-.75, 1.55, .22, 1.9), (-.55, 1.0, -.16, 2.0), (1.0, 1.75, -.35, 1.35))):
    box((L, .035, .17), (0, 0, 0), C('wood'), .006); [cyl(.014, .012, (s * (L / 2 - .1), -.022, 0), C('steel'), v=6, r=(X, 0, 0)) for s in (-1, 1)]; xf(0, (x, -.265, zz), (0, a, 0)); part(f'plank-{k + 1}', (x, -.265, zz))
box((.75, .01, .5), (0, 0, 0), C('cream')); text('FECHADO', (0, -.01, .08), .15, C('red'), ext=.003, res=1); box((.5, .005, .02), (0, -.008, -.1), C('ink')); box((.35, .005, .02), (0, -.008, -.16), C('ink')); xf(0, (1.0, -.3, 1.15), (0, -.08, 0)); part('poster', (1.0, -.3, 1.15))
for x, r in ((-1.5, .35), (-.8, .5), (0, .42), (.8, .55), (1.5, .4)): noise(blob(r, (x, -.24, .02), C(random.choice(['mud', 'mud2'])), (1.1, .22, R(.5, .9)), .06, 2), .04, 4, x)
part('mud', (0, -.24, 0)); z = .06
while z < 2.72: box((3.62, .07, .085), (0, -.2, z + .045), C('steel2' if int(z * 10) % 3 else 'iron'), .012, seg=1); z += .092
box((.3, .05, .06), (0, -.26, .2), C('graphite'), .01); box((.1, .05, .12), (.0, -.28, .1), C('gold2'), .01); part('shutter', (0, -.2, 2.72))
[box((.09, .14, 2.72), (s * 1.84, -.17, 1.36), C('iron'), .01) for s in (-1, 1)]; box((3.76, .26, .2), (0, -.17, 2.78), C('graphite'), .03)
tile('shop-closed')


# ---------- quebradas: mesma base da peça inteira que já existe ----------
def prop(n): done('props/' + n, 6000, ground=False)


def mudfoot(pts, m='mud'): [noise(blob(r, (x, y, 0), C(m if k % 2 else 'mud2'), (1.2, 1, .35), .06, 2), .03, 5, k) for k, (x, y, r) in enumerate(pts)]


for s in (-1, 1): j = mark(); tube([(0, -.24, 0), (0, -.2, .2), (0, -.24, .40), (0, -.26, .60), (0, -.1, .64), (0, .12, .62)], .024, C('rust'), v=7, res=4); tube([(0, .26, 0), (0, .16, .2), (0, .14, .42), (0, .2, .66), (0, .27, .88)], .024, C('rust'), v=7, res=4); rod((0, -.23, .4), (0, .15, .4), .022, C('rust'), 6); xf(j, (s * .78, 0, 0), (0, .16 if s > 0 else 0, 0))
for k, (L, x, r) in enumerate(((1.86, 0, 0), (.8, -.5, .1), (1.2, .3, -.12))): box((L, .078, .032), (x, -.235 + k * .17, .435), C('bark' if k % 2 else 'wood2'), .006, (0, r, 0))
box((1.86, .03, .078), (0, .2, .62), C('wood2'), .006, (-.25, .07, 0)); box((.75, .03, .078), (-.55, .25, .8), C('bark'), .006, (-.25, -.12, 0)); box((1.0, .08, .03), (.3, -.55, .02), C('wood2'), .006, (0, 0, .4)); box((.6, .08, .03), (-.6, -.45, .03), C('bark'), .006, (.1, 0, -.3)); mudfoot([(-.7, .05, .22), (.75, 0, .25)]); prop('bench-broken')

lathe([(.2, 0), (.21, .03), (.21, .12), (.17, .16), (.15, .36), (.11, .42), (.075, .56), (.065, .7)], C('rust2'), v=16); tube([(0, 0, .65), (0, 0, 1.6), (.05, 0, 2.2), (.35, 0, 2.75), (.85, 0, 2.9)], .055, C('rust'), v=10, res=5); [torus(.062, .012, (0, 0, z), C('rust2'), 14, 5) for z in (.75, 1.5)]
i = mark(); lathe([(.045, 0), (.1, .03), (.1, .06), (.14, .42), (.17, .44), (.05, .6), (.02, .66)], C('rust2'), v=12); lathe([(.105, .07), (.135, .4)], C('graphite'), v=12, cap=False); xf(i, (.85, 0, 2.92), (0, 2.5, 0)); [tube([(0, 0, 2.05 - .1 * k), (s * .2, 0, 2.0), (s * .4, 0, 1.75)], .02, C('rust'), v=6, res=3) for k, s in enumerate((-1, 1))]; tube([(.86, 0, 2.7), (.9, .05, 2.4), (.8, .0, 2.15)], .009, C('dark'), v=4, res=3); tube([(.86, .02, 2.7), (.78, -.05, 2.45)], .009, C('red'), v=4, res=3)
i = mark(); lathe([(.045, 0), (.1, .03), (.14, .42), (.17, .44), (.05, .6)], C('rust2'), v=10); xf(i, (-.55, -.3, .12), (0, X, .6)); [extr([(-.06, 0), (.05, -.03), (.02, .08)], .008, C('petb'), (x, y, .01), (X, 0, x)) for x, y in ((-.3, -.45), (-.45, .1), (.3, -.3))]; mudfoot([(0, 0, .32), (-.4, -.25, .2)]); prop('lamp-post-broken')

V = 24; keep = [k for k in range(V) if k not in (4, 5, 15)]
vs = []; fs = []; pr = [(2.0, 0), (2.0, .4), (2.08, .42), (2.08, .52), (1.78, .52), (1.78, .05)]; P = len(pr)
for k in range(V): a = TAU * k / V; vs += [(r * cos(a), r * sin(a), z) for r, z in pr]
for k in keep: q = (k + 1) % V; fs += [(k * P + j, q * P + j, q * P + j + 1, k * P + j + 1) for j in range(P - 1)]
for k in range(V):
    if (k in keep) != ((k - 1) % V in keep): fs.append(tuple(k * P + j for j in range(P)))
mesh(vs, fs, C('concrete2')); cyl(1.8, .08, (0, 0, .06), C('mud'), v=24); lathe([(.45, .08), (.35, .5), (.2, .7), (.2, 1.0), (.24, 1.05)], C('concrete2'), v=14)
i = mark(); lathe([(.2, 0), (.95, .22), (1.0, .32), (.9, .32), (.2, .2)], C('concrete2'), v=18); xf(i, (.62, .3, .5), (.5, .75, 0)); i = mark(); lathe([(.14, 0), (.12, .4), (.5, .58), (.54, .66), (.46, .66), (.05, .5)], C('concrete2'), v=14); xf(i, (-.75, -.6, .22), (1.35, .3, .4))
[noise(blob(r, (x, y, z), C('concrete'), (1.2, 1, .7), .15, 1), .03, 4) for x, y, z, r in ((1.0, 1.9, .1, .22), (.6, 2.15, .08, .15), (-1.6, -1.6, .08, .16), (1.3, 2.0, .06, .1), (-.2, 1.0, .15, .2))]; [blob(.16, (1.6 * cos(a), 1.6 * sin(a), .14), C('green3'), (1.3, 1, .4), .15, 1) for a in (.6, 2.6, 4.3)]; [tube([(1.2 * cos(a), 1.2 * sin(a), .1), (1.25 * cos(a), 1.25 * sin(a), .4), (1.45 * cos(a), 1.45 * sin(a), .55)], .015, C('olive'), v=4, res=2) for a in (1, 1.1, 3.2, 3.3, 5.4)]; prop('fountain-broken')

for s in (-1, 1): [rod((s * 1.5, q * .7, 0), (s * 1.5 + (.18 if s > 0 else 0), 0, 2.3 if s < 0 else 1.95), .045, C('rust'), 6) for q in (-1, 1)]
rod((-1.6, 0, 2.32), (1.78, 0, 1.92), .05, C('rust2'), 7); [rod((-.7 + s * .2, 0, 2.2), (-.7 + s * .2, 0, .5 if s < 0 else .28), .01, C('steel2'), 4) for s in (-1, 1)]; box((.5, .22, .05), (-.7, 0, .39), C('red2'), .015, (0, .5, 0)); rod((.5, 0, 2.05), (.52, .02, .9), .01, C('steel2'), 4); tube([(.95, 0, 2.0), (.95, .02, 1.2), (.9, .1, .05), (.75, -.15, .02)], .01, C('steel2'), v=4, res=3); box((.5, .22, .05), (.75, -.4, .03), C('red2'), .015, (0, 0, .7)); [tube([(x, y, 0), (x + .03, y, .18), (x + .1, y + .03, .28)], .012, C('olive'), v=4, res=2) for x, y in ((-1.4, .6), (-1.35, .7), (1.5, -.6), (0, .3), (.1, .3))]; mudfoot([(-1.5, .7, .2), (1.5, .7, .22), (1.5, -.7, .2)]); prop('swing-broken')

box((1.3, .1, .55), (0, .6, .275), C('concrete2'), .02); box((.1, 1.3, .55), (-.6, 0, .275), C('concrete2'), .02); box((.1, .8, .55), (.6, .25, .275), C('concrete2'), .02); box((.55, .1, .55), (-.38, -.6, .275), C('concrete2'), .02); box((1.42, .16, .1), (0, .62, .6), C('concrete'), .015); box((.16, 1.18, .1), (-.63, -.06, .6), C('concrete'), .015)
i = mark(); box((.6, .1, .5), (0, 0, 0), C('concrete2'), .02); xf(i, (.35, -.95, .06), (1.35, 0, .2)); noise(blob(.55, (0, .05, .3), C('soil'), (1.05, 1.05, .55), .05, 2), .05, 3); noise(blob(.35, (.4, -.6, .05), C('soil'), (1.2, 1, .4), .08, 2), .04, 4)
tube([(0, .1, .5), (.03, .1, .85), (-.05, .08, 1.15)], 1, C('bark'), v=6, res=3, taper=[.05, .035, .01]); [tube([(.02, .1, z), (d * .2, .1, z + .18), (d * .36, .1, z + .2)], 1, C('bark'), v=5, res=2, taper=[.022, .014, .004]) for z, d in ((.72, 1), (.85, -1), (.95, .8))]; prop('planter-square-broken')

for s in (-1, 1): rod((s * 1.75, .5, 0), (s * 1.75, .5, 2.4 if s < 0 else 1.75), .045, C('rust'), 6); rod((s * 1.75, -.45, 0), (s * 1.75, -.45, 2.3 if s < 0 else 1.6), .045, C('rust'), 6)
box((3.95, 1.5, .1), (0, 0, 2.05), C('blue2'), .03, (.06, .18, 0)); extr([(-1.7, .6), (-.2, .6), (-.35, 1.0), (-.1, 1.3), (-.5, 1.5), (-.3, 1.95), (-1.7, 2.1)], .04, C('petb'), (0, .5, 0)); extr([(1.7, .6), (.9, .6), (1.0, .9), (.7, 1.05), (1.1, 1.3), (1.7, 1.4)], .04, C('petb'), (0, .5, 0))
box((1.5, .4, .07), (-.5, .22, .36), C('wood2'), .015, (0, .22, 0)); box((.9, .4, .07), (.7, -.2, .05), C('bark'), .015, (0, .05, .5)); box((.07, .35, .48), (-1.0, .22, .24), C('rust2')); [extr([(-.08, 0), (.1, -.02), (.02, .12)], .012, C('petb'), (x, y, .01), (X, 0, x * 3)) for x, y in ((0, .2), (.3, .5), (.5, .2), (-.1, -.3), (.2, -.5))]; i = mark(); box((.9, .1, 1.4), (0, 0, 0), C('white'), .02); box((.7, .11, .6), (0, 0, -.3), C('orange')); extr([(-.35, .5), (.35, .5), (.2, .15), (0, .3), (-.2, .1)], .11, C('cream'), (0, 0, 0)); xf(i, (1.6, -.1, .75), (0, .25, X)); mudfoot([(-1.7, 0, .3), (.2, 0, .35), (1.6, .2, .3)]); prop('bus-stop-broken')

i = mark(); box((1.1, .7, .55), (0, 0, .72), C('red2'), .03); box((1.14, .74, .06), (0, 0, 1.0), C('gold2'), .01); extr([(-.45, 0), (.45, 0), (.45, .3), (.2, .2), (.05, .42), (-.2, .25), (-.45, .5)], .5, C('petb'), (0, .02, 1.03)); [rod((sx * .5, sy * .3, 1.0), (sx * .5, sy * .3, 1.95 if (sx, sy) != (1, -1) else 1.4), .02, C('gold2'), 5) for sx in (-1, 1) for sy in (-1, 1)]
[mesh([(x - .12, -.5, 1.9), (x + .12, -.5, 1.9), (x + .12, .0, 2.13), (x - .12, .0, 2.13), (x + .12, .5, 1.9), (x - .12, .5, 1.9)], [(0, 1, 2, 3), (3, 2, 4, 5)], C('red2' if k % 2 else 'cream'), .02) for k, x in ((0, -.6), (1, -.36), (3, .12))]; torus(.3, .03, (-.6, .05, .33), C('rubber'), 16, 5, (0, X, 0)); [rod((-.6, .05 - .28 * cos(a), .33 - .28 * sin(a)), (-.6, .05 + .28 * cos(a), .33 + .28 * sin(a)), .01, C('rust'), 3) for a in (0, .8, 1.57, 2.36)]; rod((-.6, .05, .33), (.5, .05, .33), .02, C('rust'), 5); xf(i, (0, 0, -.05), (0, .24, 0))
torus(.3, .03, (.95, -.5, .035), C('rubber'), 16, 5); [rod((.95 - .28 * cos(a), -.5 - .28 * sin(a), .035), (.95 + .28 * cos(a), -.5 + .28 * sin(a), .035), .01, C('rust'), 3) for a in (0, .8, 1.57, 2.36)]; mudfoot([(.45, 0, .32), (-.6, .1, .2)]); prop('popcorn-cart-broken')

i = mark(); cyl(.45, .04, (0, 0, .73), C('white'), v=16); rod((0, 0, 0), (0, 0, .73), .03, C('rust'), 6); cyl(.25, .05, (0, 0, .025), C('graphite'), v=12); xf(i, (-.55, -.45, .24), (X - .12, 0, .5))
i = mark(); rod((0, 0, -1.1), (0, 0, .5), .025, C('rust'), 6)
for k in range(8):
    a, b = TAU * k / 8, TAU * (k + 1) / 8; rod((0, 0, .49), (1.1 * cos(a), 1.1 * sin(a), .07), .01, C('steel2'), 3)
    if k != 6: mesh([(0, 0, .5), (1.05 * cos(a), 1.05 * sin(a), .1), (1.05 * cos(b), 1.05 * sin(b), .1)], [(0, 1, 2)], C('red2' if k % 2 else 'cream'), .02)
xf(i, (.1, .55, .62), (-1.05, 0, -.35))
i = mark(); box((.38, .38, .04), (0, 0, .44), C('yellow2'), .01); box((.04, .38, .42), (.18, 0, .67), C('yellow2'), .01); [rod((sx * .16, sy * .16, 0), (sx * .16, sy * .16, .43), .016, C('rust'), 5) for sx, sy in ((-1, -1), (-1, 1), (1, 1))]; xf(i, (.75, -.55, .2), (X, 0, .4)); mudfoot([(-.4, -.4, .3), (.8, -.45, .22)]); prop('cafe-table-broken')


# ---------- moradores: cabeça, braços e pernas soltos, para o jogo mexer por código ----------
def person(name, skin, shirt, pants, hair, h=1.0, wide=1.0, skirt=None, extra=None, shoe='graphite', hairf=None):
    s = h; w = wide
    for sd, nm in ((-1, 'leg-l'), (1, 'leg-r')):
        x = sd * .085 * w; o = loft([(0, .066 * w, -.07, .07, 2.4), (.3, .06 * w, -.062, .062, 2.4), (.62, .052, -.055, .055, 2.4)], C(pants if not skirt else skin), v=10); xf(len(cur) - 1, rot=(0, X, 0)); xf(len(cur) - 1, (x, 0, .72), (0, 0, X)); box((.105, .22, .09), (x, -.035, .045), C(shoe), .03, seg=2)
        xf(0, s=s); part(nm, (x * s, 0, .72 * s))
    for sd, nm in ((-1, 'arm-l'), (1, 'arm-r')):
        x = sd * .2 * w; tube([(x, 0, 1.2), (x + sd * .05, 0, 1.0), (x + sd * .06, -.03, .82)], 1, C(shirt), v=9, res=4, taper=[.062, .055, .048]); tube([(x + sd * .06, -.03, .83), (x + sd * .06, -.045, .74)], .036, C(skin), v=8, res=2); sph(.052, (x + sd * .06, -.05, .7), C(skin), 9, 6, (.8, 1, 1.15)); xf(0, s=s); part(nm, (x * s, 0, 1.2 * s))
    sph(.16, (0, 0, 1.47), C(skin), 16, 11, (1, .95, 1.1)); [sph(.021, (sx * .058, -.143, 1.485), C('dark'), 8, 6, (1, .6, 1.25)) for sx in (-1, 1)]; sph(.026, (0, -.158, 1.445), C(skin), 8, 5); [sph(.03, (sx * .158, 0, 1.465), C(skin), 7, 5, (.5, 1, 1.2)) for sx in (-1, 1)]; tube([(-.045, -.143, 1.398), (0, -.153, 1.383), (.045, -.143, 1.398)], .0075, C('red2'), v=5, res=4); [box((.045, .012, .011), (sx * .058, -.148, 1.532), C(hair), .003, (0, sx * .1, 0)) for sx in (-1, 1)]
    if hairf: hairf()
    xf(0, s=s); part('head', (0, 0, 1.32 * s))
    loft([(.68, .125 * w, -.1 * w, .1 * w, 2.6), (.8, .16 * w, -.115 * w, .11 * w, 2.6), (1.0, .165 * w, -.12 * w, .11 * w, 2.6), (1.17, .185 * w, -.105, .1, 2.6), (1.27, .13 * w, -.075, .075, 2.4), (1.3, .055, -.05, .05, 2)], C(shirt), v=16); xf(len(cur) - 1, rot=(0, -X, 0)); xf(len(cur) - 1, rot=(0, 0, X))
    cyl(.05, .1, (0, 0, 1.32), C(skin), v=10); loft([(.6, .14 * w, -.108 * w, .108 * w, 2.6), (.68, .158 * w, -.124 * w, .12 * w, 2.6), (.77, .168 * w, -.126 * w, .12 * w, 2.6)], C(pants), v=14); xf(len(cur) - 1, rot=(0, -X, 0)); xf(len(cur) - 1, rot=(0, 0, X))
    if skirt: lathe([(.24 * w, .38), (.25 * w, .4), (.155 * w, .82)], C(skirt), v=16)
    if extra: extra()
    xf(0, s=s); done('people/' + name, 4500, ground=False)


def cap_hair(m, bun=False, long_=False, z=1.5):
    o = sph(.172, (0, .018, z), C(m), 16, 10, (1, 1, 1.02)); deform(o, lambda v: (v.x, v.y if v.y > -.02 or v.z > z * 0 + .05 else max(v.y, -.02), max(v.z, -.12 if v.y > .02 else .05)))
    if bun: sph(.075, (0, .13, z + .13), C(m), 10, 7)
    if long_: sph(.15, (0, .1, 1.36), C(m), 12, 8, (1.1, .6, 1.3))


def old_lady(): cap_hair('steel', bun=True); [torus(.034, .006, (sx * .058, -.155, 1.485), C('red2'), 12, 4, (X, 0, 0)) for sx in (-1, 1)]; rod((-.024, -.158, 1.488), (.024, -.158, 1.488), .005, C('red2'), 4)
person('grandma', 'skin', 'purple', 'cream', 'steel', .94, 1.12, skirt='blue2', shoe='red2', hairf=old_lady, extra=lambda: [box((.03, .02, .03), (0, -.125, 1.12 - k * .1), C('gold'), .005) for k in range(3)])


def man_hair(): cap_hair('dark'); box((.09, .03, .02), (0, -.153, 1.418), C('dark'), .008)
person('man', 'wood', 'green', 'blue2', 'dark', 1.06, 1.05, hairf=man_hair, shoe='wood2', extra=lambda: (box((.36, .275, .035), (0, 0, .775), C('wood2'), .01), box((.05, .02, .045), (0, -.142, .775), C('gold')), box((.1, .012, .1), (.08, -.118, 1.1), C('green3'), .01)))


def chef(): lathe([(.15, 1.58), (.155, 1.66), (.19, 1.7), (.2, 1.77), (.15, 1.83), (.01, 1.85)], C('white'), v=14); cap_hair('bark', z=1.47); [sph(.035, (sx * .03, -.158, 1.417), C('bark'), 8, 5, (1.3, .5, .5)) for sx in (-1, 1)]
person('baker', 'wood3', 'white', 'graphite', 'bark', 1.02, 1.25, hairf=chef, extra=lambda: (box((.27, .02, .5), (0, -.158, .9), C('red'), .01), box((.12, .015, .1), (0, -.172, .85), C('red2'), .006), tube([(-.13, -.13, 1.12), (-.1, -.08, 1.28), (.1, -.08, 1.28), (.13, -.13, 1.12)], .01, C('red'), v=4, res=3)))


def kid(): cap_hair('bark', z=1.465); lathe([(.176, 1.53), (.178, 1.56), (.15, 1.64), (.01, 1.675)], C('red'), v=14); box((.2, .15, .02), (0, -.2, 1.548), C('red'), .008); sph(.018, (0, 0, 1.68), C('yellow'), 6, 4)
person('kid', 'wood2', 'yellow', 'blue', 'bark', .72, 1.08, hairf=kid, shoe='red', extra=lambda: (box((.34, .235, .06), (0, 0, 1.02), C('orange'), .01), box((.26, .13, .3), (0, .17, 1.05), C('blue2'), .04, seg=2), box((.18, .03, .12), (0, .24, .98), C('red'), .01)))


# ---------- bichos ----------
def quad(name, m, m2, s, snout, ears, tail, L=.27, lim=3500, collar='red', eye=None):
    for nm, x, y in (('leg-fl', -.08, -L * .72), ('leg-fr', .08, -L * .72), ('leg-bl', -.08, L * .72), ('leg-br', .08, L * .72)): tube([(x, y, .3), (x, y + .01, .16), (x, y, .04)], 1, C(m), v=8, res=3, taper=[.05, .036, .032]); sph(.042, (x, y - .015, .03), C(m2), 8, 5, (1, 1.3, .7)); xf(0, s=s); part(nm, (x * s, y * s, .3 * s))
    tail(); xf(0, s=s); part('tail', (0, (L + .02) * s, .38 * s))
    y0 = -L - .1; sph(.125, (0, y0, .56), C(m), 14, 10, (1, .95, .95)); sph(snout, (0, y0 - .1, .525), C(m2), 10, 7, (1, 1.25, .8)); sph(.024, (0, y0 - .1 - snout * 1.2, .545), C('dark'), 8, 5); [sph(.018, (sx * .05, y0 - .108, .595), C('dark'), 7, 5) for sx in (-1, 1)]; eye and [sph(.026, (sx * .05, y0 - .1, .596), C(eye), 8, 6) for sx in (-1, 1)]; ears(y0); xf(0, s=s); part('head', (0, (-L - .02) * s, .47 * s))
    loft([(-L - .03, .07, .33, .52, 2.2), (-L + .05, .115, .24, .48, 2.3), (0, .115, .23, .46, 2.3), (L - .06, .105, .25, .46, 2.3), (L + .03, .06, .3, .43, 2.2)], C(m), v=14); xf(len(cur) - 1, rot=(0, 0, X)); sph(.1, (0, -L + .06, .3), C(m2), 10, 6, (.9, 1, .8)); torus(.082, .016, (0, -L - .03, .455), C(collar), 14, 5, (1.05, 0, 0)); sph(.02, (0, -L - .09, .385), C('gold'), 7, 5); xf(0, s=s); done('people/' + name, lim, ground=False)


quad('dog', 'leaf', 'cream', 1.15, .068, lambda y: [box((.035, .085, .15), (sx * .118, y + .02, .56), C('leaf2'), .016, (0, sx * .22, 0), seg=2) for sx in (-1, 1)], lambda: tube([(0, .27, .39), (0, .37, .47), (0, .4, .6), (0, .35, .67)], 1, C('leaf'), v=7, res=4, taper=[.034, .03, .024, .012]))
quad('cat', 'graphite', 'white', .8, .046, lambda y: [mesh([(sx * .035, y, .655), (sx * .115, y + .005, .63), (sx * .07, y + .04, .635), (sx * .09, y + .01, .76)], [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], C('graphite')) for sx in (-1, 1)] + [rod((sx * .03, y - .14, .53), (sx * .15, y - .12, .54 + k * .02), .003, C('white'), 3) for sx in (-1, 1) for k in (-1, 1)], lambda: tube([(0, .27, .4), (0, .4, .38), (0, .5, .5), (.02, .5, .68), (.06, .45, .75)], 1, C('graphite'), v=7, res=4, taper=[.026, .025, .024, .022, .012]), collar='blue', eye='yellow')
