// Ensaio: o tranco na geladeira e as garrafas no ar, quadro a quadro.
import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  const niveis = { size: 3, strength: 1, speed: 3, backpack: 6 };
  await p.montar({ limpo: 0, mao: 'hook', ferramentas: { hook: 10 }, niveis });
  const geladeira = Number(await p.estado("s.targets.find((t) => t.model === 'fridge').index"));
  await p.olharPara(geladeira, 2.6, 165);
  await p.segundos(0.6);
  await p.foto('g0');
  await p.segurar('Mouse0');
  await p.ate("s.hook.stage === 'stuck'");
  await p.segurar('KeyS');
  await p.ate(`s.targets[${geladeira}].piecesLeft === 0`);
  for (const n of [1, 2, 3]) {
    await p.passo(3);
    await p.foto(`g${n}`);
  }
  await p.soltar('KeyS');
  await p.soltar('Mouse0');
  await p.montar({ limpo: 0, areas: 2, mao: 'grabber', ferramentas: { grabber: 10 }, niveis });
  await p.olharPara(
    Number(await p.estado("s.targets.find((t) => t.kind === 'pile' && t.area === 2).index")),
    2.6,
  );
  await p.segundos(1);
  await p.segurar('Mouse0');
  await p.ate('s.backpack[2] > 0');
  for (const n of [4, 8, 12, 16]) {
    await p.passo(4);
    await p.foto(`p${n}`);
  }
  await p.soltar('Mouse0');
}
