// Os sons dos lotes 9 e 10 que dependem do tipo do que aconteceu: conserto, brinquedo, festa.

import { MONTAGEM_DA_BARRACA } from '#configuracao/feira/montagem-da-barraca';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import type { NomeDoSom } from '#configuracao/som/sons';
import { VIDA_DO_SOM } from '#configuracao/som/volumes-e-canais';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { MotorDoAudio } from '#som/motor/motor-de-som';

/** O som de cada brinquedo (ou assento), pelo `id` do evento `toyUsed`. */
const SOM_DO_BRINQUEDO: Record<string, NomeDoSom | undefined> = {
  'swing-1': 'swing',
  'swing-plaza': 'swing',
  'seesaw-1': 'seesaw',
  'slide-1': 'slide',
  gazebo: 'gazebo',
  bench: 'stepDeck',
  cafe: 'stepDeck',
};

const SOM_DO_CONSERTO = {
  repair: 'hammer',
  stall: 'stallBuild',
  plant: 'plant',
  toy: 'hammer',
} as const;

export function criarReacoesDaVida(audio: MotorDoAudio): (evento: EventoDoJogo) => void {
  const criancaEm = new Map<string, number>();
  const risada = (id: string): void => {
    const agora = performance.now() / 1000;
    if (
      agora - (criancaEm.get(id) ?? Number.NEGATIVE_INFINITY) <
      VIDA_DO_SOM.vaoDaCriancaEmSegundos
    )
      return;
    criancaEm.set(id, agora);
    audio.tocar('kidLaugh');
  };
  const brinquedoUsado = (id: string): void => {
    const som = SOM_DO_BRINQUEDO[id];
    if (!som) return;
    audio.tocar(som);
    if (som === 'swing' || som === 'seesaw' || som === 'slide') risada(id);
  };
  const consertado = (evento: Extract<EventoDoJogo, { type: 'consertoPronto' }>): void => {
    audio.tocar(SOM_DO_CONSERTO[evento.tipo]);
    // A peça nova assenta no fim da troca: a última batida cai ali.
    if (evento.tipo === 'repair' || evento.tipo === 'toy') {
      audio.tocar('hammer', 1, CONSERTO.trocaEmSegundos);
    }
    // Na montagem, as marteladas no ritmo das etapas.
    if (evento.tipo === 'stall') {
      for (const atraso of MONTAGEM_DA_BARRACA.marretaEmSegundos) audio.tocar('hammer', 1, atraso);
    }
    // Uma criança aparece no brinquedo recém-erguido: ri uma vez.
    if (evento.tipo === 'toy') risada(`built-${evento.indice}`);
  };
  return (evento) => {
    if (evento.type === 'consertoPronto') {
      consertado(evento);
    } else if (evento.type === 'brinquedoUsado') brinquedoUsado(evento.id);
    else if (evento.type === 'festaDaCidade' && evento.perfeito) audio.tocar('fireworks');
  };
}
