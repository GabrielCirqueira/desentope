import { SELLING } from '#configuracao/comercio/venda';
import { GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { FINALE } from '#configuracao/final/cena-final';
import { PLAYER } from '#configuracao/jogador/corpo';
import { AIM } from '#configuracao/jogador/pontos-de-uso';
import { REVIVAL } from '#configuracao/lixo/area-quase-limpa';
import { PARTY } from '#configuracao/moradores/moradores';
import type { RegionId } from '#configuracao/regioes/regioes';
import { getPlazaWaterMeters, settleWater } from '#regras/agua/agua';
import { buyUpgrade } from '#regras/comercio/melhorias';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { sellAll, updateSelling } from '#regras/comercio/venda';
import { recordActivity, recordMovement, recordRun } from '#regras/conquistas/resumo-da-partida';
import { walkFactor } from '#regras/feira/barracas';
import { cartBlocksStep, cartSpeedShare, updateCart } from '#regras/feira/carrinho';
import { buyTool, selectTool } from '#regras/ferramentas/comum/posse-e-troca';
import { updateJet } from '#regras/ferramentas/mangueira/jato';
import { carriesLoad } from '#regras/ferramentas/pa/pa';
import { releaseRake, updateRake } from '#regras/ferramentas/rastelo/rastelo';
import { isNearPlug, settleCity, skipFinale, updateFinale } from '#regras/final/final';
import { collectWhileSliding } from '#regras/jogador/deslize';
import { copyPose, turnPlayer } from '#regras/jogador/jogador';
import { type MoveInput, updateMotion } from '#regras/jogador/movimento';
import { getNearbyInteraction } from '#regras/jogador/ponto-ao-alcance';
import { pickFarTarget, pickTarget } from '#regras/lixo/alvos/alvo-na-mira';
import { updateUse } from '#regras/lixo/alvos/usar';
import { settleAreas } from '#regras/lixo/areas/area-pronta';
import { updateFloorTool } from '#regras/lodo/escovao';
import { clearZone } from '#regras/lodo/lodo';
import { updatePets } from '#regras/moradores/bichos';
import { blocksAt } from '#regras/objetos-grandes/objetos-grandes';
import { announceRegionClean, updateStallRent, updateToys } from '#regras/parque/brinquedos';
import { updateWatering } from '#regras/parque/rega';
import type { Action } from '#regras/partida/acoes';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { rememberActions } from '#regras/pedidos/dicas';
import { updateNovelty } from '#regras/pedidos/novidades';
import { announceRares } from '#regras/raros/raros';
import { updateRevival } from '#regras/reabertura/passo-do-conserto';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import { enterRegion } from '#regras/regioes/regioes';

/** Com a água acima de 20 cm sobre o chão, a pessoa anda 8% mais devagar. */
function waterFactor(state: GameState): number {
  const ground = dataOf(state).ground.heightAt(state.player.x, state.player.z) ?? 0;
  return getPlazaWaterMeters(state) - ground > PLAYER.slowWaterDepthMeters
    ? PLAYER.waterSpeedFactor
    : 1;
}

const input: MoveInput = { right: 0, forward: 0, run: false, crouch: false, jump: false };

/** O que a pessoa pediu neste passo: olhar vira na hora, o resto vai para o corpo. */
function readInput(state: GameState, actions: readonly Action[]): MoveInput {
  input.right = 0;
  input.forward = 0;
  input.run = false;
  input.crouch = false;
  input.jump = false;
  for (const action of actions) {
    if (action.type === 'look') turnPlayer(state.player, action.x, action.y);
    if (action.type === 'jump') input.jump = true;
    if (action.type !== 'move') continue;
    input.right = action.x;
    input.forward = action.y;
    input.run = action.run === true;
    input.crouch = action.crouch === true;
  }
  return input;
}

function updatePlayer(
  state: GameState,
  actions: readonly Action[],
  dt: number,
  events: GameEvent[],
): void {
  copyPose(state.player, state.previousPlayer);
  const wanted = readInput(state, actions);
  if (state.cart.held) wanted.jump = false;
  const stats = getStatsOf(state);
  const water = waterFactor(state);
  const stalls = walkFactor(state);
  // Vendendo, anda na metade da velocidade (tópico 147).
  const slow = (state.selling.seconds > 0 ? SELLING.walkShare : 1) * cartSpeedShare(state);
  const speeds = {
    walk: stats.walkMetersPerSecond * water * slow * stalls,
    run: stats.runMetersPerSecond * water * slow * stalls,
  };
  const bigBlocked = blocksAt(state);
  const blocked = (x: number, z: number): boolean =>
    bigBlocked(x, z) || cartBlocksStep(state, x, z);
  updateMotion(dataOf(state), state.player, state.motion, wanted, speeds, dt, blocked);
  state.running = wanted.run && (wanted.right !== 0 || wanted.forward !== 0);
  collectWhileSliding(state, events);
}

function aim(state: GameState, held: boolean, dtSeconds: number): void {
  const target = pickTarget(state, held);
  const same = target >= 0 && target === state.aimTarget;
  state.aimSeconds = same ? state.aimSeconds + dtSeconds : 0;
  state.aimTarget = target;
  state.farTarget = pickFarTarget(state);
}

const isSettled = (state: GameState): boolean =>
  state.aimTarget < 0 || state.aimSeconds >= AIM.dwellSeconds;

/** A área que acabou fica limpa por inteiro. */
function cleanClearedAreas(state: GameState, events: readonly GameEvent[]): void {
  for (const event of events) {
    if (event.type === 'areaCleared') clearZone(state.sludge, event.area);
  }
}

/** Único lugar que muda o estado. `events` é esvaziada e devolvida, para ser reaproveitada. */
/** Compra só diante da barraca (tópico 146): melhoria ou ferramenta. */
function buyAtShop(state: GameState, action: Action, events: GameEvent[]): void {
  if (getNearbyInteraction(state) !== 'shop') return;
  if (action.type === 'buyUpgrade') buyUpgrade(state, action.upgrade, events);
  if (action.type === 'buyTool') buyTool(state, action.tool, events);
}

function crossGate(state: GameState, region: RegionId, events: GameEvent[]): void {
  // A carga do rastelo é da região de agora: entra na mochila antes de passar.
  releaseRake(state, events);
  if (enterRegion(state, region)) events.push({ type: 'regionEntered', region });
}

/** Todos na fonte da praça, onde quer que a última peça tenha saído. */
function celebrate(state: GameState, events: GameEvent[]): void {
  if (!state.finished) return;
  if (state.region !== 'plaza') crossGate(state, 'plaza', events);
  const { x, z } = dataOf(state).repairs[PARTY.fountainRepair] ?? REVIVAL.fountain;
  const spot = { x, z: z + FINALE.celebrateBackMeters, yaw: 0, pitch: 0 };
  Object.assign(state.player, spot);
  Object.assign(state.previousPlayer, spot);
  state.revival.partySeconds = FINALE.celebrateSeconds;
  events.push({ type: 'cityParty', perfect: state.cityPerfect });
}

/** As ações de um clique só: vender, comprar, trocar de ferramenta e passar o portão. */
function runCommands(state: GameState, actions: readonly Action[], events: GameEvent[]): void {
  for (const action of actions) {
    // Vender só vale diante da coleta.
    if (action.type === 'sell' && getNearbyInteraction(state) === 'dumpster') {
      sellAll(state, events);
    }
    buyAtShop(state, action, events);
    if (action.type === 'openCollection') state.done.collection = true;
    if (action.type === 'skipFinale') skipFinale(state, events);
    if (action.type === 'selectTool') selectTool(state.tools, action.tool);
    if (action.type === 'enterRegion') crossGate(state, action.region, events);
    if (action.type === 'celebrate') celebrate(state, events);
  }
}

/** O E segurado: vende, conserta, abre portão e pega o carrinho; só um deles fica com ele. */
function updateHoldE(state: GameState, holdE: boolean, dt: number, events: GameEvent[]): void {
  updateSelling(state, holdE, dt, events);
  updateRevival(state, holdE && !state.cart.usedPress, dt, events);
}

export function step(
  state: GameState,
  actions: readonly Action[],
  dtSeconds: number,
  events: GameEvent[] = [],
): GameEvent[] {
  events.length = 0;
  if (!state.finished) state.playSeconds += dtSeconds;
  settleWater(state, dtSeconds);
  updatePlayer(state, actions, dtSeconds, events);
  recordMovement(state, dtSeconds);
  state.pets.companion = !actions.some((action) => action.type === 'dogStays');
  const holdE = actions.some((action) => action.type === 'sellHold');
  updateCart(state, holdE, dtSeconds);
  // Empurrando o carrinho, as mãos estão ocupadas.
  const held = actions.some((action) => action.type === 'use') && !state.cart.held;
  // Segurar o botão olhando para outro lado não usa nada.
  aim(state, held, dtSeconds);
  recordActivity(state, held, dtSeconds);
  // Só puxa com a mira firme; antes disso, o botão continua limpando.
  updateUse(state, held && (isSettled(state) || carriesLoad(state)), dtSeconds, events);
  updateRake(state, held, dtSeconds, events);
  updateJet(state, held, dtSeconds, events);
  updateFloorTool(state, held, dtSeconds, getPlazaWaterMeters(state), events);
  updateHoldE(state, holdE, dtSeconds, events);
  updateToys(state, holdE, dtSeconds, events);
  updatePets(state, holdE, dtSeconds, events);
  if (state.finished) settleCity(state, events);
  announceRegionClean(state, events);
  updateStallRent(state, dtSeconds, events);
  updateWatering(state, held && state.tools.held === 'hose', GESTURES.reachMeters.hose, events);
  settleAreas(state, events);
  cleanClearedAreas(state, events);
  announceRares(state, events);
  updateFinale(state, held && isNearPlug(state), dtSeconds, events);
  runCommands(state, actions, events);
  rememberActions(state, events);
  updateNovelty(state);
  recordRun(state, events);
  return events;
}
