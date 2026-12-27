// O resto que ninguém quer catar: a tira fina e a ilhota perto da passada escorrem sozinhas.
import { FIAPO } from '#configuracao/lodo/escovoes';
import { LODO } from '#configuracao/lodo/lodo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import {
  criarMedidaDaIlha,
  ehTiraFina,
  type MedidaDaIlha,
  medirIlha,
  pegarCasasDaTira,
} from '#regras/lodo/escovao/medir-fiapo';
import { definirCelula, type Lodo, limites } from '#regras/lodo/grade-do-lodo';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import { estaCoberto } from '#regras/lodo/protecao-do-lodo';

const LADO = LODO.tamanhoDaGrade;
const POR_LUGAR = 4;

export interface RastroRecente {
  /** Em roda: x, z, meia largura e a hora em que a cabeça esteve ali. */
  lugares: Float64Array;
  proximo: number;
  relogioEmSegundos: number;
  esperaEmSegundos: number;
  /** Até quantas casas de largura a tira escorre com o Escovão de agora. */
  casasDaTira: number;
  /** Rascunho de quem mede as ilhas. */
  medida: MedidaDaIlha;
}

export const criarRastroRecente = (): RastroRecente => ({
  lugares: new Float64Array(FIAPO.lugares * POR_LUGAR).fill(Number.NEGATIVE_INFINITY),
  proximo: 0,
  relogioEmSegundos: 0,
  esperaEmSegundos: 0,
  casasDaTira: pegarCasasDaTira(0),
  medida: criarMedidaDaIlha(),
});

/** Anota onde a cabeça está; parada no mesmo lugar, só renova a hora. */
export function lembrarLugar(rastro: RastroRecente, x: number, z: number, meia: number): void {
  const { lugares } = rastro;
  rastro.casasDaTira = pegarCasasDaTira(meia * 2);
  const ultimo = ((rastro.proximo + FIAPO.lugares - 1) % FIAPO.lugares) * POR_LUGAR;
  const longe = Math.hypot(x - (lugares[ultimo] ?? 0), z - (lugares[ultimo + 1] ?? 0));
  if (longe < FIAPO.distanciaEmMetros) {
    lugares[ultimo + 3] = rastro.relogioEmSegundos;
    return;
  }
  const n = rastro.proximo * POR_LUGAR;
  lugares[n] = x;
  lugares[n + 1] = z;
  lugares[n + 2] = meia;
  lugares[n + 3] = rastro.relogioEmSegundos;
  rastro.proximo = (rastro.proximo + 1) % FIAPO.lugares;
}

const ehRecente = ({ lugares, relogioEmSegundos }: RastroRecente, n: number): boolean =>
  relogioEmSegundos - (lugares[n + 3] ?? 0) <= FIAPO.lembrarEmSegundos;

function passouPerto(rastro: RastroRecente, x: number, z: number): boolean {
  const { lugares } = rastro;
  for (let n = 0; n < lugares.length; n += POR_LUGAR) {
    const alcance = (lugares[n + 2] ?? 0) + FIAPO.folgaEmMetros;
    const dx = x - (lugares[n] ?? 0);
    const dz = z - (lugares[n + 1] ?? 0);
    if (dx * dx + dz * dz <= alcance * alcance && ehRecente(rastro, n)) return true;
  }
  return false;
}

/** O retângulo de casas em volta dos lugares recentes, ou null se não há nenhum. */
function ondeConferir(rastro: RastroRecente): readonly [number, number, number, number] | null {
  const { lugares } = rastro;
  let x0 = Number.POSITIVE_INFINITY;
  let x1 = Number.NEGATIVE_INFINITY;
  let z0 = x0;
  let z1 = x1;
  for (let n = 0; n < lugares.length; n += POR_LUGAR) {
    if (!ehRecente(rastro, n)) continue;
    const alcance = (lugares[n + 2] ?? 0) + FIAPO.folgaEmMetros;
    x0 = Math.min(x0, (lugares[n] ?? 0) - alcance);
    x1 = Math.max(x1, (lugares[n] ?? 0) + alcance);
    z0 = Math.min(z0, (lugares[n + 1] ?? 0) - alcance);
    z1 = Math.max(z1, (lugares[n + 1] ?? 0) + alcance);
  }
  return x1 < x0 ? null : limites(x0, x1, z0, z1);
}

/** Tira um quarto da casa; em quatro conferidas ela some. */
function escorrer(lodo: Lodo, alvos: readonly Alvo[], k: number): number {
  if (estaCoberto(lodo, alvos, k)) return 0;
  const parte = Math.ceil(LODO.full / FIAPO.vezes);
  return definirCelula(lodo, k, Math.max(0, (lodo.casas[k] ?? 0) - parte));
}

/** Tira ou ilhota nesta casa? Se for, e estiver perto da passada, escorre um pouco. */
function conferirCasa(
  lodo: Lodo,
  alvos: readonly Alvo[],
  rastro: RastroRecente,
  k: number,
): number {
  const { casas } = lodo;
  const { medida } = rastro;
  const quantas = medirIlha(medida, casas, k);
  if (quantas === 0 && !ehTiraFina(lodo, k, rastro.casasDaTira)) return 0;
  if (!passouPerto(rastro, xDaCelula(k % LADO), zDaCelula(Math.floor(k / LADO)))) return 0;
  if (quantas === 0) return escorrer(lodo, alvos, k);
  let tirado = 0;
  for (let n = 0; n < quantas; n++) tirado += escorrer(lodo, alvos, medida.casas[n] ?? 0);
  return tirado;
}

function conferir(lodo: Lodo, alvos: readonly Alvo[], rastro: RastroRecente): number {
  const onde = ondeConferir(rastro);
  if (!onde) return 0;
  const [i0, i1, j0, j1] = onde;
  rastro.medida.primeiraMarca = rastro.medida.marca + 1;
  let tirado = 0;
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const k = j * LADO + i;
      if (lodo.casas[k] !== 0) tirado += conferirCasa(lodo, alvos, rastro, k);
    }
  return tirado;
}

/** Chamada a cada passo; confere cinco vezes por segundo. Devolve quanto saiu do que conta. */
export function escorrerFiapos(
  lodo: Lodo,
  alvos: readonly Alvo[],
  rastro: RastroRecente,
  dtEmSegundos: number,
): number {
  rastro.esperaEmSegundos += dtEmSegundos;
  let tirado = 0;
  while (rastro.esperaEmSegundos >= FIAPO.conferirEmSegundos) {
    rastro.esperaEmSegundos -= FIAPO.conferirEmSegundos;
    rastro.relogioEmSegundos += FIAPO.conferirEmSegundos;
    tirado += conferir(lodo, alvos, rastro);
  }
  if (tirado > 0) lodo.version += 1;
  return tirado;
}
