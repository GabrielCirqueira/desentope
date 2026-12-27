// O nome de uma área. Na praça é o material dela; na feira e no parque, os dois: "Madeira e metal".
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { t } from '#textos/textos';

export function nomeDaArea(regiao: IdDaRegiao, indice: number): string {
  const area = dadosDaRegiao(regiao).areas[indice];
  if (!area) return '';
  const primeiro = t(`layer.${area.id}`);
  if (regiao === 'plaza' || !area.second) return primeiro;
  return t('layer.two', { primeiro, segundo: t(`layer.${area.second}`).toLowerCase() });
}
