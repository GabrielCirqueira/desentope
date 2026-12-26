// O concreto da praça espera (D8): montes e objetos grandes dele só saem com 4 áreas limpas.
import { TRAVA_DA_AREA } from '#configuracao/lixo/areas-da-praca';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';

const estaPesado = (alvo: Alvo): boolean => alvo.tipo === 'pile' || alvo.tipo === 'big';

/** Partida antiga em que a pessoa já tinha mexido ali: continua livre. */
export function foiMexido(alvos: readonly Alvo[]): boolean {
  return alvos.some(
    (alvo) =>
      alvo.area === TRAVA_DA_AREA.area &&
      estaPesado(alvo) &&
      (alvo.pecasRestantes < alvo.pecas || alvo.dano > 0),
  );
}

/** Quantas áreas ainda faltam limpar para mexer neste alvo; 0 se está livre. */
export function areasParaLiberar(estado: EstadoDoJogo, alvo: Alvo): number {
  if (estado.regiao !== 'plaza' || estado.travaErguida) return 0;
  if (alvo.area !== TRAVA_DA_AREA.area || !estaPesado(alvo)) return 0;
  let pronto = 0;
  for (const area of estado.areas) if (area.done) pronto += 1;
  return Math.max(0, TRAVA_DA_AREA.areasNecessarias - pronto);
}
