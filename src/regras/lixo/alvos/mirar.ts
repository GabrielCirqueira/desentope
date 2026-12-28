// Para onde a pessoa mira: escolhe o alvo a cada passo e conta há quanto tempo ele é o mesmo.
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { escolherAlvo, escolherAlvoLonge } from '#regras/lixo/alvos/alvo-na-mira';
import type { Recusa } from '#regras/lixo/alvos/recusa-do-uso';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** Para onde a pessoa está mirando. Parte do estado do jogo. */
export interface ParteDaMira {
  /** O alvo que a mira escolheu, ou -1. */
  alvoDaMira: number;
  /** Um monte ou objeto grande na mira, mas longe demais; -1 se não há. */
  alvoLonge: number;
  /** Há quanto tempo a mira está no alvo de agora. */
  miraEmSegundos: number;
  /** Por que o uso deste passo não tira nada; null se tira ou se o botão está solto. */
  recusaDoUso: Recusa | null;
}

/** A mira de uma partida que começa. */
export const semMira = (): ParteDaMira => ({
  alvoDaMira: -1,
  alvoLonge: -1,
  miraEmSegundos: 0,
  recusaDoUso: null,
});

/** Escolhe o alvo deste passo. `segurado`: o botão de usar está apertado. */
export function mirar(estado: EstadoDoJogo, segurado: boolean, dtEmSegundos: number): void {
  const alvo = escolherAlvo(estado, segurado);
  const mesmo = alvo >= 0 && alvo === estado.alvoDaMira;
  estado.miraEmSegundos = mesmo ? estado.miraEmSegundos + dtEmSegundos : 0;
  estado.alvoDaMira = alvo;
  estado.alvoLonge = escolherAlvoLonge(estado);
}

/** A mira já parou no alvo o bastante para puxar. Sem alvo, vale na hora. */
export const ehMiraFirme = (estado: EstadoDoJogo): boolean =>
  estado.alvoDaMira < 0 || estado.miraEmSegundos >= MIRA.permanenciaEmSegundos;
