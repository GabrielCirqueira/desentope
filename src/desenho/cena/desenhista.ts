// Cria o desenhista do Three.js e cuida do tamanho da imagem.
import { PCFShadowMap, WebGLRenderer } from 'three';
import {
  AJUSTES_DA_QUALIDADE,
  type AjusteDaQualidade,
  type NivelDaQualidade,
} from '#configuracao/qualidade/niveis';
import { instalarTom } from '#desenho/ambiente/materiais/tom-de-cor';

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

export function criarDesenhista(pai: HTMLElement, nivel: NivelDaQualidade): WebGLRenderer {
  const ajuste = AJUSTES_DA_QUALIDADE[nivel];
  const desenhista = new WebGLRenderer({
    antialias: ajuste.antialias,
    powerPreference: 'high-performance',
  });
  desenhista.shadowMap.enabled = ajuste.sombras;
  // A barraca da feira é montada com um corte que sobe.
  desenhista.localClippingEnabled = true;
  instalarTom(desenhista);
  desenhista.shadowMap.type = PCFShadowMap;
  caberDesenhista(desenhista, pai, ajuste);
  pai.append(desenhista.domElement);
  return desenhista;
}
