// O piso termina por pedaços: o bloco de 1 m quase limpo fica limpo de vez e avisa.
import { LODO } from '#configuracao/lodo/lodo';
import { BLOCO_LIMPO } from '#configuracao/lodo/sensacao-de-limpar';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { definirCelula, type Lodo } from '#regras/lodo/grade-do-lodo';
import { SEM_ZONA, xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import { estaCoberto } from '#regras/lodo/protecao-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

export interface BlocoFechado {
  x: number;
  z: number;
}

const LADO = BLOCO_LIMPO.casasPorLado;

/** Quanto falta no bloco, se ele pode terminar agora; senão, zero. */
function restoParaFechar(
  lodo: Lodo,
  alvos: readonly Alvo[],
  i0: number,
  j0: number,
): { resto: number; casas: number } | null {
  let resto = 0;
  let casas = 0;
  for (let j = j0; j < Math.min(j0 + LADO, LODO.tamanhoDaGrade); j++) {
    for (let i = i0; i < Math.min(i0 + LADO, LODO.tamanhoDaGrade); i++) {
      const k = j * LODO.tamanhoDaGrade + i;
      if ((lodo.zonas[k] ?? SEM_ZONA) === SEM_ZONA) continue;
      casas += 1;
      resto += lodo.casas[k] ?? 0;
      if (resto > 0 && estaCoberto(lodo, alvos, k)) return null;
    }
  }
  const quase = resto > 0 && resto < casas * LODO.full * BLOCO_LIMPO.parteQueFalta;
  return quase ? { resto, casas } : null;
}

function limparBloco(lodo: Lodo, i0: number, j0: number): number {
  let tirado = 0;
  for (let j = j0; j < Math.min(j0 + LADO, LODO.tamanhoDaGrade); j++) {
    for (let i = i0; i < Math.min(i0 + LADO, LODO.tamanhoDaGrade); i++)
      tirado += definirCelula(lodo, j * LODO.tamanhoDaGrade + i, 0);
  }
  return tirado;
}

/**
 * Termina os blocos quase limpos do retângulo por onde a ferramenta passou. Devolve quanto saiu: é
 * lodo como o outro, e paga igual.
 */
export function fecharBlocos(
  lodo: Lodo,
  alvos: readonly Alvo[],
  [i0, i1, j0, j1]: readonly [number, number, number, number],
  fechados: BlocoFechado[],
): number {
  let tirado = 0;
  const primeiro = (indice: number) => Math.floor(indice / LADO) * LADO;
  for (let j = primeiro(j0); j <= j1; j += LADO) {
    for (let i = primeiro(i0); i <= i1; i += LADO) {
      const bloco = restoParaFechar(lodo, alvos, i, j);
      if (!bloco) continue;
      tirado += limparBloco(lodo, i, j);
      // Um canto de bloco, quase todo fora do alcance, termina calado.
      if (bloco.casas >= BLOCO_LIMPO.casasParaAvisar)
        fechados.push({ x: xDaCelula(i + LADO / 2 - 0.5), z: zDaCelula(j + LADO / 2 - 0.5) });
    }
  }
  return tirado;
}

/** Avisa cada bloco fechado; de seguida, cada passo sobe uma nota, até a oitava. */
export function avisarBlocos(
  estado: EstadoDoJogo,
  fechados: readonly BlocoFechado[],
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const cabeca = estado.ferramentaDoChao;
  cabeca.desdeOBlocoEmSegundos += dtEmSegundos;
  if (fechados.length === 0) return;
  cabeca.notaDoBloco =
    cabeca.desdeOBlocoEmSegundos < BLOCO_LIMPO.seguidoEmSegundos
      ? Math.min(BLOCO_LIMPO.notas - 1, cabeca.notaDoBloco + 1)
      : 0;
  cabeca.desdeOBlocoEmSegundos = 0;
  for (const { x, z } of fechados)
    eventos.push({ type: 'blocoLimpo', x, z, nota: cabeca.notaDoBloco });
}
