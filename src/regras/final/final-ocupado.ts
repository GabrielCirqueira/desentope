// Se a cena do final está acontecendo.
import type { EstadoDoJogo } from '#regras/partida/estado';

/**
 * O final do bueiro está acontecendo (tampão ou redemoinho)? Depois dele (`done`) o jogo segue nas
 * outras regiões, então só nestas duas etapas se para de puxar, mirar e limpar.
 */
export function finalOcupado(estado: EstadoDoJogo): boolean {
  const { etapa } = estado.finale;
  return etapa === 'plug' || etapa === 'draining' || estado.cenaDaRegiaoEmSegundos !== null;
}
