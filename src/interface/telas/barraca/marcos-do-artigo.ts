// O que muda no próximo marco de nível de uma ferramenta.
import {
  type IdDaFerramentaDeGari,
  NIVEIS_DA_FERRAMENTA,
} from '#configuracao/ferramentas/comum/ferramentas';
import { FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';
import { type ChaveDoTexto, t } from '#textos/textos';

/** O próximo tipo de Escovão, e a partir de que nível. */
export function proximoChao(nivel: number, nivelMaximo: number): string | null {
  const agora = FERRAMENTAS_DO_CHAO[nivel - 1]?.tipo;
  const lugar = FERRAMENTAS_DO_CHAO.findIndex(
    (ferramenta, indice) => indice >= nivel && ferramenta.tipo !== agora,
  );
  const tipo = FERRAMENTAS_DO_CHAO[lugar]?.tipo;
  if (lugar < 0 || lugar >= nivelMaximo || !tipo) return null;
  const que = t('stall.nextFloor', { ferramenta: t(`floorTool.${tipo}`) });
  return faltamPara(lugar + 1 - nivel, que);
}

/** O marco com quantos níveis faltam. */
const faltamPara = (niveis: number, que: string): string =>
  niveis === 1 ? t('stall.nextLevel', { que }) : t('stall.nextMark', { niveis, que });

/** O próximo marco que dá para comprar agora: nunca um além do limite. */
export function marcoDaFerramenta(
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
  nivelMaximo: number,
): string | null {
  const { marcos, marcosDaMarreta, marcosDoMachado, marcosDaMangueira } = NIVEIS_DA_FERRAMENTA;
  const proprios: Partial<Record<IdDaFerramentaDeGari, readonly number[]>> = {
    sledgehammer: marcosDaMarreta,
    axe: marcosDoMachado,
    hose: marcosDaMangueira,
  };
  const marca = (proprios[ferramenta] ?? marcos).find((candidato) => {
    const conhecido = candidato > 10 || ferramenta !== 'scrubber';
    return candidato > nivel && candidato <= nivelMaximo && conhecido;
  });
  return marca
    ? faltamPara(marca - nivel, t(`toolMilestone.${ferramenta}.${marca}` as ChaveDoTexto))
    : null;
}
