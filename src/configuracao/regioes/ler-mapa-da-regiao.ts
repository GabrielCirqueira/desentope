// Lê e confere o arquivo do mapa de uma região.

import { interpretarMapa } from '#configuracao/regioes/mapa';
import type {
  AreaDaRegiao,
  Lugar,
  MapaDaRegiao,
  Portao,
} from '#configuracao/regioes/mapa-da-regiao';
import { IDS_DA_REGIAO, type IdDaRegiao } from '#configuracao/regioes/regioes';

const ehRegistro = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null;

const ehRegiao = (valor: unknown): valor is IdDaRegiao =>
  typeof valor === 'string' && (IDS_DA_REGIAO as readonly string[]).includes(valor);

function interpretarVetor(valor: unknown, onde: string): readonly [number, number, number] {
  if (!Array.isArray(valor) || valor.length !== 3 || !valor.every(Number.isFinite)) {
    throw new Error(`${onde} tem posição inválida`);
  }
  const [x = 0, y = 0, z = 0] = valor as number[];
  return [x, y, z];
}

function interpretarPortao(bruto: unknown): Portao {
  if (!ehRegistro(bruto) || !ehRegiao(bruto.to) || typeof bruto.rotationY !== 'number') {
    throw new Error('O portão do mapa da região está incompleto');
  }
  return {
    to: bruto.to,
    position: interpretarVetor(bruto.position, 'O portão'),
    rotationY: bruto.rotationY,
  };
}

function interpretarLugar(bruto: unknown, indice: number): Lugar {
  if (
    !ehRegistro(bruto) ||
    typeof bruto.id !== 'string' ||
    typeof bruto.model !== 'string' ||
    typeof bruto.rotationY !== 'number'
  ) {
    throw new Error(`O lugar vazio ${indice} do mapa está incompleto`);
  }
  return {
    id: bruto.id,
    model: bruto.model,
    position: interpretarVetor(bruto.position, `O lugar vazio ${indice}`),
    rotationY: bruto.rotationY,
  };
}

function interpretarArea(bruto: unknown, indice: number): AreaDaRegiao {
  if (
    !ehRegistro(bruto) ||
    typeof bruto.id !== 'string' ||
    !Array.isArray(bruto.center) ||
    bruto.center.length !== 2 ||
    typeof bruto.sizeMeters !== 'number' ||
    typeof bruto.material !== 'string' ||
    typeof bruto.second !== 'string'
  ) {
    throw new Error(`A área ${indice} do mapa da região está incompleta`);
  }
  const [x = 0, z = 0] = bruto.center as number[];
  return {
    id: bruto.id,
    center: [x, z],
    sizeMeters: bruto.sizeMeters,
    material: bruto.material,
    second: bruto.second,
  };
}

/** Lê um mapa de região: o mesmo formato da praça, mais o portão e os lugares vazios. */
export function interpretarMapaDaRegiao(bruto: unknown): MapaDaRegiao {
  const mapa = interpretarMapa(bruto);
  if (!ehRegistro(bruto) || !Array.isArray(bruto.slots)) {
    throw new Error('O mapa da região não tem a lista de lugares vazios');
  }
  if (!Array.isArray(bruto.areas)) throw new Error('O mapa da região não tem a lista de áreas');
  return {
    ...mapa,
    gate: interpretarPortao(bruto.gate),
    slots: bruto.slots.map(interpretarLugar),
    areas: bruto.areas.map(interpretarArea),
  };
}
