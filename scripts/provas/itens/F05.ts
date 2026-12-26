import type { Palco } from '../../comum/palco.ts';

/** Fica de frente para um monte da área e devolve o índice dele. */
async function deFrente(
  p: Palco,
  area: number,
  mao: 'axe' | 'sledgehammer',
  forca: number,
): Promise<void> {
  await p.montar({
    limpo: 0,
    ferramentas: { axe: 1, sledgehammer: 1 },
    mao,
    niveis: { size: 3, strength: forca, speed: 1, backpack: 4 },
  });
  const monte = await p.estado(
    `s.alvos.find((t) => t.tipo === 'pile' && t.area === ${area} && /wood|rubble/.test(t.model)).indice`,
  );
  await p.olharPara(monte, 2.6);
  await p.segundos(1.4);
}

const conta = (p: Palco, area: number) =>
  p.estado(`({ dano: s.alvos[s.alvoDaMira]?.dano, mochila: s.backpack[${area}] })`);

/** Uma machadada até logo depois de encostar. */
async function machadada(p: Palco): Promise<void> {
  await p.segurar('Mouse0');
  await p.passo(2);
  await p.soltar('Mouse0');
  await p.ate('s.gesto.swing.machadadaEmSegundos >= 0.26');
  await p.passo(3);
}

export default async function prova(p: Palco): Promise<void> {
  await deFrente(p, 4, 'axe', 3);
  await p.segurar('Mouse0');
  await p.passo(2);
  await p.soltar('Mouse0');
  await p.passo(9);
  await p.foto('1-machado-levantado');
  await p.passo(8);
  console.log(await conta(p, 4));
  await p.segundos(0.4);
  await machadada(p);
  console.log(await conta(p, 4));
  await p.foto('2-machado-rachando');
  for (let i = 0; i < 12 && (await p.estado('s.backpack[4]')) === 0; i++) {
    await p.segundos(0.4);
    await machadada(p);
  }
  await p.passo(9);
  console.log(await conta(p, 4));
  await p.foto('3-machado-duas-metades');

  await deFrente(p, 7, 'sledgehammer', 5);
  await p.segurar('Mouse0');
  await p.segundos(0.65);
  await p.foto('4-marreta-levantada');
  await p.soltar('Mouse0');
  await p.passo(38);
  console.log(await conta(p, 7));
  await p.foto('5-marreta-riscos');
  for (let i = 0; i < 12 && (await p.estado('s.backpack[7]')) === 0; i++) {
    await p.segundos(0.3);
    await p.segurar('Mouse0');
    await p.segundos(0.65);
    await p.soltar('Mouse0');
    await p.passo(13);
  }
  await p.passo(8);
  console.log(await conta(p, 7));
  await p.foto('6-marreta-pedacos');
}
