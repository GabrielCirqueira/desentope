// O alvo: lixo solto, monte, objeto grande, mancha ou ralo.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import {
  EFEITOS_DO_GRANDE,
  MONTE,
  REGRAS_DO_ALVO,
  type TipoDoAlvo,
} from '#configuracao/lixo/tipos-de-alvo';
import { LATINHAS_DA_MAQUINA_DE_LATINHAS } from '#configuracao/objetos-grandes/espetaculo';
import { valorDaPeca, venderPecas } from '#regras/comercio/venda';
import { espacoDoCarrinho, guardarColetado } from '#regras/feira/carrinho';
import { espacoDoRastelo, porEmRastelo } from '#regras/ferramentas/rastelo/rastelo';
import type { EstadoDaArea } from '#regras/lixo/areas/areas';
import { pegarEspacoLivre, porEmMochila } from '#regras/lixo/mochila/mochila';
import { pagarCentavos } from '#regras/lodo/escovao';
import { limparCirculo } from '#regras/lodo/lodo';
import { derramarLatinhas } from '#regras/objetos-grandes/latinhas-da-maquina';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { type DadosDaRegiao, dadosDe } from '#regras/regioes/dados-da-regiao';

/** As áreas, os alvos e a peça da vez. Parte do estado do jogo. */
export interface ParteDoLixo {
  /** Quantas camadas esta partida tem. */
  quantidadeDeAreas: number;
  indiceDaArea: number;
  pecasRestantes: number;
  /** Dano já feito na peça da vez. */
  dano: number;
  esperaDaPuxadaEmSegundos: number;
  /** As 8 áreas e os alvos da praça.  */
  areas: EstadoDaArea[];
  alvos: Alvo[];
  /** O concreto já nasce livre: partida antiga em que a pessoa tinha mexido nele. */
  travaErguida: boolean;
  /** A praça desta partida nasceu sem objeto grande repetido três vezes. Partida antiga, não. */
  grandeTrocado?: boolean;
}

// Folga para a divisão não perder uma peça por erro de ponto flutuante.
const EPSILON = 1e-9;

export interface Alvo {
  /** Posição na lista, que não muda na partida. */
  indice: number;
  tipo: TipoDoAlvo;
  area: number;
  /** Do que é feito: na feira e no parque, 30% dos alvos são do segundo material da área. */
  material: IdDoMaterial;
  /** Vem do sorteio do tópico 45; até lá, nulo. */
  model: NomeDoModelo | null;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  /** Boia: a altura segue a água enquanto ela estiver mais alta que o chão. */
  boias: boolean;
  /** Sujeira em pé, colada num enfeite; `rotationY` é para onde ela aponta. */
  emPe: boolean;
  pecasRestantes: number;
  /** Peças do começo. */
  pecas: number;
  /** Dano já feito na peça da vez. A sobra nunca passa para outro alvo. */
  dano: number;
  /** Quanto a mangueira já lavou do monte, de 0 a 1. */
  lavagem: number;
}

export interface Potencia {
  /** Raio de catar: o punhado e a sucção usam. */
  alcanceEmMetros: number;
  strength: number;
  capacidade: number;
  /** As peças saem juntas, neste número (o pegador e o gancho com nível). */
  emUmaVez?: number;
  /** Sai no máximo este tanto de peças. */
  mais?: number;
  /** Vai para a mochila mesmo com o rastelo na mão. */
  direto?: boolean;
  /** Vai direto para a caçamba, vendido, sem passar pela mochila. */
  paraCacamba?: boolean;
}

const esvaziarAlvo = (
  indice: number,
  tipo: TipoDoAlvo,
  area: number,
  material: IdDoMaterial,
  pecas: number,
): Alvo => ({
  indice,
  tipo,
  area,
  material,
  model: null,
  x: 0,
  y: 0,
  z: 0,
  rotationY: 0,
  boias: false,
  emPe: false,
  pecasRestantes: pecas,
  pecas,
  dano: 0,
  lavagem: 0,
});

/** Divide `total` em `parts` partes, as primeiras com uma peça a mais se não fechar. */
function dividir(total: number, partes: number): number[] {
  return Array.from(
    { length: partes },
    (_, i) => Math.floor(total / partes) + (i < total % partes ? 1 : 0),
  );
}

