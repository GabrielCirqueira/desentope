// O balanço do corpo e da mão ao andar.
import type { PerspectiveCamera } from 'three';
import { SENSACAO_DO_CORPO } from '#configuracao/jogador/balanco-do-corpo';
import { JOGADOR } from '#configuracao/jogador/corpo';
import type { EstadoDoJogo } from '#regras/partida/estado';

const aproximar = (valor: number, alvo: number, quantia: number): number =>
  valor + Math.max(-quantia, Math.min(quantia, alvo - valor));
const suave = (segundos: number, dt: number): number => 1 - Math.exp(-dt / segundos);
const RADIANOS = Math.PI / 180;

/** Quanto a mão se afasta do lugar de sempre, em metros, no espaço dos olhos. */
export interface GingadoDaMao {
  x: number;
  y: number;
  z: number;
}

interface Balanco {
  y: number;
  x: number;
}

/** A câmera afunda no pouso, em proporção à velocidade da queda, e volta. */
function criarPouso() {
  let mergulho = 0;
  let maisBaixoVy = 0;
  let estavaNoChao = true;
  return (estado: EstadoDoJogo, escala: number, dt: number): number => {
    const { movimento } = estado;
    const pouso = SENSACAO_DO_CORPO.pouso;
    if (!movimento.noChao) maisBaixoVy = Math.min(maisBaixoVy, movimento.vy);
    if (movimento.noChao && !estavaNoChao) {
      const velocidade = -maisBaixoVy;
      if (velocidade > pouso.velocidadeDaQuedaMinimaEmMetrosPorSegundo) {
        mergulho =
          Math.min(pouso.mergulhoMaximoEmMetros, velocidade * pouso.mergulhoPorMetrosPorSegundo) *
          escala;
      }
      maisBaixoVy = 0;
    }
    estavaNoChao = movimento.noChao;
    mergulho *= Math.exp(-dt / pouso.recuperacaoEmSegundos);
    return mergulho;
  };
}

/** O balanço do passo: a fase anda com a distância, no ritmo do som do passo. */
function criarBalanco() {
  let fase = 0;
  const paraFora: Balanco = { y: 0, x: 0 };
  return (estado: EstadoDoJogo, escala: number, dt: number): Balanco => {
    const { movimento, correndo } = estado;
    const velocidade = Math.hypot(movimento.vx, movimento.vz);
    const passada = correndo
      ? SENSACAO_DO_CORPO.balanco.passadaDaCorridaEmMetros
      : SENSACAO_DO_CORPO.balanco.passadaDaCaminhadaEmMetros;
    if (movimento.noChao && velocidade > 0.3) fase += (velocidade * dt) / passada;
    const amplitude = correndo
      ? SENSACAO_DO_CORPO.balanco.corridaEmMetros
      : SENSACAO_DO_CORPO.balanco.caminhadaEmMetros;
    const andando = movimento.noChao
      ? Math.min(1, velocidade / JOGADOR.caminhadaEmMetrosPorSegundo)
      : 0;
    const ciclo = fase * Math.PI * 2;
    paraFora.y = Math.sin(ciclo * 2) * amplitude * andando * escala;
    paraFora.x =
      Math.sin(ciclo) * amplitude * SENSACAO_DO_CORPO.balanco.parteDoLado * andando * escala;
    return paraFora;
  };
}

