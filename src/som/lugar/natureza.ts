// A praça começa abafada e quase vazia, e ganha um som a cada área limpa.

import { REABERTURA } from '#configuracao/lixo/area-quase-limpa';
import { CENTROS_DA_AREA } from '#configuracao/lixo/espalhamento';
import { CONSERTOS } from '#configuracao/reabertura/consertos';
import { AMBIENTE_DA_REGIAO, NATUREZA as N } from '#configuracao/som/natureza';
import type { NomeDoSom } from '#configuracao/som/sons';
import { ehAreaLimpa } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import type { MotorDoAudio } from '#som/motor/motor-de-som';

const misturar = (from: number, ate: number, parte: number) => from + (ate - from) * parte;
const entre = (alcance: readonly [number, number]) =>
  misturar(alcance[0], alcance[1], Math.random());

/** De 1 (em cima) a 0 (longe). */
function perto({ jogador }: EstadoDoJogo, x: number, z: number): number {
  return Math.max(0, 1 - Math.hypot(jogador.x - x, jogador.z - z) / N.escutaEmMetros);
}

function centroDaAreaPerto(estado: EstadoDoJogo, area: number): number {
  const [x, z] = CENTROS_DA_AREA[area] ?? [0, 0];
  return perto(estado, x, z);
}

/** O ralo já aberto mais perto: é nele que a água corre. */
function raloPertoAberto(estado: EstadoDoJogo): number {
  let melhor = 0;
  for (const alvo of estado.alvos) {
    if (alvo.tipo !== 'drain' || alvo.pecasRestantes > 0) continue;
    melhor = Math.max(melhor, perto(estado, alvo.x, alvo.z));
  }
  return melhor;
}

function ciclos(audio: MotorDoAudio, estado: EstadoDoJogo, limpo: boolean[]): void {
  const parte = limpo.filter(Boolean).length / limpo.length;
  const final = estado.finale.etapa === 'done';
  const segurar = (nome: NomeDoSom, nivel: number) => audio.somContinuo(nome, nivel > 0, nivel);
  segurar('wind', misturar(N.wind.from, N.wind.to, parte));
  segurar('city', misturar(N.city.from, N.city.to, parte));
  const agua = estado.aguaEmMetros > 0;
  segurar('stillWater', agua ? 1 - parte : 0);
  segurar('runningWater', agua ? raloPertoAberto(estado) : 0);
  const passaros = final ? N.birdsong.finale : misturar(N.birdsong.from, N.birdsong.to, parte);
  segurar('birdsong', limpo[N.areas.leaves] ? passaros : 0);
  segurar('chatter', limpo[N.areas.wood] ? centroDaAreaPerto(estado, N.areas.wood) : 0);
  const praca = limpo[N.areas.concrete]
    ? perto(estado, REABERTURA.fountain.x, REABERTURA.fountain.z)
    : 0;
  const consertado = CONSERTOS.findIndex((item) => item.inteiro === 'fountain');
  const ponto = CONSERTOS[consertado];
  const proprio =
    ponto && estado.reabertura.consertado[consertado] ? perto(estado, ponto.x, ponto.z) : 0;
  segurar('fountain', Math.max(praca, proprio));
  segurar('crickets', final ? 1 : 0);
}

type Vida = keyof typeof N.vida;

function tocarVida(audio: MotorDoAudio, nome: Vida, atrasoEmSegundos = 0): void {
  const lado = Math.random() * 2 - 1;
  audio.tocar(nome, entre(N.volume), atrasoEmSegundos, entre(N.inclinacao), lado);
}

/** Pássaro, cachorro, bicicleta e sino, cada um no seu intervalo. */
function criarVida(audio: MotorDoAudio) {
  const esperas = new Map<Vida, number>();
  return (limpo: boolean[], dtEmSegundos: number): void => {
    for (const nome of Object.keys(N.vida) as Vida[]) {
      const { area, intervaloEmSegundos } = N.vida[nome];
      if (!limpo[area]) continue;
      const ocupado = nome === 'bird' && limpo[N.areas.bottles];
      const esquerda = (esperas.get(nome) ?? entre(intervaloEmSegundos)) - dtEmSegundos;
      if (esquerda > 0) esperas.set(nome, esquerda);
      else {
        tocarVida(audio, nome);
        esperas.set(nome, entre(ocupado ? N.passarosOcupadosEmSegundos : intervaloEmSegundos));
      }
    }
  };
}

const NOMES_DO_CICLO: readonly NomeDoSom[] = [
  'wind',
  'city',
  'stillWater',
  'runningWater',
  'birdsong',
  'chatter',
  'fountain',
  'crickets',
  'marketAmbience',
  'parkAmbience',
];

/** Na feira e no parque só tocam os contínuos da região, mais fortes conforme ela é limpa. */
function ciclosDaRegiao(audio: MotorDoAudio, estado: EstadoDoJogo, parte: number): void {
  const misturas: Partial<Record<NomeDoSom, { from: number; to: number }>> =
    AMBIENTE_DA_REGIAO[estado.regiao as 'market' | 'park'];
  for (const nome of NOMES_DO_CICLO) {
    const alcance = misturas[nome];
    const nivel = alcance ? misturar(alcance.from, alcance.to, parte) : 0;
    audio.somContinuo(nome, nivel > 0, nivel);
  }
}

export function criarNatureza(audio: MotorDoAudio) {
  const vida = criarVida(audio);
  let antes: boolean[] | null = null;
  return (estado: EstadoDoJogo, dtEmSegundos: number): void => {
    if (estado.regiao !== 'plaza') {
      antes = null;
      audio.definirAmbienteAberto(1);
      ciclosDaRegiao(
        audio,
        estado,
        estado.areas.filter((area) => area.done).length / estado.areas.length,
      );
      return;
    }
    const limpo = estado.areas.map((_, area) => ehAreaLimpa(estado, area));
    for (const nome of Object.keys(N.vida) as Vida[]) {
      const { area } = N.vida[nome];
      // Acabou de ficar limpa: o som novo se apresenta.
      if (antes && limpo[area] && !antes[area]) tocarVida(audio, nome, N.boasVindasEmSegundos);
    }
    antes = limpo;
    audio.definirAmbienteAberto(pegarLimpoEmPorcentagem(estado) / 100);
    ciclos(audio, estado, limpo);
    vida(limpo, dtEmSegundos);
  };
}
