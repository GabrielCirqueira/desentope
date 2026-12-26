// O passo do jogo, igual, com um lugar para espiar: o retrato da reforma lê a partida por aqui.
import type { EstadoDoJogo } from '#regras/partida/estado';
import { passo as passoDoJogo } from '#regras/partida/passo';

type Espiar = (estado: EstadoDoJogo, acontecimentos: number) => void;

const vigia: { espiar: Espiar | null } = { espiar: null };

/** Chama `espiar` depois de cada passo do robô, com quantos acontecimentos ele teve. */
export function vigiarPassos(espiar: Espiar): void {
  vigia.espiar = espiar;
}

export const passo: typeof passoDoJogo = (...pedido) => {
  const acontecimentos = passoDoJogo(...pedido);
  vigia.espiar?.(pedido[0], acontecimentos.length);
  return acontecimentos;
};
