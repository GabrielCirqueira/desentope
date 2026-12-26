// O dinheiro no painel.
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro } from '#interface/pecas/formatar';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

export function criarDinheiro(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'chapa dinheiro');
  const texto = criarTexto(caixa, '', 'span');
  const ganho = criarTexto(caixa, 'solto', 'span');
  ganho.elemento.hidden = true;
  let ultimo = -1;
  let total = 0;
  let ate = 0;
  return {
    /** Venda ou raro: o "+$" ao lado, somando o que vier enquanto está na tela. */
    ganho(quantia: number): void {
      const agora = performance.now() / 1000;
      total = agora > ate ? quantia : total + quantia;
      ate = agora + PAINEL.ganhoEmSegundos;
      ganho.set(t('hud.gain', { valor: formatarDinheiro(total) }));
    },
    atualizar(estado: EstadoDoJogo): void {
      ganho.elemento.hidden = performance.now() / 1000 > ate;
      if (estado.dinheiro === ultimo) return;
      ultimo = estado.dinheiro;
      texto.set(t('hud.money', { valor: formatarDinheiro(estado.dinheiro) }));
    },
  };
}
