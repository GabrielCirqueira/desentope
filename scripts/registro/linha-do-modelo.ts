// O que os documentos dos modelos sabem de cada arquivo: tamanho e triângulos nas seis pastas.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { MODELOS } from '#configuracao/cena/modelos';
import type { DirecaoDosModelos } from '#configuracao/qualidade/pastas-dos-modelos';

/** `models` é a do jogo antigo: está no disco, mas nenhum nível a carrega. */
export type PastaDoDisco = DirecaoDosModelos | 'models';

export const PASTAS: readonly PastaDoDisco[] = [
  'models',
  'models-light',
  'models-detail',
  'models-detail-far',
  'models-ultra',
  'models-ultra-far',
];

interface Gltf {
  accessors: { count: number }[];
  meshes?: { primitives: { indices?: number; attributes: Record<string, number> }[] }[];
}

interface Arquivo {
  bytes: number;
  triangulos: number;
}

export interface Linha {
  nome: NomeDoModelo;
  /** Pasta e nome, sem a pasta base e sem `.glb`. */
  caminho: string;
  arquivos: ReadonlyMap<PastaDoDisco, Arquivo>;
}

function lerArquivo(caminho: string): Arquivo {
  const dados = readFileSync(caminho);
  const gltf = JSON.parse(dados.toString('utf8', 20, 20 + dados.readUInt32LE(12))) as Gltf;
  const triangulos = (gltf.meshes ?? [])
    .flatMap((malha) => malha.primitives)
    .reduce((soma, { indices, attributes }) => {
      const contagem = gltf.accessors[indices ?? attributes.POSITION ?? -1]?.count ?? 0;
      return soma + contagem / 3;
    }, 0);
  return { bytes: dados.length, triangulos };
}

/** Todo modelo cadastrado, na ordem do caminho. */
export const LINHAS: readonly Linha[] = MODELOS.map(({ nome, caminho }) => ({
  nome,
  caminho: caminho.replace(/\.glb$/, ''),
  arquivos: new Map(
    PASTAS.map((pasta) => [pasta, join('public', pasta, caminho)] as const)
      .filter(([, arquivo]) => existsSync(arquivo))
      .map(([pasta, arquivo]) => [pasta, lerArquivo(arquivo)]),
  ),
})).sort((a, b) => a.caminho.localeCompare(b.caminho));

export function linhaDe(nome: NomeDoModelo): Linha {
  const linha = LINHAS.find((candidata) => candidata.nome === nome);
  if (!linha) throw new Error(`Modelo sem cadastro: ${nome}`);
  return linha;
}
