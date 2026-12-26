// Andar e correr: a velocidade que se quer e o passo, sem atravessar parede.
import { JOGADOR } from '#configuracao/jogador/corpo';
import {
  aproximar,
  type Bloqueado,
  type EntradaDoMover,
  type MovimentoDoJogador,
  type VelocidadesDoMover,
} from '#regras/jogador/estado-do-movimento';
import type { PoseDoJogador } from '#regras/jogador/jogador';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const PROPORCAO_DO_AGACHAMENTO =
  JOGADOR.agachamentoEmMetrosPorSegundo / JOGADOR.caminhadaEmMetrosPorSegundo;

const desejo = { x: 0, z: 0 };

export function direcaoDoDesejo(pose: PoseDoJogador, entrada: EntradaDoMover): void {
  const comprimento = Math.max(1, Math.hypot(entrada.direita, entrada.paraFrente));
  const sin = Math.sin(pose.giro);
  const cos = Math.cos(pose.giro);
  desejo.x = (entrada.direita * cos - entrada.paraFrente * sin) / comprimento;
  desejo.z = (-entrada.direita * sin - entrada.paraFrente * cos) / comprimento;
}

export function velocidadeDoAlvo(entrada: EntradaDoMover, velocidades: VelocidadesDoMover): number {
  const velocidade = entrada.agachamento
    ? velocidades.caminhada * PROPORCAO_DO_AGACHAMENTO
    : entrada.run
      ? velocidades.run
      : velocidades.caminhada;
  return Math.min(velocidade, JOGADOR.maximoEmMetrosPorSegundo);
}

export function guiar(movimento: MovimentoDoJogador, desejado: number, dt: number): void {
  const andando = desejo.x !== 0 || desejo.z !== 0;
  const taxa = aproximar(
    andando ? JOGADOR.velocidadeParaCimaEmSegundos : JOGADOR.lentoParaBaixoEmSegundos,
    dt,
  );
  const controle = movimento.noChao ? 1 : JOGADOR.controleDoAr;
  movimento.vx += (desejo.x * desejado - movimento.vx) * taxa * controle;
  movimento.vz += (desejo.z * desejado - movimento.vz) * taxa * controle;
}

/** Dá para entrar neste ponto? Chão que existe, nada na frente e um degrau que se sobe. */
function podeEntrar(
  dados: DadosDaRegiao,
  pose: PoseDoJogador,
  movimento: MovimentoDoJogador,
  x: number,
  z: number,
  bloqueado?: Bloqueado,
) {
  const terreno = dados.terreno.alturaEm(x, z);
  if (terreno === null || dados.obstaculos.batidas(x, z)) return false;
  if (dados.paredes.batidas(x, z) || bloqueado?.(x, z)) return false;
  const alcance = movimento.noChao
    ? JOGADOR.degrauMaximoEmMetros
    : JOGADOR.toleranciaDoTerrenoEmMetros;
  return terreno <= pose.y + alcance;
}

/** Um passo longo é andado em pedaços menores que meio corpo: nenhuma parede fina é pulada. */
export function moverHorizontal(
  dados: DadosDaRegiao,
  pose: PoseDoJogador,
  movimento: MovimentoDoJogador,
  dt: number,
  bloqueado?: Bloqueado,
): void {
  const metros = Math.hypot(movimento.vx, movimento.vz) * dt;
  const pedacos = Math.max(1, Math.ceil(metros / (JOGADOR.raioEmMetros / 2)));
  for (let i = 0; i < pedacos; i++) moverUmPedaco(dados, pose, movimento, dt / pedacos, bloqueado);
}

/** Anda pelo que a velocidade pede; na parede, desliza por um eixo de cada vez. */
function moverUmPedaco(
  dados: DadosDaRegiao,
  pose: PoseDoJogador,
  movimento: MovimentoDoJogador,
  dt: number,
  bloqueado?: Bloqueado,
) {
  const x = pose.x + movimento.vx * dt;
  const z = pose.z + movimento.vz * dt;
  if (podeEntrar(dados, pose, movimento, x, z, bloqueado)) {
    pose.x = x;
    pose.z = z;
    return;
  }
  if (podeEntrar(dados, pose, movimento, x, pose.z, bloqueado)) {
    pose.x = x;
    movimento.vz = 0;
  } else if (podeEntrar(dados, pose, movimento, pose.x, z, bloqueado)) {
    pose.z = z;
    movimento.vx = 0;
  } else {
    movimento.vx = 0;
    movimento.vz = 0;
    movimento.deslizeEmSegundos = 0;
  }
}
