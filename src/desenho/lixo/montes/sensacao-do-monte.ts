// O monte encolhendo e balançando enquanto se mexe nele.
import { QUEDA_DO_MONTE } from '#configuracao/lixo/queda-do-monte';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';

/** O que se vê do monte neste quadro: o tamanho suavizado e o quanto ele se inclina. */
export interface FormaDoMonte {
  /** Fração que falta do monte, suavizada: 1 é cheio, 0 é vazio. */
  fracao: number;
  /** Inclinação, em radianos, com sinal, na direção (`xDaDirecao`, `zDaDirecao`) da puxada. */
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
  /** Segundos que faltam do tremor antes de a leva cair. */
  aviso: number;
}

const DESCANSO = 0.002;

/** O vaivém do monte enquanto a leva não cai. */
function tremorDoAviso(aviso: number): number {
  if (aviso <= 0) return 0;
  const { tremorDoAvisoEmMetros, ondasDoAvisoPorSegundo } = QUEDA_DO_MONTE;
  return tremorDoAvisoEmMetros * Math.sin(aviso * ondasDoAvisoPorSegundo * Math.PI * 2);
}

/** Um quadro do balanço e do murchar. Verdadeiro quando o monte parou. */
function avancarMovimento(movimento: Movimento, dtEmSegundos: number): boolean {
  if (movimento.aviso > 0) {
    movimento.aviso -= dtEmSegundos;
    return false;
  }
  const { suaveEmSegundos, decaimentoDoGingadoEmSegundos, ondasDoGingadoPorSegundo } =
    SENSACAO.pile;
  movimento.mostrado +=
    (movimento.meta - movimento.mostrado) * (1 - Math.exp(-dtEmSegundos / suaveEmSegundos));
  movimento.amp *= Math.exp(-dtEmSegundos / decaimentoDoGingadoEmSegundos);
  movimento.fase += dtEmSegundos * ondasDoGingadoPorSegundo * Math.PI * 2;
  return Math.abs(movimento.meta - movimento.mostrado) < DESCANSO && movimento.amp < DESCANSO;
}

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
        movimento = {
          mostrado: fracao,
          meta: fracao,
          amp: 0,
          fase: 0,
          xDaDirecao,
          zDaDirecao,
          aviso: 0,
        };
        movimentos.set(indice, movimento);
      }
      movimento.meta = fracao;
      movimento.amp =
        gingadoEmRadianos * (pecasRestantes <= ultimasPecas ? fatorDoUltimoGingado : 1);
      movimento.fase = 0;
      movimento.xDaDirecao = xDaDirecao;
      movimento.zDaDirecao = zDaDirecao;
    },
    /** Uma leva vai cair: o monte treme um instante e só depois desce. */
    avisar(indice: number): void {
      const movimento = movimentos.get(indice);
      if (movimento) movimento.aviso = QUEDA_DO_MONTE.avisoDaQuedaEmSegundos;
    },
    ativo: (indice: number): boolean => movimentos.has(indice),
    /** Escreve em `out` o que desenhar. Falso se o monte está parado. */
    forma(indice: number, meta: number, saida: FormaDoMonte): boolean {
      const movimento = movimentos.get(indice);
      if (!movimento) return false;
      movimento.meta = meta;
      saida.fracao = movimento.mostrado;
      saida.inclinar = movimento.amp * Math.sin(movimento.fase);
      saida.xDaDirecao = movimento.xDaDirecao;
      saida.zDaDirecao = movimento.zDaDirecao;
      const tremor = tremorDoAviso(movimento.aviso);
      saida.xDoTremor = tremor;
      saida.zDoTremor = -tremor;
      return true;
    },
    atualizar(dtEmSegundos: number): void {
      for (const [indice, movimento] of movimentos)
        if (avancarMovimento(movimento, dtEmSegundos)) movimentos.delete(indice);
    },
    limpar(): void {
      movimentos.clear();
    },
  };
}
