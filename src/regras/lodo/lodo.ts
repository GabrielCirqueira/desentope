// Regras do lodo: passar a ferramenta apaga a grade; o que está embaixo de monte, objeto grande e
// mancha fica protegido até aquilo sair.
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { LODO } from '#configuracao/lodo/lodo';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import {
  CELULA_EM_METROS,
  pegarZonas,
  SEM_ZONA,
  xDaCelula,
  zDaCelula,
} from '#regras/lodo/lodo-que-conta';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export interface Lodo {
  casas: Uint8Array;
  /** Soma do que falta e do que havia, por zona (só o alcançável). */
  esquerda: number[];
  total: number[];
  /** Alvo que cobre a casa, mais um; zero: nenhum. */
  cobertura: Int16Array;
  /** Sobe a cada mudança: o desenho só reenvia a imagem quando muda. */
  version: number;
  /** A zona de cada casa e quanto custa limpar cada zona: vêm dos dados da região. */
  zonas: Int8Array;
  espessura: readonly number[];
}

const COBERTURA: readonly Alvo['tipo'][] = ['pile', 'big', 'dirt'];

/** As casas (índices i e j) do retângulo em volta de um trecho, já dentro da grade. */
function limites(xMinimo: number, xMaximo: number, zMinimo: number, zMaximo: number) {
  const ultimo = LODO.tamanhoDaGrade - 1;
  const paraI = (x: number) => Math.floor((x - LODO.xDaOrigem) / CELULA_EM_METROS);
  const paraJ = (z: number) => Math.floor((z - LODO.zDaOrigem) / CELULA_EM_METROS);
  const limitar = (valor: number) => Math.max(0, Math.min(ultimo, valor));
  return [
    limitar(paraI(xMinimo)),
    limitar(paraI(xMaximo)),
    limitar(paraJ(zMinimo)),
    limitar(paraJ(zMaximo)),
  ] as const;
}

function cobrirCasas(alvos: readonly Alvo[]): Int16Array {
  const cobertura = new Int16Array(LODO.tamanhoDaGrade * LODO.tamanhoDaGrade);
  for (const alvo of alvos) {
    if (!COBERTURA.includes(alvo.tipo) || alvo.emPe) continue;
    const raio = RAIO_DO_ALVO_EM_METROS[alvo.tipo];
    const [i0, i1, j0, j1] = limites(alvo.x - raio, alvo.x + raio, alvo.z - raio, alvo.z + raio);
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        if (Math.hypot(xDaCelula(i) - alvo.x, zDaCelula(j) - alvo.z) > raio) continue;
        cobertura[j * LODO.tamanhoDaGrade + i] = alvo.indice + 1;
      }
    }
  }
  return cobertura;
}

/** Refaz as somas depois de a grade ser escrita de uma vez. */
export function recontar(lodo: Lodo): void {
  const { zonas } = lodo;
  lodo.esquerda.fill(0);
  lodo.total.fill(0);
  for (let k = 0; k < lodo.casas.length; k++) {
    const zona = zonas[k] ?? SEM_ZONA;
    if (zona === SEM_ZONA) continue;
    lodo.total[zona] = (lodo.total[zona] ?? 0) + LODO.full;
    lodo.esquerda[zona] = (lodo.esquerda[zona] ?? 0) + (lodo.casas[k] ?? 0);
  }
}

export function criarLodo(dados: DadosDaRegiao, alvos: readonly Alvo[]): Lodo {
  const lodo: Lodo = {
    casas: new Uint8Array(LODO.tamanhoDaGrade * LODO.tamanhoDaGrade).fill(LODO.full),
    esquerda: new Array<number>(dados.zonasDoLodo).fill(0),
    total: new Array<number>(dados.zonasDoLodo).fill(0),
    cobertura: cobrirCasas(alvos),
    version: 1,
    zonas: pegarZonas(dados),
    espessura: dados.espessuraDoLodo,
  };
  recontar(lodo);
  return lodo;
}

/** A grossura do lodo num ponto da praça; o desenho usa para a ferramenta pesar. */
export function pegarEspessuraEm(lodo: Lodo, x: number, z: number): number {
  const [i, , j] = limites(x, x, z, z);
  const zona = lodo.zonas[j * LODO.tamanhoDaGrade + i] ?? SEM_ZONA;
  return lodo.espessura[zona === SEM_ZONA ? lodo.esquerda.length - 1 : zona] ?? 1;
}

