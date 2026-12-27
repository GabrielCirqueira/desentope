// Praça limpa: o antes e o depois grandes, os números dela e o caminho da Feira.
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import { RAROS } from '#configuracao/raros/raros';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { formatarDinheiro, formatarDuracao, formatarQuantidade } from '#interface/pecas/formatar';
import { criarComparar, escreverNumeros, type Numero } from '#interface/telas/progresso/resultado';
import { pegarResumoDaPraca } from '#regras/final/resumo-da-praca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface TratadoresDaPraca {
  aoFeira(): void;
  aoFicar(): void;
}

function pegarNumeros(estado: EstadoDoJogo): readonly Numero[] {
  const resumo = pegarResumoDaPraca(estado);
  const numeros: Numero[] = [
    [formatarDuracao(resumo.segundos), 'result.time'],
    [formatarQuantidade(resumo.pecas), 'result.pieces'],
    [t('find.count', { done: resumo.raros, total: RAROS.length }), 'result.rares'],
    [t('hud.money', { valor: formatarDinheiro(resumo.ganhoEmDinheiro) }), 'result.earned'],
  ];
  const area = dadosDaRegiao('plaza').areas[resumo.melhorArea];
  if (area) numeros.push([t(`layer.${area.id as IdDoMaterial}`), 'result.bestArea']);
  return numeros;
}

export function criarResultadoDaPraca(pai: HTMLElement, tratadores: TratadoresDaPraca) {
  const tela = criarElemento(pai, 'tela tela-de-resultado tela-da-praca');
  tela.hidden = true;
  const comparar = criarComparar(tela);
  criarElemento(tela, 'titulo resultado-titulo', 'h1').textContent = t('result.title');
  const cartao = criarElemento(tela, 'quadro resultado-cartao');
  const lista = criarElemento(cartao, 'resultado-numeros', 'dl');
  const linha = criarElemento(cartao, 'resultado-botoes');
  const acrescentar = (estilo: string, rotulo: ChaveDoTexto, aoClique: () => void) => {
    const botao = criarElemento(linha, `placa fixa centro ${estilo}`, 'button');
    (botao as HTMLButtonElement).type = 'button';
    criarElemento(botao, '', 'span').textContent = t(rotulo);
    botao.addEventListener('click', aoClique);
    return botao;
  };
  const feira = acrescentar('amarela resultado-passear', 'result.toMarket', tratadores.aoFeira);
  acrescentar('resultado-ficar', 'result.stay', tratadores.aoFicar);
  return {
    mostrar(estado: EstadoDoJogo, imagens: { antes: string; depois: string }): void {
      comparar(imagens);
      escreverNumeros(lista, pegarNumeros(estado));
      tela.hidden = false;
      feira.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
