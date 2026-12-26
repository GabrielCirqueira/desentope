// O movimento do corpo: andar, correr, pular e deslizar.

import { JOGADOR } from '#configuracao/jogador/corpo';
import { direcaoDoDesejo, guiar, moverHorizontal, velocidadeDoAlvo } from '#regras/jogador/andar';
import { deslizarVelocidade, talvezDeslizeDoComeco } from '#regras/jogador/escorregar';
import {
  aproximar,
  type Bloqueado,
  type EntradaDoMover,
  type MovimentoDoJogador,
  type VelocidadesDoMover,
} from '#regras/jogador/estado-do-movimento';
import type { PoseDoJogador } from '#regras/jogador/jogador';
import { atualizarVertical, pular } from '#regras/jogador/pular';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

function atualizarOlhos(movimento: MovimentoDoJogador, dt: number): void {
  const desejado = movimento.agachando ? -JOGADOR.quedaDoOlhoDoAgachamentoEmMetros : 0;
  movimento.desvioDoOlhoEmMetros +=
    (desejado - movimento.desvioDoOlhoEmMetros) *
    aproximar(JOGADOR.olhoDoAgachamentoEmSegundos, dt);
}

/** Um passo do corpo: velocidade, deslize, pulo, queda e pouso. */
export function atualizarMovimento(
  dados: DadosDaRegiao,
  pose: PoseDoJogador,
  movimento: MovimentoDoJogador,
  entrada: EntradaDoMover,
  velocidades: VelocidadesDoMover,
  dt: number,
  bloqueado?: Bloqueado,
): void {
  direcaoDoDesejo(pose, entrada);
  talvezDeslizeDoComeco(movimento, entrada, velocidades);
  if (movimento.deslizeEmSegundos > 0) deslizarVelocidade(movimento, dt);
  else guiar(movimento, velocidadeDoAlvo(entrada, velocidades), dt);
  movimento.agachando = entrada.agachamento;
  moverHorizontal(dados, pose, movimento, dt, bloqueado);
  pular(movimento, entrada, dt);
  atualizarVertical(dados, pose, movimento, dt);
  atualizarOlhos(movimento, dt);
}
