// O total da venda, acima da mira: "+$257" e, com a carga cheia, o quanto veio a mais.
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro } from '#interface/pecas/formatar';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { t } from '#textos/textos';

export function criarAvisoDaVenda(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'venda-total');
  const total = criarElemento(caixa, 'solto', 'span');
  const extra = criarElemento(caixa, 'extra', 'span');
  caixa.hidden = true;
  let ate = 0;
  /** Recomeça a animação: o estalo do fim ou o pulinho de cada moeda. */
  const animar = (classe: string): void => {
    total.classList.remove('moeda', 'estalo');
    void total.offsetWidth;
    total.classList.add(classe);
  };

  const mostrar = (dinheiro: number, segundos: number): void => {
    ate = performance.now() + segundos * 1000;
    total.textContent = t('hud.gain', { valor: formatarDinheiro(Math.round(dinheiro)) });
    caixa.hidden = false;
  };

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      // Cresce com as moedas e para, com um estalo, quando a tampa bate.
      if (evento.type === 'vendaCaiu') {
        extra.hidden = true;
        caixa.classList.remove('cheia');
        mostrar(estado.venda.dinheiro, PAINEL.vendaEmSegundos);
        animar('moeda');
      }
      if (evento.type !== 'vendido') return;
      const cheia = evento.carga !== 'part';
      extra.hidden = !cheia;
      caixa.classList.toggle('cheia', cheia);
      if (evento.carga !== 'part')
        extra.textContent = t(`sale.${evento.carga}`, {
          porcentagem: Math.round(evento.bonus * 100),
        });
      mostrar(evento.dinheiro, cheia ? PAINEL.vendaCheiaEmSegundos : PAINEL.vendaEmSegundos);
      animar('estalo');
    },
    atualizar(): void {
      if (!caixa.hidden && performance.now() > ate) caixa.hidden = true;
    },
  };
}
