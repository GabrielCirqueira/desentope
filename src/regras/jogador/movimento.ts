// O movimento do corpo: andar, correr, pular e deslizar.
import { JOGADOR } from '#configuracao/jogador/corpo';
import type { PoseDoJogador } from '#regras/jogador/jogador';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** O que o corpo está fazendo além de onde está: velocidade, pulo, deslize. Não é salvo. */
export interface MovimentoDoJogador {
  vx: number;
  vz: number;
  vy: number;
  noChao: boolean;
  toleranciaEmSegundos: number;
  memoriaDoPuloEmSegundos: number;
  deslizeEmSegundos: number;
  xDoDeslize: number;
  zDoDeslize: number;
  agachando: boolean;
  /** Quanto os olhos estão abaixo do normal (agachado). Sempre zero ou negativo. */
  desvioDoOlhoEmMetros: number;
}

export function criarMovimento(): MovimentoDoJogador {
  return {
    vx: 0,
    vz: 0,
    vy: 0,
    noChao: true,
    toleranciaEmSegundos: 0,
    memoriaDoPuloEmSegundos: 0,
    deslizeEmSegundos: 0,
    xDoDeslize: 0,
    zDoDeslize: 0,
    agachando: false,
    desvioDoOlhoEmMetros: 0,
  };
}

/** O que a pessoa pede neste passo. `jump` vale só no passo em que apertou. */
export interface EntradaDoMover {
  direita: number;
  paraFrente: number;
  run: boolean;
  agachamento: boolean;
  pulo: boolean;
}

/** Velocidades já com Botas e água: andar e correr. Agachar segue a mesma proporção. */
export interface VelocidadesDoMover {
  caminhada: number;
  run: number;
}

export type Bloqueado = (x: number, z: number) => boolean;

const VELOCIDADE_DO_PULO = Math.sqrt(
  2 * JOGADOR.gravidadeEmMetrosPorSegundo * JOGADOR.alturaDoPuloEmMetros,
);
const PROPORCAO_DO_DESLIZE = JOGADOR.fatorDoFimDoDeslize;
const PROPORCAO_DO_AGACHAMENTO =
  JOGADOR.agachamentoEmMetrosPorSegundo / JOGADOR.caminhadaEmMetrosPorSegundo;
const desejo = { x: 0, z: 0 };

/** Aproximação exponencial: chega a 90% do alvo em `secondsTo90`, em qualquer taxa de passos. */
const aproximar = (segundosAte90: number, dt: number): number =>
  1 - Math.exp((-dt * Math.LN10) / segundosAte90);

function direcaoDoDesejo(pose: PoseDoJogador, entrada: EntradaDoMover): void {
  const comprimento = Math.max(1, Math.hypot(entrada.direita, entrada.paraFrente));
  const sin = Math.sin(pose.giro);
  const cos = Math.cos(pose.giro);
  desejo.x = (entrada.direita * cos - entrada.paraFrente * sin) / comprimento;
  desejo.z = (-entrada.direita * sin - entrada.paraFrente * cos) / comprimento;
}

function velocidadeDoAlvo(entrada: EntradaDoMover, velocidades: VelocidadesDoMover): number {
  const velocidade = entrada.agachamento
    ? velocidades.caminhada * PROPORCAO_DO_AGACHAMENTO
    : entrada.run
      ? velocidades.run
      : velocidades.caminhada;
  return Math.min(velocidade, JOGADOR.maximoEmMetrosPorSegundo);
}

/** Agachar correndo, no chão, começa um deslize na direção em que se vai. */
function talvezDeslizeDoComeco(
  movimento: MovimentoDoJogador,
  entrada: EntradaDoMover,
  velocidades: VelocidadesDoMover,
): void {
  const velocidade = Math.hypot(movimento.vx, movimento.vz);
  const rapido = velocidade > velocidades.caminhada * JOGADOR.fatorDaVelocidadeMinimaDoDeslize;
  if (
    !entrada.agachamento ||
    movimento.agachando ||
    !movimento.noChao ||
    movimento.deslizeEmSegundos > 0 ||
    !rapido
  )
    return;
  movimento.deslizeEmSegundos = JOGADOR.deslizeEmSegundos;
  movimento.xDoDeslize = movimento.vx / velocidade;
  movimento.zDoDeslize = movimento.vz / velocidade;
}

