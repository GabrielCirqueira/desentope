// O visor da caçamba, com o dinheiro da venda.
import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import { CARGA_CHEIA } from '#configuracao/comercio/queda-na-cacamba';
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
  let trocado = false;
  let piscando = 0;

  /** `inverso`: as cores do visor trocadas, para piscar. */
  const pintar = (valor: number, inverso: boolean): void => {
    if (!contexto || (valor === mostrado && inverso === trocado)) return;
    mostrado = valor;
    trocado = inverso;
    const { fundoDoMostrador, textoDoMostrador } = DESENHO_DA_VENDA;
    contexto.fillStyle = inverso ? textoDoMostrador : fundoDoMostrador;
    contexto.fillRect(0, 0, larguraDoPixel, alturaDoPixel);
    contexto.fillStyle = inverso ? fundoDoMostrador : textoDoMostrador;
    contexto.font = `bold ${alturaDoPixel * 0.7}px monospace`;
    contexto.textAlign = 'center';
    contexto.textBaseline = 'middle';
    contexto.fillText(String(valor), larguraDoPixel / 2, alturaDoPixel / 2, larguraDoPixel - 8);
    textura.needsUpdate = true;
  };

  return {
    mostrar: (valor: number): void => pintar(valor, false),
    /** Carga cheia: o número pisca algumas vezes. */
    piscar(): void {
      piscando = CARGA_CHEIA.piscadas * 2 * CARGA_CHEIA.piscadaEmSegundos;
    },
    atualizar(dtEmSegundos: number): void {
      if (piscando <= 0) return;
      piscando = Math.max(0, piscando - dtEmSegundos);
      pintar(mostrado, Math.floor(piscando / CARGA_CHEIA.piscadaEmSegundos) % 2 === 1);
    },
    dispose(): void {
      ancora.remove(painel);
      painel.geometry.dispose();
      painel.material.dispose();
      textura.dispose();
    },
  };
}
