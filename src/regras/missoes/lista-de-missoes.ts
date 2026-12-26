// A lista do que há para fazer nas três regiões. Só lê as regras que já existem: preço, sujeira e
// condição vêm delas, para a missão nunca dizer uma coisa e o jogo outra.
import { DESENHO_DO_FINAL } from '#configuracao/final/cena-final';
import { PORTAIS_DA_PRACA } from '#configuracao/regioes/portoes';
import { IDS_DA_REGIAO, type IdDaRegiao, pegarRegiao } from '#configuracao/regioes/regioes';
import { listarCapitulos } from '#regras/missoes/capitulos';
import {
  idDaMissao,
  type Missao,
  type PrisaoDaMissao,
  type SituacaoDaMissao,
} from '#regras/missoes/estado-das-missoes';
import { situacaoDoConserto } from '#regras/missoes/situacao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { etapaDaLoja, pontoDaPorta } from '#regras/reabertura/lojas';
import { criarReabertura } from '#regras/reabertura/reabertura';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import {
  areasFaltando,
  ehRegiaoAberta,
  etapaDoPortao,
  precoDoPortao,
} from '#regras/regioes/portoes';

/**
 * O jogo visto de outra região: as regras de lá valem com o que ficou guardado. Só para ler.
 * A região que ninguém visitou ainda não existe de verdade: aparece toda suja.
 */
function verDaRegiao(estado: EstadoDoJogo, id: IdDaRegiao): EstadoDoJogo {
  if (id === estado.regiao) return estado;
  const guardado = estado.lugaresDaRegiao[id];
  if (guardado) return { ...estado, ...guardado, regiao: id };
  const dados = dadosDaRegiao(id);
  const areas = dados.areas.map((_, area) => ({
    pecasRestantes: dados.totaisDaArea[area] ?? 0,
    alvosRestantes: 1,
    done: false,
  }));
  return { ...estado, regiao: id, alvos: [], areas, reabertura: criarReabertura(dados) };
}

const foiVisitada = (estado: EstadoDoJogo, id: IdDaRegiao): boolean =>
  id === estado.regiao || estado.lugaresDaRegiao[id] !== undefined;

function listarConsertos(estado: EstadoDoJogo, prisao: PrisaoDaMissao | null): Missao[] {
  return dadosDaRegiao(estado.regiao).consertos.map((regra, indice) => ({
    id: idDaMissao('repair', estado.regiao, indice),
    tipo: 'repair',
    regiao: estado.regiao,
    indice,
    chaveDoNome: regra.chaveDoNome,
    passos: [],
    passoAtual: -1,
    ...situacaoDoConserto(estado, indice, prisao),
  }));
}

function situacaoDaLoja(estado: EstadoDoJogo, indice: number, preco: number): SituacaoDaMissao {
  const etapa = etapaDaLoja(estado, indice);
  if (etapa === 'open') return 'feita';
  if (etapa === 'closed') return 'sujo';
  const pago = estado.reabertura.lojaPaga[indice] === true;
  return pago || estado.dinheiro >= preco ? 'pronta' : 'semDinheiro';
}

function listarLojas(estado: EstadoDoJogo, prisao: PrisaoDaMissao | null): Missao[] {
  const dados = dadosDaRegiao(estado.regiao);
  return dados.lojas.map((loja, indice) => ({
    id: idDaMissao('shop', estado.regiao, indice),
    tipo: 'shop',
    regiao: estado.regiao,
    indice,
    chaveDoNome: loja.chaveDoNome,
    passos: [],
    passoAtual: -1,
    situacao: prisao ? 'presa' : situacaoDaLoja(estado, indice, loja.precoEmDinheiro),
    preco: { valor: loja.precoEmDinheiro, emAdubo: false },
    prisao,
    ...pontoDaPorta(dados, indice),
  }));
}

const SITUACAO_DO_PORTAO = {
  locked: 'presa',
  need: 'semDinheiro',
  ready: 'pronta',
  enter: 'feita',
} as const;

function prisaoDoPortao(estado: EstadoDoJogo, id: IdDaRegiao): PrisaoDaMissao | null {
  const regra = pegarRegiao(id).aberto;
  if (!regra || etapaDoPortao(estado, id) !== 'locked') return null;
  if (!ehRegiaoAberta(estado, regra.from)) return { tipo: 'gate', regiao: regra.from };
  return { tipo: 'areas', faltando: areasFaltando(estado, id) };
}

function criarPortao(estado: EstadoDoJogo, id: IdDaRegiao): Missao | null {
  const portal = PORTAIS_DA_PRACA.find((lugar) => lugar.to === id);
  if (!portal || !pegarRegiao(id).aberto) return null;
  return {
    id: idDaMissao('gate', id, 0),
    tipo: 'gate',
    regiao: 'plaza',
    indice: IDS_DA_REGIAO.indexOf(id),
    chaveDoNome: pegarRegiao(id).chaveDoNome,
    passos: [],
    passoAtual: -1,
    situacao: SITUACAO_DO_PORTAO[etapaDoPortao(estado, id)],
    preco: { valor: precoDoPortao(estado, id), emAdubo: false },
    prisao: prisaoDoPortao(estado, id),
    x: portal.x,
    z: portal.z,
  };
}

/** O tampão do bueiro, que fecha a limpeza da praça. */
function criarTampao(estado: EstadoDoJogo): Missao {
  const { etapa } = estado.finale;
  const faltando = verDaRegiao(estado, 'plaza').areas.filter((area) => !area.done).length;
  return {
    id: idDaMissao('plug', 'plaza', 0),
    tipo: 'plug',
    regiao: 'plaza',
    indice: 0,
    chaveDoNome: 'mission.plug',
    passos: [],
    passoAtual: -1,
    situacao: etapa === 'none' ? 'presa' : etapa === 'plug' ? 'pronta' : 'feita',
    preco: null,
    prisao: etapa === 'none' ? { tipo: 'areas', faltando } : null,
    x: DESENHO_DO_FINAL.center.x,
    z: DESENHO_DO_FINAL.center.z,
  };
}

/** Tudo que há para fazer, na ordem: capítulos de cada região, o portão seguinte e o tampão. */
export function listarMissoes(estado: EstadoDoJogo): Missao[] {
  const missoes: Missao[] = [];
  for (const id of IDS_DA_REGIAO) {
    const portao = criarPortao(estado, id);
    if (portao) missoes.push(portao);
    const visto = verDaRegiao(estado, id);
    const prisao: PrisaoDaMissao | null = foiVisitada(estado, id)
      ? null
      : { tipo: 'gate', regiao: id };
    missoes.push(
      ...listarCapitulos(visto, prisao),
      ...listarConsertos(visto, prisao),
      ...listarLojas(visto, prisao),
    );
  }
  missoes.push(criarTampao(estado));
  return missoes;
}
