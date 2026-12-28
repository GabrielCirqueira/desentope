// Os dados de cada região: o que as regras leem pela região do estado, em
// vez de constantes da praça. A praça recebe exatamente os valores de sempre; a feira e o parque
// recebem o mapa próprio e ficam sem alvos, consertos e lojas até os tópicos 186 e 191.

import { AREAS_DA_FEIRA, TOTAIS_DA_AREA_DA_FEIRA } from '#configuracao/feira/areas-da-feira';
import { TIRADO_POR } from '#configuracao/ferramentas/comum/ferramentas';
import type { Liberacoes } from '#configuracao/ferramentas/comum/liberacao';
import { PAREDES } from '#configuracao/jogador/paredes';
import { INTERACOES } from '#configuracao/jogador/pontos-de-uso';
import {
  AREAS,
  contarPecas,
  type RegrasDaArea,
  TOTAIS_DA_AREA,
} from '#configuracao/lixo/areas-da-praca';
import { CENTROS_DA_AREA, MEIA_AREA_EM_METROS } from '#configuracao/lixo/espalhamento';
import { LODO } from '#configuracao/lodo/lodo';
import { AREAS_DO_PARQUE, TOTAIS_DA_AREA_DO_PARQUE } from '#configuracao/parque/areas-do-parque';
import { SALVAMENTO } from '#configuracao/partida/salvamento';
import { CONSERTOS, type RegrasDoConserto } from '#configuracao/reabertura/consertos';
import { LOJAS, type RegrasDaLoja } from '#configuracao/reabertura/lojas';
import { AREAS_POR_MAPA, FERRAMENTAS_POR_MAPA } from '#configuracao/regioes/areas-por-mapa';
import { BASE_DA_PRACA, type Mapa, pegarAreaBaixa } from '#configuracao/regioes/mapa';
import type { MapaDaRegiao, Portao } from '#configuracao/regioes/mapa-da-regiao';
import { MAPA_DA_FEIRA, MAPA_DO_PARQUE } from '#configuracao/regioes/mapas-das-regioes';
import { IDS_DA_REGIAO, type IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarTerreno, type Terreno } from '#regras/jogador/chao';
import { criarObstaculos, type Obstaculos } from '#regras/jogador/obstaculos';
import { barracasDe, postosDe } from '#regras/regioes/postos-e-barracas';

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
  /** Quem tira cada material e quando cada ferramenta libera, neste mapa. */
  tiradoPor: typeof TIRADO_POR;
  liberacao: Liberacoes;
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
    tiradoPor: TIRADO_POR,
    liberacao: {},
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
    tiradoPor: TIRADO_POR,
    liberacao: {},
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

const BASE: Readonly<Record<IdDaRegiao, DadosDaRegiao>> = {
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

/** A mesma região numa versão do mapa; chão, paredes e lama não mudam. */
function noMapa(versao: number, dados: DadosDaRegiao): DadosDaRegiao {
  const areas = AREAS_POR_MAPA[versao]?.[dados.id] ?? dados.areas;
  return {
    ...dados,
    ...FERRAMENTAS_POR_MAPA[versao],
    areas,
    totaisDaArea: areas.map(contarPecas),
  };
}

const DADOS = new Map(
  Object.keys(AREAS_POR_MAPA)
    .map(Number)
    .map((versao) => [
      versao,
      {
        plaza: noMapa(versao, BASE.plaza),
        market: noMapa(versao, BASE.market),
        park: noMapa(versao, BASE.park),
      },
    ]),
);

export const dadosDaRegiao = (
  id: IdDaRegiao,
  versaoDoMapa: number = SALVAMENTO.versaoDoMapa,
): DadosDaRegiao => DADOS.get(versaoDoMapa)?.[id] ?? BASE[id];
export const idsDaRegiao = IDS_DA_REGIAO;
/** A água da região, para quem desenha. */
export const areaBaixaDaRegiao = (id: IdDaRegiao) => pegarAreaBaixa(BASE[id].mapa);

/** Os dados da região em que a pessoa está. */
export const dadosDe = (estado: { regiao: IdDaRegiao; versaoDoMapa: number }): DadosDaRegiao =>
  dadosDaRegiao(estado.regiao, estado.versaoDoMapa);
