// Onde a pessoa está e onde pode ficar.
import { COMECO_DO_JOGADOR, JOGADOR } from '#configuracao/jogador/corpo';
import type { MovimentoDoJogador } from '#regras/jogador/estado-do-movimento';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** O corpo da pessoa: onde está e como se move. Parte do estado do jogo. */
export interface ParteDoJogador {
  jogador: PoseDoJogador;
  /** Posição no passo anterior, para o desenho suavizar. */
  jogadorAnterior: PoseDoJogador;
  /** Velocidade, pulo e deslize: muda a cada passo e não é salvo. */
  movimento: MovimentoDoJogador;
  /** O Shift estava segurado e a pessoa andou neste passo. Só o desenho lê: abre o campo de visão. */
  correndo: boolean;
}

export interface PoseDoJogador {
  x: number;
  y: number;
  z: number;
  /** 0 olha para -Z; positivo gira para a esquerda. */
  giro: number;
  inclinacao: number;
}

export function criarPoseDoJogador(): PoseDoJogador {
  return { ...COMECO_DO_JOGADOR, inclinacao: 0 };
}

export function copiarPose(from: PoseDoJogador, ate: PoseDoJogador): void {
  ate.x = from.x;
  ate.y = from.y;
  ate.z = from.z;
  ate.giro = from.giro;
  ate.inclinacao = from.inclinacao;
}

export function girarJogador(pose: PoseDoJogador, dx: number, dy: number): void {
  pose.giro -= dx * JOGADOR.radianosPorPontoDoMouse;
  const inclinacao = pose.inclinacao - dy * JOGADOR.radianosPorPontoDoMouse;
  pose.inclinacao = Math.max(
    -JOGADOR.inclinacaoMaximaEmRadianos,
    Math.min(JOGADOR.inclinacaoMaximaEmRadianos, inclinacao),
  );
}

/** Dá para ficar neste ponto? Chão que existe e nenhum obstáculo em cima. */
export function podeFicarEm(dados: DadosDaRegiao, x: number, z: number): boolean {
  return dados.terreno.alturaEm(x, z) !== null && !dados.obstaculos.batidas(x, z);
}

/** A altura do chão, se de `fromY` dá para ir ao ponto andando; senão null. */
export function alturaDoPasso(
  dados: DadosDaRegiao,
  x: number,
  z: number,
  deY: number,
  bloqueado?: (x: number, z: number) => boolean,
): number | null {
  const altura = dados.terreno.alturaEm(x, z);
  if (altura === null || dados.obstaculos.batidas(x, z) || bloqueado?.(x, z)) return null;
  const subida = altura - deY;
  // Desnível alto só se vence por escada ou rampa; descer pulando da calçada vale.
  if (subida > JOGADOR.degrauAlcancavelEmMetros || -subida > JOGADOR.quedaDoAlcanceEmMetros)
    return null;
  return altura;
}

function tentarMover(
  dados: DadosDaRegiao,
  pose: PoseDoJogador,
  x: number,
  z: number,
  bloqueado?: (x: number, z: number) => boolean,
): boolean {
  const altura = alturaDoPasso(dados, x, z, pose.y, bloqueado);
  if (altura === null) return false;
  pose.x = x;
  pose.z = z;
  pose.y = altura;
  return true;
}

/** `right` e `forward` vão de -1 a 1. Na parede, desliza por um eixo de cada vez. */
export function andarJogador(
  dados: DadosDaRegiao,
  pose: PoseDoJogador,
  direita: number,
  paraFrente: number,
  metros: number,
  bloqueado?: (x: number, z: number) => boolean,
): void {
  // Na diagonal não se anda mais rápido.
  const comprimento = Math.max(1, Math.hypot(direita, paraFrente));
  const sin = Math.sin(pose.giro);
  const cos = Math.cos(pose.giro);
  const dx = ((direita * cos - paraFrente * sin) / comprimento) * metros;
  const dz = ((-direita * sin - paraFrente * cos) / comprimento) * metros;
  if (tentarMover(dados, pose, pose.x + dx, pose.z + dz, bloqueado)) return;
  if (tentarMover(dados, pose, pose.x + dx, pose.z, bloqueado)) return;
  tentarMover(dados, pose, pose.x, pose.z + dz, bloqueado);
}
