// O que cada chamado exige para poder ser oferecido, e o lugar ou o alvo que ele marca (tópico 172:
// só se pede o que dá para fazer agora, com a ferramenta que a pessoa tem e um lugar ainda sujo).

import type { ModelName } from '#configuracao/cena/modelos';
import { TARGET_RADIUS_METERS } from '#configuracao/lixo/espalhamento';
import { SLUDGE } from '#configuracao/lodo/lodo';
import type { ResidentId } from '#configuracao/moradores/moradores';
import { REQUEST, type RequestRules } from '#configuracao/pedidos/pedidos';
import { REPAIR } from '#configuracao/reabertura/consertos';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { cartCapacity } from '#regras/feira/carrinho';
import { materialOf, neededTool, ownsTool } from '#regras/ferramentas/comum/posse-e-troca';
import type { Target } from '#regras/lixo/alvos/alvos';
import { areasToUnlock } from '#regras/lixo/areas/area-presa';
import { cellX, cellZ } from '#regras/lodo/lodo-que-conta';
import { canWashPlaces, dirtyPlace, shadeTree, slideSpot } from '#regras/parque/metas-dos-pedidos';
import type { GameState } from '#regras/partida/estado';
import { isCleanAround, repairStage } from '#regras/reabertura/consertos';
import { doorPoint } from '#regras/reabertura/lojas';
import { dataOf } from '#regras/regioes/dados-da-regiao';

/** A ferramenta é dela e o alvo não está travado (o concreto espera outras áreas). */
const takeable = (state: GameState, target: Target): boolean =>
  // Solto se cata com as mãos ou passando a ferramenta de chão, seja qual for o material.
  target.kind === 'loose' ||
  (ownsTool(state.tools, neededTool(target, state.tools)) && areasToUnlock(state, target) === 0);

const alive = (target: Target): boolean => target.piecesLeft > 0;

/** O primeiro alvo vivo de um tipo que a ferramenta da pessoa tira. */
function firstTarget(state: GameState, kind: 'big' | 'pile', model?: ModelName): number {
  return state.targets.findIndex(
    (t) => t.kind === kind && (!model || t.model === model) && alive(t) && takeable(state, t),
  );
}

/**
 * Dá para deixar este círculo limpo com o que a pessoa tem? Um monte de fora também conta, se o
 * tamanho dele cobre a beirada. O ralo depende da área, e fica fora.
 */
function canClean(state: GameState, x: number, z: number, radius: number): boolean {
  return state.targets.every((target) => {
    if (!alive(target) || target.kind === 'loose') return true;
    if (Math.hypot(target.x - x, target.z - z) > radius + TARGET_RADIUS_METERS.pile) return true;
    return target.kind !== 'drain' && takeable(state, target);
  });
}

/** A primeira loja fechada com sujeira diante da porta: sem isso o pedido se cumpriria sozinho. */
function dirtyDoor(state: GameState, radius: number): { x: number; z: number } | null {
  for (const [index, open] of state.revival.shopOpen.entries()) {
    if (open) continue;
    const door = doorPoint(dataOf(state), index);
    if (isCleanAround(state, door.x, door.z, radius)) continue;
    if (canClean(state, door.x, door.z, radius)) return door;
  }
  return null;
}

/**
 * O pedaço de chão com lodo mais perto da pessoa, que ela consiga limpar. Olha só uma célula a cada
 * tantas: a grade tem 262 mil, e olhar todas travava a tela (F31).
 */
function dirtyZone(state: GameState, radius: number): { x: number; z: number } | null {
  const { cells } = state.sludge;
  let best: { x: number; z: number } | null = null;
  let bestAway = Number.POSITIVE_INFINITY;
  for (let row = 0; row < SLUDGE.gridSize; row += REQUEST.zoneSampleCells) {
    for (let col = 0; col < SLUDGE.gridSize; col += REQUEST.zoneSampleCells) {
      if ((cells[row * SLUDGE.gridSize + col] ?? 0) <= 0) continue;
      const spot = { x: cellX(col), z: cellZ(row) };
      const away = Math.hypot(spot.x - state.player.x, spot.z - state.player.z);
      if (away >= bestAway || !canClean(state, spot.x, spot.z, radius)) continue;
      best = spot;
      bestAway = away;
    }
  }
  return best;
}

/** A primeira barraca por montar cujo lugar a pessoa consegue limpar. */
function stallToBuild(state: GameState): { x: number; z: number } | null {
  const spot = dataOf(state).repairs.find(
    (rules, index) =>
      state.revival.repaired[index] !== true &&
      canClean(state, rules.x, rules.z, REPAIR.cleanRadiusMeters),
  );
  return spot ?? null;
}

