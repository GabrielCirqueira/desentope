// O relógio do jogo: regras a 60 passos por segundo, desenho na velocidade da tela.
import { TEMPOS } from '#configuracao/partida/passo-fixo';

export interface TratadoresDoCiclo {
  passo(dtEmSegundos: number): void;
  /** `alpha` vai de 0 a 1 entre o passo anterior e o atual, para suavizar o desenho. */
  desenhar(alpha: number, quadroEmSegundos: number): void;
}

export interface Ciclo {
  /** Chamada uma vez por quadro, com o relógio em segundos. */
  quadro(tempoEmSegundos: number): void;
  definirPausado(pausado: boolean): void;
}

// Folga para o erro de soma não engolir um passo.
const EPSILON = 1e-9;

export function criarCiclo(tratadores: TratadoresDoCiclo): Ciclo {
  const { passoEmSegundos, passosMaximosPorQuadro } = TEMPOS;
  let ultimoTempo: number | null = null;
  let acumulado = 0;
  let pausado = false;

  const avancar = (decorrido: number) => {
    acumulado += decorrido;
    for (let i = 0; i < passosMaximosPorQuadro && acumulado >= passoEmSegundos - EPSILON; i++) {
      tratadores.passo(passoEmSegundos);
      acumulado -= passoEmSegundos;
    }
    // O atraso além do limite é jogado fora, para o jogo não travar tentando recuperar.
    if (acumulado >= passoEmSegundos) acumulado %= passoEmSegundos;
  };

  return {
    quadro(tempoEmSegundos) {
      const decorrido =
        ultimoTempo === null || pausado ? 0 : Math.max(0, tempoEmSegundos - ultimoTempo);
      ultimoTempo = tempoEmSegundos;
      avancar(decorrido);
      tratadores.desenhar(Math.max(0, acumulado / passoEmSegundos), decorrido);
    },
    definirPausado(valor) {
      pausado = valor;
      // Ao voltar, o tempo parado não conta.
      ultimoTempo = null;
      acumulado = 0;
    },
  };
}

/** Folga para a tela de 60 não virar 30 num limite de 60. */
const FOLGA_DO_LIMITE_EM_SEGUNDOS = 0.002;

/** Diz se este quadro entra, com o limite pedido nas opções (zero é sem limite). */
export function criarPortaoDoQuadro(): (tempoEmSegundos: number, porSegundo: number) => boolean {
  let ultimo = -Infinity;
  return (tempoEmSegundos, porSegundo) => {
    if (porSegundo <= 0) return true;
    if (tempoEmSegundos - ultimo < 1 / porSegundo - FOLGA_DO_LIMITE_EM_SEGUNDOS) return false;
    ultimo = tempoEmSegundos;
    return true;
  };
}
