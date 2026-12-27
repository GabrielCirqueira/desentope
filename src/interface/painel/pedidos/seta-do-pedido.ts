// A seta em volta da mira: aponta o pedido aceito, a missão marcada ou o resto da área, um por vez.
import { SETA_DA_MISSAO as SETA } from '#configuracao/missoes/caminho';
import { PAINEL } from '#configuracao/painel/painel';
import { escolherSeta } from '#interface/painel/mira/qual-seta';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

const GRAUS = 180 / Math.PI;
const PONTA =
  '<svg viewBox="0 0 52 54" aria-hidden="true"><path d="M26 4 46 48 26 37 6 48Z" stroke-width="5" stroke-linejoin="round"/></svg>';

export function criarSetaDoPedido(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'seta-missao');
  const volta = criarElemento(caixa, 'volta');
  volta.innerHTML = PONTA;
  const distancia = criarTexto(caixa, 'metros', 'span');
  caixa.hidden = true;
  let direita = false;
  return {
    /** Com a seta da caçamba na tela, esta some: é sempre uma só. */
    atualizar(estado: EstadoDoJogo, comCacamba: boolean): void {
      const escolha = escolherSeta(estado, comCacamba);
      const ponto = escolha?.ponto;
      const { jogador } = estado;
      const metros = ponto ? Math.hypot(ponto.x - jogador.x, ponto.z - jogador.z) : 0;
      caixa.hidden = !ponto || metros < SETA.sumirEmMetros;
      if (!escolha || !ponto || caixa.hidden) return;
      // O yaw 0 olha para -Z; positivo é para a esquerda, e o CSS gira para a direita.
      const emDirecao = Math.atan2(jogador.x - ponto.x, jogador.z - ponto.z);
      const virada = (emDirecao - jogador.giro) * GRAUS;
      const graus = ((((virada + 180) % 360) + 360) % 360) - 180;
      const atras = Math.abs(graus) > SETA.atrasEmGraus;
      // Quase bem atrás, o lado não muda a cada passo.
      if (Math.abs(graus) < PAINEL.setaAtrasEmGraus) direita = graus < 0;
      volta.style.rotate = atras ? `${direita ? 90 : -90}deg` : `${Math.round(-graus)}deg`;
      caixa.classList.toggle('na-beira', atras);
      caixa.classList.toggle('direita', atras && direita);
      caixa.classList.toggle('de-frente', Math.abs(graus) <= SETA.deFrenteEmGraus);
      caixa.classList.toggle('do-pedido', escolha.tipo === 'pedido');
      caixa.classList.toggle('do-resto', escolha.tipo === 'resto');
      distancia.set(t('hud.meters', { meters: Math.round(metros) }));
    },
  };
}
