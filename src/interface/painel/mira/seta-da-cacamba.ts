// A seta que aponta a caçamba mais perto.
import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { carrinhoTemEspaco } from '#regras/feira/carga-do-carrinho';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { t } from '#textos/textos';

const GRAUS = 180 / Math.PI;

// Desenhos de art/design/telas/HudPecas.html.
const PONTA =
  '<svg class="ponta" viewBox="0 0 40 52" aria-hidden="true"><path d="M33 6 8 26l25 20Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>';
const CUBA =
  '<svg class="cacamba" viewBox="0 0 54 46" aria-hidden="true"><path d="M3 9h48l-5 28a4 4 0 0 1-4 3H12a4 4 0 0 1-4-3Z" fill="#FFC629" stroke="#14264D" stroke-width="5" stroke-linejoin="round"/><path d="M18 17v14M27 17v14M36 17v14" stroke="#14264D" stroke-width="5" stroke-linecap="round"/></svg>';

/** Onde está a caçamba mais perto: a distância e o ângulo (positivo à esquerda). */
function paraCuba(estado: EstadoDoJogo): { meters: number; graus: number } {
  const { jogador } = estado;
  const longe = (ponto: { x: number; z: number }) =>
    Math.hypot(ponto.x - jogador.x, ponto.z - jogador.z);
  const cacambas = dadosDe(estado).postos.filter((posto) => posto.tipo === 'dumpster');
  const ponto = cacambas.reduce(
    (melhor, cuba) => (longe(cuba) < longe(melhor) ? cuba : melhor),
    cacambas[0] ?? jogador,
  );
  // O yaw 0 olha para -Z.
  const emDirecao = Math.atan2(jogador.x - ponto.x, jogador.z - ponto.z);
  const virada = (emDirecao - jogador.giro) * GRAUS;
  return { meters: longe(ponto), graus: ((((virada + 180) % 360) + 360) % 360) - 180 };
}

/** Com a mochila cheia há um tempo e a caçamba fora da vista, a seta na borda aponta o lado. */
export function criarSetaDaBussola(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'seta');
  caixa.innerHTML = `${PONTA}${CUBA}`;
  const distancia = criarTexto(caixa, '', 'span');
  caixa.hidden = true;
  let cheioDesde = -1;
  let direita = false;
  return {
    /** Verdadeiro com a seta na tela. */
    atualizar(estado: EstadoDoJogo): boolean {
      // Com lugar no carrinho ainda não é hora de vender.
      const cheio =
        pegarEspacoLivre(estado, pegarNumerosDe(estado).capacidade) === 0 &&
        !carrinhoTemEspaco(estado);
      if (!cheio) cheioDesde = -1;
      else if (cheioDesde < 0) cheioDesde = estado.segundosJogados;
      const { meters: metros, graus } = paraCuba(estado);
      const atrasado =
        cheio && estado.segundosJogados - cheioDesde >= PAINEL.atrasoDaSetaEmSegundos;
      const mostrar = atrasado && Math.abs(graus) > PAINEL.setaForaDaTelaEmGraus;
      caixa.hidden = !mostrar;
      if (!mostrar) return false;
      // Quase atrás, o lado não muda a cada passo.
      if (Math.abs(graus) < PAINEL.setaAtrasEmGraus) direita = graus < 0;
      caixa.classList.toggle('direita', direita);
      distancia.set(t('hud.meters', { meters: Math.round(metros) }));
      return true;
    },
  };
}
