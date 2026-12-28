// O que a barraca ganhou desde o último passo: ferramenta que liberou e teto de nível que subiu.
import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import {
  estaLiberada,
  pegarCustoDaFerramenta,
  possuiFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import { limiteDoNivelDaFerramenta } from '#regras/ferramentas/comum/teto-do-nivel';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O que já foi visto; não vai para o arquivo, para abrir o jogo sem repetir o aviso. */
export interface ParteDaBarraca {
  /** Nulo até o primeiro passo. */
  vistoNaBarraca: { liberadas: number; tetos: number } | null;
}

/** A primeira que liberou nesta partida, a pessoa ainda não tem e o dinheiro cobre. */
export function temFerramentaParaBuscar(estado: EstadoDoJogo): boolean {
  const { liberacao } = dadosDe(estado).ferramentas;
  return IDS_DAS_FERRAMENTAS_DE_GARI.some(
    (id) =>
      liberacao[id] !== undefined &&
      !possuiFerramenta(estado.ferramentas, id) &&
      estaLiberada(estado, id) &&
      estado.dinheiro >= (pegarCustoDaFerramenta(estado, id) ?? Number.POSITIVE_INFINITY),
  );
}

/** Um aviso só para tudo que mudou junto. Fica por último no passo. */
export function avisarLiberacoes(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const { liberacao, tetos } = dadosDe(estado).ferramentas;
  if (!tetos) return;
  const liberadas = IDS_DAS_FERRAMENTAS_DE_GARI.filter(
    (id) => liberacao[id] !== undefined && estaLiberada(estado, id),
  );
  let soma = 0;
  for (const id of IDS_DAS_FERRAMENTAS_DE_GARI) soma += limiteDoNivelDaFerramenta(estado, id);
  const visto = estado.vistoNaBarraca;
  estado.vistoNaBarraca = { liberadas: liberadas.length, tetos: soma };
  if (!visto) return;
  // Liberada não fecha: as novas são as do fim da lista, na ordem da barra.
  const novas = liberadas.slice(visto.liberadas);
  const subiuONivel = soma > visto.tetos;
  if (novas.length > 0 || subiuONivel)
    eventos.push({ type: 'barracaComNovidade', ferramentas: novas, subiuONivel });
}
