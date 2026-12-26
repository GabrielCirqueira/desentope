// O aviso único do jogo (art/design/telas/Avisos.html): título, uma frase e um ou dois botões.

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface BotaoDoAviso {
  rotulo: ChaveDoTexto;
  /** Sem ação, o botão só fecha o aviso. */
  run?: (() => void) | undefined;
}

export interface OpcoesDoAviso {
  titulo: ChaveDoTexto;
  texto: string;
  /** O primeiro é o amarelo, e é onde o foco começa. */
  botoes: readonly BotaoDoAviso[];
}

export function criarAviso(pai: HTMLElement, { titulo, texto, botoes }: OpcoesDoAviso) {
  const veu = criarElemento(pai, 'notice');
  veu.setAttribute('role', 'alertdialog');
  const cartao = criarElemento(veu, 'quadro notice-card');
  criarElemento(cartao, 'notice-title', 'h2').textContent = t(titulo);
  criarElemento(cartao, 'notice-text', 'p').textContent = texto;
  const linha = criarElemento(cartao, 'notice-buttons');
  const fechar = () => veu.remove();
  const criado = botoes.map(({ rotulo, run: rodar }, indice) => {
    const estilo = indice === 0 ? 'placa fixa centro amarela' : 'placa fixa centro';
    const botao = criarElemento(linha, estilo, 'button') as HTMLButtonElement;
    botao.type = 'button';
    criarElemento(botao, '', 'span').textContent = t(rotulo);
    botao.addEventListener('click', () => {
      fechar();
      rodar?.();
    });
    return botao;
  });
  // A tecla que aperta o botão não pode chegar à tela de trás.
  veu.addEventListener('keydown', (evento) => evento.stopPropagation());
  criado[0]?.focus();
  return { fechar };
}
