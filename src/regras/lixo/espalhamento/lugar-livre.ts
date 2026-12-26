// Acha um ponto livre: longe de parede, do caminho e dos outros.

import { COMECO_DO_JOGADOR } from '#configuracao/jogador/corpo';
import {
  COLOCACAO,
  COMECO_LIMPO,
  MARGEM_DA_BORDA_EM_METROS,
  RAIO_DO_ALVO_EM_METROS,
} from '#configuracao/lixo/espalhamento';
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import type { Contexto } from '#regras/lixo/espalhamento/contexto-da-area';
import { ehAlcancavel, type Lugar, type Ponto } from '#regras/lixo/espalhamento/lugares';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

function distanciaParaTrecho(p: Ponto, a: Ponto, b: Ponto): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - (a.x + t * dx), p.z - (a.z + t * dz));
}

/** Na frente de quem começa não nasce monte nem objeto grande: a primeira faixa sai limpa. */
function comecoDosBlocos(dados: DadosDaRegiao, p: Ponto, raio: number): boolean {
  // Só a praça tem a faixa livre de quem começa; nas outras a pessoa chega pelo portão.
  if (dados.gate) return false;
  const { comprimentoEmMetros, meiaLarguraEmMetros } = COMECO_LIMPO;
  const paraFrenteX = -Math.sin(COMECO_DO_JOGADOR.giro);
  const paraFrenteZ = -Math.cos(COMECO_DO_JOGADOR.giro);
  const fim = {
    x: COMECO_DO_JOGADOR.x + paraFrenteX * comprimentoEmMetros,
    z: COMECO_DO_JOGADOR.z + paraFrenteZ * comprimentoEmMetros,
  };
  return distanciaParaTrecho(p, COMECO_DO_JOGADOR, fim) < meiaLarguraEmMetros + raio;
}

export function pontoDoSorteio(contexto: Contexto, tipo: TipoDoAlvo): Ponto {
  const alcance = contexto.dados.meiaAreaEmMetros - MARGEM_DA_BORDA_EM_METROS[tipo];
  return {
    x: contexto.center.x + (contexto.sorteio() * 2 - 1) * alcance,
    z: contexto.center.z + (contexto.sorteio() * 2 - 1) * alcance,
  };
}

/** Cabe aqui, sem bater no cenário nem nos outros, e a pessoa alcança? */
export function cabe(contexto: Contexto, p: Ponto, tipo: TipoDoAlvo): boolean {
  const { obstaculos, terreno } = contexto.dados;
  if (obstaculos.batidas(p.x, p.z) || terreno.alturaEm(p.x, p.z) !== 0) return false;
  const raio = RAIO_DO_ALVO_EM_METROS[tipo];
  // Os lados do monte ou do objeto também não podem entrar no cenário.
  if (tipo !== 'loose') {
    for (const [dx, dz] of [
      [raio, 0],
      [-raio, 0],
      [0, raio],
      [0, -raio],
    ] as const) {
      if (obstaculos.batidas(p.x + dx, p.z + dz)) return false;
    }
  }
  if (tipo !== 'loose' && tipo !== 'dirt' && comecoDosBlocos(contexto.dados, p, raio)) return false;
  if (
    distanciaParaTrecho(p, contexto.caminho[0], contexto.caminho[1]) <
    COLOCACAO.caminhoLimpoEmMetros
  )
    return false;
  if (Math.hypot(p.x - contexto.drain.x, p.z - contexto.drain.z) < raio + 0.6) return false;
  return ehAlcancavel(contexto.dados, p);
}

export const separado = (lista: readonly Ponto[], p: Ponto, metros: number): boolean =>
  lista.every((outro) => Math.hypot(p.x - outro.x, p.z - outro.z) >= metros);

/** Sujeira e solto: só pedem para não pisar em monte, objeto grande e nos outros. */
export function colocarLuz(contexto: Contexto, tipo: 'dirt' | 'loose'): Ponto {
  const vao = tipo === 'dirt' ? 0.9 : 0.4;
  for (let i = 0; i < COLOCACAO.tentativas * 5; i++) {
    const p = pontoDoSorteio(contexto, tipo);
    const limpo = contexto.pesado.every(
      (h) =>
        Math.hypot(p.x - h.x, p.z - h.z) >=
        RAIO_DO_ALVO_EM_METROS.pile + RAIO_DO_ALVO_EM_METROS[tipo],
    );
    if (limpo && separado(contexto.colocado, p, vao) && cabe(contexto, p, tipo)) return p;
  }
  return { ...contexto.center };
}

/** Pontos de um tipo de lugar de propósito, que a pessoa alcança. */
export function pontosUtilizaveis(
  dados: DadosDaRegiao,
  pontos: readonly Lugar[],
  tipo: Lugar['tipo'],
): Lugar[] {
  return pontos.filter((ponto) => ponto.tipo === tipo && ehAlcancavel(dados, ponto));
}