/** Há lodo debaixo deste ponto? */
export function temLodoEm(lodo: Lodo, x: number, z: number): boolean {
  const coluna = Math.floor((x - LODO.xDaOrigem) / CELULA_EM_METROS);
  const linha = Math.floor((z - LODO.zDaOrigem) / CELULA_EM_METROS);
  const tamanho = LODO.tamanhoDaGrade;
  if (coluna < 0 || coluna >= tamanho || linha < 0 || linha >= tamanho) return false;
  return (lodo.casas[linha * tamanho + coluna] ?? 0) > 0;
}

/** De 0 a 1: quanto do lodo alcançável já saiu. */
export function pegarLodoLimpo(lodo: Lodo): number {
  let esquerda = 0;
  let total = 0;
  for (let zona = 0; zona < lodo.esquerda.length; zona++) {
    esquerda += lodo.esquerda[zona] ?? 0;
    total += lodo.total[zona] ?? 0;
  }
  return total === 0 ? 1 : 1 - esquerda / total;
}

function estaCoberto(lodo: Lodo, alvos: readonly Alvo[], k: number): boolean {
  const dono = (lodo.cobertura[k] ?? 0) - 1;
  return dono >= 0 && (alvos[dono]?.pecasRestantes ?? 0) > 0;
}

function definirCelula(lodo: Lodo, k: number, valor: number): number {
  const antes = lodo.casas[k] ?? 0;
  lodo.casas[k] = valor;
  const zona = lodo.zonas[k] ?? SEM_ZONA;
  if (zona === SEM_ZONA) return 0;
  lodo.esquerda[zona] = (lodo.esquerda[zona] ?? 0) - (antes - valor);
  return antes - valor;
}

/** Lava tudo o que há num círculo (a caixa-d'água derramando): as casas dentro dele ficam limpas. */
export function limparCirculo(lodo: Lodo, x: number, z: number, raioEmMetros: number): void {
  const [i0, i1, j0, j1] = limites(
    x - raioEmMetros,
    x + raioEmMetros,
    z - raioEmMetros,
    z + raioEmMetros,
  );
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      if (Math.hypot(xDaCelula(i) - x, zDaCelula(j) - z) > raioEmMetros) continue;
      const k = j * LODO.tamanhoDaGrade + i;
      if ((lodo.casas[k] ?? 0) > 0) definirCelula(lodo, k, 0);
    }
  }
  lodo.version += 1;
}

/** A área acabou: o resto do lodo dela sai de uma vez. */
export function limparZona(lodo: Lodo, zona: number): void {
  const { zonas } = lodo;
  for (let k = 0; k < lodo.casas.length; k++) {
    if (zonas[k] === zona) definirCelula(lodo, k, 0);
  }
  lodo.version += 1;
}

/** Limpa uma parte (0 a 1) das casas de uma zona, em faixas. Usado para pular no desenvolvimento. */
export function apagarParte(lodo: Lodo, zona: number, parte: number): void {
  const { zonas } = lodo;
  const limite = (lodo.total[zona] ?? 0) / LODO.full;
  let pronto = 0;
  for (let k = 0; k < lodo.casas.length && pronto < limite * parte; k++) {
    if (zonas[k] !== zona) continue;
    definirCelula(lodo, k, 0);
    pronto += 1;
  }
  lodo.version += 1;
}

/** Quanto de lodo ainda pode faltar na zona para ela se terminar sozinha. */
export const limpoAutomaticoEm = (lodo: Lodo, zona: number): number =>
  (lodo.total[zona] ?? 0) * (LODO.limpoAutomaticoRestante[zona] ?? 0);

/** A zona quase limpa termina sozinha, inclusive os cantos que ninguém alcança por ali. */
function terminarZonas(lodo: Lodo, alvos: readonly Alvo[]): number {
  let tirado = 0;
  const { zonas } = lodo;
  for (let zona = 0; zona < lodo.esquerda.length; zona++) {
    const esquerda = lodo.esquerda[zona] ?? 0;
    if (esquerda === 0 || esquerda > limpoAutomaticoEm(lodo, zona)) continue;
    for (let k = 0; k < lodo.casas.length; k++) {
      if (zonas[k] === zona && !estaCoberto(lodo, alvos, k)) tirado += definirCelula(lodo, k, 0);
    }
  }
  return tirado;
}

