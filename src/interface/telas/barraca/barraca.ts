// A barraca (art/design/telas/Barraca.html): à esquerda o que há, à direita o escolhido.

import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro } from '#interface/pecas/formatar';
import { criarDetalheDaLoja } from '#interface/telas/barraca/artigo-escolhido';
import {
  ITENS_DA_FERRAMENTA,
  ITENS_DA_PESSOA,
  type ItemId,
  pegarItemDaLoja,
} from '#interface/telas/barraca/artigos';
import type { Fechado } from '#interface/telas/barraca/estado-do-artigo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface TratadoresDaLoja {
  aoComprar(melhoria: IdDaMelhoria): void;
  aoComprarFerramenta(ferramenta: IdDaFerramentaDeGari): void;
  aoFechar(): void;
}

export interface Loja {
  abrir(estado: EstadoDoJogo): void;
  esconder(): void;
  /** Depois de uma compra. */
  atualizar(estado: EstadoDoJogo): void;
}

/** No alto: o título de um lado, o dinheiro e o Fechar do outro. */
function criarCabecalho(tela: HTMLElement, aoFechar: () => void) {
  criarElemento(tela, 'titulo barraca-titulo', 'h1').textContent = t('shop.title');
  const lado = criarElemento(tela, 'barraca-lado');
  const dinheiro = criarElemento(lado, 'barraca-dinheiro');
  const fechar = criarElemento(lado, 'placa fixa barraca-fechar', 'button') as HTMLButtonElement;
  fechar.type = 'button';
  criarElemento(fechar, '', 'span').textContent = t('shop.close');
  fechar.addEventListener('click', aoFechar);
  return dinheiro;
}

/** As vantagens das lojas já reabertas, numa linha só. */
function mostrarVantagens(caixa: HTMLElement, estado: EstadoDoJogo): void {
  const linhas = dadosDe(estado)
    .lojas.filter((_, indice) => estado.reabertura.shopOpen[indice])
    .map((loja) => t(`perk.${loja.vantagem}` as ChaveDoTexto));
  caixa.textContent = linhas.length > 0 ? `${t('shop.perks')}: ${linhas.join(' · ')}` : '';
  caixa.hidden = linhas.length === 0;
}

/** Só a próxima a liberar diz o que falta. */
const textoDoFechado = (fechado: Fechado): string => (fechado.longe ? '' : fechado.frase);

function textoDoPreco(custo: number | null, temMais: boolean): string {
  if (custo !== null) return t('hud.money', { valor: formatarDinheiro(custo) });
  return t(temMais ? 'shop.maxHere' : 'shop.max');
}

/** Um quadradinho da esquerda: desenho, nome e preço. */
function criarLadrilho(pai: HTMLElement, id: ItemId, aoEscolher: () => void, aoToque: () => void) {
  const botao = criarElemento(pai, 'artigo', 'button') as HTMLButtonElement;
  botao.type = 'button';
  const imagem = criarElemento(botao, '', 'img') as HTMLImageElement;
  imagem.alt = '';
  const nome = criarElemento(botao, 'artigo-nome', 'span');
  const preco = criarElemento(botao, 'artigo-preco', 'span');
  const cadeado = criarElemento(botao, 'artigo-cadeado', 'img') as HTMLImageElement;
  cadeado.src = '/icons/ui-lock.svg';
  cadeado.alt = '';
  // O foco já escolhe: com as setas ou o controle, a direita acompanha.
  botao.addEventListener('focus', aoEscolher);
  botao.addEventListener('click', aoToque);
  return {
    id,
    button: botao,
    atualizar(estado: EstadoDoJogo, escolhido: boolean): void {
      const item = pegarItemDaLoja(estado, id);
      const { fechado } = item;
      const latinha = !fechado && item.custo !== null && estado.dinheiro >= item.custo;
      imagem.src = item.imagem;
      nome.textContent = fechado?.longe ? '' : item.nome;
      preco.textContent = fechado
        ? textoDoFechado(fechado)
        : textoDoPreco(item.custo, item.temMais);
      cadeado.hidden = !fechado;
      botao.classList.toggle('pode', latinha);
      botao.classList.toggle('nao-tem', !item.possuido);
      botao.classList.toggle('fechado', fechado !== null);
      botao.classList.toggle('longe', fechado?.longe ?? false);
      botao.setAttribute('aria-pressed', String(escolhido));
    },
  };
}

export function criarLoja(pai: HTMLElement, tratadores: TratadoresDaLoja): Loja {
  const tela = criarElemento(pai, 'barraca');
  tela.hidden = true;
  const dinheiro = criarCabecalho(tela, tratadores.aoFechar);
  const lista = criarElemento(tela, 'artigos');
  let escolhido: ItemId = 'scrubber';
  let mostrado: EstadoDoJogo | null = null;

  const comprar = (): void => {
    if (escolhido === 'scrubber') tratadores.aoComprar('size');
    else if ((ITENS_DA_FERRAMENTA as readonly ItemId[]).includes(escolhido))
      tratadores.aoComprarFerramenta(escolhido as IdDaFerramentaDeGari);
    else tratadores.aoComprar(escolhido as IdDaMelhoria);
  };
  const detalhe = criarDetalheDaLoja(tela, comprar);
  const vantagens = criarElemento(tela, 'barraca-vantagens');

  const desenhar = (estado: EstadoDoJogo): void => {
    mostrado = estado;
    dinheiro.textContent = t('hud.money', { valor: formatarDinheiro(estado.dinheiro) });
    mostrarVantagens(vantagens, estado);
    for (const ladrilho of ladrilhos) ladrilho.atualizar(estado, ladrilho.id === escolhido);
    detalhe.atualizar(pegarItemDaLoja(estado, escolhido), estado.dinheiro);
  };
  const escolher = (id: ItemId): void => {
    escolhido = id;
    if (mostrado) desenhar(mostrado);
  };
  /** Apertar escolhe; apertar o já escolhido leva ao botão de comprar. */
  const toque = (id: ItemId): void => {
    if (id === escolhido) detalhe.comprarDoFoco();
    else escolher(id);
  };
  const agrupar = (titulo: ChaveDoTexto, className: string, ids: readonly ItemId[]) => {
    criarElemento(lista, 'artigos-titulo', 'h2').textContent = t(titulo);
    const linha = criarElemento(lista, className);
    return ids.map((id) =>
      criarLadrilho(
        linha,
        id,
        () => escolher(id),
        () => toque(id),
      ),
    );
  };
  const ladrilhos = [
    ...agrupar('stall.tools', 'grade ferramentas-grade', ITENS_DA_FERRAMENTA),
    ...agrupar('stall.you', 'grade', ITENS_DA_PESSOA),
  ];

  return {
    abrir(estado) {
      tela.hidden = false;
      desenhar(estado);
      ladrilhos.find((ladrilho) => ladrilho.id === escolhido)?.button.focus();
    },
    esconder() {
      tela.hidden = true;
    },
    atualizar(estado) {
      desenhar(estado);
      detalhe.comemorar();
    },
  };
}
