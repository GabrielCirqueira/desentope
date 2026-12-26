// O placar no alto do prédio do norte, visível da praça toda.
import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  type Scene,
  SRGBColorSpace,
} from 'three';
import { PLACAR as BOARD } from '#configuracao/lixo/sensacao-da-puxada';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';

/** A tela do modelo vem com as cores da paleta: ganha coordenadas para receber o desenho. */
function caberTela(tela: Object3D, textura: CanvasTexture): void {
  if (!(tela instanceof Mesh)) throw new Error('O placar não tem a tela `screen`');
  const geometria = tela.geometry.clone();
  geometria.computeBoundingBox();
  const caixa = geometria.boundingBox;
  if (!caixa) return;
  const posicao = geometria.getAttribute('position');
  const uv = geometria.getAttribute('uv').clone();
  for (let i = 0; i < posicao.count; i++) {
    const u = (posicao.getX(i) - caixa.min.x) / (caixa.max.x - caixa.min.x);
    const v = (posicao.getY(i) - caixa.min.y) / (caixa.max.y - caixa.min.y);
    uv.setXY(i, u, v);
  }
  geometria.setAttribute('uv', uv);
  tela.geometry = geometria;
  tela.material = new MeshBasicMaterial({ map: textura, fog: false });
}

/** A última palavra é o número, grande; o resto é o rótulo, em cima. */
function pintar(contexto: CanvasRenderingContext2D, texto: string, apagado: boolean): void {
  const { larguraEmPixels: largura, alturaEmPixels: altura } = BOARD;
  const corte = texto.lastIndexOf(' ');
  contexto.fillStyle = BOARD.fundo;
  contexto.fillRect(0, 0, largura, altura);
  contexto.fillStyle = apagado ? BOARD.corDaPiscada : BOARD.cor;
  contexto.textAlign = 'center';
  contexto.textBaseline = 'middle';
  contexto.font = BOARD.letraDoRotulo;
  contexto.fillText(
    texto.slice(0, corte),
    largura / 2,
    altura * BOARD.alturaDoRotulo,
    largura * 0.94,
  );
  contexto.font = BOARD.letraDoNumero;
  contexto.fillText(
    texto.slice(corte + 1),
    largura / 2,
    altura * BOARD.alturaDoNumero,
    largura * 0.94,
  );
}

export function criarPlacar(cena: Scene, modelos: AcervoDeModelos) {
  const canvas = document.createElement('canvas');
  canvas.width = BOARD.larguraEmPixels;
  canvas.height = BOARD.alturaEmPixels;
  const contexto = canvas.getContext('2d');
  const textura = new CanvasTexture(canvas);
  textura.colorSpace = SRGBColorSpace;
  const modelo = modelos.pegarModelo('scoreboard').clone();
  const tela = modelo.getObjectByName('screen');
  if (!tela) throw new Error('O placar não tem a tela `screen`');
  caberTela(tela, textura);
  modelo.position.set(BOARD.x, BOARD.y, BOARD.z);
  cena.add(modelo);
  let mostrado = '';
  let apagadoMostrado = false;
  return {
    /** Só redesenha quando o texto ou o pisca muda. Com a praça toda limpa, o número pisca. */
    set(texto: string): void {
      const apagado =
        texto.includes('100') &&
        Math.floor((performance.now() * pegarBrilho(cena)) / BOARD.piscadaEmMs) % 2 === 1;
      if (!contexto || (texto === mostrado && apagado === apagadoMostrado)) return;
      mostrado = texto;
      apagadoMostrado = apagado;
      pintar(contexto, texto, apagado);
      textura.needsUpdate = true;
    },
  };
}
