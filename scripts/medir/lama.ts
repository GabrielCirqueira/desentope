// Mede, pelas regras, quantos metros quadrados de lama o Escovão tira por segundo, andando reto.
// Uso: npx vite-node scripts/medir/lama.ts
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { recontar } from '#regras/lodo/grade-do-lodo';
import { CELULA_EM_METROS } from '#regras/lodo/lodo-que-conta';
import { passo } from '#regras/partida/passo';

const NIVEIS = [1, 3, 5, 7, 9, 11, 15, 20];
/** Cada volta anda poucos segundos: a pista acaba numa parede, e parado não se mede nada. */
const VOLTAS = 4;
const EMBALO_EM_SEGUNDOS = 0.6;
const VOLTA_EM_SEGUNDOS = 2;

/** Uma pista sem fim de lama nova: a cada passo a pessoa anda e o chão atrás volta a ficar sujo. */
function medir(nivel: number, zona: number, forca: number): number {
  const estado = montarEstado({
    areas: 0,
    niveis: { size: nivel - 1, strength: forca, speed: 3, backpack: 9 },
    mao: 'scrubber',
  });
  estado.travaErguida = true;
  for (const alvo of estado.alvos) alvo.pecasRestantes = 0;
  estado.lodo.zonas = new Int8Array(estado.lodo.zonas.length).fill(zona);
  let tirado = 0;
  let medidos = 0;
  for (let volta = 0; volta < VOLTAS; volta++) {
    for (const pose of [estado.jogador, estado.jogadorAnterior])
      Object.assign(pose, { x: 0, y: 0, z: 13, giro: 0, inclinacao: -0.5 });
    estado.lodo.casas.fill(255);
    recontar(estado.lodo);
    estado.ferramentaDoChao.limpando = false;
    for (let t = 0; t < VOLTA_EM_SEGUNDOS; t += TEMPOS.passoEmSegundos) {
      passo(estado, [{ type: 'usar' }, { type: 'andar', x: 0, y: 1 }], TEMPOS.passoEmSegundos);
      if (t < EMBALO_EM_SEGUNDOS) continue;
      tirado += estado.ferramentaDoChao.tirado;
      medidos += TEMPOS.passoEmSegundos;
    }
  }
  return ((tirado / 255) * CELULA_EM_METROS ** 2) / medidos;
}

console.log('| Escovão | Força | 1ª área | 4ª área | 6ª área |');
console.log('|---|---|---|---|---|');
for (const nivel of NIVEIS) {
  // A força que acompanha cada tamanho na partida do robô, e as zonas em que ela sobra ou falta.
  const forca = Math.round(nivel * 1.4);
  const valores = [0, 3, 5].map((zona) => medir(nivel, zona, forca).toFixed(2));
  console.log(`| ${nivel} | ${forca + 1} | ${valores.join(' | ')} |`);
}
