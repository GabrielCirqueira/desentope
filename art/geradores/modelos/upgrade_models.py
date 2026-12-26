"""Modelos das 6 melhorias. Servem só para os ícones: não entram em public/models.
Uso: OUT=/tmp/melhorias python art/geradores/modelos/upgrade_models.py"""
from lib import *


def D(n): done('upgrades/' + n, 9000)


# Força: haltere
rod((-.34, 0, 0), (.34, 0, 0), .045, C('steel'), 16)
for s in (-1, 1):
    for x, r, w, m in ((.24, .25, .11, 'red'), (.36, .19, .09, 'yellow')):
        o = lathe([(r - .035, -w / 2), (r, -w / 2 + .03), (r, w / 2 - .03), (r - .035, w / 2)], C(m), 28); o.location = (s * x, 0, 0); o.rotation_euler = (0, X, 0)
    rod((s * .40, 0, 0), (s * .47, 0, 0), .06, C('steel'), 16)
D('strength')

# Velocidade: cronômetro
f = lathe([(.27, -.06), (.31, -.035), (.31, .035), (.27, .06)], C('yellow'), 36, rot=(X, 0, 0))
cyl(.255, .02, (0, -.06, 0), C('white'), v=36, r=(X, 0, 0))
for k in range(12):
    a = k * TAU / 12; L_ = .05 if k % 3 == 0 else .028
    box((.022 if k % 3 == 0 else .014, .012, L_), (sin(a) * (.225 - L_ / 2), -.073, cos(a) * (.225 - L_ / 2)), C('black'), r=(0, a, 0))
rod((0, -.078, 0), (.11, -.078, .115), .016, C('red'), 8); cyl(.034, .03, (0, -.078, 0), C('red'), v=16, r=(X, 0, 0))
cyl(.045, .07, (0, 0, .335), C('steel'), v=16); cyl(.075, .06, (0, 0, .39), C('red'), v=18, bev=.012)
for s in (-1, 1): rod((s * .20, 0, .215), (s * .26, 0, .275), .034, C('steel'), 12)
D('speed')

# Mochila
i0 = mark()
box((.50, .27, .58), (0, 0, .32), C('blue'), .09, seg=5, taper=.86)
box((.52, .15, .20), (0, -.075, .55), C('blue2'), .06, seg=4, taper=.8)
box((.37, .13, .25), (0, -.17, .19), C('blue3'), .05, seg=4, taper=.94)
box((.31, .03, .03), (0, -.236, .27), C('blue2'), .012)
for s in (-1, 1):
    box((.05, .025, .15), (s * .13, -.168, .43), C('yellow'), .01)
    box((.075, .035, .055), (s * .13, -.18, .39), C('steel'), .012)
    box((.10, .19, .24), (s * .28, 0, .17), C('blue2'), .04, seg=3)
tube([(-.09, .02, .60), (-.06, .02, .71), (.06, .02, .71), (.09, .02, .60)], .022, C('yellow'), 8)
D('backpack')

# Preço de venda: pilha de moedas
def coin(l, rot=(0, 0, 0), star_=False):
    i = mark()
    lathe([(.17, -.028), (.19, -.012), (.19, .012), (.17, .028)], C('gold'), 28)
    for s in (-1, 1): cyl(.145, .01, (0, 0, s * .026), C('gold2'), v=28)
    if star_:
        P = [((.095 if k % 2 == 0 else .042) * sin(k * PI / 5), (.095 if k % 2 == 0 else .042) * cos(k * PI / 5)) for k in range(10)]
        extr(P, .02, C('gold3'), l=(0, 0, .036), r=(-X, 0, 0))
    xf(i, l, rot)
random.seed(4)
for k in range(6): coin((-.13 + R(-.012, .012), .06 + R(-.012, .012), .03 + k * .058), star_=k == 5)
for k in range(3): coin((.24 + R(-.012, .012), .03 + R(-.01, .01), .03 + k * .058), star_=k == 2)
coin((.08, -.23, .175), (X - .22, 0, .12), True)
D('sell-price')

# Botas: um pé de galocha com asa
i0 = mark()
loft([(-.17, .085, .05, .30, 2.6), (-.12, .105, .045, .33, 2.6), (.0, .108, .045, .27, 2.6), (.12, .11, .045, .215, 2.5), (.22, .10, .045, .185, 2.4), (.285, .07, .05, .15, 2.2), (.31, .03, .065, .115, 2)], C('yellow'), 24)
lathe([(.105, .16), (.112, .30), (.122, .50), (.132, .56)], C('yellow'), 24, l=(-.075, 0, 0), cap=False)
torus(.132, .022, (-.075, 0, .56), C('red'), 28, 8); cyl(.122, .01, (-.075, 0, .545), C('dark'), v=24)
loft([(-.19, .085, 0, .055, 3), (-.13, .115, 0, .055, 3), (.02, .115, 0, .055, 3), (.14, .12, 0, .055, 3), (.25, .105, 0, .055, 3), (.32, .055, 0, .055, 2.4)], C('rubber'), 24)
for k, (L_, a) in enumerate(((.40, .85), (.33, .50), (.25, .12))):
    i = mark(); o = sph(1, (0, 0, 0), C('white'), 16, 10, sc=(L_ / 2, .026, .052)); o.location = (-L_ / 2, 0, 0); xf(i, (-.15, -.10 - k * .012, .34 - k * .07), (0, a, 0))
D('boots')

# Alcance: ímã puxando peças
pts = [(-.19, 0, .52), (-.19, 0, .30)] + [(-.19 * cos(a), 0, .26 - .19 * sin(a)) for a in [k * PI / 8 for k in range(1, 8)]] + [(.19, 0, .30), (.19, 0, .52)]
def bar(m, seq):
    vs = []; fs = []; w, t = .068, .065; n = len(seq)
    for j, p in enumerate(seq):
        a = Vector(seq[max(j - 1, 0)]); b = Vector(seq[min(j + 1, n - 1)]); d = (b - a).normalized(); nn = Vector((d.z, 0, -d.x)); p = Vector(p)
        vs += [p + nn * w + Vector((0, -t, 0)), p + nn * w + Vector((0, t, 0)), p - nn * w + Vector((0, t, 0)), p - nn * w + Vector((0, -t, 0))]
    for j in range(n - 1):
        for k in range(4): q = (k + 1) % 4; fs.append((j * 4 + k, j * 4 + q, j * 4 + 4 + q, j * 4 + 4 + k))
    fs += [(0, 1, 2, 3), tuple((n - 1) * 4 + k for k in range(4))]
    return mesh(vs, fs, m, bev=.014)
bar(C('red'), pts)
for s in (-1, 1): box((.142, .136, .12), (s * .19, 0, .575), C('white'), .014)
for s in (-1, 1):
    for k in (-1, 0, 1): rod((s * .19 + k * .062, 0, .69 - abs(k) * .01), (s * .19 + k * .10, 0, .79 - abs(k) * .025), .013, C('yellow'), 8)
D('reach')
