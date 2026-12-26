"""Mapas das regiões do lote 10. Uso: LAYOUT_OUT=pasta python art/geradores/mapas/gari_regions_layout.py   (não precisa do Blender)"""
from layout import *

FEIRA = ['#############', '#bbb.ooo.bbb#', '#bDb.oDo.bDb#', '#bbb.ooo.bbb#', '#...........#', '#...........#', '#...........#', '#bbb.ooo.bbb#', '#bDb.oDo.bDb#', '#bbb.ooo.bbb#', '####T###T####', 'RrRrRrRrRrRr ', 'rrrrrrrrrrrr ']
PARQUE = ['#T####T####T#', '#ggg.ggg.ggg#', '#gDg.gDg.gDg#', '#ggg.ggg.ggg#', '#ttttssstttt#', 'Tttttssstttt#', '#ttttssstttt#', '#ggg.ddd.ggg#', '#gDg.dDd.gDg#', '#ggg.ddd.ggg#', '#T####T####T#']


def save(p, extra):
    p.save(); f = os.path.join(OUT, p.name + '.json'); d = json.load(open(f, encoding='utf-8')); d.pop('exampleTrash', None); d.update(extra); json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def area(p, rows): return [{'id': a, 'center': [round(v, 2) for v in p.pos(i, j)], 'sizeMeters': 12, 'material': m, 'second': s} for a, i, j, m, s in rows]


def slots(p, rows):
    n, out = {}, []
    for t, m, i, j, dx, dz, r in rows:
        n[t] = n.get(t, 0) + 1; x, z = p.pos(i, j)
        out.append({'id': f'{t}-{n[t]}', 'model': m, 'position': [round(x + dx, 2), p.level(int(round(i)), int(round(j))) or 0, round(z + dz, 2)], 'rotationY': round(r, 4)})
    return out


