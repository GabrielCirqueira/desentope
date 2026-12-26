import type { Palco } from '../../comum/palco.ts';

const RECEITA = {
  limpo: 0,
  ferramentas: { hose: 1, hook: 1 },
  mao: 'hose' as const,
  niveis: { size: 3, strength: 9, speed: 3, backpack: 4 },
};

export default async function prova(p: Palco): Promise<void> {
  await p.montar(RECEITA);
  // Um monte de sacolas, que tem cor para mostrar.
  const monte = 23;
  await p.olharPara(monte, 3);
  await p.segundos(1.4);
  await p.foto('1-monte-sujo');
  await p.segurar('Mouse0');
  await p.ate(`s.alvos[${monte}].lavagem >= 0.55`);
  await p.foto('2-metade');
  await p.ate(`s.alvos[${monte}].lavagem >= 1`);
  await p.soltar('Mouse0');
  await p.segundos(0.8);
  await p.foto('3-lavado');

  await p.montar(RECEITA);
  const garrafa = 81;
  await p.olharPara(garrafa, 1.3);
  const onde = () => p.estado(`[s.alvos[${garrafa}].x, s.alvos[${garrafa}].z]`);
  const antes = await onde();
  await p.foto('4-garrafa-antes');
  await p.segurar('Mouse0');
  await p.segundos(0.4);
  await p.soltar('Mouse0');
  await p.segundos(0.3);
  await p.foto('5-garrafa-empurrada');
  console.log('garrafa', antes, await onde(), 'em 0,4 s');
  await p.soltar('Mouse0');

  await p.montar(RECEITA);
  await p.olharPara({ x: -6.5, z: 1, altura: 0 }, 3);
  await p.segurar('Mouse0');
  for (let i = 0; i < 50; i++) {
    await p.rodar('window.__palco.mouse(9, 0)');
    await p.passo(2);
  }
  await p.foto('6-risco-no-lodo');
  await p.soltar('Mouse0');
}
