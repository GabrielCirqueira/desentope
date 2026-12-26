// Por onde os acontecimentos do jogo chegam a quem quer ouvir: desenho, painel e som.
import type { EventoDoJogo } from '#regras/partida/eventos';

export type TratadorDoEventoDoJogo = (evento: EventoDoJogo) => void;

export interface CanalDoEvento {
  escutar(tratador: TratadorDoEventoDoJogo): void;
  publicar(eventos: readonly EventoDoJogo[]): void;
}

export function criarCanalDoEvento(): CanalDoEvento {
  const tratadores: TratadorDoEventoDoJogo[] = [];
  return {
    escutar(tratador) {
      tratadores.push(tratador);
    },
    publicar(eventos) {
      for (const evento of eventos) {
        for (const tratador of tratadores) tratador(evento);
      }
    },
  };
}
