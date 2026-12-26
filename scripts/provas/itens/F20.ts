import type { Palco } from '../../comum/palco.ts';

// Onde estão as chamadas de desenho: conta por grupo de primeiro nível da cena.
const contar = `(() => {
  const scene = window.__palco.desenho.scene;
  const rows = new Map();
  const top = scene.children.flatMap((c) => (c.children.length > 5 ? c.children : [c]));
  for (const child of top) {
    let calls = 0, tris = 0, first = '';
    const walk = (o) => {
      if (!o.visible) return;
      if (o.isMesh && o.geometry && (o.count ?? 1) > 0) {
        const g = o.geometry;
        const n = (g.indice ? g.indice.count : g.attributes.position.count) / 3;
        const passes = o.castShadow ? 2 : 1;
        calls += passes; tris += n * (o.count ?? 1) * passes;
        first ||= o.name || o.parent?.name || '';
      }
      for (const c of o.children) walk(c);
    };
    walk(child);
    if (!calls) continue;
    let node = child; while (node.children.length && !node.name) node = node.children[0];
    const key = child.name || first || node.name || node.parent?.name || child.type;
    const row = rows.get(key) ?? [0, 0, 0];
    rows.set(key, [row[0] + calls, row[1] + tris, row[2] + 1]);
  }
  return [...rows].sort((a, b) => b[1][0] - a[1][0]).slice(0, 40)
    .map(([k, v]) => k + ': ' + v[0] + ' chamadas, ' + Math.round(v[1] / 1000) + ' mil, ' + v[2] + 'x').join('\\n');
})()`;

export default async function prova(p: Palco): Promise<void> {
  await p.montar({});
  await p.segundos(1);
  console.log(await p.rodar(contar));
}