function deslizarVelocidade(movimento: MovimentoDoJogador, dt: number): void {
  const esquerda = movimento.deslizeEmSegundos / JOGADOR.deslizeEmSegundos;
  const velocidade =
    JOGADOR.deslizeEmMetrosPorSegundo *
    (PROPORCAO_DO_DESLIZE + (1 - PROPORCAO_DO_DESLIZE) * esquerda);
  movimento.vx = movimento.xDoDeslize * velocidade;
  movimento.vz = movimento.zDoDeslize * velocidade;
  movimento.deslizeEmSegundos = Math.max(0, movimento.deslizeEmSegundos - dt);
}

function guiar(movimento: MovimentoDoJogador, desejado: number, dt: number): void {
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
  if (terreno === null || dados.obstaculos.batidas(x, z) || bloqueado?.(x, z)) return false;
  const alcance = movimento.noChao
    ? JOGADOR.degrauMaximoEmMetros
    : JOGADOR.toleranciaDoTerrenoEmMetros;
  return terreno <= pose.y + alcance;
}

/** Anda pelo que a velocidade pede; na parede, desliza por um eixo de cada vez. */
function moverHorizontal(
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

function pular(movimento: MovimentoDoJogador, entrada: EntradaDoMover, dt: number): void {
  movimento.memoriaDoPuloEmSegundos = entrada.pulo
    ? JOGADOR.memoriaDoPuloEmSegundos
    : Math.max(0, movimento.memoriaDoPuloEmSegundos - dt);
  if (movimento.noChao) movimento.toleranciaEmSegundos = JOGADOR.toleranciaEmSegundos;
  else movimento.toleranciaEmSegundos = Math.max(0, movimento.toleranciaEmSegundos - dt);
  if (movimento.memoriaDoPuloEmSegundos === 0 || movimento.toleranciaEmSegundos === 0) return;
  movimento.vy = VELOCIDADE_DO_PULO;
  movimento.noChao = false;
  movimento.toleranciaEmSegundos = 0;
  movimento.memoriaDoPuloEmSegundos = 0;
}

/** No chão acompanha o piso; sem chão embaixo, cai com a gravidade e pousa. */
function atualizarVertical(
  dados: DadosDaRegiao,
  pose: PoseDoJogador,
  movimento: MovimentoDoJogador,
  dt: number,
): void {
  const terreno = dados.terreno.alturaEm(pose.x, pose.z) ?? pose.y;
  if (movimento.noChao) {
    if (pose.y - terreno <= JOGADOR.toleranciaDoTerrenoEmMetros) {
      pose.y = terreno;
      return;
    }
    movimento.noChao = false;
  }
  movimento.vy -= JOGADOR.gravidadeEmMetrosPorSegundo * dt;
  pose.y += movimento.vy * dt;
  if (pose.y > terreno || movimento.vy > 0) return;
  pose.y = terreno;
  movimento.vy = 0;
  movimento.noChao = true;
}

function atualizarOlhos(movimento: MovimentoDoJogador, dt: number): void {
  const desejado = movimento.agachando ? -JOGADOR.quedaDoOlhoDoAgachamentoEmMetros : 0;
  movimento.desvioDoOlhoEmMetros +=
    (desejado - movimento.desvioDoOlhoEmMetros) *
    aproximar(JOGADOR.olhoDoAgachamentoEmSegundos, dt);
}

/** Um passo do corpo: velocidade, deslize, pulo, queda e pouso. */
export function atualizarMovimento(
  dados: DadosDaRegiao,
  pose: PoseDoJogador,
  movimento: MovimentoDoJogador,
  entrada: EntradaDoMover,
  velocidades: VelocidadesDoMover,
  dt: number,
  bloqueado?: Bloqueado,
): void {
  direcaoDoDesejo(pose, entrada);
  talvezDeslizeDoComeco(movimento, entrada, velocidades);
  if (movimento.deslizeEmSegundos > 0) deslizarVelocidade(movimento, dt);
  else guiar(movimento, velocidadeDoAlvo(entrada, velocidades), dt);
  movimento.agachando = entrada.agachamento;
  moverHorizontal(dados, pose, movimento, dt, bloqueado);
  pular(movimento, entrada, dt);
  atualizarVertical(dados, pose, movimento, dt);
  atualizarOlhos(movimento, dt);
}
