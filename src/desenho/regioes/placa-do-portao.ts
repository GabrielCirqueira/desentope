// A placa com o destino acima de um portão: acesa, para se achar a passagem de longe.
import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import type { Portal } from '#configuracao/regioes/portoes';
import { DESENHO_DO_PORTAL } from '#configuracao/regioes/portoes-na-tela';

const { placa: P } = DESENHO_DO_PORTAL;

function pintar(nome: string): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = P.larguraEmPixels;
  canvas.height = P.alturaEmPixels;
  const contexto = canvas.getContext('2d');
  if (!contexto) throw new Error('Sem imagem para pintar a placa do portão');
  contexto.fillStyle = P.fundo;
  contexto.fillRect(0, 0, canvas.width, canvas.height);
  contexto.strokeStyle = P.cor;
  contexto.lineWidth = 6;
  contexto.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  contexto.fillStyle = P.cor;
  contexto.textAlign = 'center';
  contexto.textBaseline = 'middle';
  contexto.font = P.letra;
  contexto.fillText(nome, canvas.width / 2, canvas.height * 0.54, canvas.width * 0.86);
  const textura = new CanvasTexture(canvas);
  textura.colorSpace = SRGBColorSpace;
  return textura;
}

/** `portal.rotationY` aponta para fora: a placa olha para o lado de quem chega. */
export function criarPlacaDoPortao(pai: Object3D, portal: Portal, y: number): { dispose(): void } {
  const textura = pintar(P.nomes[portal.to]);
  const material = new MeshBasicMaterial({ map: textura, fog: false });
  const placa = new Mesh(new PlaneGeometry(P.larguraEmMetros, P.alturaEmMetros), material);
  placa.position.set(portal.x, y + P.centroEmMetros, portal.z);
  placa.rotation.y = portal.rotationY + Math.PI;
  pai.add(placa);
  return {
    dispose() {
      textura.dispose();
      material.dispose();
    },
  };
}
