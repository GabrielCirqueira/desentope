// Cria o desenhista do Three.js e cuida do tamanho da imagem.
import { PCFShadowMap, PerspectiveCamera, WebGLRenderer } from 'three';
import { ILUMINACAO } from '#configuracao/ambiente/luz-fixa';
import { CAMERA } from '#configuracao/jogador/camera';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import {
  AJUSTES_DA_QUALIDADE,
  type AjusteDaQualidade,
  type NivelDaQualidade,
} from '#configuracao/qualidade/niveis';
import { instalarTom } from '#desenho/ambiente/materiais/tom-de-cor';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** Quantos pixels desenhar por ponto da tela, sem passar do limite total. */
export function pegarDensidade(
  largura: number,
  altura: number,
  proporcaoDoAparelho: number,
  ajuste: AjusteDaQualidade,
): number {
  const proporcao = Math.min(proporcaoDoAparelho, ajuste.proporcaoDoPixelMaximo);
  const pixels = largura * altura * proporcao * proporcao;
  if (pixels <= ajuste.desenharMaximoEmPixels) return proporcao;
  return proporcao * Math.sqrt(ajuste.desenharMaximoEmPixels / pixels);
}

/** `scale` é o quanto da resolução é usado. */
export function caberDesenhista(
  desenhista: WebGLRenderer,
  pai: HTMLElement,
  ajuste: AjusteDaQualidade,
  escala = ajuste.escalaMaxima,
): void {
  const { clientWidth, clientHeight } = pai;
  const proporcao = pegarDensidade(clientWidth, clientHeight, window.devicePixelRatio, ajuste);
  desenhista.setPixelRatio(proporcao * escala);
  desenhista.setSize(clientWidth, clientHeight);
}

/** O que muda no desenhista de um nível para outro: serve para abrir e para trocar no meio do jogo. */
export function ajustarDesenhista(
  desenhista: WebGLRenderer,
  pai: HTMLElement,
  ajuste: AjusteDaQualidade,
): void {
  desenhista.shadowMap.enabled = ajuste.sombras;
  instalarTom(desenhista, ajuste.direcaoDosModelos === 'models-detail');
  caberDesenhista(desenhista, pai, ajuste);
}

export function criarDesenhista(pai: HTMLElement, nivel: NivelDaQualidade): WebGLRenderer {
  const ajuste = AJUSTES_DA_QUALIDADE[nivel];
  const desenhista = new WebGLRenderer({
    antialias: ajuste.antialias,
    powerPreference: 'high-performance',
  });
  // A barraca da feira é montada com um corte que sobe.
  desenhista.localClippingEnabled = true;
  desenhista.shadowMap.type = PCFShadowMap;
  ajustarDesenhista(desenhista, pai, ajuste);
  pai.append(desenhista.domElement);
  return desenhista;
}

/** Devolve como parar de seguir. */
export function seguirTamanhoDaJanela(
  desenhista: WebGLRenderer,
  camera: PerspectiveCamera,
  ferramenta: DesenhoDaFerramenta,
  ajuste: AjusteDaQualidade,
): () => void {
  const pai = desenhista.domElement.parentElement;
  if (!pai) return () => undefined;
  // Observa o elemento, não a janela: o evento da janela pode chegar antes de o tamanho novo valer.
  const vigia = new ResizeObserver(() => {
    camera.aspect = pai.clientWidth / pai.clientHeight;
    camera.updateProjectionMatrix();
    ferramenta.definirProporcao(camera.aspect);
    caberDesenhista(desenhista, pai, ajuste);
  });
  vigia.observe(pai);
  return () => vigia.disconnect();
}

export function assumirDesenhista(
  desenhista: WebGLRenderer,
  ferramenta: DesenhoDaFerramenta,
  camera: PerspectiveCamera,
): void {
  ferramenta.definirProporcao(camera.aspect);
  // A sombra só é refeita quando algo grande muda.
  desenhista.shadowMap.autoUpdate = false;
  desenhista.shadowMap.needsUpdate = true;
  // O mundo e a ferramenta são dois desenhos: limpar e contar fica por nossa conta.
  desenhista.autoClear = false;
  desenhista.info.autoReset = false;
}

/** A câmera do jogo vê também a camada do que fica fora do reflexo. */
export function criarCamera({ clientWidth, clientHeight }: HTMLCanvasElement): PerspectiveCamera {
  const proporcao = clientWidth / clientHeight;
  const { fovDegrees: campoDeVisaoEmGraus, pertoEmMetros, longeEmMetros } = CAMERA;
  const camera = new PerspectiveCamera(
    campoDeVisaoEmGraus,
    proporcao,
    pertoEmMetros,
    longeEmMetros,
  );
  camera.layers.enable(DESENHO.semReflexoArea);
  return camera;
}

/**
 * A sombra é parada: só se redesenha quando a água ou a área mudam.
 * No nível Leve só prédio e árvore fazem sombra: nada se mexe, e ela não se refaz limpando.
 */
export function criarAtualizacaoDaSombra(desenhista: WebGLRenderer, segue: boolean) {
  let areaDaSombra = -1;
  let aguaDaSombra = 0;
  return (estado: EstadoDoJogo): void => {
    const afundou =
      Math.abs(aguaDaSombra - estado.aguaEmMetros) > ILUMINACAO.atualizacaoDaSombraEmMetros;
    if (!segue || (!afundou && areaDaSombra === estado.indiceDaArea)) return;
    aguaDaSombra = estado.aguaEmMetros;
    areaDaSombra = estado.indiceDaArea;
    desenhista.shadowMap.needsUpdate = true;
  };
}
