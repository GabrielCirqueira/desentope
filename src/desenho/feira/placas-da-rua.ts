// As placas das lojas da feira e o arco da entrada, com as palavras pintadas numa imagem só.
import {
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  type Group,
  Mesh,
  MeshLambertMaterial,
  SRGBColorSpace,
} from 'three';
import { ARCO_DA_FEIRA as ARCO, PLACAS_DA_FEIRA as PLACAS } from '#configuracao/feira/rua-da-feira';
import { coordenadaDaParede } from '#desenho/regioes/portoes';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const LINHAS = [...PLACAS.lojas, { nome: ARCO.nome, fundo: ARCO.placa.fundo, cor: ARCO.placa.cor }];

function pintarPlacas(): CanvasTexture {
  const canvas = document.createElement('canvas');
  const { larguraEmPixels: largura, alturaEmPixels: altura } = PLACAS;
  canvas.width = largura;
  canvas.height = altura * LINHAS.length;
  const contexto = canvas.getContext('2d');
  if (!contexto) throw new Error('Sem imagem para pintar as placas da feira');
  contexto.textAlign = 'center';
  contexto.textBaseline = 'middle';
  contexto.font = PLACAS.letra;
  for (const [i, { nome, fundo, cor }] of LINHAS.entries()) {
    contexto.fillStyle = fundo;
    contexto.fillRect(0, i * altura, largura, altura);
    contexto.strokeStyle = cor;
    contexto.lineWidth = 4;
    contexto.strokeRect(12, i * altura + 10, largura - 24, altura - 20);
    contexto.fillStyle = cor;
    contexto.fillText(nome, largura / 2, (i + 0.54) * altura, largura * 0.86);
  }
  const textura = new CanvasTexture(canvas);
  textura.colorSpace = SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}

interface Placa {
  x: number;
  y: number;
  z: number;
  giro: number;
  largura: number;
  altura: number;
  linha: number;
}

/** Todas as placas numa geometria só: uma chamada de desenho. */
function juntarPlacas(placas: readonly Placa[]): BufferGeometry {
  const pontos: number[] = [];
  const normais: number[] = [];
  const uvs: number[] = [];
  const faces: number[] = [];
  for (const { x, y, z, giro, largura, altura, linha } of placas) {
    const [cos, sin] = [Math.cos(giro), Math.sin(giro)];
    const primeiro = pontos.length / 3;
    for (const [lado, cima] of [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ] as const) {
      pontos.push(x + cos * lado * largura, y + cima * altura, z - sin * lado * largura);
      normais.push(sin, 0, cos);
      uvs.push(lado + 0.5, 1 - (linha + 0.5 - cima) / LINHAS.length);
    }
    faces.push(primeiro, primeiro + 1, primeiro + 2, primeiro, primeiro + 2, primeiro + 3);
  }
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new Float32BufferAttribute(pontos, 3));
  geometria.setAttribute('normal', new Float32BufferAttribute(normais, 3));
  geometria.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometria.setIndex(faces);
  return geometria;
}

/** A loja que deu lugar à passagem não tem placa. */
function ehNaPassagem(x: number, z: number): boolean {
  const { gate: portao } = dadosDaRegiao('market');
  if (portao === null) return false;
  const [emX, , emZ] = portao.position;
  const parede = coordenadaDaParede({
    to: portao.to,
    x: emX,
    z: emZ,
    rotationY: portao.rotationY + Math.PI,
  });
  return x === parede.x && z === parede.z;
}

function placasDasLojas(): Placa[] {
  const lojas = dadosDaRegiao('market').mapa.items.filter((item) =>
    item.model.startsWith('building-shop'),
  );
  const naPassagem = lojas.map(({ position: [x, , z] }) => ehNaPassagem(x, z));
  return lojas
    .map(({ position: [x, y, z], rotationY: giro }, i) => ({
      x: x + Math.sin(giro) * PLACAS.frenteEmMetros,
      y: y + PLACAS.meioEmMetros,
      z: z + Math.cos(giro) * PLACAS.frenteEmMetros,
      giro,
      largura: PLACAS.larguraEmMetros,
      altura: PLACAS.alturaEmMetros,
      linha: i % PLACAS.lojas.length,
    }))
    .filter((_, i) => !naPassagem[i]);
}

/** As duas faces da placa do arco, uma para quem chega e outra para quem sai. */
function placasDoArco(chao: number): Placa[] {
  return [1, -1].map((lado) => ({
    x: ARCO.x + lado * (ARCO.raioDoPosteEmMetros + 0.02),
    y: chao + ARCO.alturaEmMetros,
    z: ARCO.z,
    giro: (lado * Math.PI) / 2,
    largura: ARCO.placa.larguraEmMetros,
    altura: ARCO.placa.alturaEmMetros,
    linha: PLACAS.lojas.length,
  }));
}

export function criarPlacasDaRua(grupo: Group): { dispose(): void } {
  const chao = dadosDaRegiao('market').terreno.alturaEm(ARCO.x, ARCO.z) ?? 0;
  const textura = pintarPlacas();
  const material = new MeshLambertMaterial({ map: textura, side: DoubleSide });
  const placas = new Mesh(juntarPlacas([...placasDasLojas(), ...placasDoArco(chao)]), material);
  placas.receiveShadow = true;
  const alturaDoPoste = ARCO.alturaEmMetros + ARCO.placa.alturaEmMetros / 2;
  const poste = new CylinderGeometry(
    ARCO.raioDoPosteEmMetros,
    ARCO.raioDoPosteEmMetros,
    alturaDoPoste,
    10,
  );
  const madeira = new MeshLambertMaterial({ color: ARCO.corDoPoste });
  for (const lado of [-1, 1]) {
    const malha = new Mesh(poste, madeira);
    malha.position.set(ARCO.x, chao + alturaDoPoste / 2, ARCO.z + (lado * ARCO.vaoEmMetros) / 2);
    malha.castShadow = true;
    grupo.add(malha);
  }
  grupo.add(placas);
  return {
    dispose(): void {
      textura.dispose();
      material.dispose();
      madeira.dispose();
    },
  };
}
