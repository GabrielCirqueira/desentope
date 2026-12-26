// Como jogar: cinco páginas com quatro passos cada, e os botões (art/design/telas/Ajuda.html).

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { type ChaveDoTexto, t } from '#textos/textos';

export type AbaDaAjuda = 'keyboard' | 'pad';

const PAGINAS = ['clean', 'missions', 'plaza', 'market', 'park'] as const;
type PaginaDaAjuda = (typeof PAGINAS)[number];

/** Os passos de cada página: a foto `ajuda-<n>` e os textos `help.step<n>`. */
const PASSOS = {
  clean: [1, 2, 3, 4],
  missions: [17, 18, 19, 20],
  plaza: [5, 6, 7, 8],
  market: [9, 10, 11, 12],
  park: [13, 14, 15, 16],
} as const;

/** O nome do botão de cada aparelho dentro dos textos. */
const NOMES: Record<AbaDaAjuda, Record<'use' | 'click' | 'map' | 'book', ChaveDoTexto>> = {
  keyboard: { use: 'key.interact', click: 'key.click', map: 'key.map', book: 'key.missions' },
  pad: { use: 'pad.x', click: 'pad.rt', map: 'pad.view', book: 'pad.down' },
};

const BOTOES: Record<AbaDaAjuda, readonly (readonly [readonly ChaveDoTexto[], ChaveDoTexto])[]> = {
  keyboard: [
    [['key.w', 'key.a', 'key.s', 'key.d'], 'help.walk'],
    [['key.run'], 'help.run'],
    [['key.space'], 'help.jump'],
    [['key.crouch', 'key.ctrl'], 'help.slide'],
    [['key.click'], 'help.clean'],
    [['key.interact'], 'help.upgrades'],
    [['key.tools'], 'help.toolsKeys'],
    [['key.map'], 'help.map'],
    [['key.missions'], 'help.missions'],
    [['key.pause'], 'help.pause'],
  ],
  pad: [
    [['pad.leftStick'], 'help.walk'],
    [['pad.rightStick'], 'help.look'],
    [['pad.rt'], 'help.clean'],
    [['pad.a'], 'help.jump'],
    [['pad.b'], 'help.slide'],
    [['pad.l3'], 'help.run'],
    [['pad.x'], 'help.upgrades'],
    [['pad.lb', 'pad.rb'], 'help.toolsKeys'],
    [['pad.view'], 'help.map'],
    [['pad.down'], 'help.missions'],
    [['pad.menu'], 'help.pause'],
  ],
};

function desenharPassos(linha: HTMLElement, pagina: PaginaDaAjuda, aparelho: AbaDaAjuda): void {
  linha.replaceChildren();
  const nomes = NOMES[aparelho];
  const palavras = {
    uso: t(nomes.use),
    clique: t(nomes.click),
    map: t(nomes.map),
    caderno: t(nomes.book),
  };
  for (const [indice, passo] of PASSOS[pagina].entries()) {
    const cartao = criarElemento(linha, 'ajuda-passo');
    const foto = criarElemento(cartao, '', 'img') as HTMLImageElement;
    foto.src = `/ui/ajuda-${passo}.webp`;
    foto.alt = '';
    const cabeca = criarElemento(cartao, 'ajuda-passo-topo');
    criarElemento(cabeca, 'ajuda-passo-numero', 'span').textContent = String(indice + 1);
    criarElemento(cabeca, '', 'h2').textContent = t(`help.step${passo}`);
    criarElemento(cartao, '', 'p').textContent = t(`help.step${passo}Text`, palavras);
  }
}

function criarBotao(pai: HTMLElement, className: string, rotulo: string): HTMLButtonElement {
  const botao = criarElemento(pai, className, 'button') as HTMLButtonElement;
  botao.type = 'button';
  botao.textContent = rotulo;
  return botao;
}

export function criarAjuda(pai: HTMLElement, aoFundo: () => void) {
  const tela = criarElemento(pai, 'tela tela-de-ajuda');
  tela.hidden = true;
  criarElemento(tela, 'titulo tela-titulo', 'h1').textContent = t('menu.help');
  const fundo = criarBotao(tela, 'placa fixa centro tela-voltar', t('screen.back'));
  fundo.addEventListener('click', aoFundo);
  let aparelho: AbaDaAjuda = 'keyboard';
  let pagina: PaginaDaAjuda = 'clean';
  const abasDaPagina = criarElemento(tela, 'opcoes-abas ajuda-paginas');
  const linha = criarElemento(tela, 'ajuda-passos');
  const abas = criarElemento(tela, 'opcoes-abas ajuda-abas');
  const corpo = criarElemento(tela, 'quadro com-abas ajuda-corpo');

  const paginas = PAGINAS.map((id) => {
    const botao = criarBotao(abasDaPagina, 'aba', t(`help.page.${id}`));
    botao.addEventListener('click', () => girar(id));
    return { id, button: botao };
  });
  const girar = (id: PaginaDaAjuda): void => {
    pagina = id;
    desenharPassos(linha, pagina, aparelho);
    for (const item of paginas) item.button.setAttribute('aria-selected', String(item.id === id));
  };

  const escolher = (id: AbaDaAjuda): void => {
    aparelho = id;
    girar(pagina);
    corpo.replaceChildren();
    for (const [chaves, rotulo] of BOTOES[id]) {
      const item = criarElemento(corpo, 'ajuda-botao');
      for (const chave of chaves) criarElemento(item, 'tecla', 'span').textContent = t(chave);
      criarElemento(item, '', 'span').textContent = t(rotulo);
    }
    for (const item of botoes) item.button.setAttribute('aria-selected', String(item.id === id));
  };
  const botoes = (['keyboard', 'pad'] as const).map((id) => {
    const botao = criarBotao(abas, 'aparelho', t(`help.tab.${id}`));
    botao.addEventListener('click', () => escolher(id));
    return { id, button: botao };
  });

  return {
    pick: escolher,
    mostrar(aba: AbaDaAjuda, regioesAbertas: readonly string[] = []): void {
      pagina = 'clean';
      escolher(aba);
      // A feira e o parque só entram na ajuda depois de abertos.
      for (const { id, button: botao } of paginas)
        botao.hidden = (id === 'market' || id === 'park') && !regioesAbertas.includes(id);
      tela.hidden = false;
      fundo.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
