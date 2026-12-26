// Aplica as opções de quem joga ao movimento do olhar.
import type { Opcoes } from '#configuracao/partida/opcoes';
import type { EstadoDaEntrada } from '#entrada/intencao';

/** Sensibilidade e eixo invertido valem sobre o movimento do mouse. 5 é o normal. */
export function aplicarOpcoesDoOlhar(entrada: EstadoDaEntrada, opcoes: Readonly<Opcoes>): void {
  const escala = opcoes.sensitivity / 5;
  entrada.olhar.x *= escala;
  entrada.olhar.y *= opcoes.invertY ? -escala : escala;
  entrada.run = entrada.run !== opcoes.alwaysRun;
}
