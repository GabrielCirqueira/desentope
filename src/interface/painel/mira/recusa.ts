// No meio da tela, por que a ferramenta não tirou nada.
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import type { Recusa } from '#regras/lixo/alvos/recusa-do-uso';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { type ChaveDoTexto, t } from '#textos/textos';

function escreverRecusa(estado: EstadoDoJogo, recusa: Recusa): string {
  if (recusa === 'full') return t('refusal.full');
  if (recusa === 'mud') return t('refusal.mud');
  if (recusa !== 'areas') return t(`refusal.need.${recusa}` as ChaveDoTexto);
  const alvo = estado.alvos[estado.alvoDaMira];
  const faltando = alvo ? areasParaLiberar(estado, alvo) : 1;
  return t(faltando === 1 ? 'target.areaLockedOne' : 'target.areaLocked', { quantidade: faltando });
}

export function criarAvisoDaRecusa(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'recusa');
  caixa.hidden = true;
  let mostrada: Recusa | null = null;
  let ate = 0;
  return {
    atualizar(estado: EstadoDoJogo): void {
      const recusa = estado.recusaDoUso;
      const agora = estado.segundosJogados;
      if (recusa) {
        ate = agora + PAINEL.recusaEmSegundos;
        if (recusa !== mostrada) caixa.textContent = escreverRecusa(estado, recusa);
        mostrada = recusa;
      } else if (agora >= ate || agora < ate - PAINEL.recusaEmSegundos) mostrada = null;
      const escondida = mostrada === null;
      if (caixa.hidden !== escondida) caixa.hidden = escondida;
    },
  };
}
