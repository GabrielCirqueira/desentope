// Por que um artigo está fechado, e onde saem os níveis que ainda não dá para comprar.
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import type { ItemId } from '#interface/telas/barraca/artigos';
import { faltaParaLiberar } from '#regras/ferramentas/comum/posse-e-troca';
import type { ProximoTeto } from '#regras/ferramentas/comum/teto-do-nivel';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface Fechado {
  frase: string;
  /** Não é a próxima a liberar: aparece só a silhueta, sem nome. */
  longe: boolean;
}

export function fechadoDaFerramenta(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  emOrdem: readonly IdDaFerramentaDeGari[],
): Fechado | null {
  const falta = faltaParaLiberar(estado, ferramenta);
  if (!falta) return null;
  const proxima = emOrdem.find((id) => faltaParaLiberar(estado, id) !== null);
  let frase: string;
  if (falta.semRegiao) frase = t(`stall.opens.${falta.regiao}`);
  else if (falta.faltam === 1) frase = t('stall.areaLeft');
  else frase = t('stall.areasLeft', { faltam: falta.faltam });
  return { frase, longe: proxima !== ferramenta };
}

/** A linha embaixo do limite: em que rua, ou com quantas áreas, saem mais níveis. */
export function ondeSaemMais(proximo: ProximoTeto | null): string | null {
  if (!proximo) return null;
  return proximo.areas > 0
    ? t('stall.moreAreas', { areas: proximo.areas })
    : t(`stall.moreIn.${proximo.regiao}`);
}

/** Na partida antiga o gancho e a pá tiram mais coisa do que na nova. */
export function paraQueServe(estado: EstadoDoJogo, id: ItemId): string {
  const antiga = estado.versaoDoMapa < 2 && (id === 'shovel' || id === 'hook');
  return antiga ? t(`stall.${id}.forOld`) : t(`stall.${id}.for` as ChaveDoTexto);
}
