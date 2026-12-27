// A seta em volta da mira: aponta o pedido aceito, a missão marcada ou o resto da área, um por vez.
import { SETA_DA_MISSAO as SETA } from '#configuracao/missoes/caminho';
import { PEDIDOS } from '#configuracao/pedidos/pedidos';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

const GRAUS = 180 / Math.PI;
const PONTA =
  '<svg viewBox="0 0 52 54" aria-hidden="true"><path d="M26 4 46 48 26 37 6 48Z" stroke-width="5" stroke-linejoin="round"/></svg>';

interface Ponto {
  readonly x: number;
  readonly z: number;
}

/** O ponto que o chamado aceito marca: o alvo, ou o ponto guardado. */
function pontoDoPedido(estado: EstadoDoJogo): Ponto | null {
  const { pedido } = estado.reabertura;
  if (pedido.etapa !== 'accepted') return null;
  const alvo = estado.alvos[pedido.indiceDoAlvo];
  if (pedido.indiceDoAlvo >= 0 && alvo) return alvo;
  if (pedido.xDoPonto === 0 && pedido.zDoPonto === 0) return null;
  return { x: pedido.xDoPonto, z: pedido.zDoPonto };
}

/** O prêmio ainda vale o dobro: correr atrás dele vem antes da missão. */
function temTempo({ reabertura: { pedido }, segundosJogados }: EstadoDoJogo): boolean {
  const bonus = PEDIDOS[pedido.regra]?.bonusEmSegundos ?? 0;
  return segundosJogados - pedido.aceitoEmSegundos < bonus;
}

export function criarSetaDoPedido(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'seta-missao');
  const volta = criarElemento(caixa, 'volta');
  volta.innerHTML = PONTA;
  const distancia = criarTexto(caixa, 'metros', 'span');
  caixa.hidden = true;
  return {
    atualizar(estado: EstadoDoJogo): void {
      const pedido = pontoDoPedido(estado);
      const { ponto: missao } = estado.missoes;
      const doPedido = pedido !== null && (missao === null || temTempo(estado));
      const ponto = doPedido ? pedido : (missao ?? estado.resto.ponto);
      const { jogador } = estado;
      const metros = ponto ? Math.hypot(ponto.x - jogador.x, ponto.z - jogador.z) : 0;
      caixa.hidden = !ponto || metros < SETA.sumirEmMetros;
      if (!ponto || caixa.hidden) return;
      // O yaw 0 olha para -Z; positivo é para a esquerda, e o CSS gira para a direita.
      const emDirecao = Math.atan2(jogador.x - ponto.x, jogador.z - ponto.z);
      const virada = (emDirecao - jogador.giro) * GRAUS;
      const graus = ((((virada + 180) % 360) + 360) % 360) - 180;
      volta.style.rotate = `${Math.round(-graus)}deg`;
      caixa.classList.toggle('de-frente', Math.abs(graus) <= SETA.deFrenteEmGraus);
      caixa.classList.toggle('do-pedido', doPedido);
      caixa.classList.toggle('do-resto', !doPedido && missao === null);
      distancia.set(t('hud.meters', { meters: Math.round(metros) }));
    },
  };
}
