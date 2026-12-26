// O pulo, a queda e o pouso.
import { JOGADOR } from '#configuracao/jogador/corpo';
import type { EntradaDoMover, MovimentoDoJogador } from '#regras/jogador/estado-do-movimento';
import type { PoseDoJogador } from '#regras/jogador/jogador';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const VELOCIDADE_DO_PULO = Math.sqrt(
  2 * JOGADOR.gravidadeEmMetrosPorSegundo * JOGADOR.alturaDoPuloEmMetros,
);

export function pular(movimento: MovimentoDoJogador, entrada: EntradaDoMover, dt: number): void {
  movimento.memoriaDoPuloEmSegundos = entrada.pulo
    ? JOGADOR.memoriaDoPuloEmSegundos
    : Math.max(0, movimento.memoriaDoPuloEmSegundos - dt);
  if (movimento.noChao) movimento.toleranciaEmSegundos = JOGADOR.toleranciaEmSegundos;
  else movimento.toleranciaEmSegundos = Math.max(0, movimento.toleranciaEmSegundos - dt);
  if (movimento.memoriaDoPuloEmSegundos === 0 || movimento.toleranciaEmSegundos === 0) return;
  movimento.vy = VELOCIDADE_DO_PULO;
  movimento.noChao = false;
  movimento.toleranciaEmSegundos = 0;
  movimento.memoriaDoPuloEmSegundos = 0;
}

/** No chão acompanha o piso; sem chão embaixo, cai com a gravidade e pousa. */
export function atualizarVertical(
  dados: DadosDaRegiao,
  pose: PoseDoJogador,
  movimento: MovimentoDoJogador,
  dt: number,
): void {
  const terreno = dados.terreno.alturaEm(pose.x, pose.z) ?? pose.y;
  if (movimento.noChao) {
    if (pose.y - terreno <= JOGADOR.toleranciaDoTerrenoEmMetros) {
      pose.y = terreno;
      return;
    }
    movimento.noChao = false;
  }
  movimento.vy -= JOGADOR.gravidadeEmMetrosPorSegundo * dt;
  pose.y += movimento.vy * dt;
  if (pose.y > terreno || movimento.vy > 0) return;
  pose.y = terreno;
  movimento.vy = 0;
  movimento.noChao = true;
}
