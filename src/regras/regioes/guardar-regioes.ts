// O que cada região guarda enquanto a pessoa está em outra, e no arquivo salvo.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { criarAlvos } from '#regras/lixo/alvos/criar-alvos';
import { criarAreas, type EstadoDaArea } from '#regras/lixo/areas/areas';
import { colocarAlvos } from '#regras/lixo/espalhamento/espalhar';
import { criarLodo } from '#regras/lodo/criar-lodo';
import { type Lodo, recontar } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarReabertura, type EstadoDaReabertura } from '#regras/reabertura/reabertura';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Onde a pessoa está e como ficaram as outras regiões. Parte do estado do jogo. */
export interface ParteDasRegioes {
  /** Em que região a pessoa está.  */
  regiao: IdDaRegiao;
  /** Áreas prontas das regiões que não estão carregadas; a atual lê de `areas`. */
  progressoDaRegiao: Partial<Record<IdDaRegiao, number>>;
  /** As regiões que a pessoa já pagou para abrir; a praça nunca está aqui. */
  regioesAbertas: IdDaRegiao[];
  /** As regiões que não estão carregadas, com o que é de cada uma. */
  lugaresDaRegiao: Partial<Record<IdDaRegiao, LugarDaRegiao>>;
}

/** O que pertence a uma região e fica guardado enquanto a pessoa está em outra. */
export interface LugarDaRegiao {
  areas: EstadoDaArea[];
  alvos: Alvo[];
  lodo: Lodo;
  reabertura: EstadoDaReabertura;
}

/** O que cada região guarda no arquivo salvo: o mesmo, com o lodo comprimido. */
export interface RegiaoSalva {
  areas: EstadoDaArea[];
  /** O alvo inteiro. A praça guarda só peças e dano, e ocupa menos. */
  alvos: Alvo[];
  lodo: string;
  reabertura: EstadoDaReabertura;
}

/** Tudo que o arquivo salvo leva sobre regiões. A praça fica nos campos de sempre. */
export interface RegioesSalvas {
  regiao: IdDaRegiao;
  progressoDaRegiao: Partial<Record<IdDaRegiao, number>>;
  regioesAbertas: IdDaRegiao[];
  regioes: Partial<Record<IdDaRegiao, RegiaoSalva>>;
}

export const tirarLugar = (estado: EstadoDoJogo): LugarDaRegiao => ({
  areas: estado.areas,
  alvos: estado.alvos,
  lodo: estado.lodo,
  reabertura: estado.reabertura,
});

/** Região que ninguém visitou: sem alvos nem lodo até os tópicos 186 e 191 a encherem. */
export function criarLugar(id: IdDaRegiao, semente: number, versaoDoMapa: number): LugarDaRegiao {
  const dados = dadosDaRegiao(id, versaoDoMapa);
  const alvos = criarAlvos(dados);
  colocarAlvos(dados, alvos, semente);
  const lodo = criarLodo(dados, alvos);
  // Uma região sem áreas nasce limpa.
  if (dados.areas.length === 0) {
    lodo.casas.fill(0);
    recontar(lodo);
  }
  return { areas: criarAreas(dados, alvos), alvos, lodo, reabertura: criarReabertura(dados) };
}

/** O estado de uma região, viva ou guardada; nada fora daqui mexe nas guardadas. */
export function lugarDe(estado: EstadoDoJogo, id: IdDaRegiao): LugarDaRegiao | undefined {
  return id === estado.regiao ? tirarLugar(estado) : estado.lugaresDaRegiao[id];
}
