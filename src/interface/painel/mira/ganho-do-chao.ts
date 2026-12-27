// O "+$" perto da ponta do Escovão: um número só, que soma enquanto a pessoa limpa e muda uma vez por
// segundo.
import { PAINEL } from '#configuracao/painel/painel';
import { criarTexto } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro } from '#interface/pecas/formatar';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

export function criarGanhoDoChao(pai: HTMLElement) {
  const texto = criarTexto(pai, 'ganho-chao solto', 'span');
  const { elemento } = texto;
  elemento.hidden = true;
  let mostrado = 0;
  let ate = 0;
  let proxima = 0;
  return {
    atualizar({ ferramentaDoChao }: EstadoDoJogo): void {
      const agora = performance.now();
      const ganho = Math.floor(ferramentaDoChao.ganhoSeguido);
      if (ganho > 0 && mostrado === 0 && proxima === 0)
        proxima = agora + PAINEL.somaDoChaoEmSegundos * 1000;
      if (ganho > 0 && ganho !== mostrado && agora >= proxima) {
        proxima = agora + PAINEL.somaDoChaoEmSegundos * 1000;
        mostrado = ganho;
        texto.set(t('hud.gain', { valor: formatarDinheiro(ganho) }));
        ate = agora + PAINEL.ganhoDoChaoEmSegundos * 1000;
      }
      if (ganho === 0) {
        mostrado = 0;
        proxima = 0;
      }
      elemento.hidden = agora > ate;
    },
  };
}
