// O deslize: agachar correndo.
import { JOGADOR } from '#configuracao/jogador/corpo';
import type {
  EntradaDoMover,
  MovimentoDoJogador,
  VelocidadesDoMover,
} from '#regras/jogador/estado-do-movimento';

const PROPORCAO_DO_DESLIZE = JOGADOR.fatorDoFimDoDeslize;

/** Agachar correndo, no chão, começa um deslize na direção em que se vai. */
export function talvezDeslizeDoComeco(
  movimento: MovimentoDoJogador,
  entrada: EntradaDoMover,
  velocidades: VelocidadesDoMover,
): void {
  const velocidade = Math.hypot(movimento.vx, movimento.vz);
  const rapido = velocidade > velocidades.caminhada * JOGADOR.fatorDaVelocidadeMinimaDoDeslize;
  if (
    !entrada.agachamento ||
    movimento.agachando ||
    !movimento.noChao ||
    movimento.deslizeEmSegundos > 0 ||
    !rapido
  )
    return;
  movimento.deslizeEmSegundos = JOGADOR.deslizeEmSegundos;
  movimento.xDoDeslize = movimento.vx / velocidade;
  movimento.zDoDeslize = movimento.vz / velocidade;
}

export function deslizarVelocidade(movimento: MovimentoDoJogador, dt: number): void {
  const restante = movimento.deslizeEmSegundos / JOGADOR.deslizeEmSegundos;
  const velocidade =
    JOGADOR.deslizeEmMetrosPorSegundo *
    (PROPORCAO_DO_DESLIZE + (1 - PROPORCAO_DO_DESLIZE) * restante);
  movimento.vx = movimento.xDoDeslize * velocidade;
  movimento.vz = movimento.zDoDeslize * velocidade;
  movimento.deslizeEmSegundos = Math.max(0, movimento.deslizeEmSegundos - dt);
}
