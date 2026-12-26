"""Monta uma praça a partir de um mapa de letras e grava em JSON, em coordenadas do jogo (Y para cima, frente +Z).

Uso: python art/geradores/mapas/layout.py            (não precisa do Blender)
Grava plaza-base em src/configuracao/regioes/mapas/ (é o mapa do jogo) e plaza-large em art/layouts/ (só a prova de que dá para crescer).
Cada letra é uma casa de 4 x 4 m. As bordas, guias e postes de canto são colocados sozinhos pela diferença de altura.
"""
import json, math, os, random

HERE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))  # art/
GAME_OUT = os.environ.get('LAYOUT_OUT') or os.path.join(HERE, '..', 'src', 'configuracao', 'regioes', 'mapas')
PROOF_OUT = os.environ.get('LAYOUT_PROOF_OUT') or os.path.join(HERE, 'layouts')
G, STEP, ROAD_Y = 4, .6, .45
FLOOR = {'.': ['floor-plain', 'floor-plain-b'], 'o': ['floor-large'], 'b': ['floor-brick'], 'w': ['floor-wave'], 'g': ['floor-grass'],
         't': ['floor-dirt'], 'd': ['floor-deck'], 's': ['floor-star'], 'D': ['floor-drain']}
WALK = {'#': 'sidewalk-plain', 'T': 'sidewalk-tree'}
DIRS = {'n': (0, -1, math.pi), 'e': (1, 0, math.pi / 2), 's': (0, 1, 0), 'w': (-1, 0, -math.pi / 2)}


