// As regiões nas regras: em que região a pessoa está e quando as outras abrem.
// Por enquanto só a praça existe como lugar jogável; as outras duas têm mapa e regras de abertura,
// mas o estado delas (lodo, alvos, áreas) ainda não nasce.
import { COMECO_DO_JOGADOR } from '#configuracao/jogador/corpo';
import {
  ENTRADA_DA_REGIAO,
  type IdDaRegiao,
  PORTAIS_DA_PRACA,
  PORTAL,
  pegarRegiao,
  REGIOES,
} from '#configuracao/regioes/regioes';
import { carrinhoDisponivel, estacionarCarrinhoNaPessoa } from '#regras/feira/carrinho';
import { type Alvo, criarAlvos } from '#regras/lixo/alvos/alvos';
import { criarAreas, type EstadoDaArea } from '#regras/lixo/areas/areas';
import { colocarAlvos } from '#regras/lixo/espalhamento/espalhar';
import { criarLodo, type Lodo, recontar } from '#regras/lodo/lodo';
import { codificarLodo, decodificarLodo } from '#regras/lodo/lodo-compactado';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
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

/** Quantas áreas da região já estão prontas. Só a região atual tem estado vivo. */
export function areasProntas(estado: EstadoDoJogo, id: IdDaRegiao): number {
  if (id !== estado.regiao) return estado.progressoDaRegiao[id] ?? 0;
  return estado.areas.filter((area) => area.done).length;
}

/** A região está aberta quando a pessoa já pagou a abertura (a praça abre no começo). */
export function ehRegiaoAberta(estado: EstadoDoJogo, id: IdDaRegiao): boolean {
  return pegarRegiao(id).aberto === null || estado.regioesAbertas.includes(id);
}

export type EtapaDoPortao = 'locked' | 'need' | 'ready' | 'enter';

/**
 * Quanto o portão cobra agora. Com a região anterior toda limpa não há mais de onde ganhar: ele
 * fica com o que a pessoa tem, para ninguém ficar sem saída.
 */
export function precoDoPortao(estado: EstadoDoJogo, id: IdDaRegiao): number {
  const regra = pegarRegiao(id).aberto;
  if (!regra) return 0;
  const gasto = areasProntas(estado, regra.from) >= pegarRegiao(regra.from).quantidadeDeAreas;
  return gasto
    ? Math.min(regra.precoEmDinheiro, Math.floor(estado.dinheiro))
    : regra.precoEmDinheiro;
}

/** Em que pé está o portão: falta limpar, falta dinheiro, pode pagar ou já dá para entrar. */
export function etapaDoPortao(estado: EstadoDoJogo, id: IdDaRegiao): EtapaDoPortao {
  if (ehRegiaoAberta(estado, id)) return 'enter';
  const regra = pegarRegiao(id).aberto;
  if (!regra) return 'enter';
  if (areasProntas(estado, regra.from) < regra.areasProntas) return 'locked';
  return estado.dinheiro >= precoDoPortao(estado, id) ? 'ready' : 'need';
}

/** Quantas áreas faltam limpar para a região poder abrir. */
export function areasFaltando(estado: EstadoDoJogo, id: IdDaRegiao): number {
  const regra = pegarRegiao(id).aberto;
  return regra ? Math.max(0, regra.areasProntas - areasProntas(estado, regra.from)) : 0;
}

/** Paga a abertura. Só vale com o portão pronto; o dinheiro sai uma vez. */
export function abrirRegiao(
  estado: EstadoDoJogo,
  id: IdDaRegiao,
  eventos: EventoDoJogo[],
): boolean {
  if (etapaDoPortao(estado, id) !== 'ready') return false;
  estado.dinheiro -= precoDoPortao(estado, id);
  estado.regioesAbertas.push(id);
  eventos.push({ type: 'regiaoAberta', regiao: id });
  return true;
}

/** O portão ao alcance e para onde ele leva: na praça, os dois; fora dela, a volta. */
export function portalProximoDaqui(estado: EstadoDoJogo): IdDaRegiao | null {
  const { jogador } = estado;
  const perto = (x: number, z: number): boolean =>
    Math.hypot(jogador.x - x, jogador.z - z) <= PORTAL.alcanceEmMetros;
  if (estado.regiao === 'plaza') {
    return PORTAIS_DA_PRACA.find((portal) => perto(portal.x, portal.z))?.to ?? null;
  }
  const { gate: portao } = dadosDaRegiao(estado.regiao);
  if (portao === null) return null;
  return perto(portao.position[0], portao.position[2]) ? portao.to : null;
}

export const abrirRegioes = (estado: EstadoDoJogo): IdDaRegiao[] =>
  REGIOES.filter((regiao) => ehRegiaoAberta(estado, regiao.id)).map((regiao) => regiao.id);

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
  // TODO: com alvos de verdade, guardar só peças e dano, como a praça.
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

const tirarLugar = (estado: EstadoDoJogo): LugarDaRegiao => ({
  areas: estado.areas,
  alvos: estado.alvos,
  lodo: estado.lodo,
  reabertura: estado.reabertura,
});