/** Todos os alvos da partida, na ordem: por área, ralo, grandes, montes, sujeiras, soltos. */
export function criarAlvos(dados: DadosDaRegiao): Alvo[] {
  const alvos: Alvo[] = [];
  const acrescentar = (tipo: TipoDoAlvo, area: number, pecas: number): void => {
    const material = dados.areas[area]?.id ?? 'leaves';
    alvos.push(esvaziarAlvo(alvos.length, tipo, area, material, pecas));
  };
  for (const [area, regras] of dados.areas.entries()) {
    acrescentar('drain', area, regras.pecasPorRalo);
    for (let i = 0; i < regras.quantidadeDeGrandes; i++)
      acrescentar('big', area, regras.pecasPorGrande);
    for (const pecas of dividir(regras.pecasDoMonte, regras.montes))
      acrescentar('pile', area, pecas);
    for (let i = 0; i < regras.quantidadeDeSujeiras; i++)
      acrescentar('dirt', area, regras.pecasPorSujeira);
    for (let i = 0; i < regras.quantidadeDeSoltos; i++) acrescentar('loose', area, 1);
  }
  return alvos;
}

/** Quanto vale cada peça deste alvo, já com a melhoria de Preço. */
export function dinheiroDaPeca(dados: DadosDaRegiao, alvo: Alvo): number {
  const area = dados.areas[alvo.area];
  if (!area) return 0;
  return area.dinheiroPorPeca * REGRAS_DO_ALVO[alvo.tipo].fatorDoValor;
}

/** O monte no último quarto: as peças ficam no chão e se catam passando por cima. */
export const ehDesabou = (alvo: Alvo): boolean =>
  alvo.tipo === 'pile' &&
  alvo.pecasRestantes > 0 &&
  alvo.pecasRestantes <= alvo.pecas * MONTE.parteDoSolto;

/** Quantas levas já caíram do monte. */
function quedasDe(alvo: Alvo): number {
  if (alvo.tipo !== 'pile' || alvo.pecasRestantes === 0) return 0;
  return Math.floor((1 - alvo.pecasRestantes / alvo.pecas) * MONTE.quedas);
}

/** Quantas peças o dano paga e o lugar na mochila comporta. */
function contarQuebravel(
  alvo: Alvo,
  dano: number,
  resistencia: number,
  espaco: number,
  emUmaVez = 1,
): number {
  const quebravel =
    resistencia === 0 ? alvo.pecasRestantes : Math.floor(dano / resistencia + EPSILON);
  const mais = Math.min(espaco, alvo.pecasRestantes);
  // Ainda não dá para o punhado todo: o dano espera, e elas saem juntas.
  return quebravel < Math.min(emUmaVez, mais) ? 0 : Math.min(quebravel, mais);
}

/** Acaba o alvo e, se foi a última peça da área, a área. */
/** O que cada objeto grande faz ao sair: lava em volta ou solta o dinheiro que guardava. */
function aplicarEfeitoDoGrande(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  if (alvo.model === 'water-tank') {
    limparCirculo(estado.lodo, alvo.x, alvo.z, EFEITOS_DO_GRANDE.lavagemDaCaixaDaguaEmMetros);
  } else if (alvo.model === 'kiddie-pool') {
    limparCirculo(estado.lodo, alvo.x, alvo.z, EFEITOS_DO_GRANDE.lavagemDaPiscinaInfantilEmMetros);
  }
  if (alvo.model === LATINHAS_DA_MAQUINA_DE_LATINHAS.maquina) derramarLatinhas(estado, alvo);
  const moedas = EFEITOS_DO_GRANDE.moedasEmDinheiro[alvo.model ?? ''] ?? 0;
  if (moedas <= 0) return;
  estado.dinheiro += moedas;
  eventos.push({ type: 'bonusDoGrande', dinheiro: moedas, x: alvo.x, z: alvo.z });
}

export function terminarAlvo(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): void {
  eventos.push({ type: 'alvoLimpo', alvo: alvo.indice });
  if (alvo.tipo === 'big') aplicarEfeitoDoGrande(estado, alvo, eventos);
  const area = estado.areas[alvo.area];
  if (!area) return;
  area.alvosRestantes -= 1;
}

/** Quantas peças ainda cabem: no rastelo, na mochila (com o carrinho) ou, sem mochila, todas. */
function espacoPara(
  estado: EstadoDoJogo,
  alvo: Alvo,
  potencia: Potencia,
  rastelando: boolean,
): number {
  if (rastelando) return espacoDoRastelo(estado);
  if (potencia.paraCacamba || !REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos) return alvo.pecasRestantes;
  return pegarEspacoLivre(estado, potencia.capacidade) + espacoDoCarrinho(estado);
}

/** Peça de monte lavado paga um pouco mais, na hora. */
function pagarLavado(estado: EstadoDoJogo, alvo: Alvo, quantidade: number): void {
  if (alvo.lavagem < 1) return;
  pagarCentavos(estado, quantidade * valorDaPeca(estado, alvo.area) * GESTOS.hose.bonusLavado);
}

