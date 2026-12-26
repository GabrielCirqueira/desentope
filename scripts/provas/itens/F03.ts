import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  const base = { limpo: 0, ferramentas: { hook: 1 }, mao: 'hook' as const };
  await p.montar({ ...base, niveis: { size: 3, strength: 13, speed: 3, backpack: 3 } });
  const fridge = await p.estado("s.alvos.find((t) => t.model === 'fridge').indice");
  console.log('lugar', await p.olharPara(fridge, 3.6, 165));
  await p.segundos(0.6);
  const conta = () =>
    p.estado(
      `JSON.stringify({ gancho: s.hook.etapa, dano: Math.round(s.alvos[${fridge}].dano), falta: s.alvos[${fridge}].pecasRestantes, dinheiro: s.dinheiro })`,
    );
  await p.segurar('Mouse0');
  await p.passo(12);
  console.log(await conta());
  await p.foto('1-voando');
  await p.passo(20);
  console.log(await conta());
  await p.foto('2-preso');
  await p.segurar('KeyS');
  await p.passo(22);
  console.log(await conta());
  await p.foto('3-esticado');
  await p.soltar('KeyS');
  // Perto do fim, recuando mais um pouco: inclinado quase nos 12 graus.
  await p.ate(`__palco.fracao(${fridge}) > 0.93`);
  console.log(await conta(), 'parte', await p.rodar(`__palco.fracao(${fridge})`));
  await p.foto('4-inclinado');
  await p.ate(`s.alvos[${fridge}].pecasRestantes === 0`);
  await p.passo(3);
  console.log(await conta());
  await p.foto('5-solto');
  await p.soltar('Mouse0');
  await p.passo(44);
  await p.foto('6-indo-embora');
  // Pneus rolando.
  await p.montar({ ...base, niveis: { size: 3, strength: 12, speed: 3, backpack: 6 } });
  const pneus = await p.estado(
    "s.alvos.find((t) => t.tipo === 'pile' && t.area === 5 && t.model.startsWith('tires')).indice",
  );
  await p.olharPara(pneus, 4);
  await p.segundos(0.5);
  await p.segurar('Mouse0');
  await p.ate('s.backpack[5] > 0');
  await p.passo(23);
  console.log('pneus na mochila', await p.estado('s.backpack[5]'));
  await p.foto('7-pneu-rolando');
  await p.soltar('Mouse0');
}