/** Região que ninguém visitou: sem alvos nem lodo até os tópicos 186 e 191 a encherem. */
function criarLugar(id: IdDaRegiao, semente: number): LugarDaRegiao {
  const dados = dadosDaRegiao(id);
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

/**
 * Guarda a região de agora e põe a outra no lugar. Devolve falso se a região não está aberta ou
 * é a mesma. O resto do jogo (dinheiro, mochila, ferramentas, níveis) não muda de lugar.
 */
/** O portão da região onde se entra; a praça não tem portão ainda, então volta ao começo. */
function colocarNoPortao(estado: EstadoDoJogo, id: IdDaRegiao): void {
  const { gate: portao } = dadosDaRegiao(id);
  const jogador = estado.jogador;
  if (portao) {
    // O portão olha para dentro do mapa; a pessoa nasce um pouco à frente dele, olhando para lá.
    const giro = -portao.rotationY;
    const [x, y, z] = portao.position;
    const passo = ENTRADA_DA_REGIAO.passoEmMetros;
    Object.assign(jogador, {
      x: x - Math.sin(giro) * passo,
      y,
      z: z - Math.cos(giro) * passo,
      giro,
      inclinacao: 0,
    });
  } else {
    Object.assign(jogador, { ...COMECO_DO_JOGADOR, inclinacao: 0 });
  }
  estado.jogadorAnterior = { ...jogador };
}

/** O estado de uma região, viva ou guardada; nada fora daqui mexe nas guardadas. */
export function lugarDe(estado: EstadoDoJogo, id: IdDaRegiao): LugarDaRegiao | undefined {
  return id === estado.regiao ? tirarLugar(estado) : estado.lugaresDaRegiao[id];
}

/** A região de agora e as outras, para o arquivo salvo. A praça vai nos campos de sempre. */
export function salvarRegioes(estado: EstadoDoJogo): RegioesSalvas {
  const regioes: RegioesSalvas['regioes'] = {};
  for (const { id } of REGIOES) {
    const lugar = id === 'plaza' ? undefined : lugarDe(estado, id);
    if (!lugar) continue;
    regioes[id] = {
      areas: structuredClone(lugar.areas),
      alvos: structuredClone(lugar.alvos),
      lodo: codificarLodo(lugar.lodo),
      reabertura: structuredClone(lugar.reabertura),
    };
  }
  return {
    regiao: estado.regiao,
    progressoDaRegiao: { ...estado.progressoDaRegiao },
    regioesAbertas: [...estado.regioesAbertas],
    regioes,
  };
}

/** Devolve ao estado as regiões do arquivo e põe a pessoa de volta onde estava. */
export function carregarRegioes(
  estado: EstadoDoJogo,
  salvo: { [K in keyof RegioesSalvas]?: RegioesSalvas[K] | undefined },
): void {
  estado.progressoDaRegiao = { ...salvo.progressoDaRegiao };
  estado.regioesAbertas = [...(salvo.regioesAbertas ?? [])];
  for (const [id, regiao] of Object.entries(salvo.regioes ?? {}) as [IdDaRegiao, RegiaoSalva][]) {
    // Partida antiga não tem `wash` nem `material`: o material volta do mesmo sorteio.
    const fresco = criarLugar(id, estado.semente).alvos;
    const alvos = regiao.alvos.map((alvo) => ({
      ...alvo,
      lavagem: alvo.lavagem ?? 0,
      material: alvo.material ?? fresco[alvo.indice]?.material ?? 'leaves',
    }));
    estado.lugaresDaRegiao[id] = {
      areas: structuredClone(regiao.areas),
      alvos,
      lodo: decodificarLodo(dadosDaRegiao(id), regiao.lodo, alvos),
      reabertura: structuredClone(regiao.reabertura),
    };
  }
  if (salvo.regiao && salvo.regiao !== 'plaza') entrarRegiao(estado, salvo.regiao, true);
}

export function entrarRegiao(estado: EstadoDoJogo, id: IdDaRegiao, restaurando = false): boolean {
  if (id === estado.regiao || !(restaurando || ehRegiaoAberta(estado, id))) return false;
  const taxaAnterior = estado.reabertura.taxaDaRenda;
  estado.progressoDaRegiao[estado.regiao] = areasProntas(estado, estado.regiao);
  estado.lugaresDaRegiao[estado.regiao] = tirarLugar(estado);
  Object.assign(estado, estado.lugaresDaRegiao[id] ?? criarLugar(id, estado.semente));
  delete estado.lugaresDaRegiao[id];
  estado.regiao = id;
  if (!restaurando) {
    estado.reabertura.ultimoDinheiro = estado.dinheiro;
    if (estado.reabertura.taxaDaRenda === 0) estado.reabertura.taxaDaRenda = taxaAnterior;
  }
  // Ao reabrir o jogo a pessoa fica onde o arquivo diz, não no portão.
  if (!restaurando) colocarNoPortao(estado, id);
  if (carrinhoDisponivel(estado)) estacionarCarrinhoNaPessoa(estado);
  else estado.carrinho.segurado = false;
  estado.alvoDaMira = -1;
  estado.miraEmSegundos = 0;
  return true;
}
