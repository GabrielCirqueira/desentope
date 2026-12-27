// Cidade limpa: o antes e depois de cada região e os números (art/design/telas/Final.html).
import { RAROS } from '#configuracao/raros/raros';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { formatarDuracao, formatarQuantidade } from '#interface/pecas/formatar';
import { pegarResumoDaCidade } from '#regras/conquistas/resumo-da-partida';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface TratadoresDoResultado {
  aoAndar(): void;
  aoNovoJogo(): void;
  aoMenu(): void;
}

/** O melhor tempo, e se foi esta partida que o fez. */
export interface MelhorRegistro {
  melhorEmSegundos: number | null;
  ehNovo: boolean;
}

export type Numero = readonly [value: string, label: ChaveDoTexto];

function pegarNumeros(estado: EstadoDoJogo, { ehNovo }: MelhorRegistro): readonly Numero[] {
  const resumo = pegarResumoDaCidade(estado);
  return [
    [formatarDuracao(resumo.segundos), ehNovo ? 'result.timeRecord' : 'result.time'],
    [
      t('result.squareMeters', { valor: formatarQuantidade(resumo.lodoEmMetrosQuadrados) }),
      'result.sludge',
    ],
    [formatarQuantidade(resumo.pecas), 'result.pieces'],
    [formatarQuantidade(resumo.pedidos), 'result.requests'],
    [formatarQuantidade(resumo.moedas), 'result.coins'],
    [t('find.count', { done: resumo.raros, total: RAROS.length }), 'result.rares'],
  ];
}

export interface FotosDaRegiao {
  regiao: IdDaRegiao;
  images: { antes: string; depois: string };
}

/** Os três pares, pequenos: tocar em um põe o dele no fundo, com o rodo. */
function criarPares(tela: HTMLElement, escolher: (images: FotosDaRegiao['images']) => void) {
  const linha = criarElemento(tela, 'resultado-pares');
  return (pares: readonly FotosDaRegiao[]): void => {
    linha.replaceChildren();
    for (const { regiao, images } of pares) {
      const botao = criarElemento(linha, 'resultado-par', 'button') as HTMLButtonElement;
      botao.type = 'button';
      for (const [origem, rotulo] of [
        [images.antes, 'result.before'],
        [images.depois, 'result.after'],
      ] as const) {
        const imagem = criarElemento(botao, '', 'img') as HTMLImageElement;
        imagem.src = origem;
        imagem.alt = t(rotulo);
      }
      criarElemento(botao, '', 'span').textContent = t(`region.${regiao}`);
      botao.addEventListener('click', () => escolher(images));
    }
  };
}

/** As duas fotos, o rodo no lugar do corte e o controle invisível por cima. */
export function criarComparar(tela: HTMLElement) {
  const imagem = (pai: HTMLElement, className: string, alt: string): HTMLImageElement => {
    const elemento = criarElemento(pai, className, 'img') as HTMLImageElement;
    elemento.alt = alt;
    return elemento;
  };
  const depois = imagem(tela, 'resultado-foto', t('result.after'));
  const antes = imagem(criarElemento(tela, 'resultado-sujo'), 'resultado-foto', t('result.before'));
  imagem(tela, 'resultado-rodo', '').src = '/ui/rodo.webp';
  criarElemento(tela, 'resultado-dica', 'span').textContent = t('result.drag');
  const deslizante = criarElemento(tela, 'resultado-deslizante', 'input') as HTMLInputElement;
  deslizante.type = 'range';
  deslizante.setAttribute('aria-label', t('result.drag'));
  const cortar = (): void => tela.style.setProperty('--cut', `${deslizante.value}%`);
  deslizante.addEventListener('input', cortar);
  return (images: { antes: string; depois: string }): void => {
    antes.src = images.antes;
    depois.src = images.depois;
    deslizante.value = '50';
    cortar();
  };
}

function criarBotoes(cartao: HTMLElement, tratadores: TratadoresDoResultado): HTMLButtonElement {
  const linha = criarElemento(cartao, 'resultado-botoes');
  const acrescentar = (
    estilo: string,
    rotulo: ChaveDoTexto,
    aoClique: () => void,
  ): HTMLButtonElement => {
    const botao = criarElemento(
      linha,
      `placa fixa centro ${estilo}`,
      'button',
    ) as HTMLButtonElement;
    botao.type = 'button';
    criarElemento(botao, '', 'span').textContent = t(rotulo);
    botao.addEventListener('click', aoClique);
    return botao;
  };
  const caminhada = acrescentar('amarela resultado-passear', 'result.walk', tratadores.aoAndar);
  acrescentar('resultado-nova', 'menu.newGame', tratadores.aoNovoJogo);
  acrescentar('resultado-menu', 'result.menu', tratadores.aoMenu);
  return caminhada;
}

export function escreverNumeros(lista: HTMLElement, numeros: readonly Numero[]): void {
  lista.replaceChildren();
  for (const [valor, rotulo] of numeros) {
    const item = criarElemento(lista, '');
    criarElemento(item, '', 'dt').textContent = t(rotulo);
    criarElemento(item, '', 'dd').textContent = valor;
  }
}

export function criarResultado(pai: HTMLElement, tratadores: TratadoresDoResultado) {
  const tela = criarElemento(pai, 'tela tela-de-resultado');
  tela.hidden = true;
  const comparar = criarComparar(tela);
  const pares = criarPares(tela, comparar);
  const titulo = criarElemento(tela, 'titulo resultado-titulo', 'h1');
  const agradecimento = criarElemento(tela, 'resultado-obrigado', 'p');
  const cartao = criarElemento(tela, 'quadro resultado-cartao');
  const lista = criarElemento(cartao, 'resultado-numeros', 'dl');
  const caminhada = criarBotoes(cartao, tratadores);
  return {
    fotos(todos: readonly FotosDaRegiao[]): void {
      pares(todos);
    },
    mostrar(
      estado: EstadoDoJogo,
      registro: MelhorRegistro,
      images: { antes: string; depois: string },
    ): void {
      comparar(images);
      titulo.textContent = t(estado.cidadePerfeita ? 'result.titlePerfect' : 'result.titleCity');
      agradecimento.textContent = estado.cidadePerfeita ? t('result.thanks') : '';
      agradecimento.hidden = !estado.cidadePerfeita;
      escreverNumeros(lista, pegarNumeros(estado, registro));
      tela.hidden = false;
      caminhada.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