/** A mão fica para trás do olhar, balança no passo, recolhe na corrida e abre no pulo. */
function criarMao() {
  let ultimoGiro = 0;
  let ultimaInclinacao = 0;
  let xDoAtraso = 0;
  let yDoAtraso = 0;
  let misturaDaCorrida = 0;
  let misturaDoAr = 0;
  const gingado: GingadoDaMao = { x: 0, y: 0, z: 0 };
  const { hand: mao } = SENSACAO_DO_CORPO;
  const limitar = (valor: number): number =>
    Math.max(-mao.atrasoMaximoEmMetros, Math.min(mao.atrasoMaximoEmMetros, valor));
  return (
    camera: PerspectiveCamera,
    estado: EstadoDoJogo,
    escala: number,
    dt: number,
    balanco: Balanco,
  ) => {
    xDoAtraso = limitar(xDoAtraso + (camera.rotation.y - ultimoGiro) * mao.atrasoEmMetrosPorRadian);
    yDoAtraso = limitar(
      yDoAtraso - (camera.rotation.x - ultimaInclinacao) * mao.atrasoEmMetrosPorRadian,
    );
    ultimoGiro = camera.rotation.y;
    ultimaInclinacao = camera.rotation.x;
    const fundo = Math.exp(-dt / mao.atrasoEmSegundos);
    xDoAtraso *= fundo;
    yDoAtraso *= fundo;
    misturaDaCorrida = aproximar(
      misturaDaCorrida,
      estado.correndo ? 1 : 0,
      dt / mao.misturaEmSegundos,
    );
    misturaDoAr = aproximar(
      misturaDoAr,
      estado.movimento.noChao ? 0 : 1,
      dt / mao.misturaEmSegundos,
    );
    const parteDoBalanco = mao.balancoEmMetros / SENSACAO_DO_CORPO.balanco.caminhadaEmMetros;
    gingado.x = (xDoAtraso + balanco.x * 0.8 + misturaDoAr * mao.arAbertoEmMetros) * escala;
    gingado.y =
      (yDoAtraso +
        balanco.y * parteDoBalanco -
        misturaDaCorrida * mao.quedaDaCorridaEmMetros +
        misturaDoAr * mao.elevacaoDoArEmMetros) *
      escala;
    gingado.z = misturaDaCorrida * mao.fundoDaPuxadaDaCorridaEmMetros * escala;
    return gingado;
  };
}

/**
 * O que se sente ao andar: acompanhar a queda, abrir o campo de visão, balançar no passo,
 * afundar no pouso, inclinar de lado e a mão com peso. `scale` é a opção (0 desliga tudo).
 */
export function criarSensacaoDoJogador() {
  let rodar = 0;
  let yDoOlho: number | null = null;
  let rolagem = 0;
  const pouso = criarPouso();
  const balanco = criarBalanco();
  const mao = criarMao();
  // Em 0,2 s o olho cobre quase toda a queda.
  const acompanhamentoEmSegundos = JOGADOR.quedaEmSegundos / 3;

  function rolagemDe(estado: EstadoDoJogo, giro: number, escala: number, dt: number): number {
    const { vx, vz } = estado.movimento;
    const lateral = vx * Math.cos(giro) - vz * Math.sin(giro);
    const desejado =
      (-lateral / JOGADOR.corridaEmMetrosPorSegundo) *
      SENSACAO_DO_CORPO.grausParaAndarDeLadoRolagem *
      RADIANOS *
      escala;
    rolagem += (desejado - rolagem) * suave(SENSACAO_DO_CORPO.rolagemEmSegundos, dt);
    return rolagem;
  }

  return {
    /**
     * Depois de posicionar a câmera no quadro. `scale` vai de 0 a 2 (1 é o padrão); em 0 não sobra
     * nenhum tremor, giro ou mudança de campo de visão. Devolve o quanto a mão se mexe.
     */
    atualizar(
      camera: PerspectiveCamera,
      estado: EstadoDoJogo,
      fovDaBaseEmGraus: number,
      escala: number,
      quadroEmSegundos: number,
    ): GingadoDaMao {
      rodar = aproximar(
        rodar,
        estado.correndo && escala > 0 ? 1 : 0,
        quadroEmSegundos / JOGADOR.fovDaCorridaEmSegundos,
      );
      const fov = fovDaBaseEmGraus + JOGADOR.fovDaCorridaEmGraus * rodar;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      const mergulho = pouso(estado, escala, quadroEmSegundos);
      const balancando = balanco(estado, escala, quadroEmSegundos);
      const alvo = camera.position.y;
      // Salto grande (partida carregada, câmera nova): sem deslizar.
      yDoOlho =
        yDoOlho === null || Math.abs(alvo - yDoOlho) > 2
          ? alvo
          : yDoOlho + (alvo - yDoOlho) * suave(acompanhamentoEmSegundos, quadroEmSegundos);
      camera.position.y = yDoOlho + balancando.y - mergulho;
      camera.translateX(balancando.x);
      camera.rotation.z = rolagemDe(estado, camera.rotation.y, escala, quadroEmSegundos);
      return mao(camera, estado, escala, quadroEmSegundos, balancando);
    },
  };
}
