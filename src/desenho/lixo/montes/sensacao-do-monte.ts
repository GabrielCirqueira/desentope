// O monte encolhendo e balançando enquanto se mexe nele.
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';

/** O que se vê do monte neste quadro: o tamanho suavizado e o quanto ele se inclina. */
export interface FormaDoMonte {
  /** Fração que falta do monte, suavizada: 1 é cheio, 0 é vazio. */
  fracao: number;
  /** Inclinação, em radianos, com sinal, na direção (`dirX`, `dirZ`) da puxada. */
  inclinar: number;
  xDaDirecao: number;
  zDaDirecao: number;
  /** Tremor lateral, em metros (objeto grande). */
  xDoTremor: number;
  zDoTremor: number;
}

interface Movimento {
  mostrado: number;
  meta: number;
  amp: number;
  fase: number;
  xDaDirecao: number;
  zDaDirecao: number;
}

const DESCANSO = 0.002;

/**
 * O balanço e o murchar dos montes que estão sendo puxados. Só guarda quem se mexe: o monte
 * parado volta a ser desenhado como sempre, sem custo por quadro.
 */
export function criarSensacaoDoMonte() {
  const movimentos = new Map<number, Movimento>();

  return {
    /** Uma puxada no monte. `fraction` é o que falta dele já depois dela. */
    bater(
      indice: number,
      xDaDirecao: number,
      zDaDirecao: number,
      fracao: number,
      pecasRestantes: number,
    ): void {
      const { ultimasPecas, fatorDoUltimoGingado, gingadoEmRadianos } = SENSACAO.pile;
      let movimento = movimentos.get(indice);
      if (!movimento) {
        // Começa do tamanho de antes da puxada, para a descida ser vista.
        movimento = { mostrado: fracao, meta: fracao, amp: 0, fase: 0, xDaDirecao, zDaDirecao };
        movimentos.set(indice, movimento);
      }
      movimento.meta = fracao;
      movimento.amp =
        gingadoEmRadianos * (pecasRestantes <= ultimasPecas ? fatorDoUltimoGingado : 1);
      movimento.fase = 0;
      movimento.xDaDirecao = xDaDirecao;
      movimento.zDaDirecao = zDaDirecao;
    },
    ativo: (indice: number): boolean => movimentos.has(indice),
    /** Escreve em `out` o que desenhar. Falso se o monte está parado. */
    forma(indice: number, meta: number, paraFora: FormaDoMonte): boolean {
      const movimento = movimentos.get(indice);
      if (!movimento) return false;
      movimento.meta = meta;
      paraFora.fracao = movimento.mostrado;
      paraFora.inclinar = movimento.amp * Math.sin(movimento.fase);
      paraFora.xDaDirecao = movimento.xDaDirecao;
      paraFora.zDaDirecao = movimento.zDaDirecao;
      paraFora.xDoTremor = 0;
      paraFora.zDoTremor = 0;
      return true;
    },
    atualizar(dtEmSegundos: number): void {
      const { suaveEmSegundos, decaimentoDoGingadoEmSegundos, ondasDoGingadoPorSegundo } =
        SENSACAO.pile;
      for (const [indice, movimento] of movimentos) {
        movimento.mostrado +=
          (movimento.meta - movimento.mostrado) * (1 - Math.exp(-dtEmSegundos / suaveEmSegundos));
        movimento.amp *= Math.exp(-dtEmSegundos / decaimentoDoGingadoEmSegundos);
        movimento.fase += dtEmSegundos * ondasDoGingadoPorSegundo * Math.PI * 2;
        if (Math.abs(movimento.meta - movimento.mostrado) < DESCANSO && movimento.amp < DESCANSO)
          movimentos.delete(indice);
      }
    },
    limpar(): void {
      movimentos.clear();
    },
  };
}
