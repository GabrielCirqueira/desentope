// A mancha que encolhe ao ser lavada.
import { LAVAGEM } from '#configuracao/lixo/tipos-de-alvo';
import { lavarProgresso } from '#regras/ferramentas/mangueira/lavar';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import { type DadosDaRegiao, dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const PRACA = dadosDaRegiao('plaza');

/** O tamanho da mancha: encolhe das bordas para o centro, até `minScale`, enquanto sai. */
export function escalaDaSujeira(alvo: Alvo, dados: DadosDaRegiao = PRACA): number {
  return 1 - (1 - LAVAGEM.escalaMinima) * Math.min(1, lavarProgresso(dados, alvo));
}

/** Manchas que acabaram de sair: somem em `vanishSeconds`, saindo do tamanho em que ficaram. */
export function criarEsmaecimentoDaSujeira() {
  const esquerda = new Map<number, number>();
  return {
    comecar(indice: number): void {
      esquerda.set(indice, LAVAGEM.sumicoEmSegundos);
    },
    ativo: (indice: number): boolean => esquerda.has(indice),
    /** O tamanho de uma mancha que está sumindo, ou null se ela não está. */
    escalar(indice: number): number | null {
      const segundos = esquerda.get(indice);
      return segundos === undefined
        ? null
        : LAVAGEM.escalaMinima * (segundos / LAVAGEM.sumicoEmSegundos);
    },
    atualizar(dtEmSegundos: number): void {
      for (const [indice, segundos] of esquerda) {
        if (segundos - dtEmSegundos <= 0) esquerda.delete(indice);
        else esquerda.set(indice, segundos - dtEmSegundos);
      }
    },
    limpar(): void {
      esquerda.clear();
    },
  };
}

export type EsmaecimentoDaSujeira = ReturnType<typeof criarEsmaecimentoDaSujeira>;
