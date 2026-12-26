// Os cartões que abrem com E em qualquer lugar, por cima do jogo e sem pausar. Teclas 1 a 4.
import { IDS_DA_MELHORIA, type IdDaMelhoria } from '#configuracao/comercio/melhorias';
import { criarCartaoDaMelhoria } from '#interface/pecas/cartao-de-melhoria';
import { pegarModeloDoCartao } from '#interface/pecas/dados-do-cartao-de-melhoria';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { criarChave } from '#interface/pecas/tecla';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

export function criarLojaRapida(pai: HTMLElement, aoComprar: (melhoria: IdDaMelhoria) => void) {
  const raiz = criarElemento(pai, 'compra-rapida');
  raiz.hidden = true;
  const fechar = criarElemento(raiz, 'barraca-ficha compra-rapida-fechar');
  criarChave(fechar, 'key.interact');
  criarElemento(fechar, '', 'span').textContent = t('shop.close');
  const linha = criarElemento(raiz, 'compra-rapida-cartoes');
  const cartoes = IDS_DA_MELHORIA.map((id, indice) => ({
    id,
    cartao: criarCartaoDaMelhoria(linha, id, indice + 1, () => aoComprar(id)),
  }));
  // Só o controle escolhe: o contorno aparece quando o direcional é usado.
  let escolhido = -1;
  const marcar = (): void => {
    for (const [indice, elemento] of [...linha.children].entries()) {
      elemento.classList.toggle('carta-escolhida', indice === escolhido);
    }
  };
  return {
    estaAberto: (): boolean => !raiz.hidden,
    definirAberto(aberto: boolean): void {
      raiz.hidden = !aberto;
      if (!aberto) escolhido = -1;
      marcar();
    },
    mover(passo: number): void {
      escolhido = escolhido < 0 ? 0 : (escolhido + passo + cartoes.length) % cartoes.length;
      marcar();
    },
    comprarEscolhido(): void {
      const cartao = cartoes[escolhido];
      if (cartao) aoComprar(cartao.id);
    },
    comemorar(comprado: IdDaMelhoria): void {
      cartoes.find((cartao) => cartao.id === comprado)?.cartao.comemorar();
    },
    atualizar(estado: EstadoDoJogo): void {
      if (raiz.hidden) return;
      for (const { id, cartao } of cartoes) cartao.atualizar(pegarModeloDoCartao(estado, id));
    },
  };
}
