import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    ferramentas: { shovel: 1 },
    mao: 'shovel',
    niveis: { size: 3, strength: 7, speed: 3, backpack: 4 },
  });
  const monte = await p.estado(
    "s.alvos.find((t) => t.tipo === 'pile' && t.area === 3 && t.model.startsWith('mud')).indice",
  );
  await p.olharPara(monte, 2.2);
  await p.segundos(1.4);
  await p.segurar('Mouse0');
  await p.passo(5);
  await p.foto('1-vazia');
  await p.ate('s.gesto.cargaDaPa >= 0.5');
  await p.foto('2-meia');
  await p.ate('s.gesto.cargaDaPa >= 0.78');
  console.log('carga', await p.estado('s.gesto.cargaDaPa'));
  await p.foto('3-na-faixa');
  await p.soltar('Mouse0');
  await p.passo(6);
  await p.foto('4-jogando');
  await p.passo(8);
  await p.foto('5-torrao-no-ar');
  console.log('mochila', await p.estado('s.backpack[3]'));
}
