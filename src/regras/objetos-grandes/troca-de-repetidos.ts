// Na praça nenhum objeto grande aparece três vezes (F29, tópico 189). A troca é feita depois do
// sorteio, sem gastar sorteio nenhum: as posições ficam as mesmas. Só partida nova ganha a troca.
import { BIG_MODELS, PLACEMENT } from '#configuracao/lixo/espalhamento';
import type { Target } from '#regras/lixo/alvos/alvos';

export function swapRepeatedBig(targets: readonly Target[]): void {
  const used = new Map<string, number>();
  const table = [...new Set(BIG_MODELS.flat())];
  const extra: Target[] = [];
  for (const target of targets) {
    if (target.kind !== 'big' || !target.model) continue;
    const times = used.get(target.model) ?? 0;
    if (times >= PLACEMENT.bigMaxPerRegion) extra.push(target);
    else used.set(target.model, times + 1);
  }
  // Só depois de contar todos: quem já está duas vezes não recebe um terceiro.
  for (const target of extra) {
    const free = table.find((model) => (used.get(model) ?? 0) < PLACEMENT.bigMaxPerRegion);
    if (!free) continue;
    target.model = free;
    used.set(free, (used.get(free) ?? 0) + 1);
  }
}
