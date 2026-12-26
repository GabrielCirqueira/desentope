// O que os enfeites vivos da praça usam em comum: material, altura do chão e lugar da loja.

import { DoubleSide, MeshBasicMaterial } from 'three';
import { CONSERTOS } from '#configuracao/reabertura/consertos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Estas peças só existem na praça. */
const TERRENO = dadosDaRegiao('plaza').terreno;

export const basic = (hex: number, opacidade = 1): MeshBasicMaterial =>
  new MeshBasicMaterial({
    color: hex,
    transparent: opacidade < 1,
    opacity: opacidade,
    side: DoubleSide,
    // Só o transparente deixa de gravar profundidade; senão o prédio de trás pinta por cima.
    depthWrite: opacidade >= 1,
  });

export const yDoTerreno = (x: number, z: number): number => TERRENO.alturaEm(x, z) ?? 0;

export const lugar = (indice: number): { x: number; z: number } => ({
  x: CONSERTOS[indice]?.x ?? 0,
  z: CONSERTOS[indice]?.z ?? 0,
});

export interface Efeito {
  atualizar(estado: EstadoDoJogo, segundos: number): void;
}
