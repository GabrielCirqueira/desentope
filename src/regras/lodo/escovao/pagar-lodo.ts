// O dinheiro do lodo, pago na hora.

import { FERRAMENTA_DO_CHAO } from '#configuracao/lodo/escovoes';
import { LODO } from '#configuracao/lodo/lodo';
import { apagar, type Pincelada } from '#regras/lodo/apagar-lodo';
import type { BlocoFechado } from '#regras/lodo/fechar-bloco';
import { CELULA_EM_METROS } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** Lodo paga na hora, sem passar pela mochila. */
function pagar(estado: EstadoDoJogo, restanteAntes: readonly number[]): void {
  const areaDaCelula = CELULA_EM_METROS * CELULA_EM_METROS;
  let dinheiro = 0;
  const zonas = estado.lodo.restante.length;
  for (let zona = 0; zona < zonas; zona++) {
    const saida = (restanteAntes[zona] ?? 0) - (estado.lodo.restante[zona] ?? 0);
    if (saida <= 0) continue;
    const bonus = zona === zonas - 1 ? 1 : 1 + FERRAMENTA_DO_CHAO.areaBonus * zona;
    const resistencia = FERRAMENTA_DO_CHAO.resistenciaDaZona[zona] ?? 0;
    dinheiro += (saida / LODO.full) * areaDaCelula * resistencia * bonus;
  }
  const cabeca = estado.ferramentaDoChao;
  const pago = dinheiro * FERRAMENTA_DO_CHAO.dinheiroPorMetroDaResistencia * cabeca.sequencia;
  cabeca.ganhoSeguido += pago;
  pagarCentavos(estado, pago);
}

/** Reaproveitada a cada quadro; ganha o tamanho das zonas da região de agora. */
const antes: number[] = [];

/** Apaga o lodo num trecho e paga por ele. Devolve quanto saiu. */
export function lavarLinha(
  estado: EstadoDoJogo,
  pincelada: Pincelada,
  fechados: BlocoFechado[],
): number {
  antes.length = estado.lodo.restante.length;
  for (let zona = 0; zona < antes.length; zona++) antes[zona] = estado.lodo.restante[zona] ?? 0;
  const tirado = apagar(estado.lodo, estado.alvos, pincelada, fechados);
  if (tirado > 0) pagar(estado, antes);
  return tirado;
}

/** Junta centavos até virarem dinheiro inteiro. */
export function pagarCentavos(estado: EstadoDoJogo, dinheiro: number): void {
  const cabeca = estado.ferramentaDoChao;
  cabeca.restoDoDinheiro += dinheiro;
  const inteiro = Math.floor(cabeca.restoDoDinheiro);
  cabeca.restoDoDinheiro -= inteiro;
  estado.dinheiro += inteiro;
}
