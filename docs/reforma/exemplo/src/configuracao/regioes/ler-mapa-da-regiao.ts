// Lê o .json do mapa de uma região. É dado de fora: cada campo é conferido antes de usar.
// Os nomes entre aspas são os do arquivo .json, gerado em art/, e ficam em inglês.

import { lerMapa } from '#configuracao/regioes/mapa';
import type {
  AreaDaRegiao,
  LugarVazio,
  MapaDaRegiao,
  PortaoDeVolta,
  Posicao,
} from '#configuracao/regioes/mapa-da-regiao';
import { IDS_DAS_REGIOES, type IdDaRegiao } from '#configuracao/regioes/regioes';

type Registro = Record<string, unknown>;

const ehRegistro = (valor: unknown): valor is Registro =>
  typeof valor === 'object' && valor !== null;

const ehRegiao = (valor: unknown): valor is IdDaRegiao =>
  typeof valor === 'string' && (IDS_DAS_REGIOES as readonly string[]).includes(valor);

function lerPosicao(valor: unknown, dono: string): Posicao {
  if (!Array.isArray(valor) || valor.length !== 3 || !valor.every(Number.isFinite)) {
    throw new Error(`${dono} tem posição inválida`);
  }
  const [x = 0, y = 0, z = 0] = valor as number[];
  return [x, y, z];
}

function lerPortao(bruto: unknown): PortaoDeVolta {
  if (!ehRegistro(bruto) || !ehRegiao(bruto.to) || typeof bruto.rotationY !== 'number') {
    throw new Error('O portão do mapa da região está incompleto');
  }
  return {
    destino: bruto.to,
    posicao: lerPosicao(bruto.position, 'O portão'),
    giroY: bruto.rotationY,
  };
}

function lerLugarVazio(bruto: unknown, indice: number): LugarVazio {
  const completo =
    ehRegistro(bruto) &&
    typeof bruto.id === 'string' &&
    typeof bruto.model === 'string' &&
    typeof bruto.rotationY === 'number';
  if (!completo) throw new Error(`O lugar vazio ${indice} do mapa está incompleto`);
  return {
    id: bruto.id as string,
    modelo: bruto.model as string,
    posicao: lerPosicao(bruto.position, `O lugar vazio ${indice}`),
    giroY: bruto.rotationY as number,
  };
}

function lerArea(bruto: unknown, indice: number): AreaDaRegiao {
  const completa =
    ehRegistro(bruto) &&
    typeof bruto.id === 'string' &&
    Array.isArray(bruto.center) &&
    bruto.center.length === 2 &&
    typeof bruto.sizeMeters === 'number' &&
    typeof bruto.material === 'string' &&
    typeof bruto.second === 'string';
  if (!completa) throw new Error(`A área ${indice} do mapa da região está incompleta`);
  const [x = 0, z = 0] = bruto.center as number[];
  return {
    id: bruto.id as string,
    centro: [x, z],
    tamanhoEmMetros: bruto.sizeMeters as number,
    material: bruto.material as string,
    segundoMaterial: bruto.second as string,
  };
}

export function lerMapaDaRegiao(bruto: unknown): MapaDaRegiao {
  const mapa = lerMapa(bruto);
  if (!ehRegistro(bruto) || !Array.isArray(bruto.slots)) {
    throw new Error('O mapa da região não tem a lista de lugares vazios');
  }
  if (!Array.isArray(bruto.areas)) throw new Error('O mapa da região não tem a lista de áreas');
  return {
    ...mapa,
    portao: lerPortao(bruto.gate),
    lugaresVazios: bruto.slots.map(lerLugarVazio),
    areas: bruto.areas.map(lerArea),
  };
}
