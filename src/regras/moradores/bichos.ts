// Onde estão o cachorro e o gato e o que fazem. Não são salvos: voltam sozinhos.

import { BICHOS } from '#configuracao/moradores/bichos';
import { esperarComLeo, segueJogador, seguir } from '#regras/moradores/cachorro';
import { moverGato } from '#regras/moradores/gato';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** E perto de um deles faz carinho. */
function pincelada(estado: EstadoDoJogo, segurarE: boolean, eventos: EventoDoJogo[]): void {
  const { bichos, jogador } = estado;
  const toque = segurarE && !bichos.estavaSegurado;
  bichos.estavaSegurado = segurarE;
  if (!toque) return;
  for (const quem of ['dog', 'cat'] as const) {
    const corpo = bichos[quem];
    if (
      !corpo.mostrado ||
      Math.hypot(jogador.x - corpo.x, jogador.z - corpo.z) > BICHOS.bichoEmMetros
    )
      continue;
    corpo.acariciado = BICHOS.bichoEmSegundos;
    eventos.push({ type: 'bichoAcariciado', bicho: quem });
    return;
  }
}

export function atualizarBichos(
  estado: EstadoDoJogo,
  segurarE: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  const { bichos } = estado;
  if (segueJogador(estado)) seguir(estado, dt, eventos);
  else esperarComLeo(estado);
  moverGato(estado, dt);
  pincelada(estado, segurarE, eventos);
  bichos.dog.acariciado -= dt;
  bichos.cat.acariciado -= dt;
}
