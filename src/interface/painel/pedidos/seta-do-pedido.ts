// A seta do chamado (lote 9, tópicos 172 e 173): na borda da tela, aponta para onde o pedido aceito
// pede ajuda, quando esse lugar está fora da vista.
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

const GRAUS = 180 / Math.PI;
const PONTA =
  '<svg class="ponta" viewBox="0 0 40 52" aria-hidden="true"><path d="M33 6 8 26l25 20Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>';

/** O ponto que o chamado aceito marca: o alvo, ou o ponto guardado. */
function pontoDoPedido(estado: EstadoDoJogo): { x: number; z: number } | null {
  const { pedido } = estado.reabertura;
  if (pedido.etapa !== 'accepted') return null;
  const alvo = estado.alvos[pedido.indiceDoAlvo];
  if (pedido.indiceDoAlvo >= 0 && alvo) return { x: alvo.x, z: alvo.z };
  if (pedido.xDoPonto === 0 && pedido.zDoPonto === 0) return null;
  return { x: pedido.xDoPonto, z: pedido.zDoPonto };
}

export function criarSetaDoPedido(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'seta seta-chamado');
  caixa.innerHTML = PONTA;
  const distancia = criarTexto(caixa, '', 'span');
  caixa.hidden = true;
  let direita = false;
  return {
    atualizar(estado: EstadoDoJogo): void {
      // A seta vermelha da caçamba tem preferência: com a mochila cheia, a amarela espera.
      const cheio = pegarEspacoLivre(estado, pegarNumerosDe(estado).capacidade) === 0;
      const ponto = cheio ? null : pontoDoPedido(estado);
      if (!ponto) {
        caixa.hidden = true;
        return;
      }
      const { jogador } = estado;
      const emDirecao = Math.atan2(jogador.x - ponto.x, jogador.z - ponto.z);
      const virada = (emDirecao - jogador.giro) * GRAUS;
      const graus = ((((virada + 180) % 360) + 360) % 360) - 180;
      caixa.hidden = Math.abs(graus) <= PAINEL.setaForaDaTelaEmGraus;
      if (caixa.hidden) return;
      if (Math.abs(graus) < PAINEL.setaAtrasEmGraus) direita = graus < 0;
      caixa.classList.toggle('direita', direita);
      const metros = Math.hypot(ponto.x - jogador.x, ponto.z - jogador.z);
      distancia.set(t('hud.meters', { meters: Math.round(metros) }));
    },
  };
}
