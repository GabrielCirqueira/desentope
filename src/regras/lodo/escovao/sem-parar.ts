// "Sem parar": limpar sem pausa faz o lodo render mais.

import { SEQUENCIA } from '#configuracao/comercio/sem-parar';
import { VANTAGENS } from '#configuracao/reabertura/lojas';
import type { EstadoDaFerramentaDoChao } from '#regras/lodo/escovao/estado-do-escovao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { temVantagem } from '#regras/reabertura/vantagens-das-lojas';

/** A Sorveteria aberta dá uns décimos a mais antes de a sequência cair. */
export const folgaDaSequencia = (estado: EstadoDoJogo): number =>
  temVantagem(estado, 'streakHold') ? VANTAGENS.seguradaDaSequenciaEmSegundos : 0;

/** Sobe o multiplicador enquanto limpa sem pausa; a pausa longa o zera. */
export function atualizarSequencia(
  cabeca: EstadoDaFerramentaDoChao,
  dtEmSegundos: number,
  vaoDaExtraEmSegundos: number,
): void {
  if (cabeca.tirado > 0) {
    cabeca.paradoEmSegundos = 0;
    cabeca.sequenciaEmSegundos += dtEmSegundos;
    const passos = Math.floor(cabeca.sequenciaEmSegundos / SEQUENCIA.segundosPorPasso);
    cabeca.sequencia = Math.min(
      SEQUENCIA.multiplicadorMaximo,
      1 + passos * SEQUENCIA.tamanhoDoPasso,
    );
    return;
  }
  cabeca.paradoEmSegundos += dtEmSegundos;
  if (cabeca.paradoEmSegundos > SEQUENCIA.vaoEmSegundos + vaoDaExtraEmSegundos) {
    cabeca.sequencia = 1;
    cabeca.sequenciaEmSegundos = 0;
    cabeca.ganhoSeguido = 0;
  }
}
