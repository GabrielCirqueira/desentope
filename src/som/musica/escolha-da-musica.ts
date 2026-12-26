// Qual música toca agora.
import { BRINQUEDOS } from '#configuracao/parque/brinquedos';
import { BARRA_DA_MUSICA_EM_SEGUNDOS, MUSICA, type NomeDaFaixa } from '#configuracao/som/musicas';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** O que toca agora; `null` é descanso, só com o som da praça. */
export function escolherFaixa(estado: EstadoDoJogo, noMenu: boolean): NomeDaFaixa | null {
  if (noMenu) return 'menu';
  if (estado.terminado && (estado.reabertura.festaEmSegundos ?? 0) > 0) return 'festival';
  if (estado.finale.etapa === 'draining' || estado.finale.etapa === 'done') return 'finale';
  if (estado.brinquedos.passeio?.id === BRINQUEDOS.gazebo.id) return 'party';
  // O descanso conta pelo tempo jogado, que para na pausa: voltar não pula a faixa.
  if (
    estado.segundosJogados % (MUSICA.segundosJogados + MUSICA.descansoEmSegundos) >=
    MUSICA.segundosJogados
  )
    return null;
  if (estado.regiao === 'market') return 'market';
  if (estado.regiao === 'park') return 'park';
  const limpo = estado.areas.filter((area) => area.done).length;
  if (limpo >= MUSICA.cheioDeAreas) return 'full';
  return limpo >= MUSICA.percussaoDeAreas ? 'percussion' : 'calm';
}

/** O começo do próximo compasso de uma música que começou em `comecadoEm`. */
export function tempoDaProximaBarra(agora: number, comecadoEm: number): number {
  const barras = Math.ceil(Math.max(agora - comecadoEm, 0) / BARRA_DA_MUSICA_EM_SEGUNDOS);
  return comecadoEm + barras * BARRA_DA_MUSICA_EM_SEGUNDOS;
}
