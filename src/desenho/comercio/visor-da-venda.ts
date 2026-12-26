// O visor da caçamba, com o dinheiro da venda.
import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import { DESENHO_DA_VENDA } from '#configuracao/jogador/pontos-de-uso';

/** Visor da coleta: um número desenhado numa textura pequena. */
export function criarMostradorDaVenda(ancora: Object3D) {
  const { larguraEmMetros, alturaEmMetros, larguraDoPixel, alturaDoPixel } =
    DESENHO_DA_VENDA.mostrador;
  const canvas = document.createElement('canvas');
  canvas.width = larguraDoPixel;
  canvas.height = alturaDoPixel;
  const contexto = canvas.getContext('2d');
  const textura = new CanvasTexture(canvas);
  textura.colorSpace = SRGBColorSpace;
  const painel = new Mesh(
    new PlaneGeometry(larguraEmMetros, alturaEmMetros),
    new MeshBasicMaterial({ map: textura }),
  );
  ancora.add(painel);
  let mostrado = -1;

  return {
    mostrar(valor: number): void {
      if (!contexto || valor === mostrado) return;
      mostrado = valor;
      contexto.fillStyle = DESENHO_DA_VENDA.fundoDoMostrador;
      contexto.fillRect(0, 0, larguraDoPixel, alturaDoPixel);
      contexto.fillStyle = DESENHO_DA_VENDA.textoDoMostrador;
      contexto.font = `bold ${alturaDoPixel * 0.7}px monospace`;
      contexto.textAlign = 'center';
      contexto.textBaseline = 'middle';
      contexto.fillText(String(valor), larguraDoPixel / 2, alturaDoPixel / 2, larguraDoPixel - 8);
      textura.needsUpdate = true;
    },
    dispose(): void {
      ancora.remove(painel);
      painel.geometry.dispose();
      painel.material.dispose();
      textura.dispose();
    },
  };
}
