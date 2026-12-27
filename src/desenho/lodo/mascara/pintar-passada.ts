// Pinta na máscara a passada de um quadro: limpa a faixa e junta a lama empurrada nas beiradas.
import { LODO } from '#configuracao/lodo/lodo';
import { CANAIS, MASCARA } from '#configuracao/lodo/mascara-da-lama';
import type { Suavizador } from '#desenho/lodo/mascara/suavizar-grade';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import {
  alcanceEmX,
  alcanceEmZ,
  criarPonto,
  medirNaPassada,
  type Pincelada,
  PONTO,
} from '#regras/lodo/forma-da-passada';
import type { Lodo } from '#regras/lodo/grade-do-lodo';
import { estaCoberto } from '#regras/lodo/protecao-do-lodo';

const ponto = criarPonto();

const paraPonto = (metros: number, origem: number, lado: number): number =>
  Math.max(0, Math.min(lado - 1, Math.floor(((metros - origem) * lado) / LODO.metros)));

/** Fora da faixa, a lama empurrada sobe em cima da que já estava lá. */
function juntar(dados: Uint8Array, k: number, lama: number): void {
  if (lama <= 0 || (dados[k] ?? 0) < 128) return;
  const t = (-(ponto[PONTO.dentro] ?? 0) - MASCARA.beiradaEmMetros) / MASCARA.cordaoEmMetros;
  if (t < 1) dados[k + 1] = Math.min(255, (dados[k + 1] ?? 0) + 4 * t * (1 - t) * lama);
}

/** Da beirada para dentro a lama some numa curva macia; o que a grade protege fica. */
function limpar(dados: Uint8Array, k: number, naGrade: number): void {
  const beirada = MASCARA.beiradaEmMetros;
  const t = Math.max(0, Math.min(1, ((ponto[PONTO.dentro] ?? 0) + beirada) / (2 * beirada)));
  const perfil = 255 * (1 - t * t * (3 - 2 * t));
  const agora = Math.min(dados[k] ?? 0, Math.max(perfil, naGrade));
  dados[k] = agora;
  dados[k + 1] = Math.min(dados[k + 1] ?? 0, agora);
}

/** O retângulo de pontos que a passada pode mexer. */
function limitesDaPassada(pincelada: Pincelada, lado: number) {
  const { deX, deZ, paraX, paraZ } = pincelada;
  const folga = MASCARA.beiradaEmMetros + MASCARA.cordaoEmMetros;
  const emX = alcanceEmX(pincelada) + folga;
  const emZ = alcanceEmZ(pincelada) + folga;
  const { xDaOrigem, zDaOrigem } = LODO;
  return {
    x0: paraPonto(Math.min(deX, paraX) - emX, xDaOrigem, lado),
    x1: paraPonto(Math.max(deX, paraX) + emX, xDaOrigem, lado),
    y0: paraPonto(Math.min(deZ, paraZ) - emZ, zDaOrigem, lado),
    y1: paraPonto(Math.max(deZ, paraZ) + emZ, zDaOrigem, lado),
  };
}

export function criarPintor(
  dados: Uint8Array,
  lado: number,
  suavizador: Suavizador,
  mexeu: (x0: number, y0: number, x1: number, y1: number) => void,
) {
  const vezes = lado / LODO.tamanhoDaGrade;
  const nove = new Uint8Array(9);
  /** A lama protegida em volta do ponto, com a borda lisa; -1 quando não há nenhuma. Casa por casa
   * ela saía em degraus de 10 cm. */
  const lerProtegida = (lodo: Lodo, alvos: readonly Alvo[], x: number, y: number): number => {
    const casa = Math.floor(y / vezes) * LODO.tamanhoDaGrade + Math.floor(x / vezes);
    let alguma = false;
    for (let n = 0; n < 9; n++) {
      const k = casa + (n % 3) - 1 + (Math.floor(n / 3) - 1) * LODO.tamanhoDaGrade;
      const coberto = estaCoberto(lodo, alvos, k);
      nove[n] = coberto ? (lodo.casas[k] ?? 0) : 0;
      alguma ||= coberto;
    }
    return alguma ? suavizador.misturar(nove, x, y) : -1;
  };
  /** O que a grade diz ali: embaixo de um monte ela segue cheia. Perto da beirada da faixa se lê
   * um pouco para dentro, senão a lama de fora entraria na conta. */
  const lerGrade = (lodo: Lodo, alvos: readonly Alvo[], coluna: number, linha: number): number => {
    const desvio = MASCARA.leituraParaDentroEmMetros - (ponto[PONTO.dentro] ?? 0);
    if (desvio <= 0) return suavizador.ler(lodo.casas, coluna, linha);
    const protegida = lerProtegida(lodo, alvos, coluna, linha);
    if (protegida >= 0) return protegida;
    const parte = Math.min(1, desvio / Math.max(1e-6, ponto[PONTO.longe] ?? 0));
    const x = ponto[PONTO.x] ?? 0;
    const z = ponto[PONTO.z] ?? 0;
    return suavizador.ler(
      lodo.casas,
      paraPonto(x + ((ponto[PONTO.meioX] ?? 0) - x) * parte, LODO.xDaOrigem, lado),
      paraPonto(z + ((ponto[PONTO.meioZ] ?? 0) - z) * parte, LODO.zDaOrigem, lado),
    );
  };
  /** `ondaCheia`, de 0 a 1: cheia, ela transborda e a beirada junta mais lama. */
  return (pincelada: Pincelada, lodo: Lodo, alvos: readonly Alvo[], ondaCheia = 1): void => {
    const { x0, x1, y0, y1 } = limitesDaPassada(pincelada, lado);
    const dx = pincelada.paraX - pincelada.deX;
    const dz = pincelada.paraZ - pincelada.deZ;
    const sobra = MASCARA.cordaoComOndaVazia + (1 - MASCARA.cordaoComOndaVazia) * ondaCheia;
    const lama = Math.sqrt(dx * dx + dz * dz) * MASCARA.cordaoPorMetro * sobra * 255;
    const direcao = Math.floor(((Math.atan2(dz, dx) / Math.PI + 1) % 1) * 255);
    const pintarPonto = (k: number, coluna: number, linha: number): void => {
      ponto[PONTO.x] = LODO.xDaOrigem + ((coluna + 0.5) * LODO.metros) / lado;
      ponto[PONTO.z] = LODO.zDaOrigem + ((linha + 0.5) * LODO.metros) / lado;
      medirNaPassada(pincelada, ponto);
      const dentro = ponto[PONTO.dentro] ?? 0;
      if (dentro <= -MASCARA.beiradaEmMetros) {
        juntar(dados, k, lama);
        return;
      }
      if (lama > 0 && dentro > 0) dados[k + 2] = direcao;
      limpar(dados, k, lerGrade(lodo, alvos, coluna, linha));
    };
    for (let linha = y0; linha <= y1; linha++)
      for (let coluna = x0; coluna <= x1; coluna++) {
        const k = (linha * lado + coluna) * CANAIS;
        // Quase toda a faixa já ficou limpa no quadro anterior: ali não há o que fazer.
        if (dados[k] !== 0) pintarPonto(k, coluna, linha);
      }
    mexeu(x0, y0, x1, y1);
  };
}
