// Apagar o lodo por onde a ferramenta passa.

import { LODO } from '#configuracao/lodo/lodo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { type BlocoFechado, fecharBlocos } from '#regras/lodo/fechar-bloco';
import { definirCelula, type Lodo, limites } from '#regras/lodo/grade-do-lodo';
import { SEM_ZONA, xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import { estaCoberto } from '#regras/lodo/protecao-do-lodo';

/** Quanto de lodo ainda pode faltar na zona para ela se terminar sozinha. */
export const limpoAutomaticoEm = (lodo: Lodo, zona: number): number =>
  (lodo.total[zona] ?? 0) * (LODO.limpoAutomaticoRestante[zona] ?? 0);

/** A zona quase limpa termina sozinha, inclusive os cantos que ninguém alcança por ali. */
function terminarZonas(lodo: Lodo, alvos: readonly Alvo[]): number {
  let tirado = 0;
  const { zonas } = lodo;
  for (let zona = 0; zona < lodo.restante.length; zona++) {
    const restante = lodo.restante[zona] ?? 0;
    if (restante === 0 || restante > limpoAutomaticoEm(lodo, zona)) continue;
    for (let k = 0; k < lodo.casas.length; k++) {
      if (zonas[k] === zona && !estaCoberto(lodo, alvos, k)) tirado += definirCelula(lodo, k, 0);
    }
  }
  return tirado;
}

export interface Pincelada {
  deX: number;
  deZ: number;
  paraX: number;
  paraZ: number;
  larguraEmMetros: number;
  strength: number;
  dtEmSegundos: number;
}

/** Quanto uma casa perde neste traço, para a zona dela. */
function retirada(lodo: Lodo, pincelada: Pincelada, zona: number, passadas: number): number {
  const espessura = lodo.espessura[zona === SEM_ZONA ? lodo.restante.length - 1 : zona] ?? 1;
  const potencia = Math.max(
    LODO.fracaoDaPassadaMinima,
    Math.min(1, pincelada.strength / espessura),
  );
  return LODO.full * potencia * passadas;
}

/** Distância do ponto ao trecho por onde o meio da ferramenta passou. */
function distancia(pincelada: Pincelada, x: number, z: number): number {
  const dx = pincelada.paraX - pincelada.deX;
  const dz = pincelada.paraZ - pincelada.deZ;
  const comprimento = dx * dx + dz * dz;
  const aoLongo =
    comprimento === 0 ? 0 : ((x - pincelada.deX) * dx + (z - pincelada.deZ) * dz) / comprimento;
  const t = Math.max(0, Math.min(1, aoLongo));
  return Math.hypot(x - pincelada.deX - dx * t, z - pincelada.deZ - dz * t);
}

/** O traço numa casa. Devolve quanto saiu, ou null se a casa não mudou. */
function apagarCelula(
  lodo: Lodo,
  alvos: readonly Alvo[],
  pincelada: Pincelada,
  [i, j]: readonly [number, number],
  passadas: number,
): number | null {
  const k = j * LODO.tamanhoDaGrade + i;
  const valor = lodo.casas[k] ?? 0;
  if (valor === 0) return null;
  const dentro = pincelada.larguraEmMetros / 2 - distancia(pincelada, xDaCelula(i), zDaCelula(j));
  const macio = dentro / LODO.bordaEmMetros + 0.5;
  if (macio <= 0 || estaCoberto(lodo, alvos, k)) return null;
  const quantia =
    retirada(lodo, pincelada, lodo.zonas[k] ?? SEM_ZONA, passadas) * Math.min(1, macio);
  // Menos de um ponto por passo não pode virar nada: a fração vira chance, por uma conta que se
  // repete igual (a casa e a vez), e não por sorteio.
  const virada = (k * 0.618_034 + lodo.version * 0.754_877_7) % 1;
  const proximo = Math.max(0, Math.floor(valor - quantia + virada));
  return definirCelula(lodo, k, proximo < LODO.encaixarNoLimpoAbaixo ? 0 : proximo);
}

/**
 * Apaga em linha, do ponto anterior ao atual, para não ficar buraco em movimento rápido.
 * Devolve quanto saiu do que conta (em unidades da grade); os blocos que terminaram vão em `fechados`.
 */
export function apagar(
  lodo: Lodo,
  alvos: readonly Alvo[],
  pincelada: Pincelada,
  fechados: BlocoFechado[],
): number {
  const meio = pincelada.larguraEmMetros / 2;
  const moveu = Math.hypot(pincelada.paraX - pincelada.deX, pincelada.paraZ - pincelada.deZ);
  const passadas = Math.max(
    moveu / LODO.profundidadeDaCabecaEmMetros,
    pincelada.dtEmSegundos * LODO.aindaPassadasPorSegundo,
  );
  const retangulo = limites(
    Math.min(pincelada.deX, pincelada.paraX) - meio,
    Math.max(pincelada.deX, pincelada.paraX) + meio,
    Math.min(pincelada.deZ, pincelada.paraZ) - meio,
    Math.max(pincelada.deZ, pincelada.paraZ) + meio,
  );
  const [i0, i1, j0, j1] = retangulo;
  let tirado = 0;
  let mudou = false;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const saida = apagarCelula(lodo, alvos, pincelada, [i, j], passadas);
      if (saida === null) continue;
      tirado += saida;
      mudou = true;
    }
  }
  if (!mudou) return 0;
  lodo.version += 1;
  tirado += fecharBlocos(lodo, alvos, retangulo, fechados);
  return tirado + terminarZonas(lodo, alvos);
}
