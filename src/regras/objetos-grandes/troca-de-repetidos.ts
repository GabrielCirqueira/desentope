// Na praça nenhum objeto grande aparece três vezes (F29, tópico 189). A troca é feita depois do
// sorteio, sem gastar sorteio nenhum: as posições ficam as mesmas. Só partida nova ganha a troca.
import { COLOCACAO, MODELOS_DO_GRANDE } from '#configuracao/lixo/espalhamento';
import type { Alvo } from '#regras/lixo/alvos/alvos';

export function trocarGrandeRepetido(alvos: readonly Alvo[]): void {
  const usado = new Map<string, number>();
  const tabela = [...new Set(MODELOS_DO_GRANDE.flat())];
  const extra: Alvo[] = [];
  for (const alvo of alvos) {
    if (alvo.tipo !== 'big' || !alvo.model) continue;
    const tempos = usado.get(alvo.model) ?? 0;
    if (tempos >= COLOCACAO.grandeMaximoPorRegiao) extra.push(alvo);
    else usado.set(alvo.model, tempos + 1);
  }
  // Só depois de contar todos: quem já está duas vezes não recebe um terceiro.
  for (const alvo of extra) {
    const livre = tabela.find(
      (modelo) => (usado.get(modelo) ?? 0) < COLOCACAO.grandeMaximoPorRegiao,
    );
    if (!livre) continue;
    alvo.model = livre;
    usado.set(livre, (usado.get(livre) ?? 0) + 1);
  }
}
