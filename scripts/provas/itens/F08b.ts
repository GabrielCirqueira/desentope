// Ensaio: a venda na feira, com o segundo material da área.
import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  await p.montar({
    regiao: 'market',
    limpo: 40,
    niveis: { backpack: 4 },
    ferramentas: { hook: 1 },
    mao: 'hook',
    dinheiro: 100,
  });
  await p.olharPara({ x: -24, z: 4, altura: 1.2, frente: Math.PI / 2 }, 3.2, 20);
  await p.rodar('window.__palco.estado.backpack.splice(0, 2, 30, 38)');
  await p.segundos(0.5);
  await p.segurar('KeyE');
  await p.segundos(1.1);
  await p.foto('feira');
  await p.soltar('KeyE');
  await p.passo(8);
  await p.foto('feira-soltou');
}
