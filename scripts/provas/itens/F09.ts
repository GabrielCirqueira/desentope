import type { Palco } from '../../comum/palco.ts';

type Receita = Parameters<Palco['montar']>[0];

/** Vai à barraca, abre com E e escolhe o artigo da posição pedida. */
async function abre(p: Palco, receita: Receita, artigo: number): Promise<void> {
  await p.montar({ limpo: 20, ...receita });
  await p.olharPara({ x: -10, z: 16, altura: 1.5, frente: Math.PI }, 2, 0);
  await p.segundos(0.3);
  await p.tecla('KeyE');
  await p.segundos(0.2);
  // Começa sempre de outro artigo, para o clique escolher e não ir ao botão.
  await p.rodar(`document.querySelectorAll('.artigo')[0].click()`);
  await p.rodar(`document.querySelectorAll('.artigo')[${artigo}].click()`);
}

export default async function prova(p: Palco): Promise<void> {
  const tem = { rake: 3, grabber: 1, hook: 4 };
  await abre(p, { dinheiro: 5000, ferramentas: tem, niveis: { size: 4, backpack: 4 } }, 1);
  await p.foto('1-ferramenta-com-nivel');
  await abre(p, { dinheiro: 5000, ferramentas: tem, niveis: { size: 4, backpack: 4 } }, 6);
  await p.foto('2-ferramenta-que-falta');
  const compra = await p.rodar(`(async () => {
    document.querySelector('.comprar').click();
    const mao = window.__palco.estado.ferramentas.segurado;
    const aberta = !document.querySelector('.barraca').hidden;
    await new Promise((done) => setTimeout(done, 700));
    const antes = !document.querySelector('.barraca').hidden;
    await new Promise((done) => setTimeout(done, 200));
    return { mao, aberta, em700ms: antes, em900ms: !document.querySelector('.barraca').hidden };
  })()`);
  console.log('comprou o machado', compra);
  await abre(p, { dinheiro: 5000, ferramentas: tem, niveis: { size: 4, backpack: 4 } }, 10);
  await p.foto('3-melhoria-comum');
  await abre(p, { dinheiro: 90, ferramentas: tem, niveis: { size: 4, backpack: 4 } }, 4);
  await p.foto('4-sem-dinheiro');
}
