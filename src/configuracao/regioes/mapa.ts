// O mapa da praça: peças do kit (docs/referencia/kit-modular.md) com posição e giro.
// O JSON é gerado por art/geradores/mapas/layout.py e entra aqui como dado de fora: é conferido antes de usar.

import { MODELOS, type NomeDoModelo } from '#configuracao/cena/modelos';
import plazaBaseJson from './mapas/plaza-base.json';

export interface ItemDoMapa {
  model: NomeDoModelo;
  /** Metros, em coordenadas do jogo: Y para cima. */
  position: readonly [number, number, number];
  /** Radianos, em volta de Y. */
  rotationY: number;
}

export interface Mapa {
  gridMeters: number;
  /** Altura da água no começo: na altura do joelho. */
  aguaEmMetros: number;
  /** Uma letra por casa da grade (ver docs/referencia/kit-modular.md). */
  map: readonly string[];
  items: readonly ItemDoMapa[];
}

/**
 * Modelos com partes que se mexem ou que outras partes do jogo procuram pelo nome
 * (`dumpster`, `shelf`, `drain`): não entram no agrupamento por instância.
 */
export const SEM_GRUPO_MODELOS: readonly NomeDoModelo[] = [
  'dumpster',
  'shelf',
  'drain',
  'drain-small',
  'vacuum-truck',
];

/** O mapa é agrupado em blocos deste tamanho, para a câmera descartar o que está atrás dela. */
export const BLOCO_DO_MAPA_EM_METROS = 14;

const MODELO_POR_CAMINHO = new Map(
  MODELOS.map((entrada) => [entrada.caminho.replace(/\.glb$/, ''), entrada.nome]),
);

const ehRegistro = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null;

function interpretarItem(bruto: unknown, indice: number): ItemDoMapa {
  if (!ehRegistro(bruto)) throw new Error(`Peça ${indice} do mapa não é um objeto`);
  const modelo = typeof bruto.model === 'string' ? MODELO_POR_CAMINHO.get(bruto.model) : undefined;
  if (!modelo)
    throw new Error(`Peça ${indice} do mapa cita um modelo sem registro: ${bruto.model}`);
  const { position: posicao, rotationY: yDoGiro } = bruto;
  if (!Array.isArray(posicao) || posicao.length !== 3 || !posicao.every(Number.isFinite)) {
    throw new Error(`Peça ${indice} do mapa (${modelo}) tem posição inválida`);
  }
  if (typeof yDoGiro !== 'number' || !Number.isFinite(yDoGiro)) {
    throw new Error(`Peça ${indice} do mapa (${modelo}) tem giro inválido`);
  }
  const [x = 0, y = 0, z = 0] = posicao as number[];
  return { model: modelo, position: [x, y, z], rotationY: yDoGiro };
}

export function interpretarMapa(bruto: unknown): Mapa {
  if (!ehRegistro(bruto)) throw new Error('O mapa da praça não é um objeto');
  const { gridMeters: gradeEmMetros, waterMeters: aguaEmMetros, map: mapa, items: itens } = bruto;
  if (typeof gradeEmMetros !== 'number' || typeof aguaEmMetros !== 'number') {
    throw new Error('O mapa da praça não tem gridMeters e aguaEmMetros');
  }
  if (!Array.isArray(mapa) || !mapa.every((linha) => typeof linha === 'string')) {
    throw new Error('O mapa da praça não tem o desenho em letras');
  }
  if (!Array.isArray(itens)) throw new Error('O mapa da praça não tem a lista de peças');
  return {
    gridMeters: gradeEmMetros,
    aguaEmMetros: aguaEmMetros,
    map: mapa as string[],
    items: itens.map(interpretarItem),
  };
}

/** O nome do modelo a partir do caminho dele no arquivo do mapa (`props/stall-fruit`). */
export const modeloDeCaminho = (caminho: string): NomeDoModelo | undefined =>
  MODELO_POR_CAMINHO.get(caminho);

export const BASE_DA_PRACA: Mapa = interpretarMapa(plazaBaseJson);

/** Os modelos que o mapa pede, sem repetir: é o que a abertura precisa carregar. */
export function pegarModelosDoMapa(mapa: Mapa): NomeDoModelo[] {
  return [...new Set(mapa.items.map((item) => item.model))];
}

export interface AreaBaixa {
  xDoCentro: number;
  zDoCentro: number;
  larguraEmMetros: number;
  profundidadeEmMetros: number;
}

/** Letras do mapa que não são piso baixo: calçada, árvore, rua e vazio. */
const NAO_BAIXA = '#TRr ';

/** A parte baixa da praça, onde a água fica: o retângulo que cobre as casas de piso. */
export function pegarAreaBaixa(mapa: Mapa): AreaBaixa {
  const colunas = Math.max(...mapa.map.map((linha) => linha.length));
  const linhas = mapa.map.length;
  let [iMinimo, iMaximo, jMinimo, jMaximo] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const [j, linha] of mapa.map.entries()) {
    for (const [i, letra] of [...linha].entries()) {
      if (NAO_BAIXA.includes(letra)) continue;
      [iMinimo, iMaximo, jMinimo, jMaximo] = [
        Math.min(iMinimo, i),
        Math.max(iMaximo, i),
        Math.min(jMinimo, j),
        Math.max(jMaximo, j),
      ];
    }
  }
  const grade = mapa.gridMeters;
  return {
    xDoCentro: ((iMinimo + iMaximo) / 2 - (colunas - 1) / 2) * grade,
    zDoCentro: ((jMinimo + jMaximo) / 2 - (linhas - 1) / 2) * grade,
    larguraEmMetros: (iMaximo - iMinimo + 1) * grade,
    profundidadeEmMetros: (jMaximo - jMinimo + 1) * grade,
  };
}
