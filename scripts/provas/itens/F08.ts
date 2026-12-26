import type { Palco } from '../../comum/palco.ts';

const DINHEIRO = 's.dinheiro';

/** Diante da caçamba, com a mochila cheia de três materiais. */
async function diante(p: Palco): Promise<void> {
  await p.montar({
    limpo: 30,
    niveis: { backpack: 4 },
    ferramentas: { grabber: 1 },
    mao: 'grabber',
    dinheiro: 100,
  });
  await p.olharPara({ x: 0, z: 16.6, altura: 1.2, frente: 0 }, 3.2, 200);
  await p.rodar('window.__palco.estado.backpack.splice(0, 3, 20, 28, 20)');
  await p.segundos(0.5);
}

export default async function prova(p: Palco): Promise<void> {
  await diante(p);
  await p.foto('1-antes');
  await p.segurar('KeyE');
  let quadros = 0;
  for (const [nome, alvo] of [
    ['2-comeco', 6],
    ['3-no-meio', 36],
  ] as const) {
    while (Number(await p.estado('s.venda.pecas')) < alvo) {
      await p.passo(1);
      quadros++;
    }
    console.log(nome, quadros, await p.estado(DINHEIRO), await p.estado('s.venda'));
    await p.foto(nome);
  }
  while (Number(await p.estado('s.venda.segundos')) > 0) {
    await p.passo(1);
    quadros++;
  }
  console.log('fim', quadros / 60, 's', await p.estado(DINHEIRO));
  await p.passo(4);
  await p.foto('4-tampa-caindo');
  await p.passo(20);
  await p.foto('5-fechada');
  await p.soltar('KeyE');
}
