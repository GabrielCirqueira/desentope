// Onde e de que tamanho a cabeça aparece: não atravessa nada e não tapa a tela. A faixa não muda.
import { Box3, type Object3D, type PerspectiveCamera, Vector3 } from 'three';
import { JOGADOR } from '#configuracao/jogador/corpo';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { ESCOVAO_NA_TELA as TELA } from '#configuracao/lodo/sensacao-de-limpar';
import { recolherProximoDaqui } from '#regras/lixo/alvos/grade-de-alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const proximos: number[] = [];

/** A borda da frente encosta em parede, carro, monte ou objeto grande neste ponto? */
function encosta(estado: EstadoDoJogo, x: number, z: number): boolean {
  if (dadosDe(estado).obstaculos.batidas(x, z)) return true;
  recolherProximoDaqui(estado.alvos, x, z, proximos);
  return proximos.some((indice) => {
    const alvo = estado.alvos[indice];
    if (!alvo || alvo.pecasRestantes === 0 || (alvo.tipo !== 'pile' && alvo.tipo !== 'big'))
      return false;
    return Math.hypot(alvo.x - x, alvo.z - z) < RAIO_DO_ALVO_EM_METROS[alvo.tipo];
  });
}

/** Do pé da pessoa até a borda da frente: o que falta para não passar de uma parede no caminho. */
function recuoDaParede(estado: EstadoDoJogo, adiante: number): number {
  const { ferramentaDoChao: cabeca, jogador } = estado;
  const ate = Math.hypot(cabeca.x - jogador.x, cabeca.z - jogador.z) + adiante;
  const sin = Math.sin(jogador.giro);
  const cos = Math.cos(jogador.giro);
  for (let d = TELA.pertoDoPeEmMetros; d < ate; d += TELA.passoDoRecuoEmMetros)
    if (encosta(estado, jogador.x - sin * d, jogador.z - cos * d)) return ate - d;
  return 0;
}

/** Quanto a cabeça volta para trás para não entrar em nada. */
function recuoPedido(estado: EstadoDoJogo, frenteEmMetros: number, meiaLargura: number): number {
  const { ferramentaDoChao: cabeca, jogador } = estado;
  const sin = Math.sin(jogador.giro);
  const cos = Math.cos(jogador.giro);
  // A parede já conta com a folga da pessoa: desconta para a borda chegar perto dela.
  const adiante = frenteEmMetros - JOGADOR.raioEmMetros;
  const daParede = recuoDaParede(estado, adiante);
  if (daParede > 0) return daParede;
  for (let recuo = 0; recuo < TELA.recuoMaximoEmMetros; recuo += TELA.passoDoRecuoEmMetros) {
    let livre = true;
    for (let lado = -1; lado <= 1 && livre; lado++) {
      const x = cabeca.x - sin * (adiante - recuo) + cos * lado * meiaLargura * 0.8;
      const z = cabeca.z - cos * (adiante - recuo) - sin * lado * meiaLargura * 0.8;
      livre = !encosta(estado, x, z);
    }
    if (livre) return recuo;
  }
  return TELA.recuoMaximoEmMetros;
}

export function criarRecuo() {
  let recuo = 0;
  return (
    cabeca: Object3D,
    estado: EstadoDoJogo,
    frenteEmMetros: number,
    larguraEmMetros: number,
    dtEmSegundos: number,
  ): void => {
    const pedido = recuoPedido(estado, frenteEmMetros, larguraEmMetros / 2);
    recuo += (pedido - recuo) * Math.min(1, TELA.recuoPorSegundo * dtEmSegundos);
    const paraTras = recuo - TELA.adianteDaMiraEmMetros;
    cabeca.position.x += Math.sin(estado.jogador.giro) * paraTras;
    cabeca.position.z += Math.cos(estado.jogador.giro) * paraTras;
  };
}

const canto = new Vector3();

/** Que parte da tela a caixa do modelo ocupa, em largura e altura. */
function parteDaTela(cabeca: Object3D, caixa: Box3, camera: PerspectiveCamera) {
  let x0 = Number.POSITIVE_INFINITY;
  let x1 = Number.NEGATIVE_INFINITY;
  let y0 = x0;
  let y1 = x1;
  for (let c = 0; c < 8; c++) {
    canto.set(
      c & 1 ? caixa.max.x : caixa.min.x,
      c & 2 ? caixa.max.y : caixa.min.y,
      c & 4 ? caixa.max.z : caixa.min.z,
    );
    canto.applyMatrix4(cabeca.matrixWorld).project(camera);
    x0 = Math.min(x0, canto.x);
    x1 = Math.max(x1, canto.x);
    y0 = Math.min(y0, canto.y);
    y1 = Math.max(y1, canto.y);
  }
  return { largura: (x1 - x0) / 2, altura: (y1 - y0) / 2 };
}

/** Grande demais na tela, a cabeça encolhe só o que passou. */
export function caberNaTela(cabeca: Object3D, caixa: Box3, camera: PerspectiveCamera): void {
  // Duas voltas: encolher muda a perspectiva um pouco.
  for (let volta = 0; volta < 2; volta++) {
    cabeca.updateMatrixWorld();
    const { largura, altura } = parteDaTela(cabeca, caixa, camera);
    cabeca.scale.x *= Math.min(1, TELA.larguraMaxima / largura);
    const alto = Math.min(1, TELA.alturaMaxima / altura);
    cabeca.scale.y *= alto;
    cabeca.scale.z *= alto;
  }
}

export const medirCaixa = (modelo: Object3D): Box3 => new Box3().setFromObject(modelo);
