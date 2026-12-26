// Decide o nível de imagem.
import { NIVEIS_DA_QUALIDADE, type NivelDaQualidade } from '#configuracao/qualidade/niveis';

/** Qual nível usar: o que a pessoa escolheu, ou, no automático, pelo nome da placa. */
export function resolverNivel(escolha: string, desenhistaDoPrograma: boolean): NivelDaQualidade {
  const escolhido = NIVEIS_DA_QUALIDADE.find((nivel) => nivel === escolha);
  if (escolhido) return escolhido;
  return desenhistaDoPrograma ? 'light' : 'normal';
}

/** O nível logo abaixo, ou null se já é o mais baixo. */
export function nivelBaixo(nivel: NivelDaQualidade): NivelDaQualidade | null {
  return NIVEIS_DA_QUALIDADE[NIVEIS_DA_QUALIDADE.indexOf(nivel) - 1] ?? null;
}
