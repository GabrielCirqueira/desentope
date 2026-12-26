// O passo do jogo, igual, com um lugar para espiar: o retrato da reforma lê a partida por aqui.
import type { GameState } from '#regras/partida/estado';
import { step as passoDoJogo } from '#regras/partida/passo';

type Espiar = (estado: GameState, acontecimentos: number) => void;

const vigia: { espiar: Espiar | null } = { espiar: null };

/** Chama `espiar` depois de cada passo do robô, com quantos acontecimentos ele teve. */
export function vigiarPassos(espiar: Espiar): void {
  vigia.espiar = espiar;
}

export const step: typeof passoDoJogo = (...pedido) => {
  const acontecimentos = passoDoJogo(...pedido);
  vigia.espiar?.(pedido[0], acontecimentos.length);
  return acontecimentos;
};
