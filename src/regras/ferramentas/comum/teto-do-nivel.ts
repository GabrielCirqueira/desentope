// Até que nível dá para comprar agora: sobe conforme a cidade avança e nunca volta.
import {
  type IdDaFerramentaDeGari,
  LIMITES_DO_NIVEL_DA_FERRAMENTA,
} from '#configuracao/ferramentas/comum/ferramentas';
import { AREAS_DO_SEGUNDO_PONTO } from '#configuracao/ferramentas/comum/tetos';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { areasProntas } from '#regras/regioes/portoes';

const chegou = (estado: EstadoDoJogo, regiao: IdDaRegiao): boolean =>
  estado.regiao === regiao || estado.lugaresDaRegiao[regiao] !== undefined;

/** Em qual dos seis pontos da cidade a pessoa está, de 0 a 5. */
function pontoDaCidade(estado: EstadoDoJogo): number {
  const depois = (regiao: IdDaRegiao): number =>
    Number(areasProntas(estado, regiao) >= AREAS_DO_SEGUNDO_PONTO[regiao]);
  if (chegou(estado, 'park')) return 4 + depois('park');
  return chegou(estado, 'market') ? 2 + depois('market') : depois('plaza');
}

export function limiteDoNivelDaFerramenta(
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
): number {
  const teto = dadosDe(estado).ferramentas.tetos?.[ferramenta]?.[pontoDaCidade(estado)];
  if (teto !== undefined) return teto;
  if (estado.regioesAbertas.includes('park')) return LIMITES_DO_NIVEL_DA_FERRAMENTA.park;
  return estado.regioesAbertas.includes('market')
    ? LIMITES_DO_NIVEL_DA_FERRAMENTA.market
    : LIMITES_DO_NIVEL_DA_FERRAMENTA.plaza;
}
