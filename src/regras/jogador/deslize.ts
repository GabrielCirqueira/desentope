// O que se cata ao deslizar.
import { JOGADOR } from '#configuracao/jogador/corpo';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { espacoDoCarrinho } from '#regras/feira/carga-do-carrinho';
import { recolherProximoDaqui } from '#regras/lixo/alvos/grade-de-alvos';
import { usarAlvoUmaVez } from '#regras/lixo/alvos/uma-puxada';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

const proximoDaqui: number[] = [];

/** Deslizar por cima de soltos cata os que couberem na mochila, sem precisar mirar. */
export function recolherEnquantoDeslizando(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  if (estado.movimento.deslizeEmSegundos <= 0) return;
  const { jogador, alvos } = estado;
  const { capacidade } = pegarNumerosDe(estado);
  recolherProximoDaqui(alvos, jogador.x, jogador.z, proximoDaqui);
  for (const indice of proximoDaqui) {
    if (pegarEspacoLivre(estado, capacidade) + espacoDoCarrinho(estado) === 0) return;
    const alvo = alvos[indice];
    if (alvo?.tipo !== 'loose' || alvo.pecasRestantes === 0) continue;
    const alcance = Math.hypot(alvo.x - jogador.x, alvo.z - jogador.z);
    if (alcance <= JOGADOR.escolhaDoDeslizeEmMetros) usarAlvoUmaVez(estado, alvo, eventos);
  }
}
