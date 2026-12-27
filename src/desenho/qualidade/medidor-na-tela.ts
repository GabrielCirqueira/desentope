// O medidor de quadros na tela. Aparece com a opção "Mostrar quadros por segundo".
import { Vector2, type WebGLRenderer } from 'three';

const ATUALIZACAO_EM_SEGUNDOS = 0.5;
const memoria = new Vector2();

/** Quadros, chamadas de desenho e triângulos. Na tela, só os quadros. */
export function criarCamadaDaDepuracao(pai: HTMLElement, desenhista: WebGLRenderer) {
  let rotulo = '';
  const caixa = document.createElement('div');
  caixa.style.cssText =
    'position:fixed;right:8px;bottom:8px;opacity:0;z-index:20;padding:4px 8px;color:#fff;background:#0009;font:12px monospace;pointer-events:none';
  pai.append(caixa);
  let quadros = 0;
  let decorrido = 0;
  return {
    definirRotulo(texto: string): void {
      rotulo = texto;
    },
    atualizar(quadroEmSegundos: number): void {
      quadros += 1;
      decorrido += quadroEmSegundos;
      if (decorrido < ATUALIZACAO_EM_SEGUNDOS) return;
      // Com uma tela aberta a linha sai da frente.
      const aberta = pai.querySelector('.barraca:not([hidden]), .tela:not([hidden])');
      const ligado = document.documentElement.hasAttribute('data-quadros');
      caixa.style.opacity = ligado && !aberta ? '1' : '0';
      const { calls: chamadas, triangles: triangulos } = desenhista.info.render;
      const tamanho = desenhista.getDrawingBufferSize(memoria);
      const porSegundo = Math.round(quadros / decorrido);
      caixa.textContent = `${porSegundo} fps`;
      // Quem mede lê o resto daqui.
      caixa.dataset.medida = `${chamadas} draws · ${triangulos} tri · ${tamanho.x}×${tamanho.y} · ${rotulo}`;
      quadros = 0;
      decorrido = 0;
    },
  };
}