if __name__ == '__main__':
    p = Plaza('region-market', FEIRA, 11)
    p.build({(1, 5, 'w'): 'edge-ramp', (4, 1, 'n'): 'edge-stairs', (8, 1, 'n'): 'edge-stairs', (6, 9, 's'): 'edge-stairs', (11, 5, 'e'): 'edge-stairs', (3, 9, 's'): 'edge-pipe', (9, 9, 's'): 'edge-pipe', (4, 11, 'road'): 1})
    furnish(p, [('scenery/lamp-post', 4, 4, 0, -1.6, 0, .4), ('scenery/lamp-post', 8, 4, 0, -1.6, 0, .4), ('scenery/lamp-post', 4, 6, 0, 1.6, 0, .4), ('scenery/lamp-post', 8, 6, 0, 1.6, 0, .4), ('stations/dumpster', 0, 7, 0, 0, H, 1), ('stations/shop', 0, 3, 0, 0, H, 1), ('stations/dumpster', 12, 7, 0, 0, -H, 1), ('props/recycling-bins', 6, 0, 0, 0, 0, 1), ('props/hydrant', 2, 10, 0, 0, 0, 1), ('props/phone-booth', 12, 2, 0, 0, -H, 1), ('scenery/bench', 0, 9, 0, 0, H, 1), ('props/mailbox', 10, 10, 0, 0, math.pi, 1)])
    x, z = p.pos(0, 0); p.street(x, z - 2, 1, 0, 0, 13); p.street(x + 13 * 4 - 2, z, 0, 1, -H, 11); p.street(x - 2, z, 0, 1, H, 11)
    st = ['stall-fruit', 'stall-fish', 'stall-pastel']
    sl = slots(p, [('stall', 'props/' + st[k % 3], 2 + 2.67 * k, 4, 0, .9, 0) for k in range(4)] + [('stall', 'props/' + st[(k + 1) % 3], 2 + 2.67 * k, 6, 0, -.9, math.pi) for k in range(4)])
    save(p, {'gate': {'to': 'plaza', 'position': [round(x + .4, 2), STEP, round(p.pos(0, 5)[1], 2)], 'rotationY': round(H, 4)}, 'slots': sl,
             'areas': area(p, [('market-nw', 2, 2, 'bags', 'bottles'), ('market-n', 6, 2, 'wood', 'bags'), ('market-ne', 10, 2, 'mud', 'wood'), ('market-sw', 2, 8, 'bottles', 'wood'), ('market-s', 6, 8, 'wood', 'metal'), ('market-se', 10, 8, 'metal', 'concrete')])})

    q = Plaza('region-park', PARQUE, 12)
    q.build({(1, 5, 'w'): 'edge-ramp', (4, 1, 'n'): 'edge-stairs', (8, 1, 'n'): 'edge-stairs', (4, 9, 's'): 'edge-stairs', (8, 9, 's'): 'edge-stairs', (11, 5, 'e'): 'edge-stairs', (2, 1, 'n'): 'edge-pipe', (10, 9, 's'): 'edge-pipe'})
    furnish(q, [('props/gazebo', 6, 5, 0, 0, 0, 3.4), ('stations/dumpster', 0, 3, 0, 0, H, 1), ('stations/dumpster', 12, 7, 0, 0, -H, 1), ('stations/shop', 0, 7, 0, 0, H, 1), ('props/slide', 10, 5, .4, -1.2, 0, 1.6), ('props/seesaw', 9, 5, -.4, 2.2, .3, 1.6), ('props/picnic-table', 3, 4, 0, 1, .2, 1.3), ('props/picnic-table', 2, 6, 0, 0, 1.2, 1.3), ('props/chess-table', 4, 6, -.4, .4, 0, 1.2),
                ('props/lamp-globe', 4, 4, 1.4, -1.6, 0, .4), ('props/lamp-globe', 8, 4, -1.4, -1.6, 0, .4), ('props/lamp-globe', 4, 6, 1.4, 1.6, 0, .4), ('props/lamp-globe', 8, 6, -1.4, 1.6, 0, .4), ('props/bike-rack', 12, 9, 0, 0, -H, 1), ('scenery/bench', 5, 0, 0, 0, 0, 1), ('scenery/bench', 7, 0, 0, 0, 0, 1), ('props/recycling-bins', 8, 10, 0, 0, math.pi, 1)])
    x, z = q.pos(0, 0); n = 13
    q.street(x, z - 2, 1, 0, 0, n); q.street(x - 2, z, 0, 1, H, 11); q.street(x + n * 4 - 2, z, 0, 1, -H, 11); q.street(x, z + 11 * 4 - 2, 1, 0, math.pi, n)
    T = ['scenery/tree', 'props/tree-large', 'props/palm']; pl = []
    for k, (i, j) in enumerate([(1, 1), (3, 3), (5, 1), (7, 3), (9, 1), (11, 3), (1, 7), (3, 9), (9, 9), (11, 7)]): pl.append(('tree', T[k % 3], i, j, .4 if k % 2 else -.4, .3, k))
    for k, (i, j) in enumerate([(3, 1), (7, 1), (11, 1), (1, 9), (3, 7), (9, 7), (11, 9), (5, 3)]): pl.append(('flowers', 'props/flower-bed' if k % 2 else 'props/bush', i, j, 0, 0, H * (k % 2)))
    save(q, {'gate': {'to': 'plaza', 'position': [round(x + .4, 2), STEP, round(q.pos(0, 5)[1], 2)], 'rotationY': round(H, 4)}, 'slots': slots(q, pl + [('swing', 'props/swing', 10, 6, .2, 1.0, 0)]),
             'areas': area(q, [('park-nw', 2, 2, 'leaves', 'mud'), ('park-n', 6, 2, 'mud', 'leaves'), ('park-ne', 10, 2, 'wood', 'leaves'), ('park-sw', 2, 8, 'bottles', 'bags'), ('park-s', 6, 8, 'tires', 'wood'), ('park-se', 10, 8, 'leaves', 'metal')])})
