// O total da venda, acima da mira: "+$257" e, com a carga cheia, o quanto veio a mais.
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro } from '#interface/pecas/formatar';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { t } from '#textos/textos';

export function criarAvisoDaVenda(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'venda-total');
  const total = criarElemento(caixa, 'solto', 'span');
  const extra = criarElemento(caixa, 'extra', 'span');
  caixa.hidden = true;
  let ate = 0;
  return {
    reagir(evento: EventoDoJogo): void {
      if (evento.type !== 'vendido') return;
      ate = performance.now() + PAINEL.vendaEmSegundos * 1000;
      total.textContent = t('hud.gain', { valor: formatarDinheiro(evento.dinheiro) });
      extra.hidden = evento.carga === 'part';
      if (evento.carga !== 'part')
        extra.textContent = t(`sale.${evento.carga}`, {
          porcentagem: Math.round(evento.bonus * 100),
        });
      caixa.hidden = false;
    },
    atualizar(): void {
      if (!caixa.hidden && performance.now() > ate) caixa.hidden = true;
    },
  };
}
