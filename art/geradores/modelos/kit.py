"""Peças de encaixe da praça. Grade de 4 m, frente da peça para -Y (no jogo, +Z).

Piso: origem no centro da casa, topo em z=0. Borda, cerca, guia e prédio: origem no meio da linha da grade.
Desnível padrão: 0,6 m. Regras de encaixe em docs/referencia/kit-modular.md.
"""
from lib import *
random.seed(11)
STEP = .6


def slab(x, y, w, d, m, top=0, h=.03, gap=.012):
    "placa sem fundo, com folga para formar o rejunte"
    a, b = w / 2 - gap, d / 2 - gap
    vs = [(x + i * a, y + j * b, z) for z in (top - h, top) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    mesh(vs, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, fix=False)


def base(w=4, d=4, m='paving3', top=-.012, h=.2, x=0, y=0):
    box((w, d, h), (x, y, top - h / 2), C(m))


def tile(name, slots=()):
    done('kit/' + name, 900, ground=False, slots=slots)


# ---------- pisos ----------
def plain(mix, border=(), n=4):
    s = 4 / n
    for i in range(n):
        for j in range(n):
            x, y = -2 + s * (i + .5), -2 + s * (j + .5)
            edge = ('s' in border and j == 0) or ('w' in border and i == 0)
            slab(x, y, s, s, C('paving3') if edge else C(random.choice(mix)))


base(); plain(['paving', 'paving', 'concrete3']); tile('floor-plain')
base(); plain(['paving', 'concrete3', 'concrete3']); tile('floor-plain-b')
base(); plain(['concrete3', 'concrete'], n=2); tile('floor-large')
base(m='asphalt'); plain(['paving', 'concrete3'], 's'); tile('floor-border')
base(m='asphalt'); plain(['paving', 'concrete3'], 'sw'); tile('floor-border-corner')
base(m='rust2')
for j in range(8):
    for i in range(5 if j % 2 else 4):
        x0, x1 = (max(-2, -2.5 + i), min(2, -1.5 + i)) if j % 2 else (-2 + i, -1 + i)
        slab((x0 + x1) / 2, -1.75 + j * .5, x1 - x0, .5, C(random.choice(['paving2', 'paving2', 'wall_a'])), gap=.014)
tile('floor-brick')
# calçada portuguesa de ondas: emenda dos dois lados
base(m='white', top=0)
for y0 in (-1.5, -.5, .5, 1.5):
    N = 20
    up = [(-2 + 4 * k / N, y0 + .16 + .2 * sin(TAU * k / N), .004) for k in range(N + 1)]
    lo = [(x, y - .4, z) for x, y, z in up]
    mesh(up + lo, [(k + N + 1, k + N + 2, k + 1, k) for k in range(N)], C('graphite'), fix=False)
tile('floor-wave')
base(m='green', top=0)
for k in range(9):
    x, y, a = R(-1.8, 1.8), R(-1.8, 1.8), R(0, PI)
    for q in (-.5, 0, .5):
        extr([(-.03, 0), (.03, 0), (.05 * q, R(.1, .18))], .008, C(random.choice(['green2', 'olive'])), (x + q * .09, y, 0), (q * .5, 0, a + q))
tile('floor-grass')
base(m='soil', top=0)
for k in range(8): blob(R(.05, .13), (R(-1.7, 1.7), R(-1.7, 1.7), .0), C(random.choice(['mud', 'mud3', 'stone'])), (1.3, 1, .5), .15, 1)
tile('floor-dirt')
base(m='wood2', h=.1, top=-.03)
for k in range(10): slab(0, -1.8 + k * .4, 4, .4, C(random.choice(['wood', 'wood3', 'wood'])), h=.05, gap=.012)
tile('floor-deck')
base(); plain(['concrete3'], n=2)
for k in range(2): cyl(1.75 - k * .6, .012, (0, 0, .004 + k * .004), C(['paving2', 'cream'][k]), v=28)
extr([((1.0 if k % 2 == 0 else .42) * sin(TAU * k / 16), (1.0 if k % 2 == 0 else .42) * cos(TAU * k / 16)) for k in range(16)], .008, C('blue2'), (0, 0, .016), (X, 0, 0))
tile('floor-star')
# piso com furo de 1 m para o ralo pequeno
for (w, d, x, y) in ((4, 1.5, 0, -1.25), (4, 1.5, 0, 1.25), (1.5, 1, -1.25, 0), (1.5, 1, 1.25, 0)): base(w, d, x=x, y=y)
for x in (-1.5, -.5, .5, 1.5):
    for y in (-1.25, 1.25): slab(x, y, 1, 1.5, C(random.choice(['paving', 'concrete3'])))
for x in (-1.25, 1.25): slab(x, 0, 1.5, 1, C('concrete3'))
tile('floor-drain', [('slot-drain', (0, 0, 0))])


# centro de 12 x 12 m, com furo para o bueiro grande
def ring(r0, r1, n, m, top=0, gap=.012, square=None):
    for k in range(n):
        ms = m if isinstance(m, str) else m[k % len(m)]
        P = []
        for (r, s) in ((r0, 0), (r0, 1), (r1, 1), (r1, 0)):
            a = TAU * (k + s) / n + (gap / max(r, .1)) * (1 if s == 0 else -1)
            q = r
            if square and r == r1: q = square / max(abs(cos(a)), abs(sin(a)))
            else: q = r + (gap if r == r0 else -gap)
            P.append((q * cos(a), q * sin(a)))
        vs = [(x, y, top - .03) for x, y in P] + [(x, y, top) for x, y in P]
        mesh(vs, [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], C(ms), fix=False)


NB = 48
vs = []
for z in (-.012, -.2):
    for r in (2.4, 6):
        for k in range(NB):
            a = TAU * k / NB
            q = r if r < 3 else r / max(abs(cos(a)), abs(sin(a)))
            vs.append((q * cos(a), q * sin(a), z))
fs = []
for k in range(NB):
    q = (k + 1) % NB
    fs += [(k, NB + k, NB + q, q), (k, q, 2 * NB + q, 2 * NB + k), (NB + k, 3 * NB + k, 3 * NB + q, NB + q)]
mesh(vs, fs, C('paving3'), fix=False)
ring(2.42, 3.2, 24, 'concrete'); ring(3.2, 4.1, 24, ['paving2', 'cream']); ring(4.1, 5, 24, ['paving', 'concrete3']); ring(5, 6, 48, ['paving', 'concrete3', 'paving'], square=6)
tile('floor-center', [('slot-drain', (0, 0, 0))])

# ---------- desnível de 0,6 m: parte alta em +Y, parte baixa em -Y ----------
def wall_body(x0=-2, x1=2):
    w, c = x1 - x0, (x0 + x1) / 2
    box((w, .35, STEP + .2), (c, .175, STEP / 2 - .1), C('concrete'))
    box((w, .46, .1), (c, .18, STEP - .025), C('concrete3'))
    box((w, .03, .07), (c, -.012, .035), C('concrete2'))


wall_body()
for x in (-1, 0, 1): box((.03, .02, .42), (x, -.004, .3), C('concrete2'))
tile('edge-wall')
wall_body()
box((3.7, .36, .4), (0, -.17, .2), C('concrete')); box((3.7, .36, .2), (0, -.51, .1), C('concrete'))
box((3.74, .38, .04), (0, -.175, .4), C('concrete3')); box((3.74, .38, .04), (0, -.525, .2), C('concrete3'))
for s in (-1, 1): extr([(-.75, 0), (.02, 0), (.02, .62), (-.12, .62), (-.75, .22)], .16, C('concrete2'), (s * 1.92, 0, 0), (0, 0, X))
tile('edge-stairs')
wall_body()
extr([(-3.2, 0), (0, 0), (0, STEP + .02), (-.1, STEP + .02)], 3.4, C('concrete3'), (0, 0, 0), (0, 0, X))
for s in (-1, 1):
    extr([(-3.2, 0), (0, 0), (0, STEP + .14), (-.1, STEP + .14), (-3.2, .12)], .16, C('concrete2'), (s * 1.78, 0, 0), (0, 0, X))
for k in range(5): box((3.2, .05, .012), (0, -2.7 + k * .55, .108 + k * .11), C("yellow"), 0, (.197, 0, 0))
tile('edge-ramp')
wall_body()
lathe([(.2, 0), (.28, 0), (.28, .1), (.2, .1)], C('iron'), v=16, l=(0, -.1, .27), rot=(-X, 0, 0), cap=False); cyl(.21, .02, (0, -.012, .27), C('dark'), v=16, r=(X, 0, 0))
for x in (-.1, 0, .1): box((.025, .03, .38), (x, -.08, .27), C('steel2'))
extr([(-.12, 0), (.12, 0), (.16, .12), (-.1, .14)], .012, C('olive'), (0, -.012, 0))
tile('edge-pipe')
box((.56, .56, .95), (0, .17, .275), C('concrete'), .02); box((.66, .66, .09), (0, .17, .79), C('concrete3'), .02); box((.6, .6, .07), (0, .17, .035), C('concrete2'))
tile('edge-post')

# ---------- calçada, guia e rua ----------
base(m='concrete2')
for i in range(2):
    for j in range(2): slab(-1 + 2 * i, -1 + 2 * j, 2, 2, C(['concrete3', 'concrete'][(i + j) % 2]))
tile('sidewalk-plain')
base(m='concrete2')
for i in range(2):
    for j in range(2): slab(-1 + 2 * i, -1 + 2 * j, 2, 2, C('concrete3'))
for (x, y, w, d) in ((0, -.75, 1.7, .2), (0, .75, 1.7, .2), (-.75, 0, .2, 1.3), (.75, 0, .2, 1.3)): box((w, d, .16), (x, y, .06), C('paving3'), .015)
box((1.3, 1.3, .1), (0, 0, .03), C('soil'))
tile('sidewalk-tree', [('slot-tree', (0, 0, .08))])
box((4, .25, .35), (0, .125, -.17), C('concrete'), .02); tile('curb-straight')
extr([(-2, -.35), (2, -.35), (2, .005), (1.4, .005), (1.0, -.13), (-1.0, -.13), (-1.4, .005), (-2, .005)], .25, C('concrete'), (0, .125, 0))
box((1.9, .26, .012), (0, .125, -.126), C('yellow')); tile('curb-ramp')
cyl(.27, .37, (0, .125, -.175), C('concrete'), v=12, bev=.015); tile('curb-corner')


def line(x, y, w, d, m='white', a=0): box((w, d, .008), (x, y, .003), C(m), 0, (0, 0, a))


def road(): box((8, 8, .2), (0, 0, -.1), C('asphalt'))


road()
for k in range(4): line(-3 + 2 * k, 0, 1.1, .14, 'yellow')
for s in (-1, 1): line(0, s * 3.6, 8, .1)
tile('road-straight')
road()
for k in range(7): line(0, -3 + k, 2.6, .5)
for s in (-1, 1): line(s * 2.2, s * -1.75, .3, 3.3); line(s * 3.4, 0, 1.1, .14, 'yellow')
tile('road-crosswalk')
road()
for (r, w, n, m) in ((4, .14, 6, 'yellow'), (.4, .1, 0, 'white'), (7.6, .1, 0, 'white')):
    M = 12
    for k in range(M):
        if n and k % 2: continue
        a0, a1 = X * k / M, X * (k + 1) / M
        mesh([(-4 + (r + s * w / 2) * cos(a), -4 + (r + s * w / 2) * sin(a), .006) for a in (a0, a1) for s in (-1, 1)], [(0, 1, 3, 2)], C(m), fix=False)
tile('road-corner')
road(); line(0, 3.6, 8, .1)
for x in (-3, 3): line(x, 0, 1.1, .14, 'yellow')
line(0, -3, .14, 1.1, 'yellow')
for s in (-1, 1): line(s * 1.8, -2.4, 3.2, .3) if s > 0 else None
tile('road-tee')
road()
for x in (-3.4, 3.4): line(x, 0, 1, .14, 'yellow'); line(0, x, .14, 1, 'yellow')
tile('road-cross')
road()
for k in range(3): line(-3 + 2 * k, 0, 1.1, .14, 'yellow')
for s in (-1, 1): line(0, s * 3.6, 8, .1)
box((.25, 8, .3), (3.87, 0, .02), C('concrete'), .02); tile('road-end')

# ---------- cercas: um poste em cada ponto da grade, um vão entre dois postes ----------
def post(h, m, cap): box((.1, .1, h), (0, 0, h / 2), C(m), .012); box((.16, .16, .05), (0, 0, .025), C(m)); sph(.075, (0, 0, h + .05), C(cap), 10, 6)


post(1.1, 'green3', 'gold'); tile('fence-post')
for z in (.16, .95): box((3.94, .05, .06), (0, 0, z), C('green3'))
for k in range(15): box((.03, .03, .76), (-1.75 + k * .25, 0, .56), C('green3'))
tile('fence-rail')
for s in (-1, 1): box((.09, .09, 1.15), (s * 1.0, 0, .575), C('green3'), .01); sph(.07, (s * 1.0, 0, 1.2), C('gold'), 10, 6)
for s in (-1, 1):
    for z in (.16, .95): box((.92, .05, .06), (s * 1.5, 0, z), C('green3'))
    for k in range(3): box((.03, .03, .76), (s * (1.25 + k * .25), 0, .56), C('green3'))
tile('fence-gate')
cyl(.07, 1.05, (0, 0, .525), C('wood2'), v=8); cyl(.085, .1, (0, 0, 1.06), C('gold2'), r2=.04, v=8); tile('rope-post')
for z in (.85, .5): tube([(-1.98, 0, z), (-1, 0, z - .13), (0, 0, z - .18), (1, 0, z - .13), (1.98, 0, z)], .022, C('rope'), v=6, res=3)
tile('rope-rail')
box((3.98, .3, .8), (0, 0, .4), C('paving2')); box((4, .42, .1), (0, 0, .85), C('concrete3'), .015); box((3.98, .36, .1), (0, 0, .05), C('concrete2'))
for z in (.27, .44, .61): box((3.985, .305, .012), (0, 0, z), C('rust2'))
tile('wall-low')
box((.5, .5, .95), (0, 0, .475), C('paving2')); box((.62, .62, .1), (0, 0, 1.0), C('concrete3'), .015); box((.56, .56, .1), (0, 0, .05), C('concrete2')); tile('wall-low-post')


def leafy(w, d, h):
    box((w, d, h), (0, 0, h / 2), C('green3'), .05, seg=1)
    for k in range(int((w + d) * 16)):
        f = random.choice('tab') if w > 1 else random.choice('tabxy')
        x, y = R(-w / 2 + .1, w / 2 - .1), R(-d / 2 + .05, d / 2 - .05)
        z = R(.1, h - .08)
        l, r = {'t': ((x, y, h + .01), (0, 0, R(0, 3))), 'a': ((x, -d / 2 - .01, z), (X, 0, R(-.3, .3))), 'b': ((x, d / 2 + .01, z), (-X, 0, R(-.3, .3))), 'x': ((-w / 2 - .01, y, z), (0, -X, 0)), 'y': ((w / 2 + .01, y, z), (0, X, 0))}[f]
        i = mark(); mesh([(-.09, 0, 0), (0, -.045, .03), (.09, 0, 0), (0, .045, .03)], [(0, 1, 2), (0, 2, 3)], C(random.choice(['green', 'green2', 'green'])), fix=False); xf(i, l, r, R(.9, 1.5))


leafy(3.98, .7, .95); tile('hedge'); leafy(.8, .8, 1.02); tile('hedge-post')
cyl(.1, .75, (0, 0, .375), C('graphite'), v=10, r2=.085); sph(.095, (0, 0, .76), C('graphite'), 10, 6); torus(.095, .015, (0, 0, .58), C('yellow'), 12, 5); tile('bollard')


# ---------- prédios: módulos de 4 m; térreo 3,5 m, andares 3 m, fundo de 4 m ----------
def shell(h, m): box((4, 4, h), (0, 2, h / 2), C(m)); box((4.02, .1, .12), (0, -.01, .06), C('concrete3'))


def window(x, z, w=1.1, h=1.45):
    box((w + .16, .08, h + .16), (x, -.02, z), C('white')); box((w, .02, h), (x, -.062, z), C('window')); box((.05, .03, h), (x, -.07, z), C('white')); box((w, .03, .05), (x, -.07, z + .1), C('white')); box((w + .3, .2, .07), (x, -.08, z - h / 2 - .1), C('concrete3'))


for c in 'abc':
    w = 'wall_' + c
    shell(3, w); window(-1, 1.6); window(1, 1.6)
    if c == 'a':
        for x in (-1.85, -.15, .15, 1.85):
            box((.28, .05, 1.6), (x, -.03, 1.6), C('green3'))
            for k in range(5): box((.2, .02, .04), (x, -.06, 1.05 + k * .27), C('green'))
    tile(f'building-{c}-windows')
    shell(3, w); window(0, 1.35, 1.3, 2.1); box((2.4, .9, .12), (0, -.42, .16), C('concrete3'))
    for z in (.45, 1.05): box((2.36, .04, .05), (0, -.84, z), C('graphite')); [box((.04, .84, .05), (s * 1.16, -.42, z), C('graphite')) for s in (-1, 1)]
    for k in range(11): box((.025, .025, .85), (-1.16 + k * .232, -.84, .63), C('graphite'))
    for s in (-1, 1): [box((.025, .025, .85), (s * 1.16, -.2 - k * .3, .63), C('graphite')) for k in range(2)]
    if c != 'a': blob(.16, (.8, -.68, .34), C('green'), (1.6, .8, 1), .12, 1); blob(.13, (.5, -.68, .33), C('red'), (1, .8, .9), .12, 1)
    tile(f'building-{c}-balcony')
    shell(3, w)
    if c == 'b': box((.8, .34, .55), (.9, -.17, 1.5), C('white'), .02); cyl(.19, .02, (.82, -.345, 1.5), C('graphite'), v=14, r=(X, 0, 0))
    tile(f'building-{c}-blank')
for col, m2 in (('red', 'red'), ('blue', 'blue'), ('green', 'green3')):
    shell(3.5, 'cream'); box((3.6, .1, 2.5), (0, -.02, 1.35), C('graphite')); box((2.2, .03, 1.85), (-.6, -.075, 1.55), C('window')); box((.95, .03, 2.25), (1.15, -.075, 1.22), C('window')); box((.05, .05, .5), (.8, -.11, 1.2), C('gold'))
    box((2.25, .05, .5), (-.6, -.07, .36), C(m2)); box((3.7, .12, .48), (0, -.06, 3.12), C(m2), .02); box((2.6, .02, .16), (0, -.125, 3.12), C('white'))
    for k in range(9):
        x = -1.6 + k * .4; mm = C(m2) if k % 2 == 0 else C('white')
        mesh([(x - .2, -.08, 2.86), (x + .2, -.08, 2.86), (x + .2, -1.05, 2.48), (x - .2, -1.05, 2.48), (x + .17, -1.06, 2.3), (x, -1.06, 2.25), (x - .17, -1.06, 2.3)], [(0, 1, 2, 3), (3, 2, 4, 5, 6)], mm, .025)
    tile('building-shop-' + col)
shell(3.5, 'cream'); box((1.7, .12, 2.7), (0, -.03, 1.4), C('concrete3'), .02); box((1.3, .06, 2.35), (0, -.08, 1.2), C('wood2')); box((.03, .02, 2.35), (0, -.115, 1.2), C('dark'))
for s in (-1, 1):
    for z in (.65, 1.65): box((.42, .03, .75), (s * .33, -.115, z), C('wood'), .01)
    sph(.04, (s * .08, -.14, 1.15), C('gold'), 8, 5)
box((2, .7, .1), (0, -.3, 2.85), C('concrete3'), .02); box((1.8, .4, .12), (0, -.2, .06), C('concrete')); tile('building-door')
box((4, 4, .15), (0, 2, .075), C('paving3')); box((4.04, .22, .5), (0, .05, .25), C('concrete3'), .02); box((4.04, .22, .5), (0, 3.95, .25), C('concrete3')); tile('building-roof')
box((4, 4, .15), (0, 2, .075), C('paving3')); box((4.04, .22, .5), (0, .05, .25), C('concrete3'), .02); box((4.04, .22, .5), (0, 3.95, .25), C('concrete3'))
lathe([(.75, .55), (.85, .6), (.88, 1.5), (.92, 1.52), (.92, 1.6), (.5, 1.85), (.2, 1.92)], C('blue3'), v=16, l=(.6, 2.2, 0))
for k in range(4): a = X * k + .78; box((.1, .1, .45), (.6 + .6 * cos(a), 2.2 + .6 * sin(a), .36), C('concrete2'))
rod((-1.3, 1.4, .1), (-1.3, 1.4, 1.8), .02, C('iron'), 5); [rod((-1.65 + .08 * k, 1.4, 1.75 - k * .16), (-.95 - .08 * k, 1.4, 1.75 - k * .16), .012, C('iron'), 4) for k in range(3)]
tile('building-roof-tank')

if len(sys.argv) > 1: sheet([n for n in MODELS if n not in('kit/floor-center',)], 'kit.png', 9, rx=1800, smp=16, vs=1.0, fit=.74, elev=.8)
