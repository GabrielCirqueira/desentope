// Ensaio: a máquina gigante em cada inclinação do olhar.
import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  await p.montar({ limpo: 20, niveis: { size: 9 }, mao: 'scrubber' });
  await p.olharPara({ x: -6.5, z: 1, altura: 0 }, 4);
  for (const inclinacao of [0, -0.2, -0.4, -0.6, -0.8, -1.0]) {
    await p.rodar(`window.__palco.estado.jogador.inclinacao = ${inclinacao}`);
    await p.segundos(0.5);
    await p.foto(`olhar${inclinacao}`);
  }
}