class Plaza:
    def __init__(self, name, rows, seed=1):
        self.name, self.rows = name, rows
        self.w, self.h = max(map(len, rows)), len(rows)
        self.items, self.example = [], []
        self.rnd = random.Random(seed)

    def at(self, i, j): return self.rows[j][i] if 0 <= j < self.h and 0 <= i < len(self.rows[j]) else ' '

    def level(self, i, j):
        c = self.at(i, j)
        return None if c == ' ' else STEP if c in WALK else ROAD_Y if c in 'Rr' else 0

    def pos(self, i, j): return (i - (self.w - 1) / 2) * G, (j - (self.h - 1) / 2) * G

    def add(self, model, x, y, z, rot=0, to=None):
        (self.items if to is None else to).append({'model': model, 'position': [round(x, 3), round(y, 3), round(z, 3)], 'rotationY': round(rot, 4)})

    def build(self, special=()):
        """special: {(coluna, linha, lado): 'edge-stairs'}, contado na casa baixa."""
        special = dict(special)
        corners = {}
        for j in range(self.h):
            for i in range(self.w):
                c = self.at(i, j)
                x, z = self.pos(i, j)
                if c in FLOOR:
                    kind = self.rnd.choice(FLOOR[c])
                    self.add('kit/' + kind, x, 0, z, 0 if c in 'wdsD' else self.rnd.randrange(4) * math.pi / 2)
                    if c == 'D': self.add('drains/drain-small', x, 0, z)
                elif c == 'C':
                    self.add('kit/floor-center', x, 0, z); self.add('clog/pipe', x, 0, z); self.add('clog/drain', x, 0, z)
                elif c in WALK:
                    self.add('kit/' + WALK[c], x, STEP, z)
                    if c == 'T': self.add('scenery/tree', x, STEP + .08, z, self.rnd.random() * 6)
                elif c == 'R':
                    self.add('kit/road-' + ('crosswalk' if special.get((i, j, 'road')) else 'straight'), x + G / 2, ROAD_Y, z + G / 2)
                here = self.level(i, j)
                if here is None: continue
                for d, (dx, dz, rot) in DIRS.items():
                    other = self.level(i + dx, j + dz)
                    if other is None or other <= here: continue
                    # a peça fica na linha da grade, com a frente (+Z) virada para a casa baixa
                    kind = 'edge-wall' if here == 0 else 'curb-straight'
                    kind = special.get((i, j, d), kind)
                    self.add('kit/' + kind, x + dx * G / 2, 0 if here == 0 else STEP, z + dz * G / 2, rot + (0 if d in 'ew' and False else math.pi if d in 'ns' else math.pi))
                    for side in (-1, 1):
                        p = (round(x + dx * G / 2 + side * dz * G / 2, 2), round(z + dz * G / 2 + side * dx * G / 2, 2))
                        corners.setdefault((p, here), []).append(d)
        for ((x, z), here), ds in corners.items():
            if len(set(ds)) > 1: self.add('kit/' + ('edge-post' if here == 0 else 'curb-corner'), x, 0 if here == 0 else STEP, z)

    def building(self, x, z, rot, color, floors, shop, tank=False):
        self.add('kit/building-' + shop, x, STEP, z, rot); y = STEP + 3.5
        for f in range(floors):
            self.add(f'kit/building-{color}-' + self.rnd.choice(['windows', 'balcony', 'windows']), x, y, z, rot); y += 3
        self.add('kit/building-roof' + ('-tank' if tank else ''), x, y, z, rot)

    def street(self, x0, z0, dx, dz, rot, n):
        """n módulos em linha, em prédios de 2 a 3 módulos"""
        k, c = 0, self.rnd.randrange(3)
        while k < n:
            size = min(self.rnd.choice([2, 3, 2]), n - k); color = 'abc'[c % 3]; c += 1; floors = self.rnd.choice([2, 3, 3])
            for q in range(size):
                self.building(x0 + dx * G * (k + q), z0 + dz * G * (k + q), rot, color, floors, self.rnd.choice(['shop-red', 'shop-blue', 'shop-green']) if q != size // 2 or size == 2 else 'door', q == 0)
            k += size

    def litter(self, n, keep_out, piles=8, big=6):
        low = [(i, j) for j in range(self.h) for i in range(self.w) if self.level(i, j) == 0 and self.at(i, j) != 'c' and self.at(i, j) != 'C']
        ok = lambda x, z, r: all((x - a) ** 2 + (z - b) ** 2 > (r + q) ** 2 for a, b, q in keep_out)
        def spot(r):
            for _ in range(200):
                i, j = self.rnd.choice(low); x, z = self.pos(i, j); x += self.rnd.uniform(-1.8, 1.8); z += self.rnd.uniform(-1.8, 1.8)
                if ok(x, z, r): return x, z
            return x, z
        def put(names, count, r, y=0, block=True):
            for _ in range(count):
                x, z = spot(r); self.add(self.rnd.choice(names), x, y, z, self.rnd.uniform(0, 6.28), self.example)
                if block: keep_out.append((x, z, r))
        put(['big/' + b for b in ('fridge', 'sofa', 'stove', 'mattress', 'washing-machine', 'old-tv', 'shopping-cart', 'bathtub', 'wardrobe', 'toilet', 'tractor-tire')], big, .9)
        put(['piles/leaves-large', 'piles/leaves-medium', 'piles/leaves-small', 'piles/bags', 'piles/mixed', 'piles/bottles', 'piles/wood', 'piles/rubble'], piles, 1.0)
        put(['dirt/mud-splat-a', 'dirt/mud-splat-b', 'dirt/mud-splat-c', 'dirt/moss-patch', 'dirt/oil-stain'], piles * 2, .5, .002, False)
        put(['trash/' + b for b in ('leaf-wide', 'leaf-thin', 'leaf-wide', 'twig-leaves', 'bag-black', 'bag-white', 'bag-torn', 'bottle-crushed', 'jug', 'pizza-box', 'paper-cup', 'newspaper', 'banana-peel', 'cardboard-box', 'snack-bag', 'fish-bone', 'milk-carton', 'old-shoe', 'tin-can', 'apple-core', 'egg-carton', 'tire-car')], n, .2, .01, False)

    def save(self, out, with_example=False):
        """O lixo de exemplo só vai para a prova de expansão: no jogo, quem espalha o lixo são as regras."""
        os.makedirs(out, exist_ok=True)
        data = {'version': 1, 'gridMeters': G, 'waterMeters': .45, 'map': self.rows, 'items': self.items}
        if with_example: data['exampleTrash'] = self.example
        with open(os.path.join(out, self.name + '.json'), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        print(self.name, len(self.items), 'peças,', len(self.example), 'lixos de exemplo')


def furnish(p, things):
    out = []
    for model, i, j, dx, dz, rot, r in things:
        x, z = p.pos(i, j); y = p.level(int(round(i)), int(round(j))) or 0
        p.add(model, x + dx, y, z + dz, rot); out.append((x + dx, z + dz, r))
    return out


H = math.pi / 2
# A área baixa tem 9 x 9 casas (36 m): 3 x 3 áreas de 12 m. As 8 em volta têm um ralo no meio (D);
# a do meio é o bueiro grande (C), que só abre no fim.
BASE = ['#############',
        '####T###T####',
        '##bbb...www##',
        '#TbDb.D.wDwT#',
        '##bbb...www##',
        '##...ccc...##',
        '##.D.cCc.D.##',
        '##...ccc...##',
        '##www...bbb##',
        '#TwDw.D.bDbT#',
        '##www...bbb##',
        '####T###T####',
        '#############',
        'RrRrRrRrRrRr ',
        'rrrrrrrrrrrr ']
THINGS = [('scenery/newsstand', 4.5, 2, 0, -.4, 0, 1.6), ('scenery/car', 10, 4, 0, -.4, .5, 1.9), ('scenery/bench', 2, 6, -.9, 0, H, 1), ('scenery/bench', 10, 6, .9, 0, -H, 1), ('scenery/planter', 2, 9, .4, .3, 0, 1.4), ('scenery/bicycle', 10, 10, .8, .6, .4, 1),
          ('scenery/lamp-post', 5, 3, -1.9, 1.9, 0, .4), ('scenery/lamp-post', 7, 3, 1.9, 1.9, 0, .4), ('scenery/lamp-post', 5, 9, -1.9, -1.9, 0, .4), ('scenery/lamp-post', 7, 9, 1.9, -1.9, 0, .4),
          ('stations/dumpster', 6, 11, 0, -.4, math.pi, 1), ('stations/dumpster', 5, 1, 0, .4, 0, 1), ('stations/shop', 3.5, 11, 0, 0, math.pi, 1), ('stations/shelf', 8.5, 11, 0, 0, math.pi, 1),
          ('props/phone-booth', 1, 2, 0, 0, H, 1), ('props/recycling-bins', 6, 1, 0, -.6, 0, 1), ('props/mailbox', 1, 8, 0, 0, H, 1), ('props/bus-stop', 11, 12, 0, .2, 0, 1), ('props/hydrant', 2, 12, 0, 1, 0, 1), ('props/popcorn-cart', 11, 5, 0, 0, -H, 1), ('scenery/vacuum-truck', 3, 14, 0, 0, -H, 1), ('props/cafe-table', 2.6, 1, 0, .4, 0, 1), ('props/cafe-table', 9.4, 1, 0, .4, 0, 1), ('props/planter-square', 1, 5, .6, 0, 0, 1), ('props/street-sign', 0, 12, 0, 1, 0, 1),
          # tópico 67: palmeiras nos cantos, árvores grandes, canteiros e bicicletário nas calçadas
          ('props/palm', .6, .6, 0, 0, 0, .3), ('props/palm', 11.4, .6, 0, 0, 1.2, .3), ('props/palm', .6, 12.4, 0, 0, 2.4, .3),
          ('props/tree-large', 11.3, 7.4, 0, 0, 0, .4), ('props/tree-large', 1.2, 10.4, 0, 0, 2, .4),
          ('props/flower-bed', 4.6, .7, 0, 0, 0, 1), ('props/flower-bed', 7.4, .7, 0, 0, 0, 1), ('props/bike-rack', 11.4, 9.4, 0, 0, H, 1)]
STAIRS = {(4, 2, 'n'): 'edge-stairs', (8, 2, 'n'): 'edge-ramp', (6, 10, 's'): 'edge-stairs', (4, 10, 's'): 'edge-pipe', (9, 10, 's'): 'edge-ramp', (2, 4, 'w'): 'edge-stairs', (10, 8, 'e'): 'edge-stairs', (2, 8, 'w'): 'edge-pipe', (10, 4, 'e'): 'edge-pipe', (6, 13, 'road'): 1, (5, 12, 's'): 'curb-ramp'}

if __name__ == '__main__':
    p = Plaza('plaza-base', BASE, 4); p.build(STAIRS); block = furnish(p, THINGS)
    z = p.pos(0, 0)[1] - G / 2; x = p.pos(0, 0)[0]
    # Os prédios também fecham a rua: as laterais descem até o fim dela (15 módulos) e há uma fileira do outro lado.
    p.street(x, z, 1, 0, 0, p.w); p.street(x - G / 2, p.pos(0, 0)[1], 0, 1, H, 15); p.street(x + G * p.w - G / 2, p.pos(0, 0)[1], 0, 1, -H, 15)
    p.street(x, p.pos(0, p.h - 1)[1] + G / 2, 1, 0, math.pi, p.w)
    p.save(GAME_OUT)

    # a mesma praça, aumentada para a direita só mudando o mapa
    EXTRA = ['###########', '##T###T####', '..........#', 'ggggg.sbb.#', 'ggggg.bbb.T', 'ggggg.bbb.#', 'ggggg.....#', 'ddddd.ooo.#', 'ddddd.oDo.T', 'ddddd.ooo.#', '..........#', '##T###T####', '###########', 'RrRrRrRrRrR', 'rrrrrrrrrrr']
    big = [(r[:12] if n in range(2, 11) else r[:12]) for n, r in enumerate(BASE)]
    rows = []
    for n, (a, b) in enumerate(zip(big, EXTRA)):
        rows.append((a[:11] + '.' + b) if 2 <= n <= 10 else (a[:12] + b))
    rows[13] = 'Rr' * 12; rows[14] = 'rr' * 12; rows = [r + '#' * (24 - len(r)) if n < 13 else r for n, r in enumerate(rows)]
    q = Plaza('plaza-large', rows, 4); st = {k: v for k, v in STAIRS.items() if k[2] != 'e'}; st.update({(14, 2, 'n'): 'edge-stairs', (19, 2, 'n'): 'edge-ramp', (15, 10, 's'): 'edge-stairs', (20, 10, 's'): 'edge-pipe'})
    q.build(st)
    keep = [t for t in THINGS if t[1] != 11]
    more = [('props/gazebo', 14, 4.5, 0, 0, 0, 3.4), ('props/fountain', 20, 8, 0, 0, 0, 2.4), ('props/monument', 18, 4, 0, 0, 0, 1), ('props/tree-large', 12, 3, 0, .6, 0, 1), ('props/tree-large', 16, 3, 0, .4, 2, 1), ('props/tree-large', 12, 6, 0, 0, 4, 1), ('props/palm', 17, 7, 0, 0, 0, .6), ('props/palm', 17, 9, 0, 0, 2, .6),
            ('props/swing', 13, 8, -.6, -.3, 0, 1.8), ('props/slide', 15, 8, .4, -.2, 0, 1.6), ('props/seesaw', 13, 9, .4, .6, .2, 1.6), ('props/chess-table', 19, 4, .8, 1, 0, 1.2), ('props/picnic-table', 16, 6, 0, .2, .3, 1.2), ('props/flower-bed', 14, 1, 0, 0, 0, 1), ('props/flower-bed', 19, 11, 0, 0, 0, 1), ('props/lamp-globe', 17, 5, 0, 0, 0, .4), ('props/lamp-globe', 11, 7, 0, 0, 0, .4), ('props/bush', 12, 5, .8, 1, 0, .5), ('props/bush', 16, 5, 1, -1, 0, .5), ('props/bus-stop', 20, 12, 0, .2, 0, 1), ('props/bike-rack', 16, 1, 0, 0, 0, 1), ('props/recycling-bins', 22, 5, .8, 0, -H, 1), ('props/popcorn-cart', 12, 11, 0, 0, math.pi, 1)]
    block = furnish(q, keep + more); x = q.pos(0, 0)[0]; z = q.pos(0, 0)[1] - G / 2
    for k in range(5):  # canteiro do coreto e cerca do parquinho
        gx, gz = q.pos(12 + k, 6); q.add('kit/fence-rail', gx, 0, gz + 2)
    for k in range(6): gx, gz = q.pos(12, 6); q.add('kit/fence-post', gx - 2 + 4 * k, 0, gz + 2)
    q.street(x, z, 1, 0, 0, q.w); q.street(x - G / 2, q.pos(0, 0)[1], 0, 1, H, 13); q.street(x + G * q.w - G / 2, q.pos(0, 0)[1], 0, 1, -H, 13)
    cx, cz = q.pos(6, 6); q.litter(480, block + [(cx, cz, 6.2)], 14, 10); q.save(PROOF_OUT, True)
