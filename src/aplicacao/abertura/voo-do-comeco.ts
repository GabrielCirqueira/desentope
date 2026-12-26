// O voo do começo: a praça inteira do alto e a descida até os olhos. Qualquer tecla pula.
import { ABERTURA } from '#configuracao/jogador/camera';
import type { EstadoDaEntrada } from '#entrada/intencao';

export interface Abertura {
  comecar(): void;
  ativo(): boolean;
  /** Segundos desde o começo do voo. */
  segundos(): number;
  /** De 0 a 1: quanto o contador já subiu. */
  subida(): number;
  atualizar(quadroEmSegundos: number): void;
  /** Durante o voo, a pessoa não anda nem limpa. */
  mudo(entrada: EstadoDaEntrada): void;
}

export function criarAbertura(): Abertura {
  let decorrido: number = ABERTURA.totalEmSegundos;
  const ativo = () => decorrido < ABERTURA.totalEmSegundos;
  const pular = () => {
    decorrido = ABERTURA.totalEmSegundos;
  };
  window.addEventListener('keydown', pular);
  window.addEventListener('mousedown', pular);
  return {
    comecar() {
      decorrido = 0;
    },
    ativo,
    segundos: () => decorrido,
    subida: () => Math.min(1, decorrido / ABERTURA.altoEmSegundos),
    atualizar(quadroEmSegundos) {
      if (ativo()) decorrido += quadroEmSegundos;
    },
    mudo(entrada) {
      if (!ativo()) return;
      entrada.mover.x = 0;
      entrada.mover.y = 0;
      entrada.olhar.x = 0;
      entrada.olhar.y = 0;
      entrada.pull = false;
      entrada.pulo = false;
      entrada.interagir = false;
    },
  };
}
