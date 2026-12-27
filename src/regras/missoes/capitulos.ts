// Os capítulos: um por área, com limpar, abrir o ralo e consertar o que há nela.

import { raloDe } from '#regras/agua/ralos';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { pegarAreaEmPorcentagem } from '#regras/lixo/areas/areas';
import {
  idDaMissao,
  type Missao,
  type PassoDoCapitulo,
  type PrisaoDaMissao,
} from '#regras/missoes/estado-das-missoes';
import { situacaoDoConserto } from '#regras/missoes/situacao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { type DadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';

/** A área cujo centro está mais perto do ponto. */
export function areaMaisPerto(dados: DadosDaRegiao, x: number, z: number): number {
  let melhor = 0;
  let menor = Number.POSITIVE_INFINITY;
  for (let area = 0; area < dados.centrosDaArea.length; area++) {
    const centro = dados.centrosDaArea[area];
    const metros = centro ? Math.hypot(centro[0] - x, centro[1] - z) : menor;
    if (metros >= menor) continue;
    menor = metros;
    melhor = area;
  }
  return melhor;
}

/** De que área é cada conserto: o que se monta é da mais perto; o quebrado vem na ordem das áreas. */
export const areaDoConserto = (dados: DadosDaRegiao, indice: number): number => {
  const regra = dados.consertos[indice];
  return regra?.montar ? areaMaisPerto(dados, regra.x, regra.z) : indice;
};

/** Áreas que ainda prendem os montes desta (o concreto da praça). */
function prisaoDaArea(estado: EstadoDoJogo, area: number): PrisaoDaMissao | null {
  let faltando = 0;
  for (const alvo of estado.alvos) {
    if (alvo.area === area) faltando = Math.max(faltando, areasParaLiberar(estado, alvo));
  }
  return faltando > 0 ? { tipo: 'areas', faltando } : null;
}

function passoDeLimpar(
  estado: EstadoDoJogo,
  area: number,
  limpa: boolean,
  prisao: PrisaoDaMissao | null,
): PassoDoCapitulo {
  const presa = limpa ? null : (prisao ?? prisaoDaArea(estado, area));
  const [x, z] = dadosDe(estado).centrosDaArea[area] ?? [0, 0];
  return {
    tipo: 'clean',
    indice: area,
    // Um raro ou um resto de lodo ainda seguram a área: nunca diz 0% antes da hora.
    falta: limpa ? 0 : Math.max(1, 100 - pegarAreaEmPorcentagem(estado, area)),
    chaveDoNome: '',
    situacao: limpa ? 'feita' : presa ? 'presa' : 'pronta',
    preco: null,
    prisao: presa,
    x,
    z,
  };
}

function passosDaArea(
  estado: EstadoDoJogo,
  area: number,
  prisao: PrisaoDaMissao | null,
): PassoDoCapitulo[] {
  const pronta = estado.areas[area]?.done === true;
  const ralo = raloDe(estado, area);
  const aberto = pronta || (ralo !== undefined && ralo.pecasRestantes <= 0);
  // Só falta o ralo: o passo da vez é ele.
  const limpa = pronta || (!aberto && !prisao && estado.areas[area]?.alvosRestantes === 1);
  const limpar = passoDeLimpar(estado, area, limpa, prisao);
  const desentupir: PassoDoCapitulo = {
    ...limpar,
    tipo: 'drain',
    falta: 0,
    situacao: aberto ? 'feita' : prisao ? 'presa' : limpa ? 'pronta' : 'sujo',
    prisao: aberto ? null : prisao,
    x: ralo?.x ?? limpar.x,
    z: ralo?.z ?? limpar.z,
  };
  return [limpar, desentupir];
}

/**
 * O objetivo da vez. Na feira, enquanto não há barraca, montar a primeira vem antes de limpar a
 * área: é um objetivo curto. A ordem da lista não muda, porque a partida salva guarda a posição.
 */
function escolherPasso(estado: EstadoDoJogo, passos: readonly PassoDoCapitulo[]): number {
  if (estado.regiao === 'market' && !estado.reabertura.consertado.some(Boolean)) {
    const barraca = passos.findIndex(({ tipo }) => tipo === 'repair');
    if (barraca >= 0) return barraca;
  }
  return passos.findIndex((passo) => passo.situacao !== 'feita');
}

export function listarCapitulos(estado: EstadoDoJogo, prisao: PrisaoDaMissao | null): Missao[] {
  const dados = dadosDe(estado);
  const areas = dados.consertos.map((_, indice) => areaDoConserto(dados, indice));
  return dados.areas.map((regra, area) => {
    const passos = passosDaArea(estado, area, prisao);
    for (const [indice, conserto] of dados.consertos.entries()) {
      if (areas[indice] !== area) continue;
      passos.push({
        tipo: 'repair',
        indice,
        falta: 0,
        chaveDoNome: conserto.chaveDoNome,
        ...situacaoDoConserto(estado, indice, prisao),
      });
    }
    const passoAtual = escolherPasso(estado, passos);
    const daVez = passos[passoAtual];
    const [x, z] = dados.centrosDaArea[area] ?? [0, 0];
    return {
      id: idDaMissao('chapter', estado.regiao, area),
      tipo: 'chapter',
      regiao: estado.regiao,
      indice: area,
      chaveDoNome: `layer.${regra.id}`,
      passos,
      passoAtual,
      situacao: daVez?.situacao ?? 'feita',
      preco: daVez?.preco ?? null,
      prisao: daVez?.prisao ?? null,
      x: daVez?.x ?? x,
      z: daVez?.z ?? z,
    };
  });
}
