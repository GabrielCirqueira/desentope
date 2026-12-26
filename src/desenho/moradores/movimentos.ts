// Os movimentos de uma pessoa, feitos por conta: andar, respirar, olhar, acenar, comemorar e sentar.
import { DESENHO_DOS_MORADORES as VIEW } from '#configuracao/moradores/moradores-na-tela';
import type { Corpo } from '#desenho/moradores/multidao';

export interface Clima {
  andando: boolean;
  sentando: boolean;
  /** Segundos que faltam do aceno e da comemoração. */
  acenando: number;
  comemorando: number;
}

const VIRADA = Math.PI * 2;

/** Vira a cabeça para a pessoa que joga, se ela está perto. */
export function olharParaJogador(corpo: Corpo, jogador: { x: number; z: number }): void {
  const dx = jogador.x - corpo.x;
  const dz = jogador.z - corpo.z;
  let angulo = 0;
  if (Math.hypot(dx, dz) < VIEW.olhar.meters) {
    angulo = Math.atan2(dx, dz) - corpo.virado;
    angulo = Math.atan2(Math.sin(angulo), Math.cos(angulo));
  }
  corpo.cabeca = Math.max(-VIEW.olhar.radianos, Math.min(VIEW.olhar.radianos, angulo));
}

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
  corpo.abertura = 0;
  corpo.respirar = 1 + Math.sin(relogio * VIEW.balancoParadoEmHertz * VIRADA) * VIEW.respirarParte;
  if (clima.andando) andar(corpo, relogio);
  if (clima.sentando) {
    corpo.lDaPerna = VIEW.pernaDaSentadaEmRadianos;
    corpo.rDaPerna = VIEW.pernaDaSentadaEmRadianos;
    corpo.y -= VIEW.quedaDaSentadaEmMetros;
  }
  if (clima.acenando > 0) {
    corpo.rDoBraco = VIEW.onda.bracoEmRadianos;
    corpo.abertura =
      VIEW.onda.aberturaEmRadianos +
      Math.sin(relogio * VIEW.onda.hertz * VIRADA) * VIEW.onda.gingadoEmRadianos;
  }
  if (clima.comemorando > 0) {
    corpo.lDoBraco = VIEW.comemorar.bracoEmRadianos;
    corpo.rDoBraco = VIEW.comemorar.bracoEmRadianos;
    corpo.abertura = VIEW.comemorar.aberturaEmRadianos;
    corpo.y +=
      Math.abs(Math.sin(relogio * VIEW.comemorar.pulinhoEmHertz * Math.PI)) *
      VIEW.comemorar.pulinhoEmMetros;
  }
}
