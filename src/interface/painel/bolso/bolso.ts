// O canto de cima à direita: o dinheiro em cima das quatro melhorias.

import { IDS_DA_MELHORIA } from '#configuracao/comercio/melhorias';
import { criarDinheiro } from '#interface/painel/bolso/dinheiro';
import { criarLugares } from '#interface/painel/bolso/proximas-melhorias';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { aduboDe } from '#regras/reabertura/consertos';
import { t } from '#textos/textos';

export function criarBolso(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'bolso');
  const dinheiro = criarDinheiro(caixa);
  const compost = criarElemento(caixa, 'adubo');
  compost.hidden = true;
  const lugares = criarLugares(caixa);
  return {
    ganho: dinheiro.ganho,
    negar: lugares.negar,
    /** Com os cartões abertos, as vagas saem: eles dizem o mesmo. */
    definirCartoesAbertos(aberto: boolean): void {
      lugares.elemento.hidden = aberto;
      caixa.classList.toggle('com-cartoes', aberto);
    },
    atualizar(estado: EstadoDoJogo): void {
      // Na partida nova, só aparece no primeiro ganho.
      const ganho =
        estado.dinheiro > 0 ||
        estado.numeros.vendas > 0 ||
        IDS_DA_MELHORIA.some((id) => estado.niveis[id] > 0);
      caixa.hidden = !ganho;
      if (!ganho) return;
      dinheiro.atualizar(estado);
      // O adubo só existe no parque.
      compost.hidden = estado.regiao !== 'park';
      if (!compost.hidden) {
        compost.textContent = t('hud.compost', { quantidade: aduboDe(estado) });
      }
      lugares.atualizar(estado);
    },
  };
}
