import type { GameEvent } from '#regras/partida/eventos';

export type GameEventHandler = (event: GameEvent) => void;

export interface EventBus {
  subscribe(handler: GameEventHandler): void;
  publish(events: readonly GameEvent[]): void;
}

export function createEventBus(): EventBus {
  const handlers: GameEventHandler[] = [];
  return {
    subscribe(handler) {
      handlers.push(handler);
    },
    publish(events) {
      for (const event of events) {
        for (const handler of handlers) handler(event);
      }
    },
  };
}
