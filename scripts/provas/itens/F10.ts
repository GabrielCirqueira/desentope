import { mkdirSync } from 'node:fs';
import type { Palco } from '../../comum/palco.ts';

const TODAS = { rake: 1, grabber: 1, shovel: 1, hook: 1, hose: 1, axe: 1, sledgehammer: 1 };
const NOMES = [
  ['hands', '1-maos'],
  ['rake', '2-rastelo'],
  ['grabber', '3-pegador'],
  ['shovel', '4-pa'],
  ['hook', '5-gancho'],
  ['hose', '6-mangueira'],
  ['axe', '7-machado'],
  ['sledgehammer', '8-marreta'],
] as const;

/** O mesmo quadro sem e com a ferramenta: a diferença é ela, e dá para medir. */
async function par(p: Palco, nome: string): Promise<void> {
  await p.rodar('window.__palco.desenho.definirFerramentaVisivel(false)');
  await p.foto(`../../../../art/ensaios/F10/${nome}-sem`);
  await p.rodar('window.__palco.desenho.definirFerramentaVisivel(true)');
  await p.foto(nome);
}

export default async function prova(p: Palco): Promise<void> {
  mkdirSync('art/ensaios/F10', { recursive: true });
  await p.montar({ limpo: 0, ferramentas: TODAS, mao: 'rake' });
  await p.olharPara(1, 2.2);
  for (const [mao, nome] of NOMES) {
    if (mao === 'hands') continue;
    await p.rodar(`__palco.jogo.enviar({ type: 'escolherFerramenta', ferramenta: '${mao}' })`);
    await p.segundos(1);
    await par(p, nome);
  }
  await p.montar({ limpo: 20, niveis: { size: 9 }, mao: 'scrubber' });
  await p.olharPara({ x: -6.5, z: 1, altura: 0 }, 4);
  await p.segundos(1);
  await par(p, '1-escovao-nivel-10');
  await p.montar({ limpo: 30, areas: 2, dinheiro: 90000 });
  await p.olharPara('loja:0', 2.2);
  await p.segundos(0.5);
  await p.segurar('KeyE');
  await p.segundos(0.6);
  await par(p, '9-pe-de-cabra');
  await p.soltar('KeyE');
}