export interface Pincelada {
  deX: number;
  deZ: number;
  paraX: number;
  paraZ: number;
  larguraEmMetros: number;
  strength: number;
  dtEmSegundos: number;
}

/** Quanto uma casa perde neste traço, para a zona dela. */
function retirada(lodo: Lodo, pincelada: Pincelada, zona: number, passadas: number): number {
  const espessura = lodo.espessura[zona === SEM_ZONA ? lodo.esquerda.length - 1 : zona] ?? 1;
  const potencia = Math.max(
    LODO.fracaoDaPassadaMinima,
    Math.min(1, pincelada.strength / espessura),
  );
  return LODO.full * potencia * passadas;
}

/** Distância do ponto ao trecho por onde o meio da ferramenta passou. */
function distancia(pincelada: Pincelada, x: number, z: number): number {
  const dx = pincelada.paraX - pincelada.deX;
  const dz = pincelada.paraZ - pincelada.deZ;
  const comprimento = dx * dx + dz * dz;
  const aoLongo =
    comprimento === 0 ? 0 : ((x - pincelada.deX) * dx + (z - pincelada.deZ) * dz) / comprimento;
  const t = Math.max(0, Math.min(1, aoLongo));
  return Math.hypot(x - pincelada.deX - dx * t, z - pincelada.deZ - dz * t);
}

/** O traço numa casa. Devolve quanto saiu, ou null se a casa não mudou. */
function apagarCelula(
  lodo: Lodo,
  alvos: readonly Alvo[],
  pincelada: Pincelada,
  [i, j]: readonly [number, number],
  passadas: number,
): number | null {
  const k = j * LODO.tamanhoDaGrade + i;
  const valor = lodo.casas[k] ?? 0;
  if (valor === 0) return null;
  const dentro = pincelada.larguraEmMetros / 2 - distancia(pincelada, xDaCelula(i), zDaCelula(j));
  const macio = dentro / LODO.bordaEmMetros + 0.5;
  if (macio <= 0 || estaCoberto(lodo, alvos, k)) return null;
  const quantia =
    retirada(lodo, pincelada, lodo.zonas[k] ?? SEM_ZONA, passadas) * Math.min(1, macio);
  // Menos de um ponto por passo não pode virar nada: a fração vira chance, por uma conta que se
  // repete igual (a casa e a vez), e não por sorteio.
  const virada = (k * 0.618_034 + lodo.version * 0.754_877_7) % 1;
  const proximo = Math.max(0, Math.floor(valor - quantia + virada));
  return definirCelula(lodo, k, proximo < LODO.encaixarNoLimpoAbaixo ? 0 : proximo);
}

/**
 * Apaga em linha, do ponto anterior ao atual, para não ficar buraco em movimento rápido.
 * Devolve quanto saiu do que conta (em unidades da grade).
 */
export function apagar(lodo: Lodo, alvos: readonly Alvo[], pincelada: Pincelada): number {
  const meio = pincelada.larguraEmMetros / 2;
  const moveu = Math.hypot(pincelada.paraX - pincelada.deX, pincelada.paraZ - pincelada.deZ);
  const passadas = Math.max(
    moveu / LODO.profundidadeDaCabecaEmMetros,
    pincelada.dtEmSegundos * LODO.aindaPassadasPorSegundo,
  );
  const [i0, i1, j0, j1] = limites(
    Math.min(pincelada.deX, pincelada.paraX) - meio,
    Math.max(pincelada.deX, pincelada.paraX) + meio,
    Math.min(pincelada.deZ, pincelada.paraZ) - meio,
    Math.max(pincelada.deZ, pincelada.paraZ) + meio,
  );
  let tirado = 0;
  let mudou = false;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const paraFora = apagarCelula(lodo, alvos, pincelada, [i, j], passadas);
      if (paraFora === null) continue;
      tirado += paraFora;
      mudou = true;
    }
  }
  if (!mudou) return 0;
  lodo.version += 1;
  return tirado + terminarZonas(lodo, alvos);
}
