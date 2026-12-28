// Praça, Feira ou Parque limpos: o antes e o depois grandes, os números e o passo seguinte.

import { RAROS } from '#configuracao/raros/raros';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro, formatarDuracao, formatarQuantidade } from '#interface/pecas/formatar';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import { criarComparar, escreverNumeros, type Numero } from '#interface/telas/progresso/resultado';
import { pegarResumoDaPraca } from '#regras/final/resumo-da-praca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ehRegiaoAberta, precoDoPortao } from '#regras/regioes/portoes';
import { t } from '#textos/textos';

export interface TratadoresDaPraca {
  /** O botão amarelo, conforme a região: ir à Feira, ir ao Parque ou ver a cidade. */
  aoSeguir(): void;
  aoFicar(): void;
}

const TITULOS = {
  plaza: 'result.title',
  market: 'result.titleMarket',
  park: 'result.titlePark',
} as const;

function textoDeSeguir(estado: EstadoDoJogo): string {
  if (estado.regiao === 'plaza') return t('result.toMarket');
  if (estado.regiao === 'park') return t('result.seeCity');
  if (ehRegiaoAberta(estado, 'park')) return t('result.toPark');
  return t('result.toParkPaying', { preco: formatarDinheiro(precoDoPortao(estado, 'park')) });
}

function pegarNumeros(estado: EstadoDoJogo): readonly Numero[] {
  const resumo = pegarResumoDaPraca(estado);
  const numeros: Numero[] = [
    [formatarDuracao(resumo.segundos), 'result.time'],
    [formatarQuantidade(resumo.pecas), 'result.pieces'],
    [t('find.count', { done: resumo.raros, total: RAROS.length }), 'result.rares'],
    [t('hud.money', { valor: formatarDinheiro(resumo.ganhoEmDinheiro) }), 'result.earned'],
  ];
  // Partida que já chegou limpa não tem tempo por área.
  if (resumo.melhorArea >= 0)
    numeros.push([
      nomeDaArea(estado.versaoDoMapa, estado.regiao, resumo.melhorArea),
      'result.bestArea',
    ]);
  return numeros;
}

export function criarResultadoDaPraca(pai: HTMLElement, tratadores: TratadoresDaPraca) {
  const tela = criarElemento(pai, 'tela tela-de-resultado tela-da-praca');
  tela.hidden = true;
  const comparar = criarComparar(tela);
  const titulo = criarElemento(tela, 'titulo resultado-titulo', 'h1');
  const cartao = criarElemento(tela, 'quadro resultado-cartao');
  const lista = criarElemento(cartao, 'resultado-numeros', 'dl');
  const linha = criarElemento(cartao, 'resultado-botoes');
  const acrescentar = (estilo: string, aoClique: () => void) => {
    const botao = criarElemento(linha, `placa fixa centro ${estilo}`, 'button');
    (botao as HTMLButtonElement).type = 'button';
    botao.addEventListener('click', aoClique);
    return { botao, rotulo: criarElemento(botao, '', 'span') };
  };
  const seguir = acrescentar('amarela resultado-passear', tratadores.aoSeguir);
  const ficar = acrescentar('resultado-ficar', tratadores.aoFicar);
  return {
    mostrar(estado: EstadoDoJogo, imagens: { antes: string; depois: string }): void {
      titulo.textContent = t(TITULOS[estado.regiao]);
      seguir.rotulo.textContent = textoDeSeguir(estado);
      ficar.rotulo.textContent = t(estado.regiao === 'plaza' ? 'result.stay' : 'result.stayHere');
      comparar(imagens);
      escreverNumeros(lista, pegarNumeros(estado));
      tela.hidden = false;
      seguir.botao.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