/** Quantas peças soltas e de monte a pessoa ainda consegue tirar. */
function piecesWithinReach(state: GameState): number {
  let sum = 0;
  for (const target of state.targets) {
    const fills = target.kind === 'loose' || target.kind === 'pile';
    if (fills && takeable(state, target)) sum += target.piecesLeft;
  }
  return sum;
}

function canWash(state: GameState, amount: number): boolean {
  const stains = state.targets.filter(
    (t) => alive(t) && materialOf(t) === 'stain' && takeable(state, t),
  );
  return stains.length >= amount;
}

/** Quantas peças contam como "cheio": a mochila, ou o carrinho todo no chamado da feira. */
export function fullLoad(state: GameState, rules: RequestRules): number {
  return rules.id === 'jorge-cart' ? cartCapacity(state) : getStatsOf(state).capacity;
}

function hasEnough(state: GameState, rules: RequestRules): boolean {
  const washable = (x: number, z: number, radius: number) => canClean(state, x, z, radius);
  switch (rules.goal) {
    case 'plantTree':
      return shadeTree(state, washable) !== null;
    case 'slide':
      return slideSpot(state, washable) !== null;
    case 'cleanPlaces':
      return canWashPlaces(state, rules, washable);
    case 'bigPull':
      return firstTarget(state, 'big', rules.model) >= 0;
    case 'pileClear':
      return firstTarget(state, 'pile') >= 0;
    case 'repairAny':
      if (rules.cleanFirst) return stallToBuild(state) !== null;
      // Pela tabela da região: a lista de feitos tem buracos, e `some` os pularia.
      return dataOf(state).repairs.some((_, index) => repairStage(state, index) === 'ready');
    case 'cleanDoor':
      return dirtyDoor(state, rules.amount) !== null;
    case 'cleanZone':
      return dirtyZone(state, rules.amount) !== null;
    case 'washStains':
      return canWash(state, rules.amount);
    case 'material':
      return piecesWithinReach(state) >= rules.amount;
    case 'sellFull':
      return piecesWithinReach(state) >= fullLoad(state, rules);
    default:
      return true;
  }
}

/** O que o chamado pede existe agora na praça? */
export function isPossible(state: GameState, rules: RequestRules, giver: ResidentId): boolean {
  if ((rules.region ?? 'plaza') !== state.region) return false;
  if (rules.giver !== 'any' && rules.giver !== giver) return false;
  const areasDone = state.areas.filter((area) => area.done).length;
  if ((rules.minAreasDone ?? 0) > areasDone) return false;
  if (rules.once && (rules.bone ? state.revival.boneFound : state.revival.dogFound)) return false;
  if (rules.needsShop && !state.revival.shopOpen.some(Boolean)) return false;
  return hasEnough(state, rules);
}

function markSpot(state: GameState, spot: { x: number; z: number } | null): void {
  if (!spot) return;
  state.revival.request.spotX = spot.x;
  state.revival.request.spotZ = spot.z;
}

/** Guarda o alvo ou o lugar que o chamado marca. */
export function startGoal(state: GameState, rules: RequestRules, index: number): void {
  const request = state.revival.request;
  request.progress = 0;
  request.picked = 0;
  request.targetIndex = -1;
  // O ponto do pedido anterior não vale para este.
  request.spotX = 0;
  request.spotZ = 0;
  const washable = (x: number, z: number, radius: number) => canClean(state, x, z, radius);
  switch (rules.goal) {
    case 'plantTree':
      markSpot(state, shadeTree(state, washable));
      break;
    case 'slide':
      markSpot(state, slideSpot(state, washable));
      break;
    case 'cleanPlaces':
      markSpot(state, dirtyPlace(state, rules));
      break;
    case 'bigPull':
      request.targetIndex = firstTarget(state, 'big', rules.model);
      break;
    case 'pileClear':
      request.targetIndex = firstTarget(state, 'pile');
      break;
    case 'findSpot': {
      const [x, z] = REQUEST.spotXz[index === 1 ? 0 : 1] ?? REQUEST.spotXz[0];
      markSpot(state, { x, z });
      break;
    }
    case 'cleanDoor':
      markSpot(state, dirtyDoor(state, rules.amount));
      break;
    case 'cleanZone':
      markSpot(state, dirtyZone(state, rules.amount));
      break;
    case 'repairAny':
      if (rules.cleanFirst) markSpot(state, stallToBuild(state));
      break;
    default:
      break;
  }
}
