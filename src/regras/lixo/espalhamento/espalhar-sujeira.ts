// Espalha as manchas: primeiro as em pé, depois as do chão.

import { MODELOS_DA_SUJEIRA } from '#configuracao/lixo/espalhamento';
import type { AlvosDaArea, Contexto } from '#regras/lixo/espalhamento/contexto-da-area';
import { escolherModelo } from '#regras/lixo/espalhamento/escolher-modelo';
import { colocarLuz, pontosUtilizaveis } from '#regras/lixo/espalhamento/lugar-livre';
import type { Lugar } from '#regras/lixo/espalhamento/lugares';
import { definirAlvo } from '#regras/lixo/espalhamento/por-no-lugar';

/** Sujeira: as primeiras em pé nos enfeites, as outras no chão. */
export function colocarSujeira(
  contexto: Contexto,
  grupo: AlvosDaArea,
  pontos: readonly Lugar[],
): void {
  const emPe = pontosUtilizaveis(contexto.dados, pontos, 'dirt');
  for (const [i, sujeira] of grupo.dirt.entries()) {
    const ponto = emPe[i];
    const p = ponto ?? colocarLuz(contexto, 'dirt');
    contexto.colocado.push(p);
    const modelo = escolherModelo(MODELOS_DA_SUJEIRA, contexto, sujeira);
    const extra = ponto ? { y: ponto.y, rotationY: ponto.rotationY ?? 0, emPe: true } : {};
    definirAlvo(contexto.dados, sujeira, p, modelo, contexto.sorteio, extra);
  }
}
