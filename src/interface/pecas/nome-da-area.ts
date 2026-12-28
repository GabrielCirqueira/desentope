// O nome de uma área: o material dela, ou os dois: "Madeira e metal".
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { t } from '#textos/textos';

export function nomeDaArea(versaoDoMapa: number, regiao: IdDaRegiao, indice: number): string {
  const area = dadosDaRegiao(regiao, versaoDoMapa).areas[indice];
  if (!area) return '';
  const primeiro = t(`layer.${area.id}`);
  if (!area.second) return primeiro;
  return t('layer.two', { primeiro, segundo: t(`layer.${area.second}`).toLowerCase() });
}
