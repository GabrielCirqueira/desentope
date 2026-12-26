// O tremor da câmera nos impactos.
import type { PerspectiveCamera } from 'three';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';

/** Tremor leve ao arrancar peças. Aplicar depois de posicionar a câmera. */
export function criarTremorDaCamera() {
  let esquerda = 0;
  let tempo = 0;
  let escala = 1;
  let intensidade = 1;
  return {
    /** 1 é o tremor padrão; 0 desliga. */
    definirEscala(valor: number): void {
      escala = valor;
    },
    /** `strength`: 1 é a puxada comum. Um tranco fraco não corta um forte no meio. */
    empurrar(forca = 1): void {
      intensidade = esquerda > 0 ? Math.max(intensidade, forca) : forca;
      esquerda = SENSACAO.tremor.segundos;
    },
    aplicar(camera: PerspectiveCamera, dtEmSegundos: number): void {
      if (esquerda <= 0) return;
      esquerda = Math.max(0, esquerda - dtEmSegundos);
      tempo += dtEmSegundos;
      const forca =
        SENSACAO.tremor.radianos * escala * intensidade * (esquerda / SENSACAO.tremor.segundos);
      const fase = tempo * SENSACAO.tremor.ondasPorSegundo * Math.PI * 2;
      camera.rotation.x += Math.sin(fase) * forca;
      camera.rotation.z += Math.cos(fase * 0.7) * forca;
    },
  };
}
