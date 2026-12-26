// Ensaio: a troca quadro a quadro, do Escovão para o gancho e de volta (0,25 s = 15 quadros).
import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  await p.montar({ limpo: 20, niveis: { size: 5 }, ferramentas: { hook: 1 }, mao: 'scrubber' });
  await p.olharPara({ x: -6.5, z: 1, altura: 0 }, 4);
  await p.segundos(1);
  for (const mao of ['hook', 'scrubber']) {
    await p.rodar(`__palco.jogo.enviar({ type: 'escolherFerramenta', ferramenta: '${mao}' })`);
    for (const quadro of [1, 5, 11, 16]) {
      await p.passo(quadro === 1 ? 1 : quadro === 5 ? 4 : quadro === 11 ? 6 : 5);
      await p.foto(`${mao}-${String(quadro).padStart(2, '0')}`);
    }
  }
}
