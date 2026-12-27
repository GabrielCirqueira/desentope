// Confere a máscara com a grade e refaz só as casas em que as duas discordam.
import { MOLHADO } from '#configuracao/lixo/sensacao-da-puxada';
import { LODO } from '#configuracao/lodo/lodo';
import { CANAIS, MASCARA } from '#configuracao/lodo/mascara-da-lama';
import type { Suavizador } from '#desenho/lodo/mascara/suavizar-grade';

const CASAS = LODO.tamanhoDaGrade;

interface Imagem {
  dados: Uint8Array;
  lado: number;
  /** Pontos da máscara por casa da grade. */
  vezes: number;
  suavizador: Suavizador;
  mexeu: (x0: number, y0: number, x1: number, y1: number) => void;
}

/** A média da máscara numa casa. */
function mediaDaCasa({ dados, lado, vezes }: Imagem, i: number, j: number): number {
  let soma = 0;
  for (let y = j * vezes; y < (j + 1) * vezes; y++)
    for (let x = i * vezes; x < (i + 1) * vezes; x++) soma += dados[(y * lado + x) * CANAIS] ?? 0;
  return soma / (vezes * vezes);
}

/** A média cabe entre a menor e a maior casa em volta? Na beirada de uma passada, cabe sempre. */
function concorda(imagem: Imagem, casas: Uint8Array, i: number, j: number): boolean {
  let menor = 255;
  let maior = 0;
  for (let b = Math.max(0, j - 1); b <= Math.min(CASAS - 1, j + 1); b++)
    for (let a = Math.max(0, i - 1); a <= Math.min(CASAS - 1, i + 1); a++) {
      const valor = casas[b * CASAS + a] ?? 0;
      menor = Math.min(menor, valor);
      maior = Math.max(maior, valor);
    }
  const media = mediaDaCasa(imagem, i, j);
  return media >= menor - MASCARA.tolerancia && media <= maior + MASCARA.tolerancia;
}

/** Um ponto a caminho do que a grade diz. Descer é aos poucos; subir só quando a casa subiu. */
function mover(dados: Uint8Array, k: number, alvo: number, passo: number, subiu: boolean): void {
  const antes = dados[k] ?? 0;
  if (alvo > antes && !subiu) return;
  const agora = subiu ? alvo : Math.max(alvo, antes - passo);
  dados[k] = agora;
  dados[k + 1] = Math.min(dados[k + 1] ?? 0, agora);
}

/** Refaz a casa e meia casa em volta, para a emenda ficar lisa. */
function refazer(
  imagem: Imagem,
  casas: Uint8Array,
  [i, j]: readonly [number, number],
  passo: number,
  subiu: boolean,
): void {
  const { dados, lado, vezes, suavizador, mexeu } = imagem;
  const folga = Math.ceil(vezes / 2);
  const x0 = Math.max(0, i * vezes - folga);
  const x1 = Math.min(lado - 1, (i + 1) * vezes - 1 + folga);
  const y0 = Math.max(0, j * vezes - folga);
  const y1 = Math.min(lado - 1, (j + 1) * vezes - 1 + folga);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      mover(dados, (y * lado + x) * CANAIS, suavizador.ler(casas, x, y), passo, subiu);
  mexeu(x0, y0, x1, y1);
}

export function criarCorretor(imagem: Imagem) {
  /** A última grade que a máscara já mostra. */
  const vistas = new Uint8Array(CASAS * CASAS);
  let desdeAConferencia = 0;
  let versaoVista = -1;

  /** Verdadeiro quando a casa já está em dia. */
  function acertar(casas: Uint8Array, k: number, passo: number): boolean {
    const casa = [k % CASAS, Math.floor(k / CASAS)] as const;
    if (concorda(imagem, casas, casa[0], casa[1])) return true;
    refazer(imagem, casas, casa, passo, (casas[k] ?? 0) > (vistas[k] ?? 0));
    return concorda(imagem, casas, casa[0], casa[1]);
  }

  /** Acerta uma casa que mudou e, quando ela acaba de ficar limpa, avisa. */
  function atender(casas: Uint8Array, k: number, passo: number, aoLimpar: (k: number) => void) {
    if (!acertar(casas, k, passo)) return false;
    const valor = casas[k] ?? 0;
    const antes = vistas[k] ?? 0;
    vistas[k] = valor;
    if (valor < MOLHADO.limpoAbaixo && antes >= MOLHADO.limpoAbaixo) aoLimpar(k);
    return true;
  }

  /** Passa pelas casas que mudaram. Falso quando ainda falta alguma. */
  function conferir(casas: Uint8Array, passo: number, aoLimpar: (k: number) => void): boolean {
    let corrigidas = 0;
    let emDia = true;
    for (let k = 0; k < casas.length; k++) {
      if (casas[k] === vistas[k]) continue;
      if (++corrigidas > MASCARA.correcoesPorVez) return false;
      if (!atender(casas, k, passo, aoLimpar)) emDia = false;
    }
    return emDia;
  }

  return {
    recomecar(casas: Uint8Array): void {
      vistas.set(casas);
      versaoVista = -1;
    },
    /** `aoLimpar` recebe cada casa que acabou de ficar limpa. */
    corrigir(
      casas: Uint8Array,
      versao: number,
      dtEmSegundos: number,
      aoLimpar: (k: number) => void,
    ): void {
      desdeAConferencia += dtEmSegundos;
      if (versaoVista === versao || desdeAConferencia < MASCARA.conferirEmSegundos) return;
      const passo = (255 * desdeAConferencia) / MASCARA.sumirEmSegundos;
      desdeAConferencia = 0;
      if (conferir(casas, passo, aoLimpar)) versaoVista = versao;
    },
  };
}
