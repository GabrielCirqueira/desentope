// Percebe quando o jogo está lento demais para o nível.
import { QUALIDADE } from '#configuracao/qualidade/niveis';

export interface OpcoesDaVigiaLenta {
  /** No modo automático a primeira medida é curta; depois vale a lenta e longa. */
  automatico: boolean;
}

/**
 * Vigia os tempos de quadro e diz uma vez só quando o jogo está pesado demais.
 * Só sugere: quem decide é a pessoa.
 */
export function criarVigiaLenta({ automatico }: OpcoesDaVigiaLenta) {
  const { sugerir } = QUALIDADE;
  let aquecimento = sugerir.aquecimentoEmSegundos;
  let decorrido = 0;
  let quadros = 0;
  let lentoEmSegundos = 0;
  let primeiraAmostraPronta = !automatico;
  let dito = false;

  const julgarJanela = (janelaEmSegundos: number): boolean => {
    const quadrosPorSegundo = quadros / decorrido;
    const lento = quadrosPorSegundo < sugerir.quadrosDaMediaLenta;
    decorrido = 0;
    quadros = 0;
    lentoEmSegundos = lento ? lentoEmSegundos + janelaEmSegundos : 0;
    return lento;
  };

  return {
    /** Devolve true no momento em que vale sugerir baixar a qualidade. */
    acrescentar(quadroEmSegundos: number): boolean {
      // Pausa e quadro de duração zero não contam; pausa longa também não.
      if (
        dito ||
        quadroEmSegundos <= 0 ||
        quadroEmSegundos > QUALIDADE.ajustavel.quadroDoDescarteEmSegundos
      ) {
        return false;
      }
      if (aquecimento > 0) {
        aquecimento -= quadroEmSegundos;
        return false;
      }
      decorrido += quadroEmSegundos;
      quadros += 1;
      if (!primeiraAmostraPronta) {
        if (decorrido < sugerir.primeiraAmostraEmSegundos) return false;
        primeiraAmostraPronta = true;
        dito = julgarJanela(sugerir.primeiraAmostraEmSegundos);
        return dito;
      }
      if (decorrido < 1) return false;
      julgarJanela(1);
      dito = lentoEmSegundos >= sugerir.lentoEmSegundos;
      return dito;
    },
  };
}
