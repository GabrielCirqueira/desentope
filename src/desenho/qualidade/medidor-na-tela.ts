// O medidor de quadros na tela. Só em desenvolvimento.
import { Vector2, type WebGLRenderer } from 'three';

const ATUALIZACAO_EM_SEGUNDOS = 0.5;
const memoria = new Vector2();

/** Medidor de quadros, chamadas de desenho e triângulos. Só em desenvolvimento. */
export function criarCamadaDaDepuracao(pai: HTMLElement, desenhista: WebGLRenderer) {
  let rotulo = '';
  const caixa = document.createElement('div');
  caixa.style.cssText =
    'position:fixed;left:8px;bottom:8px;z-index:20;padding:4px 8px;color:#fff;background:#0009;font:12px monospace;pointer-events:none';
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
      // Com uma tela aberta a linha sai da frente; o texto continua lá para quem mede.
      const aberta = pai.querySelector('.barraca:not([hidden]), .tela:not([hidden])');
      caixa.style.opacity = aberta ? '0' : '1';
      const { calls: chamadas, triangles: triangulos } = desenhista.info.render;
      const tamanho = desenhista.getDrawingBufferSize(memoria);
      caixa.textContent = `${Math.round(quadros / decorrido)} fps · ${chamadas} draws · ${triangulos} tri · ${tamanho.x}×${tamanho.y} · ${rotulo}`;
      quadros = 0;
      decorrido = 0;
    },
  };
}
