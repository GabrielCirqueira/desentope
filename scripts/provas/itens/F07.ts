import type { Palco } from '../../comum/palco.ts';

type Receita = Parameters<Palco['montar']>[0];

const NIVEIS = { size: 3, strength: 9, speed: 3, backpack: 4 };

/** Fica de frente para o primeiro monte da área. */
async function diante(p: Palco, area: number, receita: Receita, metros = 2.6) {
  await p.montar({ limpo: 0, niveis: NIVEIS, ...receita });
  const pile = await p.estado(
    `s.targets.find((t) => t.kind === 'pile' && t.area === ${area} && t.model !== 'mixed').index`,
  );
  await p.olharPara(pile, metros);
  await p.segundos(1.4);
}

export default async function prova(p: Palco): Promise<void> {
  await diante(p, 2, { ferramentas: { grabber: 1, hook: 1 }, mao: 'scrubber' });
  await p.foto('1-tem-mas-outra-na-mao');
  await diante(p, 5, { mao: 'scrubber' });
  await p.foto('2-nao-comprou');
  // Um monte com a frente livre, visto de um pouco além do alcance do pegador.
  await diante(p, 2, { ferramentas: { grabber: 1 }, mao: 'grabber' });
  const longe = await p.estado(`(() => {
    const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const heavy = s.targets.filter((t) => t.kind !== 'loose' && t.kind !== 'dirt');
    const piles = s.targets.filter((t) => t.kind === 'pile' && t.material === 'bottles' && t.model !== 'mixed');
    const free = (p) => Math.min(...heavy.filter((t) => t !== p).map((t) => far(t, p)));
    return piles.sort((a, b) => free(b) - free(a))[0].index;
  })()`);
  await p.olharPara(longe, 5.5);
  await p.segundos(0.5);
  console.log('longe', await p.estado('[s.aimTarget, s.farTarget]'));
  await p.foto('3-longe');
  await diante(p, 2, { ferramentas: { grabber: 1, hook: 1 }, mao: 'scrubber' });
  await p.segurar('Mouse0');
  await p.passo(5);
  await p.soltar('Mouse0');
  await p.foto('4-clicou-errada');
  await diante(p, 7, { ferramentas: { shovel: 1 }, mao: 'shovel', areas: 2 });
  await p.segundos(3);
  await p.foto('5-area-8-presa');
}
