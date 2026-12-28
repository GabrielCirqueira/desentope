// Por que a ferramenta usada não tirou nada: uma causa só, a primeira que vale.
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { espacoDoCarrinho } from '#regras/feira/carga-do-carrinho';
import { podeBeLavado, tiraDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { melhorFerramenta } from '#regras/ferramentas/comum/sugestao';
import { quantidadeDeRastelos } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** Mochila cheia, lama em volta, áreas por limpar, ou a ferramenta que o alvo pede. */
export type Recusa = 'full' | 'mud' | 'areas' | IdDaFerramentaDeGari;

function ehSemEspaco(estado: EstadoDoJogo, alvo: Alvo | undefined): boolean {
  // Com a mochila cheia, a ferramenta de chão só arrasta o lixo.
  if (estado.ferramentaDoChao.empurrando) return true;
  if (!alvo || !REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos) return false;
  if (estado.ferramentas.segurado === 'rake' && quantidadeDeRastelos(estado) > 0) return false;
  const { capacidade } = pegarNumerosDe(estado);
  return pegarEspacoLivre(estado, capacidade) + espacoDoCarrinho(estado) === 0;
}

export function motivoDaRecusa(estado: EstadoDoJogo): Recusa | null {
  const mirado = estado.alvos[estado.alvoDaMira];
  const alvo = mirado && mirado.pecasRestantes > 0 ? mirado : undefined;
  if (ehSemEspaco(estado, alvo)) return 'full';
  if (!alvo) return null;
  const { segurado } = estado.ferramentas;
  if (segurado === 'hose' && podeBeLavado(alvo)) return null;
  if (!tiraDaFerramenta(estado, segurado, alvo)) return melhorFerramenta(estado, alvo);
  if (alvo.tipo === 'drain' && raloRestanteParaLimpo(estado, alvo.area) > 0) return 'mud';
  return areasParaLiberar(estado, alvo) > 0 ? 'areas' : null;
}
