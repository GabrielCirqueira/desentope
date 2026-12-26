// Os dados de cada região: o que as regras leem pela região do estado, em
// vez de constantes da praça. A praça recebe exatamente os valores de sempre; a feira e o parque
// recebem o mapa próprio e ficam sem alvos, consertos e lojas até os tópicos 186 e 191.

import { AREAS_DA_FEIRA, TOTAIS_DA_AREA_DA_FEIRA } from '#configuracao/feira/areas-da-feira';
import { PAREDES } from '#configuracao/jogador/paredes';
import { INTERACOES, USO_DOS_POSTOS } from '#configuracao/jogador/pontos-de-uso';
import { AREAS, type RegrasDaArea, TOTAIS_DA_AREA } from '#configuracao/lixo/areas-da-praca';
import { CENTROS_DA_AREA, MEIA_AREA_EM_METROS } from '#configuracao/lixo/espalhamento';
import { LODO } from '#configuracao/lodo/lodo';
import { AREAS_DO_PARQUE, TOTAIS_DA_AREA_DO_PARQUE } from '#configuracao/parque/areas-do-parque';
import { CONSERTOS, type RegrasDoConserto } from '#configuracao/reabertura/consertos';
import { LOJAS, type RegrasDaLoja } from '#configuracao/reabertura/lojas';
import {
  BASE_DA_PRACA,
  type Mapa,
  modeloDeCaminho,
  pegarAreaBaixa,
} from '#configuracao/regioes/mapa';
import type { MapaDaRegiao, Portao } from '#configuracao/regioes/mapa-da-regiao';
import { MAPA_DA_FEIRA, MAPA_DO_PARQUE } from '#configuracao/regioes/mapas-das-regioes';
import { ACOES_DO_LUGAR } from '#configuracao/regioes/o-que-fazer-nos-lugares-vazios';
import { IDS_DA_REGIAO, type IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarTerreno, type Terreno } from '#regras/jogador/chao';
import { criarObstaculos, type Obstaculos } from '#regras/jogador/obstaculos';

export interface DadosDaRegiao {
  id: IdDaRegiao;
  mapa: Mapa;
  /** Por onde se entra na região; a praça ainda não tem portão. */
  gate: Portao | null;
  terreno: Terreno;
  obstaculos: Obstaculos;
  /** As fachadas: barram quem anda e não entram na conta da lama nem no espalhamento. */
  paredes: Obstaculos;
  /** O que cada área rende e quanto tem de cada alvo. */
  areas: readonly RegrasDaArea[];
  /** Centro de cada área e meia-largura do quadrado dela. */
  centrosDaArea: readonly (readonly [number, number])[];
  meiaAreaEmMetros: number;
  /** Peças de cada área ao começar. */
  totaisDaArea: readonly number[];
  /** As áreas mais o resto da região (calçada e centro). */
  zonasDoLodo: number;
  /** Quanto custa limpar uma casa da grade em cada zona, mais o resto por último. */
  espessuraDoLodo: readonly number[];
  consertos: readonly RegrasDoConserto[];
  lojas: readonly RegrasDaLoja[];
  /** Onde se vende, se compra e se olha a prateleira nesta região. */
  postos: readonly Posto[];
}

export interface Posto {
  tipo: 'dumpster' | 'shop' | 'shelf';
  x: number;
  z: number;
  raioEmMetros: number;
}

/** Caçamba e barraca do mapa de uma região de fora, com o ponto onde a pessoa fica de frente. */
function postosDe(mapa: Mapa): Posto[] {
  const saida: Posto[] = [];
  for (const item of mapa.items) {
    const nome: string = item.model;
    const tipo = nome.endsWith('dumpster') ? 'dumpster' : nome.endsWith('shop') ? 'shop' : null;
    if (tipo === null) continue;
    saida.push({
      tipo,
      x: item.position[0] + Math.sin(item.rotationY) * USO_DOS_POSTOS.posicaoEmMetros,
      z: item.position[2] + Math.cos(item.rotationY) * USO_DOS_POSTOS.posicaoEmMetros,
      raioEmMetros:
        tipo === 'dumpster'
          ? USO_DOS_POSTOS.raioDaCacambaEmMetros
          : USO_DOS_POSTOS.raioDaLojaEmMetros,
    });
  }
  return saida;
}

/** O resto da região (calçada, centro) limpa com a mesma força em todas. */
const ESPESSURA_DO_DESCANSO = LODO.espessura[LODO.espessura.length - 1] ?? 1;

