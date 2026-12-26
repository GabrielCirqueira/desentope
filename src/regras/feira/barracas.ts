// As barracas da feira: cada uma montada ajuda em algo, em qualquer região.
import {
  ACOES_DO_LUGAR,
  VANTAGEM_DA_BARRACA,
} from '#configuracao/regioes/o-que-fazer-nos-lugares-vazios';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Quais conserto/montagem da feira estão feitos, esteja a pessoa onde estiver. */
function feiraPronta(estado: EstadoDoJogo): readonly boolean[] {
  const reabertura =
    estado.regiao === 'market' ? estado.reabertura : estado.lugaresDaRegiao.market?.reabertura;
  return reabertura?.consertado ?? [];
}

/** Quanto o material paga a mais por causa das barracas de fruta e de peixe montadas. */
export function venderFator(estado: EstadoDoJogo, material: string): number {
  const pronto = feiraPronta(estado);
  let fator = 1;
  for (const [indice, regras] of dadosDaRegiao('market').consertos.entries()) {
    const vantagem = ACOES_DO_LUGAR[regras.idDoLugar ?? '']?.vantagem;
    if (
      pronto[indice] === true &&
      vantagem?.tipo === 'sell' &&
      vantagem.materials.includes(material)
    ) {
      fator += VANTAGEM_DA_BARRACA.parteDoBonusDaVenda;
    }
  }
  return fator;
}

/** Quanto se anda mais depressa por causa das barracas de pastel montadas. */
export function andarFator(estado: EstadoDoJogo): number {
  const pronto = feiraPronta(estado);
  let fator = 1;
  for (const [indice, regras] of dadosDaRegiao('market').consertos.entries()) {
    const vantagem = ACOES_DO_LUGAR[regras.idDoLugar ?? '']?.vantagem;
    if (pronto[indice] === true && vantagem?.tipo === 'walk')
      fator += VANTAGEM_DA_BARRACA.parteDoBonusDaCaminhada;
  }
  return fator;
}
