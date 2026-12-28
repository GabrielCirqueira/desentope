// O que muda na lama de uma região para outra: cor, restos por cima e quanto ela cobre os montes.
import {
  CAPA_MAXIMA,
  DESTAQUE_DOS_MONTES,
  TEM_RESTOS_NA_LAMA,
  TOM_DO_LODO,
} from '#configuracao/regioes/aparencia-das-regioes';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { UNIFORMES_DO_LODO as LODO } from '#desenho/lodo/lama/leitura-da-lama';

export function mostrarLamaDaRegiao(regiao: IdDaRegiao): void {
  const [r, g, b] = TOM_DO_LODO[regiao];
  LODO.uSludgeTint.value.set(r, g, b);
  LODO.uCapaMaxima.value = CAPA_MAXIMA[regiao];
  LODO.uDestaque.value = DESTAQUE_DOS_MONTES[regiao];
  LODO.uRestos.value = TEM_RESTOS_NA_LAMA[regiao] ? 1 : 0;
  LODO.uGrass.value = regiao === 'park' ? 1 : 0;
}
