import { TIMING } from '../config/timing';
import type { GameEvent } from './events';
import { startFinale } from './finale';
import type { GameState } from './state';
import { getStats } from './stats';
import { applyDamage } from './targets';

/**
 * Ponte para o resto do jogo, que ainda fala em camadas: cada acontecimento dos alvos vira o
 * antigo da área correspondente (a área é a camada de mesmo número). Quem lê o evento antigo
 * (som, conquistas, tela de área limpa, dicas) segue funcionando.
 * TODO(tópicos 55, 58 e 59): cada um passa a ouvir os eventos novos, e a ponte sai.
 */
function bridge(state: GameState, from: number, events: GameEvent[]): void {
  const end = events.length;
  let took = false;
  let hit = -1;
  for (let i = from; i < end; i++) {
    const event = events[i];
    if (event?.type === 'pieceTaken') {
      took = true;
      events.push({ type: 'pieceRemoved', layerIndex: event.area, count: event.count });
    }
    if (event?.type === 'targetHit') hit = state.targets[event.target]?.area ?? -1;
    if (event?.type === 'areaCleared')
      events.push({ type: 'layerCleared', layerIndex: event.area });
  }
  if (!took && hit >= 0) events.push({ type: 'pieceHit', layerIndex: hit });
}

/** Os campos antigos seguem a área em que a pessoa mexeu por último. */
function followFocus(state: GameState, area: number, damage: number): void {
  state.layerIndex = area;
  state.piecesLeft = state.areas[area]?.piecesLeft ?? 0;
  state.damage = damage;
}

const allCleared = (state: GameState): boolean =>
  state.areas.every((area) => area.targetsLeft === 0);

/** Segurar o botão usa o alvo mirado, no ritmo da melhoria de Velocidade. */
export function updateUse(state: GameState, held: boolean, dt: number, events: GameEvent[]): void {
  state.pullCooldownSeconds -= dt;
  if (!held) {
    state.pullCooldownSeconds = Math.max(state.pullCooldownSeconds, 0);
    return;
  }
  if (state.pullCooldownSeconds > 1e-9) return;
  const target = state.targets[state.aimTarget];
  if (!target || state.finale.stage !== 'none') return;
  const { strength, capacity, pullsPerSecond, priceMultiplier } = getStats(state.levels);
  const from = events.length;
  applyDamage(state, target.index, { strength, capacity, priceMultiplier }, events);
  bridge(state, from, events);
  followFocus(state, target.area, target.damage);
  // Tudo limpo: abre o bueiro do meio. O final em si é refeito no tópico 58.
  if (allCleared(state)) startFinale(state);
  // Guarda o atraso de até um passo, para o ritmo não cair por arredondamento.
  const carry = Math.max(state.pullCooldownSeconds, -TIMING.stepSeconds);
  state.pullCooldownSeconds = 1 / pullsPerSecond + carry;
}
