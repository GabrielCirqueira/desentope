// Uma linha do cartão: o ícone da situação, o texto e o detalhe à direita.
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { iconeDaSituacao } from '#interface/pecas/icone-da-situacao';
import type { SituacaoDaMissao } from '#regras/missoes/estado-das-missoes';

export function criarLinhaDaMissao(pai: HTMLElement) {
  const linha = criarElemento(pai, 'linha-missao');
  const icone = criarElemento(linha, 'missao-icone', 'span');
  const texto = criarTexto(linha, 'missao-texto', 'span');
  const detalhe = criarTexto(linha, 'missao-detalhe', 'span');
  let quem = '';
  let mostrada: SituacaoDaMissao | null = null;
  let vez = false;
  return {
    esconder(): void {
      linha.hidden = true;
      quem = '';
    },
    escrever(
      id: string,
      situacao: SituacaoDaMissao,
      nome: string,
      { detalhe: aoLado, daVez }: { detalhe: string; daVez: boolean },
    ): void {
      linha.hidden = false;
      texto.set(nome);
      detalhe.set(aoLado);
      if (situacao !== mostrada) {
        icone.innerHTML = iconeDaSituacao(situacao);
        linha.dataset.situacao = situacao;
        mostrada = situacao;
      }
      if (daVez !== vez) linha.classList.toggle('da-vez', daVez);
      vez = daVez;
      if (id === quem) return;
      quem = id;
      // Linha de outra coisa: entra de novo, em vez de só trocar de texto.
      linha.classList.remove('entra');
      void linha.offsetWidth;
      linha.classList.add('entra');
    },
  };
}
