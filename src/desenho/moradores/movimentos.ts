// Os movimentos de uma pessoa, feitos por conta: andar, respirar, acenar, comemorar e sentar.
import { SENTADO, DESENHO_DOS_MORADORES as VIEW } from '#configuracao/moradores/moradores-na-tela';
import { descansar } from '#desenho/moradores/descanso';
import type { Corpo } from '#desenho/moradores/multidao';

export interface Clima {
  andando: boolean;
  sentando: boolean;
  /** Segundos que faltam do aceno e da comemoração. */
  acenando: number;
  comemorando: number;
}

const VIRADA = Math.PI * 2;

function andar(corpo: Corpo, relogio: number): void {
  const fase = relogio * VIEW.golpeEmHertz * VIRADA;
  const golpe = Math.sin(fase) * VIEW.golpeEmRadianos;
  corpo.lDoBraco = golpe;
  corpo.rDoBraco = -golpe;
  corpo.lDaPerna = -golpe;
  corpo.rDaPerna = golpe;
  corpo.y += Math.abs(Math.sin(fase)) * VIEW.subidaDaCaminhadaEmMetros;
}

/** Preenche braços, pernas e o sobe e desce; `body.x`, `y` e `z` já vêm com o lugar. */
export function mover(corpo: Corpo, clima: Clima, relogio: number): void {
  corpo.lDoBraco = 0;
  corpo.rDoBraco = 0;
  corpo.lDaPerna = 0;
  corpo.rDaPerna = 0;
  corpo.lDaAbertura = 0;
  corpo.rDaAbertura = 0;
  corpo.queixo = 0;
  corpo.sentado = clima.sentando;
  corpo.respirar = 1 + Math.sin(relogio * VIEW.balancoParadoEmHertz * VIRADA) * VIEW.respirarParte;
  if (clima.andando) andar(corpo, relogio);
  else if (!clima.sentando) descansar(corpo, relogio);
  if (clima.sentando) {
    corpo.lDoBraco = SENTADO.bracoEmRadianos;
    corpo.rDoBraco = SENTADO.bracoEmRadianos;
  }
  if (clima.acenando > 0) {
    corpo.rDoBraco = VIEW.onda.bracoEmRadianos;
    corpo.rDaAbertura =
      VIEW.onda.aberturaEmRadianos +
      Math.sin(relogio * VIEW.onda.hertz * VIRADA) * VIEW.onda.gingadoEmRadianos;
  }
  if (clima.comemorando > 0) {
    corpo.lDoBraco = VIEW.comemorar.bracoEmRadianos;
    corpo.rDoBraco = VIEW.comemorar.bracoEmRadianos;
    corpo.lDaAbertura = corpo.rDaAbertura = VIEW.comemorar.aberturaEmRadianos;
    corpo.y +=
      Math.abs(Math.sin(relogio * VIEW.comemorar.pulinhoEmHertz * Math.PI)) *
      VIEW.comemorar.pulinhoEmMetros;
  }
}