/** Para onde vão as peças que saíram: o rastelo, a mochila ou, sem mochila, direto em dinheiro. */
function manterPecas(
  estado: EstadoDoJogo,
  alvo: Alvo,
  quantidade: number,
  rastelando: boolean,
): void {
  if (rastelando) porEmRastelo(estado, alvo.area, quantidade);
  else if (REGRAS_DO_ALVO[alvo.tipo].mochilaDosUsos) {
    guardarColetado(estado, alvo.area, quantidade, (area, pecas) =>
      porEmMochila(estado, area, pecas),
    );
  } else estado.dinheiro += Math.round(quantidade * dinheiroDaPeca(dadosDe(estado), alvo));
}

/** O monte que passou de um degrau de queda avisa. */
function relatarQueda(alvo: Alvo, antes: number, eventos: EventoDoJogo[]): void {
  if (quedasDe(alvo) <= antes) return;
  eventos.push({ type: 'monteCaiu', alvo: alvo.indice, desabou: ehDesabou(alvo) });
}

/**
 * Único lugar onde um alvo leva dano. Tira o que o dano paga e cabe na mochila; a sobra de dano
 * fica no próprio alvo. Devolve quantas peças saíram.
 */
export function aplicarDano(
  estado: EstadoDoJogo,
  indice: number,
  potencia: Potencia,
  eventos: EventoDoJogo[],
): number {
  const alvo = estado.alvos[indice];
  const area = dadosDe(estado).areas[alvo?.area ?? -1];
  if (!alvo || !area || alvo.pecasRestantes === 0) return 0;
  const regras = REGRAS_DO_ALVO[alvo.tipo];
  // Com o rastelo, as folhas grudam nele e só vão para a mochila ao soltar.
  const rastelando =
    estado.ferramentas.segurado === 'rake' && regras.mochilaDosUsos && !potencia.direto;
  const espaco = espacoPara(estado, alvo, potencia, rastelando);
  if (espaco === 0) {
    if (!rastelando) eventos.push({ type: 'mochilaCheia' });
    return 0;
  }
  // Desabado, as peças estão soltas: saem sem dano.
  const resistencia = ehDesabou(alvo) ? 0 : area.resistencia * regras.fatorDaResistencia;
  const dano = alvo.dano + potencia.strength;
  const mais = Math.min(espaco, potencia.mais ?? espaco);
  const quantidade = contarQuebravel(alvo, dano, resistencia, mais, potencia.emUmaVez);
  eventos.push({ type: 'alvoAtingido', alvo: indice });
  // Parado por falta de lugar na mochila: o dano não se acumula além da peça da vez.
  alvo.dano = quantidade > 0 ? Math.max(0, dano - quantidade * resistencia) : dano;
  if (quantidade === 0) return 0;
  const caido = quedasDe(alvo);
  alvo.pecasRestantes -= quantidade;
  const estadoDaArea = estado.areas[alvo.area];
  if (estadoDaArea) estadoDaArea.pecasRestantes -= quantidade * regras.peso;
  if (potencia.paraCacamba) venderPecas(estado, alvo.area, quantidade, eventos);
  else manterPecas(estado, alvo, quantidade, rastelando);
  pagarLavado(estado, alvo, quantidade);
  eventos.push({ type: 'pecaLevada', alvo: indice, area: alvo.area, quantidade });
  relatarQueda(alvo, caido, eventos);
  if (alvo.pecasRestantes === 0) {
    alvo.dano = 0;
    terminarAlvo(estado, alvo, eventos);
  }
  return quantidade;
}

/**
 * Paga de uma vez todas as peças que faltam, sem usar a mochila, e acaba o alvo. É a regra do
 * objeto grande e da sujeira: o dinheiro entra quando termina, nunca aos poucos.
 */
export function pagarInteiro(estado: EstadoDoJogo, alvo: Alvo, eventos: EventoDoJogo[]): number {
  const pecas = alvo.pecasRestantes;
  alvo.pecasRestantes = 0;
  alvo.dano = 0;
  estado.dinheiro += Math.round(pecas * dinheiroDaPeca(dadosDe(estado), alvo));
  const estadoDaArea = estado.areas[alvo.area];
  if (estadoDaArea) estadoDaArea.pecasRestantes -= pecas * REGRAS_DO_ALVO[alvo.tipo].peso;
  eventos.push({ type: 'pecaLevada', alvo: alvo.indice, area: alvo.area, quantidade: pecas });
  return pecas;
}
