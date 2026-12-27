// Uma linha do caderno: o ícone da situação, o nome, o detalhe e o que vai do lado direito.
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { iconeDaSituacao } from '#interface/pecas/icone-da-situacao';
import type { SituacaoDaMissao } from '#regras/missoes/estado-das-missoes';

interface TextosDaLinha {
  nome: string;
  /** O que dá para sempre, ou o que falta. */
  detalhe: string;
  lado: string;
  situacao: SituacaoDaMissao;
}

export function criarLinha(corpo: HTMLElement, textos: TextosDaLinha): HTMLElement {
  const linha = criarElemento(corpo, 'caderno-linha');
  linha.dataset.situacao = textos.situacao;
  criarElemento(linha, 'missao-icone', 'span').innerHTML = iconeDaSituacao(textos.situacao);
  const meio = criarElemento(linha, 'caderno-meio');
  criarElemento(meio, 'caderno-nome').textContent = textos.nome;
  criarElemento(meio, 'caderno-detalhe').textContent = textos.detalhe;
  criarElemento(linha, 'caderno-lado').textContent = textos.lado;
  return linha;
}
