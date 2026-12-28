// Na praça nenhum objeto grande aparece três vezes. A troca é feita depois do
// sorteio, sem gastar sorteio nenhum: as posições ficam as mesmas. Só partida nova ganha a troca.
import { COLOCACAO, MODELOS_DO_GRANDE } from '#configuracao/lixo/espalhamento';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { MATERIAIS_FORA_DOS_GRANDES } from '#configuracao/partida/areas-por-mapa';
import type { Alvo } from '#regras/lixo/alvos/alvo';

export function trocarGrandeRepetido(alvos: readonly Alvo[], versaoDoMapa: number): void {
  const usado = new Map<string, number>();
  const fora = (MATERIAIS_FORA_DOS_GRANDES[versaoDoMapa] ?? []).flatMap(
    (id) => MODELOS_DO_GRANDE[MATERIAIS.findIndex((material) => material.id === id)] ?? [],
  );
  const tabela = [...new Set(MODELOS_DO_GRANDE.flat())].filter((modelo) => !fora.includes(modelo));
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