function praca(): DadosDaRegiao {
  return {
    id: 'plaza',
    mapa: BASE_DA_PRACA,
    gate: null,
    terreno: criarTerreno(BASE_DA_PRACA),
    obstaculos: criarObstaculos(BASE_DA_PRACA),
    paredes: criarObstaculos(BASE_DA_PRACA, PAREDES),
    areas: AREAS,
    centrosDaArea: CENTROS_DA_AREA,
    meiaAreaEmMetros: MEIA_AREA_EM_METROS,
    totaisDaArea: TOTAIS_DA_AREA,
    zonasDoLodo: LODO.espessura.length,
    espessuraDoLodo: LODO.espessura,
    consertos: CONSERTOS,
    lojas: LOJAS,
    postos: [
      { tipo: 'dumpster', ...INTERACOES.dumpster },
      { tipo: 'dumpster', ...INTERACOES.dumpsterNorth },
      { tipo: 'shop', ...INTERACOES.shop },
      { tipo: 'shelf', ...INTERACOES.shelf },
    ],
  };
}

/** Os lugares vazios do mapa com ação `assemble` viram consertos sem peça quebrada. */
function barracasDe(mapa: MapaDaRegiao): RegrasDoConserto[] {
  const saida: RegrasDoConserto[] = [];
  for (const lugar of mapa.slots) {
    const acao = ACOES_DO_LUGAR[lugar.id];
    if (!acao) continue;
    const inteiro = modeloDeCaminho(lugar.model) ?? 'stall-fruit';
    saida.push({
      quebrado: inteiro,
      inteiro,
      chaveDoNome: acao.chaveDoNome,
      x: lugar.position[0],
      z: lugar.position[2],
      rotationY: lugar.rotationY,
      precoEmDinheiro: acao.precoEmDinheiro,
      montar: true,
      plant: acao.plant === true,
      idDoLugar: lugar.id,
    });
  }
  return saida;
}

/** Uma região de fora: o chão e as paredes vêm do mapa; o conteúdo entra nos tópicos 186 e 191. */
function fora(
  id: IdDaRegiao,
  mapa: MapaDaRegiao,
  conteudo: {
    areas: readonly RegrasDaArea[];
    totais: readonly number[];
    espessura: readonly number[];
  } = { areas: [], totais: [], espessura: [] },
): DadosDaRegiao {
  const grade = mapa.areas;
  return {
    id,
    mapa,
    gate: mapa.gate,
    terreno: criarTerreno(mapa),
    obstaculos: criarObstaculos(mapa),
    paredes: criarObstaculos(mapa, PAREDES),
    areas: conteudo.areas,
    centrosDaArea: grade.map((area) => area.center),
    meiaAreaEmMetros: (grade[0]?.sizeMeters ?? 0) / 2,
    totaisDaArea: conteudo.totais,
    zonasDoLodo: grade.length + 1,
    espessuraDoLodo: [...grade.map((_, i) => conteudo.espessura[i] ?? 1), ESPESSURA_DO_DESCANSO],
    consertos: barracasDe(mapa),
    lojas: [],
    postos: postosDe(mapa),
  };
}

const DADOS: Readonly<Record<IdDaRegiao, DadosDaRegiao>> = {
  plaza: praca(),
  market: fora('market', MAPA_DA_FEIRA, {
    areas: AREAS_DA_FEIRA,
    totais: TOTAIS_DA_AREA_DA_FEIRA,
    espessura: AREAS_DA_FEIRA.map(
      (regras) => LODO.espessura[AREAS.findIndex((a) => a.id === regras.id)] ?? 1,
    ),
  }),
  park: fora('park', MAPA_DO_PARQUE, {
    areas: AREAS_DO_PARQUE,
    totais: TOTAIS_DA_AREA_DO_PARQUE,
    espessura: AREAS_DO_PARQUE.map(
      (regras) => LODO.espessura[AREAS.findIndex((a) => a.id === regras.id)] ?? 1,
    ),
  }),
};

export const dadosDaRegiao = (id: IdDaRegiao): DadosDaRegiao => DADOS[id];
export const idsDaRegiao = IDS_DA_REGIAO;
/** A água da região, para quem desenha. */
export const areaBaixaDaRegiao = (id: IdDaRegiao) => pegarAreaBaixa(DADOS[id].mapa);

/** Os dados da região em que a pessoa está. */
export const dadosDe = (estado: { regiao: IdDaRegiao }): DadosDaRegiao => DADOS[estado.regiao];
